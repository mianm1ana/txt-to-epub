import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

ROOT=Path(__file__).resolve().parents[2]


class ContextReport(unittest.TestCase):
    def run_report(self,folder,strict=False):
        cmd=['node','scripts/agent-context.mjs']
        if strict:
            cmd.append('--strict')
        result=subprocess.run(cmd,cwd=folder,capture_output=True,text=True)
        return result.returncode,json.loads(result.stdout)

    def test_live_registry(self):
        code,facts=self.run_report(ROOT)
        self.assertEqual(code,0)
        self.assertGreater(len(facts['presets']),0)
        self.assertIn(facts['defaultPreset'],[item['id'] for item in facts['presets']])
        self.assertEqual(len(facts['presets']),len(set(item['id'] for item in facts['presets'])))
        self.assertTrue(all(key.startswith('verify:') for key in facts['checks']))

    def test_missing_and_mismatched_dependency(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder=Path(tmp)
            (folder/'scripts').mkdir()
            (folder/'src/presets').mkdir(parents=True)
            shutil.copy(ROOT/'scripts/agent-context.mjs',folder/'scripts')
            (folder/'src/presets/index.js').write_text(
                "export const PRESETS=[{id:'example', name:'sample'}], DEFAULT_PRESET_ID='example';")
            pkg={'type':'module','scripts':{'verify:tiny':'node tiny.mjs'},
                 'dependencies':{'@test/demo':'1.0.0'}}
            (folder/'package.json').write_text(json.dumps(pkg))
            (folder/'package-lock.json').write_text(json.dumps(
                {'packages':{'node_modules/@test/demo':{'version':'1.0.0'}}}))
            dep=folder/'node_modules/@test/demo'
            for ver,state,code in [(None,'missing',1),('2.0.0','version-mismatch',1),('1.0.0','matched',0)]:
                if ver:
                    dep.mkdir(parents=True,exist_ok=True)
                    (dep/'package.json').write_text(json.dumps({'version':ver}))
                rc,facts=self.run_report(folder,True)
                self.assertEqual(facts['dependencies']['@test/demo'],state)
                self.assertEqual(rc,code)
                self.assertEqual(facts['defaultPreset'],'example')
                self.assertEqual(facts['checks'],['verify:tiny'])
