import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def level(ko_title, ko_goal, ko_hint, ko_paper, ko_quote,
          en_title, en_goal, en_hint, en_paper, en_quote):
    return {
        'ko': {'title': ko_title, 'goal': ko_goal, 'hint': ko_hint, 'paper': ko_paper, 'quote': ko_quote},
        'en': {'title': en_title, 'goal': en_goal, 'hint': en_hint, 'paper': en_paper, 'quote': en_quote},
    }

LEVELS = {
'd1b1': level('첫 집의 불', '골목길 첫 집의 불을 켜세요.',
  '전지의 +에서 나온 전기가 전구를 지나 다시 −로 돌아와야 해요.',
  '골목길 첫 집에 불이 들어왔습니다. 마을 사람들이 창문을 열고 밖을 내다봤습니다.',
  '"우리 집이 다시 환해졌어!"',
  'The First House', 'Light the first house on the lane.',
  'Current must leave the battery +, pass through the bulb, and return to −.',
  'The first house on the lane is lit. Neighbours open their windows.',
  '"Our house is bright again!"'),
'd1b2': level('두 집의 불', '스위치를 지나 골목의 두 집을 함께 밝히세요.',
  '한 스위치에서 두 갈래로 나눠도 전기는 모두 흘러요.',
  '골목 두 집이 나란히 불을 밝혔습니다. 아이들이 골목으로 뛰어나왔습니다.',
  '"옆집도 같이 켜졌어!"',
  'Two Houses', 'Light both houses on the lane.',
  'One switch can feed two branches; current still returns to the battery.',
  'Two houses shine side by side. Children run into the lane.',
  '"Next door is lit too!"'),
'd1b3': level('가로등과 집', '두 스위치를 지나 집과 가로등을 켜세요.',
  '스위치마다 다른 길을 지나게 하면 따로 켜고 끌 수 있어요.',
  '가로등이 길을 밝히자 골목길이 한결 넓어 보입니다.',
  '"이제 골목이 무섭지 않아요."',
  'Lamp and House', 'Light the house and the street lamp with their own switches.',
  'Give each switch its own path so you can turn each one on alone.',
  'The street lamp widens the lane. The night feels smaller.',
  '"The lane is not scary now."'),
'd2b1': level('전구 두 개', '빵집과 옆집을 모두 환하게 밝히세요.',
  '전구를 한 줄로 이으면 전압이 나뉘어요. 나란히 이으면 각자 밝아요.',
  '빵집 오븐과 옆집 가로등이 동시에 켜졌습니다. 빵 냄새가 골목을 채웁니다.',
  '"오븐도 가로등도 환해!"',
  'Two Bulbs', 'Make both the bakery and the house shine.',
  'In a row, bulbs share the voltage. Side by side, each gets the full voltage.',
  'The bakery oven and the house lamp come on together. Bread scent fills the lane.',
  '"The oven and the lamp are both bright!"'),
'd2b2': level('오븐과 가로등', '스위치를 지나 오븐과 가로등을 함께 밝히세요.',
  '스위치 뒤에서 길을 나누면 한 번에 둘 다 켜져요.',
  '빵집 오븐이 데워지고 가로등이 켜졌습니다. 손님들이 하나둘 모여듭니다.',
  '"빵 굽는 냄새가 나!"',
  'Oven and Lamp', 'Light the bakery oven and the street lamp together.',
  'Split the path after the switch so one switch lights both.',
  'The oven warms and the lamp glows. Customers drift in.',
  '"Smell that bread!"'),
'd2b3': level('세 집의 불', '세 집을 모두 밝히고, 네 번째 집도 찾아보세요.',
  '전구마다 제 길을 주면 서로 밝기를 빼앗지 않아요.',
  '골목 세 집이 한꺼번에 환해졌습니다. 네 번째 집도 불이 들어왔습니다.',
  '"온 골목이 축제 같아!"',
  'Three Houses', 'Light all three houses, and look for a fourth.',
  'Give every bulb its own path so they do not steal each other\'s brightness.',
  'Three houses flare at once. A fourth window joins them.',
  '"The whole lane feels like a festival!"'),
'd3b1': level('끊긴 전선', '스위치를 지나 실험실 불을 켜세요.',
  '스위치를 지나 끊어진 곳을 구리선으로 이으세요.',
  '학교 실험실에 불이 들어왔습니다. 아이들이 현미경을 꺼냅니다.',
  '"실험실이 살았어!"',
  'The Broken Wire', 'Repair the school lab\'s broken wire.',
  'A copper wire across the gap lets current flow again.',
  'The school lab is lit. Children bring out the microscopes.',
  '"The lab is alive again!"'),
'd3b2': level('고무 조각', '스위치를 지나 집과 가로등을 밝히세요.',
  '스위치를 지나 구리선으로 길을 내세요. 고무는 전기를 막아요.',
  '가로등과 집이 켜졌습니다. 고무 조각은 그대로 길을 막고 있습니다.',
  '"고무는 안 통하는구나!"',
  'The Rubber Piece', 'Light the house and the lamp, but avoid the rubber.',
  'Rubber blocks current. Make the path with copper.',
  'The lamp and house shine. The rubber piece still blocks its own path.',
  '"Rubber really does not conduct!"'),
'd3b3': level('실험실', '스위치를 지나 두 불을 켜고, 세 번째 불도 찾아보세요.',
  '스위치를 지나 끊긴 곳과 막힌 곳을 하나씩 구리로 이어 보세요.',
  '운동장 가로등과 실험실이 함께 켜졌습니다. 밤 운동회 준비가 시작됩니다.',
  '"이제 운동장이 보여!"',
  'The Lab', 'Light the two yard lamps, and find a third.',
  'Bridge each broken or blocked place with copper, one at a time.',
  'The yard lamps and the lab shine together. The night sports day is ready.',
  '"Now we can see the yard!"'),
'd4b1': level('합선 찾기', '퓨즈를 지나 시장의 냉장고 불을 켜세요.',
  '퓨즈를 지나 이어요. 빨간 전선이 전지를 곧바로 잇고 있어요.',
  '시장 냉장고가 다시 돌아갔습니다. 과일들이 차갑게 빛납니다.',
  '"냉장고가 살았어!"',
  'Find the Short', 'Light the market fridge.',
  'A red cable runs straight across the battery. Cut that path.',
  'The market fridge hums again. The fruit glows cold and bright.',
  '"The fridge is back!"'),
'd4b2': level('퓨즈 교체', '퓨즈를 지나 두 불을 켜세요.',
  '퓨즈가 나가면 새 퓨즈로 갈고, 합선을 먼저 끊으세요.',
  '시장 골목 두 불이 켜졌습니다. 상인들이 안도의 한숨을 내쉽니다.',
  '"안전한 회로가 최고야!"',
  'Replace the Fuse', 'Light both lamps in the market lane.',
  'When a fuse blows, replace it and cut the short first.',
  'Two lamps come on in the market lane. The traders breathe out.',
  '"A safe circuit is the best circuit!"'),
'd4b3': level('시장의 냉장고', '퓨즈와 스위치를 지나 냉장고와 가로등을 밝히세요.',
  '퓨즈와 스위치를 지나면 나머지가 안전해져요.',
  '시장 전체에 불이 들어왔습니다. 과일 냉장고가 힘차게 돌아갑니다.',
  '"시장이 다시 살아났어!"',
  'The Market Fridge', 'Protect the fridge and the lamp, and find a third light.',
  'A switch can isolate the damaged branch and keep the rest safe.',
  'The whole market lights up. The fruit fridge runs strong.',
  '"The market is alive again!"'),
'd5b1': level('전지 하나', '네 집 중 세 집을 골라 밝히세요.',
  '낡은 전지는 힘이 약해요. 너무 많이 이으면 모두 어두워져요.',
  '언덕의 세 집이 불을 밝혔습니다. 한 집은 아직 어둡습니다.',
  '"우리 집도 켜 주세요!"',
  'One Battery', 'Choose three of the four houses to light.',
  'An old battery is weak. Too many bulbs make every one dim.',
  'Three houses on the hill are lit. One still waits in the dark.',
  '"Please light our house too!"'),
'd5b2': level('등대의 불', '6V 등대와 3V 집을 함께 밝히세요.',
  '전지를 두 개 직렬로 잇고, 중간에서 3V를 꺼내세요.',
  '등대 불이 바다를 가로질렀습니다. 등대지기가 모자를 흔듭니다.',
  '"배들이 길을 찾겠구나."',
  'The Lighthouse', 'Light the 6V lighthouse and the 3V keeper\'s house.',
  'Put the two batteries in series and take 3V from the middle.',
  'The lighthouse beam crosses the sea. The keeper waves his cap.',
  '"The boats will find their way."'),
'd5b3': level('언덕의 태양광', '태양광을 도와 세 집을 밝히고, 네 번째 집도 노려보세요.',
  '태양광을 전지와 나란히 이으면 힘이 더해져요.',
  '언덕에 햇빛과 전기의 불이 함께 머물렀습니다.',
  '"햇빛이 전기가 되었어!"',
  'Sunlight on the Hill', 'Use the solar panel to light three houses, and reach for a fourth.',
  'Wire the solar panel beside the battery to add its strength.',
  'Sunlight and electric light stay together on the hill.',
  '"Sunlight became electricity!"'),
'd6b1': level('광장 입구', '퓨즈와 스위치를 지나 세 불을 켜세요.',
  '퓨즈와 스위치를 지나 세 갈래로 나누면 광장이 환해져요.',
  '축제 광장 입구가 환해졌습니다. 깃발이 바람에 펄럭입니다.',
  '"축제가 시작되겠어!"',
  'Plaza Gate', 'Light the three lamps at the festival gate.',
  'Pass the fuse and switch, then split into three branches.',
  'The festival gate glows. Bunting flutters in the wind.',
  '"The festival can begin!"'),
'd6b2': level('등대 지기', '등대와 두 집을 밝히세요.',
  '6V는 등대에, 3V는 집에. 전지 사이 중간 지점을 찾으세요.',
  '등대지기의 집과 등대가 함께 빛납니다. 바다 위로 불빛이 번집니다.',
  '"오늘 밤은 밝구나."',
  'The Lighthouse Keeper', 'Light the lighthouse and both houses.',
  '6V for the lighthouse, 3V for the houses. Find the middle of the battery pair.',
  'The keeper\'s house and the lighthouse shine together. Light spreads over the water.',
  '"Tonight is bright."'),
'd6b3': level('축제의 큰 전구', '폭풍을 이기고 퓨즈와 스위치를 지나 모든 불을 켜세요.',
  '끊긴 곳을 잇고, 합선을 끊고, 퓨즈를 갈아 끼우세요. 스위치도 지나야 해요.',
  '폭풍의 밤, 축제 광장의 큰 전구가 켜졌습니다. 마을 전체에 불빛이 물결처럼 번집니다.',
  '"마을의 영웅이야!"',
  'The Great Festival Bulb', 'Beat the storm and light every lamp in the plaza.',
  'Bridge the breaks, cut the short, and replace the fuse.',
  'On the stormy night, the great festival bulb comes on. Light ripples across the whole town.',
  '"Hero of the town!"'),
}

