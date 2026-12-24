// Small shared helpers, the saved settings and the icon set.
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const tidy = k => k.flat(9).filter(x => x != null && x !== false && x !== '');
const into = (el, ...kids) => el.replaceChildren(...tidy(kids));
function h(tag, at, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(at || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v; // only ever our own drawings
    else if (k === 'style' && typeof v === 'object') for (const p in v) e.style.setProperty(p, v[p]);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...tidy(kids));
  return e;
}
const DAY = 864e5;
const now = () => new Date();
const dayNum = (d = now()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
const weekNum = () => Math.floor((dayNum() + 3) / 7); // weeks start on Monday
function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffled(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const mod = (a, n) => ((a % n) + n) % n;
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

// Interests. Each one switches a part of the page on or off.
const INTERESTS = {
  insurance: ['Insurance', 'Famous losses, odd policies and a risk to look over'],
  engineering: ['Engineering', 'A fact or a puzzle of the trade each day'],
  words: ['Words', 'Word of the day and idiom of the day'],
  facts: ['Fun facts', 'A new one each day'],
  books: ['Books', 'One a week, with a thinker to go with it'],
  waffle: ['Corporate waffle', 'Office speak, unkindly translated'],
  puzzles: ['Puzzles', 'Five Letters, Full Circle and The Allotment'],
  quizzes: ['Quizzes', 'Five questions, capitals and The Deep'],
  work: ['Japan and Korea', 'Disaster and industry news from both'],
  markets: ['Markets', 'Market news and a few numbers'],
  comics: ['Comics', 'The Gaffer, plus any that are added'],
  photos: ['Pictures', 'Turn a photo into a postcard or a comic'],
  guitar: ['Guitar', 'One small riff a week'],
  football: ['Football', 'Your teams and their results']
};
const KEY = 'gaffa-v1';
const DEFAULTS = { done: false, name: '', teams: ['LIV', 'NEW', 'HUL', 'WRE'], picks: Object.keys(INTERESTS), known: null, likes: [], orbSeen: [], orbDay: {}, own: [], ownTeams: [], look: null, size: 'normal', font: 'look', spoil: false, note: '', comment: '', plate: {}, days: [], week: {}, more: {}, games: {}, };
let S = structuredClone(DEFAULTS);
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
// An interest added after someone set up their page starts switched on, once. After that their choice stands.
for (const k of Object.keys(INTERESTS)) if (!(S.known || Object.keys(INTERESTS).filter(x => x !== 'insurance' && x !== 'football' && x !== 'books')).includes(k) && !S.picks.includes(k)) S.picks[k === 'football' ? 'push' : 'unshift'](k);
S.known = Object.keys(INTERESTS);
// Boards left over from Sudoku and Kakuro, which have gone. Their points and the run stay.
for (const k of ['sud6', 'sud9', 'kak']) delete S.games.shelf?.[k]; delete S.games.sudN;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
const has = k => S.picks.includes(k);

// Pictures are bigger than settings, so they sit in the browser's own database.
const DB = (() => {
  let mem = []; let db;
  const open = new Promise(r => { try { const q = indexedDB.open('gaffa', 1); q.onupgradeneeded = () => q.result.createObjectStore('pics', { keyPath: 'id' }); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } }).then(x => db = x);
  const run = async (mode, f) => { await open; if (!db) return null; return new Promise(r => { try { const t = db.transaction('pics', mode), q = f(t.objectStore('pics')); t.oncomplete = () => r(q.result); t.onerror = () => r(null); } catch { r(null); } }); };
  return {
    async all(kind) { const a = (await run('readonly', s => s.getAll())) || mem; return a.filter(x => x.kind === kind).sort((a, b) => b.at - a.at); },
    async put(p) { p.id = p.id || kindId(p.kind); p.at = Date.now(); mem = mem.filter(x => x.id !== p.id).concat(p); await run('readwrite', s => s.put(p)); return p; },
    async drop(id) { mem = mem.filter(x => x.id !== id); await run('readwrite', s => s.delete(id)); },
    async clear() { mem = []; await run('readwrite', s => s.clear()); }
  };
  function kindId(k) { return k + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6); }
})();

function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const e = h('div', { class: 'toast pop', role: 'status' }, t); document.body.append(e); setTimeout(() => e.remove(), 3800); }

// Points and the streak. Missing a day never costs anything but the count.
function score(points) {
  const d = dayNum(); if (!S.days.includes(d)) S.days = S.days.concat(d).slice(-400);
  const w = weekNum(); S.week = { w, pts: (S.week.w === w ? S.week.pts : 0) + points }; save();
}
function streak() { let d = dayNum(), n = 0; if (!S.days.includes(d)) d--; while (S.days.includes(d)) { n++; d--; } return n; }
const weekPts = () => S.week.w === weekNum() ? S.week.pts : 0;

