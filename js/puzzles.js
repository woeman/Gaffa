// Puzzles and quizzes. Everything here runs on the phone with no connection.
'use strict';
const done = (key, pts) => { const k = dayNum() + ':' + key; if (S.games.won === undefined) S.games.won = {}; for (const x in S.games.won) if (+x.split(':')[0] < dayNum() - 1) delete S.games.won[x]; const first = !S.games.won[k]; S.games.won[k] = 1; if (first) score(pts); save(); return first; };
const wonToday = key => !!S.games.won?.[dayNum() + ':' + key];
// Says what was really added: points come once a day for each puzzle, and only for finishing it.
const doneNote = pts => h('p', { class: 'note' }, (pts ? plural(pts, 'point') + ' added. ' : '') + 'You have ' + weekPts() + ' this week and a run of ' + plural(streak(), 'day') + '.');

/* Saved boards. Each puzzle keeps today's board and one extra, so leaving the page never loses either. */
function shelf(name, today, enter) {
  const all = S.games.shelf || (S.games.shelf = {}), b = all[name] || (all[name] = { on: 'day' }), going = x => x && x.moved && !x.over;
  if (!b.day || b.day.d !== dayNum()) { if (going(b.day) && !going(b.extra)) b.extra = b.day; b.day = { d: dayNum(), k: today }; }
  if (b.want) { b.on = going(b.day) ? 'day' : 'extra'; delete b.want; } // Resume, from the home page
  if (enter ? !going(b.extra) : !b.extra) b.on = 'day';
  return b;
}
// Is a board part done? Looks without making one.
const halfDone = name => { const b = S.games.shelf?.[name]; return [b?.day, b?.extra].find(x => x && x.moved && !x.over); };
// The buttons under a board: a new one, and the way back to the other one.
function shelfButtons(b, open, fresh, word) {
  const x = b.extra, left = x && x.moved && !x.over, start = () => { b.extra = { k: fresh() }; b.on = 'extra'; save(); open(); };
  return [b.on === 'extra' ? btn('Today\'s ' + word, 'back', () => { b.on = 'day'; save(); open(); }) : left && btn('The one I left', 'back', () => { b.on = 'extra'; save(); open(); }),
    btn('New ' + word, 'again', () => !left ? start() : sheet('You have one on the go', h('div', {}, h('p', {}, 'There is a part-finished ' + word + ' waiting. A new one takes its place.'), h('div', { class: 'row' }, btn('Go back to it', null, () => { shut(); b.on = 'extra'; save(); open(); }, 'main'), btn('Start a new one', null, () => { shut(); start(); })))))];
}

/* Quiz: five questions, four big buttons. */
function quizPage(kind) {
  const deck = kind === 'capitals'
    ? DAILY.capitals.concat(LULL.capitals.filter(c => !['Indonesia', 'South Africa'].includes(c[0]))).map(([c, a, w]) => ['What is the capital of ' + c + '?', a, w, a + ' is the capital. ' + w[0] + ', ' + w[1] + ' and ' + w[2] + ' are not.'])
    : kind === 'insurance' ? INSURE.quiz : DAILY.trivia;
  const root = h('div'); let round = 0;
  function start() {
    const r = rng(dayNum() * 7 + 3), order = shuffled(deck, rng(kind === 'capitals' ? 11 : 5)), base = mod(dayNum() * 5 + round * 5, order.length);
    const qs = Array.from({ length: 5 }, (_, i) => order[(base + i) % order.length]); let at = 0; const marks = [];
    const bar = () => h('div', { class: 'prog', role: 'img', 'aria-label': 'Question ' + Math.min(at + 1, 5) + ' of 5' }, qs.map((_, i) => h('i', { class: marks[i] === true ? 'r' : marks[i] === false ? 'w' : i === at ? 'n' : '' })));
    function ask() {
      if (at === 5) return finish();
      const [q, right, wrong, why, from] = qs[at], opts = shuffled([right, ...wrong], r);
      const after = h('div', { 'aria-live': 'polite' }), list = h('div', { class: 'ans' });
      for (const o of opts) list.append(h('button', { type: 'button', onclick: e => {
        const ok = o === right; marks[at] = ok; for (const b of list.children) { b.disabled = true; if (b.textContent === right) b.classList.add('yes'); } if (!ok) e.target.classList.add('no');
        root.firstChild.replaceWith(bar());
        after.append(h('p', { class: 'eg pop' }, h('b', {}, ok ? 'Right. ' : 'It was ' + right + '. '), why), from && srcs([from]), h('div', { class: 'row' }, btn(at === 4 ? 'See how you did' : 'Next question', 'next', () => { at++; ask(); }, 'main wide')));
        after.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } }, o));
      into(root, bar(), h('p', { class: 'q' }, q), list, after);
    }
    function finish() {
      const n = marks.filter(Boolean).length, first = done(kind, n * 10);
      const say = ['A clean sheet, of the wrong sort.', 'One on the board.', 'Two. Respectable, given the hour.', 'Three out of five. Mid-table comfort.', 'Four. Pushing for Europe.', 'Five from five. Insufferable.'][n];
      into(root, h('div', { class: 'prog' }, marks.map(m => h('i', { class: m ? 'r' : 'w' }))), h('p', { class: 'big' }, n + ' / 5'), h('p', { class: 'lead' }, say), doneNote(first ? n * 10 : 0),
        h('div', { class: 'row' }, btn('Another five', 'again', () => { round++; start(); }, 'main'), link('All puzzles', null, 'puzzles')));
    }
    ask();
  }
  start(); return root;
}

