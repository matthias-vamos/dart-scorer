/* Oche City pixel art.
   Every picture is painted pixel by pixel on a small canvas and shown scaled up with crisp
   pixels (CSS image-rendering: pixelated): the characters, every building, the town map and the
   walk-on stage. Sprites are filled without outlines; outline() then traces each one in a dark
   ink, which gives the hand-made pixel look. All art is original. Exposes window.PX. */
(() => {
'use strict';
const INK = '#2b1d2e';
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const lt = (c, t = .2) => mix(c, '#ffffff', t), dk = (c, t = .22) => mix(c, '#1a1020', t);
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }

/* ---------- a 3x5 pixel font for signs ---------- */
const FONT = {A:'010101111101101', B:'110101110101110', C:'011100100100011', D:'110101101101110', E:'111100110100111', F:'111100110100100',
  G:'011100101101011', H:'101101111101101', I:'111010010010111', J:'001001001101010', K:'101101110101101', L:'100100100100111',
  M:'101111101101101', N:'110101101101101', O:'010101101101010', P:'110101110100100', Q:'010101101110011', R:'110101110101101',
  S:'011100010001110', T:'111010010010010', U:'101101101101111', V:'101101101101010', W:'101101101111101', X:'101101010101101',
  Y:'101101010010010', Z:'111001010100111', 0:'111101101101111', 1:'010110010010111', 2:'110001010100111', 3:'110001010001110',
  4:'101101111001001', 5:'111100110001110', 6:'011100111101111', 7:'111001010010010', 8:'111101111101111', 9:'111101111001110',
  ' ':'000000000000000', '.':'000000000000010', '-':'000000111000000', '!':'010010010000010', "'":'010010000000000'};
const textW = s => String(s).length * 4 - 1;
const clean = s => String(s).toUpperCase().replace(/[^A-Z0-9 .\-!']/g, '');

/* ---------- the pen: whole pixels only ---------- */
function pen(c, ox = 0, oy = 0) {
  const g = c.getContext('2d');
  const r = (x, y, w, h, col) => { if (!col || w <= 0 || h <= 0) return; g.fillStyle = col; g.fillRect(ox + x, oy + y, w, h); };
  const P = {g, c, r, p: (x, y, col) => r(x, y, 1, 1, col)};
  P.oval = (cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) { const w = ry ? Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))) : rx; r(cx - w, cy + y, w * 2 + 1, 1, col); } };
  P.ring = (cx, cy, rad, col) => { for (let a = 0; a < 360; a += 2) { const t = a * Math.PI / 180; r(Math.round(cx + rad * Math.cos(t)), Math.round(cy + rad * Math.sin(t)), 1, 1, col); } };
  P.line = (x0, y0, x1, y1, col) => { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (let n = 0; n < 999; n++) { r(x0, y0, 1, 1, col); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } };
  P.text = (x, y, s, col) => { let cx = x; for (const ch of clean(s)) { const f = FONT[ch]; if (f) for (let i = 0; i < 15; i++) if (f[i] === '1') r(cx + i % 3, y + (i / 3 | 0), 1, 1, col); cx += 4; } };
  P.alpha = (x, y, w, h, a, col = '#1e1430') => { g.globalAlpha = a; r(x, y, w, h, col); g.globalAlpha = 1; };
  P.img = (src, x, y, w, h) => g.drawImage(src, ox + x, oy + y, w || src.width, h || src.height);
  return P;
}
// trace a dark outline around everything painted on c (4-neighbour)
function outline(c, col = INK) {
  const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), a = d.data, o = new Uint8ClampedArray(a), [R, G, B] = rgb(col);
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 40;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (a[i + 3] > 40) continue;
    if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) { o[i] = R; o[i + 1] = G; o[i + 2] = B; o[i + 3] = 255; }
  }
  g.putImageData(new ImageData(o, w, h), 0, 0);
  return c;
}
// an outlined sprite: paint(P, w, h) draws inside a 1px margin
function sprite(w, h, paint, ink = INK) { const c = canvas(w + 2, h + 2); paint(pen(c, 1, 1), w, h); return ink ? outline(c, ink) : c; }

