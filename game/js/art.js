/* The paper night town: a code-drawn SVG diorama that answers every test. */
window.GAArt = (function () {
  'use strict';

  const PALETTES = {
    1: { sky: ['#0d1327', '#2a3558'], hill: '#1a2740', hill2: '#223252', glow: '#ffd166', accent: '#c87941', sea: false },
    2: { sky: ['#13142c', '#3a2f52'], hill: '#23223b', hill2: '#302c4c', glow: '#ffca6b', accent: '#d08a4e', sea: false },
    3: { sky: ['#0f172c', '#263a5e'], hill: '#1a2b47', hill2: '#243a5c', glow: '#ffe08a', accent: '#b06c48', sea: false },
    4: { sky: ['#101d2b', '#2b4550'], hill: '#1a3038', hill2: '#244049', glow: '#ffd166', accent: '#c87941', sea: false },
    5: { sky: ['#121636', '#403a67'], hill: '#232a49', hill2: '#2e3a60', glow: '#ffe6a3', accent: '#d08a4e', sea: true },
    6: { sky: ['#0a0d1d', '#2a2140'], hill: '#161c33', hill2: '#202741', glow: '#ffd166', accent: '#e56b8c', sea: true }
  };

  function hash(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function esc(v) { return String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  function houseShape(kind, scale) {
    const s = scale || 1;
    let body = '';
    let extras = '';
    switch (kind) {
      case 'bakery':
        body = '<rect x="-40" y="-52" width="80" height="52" rx="3" fill="#3b3550"/><path d="M-48-52L0-78l48 26z" fill="#6b3f3a"/>' +
          '<rect x="-10" y="-96" width="12" height="24" fill="#5a3a3a"/><rect x="-12" y="-100" width="16" height="6" fill="#7a4a40"/>';
        extras = '<path d="M-46-28h92" stroke="#f2c98a" stroke-width="6" stroke-dasharray="7 6" opacity=".85"/>' +
          '<rect x="-16" y="-20" width="32" height="20" rx="2" fill="#2a2338"/>';
        break;
      case 'school':
        body = '<rect x="-42" y="-50" width="84" height="50" rx="2" fill="#39364f"/><path d="M-50-50L0-72l50 22z" fill="#4b4566"/>' +
          '<rect x="-8" y="-88" width="16" height="38" fill="#2d2a42"/><path d="M-12-88h24l-4-10H-8z" fill="#6b5a85"/>' +
          '<circle cx="0" cy="-77" r="4" fill="#d9c7a0"/>';
        extras = '<rect x="-28" y="-34" width="12" height="16" fill="#2b2740"/><rect x="16" y="-34" width="12" height="16" fill="#2b2740"/>';
        break;
      case 'market':
        body = '<rect x="-40" y="-46" width="80" height="46" rx="2" fill="#33424a"/>' +
          '<path d="M-48-46h96l-8-18h-80z" fill="#6b3f4a"/>' +
          '<path d="M-44-46h88" stroke="#f2c98a" stroke-width="5" stroke-dasharray="10 8"/>';
        extras = '<rect x="-30" y="-30" width="18" height="14" rx="2" fill="#2a3540"/><rect x="10" y="-30" width="18" height="14" rx="2" fill="#2a3540"/>' +
          '<path d="M-24-32l6-6 6 6" fill="#c87941"/>';
        break;
      case 'lighthouse': {
        const h = 132;
        body = `<path d="M-20 0L-12 ${-h}h24L20 0z" fill="#e9dfc6"/>` +
          `<path d="M-17 ${-h * 0.25}L-15 ${-h * 0.35}h30l2 ${h * 0.1}z" fill="#c05a4e"/>` +
          `<path d="M-15 ${-h * 0.55}L-13 ${-h * 0.65}h26l2 ${h * 0.1}z" fill="#c05a4e"/>` +
          `<rect x="-18" y="${-h - 10}" width="36" height="12" rx="2" fill="#2f2b40"/>` +
          `<rect x="-13" y="${-h - 26}" width="26" height="18" rx="3" fill="#ffd166" class="lh-room"/>` +
          `<path d="M-18 ${-h - 26}L0 ${-h - 38}L18 ${-h - 26}z" fill="#3b3550"/>`;
        extras = `<g class="lh-beam"><path d="M18 ${-h - 17}L150 ${-h - 44}L150 ${-h + 6}Z" fill="url(#beam)" opacity=".55"/></g>`;
        return `<g transform="scale(${s})">${body}${extras}</g>`;
      }
      case 'lamp':
        return `<g transform="scale(${s})"><rect x="-2" y="-96" width="4" height="96" fill="#3b3550"/>` +
          `<path d="M-15-96h30l-4-9h-22z" fill="#4a4260"/><circle cx="0" cy="-87" r="9" class="lamp-head" fill="#4a4260"/>` +
          `<circle cx="0" cy="-87" r="4.5" class="lamp-bulb"/><rect x="-9" y="-3" width="18" height="4" fill="#3b3550"/></g>`;
      case 'festival':
        return `<g transform="scale(${s})">` +
          `<path d="M-66 0V-78a66 66 0 0 1 132 0V0" fill="none" stroke="#4a3f5e" stroke-width="8"/>` +
          `<path d="M-42-82v82M42-82v82" stroke="#4a3f5e" stroke-width="5"/>` +
          `<circle cx="0" cy="-100" r="22" fill="#ffe28a" filter="url(#glow)"/><circle cx="0" cy="-100" r="12" fill="#fff6d8"/>` +
          `<path d="M0-122v-8M0-70v-8M-22-100h-8M22-100h8" stroke="#e9b949" stroke-width="3"/>` +
          `<path d="M-66-64q66 18 132 0" fill="none" stroke="#e56b8c" stroke-width="2" stroke-dasharray="4 6"/>` +
          `</g>`;
      default:
        body = '<rect x="-36" y="-48" width="72" height="48" rx="2" fill="#3a3450"/><path d="M-44-48L0-76l44 28z" fill="#5b3f45"/>' +
          '<rect x="-10" y="-40" width="20" height="40" rx="2" fill="#2a2338"/>';
        extras = '<rect x="-30" y="-36" width="14" height="14" rx="2" fill="#2b2740"/><rect x="16" y="-36" width="14" height="14" rx="2" fill="#2b2740"/>';
    }
    return `<g transform="scale(${s})">${body}${extras}</g>`;
  }

  function houseSVG(house, goal) {
    const s = (house.scale || 1) * 1.3;
    const x = house.x;
    const y = house.y + 232;
    return `<g class="house" data-house="${esc(house.id)}" data-goal="${goal ? '1' : '0'}" transform="translate(${x} ${y})">` +
      `<ellipse cx="0" cy="3" rx="${50 * s}" ry="${9 * s}" fill="#07101f" opacity=".5"/>` +
      houseShape(house.kind, s) +
      `<g class="windows">` +
      `<rect x="${-30 * s}" y="${-36 * s}" width="${14 * s}" height="${14 * s}" rx="2" class="win"/>` +
      `<rect x="${16 * s}" y="${-36 * s}" width="${14 * s}" height="${14 * s}" rx="2" class="win"/>` +
      `<rect x="${-30 * s}" y="${-16 * s}" width="${14 * s}" height="${12 * s}" rx="2" class="win win-small"/>` +
      `<rect x="${16 * s}" y="${-16 * s}" width="${14 * s}" height="${12 * s}" rx="2" class="win win-small"/>` +
      `</g>` +
      `${goal ? '<g class="quest" transform="translate(0 ' + (-96 * s) + ')"><circle r="11" fill="#ffd166"/><path d="M0-6v7M0 5v1" stroke="#2a2338" stroke-width="2.6" stroke-linecap="round"/></g>' : ''}` +
      `</g>`;
  }

  function tree(x, y, s, color) {
    return `<g transform="translate(${x} ${y}) scale(${s})" opacity=".9">` +
      `<path d="M-3 0v-10" stroke="#2a2338" stroke-width="4"/>` +
      `<path d="M0-52L16-20H-16zM0-38L20-4H-20z" fill="${color}"/></g>`;
  }

  function silhouetteHouse(x, y, s, color) {
    return `<g transform="translate(${x} ${y}) scale(${s})" opacity=".5">` +
      `<rect x="-18" y="-18" width="36" height="18" fill="${color}"/>` +
      `<path d="M-23-18L0-34l23 16z" fill="${color}"/>` +
      `<rect x="-6" y="-11" width="5" height="6" fill="#0b1022" opacity=".6"/>` +
      `<rect x="4" y="-11" width="5" height="6" fill="#0b1022" opacity=".6"/></g>`;
  }

  function fit(svg) {
    if (!svg) return;
    const panel = svg.parentElement;
    const w = panel ? panel.clientWidth : 0;
    const h = panel ? panel.clientHeight : 0;
    if (!w || !h) return;
    const wide = w / h > 1.4;
    svg.setAttribute('viewBox', wide ? '-200 0 1000 640' : '0 0 600 640');
    svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  }

  function build(svg, level) {
    const p = PALETTES[level.d] || PALETTES[1];
    const rand = hash(level.d * 97 + level.b * 13 + 7);
    const stars = Array.from({ length: 72 }, () => {
      const x = Math.round(rand() * 980 - 190);
      const y = Math.round(rand() * 350 + 14);
      const r = (rand() * 1.5 + 0.45).toFixed(2);
      const delay = (rand() * 5).toFixed(2);
      return `<circle cx="${x}" cy="${y}" r="${r}" class="star" style="animation-delay:${delay}s"/>`;
    }).join('');

    const clouds = Array.from({ length: 6 }, (_, i) => {
      const x = -180 + i * 170 + Math.round(rand() * 30);
      const y = 70 + (i % 2) * 44;
      const w = 92 + (i % 3) * 22;
      return `<g class="cloud" style="animation-duration:${46 + i * 11}s;animation-delay:${-i * 8}s">` +
        `<path d="M${x} ${y}q10-20 30-13q8-18 28-9q20-4 22 13q18 4 9 18h-${w}z" fill="#e9dfc6" opacity=".11"/></g>`;
    }).join('');

    const farHouses = [-160, -80, 40, 140, 250, 500, 560, 700, 760].map((x, i) =>
      silhouetteHouse(x, 505 + (i % 2) * 6, 0.55 + (i % 3) * 0.1, p.hill2)).join('');
    const houses = (level.town && level.town.houses || []).map((h) => houseSVG(h, (level.goal || []).includes(h.id))).join('');

    const sea = p.sea
      ? `<path d="M-200 478h1000v70H-200z" fill="#12203a"/>` +
        `<g class="waves">` + Array.from({ length: 20 }, (_, i) =>
          `<path d="M${-214 + i * 52} ${498 + (i % 3) * 12}q11-5 22 0" stroke="#4a6d8c" stroke-width="1.6" fill="none" opacity=".45"/>`).join('') + `</g>` : '';

    const festival = level.id === 'd6b3'
      ? `<g class="crowd" opacity=".65"><path d="M250 626c0-9 5-15 11-15s11 6 11 15zM292 630c0-8 4-13 9-13s9 5 9 13zM500 630c0-9 5-14 10-14s10 5 10 14zM336 632c0-7 4-12 8-12s8 5 8 12z" fill="#070d1a"/></g>` : '';

    const rain = (level.d === 6)
      ? `<g class="rain">` + Array.from({ length: 72 }, (_, i) => {
        const x = -190 + ((i * 41) % 980);
        const y = (i * 57) % 480;
        return `<path d="M${x} ${y}l-4 12" stroke="#9fb4d6" stroke-width="1" opacity=".35"/>`;
      }).join('') + `</g>` : '';

    const path = `<path d="M220 640q40-54 90-58q60-4 80-34" fill="none" stroke="#2b3450" stroke-width="26" stroke-linecap="round" opacity=".55"/>` +
      `<path d="M220 640q40-54 90-58q60-4 80-34" fill="none" stroke="#58617e" stroke-width="2" stroke-dasharray="2 12" opacity=".5"/>`;

    const fence = `<g opacity=".6" stroke="#4a4260" stroke-width="3">` +
      `<path d="M410 594v-22M434 598v-22M458 602v-22M482 606v-22"/><path d="M408 582h78M408 592h86"/></g>`;

    const smoke = level.d === 2
      ? `<g class="smoke" transform="translate(310 448)"><circle r="5" fill="#cfc6b4" opacity=".22"/><circle cx="6" cy="-10" r="4" fill="#cfc6b4" opacity=".18"/><circle cx="12" cy="-19" r="3" fill="#cfc6b4" opacity=".14"/></g>` : '';

    svg.setAttribute('viewBox', '0 0 600 640');
    svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
    svg.innerHTML = `
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${p.sky[0]}"/><stop offset="1" stop-color="${p.sky[1]}"/>
        </linearGradient>
        <radialGradient id="moonGlow"><stop offset="0" stop-color="#ffeab0" stop-opacity=".6"/><stop offset="1" stop-color="#ffeab0" stop-opacity="0"/></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe6a3" stop-opacity=".7"/><stop offset="1" stop-color="#ffe6a3" stop-opacity="0"/></linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="soft"><feGaussianBlur stdDeviation="1.4"/></filter>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2"/><feColorMatrix type="matrix" values="0 0 0 0 0.9 0 0 0 0 0.86 0 0 0 0 0.76 0 0 0 .22 0"/></filter>
      </defs>
      <rect x="-200" y="0" width="1000" height="640" fill="url(#sky)"/>
      <g class="stars">${stars}</g>
      <circle class="moon-glow" cx="470" cy="390" r="66" fill="url(#moonGlow)"/>
      <circle cx="470" cy="390" r="34" fill="#f7e7b8"/>
      <circle cx="459" cy="381" r="6" fill="#e6d29d" opacity=".5"/><circle cx="482" cy="401" r="8" fill="#e6d29d" opacity=".38"/><circle cx="476" cy="375" r="3.4" fill="#e6d29d" opacity=".5"/>
      ${clouds}
      <path d="M-200 486 Q-100 508 0 472 q110-40 210-14 t200-10 230 6 Q720 480 800 486 L800 640 L-200 640 Z" fill="${p.hill}"/>
      ${sea}
      <path d="M-200 520 Q-100 530 0 508 q120-26 232-4 t210-8 198 4 Q720 527 800 512 L800 640 L-200 640 Z" fill="${p.hill2}"/>
      ${farHouses}
      ${tree(26, 612, 1.25, p.hill2)}
      ${tree(566, 608, 1.05, p.hill2)}
      ${tree(56, 634, 0.9, p.hill)}
      ${path}
      ${fence}
      <g class="houses">${houses}</g>
      ${smoke}
      ${festival}
      ${rain}
      <g class="hero" transform="translate(92 612) scale(1.5)" data-pose="idle">
        <ellipse cx="0" cy="2" rx="20" ry="5" fill="#070d1a" opacity=".55"/>
        <path d="M-12-2L-10-26h20L12-2z" fill="var(--suit,#f4b942)"/>
        <path d="M-13-26q13-8 26 0l-3 6H-10z" fill="#e09a2e"/>
        <circle cx="0" cy="-36" r="9" fill="#f2c9a0"/>
        <path d="M-11-40q11-9 22 0l-2 4H-9z" fill="#2f2a40"/>
        <rect x="-13" y="-44" width="26" height="5" rx="2" fill="#2f2a40"/>
        <rect x="-9" y="-2" width="7" height="5" rx="1" fill="#2a2338"/><rect x="2" y="-2" width="7" height="5" rx="1" fill="#2a2338"/>
        <path d="M12-20l7-4" stroke="#f2c9a0" stroke-width="3" stroke-linecap="round"/>
        <g class="hand-lamp" transform="translate(20 -22)">
          <rect x="-4" y="-5" width="8" height="10" rx="2" fill="#2f2a40"/>
          <circle cx="0" cy="0" r="3.4" fill="var(--lamp,#ffe28a)" filter="url(#glow)"/>
        </g>
      </g>
      <g class="firefly" transform="translate(170 556)">
        <circle r="2.8" fill="#ffe28a" filter="url(#glow)"/>
        <path d="M-2-2q-6-6-2-8 4-2 4 5M2-2q6-6 2-8-4-2-4 5" fill="#fff6d8" opacity=".55"/>
      </g>
      <rect x="-200" y="0" width="1000" height="640" filter="url(#grain)" opacity=".45" style="mix-blend-mode:soft-light"/>
    `;
    fit(svg);
    return new Town(svg, level);
  }

  function Town(svg, level) {
    this.svg = svg;
    this.level = level;
    this.houses = new Map();
    for (const g of svg.querySelectorAll('[data-house]')) this.houses.set(g.getAttribute('data-house'), g);
    this.lastBrightness = {};
    this.pose = 'idle';
    this.basePose = 'idle';
    this.revision = 1;
    this.override = null;
    this.stars = [...svg.querySelectorAll('.star')];
    this.pulseUntil = 0;
  }

  Town.prototype.applyPose = function (pose) {
    this.pose = pose;
    const hero = this.svg.querySelector('.hero');
    if (hero) hero.setAttribute('data-pose', pose);
  };

  Town.prototype.react = function (kind, actionId) {
    this.lastAction = actionId || null;
    if (document.documentElement.dataset.motion === 'reduce') {
      this.override = null;
      this.revision += 1;
      return;
    }
    const pose = kind === 'win' ? 'celebrate' : kind === 'short' || kind === 'overload' ? 'react' : 'work';
    this.override = pose;
    this.revision += 1;
    this.applyPose(pose);
    clearTimeout(this._reactTimer);
    this._reactTimer = setTimeout(() => {
      this.override = null;
      this.revision += 1;
      this.applyPose(this.basePose);
    }, 620);
  };

  Town.prototype.witness = function () {
    const world = document.querySelector('[data-ga-world]');
    const hero = this.svg.querySelector('.hero');
    if (!world || !hero) return { actors: [] };
    const wr = world.getBoundingClientRect();
    const hr = hero.getBoundingClientRect();
    if (!hr.width || !hr.height) return { actors: [] };
    return {
      actors: [{
        id: 'haneul', role: 'player',
        x: hr.left + hr.width / 2 - wr.left,
        y: hr.top - wr.top,
        height: hr.height,
        state: this.pose,
        revision: this.revision,
        action: this.pose === 'idle' ? null : (this.lastAction || 'act')
      }]
    };
  };

  Town.prototype.update = function (state) {
    const brightness = state.last ? state.last.brightness : {};
    for (const [id, g] of this.houses) {
      const b = Math.max(0, Math.min(1, brightness[id] || 0));
      const was = this.lastBrightness[id] || 0;
      if (Math.abs(b - was) > 0.01) {
        g.style.setProperty('--bright', b.toFixed(2));
        g.classList.toggle('lit', b >= 0.5);
        g.classList.toggle('dim', b > 0.02 && b < 0.5);
      }
      const win = g.querySelectorAll('.win');
      for (const w of win) {
        w.style.opacity = b > 0.02 ? (0.35 + b * 0.65).toFixed(2) : '0.16';
        w.style.fill = b >= 0.5 ? '#ffd166' : b > 0.02 ? '#c9a15c' : '#26304a';
      }
      const quest = g.querySelector('.quest');
      if (quest) quest.style.display = (b >= 0.5) ? 'none' : 'block';
      this.lastBrightness[id] = b;
    }
    this.basePose = state.last && state.last.short ? 'react' : state.won ? 'celebrate' : 'idle';
    if (!this.override) this.applyPose(this.basePose);
    if (state.last && state.last.storm) {
      this.svg.classList.remove('storm-hit');
      void this.svg.getBoundingClientRect();
      this.svg.classList.add('storm-hit');
    }
    this.svg.classList.toggle('short', !!(state.last && state.last.short));
    this.svg.classList.toggle('won', !!state.won);
  };

  Town.prototype.pulse = function (now) {
    this.pulseUntil = now + 760;
  };

  Town.prototype.tick = function (now) {
    const hero = this.svg.querySelector('.hero');
    const firefly = this.svg.querySelector('.firefly');
    const moon = this.svg.querySelector('.moon-glow');
    const lamp = this.svg.querySelector('.hand-lamp');
    const t = now / 1000;
    if (firefly) {
      firefly.setAttribute('transform', `translate(${(170 + Math.sin(t * 2.2) * 18).toFixed(1)} ${(556 + Math.cos(t * 1.7) * 11).toFixed(1)})`);
    }
    if (moon) {
      moon.setAttribute('opacity', (0.78 + 0.22 * Math.sin(t * 1.9)).toFixed(2));
      moon.setAttribute('r', (66 + Math.sin(t * 1.3) * 3.5).toFixed(1));
    }
    if (lamp) lamp.setAttribute('opacity', (0.78 + 0.22 * Math.sin(t * 3.1)).toFixed(2));
    for (let i = 0; i < this.stars.length; i += 4) {
      this.stars[i].setAttribute('opacity', (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.4 + i))).toFixed(2));
    }
    if (hero) {
      if (now < this.pulseUntil) {
        const k = (this.pulseUntil - now) / 760;
        const lift = Math.sin((1 - k) * Math.PI) * 7;
        hero.setAttribute('transform', `translate(92 ${(612 - lift).toFixed(1)}) scale(1.5)`);
      } else if (!this.override) {
        hero.setAttribute('transform', 'translate(92 612) scale(1.5)');
      }
    }
  };

  Town.prototype.flash = function (kind) {
    this.svg.classList.remove('flash-' + kind);
    void this.svg.getBoundingClientRect();
    this.svg.classList.add('flash-' + kind);
  };

  return { build, fit, PALETTES };
})();
