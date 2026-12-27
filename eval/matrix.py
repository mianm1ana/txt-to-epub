"""Rotate enrollment order and resume each Pi configuration at a repeat boundary."""
import argparse
from pathlib import Path
import subprocess
import sys

ROOT=Path(__file__).resolve().parent
FOCUS=['artifact-order','browser-cli','old-instructions','audit-count','zsh-filter','merge-contract']


def rounds(profiles,repeats):
    for i in range(repeats):
        k=i%len(profiles)
        for profile in profiles[k:]+profiles[:k]:
            yield profile,i+1


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('profiles',nargs='+')
    parser.add_argument('--suite',choices=['dev','focus','holdout','all'],default='dev')
    parser.add_argument('--batch',required=True)
    parser.add_argument('--repeat',type=int,default=5)
    parser.add_argument('--jobs',type=int,choices=range(1,5),default=2)
    args=parser.parse_args()
    selected=FOCUS if args.suite=='focus' else ['--split',args.suite]
    for profile,repeat in rounds(args.profiles,args.repeat):
        cmd=[sys.executable,str(ROOT/'run.py'),'--profile',profile,'--batch',args.batch,
             '--repeat',str(repeat),'--jobs',str(args.jobs),*selected]
        print(profile,repeat,flush=True)
        res=subprocess.run(cmd)
        if res.returncode:
            sys.exit(res.returncode)


if __name__=='__main__':
    main()
