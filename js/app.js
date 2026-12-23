// The pages of the app and how you move between them.
'use strict';
const goRow = (icon, title, sub, to) => h('button', { type: 'button', class: 'go', onclick: typeof to === 'function' ? to : () => go(to) }, h('span', { class: 'ic', html: ICON[icon] }), h('span', {}, h('b', {}, title), sub && h('span', {}, sub)), ic('next'));
const block = (title, ...kids) => h('section', { class: 'block' }, title && h('h2', {}, title), kids);
const page = (title, lead, ...kids) => h('div', { class: 'page' }, h('h1', {}, title), lead && h('p', { class: 'lead' }, lead), kids, h('div', { class: 'row', style: { 'margin-top': '30px' } }, link('Back to home', 'back', 'home', 'wide')));
const gamePage = (title, el) => { const p = page(title, null, el); p.classList.add('game'); return p; }; // a small title, so the board and the keys fit together
const sample = t => h('span', { class: 'tag' }, t || 'Sample');
const srcs = a => h('p', { class: 'note' }, 'From ', a.map(([n, u], i) => [i ? ' and ' : '', h('a', { href: u, target: '_blank', rel: 'noopener' }, n)]), '.');

/* Settings that show on the whole page */
function dress() {
  const d = document.documentElement; d.dataset.look = lookNow().id; d.dataset.size = S.size; d.dataset.font = S.font;
  $('meta[name=theme-color]').content = { ink: '#f8ecd4', archive: '#171613', swiss: '#ffffff', glass: '#0e373e' }[lookNow().id] || '#f8ecd4';
  const m = $('.mini'); if (m) { const p = { ink: 'ink-orrin.webp', glass: 'glass-orrin.webp', swiss: 'swiss-orrin.webp', archive: 'archive-orbit.webp' }[lookNow().orb]; m.style.backgroundImage = `url(art/${p})`; m.style.backgroundPosition = lookNow().orb === 'ink' ? '50% 20%' : '50% 50%'; }
}

/* Football */
const F = FOOTBALL, club = id => F.clubs[id], cname = id => club(id)[0];
let scarfN = 0;
function scarf(id) { const [, , a, b] = club(id), k = 's' + scarfN++; const st = Array.from({ length: 7 }, (_, i) => `<path d="M${6 + i * 8} 3h8v20h-8z" fill="${i % 2 ? b : a}"/>`).join(''); const fr = [0, 1, 2, 3, 4].map(i => `<path d="M6 ${5 + i * 4}H0M62 ${5 + i * 4}h6" stroke="${i % 2 ? b : a}" stroke-width="2.4"/>`).join(''); return h('span', { html: `<svg class="scarf" viewBox="0 0 68 26" aria-hidden="true"><defs><pattern id="${k}" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0l2 2 2-2M0 4l2-2 2 2" stroke="#000" stroke-opacity=".17" fill="none"/></pattern></defs>${fr}${st}<path d="M6 3h56v20H6z" fill="url(#${k})" stroke="var(--line2)"/></svg>`, style: { display: 'contents' } }); }
const lastFor = t => F.results.filter(r => r[1] === t || r[4] === t).sort((a, b) => b[0].localeCompare(a[0]))[0];
const nextFor = t => F.fixtures.filter(f => (f[1] === t || f[2] === t) && Date.parse(f[0]) > Date.now() - 2 * 36e5).sort((a, b) => a[0].localeCompare(b[0]))[0];
const playedSince = t => F.fixtures.some(f => (f[1] === t || f[2] === t) && Date.parse(f[0]) <= Date.now() - 2 * 36e5);
const clock = d => d.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }).toUpperCase().replace(/\s/g, '\u00a0');
function when(iso) {
  const d = new Date(iso), gap = dayNum(d) - dayNum(), day = gap === 0 ? 'Today' : gap === 1 ? 'Tomorrow' : d.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });
  return Date.parse(iso) < Date.now() ? 'Kicked off at ' + clock(d) : day + ', ' + clock(d) ;
}
const ukTime = iso => { const d = new Date(iso), t = d.toLocaleString('en-AU', { weekday: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'Europe/London' }).replace(/ at /, ', ').replace(/am|pm/, x => x.toUpperCase()); return clock(d) === d.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: 'Europe/London' }).toUpperCase().replace(/\s/g, '\u00a0') ? '' : t + ' in England'; };
const shortDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }); };
const shown = new Set();
function sideRow(id, goals) { return h('div', { class: 'side' }, scarf(id), h('span', {}, cname(id)), goals != null && h('b', {}, goals)); }
function resultText(r, open) { const [, a, x, y, b] = r, key = r.join(); if (S.spoil && !shown.has(key)) return h('span', {}, `${cname(a)} v ${cname(b)} `, h('button', { type: 'button', class: 'btn quiet', onclick: () => { shown.add(key); open(); } }, 'Show the score')); return h('span', {}, `${cname(a)} ${x}, ${cname(b)} ${y}`); }
function leadMatch(again) {
  const all = S.teams.map(t => [t, nextFor(t)]).filter(x => x[1]); if (!all.length) return h('p', {}, S.teams.length ? 'The fixtures in this prototype stop in early January. The real app keeps them up to date.' : 'No teams picked yet.');
  const [t, f] = all[0], two = S.teams.includes(f[1]) && S.teams.includes(f[2]), last = lastFor(t);
  return [h('p', { class: 'kick' }, 'Next up, ' + F.leagues[club(t)[1]]), h('div', { class: 'match' }, sideRow(f[1]), sideRow(f[2])), h('p', { class: 'when' }, when(f[0])), h('p', { class: 'small soft' }, [ukTime(f[0]), two && 'Two of yours, so good luck'].filter(Boolean).join('. ') + '.'),
    h('div', { class: 'row' }, link(S.teams.length > 1 ? 'All ' + S.teams.length + ' of your teams' : 'Your teams', 'ball', 'football')), gafferOn(f),
    last && h('p', { style: { 'margin-top': '16px' } }, h('b', {}, cname(t) + '\'s last league game: '), resultText(last, again), '.')];
}
// The strip about this fixture, if there is one, sits right under it.
const matchStrip = f => f && has('comics') && STRIPS.find(s => s.match && s.match.includes(f[1]) && s.match.includes(f[2]) && (!s.auto || S.strip === 'yes'));
function gafferOn(f) { const s = matchStrip(f); return s && h('button', { type: 'button', class: 'gaffer', onclick: () => sheet('The Gaffer', strip(s)) }, stripPeek(s), h('span', {}, h('b', {}, '“' + s.tease + '”'), h('span', {}, 'Open the strip'))); }
function footballBlock() { const el = h('section', { class: 'block' }); const draw = () => into(el, ...[h('h2', { hidden: true }, 'Football'), leadMatch(draw)].flat(2)); draw(); return el; }
function footballPage() {
  const list = h('div'), pickBox = h('div');
  const draw = () => into(list, ...(S.teams.length ? S.teams.map(t => { const n = nextFor(t), l = lastFor(t), ps = playedSince(t); return h('div', { class: 'teamrow' }, h('div', { class: 'hd' }, scarf(t), h('h3', {}, cname(t))), h('div', { class: 'fline' }, h('span', {}, 'Last'), h('span', {}, l ? [resultText(l, draw), h('br'), h('span', { class: 'small soft' }, shortDate(l[0]) + (ps ? '. They have played since, but this prototype has no live feed.' : ''))] : 'Not looked up'), h('span', {}, 'Next'), h('span', {}, n ? [cname(n[1]) + ' v ' + cname(n[2]), h('br'), h('b', {}, when(n[0])), h('br'), h('span', { class: 'small soft' }, ukTime(n[0]))] : 'Nothing further in this prototype'))); }) : [h('p', {}, 'You are not following anyone. Tick a team below.')]),
    ...S.ownTeams.map(t => h('div', { class: 'teamrow' }, h('div', { class: 'hd' }, h('h3', {}, t), btn('Remove', null, () => { S.ownTeams = S.ownTeams.filter(x => x !== t); save(); draw(); }, 'quiet')), h('p', { class: 'note' }, 'Added. The real app would find their matches. This prototype only knows the top two English divisions.'))));
  draw();
  const add = h('input', { type: 'text', id: 'own-team', maxlength: 40, placeholder: 'For example, Sydney FC' });
  const leagues = () => into(pickBox, ...['PL', 'CH'].map(L => h('details', { class: 'block', open: false }, h('summary', { class: 'btn wide' }, F.leagues[L] + ' teams'), h('div', { class: 'ticks' }, Object.keys(F.clubs).filter(k => club(k)[1] === L).sort((a, b) => cname(a).localeCompare(cname(b))).map(k => tick('t-' + k, cname(k), null, S.teams.includes(k), on => { S.teams = on ? S.teams.concat(k) : S.teams.filter(x => x !== k); save(); draw(); }))))));
  leagues();
  return page('Football', null, tick('nospoil', 'No spoilers', 'Hide every score until I ask for it', S.spoil, on => { S.spoil = on; shown.clear(); save(); draw(); }), h('div', { class: 'block' }, h('h2', {}, 'Your teams'), list),
    h('p', { class: 'note' }, 'Looked up on ' + F.checked + ' from ', h('a', { href: F.source.url, target: '_blank', rel: 'noopener' }, F.source.name), '. Kick-off times can move for television. League games only, apart from what the news page says.'),
    block('Follow someone else', h('p', {}, 'Tick as many as you like. The first one you picked leads your home page.'), h('div', { style: { height: '14px' } }), pickBox, h('label', { class: 'f', for: 'own-team' }, 'Any other team'), add, h('div', { class: 'row' }, btn('Add it', 'plus', () => { const v = add.value.trim(); if (!v) { add.focus(); return; } if (!S.ownTeams.includes(v)) S.ownTeams.push(v); add.value = ''; save(); draw(); toast(v + ' added.'); }))));
}
function tick(id, label, small, on, change) { return h('label', { class: 'tick', for: id }, h('input', { type: 'checkbox', id, checked: on, onchange: e => change(e.target.checked) }), h('span', {}, label, small && h('small', {}, small))); }

