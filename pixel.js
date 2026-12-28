/* Oche City pixel art, isometric.
   Every picture is painted pixel by pixel on a small canvas and shown scaled up with crisp
   pixels (CSS image-rendering: pixelated): chunky three-quarter characters, isometric buildings
   on a tiled floating island, and the walk-on stage. Sprites are filled without outlines;
   outline() then traces each one in a dark ink. All art is original. Exposes window.PX. */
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
function sign(P, x, y, text, bg, fg) { const w = textW(clean(text)) + 4; P.r(x, y, w, 9, bg); P.r(x, y + 8, w, 1, dk(bg, .35)); P.text(x + 2, y + 2, text, fg); return w; }
const center = (w, text) => (w - textW(clean(text)) - 4) >> 1;
function dartboard(P, cx, cy, rad) {
  P.oval(cx, cy, rad, rad, '#1d1d24'); P.oval(cx, cy, rad - 1, rad - 1, '#e9dcc0');
  for (let a = 0; a < 20; a++) if (a % 2) { const t = a * Math.PI / 10; P.line(cx, cy, cx + (rad - 1) * Math.cos(t), cy + (rad - 1) * Math.sin(t), '#2a2a30'); }
  if (rad >= 4) P.ring(cx, cy, rad - 1, '#d8473d'); if (rad >= 6) P.ring(cx, cy, Math.round(rad * .55), '#2a9d5a');
  P.p(cx, cy, '#d8473d'); if (rad >= 5) { P.p(cx + 1, cy, '#2a9d5a'); P.p(cx - 1, cy, '#2a9d5a'); P.p(cx, cy + 1, '#2a9d5a'); P.p(cx, cy - 1, '#2a9d5a'); }
}
function flag(P, x, y, h, c) { P.r(x, y, 1, h, '#5a5a66'); P.r(x + 1, y, 6, 4, c); P.r(x + 1, y + 3, 4, 1, dk(c, .25)); P.p(x, y - 1, '#ffcf3d'); }

/* ---------- isometric engine ----------
   World units: one floor tile is 16 x 16. x runs down-right, y runs down-left, z is height.
   A tile shows as a 32 x 16 diamond (true 2:1 pixel-art isometric). Faces are filled by
   pixel-centre sampling, so 2:1 edges come out as clean two-pixel steps. */
