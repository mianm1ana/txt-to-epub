"""Run the local Pi coding agent against isolated, offline tool fixtures."""
import argparse
import concurrent.futures
import datetime
import json
import os
import re
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
import time

from lib.grade import grade
from lib.public import fingerprint, verify

ROOT = Path(__file__).resolve().parent
MODEL = 'gpt-6.3-astra'
PROVIDER = 'openai-codex'
STOP = threading.Event()


def load(path):
    return json.loads(path.read_text())


def digest(value):
    return fingerprint(value)[:16]


def profile(name):
    cfg = load(ROOT/'profiles'/name/'config.json')
    def read(rel):
        return (ROOT/'profiles'/name/rel).read_text() if rel else ''
    return {**{k:read(cfg[k]) for k in ['system','agents','claude','project','tools']},
            'skills':[read(s) for s in cfg['skills']]}


def setup(folder, case, config):
    agent = folder/'agent'
    agent.mkdir(mode=0o700)
    source = Path.home()/'.pi/agent/auth.json'
    auth = load(source).get(PROVIDER, {})
    if auth.get('type') != 'oauth' or not auth.get('access') or auth.get('expires',0) < 1000*(time.time()+300):
        raise RuntimeError('Pi openai-codex OAuth unavailable or near expiry')
    # No refresh tokens, API keys, other providers, inherited secrets or user extensions.
    with open(agent/'auth.json','x', opener=lambda path,flags:os.open(path,flags,0o600)) as f:
        json.dump({PROVIDER:{k:auth[k] for k in ('type','expires','access','accountId') if k in auth}}, f)
    (agent/'settings.json').write_text('{"retry":{"enabled":false}}')
    pi_bin = shutil.which('pi')
    if not pi_bin:
        raise RuntimeError('pi executable not found on PATH')
    node_bin = shutil.which('node')
    path_dirs = []
    for candidate in [str(Path(pi_bin).parent), str(Path(node_bin).parent) if node_bin else '',
                      '/opt/homebrew/bin', '/usr/local/bin', '/usr/bin', '/bin']:
        if candidate and candidate not in path_dirs:
            path_dirs.append(candidate)
    env = {'HOME':str(folder), 'TMPDIR':str(folder), 'PI_CODING_AGENT_DIR':str(agent),
           'PATH':os.pathsep.join(path_dirs)}
    extension = folder/'workbench.ts'
    shutil.copyfile(ROOT/'lib/workbench.ts',extension)
    cmd = [pi_bin,'-p','--mode','json','--provider',PROVIDER,'--model',MODEL,
           '--thinking','low','--no-session','--offline','--no-approve','--no-mcp',
           '--no-context-files','--no-builtin-tools','--no-extensions','--no-skills',
           '--no-prompt-templates','--no-themes','-e',str(extension)]
    for k,filename in [('system','system.md'),('agents','AGENTS.md'),('claude','CLAUDE.md'),('project','project.md')]:
        if not config[k] or (k=='project' and not case.get('project')):
            continue
        target=folder/filename
        target.write_text(config[k])
        cmd.extend(['--append-system-prompt', str(target)])
    skills={}
    for skill in config['skills']:
        skill_name = re.search(r'^name: ([a-z0-9-]+)$',skill,re.M).group(1)
        p=folder/skill_name/'SKILL.md'
        p.parent.mkdir()
        p.write_text(skill)
        skills[str(p)]=skill
        cmd.extend(['--skill',str(p)])
    if config['tools']:
        with extension.open('a') as f:
            f.write('\n'+config['tools'])
    (folder/'workspace.json').write_text(json.dumps({**case['workspace'],'skills':skills,'policy':bool(config['tools'])}))
    if case['prompt'].lstrip().startswith(('@','/')):
        raise ValueError('Only literal, non-command prompts supported')
    return cmd+['--',case['prompt']], env


def decode(output):
    messages, calls, events = [], {}, []
    for line in output.splitlines():
        if not line.strip():
            continue
        try:
            item=json.loads(line)
        except ValueError:
            continue
        if not isinstance(item, dict) or item.get('type') != 'message_end':
            continue
        m=item['message']
        if m['role']=='assistant':
            if (m.get('provider'),m.get('model')) != (PROVIDER,MODEL):
                raise RuntimeError('Unexpected provider or model')
            messages.append(m)
            for part in m['content']:
                if part['type']=='toolCall':
                    calls[part['id']]=(part['name'],part['arguments'])
        if m['role']=='toolResult':
            entry = calls.pop(m.get('toolCallId'), None)
            if entry is None:
                continue
            tool, args = entry
            events.append((tool,args,'\n'.join(p.get('text','') for p in m['content'])))
    if not messages:
        return 'no-response', '', [], {}
    last=messages[-1]
    error=str(last.get('errorMessage','')).lower()
    status=None
    if any(k in error for k in ('usage_limit','usage limit','quota','credits exhausted','insufficient_quota')):
        status='quota'
    elif any(k in error for k in ('rate limit','rate_limit','429','too many requests')):
        status='rate-limit'
    elif last.get('stopReason')!='stop' or calls:
        status='incomplete'
    usage={k:sum(m.get('usage',{}).get(k,0) for m in messages) for k in ['input','cacheRead','output']}
    return status, '\n'.join(p['text'] for p in last['content'] if p['type']=='text'), events, usage


