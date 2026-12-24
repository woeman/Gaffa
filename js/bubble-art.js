// Bubble Gauge drawings, shared by Lull and Gaffa: the balloon lettering, the dials and the plain-words taps.
// The same file sits in both repositories. No fonts and no pictures: every letter is a thick rounded line.
globalThis.BubbleArt = (() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const s = (tag, at, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at || {})) if (v != null) e.setAttribute(k, v); e.append(...kids.filter(Boolean)); return e; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // Each letter is the line down its middle and its width. The baseline is at 90, capitals start at 20.
  const LETTER = {
    B: [38, 'M0 20V90H20A18 18 0 0 0 20 54H0H16A17 17 0 0 0 16 20Z'], u: [34, 'M0 46V70A17 20 0 0 0 34 70V46V90'], b: [36, 'M0 20V90V68A18 22 0 1 1 36 68A18 22 0 1 1 0 68'], l: [0, 'M0 20V90'],
    e: [34, 'M1 68H34A17 22 0 1 0 28 84'], G: [48, 'M42 32A24 35 0 1 0 48 58H29'], a: [36, 'M36 46V90V68A18 22 0 1 0 0 68A18 22 0 1 0 36 68'], g: [36, 'M36 68A18 22 0 1 0 0 68A18 22 0 1 0 36 68V46V96A18 17 0 0 1 4 104']
  };
  const FILM = [['#eafaff', '#6fc7f2', '#4a8fe0'], ['#f6efff', '#b79cf5', '#8a6be0'], ['#fff0f6', '#ff9cc6', '#ea5f9b'], ['#fff6e6', '#ffc27a', '#f28f3f'], ['#ecfff6', '#7fe0b8', '#37b08a']];
  let made = 0;

  // "Bubble Gauge" as a row of balloons. A tap pops them and they fill up again.
  function title() {
    const id = 'bg' + ++made, defs = s('defs'), row = s('g');
    FILM.forEach((c, i) => defs.append(s('linearGradient', { id: id + i, gradientUnits: 'userSpaceOnUse', x1: 0, y1: 12, x2: 14, y2: 108 }, s('stop', { offset: 0, 'stop-color': c[0] }), s('stop', { offset: .4, 'stop-color': c[1] }), s('stop', { offset: 1, 'stop-color': c[2] }))));
    let x = 20, n = 0;
    for (const word of ['Bubble', 'Gauge']) {
      for (const ch of word) {
        const [w, d] = LETTER[ch], lift = [0, 3, -2, 2, -3][n % 5], line = (width, stroke, more) => s('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...more });
        row.append(s('g', { transform: `translate(${x} ${lift})` }, s('g', { class: 'bb-l', style: `--n:${n}` },
          line(31, '#1c2850'), line(23, `url(#${id}${n % 5})`), line(9, '#fff', { transform: 'translate(-3.5 -4.5)', opacity: .32 }), line(5, '#fff', { transform: 'translate(-5 -5.5)', opacity: .95, 'stroke-dasharray': '9 7 1 900', 'stroke-dashoffset': -5 }))));
        x += w + 27; n++;
      }
      x += 16;
    }
    const W = x - 16, drops = [[8, 14, 5], [W * .53, 16, 6], [W * .505, 34, 3.2], [W - 8, 26, 4.5], [W * .31, 8, 3.4], [W * .77, 10, 4]].map(([cx, cy, r], i) => s('g', { class: 'bb-d', style: `--n:${i}` }, s('circle', { cx, cy, r, fill: `url(#${id}${i % 5})`, 'fill-opacity': .55, stroke: '#1c2850', 'stroke-width': 1.6 }), s('circle', { cx: cx - r * .35, cy: cy - r * .35, r: r * .25, fill: '#fff' })));
    const svg = s('svg', { viewBox: `0 -4 ${W.toFixed(0)} 128`, class: 'bb-svg', 'aria-hidden': 'true' }, defs, ...drops, row);
    const b = el('button', 'bb-title'); b.type = 'button'; b.setAttribute('aria-label', 'Bubble Gauge. Tap to pop the letters.'); b.append(svg);
    let timer = 0;
    b.addEventListener('click', () => { if (still()) return; clearTimeout(timer); b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); timer = setTimeout(() => b.classList.remove('is-pop'), 2200); });
    return b;
  }

  const HUE = { green: '#3f9f6e', amber: '#e2a22e', red: '#d4513f', none: '#8b93a3' }, TURN = { green: -60, amber: 0, red: 60 };
  // A half dial with three parts and a needle. With no reading there is no needle and no colour.
  function dial(colour) {
    const arc = (a, b) => { const p = t => [50 + 38 * Math.sin(t * Math.PI / 180), 50 - 38 * Math.cos(t * Math.PI / 180)].map(v => v.toFixed(2)).join(' '); return `M${p(a)}A38 38 0 0 1 ${p(b)}`; };
    const part = (c, a, b) => s('path', { d: arc(a, b), fill: 'none', stroke: colour === 'none' ? HUE.none : HUE[c], 'stroke-width': colour === c ? 15 : 9, opacity: colour === c ? 1 : .38 });
    return s('svg', { viewBox: '0 0 100 62', class: 'bb-dial', 'aria-hidden': 'true' }, part('green', -87, -33), part('amber', -27, 27), part('red', 33, 87),
      colour in TURN ? s('g', { class: 'bb-needle', style: `--turn:${TURN[colour]}deg` }, s('path', { d: 'M46.6 50 50 17 53.4 50Z', fill: 'currentColor' })) : null, s('circle', { cx: 50, cy: 50, r: 6.5, fill: 'currentColor' }));
  }

  // Text with its money words underlined. A tap opens the plain meaning under the paragraph.
  // Names given in "bold" stand out, so the day's economists are easy to spot.
  function plain(text, terms, seen = new Set(), bold = []) {
    const p = el('p'), box = el('div', 'bb-text'), hits = [];
    for (const t of terms || []) { if (seen.has(t.term)) continue; let m; try { m = new RegExp(t.match, 'i').exec(text); } catch { continue; } if (!m) continue; const a = m.index, b = a + m[0].length; if (hits.some(h => a < h.b && b > h.a)) continue; hits.push({ a, b, t }); seen.add(t.term); }
    for (const name of bold) { const a = text.indexOf(name), b = a + name.length; if (a >= 0 && !hits.some(h => a < h.b && b > h.a)) hits.push({ a, b }); }
    hits.sort((x, y) => x.a - y.a); let at = 0, open = null; const note = el('p', 'bb-note'); note.hidden = true; note.setAttribute('role', 'status');
    for (const { a, b, t } of hits) {
      p.append(text.slice(at, a)); at = b; if (!t) { p.append(el('strong', '', text.slice(a, b))); continue; } const w = el('button', 'bb-term', text.slice(a, b)); w.type = 'button'; w.setAttribute('aria-expanded', 'false'); w.setAttribute('aria-label', text.slice(a, b) + ', what this means');
      w.addEventListener('click', () => { const same = open === w; open?.setAttribute('aria-expanded', 'false'); open = same ? null : w; note.hidden = same; if (!same) { w.setAttribute('aria-expanded', 'true'); note.replaceChildren(el('b', '', t.term + '. '), t.means); } });
      p.append(w);
    }
    p.append(text.slice(at)); box.append(p, note); return box;
  }

  /* Reading the file. Everything in it is shown as plain text, and links must be https. */
  const str = (x, max = 900) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, max) : '', list = x => Array.isArray(x) ? x : [];
  const https = x => { try { const u = new URL(x); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
  function read(f) {
    if (f?.v !== 1 || !/^\d{4}-\d\d-\d\d$/.test(f.dateISO || '')) return null;
    const src = a => list(a).map(x => ({ name: str(x?.name, 90), link: https(x?.link) })).filter(x => x.name && x.link);
    const side = a => ({ q: str(a?.q, 80), rule: str(a?.rule, 260), yes: typeof a?.yes === 'boolean' ? a.yes : null, say: str(a?.say), why: str(a?.why, 260), when: str(a?.when, 120), sources: src(a?.sources) });
    const gauges = list(f.gauges).slice(0, 5).map(g => {
      const puffed = side(g.puffed), leak = side(g.leak), sure = [puffed, leak].every(a => a.yes !== null && a.say && a.sources.length), colour = sure && g.colour in TURN ? g.colour : 'none';
      return { id: str(g.id, 20), name: str(g.name, 40), about: str(g.about, 160), colour, label: colour === 'none' ? 'No reading' : str(g.label, 20), text: str(g.today?.text), puffed, leak, other: g.other && https(g.other.link) ? { say: str(g.other.say), when: str(g.other.when, 120), name: str(g.other.name, 90), link: https(g.other.link) } : null, word: { term: str(g.word?.term, 40), means: str(g.word?.means, 400) }, past: src(g.past ? [g.past] : [])[0] || null, links: list(g.links).map(l => ({ kind: l?.kind === 'market' ? 'market' : 'story', id: str(l?.id, 20), title: str(l?.title, 200) })).filter(l => l.id && l.title) };
    }).filter(g => g.name && g.text);
    if (gauges.length !== 5 || !str(f.takeaway?.text)) return null;
    return { iso: f.dateISO, stage: str(f.stage, 20), name: str(f.name, 60), line: str(f.line, 200), next: str(f.next, 300), counts: { puffed: +f.counts?.puffed || 0, leaking: +f.counts?.leaking || 0 }, track: list(f.track).slice(0, 6).map(t => ({ id: str(t?.id, 20), name: str(t?.name, 30), means: str(t?.means, 200) })), gauges, takeaway: str(f.takeaway.text, 1200), economists: list(f.economists).slice(0, 5).map(e => ({ name: str(e?.name, 60), years: str(e?.years, 40), says: str(e?.says, 400), link: https(e?.link) })).filter(e => e.name), terms: list(f.terms).slice(0, 30).map(t => ({ term: str(t?.term, 50), match: str(t?.match, 120), means: str(t?.means, 400) })).filter(t => t.term && t.match && t.means), changed: list(f.changed).map(c => str(c, 160)).filter(Boolean) };
  }
  return { title, dial, plain, read, HUE };
})();