function fillPoly(g, pts, col) {
  g.fillStyle = col;
  let y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  for (let r = Math.floor(y0); r < Math.ceil(y1); r++) {
    const yc = r + .5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= yc) !== (b[1] <= yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) { const c0 = Math.ceil(xs[k] - .5), c1 = Math.ceil(xs[k + 1] - .5); if (c1 > c0) g.fillRect(c0, r, c1 - c0, 1); }
  }
}
function isoPen(c, OX, OY) {
  const g = c.getContext('2d');
  const pr = (x, y, z = 0) => [OX + x - y, OY + (x + y) / 2 - z];
  const I = {g, pr, P: pen(c)};
  I.poly = (pts, col) => { if (col) fillPoly(g, pts.map(p => pr(p[0], p[1], p[2] || 0)), col); };
  I.top = (x0, y0, x1, y1, z, col) => I.poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col);
  I.fy = (y, x0, x1, z0, z1, col) => I.poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col);   // the left-hand face
  I.fx = (x, y0, y1, z0, z1, col) => I.poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], col);   // the right-hand face
  I.box = (x, y, z, w, d, h, c) => {
    const t = typeof c === 'string' ? {top: lt(c, .22), l: c, r: dk(c, .22)} : c;
    I.fy(y + d, x, x + w, z, z + h, t.l); I.fx(x + w, y, y + d, z, z + h, t.r); I.top(x, y, x + w, y + d, z + h, t.top);
  };
  I.textY = (y, x, zt, s, col) => { let cx = x; for (const ch of clean(s)) { const f = FONT[ch]; if (f) for (let i = 0; i < 15; i++) if (f[i] === '1') { const u = cx + i % 3, v = i / 3 | 0; I.fy(y, u, u + 1, zt - v - 1, zt - v, col); } cx += 4; } };
  I.textX = (x, y, zt, s, col) => { let cy = y; for (const ch of clean(s)) { const f = FONT[ch]; if (f) for (let i = 0; i < 15; i++) if (f[i] === '1') { const u = cy - i % 3, v = i / 3 | 0; I.fx(x, u - 1, u, zt - v - 1, zt - v, col); } cy -= 4; } };
  I.at = (x, y, z, src, flip) => {   // stand a sprite with its feet on a point
    const [sx, sy] = pr(x, y, z), dx = Math.round(sx - src.width / 2), dy = Math.round(sy - src.height + 2);
    if (!flip) return g.drawImage(src, dx, dy);
    g.save(); g.translate(dx + src.width, dy); g.scale(-1, 1); g.drawImage(src, 0, 0); g.restore();
  };
  I.shade = (x0, y0, x1, y1, a = .2) => { g.globalAlpha = a; I.top(x0, y0, x1, y1, 0, '#1e1430'); g.globalAlpha = 1; };
  return I;
}
// surface details, all drawn as 1-unit strips on a face so they stay pixel-exact
function linesY(I, y, x0, x1, z0, z1, step, col) { for (let z = z0 + step; z < z1 - 1; z += step) I.fy(y, x0, x1, z, z + 1, col); }
function linesX(I, x, y0, y1, z0, z1, step, col) { for (let z = z0 + step; z < z1 - 1; z += step) I.fx(x, y0, y1, z, z + 1, col); }
function brickY(I, y, x0, x1, z0, z1, m) { for (let z = z0 + 3, k = 0; z < z1 - 1; z += 4, k++) { I.fy(y, x0, x1, z, z + 1, m); for (let x = x0 + (k % 2 ? 2 : 6); x < x1; x += 8) I.fy(y, x, x + 1, z + 1, Math.min(z1, z + 4), m); } }
function brickX(I, x, y0, y1, z0, z1, m) { for (let z = z0 + 3, k = 0; z < z1 - 1; z += 4, k++) { I.fx(x, y0, y1, z, z + 1, m); for (let y = y0 + (k % 2 ? 2 : 6); y < y1; y += 8) I.fx(x, y, y + 1, z + 1, Math.min(z1, z + 4), m); } }
function stoneY(I, y, x0, x1, z0, z1, m) { for (let z = z0 + 5, k = 0; z < z1 - 1; z += 6, k++) { I.fy(y, x0, x1, z, z + 1, m); for (let x = x0 + (k % 2 ? 5 : 11); x < x1; x += 12) I.fy(y, x, x + 1, z + 1, Math.min(z1, z + 6), m); } }
function stoneX(I, x, y0, y1, z0, z1, m) { for (let z = z0 + 5, k = 0; z < z1 - 1; z += 6, k++) { I.fx(x, y0, y1, z, z + 1, m); for (let y = y0 + (k % 2 ? 5 : 11); y < y1; y += 12) I.fx(x, y, y + 1, z + 1, Math.min(z1, z + 6), m); } }
// walls: a box with a texture, a darker plinth and a roof colour on top
function walls(I, x, y, w, d, h, col, o = {}) {
  const l = col, r = dk(col, .2);
  I.box(x, y, 0, w, d, h, {top: o.top || dk(col, .35), l, r});
  const tex = {brick: [brickY, brickX, .16], stone: [stoneY, stoneX, .12]}[o.tex];
  if (tex) { tex[0](I, y + d, x, x + w, 2, h, dk(l, tex[2])); tex[1](I, x + w, y, y + d, 2, h, dk(r, tex[2])); }
  if (o.tex === 'plank' || o.tex === 'siding') { linesY(I, y + d, x, x + w, 2, h, o.tex === 'plank' ? 3 : 4, dk(l, .1)); linesX(I, x + w, y, y + d, 2, h, o.tex === 'plank' ? 3 : 4, dk(r, .1)); }
  I.fy(y + d, x, x + w, 0, 2, dk(l, .3)); I.fx(x + w, y, y + d, 0, 2, dk(r, .3));
  I.fy(y + d, x, x + 1, 2, h, lt(l, .18));   // a lit corner edge
}
function flatRoof(I, x, y, w, d, h, col, rim) {
  I.top(x, y, x + w, y + d, h, rim || lt(col, .25)); I.top(x + 2, y + 2, x + w - 2, y + d - 2, h, col);
  I.top(x + 2, y + 2, x + w - 2, y + 3, h, dk(col, .2)); I.top(x + 2, y + 2, x + 3, y + d - 2, h, dk(col, .2));
}
function winY(I, y, x, z, w, h, o = {}) {
  const fr = o.frame || '#f4ead2', gl = o.lit ? '#ffd977' : o.glass || '#8fd3f0', hi = o.lit ? '#fff1b8' : '#e8f8ff';
  I.fy(y, x - 1, x + w + 1, z - 1, z + h + 1, fr); I.fy(y, x, x + w, z, z + h, gl);
  I.fy(y, x, x + Math.min(2, w), z + h - 1, z + h, hi); I.fy(y, x, x + 1, z + h - 2, z + h - 1, hi);
  if (!o.plain && w >= 5) I.fy(y, x + (w >> 1), x + (w >> 1) + 1, z, z + h, fr);
  if (!o.plain && h >= 6) I.fy(y, x, x + w, z + (h >> 1), z + (h >> 1) + 1, fr);
  if (!o.nosill) I.fy(y, x - 1, x + w + 1, z - 2, z - 1, dk(fr, .3));
}
function winX(I, x, y, z, w, h, o = {}) {
  const fr = o.frame || '#e4d8bd', gl = o.lit ? '#f2c85e' : o.glass || '#6fbfe0', hi = o.lit ? '#ffe9a0' : '#cdeefa';
  I.fx(x, y - 1, y + w + 1, z - 1, z + h + 1, fr); I.fx(x, y, y + w, z, z + h, gl);
  I.fx(x, y + w - Math.min(2, w), y + w, z + h - 1, z + h, hi);
  if (!o.plain && w >= 5) I.fx(x, y + (w >> 1), y + (w >> 1) + 1, z, z + h, fr);
  if (!o.plain && h >= 6) I.fx(x, y, y + w, z + (h >> 1), z + (h >> 1) + 1, fr);
  if (!o.nosill) I.fx(x, y - 1, y + w + 1, z - 2, z - 1, dk(fr, .3));
}
function doorY(I, y, x, w, h, col, glass) {
  I.fy(y, x - 1, x + w + 1, 0, h + 1, dk(col, .35)); I.fy(y, x, x + w, 0, h, col);
  if (glass) { I.fy(y, x + 1, x + w - 1, 1, h - 1, '#8fd3f0'); I.fy(y, x + (w >> 1), x + (w >> 1) + 1, 1, h - 1, col); I.fy(y, x + 1, x + 2, h - 3, h - 1, '#e8f8ff'); return; }
  I.fy(y, x + 1, x + w - 1, 2, h - 1, dk(col, .12)); I.fy(y, x + w - 2, x + w - 1, h >> 1, (h >> 1) + 1, '#ffcf3d');
}
function signY(I, y, xc, z, s, bg, fg) {
  const tw = textW(clean(s)), x0 = Math.round(xc - tw / 2) - 2;
  I.fy(y, x0, x0 + tw + 4, z, z + 9, bg); I.fy(y, x0, x0 + tw + 4, z, z + 1, dk(bg, .35)); I.textY(y, x0 + 2, z + 7, s, fg);
}
function signX(I, x, yc, z, s, bg, fg) {
  const tw = textW(clean(s)), y1 = Math.round(yc + tw / 2) + 2;
  I.fx(x, y1 - tw - 4, y1, z, z + 9, bg); I.fx(x, y1 - tw - 4, y1, z, z + 1, dk(bg, .35)); I.textX(x, y1 - 2, z + 7, s, fg);
}
// gable roofs: ridge running along x (gable end on the right face) or along y (gable end on the left face)
function roofX(I, x0, y0, w, d, zb, rh, col, gable) {
  const o = 3, x1 = x0 + w, y1 = y0 + d, ym = y0 + d / 2, ze = zb - 1, zr = zb + rh, fas = dk(col, .45);
  I.poly([[x0 - o, y0 - o, ze], [x1 + o, y0 - o, ze], [x1 + o, ym, zr], [x0 - o, ym, zr]], dk(col, .3));
  I.poly([[x1, y0, zb], [x1, y1, zb], [x1, ym, zr]], gable);
  I.poly([[x0 - o, ym, zr], [x1 + o, ym, zr], [x1 + o, y1 + o, ze], [x0 - o, y1 + o, ze]], col);
  const n = Math.max(1, Math.round((d / 2 + o) / 4));
  for (let k = 1; k <= n; k++) { const t = k / (n + .4), yy = ym + (y1 + o - ym) * t, zz = zr + (ze - zr) * t; I.poly([[x0 - o, yy, zz], [x1 + o, yy, zz], [x1 + o, yy, zz + 1], [x0 - o, yy, zz + 1]], dk(col, .16)); }
  I.poly([[x0 - o, ym, zr], [x1 + o, ym, zr], [x1 + o, ym, zr + 1.5], [x0 - o, ym, zr + 1.5]], lt(col, .3));
  I.fy(y1 + o, x0 - o, x1 + o, ze - 2, ze, fas);
  I.poly([[x1 + o, y0 - o, ze], [x1 + o, ym, zr], [x1 + o, ym, zr - 2], [x1 + o, y0 - o, ze - 2]], fas);
  I.poly([[x1 + o, ym, zr], [x1 + o, y1 + o, ze], [x1 + o, y1 + o, ze - 2], [x1 + o, ym, zr - 2]], fas);
}
function roofY(I, x0, y0, w, d, zb, rh, col, gable) {
  const o = 3, x1 = x0 + w, y1 = y0 + d, xm = x0 + w / 2, ze = zb - 1, zr = zb + rh, fas = dk(col, .45);
  I.poly([[x0 - o, y0 - o, ze], [xm, y0 - o, zr], [xm, y1 + o, zr], [x0 - o, y1 + o, ze]], lt(col, .08));
  I.poly([[x0, y1, zb], [x1, y1, zb], [xm, y1, zr]], gable);
  I.poly([[xm, y0 - o, zr], [x1 + o, y0 - o, ze], [x1 + o, y1 + o, ze], [xm, y1 + o, zr]], dk(col, .18));
  const n = Math.max(1, Math.round((w / 2 + o) / 4));
  for (let k = 1; k <= n; k++) {
    const t = k / (n + .4), xx = xm + (x1 + o - xm) * t, zz = zr + (ze - zr) * t, xb = xm + (x0 - o - xm) * t;
    I.poly([[xx, y0 - o, zz], [xx, y1 + o, zz], [xx, y1 + o, zz + 1], [xx, y0 - o, zz + 1]], dk(col, .32));
    I.poly([[xb, y0 - o, zz], [xb, y1 + o, zz], [xb, y1 + o, zz + 1], [xb, y0 - o, zz + 1]], dk(col, .1));
  }
  I.poly([[xm, y0 - o, zr], [xm, y1 + o, zr], [xm, y1 + o, zr + 1.5], [xm, y0 - o, zr + 1.5]], lt(col, .3));
  I.poly([[x0 - o, y1 + o, ze], [xm, y1 + o, zr], [xm, y1 + o, zr - 2], [x0 - o, y1 + o, ze - 2]], fas);
  I.poly([[xm, y1 + o, zr], [x1 + o, y1 + o, ze], [x1 + o, y1 + o, ze - 2], [xm, y1 + o, zr - 2]], fas);
  I.fx(x1 + o, y0 - o, y1 + o, ze - 2, ze, fas);
}
function chimney(I, x, y, z, h) { I.box(x, y, z, 6, 6, h, {top: '#5a3028', l: '#a35d4b', r: '#7f4638'}); I.top(x + 1, y + 1, x + 5, y + 5, z + h, '#2b1d2e'); }
function tent(I, x, y, s, h, a, b) {   // a square tent with a pointed top
  const ap = [x + s / 2, y + s / 2, h];
  I.poly([[x + s, y, 0], [x + s, y + s, 0], ap], b); I.poly([[x, y + s, 0], [x + s, y + s, 0], ap], a);
  I.poly([[x + s / 2, y + s, 0], [x + s, y + s, 0], ap], lt(a, .35));
  I.fy(y + s, x + s / 2 - 2, x + s / 2 + 2, 0, 7, '#3a2f3e');
}
function ellipse(P, cx, cy, rx, ry, col) { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1)))); P.r(cx - w, cy + y, w * 2 + 1, 1, col); } }
// a dome seen from above at 2:1: a stack of shrinking ellipses, lit from the left
function dome(I, x, y, z, R, H, col) {
  const [cx, cy] = I.pr(x, y, z), P = I.P;
  for (let k = 0; k <= H; k++) { const r = Math.round(R * Math.sqrt(1 - (k / (H + 1)) ** 2)); ellipse(P, Math.round(cx), Math.round(cy) - k, r, Math.max(1, r >> 1), k % 5 === 4 ? dk(col, .12) : col); }
  for (let k = 2; k <= H - 2; k++) { const r = Math.round(R * Math.sqrt(1 - (k / (H + 1)) ** 2)); P.r(Math.round(cx) - r + 2, Math.round(cy) - k, Math.max(1, r >> 2), 1, lt(col, .35)); P.r(Math.round(cx) + r - 2, Math.round(cy) - k, 2, 1, dk(col, .25)); }
}