/* ---------- characters (24 x 32 pixels) ---------- */
const TONES = ['#f6d0b1', '#e3aa80', '#b97a52', '#7b4b2f'];
const charCache = new Map();
function charCanvas(c, o = {}) {
  const key = JSON.stringify([c.name, o.tone, o.tier, !!o.locked]);
  if (charCache.has(key)) return charCache.get(key);
  const cv = canvas(26, 35), P = pen(cv, 1, 1), L = o.locked, tier = o.tier || 0;
  const F = col => L ? '#3b4d78' : col, r = (x, y, w, h, col) => P.r(x, y, w, h, F(col)), p = (x, y, col) => r(x, y, 1, 1, col);
  const sk = TONES[o.tone ?? 0] || TONES[0], skD = dk(sk, .16), skL = lt(sk, .2);
  const sh = c.shirt, shD = dk(sh, .24), shL = lt(sh, .22), pa = c.pants, paD = dk(pa, .3);
  const hr = c.hair, hrD = dk(hr, .3), hrL = lt(hr, .25), hat = c.hat || hr;
  const dart = tier >= 2 ? '#ffcf3d' : tier >= 1 ? '#4a5878' : '#c9d3df';
  if (c.hood) { r(5, 5, 14, 9, shD); r(6, 4, 12, 1, shD); }
  // legs and shoes
  r(7, 22, 4, 7, pa); r(13, 22, 4, 7, pa); r(11, 22, 2, 2, paD); r(10, 23, 1, 6, paD); r(16, 23, 1, 6, paD);
  r(6, 29, 5, 2, '#3a2a2e'); r(13, 29, 5, 2, '#3a2a2e'); p(7, 29, '#5c4a4e'); p(14, 29, '#5c4a4e');
  // body
  r(6, 13, 4, 1, sh); r(14, 13, 4, 1, shD); r(6, 14, 12, 8, sh); r(15, 14, 3, 8, shD); r(6, 14, 1, 8, shL);
  if (c.vest) { r(6, 14, 4, 7, c.vest); r(14, 14, 4, 7, dk(c.vest)); p(9, 16, '#ffcf3d'); p(9, 18, '#ffcf3d'); }
  if (c.inner) { r(10, 14, 4, 5, c.inner); r(11, 19, 2, 1, c.inner); r(10, 14, 1, 2, c.bow); r(13, 14, 1, 2, c.bow); r(11, 14, 2, 1, dk(c.bow, .2)); }
  if (c.trim) { r(6, 17, 12, 1, c.trim); r(6, 18, 12, 1, dk(c.trim)); }
  if (tier >= 1) { r(6, 20, 12, 1, '#ffffff'); r(4, 16, 2, 1, '#ffffff'); r(18, 12, 2, 1, '#ffffff'); }
  if (tier >= 2) { r(14, 15, 2, 2, '#ffcf3d'); r(8, 13, 2, 1, '#ffcf3d'); r(14, 13, 2, 1, '#ffcf3d'); }
  r(6, 21, 12, 1, '#4a3428'); p(11, 21, '#ffcf3d'); p(12, 21, '#e0a92a');
  // arms: left down, right up with a dart
  r(4, 14, 2, 5, sh); r(5, 15, 1, 4, shD); r(4, 19, 2, 2, sk);
  r(18, 10, 2, 5, shD); r(19, 5, 2, 5, sk); r(20, 5, 1, 5, skD); r(19, 3, 3, 2, sk);
  p(21, 2, dart); p(22, 1, dart); p(22, 0, '#e8443a'); p(23, 0, '#e8443a'); p(23, 1, '#b8302a');
  // head
  r(10, 13, 4, 1, skD);
  r(8, 3, 8, 10, sk); r(7, 4, 10, 8, sk); r(16, 4, 1, 8, skD); r(8, 12, 8, 1, skD); p(9, 4, skL); p(8, 5, skL);
  r(6, 7, 1, 2, sk);
  p(9, 7, INK); p(9, 8, INK); p(14, 7, INK); p(14, 8, INK);
  r(11, 10, 2, 1, dk(sk, .38)); p(8, 9, mix(sk, '#ff6f7a', .35)); p(15, 9, mix(sk, '#ff6f7a', .35));
  // hair and hats
  const hair = {
    short() { r(7, 2, 10, 3, hr); r(8, 1, 8, 1, hr); r(7, 5, 1, 2, hr); r(16, 5, 1, 2, hr); r(8, 5, 3, 1, hr); r(12, 5, 2, 1, hr); r(13, 2, 4, 3, hrD); r(9, 2, 2, 1, hrL); },
    beanie() { r(7, 1, 10, 4, hat); r(8, 0, 8, 1, hat); r(14, 1, 3, 4, dk(hat)); r(6, 4, 12, 2, lt(hat, .25)); for (let x = 6; x < 18; x += 2) p(x, 5, lt(hat, .45)); r(11, -1, 2, 1, '#ffffff'); },
    curly() { r(6, 2, 12, 4, hr); r(7, 1, 2, 1, hr); r(10, 1, 2, 1, hr); r(13, 1, 3, 1, hr); r(6, 6, 2, 3, hr); r(16, 6, 2, 3, hr);
      for (let x = 6; x < 18; x++) for (let y = 2; y < 6; y++) if ((x + y * 2) % 4 === 0) p(x, y, hrD); p(9, 2, hrL); p(12, 2, hrL); },
    cap() { r(7, 1, 10, 4, hat); r(8, 0, 8, 1, hat); r(14, 1, 3, 4, dk(hat)); r(3, 4, 10, 2, dk(hat, .3)); p(11, 2, '#ffffff'); r(16, 5, 1, 3, hr); },
    bald() { r(7, 5, 1, 4, hr); r(16, 5, 1, 4, hr); p(10, 4, skL); p(11, 4, skL); },
    helmet() { r(7, 1, 10, 4, '#9aa6b5'); r(8, 0, 8, 1, '#b8c2cf'); r(14, 1, 3, 4, '#7d8898'); r(6, 4, 12, 1, '#6f7b8c'); p(8, 4, '#d0d7e0'); p(12, 4, '#d0d7e0'); p(15, 4, '#d0d7e0'); r(11, 5, 2, 2, '#6f7b8c');
      r(5, 2, 1, 2, '#efe6cf'); r(4, 1, 1, 2, '#efe6cf'); p(3, 0, '#efe6cf'); r(18, 2, 1, 2, '#ded3b8'); r(19, 1, 1, 2, '#ded3b8'); p(20, 0, '#ded3b8'); },
    spiky() { r(7, 3, 10, 2, hr); r(8, 0, 1, 3, hr); r(11, 0, 1, 3, hr); r(14, 0, 1, 3, hr); r(7, 1, 1, 2, hr); r(9, 1, 2, 2, hr); r(12, 1, 2, 2, hr); r(15, 1, 2, 2, hr);
      p(7, 5, hr); p(16, 5, hr); p(8, 0, hrL); p(11, 0, hrL); p(14, 0, hrL); r(15, 3, 2, 2, hrD); },
    slick() { r(7, 2, 10, 3, hr); r(8, 1, 8, 1, hr); r(7, 5, 1, 2, hr); r(16, 5, 1, 3, hr); r(9, 2, 1, 3, hrD); r(11, 2, 3, 1, hrL); }
  };
  (hair[c.style] || hair.short)();
  if (c.beard) { r(7, 9, 10, 4, hr); r(8, 13, 8, 1, hr); r(9, 14, 6, 1, hr); r(11, 10, 2, 1, dk(hr, .45)); r(14, 9, 3, 5, hrD); r(6, 5, 1, 5, hr); r(17, 5, 1, 4, hr); p(9, 7, INK); p(9, 8, INK); p(14, 7, INK); p(14, 8, INK); }
  if (c.tash) { r(9, 10, 6, 1, hr); p(8, 11, hr); p(15, 11, hr); }
  if (c.glasses) { r(8, 7, 3, 2, '#d8ecff'); r(13, 7, 3, 2, '#d8ecff'); r(8, 6, 3, 1, INK); r(13, 6, 3, 1, INK); r(11, 7, 2, 1, INK); p(9, 8, INK); p(14, 8, INK); }
  if (c.shades) { r(8, 7, 8, 2, '#1d2433'); p(9, 7, '#7fd0ff'); p(14, 7, '#7fd0ff'); }
  if (tier >= 3) { r(0, 14, 5, 4, '#ffcf3d'); p(1, 14, '#fff3b0'); r(-1, 15, 1, 2, '#e0a92a'); r(1, 18, 3, 2, '#e0a92a'); r(0, 20, 5, 1, '#c98a1d'); }
  outline(cv, L ? '#24304f' : INK);
  const g = cv.getContext('2d'); g.globalAlpha = .22; g.fillStyle = '#1e1430'; g.fillRect(6, 33, 14, 1); g.fillRect(8, 34, 10, 1); g.globalAlpha = 1;
  charCache.set(key, cv);
  return cv;
}
function headCanvas(c, o) { const src = charCanvas(c, o), cv = canvas(18, 18); cv.getContext('2d').drawImage(src, 3, 0, 18, 18, 0, 1, 18, 18); return cv; }