BADGES = {
'closed': ('닫힌 회로', '전지에서 전구를 지나 다시 전지로 돌아오는 길을 만들었어요.', 'Closed Circuit', 'You made a path from the battery, through the bulb, and back.'),
'branch': ('분기 장인', '스위치 두 개로 두 길을 따로 켰어요.', 'Branch Master', 'You used two switches to light two paths separately.'),
'parallel': ('병렬을 알겠어!', '전구 두 개를 나란히 이어 둘 다 환하게 밝혔어요.', 'Parallel!', 'You placed two bulbs side by side and both shone bright.'),
'conductor': ('도체 탐정', '끊긴 전선을 구리로 이어 전기를 통하게 했어요.', 'Conductor Detective', 'You bridged a broken wire with copper.'),
'insulator': ('절연의 눈', '고무가 전기를 막는다는 것을 확인했어요.', 'Eye for Insulation', 'You saw that rubber blocks current.'),
'safety': ('안전 제일', '합선을 찾아 끊고 시장을 지켰어요.', 'Safety First', 'You found a short, cut it, and saved the market.'),
'fuse': ('퓨즈 수호자', '퓨즈를 갈고 안전한 회로를 만들었어요.', 'Fuse Keeper', 'You replaced a fuse and made the circuit safe.'),
'power': ('전력 설계자', '한정된 전지로 세 집을 골라 밝혔어요.', 'Power Planner', 'You chose three houses to light with a limited battery.'),
'volt': ('전압의 눈', '6V와 3V를 나눠 맞는 밝기를 찾았어요.', 'Eye for Voltage', 'You matched 6V and 3V to their bulbs.'),
'solar': ('햇빛 수집가', '태양광을 도와 더 많은 집을 밝혔어요.', 'Sunlight Collector', 'You helped the solar panel light more houses.'),
'storm': ('폭풍의 밤', '폭풍 속에서 축제의 불을 지켰어요.', 'Stormy Night', 'You kept the festival lights on through the storm.'),
'hero': ('마을의 영웅', '열여덟 블록을 모두 밝혔어요.', 'Town Hero', 'You lit all eighteen blocks.'),
'perfect': ('무결점 회로', '여섯 블록에서 별 세 개를 모았어요.', 'Flawless Circuit', 'You earned three stars on six blocks.'),
}

