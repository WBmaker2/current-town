/* HUD, mission card, map, workshop, newspaper, help and result overlays. */
window.GAUI = (function () {
  'use strict';
  const t = (key, vars) => window.GAI18n.t(key, vars);
  const $ = (id) => document.getElementById(id);

  const DISTRICTS = [
    { n: 1, key: 'district.1', icon: 'alley' },
    { n: 2, key: 'district.2', icon: 'baker' },
    { n: 3, key: 'district.3', icon: 'school' },
    { n: 4, key: 'district.4', icon: 'market' },
    { n: 5, key: 'district.5', icon: 'hill' },
    { n: 6, key: 'district.6', icon: 'festival' }
  ];

  const state = { mapOpen: false, tab: 'badges' };

  function stars(n) {
    let out = '';
    for (let i = 0; i < 3; i++) out += `<span class="star ${i < n ? 'on' : ''}" aria-hidden="true">★</span>`;
    return out;
  }

  function renderHUD(ctx) {
    const { state: S, level, campaign } = ctx;
    $('hud-district').textContent = t('district.short', { n: level.d });
    $('hud-block').textContent = t(`level.${level.id}.title`);
    const meter = $('sun-meter');
    const max = level.light || 8;
    const warn = S.light <= 2;
    meter.innerHTML = `<span class="sun-label" data-ga-meter-label>${t('hud.lightLabel')}</span>` +
      '<span class="sun-ico" aria-hidden="true">☀</span>' +
      Array.from({ length: max }, (_, i) => `<span class="sun-seg ${i < S.light ? 'on' : ''}"></span>`).join('') +
      `<span class="sun-warn" data-ga-warning ${warn ? '' : 'hidden'}>!</span>`;
    meter.setAttribute('data-ga-level', S.light <= 1 ? 'danger' : S.light <= 3 ? 'caution' : 'ok');
    meter.setAttribute('aria-label', t('hud.lightAria', { left: S.light, max }));
    $('budget-wire').textContent = S.budget.wire;
    $('budget-rubber').textContent = S.budget.rubber;
    const starsNow = window.GAME_RULES.starsFor(S);
    const best = campaign.starsOf(level.id);
    const nStars = Math.max(starsNow, best);
    $('hud-stars').innerHTML = Array.from({ length: 3 }, (_, i) => `<svg viewBox="0 0 24 24" class="star-svg ${i < nStars ? 'on' : ''}" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z" fill="${i < nStars ? 'currentColor' : 'rgba(248,239,216,.2)'}"/></svg>`).join('');
    $('hud-stars').setAttribute('aria-label', t('hud.starsAria', { n: nStars }));
    $('hud-coins').textContent = campaign.save.coins;
    $('btn-sound').classList.toggle('muted', window.GAAudio.muted);
    $('btn-sound').setAttribute('aria-label', window.GAAudio.muted ? t('hud.soundOff') : t('hud.soundOn'));
    $('safety-note').setAttribute('aria-label', t('safety.short'));
  }

  function renderMission(ctx) {
    const { level, state: S } = ctx;
    $('mission-title').textContent = t(`level.${level.id}.title`);
    $('mission-goal').textContent = t(`level.${level.id}.goal`);
    const card = $('mission-card');
    card.classList.toggle('done', !!(S.last && S.last.solved));
  }

  function renderToolbar(ctx) {
    const { state: S, legal, level } = ctx;
    const ids = new Set(legal.map((a) => a.id));
    const set = (el, action, legalNow, keep) => {
      if (!el) return;
      el.hidden = !legalNow && !keep;
      if (legalNow) el.setAttribute('data-ga-action', action);
      else el.removeAttribute('data-ga-action');
      el.disabled = !legalNow;
    };
    set($('mat-copper'), 'material-copper', ids.has('material-copper'), true);
    set($('mat-rubber'), 'material-rubber', ids.has('material-rubber'), (level.budget.rubber || 0) > 0);
    set($('tool-undo'), 'undo', ids.has('undo'), false);
    set($('tool-probe'), 'probe', ids.has('probe'), false);
    set($('tool-test'), 'test', ids.has('test'), true);
    set($('tool-wait'), 'wait', ids.has('wait'), true);
    $('mat-copper').classList.toggle('active', S.material === 'copper');
    $('mat-rubber').classList.toggle('active', S.material === 'rubber');
    $('mat-copper').setAttribute('aria-pressed', String(S.material === 'copper'));
    $('mat-rubber').setAttribute('aria-pressed', String(S.material === 'rubber'));
    $('tool-undo').setAttribute('data-label', t('tool.undo'));
    $('tool-probe').setAttribute('data-label', t('tool.probe'));
    $('tool-wait').setAttribute('data-label', t('tool.wait'));
    $('tool-test').classList.toggle('pulse', S.wires.length > 0 && !S.last);
    $('board-label').textContent = t('board.title');
    const counts = {};
    for (const part of level.parts) counts[part.type] = (counts[part.type] || 0) + 1;
    const icons = {
      battery: '<svg viewBox="0 0 24 24"><rect x="5" y="9" width="14" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 6v3M8 15v3" stroke="currentColor" stroke-width="1.8"/></svg>',
      bulb: '<svg viewBox="0 0 24 24"><circle cx="12" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 18h6M10 21h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
      switch: '<svg viewBox="0 0 24 24"><path d="M4 16h16M7 16l8-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="9" r="1.6" fill="currentColor"/></svg>',
      fuse: '<svg viewBox="0 0 24 24"><rect x="4" y="9" width="16" height="6" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 12h8" stroke="currentColor" stroke-width="1.6"/></svg>',
      solar: '<svg viewBox="0 0 24 24"><rect x="5" y="6" width="14" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 6v10M5 11h14" stroke="currentColor" stroke-width="1.2"/></svg>'
    };
    $('board-parts').innerHTML = ['battery', 'bulb', 'switch', 'fuse', 'solar'].filter((k) => counts[k]).map((k) =>
      `<span class="part-chip" title="${t('part.' + k)}">${icons[k]}<b>${counts[k]}</b><em>${t('part.' + k)}</em></span>`).join('');
    $('board-note-title').textContent = t('board.noteTitle');
    const dim = S.last && !S.last.solved && !S.last.short && !S.last.overload && !S.last.storm
      && !(S.last.requiredMissing && S.last.requiredMissing.length)
      && level.parts.some((p) => p.type === 'bulb' && level.goal.includes(p.house)
        && (S.last.bulbs?.[p.id] || 0) > 0.02 && (S.last.bulbs?.[p.id] || 0) < 0.5);
    const note = S.last && S.last.short
      ? t('board.noteShort')
      : S.last && S.last.storm ? t('board.noteStorm')
        : S.last && S.last.requiredMissing && S.last.requiredMissing.length ? t('board.noteRequired')
          : S.last && S.last.overload ? t('board.noteOverload')
            : S.last && S.last.solved ? t('board.noteSolved')
              : dim ? t('board.noteDim')
              : S.selected ? t('board.noteSelected', { n: Number(S.selected.slice(1)) + 1 })
                : S.wires.length ? t('board.noteTest') : t('board.noteStart');
    $('board-note-sub').textContent = `${note} · ${t('board.lightNote', { n: S.light })}`;
    const confirm = $('board-confirm');
    if (confirm) {
      const lastWire = S.wires.length ? S.wires[S.wires.length - 1] : null;
      const confirmed = S.selected || (!S.last && lastWire ? lastWire.b : '');
      confirm.hidden = !confirmed;
      if (confirmed) {
        confirm.setAttribute('data-ga-confirmed', `select-${confirmed}`);
        confirm.textContent = S.selected
          ? t('board.confirm', { n: Number(S.selected.slice(1)) + 1 })
          : t('board.confirmWire');
      }
    }
    const prompt = $('board-prompt');
    if (prompt) {
      const showTest = level.id === 'd1b1' && !S.last && S.wires.length > 0 && !S.selected;
      prompt.hidden = !showTest;
      if (showTest) { prompt.setAttribute('data-ga-prompt', 'test'); prompt.textContent = t('onboard.test'); }
    }
  }

  let toastTimer = null;
  function toast(key, vars) {
    const el = $('toast');
    el.textContent = t(key, vars);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function speech(key) {
    const el = $('speech');
    el.textContent = t(key);
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 3600);
  }

  function clearSpeech() {
    const el = $('speech');
    el.classList.remove('show');
    el.textContent = '';
    const probe = $('probe-tag');
    probe.hidden = true;
  }

  function renderProbe(S) {
    const el = $('probe-tag');
    if (!S.probe) { el.hidden = true; return; }
    el.hidden = false;
    const label = S.probe.level === 'none' ? t('probe.none') : S.probe.level === 'low' ? t('probe.low') : t('probe.good');
    el.textContent = t('probe.read', { v: S.probe.v, label });
  }

  function renderBoardDesc(ctx) {
    const { state: S, level } = ctx;
    const parts = level.parts.filter((p) => p.type === 'bulb' && p.house);
    const lit = parts.filter((p) => S.last && S.last.bulbs[p.id] >= 0.5).length;
    const wires = S.wires.length;
    const text = S.last
      ? t('a11y.boardAfter', { lit, total: parts.length, wires, light: S.light })
      : t('a11y.boardBefore', { wires, light: S.light });
    const board = document.getElementById('board');
    board.setAttribute('aria-label', text);
    board.setAttribute('aria-description', text);
  }

  function openMap(ctx) {
    state.mapOpen = true;
    state.tab = 'badges';
    $('map').hidden = false;
    document.body.classList.add('overlay-open');
    renderMap(ctx);
  }

  function closeMap() {
    state.mapOpen = false;
    $('map').hidden = true;
    document.body.classList.remove('overlay-open');
  }

  function renderMap(ctx) {
    const { campaign, currentLevel } = ctx;
    $('map-coins').textContent = campaign.save.coins;
    $('map-rank').textContent = t('rank.' + campaign.rankKey());
    const levels = window.GAME_RULES.levels;
    let html = '';
    for (const d of DISTRICTS) {
      const blocks = levels.filter((l) => l.d === d.n);
      const done = blocks.filter((b) => campaign.isDone(b.id)).length;
      html += `<article class="district ${done === 3 ? 'complete' : ''}" data-d="${d.n}">` +
        `<div class="district-head"><span class="district-num">${d.n}</span><div><h3>${t(d.key)}</h3><p>${t('map.districtBlurb.' + d.n)}</p></div></div>` +
        `<div class="block-row">` +
        blocks.map((b) => {
          const unlocked = campaign.unlocked(b.id);
          const starsN = campaign.starsOf(b.id);
          const current = b.id === currentLevel;
          return `<button type="button" class="block-pip ${unlocked ? '' : 'locked'} ${current ? 'current' : ''}" ${unlocked ? `data-level="${b.id}"` : 'disabled'} aria-label="${t(`level.${b.id}.title`)}">` +
            `<span class="pip-num">${b.b}</span><span class="pip-title">${t(`level.${b.id}.title`)}</span>` +
            `<span class="pip-stars">${stars(starsN)}</span>` +
            (unlocked ? '' : '<span class="pip-lock" aria-hidden="true">🔒</span>') +
            `</button>`;
        }).join('') +
        `</div></article>`;
    }
    $('map-path').innerHTML = html;
    for (const el of $('map-path').querySelectorAll('[data-level]')) {
      el.addEventListener('click', () => ctx.onPick(el.getAttribute('data-level')));
    }
    for (const tab of document.querySelectorAll('.tab')) {
      tab.classList.toggle('active', tab.dataset.tab === state.tab);
      tab.setAttribute('aria-selected', String(tab.dataset.tab === state.tab));
    }
    for (const id of ['badges', 'paper', 'shop', 'dex']) $('tab-' + id).hidden = id !== state.tab;
    if (state.tab === 'badges') renderBadges(ctx);
    if (state.tab === 'paper') renderPapers(ctx);
    if (state.tab === 'shop') renderShop(ctx);
    if (state.tab === 'dex') renderDex(ctx);
  }

  function renderBadges(ctx) {
    const { campaign } = ctx;
    const badges = campaign.BADGES;
    $('tab-badges').innerHTML = `<p class="tab-lead">${t('badges.lead', { n: campaign.save.badges.length, total: badges.length })}</p>` +
      `<div class="badge-grid">` + badges.map((b) => {
        const owned = campaign.save.badges.includes(b.id);
        return `<div class="badge-card ${owned ? 'owned' : ''}">` +
          `<div class="badge-medal" aria-hidden="true">${owned ? '★' : '?'}</div>` +
          `<strong>${t('badge.' + b.id + '.name')}</strong>` +
          `<span>${owned ? t('badge.' + b.id + '.desc') : t('badges.locked')}</span></div>`;
      }).join('') + `</div>` +
      `<p class="rank-line">${t('rank.now', { rank: t('rank.' + campaign.rankKey()) })}</p>`;
  }

  function renderPapers(ctx) {
    const { campaign } = ctx;
    const entries = campaign.save.newspaper;
    if (!entries.length) {
      $('tab-paper').innerHTML = `<p class="tab-empty">${t('paper.empty')}</p>`;
      return;
    }
    const dateFmt = new Intl.DateTimeFormat(window.GAI18n.lang, { month: 'short', day: 'numeric' });
    $('tab-paper').innerHTML = `<div class="paper-list">` + entries.map((e) => {
      const level = window.GAME_RULES.levelById[e.levelId];
      if (!level) return '';
      return `<button type="button" class="paper-item" data-paper="${e.levelId}">` +
        `<span class="paper-item-title">${t('paper.itemTitle', { title: t(`level.${e.levelId}.title`) })}</span>` +
        `<span class="paper-item-stars">${stars(e.stars)}</span>` +
        `<span class="paper-item-date">${dateFmt.format(e.at)}</span></button>`;
    }).join('') + `</div>`;
    for (const el of $('tab-paper').querySelectorAll('[data-paper]')) {
      el.addEventListener('click', () => {
        const level = window.GAME_RULES.levelById[el.dataset.paper];
        const entry = campaign.save.newspaper.find((n) => n.levelId === el.dataset.paper);
        if (level && entry) ctx.onPaper(level, entry);
      });
    }
  }

  function renderShop(ctx) {
    const { campaign } = ctx;
    const owned = campaign.save.owned;
    const equipped = campaign.save.equipped;
    $('tab-shop').innerHTML = `<p class="tab-lead">${t('shop.lead', { coins: campaign.save.coins })}</p>` +
      `<div class="shop-grid">` + campaign.COSMETICS.map((item) => {
        const has = !!owned[item.id];
        const on = equipped[item.slot] === item.id;
        return `<div class="shop-card ${has ? 'owned' : ''} ${on ? 'equipped' : ''}">` +
          `<span class="swatch" style="--c:${item.value}"></span>` +
          `<strong>${t('cosmetic.' + item.id + '.name')}</strong>` +
          `<span class="shop-desc">${t('cosmetic.' + item.id + '.desc')}</span>` +
          (on ? `<span class="shop-tag">${t('shop.equipped')}</span>`
            : has ? `<button type="button" class="line-btn shop-btn" data-equip="${item.id}">${t('shop.equip')}</button>`
              : `<button type="button" class="line-btn shop-btn" data-buy="${item.id}" ${campaign.save.coins < item.price ? 'disabled' : ''}>${t('shop.buy', { n: item.price })}</button>`) +
          `</div>`;
      }).join('') + `</div>`;
    for (const el of $('tab-shop').querySelectorAll('[data-buy]')) {
      el.addEventListener('click', () => { ctx.onBuy(el.dataset.buy); renderMap(ctx); });
    }
    for (const el of $('tab-shop').querySelectorAll('[data-equip]')) {
      el.addEventListener('click', () => { ctx.onEquip(el.dataset.equip); renderMap(ctx); });
    }
  }

  function renderDex(ctx) {
    const { campaign } = ctx;
    const rules = [
      { id: 'K1', badge: 'closed' }, { id: 'K2', badge: 'parallel' }, { id: 'K3', badge: 'conductor' },
      { id: 'K4', badge: 'safety' }, { id: 'K5', badge: 'branch' }, { id: 'K6', badge: 'volt' }, { id: 'K7', badge: 'power' }
    ];
    $('tab-dex').innerHTML = `<p class="tab-lead">${t('dex.lead')}</p><div class="dex-list">` + rules.map((r) => {
      const known = campaign.save.badges.includes(r.badge);
      return `<article class="dex-card ${known ? 'known' : ''}"><span class="dex-id">${r.id}</span>` +
        `<div><strong>${known ? t('dex.' + r.id + '.name') : '???'}</strong>` +
        `<p>${known ? t('dex.' + r.id + '.desc') : t('dex.locked')}</p></div></article>`;
    }).join('') + `</div>`;
  }

  let currentResult = null;
  function showNewspaper(ctx) {
    const { level, state: S, campaign, result } = ctx;
    const archive = !!ctx.archive;
    currentResult = result;
    const paperEl = $('newspaper');
    paperEl.dataset.archive = archive ? '1' : '';
    const starsN = result ? result.stars : window.GAME_RULES.starsFor(S);
    $('np-masthead').textContent = t('paper.masthead');
    const now = ctx.at ? new Date(ctx.at) : new Date();
    $('np-date').textContent = new Intl.DateTimeFormat(window.GAI18n.lang, { year: 'numeric', month: 'long', day: 'numeric' }).format(now);
    $('np-headline').textContent = t('paper.headline.' + Math.max(1, starsN), { title: t(`level.${level.id}.title`) });
    $('np-lead').textContent = t(`level.${level.id}.paper`, { district: t('district.' + level.d) });
    $('np-sketch').innerHTML = ctx.sketch ? ctx.sketch() : '';
    $('np-quote').textContent = t(`level.${level.id}.quote`);
    $('np-stamp').innerHTML = `<span class="stamp-ring">${t('paper.stamp')}</span><span class="stamp-bulb">✦</span>`;
    $('np-stamp').style.setProperty('--stamp', campaign.cosmeticValue('stamp') || '#e9b949');
    $('np-stars').innerHTML = stars(starsN);
    const coinGain = result ? result.coins : 8 + starsN * 4;
    $('np-reward').innerHTML = `<span class="coin-chip"><span class="coin-dot" aria-hidden="true"></span>+${coinGain}</span>` +
      `<span class="np-wire">${t('paper.wires', { n: S.wires.length })}</span>`;
    const badge = result && result.newBadges && result.newBadges[0];
    $('np-badge').innerHTML = badge
      ? `<span class="badge-new">${t('paper.newBadge')}</span><strong>${t('badge.' + badge + '.name')}</strong>`
      : (starsN === 3 ? `<span class="badge-new">${t('paper.perfect')}</span>` : '');
    const next = result && result.next;
    $('np-next').textContent = next ? t('paper.next', { title: t(`level.${next}.title`) }) : t('paper.finale');
    $('np-next-btn').textContent = next ? t('paper.nextBtn') : t('paper.mapBtn');
    $('np-next-btn').hidden = archive;
    $('np-retry-btn').hidden = archive;
    $('np-map-btn').textContent = archive ? t('paper.close') : t('paper.mapBtn');
    $('np-reward').hidden = archive;
    $('np-badge').hidden = archive;
    $('np-next').hidden = archive;
    $('newspaper').hidden = false;
    document.body.classList.add('overlay-open');
    window.GAAudio.play('page');
  }

  function hideNewspaper() {
    $('newspaper').hidden = true;
    document.body.classList.remove('overlay-open');
  }

  function showLost(ctx) {
    $('lost-title').textContent = t('lost.title');
    $('lost-body').textContent = t('lost.body');
    $('lost-retry').textContent = t('lost.retry');
    $('lost-map').textContent = t('lost.map');
    $('lost').hidden = false;
    document.body.classList.add('overlay-open');
    window.GAAudio.play('lose');
  }

  function hideLost() {
    $('lost').hidden = true;
    document.body.classList.remove('overlay-open');
  }

  function showHelp(ctx) {
    $('help-title').textContent = t('help.title');
    const steps = $('help').querySelectorAll('.help-steps li');
    const keys = ['help.step1', 'help.step2', 'help.step3', 'help.step4'];
    steps.forEach((li, i) => { li.textContent = t(keys[i]); });
    $('help-safety').textContent = t('safety.long');
    $('help-reset').textContent = t('help.reset');
    $('help-close').textContent = t('help.close');
    $('set-sound').checked = !window.GAAudio.muted;
    $('set-motion').checked = !!ctx.campaign.save.settings.motion;
    $('set-lang').checked = window.GAI18n.lang === 'en';
    $('set-sound').parentElement.querySelector('span').textContent = t('help.sound');
    $('set-motion').parentElement.querySelector('span').textContent = t('help.motion');
    $('set-lang').parentElement.querySelector('span').textContent = t('help.english');
    $('help').hidden = false;
    document.body.classList.add('overlay-open');
    $('help-close').focus({ preventScroll: true });
  }

  function hideHelp() {
    $('help').hidden = true;
    document.body.classList.remove('overlay-open');
  }

  function renderAll(ctx) {
    renderHUD(ctx);
    renderMission(ctx);
    renderToolbar(ctx);
    renderProbe(ctx.state);
    renderBoardDesc(ctx);
  }

  function setTab(tab) {
    state.tab = tab;
  }

  return {
    renderAll, renderHUD, renderMission, renderToolbar, renderBoardDesc,
    toast, speech, openMap, closeMap, renderMap, showNewspaper, hideNewspaper,
    showLost, hideLost, showHelp, hideHelp, setTab, clearSpeech,
    get mapOpen() { return state.mapOpen; },
    get result() { return currentResult; }
  };
})();