/* ---------- characters: chunky three-quarter view, facing right ---------- */
const TONES = ['#f6d0b1', '#e3aa80', '#b97a52', '#7b4b2f'];
const charCache = new Map();
function charCanvas(c, o = {}) {
  const key = JSON.stringify([c.name, o.tone, o.tier, !!o.locked, !!o.head]);
  if (charCache.has(key)) return charCache.get(key);
  const cv = canvas(30, 42), P = pen(cv, 3, 3), L = o.locked, tier = o.tier || 0;
  const F = col => L ? '#3b4d78' : col, r = (x, y, w, h, col) => P.r(x, y, w, h, F(col)), p = (x, y, col) => r(x, y, 1, 1, col);
  const sk = TONES[o.tone ?? 0] || TONES[0], skD = dk(sk, .16), skL = lt(sk, .22);
  const sh = c.shirt, shD = dk(sh, .26), shL = lt(sh, .22), pa = c.pants, paD = dk(pa, .3);
  const hr = c.hair, hrD = dk(hr, .3), hrL = lt(hr, .28), hat = c.hat || hr;
  const dart = tier >= 2 ? '#ffcf3d' : tier >= 1 ? '#4a5878' : '#c9d3df';
  if (c.hood) { r(5, 9, 5, 8, shD); r(6, 8, 4, 1, shD); }
  // back arm, legs and shoes
  r(5, 17, 2, 6, shD); r(5, 23, 2, 2, skD);
  r(8, 25, 7, 2, pa); r(8, 27, 3, 6, paD); r(12, 27, 3, 7, pa); r(14, 27, 1, 7, paD);
  r(7, 32, 4, 2, '#2e2226'); r(12, 33, 5, 2, '#3a2a2e'); p(15, 33, '#6a5458'); p(8, 32, '#4a3a3e');
  // body
  r(8, 16, 8, 1, sh); r(7, 17, 10, 7, sh); r(7, 17, 3, 7, shD); r(10, 17, 1, 6, shL); r(12, 16, 2, 1, skD);
  if (c.vest) { r(10, 17, 2, 7, c.vest); r(14, 17, 3, 7, c.vest); r(7, 17, 3, 7, dk(c.vest)); p(14, 19, '#ffcf3d'); p(14, 21, '#ffcf3d'); }
  if (c.inner) { r(12, 17, 2, 6, c.inner); r(11, 16, 1, 2, c.bow); r(14, 16, 1, 2, c.bow); r(12, 16, 2, 1, dk(c.bow, .2)); }
  if (c.trim) { r(7, 20, 10, 1, c.trim); r(7, 21, 10, 1, dk(c.trim)); }
  if (c.hood) { p(12, 17, '#ffffff'); p(13, 18, '#ffffff'); }
  if (tier >= 1) { r(7, 23, 10, 1, '#ffffff'); r(5, 20, 2, 1, '#ffffff'); }
  if (tier >= 2) { r(14, 18, 2, 2, '#ffcf3d'); r(8, 16, 2, 1, '#ffcf3d'); r(14, 16, 2, 1, '#ffcf3d'); }
  r(7, 24, 10, 1, '#4a3428'); p(13, 24, '#ffcf3d');
  // the throwing arm, raised with a dart
  if (!o.head) {
    r(16, 16, 4, 3, sh); r(19, 13, 2, 4, sh); if (c.trim) r(16, 17, 4, 1, c.trim); if (tier >= 1) r(16, 18, 4, 1, '#ffffff');
    r(20, 8, 2, 6, sk); r(21, 8, 1, 6, skD); r(20, 6, 3, 2, sk);
    p(22, 5, dart); p(23, 4, dart); p(23, 3, '#e8443a'); p(24, 3, '#e8443a'); p(24, 2, '#b8302a');
  } else r(16, 16, 2, 4, sh);
  // head
  r(11, 15, 3, 1, skD);
  r(7, 3, 11, 1, sk); r(6, 4, 13, 10, sk); r(7, 14, 11, 1, skD); r(6, 6, 1, 6, skD); p(9, 4, skL); p(8, 5, skL);
  const hair = {
    short() { r(7, 1, 10, 1, hr); r(6, 2, 12, 3, hr); r(6, 5, 4, 5, hr); r(10, 5, 4, 1, hr); r(14, 5, 2, 1, hrD); r(6, 7, 1, 3, hrD); r(9, 1, 3, 1, hrL); r(8, 2, 2, 1, hrL); },
    beanie() { r(6, 6, 3, 4, hr); r(7, 0, 11, 1, hat); r(6, 1, 13, 4, hat); r(6, 1, 3, 4, dk(hat)); r(5, 4, 15, 2, lt(hat, .25)); for (let x = 5; x < 20; x += 2) p(x, 5, lt(hat, .5)); r(11, -2, 3, 2, '#ffffff'); p(11, -2, '#e8eef5'); },
    curly() { r(5, 1, 14, 5, hr); r(6, 0, 3, 1, hr); r(10, 0, 3, 1, hr); r(14, 0, 3, 1, hr); r(5, 6, 5, 6, hr);
      for (let x = 5; x < 19; x++) for (let y = 1; y < 6; y++) if ((x + y * 2) % 4 === 0) p(x, y, hrD);
      for (let x = 5; x < 10; x++) for (let y = 6; y < 12; y++) if ((x + y * 2) % 4 === 0) p(x, y, hrD); p(9, 1, hrL); p(13, 1, hrL); p(16, 2, hrL); },
    cap() { r(6, 5, 3, 5, hr); r(7, 0, 10, 1, hat); r(6, 1, 12, 4, hat); r(6, 1, 3, 4, dk(hat)); r(15, 4, 7, 2, dk(hat, .3)); r(15, 4, 7, 1, dk(hat, .12)); p(12, 2, '#ffffff'); p(13, 2, '#ffffff'); },
    bald() { r(6, 7, 3, 4, hr); r(6, 6, 2, 1, hr); p(10, 4, skL); p(11, 4, skL); p(12, 5, skL); },
    helmet() { r(6, 6, 3, 7, hr); r(7, 0, 11, 1, '#b8c2cf'); r(6, 1, 13, 4, '#9aa6b5'); r(6, 1, 3, 4, '#7d8898'); r(5, 5, 15, 1, '#6f7b8c'); p(8, 5, '#d0d7e0'); p(12, 5, '#d0d7e0'); p(16, 5, '#d0d7e0'); r(18, 6, 1, 3, '#6f7b8c');
      r(4, 1, 1, 3, '#d6ccb4'); r(3, 0, 1, 2, '#d6ccb4'); p(2, -1, '#d6ccb4'); r(19, 1, 1, 3, '#efe6cf'); r(20, 0, 1, 2, '#efe6cf'); p(21, -1, '#efe6cf'); },
    spiky() { r(6, 6, 3, 4, hr); r(6, 3, 12, 3, hr); r(7, 1, 2, 2, hr); p(7, 0, hr); r(10, 0, 2, 3, hr); p(10, -1, hrL); r(13, 0, 2, 3, hr); p(14, -1, hrL); r(16, 1, 2, 2, hr); p(17, 0, hr); r(14, 6, 3, 1, hr); r(15, 3, 3, 2, hrD); },
    slick() { r(7, 1, 10, 1, hr); r(6, 2, 12, 3, hr); r(6, 5, 3, 7, hr); r(9, 5, 3, 1, hr); r(10, 2, 6, 1, hrL); r(8, 3, 7, 1, hrD); }
  };
  (hair[c.style] || hair.short)();
  r(9, 8, 2, 3, sk); p(9, 9, skD);
  if (c.style !== 'helmet') { r(12, 7, 2, 1, hrD); r(16, 7, 2, 1, hrD); }
  p(13, 8, INK); p(13, 9, INK); p(16, 8, INK); p(16, 9, INK);
  p(19, 10, sk); p(19, 11, skD); r(15, 12, 2, 1, dk(sk, .38)); p(17, 11, mix(sk, '#ff6f7a', .35)); p(12, 11, mix(sk, '#ff6f7a', .3));
  if (c.beard) { r(10, 10, 9, 4, hr); r(11, 14, 7, 1, hr); r(12, 15, 5, 1, hr); r(15, 11, 2, 1, dk(hr, .45)); r(10, 6, 1, 4, hr); r(16, 13, 2, 2, hrD); }
  if (c.tash) { r(14, 11, 5, 1, hr); p(14, 12, hr); p(18, 12, hr); }
  if (c.glasses) { r(12, 8, 3, 2, '#d8ecff'); r(16, 8, 3, 2, '#d8ecff'); r(12, 7, 3, 1, INK); r(16, 7, 3, 1, INK); p(15, 8, INK); r(10, 8, 2, 1, INK); p(13, 9, INK); p(17, 9, INK); }
  if (c.shades) { r(12, 8, 7, 2, '#1d2433'); r(10, 8, 2, 1, '#1d2433'); p(13, 8, '#7fd0ff'); p(17, 8, '#7fd0ff'); }
  if (tier >= 3 && !o.head) { r(0, 18, 5, 4, '#ffcf3d'); p(1, 18, '#fff3b0'); p(1, 19, '#fff3b0'); r(-1, 19, 1, 2, '#e0a92a'); r(2, 22, 1, 2, '#e0a92a'); r(1, 24, 3, 1, '#c98a1d'); }
  outline(cv, L ? '#24304f' : INK);
  if (!o.head) { const g = cv.getContext('2d'); g.globalAlpha = .22; g.fillStyle = '#1e1430'; g.fillRect(8, 38, 14, 1); g.fillRect(10, 39, 10, 1); g.fillRect(7, 37, 2, 1); g.globalAlpha = 1; }
  charCache.set(key, cv);
  return cv;
}
function headCanvas(c, o) { const src = charCanvas(c, {...o, head: true}), cv = canvas(20, 20); cv.getContext('2d').drawImage(src, 3, 0, 20, 20, 0, 0, 20, 20); return cv; }

