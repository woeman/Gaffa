// What the orb says when it is flicked: a word, an idiom or a fact from Lull, leaning towards what the reader likes.
// It never uses the news, or anything marked serious.
'use strict';
const TOPICS = {
  words: ['Words and idioms', 'Where they come from'], history: ['History and ideas', 'Empires, laws and philosophers'], space: ['Space', 'Planets, moons and the Sun'],
  nature: ['Nature and the body', 'Creatures, hearts and lungs'], science: ['Science and numbers', 'Physics, chemistry and maths'], earth: ['Places and the planet', 'Rocks, oceans and wonders'],
  power: ['Electricity and machines', 'The grid, jets and radio'], cars: ['Cars and engines', 'What goes on under the bonnet'], money: ['Money', 'Banks, coins and prices'],
  arts: ['Art, books and film', 'And a few old myths'], music: ['Music', 'Pianos, violins and sitars']
};
// An interest that is switched off takes its topic with it, unless that topic is ticked.
const TOPIC_OF = { words: 'words', engineering: 'power', markets: 'money', guitar: 'music' };

const Surprise = (() => {
  const word = (w, today) => ({ id: 'w:' + w.word, topic: 'words', kick: today ? 'Word of the day' : 'A word', title: w.word, text: [w.root, w.note] });
  const idiom = (i, today) => ({ id: 'i:' + i.idiom, topic: 'words', kick: today ? 'Idiom of the day' : 'An idiom', title: i.idiom, text: [i.means, i.origin] });
  const fact = ([topic, text, station, from, to]) => ({ id: 'f:' + text.slice(0, 48), topic, kick: TOPICS[topic][0], text: [text], station, src: to && [from, to] });
  const words = [...new Map(LULL.words.concat(LULL_MORE.words.map(w => ({ word: w.word, root: w.note, note: w.root }))).map(w => [w.word, w])).values()];
  const all = [...words.map(w => word(w)), ...LULL.idioms.map(i => idiom(i)), ...LULL_MORE.facts.map(fact)];
  // The same two that Today's cards open on.
  const daily = () => [word(LULL.words[mod(dayNum(), LULL.words.length)], true), idiom(LULL.idioms[mod(dayNum() * 7, LULL.idioms.length)], true)];

  // Something typed in under "Something else?", such as "steam trains", counts when a fact mentions it.
  const typed = () => S.own.flatMap(o => o.toLowerCase().split(/[^\p{L}\d]+/u)).filter(w => w.length > 3).map(w => w.replace(/s$/, ''));
  const wants = () => { const own = typed(); return x => S.likes.includes(x.topic) || (own.length > 0 && own.some(w => (' ' + (x.title || '') + ' ' + x.text.join(' ')).toLowerCase().includes(' ' + w))); };
  const off = topic => !S.likes.includes(topic) && Object.keys(TOPIC_OF).some(k => TOPIC_OF[k] === topic && !has(k));

  // Nothing comes round again until everything has been out once. The day's word and idiom are the exception: they can each turn up once a day.
  function pick(random = Math.random) {
    const d = dayNum(); if (S.orbDay.d !== d) S.orbDay = { d, out: [] };
    const today = daily().filter(x => !S.orbDay.out.includes(x.id) && !off('words')), skip = new Set(today.map(x => x.id)), open = all.filter(x => !off(x.topic) && !skip.has(x.id));
    let fresh = open.filter(x => !S.orbSeen.includes(x.id));
    if (!fresh.length) { const last = S.orbSeen.at(-1); S.orbSeen = []; fresh = open.filter(x => x.id !== last); }
    const like = wants(), liked = fresh.filter(like), some = liked.length > 0 && random() < .75;
    // Now and then it is the word or idiom of the day. Less often for someone who likes other things.
    const chance = S.likes.length && !S.likes.includes('words') ? .12 : .3;
    const x = today.length && random() < chance ? today[Math.floor(random() * today.length)] : (some ? liked : fresh)[Math.floor(random() * (some ? liked : fresh).length)];
    if (skip.has(x.id)) S.orbDay.out.push(x.id);
    if (!S.orbSeen.includes(x.id)) S.orbSeen.push(x.id); save();
    return { ...x, liked: like(x) };
  }

  /* The card. It sits under the orb and leaves it free, so another flick brings another card. */
  let el = null;
  const from = x => x.src ? ['From Lull, ', x.station, '. Source: ', h('a', { href: x.src[1], target: '_blank', rel: 'noopener' }, x.src[0]), '.'] : ['From Lull', x.station ? ', ' + x.station : '', '.'];
  function show() {
    Voice.stop(); shut(); const x = pick(), first = !el;
    if (first) {
      el = h('section', { class: 'orbcard', role: 'dialog', 'aria-label': 'From the orb', tabindex: -1 }); document.body.append(el); document.documentElement.toggleAttribute('data-pop', true);
    }
    const said = [x.title, ...x.text].filter(Boolean).map(t => /[.!?]$/.test(t) ? t : t + '.').join(' ');
    const body = h('div', { class: 'words pop' }, x.title ? h('p', { class: 'say' }, x.title) : null, x.text.map(t => h('p', { class: x.title ? '' : t.length > 150 ? 'say long' : 'say' }, t)), h('p', { class: 'by' }, from(x)));
    if (first) into(el, h('div', { class: 'top' }, h('p', { class: 'kick' }), btn('What I like', null, likesSheet, 'quiet'), btn('Close', null, () => close(true))), h('div', { class: 'live', 'aria-live': 'polite' }), h('div', { class: 'row' }));
    $('.kick', el).textContent = x.kick + (x.liked && x.topic !== 'words' ? ', as you like it' : ''); into($('.live', el), body); $('.live', el).scrollTop = 0;
    into(el.lastChild, btn('Another one', 'again', () => Orb.spin(), 'main'), Voice.button(said));
    if (first) el.focus({ preventScroll: true });
  }
  function close(back) { if (!el) return; Voice.stop(); el.remove(); el = null; document.documentElement.toggleAttribute('data-pop', false); if (back) Orb.focus(); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && el && !$('#sheet')?.open) close(true); });

  const topicTicks = () => h('div', { class: 'ticks' }, Object.entries(TOPICS).map(([k, [n, d]]) => tick('l-' + k, n, d, S.likes.includes(k), on => { S.likes = S.likes.filter(x => x !== k).concat(on ? k : []); save(); })));
  const likesSheet = () => { Voice.stop(); sheet('What do you like?', h('div', {}, h('p', { style: { 'margin-bottom': '10px' } }, 'The orb will lean towards these, with the odd surprise. Tick none and it mixes everything.'), topicTicks(), h('div', { class: 'row' }, btn('Done', null, shut, 'main wide')))); };
  return { show, close, pick, topicTicks, open: () => !!el, size: () => all.length };
})();
