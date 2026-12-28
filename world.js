/* Oche City: player profiles, XP and levels, the low-poly city, characters, rivals and rewards.
   Loaded before the scorer; talks to it through window.__darts once that is ready. */
(() => {
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls = {
  get(k, d) { try { const v = localStorage.getItem('darts.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('darts.' + k, JSON.stringify(v)); } catch (e) {} }
};
const D = () => window.__darts;

/* ---------- colour ---------- */
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (c, t, a) => '#' + hx(c).map((v, i) => Math.round(v + (hx(t)[i] - v) * a).toString(16).padStart(2, '0')).join('');
const lt = (c, a = .2) => mix(c, '#ffffff', a), dk = (c, a = .22) => mix(c, '#000000', a);

/* ---------- isometric low-poly primitives (units: tiles; z in px) ---------- */
const P = (i, j, z = 0) => [(i - j) * 32, (i + j) * 16 - z];
const pts = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
const poly = (a, f, x = '') => `<polygon points="${pts(a)}" fill="${f}" stroke="${f}" stroke-width=".6" stroke-linejoin="round"${x}/>`;
function box(i, j, w, d, h, c, z = 0, top) {
  return poly([P(i, j + d, z), P(i + w, j + d, z), P(i + w, j + d, z + h), P(i, j + d, z + h)], c)
       + poly([P(i + w, j, z), P(i + w, j + d, z), P(i + w, j + d, z + h), P(i + w, j, z + h)], dk(c))
       + poly([P(i, j, z + h), P(i + w, j, z + h), P(i + w, j + d, z + h), P(i, j + d, z + h)], top || lt(c));
}
const qL = (i, j, w, d, z0, z1, u0, u1, c) => poly([P(i + u0, j + d, z0), P(i + u1, j + d, z0), P(i + u1, j + d, z1), P(i + u0, j + d, z1)], c);
const qR = (i, j, w, d, z0, z1, u0, u1, c) => poly([P(i + w, j + d - u0, z0), P(i + w, j + d - u1, z0), P(i + w, j + d - u1, z1), P(i + w, j + d - u0, z1)], c);
function wins(i, j, w, d, z, h, rows, c, per = 2.5) {
  let s = ''; const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const z0 = z + r * rh + rh * .32, z1 = z + (r + 1) * rh - rh * .18;
    const nl = Math.max(1, Math.round(w * per)), nr = Math.max(1, Math.round(d * per));
    for (let k = 0; k < nl; k++) s += qL(i, j, w, d, z0, z1, (k + .22) / nl * w, (k + .78) / nl * w, c);
    for (let k = 0; k < nr; k++) s += qR(i, j, w, d, z0, z1, (k + .22) / nr * d, (k + .78) / nr * d, dk(c, .12));
  }
  return s;
}
function pyr(i, j, w, d, z, rh, c) {
  const a = P(i + w / 2, j + d / 2, z + rh);
  return poly([P(i, j, z), P(i + w, j, z), a], lt(c, .3)) + poly([P(i, j, z), P(i, j + d, z), a], lt(c, .15))
       + poly([P(i, j + d, z), P(i + w, j + d, z), a], c) + poly([P(i + w, j, z), P(i + w, j + d, z), a], dk(c, .25));
}
function gable(i, j, w, d, z, rh, roof, wall) {
  const r1 = P(i, j + d / 2, z + rh), r2 = P(i + w, j + d / 2, z + rh);
  return poly([P(i, j, z), P(i + w, j, z), r2, r1], lt(roof, .25)) + poly([P(i, j + d, z), P(i + w, j + d, z), r2, r1], roof)
       + poly([P(i + w, j, z), P(i + w, j + d, z), r2], dk(wall));
}
// text laid on the front-left (+j) face or the front-right (+i) face
const signL = (i, j, z, t, c, size = 9) => { const [x, y] = P(i, j, z); return `<text transform="matrix(.894 .447 0 1 ${x.toFixed(1)} ${y.toFixed(1)})" font-size="${size}" fill="${c}" class="sg">${esc(t)}</text>`; };
const signR = (i, j, z, t, c, size = 9) => { const [x, y] = P(i, j, z); return `<text transform="matrix(.894 -.447 0 1 ${x.toFixed(1)} ${y.toFixed(1)})" font-size="${size}" fill="${c}" class="sg">${esc(t)}</text>`; };
function pine(i, j, s = 1, c = '#3e9a52') {
  const [x, y] = P(i, j);
  return `<ellipse cx="${x + 7 * s}" cy="${y + 2}" rx="${11 * s}" ry="${4.5 * s}" fill="rgba(20,40,30,.18)"/>`
    + poly([[x - 2 * s, y], [x + 2 * s, y], [x + 2 * s, y - 8 * s], [x - 2 * s, y - 8 * s]], '#7a5133')
    + poly([[x - 12 * s, y - 6 * s], [x, y - 30 * s], [x, y - 3 * s]], lt(c, .1)) + poly([[x, y - 3 * s], [x, y - 30 * s], [x + 12 * s, y - 6 * s]], dk(c, .18))
    + poly([[x - 9 * s, y - 20 * s], [x, y - 42 * s], [x, y - 18 * s]], lt(c, .22)) + poly([[x, y - 18 * s], [x, y - 42 * s], [x + 9 * s, y - 20 * s]], dk(c, .08));
}
function oak(i, j, s = 1, c = '#5cb85c') {
  const [x, y] = P(i, j), cy = y - 22 * s, r = 13 * s;
  const v = [0, 1, 2, 3, 4, 5].map(k => [x + r * Math.cos(Math.PI / 3 * k - Math.PI / 2), cy + r * .9 * Math.sin(Math.PI / 3 * k - Math.PI / 2)]);
  const sh = [lt(c, .3), lt(c, .1), dk(c, .2), dk(c, .28), c, lt(c, .2)];
  return `<ellipse cx="${x + 8 * s}" cy="${y + 2}" rx="${12 * s}" ry="${5 * s}" fill="rgba(20,40,30,.18)"/>`
    + poly([[x - 2 * s, y], [x + 2 * s, y], [x + 1.5 * s, cy], [x - 1.5 * s, cy]], '#7a5133')
    + v.map((p, k) => poly([[x, cy], p, v[(k + 1) % 6]], sh[k])).join('');
}
function lamp(i, j) {
  const [x, y] = P(i, j);
  return poly([[x - 1, y], [x + 1, y], [x + 1, y - 26], [x - 1, y - 26]], '#3a4660') + `<circle cx="${x}" cy="${y - 28}" r="3.2" fill="#ffe07a"/><circle cx="${x}" cy="${y - 28}" r="7" fill="rgba(255,224,122,.25)"/>`;
}
function car(i, j, c, along) {
  return along ? box(i, j, .5, .26, 6, c) + box(i + .1, j + .03, .28, .2, 5, '#cfe7f5', 6) : box(i, j, .26, .5, 6, c) + box(i + .03, j + .1, .2, .28, 5, '#cfe7f5', 6);
}
function person(i, j, c, h = 9) {
  const [x, y] = P(i, j);
  return poly([[x - 2.2, y], [x, y + 1], [x, y - h], [x - 2.2, y - h + .6]], c) + poly([[x, y + 1], [x + 2.2, y], [x + 2.2, y - h + .6], [x, y - h]], dk(c))
    + `<circle cx="${x}" cy="${y - h - 2.2}" r="2.3" fill="#f0c9a6"/>`;
}
function board(x, y, r) {   // a tiny flat dartboard sign
  return `<circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="#1d2433"/><circle cx="${x}" cy="${y}" r="${r}" fill="#e84a3f"/><circle cx="${x}" cy="${y}" r="${r * .78}" fill="#f6ead0"/><circle cx="${x}" cy="${y}" r="${r * .42}" fill="#2f9e5b"/><circle cx="${x}" cy="${y}" r="${r * .18}" fill="#e84a3f"/>`;
}

/* ---------- the city: every building, its level and its plot ---------- */
const ROAD = (i, j) => (i >= 3 && i < 4) || (j >= 3 && j < 4);
const B = [
  {id:'home', lv:1, name:'Your garage', note:'Where it all starts: a board on the garage wall.', at:[6, 6, 1, 1], draw:() =>
    box(6.08, 6.1, .84, .8, 20, '#f2e2bf') + qL(6.08, 6.1, .84, .8, 0, 13, .14, .6, '#5b6b84') + qL(6.08, 6.1, .84, .8, 6, 13, .68, .78, '#8fd0f0')
    + gable(6.08, 6.1, .84, .8, 20, 15, '#e0533f', '#f2e2bf') + (() => { const [x, y] = P(6.92, 6.5, 11); return board(x - 3, y, 4.2); })()},
  {id:'trees', lv:2, name:'Trees and street lamps', note:'Your street comes to life.', decor:true},
  {id:'pub', lv:3, name:'The Treble pub', note:'Your local, with a board in the back room.', at:[4, 4, 2, 1], draw:() =>
    box(4.1, 4.1, 1.8, .8, 30, '#b9573f') + wins(4.1, 4.1, 1.8, .8, 0, 30, 2, '#ffd77a', 2.2) + qL(4.1, 4.1, 1.8, .8, 0, 11, .78, 1.02, '#4a2c22')
    + gable(4.1, 4.1, 1.8, .8, 30, 14, '#3f4d63', '#b9573f') + box(4.35, 4.9, 1.1, .02, 7, '#1d2433', 31) + signL(4.42, 4.92, 32.5, 'The Treble', '#ffd77a', 7.5)},
  {id:'char1', lv:4, char:'legend'},
  {id:'hall', lv:5, name:'Practice hall', note:'Eight boards, good lights, no queues.', at:[6, 4, 2, 1], draw:() =>
    box(6.1, 4.1, 1.8, .8, 26, '#e8eef5') + qL(6.1, 4.1, 1.8, .8, 18, 26, 0, 1.8, '#2f6db5') + qR(6.1, 4.1, 1.8, .8, 18, 26, 0, .8, '#2f6db5') + wins(6.1, 4.1, 1.8, .8, 0, 16, 1, '#8fd0f0', 2.4)
    + box(6.1, 4.1, 1.8, .8, 3, '#c9d3df', 26) + (() => { const [x, y] = P(7, 4.5, 44); return poly([[x - 1, y + 14], [x + 1, y + 14], [x + 1, y], [x - 1, y]], '#3a4660') + board(x, y - 2, 9); })()
    + signL(6.3, 4.92, 20, 'Practice', '#ffffff', 8)},
  {id:'park', lv:6, name:'Park and fountain', note:'Somewhere to celebrate a big win.', at:[4, 6, 2, 2], draw:() =>
    poly([P(4.1, 6.1), P(5.9, 6.1), P(5.9, 7.9), P(4.1, 7.9)], '#79c96f') + poly([P(4.9, 6.1), P(5.1, 6.1), P(5.1, 7.9), P(4.9, 7.9)], '#e9d9b0') + poly([P(4.1, 6.9), P(5.9, 6.9), P(5.9, 7.1), P(4.1, 7.1)], '#e9d9b0')
    + box(4.72, 6.72, .56, .56, 5, '#b8c4d2') + box(4.8, 6.8, .4, .4, 2, '#5fc1ee', 4) + box(4.94, 6.94, .12, .12, 14, '#b8c4d2', 5) + `<circle cx="${P(5, 7, 24)[0]}" cy="${P(5, 7, 24)[1]}" r="4" fill="#bfe9fb"/>`
    + oak(4.45, 6.45, .9) + oak(5.55, 6.45, .85, '#4fae5a') + oak(4.45, 7.55, .85, '#4fae5a') + oak(5.55, 7.55, .95)},
  {id:'shop', lv:7, name:'Darts shop', note:'New flights, new barrels, new excuses.', at:[7, 6, 1, 1], draw:() =>
    box(7.1, 6.1, .8, .8, 24, '#ffcf4d') + qL(7.1, 6.1, .8, .8, 0, 12, .1, .7, '#8fd0f0')
    + [0, 1, 2, 3].map(k => poly([P(7.1 + k * .2, 6.9, 15), P(7.3 + k * .2, 6.9, 15), P(7.3 + k * .2, 7.1, 10), P(7.1 + k * .2, 7.1, 10)], k % 2 ? '#ffffff' : '#e0533f')).join('')
    + box(7.1, 6.1, .8, .8, 3, '#e0a92a', 24) + signL(7.2, 6.92, 20, 'Darts', '#1d2433', 8)},
  {id:'char2', lv:8, char:'prof'},
  {id:'homes', lv:9, name:'New neighbours', note:'More houses, more cars, more fans.', at:[6, 7, 2, 1], draw:() =>
    box(6.15, 7.15, .7, .7, 18, '#9fd3c7') + gable(6.15, 7.15, .7, .7, 18, 12, '#3f4d63', '#9fd3c7') + qL(6.15, 7.15, .7, .7, 3, 11, .25, .45, '#ffffff')
    + box(7.15, 7.15, .7, .7, 22, '#f4a6a0') + pyr(7.15, 7.15, .7, .7, 22, 12, '#7a3b2e') + qL(7.15, 7.15, .7, .7, 6, 14, .2, .5, '#8fd0f0')},
  {id:'club', lv:10, name:'League clubhouse', note:'League night every Thursday.', shirt:1, at:[0, 4, 2, 2], draw:() =>
    box(.15, 4.2, 1.7, 1.6, 30, '#2e8c7d') + wins(.15, 4.2, 1.7, 1.6, 0, 30, 2, '#ffe9a8', 2) + pyr(.15, 4.2, 1.7, 1.6, 30, 18, '#1f5e86')
    + (() => { const [x, y] = P(1, 5, 48); return poly([[x - .8, y], [x + .8, y], [x + .8, y - 22], [x - .8, y - 22]], '#3a4660') + poly([[x + .8, y - 22], [x + 14, y - 18], [x + .8, y - 14]], '#ffcf4d'); })()
    + signL(.3, 5.82, 22, 'League club', '#ffffff', 8)},
  {id:'skin1', lv:11, skin:'midnight'},
  {id:'hotel', lv:12, name:'Hotel', note:'Players and fans fly in for your events.', at:[2, 4, 1, 2], draw:() =>
    box(2.1, 4.15, .8, 1.7, 76, '#f1ece0') + wins(2.1, 4.15, .8, 1.7, 0, 76, 7, '#5fa8d8', 1.8) + box(2.1, 4.15, .8, 1.7, 4, '#e0533f', 76) + signR(2.92, 5.6, 64, 'HOTEL', '#e0533f', 8)},
  {id:'skin2', lv:13, skin:'ice'},
  {id:'academy', lv:14, name:'Darts academy', note:'Where the next generation learns its doubles.', at:[4, 0, 2, 2], draw:() =>
    box(4.15, .15, 1.7, 1.7, 44, '#3d74c2') + wins(4.15, .15, 1.7, 1.7, 0, 44, 3, '#bfe9fb', 2.4) + box(4.15, .15, 1.7, 1.7, 4, '#ffffff', 44)
    + box(4.6, .6, .8, .8, 10, '#ffffff', 48) + signL(4.3, 1.86, 34, 'Academy', '#ffffff', 9)},
  {id:'char3', lv:15, char:'viking'},
  {id:'tv', lv:16, name:'TV studio', note:'Your matches, live on the big channels.', at:[6, 1.5, 2, 1.5], draw:() =>
    box(6.1, 1.6, 1.8, 1.3, 30, '#5a6578') + qL(6.1, 1.6, 1.8, 1.3, 8, 22, .2, 1.6, '#e84a3f') + signL(6.4, 2.92, 13, 'ON AIR', '#ffffff', 9)
    + (() => { const [x, y] = P(7.4, 2, 30); return poly([[x - 1, y], [x + 1, y], [x + 1, y - 34], [x - 1, y - 34]], '#c9d3df') + `<circle cx="${x}" cy="${y - 36}" r="2.5" fill="#e84a3f"/>`; })()
    + (() => { const [x, y] = P(6.6, 2.2, 34); return `<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="#e8eef5" transform="rotate(-25 ${x} ${y})"/><ellipse cx="${x + 1}" cy="${y + 1}" rx="6" ry="3.6" fill="#c9d3df" transform="rotate(-25 ${x} ${y})"/>`; })()},
  {id:'skin3', lv:17, skin:'neon'},
  {id:'wheel', lv:18, name:'Ferris wheel', note:'The best view of your city.', at:[0, 6.4, 1.6, 1.6], draw:() => {
    const [x, y] = P(.8, 7.2), cy = y - 58, r = 44;
    let s = poly([[x - 26, y], [x - 4, cy], [x - 1, cy], [x - 20, y]], '#3a4660') + poly([[x + 26, y], [x + 4, cy], [x + 1, cy], [x + 20, y]], dk('#3a4660'));
    const g = ['#e84a3f', '#ffcf4d', '#3d74c2', '#2f9e5b', '#ff8a3d', '#e84a3f', '#ffcf4d', '#3d74c2', '#2f9e5b', '#ff8a3d'];
    const v = [...Array(10)].map((_, k) => [x + r * Math.cos(k * Math.PI / 5), cy + r * Math.sin(k * Math.PI / 5)]);
    s += v.map(p => `<line x1="${x}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="#c9d3df" stroke-width="1.4"/>`).join('');
    s += `<polygon points="${pts(v)}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += v.map((p, k) => poly([[p[0] - 4, p[1] + 1], [p[0] + 4, p[1] + 1], [p[0] + 3, p[1] + 8], [p[0] - 3, p[1] + 8]], g[k])).join('');
    return s + `<circle cx="${x}" cy="${cy}" r="4" fill="#ffcf4d"/>`; }},
  {id:'char4', lv:19, char:'neon'},
  {id:'tower1', lv:20, name:'Skyscraper', note:'Your sponsors move in. Your shirt gets an upgrade.', shirt:2, at:[6, 0, 1, 1.4], draw:() =>
    box(6.15, .1, .75, 1.2, 150, '#4aa3d8') + wins(6.15, .1, .75, 1.2, 0, 150, 14, '#d6f1ff', 1.6) + box(6.3, .3, .45, .8, 14, '#2f6db5', 150)},
  {id:'skin4', lv:21, skin:'gold'},
  {id:'tower2', lv:22, name:'Second tower', note:'Your skyline grows.', at:[7, 0, 1, 1.4], draw:() =>
    box(7.15, .1, .75, 1.2, 112, '#e8eef5') + wins(7.15, .1, .75, 1.2, 0, 112, 10, '#3d74c2', 1.6) + pyr(7.15, .1, .75, 1.2, 112, 22, '#2f6db5')},
  {id:'fanzone', lv:23, name:'Fan zone', note:'A big screen for everyone who could not get a ticket.', at:[2, 6.4, 1, 1.6], draw:() =>
    pyr(2.1, 7.05, .8, .8, 0, 22, '#e84a3f') + pyr(2.15, 6.5, .6, .5, 0, 16, '#ffcf4d')
    + (() => { const [x, y] = P(2.95, 7.3); return poly([[x - 1, y], [x + 1, y], [x + 1, y - 30], [x - 1, y - 30]], '#3a4660') + poly([[x - 26, y - 56], [x + 2, y - 70], [x + 2, y - 32], [x - 26, y - 18]], '#1d2433') + poly([[x - 23, y - 52], [x - 1, y - 63], [x - 1, y - 36], [x - 23, y - 24]], '#3d74c2') + board(x - 12, y - 44, 6); })()},
  {id:'billboards', lv:24, name:'Billboards with your name', note:'Your face, all over town.', billboard:true},
  {id:'char5', lv:25, char:'maestro'},
  {id:'arena1', lv:26, name:'Arena construction', note:'Work starts on the Championship Palace.', arena:1},
  {id:'skin5', lv:27, skin:'royal', arena:2, name:'Arena walls'},
  {id:'arena3', lv:28, name:'Arena dome', note:'The dome goes on.', arena:3},
  {id:'arena4', lv:29, name:'Red carpet and crowds', note:'The fans are queueing already.', arena:4},
  {id:'palace', lv:30, name:'The Championship Palace', note:'It opens with the World Final. Your walk-on awaits.', arena:5}
];

function palace(stage, champ, name) {
  if (!stage) return {key: 3, svg: poly([P(.2, .2), P(2.8, .2), P(2.8, 2.8), P(.2, 2.8)], '#c9b48a') + [0.4, 1.2, 2, 2.6].map(k => person(k, 2.75, '#ff8a3d', 7)).slice(0, 0).join('')
      + fence() + sign('Arena site', 'Level 26')};
  let s = poly([P(.1, .1), P(2.9, .1), P(2.9, 2.9), P(.1, 2.9)], '#d8d2c4');
  if (stage === 1) return {key: 3, svg: s + box(.3, .3, 2.4, 2.4, 6, '#b8b2a5') + crane(2.5, .4) + fence()};
  const wall = '#f3efe6';
  const h = stage === 2 ? 34 : 52;
  s += box(.3, .3, 2.4, 2.4, h, wall) + wins(.3, .3, 2.4, 2.4, 6, h - 4, stage === 2 ? 1 : 2, '#bcd3e8', 2.2);
  if (stage === 2) return {key: 3, svg: s + scaffold() + crane(2.5, .4)};
  // dome: faceted octagonal cone on a drum
  s += box(.55, .55, 1.9, 1.9, 10, '#e2dccd', h);
  const c = [1.5, 1.5], z = h + 10, apexZ = h + 62;
  const ring = [...Array(8)].map((_, k) => { const a = Math.PI / 4 * k + Math.PI / 8; return [c[0] + .95 * Math.cos(a), c[1] + .95 * Math.sin(a)]; });
  const ap = P(c[0], c[1], apexZ);
  const dome = champ ? '#e8b931' : '#d5523f';
  [5, 6, 7, 4, 0, 3, 1, 2].forEach(k => {
    const a = ring[k], b = ring[(k + 1) % 8], mid = Math.PI / 4 * k + Math.PI / 4;
    const lit = Math.cos(mid - Math.PI * .9);
    s += poly([P(a[0], a[1], z), P(b[0], b[1], z), ap], lit > .3 ? lt(dome, .25) : lit < -.3 ? dk(dome, .25) : dome);
  });
  s += `<circle cx="${ap[0]}" cy="${ap[1] - 4}" r="4" fill="#ffcf4d"/>`;
  if (stage >= 4) {   // entrance, carpet, crowd
    s += box(1.1, 2.7, .8, .25, 22, '#d5523f') + signL(1.12, 2.96, 14, 'World Final', '#ffffff', 6.5);
    s += poly([P(1.3, 2.95), P(1.7, 2.95), P(1.7, 3.95), P(1.3, 3.95)], '#d93a3a');
    const cc = ['#e84a3f', '#ffcf4d', '#3d74c2', '#2f9e5b', '#ff8a3d', '#ffffff'];
    for (let k = 0; k < 14; k++) s += person(.4 + (k % 7) * .13, 3.05 + Math.floor(k / 7) * .3, cc[k % 6], 7) + person(1.85 + (k % 7) * .14, 3.05 + Math.floor(k / 7) * .3, cc[(k + 3) % 6], 7);
  }
  if (stage >= 5) {   // big screen and banners
    const [x, y] = P(.3, 2.7, h + 6);
    s += poly([[x + 4, y - 6], [x + 52, y + 18], [x + 52, y - 18], [x + 4, y - 42]], '#1d2433') + poly([[x + 8, y - 9], [x + 48, y + 11], [x + 48, y - 15], [x + 8, y - 36]], champ ? '#e8b931' : '#3d74c2')
      + `<text transform="matrix(.894 .447 0 1 ${x + 12} ${y - 16})" font-size="9" fill="#ffffff" class="sg">${esc(champ ? 'Champion' : (name || 'You'))}</text>`;
  }
  return {key: 3, svg: s};
  function scaffold() { let t = ''; for (let k = 0; k <= 4; k++) { const [x, y] = P(.3 + k * .6, 2.75, 0); t += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 48}" stroke="#c98a3d" stroke-width="1.4"/>`; } const a = P(.3, 2.75, 40), b = P(2.7, 2.75, 40); return t + `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#c98a3d" stroke-width="1.6"/>`; }
}
function crane(i, j) {
  const [x, y] = P(i, j);
  return box(i - .08, j - .08, .16, .16, 120, '#ffc23a') + poly([[x - 60, y - 118], [x + 30, y - 124], [x + 30, y - 120], [x - 60, y - 114]], '#ffc23a')
    + `<line x1="${x - 50}" y1="${y - 116}" x2="${x - 50}" y2="${y - 70}" stroke="#3a4660" stroke-width="1"/>` + box(i - .15, j - .15, .3, .3, 6, '#3a4660', 118);
}
function fence() { let t = ''; for (let k = 0; k <= 12; k++) { const a = P(.2 + k * .217, 2.85, 0); t += `<line x1="${a[0]}" y1="${a[1]}" x2="${a[0]}" y2="${a[1] - 9}" stroke="#ff8a3d" stroke-width="1.4"/>`; } const a = P(.2, 2.85, 6), b = P(2.8, 2.85, 6); return t + `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#ffffff" stroke-width="1.6"/>`; }
function sign(t1, t2) { const [x, y] = P(1.5, 1.5); return poly([[x - 1, y], [x + 1, y], [x + 1, y - 16], [x - 1, y - 16]], '#7a5133') + poly([[x - 26, y - 40], [x + 26, y - 40], [x + 26, y - 16], [x - 26, y - 16]], '#ffffff') + `<text x="${x}" y="${y - 30}" font-size="9" fill="#1d2433" class="sg" text-anchor="middle">${t1}</text><text x="${x}" y="${y - 20}" font-size="7.5" fill="#e0533f" class="sg" text-anchor="middle">${t2}</text>`; }

const DECOR = [  // trees and lamps from level 2, placed off roads and plots
  ['pine', 7.6, 4.5], ['pine', 5.5, 5.6], ['oak', 2.4, 5.2], ['pine', .5, 7.7], ['oak', 7.6, 2.6], ['pine', 4.3, 2.6], ['oak', 2.6, 7.7], ['pine', 7.7, 7.85], ['oak', 4.2, 7.85]
];
const LAMPS = [[2.9, 3.9], [4.1, 2.9], [4.1, 5.5], [2.9, 6.5], [6.5, 2.9], [2.9, 1.5], [6.5, 4.1], [1.5, 4.1]];
const CARS = [[3.15, 5.2, '#e84a3f', 0], [3.55, 1.4, '#ffcf4d', 0], [5.2, 3.15, '#3d74c2', 1], [1.2, 3.55, '#ffffff', 1], [3.15, 7, '#2f9e5b', 0], [6.8, 3.55, '#ff8a3d', 1]];

function citySVG(level, opts = {}) {
  const lv = Math.min(30, level || 1), rnd = k => ((Math.sin(k * 127.1) * 43758.5453) % 1 + 1) % 1;
  let g = '';
  // island slab
  g += poly([P(0, 8, 0), P(8, 8, 0), P(8, 8, -16), P(0, 8, -16)], '#6fbf5a') + poly([P(8, 0, 0), P(8, 8, 0), P(8, 8, -16), P(8, 0, -16)], '#58a548');
  g += poly([P(0, 8, -16), P(8, 8, -16), P(4, 8, -64)], '#9a6a45') + poly([P(8, 0, -16), P(8, 8, -16), P(8, 4, -60)], '#7d5436');
  g += poly([P(0, 8, -16), P(4, 8, -64), P(1.5, 8, -40)], '#b07d52') + poly([P(8, 8, -16), P(8, 4, -60), P(4, 8, -64)], '#6a462c');
  // tiles
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const r = ROAD(i, j), sh = rnd(i * 9 + j);
    g += poly([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], r ? (sh > .5 ? '#5d6678' : '#596274') : mix('#7ccc63', sh > .5 ? '#9bd86f' : '#68b957', .45));
  }
  for (let k = 0; k < 8; k++) if (k !== 3) {
    g += poly([P(k + .3, 3.48), P(k + .7, 3.48), P(k + .7, 3.52), P(k + .3, 3.52)], '#f4f1e6') + poly([P(3.48, k + .3), P(3.52, k + .3), P(3.52, k + .7), P(3.48, k + .7)], '#f4f1e6');
  }
  const items = [];
  const add = (key, svg) => items.push({key, svg});
  B.forEach(b => { if (b.at && lv >= b.lv) add(b.at[0] + b.at[2] / 2 + b.at[1] + b.at[3] / 2, b.draw()); });
  const nxt = B.find(b => b.at && b.lv > lv);
  if (nxt && !opts.clean) {   // construction site for the next building
    const [i, j, w, d] = nxt.at, [x, y] = P(i + w / 2, j + d / 2);
    add(i + w / 2 + j + d / 2, poly([P(i + .15, j + .15), P(i + w - .15, j + .15), P(i + w - .15, j + d - .15), P(i + .15, j + d - .15)], '#d9c79c')
      + `<polygon points="${pts([P(i + .15, j + .15), P(i + w - .15, j + .15), P(i + w - .15, j + d - .15), P(i + .15, j + d - .15)])}" fill="none" stroke="#ff8a3d" stroke-width="1.5" stroke-dasharray="4 3"/>`
      + poly([[x - .8, y], [x + .8, y], [x + .8, y - 20], [x - .8, y - 20]], '#3a4660') + poly([[x + .8, y - 20], [x + 20, y - 26], [x + 20, y - 14], [x + .8, y - 8]], '#ff8a3d')
      + `<text transform="matrix(1 -.3 0 1 ${x + 4} ${y - 13})" font-size="7.5" fill="#ffffff" class="sg">Lv ${nxt.lv}</text>`);
  }
  const ar = lv >= 30 ? 5 : lv >= 29 ? 4 : lv >= 28 ? 3 : lv >= 27 ? 2 : lv >= 26 ? 1 : 0;
  const pal = palace(ar, opts.champ, opts.name); add(pal.key, pal.svg);
  if (lv >= 2) {
    DECOR.forEach(([t, i, j]) => add(i + j, t === 'pine' ? pine(i, j, .9) : oak(i, j, .9)));
    LAMPS.forEach(([i, j]) => add(i + j, lamp(i, j)));
  }
  if (lv >= 9) CARS.slice(0, Math.min(6, 2 + Math.floor((lv - 9) / 4))).forEach(([i, j, c, a]) => add(i + j, car(i, j, c, a)));
  if (lv >= 3) { const cc = ['#e84a3f', '#3d74c2', '#ffcf4d', '#2f9e5b', '#ffffff']; for (let k = 0; k < Math.min(18, Math.floor(lv / 2)); k++) { const i = 4.2 + rnd(k) * 3.6, j = 3.1 + rnd(k + 50) * .8; add(i + j, person(i, j, cc[k % 5])); } }
  if (lv >= 24) {   // billboards on the towers
    const [x, y] = P(6.15, 1.3, 120);
    add(7.5, poly([[x - 2, y - 18], [x + 22, y - 6], [x + 22, y + 14], [x - 2, y + 2]], '#ffcf4d') + `<text transform="matrix(.894 .447 0 1 ${x + 1} ${y - 2})" font-size="7" fill="#1d2433" class="sg">${esc((opts.name || 'You').slice(0, 8))}</text>`);
  }
  if (lv >= 30) {   // searchlights over the palace
    const [x, y] = P(1.5, 1.5, 80);
    g += `<polygon points="${x - 20},${y} ${x - 120},${y - 260} ${x - 70},${y - 270}" fill="rgba(255,240,180,.22)"/><polygon points="${x + 20},${y} ${x + 120},${y - 260} ${x + 70},${y - 270}" fill="rgba(255,240,180,.22)"/>`;
  }
  items.sort((a, b) => a.key - b.key);
  const shadows = '';
  let fw = '';
  if (opts.champ) {   // gold bursts over the champion's city
    [[-120, -150, '#ffcf4d'], [130, -170, '#ff8a3d'], [10, -190, '#ffffff']].forEach(([x, y, c]) => {
      fw += [...Array(10)].map((_, k) => { const a = k * Math.PI / 5; return `<line x1="${x + 6 * Math.cos(a)}" y1="${y + 6 * Math.sin(a)}" x2="${x + 24 * Math.cos(a)}" y2="${y + 24 * Math.sin(a)}" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`; }).join('');
    });
  }
  return `<svg class="citysvg" viewBox="-300 -230 600 560" role="img" aria-label="Your city at level ${lv}">${clouds()}<g>${g}${shadows}${items.map(x => x.svg).join('')}</g>${fw}</svg>`;
}
function clouds() {
  const cl = (x, y, s) => { const a = [[x - 30 * s, y], [x - 14 * s, y - 14 * s], [x + 4 * s, y - 20 * s], [x + 24 * s, y - 10 * s], [x + 34 * s, y]];
    return poly([a[0], a[1], [x, y]], '#ffffff') + poly([a[1], a[2], [x, y]], '#f4fbff') + poly([a[2], a[3], [x, y]], '#e6f4fb') + poly([a[3], a[4], [x, y]], '#d9eef8'); };
  return `<g opacity=".95">${cl(-210, -150, 1.2)}${cl(190, -110, 1)}${cl(-60, -195, .8)}${cl(250, 230, .9)}${cl(-250, 200, .7)}</g>`;
}
// one building on its own, for reward cards
function buildingSVG(b) {
  if (b.arena) return `<svg viewBox="-110 -150 220 190" class="thumb">${palace(b.arena, false, '').svg}</svg>`;
  if (!b.at) return '';
  const [i, j, w, d] = b.at, c = P(i + w / 2, j + d / 2);
  return `<svg viewBox="${c[0] - 80} ${c[1] - 110} 160 140" class="thumb">${b.draw()}</svg>`;
}

/* ---------- characters ---------- */
const TONES = ['#f6d0b1', '#e3aa80', '#b97a52', '#7b4b2f'];
const CHARS = {
  rookie:  {name:'Rookie',   starter:true, shirt:'#26b3a3', pants:'#2b3550', hair:'#5a3a22', style:'short', hood:true, note:'Fresh hoodie, fresh arm.'},
  grafter: {name:'Grafter',  starter:true, shirt:'#ff7a3d', pants:'#3a3f4a', hair:'#2b2b2b', style:'beanie', hat:'#2f4f86', note:'Practises until the board gives up.'},
  ace:     {name:'Ace',      starter:true, shirt:'#ffcf3d', pants:'#24324d', hair:'#1b1b1b', style:'curly', note:'Cool head on the big doubles.'},
  legend:  {name:'Pub legend', lv:4, shirt:'#f4f1e6', vest:'#7a3b2e', pants:'#3a3f4a', hair:'#8a6a4a', style:'cap', hat:'#6b6b6b', tash:true, note:'Knows every checkout by heart.'},
  prof:    {name:'The Professor', lv:8, shirt:'#9b7a52', pants:'#4a3f35', hair:'#c9c9c9', style:'bald', glasses:true, note:'Calculates the angle of every dart.'},
  viking:  {name:'The Viking', lv:15, shirt:'#3c6db0', pants:'#4a3a2a', hair:'#d9822b', style:'helmet', beard:true, note:'Arrives by longship, leaves with the trophy.'},
  neon:    {name:'Neon', lv:19, shirt:'#ff3e9a', trim:'#3ee48a', pants:'#1d2433', hair:'#ffe066', style:'spiky', shades:true, note:'Loudest shirt on the tour.'},
  maestro: {name:'The Maestro', lv:25, shirt:'#1d2433', inner:'#ffffff', bow:'#e0533f', pants:'#1d2433', hair:'#1b1b1b', style:'slick', note:'Plays darts like a symphony.'}
};
function avatar(id, o = {}) {
  const c = CHARS[id] || CHARS.rookie, sk = TONES[o.tone ?? 0] || TONES[0], tier = o.tier || 0, sil = o.locked;
  const F = col => sil ? '#2a3a5c' : col;
  const shirt = c.shirt, sL = lt(shirt, .12), sD = dk(shirt, .2);
  let s = `<ellipse cx="60" cy="152" rx="30" ry="6" fill="rgba(0,0,0,.18)"/>`;
  // legs
  s += poly([[44, 104], [59, 104], [57, 148], [45, 148]], F(lt(c.pants, .08))) + poly([[61, 104], [76, 104], [75, 148], [63, 148]], F(dk(c.pants, .15)));
  s += poly([[42, 146], [58, 146], [59, 152], [40, 152]], F('#1d2433')) + poly([[62, 146], [78, 146], [80, 152], [61, 152]], F('#1d2433'));
  // hood behind the head
  if (c.hood) s += poly([[40, 58], [60, 50], [80, 58], [76, 70], [44, 70]], F(dk(shirt, .1)));
  // torso
  s += poly([[38, 62], [60, 58], [60, 108], [42, 108]], F(sL)) + poly([[60, 58], [82, 62], [78, 108], [60, 108]], F(sD));
  if (c.vest) s += poly([[45, 66], [57, 70], [58, 108], [44, 108]], F(c.vest)) + poly([[63, 70], [75, 66], [76, 108], [62, 108]], F(dk(c.vest)));
  if (c.inner) s += poly([[54, 60], [66, 60], [62, 90], [58, 90]], F(c.inner)) + poly([[55, 64], [60, 67], [55, 70]], F(c.bow)) + poly([[65, 64], [60, 67], [65, 70]], F(dk(c.bow)));
  if (c.trim) s += poly([[42, 80], [60, 72], [60, 78], [42, 86]], F(c.trim)) + poly([[60, 72], [80, 80], [79, 86], [60, 78]], F(dk(c.trim)));
  if (tier >= 1) s += poly([[40, 92], [60, 86], [60, 91], [41, 97]], F('#ffffff')) + poly([[60, 86], [80, 92], [79, 97], [60, 91]], F('#e6e6e6')) + poly([[39, 74], [60, 68], [60, 72], [39.5, 78]], F(tier >= 3 ? '#ffcf3d' : '#1d2433'));
  if (tier >= 2) s += poly([[64, 70], [74, 72], [73, 80], [63, 78]], F('#ffcf3d')) + poly([[44, 60], [60, 58], [76, 60], [60, 64]], F('#ffcf3d'));
  // left arm down
  s += poly([[38, 62], [44, 64], [40, 96], [32, 94]], F(sL)) + poly([[32, 94], [40, 96], [39, 103], [32, 102]], F(sk));
  // right arm raised with a dart
  s += poly([[82, 62], [88, 66], [92, 44], [86, 40]], F(sD)) + poly([[86, 40], [92, 44], [96, 28], [91, 26]], F(sk));
  const dart = tier >= 2 ? '#ffcf3d' : tier >= 1 ? '#1d2433' : '#c9d3df';
  s += `<line x1="94" y1="27" x2="102" y2="12" stroke="${F(dart)}" stroke-width="3" stroke-linecap="round"/>` + poly([[100, 15], [108, 9], [104, 7]], F('#e84a3f')) + poly([[100, 15], [106, 15], [104, 7]], F(dk('#e84a3f')));
  // neck and head (faceted)
  s += poly([[55, 52], [65, 52], [64, 60], [56, 60]], F(dk(sk, .12)));
  const H = [[60, 18], [74, 24], [77, 38], [70, 52], [60, 56], [50, 52], [43, 38], [46, 24]];
  const hs = [lt(sk, .14), sk, dk(sk, .1), dk(sk, .18), dk(sk, .12), sk, lt(sk, .08), lt(sk, .18)];
  s += H.map((p, k) => poly([[60, 36], p, H[(k + 1) % 8]], F(hs[k]))).join('');
  if (!sil) {
    s += c.shades ? poly([[47, 34], [73, 34], [72, 40], [62, 40], [60, 37], [58, 40], [48, 40]], '#1d2433')
      : `<rect x="51" y="34" width="4" height="4.6" fill="#1d2433"/><rect x="65" y="34" width="4" height="4.6" fill="#1d2433"/>`;
    if (c.glasses) s += `<rect x="48.5" y="32" width="9" height="8" fill="none" stroke="#1d2433" stroke-width="1.6"/><rect x="62.5" y="32" width="9" height="8" fill="none" stroke="#1d2433" stroke-width="1.6"/><line x1="57.5" y1="35" x2="62.5" y2="35" stroke="#1d2433" stroke-width="1.6"/>`;
    s += poly([[60, 38], [63, 44], [59, 45]], dk(sk, .2));
    s += c.tash ? poly([[52, 47], [60, 45], [68, 47], [64, 49], [56, 49]], c.hair) : `<line x1="56" y1="49" x2="64" y2="49" stroke="${dk(sk, .35)}" stroke-width="1.6" stroke-linecap="round"/>`;
    if (c.beard) s += poly([[45, 40], [50, 48], [60, 50], [70, 48], [75, 40], [74, 52], [60, 64], [46, 52]], c.hair) + poly([[60, 50], [70, 48], [75, 40], [74, 52], [60, 64]], dk(c.hair, .15));
  }
  // hair and hats
  const hr = F(c.hair), hd = F(dk(c.hair, .2));
  const style = {
    short: () => poly([[45, 26], [60, 16], [75, 25], [72, 30], [60, 24], [48, 30]], hr) + poly([[60, 16], [75, 25], [72, 30], [60, 24]], hd),
    beanie: () => poly([[43, 30], [46, 18], [60, 11], [74, 18], [77, 30]], F(c.hat)) + poly([[60, 11], [74, 18], [77, 30], [60, 30]], F(dk(c.hat))) + poly([[42, 28], [78, 28], [78, 33], [42, 33]], F(lt(c.hat, .2))),
    curly: () => [[46, 26], [53, 18], [61, 15], [69, 18], [75, 26], [50, 22], [66, 21]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${k % 2 ? hd : hr}"/>`).join(''),
    cap: () => poly([[44, 28], [48, 18], [62, 15], [74, 20], [76, 28]], F(c.hat)) + poly([[40, 28], [70, 27], [62, 32], [42, 32]], F(dk(c.hat, .25))),
    bald: () => poly([[43, 36], [45, 26], [49, 28], [47, 38]], hr) + poly([[77, 36], [75, 26], [71, 28], [73, 38]], hd),
    helmet: () => poly([[44, 30], [47, 18], [60, 12], [73, 18], [76, 30]], F('#9aa6b5')) + poly([[60, 12], [73, 18], [76, 30], [60, 30]], F('#7d8898')) + poly([[44, 22], [34, 8], [40, 24]], F('#f4f1e6')) + poly([[76, 22], [86, 8], [80, 24]], F('#ded8c8')),
    spiky: () => poly([[44, 28], [46, 12], [52, 22], [56, 8], [62, 20], [68, 8], [70, 22], [76, 14], [76, 28]], hr),
    slick: () => poly([[44, 30], [46, 20], [58, 14], [72, 18], [76, 28], [70, 24], [52, 24]], hr) + poly([[58, 14], [72, 18], [76, 28], [70, 24]], hd)
  }[c.style]?.() || '';
  s += style;
  if (tier >= 3 && !sil) s += poly([[24, 120], [36, 120], [34, 134], [26, 134]], '#ffcf3d') + poly([[28, 134], [32, 134], [33, 142], [27, 142]], '#e0a92a') + poly([[24, 142], [36, 142], [36, 146], [24, 146]], '#c98a1d');
  return `<svg viewBox="0 0 120 160" class="${o.cls || 'av'}" aria-hidden="true">${s}</svg>`;
}
function headSVG(id, tone, cls = 'hd') {
  return avatar(id, {tone, cls}).replace('viewBox="0 0 120 160"', 'viewBox="34 4 52 56"');
}

/* ---------- board skins ---------- */
const SKINS = {
  classic:  {name:'Classic', c:['#16110f', '#ecdfc3', '#d93a3a', '#1f8a4c'], ring:'#141414', num:'#ffffff'},
  midnight: {name:'Midnight', lv:11, c:['#0f1a2c', '#3b4f73', '#e84a3f', '#3d74c2'], ring:'#0a1220', num:'#bfe0ff'},
  ice:      {name:'Ice', lv:13, c:['#cfe7f5', '#ffffff', '#3d74c2', '#5fc1ee'], ring:'#1d3a5c', num:'#ffffff'},
  neon:     {name:'Neon', lv:17, c:['#1a1a2e', '#2b2b45', '#ff3e9a', '#3ee48a'], ring:'#0e0e1c', num:'#ffe066'},
  gold:     {name:'Gold', lv:21, c:['#2b2116', '#f1dfb2', '#b9862f', '#e8b931'], ring:'#1d160e', num:'#ffcf3d'},
  royal:    {name:'Royal', lv:27, c:['#1d2433', '#f4f1e6', '#7a1f3d', '#1f5e86'], ring:'#121826', num:'#ffcf3d'}
};

/* ---------- rivals on the tour ---------- */
const RIVALS = [
  {id:'sam',   lv:1,  name:'Sunday Sam',     char:'grafter', tone:1, skill:.06, xp:150,  line:'Plays once a week and still beats his mates.'},
  {id:'barry', lv:3,  name:'Barry "Barrel"', char:'legend',  tone:0, skill:.11, xp:250,  line:'The Treble pub champion three years running.'},
  {id:'jo',    lv:6,  name:'Jo "Lightning"', char:'ace',     tone:2, skill:.16, xp:400,  line:'Throws fast. Really fast.'},
  {id:'viktor',lv:10, name:'Viktor "Hammer"', char:'viking', tone:0, skill:.21, xp:600,  line:'League top scorer. Loves a big treble.'},
  {id:'mia',   lv:14, name:'Mia "Arrow"',    char:'rookie',  tone:3, skill:.26, xp:800,  line:'Academy graduate with a deadly double 16.'},
  {id:'rui',   lv:18, name:'Rui "Ice"',      char:'prof',    tone:1, skill:.31, xp:1000, line:'Never smiles, never misses.'},
  {id:'theo',  lv:22, name:'Theo "Maximum"', char:'neon',    tone:2, skill:.36, xp:1300, line:'Collects 180s like stamps.'},
  {id:'lena',  lv:26, name:'Lena "Machine"', char:'maestro', tone:0, skill:.41, xp:1600, line:'Averages more than your phone battery.'},
  {id:'crown', lv:30, name:'Duke "The Crown"', char:'maestro', tone:3, skill:.46, xp:3000, final:true, line:'The reigning world champion. This is the World Final.'}
];
const BOTS = [{id:'b1', name:'Bot (easy)', skill:.06, char:'grafter'}, {id:'b2', name:'Bot (medium)', skill:.18, char:'ace'}, {id:'b3', name:'Bot (hard)', skill:.32, char:'prof'}];

/* ---------- levels and XP ---------- */
const MAXL = 30;
const need = L => 250 + 90 * (L - 1);
const total = L => { let t = 0; for (let k = 1; k < L; k++) t += need(k); return t; };
function lvOf(xp) { let L = 1; while (L < MAXL && xp >= total(L + 1)) L++; return L; }
const TITLES = [[30, 'World finalist'], [25, 'Contender'], [20, 'Tour pro'], [15, 'County player'], [10, 'League player'], [5, 'Pub player'], [1, 'Garage thrower']];
const title = p => p.champ ? 'World champion' : TITLES.find(([l]) => lvOf(p.xp) >= l)[1];
const tierOf = p => p.champ ? 3 : lvOf(p.xp) >= 20 ? 2 : lvOf(p.xp) >= 10 ? 1 : 0;

const ACH = [
  {id:'ton', name:'Ton up', note:'Score 100 or more in one turn', xp:50},
  {id:'ton40', name:'Ton-forty', note:'Score 140 or more in one turn', xp:100},
  {id:'max', name:'Maximum', note:'Throw a 180', xp:300},
  {id:'bigfin', name:'Big finish', note:'Check out on 100 or more', xp:200},
  {id:'nine', name:'Nine marks', note:'Nine cricket marks in one turn', xp:200},
  {id:'clock', name:'Round the clock', note:'Finish Around the Clock', xp:100},
  {id:'bob', name:'Doubles master', note:'Finish Bob\'s 27 on 100 or more', xp:150},
  {id:'g25', name:'Regular', note:'Play 25 games', xp:250},
  {id:'w10', name:'Winner', note:'Win 10 games', xp:250},
  {id:'d1000', name:'A thousand darts', note:'Throw 1,000 darts', xp:300}
];

/* ---------- profiles ---------- */
let profiles = ls.get('profiles', []), active = ls.get('active', null);
const saveP = () => { ls.set('profiles', profiles); ls.set('active', active); };
const prof = id => profiles.find(p => p.id === id);
const me = () => prof(active) || profiles[0] || null;
function newProfile(name, char, tone) {
  const p = {id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, char, tone, xp: 0, skin: 'classic', champ: false, beat: [], ach: [], day: '',
    st: {games:0, wins:0, darts:0, x01p:0, x01d:0, t180:0, tons:0, best:0, hi:0}};
  profiles.push(p); active = p.id; saveP(); return p;
}
const unlockedChar = (p, id) => CHARS[id].starter || lvOf(p.xp) >= CHARS[id].lv;
const unlockedSkin = (p, id) => !SKINS[id].lv || lvOf(p.xp) >= SKINS[id].lv;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/* ---------- rewards after a game ---------- */
function award(S) {
  if (!S || !S.over || S.rewarded) return [];
  S.rewarded = true; D()?.save?.();
  const out = [], scoreGame = ['x01', 'countup', 'shanghai'].includes(S.game), solo = S.players.filter(q => !q.bot).length === 1 && S.players.length === 1;
  S.players.forEach((q, idx) => {
    const p = q.pid && prof(q.pid); if (!p) return;
    const before = lvOf(p.xp), lines = [], A = (t, x) => { if (x > 0) lines.push([t, Math.round(x)]); };
    const log = q.log || [], darts = log.flatMap(t => t.d), won = S.winners.length === 1 && S.winners[0] === idx;
    A(solo ? 'Training session' : 'Game played', solo ? 60 : 40);
    if (won && S.players.length > 1) A('Win', 100);
    if (scoreGame) A('Scoring', log.reduce((a, t) => a + Math.floor((t.bust ? 0 : t.t) / 10), 0));
    const t100 = log.filter(t => !t.bust && t.t >= 100 && t.t < 140).length, t140 = log.filter(t => !t.bust && t.t >= 140 && t.t < 180).length, t180 = log.filter(t => !t.bust && t.t === 180).length;
    if (scoreGame) { A(`Tons ×${t100}`, t100 * 20); A(`Ton-forties ×${t140}`, t140 * 40); A(`180s ×${t180}`, t180 * 120); }
    const dbl = darts.filter(d => d.mult === 2).length, tre = darts.filter(d => d.mult === 3).length;
    A(`Doubles ×${dbl}`, dbl * 4); A(`Trebles ×${tre}`, tre * 2);
    const cos = log.filter(t => t.co).map(t => t.t);
    if (S.game === 'x01') A('Checkouts', cos.reduce((a, b) => a + b, 0));
    let nine = false;
    if (S.game === 'cricket') {
      const mk = log.map(t => t.d.filter(d => [15, 16, 17, 18, 19, 20, 25].includes(d.seg)).reduce((a, d) => a + d.mult, 0));
      A('Big cricket turns', mk.filter(m => m >= 5).length * 15 + mk.filter(m => m >= 9).length * 80); nine = mk.some(m => m >= 9);
    }
    if (S.game === 'atc' && won) A('Clock completed', 60);
    if (S.game === 'bobs') A('Bob\'s 27 score', Math.max(0, q.score / 4));
    const rv = S.rival && RIVALS.find(r => r.id === S.rival);
    if (rv && won) { A(`Beat ${rv.name}`, rv.xp); if (!p.beat.includes(rv.id)) p.beat.push(rv.id); if (rv.final) p.champ = true; }
    if (p.day !== today()) { A('First game today', 100); p.day = today(); }
    // stats
    const st = p.st; st.games++; if (won) st.wins++; st.darts += darts.length;
    if (S.game === 'x01') { st.x01p += log.reduce((a, t) => a + (t.bust ? 0 : t.t), 0); st.x01d += darts.length; }
    st.t180 += t180; st.tons += t100 + t140 + t180; st.best = Math.max(st.best, ...cos, 0); st.hi = Math.max(st.hi, ...log.map(t => t.bust ? 0 : t.t), 0);
    // milestones
    const hit = {ton: st.tons > 0, ton40: t140 + t180 > 0 || p.ach.includes('ton40'), max: st.t180 > 0, bigfin: st.best >= 100, nine, clock: S.game === 'atc' && won,
      bob: S.game === 'bobs' && q.score >= 100 && !q.out, g25: st.games >= 25, w10: st.wins >= 10, d1000: st.darts >= 1000};
    const newAch = ACH.filter(a => hit[a.id] && !p.ach.includes(a.id));
    newAch.forEach(a => { p.ach.push(a.id); A(`Milestone: ${a.name}`, a.xp); });
    const gain = lines.reduce((a, l) => a + l[1], 0), from = p.xp;
    p.xp += gain;
    const after = lvOf(p.xp);
    const unlocks = B.filter(b => b.lv > before && b.lv <= after);
    out.push({p, lines, gain, from, before, after, unlocks, champNow: !!(rv && rv.final && won)});
  });
  saveP();
  return out;
}
function unlockCard(b, p) {
  if (b.char) return `<div class="unl"><div class="uv">${avatar(b.char, {tone: p.tone})}</div><div><b>New character</b><span>${esc(CHARS[b.char].name)}</span></div></div>`;
  if (b.skin) return `<div class="unl"><div class="uv">${skinDot(b.skin)}</div><div><b>New board skin</b><span>${esc(SKINS[b.skin].name)}${b.arena ? ', and the arena walls go up' : ''}</span></div></div>`;
  return `<div class="unl"><div class="uv">${buildingSVG(b) || cityMini(b.lv)}</div><div><b>${b.shirt ? 'New building and shirt' : 'New in your city'}</b><span>${esc(b.name)}</span></div></div>`;
}
const cityMini = lv => citySVG(lv, {clean: true}).replace('class="citysvg"', 'class="thumb"');
function skinDot(id) {
  const c = SKINS[id].c, r = [40, 32, 26, 16, 10, 4];
  return `<svg viewBox="-44 -44 88 88" class="thumb"><circle r="43" fill="${SKINS[id].ring}"/>` + [...Array(20)].map((_, k) => {
    const a1 = (k * 18 - 99) * Math.PI / 180, a2 = a1 + Math.PI / 10, ev = k % 2 === 0;
    const seg = (r1, r2, f) => `<path d="M${r2 * Math.cos(a1)} ${r2 * Math.sin(a1)}A${r2} ${r2} 0 0 1 ${r2 * Math.cos(a2)} ${r2 * Math.sin(a2)}L${r1 * Math.cos(a2)} ${r1 * Math.sin(a2)}A${r1} ${r1} 0 0 0 ${r1 * Math.cos(a1)} ${r1 * Math.sin(a1)}Z" fill="${f}"/>`;
    return seg(32, 36, ev ? c[2] : c[3]) + seg(16, 32, ev ? c[0] : c[1]) + seg(14, 16, ev ? c[2] : c[3]) + seg(4, 14, ev ? c[0] : c[1]);
  }).join('') + `<circle r="4" fill="${c[3]}"/><circle r="2" fill="${c[2]}"/></svg>`;
}

/* ---------- screens ---------- */
let view = 'home';
function go(v) {
  view = v; ls.set('view', v);
  ['home', 'play', 'tour', 'collect'].forEach(k => { $('v-' + k).hidden = k !== v; $('nav-' + k).classList.toggle('on', k === v); $('nav-' + k).setAttribute('aria-current', k === v ? 'page' : 'false'); });
  if (v === 'home') drawHome(); if (v === 'tour') drawTour(); if (v === 'collect') drawCollect();
  if (v === 'play' && !D().S) D().openSetup();
  scrollTo(0, 0);
}
function chip() {
  const p = me(); if (!p) return;
  $('meChip').innerHTML = `${headSVG(p.char, p.tone)}<span class="mn">${esc(p.name)}</span><span class="lvb">${lvOf(p.xp)}</span>`;
}
function xpBar(p) {
  const L = lvOf(p.xp);
  if (L >= MAXL) return `<div class="xpb"><i style="width:100%"></i></div><div class="xpt"><span>Max level</span><span>${p.xp.toLocaleString()} XP</span></div>`;
  const a = total(L), b = total(L + 1), pc = Math.max(2, (p.xp - a) / (b - a) * 100);
  return `<div class="xpb"><i style="width:${pc.toFixed(1)}%"></i></div><div class="xpt"><span>${(p.xp - a).toLocaleString()} / ${(b - a).toLocaleString()} XP</span><span>Level ${L + 1} next</span></div>`;
}
function drawHome() {
  const p = me(); if (!p) return;
  const L = lvOf(p.xp), nb = B.find(b => b.lv > L), rv = RIVALS.find(r => r.lv <= L && !p.beat.includes(r.id));
  $('city').innerHTML = citySVG(L, {name: p.name, champ: p.champ});
  $('hero').innerHTML = `<div class="heroav">${avatar(p.char, {tone: p.tone, tier: tierOf(p), cls: 'av big'})}</div>
    <div class="herotx"><span class="ttlb">${esc(title(p))}</span><h2>${esc(p.name)}</h2><div class="lvline"><span class="hex">${L}</span><span>Level ${L} of ${MAXL}</span></div>${xpBar(p)}</div>`;
  $('nextUp').innerHTML = nb ? `<div class="nxv">${nb.char ? avatar(nb.char, {tone: p.tone, locked: true}) : nb.skin ? skinDot(nb.skin) : buildingSVG(nb) || cityMini(nb.lv)}</div>
    <div><span class="lab">Unlocks at level ${nb.lv}</span><b>${esc(nb.char ? CHARS[nb.char].name : nb.skin ? SKINS[nb.skin].name + ' board skin' : nb.name)}</b><span class="nt">${esc(nb.note || (nb.char ? 'A new character to play as.' : 'A new look for your dartboard.'))}</span><span class="nt"><b>${(total(nb.lv) - p.xp).toLocaleString()} XP</b> to go</span></div>`
    : `<div><b>${p.champ ? 'You are the world champion.' : 'The Championship Palace is open.'}</b><span class="nt">${p.champ ? 'Defend your title on the tour any time.' : 'Your World Final is waiting on the tour.'}</span></div>`;
  $('rivalUp').innerHTML = rv ? `<div class="rvav">${headSVG(rv.char, rv.tone, 'hd lg')}</div><div><span class="lab">${rv.final ? 'The World Final' : 'Next rival on the tour'}</span><b>${esc(rv.name)}</b><span class="nt">${esc(rv.line)}</span></div><button class="btn pri" data-rival="${rv.id}">${rv.final ? 'Walk on' : 'Challenge'}</button>`
    : `<div><span class="lab">Tour</span><b>${L >= 30 ? 'Every rival beaten' : 'All current rivals beaten'}</b><span class="nt">${L >= 30 ? 'Replay any match on the tour.' : `A new rival joins at level ${(RIVALS.find(r => r.lv > L) || {}).lv}.`}</span></div>`;
  chip();
}
function drawTour() {
  const p = me(), L = lvOf(p.xp);
  $('tourList').innerHTML = RIVALS.map(r => {
    const open = L >= r.lv, beat = p.beat.includes(r.id);
    return `<li class="rv ${open ? '' : 'lock'} ${beat ? 'beat' : ''} ${r.final ? 'fin' : ''}">
      <div class="rvav">${headSVG(r.char, r.tone, 'hd lg')}</div>
      <div class="rvt"><b>${esc(r.name)}</b><span>${esc(r.line)}</span><span class="rvm">${r.final ? 'First to 3 legs, 501' : 'First to 2 legs, 501'} · about ${Math.round(3 * (13.2 + 46.8 * r.skill))} average · +${r.xp} XP for a win</span></div>
      ${open ? `<button class="btn ${beat ? '' : 'pri'}" data-rival="${r.id}">${beat ? 'Play again' : r.final ? 'Walk on' : 'Challenge'}</button>` : `<span class="need">Level ${r.lv}</span>`}
    </li>`;
  }).join('');
}
function drawCollect() {
  const p = me(), L = lvOf(p.xp);
  $('chars').innerHTML = Object.entries(CHARS).map(([id, c]) => {
    const ok = unlockedChar(p, id), on = p.char === id;
    return `<button class="ch ${on ? 'on' : ''}" data-char="${id}" ${ok ? '' : 'disabled'} aria-pressed="${on}">${avatar(id, {tone: p.tone, tier: on ? tierOf(p) : 0, locked: !ok})}<b>${esc(c.name)}</b><span>${ok ? (on ? 'Playing as' : esc(c.note)) : 'Level ' + c.lv}</span></button>`;
  }).join('');
  $('tones').innerHTML = TONES.map((t, k) => `<button class="tone ${p.tone === k ? 'on' : ''}" data-tone="${k}" style="background:${t}" aria-label="Skin tone ${k + 1}" aria-pressed="${p.tone === k}"></button>`).join('');
  $('skins').innerHTML = Object.entries(SKINS).map(([id, s]) => {
    const ok = unlockedSkin(p, id), on = (p.skin || 'classic') === id;
    return `<button class="sk ${on ? 'on' : ''}" data-skin="${id}" ${ok ? '' : 'disabled'} aria-pressed="${on}">${skinDot(id)}<b>${esc(s.name)}</b><span>${ok ? (on ? 'In use' : 'Tap to use') : 'Level ' + s.lv}</span></button>`;
  }).join('');
  $('builds').innerHTML = B.filter(b => b.name && !b.char).map(b => `<li class="${L >= b.lv ? 'ok' : ''}"><span class="hex sm">${b.lv}</span><b>${esc(b.name)}</b><span>${L >= b.lv ? 'Built' : 'Level ' + b.lv}</span></li>`).join('');
  $('achs').innerHTML = ACH.map(a => `<li class="${p.ach.includes(a.id) ? 'ok' : ''}"><b>${esc(a.name)}</b><span>${esc(a.note)}</span><em>+${a.xp} XP</em></li>`).join('');
  const st = p.st, avg = st.x01d ? (st.x01p / st.x01d * 3).toFixed(1) : '–';
  $('stats').innerHTML = [['Games', st.games], ['Wins', st.wins], ['X01 average', avg], ['180s', st.t180], ['Best checkout', st.best || '–'], ['Highest turn', st.hi || '–'], ['Darts thrown', st.darts.toLocaleString()], ['Total XP', p.xp.toLocaleString()]]
    .map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
}

/* ---------- welcome and profiles ---------- */
let wPick = {char: 'rookie', tone: 0};
function openWelcome(first) {
  $('wTitle').textContent = first ? 'Create your player' : 'New player';
  $('wIntro').hidden = !first;
  $('wName').value = '';
  $('wCancel').hidden = first;
  drawWelcome();
  $('welcome').hidden = false;
  setTimeout(() => $('wName').focus(), 50);
}
function drawWelcome() {
  $('wChars').innerHTML = Object.entries(CHARS).filter(([, c]) => c.starter).map(([id, c]) =>
    `<button type="button" class="ch ${wPick.char === id ? 'on' : ''}" data-wchar="${id}" aria-pressed="${wPick.char === id}">${avatar(id, {tone: wPick.tone})}<b>${esc(c.name)}</b><span>${esc(c.note)}</span></button>`).join('');
  $('wTones').innerHTML = TONES.map((t, k) => `<button type="button" class="tone ${wPick.tone === k ? 'on' : ''}" data-wtone="${k}" style="background:${t}" aria-label="Skin tone ${k + 1}" aria-pressed="${wPick.tone === k}"></button>`).join('');
}
function openProfiles() {
  $('plistP').innerHTML = profiles.map(p => `<li class="${p.id === active ? 'on' : ''}"><button class="pp" data-use="${p.id}">${headSVG(p.char, p.tone, 'hd lg')}<span><b>${esc(p.name)}</b><span>Level ${lvOf(p.xp)} · ${esc(title(p))}</span></span></button>
    <button class="btn icon" data-delp="${p.id}" aria-label="Delete ${esc(p.name)}">✕</button></li>`).join('');
  $('profiles').hidden = false;
}

/* ---------- rewards sheet ---------- */
function showRewards(res) {
  if (!res.length) return;
  $('rwBody').innerHTML = res.map((r, k) => `<section class="rw">
    <div class="rwh">${avatar(r.p.char, {tone: r.p.tone, tier: tierOf(r.p), cls: 'av mid'})}<div><h3>${esc(r.p.name)}</h3><span class="gain">+${r.gain.toLocaleString()} XP</span></div></div>
    <ul class="rwl">${r.lines.map(([t, x]) => `<li><span>${esc(t)}</span><b>+${x}</b></li>`).join('')}</ul>
    <div class="rwbar" data-k="${k}">${xpBarAt(r.from, r.before)}</div>
    ${r.after > r.before ? `<div class="lvup"><span class="hex">${r.after}</span><div><b>Level up!</b><span>You reached level ${r.after}: ${esc(title(r.p))}</span></div></div><div class="unls">${r.unlocks.map(b => unlockCard(b, r.p)).join('')}</div>` : ''}
    ${r.champNow ? `<div class="champ"><b>World champion!</b><span>You won the World Final at the Championship Palace. The city is celebrating.</span></div>` : ''}
  </section>`).join('');
  $('rewards').hidden = false;
  requestAnimationFrame(() => setTimeout(() => res.forEach((r, k) => { const el = document.querySelector(`.rwbar[data-k="${k}"]`); if (el) el.innerHTML = xpBarAt(r.p.xp, r.after); }), 350));
  if (res.some(r => r.after > r.before)) D()?.clip?.('crowd', .5);
  chip();
}
function xpBarAt(xp, L) {
  if (L >= MAXL) return `<div class="xpb"><i style="width:100%"></i></div>`;
  const a = total(L), b = total(L + 1);
  return `<div class="xpb"><i style="width:${Math.max(2, (xp - a) / (b - a) * 100).toFixed(1)}%"></i></div><div class="xpt"><span>Level ${L}</span><span>${(b - xp).toLocaleString()} XP to level ${L + 1}</span></div>`;
}

/* ---------- starting matches ---------- */
function rivalMatch(id) {
  const r = RIVALS.find(x => x.id === id), p = me(); if (!r || !p) return;
  const startIt = () => { D().newGame('x01', {start: 501, dout: true, din: false, legs: r.final ? 3 : 2}, [{name: p.name, pid: p.id}, {name: r.name, bot: r.skill, char: r.char, tone: r.tone, rival: r.id}], {rival: r.id}); go('play'); };
  if (!r.final) return startIt();
  $('walkScene').innerHTML = stageSVG(p, r);
  $('walkon').hidden = false;
  D()?.clip?.('crowd', 1);
  D()?.say?.(`Ladies and gentlemen, welcome to the World Final! Please welcome ${p.name}!`, .9, 1.1);
  $('walkGo').onclick = () => { $('walkon').hidden = true; startIt(); };
}
function stageSVG(p, r) {
  const crowd = [...Array(60)].map((_, k) => { const x = 10 + (k % 20) * 30 + (Math.floor(k / 20) % 2) * 15, y = 300 + Math.floor(k / 20) * 22, cc = ['#e84a3f', '#ffcf4d', '#3d74c2', '#ffffff', '#2f9e5b'][k % 5];
    return `<polygon points="${x - 9},${y + 22} ${x},${y + 4} ${x + 9},${y + 22}" fill="${cc}"/><circle cx="${x}" cy="${y}" r="6" fill="#f0c9a6"/>`; }).join('');
  return `<svg viewBox="0 0 600 380" class="stage" aria-label="Your walk-on at the World Final">
    <rect width="600" height="380" fill="#121a33"/>
    <polygon points="0,0 120,0 230,260 160,260" fill="rgba(255,236,170,.16)"/><polygon points="600,0 480,0 370,260 440,260" fill="rgba(255,236,170,.16)"/>
    <polygon points="0,250 600,250 600,380 0,380" fill="#1d2a4d"/><polygon points="90,230 510,230 560,290 40,290" fill="#d5523f"/><polygon points="40,290 560,290 560,300 40,300" fill="#9e3527"/>
    <polygon points="200,40 400,40 400,150 200,150" fill="#0d1226"/><polygon points="206,46 394,46 394,144 206,144" fill="#3d74c2"/>
    <text x="300" y="88" text-anchor="middle" font-size="22" fill="#ffffff" class="sg">World Final</text><text x="300" y="118" text-anchor="middle" font-size="14" fill="#ffcf4d" class="sg">${esc(p.name)} v ${esc(r.name)}</text>
    <g transform="translate(440 92)">${board(32, 32, 30)}</g>
    <g transform="translate(110 92) scale(1.15)">${avatar(p.char, {tone: p.tone, tier: tierOf(p), cls: 'x'}).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>
    ${crowd}</svg>`;
}

/* ---------- events and wiring ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  const ds = t.dataset;
  if (ds.rival) rivalMatch(ds.rival);
  else if (ds.char) { me().char = ds.char; saveP(); drawCollect(); chip(); }
  else if (ds.tone != null && t.classList.contains('tone') && !ds.wtone) { me().tone = +ds.tone; saveP(); drawCollect(); chip(); }
  else if (ds.skin) { me().skin = ds.skin; saveP(); drawCollect(); D()?.drawBoard?.(); D()?.render?.(); }
  else if (ds.wchar) { wPick.char = ds.wchar; drawWelcome(); }
  else if (ds.wtone != null) { wPick.tone = +ds.wtone; drawWelcome(); }
  else if (ds.use) { active = ds.use; saveP(); $('profiles').hidden = true; D()?.drawBoard?.(); go(view === 'play' ? 'play' : 'home'); chip(); }
  else if (ds.delp) {
    const p = prof(ds.delp);
    if (p && confirm(`Delete ${p.name}? Their level and city are lost.`)) {
      profiles = profiles.filter(x => x.id !== ds.delp); if (active === ds.delp) active = profiles[0]?.id || null; saveP();
      if (!profiles.length) { $('profiles').hidden = true; openWelcome(true); } else openProfiles();
    }
  }
  else if (ds.go) go(ds.go);
});
function wire() {
  ['home', 'play', 'tour', 'collect'].forEach(k => { $('nav-' + k).onclick = () => go(k); });
  $('meChip').onclick = openProfiles;
  $('pClose').onclick = () => { $('profiles').hidden = true; };
  $('pNew').onclick = () => { $('profiles').hidden = true; openWelcome(false); };
  $('wCancel').onclick = () => { $('welcome').hidden = true; };
  $('wForm').onsubmit = e => {
    e.preventDefault();
    const name = $('wName').value.trim() || 'Player';
    newProfile(name.slice(0, 18), wPick.char, wPick.tone);
    $('welcome').hidden = true; D()?.drawBoard?.(); go('home');
  };
  $('rwClose').onclick = () => { $('rewards').hidden = true; go('home'); };
  $('rwAgain').onclick = () => { $('rewards').hidden = true; const S = D().S; if (S) D().newGame(S.game, S.opts, S.players.map(q => ({name: q.name, pid: q.pid, bot: q.bot, char: q.char, tone: q.tone, rival: q.rival})), {rival: S.rival}); };
  $('quickPlay').onclick = () => { D().openSetup(); go('play'); };
  $('trainPlay').onclick = () => { D().openSetup('atc', true); go('play'); };
  $('walkSkip').onclick = () => { $('walkon').hidden = true; };
  document.addEventListener('darts:over', () => {
    const S = D().S; if (!S || S.rewarded) return;
    const res = award(S); if (!res.length) return;
    const fx = $('fx'), t0 = Date.now();
    (function wait() { if (fx.classList.contains('on') && Date.now() - t0 < 7000) return setTimeout(wait, 300); setTimeout(() => showRewards(res), 400); })();
  });
}

window.W = {
  init() {
    wire();
    if (!profiles.length) { $('v-home').hidden = false; openWelcome(true); return; }
    if (!prof(active)) { active = profiles[0].id; saveP(); }
    go(D().S && !D().S.over && ls.get('view', 'home') === 'play' ? 'play' : 'home');
  },
  go, me, prof, profiles: () => profiles, lvOf, headSVG, avatar, BOTS, RIVALS, CHARS,
  skin() { const p = me(); return SKINS[(p && unlockedSkin(p, p.skin) && p.skin) || 'classic']; },
  head(q) { if (q.pid && prof(q.pid)) { const p = prof(q.pid); return headSVG(p.char, p.tone); } if (q.bot) return headSVG(q.char || 'grafter', q.tone || 0); return ''; },
  levelOf(q) { const p = q.pid && prof(q.pid); return p ? lvOf(p.xp) : null; },
  citySVG, award, _test: {total, need, B, SKINS}
};
})();
