// The book of the week, and the thinker who goes with it. The words and their sources are in js/data-books.js.
'use strict';
const Books = (() => {
  const FIRST = Math.floor((Date.UTC(2026, 11, 21) / DAY + 3) / 7); // the week the first book came out
  const KIND = { economist: 'Economists', philosopher: 'Philosophers', psychologist: 'Psychologists', society: 'Society' };
  const now1 = () => BOOKS[mod(weekNum() - FIRST, BOOKS.length)];
  const monday = () => { const d = now(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long' }); };

  // A plain cloth cover of our own, with a mark for the kind of thinker. No real cover is copied.
  const MARK = {
    economist: '<path d="M20 70V56M32 70V44M44 70V50M56 70V32"/>', philosopher: '<circle cx="38" cy="51" r="19"/><circle cx="38" cy="51" r="11"/><circle cx="38" cy="51" r="3"/>',
    psychologist: '<path d="M38 70c-16 0-22-10-22-19s7-18 20-18 20 7 20 16-7 14-16 14-13-5-13-11 4-9 9-9 8 3 8 7"/>', society: '<circle cx="28" cy="43" r="8"/><circle cx="48" cy="43" r="8"/><circle cx="38" cy="60" r="8"/>'
  };
  const cover = b => h('span', { class: 'cover', html: `<svg viewBox="0 0 72 102" aria-hidden="true"><path d="M5 96h61v5H8a3 3 0 0 1-3-3z" class="pages"/><path d="M4 1h64v95H4z" class="cloth"/><path d="M11 1v95" class="hinge"/><path d="M17 8h44v81H17z" class="rule"/><g class="mark" transform="translate(10.5 12) scale(.75)">${MARK[b.kind]}</g></svg>` });

  const parts = b => [['The book', b.book], [b.who, b.idea], ['Where they meet', b.meet]];
  const said = b => `${b.title}, by ${b.by}, with ${b.who}. ` + parts(b).map(x => x.join('. ')).join(' ') + ' ' + b.ask;
  const chew = b => h('p', { class: 'eg' }, h('b', {}, 'To chew on. '), b.ask);

  /* This week, on three cards: the book, the thinker, and where they meet */
  function page1() {
    const b = now1(), read = t => h('div', { class: 'row' }, Voice.button(t));
    return page('Book of the week', null, deck('book', [
      () => h('div', { class: 'book' }, h('div', { class: 'top' }, cover(b), h('div', {}, h('p', { class: 'kick' }, 'From Monday ' + monday()), h('h2', { class: 'say' }, b.title), h('p', {}, b.by), h('p', { class: 'small soft' }, b.sort + ', ' + b.y))), h('p', {}, b.book), h('p', { class: 'eg' }, h('b', {}, b.theme), ' Read it with ' + b.who + '.'), read(() => said(b))),
      () => h('div', { class: 'book' }, h('p', { class: 'kick' }, 'The thinker'), h('h2', { class: 'say' }, b.who), h('p', { class: 'small soft' }, b.job), h('p', { class: 'big1' }, b.idea), h('p', { class: 'note' }, b.work + '.'), read(b.who + '. ' + b.idea)),
      () => h('div', { class: 'book' }, h('p', { class: 'kick' }, 'Where they meet'), h('h2', { class: 'say' }, b.theme), h('p', { class: 'big1' }, b.meet), chew(b), srcs(b.src), h('div', { class: 'row' }, link('The whole shelf', 'book', 'books'), Voice.button(b.meet + ' ' + b.ask)))
    ]));
  }

  /* Every book, to look back at or ahead to */
  function shelf() {
    let f = 'All'; const chips = h('div', { class: 'chips', style: { 'margin-bottom': '14px' } }), list = h('div'), today = now1();
    const row = b => foldRow(b.title, b.by + ', with ' + b.who + (b === today ? '. This week' : ''), () => h('div', { class: 'book' }, h('p', { class: 'small soft' }, b.sort + ', ' + b.y), parts(b).map(([t, x]) => [h('h4', {}, t), h('p', {}, x)]), chew(b), srcs(b.src)), said(b));
    const draw = () => { Voice.stop(); into(chips, ...['All', ...Object.keys(KIND)].map(k => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === f), onclick: () => { f = k; draw(); } }, KIND[k] || k))); into(list, ...BOOKS.filter(b => f === 'All' || b.kind === f).map(row)); };
    draw();
    return page('The bookshelf', BOOKS.length + ' books, each with a thinker. Tap one to open it.', chips, list, h('p', { class: 'note' }, 'A new one comes out each Monday, in this order. The write-ups are our own, and so are most of the pairings. The facts were checked at the sources shown on 24 December 2026.'), h('div', { class: 'row' }, link('This week\'s book', 'book', 'book')));
  }
  return { page: page1, shelf, now: now1, first: FIRST };
})();
