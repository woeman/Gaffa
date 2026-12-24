// The chart of the day: one picture and one surprising true thing about it. Lull works both out each morning from public
// figures and publishes them, and Gaffa only reads them. js/chart.js does the drawing and is a copy of Lull's chart-draw.js.
'use strict';
const DayChart = (() => {
  const trial = new URLSearchParams(location.search).get('sample') === 'news', FILE = (trial ? 'tools/sample-news/' : 'https://woeman.github.io/lull/') + 'data/daily/chart-of-the-day.json', SAVED = 'gaffa-chart-v1', C = lullChart;
  let file = null, busy = null, at = 0;
  const text = (x, n) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, n) : '', isDay = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && !isNaN(Date.parse(x));
  const https = x => { try { const u = new URL(x); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
  // Everything fetched is treated as plain text and plain numbers. A chart or a day with a piece missing is left out.
  function read(j) {
    const charts = {}, days = [];
    for (const [id, c] of Object.entries(j?.charts || {})) {
      const lines = (Array.isArray(c?.lines) ? c.lines : []).slice(0, 14).map(l => ({ id: text(l?.id, 40), name: text(l?.name, 60), points: (Array.isArray(l?.points) ? l.points : []).slice(0, 600).filter(p => isDay(p?.[0]) && Number.isFinite(p[1])) }));
      const x = { title: text(c?.title, 90), kind: ['bars', 'step'].includes(c?.kind) ? c.kind : 'line', unit: text(c?.unit, 20), every: text(c?.every, 20), shows: text(c?.shows, 500), matters: text(c?.matters, 500), source: text(c?.source, 160), link: https(c?.link), lines };
      if (x.title && lines.length && lines.every(l => l.points.length)) charts[id] = x;
    }
    for (const d of (Array.isArray(j?.days) ? j.days : [])) if (isDay(d?.date) && text(d.title, 120) && text(d.fact, 500) && Object.hasOwn(charts, d.chart)) days.push({ date: d.date, chart: d.chart, title: text(d.title, 120), fact: text(d.fact, 500), story: text(d.story?.title, 200) ? { title: text(d.story.title, 200) } : null, marks: (Array.isArray(d.marks) ? d.marks : []).slice(0, 4).map(m => ({ line: text(m?.line, 40), date: text(m?.date, 10), label: text(m?.label, 40) })) });
    return days.length ? { charts, days } : null;
  }
  try { if (!trial) file = read(JSON.parse(localStorage.getItem(SAVED))); } catch {}
  function load() {
    return busy || (busy = (async () => {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 9000), was = JSON.stringify(today()?.id && [today().id, today().title, today().story]);
      try { const r = await fetch(FILE, { cache: 'no-cache', signal: c.signal, credentials: 'omit' }), j = r.ok ? read(await r.json()) : null; if (j) { file = j; if (!trial) try { localStorage.setItem(SAVED, JSON.stringify(j)); } catch {} } } catch {} finally { clearTimeout(t); busy = null; at = Date.now(); }
      if (JSON.stringify(today()?.id && [today().id, today().title, today().story]) !== was) { Front.redraw(); if (here() === 'chart') route(true); }
    })());
  }
  const iso = () => { const d = now(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function today() { const d = C.today(file, iso()); return d && { ...d, id: d.date + d.chart }; }
  const wanted = () => has('facts') || has('markets');

  function body(d) {
    const c = d.c, plot = h('div', { class: 'plot' }), many = c.lines.length > 1 && c.kind !== 'bars', key = () => many ? c.lines.map((l, i) => h('span', { class: 'k' + i }, l.name)) : h('span', { class: 'tip' }, 'Slide along the line to read any date'), says = h('p', { class: 'chkey', 'aria-live': 'polite' }, key());
    const el = h('article', { class: 'daychart' }, h('p', { class: 'kick' }, 'Chart of the day'), h('h2', {}, d.title), h('p', { class: 'sum' }, d.fact), d.story && h('p', { class: 'tie' }, h('b', {}, 'In today\'s news: '), d.story.title), h('figure', { class: 'chbox' }, c.kind === 'bars' ? null : says, plot),
      h('div', { class: 'row' }, Voice.button([d.title, d.fact, c.shows, c.matters].map(t => /[.!?]$/.test(t) ? t : t + '.').join(' '))),
      h('details', {}, h('summary', { class: 'fold' }, h('h4', {}, 'What it means')), h('p', {}, c.shows), h('p', {}, c.matters)),
      h('p', { class: 'by fine' }, 'Figures: ', c.link ? h('a', { href: c.link, target: '_blank', rel: 'noopener' }, c.source) : c.source, ', ' + C.when(c.every, c.lines[0].points.at(-1)[0]) + '.'));
    // It is drawn once it is on the page, when its width and the text size are known.
    requestAnimationFrame(() => { if (!plot.isConnected) return; const px = parseFloat(getComputedStyle(document.documentElement).fontSize); C.draw(plot, c, { height: Math.round(Math.max(200, Math.min(270, innerHeight * .29))), text: px * .76, marks: d.marks, live: true, onpoint: p => into(says, p ? [h('b', {}, p.when), p.rows.map(r => h('span', { class: 'k' + r.i }, p.rows.length > 1 ? r.name + ' ' + r.value : r.value))] : key()) }); });
    return el;
  }
  function card() { const d = wanted() && today(); return d ? () => body(d) : null; }
  function view() { const d = today(); return page('Chart of the day', null, d ? body(d) : h('p', {}, busy ? 'Fetching the chart…' : 'The chart could not be reached just now. It will be back when there is a connection.')); }
  setTimeout(load); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - at > 20 * 6e4) load(); }); addEventListener('online', load);
  return { card, view, wanted, forget() { try { localStorage.removeItem(SAVED); } catch {} } };
})();
