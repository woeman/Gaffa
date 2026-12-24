// The morning's news. A job in the Lull repository writes these files each day and Gaffa only reads them, so there is no key here.
// Two shapes are understood: one story in a file (the first version) and a "stories" list of up to four, with market numbers beside it.
// Everything fetched is treated as plain text. Links must be https, and pictures must come from Lull's own drawings.
'use strict';
const Front = (() => {
  const trial = new URLSearchParams(location.search).get('sample') === 'news'; // index.html?sample=news shows four stories kept in tools/
  const BASE = trial ? 'tools/sample-news/' : 'https://woeman.github.io/lull/', DIR = BASE + 'data/daily/', SAVED = 'gaffa-news-v1';
  const LABEL = { markets: 'Markets', politics: 'Politics', tech: 'Technology', insurance: 'Insurance' };
  const st = { day: null, nums: null, comic: null, state: 'loading', at: 0 }; // state: loading, live (the files were read) or offline
  const views = new Set();

  /* Reading the files */
  const words = (x, max = 700) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, max) : '';
  const https = x => { try { const u = new URL(x); return u.protocol === 'https:' ? u.href : null; } catch { return null; } };
  const isDay = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && !isNaN(Date.parse(x));
  const list = x => Array.isArray(x) ? x : [];
  const SAD = /\b(dies|died|dead|deaths?|deadly|dying|kill(s|ed|ing)?|fatal(ly|ity|ities)?|injur(y|ies|ed)|bod(y|ies) found|murder(s|ed)?|suicide|homeless|evacuat\w+|missing (person|people|man|woman|child))\b/i;
  // A new drawing is made for its story, so it may run with an evacuation, but never with a death or an injury. The old engravings run with neither.
  const HURT = new RegExp(SAD.source.replace('evacuat\\w+|', ''), 'i'), ART = /^data\/daily\/art\/[\w-]+\.(webp|jpg|png)$/, isNew = file => /\/\d{4}-\d\d-\d\d-[\w-]+\.\w+$/.test(file);
  // Lull's eight lenses: ways of reading the same story. Some stories have none.
  const LENS = { spectrum: ['Spectrum', 'How it looks from the political left through to the right'], prism: ['Prism', 'How seven famous economists might see it'], ethos: ['Ethos', 'The rights and wrongs of it'], signal: ['Signal', 'What changed, and who feels it next'], macro: ['Macro', 'The wider economy'], geopol: ['Geopol', 'Who has power here, and what they want'], game: ['Game', 'What happens if each side cooperates, or does not'], behav: ['Behav', 'The habits of mind at work'] };
  const WHO = { Smith: 'Adam Smith', Marx: 'Karl Marx', Keynes: 'John Maynard Keynes', Hayek: 'Friedrich Hayek', Friedman: 'Milton Friedman', North: 'Douglass North', Buchanan: 'James Buchanan' };
  // When a lens has nothing to add, Lull says so in one set line. That line is left out here, and a lens with nothing else goes with it.
  const QUIET = /^this story doesn.t say much through this lens\.?$/i, heard = (x, max) => { const t = words(x, max); return QUIET.test(t) ? '' : t; };
  function readLenses(s) {
    const fw = s.frameworks && typeof s.frameworks === 'object' ? s.frameworks : {}, all = Object.keys(LENS).map(id => {
      const p = fw[id]?.positions, views = p && typeof p === 'object' ? Object.entries(p).slice(0, 8).map(([k, v]) => [words(k, 40), heard(Array.isArray(v) ? v.filter(x => typeof x === 'string').join(' ') : v, 1500)]).filter(x => x[0] && x[1]) : [];
      return { id, sum: heard(fw[id]?.summary, 600), views, misses: heard(fw[id]?.misses, 600) }; }).filter(x => x.views.length || x.sum || x.misses);
    const sp = s.spotlight, id = words(sp?.lens, 20).toLowerCase(), text = heard(Array.isArray(sp?.text) ? sp.text.join(' ') : sp?.text, 900);
    return { all, spot: Object.hasOwn(LENS, id) && text ? { id, who: words(sp.position, 40), text, fits: words(sp.fits, 400) } : null };
  }
  function readStory(s, first) {
    if (!s || typeof s !== 'object') return null;
    const title = words(s.title, 200), summary = words(s.summary); if (!title || !summary) return null;
    const why = words(s.why) || words(s.reason), topic = words(s.topic, 60), take = words(s.takeaway, 1500), from = words(s.source, 80) || 'Source not given';
    let long = list(s.long?.paragraphs).slice(0, 14).map(p => ({ heading: words(p?.heading, 90), text: words(p?.text, 3000) })).filter(p => p.text);
    if (!long.length && take && take !== why && take !== summary) long = [{ heading: '', text: take }];
    const src = list(s.long?.sources).map(x => [words(x?.name, 80), https(x?.link)]).filter(x => x[0] && x[1]).slice(0, 5), link = https(s.link);
    const all = title + ' ' + summary + ' ' + why, sad = SAD.test(all), a = s.art, art = a && ART.test(a.file) && !(isNew(a.file) ? HURT : SAD).test(all) ? { file: a.file, alt: words(a.alt, 300), w: +a.width || 900, h: +a.height || 507 } : null;
    return { id: LABEL[s.id] ? s.id : '', topic: LABEL[topic.toLowerCase()] || (topic ? topic[0].toUpperCase() + topic.slice(1) : LABEL[s.id] || 'News'), title, summary, why, from, link, long, src: src.length ? src : link ? [[from, link]] : [], art, sad, lens: readLenses(s), lead: s.lead === true || !!first };
  }
  // The day's comic: three pictures and a line for each. A comic with a piece missing, or about a sad story, is left out.
  function readComic(d, stories) {
    const c = d.comic, panels = list(c?.panels).map(p => ({ file: ART.test(p?.file) ? p.file : '', alt: words(p?.alt, 400), who: words(p?.who, 60), says: words(p?.says, 200) }));
    if (panels.length !== 3 || panels.some(p => !p.file || !p.says) || stories.some(s => s.id && s.id === c.story && s.sad)) return null;
    return { iso: d.dateISO, title: words(c.title, 90) || 'The Gaffer', panels };
  }
  function readDay(d) {
    if (!d || !isDay(d.dateISO)) return null;
    const many = list(d.stories).map(s => readStory(s)).filter(Boolean).slice(0, 6), stories = many.length ? many.sort((a, b) => b.lead - a.lead) : [readStory(d, true)].filter(Boolean);
    const w = d.watch && words(d.watch.text) && isDay(d.watch.date) ? { text: words(d.watch.text).replace(/\b\d{4}-\d\d-\d\d\b/g, x => isDay(x) ? short(x) : x), date: d.watch.date, from: words(d.watch.source, 80), link: https(d.watch.link) } : null;
    return stories.length ? { iso: d.dateISO, stories, watch: w, comic: readComic(d, stories) } : null;
  }
  const num = v => typeof v === 'number' && isFinite(v) ? v : null;
  function readNumbers(m) {
    const a = list(m?.items).filter(i => i && typeof i.value === 'number' && isFinite(i.value) && isDay(i.asOf) && words(i.name)).slice(0, 8).map(i => ({ id: words(i.id, 20), name: words(i.name, 60), value: i.value, unit: words(i.unit, 60), asOf: i.asOf, change: isFinite(i.change) ? i.change : null, pct: typeof i.changePct === 'number' && isFinite(i.changePct) ? i.changePct : null, meaning: words(i.meaning), why: words(i.why), from: words(i.source, 120), link: https(i.link), year: list(i.year).slice(-60).map(p => typeof p === 'number' ? p : p?.value).filter(v => typeof v === 'number' && isFinite(v)), avg: num(i.yearAverage), low: num(i.yearLow), high: num(i.yearHigh) }));
    return a.length ? a : null;
  }
  async function get(file) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
    try { const r = await fetch(DIR + file, { cache: 'no-cache', signal: c.signal, credentials: 'omit' }); if (!r.ok) throw new Error(file + ' ' + r.status); return await r.json(); } finally { clearTimeout(t); }
  }
  // The newest day in the list that can be read. If the list is empty this gives null, and the saved copy stays.
  async function newest() {
    const days = list((await get('index.json'))?.days).map(d => d?.dateISO).filter(isDay).sort().reverse(); let bad = null;
    for (const d of days.slice(0, 3)) try { const x = readDay(await get(d + '.json')); if (x) { if (!x.comic && !st.comic) older(days.filter(o => o < d).slice(0, 5)); return x; } } catch (e) { bad = e; }
    if (bad) throw bad; return null;
  }
  // With no comic today, the Comics page can still show the last one.
  async function older(days) {
    for (const d of days) try { const c = readDay(await get(d + '.json'))?.comic; if (c) { st.comic ||= c; keep(); redraw(); return; } } catch {}
  }
  const keep = () => { if (!trial) try { localStorage.setItem(SAVED, JSON.stringify({ v: 1, day: st.day, nums: st.nums, comic: st.comic })); } catch {} };
  let busy = null;
  function load() {
    return busy || (busy = (async () => {
      const before = JSON.stringify([st.day, st.nums, st.state]);
      const [d, m] = await Promise.all([newest().catch(() => new Promise(r => setTimeout(r, 2000)).then(newest)).then(x => ({ x }), () => null), get('markets.json').then(readNumbers).catch(() => null)]);
      if (d?.x) { st.day = d.x; st.comic = d.x.comic || st.comic; } if (m) st.nums = m; st.state = d ? 'live' : 'offline'; st.at = Date.now(); busy = null;
      if (d?.x || m) keep();
      if (JSON.stringify([st.day, st.nums, st.state]) !== before) redraw();
    })());
  }
  function redraw() { for (const v of [...views]) if (v.el.isConnected) v.draw(); else views.delete(v); }
  function live(el, draw) { for (const v of [...views]) if (!v.el.isConnected) views.delete(v); views.add({ el, draw }); draw(); return el; }
  if (!trial) try { const s = JSON.parse(localStorage.getItem(SAVED)); if (s?.v === 1 && isDay(s.day?.iso) && s.day.stories?.length) st.day = s.day; if (s?.v === 1 && Array.isArray(s.nums)) st.nums = s.nums; if (s?.v === 1 && isDay(s.comic?.iso) && s.comic.panels?.length === 3) st.comic = s.comic; } catch {}
  load(); document.addEventListener('visibilitychange', () => { if (!document.hidden && (st.state === 'offline' || Date.now() - st.at > 20 * 6e4)) load(); }); addEventListener('online', load);

  /* Dates and the one line that says how fresh this is */
  const date = (iso, o = { weekday: 'long', day: 'numeric', month: 'long' }) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-AU', o); };
  const age = iso => { const [y, m, d] = iso.split('-').map(Number); return dayNum() - dayNum(new Date(y, m - 1, d)); };
  const again = () => btn('Try again', 'again', () => { st.state = 'loading'; redraw(); load(); }, 'quiet');
  function fresh() {
    const say = (t, retry) => h('div', { class: 'fresh', role: 'status' }, h('p', {}, t), retry && again());
    if (trial && st.day) return say('Sample stories, to show the page with four. They are from ' + date(st.day.iso) + '.');
    if (!st.day) return st.state === 'loading' ? say('Fetching the news…') : say((st.state === 'offline' ? 'The news could not be reached just now.' : 'The morning\'s stories are not in yet.') + ' These were looked up by hand on ' + NEWS.checked + '.', true);
    const old = age(st.day.iso), from = old > 0 ? 'These stories are from ' + date(st.day.iso) + '.' : old < 0 ? 'Stories for ' + date(st.day.iso) + '.' : 'Today\'s news.';
    if (st.state !== 'offline' && old === 0) return null; // the ordinary case: each story already carries its date
    return st.state === 'offline' ? say(from + ' The news could not be reached just now, so this is the last copy saved.', true) : old > 0 && st.state === 'live' ? say('Today\'s news is not in yet. ' + from) : say(from);
  }

  /* Pieces of the page */
  const wanted = () => { const all = st.day.stories, a = all.filter(s => s.id === 'insurance' ? has('insurance') : s.id === 'markets' ? has('markets') : true); return a.length ? a : all; };
  const by = s => h('p', { class: 'by' }, s.from + ', ' + date(st.day.iso, { day: 'numeric', month: 'long' }));
  const why = s => s.why && h('p', { class: 'why' }, s.why);
  const out = s => s.link && h('a', { class: 'btn', href: s.link, target: '_blank', rel: 'noopener' }, h('span', {}, 'Read it at ' + s.from));
  const plate = (s, small) => s.art && h('img', { class: 'plate', src: BASE + s.art.file, alt: small ? '' : s.art.alt, width: s.art.w, height: s.art.h, loading: small ? 'lazy' : null, decoding: 'async', onerror: e => (e.target.closest('figure') || e.target).remove() });
  const aloud = s => Voice.button([s.title, s.summary, s.why && 'Why it matters. ' + s.why].filter(Boolean).map(t => /[.!?]$/.test(t) ? t : t + '.').join(' '));
  // The story's main lens stands open, and a menu underneath swaps in any of the others. One view is open and the rest are a tap away, since seven at once is a very long page.
  function lenses(s) {
    const { all = [], spot = null } = s.lens || {}; if (!all.length && !spot) return null;
    const main = spot ? spot.id : all[0].id, text = h('div', { class: 'lensin', 'aria-live': 'polite' }), more = all.filter(x => x.id !== main);
    const draw = id => {
      const x = all.find(x => x.id === id);
      into(text, h('p', { class: 'kick' }, id === main ? 'The main lens' : 'Another lens'), h('h3', {}, LENS[id][0]), h('p', { class: 'by' }, LENS[id][1] + '.'),
        x ? [x.sum && h('p', { class: 'sum' }, x.sum), x.views.map(([k, v]) => h('details', { class: 'view', open: k === (id === spot?.id && x.views.some(y => y[0] === spot.who) ? spot.who : x.views[0][0]) ? '' : null }, h('summary', { class: 'fold' }, h('h4', {}, WHO[k] || k)), h('p', {}, v))), x.misses && h('p', { class: 'misses' }, h('b', {}, 'What this lens misses. '), x.misses)] : [spot.who && h('h4', {}, WHO[spot.who] || spot.who), h('p', {}, spot.text), spot.fits && h('p', { class: 'by' }, spot.fits)]);
    };
    // If the lens's name has gone off the top, come back up to it, so the new words are read from the start.
    const pick = !!more.length && h('label', { class: 'pick' }, h('span', {}, 'Look through another lens'), h('select', { onchange: e => { draw(e.target.value); const now = text.getBoundingClientRect().top; if (now < 90) scrollBy(0, now - 90); } }, h('option', { value: main }, LENS[main][0] + ' (main lens)'), more.map(x => h('option', { value: x.id }, LENS[x.id][0]))));
    draw(main); return h('section', { class: 'lensbox', 'aria-label': 'Lenses' }, text, pick);
  }
  // On a News card it is folded away, so the card keeps to the screen.
  function lensFold(s) {
    if (!s.lens?.all?.length && !s.lens?.spot) return null; let full = false;
    return h('details', { class: 'lensfold', ontoggle: e => { if (e.currentTarget.open && !full) { full = true; e.currentTarget.append(lenses(s)); } } }, h('summary', { class: 'fold' }, h('h4', {}, 'Look through a lens')));
  }
  // One story to a card.
  function card(s) {
    const to = 'story/' + st.day.stories.indexOf(s);
    return h('article', { class: 'story lead1' }, plate(s), h('p', { class: 'kick' }, s.topic, h('span', {}, s.from + ', ' + date(st.day.iso, { day: 'numeric', month: 'long' }))), h('h2', {}, h('a', { href: '#' + to }, s.title)), h('p', { class: 'sum' }, s.summary), // why it matters is in the full story
      h('div', { class: 'row' }, link('Read the story', null, to, 'main'), aloud(s)), lensFold(s));
  }
  const credit = () => {
    const art = wanted().filter(s => s.art).map(s => isNew(s.art.file)), comic = !!todays();
    return h('p', { class: 'by fine' }, 'Summaries and lenses are written by AI from the linked reports.' + (art.includes(true) ? ' New drawings' + (comic ? ' and the comic' : '') + ' are drawn by AI.' : comic ? ' The comic is drawn by AI.' : '') + (art.includes(false) ? ' The old engravings are from The Cedent.' : ''));
  };

  /* The daily comic. If a picture will not load, the comic goes and the page closes up. */
  const todays = () => has('comics') && st.day?.comic;
  const comicKick = c => [trial ? 'Sample comic' : age(c.iso) === 0 ? 'Today\'s comic' : 'The daily comic', h('span', {}, ' ' + date(c.iso))];
  const comicCard = c => h('div', { class: 'story' }, h('p', { class: 'kick' }, comicKick(c)), daily(c, BASE, () => { if (st.day?.comic?.iso === c.iso) st.day.comic = null; if (st.comic?.iso === c.iso) st.comic = null; redraw(); }));
  // The Comics page: the newest daily strip, with its date, and then the rest.
  function comics(rest) { const d = deck('comics'); return live(d, () => d.set([st.comic && (() => comicCard(st.comic)), ...rest])); }

  /* Market numbers */
  const HOW = { oil: ['Brent oil', v => 'US$' + v.toFixed(2)], us10y: ['US 10-year yield', v => v.toFixed(2) + '%'], btc: ['Bitcoin', v => 'US$' + Math.round(v).toLocaleString('en-AU')], audusd: ['Australian dollar', v => 'US ' + (v * 100).toFixed(2) + 'c'] };
  const shift = (n, unit, dp) => { if (n == null) return ''; const t = Math.abs(n).toFixed(dp); return +t === 0 ? 'No change' : (n > 0 ? '▲ Up ' : '▼ Down ') + t + unit; };
  const row = (name, value, move, dir, chart, ...rest) => h('li', {}, h('div', { class: 'who' }, h('h4', {}, name), h('b', {}, value), h('span', { class: dir > 0 ? 'up' : dir < 0 ? 'down' : '' }, move)), chart, h('div', { class: 'says' }, rest));
  const shown = i => HOW[i.id] || [i.name, v => v.toLocaleString('en-AU') + ' ' + i.unit], short = iso => date(iso, { day: 'numeric', month: 'long' });
  // One price a week for the past year. The dashes are the year's average and the dot is the latest.
  function yearLine(i) {
    const a = i.year || []; if (a.length < 8) return null;
    const W = 160, H = 56, all = i.avg == null ? a : [...a, i.avg], lo = Math.min(...all), hi = Math.max(...all), x = n => 2 + (W - 9) * n / (a.length - 1), y = v => 6 + (H - 12) * (1 - (v - lo) / (hi - lo || 1)), at = (n, v) => x(n).toFixed(1) + ' ' + y(v).toFixed(1);
    const line = a.map((v, n) => at(n, v)).join('L'), end = a.length - 1, f = shown(i)[1], S = (tag, o) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in o) e.setAttribute(k, o[k]); return e; };
    const svg = S('svg', { viewBox: `0 0 ${W} ${H}`, class: 'year', role: 'img', 'aria-label': `${shown(i)[0]} over the past year, from ${f(a[0])} to ${f(a[end])}.` + (i.avg == null ? '' : ` The average was ${f(i.avg)}.`) });
    svg.append(S('path', { class: 'area', d: `M${line}L${x(end).toFixed(1)} ${H}L2 ${H}Z` }));
    if (i.avg != null) svg.append(S('path', { class: 'avg', d: `M2 ${y(i.avg).toFixed(1)}H${W - 7}` }));
    svg.append(S('path', { class: 'line', d: 'M' + line }), S('circle', { cx: x(end).toFixed(1), cy: y(a[end]).toFixed(1), r: 3.5 }));
    return svg;
  }
  function numberRow(i) {
    const [name, f] = shown(i), n = i.id === 'us10y' || i.pct == null ? i.change : i.pct;
    return row(name, f(i.value), i.pct != null ? shift(i.pct, '%', 1) : shift(i.change, i.id === 'us10y' ? ' points' : '', 2), n, yearLine(i), i.meaning && h('p', {}, i.meaning), age(i.asOf) > 1 && h('p', { class: 'by' }, 'As of ' + short(i.asOf) + '.'));
  }
  function numberMore(i) {
    const [name, f] = shown(i), year = i.avg != null && i.low != null && i.high != null; if (!i.why && !year) return null;
    return h('li', {}, h('h4', {}, name), i.why && h('p', {}, i.why), year && h('p', { class: 'by' }, `Past year: low ${f(i.low)}, average ${f(i.avg)}, high ${f(i.high)}.`));
  }
  const sources = () => [...new Map(st.nums.filter(i => i.from).map(i => [i.from, i.link]))].flatMap(([name, to], n) => [n ? ' · ' : '', to ? h('a', { href: to, target: '_blank', rel: 'noopener' }, name) : name]);
  // Two prices to a card, so each keeps its chart and its line on what it means.
  const pairs = () => { const n = has('markets') && st.nums ? Math.ceil(st.nums.length / 2) : 1; return numbers() ? Array.from({ length: n }, (_, i) => () => numbers(i)) : []; };
  function numbers(part = 0) {
    if (!has('markets')) return null;
    const wrap = (...x) => h('section', { class: 'nums', 'aria-label': 'Market numbers' }, h('h2', { class: 'over' }, 'The numbers'), x);
    const some = st.nums?.slice(part * 2, part * 2 + 2);
    if (some) return wrap(h('ul', {}, some.map(numberRow)), h('details', {}, h('summary', { class: 'fold' }, h('h4', {}, 'What moved them')), h('ul', { class: 'moved' }, some.map(numberMore)), some.some(i => i.year?.length > 7) && h('p', { class: 'by' }, 'Each line is the past year and the dashes are its average. Up or down is since the price before.'), h('p', { class: 'by from' }, sources())));
    const c = NEWS.closes; if (!c || age(c.date) > 3 || st.state === 'loading') return null; // too old to be worth a place
    return wrap(h('ul', {}, c.items.map(([n, v, p]) => row(n, v, shift(p, '%', 1), p, null))), h('p', { class: 'by' }, 'Closing figures for ' + short(c.date) + ', looked up by hand. ', h('a', { href: c.src[1], target: '_blank', rel: 'noopener' }, c.src[0])));
  }

  /* The views */
  // The first page's one line: the lead story, or where it has got to.
  function lead() {
    const el = h('div', { class: 'headline' });
    return live(el, () => {
      const s = st.day && wanted()[0], hand = !s && newsFor().find(i => i.topic !== 'football'), old = s ? age(st.day.iso) : 0, kick = trial ? 'Sample story' : !s ? (hand ? 'Looked up on ' + NEWS.checked : 'The news') : old > 0 ? 'News from ' + date(st.day.iso) : 'Today\'s news';
      into(el, h('p', { class: 'kick' }, kick), h('h2', {}, h('a', { href: '#news' }, s ? s.title : st.state === 'loading' ? 'Fetching the news…' : hand ? hand.title : 'Open the news')), h('span', { class: 'on', 'aria-hidden': 'true' }, 'Open the news', ic('next')));
    });
  }
  // The News page: a story to a card, then the prices, then what else there is.
  function cards(byHand) {
    const d = deck('news');
    return live(d, () => {
      const w = st.day?.watch, soon = w && age(w.date) <= 0;
      const more = () => h('div', {}, soon && h('article', { class: 'story lead1' }, h('p', { class: 'kick' }, 'One to watch, ' + date(w.date)), h('p', { class: 'say' }, w.text), w.from && h('p', { class: 'by' }, w.link ? h('a', { href: w.link, target: '_blank', rel: 'noopener' }, w.from) : w.from)),
        goRow('globe', 'Japan, Korea and insurance', 'Looked up by hand on ' + NEWS.checked, 'brief'), has('work') && goRow('pen', 'What\'s on your plate?', 'Lean those stories your way', 'plate'), credit());
      const list = st.day ? wanted().map(s => () => card(s)) : st.state === 'loading' ? [() => h('div', { class: 'hold', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'))] : byHand();
      const first = list[0] || (() => h('p', {}, 'There is nothing here with the interests you have picked.')); list[0] = () => h('div', {}, fresh(), first());
      d.set([...list, todays() && (() => comicCard(st.day.comic)), Bubble.card(), ...pairs(), DayChart.card(), st.day && more]);
    });
  }
  function story() {
    const el = h('div', { class: 'read' }), n = +(location.hash.split('/')[1] || 0), wasFor = st.day?.iso;
    return live(el, () => {
      if (wasFor && st.day.iso !== wasFor && el.childNodes.length) return; // a newer day arrived, but do not change the page under someone reading it
      const s = st.day?.stories[n]; if (!s) { into(el, h('h1', { style: { 'font-size': '2.25rem', margin: '22px 0 10px' } }, 'News'), h('p', {}, st.state === 'loading' ? 'Fetching the story…' : st.day ? 'That story is not here any more.' : 'The news could not be reached just now.'), h('div', { class: 'row' }, link('All the news', 'news', 'news', 'main'))); return; }
      const all = wanted(), next = all[all.indexOf(s) + 1], whole = () => [s.title, s.summary, s.why, ...s.long.map(p => p.text)].join('. ').replace(/([.!?])\. /g, '$1 ');
      into(el, h('p', { class: 'kick', style: { margin: '22px 0 0' } }, s.topic), h('h1', {}, s.title), by(s), s.art && h('figure', { class: 'pic' }, plate(s), h('figcaption', { class: 'by' }, isNew(s.art.file) ? 'Drawn by AI for this story.' : 'Engraving from The Cedent.')), h('p', { class: 'lead' }, s.summary), why(s), h('div', { class: 'row' }, s.long.length ? null : out(s), Voice.button(whole)), s.long.map(p => [p.heading && h('h2', {}, p.heading), h('p', { class: 'para' }, p.text)]), lenses(s), s.src.length ? srcs(s.src) : null,
        h('div', { class: 'row', style: { 'margin-top': '26px' } }, next ? link('Next: ' + next.title, 'next', 'story/' + st.day.stories.indexOf(next), 'wide main') : null, link('All the news', 'back', 'news', next ? 'wide' : 'wide main')));
    });
  }
  return { lead, cards, story, comics, redraw, find: t => st.day ? st.day.stories.findIndex(s => s.title === t) : -1, forget() { try { localStorage.removeItem(SAVED); } catch {} } };
})();