const svg = (d, w = 1.5, box = 24) => `<svg viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  more: svg('<rect x="3.5" y="3.5" width="7" height="7"/><rect x="13.5" y="3.5" width="7" height="7"/><rect x="3.5" y="13.5" width="7" height="7"/><rect x="13.5" y="13.5" width="7" height="7"/>', 1.6), house: svg('<path d="M3 11.5 12 4l9 7.5M5.5 9.8V20h13V9.8M10 20v-5.5h4V20"/>', 1.8),
  menu: svg('<path d="M3 6h18M3 12h18M3 18h18"/>', 2.2), next: svg('<path d="M3 12h17m-7-7 7 7-7 7"/>', 2), back: svg('<path d="M21 12H4m7-7-7 7 7 7"/>', 2),
  say: svg('<path d="M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.7 7.7 0 0 1 0 11"/>', 1.8), stop: svg('<rect x="6" y="6" width="12" height="12"/>', 2),
  again: svg('<path d="M20 11a8 8 0 1 0-1.6 5.8M20.5 5v6h-6"/>', 1.9), plus: svg('<path d="M12 5v14M5 12h14"/>', 2.2), spark: svg('<circle cx="12" cy="12" r="8.5"/><path d="M4 9.5c5 3 11 3 16 0M4.5 16c5-2.5 10-2.5 15 0M12 3.5c-4 5-4 12 0 17M12 3.5c4 5 4 12 0 17"/>', 1.4),
  letters: svg('<path d="M3 8h5.5v8H3zM9.5 8H15v8H9.5zM16 8h5.5v8H16z"/><path d="m4.5 14.5 1.3-4.5 1.3 4.5M11 10v4.5h2.3M20 10.5c-2-1-2.7.2-2.7 1.8s1 2.5 2.7 1.7"/>', 1.1),
  circle: svg('<circle cx="12" cy="12" r="2.6" fill="currentColor"/><circle cx="12" cy="3.6" r="1.9"/><circle cx="17.9" cy="6.1" r="1.9"/><circle cx="20.4" cy="12" r="1.9"/><circle cx="17.9" cy="17.9" r="1.9"/><circle cx="12" cy="20.4" r="1.9"/><circle cx="6.1" cy="17.9" r="1.9"/><circle cx="3.6" cy="12" r="1.9"/><circle cx="6.1" cy="6.1" r="1.9"/>', 1.2),
  plot: svg('<path d="M3 20.5h18M12 20.5V10M12 13.5c-.2-4-3-6-7.5-6 .2 4 3 6 7.5 6zM12 10.5c.2-4.5 3-7 8-7-.2 4.5-3 7-8 7z"/>', 1.3),
  jigsaw: svg('<path d="M4 8h4.2a2.5 2.5 0 1 1 4.6 0H17v4.2a2.5 2.5 0 1 1 0 4.6V21H4v-4.2a2.5 2.5 0 1 0 0-4.6z"/>', 1.6),
  quiz: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5c.2-3.3 5.3-3 5 .2-.2 2-2.5 2-2.5 4.3M12 17v.3"/>', 1.3),
  chart: svg('<path d="M3.5 3v17.5H21M6.5 16l4-5.5 3.5 3L20 6"/><circle cx="20" cy="6" r="1.6"/>', 1.4),
  globe: svg('<circle cx="12" cy="10.5" r="7.5"/><path d="M4.5 10.5h15M12 3c-3.5 4-3.5 11 0 15M12 3c3.5 4 3.5 11 0 15M8 21.5h8M12 18v3.5"/>', 1.2),
  deep: svg('<path d="M3 5c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M3 12s3.5-4 9-4 9 4 9 4-3.5 4.5-9 4.5S3 12 3 12z"/><circle cx="12" cy="12.2" r="2.5"/><path d="M12 10.5v3.5M6 19c1 1.5 0 2.5 0 2.5M12 19v3M18 19c-1 1.5 0 2.5 0 2.5"/>', 1.2),
  ball: svg('<circle cx="12" cy="12" r="9"/><path d="m12 7.5 4.3 3.1-1.6 5h-5.4l-1.6-5zM12 3v4.5M20.5 9.5l-4.2 1.1M17.5 19l-2.8-3.4M6.5 19l2.8-3.4M3.5 9.5l4.2 1.1"/>', 1.2),
  cam: svg('<path d="M3 7.5h4l1.5-2.5h7L17 7.5h4v12H3z"/><circle cx="12" cy="13" r="4"/>', 1.3), guitar: svg('<path d="M13.5 10.5 20 4m-1.5-1.5 3 3M9.3 9.3c1.7-1.2 3.5-.8 4.4.2s1.3 2.8 0 4.3c-1 1.2-1.6 1.5-2 3.3-.4 2.3-2 3.9-4.2 3.9-2.7 0-4.5-2-4.5-4.4 0-2.2 1.7-3.7 3.9-4.2 1.5-.3 1.5-2.1 2.4-3.1z"/><circle cx="9.3" cy="14.5" r="1.6"/>', 1.2),
  news: svg('<path d="M3 5h14v14.5H5a2 2 0 0 1-2-2zM17 9h4v8.5a2 2 0 0 1-4 0M6 8.5h8M6 12h3.5M6 15.5h3.5M11.5 12H14v3.5h-2.5z"/>', 1.2), strip: svg('<path d="M2.5 5h8.5v14H2.5zM13 5h8.5v14H13zM5 8.5h3.5M15.5 15.5H19"/><circle cx="6.8" cy="14" r="2.2"/><circle cx="17.2" cy="10" r="2.2"/>', 1.2),
  bolt: svg('<path d="M13.5 2.5 5 13.5h6L9.5 21.5 19 10h-6.5z"/>', 1.3), cog: svg('<path d="M2 5h4m5 0h11M2 12h12m5 0h3M2 19h7m5 0h8"/><circle cx="8.5" cy="5" r="2.2"/><circle cx="16.5" cy="12" r="2.2"/><circle cx="11.5" cy="19" r="2.2"/>', 1.5),
  brolly: svg('<path d="M2.5 12.5a9.5 9.5 0 0 1 19 0c-1.6-1.7-3.6-1.7-4.8 0-1.3-1.9-3.4-1.9-4.7 0-1.3-1.9-3.4-1.9-4.7 0-1.2-1.7-3.2-1.7-4.8 0zM12 3V1.8M12 12.5v6.8a2.2 2.2 0 0 1-4.4 0"/>', 1.3), plan: svg('<path d="M3 4h18v16H3zM3 11h7M10 4v3.5M10 11v9M10 14.5h4M17.5 14.5H21M14.5 4v6"/>', 1.3), book: svg('<path d="M12 6c-2.5-1.8-5.5-2-9-1.5v14c3.5-.5 6.5-.3 9 1.5 2.5-1.8 5.5-2 9-1.5v-14C17.5 4 14.5 4.2 12 6zM12 6v14"/>', 1.3),
  radio: svg('<path d="M3 8.5h18V20H3zM6.5 8.5 17 3.5"/><circle cx="8.3" cy="14.3" r="3"/><path d="M14 12h4.2M14 15h4.2"/>', 1.6), play: svg('<path d="M7 4.5v15L19.5 12z"/>', 1.8), skip: svg('<path d="M5 5v14l10-7zM18.5 5v14"/>', 1.8),
  bubble: svg('<circle cx="10" cy="13.5" r="7.5"/><circle cx="19" cy="5" r="2.5"/><path d="M5.5 12.5A4.8 4.8 0 0 1 9 9M21 11.8v.1"/>', 1.4),
  phone: svg('<path d="M7 2.5h10v19H7zM10.5 18.7h3M12 6.5v7m-3-3 3 3 3-3"/>', 1.4),
  you: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c.5-5 3.5-7.5 8-7.5s7.5 2.5 8 7.5"/>', 1.4), about: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.2v.3"/>', 1.5), pen: svg('<path d="m4 20 1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5l3.5 3.5"/>', 1.4), cards: svg('<path d="M7 3h13v14H7zM4 6.5V21h13"/><path d="M10 7.5h7M10 11h5"/>', 1.3)
};
const ic = n => h('span', { html: ICON[n], style: { display: 'contents' } });
const btn = (label, icon, onclick, cls = '', at = {}) => h('button', { type: 'button', class: 'btn ' + cls, onclick, ...at }, icon && ic(icon), h('span', {}, label));
const link = (label, icon, hash, cls = '') => btn(label, icon, () => go(hash), cls);
function go(hash) { if (location.hash.slice(1) === hash) route(); else location.hash = hash; }

// Read aloud. Uses Claude's voice where the page has one, and the phone's own voice otherwise.
const Voice = (() => {
  let tts = null, live = null, run = 0;
  try { window.claude?.use?.('tts').then(t => tts = t).catch(() => {}); } catch {}
  const reset = () => { if (live) { into(live, ic('say'), h('span', {}, 'Read aloud')); live = null; } Radio.free('voice'); };
  function stop() { run++; try { tts?.stop(); } catch {} try { speechSynthesis.cancel(); } catch {} reset(); }
  function phone(text, id) {
    if (!('speechSynthesis' in window)) { reset(); toast('This phone has no reading voice to use here.'); return; }
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-AU'; u.rate = .92; u.onend = u.onerror = () => { if (id === run) reset(); }; speechSynthesis.speak(u);
  }
  function button(text) {
    const b = btn('Read aloud', 'say', () => {
      const mine = live === b; stop(); if (mine) return;
      Radio.hold('voice'); const id = run, words = typeof text === 'function' ? text() : text;
      live = b; into(b, ic('stop'), h('span', {}, 'Stop'));
      if (tts) tts.speak(words.slice(0, 1900), { language: 'en', rate: .95 }).then(() => { if (id === run) reset(); }, () => { if (id === run) phone(words, id); });
      else phone(words, id);
    });
    return b;
  }
  return { button, stop };
})();
