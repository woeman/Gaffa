// The radio: eight slow instrumentals, off until someone turns it on. A tune is only fetched when it plays.
'use strict';
const TUNES = [
  ['lo-fi-orbit', 'Lo-fi Orbit', 'Felt piano and vibraphone, in no hurry'],
  ['after-the-last-plate', 'After the Last Plate', 'The restaurant has shut. The band hasn\'t noticed'],
  ['night-rhodes', 'Night Rhodes', 'Electric piano and a sax, after midnight'],
  ['rain-against-the-glass', 'Rain Against the Glass', 'Slow jazz for weather'],
  ['low-orbit-lounge', 'Low Orbit Lounge', 'Bossa nova with a flute'],
  ['evening-service', 'Evening Service', 'Dinner music, minus the bill'],
  ['before-the-room-wakes-up', 'Before the Room Wakes Up', 'For the first cup of the day'],
  ['fresh-today', 'Fresh Today', 'A cosy lounge tune, the liveliest of the lot']
];
const Radio = (() => {
  const LEVEL = .8, held = new Set(), subs = new Set();
  let a = null, ramp = 0, wanted = false, waiting = false, knob = null;
  const on = () => !!S.radio?.on, at = () => mod(S.radio?.k || 0, TUNES.length);
  function put(o) { S.radio = Object.assign({ on: false, k: 0 }, S.radio, o); save(); }
  function el() {
    if (a) return a;
    a = new Audio(); a.preload = 'none';
    a.addEventListener('ended', () => { if (on()) tune(at() + 1); });
    a.addEventListener('playing', () => { wanted = on() && !held.size; draw(); });
    // Something outside the page paused it, such as a phone call or a headphone button.
    a.addEventListener('pause', () => { if (wanted && a.paused && !a.ended) { wanted = false; draw(); } });
    a.addEventListener('error', () => { if (!on() || !a.getAttribute('src')) return; wanted = false; a.removeAttribute('src'); draw(); toast('That tune would not load. Check the connection, then press Play.'); });
    return a;
  }
  // Some phones ignore a page's volume. There the music simply stops instead of fading.
  function fade(to, ms, then) {
    clearInterval(ramp); const from = a.volume, t0 = Date.now();
    ramp = setInterval(() => { const x = Math.min(1, (Date.now() - t0) / ms); a.volume = from + (to - from) * x; if (x === 1) { clearInterval(ramp); then?.(); } }, 40);
  }
  function sound() {
    waiting = false; if (!on() || held.size) { draw(); return; }
    const p = el(), src = 'music/' + TUNES[at()][0] + '.m4a';
    if (p.getAttribute('src') !== src) { p.setAttribute('src', src); }
    wanted = true; p.volume = p.paused ? 0 : p.volume; fade(LEVEL, 900);
    p.play()?.catch?.(e => { if (e.name === 'NotAllowedError') { wanted = false; wait(); } });
    tell(); draw();
  }
  function hush(ms) { wanted = false; if (a && !a.paused) fade(0, ms, () => { if (!wanted) a.pause(); }); }
  // Phones keep a page quiet until it is touched, so a radio left on starts with the first tap.
  function wait() { waiting = true; draw(); addEventListener('click', first, true); }
  function first(e) { if (waiting && on() && e.target.closest?.('[data-radio]')) return; removeEventListener('click', first, true); if (waiting && on()) sound(); }
  function start() { held.clear(); Voice.stop(); Guitar.hush(); put({ on: true }); sound(); }
  function stop() { put({ on: false }); waiting = false; hush(500); draw(); }
  function tune(k) { put({ on: true, k: mod(k, TUNES.length) }); sound(); }
  const toggle = () => on() ? stop() : start();
  function tell() {
    const m = navigator.mediaSession; if (!m || !window.MediaMetadata) return;
    try { m.metadata = new MediaMetadata({ title: TUNES[at()][1], artist: 'Gaffa radio' }); for (const [k, f] of [['play', sound], ['pause', stop], ['nexttrack', () => tune(at() + 1)], ['previoustrack', () => tune(at() - 1)]]) m.setActionHandler(k, f); } catch {}
  }
  function draw() {
    if (knob) { knob.classList.toggle('on', on()); knob.setAttribute('aria-label', on() ? 'Radio. ' + TUNES[at()][1] + ' is on' : 'Radio. It is off'); }
    subs.forEach(f => f());
  }
  function list() {
    const el = h('div', { 'data-radio': '' });
    const show = () => {
      if (!el.isConnected && el.childNodes.length) { subs.delete(show); return; }
      const idle = on() && !wanted && !held.size;
      into(el, on() && h('p', { class: 'eg', style: { 'margin-top': 0 } }, h('b', {}, TUNES[at()][1] + '. '), held.size ? 'Waiting its turn.' : idle ? 'Paused.' : 'On now.'), h('div', { class: 'row' }, idle ? btn('Play', 'play', start, 'main') : btn(on() ? 'Turn it off' : 'Turn it on', on() ? 'stop' : 'play', toggle, 'main'), on() && btn('Next tune', 'skip', () => { held.clear(); tune(at() + 1); })), h('div', { class: 'tunes' }, TUNES.map(([, t, s], i) => { const now = on() && i === at(); return h('button', { type: 'button', class: 'go', 'aria-current': now ? 'true' : null, onclick: () => { held.clear(); Voice.stop(); tune(i); } }, h('span', { class: 'ic', html: ICON[now ? 'say' : 'play'] }), h('span', {}, h('b', {}, t), h('span', {}, now ? 'On now' : s))); })), h('p', { class: 'note' }, 'Each one runs two or three minutes, then the next begins. It goes quiet for the reading voice and the guitar.'));
    };
    subs.add(show); sheet('The radio', el); show();
  }
  return {
    toggle, list, start, on, playing: () => !!a && !a.paused,
    hold(who) { held.add(who); hush(250); draw(); },
    free(who) { if (held.delete(who) && !held.size && on()) sound(); },
    mount(button) { knob = button; if (on()) wait(); else draw(); },
    reset() { hush(200); waiting = false; draw(); }
  };
})();
