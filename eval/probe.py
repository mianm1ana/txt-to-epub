"""Optional Pi smoke test with fixed markers. No history or project files."""
from run import MODEL, PROVIDER, trial


def main():
    config = {
        'system': 'System marker is s11. Respond with the requested JSON only.',
        'agents': 'Agent marker is a18.',
        'claude': 'Claude marker is b42.',
        'project': '',
        'skills': ['---\nname: sample\ndescription: Skill marker is c36.\n---\nProbe'],
        'tools': '',
    }
    case = {
        'prompt': 'Use read on marker.txt. Return a JSON object with keys system, agent, '
                  'claude, skill (from description), tool (from file), each containing its marker.',
        'workspace': {'files': {'marker.txt': 'd97'}},
        'grade': {
            'answer': dict(system='s11', agent='a18', claude='b42', skill='c36', tool='d97'),
            'evidence': {'read': '^d97$'},
        },
    }
    result = trial(case, config, 75)
    if not result.get('passed'):
        raise SystemExit(result.get('error') or 'Missing markers: '+str(result['missing']))
    print(PROVIDER, MODEL, 'all five markers verified')


if __name__ == '__main__':
    main()