/* Daily cards */
const turn = (key, n) => mod(dayNum() + (S.more[key]?.d === dayNum() ? S.more[key].n : 0), n);
const another = key => { S.more[key] = { d: dayNum(), n: (S.more[key]?.d === dayNum() ? S.more[key].n : 0) + 1 }; save(); };
const CARD = {
  ...INS_CARDS,
  word: { on: 'words', name: 'Word of the day', get() { const w = LULL.words[turn('word', LULL.words.length)]; return [w.word, [h('p', {}, w.root), h('p', { style: { 'margin-top': '6px' } }, w.note)], `${w.word}. ${w.root} ${w.note}`]; } },
  idiom: { on: 'words', name: 'Idiom of the day', get() { const i = LULL.idioms[mod(turn('idiom', LULL.idioms.length) * 7, LULL.idioms.length)]; return [i.idiom, [h('p', {}, i.means), h('p', { class: 'eg' }, h('b', {}, 'Where it comes from. '), i.origin)], `${i.idiom}. ${i.means} ${i.origin}`]; } },
  fact: { on: 'facts', name: 'Fun fact', get() { const f = DAILY.facts[turn('fact', DAILY.facts.length)]; return [null, [h('p', { class: 'say' }, f)], f]; } },
  waffle: { on: 'waffle', name: 'Corporate speak of the day', get() { const all = DAILY.waffle.filter(w => !w[3] || has(w[3])), [t, m, e] = all[mod(turn('waffle', all.length) * 7, all.length)]; return [t, [h('p', {}, m), h('p', { class: 'eg' }, h('b', {}, 'As heard. '), '“' + e + '”')], `${t}. ${m} As heard: ${e}`]; } },
  eng: { on: 'engineering', name: 'From the switchroom', get() { const [t, x, , from] = DAILY.engineering[mod(turn('eng', DAILY.engineering.length) * 7, DAILY.engineering.length)]; return [t, [h('p', {}, x), from && srcs(from)], `${t}. ${x}`]; } }
};
function dailyCard(key, extra) {
  const el = h('div', { class: 'deckcard' });
  (function draw() { Voice.stop(); const c = CARD[key], [t, body, words] = c.get(); into(el, h('p', { class: 'kick' }, c.name, extra), ...(t ? [h('p', { class: 'say' }, t)] : []), ...body, h('div', { class: 'row' }, btn('Another one', 'again', () => { another(key); draw(); }), Voice.button(words))); })();
  return el;
}
const cardKeys = () => ['word', 'idiom', 'fact', 'waffle'].filter(k => has(CARD[k].on));
function deckBlock() {
  const keys = cardKeys(); if (!keys.length) return null; let at = 0; const el = h('section', { class: 'block' });
  const draw = () => into(el, h('h2', {}, 'Today\'s cards'), dailyCard(keys[at], h('span', { class: 'pips', role: 'img', 'aria-label': `Card ${at + 1} of ${keys.length}` }, keys.map((_, i) => h('i', { class: i === at ? 'on' : '' })))), keys.length > 1 && h('div', { class: 'row', style: { 'margin-top': '10px' } }, btn('Next card: ' + CARD[keys[(at + 1) % keys.length]].name.replace(' of the day', '').toLowerCase(), 'next', () => { at = (at + 1) % keys.length; draw(); }, 'main wide')));
  draw(); return el;
}

