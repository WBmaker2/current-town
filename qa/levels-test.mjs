// Level solvability and misconception checks. Run: node qa/levels-test.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game/rules.js', import.meta.url), 'utf8');
const context = { window: {}, location: { search: '' }, console };
vm.createContext(context);
vm.runInContext(source, context);
const RULES = context.window.GAME_RULES;
const LEVELS = RULES.levels;

function fresh(id) {
  context.window.GA_LEVEL_ID = id;
  return RULES.init(1, {});
}
function play(S, actions) {
  for (const id of actions) RULES.apply(S, id);
  return S;
}
function wire(a, b) { return [`select-n${a}`, `select-n${b}`]; }
function wires(pairs) { return pairs.flatMap(([a, b]) => wire(a, b)); }

const SOLUTIONS = {
  d1b1: wires([[0, 2]]),
  d1b2: wires([[0, 2], [3, 4], [3, 6], [5, 1], [7, 1]]),
  d1b3: wires([[0, 2], [3, 6], [7, 1], [0, 4], [5, 8], [9, 1]]),
  d2b1: wires([[0, 2], [3, 1], [0, 4], [5, 1]]),
  d2b2: wires([[0, 2], [3, 4], [3, 6], [5, 1], [7, 1]]),
  d2b3: wires([[0, 2], [3, 1], [0, 4], [5, 1], [0, 6], [7, 1]]),
  d3b1: wires([[0, 2], [3, 4], [5, 1]]),
  d3b2: wires([[0, 2], [3, 4], [3, 6], [5, 1], [7, 1]]),
  d3b3: wires([[0, 2], [3, 4], [3, 6], [5, 1], [7, 1]]),
  d4b1: ['cutfault-p3', ...wires([[0, 2], [3, 4], [5, 1]])],
  d4b2: ['cutfault-p4', ...wires([[0, 2], [3, 4], [3, 6], [5, 1], [7, 1]])],
  d4b3: ['cutfault-p6', 'cutfault-p7', ...wires([[0, 2], [3, 4], [5, 6], [7, 1], [5, 8], [9, 1]])],
  d5b1: wires([[0, 4], [5, 1], [0, 6], [7, 1], [0, 8], [9, 1]]),
  d5b2: wires([[0, 3], [4, 2], [1, 5], [6, 2]]),
  d5b3: wires([[0, 4], [5, 1], [0, 6], [7, 1], [0, 8], [9, 1], [2, 0], [3, 1]]),
  d6b1: ['cutfault-p6', 'cutfault-p7', ...wires([[0, 2], [3, 4], [5, 6], [7, 1], [5, 8], [9, 1], [5, 10], [11, 1]])],
  d6b2: ['cutfault-p5', ...wires([[0, 3], [4, 2], [1, 5], [6, 2]])],
  d6b3: ['cutfault-p8', 'replace-p2', ...wires([[0, 3], [2, 8], [4, 5], [6, 7], [1, 9], [10, 7], [12, 7]]), 'test', ...wires([[4, 5], [1, 11]])],
};

const STAR3 = {
  d2b3: wires([[0, 8], [9, 1]]),
  d3b3: wires([[0, 8], [9, 1]]),
  d4b3: wires([[5, 10], [11, 1]]),
  d5b1: wires([[0, 2], [3, 1], [0, 10], [11, 1]]),
  d5b2: wires([[1, 7], [8, 2]]),
  d5b3: wires([[0, 10], [11, 1]]),
  d6b2: wires([[1, 7], [8, 2]]),
  d6b3: wires([[1, 13], [14, 7]]),
};

let failures = 0;
function check(ok, message) {
  if (!ok) { failures += 1; console.log('  FAIL ' + message); }
}

for (const level of LEVELS) {
  const S = fresh(level.id);
  const actions = SOLUTIONS[level.id];
  if (!actions) { console.log(`MISSING solution for ${level.id}`); failures++; continue; }
  play(S, actions);
  RULES.apply(S, 'test');
  const st = RULES.status(S);
  const obs = RULES.observation(S);
  const stars = RULES.starsFor(S);
  const used = S.wires.length;
  console.log(`${level.id.padEnd(5)} ${st.padEnd(7)} stars=${stars} wires=${used}/${level.budget.wire} light=${S.light} short=${obs.short} fuse=${obs.fuseBlown} bulbs=${obs.bulbs.map(b => b.id + ':' + b.brightness).join(',')}`);
  check(st === 'won', `${level.id} intended solution did not win (${st}, solved=${S.last && S.last.solved})`);
  check(stars >= 1, `${level.id} no star`);
  check(obs.fuseBlown === false, `${level.id} blew a fuse on the intended solution`);
}

