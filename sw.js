// Lets Gaffa open without a connection once it has been opened with one.
// The network always comes first, so a new version shows at the next opening. The saved copy is only for when the network fails or is very slow.
// The news is never kept here: Lull's files sit outside this folder, so they go straight to the network. js/news.js keeps its own dated copy.
'use strict';
const SHELL = 'gaffa-app', EXTRA = 'gaffa-extra', ROOT = self.registration.scope, HOME = ROOT;
const WAIT = 4000;
const DATA = ['data/deep.json', 'data/words.json'].map(f => ROOT + f); // the word games and The Deep fetch these when they open
const again = (url, o) => fetch(url, { cache: 'no-cache', ...o }); // ask the server, not the browser's ten-minute copy
const ours = html => [...new Set([...html.matchAll(/(?:src|href)="((?:js|css|icons)\/[^"]+|manifest\.webmanifest)"/g)].map(m => new URL(m[1], ROOT).href))];

// Save a page and everything it loads as one set. The page goes in last, so the saved copy never points at a file that is missing.
async function keep(res) {
  const html = await res.clone().text(), want = ours(html); if (!want.some(u => u.includes('/js/app.js'))) return;
  const c = await caches.open(SHELL);
  await Promise.all([...want, ...DATA].map(async u => { if (await c.match(u)) return; const r = await again(u); if (!r.ok) throw new Error(u); await c.put(u, r); }));
  await c.put(HOME, res);
  for (const k of await c.keys()) if (k.url !== HOME && !DATA.includes(k.url) && !want.includes(k.url)) await c.delete(k);
}
const slow = ms => new Promise(r => setTimeout(r, ms));
async function page(e) {
  const saved = await caches.match(HOME), net = again(HOME).then(r => { if (!r.ok) throw new Error(r.status); return r; });
  e.waitUntil(net.then(r => keep(r.clone())).catch(() => {}));
  if (!saved) return net;
  return Promise.race([net.then(r => r.clone()), slow(WAIT).then(() => saved)]).catch(() => saved);
}
async function part(e) {
  const c = await caches.open(SHELL), saved = await c.match(e.request.url), net = again(e.request.url).then(r => { if (!r.ok) throw new Error(r.status); e.waitUntil(c.put(e.request.url, r.clone())); return r; });
  if (!saved) return net; e.waitUntil(net.catch(() => {}));
  return Promise.race([net, slow(WAIT).then(() => saved)]).catch(() => saved);
}
// Pictures, guitar notes and lettering hardly change: the saved copy at once, and a fresh one for next time.
async function extra(e) {
  const c = await caches.open(EXTRA), saved = await c.match(e.request.url);
  const net = fetch(e.request.url, { mode: 'cors', credentials: 'omit' }).then(r => { if (r.status === 200) e.waitUntil(c.put(e.request.url, r.clone())); return r; });
  if (!saved) return net; e.waitUntil(net.catch(() => {})); return saved;
}
// The four looks' orbs, so the page is whole offline from the first visit.
const ORBS = ['ink-orrin', 'glass-orrin', 'swiss-orrin', 'archive-orbit', 'ink-hills'].map(n => ROOT + 'art/' + n + '.webp');
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(Promise.all([again(HOME).then(keep), caches.open(EXTRA).then(c => Promise.all(ORBS.map(u => c.add(u).catch(() => {}))))])); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(a => Promise.all(a.filter(k => k.startsWith('gaffa-') && k !== SHELL && k !== EXTRA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || r.headers.has('range')) return;
  const at = u.href.startsWith(ROOT) ? u.href.slice(ROOT.length).replace(/[?#].*$/, '') : null;
  if (r.mode === 'navigate') { if (at === '' || at === 'index.html') e.respondWith(page(e)); return; }
  if (/^(js|css|icons|data)\/|^manifest\.webmanifest$/.test(at || '')) e.respondWith(part(e));
  else if (/^(art|guitar)\//.test(at || '') || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') e.respondWith(extra(e));
});