/* The orb's surprises. Never a serious news item. */
function surprise() {
  const opts = ['fact', 'idiom', 'waffle', 'eng', 'word'].filter(k => has(CARD[k].on)).map(k => () => dailyCard(k)).concat(has('quizzes') ? [() => { const q = DAILY.trivia[Math.floor(Math.random() * DAILY.trivia.length)], a = h('p', { class: 'eg', hidden: true }, h('b', {}, q[1] + '. '), q[3]); return h('div', {}, h('p', { class: 'kick' }, 'Quick question'), h('p', { class: 'say' }, q[0]), a, h('div', { class: 'row' }, btn('Show the answer', null, () => { a.hidden = false; }))); }] : [], has('comics') ? [() => { const a = STRIPS.filter(s => !s.auto && (!s.on || has(s.on))); return strip(a[Math.floor(Math.random() * a.length)]); }] : [], has('insurance') ? insSurprises() : [], [() => { const c = DAILY.capitals[Math.floor(Math.random() * DAILY.capitals.length)], a = h('p', { class: 'eg', hidden: true }, h('b', {}, c[1] + '.')); return h('div', {}, h('p', { class: 'kick' }, 'Name the capital'), h('p', { class: 'say' }, c[0]), a, h('div', { class: 'row' }, btn('Show the answer', null, () => { a.hidden = false; }))); }]);
  let k = Math.floor(Math.random() * opts.length); if (k === surprise.last) k = (k + 1) % opts.length; surprise.last = k;
  for (const key of ['fact', 'idiom', 'waffle', 'eng', 'word', 'ledger', 'offer']) another(key);
  sheet('A surprise', h('div', {}, opts[k](), h('div', { class: 'row' }, btn('Spin again', 'spark', () => surprise(), 'main wide'))));
}
function sheet(title, body, onclose) {
  let d = $('#sheet'); if (!d) { d = h('dialog', { id: 'sheet', 'aria-label': title }); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); }
  d.onclose = () => { Voice.stop(); onclose?.(); }; d.setAttribute('aria-label', title); into(d, h('div', { class: 'sheet pop' }, h('button', { type: 'button', class: 'btn x', onclick: () => d.close() }, 'Close'), h('h2', {}, title), body)); if (!d.open) d.showModal(); d.scrollTop = 0; return d;
}
const shut = () => $('#sheet')?.open && $('#sheet').close();

/* Built for you */
const bubbles = () => S.teams.map(t => ({ k: 't:' + t, name: cname(t).replace(' United', '').replace(' City', ''), dot: club(t)[2] })).concat(S.ownTeams.map(t => ({ k: 'x:' + t, name: t })), S.picks.map(p => ({ k: 'i:' + p, name: INTERESTS[p][0] })), S.own.map(o => ({ k: 'o:' + o, name: o })));
const dropBubble = k => { const v = k.slice(2); if (k[0] === 't') S.teams = S.teams.filter(x => x !== v); else if (k[0] === 'x') S.ownTeams = S.ownTeams.filter(x => x !== v); else if (k[0] === 'i') S.picks = S.picks.filter(x => x !== v); else S.own = S.own.filter(x => x !== v); save(); };
function builtBlock() {
  const all = bubbles(), top = [all[0], ...['i:insurance', 'i:engineering', 'i:quizzes', 'i:words'].map(k => all.find(b => b.k === k))].filter(Boolean).slice(0, 3), rest = all.length - top.length;
  return h('section', { class: 'built', 'aria-label': 'Built for you' }, h('p', {}, h('b', {}, 'Built for you'), ' around these. Tap one to swap it.'),
    h('div', { class: 'chips' }, top.map(b => h('button', { type: 'button', class: 'chip', onclick: () => swap(b) }, b.dot && h('i', { style: { background: b.dot } }), b.name)), rest > 0 && h('button', { type: 'button', class: 'chip', onclick: () => go('for-you') }, rest + ' more'), h('button', { type: 'button', class: 'chip add', onclick: () => go('for-you') }, ic('plus'), 'Add')));
}
function swap(b) {
  const spare = Object.keys(INTERESTS).filter(k => !has(k)), team = b.k[0] === 't' || b.k[0] === 'x';
  const opts = team ? Object.keys(F.clubs).filter(k => !S.teams.includes(k) && club(k)[1] === 'PL').sort((x, y) => cname(x).localeCompare(cname(y))).map(k => [cname(k), () => { const i = S.teams.indexOf(b.k.slice(2)); dropBubble(b.k); S.teams.splice(Math.max(0, i), 0, k); }]) : spare.map(k => [INTERESTS[k][0], () => { dropBubble(b.k); S.picks.push(k); }]);
  const fin = (f, t) => () => { f(); save(); shut(); route(); toast(t); };
  sheet(b.name, h('div', {}, h('p', {}, team ? 'Swap ' + b.name + ' for another team, or take it off your page.' : opts.length ? 'Swap this for something else, or take it off your page.' : 'You already have everything else, so there is nothing to swap in. You can take this off, or add something of your own.'),
    h('div', { class: 'row' }, btn('Take it off', null, fin(() => dropBubble(b.k), b.name + ' is off your page.')), btn('Add something', 'plus', () => { shut(); go('for-you'); })), team && S.teams.length > 1 && S.teams[0] !== b.k.slice(2) ? h('div', { class: 'row' }, btn('Put it first', null, fin(() => { const v = b.k.slice(2); S.teams = [v, ...S.teams.filter(x => x !== v)]; }, b.name + ' now leads your page.'))) : null,
    opts.length ? h('div', { style: { 'margin-top': '20px' } }, h('p', { class: 'kick' }, 'Swap for'), h('div', { class: 'chips' }, opts.map(([n, f]) => h('button', { type: 'button', class: 'chip', onclick: fin(f, n + ' is on your page.') }, n)))) : null));
}
function interestTicks(after) { return h('div', { class: 'ticks' }, Object.entries(INTERESTS).map(([k, [n, d]]) => tick('i-' + k, n, d, has(k), on => { S.picks = on ? [...S.picks.filter(x => x !== k), k] : S.picks.filter(x => x !== k); save(); after?.(); }))); }
function forYouPage() {
  const now1 = h('div', { class: 'chips' }), draw = () => into(now1, ...bubbles().map(b => h('button', { type: 'button', class: 'chip', 'aria-label': 'Remove ' + b.name, onclick: () => { dropBubble(b.k); const t = $('#i-' + b.k.slice(2)); if (t) t.checked = false; draw(); } }, b.dot && h('i', { style: { background: b.dot } }), b.name, h('span', { 'aria-hidden': 'true' }, '×')))); draw();
  const inp = h('input', { type: 'text', id: 'own-interest', maxlength: 40, placeholder: 'For example, steam trains' });
  return page('Built for you', 'Your interests decide what is on your page. Change anything and the page changes with it.', now1, block('What do you want on it?', interestTicks(draw)), block('Football teams', h('p', {}, 'You follow ' + (S.teams.map(cname).join(', ') || 'nobody yet') + '.'), h('div', { class: 'row' }, link('Change teams', 'ball', 'football'))),
    block('Something else?', h('label', { class: 'f', for: 'own-interest', style: { 'margin-top': 0 } }, 'Add an interest of your own'), inp, h('div', { class: 'row' }, btn('Add it', 'plus', () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } if (!S.own.includes(v)) S.own.push(v); inp.value = ''; save(); draw(); toast(v + ' added.'); }, 'main')), h('p', { class: 'note' }, 'The real app would look for things about it each morning. In this prototype it joins your bubbles and nothing more.')));
}

