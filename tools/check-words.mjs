// Checks data/words.json by itself: node tools/check-words.mjs. Add the word show to print a few plots.
import fs from 'node:fs';
import { COLS, ROWS, here, barred, barredList, near, traces, decode, sides, crossed, circleFits, themes, straight } from './words-lib.mjs';
const D = JSON.parse(fs.readFileSync(here('../data/words.json'), 'utf8')), easy = D.easy.split(' '), rare = D.rare.split(' '), all = new Set([...easy, ...rare]), bad = []; let n = 0;
const say = (ok, t) => { n++; if (!ok) bad.push(t); };
say(all.size === easy.length + rare.length, 'A word is in both lists'); for (const w of all) say(/^[a-z]{4,9}$/.test(w) && !barred(w), 'Should not be in the list: ' + w);
const letters = new Set(), goals = [];
for (const c of D.circles) {
  const [w, hub] = c.split(' '), can = easy.filter(x => x.includes(hub) && circleFits(x, w)), key = [...w].sort().join('');
  say(w.length === 9 && all.has(w) && w.includes(hub) && hub.length === 1, c + ': not a nine-letter word with its middle letter'); say(can.length >= 18, c + ': only ' + can.length + ' everyday words'); say(!letters.has(key), c + ': the same nine letters twice'); letters.add(key); goals.push(can.length);
}
const T = new Map(themes().map(t => [t.path, t])), names = new Set();
for (const p of D.plots) {
  const g = [...p.grid], beds = p.beds.map(decode), seen = beds.flat(), t = T.get(p.path), words = beds.map(b => b.map(i => g[i]).join('')), at = p.path + ': ';
  say(!names.has(p.path), at + 'twice'); names.add(p.path); say(g.length === COLS * ROWS && /^[a-z]+$/.test(p.grid), at + 'the plot is the wrong size');
  say(seen.length === g.length && new Set(seen).size === g.length, at + 'a letter is unused, or used twice');
  say(words[0] === p.path.toLowerCase().replace(/ /g, ''), at + 'the path spells ' + words[0]); say(sides(beds[0]), at + 'the path does not reach both sides'); say(!crossed(beds), at + 'two lines cross');
  say(t && p.clue === t.clue && words.slice(1).every(w => t.words.includes(w)), at + 'a word is not in its theme'); say(new Set(words).size === words.length, at + 'a word twice');
  beds.forEach((b, i) => { say(b.every((c, j) => !j || near[b[j - 1]].includes(c)), at + words[i] + ' jumps'); say(b.length >= 4, at + words[i] + ' is too short'); const own = b.slice().sort().join(); say(traces(g, words[i]).every(x => x.slice().sort().join() === own), at + words[i] + ' can be traced in two places'); });
  if (t) for (const w of t.words) say(words.includes(w) || !traces(g, w).length, at + w + ' fits the theme and is there, but is not an answer'); for (const w of barredList()) if (w.length > 3) say(!straight(g, w), at + 'an unwanted word reads in a line');
}
if (process.argv[2] === 'show') for (const p of D.plots.slice(0, 5)) console.log('\n' + p.path + ' (' + p.clue + ')\n' + p.grid.toUpperCase().match(/.{6}/g).map(r => [...r].join(' ')).join('\n') + '\n' + p.beds.map(b => decode(b).map(i => p.grid[i]).join('')).join(', '));
goals.sort((a, b) => a - b); console.log(`${D.circles.length} circles (${goals[0]} to ${goals.at(-1)} everyday words, middle ${goals[goals.length >> 1]}), ${D.plots.length} plots, ${all.size} words.`);
console.log(bad.length ? bad.length + ' of ' + n + ' checks failed:\n' + bad.slice(0, 40).join('\n') : 'All ' + n + ' checks passed.'); process.exit(bad.length ? 1 : 0);