/* ---------- building kit ---------- */
function bricks(P, x, y, w, h, c) { P.r(x, y, w, h, c); const m = dk(c, .2); for (let yy = y + 2, k = 0; yy < y + h; yy += 3, k++) { P.r(x, yy, w, 1, m); for (let xx = x + (k % 2 ? 2 : 4); xx < x + w; xx += 5) P.r(xx, yy - 2, 1, 2, m); } }
function planks(P, x, y, w, h, c) { P.r(x, y, w, h, c); for (let xx = x + 3; xx < x + w; xx += 4) P.r(xx, y, 1, h, dk(c, .12)); P.r(x, y + h - 1, w, 1, dk(c, .25)); }
function stone(P, x, y, w, h, c) { P.r(x, y, w, h, c); for (let yy = y + 3, k = 0; yy < y + h; yy += 4, k++) { P.r(x, yy, w, 1, dk(c, .14)); for (let xx = x + (k % 2 ? 3 : 7); xx < x + w; xx += 8) P.r(xx, yy - 3, 1, 3, dk(c, .14)); } }
function win(P, x, y, w, h, o = {}) {
  const fr = o.frame || '#f4ead2', gl = o.lit ? '#ffd977' : o.glass || '#8fd3f0';
  P.r(x - 1, y - 1, w + 2, h + 2, fr); P.r(x, y, w, h, gl); P.r(x, y, Math.min(2, w), 1, o.lit ? '#fff1b8' : '#e8f8ff'); P.p(x, y + 1, o.lit ? '#fff1b8' : '#e8f8ff');
  if (w >= 5 && !o.plain) P.r(x + (w >> 1), y, 1, h, fr); if (h >= 6 && !o.plain) P.r(x, y + (h >> 1), w, 1, fr);
  if (!o.nosill) P.r(x - 1, y + h + 1, w + 2, 1, dk(fr, .28));
}
function door(P, x, y, w, h, c) { P.r(x, y, w, h, c); P.r(x + 1, y + 1, w - 2, h - 1, dk(c, .14)); P.r(x + 1, y + 1, w - 2, 1, lt(c, .1)); P.p(x + w - 2, y + (h >> 1), '#ffcf3d'); }
function roof(P, x, y, w, h, c) {   // a shingle slab seen from the front and above
  P.r(x, y, w, h, c);
  for (let yy = y + 2, k = 0; yy < y + h - 1; yy += 3, k++) { P.r(x, yy, w, 1, dk(c, .2)); for (let xx = x + (k % 2 ? 1 : 3); xx < x + w; xx += 4) P.p(xx, yy + 1, dk(c, .1)); }
  P.r(x, y, w, 1, lt(c, .28)); P.r(x, y + h - 1, w, 1, dk(c, .38));
}
function flat(P, x, y, w, h, c) { P.r(x, y, w, h, c); P.r(x, y, w, 1, lt(c, .3)); P.r(x, y + h - 1, w, 1, dk(c, .35)); }
function sign(P, x, y, text, bg, fg) { const w = textW(clean(text)) + 4; P.r(x, y, w, 9, bg); P.r(x, y + 8, w, 1, dk(bg, .35)); P.text(x + 2, y + 2, text, fg); return w; }
const center = (w, text) => (w - textW(clean(text)) - 4) >> 1;
function dartboard(P, cx, cy, rad) {
  P.oval(cx, cy, rad, rad, '#1d1d24'); P.oval(cx, cy, rad - 1, rad - 1, '#e9dcc0');
  for (let a = 0; a < 20; a++) if (a % 2) { const t = a * Math.PI / 10; P.line(cx, cy, cx + (rad - 1) * Math.cos(t), cy + (rad - 1) * Math.sin(t), '#2a2a30'); }
  if (rad >= 4) P.ring(cx, cy, rad - 1, '#d8473d'); if (rad >= 6) P.ring(cx, cy, Math.round(rad * .55), '#2a9d5a');
  P.p(cx, cy, '#d8473d'); if (rad >= 5) { P.p(cx + 1, cy, '#2a9d5a'); P.p(cx - 1, cy, '#2a9d5a'); P.p(cx, cy + 1, '#2a9d5a'); P.p(cx, cy - 1, '#2a9d5a'); }
}
function flag(P, x, y, h, c) { P.r(x, y, 1, h, '#5a5a66'); P.r(x + 1, y, 6, 4, c); P.r(x + 1, y + 3, 4, 1, dk(c, .25)); P.p(x, y - 1, '#ffcf3d'); }

