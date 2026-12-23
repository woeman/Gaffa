// The thumb orb, ported from Nhuum (src/return/orb.ts). The drawing itself is Nhuum's own js/orb-engine.js.
'use strict';
// Add a look here and give it a block in css/gaffa.css, and it joins the daily rotation.
// "orb" says which of Nhuum's four spheres it uses.
const LOOKS = [
  { id: 'ink', name: 'Ink', orb: 'ink', scale: 1.3, oy: '50%', rest: .34 },
  { id: 'glass', name: 'Glass', orb: 'glass', scale: 1.31, oy: '50%', rest: .5 },
  { id: 'swiss', name: 'Swiss', orb: 'swiss', scale: 1.47, oy: '50%', rest: .14 },
  { id: 'archive', name: 'Archive', orb: 'archive', scale: 1.27, oy: '47%', rest: .5 }
];
const todaysLook = () => LOOKS[mod(dayNum(), LOOKS.length)];
const lookNow = () => LOOKS.find(l => l.id === S.look) || todaysLook();

function mountOrb(onSpin) {
  const look = lookNow(), art = window.NhuumArt, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const canvas = h('canvas'), grip = h('button', { type: 'button', class: 'grip', 'aria-label': 'The orb. Press for a word, an idiom or a fact' });
  const box = h('div', { class: 'fig', style: { '--scale': look.scale, '--oy': look.oy } }, canvas, grip);
  const wash = $('.wash');
  if (!art) { grip.onclick = onSpin; return { el: box, spin: onSpin, look: look.id, stop() {} }; }
  const r = rng(dayNum());
  const world = { seed: Math.floor(r() * 1e9), count: 12, weights: [3, 3, 3, 3], dominant: 0, flow: .6, pace: .5, undo: .1, notes: .2, help: 0, night: .3, challenge: .4,
    trace: Array.from({ length: 12 }, r), etch: Array.from({ length: 60 }, () => r() * .6), weather: Math.floor(r() * 4), intensity: .5 + r() * .24, wind: r() * 1.7 - .85 };
  const ctx = canvas.getContext('2d');
  let turn = r() * 6.28, pitch = .12, force = 0, vel = 0, active = -1, x = 0, y = 0, dx = 0, dy = 0, stamp = 0, last = 0, t = r() * 20, raf = 0, timer = 0, seen = true, lit = false, spin = 0, moved = 0, lifted = 0, over = false;
  const wake = () => { if (!raf && seen && !over && !document.hidden) { clearTimeout(timer); raf = requestAnimationFrame(draw); } };
  function draw(at) {
    raf = 0;
    if (!canvas.isConnected) { if (lit) { wash.style.opacity = 0; } return; }
    const dt = last ? Math.min(.15, (at - last) / 1000) : 0; last = at; t += dt;
    const w = canvas.clientWidth, hh = canvas.clientHeight; if (!w) { timer = setTimeout(wake, 200); return; }
    const k = Math.min(devicePixelRatio || 1, 2, 960 / w); if (canvas.width !== Math.round(w * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(hh * k); }
    force += ((active === -1 ? 0 : 1) - force) * (1 - Math.exp(-dt * 4.8));
    if (active === -1 && !calm) { turn += dt * (vel + .064); vel *= Math.exp(-dt * 1.38); pitch *= Math.exp(-dt * .44); }
    const rest = look.rest ?? .42;
    const strength = calm ? 0 : Math.max(force, Math.min(1, Math.abs(vel) * .29));
    box.style.setProperty('--energy', (rest + (1 - rest) * Math.min(1, strength * 1.6)).toFixed(2)); box.style.setProperty('--print', (1 - Math.min(1, strength * 1.6)).toFixed(2));
    const tint = strength > .01 ? art.pigments(dx, dy) : undefined;
    if (tint) {
      const b = grip.getBoundingClientRect(), dark = look.orb === 'archive' || look.orb === 'glass';
      wash.style.setProperty('--dye', (dark ? tint.map(v => Math.min(255, Math.max(0, 1.5 * v - 115))) : tint).map(Math.round).join(' '));
      wash.style.setProperty('--light', (b.left + b.width * (.5 + dx / 2)).toFixed() + 'px ' + (b.top + b.height * (.5 + dy / 2)).toFixed() + 'px');
      wash.style.opacity = strength.toFixed(3); lit = true;
    } else if (lit) { wash.style.opacity = 0; lit = false; }
    try {
      art.orb(ctx, { ...world, pageTint: tint, theme: look.orb, frame: 1 / 1.1, t: calm ? 3.2 : t, turn, pitch, force, dx, dy, speed: Math.min(1, Math.abs(vel) / 4), rare: -1, rareProgress: 0, intensity: calm ? .14 : world.intensity });
      box.classList.add('on');
    } catch { box.classList.remove('on'); return; }
    if (calm) return;
    const fps = active !== -1 || Math.abs(vel) > .23 || force > .05 ? 40 : w < 200 ? 10 : 14;
    timer = setTimeout(wake, Math.max(0, 1000 / fps - (performance.now() - at)));
  }
  const touch = e => { const b = grip.getBoundingClientRect(); dx = Math.max(-1, Math.min(1, (e.clientX - b.left) / b.width * 2 - 1)); dy = Math.max(-1, Math.min(1, (e.clientY - b.top) / b.height * 2 - 1)); x = e.clientX; y = e.clientY; stamp = performance.now(); wake(); };
  grip.onpointerdown = e => { if (active !== -1) return; clearTimeout(spin); active = e.pointerId; moved = 0; grip.setPointerCapture(active); touch(e); vel = 0; };
  grip.onpointermove = e => {
    if (e.pointerId !== active) return; const ax = e.clientX - x, ay = e.clientY - y; moved += Math.abs(ax) + Math.abs(ay);
    turn += ax * .016; pitch = Math.max(-1.35, Math.min(1.35, pitch - ay * .012));
    vel = .32 * vel + .68 * Math.max(-8, Math.min(8, (Math.abs(ax) > Math.abs(ay) ? ax : ay) * 16 / Math.max(8, performance.now() - stamp))); touch(e);
  };
  const lift = e => {
    if (e.pointerId !== active) return; active = -1; lifted = performance.now(); if (performance.now() - stamp > 140) vel *= .15; wake();
    if (e.type === 'pointerup' && (moved < 8 || moved > 60 || Math.abs(vel) > 1)) spinNow(moved < 8);
  };
  grip.onpointerup = grip.onpointercancel = grip.onlostpointercapture = lift;
  // Enter, the space bar and screen readers press it like any button. A finger has already been dealt with above.
  grip.onclick = () => { if (performance.now() - lifted > 700) spinNow(true); };
  function spinNow(push) { if (push) { vel = 7.5; dx = .5; dy = -.4; } wake(); clearTimeout(spin); spin = setTimeout(() => { if (box.isConnected) onSpin(); }, calm ? 60 : 800); }
  // It rests when it is scrolled away or the app is hidden, and draws again when it changes size.
  const eye = new IntersectionObserver(a => { seen = a.at(-1).isIntersecting; last = 0; wake(); }), size = new ResizeObserver(wake); eye.observe(box); size.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  art.preload(look.orb).then(wake, wake); wake();
  return { el: box, spin: () => spinNow(true), look: look.id, stop() { over = true; clearTimeout(timer); clearTimeout(spin); cancelAnimationFrame(raf); eye.disconnect(); size.disconnect(); document.removeEventListener('visibilitychange', wake); wash.style.opacity = 0; } };
}
