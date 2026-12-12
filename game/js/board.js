/* The circuit board: a paper blueprint where two taps lay a copper trace. */
window.GABoard = (function () {
  'use strict';
  const STEP_X = 74;
  const STEP_Y = 100;
  const ORIGIN_X = 54;
  const ORIGIN_Y = 64;
  const W = 700;
  const H = 620;
  const t = (key, vars) => window.GAI18n.t(key, vars);

  const px = (x) => ORIGIN_X + x * STEP_X;
  const py = (y) => ORIGIN_Y + y * STEP_Y;

  function esc(v) { return String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  function seg(a, b) { return { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }; }
  function segmentsOf(points) {
    const out = [];
    for (let i = 1; i < points.length; i++) out.push(seg(points[i - 1], points[i]));
    return out;
  }

  function ccw(ax, ay, bx, by, cx, cy) {
    return (cy - ay) * (bx - ax) > (by - ay) * (cx - ax);
  }

  function crosses(s1, s2) {
    return ccw(s1.x1, s1.y1, s2.x1, s2.y1, s1.x2, s1.y2) !== ccw(s1.x1, s1.y1, s2.x2, s2.y2, s1.x2, s1.y2) &&
      ccw(s2.x1, s2.y1, s1.x1, s1.y1, s2.x2, s2.y2) !== ccw(s2.x1, s2.y1, s1.x2, s1.y2, s2.x2, s2.y2);
  }

  function nearNode(points, nodes, ends) {
    let count = 0;
    for (const n of nodes) {
      if (ends.some((e) => e[0] === n[0] && e[1] === n[1])) continue;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        const minX = Math.min(a[0], b[0]) - 14, maxX = Math.max(a[0], b[0]) + 14;
        const minY = Math.min(a[1], b[1]) - 14, maxY = Math.max(a[1], b[1]) + 14;
        if (n[0] >= minX && n[0] <= maxX && n[1] >= minY && n[1] <= maxY) {
          const dx = b[0] - a[0], dy = b[1] - a[1];
          const len = Math.hypot(dx, dy) || 1;
          const dist = Math.abs(dy * (n[0] - a[0]) - dx * (n[1] - a[1])) / len;
          if (dist < 15) count += 1;
        }
      }
    }
    return count;
  }

  function routeCandidates(a, b) {
    const out = [];
    if (a[0] === b[0] || a[1] === b[1]) {
      out.push([a, b]);
      return out;
    }
    out.push([a, [b[0], a[1]], b]);
    out.push([a, [a[0], b[1]], b]);
    out.push([a, [a[0], 18], [b[0], 18], b]);
    out.push([a, [a[0], H - 18], [b[0], H - 18], b]);
    out.push([a, [18, a[1]], [18, b[1]], b]);
    out.push([a, [W - 18, a[1]], [W - 18, b[1]], b]);
    return out;
  }

  function routeLength(points) {
    let len = 0;
    for (let i = 1; i < points.length; i++) len += Math.abs(points[i][0] - points[i - 1][0]) + Math.abs(points[i][1] - points[i - 1][1]);
    return len;
  }

  function chooseRoute(a, b, occupied, partSegs, nodes, index) {
    const candidates = routeCandidates(a, b);
    let best = null;
    let bestScore = Infinity;
    for (let ci = 0; ci < candidates.length; ci++) {
      const points = candidates[ci];
      const segs = segmentsOf(points);
      let score = routeLength(points) + (ci > 1 ? 30 : 0);
      for (const s of segs) {
        for (const o of occupied) if (crosses(s, o)) score += 220;
        for (const o of partSegs) if (crosses(s, o)) score += 260;
      }
      score += nearNode(points, nodes, [a, b]) * 300;
      if (ci === 2 && index % 2) score += 10;
      if (score < bestScore) { bestScore = score; best = points; }
    }
    return best;
  }

  function roundedPath(points, radius) {
    if (points.length < 2) return '';
    let d = `M${points[0][0]} ${points[0][1]}`;
    for (let i = 1; i < points.length - 1; i++) {
      const prev = points[i - 1], cur = points[i], next = points[i + 1];
      const v1 = [prev[0] - cur[0], prev[1] - cur[1]];
      const v2 = [next[0] - cur[0], next[1] - cur[1]];
      const l1 = Math.hypot(v1[0], v1[1]) || 1;
      const l2 = Math.hypot(v2[0], v2[1]) || 1;
      const r = Math.min(radius || 7, l1 / 2, l2 / 2);
      const p1 = [cur[0] + (v1[0] / l1) * r, cur[1] + (v1[1] / l1) * r];
      const p2 = [cur[0] + (v2[0] / l2) * r, cur[1] + (v2[1] / l2) * r];
      d += ` L${p1[0]} ${p1[1]} Q${cur[0]} ${cur[1]} ${p2[0]} ${p2[1]}`;
    }
    const last = points[points.length - 1];
    d += ` L${last[0]} ${last[1]}`;
    return d;
  }

  function houseGlyph(kind) {
    if (kind === 'lamp') return '<path d="M0-12v12M-4-12h8l-2-4h-4z" stroke="currentColor" stroke-width="1.4" fill="none"/>';
    if (kind === 'lighthouse') return '<path d="M-5 2l2-16h6l2 16zM-6-14h12" stroke="currentColor" stroke-width="1.3" fill="none"/>';
    if (kind === 'festival') return '<circle cx="0" cy="-4" r="5" stroke="currentColor" stroke-width="1.3" fill="none"/><path d="M0-11v2M0 3v2" stroke="currentColor" stroke-width="1.3"/>';
    return '<path d="M-8 3v-9l8-6 8 6v9zM-3 3v-6h6v6" stroke="currentColor" stroke-width="1.3" fill="none"/>';
  }

  function partGraphic(part, state, level) {
    const horizontal = part.a !== undefined && level.nodes[part.a][1] === level.nodes[part.b][1];
    const ax = px(level.nodes[part.a][0]), ay = py(level.nodes[part.a][1]);
    const bx = px(level.nodes[part.b][0]), by = py(level.nodes[part.b][1]);
    const cx = (ax + bx) / 2, cy = (ay + by) / 2;
    const angle = horizontal ? 0 : 90;
    let inner = '';
    let action = '';
    if (part.type === 'battery') {
      inner = `<g class="part-battery"><rect x="-22" y="-13" width="44" height="26" rx="4" fill="#2d2a42" stroke="#c87941" stroke-width="2"/>` +
        `<rect x="-22" y="-13" width="7" height="26" rx="3" fill="#c87941"/><rect x="15" y="-13" width="7" height="26" rx="3" fill="#9a5f36"/>` +
        `<text x="0" y="5" text-anchor="middle" class="part-sign" aria-hidden="true">+ −</text></g>`;
    } else if (part.type === 'bulb') {
      const brightness = state.last && state.last.bulbs && state.last.bulbs[part.id] !== undefined ? state.last.bulbs[part.id] : 0;
      const lit = Math.max(0, Math.min(1, brightness));
      inner = `<g class="part-bulb" data-bulb="${esc(part.id)}" data-house="${esc(part.house || '')}">` +
        `<circle r="${16 + lit * 12}" fill="#ffd166" opacity="${(lit * 0.28).toFixed(2)}" filter="url(#boardGlow)"/>` +
        `<rect x="-7" y="8" width="14" height="6" rx="2" fill="#b08b5a"/>` +
        `<circle r="12" fill="${lit > 0.02 ? '#ffe6a3' : '#433d58'}" stroke="#f4e6c3" stroke-width="1.6" opacity=".95"/>` +
        `<path d="M-5 2q2-8 5 0q3 8 5 0" fill="none" stroke="${lit > 0.02 ? '#c87941' : '#8d86a8'}" stroke-width="1.6"/>` +
        `<circle r="12" fill="#ffd166" opacity="${(lit * 0.55).toFixed(2)}"/></g>`;
    } else if (part.type === 'switch') {
      const closed = !!state.switches[part.id];
      inner = `<g class="part-switch ${closed ? 'closed' : 'open'}" data-action="toggle-${esc(part.id)}">` +
        `<rect class="part-hit" x="-32" y="-24" width="64" height="48" fill="transparent" pointer-events="all"/>` +
        `<rect x="-22" y="7" width="44" height="8" rx="3" fill="#2d2a42" stroke="#b08b5a" stroke-width="1.4"/>` +
        `<circle cx="-16" cy="8" r="4" fill="#c87941"/><circle cx="16" cy="8" r="4" fill="#c87941"/>` +
        `<path d="M-16 7L${closed ? 14 : 6} ${closed ? 3 : -8}" stroke="#e9dfc6" stroke-width="3.4" stroke-linecap="round"/>` +
        `<circle cx="${closed ? 14 : 6}" cy="${closed ? 3 : -8}" r="2.6" fill="#ffd166"/></g>`;
      action = `toggle-${part.id}`;
    } else if (part.type === 'fuse') {
      const blown = state.fuses[part.id] === 'blown';
      inner = `<g class="part-fuse ${blown ? 'blown' : 'ok'}">` +
        `<rect class="part-hit" x="-32" y="-24" width="64" height="48" fill="transparent" pointer-events="all"/>` +
        `<rect x="-20" y="-7" width="40" height="14" rx="7" fill="${blown ? '#5b2e37' : '#3a3550'}" stroke="${blown ? '#e06b5a' : '#b08b5a'}" stroke-width="1.6"/>` +
        (blown
          ? '<path d="M-12 0h6M6 0h6" stroke="#e06b5a" stroke-width="2.4"/><path d="M-2-5l3 5-3 5" fill="none" stroke="#ffd166" stroke-width="1.6"/>'
          : '<path d="M-13 0h26" stroke="#e9dfc6" stroke-width="2"/>') +
        `</g>`;
      if (blown) action = `replace-${part.id}`;
    } else if (part.type === 'solar') {
      inner = `<g class="part-solar"><rect x="-20" y="-13" width="40" height="26" rx="2" fill="#254a6b" stroke="#5c8fb4" stroke-width="1.6"/>` +
        '<path d="M-20-4h40M-20 4h40M-8-13v26M8-13v26" stroke="#5c8fb4" stroke-width="1"/>' +
        '<circle cx="0" cy="0" r="4" fill="#ffd166" opacity=".9"/></g>';
    }
    const actionAttr = action ? ` data-ga-action="${action}"` : '';
    const role = action ? ' role="button" tabindex="0"' : '';
    const pressed = part.type === 'switch' ? ` aria-pressed="${!!state.switches[part.id]}"` : (part.type === 'fuse' ? ` aria-pressed="${state.fuses[part.id] === 'blown'}"` : '');
    const half = Math.hypot(bx - ax, by - ay) / 2;
    const iconHalf = part.type === 'bulb' ? 16 : part.type === 'battery' ? 24 : part.type === 'switch' ? 24 : 22;
    const lead = `<path d="M${-half} 0H${-iconHalf}M${iconHalf} 0H${half}" stroke="#b08b5a" stroke-width="4" stroke-linecap="round"/>`;
    return `<g class="part part-${part.type}" transform="translate(${cx} ${cy}) rotate(${angle})"${actionAttr}${role}${pressed} aria-label="${esc(part.type)}"><g transform="scale(1.26)">${lead}${inner}</g></g>`;
  }

  function build(svg, level, ghost, options) {
    const nodes = level.nodes.map((n) => [px(n[0]), py(n[1])]);
    const houseKind = {};
    for (const h of (level.town && level.town.houses) || []) houseKind[h.id] = h.kind;
    svg.innerHTML = `
      <defs>
        <pattern id="boardGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#c9b98d" stroke-width="0.6" opacity=".28"/>
        </pattern>
        <filter id="boardGlow"><feGaussianBlur stdDeviation="4"/></filter>
        <filter id="partShadow"><feDropShadow dx="0" dy="2" stdDeviation="1.4" flood-color="#6b5a3a" flood-opacity=".35"/></filter>
      </defs>
      <rect width="${W}" height="${H}" fill="#f3e8cb"/>
      <rect width="${W}" height="${H}" fill="url(#boardGrid)"/>
      <g class="ghost-wires"></g>
      <g class="wire-layer"></g>
      <g class="part-layer"></g>
      <g class="node-layer"></g>
      <g class="fault-hit-layer"></g>
      <g class="prompt-layer"></g>
      <g class="probe-layer"></g>
      <line id="drag-ghost" x1="0" y1="0" x2="0" y2="0" stroke="#c87941" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round" style="display:none;pointer-events:none"/>
    `;
    const board = new Board(svg, level, nodes, houseKind, options || {});
    board.setGhost(ghost || []);
    board.state = null;
    return board;
  }

  function Board(svg, level, nodes, houseKind, options) {
    this.svg = svg;
    this.level = level;
    this.nodes = nodes;
    this.houseKind = houseKind;
    this.options = options;
    this.wireLayer = svg.querySelector('.wire-layer');
    this.ghostLayer = svg.querySelector('.ghost-wires');
    this.partLayer = svg.querySelector('.part-layer');
    this.nodeLayer = svg.querySelector('.node-layer');
    this.promptLayer = svg.querySelector('.prompt-layer');
    this.faultHitLayer = svg.querySelector('.fault-hit-layer');
    this.probeLayer = svg.querySelector('.probe-layer');
    this.lastWireCount = -1;
    this.highlighted = null;
  }

  Board.prototype.setGhost = function (wires) {
    if (!wires || !wires.length) { this.ghostLayer.innerHTML = ''; return; }
    const parts = [];
    let occupied = [];
    const partSegs = this.level.parts.map((p) => seg(this.nodes[p.a], this.nodes[p.b]));
    wires.forEach((w, i) => {
      const a = this.nodes[Number(String(w.a).slice(1))];
      const b = this.nodes[Number(String(w.b).slice(1))];
      if (!a || !b) return;
      const points = chooseRoute(a, b, occupied, partSegs, this.nodes, i);
      occupied = occupied.concat(segmentsOf(points));
      parts.push(`<path d="${roundedPath(points)}" fill="none" stroke="#7c8aa8" stroke-width="3" stroke-dasharray="4 7" opacity=".45"/>`);
    });
    this.ghostLayer.innerHTML = parts.join('');
  };

  Board.prototype.update = function (state) {
    this.state = state;
    const level = this.level;
    const wires = state.wires;
    const occupied = [];
    const partSegs = level.parts.map((p) => seg(this.nodes[p.a], this.nodes[p.b]));
    const wireSVG = [];
    wires.forEach((w, i) => {
      const a = this.nodes[Number(w.a.slice(1))];
      const b = this.nodes[Number(w.b.slice(1))];
      if (!a || !b) return;
      const points = chooseRoute(a, b, occupied, partSegs, this.nodes, i);
      occupied.push(...segmentsOf(points));
      const d = roundedPath(points);
      const isCopper = w.material !== 'rubber';
      const cls = isCopper ? 'wire copper' : 'wire rubber';
      wireSVG.push(`<path class="wire-case" d="${d}" fill="none" stroke="#f8efd8" stroke-width="${isCopper ? 11 : 9}" stroke-linecap="round" stroke-linejoin="round"/>`);
      wireSVG.push(`<path class="${cls}" d="${d}" fill="none" stroke-width="${isCopper ? 5 : 4}" stroke-linecap="round" stroke-linejoin="round" ${isCopper ? '' : 'stroke-dasharray="7 6"'} data-wire="${i}" data-a="${esc(w.a)}" data-b="${esc(w.b)}"/>`);
    });
    this.wireLayer.innerHTML = wireSVG.join('');

    const partSVG = level.parts.map((p) => partGraphic(p, state, level)).join('');
    const faultSVG = (level.faults || []).map((f) => this.faultGraphic(f, state)).join('');
    this.partLayer.innerHTML = partSVG + faultSVG;
    const faultHits = [];
    for (const f of level.faults || []) {
      if (f.type !== 'short' || state.faults[f.id] !== 'live') continue;
      const a = this.nodes[f.a], b = this.nodes[f.b];
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const bulge = f.curve ? 46 : 0;
      // Hit only the middle of the cable so the terminals at its ends stay tappable.
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        const tt = 0.3 + (0.4 * i) / 6;
        const x = (1 - tt) * (1 - tt) * a[0] + 2 * (1 - tt) * tt * mid[0] + tt * tt * b[0];
        const y = (1 - tt) * (1 - tt) * a[1] + 2 * (1 - tt) * tt * (mid[1] - bulge) + tt * tt * b[1];
        pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      const d = `M${pts[0]}` + pts.slice(1).map((pt) => `L${pt}`).join('');
      faultHits.push(`<path class="fault-hit" d="${d}" fill="none" stroke="#000" stroke-opacity="0.001" stroke-width="30" pointer-events="stroke" data-ga-action="cutfault-${f.id}" role="button" tabindex="0" aria-label="${esc(t('board.cut'))}"></path>`);
    }
    if (this.faultHitLayer) this.faultHitLayer.innerHTML = faultHits.join('');

    if (!this.nodeBuilt) {
      const nodeSVG = [];
      level.nodes.forEach((n, i) => {
        const id = `n${i}`;
        nodeSVG.push(`<g class="node" data-ga-action="select-${id}" data-node="${id}" role="button" tabindex="0" aria-label="${esc(t('board.node', { n: i + 1 }))}"><title>${esc(t('board.node', { n: i + 1 }))}</title>` +
          `<circle class="node-hit" cx="${this.nodes[i][0]}" cy="${this.nodes[i][1]}" r="29" fill="transparent"/>` +
          `<circle class="node-ring" cx="${this.nodes[i][0]}" cy="${this.nodes[i][1]}" r="15"/>` +
          `<circle class="node-core" cx="${this.nodes[i][0]}" cy="${this.nodes[i][1]}" r="6.5"/>` +
          `</g>`);
        if (level.nodes.length <= 10) nodeSVG.push(`<text class="node-label" data-ga-label-for="select-${id}" x="${this.nodes[i][0]}" y="${this.nodes[i][1] + 38}" text-anchor="middle">${esc(t('board.nodeShort', { n: i + 1 }))}</text>`);
      });
      this.nodeLayer.innerHTML = nodeSVG.join('');
      this.nodeBuilt = true;
    }
    for (const label of this.nodeLayer.querySelectorAll('.node-label')) {
      const id = label.getAttribute('data-ga-label-for') || '';
      const n = Number(id.replace('select-n', ''));
      label.textContent = t('board.nodeShort', { n: n + 1 });
    }
    for (const g of this.nodeLayer.children) {
      if (!g.hasAttribute('data-node')) continue;
      const id = g.getAttribute('data-node');
      const on = state.selected === id;
      g.classList.toggle('selected', on);
      g.classList.toggle('probed', !!(state.probe && state.probe.node === id));
      g.setAttribute('aria-pressed', String(on));
    }

    if (this.promptLayer) {
      if (!this.promptBuilt) {
        this.promptLayer.innerHTML = '<g class="node-prompt"><rect x="-70" y="-22" width="140" height="32" rx="9" fill="#fff6df" stroke="#c87941" stroke-width="2"/><path d="M-7 10l7 9 7-9" fill="#fff6df" stroke="#c87941" stroke-width="2"/><text text-anchor="middle" y="1"></text></g>';
        this.promptBuilt = true;
      }
      let target = null;
      if (this.level.id === 'd1b1' && !state.last) {
        if (state.wires.length === 0 && !state.selected) target = 0;
        else if (state.selected === 'n0') target = 2;
        else if (state.selected === 'n2') target = 0;
      }
      const g = this.promptLayer.querySelector('.node-prompt');
      if (target === null) this.promptLayer.style.display = 'none';
      else {
        this.promptLayer.style.display = '';
        const p = this.nodes[target];
        g.setAttribute('transform', `translate(${p[0]} ${p[1] - 62})`);
        g.setAttribute('data-ga-prompt', `select-n${target}`);
        g.querySelector('text').textContent = state.selected ? t('onboard.next') : t('onboard.start');
      }
    }

    if (state.probe) {
      const n = this.nodes[Number(state.probe.node.slice(1))];
      if (n) {
        const label = state.probe.level === 'none' ? t('probe.none') : state.probe.level === 'low' ? t('probe.low') : t('probe.good');
        this.probeLayer.innerHTML = `<g class="probe-read" transform="translate(${n[0]} ${n[1] - 34})">` +
          `<rect x="-34" y="-16" width="68" height="26" rx="6"/><text text-anchor="middle" y="2" aria-hidden="true">${state.probe.v}V · ${esc(label)}</text></g>`;
      }
    } else this.probeLayer.innerHTML = '';

    this.svg.classList.toggle('has-short', !!(state.last && state.last.short));
    this.svg.classList.toggle('live', !!(state.last && !state.last.short));
  };

  Board.prototype.faultGraphic = function (f, state) {
    const a = this.nodes[f.a], b = this.nodes[f.b];
    if (!a || !b) return '';
    const mode = state.faults[f.id];
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (f.type === 'insulator') {
      return `<g class="fault insulator"><path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#8a8fa8" stroke-width="6" stroke-dasharray="2 7" opacity=".8"/>` +
        `<rect x="${mid[0] - 14}" y="${mid[1] - 9}" width="28" height="18" rx="4" fill="#5a5f74" stroke="#a9aec4" stroke-width="1.4"/>` +
        `<text x="${mid[0]}" y="${mid[1] + 4}" text-anchor="middle" class="fault-label" aria-hidden="true">${esc(t('board.rubber'))}</text></g>`;
    }
    if (f.type === 'broken') {
      return `<g class="fault broken"><path d="M${a[0]} ${a[1]}L${mid[0] - 12} ${mid[1]}" stroke="#d98d4a" stroke-width="4" stroke-dasharray="8 6" opacity=".8"/>` +
        `<path d="M${mid[0] + 12} ${mid[1]}L${b[0]} ${b[1]}" stroke="#d98d4a" stroke-width="4" stroke-dasharray="8 6" opacity=".8"/>` +
        `<circle cx="${mid[0]}" cy="${mid[1]}" r="9" fill="#f3e8cb" stroke="#c87941" stroke-width="2"/>` +
        `<path d="M${mid[0] - 4} ${mid[1] - 4}l8 8M${mid[0] + 4} ${mid[1] - 4}l-8 8" stroke="#c87941" stroke-width="2"/></g>`;
    }
    // short and storm wires: a suspicious loose cable
    const bulge = f.curve ? 46 : 0;
    const d = bulge
      ? `M${a[0]} ${a[1]} Q${mid[0]} ${mid[1] - bulge} ${b[0]} ${b[1]}`
      : `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
    if (mode === 'cut') {
      return `<g class="fault cut"><path d="${d}" fill="none" stroke="#6e5a52" stroke-width="4" stroke-dasharray="5 8" opacity=".55"/></g>`;
    }
    if (f.type === 'storm' && mode !== 'live') {
      return `<g class="fault storm-broken"><path d="${d}" fill="none" stroke="#8c8aa8" stroke-width="3" stroke-dasharray="5 9" opacity=".7"/></g>`;
    }
    if (f.type === 'storm') {
      return `<g class="fault storm"><path d="${d}" fill="none" stroke="#c87941" stroke-width="4"/><text x="${mid[0]}" y="${mid[1] - 10}" text-anchor="middle" class="fault-spark">ϟ</text></g>`;
    }
    return `<g class="fault short">` +
      `<path d="${d}" fill="none" stroke="#e0604e" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="#ffd166" stroke-width="1.6" stroke-dasharray="3 9"/>` +
      `<path d="M${mid[0] - 6} ${mid[1] - 20}l6 8-7 5 8 8" fill="none" stroke="#fff6d8" stroke-width="2"/>` +
      `<text x="${mid[0]}" y="${mid[1] - 26}" text-anchor="middle" class="fault-spark" aria-hidden="true">ϟ</text></g>`;
  };

  Board.prototype.pulse = function (now) {
    this.pulseUntil = now + 760;
  };

  Board.prototype.tick = function (now) {
    if (!this.state || !this.state.selected) {
      const ring = this.nodeLayer && this.nodeLayer.querySelector('.node-ring.pulse-ring');
      if (ring) { ring.setAttribute('r', 15); ring.classList.remove('pulse-ring'); }
      return;
    }
    const g = this.nodeLayer.querySelector(`[data-node="${this.state.selected}"]`);
    const ring = g && g.querySelector('.node-ring');
    if (!ring) return;
    ring.classList.add('pulse-ring');
    if (now < (this.pulseUntil || 0)) {
      ring.setAttribute('r', (15 + Math.abs(Math.sin((this.pulseUntil - now) / 90)) * 3.5).toFixed(1));
    } else {
      ring.setAttribute('r', 15);
    }
  };

  Board.prototype.highlight = function (houseId, on) {
    if (this.highlighted) this.svg.querySelectorAll('.part-bulb.hl').forEach((el) => el.classList.remove('hl'));
    if (on && houseId) {
      const el = [...this.svg.querySelectorAll('[data-bulb]')].find((e) => e.getAttribute('data-house') === houseId);
      if (el) el.classList.add('hl');
      this.highlighted = houseId;
    } else this.highlighted = null;
  };

  Board.prototype.sketch = function (state) {
    const level = this.level;
    if (!state.wires.length) return '';
    const used = new Set(state.wires.flatMap((w) => [w.a, w.b]));
    const usedParts = level.parts.filter((p) => used.has(`n${p.a}`) || used.has(`n${p.b}`));
    const points = state.wires.flatMap((w) => {
      const a = this.nodes[Number(w.a.slice(1))];
      const b = this.nodes[Number(w.b.slice(1))];
      return a && b ? [a, b] : [];
    });
    for (const p of usedParts) {
      const a = this.nodes[p.a], b = this.nodes[p.b];
      if (a) points.push(a);
      if (b) points.push(b);
    }
    if (!points.length) return '';
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [x, y] of points) {
      minX = Math.min(minX, x); minY = Math.min(minY, y);
      maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
    }
    const pad = 46;
    const vb = `${Math.round(minX - pad)} ${Math.round(minY - pad)} ${Math.round(maxX - minX + pad * 2)} ${Math.round(maxY - minY + pad * 2)}`;
    const parts = [];
    for (const p of usedParts) {
      const a = this.nodes[p.a], b = this.nodes[p.b];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const ang = a[1] === b[1] ? 0 : 90;
      if (p.type === 'battery' || p.type === 'solar') {
        parts.push(`<rect x="${mx - 15}" y="${my - 10}" width="30" height="20" rx="4" fill="#2d2a42" stroke="#c87941" stroke-width="2" transform="rotate(${ang} ${mx} ${my})"/>`);
        parts.push(`<text x="${mx}" y="${my + 4}" text-anchor="middle" fill="#f8efd8" font-size="10" font-weight="700" transform="rotate(${ang} ${mx} ${my})">${p.type === 'solar' ? '☀' : '+ −'}</text>`);
      } else if (p.type === 'bulb') {
        parts.push(`<circle cx="${mx}" cy="${my}" r="13" fill="#ffd166" stroke="#6b5a3a" stroke-width="2"/>`);
        parts.push(`<circle cx="${mx}" cy="${my}" r="5" fill="#fff6d8"/>`);
      } else if (p.type === 'switch') {
        parts.push(`<rect x="${mx - 15}" y="${my - 5}" width="30" height="10" rx="3" fill="#3a3550"/>`);
        parts.push(`<path d="M${mx - 12} ${my}L${mx + 10} ${my - (state.switches[p.id] ? 2 : 9)}" stroke="#e9dfc6" stroke-width="3" stroke-linecap="round"/>`);
      } else if (p.type === 'fuse') {
        parts.push(`<rect x="${mx - 15}" y="${my - 6}" width="30" height="12" rx="6" fill="${state.fuses[p.id] === 'blown' ? '#5b2e37' : '#3a3550'}" stroke="#b08b5a" stroke-width="2"/>`);
      }
    }
    const wires = [];
    const occupied = [];
    const partSegs = level.parts.map((p) => seg(this.nodes[p.a], this.nodes[p.b]));
    state.wires.slice(-14).forEach((w, i) => {
      const a = this.nodes[Number(w.a.slice(1))];
      const b = this.nodes[Number(w.b.slice(1))];
      if (!a || !b) return;
      const route = a[0] === b[0] || a[1] === b[1]
        ? [a, b]
        : (routeLength([a, [b[0], a[1]], b]) <= routeLength([a, [a[0], b[1]], b])
          ? [a, [b[0], a[1]], b] : [a, [a[0], b[1]], b]);
      occupied.push(...segmentsOf(route));
      wires.push(`<path d="${roundedPath(route)}" fill="none" stroke="${w.material === 'rubber' ? '#8b8fa8' : '#c87941'}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${w.material === 'rubber' ? '7 6' : 'none'}"/>`);
    });
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">` +
      `<rect x="-1000" y="-1000" width="3000" height="3000" fill="transparent"/>` +
      `${wires.join('')}${parts.join('')}</svg>`;
  };

  return { build, px, py };
})();