COSMETICS = {
'suit-yellow': ('노란 작업복', '하늘의 기본 작업복.', 'Yellow Overalls', "Haneul's first work suit."),
'suit-sky': ('하늘색 작업복', '맑은 밤하늘 같은 색.', 'Sky Overalls', 'The colour of a clear night sky.'),
'suit-rose': ('분홍 작업복', '축제의 분홍불빛 같은 색.', 'Rose Overalls', 'The colour of festival lights.'),
'hat-helmet': ('안전모', '반짝이는 노란 안전모.', 'Safety Helmet', 'A shiny yellow helmet.'),
'tool-belt': ('구리 공구 벨트', '잘 닦인 구리 공구를 찹니다.', 'Copper Tool Belt', 'Polished copper tools.'),
'bike-red': ('빨간 자전거', '골목을 달리는 빨간 자전거.', 'Red Bicycle', 'A red bike for the lane.'),
'stamp-star': ('별 도장', '전기 신문에 별을 찍습니다.', 'Star Stamp', 'Stamps a star on the newspaper.'),
'lamp-firefly': ('반딧불 램프', '찌릿이 들어 있는 램프.', 'Firefly Lamp', 'A lamp with a firefly inside.'),
'flag-festival': ('축제 깃발', '가방에 꽂은 축제 깃발.', 'Festival Flag', 'A festival flag on the pack.'),
}