/* ---------- little things that stand in the town ---------- */
const SHIRTS = ['#e84a3f', '#3d74c2', '#ffcf3d', '#2fb463', '#ffffff', '#ff8a3d', '#c77dff', '#ff7aa8'];
const person = (shirt, skin, hair, k = 0) => sprite(6, 12, P => {
  P.r(1, 0, 4, 4, skin); P.r(1, 0, 4, 1, hair); P.r(1, 1, 1, 2, hair); if (k % 3 === 0) P.r(1, 0, 4, 2, hair); P.p(4, 2, '#2b1d2e');
  P.r(0, 4, 6, 4, shirt); P.r(0, 4, 2, 4, dk(shirt, .25)); P.p(5, 5, skin);
  P.r(1, 8, 2, 3, '#3a3f5a'); P.r(3, 8, 2, 4, '#4a5070'); P.p(1, 11, '#2e2226');
});
const lamp = () => sprite(5, 20, P => { P.r(2, 3, 1, 15, '#3a4660'); P.r(0, 0, 5, 3, '#3a4660'); P.r(1, 1, 3, 1, '#ffe9a0'); P.p(1, 2, '#fff7d0'); P.r(1, 17, 3, 3, '#3a4660'); P.p(3, 4, '#5a6680'); });
function tree(kind, R) {
  if (kind === 'pine') return sprite(14, 26, P => {
    for (let i = 0; i < 3; i++) { const y = i * 6; for (let k = 0; k < 8; k++) { const w = Math.min(2 + i * 2, k + 1); P.r(7 - w, y + k, w * 2, 1, k % 4 === 3 ? '#2f7a3e' : '#3e9a52'); P.r(7 - w, y + k, 2, 1, '#57b66a'); P.r(7 + w - 2, y + k, 2, 1, '#2f7a3e'); } }
    P.r(6, 22, 2, 4, '#7a4a2a');
  });
  const c = ['#4fae3a', '#5cb84a', '#45a03a'][Math.floor(R() * 3)], fruit = R() < .3;
  return sprite(18, 24, P => {
    P.r(7, 14, 4, 10, '#8a5a34'); P.r(9, 14, 2, 10, '#6a4226'); P.p(7, 22, '#6a4226');
    P.oval(9, 8, 8, 7, c); P.oval(10, 11, 7, 4, dk(c, .2)); P.oval(6, 5, 4, 3, lt(c, .2)); P.oval(5, 4, 2, 1, lt(c, .42)); P.p(13, 4, lt(c, .3)); P.p(3, 9, lt(c, .25));
    if (fruit) { P.p(5, 10, '#ff5a4e'); P.p(12, 7, '#ff5a4e'); P.p(9, 12, '#ff5a4e'); }
  });
}
function treeShadow(I, x, y) { I.shade(x - 5, y - 2, x + 7, y + 6, .22); }
function isoSprite(w, d, h, draw) {   // a small iso object in its own canvas, outlined
  const M = 4, c = canvas(w + d + 2 * M, h + (w + d) / 2 + 2 * M), I = isoPen(c, d + M, h + M);
  draw(I); outline(c); c.foot = [d + M, h + M];   // where world (0,0,0) sits
  return c;
}
const car = (col, alongY) => alongY
  ? isoSprite(8, 14, 10, I => { I.box(0, 0, 1, 8, 14, 5, col); I.box(1, 3, 6, 6, 7, 3, {top: lt(col, .3), l: '#bfe6ff', r: '#8fc4e6'}); I.fy(14, 1, 3, 1, 3, '#fff3b0'); I.fy(14, 5, 7, 1, 3, '#fff3b0'); I.box(-1, 2, 0, 2, 3, 2, '#2b2b33'); I.box(-1, 10, 0, 2, 3, 2, '#2b2b33'); })
  : isoSprite(14, 8, 10, I => { I.box(0, 0, 1, 14, 8, 5, col); I.box(3, 1, 6, 7, 6, 3, {top: lt(col, .3), l: '#bfe6ff', r: '#8fc4e6'}); I.fx(14, 1, 3, 1, 3, '#fff3b0'); I.fx(14, 5, 7, 1, 3, '#fff3b0'); I.box(2, 7, 0, 3, 2, 2, '#2b2b33'); I.box(10, 7, 0, 3, 2, 2, '#2b2b33'); });
const blit = (I, x, y, z, s) => { const [sx, sy] = I.pr(x, y, z); I.g.drawImage(s, Math.round(sx - s.foot[0]), Math.round(sy - s.foot[1])); };

