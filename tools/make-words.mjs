// Makes data/words.json: the puzzles and the word list for Full Circle and The Allotment.
//   npm pack wordlist-english && tar xzf wordlist-english-*.tgz
//   node tools/make-words.mjs path/to/package
// The words come from SCOWL (licence in data/LICENSE-SCOWL.txt), British and Australian spellings, sizes 10 to 70.
// Then run node tools/check-words.mjs.
import fs from 'node:fs';
import { COLS, ROWS, here, lines, themes, barred, barredList, near, traces, traceable, trieOf, straight, code, sides, crossed, circleFits } from './words-lib.mjs';
const from = process.argv[2]; if (!from) throw new Error('Say where the wordlist-english package is.');
function rng(a) { return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mix = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const size = new Map();
for (const n of [10, 20, 35, 40, 50, 55, 60, 70]) for (const k of ['english', 'australian', 'british']) for (const w of JSON.parse(fs.readFileSync(`${from}/${k}-words-${n}.json`))) if (/^[a-z]{4,9}$/.test(w) && !size.has(w) && !barred(w)) size.set(w, n);
const all = [...size.keys()], EASY = 35;

/* Full Circle: the middle letter is the one that leaves about 30 everyday words to find. */
const circles = [], used = new Set();
for (const w of lines('circle-words.txt').join(' ').split(' ')) {
  const key = [...w].sort().join(''); if (!size.has(w)) { console.log('not in the list:', w); continue; } if (used.has(key)) { console.log('same letters twice:', w); continue; }
  const can = all.filter(x => circleFits(x, w)), best = [...new Set(w)].map(c => [c, can.filter(x => x.includes(c) && size.get(x) <= EASY).length]).filter(x => x[1] >= 18 && x[1] <= 60).sort((a, b) => Math.abs(a[1] - 30) - Math.abs(b[1] - 30));
  if (!best.length) continue; used.add(key); circles.push([w, best[0][0], best[0][1]]);
}

/* The Allotment: a path from one side to the other, then beds that fill what is left. */
const N = COLS * ROWS, okStep = (p, c, cross) => { const a = p.at(-1), dx = (c % COLS) - (a % COLS), dy = Math.floor(c / COLS) - Math.floor(a / COLS); if (!dx || !dy) return null; const k = Math.min(a % COLS, c % COLS) + ',' + Math.min(Math.floor(a / COLS), Math.floor(c / COLS)); return cross.has(k) ? false : k; };
function layout(len, beds, r) {
  const at = Array(N).fill(-1), cross = new Set(), paths = []; let budget = 4000;
  const walk = (p, want, id, done) => { if (budget-- < 0) return false; if (p.length === want) return done(p); for (const c of mix(near[p.at(-1)], r)) { if (at[c] >= 0) continue; const k = okStep(p, c, cross); if (k === false) continue; if (k) cross.add(k); at[c] = id; p.push(c); if (walk(p, want, id, done)) return true; p.pop(); at[c] = -1; if (k) cross.delete(k); } return false; };
  const fits = left => { const sums = new Set([0]); for (const l of left) for (const s of [...sums]) sums.add(s + l); const seen = new Set(); for (let i = 0; i < N; i++) if (at[i] < 0 && !seen.has(i)) { let n = 0; const q = [i]; seen.add(i); while (q.length) { const c = q.pop(); n++; for (const d of near[c]) if (at[d] < 0 && !seen.has(d)) { seen.add(d); q.push(d); } } if (!sums.has(n)) return false; } return true; };
  const fill = left => { if (!left.length) return true; let best = -1, few = 9; for (let i = 0; i < N; i++) if (at[i] < 0) { const n = near[i].filter(d => at[d] < 0).length; if (n < few) { few = n; best = i; } }
    for (const l of mix([...new Set(left)], r)) { const rest = left.slice(); rest.splice(rest.indexOf(l), 1); at[best] = paths.length + 1; if (walk([best], l, paths.length + 1, p => { paths.push(p.slice()); if (fits(rest) && fill(rest)) return true; paths.pop(); return false; })) return true; at[best] = -1; } return false; };
  const down = len >= ROWS && r() < .5, starts = Array.from({ length: N }, (_, i) => i).filter(i => down ? i < COLS : i % COLS === 0), ends = c => down ? c >= N - COLS : c % COLS === COLS - 1, s = starts[Math.floor(r() * starts.length)]; at[s] = 0;
  return walk([s], len, 0, p => { if (!ends(p.at(-1))) return false; paths.push(p.slice()); if (fits(beds) && fill(beds)) return true; paths.pop(); return false; }) ? paths : null;
}
function plot(t, n) {
  const path = t.path.toLowerCase().replace(/ /g, ''), r = rng(n * 977 + 5), need = N - path.length;
  for (let go = 0; go < 900; go++) {
    const beds = []; let sum = 0; for (const w of mix(t.words, r)) { if (sum + w.length <= need) { beds.push(w); sum += w.length; } } if (sum !== need || beds.length < 4 || beds.length > 7) continue;
    const cells = layout(path.length, beds.map(b => b.length), r); if (!cells) continue;
    // The same shapes can be filled many ways: words of one length can swap, and any of them can run backwards.
    for (let way = 0; way < 80; way++) {
      const pool = mix(beds, r), words = [path, ...cells.slice(1).map(c => pool.splice(pool.findIndex(b => b.length === c.length), 1)[0])], grid = Array(N); cells.forEach((c, i) => { if (r() < .5) c.reverse(); c.forEach((k, j) => { grid[k] = words[i][j]; }); });
      if (words.some((w, i) => { const own = cells[i].slice().sort().join(); return traces(grid, w).some(p => p.slice().sort().join() !== own); })) continue; // one place for each answer
      if (t.words.some(w => !words.includes(w) && traces(grid, w).length) || barredList().some(w => w.length > 3 && straight(grid, w))) continue;
      return { path: t.path, clue: t.clue, grid: grid.join(''), beds: cells.map(code) };
    }
  }
  return null;
}
const plots = []; themes().forEach((t, i) => { const len = t.path.replace(/ /g, '').length; if (len < 6 || len > 12) { console.log('path too long or short:', t.path); return; } const p = plot(t, i); if (p) plots.push(p); else console.log('no plot for', t.path); });
const mixed = mix(plots, rng(42)), rounds = mix(circles, rng(7));

/* Only the words these puzzles can use, so the file stays small. */
const keep = new Set(), trie = trieOf(all.filter(w => size.get(w) <= 60));
for (const [w, c] of rounds) for (const x of all) if (x.includes(c) && !keep.has(x) && circleFits(x, w)) keep.add(x);
for (const p of mixed) for (const x of traceable([...p.grid], trie)) keep.add(x);
const list = [...keep].sort(), easy = list.filter(w => size.get(w) <= EASY), rare = list.filter(w => size.get(w) > EASY);
fs.writeFileSync(here('../data/words.json'), JSON.stringify({ about: 'Made by tools/make-words.mjs. Words from SCOWL, licence in LICENSE-SCOWL.txt beside this file.', circles: rounds.map(([w, c]) => w + ' ' + c), plots: mixed, easy: easy.join(' '), rare: rare.join(' ') }).replace(/,"(circles|plots|easy|rare)"/g, ',\n"$1"').replace(/\},\{/g, '},\n{') + '\n');
fs.copyFileSync(from + '/Copyright', here('../data/LICENSE-SCOWL.txt'));
console.log(rounds.length + ' circles, ' + mixed.length + ' plots, ' + easy.length + ' everyday words, ' + rare.length + ' others');
const n = rounds.map(x => x[2]).sort((a, b) => a - b); console.log('words to find: least ' + n[0] + ', middle ' + n[n.length >> 1] + ', most ' + n.at(-1));
