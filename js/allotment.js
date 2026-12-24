// The Allotment: a plot of letters. Every letter belongs to a bed (a word on the theme) or to the path, which names the theme and runs from one side to the other.
// Letters can be tapped one at a time or drawn through with a finger. Plots are in data/words.json: 6 across, 7 down, each answer a run of touching squares.
'use strict';
const allotment = () => Words.game('allotment', function start(root, D, enter = true) {
  const W = 6, H = 7, XMAS = 'Christmas Day', d0 = now(), rota = D.plots.filter(p => p.path !== XMAS), find = k => D.plots.find(p => p.path === k);
  const today = d0.getMonth() === 11 && d0.getDate() === 25 && find(XMAS) ? XMAS : rota[mod(dayNum(), rota.length)].path;
  const b = Words.board('plot', today, find, enter), g = b[b.on], P = find(g.k), letters = [...P.grid];
  const beds = P.beds.map(s => [...s].map(c => c.charCodeAt(0) - 48)), spell = a => a.map(i => letters[i]).join(''), names = beds.map(spell), same = (a, c) => a.length === c.length && a.every(i => c.includes(i));
  const fresh = () => { let k; do k = rota[Math.floor(Math.random() * rota.length)].path; while (k === b.day.k || k === b.extra?.k); return k; };
  g.got = g.got || []; g.spare = g.spare || []; g.hints = g.hints ?? 3; g.lit = g.lit ?? -1;
  let sel = [], drawn = false, note = '', glad = false; // drawn: the letters in hand came from a finger drawn across, not taps
  const touching = (i, j) => i !== j && Math.abs(i % W - j % W) < 2 && Math.abs(Math.floor(i / W) - Math.floor(j / W)) < 2, owner = i => beds.findIndex((a, n) => g.got.includes(n) && a.includes(i));
  const speak = (t, ok) => { note = t; glad = !!ok; }, title = w => w[0].toUpperCase() + w.slice(1);

  function look() { // does what is in hand match an answer?
    const n = beds.findIndex((a, i) => !g.got.includes(i) && same(a, sel) && names[i] === spell(sel)); if (n < 0) return false;
    g.got.push(n); g.moved = true; sel = []; if (g.lit === n) g.lit = -1; speak(n ? title(names[n]) + '. That bed is dug.' : 'That is the path: ' + P.path + '.', true);
    if (g.got.length === beds.length) { g.over = true; g.pts = g.shown ? 0 : done('plot', 100) ? 100 : 0; save(); draw(); scrollTo(0, 0); return true; } save(); return true;
  }
  function tryIt(quiet) {
    const w = spell(sel); if (look()) return; if (w.length < 4) { if (!quiet) speak(w ? 'Four letters or more, please.' : 'Tap the letters of a word, one after another.'); return; }
    const answer = names.indexOf(w); if (answer >= 0 && !g.got.includes(answer)) { speak('Right word, wrong letters. It is somewhere else on the plot.'); sel = []; return; }
    if (g.spare.includes(w)) { speak('You have had ' + w.toUpperCase() + ' already.'); sel = []; return; }
    if (D.known.has(w)) { g.spare.push(w); g.hints++; g.moved = true; speak(title(w) + ' is a word, but not one of mine. Have another hint.', true); sel = []; save(); return; }
    speak(w.toUpperCase() + ' isn\'t one I know. Add to it, or rub it out.');
  }
  function tap(i) {
    if (g.over || owner(i) >= 0) return; const k = sel.indexOf(i); speak('');
    if (k >= 0) sel = sel.slice(0, k === sel.length - 1 ? k : k + 1); else if (sel.length && touching(sel.at(-1), i)) sel.push(i); else sel = [i];
    drawn = false; look(); if (!g.over) paint();
  }
  function hint() {
    if (g.lit >= 0) { speak('It is the one outlined. It starts with ' + names[g.lit][0].toUpperCase() + ' and has ' + names[g.lit].length + ' letters.'); return paint(); }
    if (g.hints < 1) { speak('No hints left. Any other word you find here, of four letters or more, earns one.'); return paint(); }
    const left = beds.map((_, i) => i).filter(i => i && !g.got.includes(i)); g.lit = left.length ? left[Math.floor(Math.random() * left.length)] : 0; g.hints--; g.moved = true; sel = []; speak(g.lit ? 'One bed is outlined. Put its letters in order.' : 'All that is left is the path.'); save(); paint();
  }
  const cells = letters.map((c, i) => h('button', { type: 'button', onclick: e => { if (e.detail === 0 || performance.now() - lastUp > 700) tap(i); } }, h('span', {}, c)));
  const lines = h('span', { class: 'lines', 'aria-hidden': 'true' }), plot = h('div', { class: 'allot', role: 'group', 'aria-label': 'The plot, ' + W + ' letters across and ' + H + ' down' }, lines, cells);

  /* A finger drawn across the letters. Squares count only near their middle, so slanting lines are easy. */
  let down = null, lastUp = -1e4;
  const under = (x, y) => { const r = plot.getBoundingClientRect(), u = (x - r.left - plot.clientLeft) / plot.clientWidth * W, v = (y - r.top - plot.clientTop) / plot.clientHeight * H, i = Math.floor(u), j = Math.floor(v); return i < 0 || j < 0 || i >= W || j >= H ? null : [j * W + i, Math.hypot(u - i - .5, v - j - .5)]; };
  plot.addEventListener('pointerdown', e => { if (e.button || down) return; const c = under(e.clientX, e.clientY); if (!c) return; down = { id: e.pointerId, first: c[0], x: e.clientX, y: e.clientY, moved: false }; try { plot.setPointerCapture(e.pointerId); } catch {} });
  function through(i) {
    if (owner(i) >= 0) return;
    if (!down.moved) { if (i === down.first || owner(down.first) >= 0) return; down.moved = true; speak('');
      const last = sel.at(-1), goOn = !drawn && sel.length && (last === down.first || (touching(last, down.first) && !sel.includes(down.first))); // carries on from letters that were tapped
      if (!goOn) sel = [down.first]; else if (last !== down.first) sel.push(down.first); drawn = true; }
    const k = sel.indexOf(i); if (k >= 0 && k === sel.length - 2) sel.pop(); else if (k < 0 && touching(sel.at(-1), i)) sel.push(i); else return; paint();
  }
  plot.addEventListener('pointermove', e => { if (e.pointerId !== down?.id) return; const n = Math.max(1, Math.ceil(Math.hypot(e.clientX - down.x, e.clientY - down.y) / 8)); for (let s = 1; s <= n; s++) { const c = under(down.x + (e.clientX - down.x) * s / n, down.y + (e.clientY - down.y) * s / n); if (c && c[1] < .42) through(c[0]); } down.x = e.clientX; down.y = e.clientY; });
  plot.addEventListener('pointerup', e => { if (e.pointerId !== down?.id) return; const was = down; down = null; lastUp = performance.now(); if (!was.moved) return tap(was.first); tryIt(true); if (!g.over) paint(); });
  plot.addEventListener('pointercancel', e => { if (e.pointerId === down?.id) { down = null; paint(); } });
  root._key = e => { if (g.over || e.ctrlKey || e.metaKey || e.altKey) return; const at = cells.indexOf(document.activeElement), step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -W, ArrowDown: W }[e.key]; if (step) { e.preventDefault(); const to = at < 0 ? 0 : at + step; if (at < 0 || (to >= 0 && to < W * H && !(Math.abs(step) === 1 && Math.floor(to / W) !== Math.floor(at / W)))) cells[to].focus(); } else if (e.key === 'Backspace') { e.preventDefault(); rub(); } };
  const rub = () => { sel.pop(); speak(''); paint(); };

  const head = h('div', { class: 'clue' }), said = h('div', { class: 'spell', 'aria-live': 'polite' }), tools = h('div', { class: 'three' }), found = h('div');
  const run = (a, cls) => `<polyline class="${cls}" points="${a.map(i => (i % W + .5) + ',' + (Math.floor(i / W) + .5)).join(' ')}"/>`;
  function paint() {
    const left = beds.length - 1 - g.got.filter(Boolean).length;
    into(head, h('p', { class: 'theme' }, h('span', {}, 'Clue: '), P.clue), h('p', { class: 'left' }, [left ? plural(left, 'bed') + ' to dig' : 'Every bed is dug', g.got.includes(0) ? '' : left ? ' and a path to find' : '. Now the path', '.'].join('')));
    cells.forEach((c, i) => {
      const n = owner(i), k = sel.indexOf(i), out = (dx, dy) => { const x = i % W + dx, y = Math.floor(i / W) + dy; return x < 0 || y < 0 || x >= W || y >= H || owner(y * W + x) !== n; };
      c.className = [n === 0 ? 'path' : n > 0 ? 'bed b' + n % 3 : '', n >= 0 && out(0, -1) ? 'et' : '', n >= 0 && out(1, 0) ? 'er' : '', n >= 0 && out(0, 1) ? 'eb' : '', n >= 0 && out(-1, 0) ? 'el' : '', k >= 0 ? 'on' : '', k >= 0 && k === sel.length - 1 ? 'tip' : '', g.lit >= 0 && beds[g.lit].includes(i) ? 'lit' : ''].filter(Boolean).join(' ');
      c.setAttribute('aria-label', letters[i].toUpperCase() + ', row ' + (Math.floor(i / W) + 1) + ', column ' + (i % W + 1) + (n >= 0 ? ', part of ' + (n ? names[n] : P.path) : k >= 0 ? ', chosen' : g.lit >= 0 && beds[g.lit].includes(i) ? ', outlined' : ''));
    });
    lines.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${g.got.map(n => run(beds[n], n ? 'dug' : 'way')).join('')}${sel.length > 1 ? run(sel, 'now') : ''}</svg>`; // our own numbers only
    said.className = 'spell' + (sel.length ? '' : ' none'); into(said, sel.length ? [...spell(sel)].map(c => h('i', {}, c)) : h('span', { class: glad ? 'ok' : '' }, note || (g.got.length ? 'What else is planted here?' : 'Trace a word through touching letters.'))); if (sel.length && note) said.append(h('span', { class: 'after' }, note));
    into(tools, btn('Rub out', null, rub), btn('Hint (' + g.hints + ')', null, hint, '', { 'aria-label': 'Hint, ' + g.hints + ' left' }), btn('Try it', null, () => { tryIt(); if (!g.over) paint(); }, 'main'));
    into(found, g.got.length || g.spare.length ? h('ul', { class: 'got-words' }, g.got.map(n => h('li', { class: n ? '' : 'nine' }, n ? names[n] : P.path)), g.spare.map(w => h('li', { class: 'spare' }, w))) : null);
  }
  function draw() {
    paint(); const again = () => start(root, D, false);
    if (g.over) { into(root, h('div', { class: 'pop' }, h('p', { class: 'say' }, P.path + '.'), h('p', {}, g.shown ? 'That was the path. The beds were ' : 'The whole plot, dug. The beds were ', names.slice(1).map((w, i, a) => (i ? i === a.length - 1 ? ' and ' : ', ' : '') + w).join(''), '.'), !g.shown && doneNote(g.pts)), plot, h('div', { class: 'row' }, shelfButtons(b, again, fresh, 'plot'), link('All puzzles', null, 'puzzles'))); return; }
    into(root, head, plot, said, tools, found, h('div', { class: 'row' }, btn('See the answers', null, () => Words.askEnd(() => { g.got = beds.map((_, i) => i); g.over = g.shown = g.moved = true; g.lit = -1; sel = []; save(); draw(); scrollTo(0, 0); })), shelfButtons(b, again, fresh, 'plot')),
      h('p', { class: 'note' }, 'Every letter belongs to a word that fits the clue, or to the path. The path says what they have in common and runs from one side of the plot to the other. Tap the letters one at a time, or draw a finger through them, in any direction. Any other word of four letters or more earns a hint. There is no clock.'));
  }
  save(); draw();
});