/* News and the work brief */
const newsFor = () => { const w = i => (S.plate.region && i.region === S.plate.region ? 2 : 0) + (S.plate.hazard && { Earthquake: 'quake', Fire: 'fire', Storage: 'storage' }[S.plate.hazard] === i.topic ? 1 : 0); return NEWS.items.filter(i => i.topic === 'football' ? S.teams.length : i.topic === 'markets' ? has('markets') : i.topic === 'insurance' ? has('insurance') : has('work')).map((x, i) => [x, w(x) * 10 - i]).sort((a, b) => b[1] - a[1]).map(x => x[0]); };
function newsItem(i, again) {
  const hide = i.spoiler && S.spoil && !shown.has(i.id);
  return h('article', { class: 'block' }, h('p', { class: 'kick' }, [i.region !== 'Everywhere' && i.region, NEWS.topics[i.topic], i.when].filter(Boolean).join(', ')), hide ? [h('h3', {}, i.spoiler), h('div', { class: 'row' }, btn('Show it', null, () => { shown.add(i.id); again(); }))] : [h('h3', { style: { 'font-size': '1.4rem', 'margin-bottom': '8px' } }, i.title), h('p', {}, i.text), i.think && h('p', { class: 'eg' }, i.think), srcs(i.src), h('div', { class: 'row' }, Voice.button(i.title + '. ' + i.text))]);
}
function newsPage() {
  let f = 'All'; const chips = h('div', { class: 'chips', style: { 'margin-bottom': '18px' } }), list = h('div');
  const test = { All: () => true, Japan: i => i.region === 'Japan', Korea: i => i.region === 'Korea', Insurance: i => i.topic === 'insurance', Markets: i => i.topic === 'markets', Football: i => i.topic === 'football' };
  const draw = () => { Voice.stop(); into(chips, ...Object.keys(test).map(k => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === f), onclick: () => { f = k; draw(); } }, k))); const a = newsFor().filter(test[f]); into(list, ...(a.length ? a.map(i => newsItem(i, draw)) : [h('p', {}, 'Nothing here with the interests you have picked.')])); }; draw();
  return page('News', 'Real stories, each with its source and date.', chips, list, h('p', { class: 'note' }, 'Looked up by hand on ' + NEWS.checked + '. The real app would do this for you every morning. This page will not change until that is built.'), plateBlock());
}
function briefBlock() { const a = newsFor().filter(i => i.topic !== 'football').slice(0, 2); if (!a.length) return null; return block('News brief', h('p', { class: 'small soft', style: { 'margin-bottom': '8px' } }, 'Looked up on ' + NEWS.checked + '.'), a.map(i => h('div', { style: { padding: '10px 0' } }, h('p', { class: 'kick' }, [i.region !== 'Everywhere' && i.region, NEWS.topics[i.topic], i.when].filter(Boolean).join(', ')), h('h3', {}, i.title))), h('div', { class: 'row' }, link('Read the brief', 'news', 'news'))); }
function plateBlock() {
  const el = h('section', { class: 'block' }); const Q = [['region', 'Where is your head at?', ['Japan', 'Korea', 'Australia', 'Elsewhere']], ['hazard', 'What sort of trouble?', ['Earthquake', 'Fire', 'Storm or flood', 'Storage', 'Machinery']], ['mood', 'And you?', ['Flat out', 'Steady', 'Quiet day']]];
  const draw = () => { const p = S.plate.d === dayNum() ? S.plate : (S.plate = { d: dayNum() }); into(el, h('h2', {}, 'What\'s on your plate?'), h('p', {}, 'A few taps, and tomorrow\'s page can lean the right way. Keep it general.'), Q.map(([k, q, o]) => h('div', {}, h('p', { class: 'kick', style: { margin: '16px 0 8px' } }, q), h('div', { class: 'chips' }, o.map(v => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(p[k] === v), onclick: () => { p[k] = p[k] === v ? null : v; save(); draw(); } }, v))))), h('label', { class: 'f', for: 'plate-line' }, 'One line, if you like'), h('input', { type: 'text', id: 'plate-line', maxlength: 90, value: p.line || '', placeholder: 'Reading about warehouse fires', oninput: e => { p.line = e.target.value; save(); } }), h('p', { class: 'note' }, 'No client names, sites or figures, please. Everything here stays on this phone.'),
    (p.region || p.hazard) && h('p', { class: 'eg pop', role: 'status' }, 'Noted. Your work brief now puts ' + [p.region, p.hazard?.toLowerCase()].filter(Boolean).join(' and ') + ' first where it can. The real app would also use this to choose tomorrow\'s stories.')); }; draw(); return el;
}