/* ---------- the buildings: w x d in tiles, headroom in units, drawn from their back corner ---------- */
const BUILD = {
  home: {w: 4, d: 3, hr: 56, draw(I) {
    walls(I, 0, 6, 36, 40, 22, '#f2e2bf', {tex: 'siding'});
    winX(I, 36, 8, 9, 5, 7);
    roofX(I, 0, 6, 36, 40, 22, 16, '#c8483a', '#efdcb4'); chimney(I, 24, 18, 34, 12);
    winY(I, 46, 5, 9, 6, 7); winY(I, 46, 25, 9, 6, 7); doorY(I, 46, 15, 7, 14, '#8a5a3a');
    I.box(4, 46, 6, 8, 2, 2, '#7a5133'); I.box(24, 46, 6, 8, 2, 2, '#7a5133');
    for (const [x, col] of [[5, '#ff7aa8'], [7, '#ffe066'], [9, '#ffffff'], [25, '#ff7aa8'], [28, '#c77dff'], [30, '#ffe066']]) I.fy(47, x, x + 1, 8, 9, col);
    walls(I, 36, 16, 28, 30, 18, '#d9c49a'); flatRoof(I, 36, 16, 28, 30, 18, '#6f6476');
    I.fy(46, 40, 60, 0, 14, '#3a2f3e'); I.fy(46, 40, 60, 0, 1, '#2a2230'); I.fy(46, 40, 60, 12, 15, '#b8a888'); I.fy(46, 40, 60, 13, 14, '#8f8170');
    const [bx, by] = I.pr(50, 46, 7); dartboard(I.P, Math.round(bx), Math.round(by), 4);
    winX(I, 64, 26, 7, 8, 5);
  }},
  pub: {w: 4, d: 3, hr: 56, draw(I) {
    walls(I, 0, 0, 64, 38, 26, '#b5573c', {tex: 'brick'}); roofX(I, 0, 0, 64, 38, 26, 15, '#4b5a73', '#a84e35'); chimney(I, 50, 14, 37, 10);
    signY(I, 38, 32, 16, 'THE TREBLE', '#2b1d2e', '#ffd977');
    winY(I, 38, 4, 5, 9, 8, {lit: 1, frame: '#5a3524'}); winY(I, 38, 50, 5, 9, 8, {lit: 1, frame: '#5a3524'}); doorY(I, 38, 28, 8, 14, '#5a3524');
    winX(I, 64, 6, 7, 8, 8, {lit: 1, frame: '#5a3524'}); winX(I, 64, 24, 7, 8, 8, {lit: 1, frame: '#5a3524'});
    for (const x of [16, 40]) { I.box(x, 40, 0, 6, 6, 7, {top: '#b47a44', l: '#9a6334', r: '#7a4a24'}); I.fy(46, x, x + 6, 2, 3, '#5a3a20'); I.fy(46, x, x + 6, 5, 6, '#5a3a20'); }
    I.box(52, 41, 0, 10, 4, 4, '#a0663c');
  }},
  club: {w: 4, d: 3, hr: 60, draw(I) {
    walls(I, 0, 0, 64, 38, 22, '#3f9a7a', {tex: 'plank'}); roofX(I, 0, 0, 64, 38, 22, 15, '#2a5e4e', '#358a6c');
    signY(I, 38, 32, 13, 'LEAGUE CLUB', '#f4ead2', '#1f5e4a');
    winY(I, 38, 4, 4, 6, 6, {lit: 1}); winY(I, 38, 54, 4, 6, 6, {lit: 1}); doorY(I, 38, 28, 8, 11, '#7a4a2a');
    winX(I, 64, 8, 7, 7, 7, {lit: 1}); winX(I, 64, 24, 7, 7, 7, {lit: 1});
    I.box(48, 18, 36, 1, 1, 18, '#5a5a66'); I.fy(19, 49, 57, 48, 54, '#ffcf3d'); I.fy(19, 49, 57, 48, 49, '#e0a92a');
    I.box(4, 41, 0, 12, 4, 3, '#a0663c'); I.box(46, 41, 0, 12, 4, 3, '#a0663c');
  }},
  hall: {w: 5, d: 3, hr: 66, draw(I) {
    walls(I, 0, 0, 80, 42, 30, '#e8eef5'); I.fy(42, 0, 80, 26, 30, '#2f6db5'); I.fx(80, 0, 42, 26, 30, '#255a96'); flatRoof(I, 0, 0, 80, 42, 30, '#b8c4d2', '#2f6db5');
    I.box(34, 16, 30, 2, 2, 12, '#3a4660'); I.box(46, 16, 30, 2, 2, 12, '#3a4660');
    const [bx, by] = I.pr(41, 17, 50); I.P.oval(Math.round(bx), Math.round(by), 10, 10, '#3a4660'); dartboard(I.P, Math.round(bx), Math.round(by), 9);
    signY(I, 42, 40, 16, 'PRACTICE', '#2f6db5', '#ffffff');
    for (const x of [4, 15, 59, 70]) winY(I, 42, x, 6, 7, 7, {frame: '#c9d3df'});
    I.fy(42, 31, 49, 0, 14, '#c9d3df'); I.fy(42, 32, 48, 0, 13, '#8fd3f0'); I.fy(42, 40, 41, 0, 13, '#c9d3df'); I.fy(42, 32, 34, 10, 13, '#e8f8ff');
    for (const y of [6, 18, 30]) winX(I, 80, y, 8, 7, 8, {frame: '#c9d3df'});
  }},
  shop: {w: 3, d: 3, hr: 50, draw(I) {
    walls(I, 0, 0, 48, 38, 26, '#ffcf4d'); flatRoof(I, 0, 0, 48, 38, 26, '#d59a2a', '#fff0b0');
    signY(I, 38, 24, 16, 'DARTS', '#e84a3f', '#ffffff');
    for (let x = 1, k = 0; x < 47; x += 4, k++) I.poly([[x, 38, 14], [x + 4, 38, 14], [x + 4, 44, 10], [x, 44, 10]], k % 2 ? '#ffffff' : '#e84a3f');
    I.fy(44, 1, 47, 9, 10, '#b8302a');
    I.fy(38, 4, 24, 1, 9, '#8fd3f0'); I.fy(38, 4, 7, 7, 9, '#e8f8ff'); for (const x of [9, 14, 19]) { I.fy(38, x, x + 1, 2, 7, '#3a4660'); I.fy(38, x - 1, x + 2, 6, 8, '#e84a3f'); }
    doorY(I, 38, 32, 8, 12, '#7a4a2a', true);
    winX(I, 48, 10, 6, 10, 8);
  }},
  homes: {w: 4, d: 3, hr: 50, draw(I) {
    walls(I, 0, 2, 26, 38, 20, '#9fd3c7', {tex: 'siding'}); roofY(I, 0, 2, 26, 38, 20, 13, '#3f4d63', '#8cc4b7');
    doorY(I, 40, 10, 6, 12, '#ffffff'); winY(I, 40, 3, 7, 4, 5); winY(I, 40, 19, 7, 4, 5); winX(I, 26, 14, 8, 8, 6);
    walls(I, 36, 0, 28, 38, 22, '#f4a6a0', {tex: 'siding'}); roofX(I, 36, 0, 28, 38, 22, 14, '#7a3b2e', '#e8948e');
    doorY(I, 38, 46, 6, 13, '#5a3524'); winY(I, 38, 39, 7, 4, 6); winY(I, 38, 55, 7, 5, 6); winX(I, 64, 12, 8, 8, 6);
    for (let x = 28; x < 36; x += 3) I.box(x, 44, 0, 1, 1, 5, '#c98a52'); I.fy(45, 27, 36, 3, 4, '#c98a52');
  }},
  hotel: {w: 3, d: 4, hr: 112, draw(I) {
    walls(I, 0, 0, 48, 56, 96, '#f1ece0'); I.fy(56, 0, 48, 90, 96, '#e84a3f'); I.fx(48, 0, 56, 90, 96, '#c23a31'); flatRoof(I, 0, 0, 48, 56, 96, '#c9c1b0', '#e84a3f');
    for (let z = 22; z < 86; z += 10) { for (const x of [5, 16, 27, 38]) winY(I, 56, x, z, 5, 6, {glass: '#5fa8d8', frame: '#ddd5c4', plain: 1, nosill: 1}); for (const y of [5, 18, 31, 44]) winX(I, 48, y, z, 6, 6, {glass: '#4f94c4', frame: '#cfc6b2', plain: 1, nosill: 1}); }
    signY(I, 56, 24, 98, 'HOTEL', '#e84a3f', '#ffffff');
    I.box(12, 56, 14, 24, 6, 2, {top: '#ff6a5e', l: '#e84a3f', r: '#b8302a'}); doorY(I, 56, 18, 12, 13, '#3a4660', true);
    for (const x of [6, 36]) winY(I, 56, x, 6, 6, 7, {glass: '#ffd977', frame: '#ddd5c4'});
  }},
  academy: {w: 5, d: 4, hr: 72, draw(I) {
    walls(I, 0, 0, 80, 46, 34, '#a8523a', {tex: 'brick'}); roofX(I, 0, 0, 80, 46, 34, 16, '#5a3d2e', '#a8523a');
    I.box(34, 12, 40, 12, 12, 20, {top: '#c86a4e', l: '#b5573c', r: '#8e4430'}); roofY(I, 34, 12, 12, 12, 60, 8, '#3d74c2', '#b5573c');
    I.fy(24, 36, 44, 48, 56, '#ffffff'); I.fy(24, 39, 41, 52, 53, INK); I.fy(24, 40, 41, 52, 55, INK);
    for (const x of [6, 14, 62, 70]) { winY(I, 46, x, 8, 5, 8); winY(I, 46, x, 22, 5, 7); }
    for (const y of [6, 18, 30]) { winX(I, 80, y, 8, 6, 8); winX(I, 80, y, 22, 6, 7); }
    doorY(I, 46, 35, 10, 16, '#2f4f86');
    for (const x of [22, 31, 45, 54]) I.box(x, 48, 0, 4, 4, 28, {top: '#fbf5e6', l: '#f4ead2', r: '#d9cfb8'});
    I.box(19, 46, 28, 42, 10, 4, {top: '#fbf5e6', l: '#f4ead2', r: '#d9cfb8'});
    I.poly([[19, 56, 32], [61, 56, 32], [40, 56, 42]], '#ece2c8'); signY(I, 56, 40, 32, 'ACADEMY', '#2f4f86', '#ffffff');
  }},
  tv: {w: 4, d: 4, hr: 78, draw(I) {
    walls(I, 0, 0, 64, 52, 36, '#6a7488'); flatRoof(I, 0, 0, 64, 52, 36, '#3f4858', '#8a94a8');
    I.box(12, 12, 36, 3, 3, 8, '#9aa6b5'); const [dx, dy] = I.pr(13, 13, 50); I.P.oval(Math.round(dx), Math.round(dy), 9, 6, '#e8eef5'); I.P.oval(Math.round(dx) + 1, Math.round(dy) + 1, 6, 4, '#c9d3df'); I.P.p(Math.round(dx), Math.round(dy), '#3a4660');
    I.box(50, 8, 36, 2, 2, 28, '#c9d3df'); const [ax, ay] = I.pr(51, 9, 66); I.P.r(Math.round(ax) - 1, Math.round(ay) - 1, 2, 2, '#ff5a4e');
    I.fy(52, 18, 48, 18, 31, '#1d2433'); I.fy(52, 18, 48, 30, 31, '#3a4660'); I.textY(52, 22, 27, 'ON AIR', '#ff5a4e');
    I.fy(52, 3, 15, 22, 31, '#e84a3f'); I.textY(52, 4, 29, 'TV1', '#ffffff');
    doorY(I, 52, 26, 12, 14, '#2b3240', true);
    for (const y of [6, 20, 34]) winX(I, 64, y, 10, 8, 7, {glass: '#9fd0ff', frame: '#4f5768', nosill: 1});
    for (const x of [4, 52]) winY(I, 52, x, 6, 7, 7, {glass: '#9fd0ff', frame: '#4f5768', nosill: 1});
  }},
  tower1: {w: 3, d: 3, hr: 150, draw(I) {
    I.box(2, 2, 0, 42, 42, 124, {top: '#1f4f86', l: '#3e8fd0', r: '#2f6db5'});
    for (let z = 4; z < 120; z += 6) for (let u = 4; u < 42; u += 6) { const b = (u * 7 + z * 3) % 11 === 0; I.fy(44, u, u + 4, z, z + 4, b ? '#e8f8ff' : '#9fd6ff'); I.fx(44, u, u + 4, z, z + 4, b ? '#cdeefa' : '#6fb4e4'); }
    I.box(10, 10, 124, 26, 26, 6, '#c9d3df'); I.box(22, 22, 130, 2, 2, 16, '#c9d3df');
    const [sx, sy] = I.pr(23, 23, 147); I.P.r(Math.round(sx) - 1, Math.round(sy) - 1, 2, 2, '#ffcf3d');
    I.fy(44, 16, 30, 0, 10, '#1d2433'); I.fy(44, 17, 29, 0, 9, '#8fd3f0');
  }},
  tower2: {w: 3, d: 3, hr: 140, draw(I) {
    I.box(2, 2, 0, 42, 42, 108, {top: '#cdd6e2', l: '#eef2f7', r: '#cdd6e2'});
    for (let z = 8; z < 104; z += 8) { I.fy(44, 4, 42, z, z + 3, '#3d74c2'); I.fy(44, 4, 12, z + 2, z + 3, '#8fd3f0'); I.fx(44, 4, 42, z, z + 3, '#2f5a9e'); }
    I.box(12, 12, 108, 22, 22, 8, '#2f6db5'); I.box(22, 22, 116, 2, 2, 20, '#c9d3df');
    const [sx, sy] = I.pr(23, 23, 137); I.P.r(Math.round(sx) - 1, Math.round(sy) - 1, 2, 2, '#ff5a4e');
    I.fy(44, 16, 30, 0, 10, '#3d74c2'); I.fy(44, 17, 29, 0, 9, '#bfe6ff');
  }},
  wheel: {w: 3, d: 4, hr: 92, draw(I) {
    I.box(2, 6, 0, 44, 52, 3, '#c9d3df');
    const [hx, hy] = I.pr(22, 32, 56), cx = Math.round(hx), cy = Math.round(hy), R = 30, P = I.P, cols = ['#e84a3f', '#ffcf3d', '#3d74c2', '#2fb463', '#ff8a3d', '#c77dff'];
    const [lx, ly] = I.pr(10, 32, 3), [rx, ry] = I.pr(34, 32, 3);
    P.line(cx, cy, Math.round(lx), Math.round(ly), '#4a5878'); P.line(cx + 1, cy, Math.round(lx) + 1, Math.round(ly), '#4a5878');
    P.line(cx, cy, Math.round(rx), Math.round(ry), '#3a4660'); P.line(cx + 1, cy, Math.round(rx) + 1, Math.round(ry), '#3a4660');
    for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6; P.line(cx, cy, cx + R * Math.cos(t), cy + R * Math.sin(t), '#c9d3df'); }
    P.ring(cx, cy, R, '#ffffff'); P.ring(cx, cy, R - 1, '#d0d8e2'); P.ring(cx, cy, 12, '#e0e6ee'); P.oval(cx, cy, 3, 3, '#ffcf3d');
    for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6, x = Math.round(cx + R * Math.cos(t)), y = Math.round(cy + R * Math.sin(t)); P.r(x - 3, y + 1, 6, 5, cols[k % 6]); P.r(x - 2, y + 2, 4, 2, '#bfe6ff'); P.r(x - 3, y + 1, 6, 1, dk(cols[k % 6], .25)); }
    walls(I, 30, 44, 14, 14, 12, '#f4ead2'); roofY(I, 30, 44, 14, 14, 12, 7, '#e84a3f', '#f4ead2'); I.textY(58, 31, 9, 'RIDE', '#e84a3f');
  }},
  fanzone: {w: 5, d: 2, hr: 60, draw(I) {
    I.box(8, 2, 0, 3, 4, 14, '#3a4660'); I.box(68, 2, 0, 3, 4, 14, '#3a4660');
    I.box(4, 2, 14, 72, 4, 32, {top: '#3a4660', l: '#1d2433', r: '#141a28'});
    I.fy(6, 7, 73, 17, 43, '#2f6db5'); I.fy(6, 7, 73, 42, 43, '#5a8fe0');
    const [bx, by] = I.pr(22, 6, 30); dartboard(I.P, Math.round(bx), Math.round(by), 8);
    I.textY(6, 40, 38, 'LIVE', '#ff5a4e'); I.textY(6, 40, 29, '180', '#ffcf3d'); I.fy(6, 57, 58, 37, 38, '#ff5a4e');
    tent(I, 4, 14, 14, 16, '#e84a3f', '#b8302a'); tent(I, 60, 14, 14, 16, '#ffcf3d', '#e0a92a');
    I.box(28, 18, 0, 22, 4, 6, '#a0663c'); I.top(30, 18, 48, 22, 6, '#c98a52');
  }},
  park: {w: 5, d: 4, hr: 40, draw(I, o, R = rng(3)) {
    I.box(0, 0, -2, 80, 64, 2, {top: '#86d457', l: '#5aa82f', r: '#4a9628'});
    for (let x = 0; x < 80; x += 8) for (let y = 0; y < 64; y += 8) if ((x + y) % 16 === 0) I.top(x, y, x + 8, y + 8, 0, '#7cca4e');
    I.top(36, 0, 44, 64, 0, '#e8d9b0'); I.top(0, 28, 80, 36, 0, '#e8d9b0');
    for (let k = 0; k < 40; k++) { const x = R() * 76 | 0, y = R() * 60 | 0; if ((x > 32 && x < 46) || (y > 24 && y < 38)) continue; I.top(x, y, x + 2, y + 2, 0, SHIRTS[k % 8]); }
    I.box(0, 0, 0, 80, 3, 5, '#3e8a3a'); I.box(0, 3, 0, 3, 61, 5, '#3e8a3a');
    const [fx, fy] = I.pr(40, 32, 0), P = I.P, cx = Math.round(fx), cy = Math.round(fy);
    ellipse(P, cx, cy, 17, 8, '#9aa6b5'); ellipse(P, cx, cy - 2, 17, 8, '#b8c4d2'); ellipse(P, cx, cy - 2, 14, 6, '#5fc1ee'); ellipse(P, cx - 4, cy - 4, 5, 2, '#8fdcff');
    P.r(cx - 1, cy - 14, 3, 12, '#b8c4d2'); ellipse(P, cx, cy - 14, 5, 2, '#5fc1ee'); P.r(cx, cy - 19, 1, 4, '#bfefff'); P.p(cx - 3, cy - 17, '#bfefff'); P.p(cx + 3, cy - 17, '#bfefff'); P.p(cx - 5, cy - 13, '#bfefff'); P.p(cx + 5, cy - 13, '#bfefff');
    for (const [x, y] of [[16, 22], [52, 40]]) { I.box(x, y, 0, 12, 4, 3, '#a0663c'); I.fy(y, x, x + 12, 3, 7, '#8a5530'); }
    I.box(0, 61, 0, 32, 3, 5, '#3e8a3a'); I.box(48, 61, 0, 32, 3, 5, '#3e8a3a'); I.box(77, 0, 0, 3, 26, 5, '#3e8a3a'); I.box(77, 38, 0, 3, 23, 5, '#3e8a3a');
  }},
  lamps: {w: 2, d: 2, hr: 26, draw(I) {
    I.top(0, 0, 32, 32, 0, '#86d457'); I.top(12, 0, 20, 32, 0, '#e8d9b0');
    for (let k = 0; k < 10; k++) I.top(2 + (k * 7) % 8, 2 + (k * 5) % 26, 4 + (k * 7) % 8, 4 + (k * 5) % 26, 0, SHIRTS[k % 8]);
    I.box(22, 10, 0, 4, 12, 3, '#a0663c'); I.fx(22, 10, 22, 3, 7, '#8a5530');
    I.at(16, 4, 0, lamp());
  }},
  billboard: {w: 3, d: 2, hr: 42, draw(I, o = {}) {
    I.box(10, 12, 0, 2, 2, 18, '#3a4660'); I.box(36, 12, 0, 2, 2, 18, '#3a4660');
    I.box(2, 12, 18, 44, 3, 22, {top: '#ffe066', l: '#ffcf3d', r: '#e0a92a'}); I.fy(15, 4, 44, 20, 38, '#ffe9a0');
    const n = clean(o.name || 'YOU').slice(0, 10), lv = 'LEVEL ' + (o.lv || 24);
    I.textY(15, 24 - (textW(n) >> 1), 35, n, '#1d2433'); I.textY(15, 24 - (textW(lv) >> 1), 27, lv, '#e84a3f');
  }}
};
// the Championship Palace, built in five stages; champ turns the dome gold
BUILD.palace = {w: 8, d: 8, hr: 128, draw(I, o = {}) {
  const st = o.stage || 5, gold = o.champ ? '#ffcf3d' : '#3d74c2', P = I.P;
  const crane = () => {
    I.box(104, 14, 0, 6, 6, 104, {top: '#ffcf3d', l: '#ffb02e', r: '#d6891a'});
    for (let z = 4; z < 100; z += 8) { I.fy(20, 104, 110, z, z + 1, '#b8701a'); I.fx(110, 14, 20, z, z + 1, '#9c5c12'); }
    I.box(30, 15, 104, 92, 4, 4, {top: '#ffcf3d', l: '#ffb02e', r: '#d6891a'}); I.box(100, 12, 100, 12, 10, 9, {top: '#5a6680', l: '#3a4660', r: '#2b3448'}); I.fy(22, 102, 108, 102, 107, '#8fd3f0');
    const [ax, ay] = I.pr(40, 17, 104), [bx, by] = I.pr(40, 17, 48); P.line(Math.round(ax), Math.round(ay), Math.round(bx), Math.round(by), '#3a4660'); I.box(37, 15, 42, 6, 4, 5, '#7a828c');
  };
  if (st <= 1) {
    I.box(8, 8, 0, 112, 112, 4, {top: '#b3b8bf', l: '#9aa0a8', r: '#7f858e'});
    for (let x = 16; x < 112; x += 16) for (let y = 16; y < 112; y += 16) I.box(x, y, 4, 2, 2, 10, '#6f7782');
    crane();
    I.box(6, 120, 0, 116, 2, 14, {top: '#e8d3a8', l: '#d6b98a', r: '#b89a6a'}); signY(I, 122, 62, 3, 'COMING SOON', '#ffffff', '#e84a3f');
    return;
  }
  I.box(0, 0, 0, 128, 128, 6, {top: '#e8e0d0', l: '#cfc6b4', r: '#b3a994'});
  for (let x = 0; x < 128; x += 16) for (let y = 0; y < 128; y += 16) if ((x + y) % 32 === 0) I.top(x, y, x + 16, y + 16, 6, '#ddd4c2');
  const H = st === 2 ? 30 : 58, base = 6;
  const towers = (front) => { for (const [x, y] of front ? [[8, 92], [100, 92]] : [[8, 8], [100, 8]]) {
    I.box(x, y, base, 20, 20, st === 2 ? 30 : 80, {top: '#f5efe2', l: '#efe8da', r: '#d6ccb8'});
    stoneY(I, y + 20, x, x + 20, base + 2, base + (st === 2 ? 30 : 80), '#d6ccb8'); stoneX(I, x + 20, y, y + 20, base + 2, base + (st === 2 ? 30 : 80), '#c0b59f');
    if (st >= 3) { winY(I, y + 20, x + 7, base + 30, 6, 12, {lit: st >= 4, frame: '#d6ccb8'}); winX(I, x + 20, y + 7, base + 30, 6, 12, {lit: st >= 4, frame: '#c0b59f'}); winY(I, y + 20, x + 7, base + 56, 6, 10, {lit: st >= 4, frame: '#d6ccb8'}); }
    if (st >= 4) dome(I, x + 10, y + 10, base + 80, 14, 12, gold);
    if (st >= 5) { const [fx, fy] = I.pr(x + 10, y + 10, base + 96); flag(P, Math.round(fx), Math.round(fy) - 10, 10, '#e84a3f'); }
  } };
  towers(false);
  I.box(16, 16, base, 96, 88, H, {top: '#d6ccb8', l: '#efe8da', r: '#d9cfbb'});
  stoneY(I, 104, 16, 112, base + 2, base + H, '#d6ccb8'); stoneX(I, 112, 16, 104, base + 2, base + H, '#c0b59f');
  if (st === 2) { for (let x = 20; x < 112; x += 14) I.fy(108, x, x + 1, base, base + 40, '#c7801a'); for (let z = base + 10; z < base + 42; z += 10) I.fy(108, 18, 112, z, z + 1, '#c7801a'); towers(true); crane(); return; }
  for (const y of [26, 46, 66, 86]) { winX(I, 112, y, base + 12, 8, 12, {lit: st >= 4, frame: '#c0b59f'}); winX(I, 112, y, base + 36, 8, 10, {lit: st >= 4, frame: '#c0b59f'}); }
  if (st === 3) { const [cx, cy] = I.pr(64, 60, base + H); for (let r = 8; r <= 36; r += 7) { for (let a = 180; a <= 360; a += 3) { const t = a * Math.PI / 180; P.p(Math.round(cx + r * Math.cos(t)), Math.round(cy + r * .9 * Math.sin(t)), '#ffb02e'); } } for (let k = 0; k <= 8; k++) { const t = Math.PI + k * Math.PI / 8; P.line(Math.round(cx), Math.round(cy) - 32, Math.round(cx + 36 * Math.cos(t)), Math.round(cy + 4 * Math.sin(t)), '#c7801a'); } }
  else { I.box(44, 40, base + H, 40, 40, 8, {top: '#e8e0d0', l: '#efe8da', r: '#d6ccb8'}); dome(I, 64, 60, base + H + 8, 30, 26, gold); I.box(62, 58, base + H + 34, 4, 4, 8, '#e0a92a'); const [tx, ty] = I.pr(64, 60, base + H + 44); P.oval(Math.round(tx), Math.round(ty), 3, 3, '#ffcf3d'); }
  doorY(I, 104, 54, 20, 30, '#7a5133'); I.fy(104, 56, 72, 0, 28, st >= 4 ? '#ffd977' : '#3a2f3e'); I.fy(104, 63, 65, 0, 28, '#7a5133');
  for (const x of [24, 34, 44, 80, 90, 100]) I.box(x, 106, base, 5, 5, 44, {top: '#fffaf0', l: '#fbf7ee', r: '#d6ccb8'});
  I.box(20, 104, base + 44, 90, 10, 6, {top: '#fffaf0', l: '#fbf7ee', r: '#d6ccb8'});
  for (let k = 0; k < 4; k++) I.box(48, 114 + k * 3, 0, 32, 3, 6 - k * 1.5, '#e8e0d0');
  if (st >= 4) {
    I.top(56, 104, 72, 128, 6.2, '#d8473d'); I.top(56, 104, 58, 128, 6.2, '#b8302a');
    for (const x of [52, 76]) for (let y = 108; y < 128; y += 6) I.box(x, y, 6, 1, 1, 6, '#ffcf3d');
    const RR = rng(7);
    for (let k = 0; k < 18; k++) { const left = k < 9, x = left ? 30 + (k % 3) * 7 : 84 + (k % 3) * 7, y = 110 + ((k / 3 | 0) % 3) * 6; blit(I, x, y, 6, personIso(SHIRTS[Math.floor(RR() * 8)], TONES[Math.floor(RR() * 4)])); }
  }
  towers(true);
  if (st >= 5) { const t = 'CHAMPIONSHIP PALACE', [sx, sy] = I.pr(64, 112, base + 64); sign(P, Math.round(sx - (textW(t) + 4) / 2), Math.round(sy), t, '#1d2433', '#ffcf3d'); }
}};
function personIso(shirt, skin) { const s = person(shirt, skin, '#3a2a22'); s.foot = [s.width >> 1, s.height - 1]; return s; }
// the next building's site: dug earth, a fence and a level sign
BUILD.site = {w: 1, d: 1, hr: 36, draw(I, o) {
  const W = o.w * 16, D = o.d * 16;
  I.top(2, 2, W - 2, D - 2, 0, '#c49a6c'); for (let k = 0; k < 40; k++) I.top(4 + (k * 13) % (W - 8), 4 + (k * 7) % (D - 8), 6 + (k * 13) % (W - 8), 6 + (k * 7) % (D - 8), 0, k % 2 ? '#a77d52' : '#d6b084');
  for (let x = 2; x < W - 2; x += 4) I.box(x, D - 3, 0, 1, 1, 5, (x / 4) % 2 ? '#ff8a3d' : '#ffffff');
  for (let y = 2; y < D - 2; y += 4) I.box(W - 3, y, 0, 1, 1, 5, (y / 4) % 2 ? '#ff8a3d' : '#ffffff');
  I.box(8, 8, 0, 8, 7, 6, {top: '#d6a466', l: '#b8864e', r: '#8a5f30'}); I.box(W - 20, D - 18, 0, 7, 7, 5, {top: '#d6a466', l: '#b8864e', r: '#8a5f30'});
  const t = 'LV ' + o.lv, tw = textW(t) + 4, xc = W / 2;
  I.box(xc - 1, D / 2, 0, 2, 2, 14, '#7a5133'); I.box(xc - tw / 2, D / 2 + 2, 12, tw, 2, 11, {top: '#ffffff', l: '#ffffff', r: '#d8d8d8'}); I.textY(D / 2 + 4, xc - tw / 2 + 2, 21, t, '#e84a3f');
}};