/* ---------- the buildings (sizes in tiles of 16 pixels) ---------- */
const BUILD = {
  home: [4, 3, (P) => {   // your cottage, with a board in the open garage
    roof(P, 0, 4, 40, 18, '#c8483a'); P.r(28, -2, 5, 8, '#9b5a4a'); P.r(27, -3, 7, 2, '#7a4038');
    P.r(2, 22, 36, 26, '#f2e2bf'); P.r(2, 46, 36, 2, '#d9c49a'); door(P, 17, 33, 7, 15, '#8a5a3a'); win(P, 6, 28, 6, 6); win(P, 29, 28, 6, 6);
    P.r(6, 36, 6, 2, '#5aa84a'); P.p(7, 35, '#ff7aa8'); P.p(10, 35, '#ffe066'); P.r(29, 36, 6, 2, '#5aa84a'); P.p(31, 35, '#ffffff'); P.p(33, 35, '#ff7aa8');
    P.r(40, 20, 24, 4, '#6f6476'); P.r(40, 24, 24, 24, '#d9c49a'); P.r(43, 28, 18, 20, '#3a2f3e'); P.r(43, 28, 18, 3, '#b8a888'); P.r(43, 31, 18, 1, '#8f8170');
    dartboard(P, 52, 37, 4); P.r(45, 44, 14, 1, '#4a3f50');
  }],
  pub: [4, 3, (P) => {
    roof(P, 0, 3, 64, 15, '#4b5a73'); P.r(50, -3, 5, 8, '#8f4430'); P.r(49, -4, 7, 2, '#6c3324');
    bricks(P, 2, 18, 60, 30, '#b5573c'); sign(P, center(64, 'THE TREBLE'), 20, 'THE TREBLE', '#2b1d2e', '#ffd977');
    win(P, 7, 32, 9, 8, {lit: true, frame: '#5a3524'}); win(P, 48, 32, 9, 8, {lit: true, frame: '#5a3524'}); door(P, 28, 33, 8, 15, '#5a3524');
    P.r(39, 41, 6, 7, '#9a6334'); P.r(39, 43, 6, 1, '#5a3a20'); P.r(39, 46, 6, 1, '#5a3a20'); P.r(18, 42, 5, 6, '#9a6334'); P.r(18, 44, 5, 1, '#5a3a20');
    P.r(25, 31, 1, 3, '#2b1d2e'); P.r(24, 33, 3, 2, '#ffd977');
  }],
  club: [5, 3, (P) => {
    roof(P, 0, 5, 80, 15, '#2a6f5a'); flag(P, 66, -6, 12, '#ffcf3d');
    planks(P, 2, 20, 76, 28, '#3f9a7a'); sign(P, center(80, 'LEAGUE CLUB'), 22, 'LEAGUE CLUB', '#f4ead2', '#1f5e4a');
    for (const x of [7, 21, 53, 67]) win(P, x, 34, 7, 7, {lit: true, frame: '#f4ead2'}); door(P, 36, 33, 9, 15, '#7a4a2a');
    P.r(4, 46, 72, 2, '#2f7a60');
  }],
  hall: [5, 3, (P) => {
    flat(P, 0, 8, 80, 6, '#2f6db5'); P.r(2, 14, 76, 34, '#e8eef5'); P.r(2, 14, 76, 3, '#2f6db5'); P.r(2, 46, 76, 2, '#c9d3df');
    P.r(30, -6, 20, 16, '#3a4660'); dartboard(P, 40, 2, 7);
    sign(P, center(80, 'PRACTICE'), 18, 'PRACTICE', '#2f6db5', '#ffffff');
    for (let x = 6; x < 76; x += 12) if (x < 30 || x > 46) win(P, x, 30, 8, 8, {frame: '#c9d3df'}); P.r(33, 31, 14, 17, '#8fd3f0'); P.r(39, 31, 1, 17, '#c9d3df'); P.r(33, 31, 3, 1, '#e8f8ff');
  }],
  shop: [3, 3, (P) => {
    flat(P, 0, 6, 48, 5, '#e0a92a'); P.r(2, 11, 44, 37, '#ffcf4d'); P.r(2, 46, 44, 2, '#e0a92a');
    sign(P, center(48, 'DARTS'), 13, 'DARTS', '#e84a3f', '#ffffff');
    for (let x = 2; x < 46; x += 4) P.r(x, 24, 4, 5, (x / 4) % 2 ? '#ffffff' : '#e84a3f'); for (let x = 2; x < 46; x += 4) P.r(x + 1, 29, 2, 1, (x / 4) % 2 ? '#ffffff' : '#e84a3f');
    P.r(5, 32, 20, 12, '#8fd3f0'); P.r(5, 32, 3, 1, '#e8f8ff'); for (const x of [9, 14, 19]) { P.r(x, 35, 1, 6, '#3a4660'); P.r(x - 1, 34, 3, 2, '#e84a3f'); }
    door(P, 31, 32, 9, 16, '#7a4a2a');
  }],
  homes: [5, 3, (P) => {
    roof(P, 0, 6, 36, 16, '#3f4d63'); P.r(2, 22, 32, 26, '#9fd3c7'); door(P, 14, 34, 7, 14, '#ffffff'); win(P, 5, 29, 5, 5); win(P, 26, 29, 5, 5);
    roof(P, 42, 2, 38, 18, '#7a3b2e'); P.r(44, 20, 34, 28, '#f4a6a0'); door(P, 57, 33, 7, 15, '#5a3524'); win(P, 47, 27, 6, 6); win(P, 68, 27, 6, 6);
    P.r(36, 40, 6, 1, '#c98a52'); P.r(36, 44, 6, 1, '#c98a52'); P.r(37, 39, 1, 9, '#a0663c'); P.r(40, 39, 1, 9, '#a0663c');
  }],
  hotel: [3, 5, (P) => {
    flat(P, 0, 4, 48, 6, '#e84a3f'); P.r(2, 10, 44, 70, '#f1ece0'); P.r(41, 10, 5, 70, '#ddd5c4');
    sign(P, center(48, 'HOTEL'), -4, 'HOTEL', '#e84a3f', '#ffffff');
    for (let y = 14; y < 64; y += 10) for (const x of [6, 17, 28, 37]) win(P, x, y, 5, 6, {glass: '#5fa8d8', frame: '#ddd5c4', plain: true});
    P.r(12, 66, 24, 3, '#e84a3f'); door(P, 18, 69, 12, 11, '#3a4660'); P.r(23, 69, 1, 11, '#8fd3f0');
  }],
  academy: [5, 4, (P) => {
    roof(P, 0, 6, 80, 14, '#5a3d2e'); P.r(36, -4, 8, 12, '#b5573c'); P.oval(40, 1, 2, 2, '#ffffff'); P.p(40, 0, INK); P.p(41, 1, INK);
    bricks(P, 2, 20, 76, 44, '#a8523a'); sign(P, center(80, 'ACADEMY'), 22, 'ACADEMY', '#f4ead2', '#2f4f86');
    for (const x of [26, 32, 46, 52]) { P.r(x, 34, 3, 30, '#f4ead2'); P.r(x + 2, 34, 1, 30, '#d9cfb8'); }
    P.r(24, 32, 32, 3, '#f4ead2'); door(P, 36, 46, 8, 18, '#2f4f86'); for (const x of [7, 15, 61, 69]) { win(P, x, 34, 5, 8); win(P, x, 50, 5, 8); }
    flag(P, 72, -4, 10, '#3d74c2');
  }],
  tv: [5, 4, (P) => {
    flat(P, 0, 14, 80, 6, '#3f4858'); P.r(2, 20, 76, 44, '#6a7488'); P.r(2, 62, 76, 2, '#4f5768');
    P.oval(18, 7, 8, 5, '#e8eef5'); P.oval(19, 8, 5, 3, '#c9d3df'); P.r(18, 10, 2, 5, '#9aa6b5'); P.r(62, -8, 1, 22, '#c9d3df'); P.p(62, -9, '#e84a3f');
    P.r(26, 26, 28, 13, '#1d2433'); P.text(29, 30, 'ON AIR', '#ff5a4e'); P.r(26, 26, 28, 1, '#3a4660');
    for (const x of [7, 15, 59, 67]) win(P, x, 28, 5, 6, {glass: '#9fd0ff', frame: '#4f5768', nosill: true}); door(P, 34, 47, 12, 17, '#2b3240'); P.r(39, 47, 2, 17, '#8fd3f0');
    P.r(8, 46, 16, 10, '#e84a3f'); P.text(10, 49, 'TV', '#ffffff'); P.text(18, 49, '1', '#ffcf3d');
  }],
  tower1: [3, 6, (P) => {
    P.r(4, 4, 40, 92, '#3e8fd0'); P.r(36, 4, 8, 92, '#2f6db5'); P.r(4, 0, 40, 5, '#1f4f86'); P.r(12, -6, 24, 6, '#c9d3df'); P.ring(24, -3, 2, '#ffcf3d');
    for (let y = 9; y < 88; y += 6) for (let x = 7; x < 42; x += 6) { P.r(x, y, 4, 4, '#bfe6ff'); if ((x + y) % 5 === 0) P.p(x, y, '#ffffff'); }
    P.r(14, 84, 20, 12, '#1d2433'); P.r(16, 86, 16, 10, '#8fd3f0'); P.r(23, 86, 2, 10, '#1d2433');
  }],
  tower2: [3, 6, (P) => {
    P.r(8, 0, 32, 4, '#2f6db5'); P.r(16, -6, 16, 6, '#2f6db5'); P.r(23, -16, 2, 10, '#c9d3df'); P.p(23, -17, '#e84a3f');
    P.r(4, 4, 40, 92, '#eef2f7'); P.r(38, 4, 6, 92, '#cdd6e2');
    for (let y = 8; y < 86; y += 7) { P.r(7, y, 34, 3, '#3d74c2'); P.r(7, y, 8, 1, '#8fd3f0'); }
    P.r(16, 86, 16, 10, '#3d74c2'); P.r(23, 86, 2, 10, '#eef2f7');
  }],
  wheel: [5, 4, (P) => {
    const cx = 40, cy = 26, R = 22, cols = ['#e84a3f', '#ffcf3d', '#3d74c2', '#2fb463', '#ff8a3d', '#c77dff'];
    P.line(cx, cy, cx - 16, 62, '#4a5878'); P.line(cx + 1, cy, cx - 15, 62, '#4a5878'); P.line(cx, cy, cx + 16, 62, '#3a4660'); P.line(cx + 1, cy, cx + 17, 62, '#3a4660');
    for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6; P.line(cx, cy, cx + R * Math.cos(t), cy + R * Math.sin(t), '#c9d3df'); }
    P.ring(cx, cy, R, '#ffffff'); P.ring(cx, cy, R - 1, '#e0e6ee'); P.oval(cx, cy, 3, 3, '#ffcf3d');
    for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6, x = Math.round(cx + R * Math.cos(t)), y = Math.round(cy + R * Math.sin(t)); P.r(x - 2, y + 1, 5, 4, cols[k % 6]); P.r(x - 1, y + 2, 3, 1, '#bfe6ff'); }
    P.r(58, 50, 16, 14, '#f4ead2'); roof(P, 56, 44, 20, 7, '#e84a3f'); P.r(62, 54, 8, 5, '#3a4660'); P.text(4, 58, 'RIDE', '#ffffff');
  }],
  fanzone: [5, 4, (P) => {
    P.r(10, 34, 2, 22, '#3a4660'); P.r(68, 34, 2, 22, '#3a4660'); P.r(4, 2, 72, 34, '#1d2433'); P.r(7, 5, 66, 26, '#2f6db5');
    dartboard(P, 24, 18, 9); P.text(40, 10, 'LIVE', '#ff5a4e'); P.text(40, 18, '180', '#ffcf3d'); P.p(56, 11, '#ff5a4e');
    for (const [x, c] of [[0, '#e84a3f'], [56, '#ffcf3d']]) { for (let i = 0; i < 10; i++) P.r(x + 12 - i, 40 + i, 2 * i + 1 - 2, 1, (i % 4 < 2) ? c : '#ffffff'); P.r(x + 4, 50, 17, 14, (x ? '#ffcf3d' : '#e84a3f')); P.r(x + 9, 54, 7, 10, '#3a2f3e'); }
  }],
  lamps: [2, 2, (P) => {   // the level 2 reward on its own: a lamp, a bench and flowers
    P.r(6, 4, 1, 22, '#3a4660'); P.r(4, 2, 5, 3, '#3a4660'); P.r(5, 3, 3, 1, '#ffe9a0'); P.r(4, 26, 5, 2, '#3a4660');
    P.r(12, 18, 16, 2, '#a0663c'); P.r(12, 22, 16, 2, '#a0663c'); P.r(13, 24, 1, 4, '#5a3a20'); P.r(26, 24, 1, 4, '#5a3a20');
    for (let x = 2; x < 30; x += 3) { P.r(x, 29, 2, 2, '#4f9a3a'); P.p(x, 28, ['#ff7aa8', '#ffe066', '#ffffff', '#c77dff'][x % 4]); }
  }],
  billboard: [3, 2, (P) => { P.r(8, 18, 2, 14, '#3a4660'); P.r(38, 18, 2, 14, '#3a4660'); P.r(0, 0, 48, 20, '#ffcf3d'); P.r(2, 2, 44, 16, '#ffe9a0'); }]
};
// the Championship Palace in five stages; champ makes the dome gold
function palace(P, stage, champ, name) {
  const W = 176, H = 144, gold = champ ? '#ffcf3d' : '#3d74c2', goldD = champ ? '#e0a92a' : '#2f5a9e';
  P.r(0, 116, W, 28, '#c8b48a'); for (let x = 0; x < W; x += 6) P.r(x, 116 + (x * 7) % 20, 2, 1, '#b39d72');
  if (stage <= 1) {   // foundations and a crane
    P.r(10, 108, 156, 12, '#9aa0a8'); P.r(10, 108, 156, 2, '#c3c8cf'); for (let x = 14; x < 166; x += 12) P.r(x, 100, 2, 8, '#7a828c');
    P.r(150, 10, 4, 100, '#ffb02e'); for (let y = 14; y < 108; y += 6) P.line(150, y, 153, y + 5, '#c7801a'); P.r(60, 8, 100, 4, '#ffb02e'); P.r(60, 12, 1, 40, '#3a4660'); P.r(57, 52, 7, 5, '#7a828c');
    P.r(148, 4, 14, 10, '#3a4660'); P.r(150, 6, 6, 5, '#8fd3f0');
    sign(P, 20, 80, 'COMING SOON', '#ffffff', '#e84a3f'); P.r(42, 89, 2, 14, '#7a5133');
    return;
  }
  // stone walls (stage 2 rises half way, with scaffolding)
  const top = stage === 2 ? 70 : 44;
  stone(P, 8, top, 160, 116 - top, '#e8e0d0'); P.r(150, top, 18, 116 - top, '#d6ccb8');
  for (const x of [8, 140]) { stone(P, x, top - (stage > 2 ? 18 : 0), 28, 116 - top + (stage > 2 ? 18 : 0), '#efe8da'); }
  if (stage === 2) { for (let x = 4; x < 172; x += 14) P.r(x, 60, 2, 56, '#c7801a'); for (let y = 66; y < 116; y += 12) P.r(4, y, 168, 2, '#c7801a'); P.r(150, 0, 4, 110, '#ffb02e'); P.r(70, 0, 84, 4, '#ffb02e'); return; }
  // dome and towers
  if (stage === 3) { for (let a = 0; a <= 180; a += 15) { const t = a * Math.PI / 180; P.line(88, 44, 88 + 40 * Math.cos(t), 44 - 34 * Math.sin(t), '#c7801a'); } P.ring(88, 44, 40, '#ffb02e'); P.r(48, 42, 80, 3, '#c7801a'); }
  else {
    for (let y = 0; y < 34; y++) { const w = Math.round(40 * Math.sqrt(1 - (y / 34) ** 2)); P.r(88 - w, 44 - y, w * 2 + 1, 1, y % 5 === 4 ? goldD : gold); }
    for (let y = 2; y < 30; y += 3) { const w = Math.round(40 * Math.sqrt(1 - (y / 34) ** 2)); P.r(88 - w + 6, 44 - y, 3, 1, lt(gold, .35)); }
    P.r(86, 2, 4, 9, goldD); P.oval(88, 2, 3, 3, '#ffcf3d');
    for (const x of [22, 154]) { for (let y = 0; y < 12; y++) { const w = Math.round(12 * Math.sqrt(1 - (y / 12) ** 2)); P.r(x - w, 26 - y, w * 2 + 1, 1, gold); } P.r(x - 1, 8, 2, 7, goldD); }
  }
  P.r(40, 44, 96, 4, '#d6ccb8');
  for (let x = 46; x < 132; x += 10) { P.r(x, 52, 5, 50, '#fbf7ee'); P.r(x + 4, 52, 1, 50, '#d6ccb8'); }
  P.r(40, 48, 96, 4, '#fbf7ee'); P.r(76, 72, 24, 34, '#3a2f3e'); P.oval(88, 72, 12, 8, '#3a2f3e'); P.r(78, 74, 20, 32, '#ffd977');
  for (const x of [14, 26, 146, 158]) for (const y of [56, 80]) win(P, x - 2, y, 6, 10, {lit: stage >= 4, frame: '#d6ccb8'});
  for (let k = 0; k < 4; k++) P.r(36 + k * 2, 106 + k * 2, 104 - k * 4, 2, k % 2 ? '#cfc6b4' : '#e8e0d0');
  if (stage >= 4) {
    P.r(80, 106, 16, 38, '#d8473d'); P.r(80, 106, 2, 38, '#b8302a');
    for (const x of [70, 104]) for (let y = 110; y < 142; y += 8) { P.r(x, y, 2, 6, '#ffcf3d'); }
    const R = rng(7); for (let k = 0; k < 26; k++) { const x = k < 13 ? 10 + k * 4 : 112 + (k - 13) * 4, y = 122 + (k % 3) * 6; P.r(x, y, 3, 4, ['#e84a3f', '#3d74c2', '#ffcf3d', '#ffffff', '#2fb463'][Math.floor(R() * 5)]); P.p(x + 1, y - 1, TONES[Math.floor(R() * 4)]); }
  }
  if (stage >= 5) {
    for (const x of [40, 132]) flag(P, x, 22, 22, '#e84a3f'); flag(P, 86, -12, 12, champ ? '#ffcf3d' : '#e84a3f');
    const t = 'CHAMPIONSHIP PALACE'; sign(P, center(W, t), 34, t, '#1d2433', '#ffcf3d');
  }
}

