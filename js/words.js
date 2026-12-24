// Full Circle: nine letters, one in the middle. How many words use the middle one?
// The puzzles and the word list are data/words.json, made by tools/make-words.mjs and fetched when a word game is first opened. sw.js keeps a copy, so it works without a connection.
'use strict';
const Words = (() => {
  let all = null, ready = null;
  const load = () => ready || (ready = fetch('data/words.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => { d.easy = d.easy.split(' '); d.easySet = new Set(d.easy); d.rare = d.rare.split(' '); d.known = new Set([...d.easy, ...d.rare]); return all = d; }).catch(e => { ready = null; throw e; }));
  // A game that waits for the list. "start" gets the list and may set root._key.
  function game(cls, start) {
    const root = h('div', { class: cls }, h('p', { class: 'lead' }, 'Laying out the letters…')); root._key = () => {};
    load().then(d => start(root, d), () => into(root, h('p', { class: 'say' }, 'The words did not load.'), h('p', {}, 'Check the connection, then try again.'), h('div', { class: 'row' }, btn('Try again', 'again', () => route(), 'main'))));
    return root;
  }
  // Boards are saved by name, so a new list never opens the wrong one. A board that is no longer in the list makes way for today's.
  function board(name, today, find, enter) {
    let b = shelf(name, today, enter); if (find(b[b.on].k)) return b;
    if (b.on === 'day') delete b.day; else delete b.extra; b.on = 'day'; if (b.day && !find(b.day.k)) delete b.day; return shelf(name, today, false);
  }
  const askEnd = yes => sheet('See the answers?', h('div', {}, h('p', {}, 'That finishes this one. What you have found still counts.'), h('div', { class: 'row' }, btn('Show me', null, () => { shut(); yes(); }, 'main'), btn('Not yet', null, shut))));
  return { load, game, board, askEnd };
})();

const STEPS = [['A fair start', .2, 20], ['Well round', .35, 30], ['Showing off', .55, 30]], NINE = 20;
const fullCircle = () => Words.game('circle', function start(root, D, enter = true) {
  const find = k => D.circles.includes(k), b = Words.board('circle', D.circles[mod(dayNum(), D.circles.length)], find, enter), g = b[b.on], [nine, hub] = g.k.split(' ');
  const fresh = () => { let k; do k = D.circles[Math.floor(Math.random() * D.circles.length)]; while (k === b.day.k || k === b.extra?.k); return k; };
  const fits = w => { if (!w.includes(hub)) return false; const l = [...nine]; for (const c of w) { const i = l.indexOf(c); if (i < 0) return false; l[i] = 0; } return true; };
  const easy = D.easy.filter(fits), nines = [...D.known].filter(w => w.length === 9 && fits(w)), goals = STEPS.map(s => Math.max(2, Math.round(easy.length * s[1])));
  g.got = g.got || []; g.pts = g.pts || 0; if (!g.o) { const o = [...nine]; o.splice(o.indexOf(hub), 1); g.o = shuffled(o, Math.random).join(''); }
  let cur = [], note = '', glad = false; // cur holds places: 0 to 7 round the ring, 8 in the middle
  const at = i => i === 8 ? hub : g.o[i], word = () => cur.map(at).join(''), full = () => g.got.some(w => w.length === 9), level = () => goals.filter(n => g.got.length >= n).length;
  const speak = (t, ok) => { note = t; glad = !!ok; };
  const said = h('div', { class: 'spell', 'aria-live': 'polite' });
  function press(i) { if (g.over) return; const k = cur.indexOf(i); if (k >= 0) { if (k === cur.length - 1) cur.pop(); } else cur.push(i); speak(''); draw(); }
  const rub = () => { cur.pop(); speak(''); draw(); };
  const mixUp = () => { const was = g.o; for (let i = 0; i < 9 && g.o === was; i++) g.o = shuffled([...g.o], Math.random).join(''); cur = []; speak(''); save(); draw(); };
  function enterWord() {
    const w = word(), W = w.toUpperCase(); if (!w) { speak('Tap some letters first.'); return draw(); }
    if (w.length < 4) { speak('Four letters or more, please.'); return draw(); }
    if (!w.includes(hub)) { speak('It needs the middle letter, ' + hub.toUpperCase() + '.'); return draw(); }
    cur = []; if (g.got.includes(w)) { speak('You already have ' + W + '.'); return draw(); }
    if (!D.known.has(w)) { speak(W + ' isn\'t in my book. You may well be right, but I can\'t count it.'); return draw(); }
    const was = level(), had = full(); g.got.unshift(w); g.moved = true; const now1 = level(); let add = 0;
    const give = (key, n) => { if (done(key, n)) add += n; };
    if (now1 > was) for (let i = was; i < now1; i++) give(i ? 'circle' + (i + 1) : 'circle', STEPS[i][2]); if (w.length === 9 && !had) give('circle9', NINE); g.pts += add;
    speak((w.length === 9 && !had ? 'Full circle! ' + W + ' uses all nine.' : now1 > was ? STEPS[now1 - 1][0] + ', with ' + plural(g.got.length, 'word') + '.' : D.easySet.has(w) ? W + '. Yes.' : W + '. A good one, that.') + (add ? ' ' + plural(add, 'point') + ' added.' : ''), true);
    if (easy.every(x => g.got.includes(x))) g.over = true; save(); draw();
  }
  function hint() { const left = easy.filter(w => !g.got.includes(w)).sort((a, c) => a.length - c.length), w = left[Math.floor(Math.random() * Math.min(6, left.length))]; if (w) speak('Try ' + ['', '', '', '', 'four', 'five', 'six', 'seven', 'eight', 'nine'][w.length] + ' letters, starting ' + w.slice(0, 2).toUpperCase() + '.'); draw(); }
  root._key = e => { if (e.ctrlKey || e.metaKey || e.altKey || g.over) return; const k = e.key.toLowerCase(); if (/^[a-z]$/.test(k)) { const i = [8, 0, 1, 2, 3, 4, 5, 6, 7].find(j => at(j) === k && !cur.includes(j)); if (i != null) press(i); } else if (k === 'backspace') { e.preventDefault(); rub(); } else if (k === 'enter' && e.target.tagName !== 'BUTTON') enterWord(); };
  const list = () => h('ul', { class: 'got-words' }, g.got.map(w => h('li', { class: w.length === 9 ? 'nine' : '' }, w)));
  function draw() {
    const held = document.activeElement?.dataset?.k, lv = level(), n = g.got.length;
    const ladder = h('div', { class: 'ladder' }, h('p', {}, h('b', {}, plural(n, 'word')), h('span', {}, lv < 3 ? (goals[lv] - n) + ' more for “' + STEPS[lv][0] + '”' : '“' + STEPS[2][0] + '”. Carry on if you like.')), h('div', { class: 'steps3', 'aria-hidden': 'true' }, goals.map((to, i) => { const from = i ? goals[i - 1] : 0; return h('i', {}, h('u', { style: { width: Math.max(0, Math.min(1, (n - from) / Math.max(1, to - from))) * 100 + '%' } })); })));
    if (g.over) {
      const missed = easy.filter(w => !g.got.includes(w)).sort((a, c) => c.length - a.length || a.localeCompare(c));
      into(root, h('div', { class: 'pop' }, h('p', { class: 'say' }, missed.length ? 'You found ' + plural(n, 'word') + '.' : 'Every last one. Remarkable.'), h('p', {}, (full() ? 'You had the nine-letter word too: ' : 'The nine-letter word was '), h('b', {}, (full() ? g.got.find(w => w.length === 9) : nine).toUpperCase()), '.', nines.length > 1 ? ' These letters also make ' + nines.filter(w => w !== nine).join(' and ').toUpperCase() + '.' : ''), n > 0 && doneNote(g.pts), h('div', { class: 'row' }, shelfButtons(b, () => start(root, D, false), fresh, 'puzzle'), link('All puzzles', null, 'puzzles')),
        n > 0 && [h('h3', { class: 'gap' }, 'Yours'), list()], missed.length > 0 && [h('h3', { class: 'gap' }, 'Others you could have had'), h('ul', { class: 'got-words' }, missed.map(w => h('li', {}, w)))]));
      return;
    }
    said.className = 'spell' + (cur.length ? '' : ' none'); into(said, ...(cur.length ? [...[...word()].map(c => h('i', {}, c)), note && h('span', { class: 'after' }, note)] : [h('span', { class: glad ? 'ok' : '' }, note || (n ? 'Another?' : 'Four letters or more, always with the middle one.'))]));
    into(root, ladder, said,
      h('div', { class: 'ring', role: 'group', 'aria-label': 'Letters' }, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const a = (i * 45 - 90) * Math.PI / 180; return h('button', { type: 'button', 'data-k': 'l' + i, class: (i === 8 ? 'hub' : '') + (cur.includes(i) ? ' used' : ''), 'aria-label': at(i).toUpperCase() + (i === 8 ? ', the middle letter' : '') + (cur.includes(i) ? ', used' : ''), style: i === 8 ? null : { left: 50 + 36.5 * Math.cos(a) + '%', top: 50 + 36.5 * Math.sin(a) + '%' }, onclick: () => press(i) }, at(i)); })),
      h('div', { class: 'three' }, btn('Delete', null, rub, '', { 'data-k': 'del' }), btn('Mix up', null, mixUp, '', { 'data-k': 'mix' }), btn('Enter', null, enterWord, 'main', { 'data-k': 'ok' })),
      n > 0 && h('div', { class: 'gap' }, h('h3', {}, 'Your words'), list()),
      h('div', { class: 'row' }, btn('Give me a hint', null, hint), btn('See the answers', null, () => Words.askEnd(() => { g.over = true; g.moved = true; save(); draw(); scrollTo(0, 0); })), shelfButtons(b, () => start(root, D, false), fresh, 'puzzle')),
      h('p', { class: 'note' }, 'Make words from the nine letters. Each word needs the middle letter, and uses a letter only as often as it is there. One word uses all nine and brings you full circle. There is no clock.'));
    if (held) $(`[data-k="${held}"]`, root)?.focus({ preventScroll: true });
  }
  save(); draw();
});