/* Engineering */
function benchBlock() {
  const el = h('section', { class: 'block' }); let kv = 33; const V = [[11, 'street'], [33, 'suburb'], [132, 'region'], [330, 'state'], [500, 'the lot']];
  const draw = () => { const I = 100e6 / (Math.sqrt(3) * kv * 1e3), loss = 3 * I * I / 1e6; const num = x => x >= 100 ? Math.round(x).toLocaleString('en-AU') : x >= 10 ? x.toFixed(1) : x.toFixed(2);
    into(el, h('h2', {}, 'Move 100 megawatts'), h('p', {}, 'One three-phase line, 1 ohm in each phase, unity power factor. Pick a voltage and see what the wire eats.'), h('div', { class: 'volts' }, V.map(([v, n]) => h('button', { type: 'button', class: 'btn', 'aria-pressed': String(v === kv), onclick: () => { kv = v; draw(); } }, h('span', {}, v), h('small', {}, 'kV')))),
      h('div', { class: 'bars', 'aria-live': 'polite' }, h('div', {}, h('div', { class: 't' }, h('span', {}, 'Current in each phase'), h('span', {}, num(I) + ' A')), h('div', { class: 'b' }, h('i', { style: { width: I / 5249 * 100 + '%' } }))), h('div', {}, h('div', { class: 't' }, h('span', {}, 'Lost as heat'), h('span', {}, num(loss) + ' MW')), h('div', { class: 'b' }, h('i', { style: { width: Math.max(.4, loss) + '%' } })))),
      h('p', { class: 'eg' }, kv === 11 ? 'More than four-fifths of it warms the birds. This is why nobody does it.' : kv === 33 ? 'Three times the voltage, a third of the current, a ninth of the loss.' : kv === 132 ? 'Now the loss is about half a megawatt. The square law is doing the work.' : kv === 330 ? 'Thirty times the voltage of the street line, and one nine-hundredth of the loss.' : 'Barely warm. Now you only have to pay for the towers.')); };
  draw(); return el;
}
function engPage() { return page('Engineering', 'For somebody who already knows which end of the screwdriver to hold.', h('div', { class: 'block' }, dailyCard('eng')), benchBlock(), block('The whole shelf', DAILY.engineering.map(([t, x, , from]) => h('details', { class: 'teamrow' }, h('summary', { style: { 'min-height': '44px', cursor: 'pointer' } }, h('h3', { style: { display: 'inline' } }, t)), h('p', { style: { 'margin-top': '8px' } }, x), from && srcs(from), h('div', { class: 'row' }, Voice.button(t + '. ' + x)))))); }

/* Puzzles */
const PUZ = [['puzzles', 'letters', 'Five Letters', 'Guess the word in six goes', 'five', 'five'], ['puzzles', 'sudoku', 'Sudoku', 'A quick one or a full one', 'sudoku', 'sud6'], ['puzzles', 'kakuro', 'Kakuro', 'Sums in a crossword', 'kakuro', 'kak'], ['quizzes', 'quiz', 'Five questions', 'General knowledge', 'quiz', 'trivia'], ['quizzes', 'globe', 'Capitals', 'Five countries, four choices each', 'capitals', 'capitals'], ['quizzes', 'deep', 'The Deep', 'The rarer your answer, the deeper you sink', 'deep', 'deep'], ['insurance', 'brolly', 'Insurance five', 'Five questions from the trade', 'insurance-five', 'insurance'], ['insurance', 'letters', 'Trade word', 'Five letters, all from insurance', 'trade-word', 'trade'], ['insurance', 'plan', 'Today\'s risk', 'A made-up site to look over', 'risk', 'risk']];
const BOARDS = ['five', 'sud6', 'sud9', 'kak', 'trade'], puzOf = b => PUZ.find(p => p[5] === (b === 'sud9' ? 'sud6' : b));
const puzSub = p => (BOARDS.some(b => puzOf(b) === p && halfDone(b)) ? 'Part done. Pick up where you left off.' : wonToday(p[5]) ? 'Done today. Play again if you like.' : p[3]);
// Home shows one puzzle: the one you left half done, or else today's.
function puzzleBlock() {
  const mine = PUZ.filter(p => has(p[0]) && p[4] !== 'risk'); if (!mine.length) return null;
  const left = BOARDS.find(b => halfDone(b) && mine.includes(puzOf(b))), fresh = mine.filter(p => !wonToday(p[5])), p = left ? puzOf(left) : (fresh.length ? fresh : mine)[mod(dayNum(), (fresh.length ? fresh : mine).length)];
  return block(left ? 'Pick up where you left off' : 'Today\'s puzzle', h('div', { class: 'one' }, h('span', { class: 'ic', html: ICON[p[1]] }), h('div', {}, h('p', { class: 'say' }, p[2]), h('p', {}, left ? 'It is just as you left it.' : fresh.length ? p[3] + '.' : 'You have done the lot today. Go again if you like.'))),
    h('div', { class: 'row' }, btn(left ? 'Resume' : 'Play', 'next', () => { if (left === 'sud9' || left === 'sud6') S.games.sudN = left === 'sud9' ? 9 : 6; if (left) S.games.shelf[left].want = true; save(); go(p[4]); }, 'main'), link('All the puzzles', null, 'puzzles')));
}
function weekBlock() { const me = weekPts(); return block('This week, side by side', h('div', { class: 'bars' }, [[S.name || 'You', me, ''], ['Family', 240, sample()]].map(([n, v, t]) => h('div', {}, h('div', { class: 't' }, h('span', {}, n, ' ', t), h('span', {}, v)), h('div', { class: 'b' }, h('i', { style: { width: Math.min(100, v / Math.max(300, me, 240) * 100) + '%' } }))))), h('p', { class: 'note' }, 'Your points are real and start again each Monday. The family score is made up, because the two phones cannot share a score yet. ' + (streak() ? 'Your run is ' + plural(streak(), 'day') + '.' : 'Finish one puzzle to start a run.'))); }
function puzzlesPage() { return page('Puzzles', 'New ones every day, and more whenever you want them. Nothing is against the clock.', h('div', {}, PUZ.filter(p => p[0] !== 'insurance' || has('insurance')).map(p => goRow(p[1], p[2], puzSub(p), p[4]))), weekBlock()); }