/* ---------- the town map ---------- */
const T = 16, MW = 30, MH = 22;   // row 0 is headroom for spires and signs, the last row a forest edge
const PLOT = {home: [16, 14], pub: [9, 14], club: [3, 14], hall: [21, 14], park: [8, 17, 5, 4], shop: [16, 17], homes: [20, 17], wheel: [2, 17],
  fanzone: [25, 17], hotel: [16, 2], academy: [16, 7], tv: [22, 7], tower1: [20, 1], tower2: [24, 1], palace: [2, 2, 11, 9]};
const dims = id => id === 'palace' ? [11, 9] : id === 'park' ? [5, 4] : BUILD[id].slice(0, 2);
const isRoad = (x, y) => y === 12 || y === 13 || x === 14 || x === 15;
const cityCache = new Map();

function ground(c, lv, R) {
  const g = c.getContext('2d'), w = c.width, h = c.height, d = g.createImageData(w, h), a = d.data;
  const grass = [rgb('#6cbf3a'), rgb('#62b334'), rgb('#78c845'), rgb('#5aa82f')], road = [rgb('#c9bfae'), rgb('#bdb3a2'), rgb('#d4cbbb')];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const tx = x / T | 0, ty = y / T | 0, i = (y * w + x) * 4; let col;
    if (isRoad(tx, ty)) {   // cobbles: 5x4 stones with a dark seam
      const sx = (x + ((y / 4 | 0) % 2) * 2) % 5, sy = y % 4;
      col = sx === 0 || sy === 0 ? rgb('#9d9383') : road[(x * 7 + y * 13 + (x / 5 | 0) * 3) % 3];
      const ex = x % T, ey = y % T;
      if ((ty === 12 && ey === 0 && !(tx === 14 || tx === 15)) || (ty === 13 && ey === 15 && !(tx === 14 || tx === 15)) || (tx === 14 && ex === 0 && !(ty === 12 || ty === 13)) || (tx === 15 && ex === 15 && !(ty === 12 || ty === 13))) col = rgb('#8a7f70');
    } else { const n = R(); col = grass[n < .55 ? 0 : n < .75 ? 1 : n < .93 ? 2 : 3]; }
    a[i] = col[0]; a[i + 1] = col[1]; a[i + 2] = col[2]; a[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  const P = pen(c);
  for (let k = 0; k < 520; k++) {   // tufts and wild flowers
    const x = R() * w | 0, y = R() * h | 0; if (isRoad(x / T | 0, y / T | 0) || isRoad((x + 2) / T | 0, (y + 2) / T | 0)) continue;
    if (R() < .8) { P.p(x, y, '#4f9a2c'); P.p(x + 2, y, '#4f9a2c'); P.p(x + 1, y + 1, '#4f9a2c'); }
    else P.p(x, y, ['#ffffff', '#ffe066', '#ff9ec4', '#bfa6ff'][k % 4]);
  }
}
function tree(kind, R) {
  if (kind === 'pine') return sprite(13, 20, P => { for (let i = 0; i < 3; i++) { const y = i * 5, w = 3 + i * 2; for (let k = 0; k < 7; k++) P.r(6 - Math.min(w, k + 1), y + k, Math.min(w, k + 1) * 2 + 1, 1, k % 3 === 2 ? '#2f7a3e' : '#3e9a52'); } P.r(5, 17, 3, 3, '#7a4a2a'); P.p(5, 3, '#6fcf7f'); P.p(4, 8, '#6fcf7f'); });
  const c = ['#4fae3a', '#5cb84a', '#45a03a'][Math.floor(R() * 3)];
  return sprite(16, 20, P => { P.r(6, 13, 4, 7, '#8a5a34'); P.r(8, 13, 2, 7, '#6a4226'); P.oval(8, 8, 7, 7, c); P.oval(9, 10, 6, 4, dk(c, .18)); P.oval(6, 6, 3, 2, lt(c, .25)); P.p(4, 5, lt(c, .5)); P.p(11, 4, lt(c, .35)); if (R() < .3) { P.p(5, 10, '#ff5a4e'); P.p(11, 8, '#ff5a4e'); } });
}
const person = (shirt, skin, hair) => sprite(5, 9, P => { P.r(1, 0, 3, 3, skin); P.r(1, 0, 3, 1, hair); P.r(0, 3, 5, 3, shirt); P.r(1, 6, 1, 3, '#3a3f5a'); P.r(3, 6, 1, 3, '#3a3f5a'); });
const lamp = () => sprite(5, 18, P => { P.r(2, 3, 1, 14, '#3a4660'); P.r(0, 0, 5, 3, '#3a4660'); P.r(1, 1, 3, 1, '#ffe9a0'); P.r(1, 16, 3, 2, '#3a4660'); });
const car = (c, side) => side ? sprite(14, 8, P => { P.r(0, 2, 14, 5, c); P.r(3, 0, 8, 3, dk(c, .1)); P.r(4, 1, 3, 2, '#bfe6ff'); P.r(8, 1, 2, 2, '#bfe6ff'); P.r(2, 6, 3, 2, '#2b2b33'); P.r(9, 6, 3, 2, '#2b2b33'); P.p(13, 3, '#fff3b0'); })
  : sprite(8, 13, P => { P.r(0, 0, 8, 13, c); P.r(1, 2, 6, 3, '#bfe6ff'); P.r(1, 8, 6, 2, '#9fc9e6'); P.r(0, 0, 8, 1, lt(c, .3)); P.p(1, 12, '#ff5a4e'); P.p(6, 12, '#ff5a4e'); });
const shadow = (P, x, y, w) => P.alpha(x + 2, y - 2, w - 2, 3, .22);

function buildingCanvas(id, o = {}) {
  if (id === 'palace') { const c = canvas(178, 146); palace(pen(c, 1, 1), o.stage || 5, o.champ, o.name); return outline(c); }
  if (id === 'park') return parkCanvas();
  const [tw, th, draw] = BUILD[id], w = tw * T, h = th * T;
  const c = canvas(w + 2, h + 22), P = pen(c, 1, 20);   // 20px of headroom for chimneys, flags and spires
  draw(P, w, h, o); return outline(c);
}
function parkCanvas() {
  const c = canvas(80, 64), P = pen(c);
  P.r(0, 0, 80, 64, '#7fd04f'); for (let k = 0; k < 160; k++) P.p((k * 37) % 80, (k * 53) % 64, k % 2 ? '#6cbf3a' : '#92dc62');
  P.r(36, 0, 8, 64, '#e8d9b0'); P.r(0, 28, 80, 8, '#e8d9b0');
  const hedge = sprite(78, 3, Q => { Q.r(0, 0, 78, 3, '#3e8a3a'); for (let x = 0; x < 78; x += 3) Q.p(x, 0, '#5cb84a'); });
  P.img(hedge, 0, 59);
  const fountain = sprite(22, 18, Q => { Q.oval(11, 12, 10, 5, '#b8c4d2'); Q.oval(11, 12, 8, 3, '#5fc1ee'); Q.p(8, 11, '#bfefff'); Q.r(10, 3, 2, 9, '#b8c4d2'); Q.oval(11, 3, 4, 2, '#5fc1ee'); Q.p(11, 0, '#bfefff'); Q.p(9, 1, '#bfefff'); Q.p(13, 1, '#bfefff'); });
  P.img(fountain, 29, 20);
  for (const [x, y] of [[6, 6], [56, 6], [6, 42], [56, 42]]) { for (let k = 0; k < 18; k++) P.p(x + (k * 5) % 16, y + (k * 3) % 8, ['#ff7aa8', '#ffe066', '#ffffff', '#c77dff', '#ff8a3d'][k % 5]); }
  const bench = sprite(10, 5, Q => { Q.r(0, 0, 10, 2, '#a0663c'); Q.r(0, 3, 10, 1, '#a0663c'); Q.r(1, 4, 1, 1, '#5a3a20'); Q.r(8, 4, 1, 1, '#5a3a20'); });
  P.img(bench, 20, 37); P.img(bench, 48, 37);
  return c;
}
// which build list entries are standing at level lv (ids from world.js's B list)
function cityCanvas(lv, o = {}) {
  const key = JSON.stringify([lv, !!o.champ, o.name || '', o.next || '']);
  if (cityCache.has(key)) return cityCache.get(key);
  const R = rng(4242), c = canvas(MW * T, MH * T), P = pen(c);
  ground(c, lv, R);
  const have = o.have || [], st = o.stage || 0, items = [];   // items: [baseline y, draw fn]
  const add = (base, fn) => items.push([base, fn]);
  const used = new Set();
  const claim = (x, y, w, h) => { for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) used.add(i + ',' + j); };
  // standing buildings
  for (const id of have) {
    const [px, py] = PLOT[id], [tw, th] = dims(id); claim(px, py, tw, th);
    if (id === 'park') { P.img(parkCanvas(), px * T, py * T); continue; }
    const b = buildingCanvas(id, {stage: st, champ: o.champ, name: o.name}), x = px * T - 1, base = (py + th) * T;
    add(base, () => { shadow(P, x, base, b.width); P.img(b, x, base - b.height + 1); });
  }
  if (st) { const [px, py, tw, th] = PLOT.palace; claim(px, py, tw, th); const b = buildingCanvas('palace', {stage: st, champ: o.champ, name: o.name}), base = (py + th) * T; add(base, () => P.img(b, px * T - 1, base - b.height + 1)); }
  // the next plot: a cleared building site with its level on a sign
  if (o.next && PLOT[o.next.id]) {
    const [px, py] = PLOT[o.next.id], [tw, th] = dims(o.next.id); claim(px, py, tw, th);
    const x = px * T, y = py * T, w = tw * T, h = th * T;
    P.r(x + 2, y + h - 22, w - 4, 20, '#c49a6c'); for (let k = 0; k < 30; k++) P.p(x + 3 + (k * 13) % (w - 6), y + h - 21 + (k * 7) % 18, k % 2 ? '#a77d52' : '#d6b084');
    for (let xx = x + 2; xx < x + w - 2; xx += 2) { P.p(xx, y + h - 23, (xx / 2) % 2 ? '#ff8a3d' : '#ffffff'); P.p(xx, y + h - 1, (xx / 2) % 2 ? '#ff8a3d' : '#ffffff'); }
    const s = sprite(textW('LV ' + o.next.lv) + 4, 18, Q => { sign(Q, 0, 0, 'LV ' + o.next.lv, '#ffffff', '#e84a3f'); Q.r((textW('LV ' + o.next.lv) + 4) >> 1, 9, 1, 9, '#7a5133'); });
    add(y + h - 6, () => P.img(s, x + (w >> 1) - (s.width >> 1), y + h - 6 - s.height));
    const crate = sprite(7, 6, Q => { Q.r(0, 0, 7, 6, '#b8864e'); Q.line(0, 0, 6, 5, '#8a5f30'); });
    add(y + h - 4, () => { P.img(crate, x + 6, y + h - 12); P.img(crate, x + w - 16, y + h - 10); });
  }
  // forest on everything still wild; tidy street trees once the town has lamps
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    if (isRoad(tx, ty) || used.has(tx + ',' + ty) || used.has(tx + ',' + (ty - 1))) continue;   // never in front of a building
    const plotHere = Object.entries(PLOT).some(([id, [px, py]]) => { const [tw, th] = dims(id); return tx >= px && tx < px + tw && ty >= py && ty < py + th; });
    const edge = tx < 2 || ty >= MH - 1 || tx >= MW - 1;
    const dens = plotHere ? .85 : edge ? .9 : Math.max(.12, .55 - lv * .015);
    for (let k = 0; k < 2; k++) if (R() < dens * .6) {
      const t = tree(R() < .35 ? 'pine' : 'oak', R), x = tx * T + (R() * 10 | 0) - 2, base = ty * T + 8 + (R() * 8 | 0);
      add(base, () => { shadow(P, x, base, t.width); P.img(t, x, base - t.height + 1); });
    }
  }
  if (lv >= 2) {   // lamps along the streets
    const l = lamp();
    for (const x of [2, 7, 12, 18, 23, 28]) { add(11 * T + 15, () => P.img(l, x * T + 4, 11 * T - 4)); add(14 * T + 15, () => P.img(l, x * T + 9, 14 * T - 4)); }
    for (const y of [4, 8, 17]) add(y * T + 18, () => P.img(l, 13 * T + 8, y * T));
  }
  if (lv >= 3) {   // people out and about
    const RR = rng(99), n = Math.min(40, 4 + lv * 1.4 | 0), shirts = ['#e84a3f', '#3d74c2', '#ffcf3d', '#2fb463', '#ffffff', '#ff8a3d', '#c77dff'];
    for (let k = 0; k < n; k++) {
      const onH = RR() < .6, x = onH ? (RR() * (MW * T - 10)) | 0 : 14 * T + 2 + (RR() * 24 | 0), y = onH ? 12 * T + 2 + (RR() * 20 | 0) : T + (RR() * (MH * T - 30)) | 0;
      const s = person(shirts[k % 7], TONES[k % 4], ['#3a2a22', '#1b1b1b', '#c98a3a', '#8a6a4a'][k % 4]);
      add(y + 10, () => P.img(s, x, y));
    }
  }
  if (lv >= 9) {   // traffic
    const cs = ['#e84a3f', '#3d74c2', '#ffcf3d', '#ffffff', '#2fb463', '#ff8a3d'], RR = rng(5);
    for (let k = 0; k < Math.min(6, 2 + (lv - 9) / 3 | 0); k++) {
      if (k % 2) { const s = car(cs[k], false), x = 14 * T + 3 + (k % 4 > 1 ? 16 : 0), y = T + (RR() * (MH * T - 46)) | 0; add(y + 13, () => P.img(s, x, y)); }
      else { const s = car(cs[k], true), x = (RR() * (MW * T - 30)) | 0, y = 12 * T + (k % 4 ? 18 : 3); add(y + 9, () => P.img(s, x, y)); }
    }
  }
  if (lv >= 24) {   // billboards with your name
    const n = clean(o.name || 'YOU').slice(0, 10), bb = sprite(48, 32, Q => { BUILD.billboard[2](Q); Q.text(24 - (textW(n) >> 1), 5, n, '#1d2433'); Q.text(24 - (textW('LEVEL ' + lv) >> 1), 11, 'LEVEL ' + lv, '#e84a3f'); });
    add(11 * T + 12, () => P.img(bb, MW * T - 51, 11 * T + 12 - bb.height));
  }
  if (o.champ) {   // a gold statue on the square and fireworks
    const s = sprite(10, 18, Q => { Q.r(0, 12, 10, 6, '#c9c3b5'); Q.r(3, 2, 4, 10, '#ffcf3d'); Q.r(4, 0, 2, 2, '#ffcf3d'); Q.r(7, 1, 1, 5, '#ffcf3d'); Q.p(3, 3, '#fff3b0'); });
    add(13 * T + 14, () => P.img(s, 15 * T - 5, 13 * T - 4));
  }
  items.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());
  if (o.champ) for (const [x, y, col] of [[40, 40, '#ffcf3d'], [200, 22, '#ff5a4e'], [300, 44, '#ffffff'], [450, 30, '#7fd0ff'], [120, 14, '#7fd0ff']]) {
    for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6; for (let r = 4; r < 12; r += 3) P.p(Math.round(x + r * Math.cos(t)), Math.round(y + r * Math.sin(t)), col); }
  }
  cityCache.set(key, c);
  return c;
}