/* Five Letters */
// trade: words from the insurance trade, each with a line to finish on.
function fiveLetters(trade) {
  const root = h('div');
  function start(enter) {
    const bank = trade ? INSURE.words.map(w => w[0]) : DAILY.words, slot = trade ? 'trade' : 'five', b = shelf(slot, bank[mod(dayNum() * (trade ? 5 : 131), bank.length)], enter), g = b[b.on], word = g.k;
    g.rows = g.rows || []; g.cur = g.cur || '';
    const fresh = () => { let w; do w = bank[Math.floor(Math.random() * bank.length)]; while (w === b.day.k || w === b.extra?.k); return w; };
    const mark = w => { const out = Array(5).fill('c'), left = [...word]; [...w].forEach((c, i) => { if (word[i] === c) { out[i] = 'a'; left[left.indexOf(c)] = 0; } }); [...w].forEach((c, i) => { if (out[i] === 'c' && left.includes(c)) { out[i] = 'b'; left[left.indexOf(c)] = 0; } }); return out; };
    const over = () => g.rows.includes(word) || g.rows.length === 6;
    function press(k) {
      if (over()) return;
      if (k === 'del') g.cur = g.cur.slice(0, -1);
      else if (k === 'ok') { if (g.cur.length < 5) { toast('It needs five letters.'); return; } g.rows.push(g.cur); g.cur = ''; if (g.rows.includes(word)) g.pts = done(slot, 50) ? 50 : 0; g.over = over(); }
      else if (g.cur.length < 5) g.cur += k;
      g.moved = true; save(); draw();
    }
    function draw() {
      const best = {}; g.rows.forEach(w => mark(w).forEach((m, i) => { if (!best[w[i]] || m < best[w[i]]) best[w[i]] = m; }));
      const names = { a: 'right place', b: 'in the word, wrong place', c: 'not in the word' };
      const grid = h('div', { class: 'fl', role: 'group', 'aria-label': 'Your guesses' });
      for (let r = 0; r < 6; r++) { const w = g.rows[r] || (r === g.rows.length ? g.cur : ''), m = g.rows[r] ? mark(w) : []; for (let i = 0; i < 5; i++) grid.append(h('i', { class: m[i] || (r === g.rows.length && i === g.cur.length && !over() ? 'now' : ''), 'aria-label': w[i] ? w[i] + (m[i] ? ', ' + names[m[i]] : '') : null }, w[i] || '')); }
      const keys = h('div', { class: 'keys' }, ['qwertyuiop', 'asdfghjkl', '>zxcvbnm<'].map(row => h('div', {}, [...row].map(c => c === '>' ? h('button', { type: 'button', class: 'k2', onclick: () => press('ok') }, 'Enter') : c === '<' ? h('button', { type: 'button', class: 'k2', onclick: () => press('del') }, 'Delete') : h('button', { type: 'button', class: best[c] || '', onclick: () => press(c) }, c)))));
      const won = g.rows.includes(word);
      into(root, grid,
        over() ? h('div', { class: 'pop' }, h('p', { class: 'say' }, won ? 'Got it in ' + g.rows.length + '.' : 'It was ' + word.toUpperCase() + '.'), h('p', { class: trade ? 'eg' : '' }, trade ? [h('b', {}, word[0].toUpperCase() + word.slice(1) + '. '), INSURE.words.find(w => w[0] === word)[1]] : won ? '' : 'No harm done. There is always another.'), won && doneNote(g.pts), h('div', { class: 'row' }, shelfButtons(b, start, fresh, 'word'), link('All puzzles', null, 'puzzles')))
          : [keys, h('div', { class: 'row' }, btn('Give me a letter', null, () => { const known = [...word].map((c, i) => g.rows.some(w => w[i] === c)); const i = known.indexOf(false); toast(i < 0 ? 'You have all of them already.' : 'Letter ' + (i + 1) + ' is ' + word[i].toUpperCase() + '.'); }), shelfButtons(b, start, fresh, 'word')),
            h('p', { class: 'note' }, 'Six goes to find the word. ', h('b', {}, 'Green with a bar'), ' is the right letter in the right place. ', h('b', {}, 'Yellow with a double edge'), ' is in the word but somewhere else.')]);
    }
    root._key = e => { if (e.ctrlKey || e.metaKey) return; if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase()); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') press('ok'); };
    draw();
  }
  start(true); return root;
}

