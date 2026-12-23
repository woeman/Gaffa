// Puzzles and quizzes. Everything here runs on the phone with no connection.
'use strict';
const done = (key, pts) => { const k = dayNum() + ':' + key; if (S.games.won === undefined) S.games.won = {}; for (const x in S.games.won) if (+x.split(':')[0] < dayNum() - 1) delete S.games.won[x]; const first = !S.games.won[k]; S.games.won[k] = 1; if (first) score(pts); save(); return first; };
const wonToday = key => !!S.games.won?.[dayNum() + ':' + key];
const doneNote = pts => h('p', { class: 'note' }, 'That is worth ' + pts + ' points the first time each day. You have ' + weekPts() + ' this week and a run of ' + plural(streak(), 'day') + '.');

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
      const n = marks.filter(Boolean).length; done(kind, n * 10);
      const say = ['A clean sheet, of the wrong sort.', 'One on the board.', 'Two. Respectable, given the hour.', 'Three out of five. Mid-table comfort.', 'Four. Pushing for Europe.', 'Five from five. Insufferable.'][n];
      into(root, h('div', { class: 'prog' }, marks.map(m => h('i', { class: m ? 'r' : 'w' }))), h('p', { class: 'big' }, n + ' / 5'), h('p', { class: 'lead' }, say), doneNote(n * 10),
        h('div', { class: 'row' }, btn('Another five', 'again', () => { round++; start(); }, 'main'), link('All puzzles', null, 'puzzles')));
    }
    ask();
  }
  start(); return root;
}

/* Five Letters */
// trade: words from the insurance trade, each with a line to finish on.
function fiveLetters(trade) {
  const root = h('div'); let extra = 0;
  function start() {
    const bank = trade ? INSURE.words.map(w => w[0]) : DAILY.words, word = bank[mod(dayNum() * (trade ? 5 : 131) + extra * (trade ? 1 : 57), bank.length)], slot = trade ? 'trade' : 'five';
    const key = slot + ':' + word, g = S.games[slot]?.key === key ? S.games[slot] : (S.games[slot] = { key, rows: [], cur: '' });
    const mark = w => { const out = Array(5).fill('c'), left = [...word]; [...w].forEach((c, i) => { if (word[i] === c) { out[i] = 'a'; left[left.indexOf(c)] = 0; } }); [...w].forEach((c, i) => { if (out[i] === 'c' && left.includes(c)) { out[i] = 'b'; left[left.indexOf(c)] = 0; } }); return out; };
    const over = () => g.rows.includes(word) || g.rows.length === 6;
    function press(k) {
      if (over()) return;
      if (k === 'del') g.cur = g.cur.slice(0, -1);
      else if (k === 'ok') { if (g.cur.length < 5) { toast('It needs five letters.'); return; } g.rows.push(g.cur); g.cur = ''; if (g.rows.includes(word)) done(slot, 50); }
      else if (g.cur.length < 5) g.cur += k;
      save(); draw();
    }
    function draw() {
      const best = {}; g.rows.forEach(w => mark(w).forEach((m, i) => { if (!best[w[i]] || m < best[w[i]]) best[w[i]] = m; }));
      const names = { a: 'right place', b: 'in the word, wrong place', c: 'not in the word' };
      const grid = h('div', { class: 'fl', role: 'group', 'aria-label': 'Your guesses' });
      for (let r = 0; r < 6; r++) { const w = g.rows[r] || (r === g.rows.length ? g.cur : ''), m = g.rows[r] ? mark(w) : []; for (let i = 0; i < 5; i++) grid.append(h('i', { class: m[i] || (r === g.rows.length && i === g.cur.length && !over() ? 'now' : ''), 'aria-label': w[i] ? w[i] + (m[i] ? ', ' + names[m[i]] : '') : null }, w[i] || '')); }
      const keys = h('div', { class: 'keys' }, ['qwertyuiop', 'asdfghjkl', '>zxcvbnm<'].map(row => h('div', {}, [...row].map(c => c === '>' ? h('button', { type: 'button', class: 'k2', onclick: () => press('ok') }, 'Enter') : c === '<' ? h('button', { type: 'button', class: 'k2', onclick: () => press('del') }, 'Delete') : h('button', { type: 'button', class: best[c] || '', onclick: () => press(c) }, c)))));
      const won = g.rows.includes(word);
      into(root, h('p', {}, 'Guess the word in six goes. ', h('b', {}, 'Green'), ' is the right letter in the right place. ', h('b', {}, 'Yellow'), ' is in the word but somewhere else.'), grid,
        over() ? h('div', { class: 'pop' }, h('p', { class: 'say' }, won ? 'Got it in ' + g.rows.length + '.' : 'It was ' + word.toUpperCase() + '.'), h('p', { class: trade ? 'eg' : '' }, trade ? [h('b', {}, word[0].toUpperCase() + word.slice(1) + '. '), INSURE.words.find(w => w[0] === word)[1]] : won ? '' : 'No harm done. There is always another.'), doneNote(50), h('div', { class: 'row' }, btn('Another word', 'again', () => { extra = Math.floor(Math.random() * 400) + 1; start(); }, 'main'), link('All puzzles', null, 'puzzles')))
          : [keys, h('div', { class: 'row' }, btn('Give me a letter', null, () => { const known = [...word].map((c, i) => g.rows.some(w => w[i] === c)); const i = known.indexOf(false); toast(i < 0 ? 'You have all of them already.' : 'Letter ' + (i + 1) + ' is ' + word[i].toUpperCase() + '.'); }))]);
    }
    root._key = e => { if (e.ctrlKey || e.metaKey) return; if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase()); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') press('ok'); };
    draw();
  }
  start(); return root;
}

