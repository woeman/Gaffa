// The bar along the bottom, the orb at the top, and moving sideways: from card to card on a page, then from page to page.
'use strict';
const TABS = [['home', 'Orb', 'spark'], ['news', 'News', 'news'], ['insurance', 'Insurance', 'brolly'], ['puzzles', 'Play', 'jigsaw'], ['more', 'More', 'more']];
const tabs = () => TABS.filter(t => t[0] !== 'insurance' || has('insurance'));
// Where each page belongs, so the bar still shows where you are. Anything not listed is under More.
const UNDER = { story: 'news', brief: 'news', bubble: 'news', chart: 'news', losses: 'insurance', slips: 'insurance', ledger: 'insurance', risk: 'insurance', 'insurance-five': 'insurance', 'trade-word': 'insurance', five: 'puzzles', circle: 'puzzles', allotment: 'puzzles', quiz: 'puzzles', capitals: 'puzzles', deep: 'puzzles', cards: 'puzzles' };
// Pages that have gone, and where an old link or bookmark to one leads now.
const GONE = { sudoku: 'puzzles', kakuro: 'puzzles', football: 'more' };
const here = () => { let p = location.hash.slice(1).split('/')[0]; if (Object.hasOwn(GONE, p)) { p = GONE[p]; history.replaceState(history.state, '', '#' + p); } return Object.hasOwn(PAGES, p) ? p : 'home'; };
const tabOf = p => { const t = TABS.some(x => x[0] === p) ? p : UNDER[p] || 'more'; return tabs().some(x => x[0] === t) ? t : 'more'; };

const tabBar = h('nav', { class: 'tabs', 'aria-label': 'Pages' });
function drawTabs() {
  const on = tabOf(here());
  into(tabBar, h('div', {}, tabs().map(([p, name, icon]) => h('button', { type: 'button', 'data-tab': p, 'aria-current': p === on ? (here() === p ? 'page' : 'true') : null, onclick: () => { if (here() === p) { Surprise.close(); scrollTo(0, 0); } go(p); } }, ic(icon), h('span', {}, name)))));
}

/* One orb for the whole app. It is large on the first page and sits beside the title on the others. */
const Orb = (() => {
  const stage = h('div', { class: 'stage' }), text = h('div', { class: 'otext' }), el = h('header', { class: 'orbtop' }, stage, text); let orb = null;
  // On the first page the orb is as large as the room left for it.
  new ResizeObserver(() => requestAnimationFrame(() => stage.style.setProperty('--room', Math.floor(Math.min(stage.clientWidth, stage.clientHeight * 1.12)) + 'px'))).observe(stage);
  function seat() { if (orb?.look === lookNow().id) return; orb?.stop(); orb = mountOrb(Surprise.show); into(stage, orb.el); }
  return { el, seat, say: (...x) => into(text, ...x), spin: () => orb.spin(), focus: () => $('.grip', stage)?.focus({ preventScroll: true }) };
})();

/* A page of cards: one at a time, with Back, a count and Next. The address keeps the place, so coming back from a story returns to it. */
function deck(name, list) {
  const body = h('div', { class: 'card' }), count = h('span', { role: 'status' }), foot = h('nav', { class: 'pager', 'aria-label': 'Cards on this page' }), el = h('div', { class: 'deck' }, body, foot);
  // "want" is the card asked for. While the news is still loading there may be fewer cards than that, so it is kept until they arrive.
  let want = Math.max(0, (parseInt(location.hash.split('/')[1], 10) || 1) - 1), at = 0, cards = [];
  const back = btn('Back', 'back', () => el.turn(-1)), next = h('button', { type: 'button', class: 'btn main', onclick: () => at < cards.length - 1 ? el.turn(1) : el.jump(0) }); into(foot, back, count, next);
  function show(dir) {
    Voice.stop(); at = Math.min(want, cards.length - 1); into(body, cards[at]()); body.className = 'card' + (dir > 0 ? ' fwd' : dir < 0 ? ' rev' : '');
    const last = at === cards.length - 1; foot.hidden = cards.length < 2; back.classList.toggle('gone', !at); count.textContent = (at + 1) + ' of ' + cards.length;
    into(next, h('span', {}, last ? 'To the first' : 'Next'), last ? null : ic('next'));
    if (here() === name && at === want) history.replaceState(history.state, '', '#' + name + (at ? '/' + (at + 1) : ''));
  }
  el.turn = d => { if (!cards[at + d]) return false; want = at + d; if (!want && document.activeElement === back) next.focus({ preventScroll: true }); show(d); scrollTo(0, 0); return true; };
  el.jump = n => { want = n; show(n - at); scrollTo(0, 0); };
  el.set = (a, n) => { cards = a.filter(Boolean); if (n != null) want = n; show(0); };
  if (list) el.set(list);
  return el;
}

const tiles = list => h('div', { class: 'tiles' }, list.filter(Boolean).map(([icon, name, sub, to]) => h('button', { type: 'button', class: 'tile', onclick: typeof to === 'function' ? to : () => go(to) }, ic(icon), h('b', {}, name), sub && h('small', {}, sub))));

/* Sideways: the next card if there is one, or else the next page along the bar. */
let slide = 0;
function sideways(d) {
  if ($('#sheet')?.open || Surprise.open()) return; if ($('main .deck')?.turn(d)) return;
  const p = here(), t = tabs().map(x => x[0]), i = t.indexOf(p); if (i < 0 || !t[i + d]) return;
  slide = d; go(t[i + d]);
}
function swipes(el) {
  let s = null; const NOT = '.grip,.plot,input,textarea,select,canvas,.tab,.ring,.allot,.fl,.keys,.plan';
  el.addEventListener('touchstart', e => { const t = e.touches[0]; s = e.touches.length === 1 && !e.target.closest(NOT) && t.clientX > 22 && t.clientX < innerWidth - 22 && (visualViewport?.scale ?? 1) < 1.02 ? { x: t.clientX, y: t.clientY, at: e.timeStamp } : null; }, { passive: true });
  el.addEventListener('touchend', e => { if (!s) return; const t = e.changedTouches[0], x = t.clientX - s.x, y = t.clientY - s.y, ms = e.timeStamp - s.at; s = null; if (ms < 800 && Math.abs(x) > 55 && Math.abs(x) > 2 * Math.abs(y) && !String(getSelection?.() || '')) sideways(x < 0 ? 1 : -1); }, { passive: true });
  el.addEventListener('touchcancel', () => { s = null; }, { passive: true });
}