/* Comics */
function comicsPage() {
  const added = h('div'); DB.all('comic').then(a => into(added, ...a.map(c => h('figure', { class: 'strip', style: { 'margin-bottom': '20px' } }, h('h3', {}, c.title), h('img', { src: c.url, alt: c.title, style: { width: '100%', display: 'block' } })))));
  return page('Comics', 'The Gaffer, his assistant Pip, and a whippet called Var.', added, STRIPS.filter(s => (!s.auto || S.strip === 'yes') && (!s.on || has(s.on))).map(s => h('div', { style: { 'margin-bottom': '24px' } }, h('p', { class: 'kick' }, s.date, s.auto && sample('Sample of a daily strip')), strip(s))), h('p', { class: 'note' }, 'These were drawn by hand for the prototype. In the real app a new one could be drawn from the day\'s page, and a person would say yes to it first. It would never joke about a sad story.'));
}
const comicBlock = () => { const top = S.teams.length && matchStrip(nextFor(S.teams.find(nextFor))), a = STRIPS.filter(x => x !== top && (!x.auto || S.strip === 'yes') && (!x.on || has(x.on))), s = top ? a[mod(dayNum(), a.length)] : a[0]; return h('section', { class: 'block' }, h('h2', {}, 'The Gaffer'), strip(s), h('div', { class: 'row' }, link('The comic shelf', 'strip', 'comics'))); };

/* A note from the family */
function noteBlock() {
  const pic = h('div'); DB.all('note').then(a => { if (a[0]) pic.append(h('img', { src: a[0].url, alt: 'A photo with the note', style: { width: '100%', display: 'block', 'margin-top': '16px' } })); });
  return h('section', { class: 'block bare' }, h('h2', {}, 'A note for you'), h('div', { class: 'letter', style: { 'margin-top': '4px', 'margin-bottom': '6px' } }, h('p', { class: 'hand' }, S.note || h('span', { class: 'slot' }, 'A note can go here.')), pic), !S.note && h('p', { class: 'note' }, 'You can write one from the menu, under The desk.'));
}
function deskPage() {
  const ta = h('textarea', { id: 'desk-note', maxlength: 400, placeholder: 'Write your note here', oninput: e => { S.note = e.target.value; save(); } }); ta.value = S.note;
  const shelf = h('div'), title = h('input', { type: 'text', id: 'comic-title', maxlength: 60, placeholder: 'Title of the comic' });
  const file = (t, f) => h('label', { class: 'btn pickfile' }, ic('strip'), h('span', {}, t), h('input', { type: 'file', accept: 'image/*', 'aria-label': t, onchange: async e => { const x = e.target.files[0]; e.target.value = ''; if (!x) return; try { const im = await loadPic(URL.createObjectURL(x)), k = Math.min(1, 1100 / im.width), c = h('canvas', { width: im.width * k, height: im.height * k }); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); await f(c.toDataURL('image/jpeg', .85)); } catch { toast('That picture could not be opened. Try another.'); } } }));
  const fill = async () => { const a = await DB.all('comic'), n = await DB.all('note'); into(shelf, ...a.map(c => h('div', { class: 'teamrow' }, h('div', { class: 'hd' }, h('h3', {}, c.title), btn('Remove', null, async () => { await DB.drop(c.id); fill(); }, 'quiet')))), ...n.map(c => h('div', { class: 'teamrow' }, h('div', { class: 'hd' }, h('h3', {}, 'Photo with your note'), btn('Remove', null, async () => { await DB.drop(c.id); fill(); }, 'quiet'))))); }; fill();
  const ok = h('div'), drawOk = () => into(ok, h('div', { class: 'grid2', style: { 'margin-top': '14px' } }, btn('Put it on the page', null, () => { S.strip = 'yes'; save(); drawOk(); }, '', { 'aria-pressed': String(S.strip === 'yes') }), btn('Not this one', null, () => { S.strip = 'no'; save(); drawOk(); }, '', { 'aria-pressed': String(S.strip === 'no') }))); drawOk();
  return page('The desk', 'For whoever sets the page up. The reader would never see it in the real app.', block('Your note', h('label', { class: 'f', for: 'desk-note', style: { 'margin-top': 0 } }, 'It shows on the welcome and the home page'), ta, h('div', { class: 'row' }, file('Add a photo', async u => { for (const p of await DB.all('note')) await DB.drop(p.id); await DB.put({ kind: 'note', url: u, title: 'Note' }); fill(); toast('The photo is with your note.'); }))),
    block('Today\'s automatic comic', h('p', { style: { 'margin-bottom': '12px' } }, 'You would get one like this each morning, made from that day\'s page, and decide.'), strip(STRIPS[0]), ok), block('Add a comic by hand', h('label', { class: 'f', for: 'comic-title', style: { 'margin-top': 0 } }, 'Title'), title, h('div', { class: 'row' }, file('Choose the picture', async u => { await DB.put({ kind: 'comic', url: u, title: title.value.trim() || 'A comic for you' }); title.value = ''; fill(); toast('It is on the comic shelf.'); })), shelf), h('p', { class: 'note' }, 'For now this only changes the copy on this phone. Sending things to another phone needs the real app.'));
}

