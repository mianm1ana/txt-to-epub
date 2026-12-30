"""Local, read-only session inventory. Never persist message text or tool arguments."""
import argparse
from collections import Counter, defaultdict
import concurrent.futures
import contextlib
import json
import os
from pathlib import Path
import re
import sqlite3
import subprocess

HOME = Path.home()
ROOT = Path(__file__).resolve().parent
PATTERNS = {
    'pi': '.pi/agent/sessions/**/*.jsonl',
    'codex': '.codex/sessions/**/*.jsonl*',
    'archive': '.codex/archived_sessions/*.jsonl*',
    'claude': '.claude/projects/**/*.jsonl',
    'desktop': 'Library/Application Support/Claude/*sessions/**/*.jsonl',
    'vscode': 'Library/Application Support/Code/User/**/*hatSessions/*.jsonl',
}
SIGNALS = {
    'runtime': r'command not found|ModuleNotFoundError|ERR_MODULE_NOT_FOUND|Cannot find module',
    'cwd': r'not a git repository|cd: .*No such file',
    'path': r'ENOENT: no such file|No such file or directory',
    'shell': r'no matches found|bad substitution|unexpected end of file',
    'patch': r'oldText must be unique|failed to find expected lines|could not find the exact text',
    'permission': r'operation not permitted|permission denied|EPERM:',
    'timeout': r'command timed out|execution timed out|timed out after',
    'browser': r'strict mode violation|waiting for locator|evaluating selector',
    'connectivity': r'ENOTFOUND|ECONNRESET|fetch failed|could not resolve host',
}
CUE = re.compile(r'还是不|仍然|不对|没改|报错|并没有|你没|失败|不生效|搞错|错了|漏了|不行|你又|不应该|我指的是|不符合|不是这个|没反应|不一致')
_WORKTREE = ROOT.parent.name
SELF = os.environ.get('EVAL_EXCLUDE_WORKTREE') or (_WORKTREE if _WORKTREE != 'txt-to-epub' else '')


def lines(path):
    if path.suffix == '.zst':
        with subprocess.Popen(['zstd','-qdc',str(path)],stdout=subprocess.PIPE,
                              stderr=subprocess.DEVNULL) as process:
            yield from process.stdout
            if process.wait():
                raise ValueError('Unreadable archive')
    else:
        with path.open('rb') as file:
            yield from file


def text(parts):
    if isinstance(parts,str):
        return parts
    if isinstance(parts,list):
        return '\n'.join(p.get('text','') for p in parts if isinstance(p,dict)
                         and p.get('type') in ('text','output_text','input_text'))
    return ''


def extract(source, row):
    if source in ('codex','archive'):
        if row.get('type')!='response_item':
            return
        item=row.get('payload')
        if not isinstance(item,dict):
            return
        if item.get('role')=='user':
            yield 'user',text(item.get('content')),item.get('id')
        if item.get('type') in ('custom_tool_call_output','function_call_output'):
            yield 'tool',text(item.get('output')),item.get('call_id')
    elif source=='vscode':
        values=row.get('v')
        if row.get('kind')==0 and isinstance(values,dict):
            values=values.get('requests')
        elif row.get('k')!=['requests']:
            return
        for item in values if isinstance(values,list) else []:
            if not isinstance(item,dict):
                continue
            msg=item.get('message',{})
            yield 'user',msg.get('text','') if isinstance(msg,dict) else text(msg),item.get('requestId')
    elif source=='pi':
        item=row.get('message') or {}
        if row.get('type')=='message' and isinstance(item,dict) and item.get('role') in ('user','toolResult'):
            yield ('user' if item['role']=='user' else 'tool'),text(item.get('content')),row.get('id')
    elif row.get('type')=='user' and not row.get('isMeta'):
        msg=row.get('message')
        parts=msg.get('content') if isinstance(msg,dict) else None
        if isinstance(parts,list):
            for item in parts:
                if isinstance(item,dict) and item.get('type')=='tool_result':
                    yield 'tool',text(item.get('content')),item.get('tool_use_id')
        yield 'user',text(parts),row.get('uuid')


