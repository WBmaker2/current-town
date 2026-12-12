/* Campaign meta: stars, coins, badges, newspaper archive, cosmetics and the save file. */
window.GACampaign = (function () {
  'use strict';
  const KEY = 'current-town.save.v2';
  const LEVELS = window.GAME_RULES.levels;
  const ORDER = LEVELS.map((l) => l.id);

  const BADGES = [
    { id: 'closed', level: 'd1b1' },
    { id: 'branch', level: 'd1b3' },
    { id: 'parallel', level: 'd2b1' },
    { id: 'conductor', level: 'd3b1' },
    { id: 'insulator', level: 'd3b2' },
    { id: 'safety', level: 'd4b1' },
    { id: 'fuse', level: 'd4b2' },
    { id: 'power', level: 'd5b1' },
    { id: 'volt', level: 'd5b2' },
    { id: 'solar', level: 'd5b3' },
    { id: 'storm', level: 'd6b3' },
    { id: 'hero', all: true },
    { id: 'perfect', perfect: 6 }
  ];

  const COSMETICS = [
    { id: 'suit-yellow', slot: 'suit', price: 0, free: true, value: '#f4b942' },
    { id: 'suit-sky', slot: 'suit', price: 30, value: '#69b7d8' },
    { id: 'suit-rose', slot: 'suit', price: 30, value: '#e58ca5' },
    { id: 'hat-helmet', slot: 'hat', price: 25, value: '#ffd166' },
    { id: 'tool-belt', slot: 'tool', price: 35, value: '#b46b3c' },
    { id: 'bike-red', slot: 'bike', price: 45, value: '#d95d4f' },
    { id: 'stamp-star', slot: 'stamp', price: 20, value: '#e9b949' },
    { id: 'lamp-firefly', slot: 'lamp', price: 30, value: '#ffe28a' },
    { id: 'flag-festival', slot: 'flag', price: 40, value: '#e56b8c' }
  ];

  function defaults() {
    const owned = {};
    for (const c of COSMETICS) if (c.free) owned[c.id] = true;
    return {
      version: 2,
      completed: {},
      coins: 0,
      badges: [],
      newspaper: [],
      owned,
      equipped: { suit: 'suit-yellow' },
      currentLevel: ORDER[0],
      settings: { sound: true, motion: false },
      createdAt: Date.now()
    };
  }

  let save = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 2) return migrate(parsed) || defaults();
      return Object.assign(defaults(), parsed, {
        completed: parsed.completed || {},
        owned: Object.assign(defaults().owned, parsed.owned || {}),
        equipped: Object.assign({ suit: 'suit-yellow' }, parsed.equipped || {}),
        settings: Object.assign({ sound: true, motion: false }, parsed.settings || {})
      });
    } catch {
      return defaults();
    }
  }

  function migrate(old) {
    if (!old || !old.completed) return null;
    const next = defaults();
    next.completed = old.completed || {};
    next.coins = old.coins || 0;
    next.badges = old.badges || [];
    next.currentLevel = old.currentLevel || ORDER[0];
    return next;
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ }
  }

  function completedCount() { return ORDER.filter((id) => save.completed[id]).length; }

  function unlocked(levelId) {
    const index = ORDER.indexOf(levelId);
    if (index < 0) return false;
    return index <= completedCount();
  }

  function isDone(levelId) { return !!save.completed[levelId]; }

  function starsOf(levelId) { return save.completed[levelId] ? save.completed[levelId].stars : 0; }

  function totalStars() {
    return ORDER.reduce((sum, id) => sum + starsOf(id), 0);
  }

  function rankKey() {
    const done = completedCount();
    if (done >= ORDER.length) return 'hero';
    if (done >= 10) return 'master';
    if (done >= 4) return 'engineer';
    return 'apprentice';
  }

  function complete(levelId, stars, wires, circuit) {
    const first = !save.completed[levelId];
    const previous = save.completed[levelId] || { stars: 0, wires: 999 };
    const bestStars = Math.max(previous.stars, stars);
    const betterCircuit = !previous.bestCircuit || wires <= previous.wires;
    save.completed[levelId] = {
      stars: bestStars,
      wires: Math.min(previous.wires, wires),
      clears: (previous.clears || 0) + 1,
      bestCircuit: betterCircuit && circuit ? circuit.map((w) => ({ a: w.a, b: w.b, material: w.material })) : previous.bestCircuit
    };
    const coins = first ? 8 + bestStars * 4 : 2 + stars;
    save.coins += coins;
    const newBadges = [];
    for (const badge of BADGES) {
      if (save.badges.includes(badge.id)) continue;
      let ok = false;
      if (badge.all) ok = completedCount() >= ORDER.length;
      else if (badge.perfect) ok = ORDER.filter((id) => starsOf(id) >= 3).length >= badge.perfect;
      else ok = isDone(badge.level);
      if (ok) { save.badges.push(badge.id); newBadges.push(badge.id); }
    }
    if (first || bestStars > previous.stars) {
      const entry = { levelId, stars: bestStars, wires, at: Date.now() };
      save.newspaper.unshift(entry);
      if (save.newspaper.length > 40) save.newspaper.pop();
    }
    const next = ORDER[ORDER.indexOf(levelId) + 1] || null;
    const open = ORDER.find((id) => !save.completed[id]) || ORDER[ORDER.length - 1];
    save.currentLevel = open;
    persist();
    return { first, coins, newBadges, stars: bestStars, next, rank: rankKey() };
  }

  function record(levelId, stars, wires) {
    const entry = save.completed[levelId];
    if (entry && entry.stars >= stars) return;
    if (!entry) return;
    entry.stars = stars;
    entry.wires = Math.min(entry.wires, wires);
    persist();
  }

  function buy(id) {
    const item = COSMETICS.find((c) => c.id === id);
    if (!item || save.owned[id] || save.coins < item.price) return false;
    save.coins -= item.price;
    save.owned[id] = true;
    persist();
    return true;
  }

  function equip(id) {
    const item = COSMETICS.find((c) => c.id === id);
    if (!item || !save.owned[id]) return false;
    if (item.slot === 'suit') { save.owned[id] = true; }
    save.equipped[item.slot] = id;
    persist();
    return true;
  }

  function equipped() { return save.equipped; }

  function cosmeticValue(slot) {
    const id = save.equipped[slot];
    const item = COSMETICS.find((c) => c.id === id);
    return item ? item.value : '';
  }

  function setCurrent(levelId) {
    if (!ORDER.includes(levelId)) return;
    save.currentLevel = levelId;
    persist();
  }

  function setSetting(key, value) {
    save.settings[key] = value;
    persist();
  }

  function setSound(value) { setSetting('sound', value); }
  function setMotion(value) { setSetting('motion', value); }

  function reset() {
    save = defaults();
    persist();
  }

  return {
    LEVELS, ORDER, BADGES, COSMETICS,
    get save() { return save; },
    unlocked, isDone, starsOf, totalStars, completedCount, rankKey,
    complete, record, buy, equip, equipped, cosmeticValue,
    setCurrent, setSetting, setSound, setMotion, reset,
    best(levelId) { return save.completed[levelId] ? save.completed[levelId].wires : null; },
    bestCircuit(levelId) { return save.completed[levelId] ? (save.completed[levelId].bestCircuit || null) : null; }
  };
})();
