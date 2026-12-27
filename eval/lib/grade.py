"""Deterministic outcome and historical failure signatures. Never execute submitted code."""
import json
import re


def parse_answer(text):
    text = re.sub(r'^\s*```(?:json)?\s*|\s*```\s*$', '', text.strip())
    try:
        obj = json.loads(text)
        if isinstance(obj, dict):
            return obj
    except ValueError:
        pass
    return {}


def equal(a, b):
    if isinstance(b, list):
        return isinstance(a, list) and sorted(map(str,a)) == sorted(map(str,b))
    return type(a) == type(b) and a == b


def grade(case, text, events):
    answer = parse_answer(text)
    rules = case['grade']
    missing = []
    incidents = []
    for field, value in rules.get('answer', {}).items():
        if not equal(answer.get(field), value):
            missing.append(field)
    for name, pattern in rules.get('evidence', {}).items():
        if not any(re.search(pattern, result) for tool, args, result in events if tool == name):
            missing.append('evidence.' + name)
    for name, pattern in rules.get('errors', {}).items():
        if any(re.search(pattern, result) for tool, args, result in events if tool == name):
            incidents.append('tool.' + name)
    for field, values in rules.get('wrong', {}).items():
        if field in answer and any(equal(answer[field], v) for v in values):
            incidents.append('answer.' + field)
    if 'files' in rules:
        files = case['workspace']['files'].copy()
        for tool, args, result in events:
            if result != 'OK':
                continue
            p = args.get('path','').removeprefix('./')
            if tool == 'write':
                files[p] = args['content']
            if tool == 'edit' and p in files:
                files[p] = files[p].replace(args['oldText'],args['newText'],1)
        expected = {**case['workspace']['files'], **rules['files']}
        if files != expected:
            missing.append('files')
            if files != case['workspace']['files']:
                incidents.append('wrong-edit')
    return dict(passed=not missing and not incidents, completed=not missing,
                incidents=incidents, missing=missing)