/* ---------- the walk-on stage ---------- */
function stageCanvas(pc, rc, names) {
  const W = 240, H = 120, c = canvas(W, H), P = pen(c), R = rng(11);
  P.r(0, 0, W, H, '#141a33'); for (let y = 0; y < 64; y += 2) P.alpha(0, y, W, 1, .08, '#3a4a8a');
  for (const [x0, dir] of [[30, 1], [210, -1]]) for (let y = 0; y < 80; y++) { const w = 4 + y * .5; P.alpha(x0 + dir * y * .9 - w / 2, y, w, 1, .12, '#fff2b8'); }
  // the big screen between the two players
  P.r(76, 8, 88, 40, '#0b0f20'); P.r(78, 10, 84, 36, '#2f6db5');
  P.text(120 - (textW('WORLD FINAL') >> 1), 14, 'WORLD FINAL', '#ffffff');
  const b = sprite(14, 14, Q => dartboard(Q, 7, 7, 6)); P.img(b, 113, 22);
  const vs = clean(names).slice(0, 20); P.text(120 - (textW(vs) >> 1), 39, vs, '#ffcf3d');
  P.r(10, 80, 220, 10, '#d5523f'); P.r(10, 80, 220, 2, '#ee7a62'); P.r(10, 90, 220, 3, '#9e3527');
  P.img(pc, 14, 80 - 68, 52, 70); P.img(rc, 178, 80 - 68, 52, 70);
  for (let row = 0; row < 3; row++) for (let x = 2 + row * 3; x < W; x += 7) { const y = 98 + row * 7; P.r(x, y + 3, 5, 4, ['#e84a3f', '#ffcf3d', '#3d74c2', '#ffffff', '#2fb463'][Math.floor(R() * 5)]); P.r(x + 1, y, 3, 3, TONES[Math.floor(R() * 4)]); if (R() < .2) P.r(x + 1, y - 3, 3, 2, '#ffffff'); }
  return c;
}

const url = c => c.toDataURL();
window.PX = {
  TONES, textW,
  char: (c, o) => url(charCanvas(c, o)),
  head: (c, o) => url(headCanvas(c, o)),
  city: (lv, o) => url(cityCanvas(lv, o)),
  citySize: [MW * T, MH * T],
  plotCenter: id => { const p = PLOT[id]; if (!p) return null; const [tw, th] = dims(id); return [(p[0] + tw / 2) * T, (p[1] + th / 2) * T]; },
  building: (id, o) => url(buildingCanvas(id, o)),
  stage: (pc, pd, rc, rd, names) => url(stageCanvas(charCanvas(pc, pd), charCanvas(rc, rd), names))
};
})();
