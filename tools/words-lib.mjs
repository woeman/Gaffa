// Shared by make-words.mjs and check-words.mjs: the word list, the words left out, and reading a plot.
import fs from 'node:fs';
export const COLS = 6, ROWS = 7;
export const here = f => new URL(f, import.meta.url);
export const lines = f => fs.readFileSync(here(f), 'utf8').split('\n').filter(l => l && l[0] !== '#');
export const themes = () => lines('allotment-themes.txt').map(l => { const [path, clue, words] = l.split('; '); return { path, clue, words: words.split(', ') }; });

const rot = s => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97));
const no = new Set(rot(lines('not-words.txt').join(' ')).split(' ')), END = /(?:s|es|ed|er|ers|ing|y|ier|iest|ish)$/;
// Left out: a listed word, or a listed word with a plain ending (and a doubled last letter, as in "hopped").
export const barred = w => { if (no.has(w)) return true; const m = w.match(/^(.{4,}?)(s|es|ed|d|er|r|ers|rs|ing|y|ier|iest|ish)$/); if (!m || !END.test(w)) return false; for (let i = 4; i < w.length; i++) { const a = w.slice(0, i), b = w.slice(i); if (/^(s|es|ed|d|er|r|ers|rs|ing|y|ier|iest|ish)$/.test(b) && (no.has(a) || no.has(a + 'e') || (a.at(-1) === a.at(-2) && no.has(a.slice(0, -1))))) return true; } return false; };

export const near = Array.from({ length: COLS * ROWS }, (_, i) => { const x = i % COLS, y = (i - x) / COLS, a = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < COLS && y + dy >= 0 && y + dy < ROWS) a.push((y + dy) * COLS + x + dx); return a; });
// Every way to trace a word on a plot, as lists of squares.
export function traces(grid, w) { const out = []; const f = (p, i) => { if (i === w.length) { out.push(p.slice()); return; } for (const c of i ? near[p[i - 1]] : grid.keys()) if (grid[c] === w[i] && !p.includes(c)) { p.push(c); f(p, i + 1); p.pop(); } }; f([], 0); return out; }
// Every listed word that can be traced on a plot.
export function traceable(grid, trie) { const got = new Set(), used = new Set(); const f = (c, n) => { const m = n[grid[c]]; if (!m) return; if (m.$) got.add(m.$); used.add(c); for (const d of near[c]) if (!used.has(d)) f(d, m); used.delete(c); }; for (const c of grid.keys()) f(c, trie); return [...got]; }
export function trieOf(words) { const t = {}; for (const w of words) { let n = t; for (const c of w) n = n[c] ||= {}; n.$ = w; } return t; }
// Words that read straight along a line, in any of the eight directions.
export function straight(grid, w) { return traces(grid, w).some(p => { const d = i => [(p[i] % COLS) - (p[i - 1] % COLS), Math.floor(p[i] / COLS) - Math.floor(p[i - 1] / COLS)].join(); for (let i = 2; i < p.length; i++) if (d(i) !== d(1)) return false; return true; }); }
export const barredList = () => [...no];
export const code = p => p.map(c => String.fromCharCode(48 + c)).join('');
export const decode = s => [...s].map(c => c.charCodeAt(0) - 48);
export const sides = p => { const x = p.map(c => c % COLS), y = p.map(c => Math.floor(c / COLS)); return (x.includes(0) && x.includes(COLS - 1)) || (y.includes(0) && y.includes(ROWS - 1)); };
// Two diagonal steps that cross in the middle of the same four squares.
export function crossed(paths) { const seen = new Map(); for (const p of paths) for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]].sort((m, n) => m - n), dx = (b % COLS) - (a % COLS); if (b - a === 1 || b - a === COLS) continue; const k = (Math.min(a % COLS, b % COLS)) + ',' + Math.floor(a / COLS); if (seen.has(k) && seen.get(k) !== dx) return true; seen.set(k, dx); } return false; }
export const circleFits = (w, letters) => { const l = [...letters]; for (const c of w) { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); } return true; };