/* Sudoku: made fresh on the phone, checked to have one answer. */
function makeSudoku(n, seed) {
  const r = rng(seed), bw = 3, bh = n / 3, all = Array.from({ length: n }, (_, i) => i);
  const rows = shuffled(Array.from({ length: n / bh }, (_, i) => i), r).flatMap(b => shuffled(all.slice(0, bh), r).map(i => b * bh + i));
  const cols = shuffled(Array.from({ length: n / bw }, (_, i) => i), r).flatMap(b => shuffled(all.slice(0, bw), r).map(i => b * bw + i));
  const nums = shuffled(all, r); const sol = rows.flatMap(y => cols.map(x => nums[(bw * (y % bh) + Math.floor(y / bh) + x) % n] + 1));
  const grid = sol.slice(), keep = n === 9 ? 40 : 17; let left = n * n;
  for (const i of shuffled(Array.from({ length: n * n }, (_, i) => i), r)) { if (left <= keep) break; const v = grid[i]; grid[i] = 0; if (count(grid, n, 2) !== 1) grid[i] = v; else left--; }
  return { n, bw, bh, sol, given: grid };
  function count(g, n, cap) {
    let best = -1, opts = null;
    for (let i = 0; i < n * n; i++) if (!g[i]) { const o = free(g, i); if (!o.length) return 0; if (!opts || o.length < opts.length) { best = i; opts = o; if (o.length === 1) break; } }
    if (best < 0) return 1; let c = 0; for (const v of opts) { g[best] = v; c += count(g, n, cap - c); g[best] = 0; if (c >= cap) break; } return c;
  }
  function free(g, i) { const x = i % n, y = (i - x) / n, u = new Set(); for (let k = 0; k < n; k++) { u.add(g[y * n + k]); u.add(g[k * n + x]); } const bx = x - x % bw, by = y - y % bh; for (let a = 0; a < bh; a++) for (let b = 0; b < bw; b++) u.add(g[(by + a) * n + bx + b]); return all.map(v => v + 1).filter(v => !u.has(v)); }
}
function sudokuPage() {
  const root = h('div'); let n = S.games.sudN || 6;
  function start(seed) {
    const key = n + ':' + seed, p = makeSudoku(n, seed * 13 + n), g = S.games['sud' + n]?.key === key ? S.games['sud' + n] : (S.games['sud' + n] = { key, v: p.given.slice() });
    let sel = g.v.indexOf(0), shown = false; const { bw, bh } = p;
    function put(v) { if (sel < 0 || p.given[sel]) { toast('Tap an empty square first.'); return; } g.v[sel] = v; shown = false; save(); if (g.v.every((x, i) => x === p.sol[i])) done('sud' + n, n === 9 ? 100 : 50); draw(); }
    root._key = e => { if (/^[1-9]$/.test(e.key) && +e.key <= n) put(+e.key); else if (e.key === 'Backspace') put(0); else { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key]; if (d && sel + d >= 0 && sel + d < n * n) { sel += d; e.preventDefault(); draw(); } } };
    function draw() {
      const sx = sel % n, sy = (sel - sx) / n, won = g.v.every((x, i) => x === p.sol[i]);
      const board = h('div', { class: 'sud', style: { 'grid-template-columns': `repeat(${n},1fr)` } }, g.v.map((v, i) => { const x = i % n, y = (i - x) / n; return h('button', { type: 'button', 'aria-label': `Row ${y + 1}, column ${x + 1}, ${v || 'empty'}`, class: [p.given[i] ? 'g' : '', x === n - 1 ? 'rr' : (x + 1) % bw === 0 ? 'rb' : '', y === n - 1 ? 'lr' : (y + 1) % bh === 0 ? 'bb' : '', i === sel ? 'sel' : x === sx || y === sy || (v && v === g.v[sel]) ? 'same' : '', shown && v && v !== p.sol[i] ? 'bad' : ''].join(' '), onclick: () => { sel = i; draw(); } }, v || ''); }));
      into(root, h('div', { class: 'grid2' }, [[6, 'Quick, 6 by 6'], [9, 'Full, 9 by 9']].map(([k, t]) => btn(t, null, () => { n = S.games.sudN = k; save(); start(dayNum()); }, '', { 'aria-pressed': String(n === k) }))),
        h('p', { class: 'note' }, `Every row, column and box holds 1 to ${n} once each.`), board,
        won ? h('div', { class: 'pop' }, h('p', { class: 'say' }, 'Done. Every square is right.'), doneNote(n === 9 ? 100 : 50)) : h('div', { class: 'pad', style: { 'grid-template-columns': `repeat(${n === 9 ? 5 : 4},1fr)` } }, Array.from({ length: n }, (_, i) => h('button', { type: 'button', onclick: () => put(i + 1) }, i + 1)), h('button', { type: 'button', class: 'rub', style: { 'grid-column': n === 6 ? 'span 2' : 'auto' }, onclick: () => put(0) }, 'Rub out')),
        h('div', { class: 'row' }, !won && btn('Check my work', null, () => { shown = true; const bad = g.v.filter((v, i) => v && v !== p.sol[i]).length; toast(bad ? plural(bad, 'square') + ' to look at again, underlined.' : 'All good so far.'); draw(); }), !won && btn('Fill one for me', null, () => { let i = sel >= 0 && g.v[sel] !== p.sol[sel] ? sel : g.v.findIndex((v, i) => v !== p.sol[i]); if (i >= 0) { sel = i; put(p.sol[i]); } }), btn('New puzzle', 'again', () => start(Math.floor(Math.random() * 1e6)))));
    }
    draw();
  }
  start(dayNum()); return root;
}