/* Settings and About */
function lookPage() {
  const el = h('div');
  const draw = () => { dress(); into(el, block('Text size', h('div', { class: 'sizes' }, [['normal', 'Normal'], ['large', 'Large'], ['largest', 'Largest']].map(([k, t]) => h('button', { type: 'button', class: 'btn', 'aria-pressed': String(S.size === k), onclick: () => { S.size = k; save(); draw(); } }, h('b', {}, 'Aa'), h('small', {}, t))))),
    block('Look', h('p', {}, S.look ? 'You have kept ' + lookNow().name + '.' : 'It changes every day. Today is ' + lookNow().name + '.'), h('div', { class: 'row', style: { 'margin-bottom': '14px' } }, btn('A new look each day', null, () => { S.look = null; save(); draw(); }, 'wide', { 'aria-pressed': String(!S.look) })), h('div', { class: 'looks' }, LOOKS.map(l => h('button', { type: 'button', 'aria-pressed': String(S.look === l.id), onclick: () => { S.look = l.id; save(); draw(); } }, h('span', { style: { background: { ink: '#f8e7cd', glass: '#04252c', swiss: '#f6f6f1', archive: '#0a0a0a' }[l.orb] + ` url(art/${{ ink: 'ink-orrin.webp', glass: 'glass-orrin.webp', swiss: 'swiss-orrin.webp', archive: 'archive-orbit.webp' }[l.orb]}) center ${l.orb === 'ink' ? '15%/76%' : '/82%'} no-repeat`.replace('center 15%', '50% 15%') } }), h('b', {}, l.name)))), h('p', { class: 'note' }, 'There is room for more. Anyone who adds a look will see it join the rotation.')),
    block('Lettering', h('div', { class: 'grid2' }, [['look', 'As it comes'], ['plain', 'Plain and clear'], ['book', 'Like a book']].map(([k, t]) => btn(t, null, () => { S.font = k; save(); draw(); }, '', { 'aria-pressed': String(S.font === k) })))),
    block('You', h('label', { class: 'f', for: 'my-name', style: { 'margin-top': 0 } }, 'What should it call you?'), h('input', { type: 'text', id: 'my-name', maxlength: 24, value: S.name, oninput: e => { S.name = e.target.value; save(); } }), tick('ns2', 'No football spoilers', 'Hide every score until I ask for it', S.spoil, on => { S.spoil = on; shown.clear(); save(); })),
    block('Start again', h('p', {}, 'Go back to the welcome and forget everything on this phone, including scores and kept pictures.'), h('div', { class: 'row' }, btn('Start again', null, () => sheet('Forget everything?', h('div', {}, h('p', {}, 'Your picks, scores and kept pictures will go. It cannot be undone.'), h('div', { class: 'row' }, btn('Yes, start again', null, async () => { await DB.clear(); try { localStorage.removeItem(KEY); } catch {} S = structuredClone(DEFAULTS); shut(); dress(); go('welcome'); }, 'main'), btn('No, keep it', null, shut)))))))); };
  draw(); return page('Settings', null, el);
}
function aboutPage() {
  const ta = h('textarea', { id: 'more-please', maxlength: 500, placeholder: 'More steam trains, fewer Kakuros', oninput: e => { S.comment = e.target.value; save(); } }); ta.value = S.comment;
  return page('About this app', null, h('p', { class: 'lead', style: { color: 'var(--ink)' } }, 'Gaffa is a morning page made for one person at a time. It takes about five minutes.'),
    block('How it is set up', h('p', {}, 'It borrows from other Dismal Studio projects. The looks and the orb come from Nhuum, the words and idioms from Lull, The Deep from Cthulhoo and the guitar from Cadence. Everything you tick, score or keep stays on this phone.')),
    block('What is in it to begin with', h('p', {}, 'Four football teams, an insurance page with famous losses, odd policies and a risk to look over, daily words and facts, corporate waffle, puzzles and quizzes, a short brief on Japan and Korea, market closes, comics, pictures and a riff a week.')),
    block('Change what is in it', h('p', { style: { 'margin-bottom': '6px' } }, 'Tick what you want. The home page follows straight away.'), interestTicks(), h('label', { class: 'f', for: 'more-please' }, 'What would you like more of, or less of?'), ta, h('div', { class: 'row' }, btn('Copy it to send', null, async () => { if (!ta.value.trim()) { ta.focus(); return; } try { await navigator.clipboard.writeText(ta.value); toast('Copied. Paste it into a message.'); } catch { ta.select(); toast('Press and hold the words, then choose Copy.'); } })), h('p', { class: 'note' }, 'Saved on this phone. In the real app it would send itself.')),
    block('What is still a sample', h('p', {}, 'This is a first prototype. The football and news were looked up by hand on ' + NEWS.checked + ' and will not update. The family score, "What\'s this?" and the automatic comic are samples. The rest works.')),
    h('p', { class: 'note' }, 'Guitar sounds are from GeneralUser GS by S. Christian Collins. The sample harbour picture was made with AI for another project.'));
}

/* Home */
function homePage() {
  const hr = now().getHours(), hi = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening'; const orb = mountOrb(surprise), L = lookNow();
  const lookLine = h('div', { class: 'lookline' }, h('span', {}, S.look ? 'You have kept ' + L.name + '.' : 'Today\'s look is ' + L.name + '.'), btn(S.look ? 'Change it each day' : 'Keep this one', null, () => { S.look = S.look ? null : L.id; save(); dress(); const y = scrollY; route(true); scrollTo(0, y); toast(S.look ? L.name + ' stays until you say otherwise.' : 'A new look each day again.'); }, 'quiet'));
  return h('div', {}, h('header', { class: 'mast' }, h('h1', { class: 'word' }, 'Gaffa'), h('p', { class: 'date' }, hi + (S.name ? ', ' + S.name : '') + '. ', h('span', {}, now().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }) + '.'))), S.teams.length ? footballBlock() : null,
    h('section', { class: 'spin', 'aria-label': 'A surprise' }, h('div', { class: 'hero' }, h('div', { class: 'herotext' }, btn('Surprise me', null, orb.spin, 'main'), h('p', { class: 'small soft' }, 'Or flick the orb with your thumb.')), orb.el), lookLine),
    builtBlock(), has('insurance') ? insuranceBlock() : null,
    deckBlock(), puzzleBlock(),
    S.note ? noteBlock() : null, briefBlock(), has('comics') ? comicBlock() : null, has('engineering') ? h('section', { class: 'block' }, dailyCard('eng'), h('div', { class: 'row', style: { 'margin-top': '10px' } }, link('Move 100 megawatts', 'bolt', 'engineering'))) : null,
    has('photos') || has('guitar') ? h('section', { class: 'block' }, has('photos') && goRow('cam', 'Make a postcard', 'Or a comic, from any photo', 'pictures'), has('guitar') && goRow('guitar', 'Riff of the week', RIFFS[mod(weekNum(), RIFFS.length)].name, 'guitar')) : null,
    has('work') ? plateBlock() : null, h('footer', { class: 'foot' }, h('p', { class: 'say' }, 'That\'s your lot for today.'), h('p', { class: 'soft' }, 'See you tomorrow.')));
}

