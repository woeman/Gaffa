// The Gaffer: an invented old football man, his assistant Pip and a whippet called Var. Drawn in code until illustrated pictures arrive.
'use strict';
const INK = '#1d1a16', L = `stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"`;
const P = {
  // x, y is where the feet are. look: -1 left, 1 right. mood: grump, shout, smug, sad
  gaffer(x, y, { s = 1, look = 1, mood = 'grump', arm = 'down', sit = false } = {}) {
    const brow = { grump: 'M-17-152l13 5M19-152l-13 5', shout: 'M-19-150l14 8M21-150l-14 8', smug: 'M-18-155q7-5 14 0M5-151l14-2', sad: 'M-18-148l13-6M20-148l-13-6' }[mood];
    const mouth = mood === 'shout' ? `<ellipse cx="2" cy="-116" rx="9" ry="8" fill="#6b1f1c" ${L}/>` : '';
    const arms = { down: `<path d="M-33-88c-9 18-10 36-6 52M35-88c9 18 10 36 6 52" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/><path d="M-33-88c-9 18-10 36-6 52M35-88c9 18 10 36 6 52" fill="none" stroke="#4b5a4a" stroke-width="15" stroke-linecap="round"/><circle cx="-39" cy="-32" r="9" fill="#e9b894" ${L}/><circle cx="41" cy="-32" r="9" fill="#e9b894" ${L}/>`,
      point: `<path d="M-33-88c-9 18-10 36-6 52" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/><path d="M-33-88c-9 18-10 36-6 52" fill="none" stroke="#4b5a4a" stroke-width="15" stroke-linecap="round"/><circle cx="-39" cy="-32" r="9" fill="#e9b894" ${L}/><path d="M34-86l46-16" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/><path d="M34-86l46-16" fill="none" stroke="#4b5a4a" stroke-width="15" stroke-linecap="round"/><path d="M84-111q9-5 11 1l18-7q5 5-1 9l-15 7q-4 9-12 5z" fill="#e9b894" ${L}/>`,
      folded: `<path d="M-35-84q-12 26 4 34l52-4M37-84q12 26-4 34l-52-8" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/><path d="M-35-84q-12 26 4 34l52-4M37-84q12 26-4 34l-52-8" fill="none" stroke="#4b5a4a" stroke-width="15" stroke-linecap="round"/><circle cx="24" cy="-55" r="8" fill="#e9b894" ${L}/>`,
      biscuit: `<path d="M-33-88c-9 18-10 36-6 52" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/><path d="M-33-88c-9 18-10 36-6 52" fill="none" stroke="#4b5a4a" stroke-width="15" stroke-linecap="round"/><circle cx="-39" cy="-32" r="9" fill="#e9b894" ${L}/><path d="M35-86q26 4 30-18" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/><path d="M35-86q26 4 30-18" fill="none" stroke="#4b5a4a" stroke-width="15" stroke-linecap="round"/><circle cx="66" cy="-128" r="15" fill="#c98a45" ${L}/><path d="M60-132v.1M70-134v.1M65-123v.1M73-124v.1" ${L}/><circle cx="65" cy="-109" r="9" fill="#e9b894" ${L}/>` }[arm];
    return `<g transform="translate(${x} ${y}) scale(${s * look} ${s})">
      ${sit ? '' : `<path d="M-19-32v28M21-32v28" stroke="${INK}" stroke-width="23"/><path d="M-19-34v28M21-34v28" stroke="#3a3d49" stroke-width="16"/><path d="M-33 0q1-11 17-10l6 10zM8 0q1-11 17-10l8 10z" fill="${INK}" ${L}/>`}
      <path d="M-36-92q36-16 74 0 8 34 4 68-40 10-82 0-4-34 4-68z" fill="#5c6d59" ${L}/><path d="M2-90v68" ${L} fill="none"/><path d="M-22-46h14M12-46h14" ${L}/>
      ${arms}
      <path d="M-22-100q24 14 48 0l5 13q-28 15-58 0z" fill="#b5121b" ${L}/><path d="M12-86l16-2 5 39-15 2z" fill="#b5121b" ${L}/><path d="M14-74l16-2M16-62l15-2" stroke="#f3ead7" stroke-width="4"/>
      <path d="M-26-140q0-24 27-24t29 24-6 42-46 0-4-42z" fill="#e9b894" ${L}/>
      <path d="M-26-132q-10-4-9 6t10 8M30-132q10-4 9 6t-10 8" fill="#e9b894" ${L}/>
      <path d="M-24-112q-3 14-1 18M28-112q3 14 1 18" stroke="#8d8a84" stroke-width="5"/>
      ${mood === 'smug' ? `<path d="M-14-138q5-5 10 0M9-138q5-5 10 0" fill="none" ${L}/>` : `<circle cx="-9" cy="-139" r="3.4" fill="${INK}"/><circle cx="13" cy="-139" r="3.4" fill="${INK}"/>`}
      <path d="${brow}" stroke="#7d7a74" stroke-width="6" stroke-linecap="round" fill="none"/>
      <path d="M1-140q10 12 3 16-8 2-10-3" fill="#dfa07c" ${L}/>${mouth}
      <path d="M3-121q-10-6-19 2-6 5-10 2 4 9 14 8 9 0 15-5 6 5 15 5 10 1 14-8-4 3-10-2-9-8-19-2z" fill="#a19d96" ${L}/>
      <path d="M-34-154q-3-33 34-33 40 0 39 31 14 1 18 8-14 7-36 0-32-9-55-6z" fill="#7a6550" ${L}/><path d="M-30-165q32-12 66 2M-6-186q-8 14-7 29M20-184q5 12 5 25" stroke="${INK}" stroke-width="1.6" fill="none"/><circle cx="4" cy="-187" r="4" fill="#7a6550" ${L}/></g>`;
  },
  pip(x, y, { s = 1, look = -1, mood = 'keen', tablet = true } = {}) {
    return `<g transform="translate(${x} ${y}) scale(${s * look} ${s})">
      <path d="M-11-34v30M13-34v30" stroke="${INK}" stroke-width="17"/><path d="M-11-36v30M13-36v30" stroke="#2f5f86" stroke-width="10"/><path d="M-22 0q0-10 12-9l6 9zM4 0q0-10 12-9l8 9z" fill="#f4efe2" ${L}/>
      <path d="M-24-88q24-10 50 0 5 28 3 56-27 7-56 0-2-28 3-56z" fill="#e0a12b" ${L}/><path d="M-24-66h51" stroke="#fff4d6" stroke-width="7"/>
      <path d="M-22-84c-8 14-8 26 4 34l16 2M25-84c8 12 8 24-2 32l-14 4" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M-22-84c-8 14-8 26 4 34l16 2M25-84c8 12 8 24-2 32l-14 4" fill="none" stroke="#e0a12b" stroke-width="11" stroke-linecap="round"/>
      ${tablet ? `<path d="M-12-70l34-3 3 31-34 3z" fill="#dfeef0" ${L}/><path d="M-5-51l8-8 6 5 9-12" stroke="#b5121b" stroke-width="3" fill="none"/>` : ''}
      <path d="M-22-126q0-22 24-22t25 22-6 34-37 0-6-34z" fill="#8a5a3c" ${L}/>
      <path d="M-25-122q-6-36 27-36 34 0 28 37-6-14-16-17-20 8-39 16z" fill="${INK}"/><path d="M24-146q14-8 18 8 0 8-9 8" fill="${INK}"/>
      <circle cx="-7" cy="-117" r="3" fill="${INK}"/><circle cx="12" cy="-117" r="3" fill="${INK}"/><path d="M2-115q5 7 1 9" fill="none" ${L}/>
      <path d="${mood === 'keen' ? 'M-6-99q9 8 18 0' : mood === 'flat' ? 'M-5-97h15' : 'M-6-95q9-7 18 0'}" fill="none" ${L}/></g>`;
  },
  dog(x, y, { s = 1, look = 1, stare = false } = {}) {
    return `<g transform="translate(${x} ${y}) scale(${s * look} ${s})"><path d="M-44-42q-20-2-26-20" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M-44-42q-20-2-26-20" fill="none" stroke="#b9b4aa" stroke-width="4" stroke-linecap="round"/>
      <path d="M-40-26l-6 26M-28-24l0 24M18-28l-4 28M28-30l3 30" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M-40-26l-6 24M-28-24l0 22M18-28l-4 26M28-30l3 28" stroke="#b9b4aa" stroke-width="5" stroke-linecap="round"/>
      <path d="M-46-40q2-14 24-12t38-10l14-24q14-6 18 6 14 6 30 9 2 9-9 11-15 1-22 0-6 14-9 26-6 16-28 12-12-12-30 0-26 2-26-18z" fill="#c9c4b9" ${L}/><path d="M34-86q-4-16-14-16-2 12 6 20" fill="#a39d91" ${L}/>
      <path d="M24-62q8 6 18 3" stroke="#b5121b" stroke-width="7"/><circle cx="47" cy="-78" r="${stare ? 4.4 : 3}" fill="${INK}"/><circle cx="77" cy="-71" r="4" fill="${INK}"/></g>`;
  },
  biscuit: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="22" ry="8" fill="#f4efe2" ${L}/><ellipse cx="0" cy="-5" rx="13" ry="5" fill="#c98a45" ${L}/></g>`,
  say(x, y, w, lines, tx, ty, big) { const lh = big ? 27 : 23, hh = lines.length * lh + 20; return `<path d="M${x + 14} ${y}h${w - 28}q14 0 14 14v${hh - 28}q0 14-14 14H${tx + 14}L${tx} ${ty}l-6-${ty - y - hh}H${x + 14}q-14 0-14-14v-${hh - 28}q0-14 14-14z" fill="#fffdf6" ${L}/>` + lines.map((t, i) => `<text x="${x + w / 2}" y="${y + 9 + lh * (i + .75)}" text-anchor="middle" font-family="'Patrick Hand','Comic Neue',sans-serif" font-size="${big ? 27 : 22}" fill="${INK}">${t}</text>`).join(''); },
  cap: (x, y, w, t) => `<path d="M${x} ${y}h${w}v30h-${w}z" fill="#f4d675" ${L}/><text x="${x + w / 2}" y="${y + 21.5}" text-anchor="middle" font-family="'Patrick Hand','Comic Neue',sans-serif" font-size="20" fill="${INK}">${t}</text>`,
  dots: (id, c) => `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4" cy="4" r="2.1" fill="${c}"/></pattern>`
};
function panel(i, id, sky, floor, inner, c) { return `<g transform="translate(0 ${i * 318})"><clipPath id="${id}c${i}"><path d="M2 2h356v304H2z"/></clipPath><g clip-path="url(#${id}c${i})"><path d="M0 0h360v310H0z" fill="${sky}"/><path d="M0 0h360v130H0z" fill="url(#${id}d)"/>${floor}${inner}</g><path d="M2 2h356v304H2z" fill="none" stroke="${INK}" stroke-width="4"/></g>`; }
const pitch = `<path d="M0 206h360v110H0z" fill="#86ad62"/><path d="M0 206h360" ${L}/><path d="M-10 262q190-40 380 6" stroke="#f3f6e6" stroke-width="5" fill="none"/>`;
const goalposts = `<path d="M40 208v-104h112v104" fill="none" stroke="${INK}" stroke-width="10"/><path d="M40 208v-104h112v104" fill="none" stroke="#fffdf6" stroke-width="5"/><path d="M58 104v104M76 104v104M94 104v104M112 104v104M130 104v104M40 124h112M40 144h112M40 164h112M40 184h112" stroke="${INK}" stroke-width=".8" opacity=".5"/>`;
const room = (wall, rug) => `<path d="M0 236h360v80H0z" fill="${rug}"/><path d="M0 236h360" ${L}/>`;
const tv = `<path d="M228 150h108v70H228z" fill="#2a2f35" ${L}/><path d="M238 159h88v52h-88z" fill="#8fbf7a"/><path d="M282 159v52M270 185a12 12 0 1 0 24 0 12 12 0 1 0-24 0" stroke="#f3f6e6" stroke-width="2.5" fill="none"/><path d="M250 220l-8 34M314 220l8 34" ${L}/>`;
const chair = `<path d="M34 262v-92q0-22 24-22h84q24 0 24 22v92z" fill="#8c4a3c" ${L}/><path d="M18 270v-54q0-14 16-14t16 14v24h100v-24q0-14 16-14t16 14v54z" fill="#a65a48" ${L}/>`;
const STRIPS = [
  { id: 'boxing', title: 'A foot in both camps', date: 'Today', auto: true, match: ['HUL', 'LIV'], talk: [[['Pip', 'Hull play Liverpool on Boxing Day. You follow both, Gaffer.']], [['Gaffer', 'Which means I cannot lose.'], ['Pip', 'Or win.']], [['Gaffer', 'Whoever scores, I said they would.']]], alt: 'Pip points out that the Gaffer supports both teams on Boxing Day. He says that whoever wins, he said so. Then he admits he wants both of them to lose to the kettle.', panels: id => [
    panel(0, id, '#f6d9a4', pitch, goalposts + P.pip(108, 292, { look: 1 }) + P.gaffer(272, 296, { look: -1, arm: 'folded' }) + P.say(10, 12, 240, ['Hull play Liverpool on Boxing', 'Day. You follow both, Gaffer.'], 106, 134)),
    panel(1, id, '#bfe0dc', pitch, P.pip(82, 296, { look: 1, mood: 'flat', tablet: false }) + P.gaffer(250, 296, { look: -1, mood: 'shout', arm: 'point' }) + P.say(120, 10, 228, ['Which means I cannot lose.'], 244, 96) + P.say(14, 66, 122, ['Or win.'], 86, 134)),
    panel(2, id, '#f0b98c', room(0, '#c9a27a'), tv + chair + P.gaffer(100, 268, { mood: 'smug', arm: 'biscuit', sit: true }) + P.dog(286, 298, { look: -1, s: .82 }) + P.say(170, 14, 178, ['Whoever scores,', 'I said they would.'], 132, 96)) ] },
  { id: 'var', title: 'Checking', date: 'Yesterday', talk: [[['Gaffer', 'This is Var. He is very thorough.']], [[null, 'Four minutes later'], ['Var', 'Checking.']], [['Gaffer', 'Slow. But he gets there, and he never says sorry.']]], alt: 'The Gaffer\'s whippet, Var, stares at a biscuit for a very long time and then eats the plate\'s only biscuit. The Gaffer says at least he got to a decision.', panels: id => [
    panel(0, id, '#cfe3e8', room(0, '#b98d74'), P.gaffer(82, 298, { arm: 'point', look: 1 }) + P.dog(210, 298, { stare: true, s: .95 }) + P.biscuit(322, 290) + P.say(118, 12, 230, ['This is Var. He is very', 'thorough.'], 118, 112)),
    panel(1, id, '#cfe3e8', room(0, '#b98d74'), P.cap(12, 12, 196, 'Four minutes later') + P.dog(150, 296, { stare: true, s: 1.5 }) + P.biscuit(318, 286, 1.2) + P.say(222, 60, 126, ['Checking.'], 262, 136, 0)),
    panel(2, id, '#f6d9a4', room(0, '#b98d74'), P.gaffer(92, 298, { arm: 'folded', mood: 'smug' }) + P.dog(244, 298, { look: -1, s: .95 }) + `<ellipse cx="320" cy="290" rx="22" ry="8" fill="#f4efe2" ${L}/>` + P.say(128, 12, 220, ['Slow. But he gets there,', 'and he never says sorry.'], 128, 112)) ] },
  { id: 'circle', title: 'Circling back', date: 'Monday', talk: [[['Pip', 'Three down at half time. Shall we circle back on tactics?']], [[null, 'So he did']], [['Gaffer', 'I have been all the way round. Still three nil.']]], alt: 'Pip suggests they circle back. The Gaffer walks a full lap of the centre circle and reports that they are still losing three nil.', panels: id => [
    panel(0, id, '#cfe3e8', pitch, P.pip(104, 294, { look: 1 }) + P.gaffer(262, 296, { look: -1, arm: 'folded' }) + P.say(10, 12, 244, ['Three down at half time. Shall', 'we circle back on tactics?'], 104, 134)),
    panel(1, id, '#f6d9a4', `<path d="M0 120h360v196H0z" fill="#86ad62"/><path d="M0 120h360" ${L}/><ellipse cx="180" cy="236" rx="140" ry="50" fill="none" stroke="#f3f6e6" stroke-width="6"/><path d="M80 262q90 48 194 4" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="3 13" stroke-linecap="round"/>`, P.gaffer(286, 236, { s: .9, look: 1, arm: 'down' }) + P.pip(74, 176, { s: .52, look: 1, mood: 'flat', tablet: false }) + P.cap(12, 12, 128, 'So he did')),
    panel(2, id, '#cfe3e8', pitch, P.pip(296, 294, { look: -1, mood: 'sad' }) + P.gaffer(124, 296, { arm: 'point', mood: 'shout' }) + P.say(16, 10, 226, ['I have been all the way', 'round. Still three nil.'], 124, 100)) ] },
  { id: 'claim', title: 'Act of dog', date: 'Last week', on: 'insurance', talk: [[['Pip', 'Claim form. What was lost?'], ['Gaffer', 'One biscuit. Total loss.']], [[null, 'The site survey'], ['Pip', 'Did anyone see anything?']], [['Gaffer', 'Declined. They say it was an act of dog.']]], alt: 'Pip fills in a claim form for a missing biscuit. Var the whippet, surrounded by crumbs, is asked if he saw anything. The insurer writes back to say that it was an act of dog.', panels: id => [
    panel(0, id, '#f6d9a4', room(0, '#b98d74'), P.pip(96, 294, { look: 1 }) + P.gaffer(272, 296, { look: -1, arm: 'folded' }) + P.say(10, 12, 150, ['Claim form.', 'What was lost?'], 96, 134) + P.say(176, 12, 172, ['One biscuit.', 'Total loss.'], 262, 96)),
    panel(1, id, '#cfe3e8', room(0, '#b98d74'), P.cap(12, 12, 172, 'The site survey') + P.dog(190, 296, { stare: true, s: 1.45 }) + P.pip(66, 298, { s: .8, look: 1, mood: 'flat' }) + '<path d="M286 296v.1M304 290v.1M318 300v.1M330 293v.1M296 304v.1" stroke="#c98a45" stroke-width="7" stroke-linecap="round"/>' + P.say(14, 56, 176, ['Did anyone see', 'anything?'], 66, 170)),
    panel(2, id, '#f0b98c', room(0, '#c9a27a'), P.gaffer(104, 298, { mood: 'shout', arm: 'down' }) + P.dog(272, 298, { look: -1, s: .95 }) + P.say(134, 12, 214, ['Declined. They say it', 'was an act of dog.'], 128, 100)) ] }
];
// Illustrated strips. To switch one on, list its three pictures in the strip: art: ['art/comics/var/1.webp', 'art/comics/var/2.webp', 'art/comics/var/3.webp'].
// Pictures are 1080 by 930 with no lettering. The words come from talk, as real text above and below the picture, so they grow with the text size and never cover a face.
// The drawn version stays as the stand-in, also when a picture will not load.
const drawn = s => { const id = 'k' + s.id + Math.random().toString(36).slice(2, 6); return h('div', { role: 'img', 'aria-label': s.alt, html: `<svg viewBox="0 0 360 946"><defs>${P.dots(id + 'd', 'rgba(255,255,255,.42)')}</defs>${s.panels(id).join('')}</svg>` }); };
const illustrated = s => s.art?.length === s.talk.length;
function pane(s, i, fail) {
  const said = s.talk[i], cap = said.find(t => !t[0]);
  return h('div', { class: 'pane' }, cap && h('p', { class: 'cap' }, cap[1]), h('img', { src: s.art[i], alt: i ? '' : s.alt, width: 1080, height: 930, onerror: fail }), h('div', { class: 'said' }, said.filter(t => t[0]).map(([who, t]) => h('p', { class: who === 'Pip' ? 'pip' : '' }, h('b', {}, who), h('span', {}, t)))));
}
function strip(s, size = 'h3') {
  const el = h('figure', { class: 'strip' }), plain = () => into(el, h(size, {}, s.title), drawn(s));
  if (illustrated(s)) { el.classList.add('inked'); into(el, h(size, {}, s.title), s.talk.map((_, i) => pane(s, i, () => { el.classList.remove('inked'); plain(); }))); } else plain();
  return el;
}
