// Installing Gaffa as an app, and bringing an installed copy up to date.
'use strict';
const Install = (() => {
  let ask = null, done = false; const views = new Set();
  const running = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ua = navigator.userAgent, apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), kind = apple ? 'iphone' : /Android/.test(ua) ? 'android' : 'computer';
  const redraw = () => { for (const f of [...views]) f(); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; redraw(); });
  addEventListener('appinstalled', () => { ask = null; done = true; redraw(); });
  if ('serviceWorker' in navigator && isSecureContext) { navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready).then(redraw).catch(() => {}); navigator.serviceWorker.addEventListener('controllerchange', redraw); }

  const steps = a => h('ol', { class: 'steps' }, a.map(t => h('li', {}, t.split('*').map((x, i) => i % 2 ? h('b', {}, x) : x))));
  const HOW = {
    iphone: ['On an iPhone or iPad', ['Open this page in *Safari*.', 'Tap the page menu button by the address, then tap *Share*. If you can see the Share button already, tap that.', 'Scroll down and tap *Add to Home Screen*.', 'Leave *Open as Web App* on, then tap *Add*.'], 'The app keeps its own settings on an iPhone, so choose your text size and what you like again the first time.'],
    android: ['On an Android phone', ['Open this page in *Chrome*.', 'Tap the three dots at the top right.', 'Tap *Install and create shortcut*, or *Add to Home screen*, then *Install*.']],
    computer: ['On a computer', ['Open this page in *Chrome* or *Edge*.', 'Click the *Install* button at the right of the address bar.', 'Click *Install* again to confirm.'], 'In Safari on a Mac, open the File menu and choose Add to Dock.']
  };
  const how = k => { const [, s, n] = HOW[k]; return [steps(s), n && h('p', { class: 'note' }, n)]; };
  function installPage() {
    const el = h('div');
    const draw = () => {
      if (!el.isConnected && el.childNodes.length) { views.delete(draw); return; }
      into(el, h('section', { class: 'block appcard' }, h('img', { src: 'icons/icon-192.png', alt: 'The Gaffa icon', width: 96, height: 96 }), h('div', {}, h('p', { class: 'say' }, running ? 'You are in the app' : done ? 'It is installed' : 'Gaffa as an app'), h('p', {}, running ? 'This is the installed Gaffa. It brings itself up to date.' : done ? 'Look for the Gaffa icon with your other apps.' : 'It gets its own icon and opens full screen. There is no app store and nothing to pay.'))),
        !running && !done && (ask ? h('div', { class: 'row' }, btn('Install Gaffa', 'phone', async () => { const e = ask; ask = null; e.prompt(); try { done = (await e.userChoice).outcome === 'accepted'; } catch {} redraw(); }, 'main wide')) : h('section', { class: 'block' }, h('h2', {}, HOW[kind][0]), how(kind))),
        !running && h('section', { class: 'block' }, h('h2', {}, 'On something else'), Object.keys(HOW).filter(k => ask || k !== kind).map(k => h('details', { class: 'teamrow' }, h('summary', { class: 'fold' }, h('h3', {}, HOW[k][0])), how(k)))),
        h('p', { class: 'note' }, navigator.serviceWorker?.controller ? 'Ready to open without a connection. You would see the last news it saved, with its date.' : 'Once it has been opened with a connection, Gaffa also opens without one.'));
    };
    views.add(draw); draw(); return page('Get the app', null, el);
  }

  // An installed app can sit open for days. When someone comes back to it, look for a newer version, and change over on the home page when nothing is going on.
  const name = /js\/app\.js\?v=[\w.-]+/, mine = $('script[src*="js/app.js"]')?.getAttribute('src'); let newer = null, looked = Date.now();
  async function look() {
    if (document.hidden) return; if (newer) return change(); if (Date.now() - looked < 20 * 6e4) return; looked = Date.now();
    try { const r = await fetch('./', { cache: 'no-cache' }), v = r.ok && (await r.text()).match(name)?.[0]; if (v && v !== mine) { newer = v; change(); } } catch {}
  }
  function change() {
    const at = location.hash.slice(1); if (!newer || (at && at !== 'home') || $('#sheet')?.open || Surprise.open() || Radio.playing() || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    try { if (sessionStorage.getItem('gaffa-newer') === newer) return; sessionStorage.setItem('gaffa-newer', newer); } catch { return; } // once for each version, never a loop
    location.reload();
  }
  document.addEventListener('visibilitychange', look); addEventListener('hashchange', change);
  return { page: installPage, running };
})();