/* Kakuro: from a ready-made bank (tools/make-kakuro.mjs), each with one answer. */
function kakuroPage() {
  const root = h('div');
  function start(k) {
    const raw = KAKURO[mod(k, KAKURO.length)], n = Math.sqrt(raw.length), N = n + 1, sol = [...raw].map(Number), key = 'k:' + raw;
    const g = S.games.kak?.key === key ? S.games.kak : (S.games.kak = { key, v: sol.map(() => 0) }); let sel = sol.findIndex(Boolean), shown = false;
    const run = (i, step) => { const line = j => step === 1 ? Math.floor(j / n) === Math.floor(i / n) : true; let a = i; while (a - step >= 0 && line(a - step) && sol[a - step]) a -= step; const c = []; for (let j = a; j < n * n && (j === a || line(j)) && sol[j]; j += step) c.push(j); return c; };
    const sum = c => c.reduce((t, i) => t + sol[i], 0);
    const combos = (len, tot) => { const out = []; (function f(from, left, need, acc) { if (!left) { if (!need) out.push(acc.join('+')); return; } for (let v = from; v <= 9 && v <= need; v++) f(v + 1, left - 1, need - v, acc.concat(v)); })(1, len, tot, []); return out; };
    function put(v) { g.v[sel] = v; shown = false; save(); if (g.v.every((x, i) => x === sol[i])) done('kak', 100); draw(); }
    root._key = e => { if (/^[1-9]$/.test(e.key)) put(+e.key); else if (e.key === 'Backspace') put(0); };
    function draw() {
      const won = g.v.every((x, i) => x === sol[i]), cells = [];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = (y - 1) * n + x - 1;
        if (x && y && sol[i]) { cells.push(h('button', { type: 'button', class: (i === sel ? 'sel ' : '') + (shown && g.v[i] && g.v[i] !== sol[i] ? 'bad' : ''), 'aria-label': `Row ${y}, column ${x}, ${g.v[i] || 'empty'}`, onclick: () => { sel = i; draw(); } }, g.v[i] || '')); continue; }
        const ac = y && x < n && sol[i + 1] ? sum(run(i + 1, 1)) : 0, dn = x && y < n && sol[y * n + x - 1] ? sum(run(y * n + x - 1, n)) : 0;
        cells.push(h('div', { class: 'blk' + (ac || dn ? ' cl' : '') }, ac ? h('b', { class: 'ac', 'aria-label': 'Across ' + ac }, ac) : null, dn ? h('b', { class: 'dn', 'aria-label': 'Down ' + dn }, dn) : null));
      }
      const tip = (c, way) => { const s = sum(c), k = combos(c.length, s); return h('p', {}, h('b', {}, way + ': '), `${c.length} squares that add to ${s}. `, k.length === 1 ? 'Only ' + k[0] + ' works.' : 'Try ' + k.slice(0, 4).join(', ') + (k.length > 4 ? ' and ' + (k.length - 4) + ' more.' : '.')); };
      into(root, h('p', {}, 'Fill each run of white squares so that it adds up to its clue. Use 1 to 9, and never the same number twice in a run. The top-right number is for the run across, and the bottom-left number is for the run down.'),
        h('div', { class: 'kak', style: { 'grid-template-columns': `repeat(${N},1fr)`, 'max-width': N * 4.6 + 'rem' } }, cells),
        won ? h('div', { class: 'pop' }, h('p', { class: 'say' }, 'It all adds up.'), doneNote(100)) : [h('div', { class: 'eg small' }, tip(run(sel, 1), 'Across'), tip(run(sel, n), 'Down')), h('div', { class: 'pad' }, Array.from({ length: 9 }, (_, i) => h('button', { type: 'button', onclick: () => put(i + 1) }, i + 1)), h('button', { type: 'button', class: 'rub', onclick: () => put(0) }, 'Rub out'))],
        h('div', { class: 'row' }, !won && btn('Check my work', null, () => { shown = true; const bad = g.v.filter((v, i) => v && v !== sol[i]).length; toast(bad ? plural(bad, 'square') + ' to look at again, underlined.' : 'All good so far.'); draw(); }), !won && btn('Fill one for me', null, () => { const i = g.v[sel] !== sol[sel] ? sel : g.v.findIndex((v, i) => v !== sol[i]); if (i >= 0) { sel = i; put(sol[i]); } }), btn('New puzzle', 'again', () => start(Math.floor(Math.random() * 1e4)))));
    }
    draw();
  }
  start(dayNum()); return root;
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