// Star 3 paths: add the optional wiring and test again from a fresh state.
for (const [id, extra] of Object.entries(STAR3)) {
  const level = LEVELS.find((l) => l.id === id);
  const S = fresh(id);
  play(S, [...SOLUTIONS[id], ...extra]);
  RULES.apply(S, 'test');
  const stars = RULES.starsFor(S);
  const obs = RULES.observation(S);
  console.log(`${id} star3-path stars=${stars} short=${obs.short} fuse=${obs.fuseBlown} bulbs=${obs.bulbs.map(b => b.id + ':' + b.brightness).join(',')}`);
  check(RULES.status(S) === 'won', `${id} star3 path did not win`);
  check(stars === 3 || (level.star3 !== 'optional' && S.wires.length <= level.par), `${id} star3 path got ${stars}`);
}

// Misconception checks.
{
  const S = fresh('d2b1');
  play(S, wires([[0, 2], [3, 4], [5, 1]])); // series
  RULES.apply(S, 'test');
  const obs = RULES.observation(S);
  console.log(`d2b1 series misconception -> status=${RULES.status(S)} bulbs=${obs.bulbs.map(b => b.brightness).join(',')}`);
  check(RULES.status(S) !== 'won', 'd2b1 series should not win');
  check(obs.bulbs.every((b) => b.brightness < 0.5), 'd2b1 series should be dim');
}
{
  const S = fresh('d4b1');
  play(S, wires([[0, 2], [3, 4], [5, 1]])); // short still live
  RULES.apply(S, 'test');
  const obs = RULES.observation(S);
  console.log(`d4b1 untrimmed short -> status=${RULES.status(S)} short=${obs.short} fuse=${obs.fuseBlown}`);
  check(RULES.status(S) !== 'won', 'd4b1 short should not win');
  check(obs.fuseBlown, 'd4b1 short should blow the fuse');
}
{
  const S = fresh('d3b2');
  S.material = 'rubber';
  play(S, wires([[0, 2], [3, 4], [3, 6], [5, 1], [7, 1]])); // rubber returns
  RULES.apply(S, 'test');
  const obs = RULES.observation(S);
  console.log(`d3b2 rubber -> status=${RULES.status(S)} bulbs=${obs.bulbs.map(b => b.brightness).join(',')}`);
  check(RULES.status(S) !== 'won', 'd3b2 rubber should not win');
}
{
  const S = fresh('d5b1');
  play(S, wires([[0, 4], [5, 1], [0, 6], [7, 1], [0, 8], [9, 1], [0, 10], [11, 1]])); // 4 bulbs on one old battery
  RULES.apply(S, 'test');
  const obs = RULES.observation(S);
  console.log(`d5b1 four on one old battery -> status=${RULES.status(S)} bulbs=${obs.bulbs.map(b => b.brightness).join(',')}`);
  check(RULES.status(S) !== 'won', 'd5b1 four bulbs on one old battery should be dim');
}
{
  const S = fresh('d5b2');
  play(S, wires([[0, 3], [4, 2], [0, 5], [6, 2]])); // 3V house across 6V
  RULES.apply(S, 'test');
  const obs = RULES.observation(S);
  console.log(`d5b2 6V on 3V bulb -> status=${RULES.status(S)} overload=${obs.overload}`);
  check(RULES.status(S) !== 'won', 'd5b2 over-voltage should not win');
}

// Budget check.
for (const level of LEVELS) {
  const S = fresh(level.id);
  play(S, SOLUTIONS[level.id]);
  check(S.budget.wire >= 0 && S.budget.rubber >= 0, `${level.id} exceeded budget`);
  check(S.wires.length <= level.budget.wire, `${level.id} used more wires than budget`);
}

console.log(failures ? `\n${failures} failure(s)` : '\nAll level checks passed');
process.exit(failures ? 1 : 0);