function buildingCanvas(id, o = {}) {
  const b = BUILD[id], w = (o.w || b.w) * 16, d = (o.d || b.d) * 16, M = 10;
  const c = canvas(w + d + 2 * M, b.hr + (w + d) / 2 + 2 * M), I = isoPen(c, d + M, b.hr + M);
  if (o.lot) I.box(-6, -6, -4, w + 12, d + 12, 4, {top: '#e2d6bf', l: '#c9b998', r: '#a8987a'});
  b.draw(I, o); outline(c);
  c.foot = [d + M, b.hr + M];
  return c;
}

/* ---------- the town: a floating island of 22 x 22 tiles ---------- */
const N = 22, T = 16, OX = N * T + 8, OY = 140, CW = 2 * N * T + 16, CH = OY + N * T + 30;
const PLOT = {home: [12, 12], shop: [17, 12], hall: [12, 16], homes: [18, 16], fanzone: [12, 20], pub: [6, 12], club: [1, 12], park: [5, 16], wheel: [1, 16],
  academy: [12, 6], tv: [18, 6], hotel: [12, 1], tower1: [16, 1], tower2: [19, 1], palace: [1, 1], billboard: [6, 20]};
const dims = id => [BUILD[id].w, BUILD[id].d];
const isRoad = (x, y) => x === 10 || x === 11 || y === 10 || y === 11;
const cityCache = new Map();
function cityCanvas(lv, o = {}) {
  const key = JSON.stringify([lv, !!o.champ, o.name || '', o.next || '', o.stage || 0, o.have || []]);
  if (cityCache.has(key)) return cityCache.get(key);
  const R = rng(4242), c = canvas(CW, CH), I = isoPen(c, OX, OY), P = I.P, S = N * T;
  const have = (o.have || []).filter(id => PLOT[id]), st = o.stage || 0;
  const built = have.map(id => ({id, x: PLOT[id][0], y: PLOT[id][1], w: dims(id)[0], d: dims(id)[1]}));
  if (st) built.push({id: 'palace', x: 1, y: 1, w: 8, d: 8});
  if (lv >= 24) built.push({id: 'billboard', x: 6, y: 20, w: 3, d: 2});
  const site = o.next && PLOT[o.next.id] ? {id: 'site', x: PLOT[o.next.id][0], y: PLOT[o.next.id][1], w: dims(o.next.id)[0], d: dims(o.next.id)[1], lv: o.next.lv} : null;
  const tile = {}, mark = (b, ring) => { for (let x = b.x - ring; x < b.x + b.w + ring; x++) for (let y = b.y - ring; y < b.y + b.d + ring; y++) if (x >= 0 && y >= 0 && x < N && y < N && !isRoad(x, y)) tile[x + ',' + y] = tile[x + ',' + y] === 'b' ? 'b' : ring ? 'lot' : 'b'; };
  for (const b of built) { mark(b, 1); mark(b, 0); }
  if (site) { mark(site, 1); mark(site, 0); }
  // the island: earth sides and a grass lip
  I.fy(S, 0, S, -22, 0, '#8a5a3a'); I.fx(S, 0, S, -22, 0, '#6e4630');
  for (const z of [-9, -16]) { I.fy(S, 0, S, z, z + 1, '#74492e'); I.fx(S, 0, S, z, z + 1, '#5c3a26'); }
  for (let k = 0; k < 60; k++) { const u = R() * S | 0, z = -4 - (R() * 16 | 0); if (k % 2) I.fy(S, u, u + 2, z, z + 1, '#9c6a46'); else I.fx(S, u, u + 2, z, z + 1, '#7e5236'); }
  I.fy(S, 0, S, -3, 0, '#5aa82f'); I.fx(S, 0, S, -3, 0, '#4a9628');
  for (let u = 0; u < S; u += 5) { I.fy(S, u, u + 2, -5, -3, '#5aa82f'); I.fx(S, u + 2, u + 4, -5, -3, '#4a9628'); }
  // floor tiles
  for (let gy = 0; gy < N; gy++) for (let gx = 0; gx < N; gx++) {
    const x0 = gx * T, y0 = gy * T, t = tile[gx + ',' + gy];
    if (isRoad(gx, gy)) {
      const plaza = (gx === 10 || gx === 11) && (gy === 10 || gy === 11);
      if (plaza) { I.top(x0, y0, x0 + T, y0 + T, 0, (gx + gy) % 2 ? '#d8cbb0' : '#e4d8bf'); I.top(x0, y0, x0 + T, y0 + 1, 0, '#c4b698'); I.top(x0, y0, x0 + 1, y0 + T, 0, '#c4b698'); continue; }
      I.top(x0, y0, x0 + T, y0 + T, 0, '#646b78');
      if (gy === 10 || gy === 11) { if (gy === 10) I.top(x0, y0, x0 + T, y0 + 2, 0, '#a7adb8'); else { I.top(x0, y0 + T - 2, x0 + T, y0 + T, 0, '#a7adb8'); I.top(x0 + 3, y0 - 1, x0 + 11, y0 + 1, 0, '#f4f4f4'); } }
      else { if (gx === 10) I.top(x0, y0, x0 + 2, y0 + T, 0, '#a7adb8'); else { I.top(x0 + T - 2, y0, x0 + T, y0 + T, 0, '#a7adb8'); I.top(x0 - 1, y0 + 3, x0 + 1, y0 + 11, 0, '#f4f4f4'); } }
      if ((gy === 9 + 0 || gy === 12) && false) continue;
      continue;
    }
    if (t === 'lot' || t === 'b') { I.top(x0, y0, x0 + T, y0 + T, 0, (gx + gy) % 2 ? '#e2d6bf' : '#ddd0b6'); I.top(x0, y0, x0 + T, y0 + 1, 0, '#cbbd9f'); I.top(x0, y0, x0 + 1, y0 + T, 0, '#cbbd9f'); continue; }
    I.top(x0, y0, x0 + T, y0 + T, 0, (gx + gy) % 2 ? '#79c944' : '#72c13e');
    for (let k = 0; k < 5; k++) { const x = x0 + (R() * 15 | 0), y = y0 + (R() * 15 | 0); I.top(x, y, x + 1.5, y + 1.5, 0, R() < .85 ? '#5fae34' : ['#ffffff', '#ffe066', '#ff9ec4', '#bfa6ff'][k % 4]); }
  }
  // zebra crossings next to the square
  for (const [x0, y0, along] of [[9 * T, 10 * T, 'y'], [12 * T, 10 * T, 'y'], [10 * T, 9 * T, 'x'], [10 * T, 12 * T, 'x']])
    for (let k = 1; k < 32; k += 4) along === 'y' ? I.top(x0 + 3, y0 + k, x0 + 13, y0 + k + 2, 0, '#f4f4f4') : I.top(x0 + k, y0 + 3, x0 + k + 2, y0 + 13, 0, '#f4f4f4');
  // shadows of buildings fall to the right
  for (const b of built) if (b.id !== 'park') I.shade(b.x * T + 6, b.y * T - 2, (b.x + b.w) * T + 14, (b.y + b.d) * T - 4, .16);
  // everything that stands, painted back to front
  const items = [], add = (k, fn) => items.push([k, fn]);
  for (const b of built) {
    const cv = buildingCanvas(b.id, {stage: st, champ: o.champ, name: o.name, lv});
    add(b.x + b.y + (b.w + b.d) / 2, () => { const [sx, sy] = I.pr(b.x * T, b.y * T, 0); I.g.drawImage(cv, sx - cv.foot[0], sy - cv.foot[1]); });
  }
  if (site) { const cv = buildingCanvas('site', site); add(site.x + site.y + (site.w + site.d) / 2, () => { const [sx, sy] = I.pr(site.x * T, site.y * T, 0); I.g.drawImage(cv, sx - cv.foot[0], sy - cv.foot[1]); }); }
  const plotTiles = new Set(); for (const id of Object.keys(PLOT)) { const [px, py] = PLOT[id], [w, d] = dims(id); for (let x = px; x < px + w; x++) for (let y = py; y < py + d; y++) plotTiles.add(x + ',' + y); }
  for (let gy = 0; gy < N; gy++) for (let gx = 0; gx < N; gx++) {
    if (isRoad(gx, gy) || tile[gx + ',' + gy]) continue;
    const edge = gx === 0 || gy === 0 || gx === N - 1 || gy === N - 1, wild = plotTiles.has(gx + ',' + gy);
    const dens = edge ? .75 : wild ? Math.max(.35, .8 - lv * .01) : Math.max(.12, .5 - lv * .015);
    if (R() > dens) continue;
    const t = tree(R() < .35 ? 'pine' : 'oak', R), x = gx * T + 4 + (R() * 8 | 0), y = gy * T + 4 + (R() * 8 | 0);
    add(gx + gy + .9, () => { treeShadow(I, x, y); I.at(x, y, 0, t); });
  }
  if (lv >= 2) {   // street lamps
    const l = lamp();
    for (const g of [2, 5, 8, 13, 16, 19]) {
      add(g + 10.2, () => I.at(g * T + 8, 10 * T + 2, 0, l)); add(g + 12, () => I.at(g * T + 8, 12 * T - 2, 0, l));
      add(g + 10.2, () => I.at(10 * T + 2, g * T + 8, 0, l)); add(g + 12, () => I.at(12 * T - 2, g * T + 8, 0, l));
    }
  }
  if (lv >= 3) {   // people out and about
    const RR = rng(99), n = Math.min(44, 4 + lv * 1.4 | 0);
    for (let k = 0; k < n; k++) {
      const onX = RR() < .5, a = 4 + RR() * (S - 8), b = 10 * T + 3 + RR() * 26, x = onX ? a : b, y = onX ? b : a;
      const s = person(SHIRTS[k % 8], TONES[k % 4], ['#3a2a22', '#1b1b1b', '#c98a3a', '#8a6a4a'][k % 4], k);
      add(x / T + y / T, () => I.at(x, y, 0, s, k % 2));
    }
  }
  if (lv >= 9) {   // traffic
    const RR = rng(5), cols = ['#e84a3f', '#3d74c2', '#ffcf3d', '#ffffff', '#2fb463', '#ff8a3d'];
    for (let k = 0; k < Math.min(6, 2 + (lv - 9) / 3 | 0); k++) {
      const ay = k % 2, s = car(cols[k], !!ay), u = 8 + RR() * (S - 40);
      const x = ay ? (k % 4 > 1 ? 10 * T + 4 : 11 * T + 4) : u, y = ay ? u : (k % 4 ? 11 * T + 4 : 10 * T + 4);
      if ((x > 9 * T && x < 12 * T) && (y > 9 * T && y < 12 * T)) continue;
      add(x / T + y / T + .5, () => blit(I, x, y, 0, s));
    }
  }
  if (o.champ) {   // a gold statue on the square
    const s = isoSprite(10, 10, 28, J => { J.box(0, 0, 0, 10, 10, 8, '#c9c3b5'); J.box(3, 3, 8, 4, 4, 14, '#ffcf3d'); J.box(4, 4, 22, 2, 2, 4, '#ffe066'); });
    add(22, () => blit(I, 10 * T + 11, 10 * T + 11, 0, s));
  }
  items.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());
  // a few clouds in the sky, and fireworks for a champion
  const cloud = sprite(26, 9, Q => { Q.oval(8, 5, 6, 3, '#ffffff'); Q.oval(16, 4, 7, 4, '#ffffff'); Q.oval(20, 6, 5, 2, '#ffffff'); Q.r(3, 7, 21, 2, '#e8f4ff'); }, '#c4def5');
  for (const [x, y] of [[40, 30], [CW - 90, 18], [CW - 160, 70], [90, 96]]) P.img(cloud, x, y);
  if (o.champ) for (const [x, y, col] of [[110, 40, '#ffcf3d'], [260, 24, '#ff5a4e'], [CW - 120, 50, '#ffffff'], [CW - 230, 30, '#7fd0ff']])
    for (let k = 0; k < 14; k++) { const t = k * Math.PI / 7; for (let r = 4; r < 14; r += 3) P.p(Math.round(x + r * Math.cos(t)), Math.round(y + r * Math.sin(t)), col); }
  cityCache.set(key, c);
  return c;
}

