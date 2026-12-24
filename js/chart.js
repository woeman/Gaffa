// Draws one chart, and nothing else. Used by the charts page, by Home's chart of the day, and by Gaffa, which keeps
// its own copy as js/chart.js. Colours come from the page through --ch-line, --ch-line-2, --ch-ink, --ch-soft,
// --ch-grid and --ch-paper (chart-draw.css). Every point drawn is a real figure; nothing is smoothed or filled in.
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const s = (tag, o = {}, text) => { const e = document.createElementNS(NS, tag); for (const k in o) if (o[k] != null) e.setAttribute(k, o[k]); if (text != null) e.textContent = text; return e; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const n = (v, d) => v.toLocaleString('en-AU', { minimumFractionDigits: d, maximumFractionDigits: d }), minus = t => t.replace(/^-/, '\u2212');
  const long = {
    percent: v => n(v, 1) + '%', percent2: v => n(v, 2) + '%', percent0: v => n(v, 0) + '%', index: v => n(v, 1), points: v => n(v, 2) + ' points', hours: v => n(v, 1) + ' hours',
    thousand: v => n(v, v < 100 ? 1 : 0) + ' thousand', million: v => n(v, v < 100 ? 1 : 0) + ' million', million2: v => n(v, v < 10 ? 2 : 1) + ' million', billion: v => '$' + n(v, 1) + ' billion', usd: v => 'US$' + n(v, 2)
  };
  const short = { percent: v => v + '%', percent2: v => v + '%', percent0: v => n(v, 0) + '%', index: v => n(v, 0), points: v => String(v), hours: v => String(v), thousand: v => v ? n(v, 0) + 'k' : '0', million: v => v ? v + 'm' : '0', million2: v => v ? v + 'm' : '0', billion: v => v ? '$' + v + 'b' : '0', usd: v => '$' + v };
  const show = (unit, v) => minus((long[unit] || String)(v));
  const T = iso => Date.parse(iso + 'T00:00:00Z'), D = (iso, o) => new Date(T(iso)).toLocaleDateString('en-AU', { ...o, timeZone: 'UTC' });
  const when = (every, iso) => every === 'change' || every === 'day' ? D(iso, { day: 'numeric', month: 'long', year: 'numeric' }) : every === 'quarter' ? D(iso, { month: 'long' }) + ' quarter ' + iso.slice(0, 4) : D(iso, { month: 'long', year: 'numeric' });
  const latest = c => c.lines.length > 1 && c.kind === 'bars' ? null : c.lines[0].points.at(-1);
  const since = c => (c.every === 'change' ? 'Since ' : '') + when(c.every, c.lines[0].points.at(-1)[0]);
  function ticks(lo, hi, want) {
    const raw = (hi - lo) / want || 1, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map(m => m * p).find(m => m >= raw) || raw, out = [];
    for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-6; v += step) out.push(+v.toFixed(6));
    return out;
  }
  let count = 0;

  // Small bars that lie on their side: the newest figure for each group, biggest first.
  function bars(box, c) {
    const rows = c.lines.map(l => [l.name, l.points.at(-1)[1]]).sort((a, b) => b[1] - a[1]), most = Math.max(...rows.map(r => Math.abs(r[1]))) || 1, list = el('ul', 'ch-bars');
    rows.forEach(([name, v], i) => { const li = el('li'), track = el('i'), fill = el('b'); fill.style.width = Math.max(1, Math.abs(v) / most * 100) + '%'; fill.style.animationDelay = i * 35 + 'ms'; if (v < 0) fill.className = 'neg'; track.append(fill); li.append(el('span', null, name), track, el('em', null, show(c.unit, v))); list.append(li); });
    box.replaceChildren(list); box.classList.add('ch-in'); return { range() {}, destroy() {} };
  }

  // o: height, text (size of the lettering in pixels), from (first date shown), marks, live (follow a finger or the mouse), onpoint(rows or null), small
  function draw(box, c, o = {}) {
    box.classList.add('ch');
    if (c.kind === 'bars') return bars(box, c);
    const K = (o.text || 12) / 12, id = 'ch' + (++count), two = c.lines.length > 1, step = c.kind === 'step', now = T(new Date().toISOString().slice(0, 10)); let from = o.from || '', width = 0, seen = still() || o.small, geo = null, at = -1;
    const lines = () => c.lines.map(l => {
      let p = l.points; if (from) { const i = p.findIndex(q => q[0] >= from); p = i < 0 ? p.slice(-2) : step && i > 0 && p[i][0] > from ? [[from, p[i - 1][1]], ...p.slice(i)] : p.slice(i); }
      return { ...l, p: p.map(q => [T(q[0]), q[1], q[0]]) };
    });
    function paint() {
      width = Math.round(box.clientWidth); if (width < 40) return;
      const H = o.height || 220, L = lines(), all = L.flatMap(l => l.p.map(p => p[1])), svg = s('svg', { viewBox: `0 0 ${width} ${H}`, width, height: H, role: 'img', style: '--ch-k:' + K, 'aria-label': label(L), tabindex: o.live ? 0 : null });
      let lo = Math.min(...all), hi = Math.max(...all); const zero = !o.small && (lo < 0 || lo / (hi || 1) < .45 || ['million', 'million2', 'billion', 'usd'].includes(c.unit));
      if (zero) { lo = Math.min(0, lo); hi = Math.max(0, hi); }
      const pad = (hi - lo || 1) * (o.small ? .06 : .1); hi += pad; if (lo < 0 || !zero) lo -= pad;
      const x0 = Math.min(...L.map(l => l.p[0][0])), xLast = Math.max(...L.map(l => l.p.at(-1)[0])), x1 = step ? Math.max(xLast, now) : xLast;
      const m = o.small ? { l: 1, r: 5, t: 5, b: 3 } : { l: 0, r: 10, t: o.marks?.length ? 30 * K : 12 * K, b: 24 * K }, X = t => m.l + (width - m.l - m.r) * (t - x0) / (x1 - x0 || 1), Y = v => m.t + (H - m.t - m.b) * (1 - (v - lo) / (hi - lo || 1));
      const path = l => l.p.map((p, i) => { const x = X(p[0]).toFixed(1), y = Y(p[1]).toFixed(1); return i ? (step ? 'H' + x + 'V' + y : 'L' + x + ' ' + y) : 'M' + x + ' ' + y; }).join('') + (step ? 'H' + X(x1).toFixed(1) : '');
      const defs = s('defs'), grad = s('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }); grad.append(s('stop', { offset: 0, class: 'ch-g1' }), s('stop', { offset: 1, class: 'ch-g2' })); defs.append(grad); svg.append(defs);
      if (!o.small) {
        const grid = s('g', { class: 'ch-grid' });
        for (const v of ticks(lo, hi, H < 190 ? 3 : 4)) { const y = Y(v); if (y < m.t - 12 * K || y > H - m.b + 1) continue; grid.append(s('path', { d: `M0 ${y.toFixed(1)}H${width}`, class: v === 0 ? 'zero' : null }), s('text', { x: 0, y: (y - 5).toFixed(1) }, minus((short[c.unit] || String)(v)))); }
        const y0 = new Date(x0).getUTCFullYear(), y1 = new Date(x1).getUTCFullYear(), span = y1 - y0, room = Math.max(2, Math.floor(width / (78 * K))), every = [1, 2, 5, 10, 20, 25, 50].find(k => span / k <= room) || 50; let free = -99;
        for (let y = Math.ceil(y0 / every) * every; y <= y1; y += every) { const x = X(Date.UTC(y, 0, 1)); if (x < 16 * K || x > width - 16 * K || x < free) continue; free = x + 44 * K; grid.append(s('text', { x: x.toFixed(1), y: H - 6 * K, class: 'year' }, String(y))); }
        svg.append(grid);
      }
      L.forEach((l, i) => {
        const d = path(l), end = l.p.at(-1), ex = step ? X(x1) : X(end[0]);
        if (!two) { const base = Y(Math.max(lo, Math.min(0, hi))).toFixed(1), floor = lo < 0 ? base : H - m.b; svg.append(s('path', { d: `${d}V${floor}H${X(l.p[0][0]).toFixed(1)}Z`, class: 'ch-area', fill: `url(#${id})` })); }
        svg.append(s('path', { d, class: 'ch-line l' + i, pathLength: 1 }), s('circle', { cx: ex.toFixed(1), cy: Y(end[1]).toFixed(1), r: o.small ? 2.6 : 4, class: 'ch-end l' + i }));
      });
      // The points the fun fact talks about. Labels step out of each other's way, and never leave the picture.
      const taken = [];
      for (const k of o.marks || []) {
        const i = L.findIndex(l => l.id === k.line), p = L[i]?.p.find(q => q[2] === k.date); if (!p) continue;
        const x = X(p[0]), y = Y(p[1]), w = (k.label.length * 7.1 + 18) * K, g = s('g', { class: 'ch-mark l' + i }), lx = Math.max(w / 2 + 1, Math.min(width - w / 2 - 1, x)); let ly = y - 24 * K;
        const hit = v => v < 12 * K || v > H - m.b - 12 * K || taken.some(t => Math.abs(t[0] - lx) < (t[2] + w) / 2 + 4 && Math.abs(t[1] - v) < 25 * K);
        for (const v of [-24, 24, -50, 50, -76, 76].map(d => y + d * K)) if (!hit(v)) { ly = v; break; } ly = Math.max(12 * K, Math.min(H - m.b - 12 * K, ly));
        taken.push([lx, ly, w]);
        g.append(s('path', { d: `M${x.toFixed(1)} ${(y + (ly < y ? -6 : 6)).toFixed(1)}V${(ly + (ly < y ? 11 : -11) * K).toFixed(1)}` }), s('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 5.5 }), s('rect', { x: (lx - w / 2).toFixed(1), y: (ly - 11 * K).toFixed(1), width: w.toFixed(1), height: 22 * K, rx: 11 * K }), s('text', { x: lx.toFixed(1), y: (ly + 4.3 * K).toFixed(1) }, k.label)); svg.append(g);
      }
      const hair = s('g', { class: 'ch-hair', visibility: 'hidden' }); hair.append(s('path')); L.forEach((l, i) => hair.append(s('circle', { r: 5, class: 'l' + i }))); svg.append(hair);
      const had = box.querySelector('svg') === document.activeElement; box.querySelector('svg')?.remove(); box.prepend(svg); if (had) svg.focus({ preventScroll: true });
      geo = { L, X, Y, H, m, hair, svg, x0, x1 }; box.classList.toggle('ch-in', seen); if (o.live) follow(svg);
    }
    const label = L => c.title + '. ' + L.map(l => `${two ? l.name + ': f' : 'F'}rom ${show(c.unit, l.p[0][1])} (${when(c.every, l.p[0][2])}) to ${show(c.unit, l.p.at(-1)[1])} (${when(c.every, l.p.at(-1)[2])}).`).join(' ');
    function point(i) {
      const { L, X, Y, H, m, hair } = geo, a = L[0].p; at = i = Math.max(0, Math.min(a.length - 1, i)); const p = a[i], x = X(p[0]);
      hair.setAttribute('visibility', 'visible'); hair.firstChild.setAttribute('d', `M${x.toFixed(1)} ${m.t - 8}V${H - m.b}`);
      const rows = L.map((l, k) => { const q = k ? l.p.find(v => v[2] === p[2]) : p, dot = hair.children[k + 1]; dot.setAttribute('visibility', q ? 'inherit' : 'hidden'); if (q) { dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', Y(q[1]).toFixed(1)); } return q && { name: l.name, value: show(c.unit, q[1]), i: k }; }).filter(Boolean);
      o.onpoint?.({ when: when(c.every, p[2]), rows });
    }
    const leave = () => { at = -1; geo?.hair.setAttribute('visibility', 'hidden'); o.onpoint?.(null); };
    function follow(svg) {
      const go = e => { const { L, X, x0, x1 } = geo, r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * width / r.width, a = L[0].p; let i = 0; if (step) { a.forEach((p, k) => { if (X(p[0]) <= x) i = k; }); } else { let best = 1e9; a.forEach((p, k) => { const g = Math.abs(X(p[0]) - x); if (g < best) { best = g; i = k; } }); } point(i); };
      svg.addEventListener('pointerdown', go); svg.addEventListener('pointermove', go); svg.addEventListener('pointerleave', leave); svg.addEventListener('pointercancel', leave); svg.addEventListener('blur', leave);
      svg.addEventListener('keydown', e => { const k = { ArrowLeft: -1, j: -1, J: -1, ArrowRight: 1, l: 1, L: 1 }[e.key], last = geo.L[0].p.length - 1; if (k) { e.preventDefault(); e.stopPropagation(); point(at < 0 ? last : at + k); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); point(e.key === 'Home' ? 0 : last); } else if (e.key === 'Escape' && at >= 0) { e.stopPropagation(); e.preventDefault(); leave(); } });
    }
    const size = new ResizeObserver(() => { if (Math.round(box.clientWidth) !== width) paint(); }), eye = new IntersectionObserver(v => { if (v.some(e => e.isIntersecting)) { seen = true; box.classList.add('ch-in'); eye.disconnect(); } }, { threshold: .25 });
    paint(); size.observe(box); if (!seen) eye.observe(box); else box.classList.add('ch-in');
    return { range(f) { from = f; seen = true; leave(); paint(); }, destroy() { size.disconnect(); eye.disconnect(); } };
  }

  // The chart of the day for a date. If the planned days have run out, the plan goes round again.
  function today(file, iso) {
    const days = (file?.days || []).filter(d => d.title && d.fact && file.charts?.[d.chart]?.lines?.every(l => l.points?.length)); if (!days.length) return null;
    const hit = days.find(d => d.date === iso), turn = Math.round((T(iso) - T(days[0].date)) / 864e5), d = hit || days[((turn % days.length) + days.length) % days.length];
    return { ...d, story: hit?.story || null, c: { id: d.chart, ...file.charts[d.chart] } };
  }
  globalThis.lullChart = { draw, show, when, since, latest, today };
})();
