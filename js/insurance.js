// The insurance page and its smaller pages. The words and their sources are in js/data-insurance.js.
'use strict';
const calmOnly = x => !x.serious;
const insTurn = (key, list) => list[turn(key, list.length)];

/* Cards */
const lossBody = l => [h('p', {}, l.text), h('p', { class: 'eg' }, l.left), srcs(l.src)];
const lossWords = l => `${l.title}. ${l.place}, ${l.y}. ${l.text} ${l.left}`;
const INS_CARDS = {
  loss: { on: 'insurance', name: 'A loss that changed something', get() { const l = insTurn('loss', INSURE.losses); return [l.title, [h('p', { class: 'kick' }, l.place + ', ' + l.y), lossBody(l)], lossWords(l)]; } },
  ledger: { on: 'insurance', name: 'From the old ledger', get() { const [t, x, s] = insTurn('ledger', INSURE.ledger); return [t, [h('p', {}, x), srcs(s)], `${t}. ${x}`]; } }
};

/* Would you write it? A real slip, your call, then what happened. */
const slips = () => S.games.slips || (S.games.slips = {});
function slipTally() {
  const mine = INSURE.offers.filter(o => slips()[o.id] === 'w'), hit = mine.filter(o => o.claim).length;
  return mine.length ? `Your book so far: ${plural(mine.length, 'slip')} written, ${hit || 'none'} with a claim.` : 'Your book is empty, which is one way to keep the loss ratio down.';
}
function slipCard(pick, again) {
  const el = h('div', { class: 'deckcard' }); let o = pick, open = false;
  const get = () => o || insTurn('offer', INSURE.offers);
  (function draw() {
    Voice.stop(); const x = get(), mine = slips()[x.id], seen = open || mine;
    const answer = v => () => { slips()[x.id] = v; open = true; save(); draw(); };
    into(el, h('p', { class: 'kick' }, 'Would you write it?', x.y && h('span', {}, x.y)), h('p', { class: 'say' }, x.ask), h('p', {}, x.detail),
      seen ? h('div', { class: 'pop', role: 'status' }, h('p', { class: 'eg' }, h('b', {}, mine === 'w' ? 'You wrote it. ' : 'You passed. '), x.after), h('p', { style: { 'margin-top': '12px' } }, h('span', { class: 'tag' }, x.tag)), srcs(x.src), h('p', { class: 'note' }, slipTally()))
        : h('div', { class: 'row' }, btn('Write it', 'pen', answer('w'), 'main'), btn('Pass', null, answer('p'))),
      again && h('div', { class: 'row' }, btn('Another slip', 'again', () => { another('offer'); o = null; open = false; draw(); }), Voice.button(() => `${x.ask}. ${x.detail}${slips()[x.id] ? ' ' + x.after : ''}`)));
  })();
  return el;
}

