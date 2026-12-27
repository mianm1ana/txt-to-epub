"""Explicit review boundary. Provenance, history and grading rules stay local."""
import hashlib
import json
from pathlib import Path


def fingerprint(x):
    return hashlib.sha256(json.dumps(x,sort_keys=True,ensure_ascii=False).encode()).hexdigest()


def material(case):
    return {k:case[k] for k in ('prompt','workspace','project')}


def verify(config, cases):
    approved=json.loads((Path(__file__).resolve().parents[1]/'synthetic.json').read_text())
    if fingerprint(config) not in approved['profiles'].values():
        raise ValueError('Profile has not been reviewed for synthetic-only runs')
    for case in cases:
        if fingerprint(material(case))!=approved['cases'].get(case['id']):
            raise ValueError('Unreviewed fixture: '+case['id'])
