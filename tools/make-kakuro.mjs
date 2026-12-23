// Writes js/data-kakuro.js. Each string is a square grid read left to right: 0 is a black square.
import fs from 'fs';
const P = ['1100111001110011', '0011011111101100', '0110111111110110', '111111111', '1101111111011101111111011'];
let seed = 7; const R = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const out = [];
function runs(p, n) { const rs = []; for (const step of [1, n]) for (let i = 0; i < n * n; i++) { if (p[i] !== '1') continue; const first = step === 1 ? i % n === 0 : i < n; if (!first && p[i - step] === '1') continue; const c = []; for (let j = i; j < n * n && p[j] === '1' && (step === n || Math.floor(j / n) === Math.floor(i / n)); j += step) c.push(j); rs.push(c); } return rs; }
function solve(cells, of, sums, rs, cap) {
  const v = {}; let found = 0, steps = 0;
  const opts = i => { const o = []; for (let d = 1; d <= 9; d++) { let ok = true; for (const k of of[i]) { const c = rs[k]; let s = d, left = 0; for (const j of c) { if (j === i) continue; if (v[j]) { if (v[j] === d) ok = false; s += v[j]; } else left++; } const need = sums[k] - s; if (left ? need < left * (left + 1) / 2 || need > left * (19 - left) / 2 : need !== 0) ok = false; } if (ok) o.push(d); } return o; };
  (function f() { if (found >= cap || ++steps > 60000) return; let b = -1, bo; for (const i of cells) if (!v[i]) { const o = opts(i); if (!bo || o.length < bo.length) { b = i; bo = o; } } if (b < 0) { found++; return; } for (const d of bo) { v[b] = d; f(); delete v[b]; } })();
  return steps > 60000 ? 99 : found;
}
for (const [pi, want] of [[3, 6], [0, 10], [1, 10], [2, 10], [4, 8]]) {
  const p = P[pi], n = Math.sqrt(p.length), rs = runs(p, n); if (rs.some(r => r.length < 2)) throw Error('short run ' + pi);
  const cells = [...p].map((c, i) => c === '1' ? i : -1).filter(i => i >= 0), of = {}; cells.forEach(i => of[i] = rs.map((r, k) => r.includes(i) ? k : -1).filter(k => k >= 0));
  let got = 0, tries = 0;
  while (got < want && tries++ < 400000) { const v = Array(n * n).fill(0); let ok = true; for (const i of cells) { const used = new Set(of[i].flatMap(k => rs[k].map(j => v[j]))); const o = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => !used.has(d)); if (!o.length) { ok = false; break; } const skew = R() < .75 ? (R() < .5 ? o.slice(0, 3) : o.slice(-3)) : o; v[i] = skew[Math.floor(R() * skew.length)]; } if (!ok) continue; if (solve(cells, of, rs.map(r => r.reduce((a, j) => a + v[j], 0)), rs, 2) === 1) { out.push(v.join('')); got++; } }
  console.log(pi, got, tries);
}
let s = 3; for (let i = out.length - 1; i > 0; i--) { s = (s * 48271) % 2147483647; const j = s % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
fs.writeFileSync(new URL('../js/data-kakuro.js', import.meta.url), '// Made by tools/make-kakuro.mjs. Each puzzle has exactly one answer.\nwindow.KAKURO = ' + JSON.stringify(out, null, 1) + ';\n');