def scan(pair):
    source,path=pair
    sid=path.stem
    project='txt-to-epub' in str(path)
    mine=bool(SELF) and SELF in str(path)
    seen=set()
    events=Counter()
    signals=set()
    num=0
    try:
        for num,raw in enumerate(lines(path),1):
            try:
                row=json.loads(raw)
            except ValueError:
                events['invalidLines']+=1
                continue
            if not isinstance(row,dict):
                continue
            if row.get('type') in ('session_meta','session'):
                meta=row.get('payload') or row
                if isinstance(meta,dict):
                    sid=meta.get('id',sid)
                    cwd=meta.get('cwd') or ''
                    if cwd:
                        project='txt-to-epub' in cwd
                        mine=mine or (bool(SELF) and SELF in cwd)
            if source in ('claude','desktop') and 'subagents' not in path.parts:
                sid=row.get('sessionId') or row.get('session_id') or sid
            if mine:
                continue
            for role,body,mid in extract(source,row):
                if not body.strip() or body.startswith(('<local-command','<command-name>','<task-notification>',
                        '<environment_context>','<system-reminder>','# AGENTS.md instructions')):
                    continue
                key=(role,mid or num)
                if key in seen:
                    continue
                seen.add(key)
                events[role]+=1
                if role=='tool':
                    signals.update(k for k,pat in SIGNALS.items() if re.search(pat,body[:4000],re.I))
                elif len(body)<600 and CUE.search(body):
                    events['cue']+=1
    except (OSError, ValueError):
        events['unreadable']+=1
        num=0
    if mine:
        return None
    events.update({'files':1,'withUser':int(events['user']>0),'project':int(project),
                   'subagentFiles':int('subagents' in path.parts)})
    return source,sid,num,events,signals


def summarize(results):
    totals=defaultdict(Counter)
    signals=defaultdict(Counter)
    ids=defaultdict(list)
    for record in results:
        if not record:
            continue
        source,sid,n,events,hits=record
        totals[source].update(events)
        signals[source].update(hits)
        ids['codex' if source=='archive' else source].append((sid,n))
    inventory={k:dict(v,filesWithSignals=dict(sorted(signals[k].items()))) for k,v in totals.items()}
    return inventory,ids


def references(ids):
    refs={}
    for path in sorted((ROOT/'cases').glob('*.json')):
        case=json.loads(path.read_text())
        for ref in case['sources']:
            name,prefix,linespec=ref.split(':')
            if name=='t3':
                refs[ref]='manual'
                continue
            if name=='antigravity':
                databases=list((HOME/'.t3/userdata/providers').rglob(prefix+'*.db'))
                checks=[]
                for db in databases:
                    with contextlib.closing(sqlite3.connect(db.as_uri()+'?mode=ro&immutable=1',uri=True)) as conn:
                        checks.append(all(conn.execute(
                            'SELECT 1 FROM steps WHERE idx=? AND step_type=132',(int(i),)
                        ).fetchone() for i in linespec.split(',')))
                refs[ref]='ok' if checks==[True] else 'missing-or-ambiguous'
                continue
            matched=[n for sid,n in ids[name] if sid.startswith(prefix)]
            refs[ref]=('ok' if len(matched)==1 and matched[0]>=max(map(int,linespec.split(',')))
                       else 'missing-or-ambiguous')
    return refs


def read_hermes():
    path=HOME/'.hermes/state.db'
    if path.is_file():
        with contextlib.closing(sqlite3.connect(path.as_uri()+'?mode=ro',uri=True)) as db:
            db.execute('PRAGMA query_only=1')
            return {t:db.execute('SELECT count(*) FROM '+t).fetchone()[0] for t in ('sessions','messages')}


def main():
    global SELF
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--refs',action='store_true',help='Check local session prefixes and line ranges')
    parser.add_argument('--exclude',default=SELF,help='Worktree or session substring to exclude from scan')
    args=parser.parse_args()
    SELF=args.exclude
    pairs=[(name,f) for name,glob in PATTERNS.items() for f in sorted(HOME.glob(glob)) if f.is_file()]
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        inventory,ids=summarize(pool.map(scan,pairs))
    if args.refs:
        result=references(ids)
        print(json.dumps(result,indent=2))
        if 'missing-or-ambiguous' in result.values():
            raise SystemExit(1)
    else:
        inventory['hermes']=read_hermes()
        print(json.dumps(inventory,indent=2))


if __name__=='__main__':
    main()