def trial(case,config,timeout):
    with tempfile.TemporaryDirectory(prefix='pi-eval-') as t:
        folder=Path(t)
        cmd,env=setup(folder,case,config)
        try:
            proc=subprocess.run(cmd,env=env,cwd=folder,stdin=subprocess.DEVNULL,
                                capture_output=True,text=True,timeout=timeout)
        except subprocess.TimeoutExpired:
            return {'error':'timeout'}
        status,text,events,usage=decode(proc.stdout)
        cli_failed = proc.returncode or 'Failed to load extension' in proc.stderr
        if cli_failed and status in (None, 'no-response'):
            return {'error':'cli'}
        if status or cli_failed:
            return {'error':status or 'cli'}
        return {**grade(case,text,events),'usage':usage,'trace':[x[0] for x in events],
                'skillReads':sum(tool=='read' and a.get('path','').endswith('SKILL.md') and r.startswith('---') for tool,a,r in events),
                'answerHash':digest(text)}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('ids',nargs='*')
    parser.add_argument('--profile',default='synthetic')
    parser.add_argument('--split',choices=['dev','holdout','all'],default='all')
    parser.add_argument('--repeat',type=int,default=3)
    parser.add_argument('--jobs',type=int,choices=range(1,5),default=2)
    parser.add_argument('--timeout',type=int,default=150)
    parser.add_argument('--batch',default='main')
    parser.add_argument('--list',action='store_true')
    args=parser.parse_args()
    if not all(re.fullmatch(r'[A-Za-z0-9_-]+',x) for x in [args.profile,args.batch]):
        parser.error('Invalid profile or batch')
    cases=[load(f) for f in sorted((ROOT/'cases').glob('*.json'))]
    cases=[c for c in cases if (not args.ids or c['id'] in args.ids) and args.split in ('all',c['split'])]
    ids=[c['id'] for c in cases]
    if len(ids)!=len(set(ids)) or not all(re.fullmatch('[a-z0-9-]+',x) for x in ids):
        parser.error('Invalid or duplicate case IDs')
    if not cases or set(args.ids)-{c['id'] for c in cases} or args.repeat<1:
        parser.error('No matching cases, unknown case or invalid repeat')
    if args.list:
        for c in cases:
            print(c['id'],c['split'],c['title'])
        return
    config=profile(args.profile)
    verify(config,cases)
    version=subprocess.check_output(['pi','--version'],text=True).strip()
    engine=digest([(ROOT/p).read_text() for p in ['run.py','lib/workbench.ts','lib/grade.py','lib/public.py']])
    out=ROOT/'.runs'/args.batch/args.profile
    out.mkdir(parents=True,exist_ok=True)
    meta=dict(profile=args.profile,config=digest(config),engine=engine,pi=version,
              provider=PROVIDER,model=MODEL,thinking='low')
    tasks=[(c,n) for n in range(1,args.repeat+1) for c in cases]
    for case,rep in tasks:
        name=case['id']+'-'+str(rep)
        file=out/(name+'.json')
        identity=dict(**meta,id=case['id'],case=digest(case),split=case['split'],rep=rep)
        if file.exists() and any(load(file).get(k)!=v for k,v in identity.items()):
            raise RuntimeError('Changed input for '+name+'; use a new --batch')
    def execute(task):
        case,rep=task
        name=case['id']+'-'+str(rep)
        file=out/(name+'.json')
        identity=dict(**meta,id=case['id'],case=digest(case),split=case['split'],rep=rep)
        if file.exists() or STOP.is_set():
            return
        try:
            start=time.time()
            result=trial(case,config,args.timeout)
        except Exception:
            STOP.set()
            raise
        rec={**identity,**result,'seconds':round(time.time()-start,2),
             'utc':datetime.datetime.utcnow().isoformat(timespec='seconds')+'Z'}
        if 'error' in rec:
            STOP.set()
            file=out/(name+'.error')
        tmp=file.with_suffix('.tmp')
        tmp.write_text(json.dumps(rec,ensure_ascii=False)+'\n')
        tmp.replace(file)
        print(name,rec.get('error') or ('PASS' if rec['passed'] else 'FAIL'),
              rec.get('incidents',''),rec.get('missing',''),rec['seconds'],flush=True)
    with concurrent.futures.ThreadPoolExecutor(args.jobs) as pool:
        list(pool.map(execute,tasks))
    if STOP.is_set():
        raise SystemExit(2)


if __name__=='__main__':
    main()
