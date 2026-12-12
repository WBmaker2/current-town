/* Locale boot. Both tables load at once so a language switch never resets the run. */
window.GAI18n = (function () {
  'use strict';
  const params = new URLSearchParams(location.search);
  const stored = (() => { try { return localStorage.getItem('current-town.lang'); } catch { return null; } })();
  let lang = params.get('lang');
  if (lang !== 'en' && lang !== 'ko-KR') lang = stored === 'en' ? 'en' : 'ko-KR';
  const tables = {};
  const listeners = [];
  let readyResolve;
  const ready = new Promise((resolve) => { readyResolve = resolve; });

  function t(key, vars) {
    const table = tables[lang] || tables['ko-KR'] || {};
    let value = table[key];
    if (value === undefined) value = (tables['ko-KR'] || {})[key];
    if (value === undefined) return key;
    return String(value).replace(/\{(\w+)\}/g, (_, name) => {
      const v = vars && vars[name];
      return v === undefined ? `{${name}}` : String(v);
    });
  }

  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
    for (const el of document.querySelectorAll('[data-i18n-label]')) el.setAttribute('aria-label', t(el.dataset.i18nLabel));
  }

  function set(next) {
    if (next !== 'en' && next !== 'ko-KR') return;
    if (next === lang) return;
    lang = next;
    try { localStorage.setItem('current-town.lang', lang); } catch { /* ignore */ }
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
    apply();
    for (const fn of listeners) fn(lang);
  }

  function toggle() { set(lang === 'en' ? 'ko-KR' : 'en'); }

  async function load() {
    const base = new URL('../i18n/', document.currentScript ? document.currentScript.src : location.href);
    const [ko, en] = await Promise.all([
      fetch(new URL('ko-KR.json', base)).then((r) => r.json()),
      fetch(new URL('en.json', base)).then((r) => r.json())
    ]);
    tables['ko-KR'] = ko;
    tables.en = en;
    apply();
    readyResolve(api);
    return api;
  }

  const api = { t, set, toggle, apply, ready, load, on: (fn) => listeners.push(fn), get lang() { return lang; } };
  window.GAI18n = api;
  load().catch((error) => {
    console.error(error);
    document.documentElement.dataset.i18nError = '1';
    readyResolve(api);
  });
  return api;
})();