/* Today's risk: a made-up site, drawn as a plan. */
function riskPlan(r, tap) {
  const t = (x, y, w) => w ? `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${w}</text>` : '', id = 'hz' + r.id;
  const shape = p => ({
    b: ([, x, y, w, k, n]) => `<path d="M${x} ${y}h${w}v${k}h-${w}z" class="pb"/>${t(x + w / 2, y + k / 2, n)}`,
    h: ([, x, y, w, k, n]) => `<path d="M${x} ${y}h${w}v${k}h-${w}z" fill="url(#${id})" class="ph"/>${n ? `<path d="M${x + w / 2 - n.length * 4.6 - 3} ${y + k / 2 - 10}h${n.length * 9.2 + 6}v20h-${n.length * 9.2 + 6}z" class="pl"/>` : ''}${t(x + w / 2, y + k / 2, n)}`,
    t: ([, x, y, q, n]) => `<circle cx="${x}" cy="${y}" r="${q}" class="pb"/><circle cx="${x}" cy="${y}" r="${q * .82}" class="pt"/>${t(x, y, n)}`,
    l: ([, d]) => `<path d="${d}" class="pd"/>`, w: ([, d]) => `<path d="${d}" class="pw"/>`, s: ([, x, y, n]) => t(x, y, n), m: () => ''
  })[p[0]](p);
  const marks = r.plan.filter(p => p[0] === 'm').map(([, x, y, k]) => `<g class="pm" data-k="${k}"><circle cx="${x}" cy="${y}" r="22" fill="transparent"/><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + .5}" text-anchor="middle" dominant-baseline="central">${k}</text></g>`).join('');
  const el = h('div', { class: 'plan', role: 'img', 'aria-label': 'Sketch plan of ' + r.where.replace(/, .*$/, '').toLowerCase() + ', with four places marked A to D', html: `<svg viewBox="0 0 340 210"><defs><pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v7" class="pp"/></pattern></defs>${r.plan.map(shape).join('')}${marks}</svg>` });
  if (tap) el.querySelectorAll('.pm').forEach(g => g.addEventListener('click', () => tap(g.dataset.k)));
  return el;
}
const riskAt = n => INSURE.risks[mod(dayNum() * 5 + n, INSURE.risks.length)];
let riskStep = 0;
function riskBody() {
  const root = h('div');
  (function draw() {
    Voice.stop(); const r = riskAt(riskStep), opt = k => r.opts.find(o => o[0] === k); let pick = null; const loss = INSURE.losses.find(l => l.id === r.real);
    const out = h('div', { 'aria-live': 'polite' }), list = h('div', { class: 'ans' });
    const answer = k => {
      if (pick) return; pick = k; done('risk', 20);
      for (const b of list.children) { b.disabled = true; if (b.dataset.k === k) b.classList.add('mine'); }
      const mine = opt(k), ours = opt(r.pick), rest = r.opts.filter(o => o !== mine && o !== ours);
      into(out, h('div', { class: 'pop' },
        h('p', { class: 'eg' }, h('b', {}, mine[1] + '. '), mine[2], k === r.pick ? ' That is where we would start too.' : ''),
        k !== r.pick && [h('h3', { class: 'gap' }, 'Where we would start'), h('p', {}, h('b', {}, ours[1] + '. '), ours[2])],
        h('h3', { class: 'gap' }, 'The case against us'), h('p', {}, r.other),
        h('h3', { class: 'gap' }, 'What would change our mind'), h('ul', { class: 'asks' }, r.change.map(c => h('li', {}, c + '.'))),
        h('details', { class: 'gap' }, h('summary', { class: 'btn wide' }, 'The other ' + (rest.length === 2 ? 'two' : 'three')), rest.map(o => h('p', { style: { 'margin-top': '12px' } }, h('b', {}, o[1] + '. '), o[2]))),
        loss && h('details', { class: 'gap' }, h('summary', { class: 'btn wide' }, 'One that really happened'), h('div', { style: { 'padding-top': '14px' } }, h('h3', {}, loss.title), h('p', { class: 'kick', style: { 'margin-top': '6px' } }, loss.place + ', ' + loss.y), lossBody(loss))),
        h('p', { class: 'note' }, 'There is no score for agreeing. Looking one over counts towards your run.'),
        h('div', { class: 'row' }, btn('Another risk', 'again', () => { riskStep++; draw(); scrollTo(0, 0); }, 'main'), link('Insurance', 'brolly', 'insurance'))));
      out.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };
    for (const [k, name] of r.opts) list.append(h('button', { type: 'button', 'data-k': k, onclick: () => answer(k) }, h('span', { class: 'let' }, k), name));
    into(root, h('p', { class: 'say' }, r.name), h('p', { class: 'kick' }, r.where), riskPlan(r, answer), r.brief.map(b => h('p', { style: { 'margin-top': '10px' } }, b)),
      h('p', { class: 'q', style: { 'margin-top': '22px' } }, 'Where would you start?'), list, out);
  })();
  return root;
}
const riskPage = () => page('Today\'s risk', null, riskBody());