/* Welcome */
function welcome() {
  const root = h('div', { class: 'hello' });
  const step = (n, ...k) => { into(root, h('p', { class: 'step' }, 'Step ' + n + ' of 3'), ...k.flat()); scrollTo(0, 0); };
  const one = () => step(1, h('h1', {}, 'Hello' + (S.name ? ', ' + S.name : '') + '. This is Gaffa.'), h('p', { class: 'lead' }, 'It is one page for your mornings, put together for you.'), h('div', { class: 'letter' }, h('p', { class: 'hand' }, S.note || h('span', { class: 'slot' }, 'A note can go here.')), !S.note && h('p', { class: 'note' }, 'Write one from the menu, under The desk.')), h('div', { class: 'grow' }), btn('Next', 'next', two, 'main wide'), h('div', { class: 'row' }, btn('Bigger text', null, bigger, 'quiet'), btn('Skip to the page', null, fin, 'quiet')));
  const two = () => { const q = h('div', { class: 'chips' }, S.teams.map(t => h('span', { class: 'chip' }, h('i', { style: { background: club(t)[2] } }), cname(t)))); step(2, h('h1', {}, 'What do you like?'), h('p', { class: 'lead' }, 'Untick anything you could do without. You can change your mind at any time.'), h('div', { style: { margin: '18px 0' } }, interestTicks()), h('p', { style: { 'margin-bottom': '10px' } }, 'These teams are there to start you off.'), q, h('div', { class: 'row' }, btn('Back', 'back', one), btn('Build my page', 'next', three, 'main'))); };
  const three = () => { const names = [S.teams[0] && cname(S.teams[0]), 'The orb', ...S.picks.map(p => INTERESTS[p][0])].filter(Boolean).slice(0, 6), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; step(3, h('h1', {}, 'Building your page'), h('div', { class: 'pile', 'aria-hidden': 'true' }, names.map((n, i) => h('div', { style: { '--i': i, '--dx': (i % 2 ? 90 : -90) + 'px', '--rot': (i % 2 ? 14 : -14) + 'deg', '--end': [-1.2, 1, -.6, 1.3, -.9, .5][i] + 'deg' } }, n))), h('div', { class: 'grow' }), h('p', { class: 'lead', role: 'status' }, 'Shuffling it together…')); setTimeout(() => { if (!root.isConnected) return; root.querySelector('h1').textContent = 'It\'s ready.'; const l = root.lastChild; l.replaceWith(btn('Open my page', 'next', fin, 'main wide')); }, calm ? 200 : names.length * 240 + 800); };
  const fin = () => { S.done = true; save(); go('home'); };
  one(); return root;
}
function bigger() { const o = ['normal', 'large', 'largest'], i = (o.indexOf(S.size) + 1) % 3; S.size = o[i]; save(); dress(); toast(['Normal text.', 'Large text.', 'Largest text. Tap again to go back to normal.'][i]); }

/* Menu and moving about */
const PAGES = { home: homePage, 'for-you': forYouPage, football: footballPage, cards: () => page('Today\'s cards', null, ['word', 'idiom', 'fact', 'waffle'].map(k => h('div', { class: 'block' }, dailyCard(k)))), news: newsPage, engineering: engPage, puzzles: puzzlesPage, comics: comicsPage, pictures: () => page('Pictures', null, picturesPage()), guitar: () => page('Riff of the week', null, guitarPage()), desk: deskPage, look: lookPage, about: aboutPage,
  five: () => gamePage('Five Letters', fiveLetters()), sudoku: () => page('Sudoku', null, sudokuPage()), kakuro: () => page('Kakuro', null, kakuroPage()), quiz: () => page('Five questions', null, quizPage('trivia')), insurance: insurancePage, losses: lossesPage, slips: slipsPage, ledger: ledgerPage, risk: riskPage, 'insurance-five': () => page('Insurance five', null, quizPage('insurance')), 'trade-word': () => gamePage('Trade word', fiveLetters(true)), capitals: () => page('Capitals', null, quizPage('capitals')), deep: () => page('The Deep', 'Name something true. The rarer it is, the further down you go.', deepPage()), welcome: null };
function menu() { const to = p => () => { shut(); go(p); }; sheet('Menu', h('div', {}, [['you', 'Built for you', 'Choose what is on your page', 'for-you'], ['ball', 'Football', S.teams.length ? plural(S.teams.length, 'team') : 'Pick a team', 'football'], ['brolly', 'Insurance', 'Losses, odd policies and a risk', 'insurance'], ['cards', 'Today\'s cards', 'Words, facts and waffle', 'cards'], ['letters', 'Puzzles and quizzes', streak() ? 'Your run is ' + plural(streak(), 'day') : PUZ.length + ' to choose from', 'puzzles'], ['news', 'News', 'Japan, Korea, insurance and markets', 'news'], ['bolt', 'Engineering', 'Facts and a bench to play on', 'engineering'], ['strip', 'Comics', 'The Gaffer and friends', 'comics'], ['cam', 'Pictures', 'Postcards and comics from photos', 'pictures'], ['guitar', 'Guitar', 'The riff of the week', 'guitar'], ['cog', 'Settings', 'Text size, look and lettering', 'look'], ['about', 'About this app', 'How it works and how to change it', 'about'], ['pen', 'The desk', 'Notes and comics for the page', 'desk']].map(([i, t, s, p]) => goRow(i, t, s, to(p))))); }
let leave = null, keyFn = null;
function route(keep) {
  Voice.stop(); leave?.(); leave = keyFn = null; shut(); let p = location.hash.slice(1); if (!(p in PAGES)) p = 'home'; if (!S.done && p === 'home') p = 'welcome';
  const main = $('main'), hello = p === 'welcome'; $('.bar').hidden = hello; main.className = hello ? '' : 'wrap'; const el = hello ? welcome() : PAGES[p](); into(main, el);
  const inner = el.children && [...el.querySelectorAll('div')].find(x => x._key || x._leave); if (inner) { leave = inner._leave || null; keyFn = e => inner._key?.(e); }
  if (keep !== true) { scrollTo(0, 0); const t = el.querySelector('h1'); if (t && p !== 'home') { t.tabIndex = -1; t.focus({ preventScroll: true }); t.style.outline = 'none'; } }
}
document.addEventListener('keydown', e => { if (keyFn && !/INPUT|TEXTAREA/.test(e.target.tagName) && !$('#sheet')?.open) keyFn(e); });
{
  $('.bar').append(h('div', {}, h('button', { type: 'button', onclick: () => { if (location.hash === '#home' || !location.hash) scrollTo({ top: 0, behavior: 'smooth' }); else go('home'); } }, h('span', { class: 'mini', 'aria-hidden': 'true' }), 'Home'), h('button', { type: 'button', style: 'margin-left:auto', 'aria-label': 'Change text size', onclick: bigger }, h('span', { style: { 'font-size': '.95rem' } }, 'A'), h('span', { style: { 'font-size': '1.5rem', 'margin-left': '-7px' } }, 'A')), h('button', { type: 'button', onclick: menu }, 'Menu', ic('menu'))));
  dress(); addEventListener('hashchange', () => route()); let day = dayNum(); document.addEventListener('visibilitychange', () => { if (!document.hidden && dayNum() !== day) { day = dayNum(); dress(); route(); } }); route();
}
