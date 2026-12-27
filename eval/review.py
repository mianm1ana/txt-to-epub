"""Print exactly the hand-authored inputs to review before adding their hashes."""
import argparse
import json
from lib.public import fingerprint,material
from run import ROOT,load,profile


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    options=parser.add_mutually_exclusive_group(required=True)
    options.add_argument('--case',choices=sorted(p.stem for p in (ROOT/'cases').glob('*.json')))
    options.add_argument('--profile',choices=sorted(p.name for p in (ROOT/'profiles').iterdir() if p.is_dir()))
    args=parser.parse_args()
    if args.case:
        value=material(load(ROOT/'cases'/(args.case+'.json')))
    else:
        if args.profile=='base':
            parser.error('Local instruction snapshots are not a synthetic profile')
        value=profile(args.profile)
    print(json.dumps(value,indent=2,ensure_ascii=False))
    print(fingerprint(value))


if __name__=='__main__':
    main()
