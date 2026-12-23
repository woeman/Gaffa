// The picture page. All of it happens on the phone. No photo is sent anywhere.
'use strict';
async function loadPic(src) { const im = new Image(); im.src = src; await im.decode(); return im; }
const readFile = f => new Promise((r, j) => { const x = new FileReader(); x.onload = () => r(x.result); x.onerror = j; x.readAsDataURL(f); });
function cover(im, w, hh) { const c = h('canvas', { width: w, height: hh }), k = Math.max(w / im.width, hh / im.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, (w - im.width * k) / 2, (hh - im.height * k) / 2, im.width * k, im.height * k); return c; }
// Kuwahara filter: flattens a photo into painted patches and keeps the edges.
function paint(c, R) {
  const w = c.width, H = c.height, g = c.getContext('2d'), d = g.getImageData(0, 0, w, H), s = d.data, out = new Uint8ClampedArray(s.length), W = w + 1;
  const I = [0, 1, 2, 3].map(() => new Float64Array(W * (H + 1)));
  for (let y = 0; y < H; y++) { const t = [0, 0, 0, 0]; for (let x = 0; x < w; x++) { const p = (y * w + x) * 4, l = .3 * s[p] + .59 * s[p + 1] + .11 * s[p + 2], v = [s[p], s[p + 1], s[p + 2], l * l]; for (let k = 0; k < 4; k++) { t[k] += v[k]; I[k][(y + 1) * W + x + 1] = I[k][y * W + x + 1] + t[k]; } } }
  const box = (k, a, b, e, f) => I[k][f * W + e] - I[k][b * W + e] - I[k][f * W + a] + I[k][b * W + a];
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    let best = 1e12, r = 0, gg = 0, b = 0;
    for (const [sx, sy] of [[-R, -R], [0, -R], [-R, 0], [0, 0]]) { const x0 = Math.max(0, x + sx), y0 = Math.max(0, y + sy), x1 = Math.min(w, x + sx + R + 1), y1 = Math.min(H, y + sy + R + 1), n = (x1 - x0) * (y1 - y0); const a = box(0, x0, y0, x1, y1) / n, q = box(1, x0, y0, x1, y1) / n, z = box(2, x0, y0, x1, y1) / n, l = .3 * a + .59 * q + .11 * z, v = box(3, x0, y0, x1, y1) / n - l * l; if (v < best) { best = v; r = a; gg = q; b = z; } }
    const p = (y * w + x) * 4; out[p] = r; out[p + 1] = gg; out[p + 2] = b; out[p + 3] = 255;
  }
  d.data.set(out); g.putImageData(d, 0, 0); return c;
}
const RAMP = [[22, 38, 66], [28, 84, 104], [196, 92, 62], [236, 160, 88], [246, 214, 158], [253, 244, 220]];
function ramp(t) { const x = Math.max(0, Math.min(.9999, t)) * (RAMP.length - 1), i = x | 0, f = x - i; return RAMP[i].map((v, k) => v + (RAMP[i + 1][k] - v) * f); }
function levels(c) { const s = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, a = []; for (let i = 0; i < s.length; i += 64) a.push(.3 * s[i] + .59 * s[i + 1] + .11 * s[i + 2]); a.sort((x, y) => x - y); const lo = a[a.length * .02 | 0], hi = a[a.length * .98 | 0]; return l => (l - lo) / Math.max(20, hi - lo); }
function fit(g, text, font, max, size) { do { g.font = font.replace('$', size); size -= 4; } while (g.measureText(text).width > max && size > 24); return size + 4; }
async function postcard(im, place) {
  const w = 460, H = 560, c = paint(cover(im, w, H), 5), g = c.getContext('2d'), d = g.getImageData(0, 0, w, H), s = d.data, lv = levels(c);
  for (let i = 0; i < s.length; i += 4) { const l = lv(.3 * s[i] + .59 * s[i + 1] + .11 * s[i + 2]), q = Math.round(l * 6) / 6, p = ramp(q); for (let k = 0; k < 3; k++) s[i + k] = p[k] * .62 + Math.min(255, (s[i + k] - 128) * 1.25 + 138) * .38; }
  g.putImageData(d, 0, 0);
  const o = h('canvas', { width: 1080, height: 1500 }), x = o.getContext('2d'); x.fillStyle = '#f7ecd2'; x.fillRect(0, 0, 1080, 1500); x.imageSmoothingQuality = 'high';
  x.drawImage(c, 50, 50, 980, 1193); x.strokeStyle = '#16264a'; x.lineWidth = 6; x.strokeRect(50, 50, 980, 1193);
  // a low sun and its rays, as on the old railway posters
  x.save(); x.beginPath(); x.rect(53, 53, 974, 1187); x.clip(); x.globalCompositeOperation = 'screen'; x.fillStyle = 'rgba(255,206,130,.13)'; for (let i = 0; i < 16; i += 2) { x.beginPath(); x.moveTo(850, 230); x.arc(850, 230, 1500, i * Math.PI / 8 - .1, (i + 1) * Math.PI / 8 - .1); x.fill(); } x.restore();
  await document.fonts.load('400 100px Limelight').catch(() => {}); const t = (place || 'Greetings').toUpperCase();
  x.fillStyle = '#16264a'; x.textAlign = 'center'; x.textBaseline = 'middle'; fit(x, t, '400 $px Limelight, Georgia, serif', 900, 158); x.fillText(t, 540, 1352);
  x.font = '600 34px Lato, Arial, sans-serif'; x.fillStyle = '#b4442a'; x.fillText('Greetings from the Gaffer', 540, 1454); if (t.length < 3) x.fillText('', 0, 0);
  return o;
}
async function comicify(im, words) {
  const w = 480, H = 600, c = paint(cover(im, w, H), 4), g = c.getContext('2d'), d = g.getImageData(0, 0, w, H), s = d.data, lv = levels(c), lum = new Float32Array(w * H);
  for (let i = 0, p = 0; i < s.length; i += 4, p++) lum[p] = lv(.3 * s[i] + .59 * s[i + 1] + .11 * s[i + 2]) * 255;
  for (let i = 0, p = 0; i < s.length; i += 4, p++) { const m = lum[p], q = Math.round(m / 51) * 51 + 18, a = .3 * s[i] + .59 * s[i + 1] + .11 * s[i + 2]; for (let k = 0; k < 3; k++) s[i + k] = q + (s[i + k] - a) * 1.95 + [8, 4, -8][k]; }
  const o = h('canvas', { width: 1080, height: 1350 }), x = o.getContext('2d'), S2 = 1080 / 540; x.fillStyle = '#fbf5e6'; x.fillRect(0, 0, 1080, 1350);
  g.putImageData(d, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(c, 60, 60, 960, 1200);
  x.save(); x.beginPath(); x.rect(60, 60, 960, 1200); x.clip();
  x.fillStyle = 'rgba(24,26,60,.5)'; for (let y = 0, r = 0; y < 1200; y += 11, r++) for (let a = r % 2 ? 6 : 0; a < 960; a += 12) { const m = lum[Math.min(H - 1, y / 2 | 0) * w + Math.min(w - 1, a / 2 | 0)]; if (m < 118) { x.beginPath(); x.arc(60 + a, 60 + y, 1.4 + (118 - m) / 118 * 4.4, 0, 7); x.fill(); } }
  const e = h('canvas', { width: w, height: H }), eg = e.getContext('2d'), ed = eg.createImageData(w, H);
  for (let y = 1; y < H - 1; y++) for (let a = 1; a < w - 1; a++) { const p = y * w + a, gx = lum[p + 1 - w] + 2 * lum[p + 1] + lum[p + 1 + w] - lum[p - 1 - w] - 2 * lum[p - 1] - lum[p - 1 + w], gy = lum[p - w - 1] + 2 * lum[p - w] + lum[p - w + 1] - lum[p + w - 1] - 2 * lum[p + w] - lum[p + w + 1], m = Math.hypot(gx, gy); ed.data[p * 4 + 3] = Math.max(0, Math.min(255, (m - 95) * 2.4)); ed.data[p * 4 + 2] = 14; }
  eg.putImageData(ed, 0, 0); x.drawImage(e, 60, 60, 960, 1200); x.restore();
  x.strokeStyle = INK; x.lineWidth = 9; x.strokeRect(60, 60, 960, 1200);
  if (words) {
    await document.fonts.load('400 40px "Patrick Hand"').catch(() => {}); x.font = '56px "Patrick Hand", sans-serif'; const lines = []; let l = ''; for (const wd of words.split(/\s+/)) { if (x.measureText(l + ' ' + wd).width > 800 && l) { lines.push(l); l = wd; } else l = (l + ' ' + wd).trim(); } lines.push(l);
    const bw = Math.max(...lines.map(t => x.measureText(t).width)) + 70, bh = lines.length * 62 + 44; x.fillStyle = '#f4d675'; x.lineWidth = 7; x.fillRect(36, 36, bw, bh); x.strokeRect(36, 36, bw, bh); x.fillStyle = INK; x.textBaseline = 'middle'; lines.forEach((t, i) => x.fillText(t, 71, 36 + 22 + 62 * (i + .53)));
  }
  return o;
}
function picturesPage() {
  const root = h('div'); let src = 'art/sample-harbour.jpg', mine = false, mode = 'postcard', busy = 0, place = '', words = '', saver = null, out = '';
  try { window.claude?.use?.('downloads').then(d => { saver = d; }).catch(() => {}); } catch {}
  const img = h('img', { alt: 'Your picture' }), frame = h('div', { class: 'frame', style: { 'min-height': '12rem' } }, img), say = h('p', { class: 'note', role: 'status' }), field = h('div'), acts = h('div'), album = h('div');
  const modes = [['postcard', 'Postcard'], ['comic', 'Comic'], ['what', 'What\'s this?']], tabs = h('div', { class: 'grid2' }, modes.map(([k, t]) => btn(t, null, () => { mode = k; ui(); render(); }, '', { 'data-k': k })));
  const pick = (t, cam) => h('label', { class: 'btn pickfile' + (cam ? ' main' : '') }, ic(cam ? 'cam' : 'strip'), h('span', {}, t), h('input', { type: 'file', accept: 'image/*', capture: cam ? 'environment' : null, 'aria-label': t, onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const u = URL.createObjectURL(f); await loadPic(u); src = u; mine = true; render(); } catch { toast('That picture could not be opened. Try another.'); } } }));
  function ui() {
    for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.k === mode));
    let timer; const later = () => { clearTimeout(timer); timer = setTimeout(render, 500); };
    into(field, mode === 'what' ? '' : h('div', {}, h('label', { class: 'f', for: 'pic-words' }, mode === 'postcard' ? 'Where is it?' : 'What should the caption say?'), h('input', { type: 'text', id: 'pic-words', maxlength: mode === 'postcard' ? 22 : 70, placeholder: mode === 'postcard' ? 'The Harbour' : 'Meanwhile, at the harbour', value: mode === 'postcard' ? place : words, oninput: e => { if (mode === 'postcard') place = e.target.value; else words = e.target.value; later(); } })));
    into(acts, mode === 'what' ? '' : h('div', { class: 'row' }, btn('Keep it here', null, async () => { if (!out) return; await DB.put({ kind: 'album', url: out, title: mode === 'postcard' ? place || 'Postcard' : words || 'Comic' }); toast('Kept. It is in your album below.'); fill(); }, 'main'), btn('Save to phone', null, async () => { if (!out) return; try { if (!saver) throw 0; await saver.save({ filename: 'gaffa-' + mode + '.jpg', data: await (await fetch(out)).blob() }); } catch (e) { toast('Press and hold the picture, then choose Save.'); } })));
  }
  async function render() {
    const id = ++busy; say.textContent = mode === 'what' ? '' : 'Painting…'; await new Promise(r => setTimeout(r, 30));
    try {
      const im = await loadPic(src); if (id !== busy) return;
      if (mode === 'what') { out = ''; img.src = src; into(say, h('b', {}, 'Sample. '), 'In the real app you would point the phone at something, such as a plant, a plug or a nameplate, and get a plain answer about what it is. That needs an online service which is not switched on, so nothing is being looked up here.'); return; }
      const c = mode === 'postcard' ? await postcard(im, place || (mine ? '' : 'The Harbour')) : await comicify(im, words || (mine ? '' : 'Meanwhile, at the harbour')); if (id !== busy) return;
      out = c.toDataURL('image/jpeg', .86); img.src = out; img.alt = mode === 'postcard' ? 'Your picture as a travel poster' : 'Your picture as a comic panel'; say.textContent = mine ? 'Made on this phone. The photo has not been sent anywhere.' : 'This is a sample picture. Take a photo or choose one to use your own.';
    } catch { say.textContent = 'That picture could not be painted. Try another.'; }
  }
  async function fill() { const a = await DB.all('album'); into(album, a.length ? h('div', { class: 'block' }, h('h2', {}, 'Your album'), h('div', { class: 'album' }, a.map(p => h('figure', {}, h('img', { src: p.url, alt: p.title }), h('figcaption', { class: 'small' }, p.title), btn('Remove', null, async () => { await DB.drop(p.id); fill(); }, 'quiet'))))) : ''); }
  root.append(tabs, h('div', { class: 'row', style: { 'margin-bottom': '14px' } }, pick('Take a photo', true), pick('Choose one')), frame, say, field, acts, album); ui(); render(); fill(); return root;
}
