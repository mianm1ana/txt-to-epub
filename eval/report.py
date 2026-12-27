"""Summarize and compare only matched trials. Does not start Pi or inspect history."""
import argparse
import json
from pathlib import Path
import statistics

ROOT=Path(__file__).resolve().parent
KEYS=('case','engine','pi','provider','model','thinking','split')


def records(folder):
    for p in sorted(folder.glob('*.json')):
        yield json.loads(p.read_text())


def select(rows,profile,split):
    by_key={}
    configs=set()
    for row in rows:
        if row['profile']!=profile or (split!='all' and row['split']!=split):
            continue
        key=row['id'],row['rep']
        if key in by_key:
            raise ValueError('Duplicate trial: '+repr(key))
        if row.get('error') or not isinstance(row.get('passed'),bool):
            raise ValueError('Incomplete record: '+repr(key))
        configs.add(row['config'])
        by_key[key]=row
    if len(configs)>1:
        raise ValueError('Profile changed mid-run')
    if not by_key:
        raise ValueError('Missing data for '+profile)
    return by_key


def compare(rows,profiles,split,partial=False):
    arms=[select(rows,p,split) for p in profiles]
    keys=set.intersection(*map(set,arms))
    if not keys or (not partial and any(set(a)!=keys for a in arms)):
        raise ValueError('Trial sets differ. Resume missing runs or use --partial for matched rows only.')
    inputs={}
    for k in sorted(keys):
        for arm in arms:
            signature=tuple(arm[k][f] for f in KEYS)
            if inputs.setdefault(k[0],signature)!=signature:
                raise ValueError('Incompatible trials: '+k[0])
    return [[arm[k] for k in sorted(keys)] for arm in arms]


def stats(xs):
    return {'n':len(xs), 'pass':sum(x['passed'] for x in xs),
            'completed':sum(x['completed'] for x in xs),
            'incidents':sum(bool(x['incidents']) for x in xs),
            'other':sum(not x['passed'] and not x['incidents'] for x in xs),
            'skill':sum(x.get('skillReads',0)>0 for x in xs),
            'calls':sum(len(x['trace']) for x in xs),
            'p50':round(statistics.median(x['seconds'] for x in xs),1),
            'input':sum(x['usage']['input'] for x in xs),
            'cacheRead':sum(x['usage']['cacheRead'] for x in xs),
            'output':sum(x['usage']['output'] for x in xs)}


def table(header,body):
    return '\n'.join('| '+' | '.join(map(str,row))+' |' for row in [header,['---']*len(header),*body])


def summary(arms,profiles):
    ids=sorted({(x['split'],x['id']) for x in arms[0]})
    result=[]
    overview=[]
    splits={x[0] for x in ids}
    for label,split in [('开发','dev'),('留出','holdout'),('合计','all')]:
        if split=="all" and len(splits)==1:
            continue
        for arm,name in zip(arms,profiles):
            selected=[x for x in arm if split=='all' or x['split']==split]
            if not selected:
                continue
            s=stats(selected)
            overview.append([label,name,f"{s['pass']}/{s['n']}",f"{100*s['pass']/s['n']:.1f}%",
                             s['completed'],s['incidents'],s['other'],s['skill'],s['calls'],s['p50']])
    result.append(table(['分组','配置','通过','通过率','任务完成','匹配失误','其他失败','读技能','工具次数','中位秒数'],overview))
    cells=[]
    for split,id in ids:
        entry=[id,split]
        for arm in arms:
            s=stats([x for x in arm if x['id']==id])
            entry.append(f"{s['pass']}/{s['n']} · {s['incidents']} · {s['completed']}")
        cells.append(entry)
    result.append('每格依次为通过次数 / 总次数、匹配历史失误的次数、最终完成次数。遇错后补救成功仍算一次失误。')
    result.append(table(['用例','分组',*profiles],cells))
    result.append('按整次任务计数。历史失误和任务完成可以同时发生。其他失败包括答案不完整、未按要求提供证据或格式不符。')
    return '\n\n'.join(result)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('profiles',nargs='+')
    p.add_argument('--batch',default='main')
    p.add_argument('--split',choices=['dev','holdout','all'],default='all')
    p.add_argument('--partial',action='store_true')
    p.add_argument('--saved',type=Path,help='JSONL archive instead of local trial directory')
    p.add_argument('--export',type=Path,help='Save sanitized matched trial metadata as JSONL')
    args=p.parse_args()
    if args.saved:
        rows=[json.loads(s) for s in args.saved.read_text().splitlines() if s.strip()]
    else:
        rows=[]
        for profile in args.profiles:
            folder=ROOT/'.runs'/args.batch/profile
            errors=[file for file in folder.glob('*.error')
                    if not file.with_suffix('.json').exists() and
                    args.split in ('all',json.loads(file.read_text())['split'])]
            if errors and not args.partial:
                p.error(f'{len(errors)} unresolved infrastructure failures in {profile}')
            rows.extend(records(folder))
    arms=compare(rows,args.profiles,args.split,args.partial)
    if args.export:
        args.export.write_text(''.join(json.dumps(x,ensure_ascii=False)+'\n' for arm in arms for x in arm))
    if args.partial:
        print('阶段数据，仅统计各组已有的配对样本。\n')
    print(summary(arms,args.profiles))


if __name__=='__main__':
    main()
