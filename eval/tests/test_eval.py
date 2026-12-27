"""No subscription or real user files required."""
import json
import os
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
import run
from lib.grade import grade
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
        with self.assertRaises(RuntimeError):
            run.decode(msg(stopReason='stop').replace('openai-codex','other'))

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
        for body,passed in [(good,True),(good.replace('16px','12px'),False)]:
            event=('write',{'path':'src/App.css','content':body},'OK')
            self.assertEqual(grade(c,'',[event])['passed'],passed)

    def test_replay_tools(self):
        with tempfile.TemporaryDirectory() as tmp:
            shutil.copyfile(ROOT/'lib/workbench.ts',Path(tmp)/'lab.mjs')
            proc=subprocess.run(['node',str(ROOT/'tests/replay.mjs')],cwd=tmp,
                                capture_output=True,text=True)
            self.assertEqual(proc.returncode,0,proc.stderr)


if __name__=='__main__':
    unittest.main()