/* Shelves */
const foldRow = (title, sub, body, words) => { const box = h('div', { style: { 'padding-top': '10px' } }); let full = false; return h('details', { class: 'teamrow', ontoggle: e => { if (e.target.open && !full) { full = true; box.append(...tidy([body(), h('div', { class: 'row' }, Voice.button(words))])); } } }, h('summary', { class: 'fold' }, h('h3', {}, title), h('span', { class: 'small soft' }, sub)), box); };
function lossesPage() {
  const tags = ['All', 'Fire', 'Earthquake', 'Electrical', 'Wind and water', 'Supply chain', 'Japan', 'Korea']; let f = 'All';
  const chips = h('div', { class: 'chips', style: { 'margin-bottom': '14px' } }), list = h('div'), when = l => parseInt(l.y, 10);
  const draw = () => { Voice.stop(); into(chips, ...tags.map(k => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === f), onclick: () => { f = k; draw(); } }, k))); into(list, ...INSURE.losses.filter(l => f === 'All' || l.tags.includes(f)).sort((a, b) => when(b) - when(a)).map(l => foldRow(l.title, l.place + ', ' + l.y, () => lossBody(l), lossWords(l)))); };
  draw(); return page('Famous losses', 'Newest first. Tap one to open it.', chips, list, h('p', { class: 'note' }, 'Every one was checked at its source on ' + INSURE.checked + '.'));
}
const slipsPage = () => page('Would you write it?', 'Real slips, or near enough. Make your call before you look.', INSURE.offers.map(o => h('div', { class: 'block' }, slipCard(o))));
const ledgerPage = () => page('The old ledger', 'How the trade got its habits.', INSURE.ledger.map(([t, x, s]) => h('div', { class: 'block' }, h('h3', { style: { 'margin-bottom': '8px' } }, t), h('p', {}, x), srcs(s), h('div', { class: 'row' }, Voice.button(`${t}. ${x}`)))));

/* The page, and its place on the home page */
function riskTeaser() { const r = riskAt(0); return h('section', { class: 'block' }, h('h2', {}, 'Today\'s risk'), h('p', { class: 'say' }, r.name), h('p', { class: 'kick' }, r.where), riskPlan(r), h('div', { class: 'row' }, btn(wonToday('risk') ? 'Look again' : 'Look it over', 'plan', () => { riskStep = 0; go('risk'); }, 'main wide'))); }
function insurancePage() {
  const cartoon = has('comics') && STRIPS.find(s => s.on === 'insurance');
  return page('Insurance', 'Old losses, odd slips and somewhere to be difficult.', riskTeaser(), h('div', { class: 'block' }, dailyCard('loss')), h('div', { class: 'block' }, slipCard(null, true)), h('div', { class: 'block' }, dailyCard('ledger')),
    block('More of it', h('div', {}, goRow('news', 'Famous losses', INSURE.losses.length + ' of them, and what each one changed', 'losses'), goRow('pen', 'Would you write it?', INSURE.offers.length + ' odd slips to accept or decline', 'slips'), goRow('book', 'The old ledger', 'Coffee, pirates and stolen watches', 'ledger'), goRow('brolly', 'Insurance five', 'Five questions from the trade', 'insurance-five'), goRow('letters', 'Trade word', 'Five letters, all from insurance', 'trade-word'))),
    cartoon && h('div', { class: 'block' }, strip(cartoon)),
    h('p', { class: 'note' }, 'The sites in Today\'s risk are made up. Everything else is real, and carries its source. Checked on ' + INSURE.checked + '.'));
}
// Home: the risk and one card, which takes turns between a loss, a slip and the ledger.
function insuranceBlock() {
  const r = riskAt(0), k = dayNum() % 3;
  return h('section', { class: 'block' }, h('h2', {}, 'Insurance'), k === 0 ? dailyCard('loss') : k === 1 ? slipCard(null, true) : dailyCard('ledger'),
    h('div', { style: { 'margin-top': '14px' } }, goRow('plan', 'Today\'s risk', wonToday('risk') ? 'Seen it. Look again if you like.' : r.name, () => { riskStep = 0; go('risk'); }), goRow('brolly', 'The insurance page', 'Losses, odd slips and the old ledger', 'insurance')));
}
// For the orb. Nothing marked serious.
const insSurprises = () => [() => dailyCard('ledger'), () => { const a = INSURE.offers.filter(calmOnly); return slipCard(a[Math.floor(Math.random() * a.length)]); }];