/* The Deep: Cthulhoo's idea and questions (woeman/cthulhoo). Rarer true answers sink you further. No clock here. */
const TIERS = [['Commonplace', 100, 'Everyone said that. The gulls are laughing.'], ['Curious', 250, 'A step off the beaten shore. The water cools.'], ['Obscure', 400, 'The light is going. Few minds wander this far down.'], ['Arcane', 600, 'Something with too many eyes takes note.'], ['Forbidden', 800, 'You should not know that. The deep is delighted.'], ['Unspeakable', 1000, 'What sleeps below has heard you. Nobody else said it.']];
function deepPage() {
  const root = h('div', { class: 'deep' }, h('p', { class: 'q' }, 'Lowering the bell…')); let bank, round = 0;
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^the /, '');
  const near = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } } return e + (a.length - i) + (b.length - j) <= 1; };
  function find(q, said) { const s = norm(said); let hit = q.a.find(a => a.some((x, i) => i !== 1 && norm(x) === s)); if (!hit && s.length > 4) hit = q.a.find(a => near(norm(a[0]), s)); return hit; }
  function start() {
    const base = mod(dayNum() * 3 + round * 3, bank.length), qs = [0, 1, 2].map(i => bank[(base + i) % bank.length]); let at = 0, depth = 0; const got = [];
    const zone = d => d < 200 ? 'The Shallows' : d < 1000 ? 'The Gloaming' : d < 2000 ? 'The Stygian Dark' : 'The Cyclopean Abyss';
    const mix = d => { const t = Math.min(1, d / 2600), a = [26, 104, 114], b = [5, 14, 24]; root.style.backgroundColor = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * Math.pow(t, .6))).join(' ')})`; };
    const gauge = () => h('div', { class: 'gauge' }, h('b', {}, depth.toLocaleString('en-AU') + ' metres'), h('span', {}, zone(depth)), h('div', {}, h('i', { style: { width: depth / 30 + '%' } })));
    const eyes = () => h('span', { class: 'eyes', 'aria-hidden': 'true', html: ICON.deep });
    function ask() {
      mix(depth); if (at === 3) return end(); const q = qs[at];
      const inp = h('input', { type: 'text', id: 'deep-answer', autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', 'aria-label': 'Your answer' }), msg = h('p', { class: 'lead', role: 'status', style: { 'min-height': '1.6rem', margin: '10px 0' } });
      const go1 = e => { e?.preventDefault(); if (!inp.value.trim()) { inp.focus(); return; } const hit = find(q, inp.value); if (!hit) { msg.textContent = 'The deep does not know "' + inp.value.trim().slice(0, 30) + '". Try another.'; inp.select(); return; } answer(hit); };
      into(root, gauge(), h('p', { class: 'kick', style: { color: 'inherit' } }, 'Question ' + (at + 1) + ' of 3'), h('p', { class: 'q' }, q.q), h('p', { style: { 'margin-bottom': '14px' } }, q.f), h('form', { onsubmit: go1 }, inp, msg, h('div', { class: 'row', style: { 'margin-top': 0 } }, h('button', { type: 'submit', class: 'btn main' }, 'Dive'), btn('I can\'t think of one', null, () => answer(null)))), eyes());
    }
    function answer(hit) {
      const q = qs[at], t = hit ? TIERS[hit[1] - 1] : null; if (t) depth += t[1]; got.push([q.q, hit ? hit[0] : 'No answer', t ? t[1] : 0]); mix(depth);
      const r = rng(dayNum() + at + round), pick = lo => shuffled(q.a.filter(a => a[1] === lo && a !== hit), r).slice(0, 2).map(a => a[0]), rare = [3, 4, 5].flatMap(pick).slice(0, 5);
      into(root, gauge(), h('p', { class: 'q pop' }, hit ? hit[0] + '. ' + t[0] + ', down ' + t[1] + ' metres.' : 'The water closes over the question.'), hit && h('p', { class: 'lead' }, t[2]), h('p', { style: { 'margin-top': '14px' } }, h('b', {}, 'Rarer ones: '), rare.join(', ') + '.'), h('div', { class: 'row' }, btn(at === 2 ? 'See how deep you went' : 'Next question', 'next', () => { at++; ask(); }, 'main wide')), eyes());
    }
    function end() {
      const pts = Math.round(depth / 20); done('deep', pts);
      into(root, gauge(), h('p', { class: 'q' }, 'You came up from ' + depth.toLocaleString('en-AU') + ' metres.'), got.map(g => h('div', { class: 'got' }, h('b', {}, g[2] + ' m'), h('span', {}, g[1]))), h('p', { style: { margin: '14px 0' } }, 'That is ' + plural(pts, 'point') + ' towards the week. The deepest anyone can go here is 3,000.'), h('div', { class: 'row' }, btn('Dive again', 'again', () => { round++; start(); }, 'main'), link('All puzzles', null, 'puzzles')), eyes());
    }
    ask();
  }
  (async () => { try { bank = window._deep || (window._deep = await (await fetch('data/deep.json')).json()); start(); } catch { into(root, h('p', { class: 'q' }, 'The questions did not load.'), h('p', {}, 'Check the connection, then try again.'), h('div', { class: 'row' }, btn('Try again', 'again', () => route(), 'main'))); } })();
  return root;
}
