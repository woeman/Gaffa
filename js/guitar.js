// The riff of the week. Guitar notes are Cadence's recorded steel-string (GeneralUser GS).
'use strict';
const OPEN = [40, 45, 50, 55, 59, 64], SNAMES = ['low E', 'A', 'D', 'G', 'B', 'high E'];
// [beat, string (0 is the low E), fret]
const RIFFS = [
  { id: 'saints', name: 'When the Saints Go Marching In', by: 'Traditional', bpm: 116, beats: 32, tip: 'All on the three thinnest strings, close to the end of the neck. Leave the long notes ringing.',
    n: [[1, 4, 1], [2, 5, 0], [3, 5, 1], [4, 5, 3], [9, 4, 1], [10, 5, 0], [11, 5, 1], [12, 5, 3], [17, 4, 1], [18, 5, 0], [19, 5, 1], [20, 5, 3], [22, 5, 0], [24, 4, 1], [26, 5, 0], [28, 4, 3]] },
  { id: 'blues', name: 'Blues shuffle in A', by: 'A pattern everybody borrows', bpm: 100, beats: 16, swing: true, tip: 'Pluck two strings together. One finger holds the 2nd fret, and another reaches for the 4th.',
    n: [0, 0, 1, 0].flatMap((s, bar) => [0, 1, 2, 3].flatMap(b => { const lo = s ? 2 : 1, f = b % 2 ? 4 : 2; return [[bar * 4 + b, lo, 0], [bar * 4 + b, lo + 1, f], [bar * 4 + b + .5, lo, 0], [bar * 4 + b + .5, lo + 1, f]]; })) },
  { id: 'joy', name: 'Ode to Joy', by: 'Beethoven, 1824', bpm: 104, beats: 16, tip: 'Two strings and no stretching. If you can hum it, you are halfway there.',
    n: [[0, 5, 0], [1, 5, 0], [2, 5, 1], [3, 5, 3], [4, 5, 3], [5, 5, 1], [6, 5, 0], [7, 4, 3], [8, 4, 1], [9, 4, 1], [10, 4, 3], [11, 5, 0], [12, 5, 0], [13.5, 4, 3], [14, 4, 3]] }
];
const Guitar = (() => {
  let ctx, bank = {}, loading;
  async function ready() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); loading = loading || Promise.all([40, 44, 48, 52, 56, 60, 64, 68].map(async n => { try { bank[n] = await ctx.decodeAudioData(await (await fetch('guitar/' + n + '.mp3')).arrayBuffer()); } catch {} })); await loading; return ctx; }
  function pluckBuffer(midi) { const f = 440 * 2 ** ((midi - 69) / 12), sr = ctx.sampleRate, N = Math.round(sr / f), b = ctx.createBuffer(1, sr * 1.6, sr), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = i < N ? Math.random() * 2 - 1 : (d[i - N] + d[i - N + 1 || 0]) * .497; return b; }
  const live = [];
  function note(midi, at, len = 2) { const near = Object.keys(bank).map(Number).sort((a, b) => Math.abs(a - midi) - Math.abs(b - midi))[0], s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = near ? bank[near] : pluckBuffer(midi); if (near) s.playbackRate.value = 2 ** ((midi - near) / 12); g.gain.setValueAtTime(.8, at); g.gain.setValueAtTime(.8, at + len); g.gain.exponentialRampToValueAtTime(.001, at + len + .25); s.connect(g).connect(ctx.destination); s.start(at); s.stop(at + len + .3); live.push(s); }
  return { ready, note, hush() { live.splice(0).forEach(s => { try { s.stop(); } catch {} }); }, t: () => ctx.currentTime };
})();
function guitarPage() {
  const root = h('div'); let r = RIFFS[mod(weekNum(), RIFFS.length)], slow = false, playing = 0, after = 0;
  function stop() { playing++; clearTimeout(after); Guitar.hush(); Radio.free('guitar'); }
  function show() {
    stop(); const X = r.swing ? 112 : 58, w = r.beats * X + 90, y = s => 30 + (5 - s) * 34, swing = b => r.swing && b % 1 ? Math.floor(b) + .66 : b;
    const g = r.n.map(([b, s, f], i) => `<g data-i="${i}" tabindex="0" role="button" aria-label="String ${SNAMES[s]}, fret ${f}" style="cursor:pointer"><circle cx="${70 + swing(b) * X}" cy="${y(s)}" r="16" fill="var(--solid)" stroke="var(--ink)" stroke-width="2.5"/><text x="${70 + swing(b) * X}" y="${y(s) + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="var(--ink)" font-family="var(--label)">${f}</text></g>`).join('');
    const lines = OPEN.map((_, s) => `<path d="M42 ${y(s)}H${w - 10}" stroke="var(--ink)" stroke-width="${3.4 - s * .4}" opacity=".6"/><text x="20" y="${y(s) + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="var(--ink)" font-family="var(--label)">${'EADGBE'[s]}</text>`).join('');
    const bars = Array.from({ length: Math.floor(r.beats / 4) + 1 }, (_, i) => `<path d="M${46 + i * 4 * X} 30v170" stroke="var(--ink)" stroke-width="2" opacity=".45"/>`).join('');
    const tab = h('div', { class: 'tab', html: `<svg viewBox="0 0 ${w} 228" style="width:${w / 228 * 15}rem">${bars}${lines}${g}</svg>` }), marks = [...tab.querySelectorAll('[data-i]')];
    const light = (i, on) => { const c = marks[i].firstChild, t = marks[i].lastChild; c.setAttribute('fill', on ? 'var(--accent)' : 'var(--solid)'); t.setAttribute('fill', on ? 'var(--on)' : 'var(--ink)'); };
    marks.forEach((m, i) => { const hit = async () => { if (!playB.dataset.on) { Radio.hold('guitar'); clearTimeout(after); after = setTimeout(() => Radio.free('guitar'), 4000); } await Guitar.ready(); Guitar.note(OPEN[r.n[i][1]] + r.n[i][2], Guitar.t() + .02, 1.6); light(i, true); setTimeout(() => light(i, false), 420); }; m.onclick = hit; m.onkeydown = e => { if (e.key === 'Enter') hit(); }; });
    const playB = btn('Play it', null, async () => {
      if (playB.dataset.on) { stop(); idle(); return; }
      stop(); Radio.hold('guitar'); const id = playing; playB.dataset.on = 1; playB.lastChild.textContent = 'Loading…'; await Guitar.ready(); if (id !== playing) return; playB.lastChild.textContent = 'Stop';
      const spb = 60 / (r.bpm * (slow ? .55 : 1)), t0 = Guitar.t() + .15, times = r.n.map(([b]) => t0 + (swing(b) - r.n[0][0]) * spb);
      r.n.forEach(([b, s, f], i) => { const nxt = r.n.find(q => q[0] > b); Guitar.note(OPEN[s] + f, times[i], Math.min(3, ((nxt ? swing(nxt[0]) : r.beats) - swing(b)) * spb)); });
      const end = times.at(-1) + 1.6, scale = () => tab.firstChild.getBoundingClientRect().width / w;
      (function tick() { if (id !== playing || !tab.isConnected) { marks.forEach((_, i) => light(i, false)); if (!tab.isConnected) Guitar.hush(); return; } const t = Guitar.t(); let cur = 0; times.forEach((a, i) => { const nx = times.find(z => z > a + .001) ?? a + .8; const on = t >= a && t < Math.min(nx, a + .8); light(i, on); if (t >= a) cur = i; }); tab.scrollLeft = (70 + swing(r.n[cur][0]) * X) * scale() - tab.clientWidth / 2; if (t < end) requestAnimationFrame(tick); else { marks.forEach((_, i) => light(i, false)); idle(); Radio.free('guitar'); } })();
    }, 'main'); const idle = () => { delete playB.dataset.on; playB.lastChild.textContent = 'Play it'; };
    into(root, h('h2', {}, r.name), h('p', { class: 'soft' }, r.by + (r === RIFFS[mod(weekNum(), RIFFS.length)] ? '. This week\'s riff.' : '')), tab, h('div', { class: 'grid2' }, playB, btn('Slower', null, e => { slow = !slow; e.currentTarget.setAttribute('aria-pressed', String(slow)); stop(); idle(); }, '', { 'aria-pressed': String(slow) })),
      h('p', { class: 'eg' }, r.tip), h('p', { class: 'note' }, 'Each line is a string, with the thinnest at the top. The number is the fret to press, and 0 means leave it open. Tap a number to hear that note. Slide the picture sideways to see the rest.'),
      h('div', { class: 'block' }, h('h2', {}, 'Other riffs'), RIFFS.filter(q => q !== r).map(q => goRow('guitar', q.name, q.by, () => { r = q; show(); scrollTo(0, 0); }))));
  }
  show(); root._leave = stop; return root;
}