DEX = {
'K1': ('닫힌 회로', '전지 +에서 나온 전기가 부품을 지나 −로 돌아와야 전류가 흘러요.', 'Closed Circuit', 'Current flows only when it leaves the battery + through a load and returns to −.'),
'K2': ('직렬과 병렬', '직렬은 전압을 나누고, 병렬은 각자 전압을 받아요.', 'Series and Parallel', 'In series, bulbs share voltage. In parallel, each gets the full voltage.'),
'K3': ('도체와 부도체', '구리는 통하고 고무는 막아요.', 'Conductors and Insulators', 'Copper conducts; rubber blocks.'),
'K4': ('합선과 퓨즈', '부하를 건너뛰는 길은 과전류를 만들고, 퓨즈가 회로를 지켜요.', 'Shorts and Fuses', 'A path around the load makes too much current; a fuse protects the circuit.'),
'K5': ('스위치', '스위치는 길을 열고 닫아 가지를 제어해요.', 'Switches', 'A switch opens or closes a branch.'),
'K6': ('전압과 밝기', '전구는 정격 전압에서 가장 밝고, 너무 높으면 끊어져요.', 'Voltage and Brightness', 'A bulb is brightest at its rated voltage; too much voltage burns it out.'),
'K7': ('전력 예산', '전지는 한정되어 있어 우선순위가 필요해요.', 'Power Budget', 'Batteries are limited, so choose what matters most.'),
}

