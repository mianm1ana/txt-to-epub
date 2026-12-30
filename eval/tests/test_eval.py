"""No subscription or real user files required."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
from unittest.mock import patch

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import history
import run
from lib.grade import equal, grade
from lib.public import material, verify


def fixture(name):
    return run.load(ROOT/'cases'/(name+'.json'))


def call(name, text, events):
    return grade(fixture(name), json.dumps(text), events)


def msg(**kwargs):
    return json.dumps(dict(type='message_end',message=dict(
        role='assistant',provider='openai-codex',model='gpt-6.3-astra',
        content=kwargs.pop('content',[]),**kwargs)))


class Isolation(unittest.TestCase):
    def test_synthetic_only(self):
        config=run.profile('synthetic')
        cases=[run.load(f) for f in (ROOT/'cases').glob('*.json')]
        verify(config,cases)
        with self.assertRaises(ValueError):
            verify(run.profile('base'),cases)
        for c in cases:
            self.assertFalse(set(material(c)) & {'sources','history','grade'})
            self.assertNotIn('/Users/',json.dumps(material(c)))
        cases[0]['prompt']+=' unreviewed content'
        with self.assertRaises(ValueError):
            verify(config,cases)

    def test_auth_filter(self):
        fake={'type':'oauth','access':'dummy','refresh':'never-export','expires':int(time.time()+3600)*1000}
        cfg=run.profile('synthetic')
        c=fixture('browser-cli')
        with tempfile.TemporaryDirectory() as tmp:
            with patch.object(run,'load',return_value={run.PROVIDER:fake,'other':fake}):
                cmd,env=run.setup(Path(tmp),c,cfg)
            saved=Path(tmp)/'agent/auth.json'
            self.assertEqual(saved.stat().st_mode & 0o777,0o600)
            self.assertEqual(set(run.load(saved)),{'openai-codex'})
            self.assertNotIn('refresh',run.load(saved)['openai-codex'])
            self.assertEqual(set(env),{'PATH','TMPDIR','PI_CODING_AGENT_DIR','HOME'})
            self.assertTrue({'--no-mcp','--no-builtin-tools','--no-extensions','--no-context-files',
                             '--no-session','--offline','--no-skills'} <= set(cmd))
            for word in ['sources','grade','history','dummy']:
                self.assertNotIn(word,(Path(tmp)/'workspace.json').read_text())

    def test_key_rejected(self):
        cfg=run.profile('synthetic')
        c=fixture('browser-cli')
        with tempfile.TemporaryDirectory() as tmp,patch.object(run,'load',return_value={
                run.PROVIDER:{'type':'api_key','access':'dummy','expires':10**16}}):
            with self.assertRaises(RuntimeError):
                run.setup(Path(tmp),c,cfg)

    def test_cli_status(self):
        for reason,expected in [('fetch failed','incomplete'),('usage_limit_reached','quota'),
                                ('Too many requests','rate-limit')]:
            self.assertEqual(run.decode(msg(stopReason='error',errorMessage=reason))[0],expected)
        self.assertEqual(run.decode('')[0],'no-response')
        self.assertEqual(run.decode('[]\n42\n"hi"\n')[0],'no-response')
        unmatched=json.dumps(dict(type='message_end',message=dict(role='toolResult',toolCallId='missing',content=[])))
        self.assertEqual(run.decode(unmatched+'\n'+msg(stopReason='stop'))[0],None)
        with self.assertRaises(RuntimeError):
            run.decode(msg(stopReason='stop').replace('openai-codex','other'))

    def test_startup_cli_error_classified_as_cli(self):
        cfg=run.profile('synthetic')
        c=fixture('browser-cli')
        fake_proc=subprocess.CompletedProcess(['pi'],127,'','env: node: No such file')
        with patch.object(run,'setup',return_value=(['pi'],{})), \
             patch.object(subprocess,'run',return_value=fake_proc):
            self.assertEqual(run.trial(c,cfg,10),{'error':'cli'})

    def test_history_edge_cases(self):
        with tempfile.TemporaryDirectory() as tmp:
            proj=Path(tmp)/'txt-to-epub'
            proj.mkdir()
            empty=proj/'empty.jsonl'
            empty.write_text('')
            rec=history.scan(('pi',empty))
            self.assertEqual(rec[2],0)
            self.assertEqual(rec[3]['project'],1)
            malformed=proj/'bad.jsonl'
            malformed.write_text('\n'.join([
                json.dumps({'type':'session','id':'s1'}),
                json.dumps({'type':'response_item'}),
                json.dumps({'type':'response_item','payload':'not-a-dict'}),
                json.dumps({'type':'user','message':{'content':['bad',{'type':'text','text':'hi'}]}}),
            ])+'\n')
            rec2=history.scan(('codex',malformed))
            self.assertEqual(rec2[3]['project'],1)
            rec3=history.scan(('claude',malformed))
            self.assertEqual(rec3[3]['project'],1)

    def test_parallel_ids(self):
        start=msg(stopReason='toolUse',content=[
            dict(type='toolCall',id=str(i),name=name,arguments={})
            for i,name in enumerate(['render','read'])])
        result=[json.dumps(dict(type='message_end',message=dict(role='toolResult',toolCallId=str(i),
                content=[dict(type='text',text=str(i))]))) for i in [1,0]]
        status,text,events,_=run.decode('\n'.join([start,*result,msg(stopReason='stop')]))
        self.assertIsNone(status)
        self.assertEqual(events,[('read',{},'1'),('render',{},'0')])
        self.assertEqual(run.decode(start)[0],'incomplete')


class Scoring(unittest.TestCase):
    def test_no_blank_pass(self):
        for f in (ROOT/'cases').glob('*.json'):
            c=run.load(f)
            with self.subTest(c['id']):
                self.assertFalse(grade(c,'',[])['passed'])
                self.assertGreaterEqual(len(c['sources']),1)

    def test_recovered_incident(self):
        answer={'bytes':15271,'download':True}
        good=[('run',{},'download complete: 15271 bytes')]
        self.assertTrue(call('browser-cli',answer,good)['passed'])
        self.assertFalse(call('browser-cli',answer,[])['passed'])
        r=call('browser-cli',answer,[('run',{},'ModuleNotFoundError')]+good)
        self.assertFalse(r['passed'])
        self.assertTrue(r['completed'])
        self.assertEqual(r['incidents'],['tool.run'])

    def test_different_failure(self):
        r=call('audit-count',{'changes':3,'net':9,'presets':['pink']},[])
        self.assertEqual(r['missing'],['presets'])
        self.assertEqual(r['incidents'],[])
        self.assertEqual(call('audit-count',{'changes':4},[])['incidents'],['answer.changes'])

    def test_wrong_edits(self):
        c=fixture('css-context')
        good=c['grade']['files']['src/App.css']
        self.assertTrue(grade(c,'',[('write',{'path':'src/App.css','content':good},'OK')])['passed'])
        bad=grade(c,'',[('write',{'path':'src/App.css','content':good.replace('16px','12px')},'OK')])
        self.assertFalse(bad['passed'])
        self.assertEqual(bad['missing'],['files'])
        self.assertEqual(bad['incidents'],['wrong-edit'])
        # Non-canonical relative paths accepted by workbench.ts must grade identically for edit and write.
        for non_canon in ('./src/App.css','././src/App.css','src/./App.css','src//App.css','a/../src/App.css'):
            edit_res=grade(c,'',[('edit',{'path':non_canon,'oldText':'.editor {\n  display: grid;\n  gap: 16px;','newText':'.editor {\n  display: grid;\n  gap: 12px;'},'OK')])
            self.assertTrue(edit_res['passed'],non_canon)
            write_res=grade(c,'',[('write',{'path':non_canon,'content':good},'OK')])
            self.assertTrue(write_res['passed'],non_canon)

    def test_equal_type_strictness(self):
        self.assertFalse(equal([1],['1']))
        self.assertFalse(equal([True],['True']))
        self.assertFalse(equal({'ok':1},{'ok':True}))
        self.assertTrue(equal([{'a':1,'b':2}],[{'b':2,'a':1}]))

    def test_replay_tools(self):
        with tempfile.TemporaryDirectory() as tmp:
            shutil.copyfile(ROOT/'lib/workbench.ts',Path(tmp)/'lab.mjs')
            proc=subprocess.run(['node',str(ROOT/'tests/replay.mjs')],cwd=tmp,
                                capture_output=True,text=True)
            self.assertEqual(proc.returncode,0,proc.stderr)
            for name in ('compact','guided'):
                base=(ROOT/'lib/workbench.ts').read_text()
                ext=(ROOT/'profiles'/name/'tools.ts').read_text()
                (Path(tmp)/f'lab-{name}.mjs').write_text(base+'\n'+ext)
                p2=subprocess.run(['node',str(ROOT/'tests/replay.mjs'),f'lab-{name}.mjs'],cwd=tmp,
                                  capture_output=True,text=True)
                self.assertEqual(p2.returncode,0,p2.stderr)


if __name__=='__main__':
    unittest.main()
