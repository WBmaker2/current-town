// Informed baseline: repair the board, then wire every bulb to the right source rail.
// It reads only the public observation and the legal action list.
const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

function hasWire(observation, a, b) {
  return observation.wires.some((w) => pairKey(w.a, w.b) === pairKey(a, b));
}

function planWires(o) {
  const parts = o.parts;
  const sources = parts.filter((p) => p.type === 'battery' || p.type === 'solar');
  if (!sources.length) return [];
  const batteries = sources.filter((p) => p.type === 'battery');
  const bulbs = parts.filter((p) => p.type === 'bulb');
  const fuses = parts.filter((p) => p.type === 'fuse');
  const switches = parts.filter((p) => p.type === 'switch');
  const plan = [];
  const seen = new Set();
  const add = (a, b) => {
    if (!a || !b || a === b) return;
    if (parts.some((p) => pairKey(p.a, p.b) === pairKey(a, b))) return;
    const key = pairKey(a, b);
    if (seen.has(key)) return;
    seen.add(key);
    plan.push([a, b]);
  };

  let series = null;
  for (const b1 of batteries) {
    for (const b2 of batteries) {
      if (b1.id === b2.id) continue;
      if (b1.b === b2.a) series = [b1, b2];
      if (b1.a === b2.b) series = [b2, b1];
    }
  }

  let P;
  let N;
  let mid = null;
  if (series) {
    P = series[0].a;
    N = series[1].b;
    mid = series[0].b;
  } else {
    P = sources[0].a;
    N = sources[0].b;
    for (const s of sources.slice(1)) {
      add(s.a, P);
      add(s.b, N);
    }
  }

  const fuse = fuses[0];
  if (fuse) {
    add(P, fuse.a);
    P = fuse.b;
  }
  for (const sw of switches) {
    add(N, sw.a);
    N = sw.b;
  }

  for (const bulb of bulbs) {
    const plus = series && mid && bulb.rated > 0 && bulb.rated < 5 ? mid : P;
    if (bulb.a === N || bulb.b === N) {
      add(plus, bulb.a === N ? bulb.b : bulb.a);
    } else if (bulb.a === plus || bulb.b === plus) {
      add(bulb.a === plus ? bulb.b : bulb.a, N);
    } else {
      add(plus, bulb.a);
      add(bulb.b, N);
    }
  }
  return plan;
}

export function act({ observation, legal }) {
  const ids = new Set(legal.map((a) => a.id));
  const cut = legal.find((a) => a.id.startsWith('cutfault-'));
  if (cut) return cut.id;
  const replace = legal.find((a) => a.id.startsWith('replace-'));
  if (replace) return replace.id;
  for (const s of observation.switches) {
    if (!s.closed && ids.has(`toggle-${s.id}`)) return `toggle-${s.id}`;
  }
  if (observation.material !== 'copper' && ids.has('material-copper')) return 'material-copper';

  const plan = planWires(observation);
  for (const [a, b] of plan) {
    if (hasWire(observation, a, b)) continue;
    if (!observation.selected) return `select-${a}`;
    if (observation.selected === a) return `select-${b}`;
    if (ids.has(`select-${observation.selected}`)) return `select-${observation.selected}`;
    return `select-${a}`;
  }

  if (!observation.solved && ids.has('test')) return 'test';
  return 'wait';
}
