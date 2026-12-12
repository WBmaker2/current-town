/* Boot, view synchronisation, human input and the campaign flow. */
(async function () {
  'use strict';
  await window.GAI18n.ready;
  const t = (key, vars) => window.GAI18n.t(key, vars);
  const campaign = window.GACampaign;
  const rules = window.GAME_RULES;
  const params = new URLSearchParams(location.search);
  const seedParam = Number(params.get('seed'));
  const seed = Number.isFinite(seedParam) && seedParam > 0 ? seedParam : 1;
  const townSvg = document.getElementById('town');
  const boardSvg = document.getElementById('board');
  const app = document.getElementById('app');
  const townPanel = document.getElementById('town-panel');
  if (townPanel && window.ResizeObserver) {
    new ResizeObserver(() => window.GAArt.fit(townSvg)).observe(townPanel);
  } else if (townPanel) {
    window.addEventListener('resize', () => window.GAArt.fit(townSvg), { passive: true });
  }

  const requestedLevel = params.get('level');
  let currentLevelId = requestedLevel || campaign.save.currentLevel || rules.defaults.defaultLevel;
  if (!rules.levelById[currentLevelId]) currentLevelId = rules.defaults.defaultLevel;
  if (!requestedLevel && !campaign.unlocked(currentLevelId) && campaign.isDone(currentLevelId) === false) {
    const firstOpen = campaign.ORDER.find((id) => campaign.unlocked(id)) || rules.defaults.defaultLevel;
    currentLevelId = firstOpen;
  }
  window.GA_LEVEL_ID = currentLevelId;

  const K = window.GAKernel(rules);
  K.api.reset(seed);
  window.__GA__ = K.api;

  let town = null;
  let board = null;
  let viewLevelId = null;
  let resultShown = false;
  let paused = false;
  let newspaperTimer = null;
  let lostTimer = null;
  let lastState = null;

  // ---------------------------------------------------------------- view
  function buildViews(level) {
    town = window.GAArt.build(townSvg, level);
    board = window.GABoard.build(boardSvg, level, campaign.isDone(level.id) ? campaign.bestCircuit(level.id) : null);
    applyCosmetics();
    viewLevelId = level.id;
    window.__GA_LIFE__ = () => (town ? town.witness() : { actors: [] });
  }

  function applyCosmetics() {
    const suit = campaign.cosmeticValue('suit') || '#f4b942';
    const lamp = campaign.cosmeticValue('lamp') || '#ffe28a';
    const belt = campaign.cosmeticValue('tool') || '';
    const bike = campaign.cosmeticValue('bike') || '';
    const flag = campaign.cosmeticValue('flag') || '';
    document.documentElement.style.setProperty('--suit', suit);
    document.documentElement.style.setProperty('--lamp', lamp);
    document.documentElement.style.setProperty('--stamp', campaign.cosmeticValue('stamp') || '#e9b949');
    document.documentElement.style.setProperty('--belt', belt || 'transparent');
    document.documentElement.style.setProperty('--bike', campaign.cosmeticValue('bike') || '#d95d4f');
    document.documentElement.style.setProperty('--flag', campaign.cosmeticValue('flag') || '#e56b8c');
    const hero = townSvg.querySelector('.hero');
    if (hero) {
      hero.querySelectorAll('.cosmetic').forEach((el) => el.remove());
      if (belt) {
        hero.insertAdjacentHTML('beforeend', '<rect class="cosmetic belt" x="-11" y="-18" width="22" height="5" rx="2" fill="var(--belt)"/>');
      }
      const hat = campaign.cosmeticValue('hat');
      if (hat) {
        hero.insertAdjacentHTML('beforeend', '<path class="cosmetic helmet" d="M-14-40q14-13 28 0l-2 7H-12z" fill="var(--helmet,#ffd166)" stroke="#b8860b" stroke-width="1"/>');
        document.documentElement.style.setProperty('--helmet', hat);
      }
      if (bike) {
        hero.insertAdjacentHTML('beforeend', '<g class="cosmetic bike" transform="translate(-30 2)" opacity=".95">' +
          '<circle cx="0" cy="0" r="7" fill="none" stroke="var(--bike,#d95d4f)" stroke-width="2"/>' +
          '<circle cx="20" cy="0" r="7" fill="none" stroke="var(--bike,#d95d4f)" stroke-width="2"/>' +
          '<path d="M0 0l8-12h8l4 12M8-12l4 12" fill="none" stroke="#c87941" stroke-width="2"/></g>');
      }
      if (flag) {
        hero.insertAdjacentHTML('beforeend', '<g class="cosmetic flag" transform="translate(18 -52)">' +
          '<path d="M0 12V-6" stroke="#e9dfc6" stroke-width="2"/><path d="M0-6l14 3-14 4z" fill="var(--flag,#e56b8c)"/></g>');
      }
    }
  }

  function activeLevel() {
    const S = K.S;
    return rules.levelById[S.levelId] || rules.levelById[rules.defaults.defaultLevel];
  }

  function render() {
    const S = K.S;
    const level = activeLevel();
    if (level.id !== viewLevelId) {
      buildViews(level);
      currentLevelId = level.id;
    }
    town.update(S);
    board.update(S);
    const cause = document.getElementById('town-cause');
    if (cause) cause.hidden = K.api.status() !== 'lost';
    const end = document.getElementById('town-end');
    if (end) {
      end.classList.toggle('won', K.api.status() === 'won' && !resultShown);
      end.classList.toggle('lost', K.api.status() === 'lost');
    }
    const legal = K.api.legalActions();
    window.GAUI.renderAll({ state: S, level, legal, campaign });
    lastState = S;
  }

  // ---------------------------------------------------------------- input
  function overlayOpen() {
    return window.GAUI.mapOpen ||
      !document.getElementById('newspaper').hidden ||
      !document.getElementById('lost').hidden ||
      !document.getElementById('help').hidden ||
      !document.getElementById('updates').hidden;
  }

  let lastActionId = null;
  let dragFrom = null;
  let dragStart = null;
  let dragMoved = false;
  let suppressClick = false;

  function ghostTo(x, y) {
    const ghost = document.getElementById('drag-ghost');
    if (!ghost || !dragFrom) return;
    const from = board.nodes[Number(dragFrom.slice(1))];
    if (!from) return;
    const point = boardSvg.createSVGPoint();
    point.x = x;
    point.y = y;
    const local = point.matrixTransform(boardSvg.getScreenCTM().inverse());
    ghost.setAttribute('x1', from[0]);
    ghost.setAttribute('y1', from[1]);
    ghost.setAttribute('x2', local.x);
    ghost.setAttribute('y2', local.y);
    ghost.style.display = '';
  }

  function clearGhost() {
    const ghost = document.getElementById('drag-ghost');
    if (ghost) ghost.style.display = 'none';
  }

  boardSvg.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const node = event.target.closest && event.target.closest('.node');
    if (!node) return;
    dragFrom = node.getAttribute('data-node');
    dragStart = { x: event.clientX, y: event.clientY };
    dragMoved = false;
  });
  document.addEventListener('pointermove', (event) => {
    if (!dragFrom) return;
    if (!dragMoved && Math.hypot(event.clientX - dragStart.x, event.clientY - dragStart.y) > 8) dragMoved = true;
    if (dragMoved) ghostTo(event.clientX, event.clientY);
  });
  document.addEventListener('pointerup', (event) => {
    if (!dragFrom) return;
    const from = dragFrom;
    dragFrom = null;
    clearGhost();
    if (!dragMoved) return;
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 420);
    const under = document.elementFromPoint(event.clientX, event.clientY);
    const target = under && under.closest ? under.closest('[data-ga-action^="select-"]') : null;
    if (target) {
      const to = target.getAttribute('data-ga-action');
      if (to !== `select-${from}`) {
        if (K.S.selected) step(`select-${K.S.selected}`);
        step(`select-${from}`);
        step(to);
      }
    } else if (!K.S.selected) {
      step(`select-${from}`);
    }
  });

  function step(id) {
    if (!id || paused || overlayOpen()) return false;
    lastActionId = id;
    const beforeNotice = K.S.notice;
    const ok = K.api.step(id);
    if (!ok) return false;
    const S = K.S;
    soundFor(id, S, beforeNotice);
    afterStep();
    acknowledge(id);
    return true;
  }

  function soundFor(id, S, beforeNotice) {
    const events = (S.events || []).map((e) => e.kind);
    if (events.includes('storm')) window.GAAudio.play('storm');
    if (events.includes('spark')) { window.GAAudio.play('spark'); return; }
    if (events.includes('blow')) { setTimeout(() => window.GAAudio.play('fuse'), 160); return; }
    if (events.includes('win')) { window.GAAudio.play('ding'); return; }
    if (id === 'test') { window.GAAudio.play('ding'); return; }
    if (id === 'probe') { window.GAAudio.play('probe'); return; }
    if (id === 'undo') { window.GAAudio.play('snip'); return; }
    if (id.startsWith('toggle-')) { window.GAAudio.play('switch'); return; }
    if (id.startsWith('replace-')) { window.GAAudio.play('fuse'); return; }
    if (id.startsWith('cutfault-')) { window.GAAudio.play('snip'); return; }
    if (id.startsWith('select-')) {
      if (events.includes('wire')) window.GAAudio.play('wire');
      else if (events.includes('snip')) window.GAAudio.play('snip');
      else window.GAAudio.play('click');
      return;
    }
    window.GAAudio.play('click');
  }

  function acknowledge(id) {
    if (document.documentElement.dataset.motion === 'reduce') return;
    const el = document.querySelector(`[data-ga-action="${CSS.escape(id)}"]`);
    if (!el) return;
    el.classList.remove('ack');
    void el.getBoundingClientRect();
    el.classList.add('ack');
    setTimeout(() => el.classList.remove('ack'), 280);
  }

  function afterStep() {
    const S = K.S;
    const level = activeLevel();
    speakFor(S);
    render();
    if (town) town.react(S.last && S.last.short ? 'short' : K.api.status() === 'won' ? 'win' : 'work', lastActionId);
    if (K.api.status() === 'won' && !resultShown) {
      resultShown = true;
      const stars = rules.starsFor(S);
      const result = campaign.complete(level.id, stars, S.wires.length, S.wires);
      window.GAAudio.play('win');
      setTimeout(() => window.GAAudio.play('star'), 420);
      app.classList.add('celebrating');
      clearTimeout(newspaperTimer);
      newspaperTimer = setTimeout(() => {
        app.classList.remove('celebrating');
        window.GAUI.showNewspaper({
          state: S, level, campaign, result,
          sketch: () => board.sketch(S)
        });
      }, 1500);
    } else if (K.api.status() === 'lost') {
      clearTimeout(lostTimer);
      lostTimer = setTimeout(() => window.GAUI.showLost({ state: S, level, campaign }), 700);
    }
  }

  function speakFor(S) {
    const notice = S.notice;
    if (notice === 'short') { window.GAUI.speech('speech.short'); window.GAUI.toast('notice.short'); }
    else if (notice === 'overload') { window.GAUI.speech('speech.overload'); window.GAUI.toast('notice.overload'); }
    else if (notice === 'solved') { window.GAUI.speech('speech.win'); }
    else if (notice === 'fuse-replaced') { window.GAUI.speech('speech.fuse'); window.GAUI.toast('notice.fuse'); }
    else if (notice === 'required') { window.GAUI.speech('speech.required'); window.GAUI.toast('notice.required'); }
    else if (notice === 'storm') { window.GAUI.speech('speech.storm'); window.GAUI.toast('notice.storm'); }
    else if (notice === 'fault-cut') { window.GAUI.speech('speech.cut'); window.GAUI.toast('notice.cut'); }
    else if (notice === 'no-wire') { window.GAUI.toast('notice.noWire'); }
    else if (notice === 'no-rubber') { window.GAUI.toast('notice.noRubber'); }
    else if (notice === 'tested') {
      const dim = S.last && Object.values(S.last.bulbs || {}).some((b) => b > 0.02 && b < 0.5);
      window.GAUI.speech(dim ? 'speech.dim' : 'speech.none');
    } else if (notice === 'wired') {
      if (S.wires.length === 1) window.GAUI.speech('speech.firstWire');
    } else if (notice === 'probed') {
      window.GAUI.toast('notice.probe');
    } else if (notice === 'waited') {
      window.GAUI.toast('notice.wait');
    }
  }

  function removeWire(a, b) {
    if (overlayOpen()) return;
    const S = K.S;
    if (S.selected) K.api.step(`select-${S.selected}`);
    K.api.step(`select-${a}`);
    K.api.step(`select-${b}`);
    window.GAAudio.play('snip');
    render();
  }

  // ---------------------------------------------------------------- level flow
  function hideOverlays() {
    window.GAUI.hideNewspaper();
    window.GAUI.hideLost();
    window.GAUI.hideHelp();
    document.getElementById('updates').hidden = true;
    window.GAUI.closeMap();
  }

  function loadLevel(id) {
    const level = rules.levelById[id];
    if (!level) return;
    if (!campaign.unlocked(id) && !campaign.isDone(id)) return;
    currentLevelId = id;
    window.GA_LEVEL_ID = id;
    campaign.setCurrent(id);
    K.api.reset(seed);
    viewLevelId = null;
    resultShown = false;
    paused = false;
    hideOverlays();
    window.GAUI.clearSpeech();
    render();
  }

  // ---------------------------------------------------------------- events
  document.addEventListener('click', (event) => {
    if (suppressClick) { suppressClick = false; event.preventDefault(); event.stopPropagation(); return; }
    const actionEl = event.target.closest && event.target.closest('[data-ga-action]');
    if (actionEl) {
      event.preventDefault();
      const id = actionEl.getAttribute('data-ga-action');
      const before = document.activeElement;
      step(id);
      if (before && before.getAttribute && before.getAttribute('data-ga-action')) {
        // keep keyboard focus on the same action when it survives the redraw
        const next = document.querySelector(`[data-ga-action="${CSS.escape(before.getAttribute('data-ga-action'))}"]`);
        if (next && next.focus) next.focus({ preventScroll: true });
      }
      return;
    }
    const wire = event.target.closest && event.target.closest('[data-wire]');
    if (wire) {
      event.preventDefault();
      removeWire(wire.getAttribute('data-a'), wire.getAttribute('data-b'));
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented) return;
    const active = document.activeElement;
    const isAction = active && active.getAttribute && active.getAttribute('data-ga-action');
    if (isAction && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      step(active.getAttribute('data-ga-action'));
      return;
    }
    if (event.target && /input|select|textarea/i.test(event.target.tagName)) return;
    if (event.key === 'z' || event.key === 'Z') {
      if (K.api.legalActions().some((a) => a.id === 'undo')) { event.preventDefault(); step('undo'); }
    } else if (event.key === ' ') {
      if (!overlayOpen()) { event.preventDefault(); step('test'); }
    } else if (event.key === 'm' || event.key === 'M') {
      toggleSound();
    } else if (event.key === 'h' || event.key === 'H') {
      hint();
    } else if (event.key === 'Escape') {
      if (K.S.selected) { step(`select-${K.S.selected}`); }
      else if (!document.getElementById('help').hidden) window.GAUI.hideHelp();
      else if (!document.getElementById('newspaper').hidden) window.GAUI.hideNewspaper();
    }
  });

  townSvg.addEventListener('pointerover', (event) => {
    const house = event.target.closest && event.target.closest('[data-house]');
    if (house && board) board.highlight(house.getAttribute('data-house'), true);
  });
  townSvg.addEventListener('pointerout', (event) => {
    const house = event.target.closest && event.target.closest('[data-house]');
    if (house && board) board.highlight(house.getAttribute('data-house'), false);
  });
  townSvg.addEventListener('click', (event) => {
    const house = event.target.closest && event.target.closest('[data-house]');
    if (house && board) {
      board.highlight(house.getAttribute('data-house'), true);
      setTimeout(() => board.highlight(house.getAttribute('data-house'), false), 1300);
    }
  });

  function hint() {
    if (overlayOpen()) return;
    const level = activeLevel();
    window.GAUI.speech('speech.hint');
    window.GAUI.toast(`level.${level.id}.hint`);
    window.GAAudio.play('click');
  }

  function toggleSound() {
    const next = !window.GAAudio.muted;
    window.GAAudio.setMuted(next);
    campaign.setSound(!next);
    document.getElementById('set-sound').checked = !next;
    window.GAUI.renderHUD({ state: K.S, level: activeLevel(), campaign });
    if (!next) window.GAAudio.play('click');
  }

  // buttons
  document.getElementById('btn-map').addEventListener('click', () => window.GAUI.openMap(mapCtx()));
  document.getElementById('btn-help').addEventListener('click', () => window.GAUI.showHelp({ campaign }));
  document.getElementById('btn-sound').addEventListener('click', toggleSound);
  document.getElementById('btn-hint').addEventListener('click', hint);
  document.getElementById('help-close').addEventListener('click', () => {
    document.getElementById('updates').hidden = true;
    window.GAUI.hideHelp();
  });
  document.getElementById('help-updates').addEventListener('click', () => {
    document.getElementById('updates').hidden = false;
    document.body.classList.add('overlay-open');
  });
  document.getElementById('updates-close').addEventListener('click', () => {
    document.getElementById('updates').hidden = true;
    if (document.getElementById('help').hidden) document.body.classList.remove('overlay-open');
  });
  document.getElementById('help-reset').addEventListener('click', () => {
    if (confirm(t('help.confirmReset'))) {
      campaign.reset();
      location.reload();
    }
  });
  document.getElementById('set-sound').addEventListener('change', (e) => {
    window.GAAudio.setMuted(!e.target.checked);
    campaign.setSound(e.target.checked);
    if (e.target.checked) window.GAAudio.play('click');
  });
  document.getElementById('set-motion').addEventListener('change', (e) => {
    campaign.setMotion(e.target.checked);
    applyMotion();
  });
  document.getElementById('set-lang').addEventListener('change', (e) => {
    window.GAI18n.set(e.target.checked ? 'en' : 'ko-KR');
  });
  document.getElementById('map-close').addEventListener('click', () => window.GAUI.closeMap());
  document.getElementById('newspaper').addEventListener('click', (e) => {
    if (e.target.id === 'np-next-btn') {
      const result = window.GAUI.result;
      const next = result && result.next;
      if (next) loadLevel(next);
      else { window.GAUI.hideNewspaper(); window.GAUI.openMap(mapCtx()); }
    } else if (e.target.id === 'np-retry-btn') {
      loadLevel(K.S.levelId);
    } else if (e.target.id === 'np-map-btn') {
      const archive = document.getElementById('newspaper').dataset.archive === '1';
      window.GAUI.hideNewspaper();
      if (!archive) window.GAUI.openMap(mapCtx());
    }
  });
  document.getElementById('lost-retry').addEventListener('click', () => loadLevel(K.S.levelId));
  document.getElementById('lost-map').addEventListener('click', () => {
    window.GAUI.hideLost();
    window.GAUI.openMap(mapCtx());
  });
  for (const tab of document.querySelectorAll('.tab')) {
    tab.addEventListener('click', () => {
      window.GAUI.setTab(tab.dataset.tab);
      window.GAUI.renderMap(mapCtx());
    });
  }

  function mapCtx() {
    return {
      campaign,
      currentLevel: currentLevelId,
      onPick: (id) => { window.GAUI.closeMap(); loadLevel(id); },
      onBuy: (id) => {
        const ok = campaign.buy(id);
        if (ok) { window.GAAudio.play('coin'); applyCosmetics(); }
        else window.GAUI.toast('shop.needCoins');
      },
      onEquip: (id) => {
        campaign.equip(id);
        window.GAAudio.play('click');
        applyCosmetics();
        render();
      },
      onPaper: (level, entry) => {
        window.GAUI.showNewspaper({
          state: K.S, level, campaign, archive: true, at: entry.at,
          result: { stars: entry.stars, coins: 0, next: null },
          sketch: null
        });
      }
    };
  }

  function applyMotion() {
    const reduce = campaign.save.settings.motion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.dataset.motion = reduce ? 'reduce' : '';
  }

  window.GAI18n.on(() => {
    render();
    if (window.GAUI.mapOpen) window.GAUI.renderMap(mapCtx());
    if (!document.getElementById('help').hidden) window.GAUI.showHelp({ campaign });
  });

  // Keep the view in sync with every rules transition, whether it came from a tap,
  // a keyboard press, the environment runner or a snapshot restore.
  K.on((ev, payload) => {
    if (ev === 'step' && payload && payload.id) lastActionId = payload.id;
    if (ev === 'reset' || ev === 'restore') {
      viewLevelId = null;
      clearTimeout(newspaperTimer);
      clearTimeout(lostTimer);
      resultShown = false;
      paused = false;
      app.classList.remove('celebrating');
      window.GAUI.hideNewspaper();
      window.GAUI.hideLost();
      window.GAUI.hideHelp();
      document.getElementById('updates').hidden = true;
      window.GAUI.closeMap();
    }
    if (ev === 'step' || ev === 'reset' || ev === 'restore') {
      render();
      if (ev === 'step' && town) {
        town.react(K.S.last && K.S.last.short ? 'short' : K.api.status() === 'won' ? 'win' : 'work', lastActionId);
        const now = performance.now();
        town.pulse(now);
        board.pulse(now);
      }
    }
  });

  // start
  applyMotion();
  window.GAAudio.setMuted(campaign.save.settings.sound === false);
  document.addEventListener('pointerdown', () => window.GAAudio.ensure(), { once: true });
  render();

  function frame(now) {
    if (document.documentElement.dataset.motion !== 'reduce') {
      if (town) town.tick(now);
      if (board) board.tick(now);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Keep the screen label in sync when the agent switches level through env.setup.
  setInterval(() => {
    if (K.S && K.S.levelId !== viewLevelId) render();
  }, 600);
})();
