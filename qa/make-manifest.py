import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

actions = {}
for i in range(16):
    actions[f'select-n{i}'] = {}
actions['material-copper'] = {}
actions['material-rubber'] = {}
for i in range(12):
    actions[f'toggle-p{i}'] = {}
    actions[f'replace-p{i}'] = {}
    actions[f'cutfault-p{i}'] = {}
actions['undo'] = {}
actions['probe'] = {}
actions['test'] = {}
actions['wait'] = {}

str_arr = {'type': 'array', 'items': {'type': 'string'}, 'maxItems': 30}
node_schema = {
    'type': 'object',
    'properties': {
        'id': {'type': 'string'}, 'x': {'type': 'integer'}, 'y': {'type': 'integer'}
    }
}
wire_schema = {
    'type': 'object',
    'properties': {
        'a': {'type': 'string'}, 'b': {'type': 'string'}, 'material': {'type': 'string'}
    }
}
part_schema = {
    'type': 'object',
    'properties': {
        'id': {'type': 'string'}, 'type': {'type': 'string'},
        'a': {'type': 'string'}, 'b': {'type': 'string'},
        'rated': {'type': 'number'}, 'voltage': {'type': 'number'},
        'house': {'type': 'string'}, 'closed': {'type': 'boolean'}, 'blown': {'type': 'boolean'}
    }
}
bulb_schema = {
    'type': 'object',
    'properties': {
        'id': {'type': 'string'}, 'brightness': {'type': 'number'}, 'house': {'type': 'string'}
    }
}
switch_schema = {'type': 'object', 'properties': {'id': {'type': 'string'}, 'closed': {'type': 'boolean'}}}
fuse_schema = {'type': 'object', 'properties': {'id': {'type': 'string'}, 'blown': {'type': 'boolean'}}}
fault_schema = {'type': 'object', 'properties': {'id': {'type': 'string'}, 'state': {'type': 'string'}}}

observation = {
    'type': 'object',
    'required': [
        'levelId', 'district', 'block', 'goal', 'optional', 'light', 'tests', 'selected',
        'material', 'budgetWire', 'budgetRubber', 'wires', 'switches', 'fuses', 'faults',
        'nodes', 'parts', 'bulbs', 'short', 'fuseBlown', 'overload', 'solved', 'turnsLeft', 'stars', 'progress'
    ],
    'properties': {
        'levelId': {'type': 'string'},
        'district': {'type': 'integer', 'minimum': 1, 'maximum': 6},
        'block': {'type': 'integer', 'minimum': 1, 'maximum': 3},
        'goal': {'type': 'array', 'items': {'type': 'string'}, 'maxItems': 6},
        'optional': {'type': 'array', 'items': {'type': 'string'}, 'maxItems': 6},
        'light': {'type': 'integer', 'minimum': 0, 'maximum': 12},
        'tests': {'type': 'integer', 'minimum': 0},
        'selected': {'type': 'string'},
        'material': {'type': 'string'},
        'budgetWire': {'type': 'integer', 'minimum': 0},
        'budgetRubber': {'type': 'integer', 'minimum': 0},
        'wires': {'type': 'array', 'items': wire_schema, 'maxItems': 30},
        'switches': {'type': 'array', 'items': switch_schema, 'maxItems': 12},
        'fuses': {'type': 'array', 'items': fuse_schema, 'maxItems': 12},
        'faults': {'type': 'array', 'items': fault_schema, 'maxItems': 12},
        'nodes': {'type': 'array', 'items': node_schema, 'maxItems': 16},
        'parts': {'type': 'array', 'items': part_schema, 'maxItems': 12},
        'bulbs': {'type': 'array', 'items': bulb_schema, 'maxItems': 8},
        'short': {'type': 'boolean'},
        'fuseBlown': {'type': 'boolean'},
        'overload': {'type': 'boolean'},
        'solved': {'type': 'boolean'},
        'turnsLeft': {'type': 'integer', 'minimum': 0},
        'stars': {'type': 'integer', 'minimum': 0, 'maximum': 3},
        'progress': {'type': 'number', 'minimum': 0, 'maximum': 1}
    }
}

content_ids = [
    'd1b1', 'd1b2', 'd1b3', 'd2b1', 'd2b2', 'd2b3',
    'd3b1', 'd3b2', 'd3b3', 'd4b1', 'd4b2', 'd4b3',
    'd5b1', 'd5b2', 'd5b3', 'd6b1', 'd6b2', 'd6b3'
]