def build(lang):
    T = {}
    T['title'] = '전기가 흐르는 마을' if lang == 'ko' else 'The Town of Current'
    T['subtitle'] = ('밤빛 마을의 전기 퍼즐' if lang == 'ko'
                     else 'A night-town circuit puzzle')
    T['tagline'] = ('전구를 하나 더 달면 마을이 더 어두워진다 — 전기는 나눠 쓰는 것.' if lang == 'ko'
                    else 'Add one more bulb and the town grows darker. Electricity is shared.')
    T['hud.map'] = '마을 지도' if lang == 'ko' else 'Town map'
    T['hud.help'] = '도움말' if lang == 'ko' else 'Help'
    T['hud.soundOn'] = '소리 끄기' if lang == 'ko' else 'Mute sound'
    T['hud.soundOff'] = '소리 켜기' if lang == 'ko' else 'Unmute sound'
    T['hud.lightLabel'] = '해 지기' if lang == 'ko' else 'Daylight'
    T['hud.lightAria'] = '해 지기 {left}/{max}칸' if lang == 'ko' else 'Daylight {left}/{max}'
    T['hud.starsAria'] = '별 {n}개' if lang == 'ko' else '{n} stars'
    T['district.short'] = '{n}구역' if lang == 'ko' else 'District {n}'
    T['block.short'] = '{n}블록' if lang == 'ko' else 'Block {n}'
    T['district.1'] = '골목길' if lang == 'ko' else 'The Lane'
    T['district.2'] = '빵집 거리' if lang == 'ko' else 'Bakery Street'
    T['district.3'] = '학교 운동장' if lang == 'ko' else 'School Yard'
    T['district.4'] = '시장 골목' if lang == 'ko' else 'Market Lane'
    T['district.5'] = '언덕 마을' if lang == 'ko' else 'Hill Town'
    T['district.6'] = '축제 광장' if lang == 'ko' else 'Festival Plaza'
    T['map.title'] = '밤빛 마을 지도' if lang == 'ko' else 'The Night Town Map'
    T['board.title'] = '회로 도판' if lang == 'ko' else 'Circuit board'
    T['board.parts'] = '이번 블록 부품' if lang == 'ko' else 'Parts in this block'
    T['part.battery'] = '전지' if lang == 'ko' else 'cell'
    T['part.bulb'] = '전구' if lang == 'ko' else 'bulb'
    T['part.switch'] = '스위치' if lang == 'ko' else 'switch'
    T['part.fuse'] = '퓨즈' if lang == 'ko' else 'fuse'
    T['part.solar'] = '태양광' if lang == 'ko' else 'solar'
    T['onboard.start'] = '시작' if lang == 'ko' else 'Start'
    T['onboard.next'] = '이어요' if lang == 'ko' else 'Next'
    T['onboard.test'] = '시험' if lang == 'ko' else 'Test'
    T['board.confirmWire'] = '전선 연결' if lang == 'ko' else 'Wire connected'
    T['board.confirm'] = '단자 {n} 선택' if lang == 'ko' else 'Terminal {n} picked'
    T['board.nodeShort'] = '단자 {n}' if lang == 'ko' else 'T{n}'
    T['board.startPrompt'] = '시작' if lang == 'ko' else 'Start'
    T['board.lightNote'] = '☀ {n}' if lang == 'ko' else '{n}'
    T['board.noteTitle'] = '회로 노트' if lang == 'ko' else 'Circuit note'
    T['board.noteStart'] = '단자를 탭하세요' if lang == 'ko' else 'Tap a terminal'
    T['board.noteSelected'] = '이을 단자를 탭하세요' if lang == 'ko' else 'Tap the other end'
    T['board.noteTest'] = '시험을 누르세요' if lang == 'ko' else 'Press Test'
    T['board.noteSolved'] = '점등!' if lang == 'ko' else 'Lights on!'
    T['board.noteOverload'] = '전압이 높아요. 전원을 나눠 보세요' if lang == 'ko' else 'Too much voltage. Split the supply.'
    T['board.noteDim'] = '어두워요. 다르게 이어 보세요' if lang == 'ko' else 'Dim. Try another path'
    T['board.noteRequired'] = '스위치/퓨즈를 지나서만' if lang == 'ko' else 'Only through the switch/fuse'
    T['board.noteStorm'] = '폭풍! 전선을 다시 이으세요' if lang == 'ko' else 'Storm! Reconnect the wire'
    T['board.noteShort'] = '합선!' if lang == 'ko' else 'A short!'
    T['map.districtBlurb.1'] = '첫 집과 가로등이 있는 좁은 골목' if lang == 'ko' else 'A narrow lane with a first house and a lamp'
    T['map.districtBlurb.2'] = '오븐과 빵 냄새가 가득한 거리' if lang == 'ko' else 'A street full of ovens and bread scent'
    T['map.districtBlurb.3'] = '실험실과 운동장이 있는 학교' if lang == 'ko' else 'A school with a lab and a yard'
    T['map.districtBlurb.4'] = '과일과 냉장고가 있는 시장' if lang == 'ko' else 'A market of fruit and fridges'
    T['map.districtBlurb.5'] = '등대와 집들이 언덕을 따라' if lang == 'ko' else 'Houses and a lighthouse along the hill'
    T['map.districtBlurb.6'] = '축제의 큰 전구가 기다리는 광장' if lang == 'ko' else 'The plaza waiting for its great bulb'
    T['mission.kicker'] = '오늘의 의뢰' if lang == 'ko' else 'Tonight\'s job'
    T['mission.first'] = '단자 두 개를 차례로 탭해 전선을 이어요.' if lang == 'ko' else 'Tap two terminals in turn to lay a wire.'
    T['tool.copper'] = '구리' if lang == 'ko' else 'Copper'
    T['tool.rubber'] = '고무' if lang == 'ko' else 'Rubber'
    T['tool.undo'] = '되돌리기' if lang == 'ko' else 'Undo'
    T['tool.probe'] = '프로브' if lang == 'ko' else 'Probe'
    T['tool.test'] = '시험' if lang == 'ko' else 'Test'
    T['tool.wait'] = '가만히' if lang == 'ko' else 'Wait'
    T['tool.hint'] = '힌트' if lang == 'ko' else 'Hint'
    T['board.node'] = '단자 {n}' if lang == 'ko' else 'Terminal {n}'
    T['board.pick'] = '단자 두 개를 탭하세요' if lang == 'ko' else 'Tap two terminals'
    T['board.selected'] = '단자 {n} 선택됨 · 이을 단자를 탭하세요' if lang == 'ko' else 'Terminal {n} selected · tap the other end'
    T['board.copper'] = '구리' if lang == 'ko' else 'copper'
    T['board.rubber'] = '고무' if lang == 'ko' else 'rubber'
    T['board.cut'] = '합선 끊기' if lang == 'ko' else 'Cut the short'
    T['probe.none'] = '전류 없음' if lang == 'ko' else 'no current'
    T['probe.low'] = '약함' if lang == 'ko' else 'weak'
    T['probe.good'] = '충분' if lang == 'ko' else 'good'
    T['probe.read'] = '{v}V · {label}' if lang == 'ko' else '{v}V · {label}'
    T['notice.required'] = '스위치나 퓨즈를 지나서만 이어 보세요.' if lang == 'ko' else 'Route the lamps through the switch or fuse only.'
    T['notice.storm'] = '폭풍이 전선 하나를 끊었어요.' if lang == 'ko' else 'The storm broke one wire.'
    T['notice.short'] = '합선! 퓨즈가 나갔어요.' if lang == 'ko' else 'A short! The fuse blew.'
    T['notice.overload'] = '전구에 너무 센 전기가 흘렀어요.' if lang == 'ko' else 'That bulb got too much voltage.'
    T['notice.fuse'] = '새 퓨즈를 끼웠어요.' if lang == 'ko' else 'A fresh fuse is in.'
    T['notice.cut'] = '합선을 끊었어요.' if lang == 'ko' else 'Short cut.'
    T['notice.noWire'] = '전선이 부족해요. 되돌려서 다시 쓰세요.' if lang == 'ko' else 'No wire left. Undo to reuse one.'
    T['notice.noRubber'] = '고무 전선이 부족해요.' if lang == 'ko' else 'No rubber wire left.'
    T['notice.probe'] = '프로브로 전압을 쟀어요.' if lang == 'ko' else 'Probe reading taken.'
    T['notice.wait'] = '잠깐 숨을 골랐어요.' if lang == 'ko' else 'A short breath.'
    T['speech.required'] = '스위치나 퓨즈를 지나서만 불이 켜져야 해! 우회로를 끊어 봐.' if lang == 'ko' else 'The lamps must go through the switch or fuse. Remove the bypass.'
    T['speech.storm'] = '폭풍이 전선을 끊었어! 다시 이어 보자!' if lang == 'ko' else 'The storm cut a wire! Reconnect it!'
    T['speech.short'] = '치직! 합선이야. 빨간 전선을 찾아!' if lang == 'ko' else 'Bzzt! A short. Find the red cable!'
    T['speech.overload'] = '앗, 전구가 너무 밝아! 전압이 높아!' if lang == 'ko' else 'Whoa, too bright! The voltage is too high!'
    T['speech.win'] = '불이 켜졌어! 해냈어!' if lang == 'ko' else 'Lights on! You did it!'
    T['speech.fuse'] = '새 퓨즈라면 다시 켤 수 있어!' if lang == 'ko' else 'A fresh fuse and we can try again!'
    T['speech.cut'] = '합선을 끊었어! 이제 안전해.' if lang == 'ko' else 'Short cut! We are safe now.'
    T['speech.dim'] = '어? 왜 이렇게 어두울까?' if lang == 'ko' else 'Huh? Why is it so dim?'
    T['speech.none'] = '음… 아직 불이 안 보여.' if lang == 'ko' else 'Hmm… no light yet.'
    T['speech.firstWire'] = '딸깍! 전선이 이어졌어.' if lang == 'ko' else 'Click! The wire is in.'
    T['speech.hint'] = '찌릿! 할아버지가 알려 줄게.' if lang == 'ko' else 'Zzit! Grandpa has a hint.'
    T['a11y.boardBefore'] = ('회로 도판. 전선 {wires}개, 해 지기 {light}칸. 단자를 두 개 탭해 전선을 이으세요.'
                             if lang == 'ko' else 'Circuit board. {wires} wires, {light} daylight left. Tap two terminals to lay a wire.')
    T['a11y.boardAfter'] = ('회로 도판. 전선 {wires}개, 해 지기 {light}칸. 전구 {total}개 중 {lit}개가 켜졌습니다.'
                            if lang == 'ko' else 'Circuit board. {wires} wires, {light} daylight left. {lit} of {total} bulbs are lit.')
    T['lost.title'] = '해가 졌어요' if lang == 'ko' else 'The sun has set'
    T['lost.body'] = ('마을이 다시 어두워졌어요. 괜찮아요, 다시 해 보자.' if lang == 'ko'
                      else 'The town is dark again. That is all right. Let us try once more.')
    T['lost.retry'] = '다시 시험' if lang == 'ko' else 'Try again'
    T['lost.map'] = '지도' if lang == 'ko' else 'Map'
    T['updates.open'] = '업데이트 내역' if lang == 'ko' else 'Update history'
    T['updates.title'] = '업데이트 내역' if lang == 'ko' else 'Update history'
    T['updates.close'] = '닫기' if lang == 'ko' else 'Close'
    T['updates.design'] = '전기가 흐르는 마을 설계 문서를 쓰고, 밤빛 마을과 18블록 계획을 세웠어요.' if lang == 'ko' else 'Wrote the design for the night town and its 18-block campaign.'
    T['updates.build1'] = '6구역 18블록을 실제로 플레이할 수 있게 만들었어요. 전선 잇기, 시험, 합선, 퓨즈, 전압, 태양광이 들어 있어요.' if lang == 'ko' else 'Built the playable 18-block campaign: wiring, testing, shorts, fuses, voltage and solar power.'
    T['updates.build2'] = '별 3개, 코인, 배지 13종, 전기 신문, 지도, 작업실, 꾸미기, 영어 전환을 넣었어요.' if lang == 'ko' else 'Added stars, coins, 13 badges, the electric newspaper, map, workshop, cosmetics and English.'
    T['updates.playtest1'] = '플레이 테스트에서 스위치 우회와 되돌리기 예산을 고쳤어요.' if lang == 'ko' else 'Playtesting fixed switch bypass and undo budgets.'
    T['updates.playtest2'] = '합선 전선 탭과 폭풍 연출도 고쳤어요.' if lang == 'ko' else 'It also fixed short-cable taps and the storm beat.'
    T['updates.playtest3'] = '태블릿 여백, 달 위치, 드래그 연결도 고쳤어요.' if lang == 'ko' else 'Tablet spacing, the moon and drag wiring are fixed too.'
    T['updates.narrow'] = '화면이 좁거나 세로로 길 때도 마을의 달·집·영웅이 잘리지 않게 넓은 시야로 보여 줘요.' if lang == 'ko' else 'On narrow or tall screens the town widens its view so the moon, houses and hero stay in frame.'
    T['updates.build3'] = '첫 집의 불부터 폭풍의 밤까지 브라우저에서 바로 플레이할 수 있어요.' if lang == 'ko' else 'The first house to the stormy night is playable in the browser.'
    T['help.title'] = '이렇게 놀아요' if lang == 'ko' else 'How to play'
    T['help.step1'] = '도판의 단자 두 개를 차례로 탭해 전선을 이어요.' if lang == 'ko' else 'Tap two terminals on the board to lay a wire.'
    T['help.step2'] = '스위치를 눌러 회로를 열고 닫아요. 퓨즈가 나가면 갈아 끼워요.' if lang == 'ko' else 'Tap a switch to open or close it. Replace a blown fuse.'
    T['help.step3'] = '시험을 누르면 마을의 불이 켜져요. 어두우면 프로브로 전압을 재요.' if lang == 'ko' else 'Press Test to light the town. If it is dim, probe the voltage.'
    T['help.step4'] = '합선이 나면 빨간 전선을 찾아 끊어요.' if lang == 'ko' else 'If a short sparks, find the red cable and cut it.'
    T['help.sound'] = '소리' if lang == 'ko' else 'Sound'
    T['help.motion'] = '움직임 줄이기' if lang == 'ko' else 'Reduce motion'
    T['help.english'] = 'English' if lang == 'ko' else '한국어'
    T['help.reset'] = '저장 지우기' if lang == 'ko' else 'Erase save'
    T['help.close'] = '알겠어요' if lang == 'ko' else 'Got it'
    T['help.confirmReset'] = ('저장한 별, 코인, 배지가 모두 사라져요. 지울까요?' if lang == 'ko'
                              else 'Stars, coins and badges will be lost. Erase the save?')
    T['safety.short'] = '실제 전기는 위험해요. 어른과 함께 다뤄요.' if lang == 'ko' else 'Real electricity is dangerous. Work with an adult.'
    T['safety.long'] = ('실제 전기는 위험해요. 이 게임의 회로는 안전한 가상 회로예요. 집에서는 어른과 함께 전기를 다뤄요.'
                        if lang == 'ko' else 'Real electricity is dangerous. The circuits here are safe and pretend. At home, work with electricity only with an adult.')
    T['paper.masthead'] = '밤빛 마을 전기 신문' if lang == 'ko' else 'The Night Town Electric Gazette'
    T['paper.headline.1'] = '불이 켜졌다 — {title}' if lang == 'ko' else 'Lights On — {title}'
    T['paper.headline.2'] = '안전하게 불을 밝혔다 — {title}' if lang == 'ko' else 'A Safe Light — {title}'
    T['paper.headline.3'] = '완벽한 점등! 마을이 환해졌다 — {title}' if lang == 'ko' else 'A Perfect Light! The Town Shines — {title}'
    T['paper.stamp'] = '밤빛 마을 전기 기사' if lang == 'ko' else 'NIGHT TOWN ELECTRICIAN'
    T['paper.wires'] = '전선 {n}개' if lang == 'ko' else '{n} wires'
    T['paper.newBadge'] = '새 배지' if lang == 'ko' else 'New badge'
    T['paper.perfect'] = '무결점 회로' if lang == 'ko' else 'Flawless circuit'
    T['paper.next'] = '다음: {title}' if lang == 'ko' else 'Next: {title}'
    T['paper.finale'] = '폭풍의 밤이 지나고 마을에 축제가 열렸습니다.' if lang == 'ko' else 'The storm passed and the town festival began.'
    T['paper.nextBtn'] = '다음 블록' if lang == 'ko' else 'Next block'
    T['paper.mapBtn'] = '지도 보기' if lang == 'ko' else 'Open map'
    T['paper.close'] = '닫기' if lang == 'ko' else 'Close'
    T['paper.empty'] = '아직 전기 신문이 없어요. 첫 블록을 끝내 보세요.' if lang == 'ko' else 'No newspapers yet. Finish a block.'
    T['paper.itemTitle'] = '{title} · 전기 신문' if lang == 'ko' else '{title} · Gazette'
    T['rank.apprentice'] = '견습 전기 기사' if lang == 'ko' else 'Apprentice Electrician'
    T['rank.engineer'] = '전기 기사' if lang == 'ko' else 'Electrician'
    T['rank.master'] = '회로 마스터' if lang == 'ko' else 'Circuit Master'
    T['rank.hero'] = '마을의 영웅' if lang == 'ko' else 'Town Hero'
    T['rank.now'] = '지금 칭호: {rank}' if lang == 'ko' else 'Current title: {rank}'
    T['badges.lead'] = '배지 {n}/{total}개를 모았어요.' if lang == 'ko' else '{n}/{total} badges collected.'
    T['badges.locked'] = '아직 모르는 배지' if lang == 'ko' else 'An undiscovered badge'
    T['badge.perfect.desc'] = ('여섯 블록에서 별 세 개를 모았어요.' if lang == 'ko' else 'Earn three stars on six blocks.')
    T['shop.lead'] = '코인 {coins}개로 꾸밀 수 있어요.' if lang == 'ko' else 'Spend {coins} coins on a look.'
    T['shop.equipped'] = '장착 중' if lang == 'ko' else 'Equipped'
    T['shop.equip'] = '장착' if lang == 'ko' else 'Equip'
    T['shop.buy'] = '사기 · {n}코인' if lang == 'ko' else 'Buy · {n} coins'
    T['shop.needCoins'] = '코인이 조금 더 필요해요.' if lang == 'ko' else 'You need a few more coins.'
    T['dex.lead'] = '플레이하며 만난 회로의 법칙이에요.' if lang == 'ko' else 'The circuit laws you meet in play.'
    T['dex.locked'] = '아직 만나지 못한 법칙이에요.' if lang == 'ko' else 'A law you have not met yet.'
    for k, (ko_n, ko_d, en_n, en_d) in BADGES.items():
        T[f'badge.{k}.name'] = ko_n if lang == 'ko' else en_n
        T[f'badge.{k}.desc'] = ko_d if lang == 'ko' else en_d
    for k, (ko_n, ko_d, en_n, en_d) in COSMETICS.items():
        T[f'cosmetic.{k}.name'] = ko_n if lang == 'ko' else en_n
        T[f'cosmetic.{k}.desc'] = ko_d if lang == 'ko' else en_d
    for k, (ko_n, ko_d, en_n, en_d) in DEX.items():
        T[f'dex.{k}.name'] = ko_n if lang == 'ko' else en_n
        T[f'dex.{k}.desc'] = ko_d if lang == 'ko' else en_d
    return T

ko = build('ko')
en = build('en')
for code, val in LEVELS.items():
    for lang in ('ko', 'en'):
        for field, text in val[lang].items():
            ko[f'level.{code}.{field}'] = val['ko'][field]
            en[f'level.{code}.{field}'] = val['en'][field]

missing = set(ko) ^ set(en)
if missing:
    raise SystemExit(f'locale key mismatch: {sorted(missing)[:20]}')

# Every value must be a string.
for table, name in ((ko, 'ko'), (en, 'en')):
    for k, v in table.items():
        if not isinstance(v, str):
            raise SystemExit(f'{name}: non-string value at {k}')

(ROOT / 'game' / 'i18n').mkdir(parents=True, exist_ok=True)
(ROOT / 'game' / 'i18n' / 'ko-KR.json').write_text(json.dumps(ko, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
(ROOT / 'game' / 'i18n' / 'en.json').write_text(json.dumps(en, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'ko-KR: {len(ko)} keys, en: {len(en)} keys')
