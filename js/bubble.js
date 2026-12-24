// Bubble Gauge: is AI in a bubble? Lull's morning job writes data/daily/bubble.json and Gaffa only reads it.
// It is a card on the News page and a page of its own: five gauges, one to a card, then the takeaway and the plain words.
// index.html?bubble=test#bubble reads the copy kept in tools/, for trying it out.
'use strict';
const Bubble = (() => {
  const q = new URLSearchParams(location.search), trial = q.get('bubble') === 'test' || q.get('sample') === 'news', SAVED = 'gaffa-bubble-v1', OLD = 7;
  const FILE = (trial ? 'tools/sample-news/' : 'https://woeman.github.io/lull/') + 'data/daily/bubble.json', B = BubbleArt;
  let raw = null, data = null, state = 'loading', at = 0; const views = new Set();
  const age = iso => { const [y, m, d] = iso.split('-').map(Number); return dayNum() - dayNum(new Date(y, m - 1, d)); };
  const take = f => { const x = B.read(f); if (x) { raw = f; data = x; } return !!x; };
  if (!trial) try { take(JSON.parse(localStorage.getItem(SAVED))); } catch {}
  const redraw = () => { for (const v of [...views]) if (v.el.isConnected) v.draw(); else views.delete(v); Front.redraw(); };
  async function load() {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000), was = data?.iso, had = state;
    try { const r = await fetch(FILE, { cache: 'no-cache', signal: c.signal, credentials: 'omit' }); if (!r.ok) throw new Error(r.status); if (!take(await r.json())) throw new Error('unreadable'); state = 'live'; at = Date.now(); if (!trial) try { localStorage.setItem(SAVED, JSON.stringify(raw)); } catch {} } catch { state = 'offline'; } finally { clearTimeout(t); }
    if (data?.iso !== was || state !== had) redraw();
  }
  const ready = () => data && (trial || age(data.iso) <= OLD) ? data : null, names = d => d.economists.map(e => e.name);
  const cap = t => t && t[0].toUpperCase() + t.slice(1), chip = g => h('span', { class: 'bchip is-' + g.colour }, g.label);
  const srcList = a => h('p', { class: 'by' }, a.when && cap(a.when) + '. ', 'From ', a.sources.map((x, i) => [i ? ', ' : '', h('a', { href: x.link, target: '_blank', rel: 'noopener' }, x.name)]), '.');
  const dials = d => h('div', { class: 'bdials' }, d.gauges.map((g, i) => h('button', { type: 'button', onclick: () => go('bubble/' + (i + 2)), 'aria-label': g.name + ': ' + g.label }, B.dial(g.colour), h('b', {}, g.name), h('small', {}, g.label))));
  const kick = d => h('p', { class: 'kick' }, 'Is AI in a bubble?', h('span', {}, shortDate(d.iso)));

  // On the News page: the lettering, the five dials and where things stand.
  function card() { const d = has('markets') && ready(); return d && (() => h('article', { class: 'story bcover' }, kick(d), B.title(), dials(d), h('p', { class: 'bverdict' }, h('b', {}, d.name + '. '), d.line), h('div', { class: 'row' }, link('Open Bubble Gauge', null, 'bubble', 'main')))); }

  const cover = d => () => h('div', { class: 'bcover' }, kick(d), B.title(), h('p', { class: 'blead' }, 'Five gauges, read every morning. Tap one, or go through them in turn. The takeaway is at the end.'), dials(d));
  function side(a, terms) { return h('div', { class: 'bside' }, h('h4', {}, a.q + ' ', h('b', {}, a.yes === null ? 'No reading' : a.yes ? 'Yes' : 'No')), a.yes === null ? h('p', {}, a.why) : [B.plain(a.say, terms), srcList(a)], h('p', { class: 'by' }, h('b', {}, 'The rule. '), a.rule)); }
  const gauge = (d, g) => () => {
    const links = g.links.map(l => { const n = l.kind === 'story' ? Front.find(l.title) : -1; return l.kind === 'market' ? h('p', { class: 'by blink' }, h('b', {}, 'Today\'s number. '), l.title + '.') : n >= 0 ? h('p', { class: 'by blink' }, h('b', {}, 'Today\'s news. '), h('a', { href: '#story/' + n }, l.title)) : null; });
    return h('article', { class: 'bgauge' }, h('div', { class: 'btop' }, h('div', { class: 'bdial1' }, B.dial(g.colour)), h('div', {}, h('h2', {}, g.name), chip(g))), h('p', { class: 'by' }, g.about + '.'),
      B.plain(g.text, d.terms, new Set(), names(d)), links, h('p', { class: 'eg' }, 'Word to know: ', h('b', {}, g.word.term + '. '), g.word.means),
      h('details', { class: 'bfold' }, h('summary', { class: 'fold' }, h('h4', {}, g.colour === 'none' ? 'Why there is no reading' : 'Why it says ' + g.label)), side(g.puffed, d.terms), side(g.leak, d.terms), g.other && h('div', { class: 'bside' }, h('h4', {}, 'The other side'), B.plain(g.other.say, d.terms), srcList({ when: g.other.when, sources: [g.other] })), g.past && srcList({ when: 'The past boom', sources: [g.past] })));
  };
  const end = d => () => h('article', { class: 'bend' }, h('h2', {}, 'So where are we?'),
    d.track.some(t => t.id === d.stage) && h('ol', { class: 'btrack' }, d.track.map(t => h('li', { class: t.id === d.stage ? 'on' : null, 'aria-current': t.id === d.stage ? 'step' : null }, h('i', { 'aria-hidden': 'true' }), t.name))),
    h('p', { class: 'bverdict' }, h('b', {}, d.name + '. '), d.line), B.plain(d.takeaway, d.terms, new Set(), names(d)), d.next && h('p', { class: 'eg' }, h('b', {}, 'What would change it. '), d.next), d.changed.length > 0 && h('p', { class: 'eg' }, h('b', {}, 'Since last time. '), d.changed.join(' ')),
    h('div', { class: 'row' }, Voice.button([d.name + '. ' + d.line, d.takeaway, d.next].join(' '))),
    h('details', { class: 'bfold' }, h('summary', { class: 'fold' }, h('h4', {}, 'How the verdict works')), h('p', {}, 'Each gauge answers two questions. Is it puffed up? Is air coming out? No to both is Steady, yes to one is Watch, and yes to both is Warning. The rules are fixed, and an answer needs a dated figure with a source.'), h('ul', { class: 'bstages' }, d.track.map(t => h('li', {}, h('b', {}, t.name + '. '), t.means))), h('p', { class: 'by' }, 'The daily words are written by AI, which is made by companies with a stake in the answer. That is why the rules decide the colours and the AI does not.')),
    h('p', { class: 'by' }, 'For interest only, not advice about money.'));
  const plainWords = d => () => h('section', { class: 'bwords' }, h('h2', {}, 'In plain words'), h('dl', {}, d.terms.filter(t => { try { const re = new RegExp(t.match, 'i'); return re.test([d.takeaway, ...d.gauges.flatMap(g => [g.text, g.puffed.say, g.leak.say, g.other?.say, ...g.links.map(l => l.title), g.other?.name])].join(' ')); } catch { return false; } }).map(t => [h('dt', {}, t.term), h('dd', {}, t.means)])));
  const people = d => () => h('section', { class: 'bwords' }, h('h2', {}, 'Today\'s economists'), h('dl', {}, d.economists.map(e => [h('dt', {}, e.name, h('small', {}, ' ' + e.years)), h('dd', {}, e.says + ' ', e.link && h('a', { href: e.link, target: '_blank', rel: 'noopener' }, 'Read more'))])));

  function show() {
    const el = deck('bubble'), draw = () => {
      const d = ready(); if (!d) return el.set([() => h('div', {}, B.title(), h('p', { style: { 'margin-top': '18px' } }, state === 'loading' ? 'Fetching this morning\'s gauges…' : 'This morning\'s gauges could not be reached. They come back with the next one.'), state !== 'loading' && h('div', { class: 'row' }, btn('Try again', 'again', () => { state = 'loading'; draw(); load(); })))]);
      el.set([cover(d), ...d.gauges.map(g => gauge(d, g)), end(d), people(d), plainWords(d)]);
    };
    views.add({ el, draw }); draw(); return page('Bubble Gauge', null, el);
  }
  load(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - at > 20 * 6e4) load(); }); addEventListener('online', load);
  return { page: show, card };
})();