ga = {
    'pipeline': 2,
    'id': 'current-town',
    'title': '전기가 흐르는 마을',
    'subtitle': '밤빛 마을의 전기 퍼즐',
    'version': '0.1.0',
    'engine': 'plain',
    'genre': 'Circuit puzzle',
    'domain': 'Direct-current circuits: closed loops, series and parallel loads, conductors and insulators, shorts and fuses, source voltage and power budget.',
    'knowledgeGoal': 'Read a circuit graph and choose a wiring that lights the target houses at the right brightness without a short.',
    'minutes': 60,
    'entry': 'game/index.html',
    'viewport': {'width': 1280, 'height': 800},
    'claims': {'knowledge': True, 'agents': True},
    'platforms': ['desktop'],
    'orientation': 'any',
    'presentation': 'dom',
    'world': {'layout': 'spatial'},
    'notext': {'textDriven': False, 'endings': 'win-loss'},
    'life': {'cast': 'solo', 'dialogue': 'none', 'depth': 'flat'},
    'ux': {'consequences': 'reaction', 'numericMeters': True, 'turnLimits': False, 'loss': 'meter'},
    'balance': {'strategy': 'choice'},
    'coverage': {'content': content_ids},
    'look': {
        'style': 'paper-cut',
        'dimension': '2d',
        'stylisation': 'Cream paper houses, indigo night, copper traces and glowing windows.',
        'camera': 'Side-on diorama above a cream circuit blueprint',
        'palette': ['#0d1327', '#1b2440', '#f3e8cb', '#c87941', '#ffd166', '#e56b8c', '#6fae7c'],
        'conceit': 'A night town lit by the circuit you wire'
    },
    'art': {'line': 'code', 'staging': {'grounding': 'not-applicable', 'reason': 'The town and board are fixed dioramas; there are no movable cast contacts to ground.'}},
    'onboarding': {'firstAction': 'select-n0'},
    'firstlook': {
        'ko-KR': {
            'about': ['정전이 일어난 밤의 마을에서 전선을 잇고 회로를 시험하는 퍼즐 게임입니다.', '전구를 더 달면 오히려 어두워지는 순간을 직접 확인합니다.', '불이 켜진 마을이 다음 블록을 부릅니다.'],
            'goal': ['첫 집의 불을 켜세요.'],
            'firstAction': ['빈 단자 두 개를 탭하세요.'],
            'confirmed': ['전선이 이어지고 단자가 딸깍 반응합니다.'],
            'nextAction': ['시험을 눌러 마을을 밝히세요.']
        },
        'en': {
            'about': ['A puzzle game about wiring and testing circuits in a town after a blackout.', 'You feel the moment when one more bulb makes the town dimmer.', 'A lit town calls you to the next block.'],
            'goal': ['Light the first house.'],
            'firstAction': ['Tap two open terminals.'],
            'confirmed': ['The wire snaps in and the terminal answers.'],
            'nextAction': ['Press Test to light the town.']
        }
    },
    'anim': {'cases': [
        {'id': 'opening-select', 'seed': 1, 'prefix': [], 'action': 'select-n0'},
        {'id': 'opening-select-other', 'seed': 1, 'prefix': [], 'action': 'select-n1'},
        {'id': 'opening-wire', 'seed': 1, 'prefix': ['select-n0'], 'action': 'select-n2'},
        {'id': 'opening-test', 'seed': 1, 'prefix': ['select-n0', 'select-n2'], 'action': 'test'},
        {'id': 'opening-probe', 'seed': 1, 'prefix': ['select-n0'], 'action': 'probe'},
        {'id': 'opening-undo', 'seed': 1, 'prefix': ['select-n0', 'select-n2'], 'action': 'undo'}
    ]},
    'i18n': {
        'locales': ['ko-KR', 'en'],
        'default': 'ko-KR',
        'dir': 'game/i18n',
        'viewports': {}
    },
    'baselines': {'informed': 'agents/informed.mjs'},
    'playtest': {
        'episodes': 8,
        'randomEpisodes': 12,
        'idleEpisodes': 4,
        'maxSteps': 80,
        'minWinSteps': 3,
        'rollouts': 2,
        'rolloutDepth': 8
    },
    'env': {
        'version': 2,
        'maxSteps': 80,
        'observationSpace': observation,
        'actionSpace': actions,
        'tasks': {
            'splits': {
                'train': {'from': 100000, 'to': 199999},
                'heldout': {'from': 400000, 'to': 499999},
                'showcase': {'from': 700000, 'to': 709999}
            },
            'difficulties': [1, 2, 3, 4, 5, 6],
            'defaultDifficulty': 1,
            'scenarios': ['solo']
        },
        'capabilities': [{
            'id': 'circuit-reasoning',
            'description': 'Read a small DC circuit and wire the target loads to the right source rails without a short, within a wire budget.',
            'eval': {
                'split': 'heldout',
                'difficulties': [1, 2, 3, 4, 5, 6],
                'metrics': ['success', 'stars']
            },
            'leakCheck': 'Change the hidden level id and seed while keeping the public board fixed; the observation and legal actions must not reveal the answer.'
        }]
    }
}

(ROOT / 'ga.json').write_text(json.dumps(ga, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('ga.json written; actions:', len(actions))