/* ---------- the walk-on stage ---------- */
function stageCanvas(pc, rc, names) {
  const W = 180, H = 112, c = canvas(W, H), P = pen(c), R = rng(11);
  P.r(0, 0, W, H, '#141a33'); for (let y = 0; y < 60; y += 2) P.alpha(0, y, W, 1, .08, '#3a4a8a');
  for (const [x0, dir] of [[18, 1], [162, -1]]) for (let y = 0; y < 70; y++) { const w = 4 + y * .5; P.alpha(x0 + dir * y * .7 - w / 2, y, w, 1, .12, '#fff2b8'); }
  P.r(66, 2, 72, 24, '#0b0f20'); P.r(68, 4, 68, 20, '#2f6db5'); P.text(102 - (textW('WORLD FINAL') >> 1), 7, 'WORLD FINAL', '#ffffff');
  const vs = clean(names).slice(0, 16); P.text(102 - (textW(vs) >> 1), 16, vs, '#ffcf3d');
  const I = isoPen(c, 72, 38);
  I.box(0, 0, 0, 84, 44, 8, {top: '#3a3f5c', l: '#d5523f', r: '#9e3527'});
  for (let x = 0; x < 84; x += 12) for (let y = 0; y < 44; y += 11) if ((x / 12 + y / 11) % 2 === 0) I.top(x, y, x + 12, y + 11, 8, '#444a6a');
  I.fy(44, 0, 84, 3, 4, '#ffcf3d'); I.fx(84, 0, 44, 3, 4, '#e0a92a');
  const b = sprite(16, 16, Q => dartboard(Q, 8, 8, 7)); P.img(b, 148, 26);
  I.at(10, 36, 8, pc); I.at(66, 16, 8, rc, true);
  for (let row = 0; row < 2; row++) for (let x = 2 + row * 3; x < W; x += 7) { const y = 98 + row * 7; P.r(x, y + 3, 5, 5, SHIRTS[Math.floor(R() * 8)]); P.r(x + 1, y, 3, 3, TONES[Math.floor(R() * 4)]); if (R() < .2) P.r(x + 1, y - 3, 3, 2, '#ffffff'); }
  return c;
}

const url = c => c.toDataURL();
window.PX = {
  TONES, textW,
  char: (c, o) => url(charCanvas(c, o)),
  head: (c, o) => url(headCanvas(c, o)),
  city: (lv, o) => url(cityCanvas(lv, o)),
  citySize: [CW, CH],
  plotCenter: id => { const p = PLOT[id]; if (!p) return null; const [w, d] = dims(id); return [OX + (p[0] + w / 2 - p[1] - d / 2) * T, OY + (p[0] + w / 2 + p[1] + d / 2) * T / 2 - 30]; },
  building: (id, o = {}) => BUILD[id] ? url(buildingCanvas(id, {...o, lot: true, stage: o.stage || 5})) : '',
  stage: (pc, pd, rc, rd, names) => url(stageCanvas(charCanvas(pc, pd), charCanvas(rc, rd), names))
};
})();
