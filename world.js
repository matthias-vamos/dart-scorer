/* City Darts: player profiles, XP and levels, the pixel city, characters, rivals, training and rewards.
   Loaded before the scorer; talks to it through window.__darts once that is ready. */
(() => {
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls = {
  get(k, d) { try { const v = localStorage.getItem('darts.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('darts.' + k, JSON.stringify(v)); } catch (e) {} }
};
const D = () => window.__darts;

/* ---------- the city: every reward, its level, and the building it adds (drawn in pixel.js) ---------- */
const B = [
  {id:'home', lv:1, at:1, name:'Your garage', note:'Where it all starts: a board on the garage wall.'},
  {id:'trees', lv:2, name:'Street lamps and flower beds', note:'Your street comes to life.', decor:'lamps'},
  {id:'pub', lv:3, at:1, name:'The Treble pub', note:'Your local, with a board in the back room.'},
  {id:'char1', lv:4, char:'legend'},
  {id:'hall', lv:5, at:1, name:'Practice hall', note:'Eight boards, good lights, no queues.'},
  {id:'park', lv:6, at:1, name:'Park and fountain', note:'Somewhere to celebrate a big win.'},
  {id:'shop', lv:7, at:1, name:'Darts shop', note:'New flights, new barrels, new excuses.'},
  {id:'char2', lv:8, char:'prof'},
  {id:'homes', lv:9, at:1, name:'New neighbours', note:'More houses, more cars, more fans.'},
  {id:'club', lv:10, at:1, name:'League clubhouse', note:'League night every Thursday.', shirt:1},
  {id:'skin1', lv:11, skin:'midnight'},
  {id:'hotel', lv:12, at:1, name:'Hotel', note:'Players and fans fly in for your events.'},
  {id:'skin2', lv:13, skin:'ice'},
  {id:'academy', lv:14, at:1, name:'Darts academy', note:'Where the next generation learns its doubles.'},
  {id:'char3', lv:15, char:'viking'},
  {id:'tv', lv:16, at:1, name:'TV studio', note:'Your matches, live on the big channels.'},
  {id:'skin3', lv:17, skin:'neon'},
  {id:'wheel', lv:18, at:1, name:'Ferris wheel', note:'The best view of your city.'},
  {id:'char4', lv:19, char:'neon'},
  {id:'tower1', lv:20, at:1, name:'Skyscraper', note:'Your sponsors move in. Your shirt gets an upgrade.', shirt:2},
  {id:'skin4', lv:21, skin:'gold'},
  {id:'tower2', lv:22, at:1, name:'Second tower', note:'Your skyline grows.'},
  {id:'fanzone', lv:23, at:1, name:'Fan zone', note:'A big screen for everyone who could not get a ticket.'},
  {id:'billboards', lv:24, name:'Billboards with your name', note:'Your name, all over town.', decor:'billboard'},
  {id:'char5', lv:25, char:'maestro'},
  {id:'arena1', lv:26, name:'Arena construction', note:'Work starts on the Championship Palace.', arena:1},
  {id:'skin5', lv:27, skin:'royal', arena:2, name:'Arena walls'},
  {id:'arena3', lv:28, name:'Arena dome', note:'The dome goes on.', arena:3},
  {id:'arena4', lv:29, name:'Red carpet and crowds', note:'The fans are queueing already.', arena:4},
  {id:'palace', lv:30, name:'The Championship Palace', note:'It opens with the World Final. Your walk-on awaits.', arena:5}
];
const stageAt = lv => lv >= 30 ? 5 : lv >= 29 ? 4 : lv >= 28 ? 3 : lv >= 27 ? 2 : lv >= 26 ? 1 : 0;
// the town map, scrollable: shown at 2x so every pixel reads
function citySVG(level, opts = {}) {
  const lv = Math.min(30, level || 1), nb = B.find(b => (b.at || b.arena) && b.lv > lv);
  const src = PX.city(lv, {have: B.filter(b => b.at && b.lv <= lv).map(b => b.id), stage: stageAt(lv), champ: opts.champ, name: opts.name,
    next: nb ? {id: nb.arena ? 'palace' : nb.id, lv: nb.lv} : null});
  const [w, h] = PX.citySize;
  return `<div class="cityview" tabindex="0" aria-label="Your town at level ${lv}. Drag to look around."><img class="citypx px" src="${src}" width="${w * 2}" height="${h * 2}" alt="Your town at level ${lv}" draggable="false"></div><span class="cityhint">Drag to look around</span>`;
}
// scroll the town so the newest building (or the next building site) is in view
function focusCity(lv) {
  const v = document.querySelector('#city .cityview'); if (!v) return;
  const last = [...B].reverse().find(b => (b.at || b.arena) && b.lv <= lv), nb = B.find(b => (b.at || b.arena) && b.lv > lv);
  const id = (nb && lv < 26 ? nb : last) || B[0], c = PX.plotCenter(id.arena ? 'palace' : id.id) || [240, 200];
  v.scrollLeft = Math.max(0, c[0] * 2 - v.clientWidth / 2); v.scrollTop = Math.max(0, c[1] * 2 - v.clientHeight / 2);
}
// one building on its own, for reward cards
function buildingSVG(b) {
  const id = b.arena ? 'palace' : b.decor || (b.at ? b.id : null); if (!id) return '';
  return `<img class="thumb px" src="${PX.building(id, {stage: b.arena})}" alt="">`;
}

/* ---------- characters ---------- */
const TONES = PX.TONES;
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
  return `<img class="${o.cls || 'av'} px" src="${PX.char(CHARS[id] || CHARS.rookie, {tone: o.tone, tier: o.tier, locked: o.locked})}" alt="" aria-hidden="true">`;
}
function headSVG(id, tone, cls = 'hd') {
  return `<img class="${cls} px" src="${PX.head(CHARS[id] || CHARS.rookie, {tone})}" alt="" aria-hidden="true">`;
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
  {id:'sam',   lv:1,  name:'Sunday Sam',     char:'grafter', tone:1, avg:42, xp:150,  line:'Plays once a week and still beats his mates.'},
  {id:'barry', lv:3,  name:'Barry "Barrel"', char:'legend',  tone:0, avg:48, xp:250,  line:'The Treble pub champion three years running.'},
  {id:'jo',    lv:6,  name:'Jo "Lightning"', char:'ace',     tone:2, avg:54, xp:400,  line:'Throws fast. Really fast.'},
  {id:'viktor',lv:10, name:'Viktor "Hammer"', char:'viking', tone:0, avg:60, xp:600,  line:'League top scorer. Loves a big treble.'},
  {id:'mia',   lv:14, name:'Mia "Arrow"',    char:'rookie',  tone:3, avg:66, xp:800,  line:'Academy graduate with a deadly double 16.'},
  {id:'rui',   lv:18, name:'Rui "Ice"',      char:'prof',    tone:1, avg:72, xp:1000, line:'Never smiles, never misses.'},
  {id:'theo',  lv:22, name:'Theo "Maximum"', char:'neon',    tone:2, avg:78, xp:1300, line:'Collects 180s like stamps.'},
  {id:'lena',  lv:26, name:'Lena "Machine"', char:'maestro', tone:0, avg:85, xp:1600, line:'Averages more than your phone battery.'},
  {id:'crown', lv:30, name:'Duke "The Crown"', char:'maestro', tone:3, avg:92, xp:3000, final:true, line:'The reigning world champion. This is the World Final.'}
];
// form: every match a rival has a good or a bad day around their average (sd FORM_SD); the champion doesn't
const FORM_SD = 5;
const range = r => r.final ? `${r.avg}` : `${r.avg - Math.round(1.6 * FORM_SD)}–${r.avg + Math.round(1.6 * FORM_SD)}`;
function rollDay(r) {
  if (r.final) return {day: r.avg, word: 'Locked in'};
  let z = 0; for (let k = 0; k < 6; k++) z += Math.random(); z = (z - 3) / .707;   // roughly normal
  z = Math.max(-1.6, Math.min(1.6, z));
  return {day: Math.round(r.avg + z * FORM_SD), word: z > .9 ? 'On fire today' : z > .3 ? 'Good form' : z < -.9 ? 'Having a bad day' : z < -.3 ? 'Off the boil' : 'Steady'};
}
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
const unlockedSkin = (p, id) => !!SKINS[id] && (!SKINS[id].lv || lvOf(p.xp) >= SKINS[id].lv);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/* ---------- training: drills, XP for finishing one, and the analysis afterwards ---------- */
const TRAIN = [
  {id: 'scr', name: 'Treble practice', what: 'Scoring: visits at T20, T19 or T18. Shows your treble rate, which neighbour you miss into and how tight you group.', xp: o => +o.rounds >= 20 ? 90 : 50, key: 'points per visit'},
  {id: 'dbl', name: 'Doubles practice', what: 'Three darts at each double. Shows your hit rate per double and whether you miss inside, outside or wide.', xp: o => +o.set >= 21 ? 110 : 60, key: 'double hit rate'},
  {id: 'cod', name: 'Checkout practice', what: 'Ten finishes, three visits each. Shows your checkout rate, your doubles under pressure and darts per finish.', xp: () => 80, key: 'checkout rate'},
  {id: 'bul', name: 'Bull practice', what: 'Ten visits at the bull. Shows your bull rate and where the misses go.', xp: () => 50, key: 'in the bull'},
  {id: 'atc', name: 'Around the Clock', what: '1 to 20, then the bull. Shows your hit rate and the numbers that cost you the most darts.', xp: () => 60, key: 'hit rate'},
  {id: 'bobs27', name: "Bob's 27", what: 'The classic doubles test: D1 to D20, then the bull. Shows your score and your weakest doubles.', xp: () => 90, key: 'final score'}
];
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const lbl = d => !d.mult ? 'Miss' : d.seg === 25 ? (d.mult === 2 ? 'Bull' : '25') : ['', '', 'D', 'T'][d.mult] + d.seg;
const dname = s => s === 25 ? 'Bull' : 'D' + s;
const isHit = d => d.aim && d.aim.seg && d.seg === d.aim.seg && (!d.aim.mult || d.mult === d.aim.mult);
function aimXY(a) {
  if (!a || !a.seg || a.seg === 25) return [0, 0];
  const R = D().R, th = (D().ORDER.indexOf(a.seg) * 18 - 90) * Math.PI / 180;
  const r = a.mult === 3 ? (R.tIn + R.tOut) / 2 : a.mult === 2 ? (R.dIn + R.dOut) / 2 : (R.tOut + R.dIn) / 2;
  return [r * Math.cos(th), r * Math.sin(th)];
}
// the pale board everything is plotted on (mm; the double ring's outer edge is 170)
function boardSVG(darts, o = {}) {
  const R = D().R, O = D().ORDER, [cx, cy] = o.center || [0, 0], h = o.half || 200;
  const arc = (r1, r2, k, f) => { const a1 = (k * 18 - 99) * Math.PI / 180, a2 = a1 + Math.PI / 10, P = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
    return `<path d="M${P(r2, a1)}A${r2} ${r2} 0 0 1 ${P(r2, a2)}L${P(r1, a2)}A${r1} ${r1} 0 0 0 ${P(r1, a1)}Z" fill="${f}"/>`; };
  let g = `<circle r="${R.dOut + 26}" fill="#e3e8ef"/>`;
  for (let k = 0; k < 20; k++) { const ev = k % 2 === 0; g += arc(R.outer, R.tIn, k, ev ? '#f7f8fb' : '#e9edf3') + arc(R.tIn, R.tOut, k, ev ? '#cfd6e0' : '#bcc5d2') + arc(R.tOut, R.dIn, k, ev ? '#f7f8fb' : '#e9edf3') + arc(R.dIn, R.dOut, k, ev ? '#cfd6e0' : '#bcc5d2'); }
  g += `<circle r="${R.outer}" fill="#cfd6e0"/><circle r="${R.bull}" fill="#bcc5d2"/>`;
  O.forEach((n, k) => { const a = (k * 18 - 90) * Math.PI / 180; g += `<text x="${(184 * Math.cos(a)).toFixed(1)}" y="${(184 * Math.sin(a) + 4).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#7a879a">${n}</text>`; });
  if (o.aim) g += `<circle cx="${o.aim[0].toFixed(1)}" cy="${o.aim[1].toFixed(1)}" r="${h > 120 ? 9 : 5}" fill="none" stroke="#18233a" stroke-width="${h > 120 ? 2 : 1.2}" stroke-dasharray="3 2"/>`;
  return `<svg viewBox="${cx - h} ${cy - h} ${2 * h} ${2 * h}" role="img" aria-label="${esc(o.label || 'Where your darts landed')}">${g}${dots(darts.map(d => [d.x, d.y, isHit(d), lbl(d)]), h / 200, o.mean)}</svg>`;
}
// hits are green dots, misses red crosses, each with a surface ring; the average landing spot is a diamond
function dots(pts, s, mean) {
  const r = Math.max(2.2, 6 * s), w = Math.max(1, 2 * s);
  let out = pts.map(([x, y, hit, t]) => hit
    ? `<g><title>${esc(t)}</title><circle cx="${x}" cy="${y}" r="${r + w}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="#2fb463"/></g>`
    : `<g><title>${esc(t)}</title><path d="M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}" stroke="#fff" stroke-width="${w * 3.2}" stroke-linecap="round"/><path d="M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}" stroke="#d93d35" stroke-width="${w * 1.6}" stroke-linecap="round"/></g>`).join('');
  if (mean) { const [x, y] = mean, m = r * 1.5; out += `<g><title>Your average spot</title><path d="M${x} ${y - m - w}L${x + m + w} ${y}L${x} ${y + m + w}L${x - m - w} ${y}Z" fill="#fff"/><path d="M${x} ${y - m}L${x + m} ${y}L${x} ${y + m}L${x - m} ${y}Z" fill="#18233a"/></g>`; }
  return out;
}
// every dart's landing spot relative to the spot it was aimed at, on 10 / 20 / 40 mm rings
function groupSVG(offs, mean) {
  const h = 60;
  let g = [40, 20, 10].map((r, i) => `<circle r="${r}" fill="${['#e9edf3', '#dde3eb', '#cfd6e0'][i]}" stroke="#fff" stroke-width="1"/>${r > 10 ? `<text x="${(r * .72).toFixed(1)}" y="${(-r * .72 + 1).toFixed(1)}" font-size="5" font-weight="800" fill="#7a879a">${r} mm</text>` : ''}`).join('');
  g += `<path d="M-${h} 0H${h}M0 -${h}V${h}" stroke="#b8c2cf" stroke-width=".6"/><circle r="2.5" fill="none" stroke="#18233a" stroke-width="1"/>`;
  return `<svg viewBox="-${h} -${h} ${2 * h} ${2 * h}" role="img" aria-label="Grouping around your aim">${g}${dots(offs.map(([x, y, hit, t]) => [Math.max(-h + 3, Math.min(h - 3, x)), Math.max(-h + 3, Math.min(h - 3, y)), hit, t]), .3, mean)}</svg>`;
}
const legend = `<div class="lgd"><span><i><svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="#2fb463"/></svg></i>On target</span><span><i><svg width="12" height="12"><path d="M2 2L10 10M10 2L2 10" stroke="#d93d35" stroke-width="2.4" stroke-linecap="round"/></svg></i>Missed</span><span><i><svg width="12" height="12"><path d="M6 1L11 6L6 11L1 6Z" fill="#18233a"/></svg></i>Your average spot</span></div>`;
function tendency(darts, kind) {
  const offs = darts.filter(d => d.x != null && d.aim && d.aim.seg).map(d => { const [ax, ay] = aimXY(d.aim); return [d.x - ax, d.y - ay, isHit(d), lbl(d)]; });
  if (offs.length < 5) return {offs, notes: []};
  const n = offs.length, mx = offs.reduce((a, o) => a + o[0], 0) / n, my = offs.reduce((a, o) => a + o[1], 0) / n;
  const sx = Math.sqrt(offs.reduce((a, o) => a + (o[0] - mx) ** 2, 0) / n), sy = Math.sqrt(offs.reduce((a, o) => a + (o[1] - my) ** 2, 0) / n);
  const notes = [], parts = [];
  if (Math.abs(my) >= 3) parts.push(`${Math.round(Math.abs(my))} mm ${my > 0 ? 'low' : 'high'}`);
  if (Math.abs(mx) >= 3) parts.push(`${Math.round(Math.abs(mx))} mm ${mx > 0 ? 'right' : 'left'}`);
  notes.push(Math.hypot(mx, my) >= 6 ? `On average your darts land <b>${parts.join(' and ')}</b> of where you aim. Adjust your aim point, or check that your stance lines up with the board.` : 'On average your darts land right on your aim point, with no lean in any direction.');
  const spread = Math.round(Math.hypot(sx, sy));
  notes.push(`Your darts land about <b>${spread} mm</b> from their average spot${kind === 'scr' ? ' (a treble is 8 mm deep, so tighter groups mean more trebles)' : ''}.`);
  if (sy > sx * 1.35 && sy > 8) notes.push(`The spread is mostly up and down (${Math.round(sy)} mm vs ${Math.round(sx)} mm side to side). Work on letting go at the same point every throw.`);
  else if (sx > sy * 1.35 && sx > 8) notes.push(`The spread is mostly side to side (${Math.round(sx)} mm vs ${Math.round(sy)} mm up and down). Keep your elbow still and follow through straight at the target.`);
  return {offs, notes, mean: [mx, my]};
}
// turn one finished session into figures, pictures and advice
function analyse(game, opts, q) {
  const darts = (q.log || []).flatMap(t => t.d), n = darts.length, O = D().ORDER, a = {tiles: [], notes: [], plots: '', extra: ''};
  const coords = darts.filter(d => d.x != null).length;
  const T = tendency(darts, game);
  const boardPlot = (title, o) => `<div class="plot"><b>${title}</b>${boardSVG(darts.filter(d => d.x != null), o)}${legend}</div>`;
  const groupPlot = () => T.offs.length >= 5 ? `<div class="plot"><b>Grouping around your aim</b>${groupSVG(T.offs, T.mean)}${legend}</div>` : '';
  const perDouble = () => { const m = new Map(); darts.filter(d => d.aim).forEach(d => { const e = m.get(d.aim.seg) || [0, 0]; e[0]++; if (isHit(d)) e[1]++; m.set(d.aim.seg, e); }); return m; };
  const chips = m => `<div class="chips">${[...m].map(([s, [t, h]]) => `<span class="h${Math.min(3, h)}" title="${h} of ${t} darts">${dname(s)} ${h}/${t}</span>`).join('')}</div>`;
  if (game === 'scr') {
    const t = +opts.t, k = O.indexOf(t), L = O[(k + 19) % 20], Rn = O[(k + 1) % 20], v = q.log.length || 1;
    const tre = darts.filter(d => d.seg === t && d.mult === 3).length, bed = darts.filter(d => d.seg === t && d.mult).length;
    const inL = darts.filter(d => d.seg === L).length, inR = darts.filter(d => d.seg === Rn).length, wide = n - bed - inL - inR;
    const avg = q.score / v;
    a.k = +avg.toFixed(1); a.kTxt = `${a.k} per visit`;
    a.tiles = [[a.k, 'points per visit'], [tre, `trebles (${pct(tre, n)}%)`], [`${pct(bed, n)}%`, `in the ${t} bed`], [Math.max(0, ...q.log.map(x => x.t)), 'best visit']];
    if (n - bed) a.notes.push(`You missed the ${t} with ${n - bed} of ${n} darts: <b>${inL} into the ${L}</b>, <b>${inR} into the ${Rn}</b>${wide ? ` and ${wide} further away` : ''}.` + (inL >= 3 && inL >= inR * 2 ? ` You lean towards the ${L}.` : inR >= 3 && inR >= inL * 2 ? ` You lean towards the ${Rn}.` : ''));
    if (coords) a.plots = boardPlot('Where they landed', {center: aimXY({seg: t, mult: 3}), half: 62, aim: aimXY({seg: t, mult: 3}), mean: T.mean && [T.mean[0] + aimXY({seg: t, mult: 3})[0], T.mean[1] + aimXY({seg: t, mult: 3})[1]]});
  } else if (game === 'dbl' || game === 'bobs27') {
    const m = perDouble(), hits = darts.filter(isHit).length, miss = darts.filter(d => d.aim && !isHit(d));
    const inside = miss.filter(d => d.seg === d.aim.seg).length, outside = miss.filter(d => !d.mult).length, wide = miss.length - inside - outside;
    const ranked = [...m].filter(([, e]) => e[0] >= 2).sort((x, y) => y[1][1] / y[1][0] - x[1][1] / x[1][0]);
    if (game === 'dbl') { a.k = pct(hits, n); a.kTxt = `${a.k}% hit`; a.tiles = [[`${hits}/${n}`, 'doubles hit'], [`${a.k}%`, 'hit rate'], [hits ? (n / hits).toFixed(1) : '–', 'darts per double'], [ranked[0] && ranked[0][1][1] ? dname(ranked[0][0]) : '–', 'best double']]; }
    else { a.k = q.score; a.kTxt = `${q.score} points`; a.tiles = [[q.score, q.out ? 'final score (out)' : 'final score'], [hits, 'doubles hit'], [`${pct(hits, n)}%`, 'hit rate'], [q.out ? dname(darts[n - 1]?.aim?.seg || 1) : 'All 21', q.out ? 'knocked out on' : 'doubles played']]; }
    if (miss.length) a.notes.push(`Of your ${miss.length} misses, <b>${inside} landed inside</b> the double (in the single), <b>${outside} went off the board</b> and ${wide} hit another number.` +
      (outside > inside * 1.5 && outside >= 3 ? ' Most go over the wire: aim a fraction inside the double.' : inside > outside * 1.5 && inside >= 3 ? ' You mostly land short in the single, so you can aim right at the wire.' : ''));
    const cold = [...m].filter(([, e]) => !e[1]).map(([s]) => dname(s));
    if (cold.length && cold.length < m.size) a.notes.push(`No hits yet on ${cold.slice(0, 8).join(', ')}${cold.length > 8 ? '…' : ''}: put extra time into these.`);
    a.extra = `<div class="plot"><b>Per double</b>${chips(m)}</div>`;
    if (coords) a.plots = boardPlot('Where they landed', {}) + groupPlot();
  } else if (game === 'cod') {
    const res = q.res || [], made = res.filter(r => r.ok), atD = darts.filter(d => d.aim && d.aim.mult === 2), dh = atD.filter(isHit).length;
    a.k = pct(made.length, res.length); a.kTxt = `${a.k}% checkouts`;
    a.tiles = [[`${made.length}/${res.length}`, 'checkouts'], [`${a.k}%`, 'checkout rate'], [`${pct(dh, atD.length)}%`, `at the double (${dh}/${atD.length})`], [made.length ? (made.reduce((s, r) => s + r.d, 0) / made.length).toFixed(1) : '–', 'darts per checkout'], [made.length ? Math.max(...made.map(r => r.n)) : '–', 'highest checkout']];
    const dr = pct(dh, atD.length);
    if (atD.length >= 4) a.notes.push(dr >= 40 && a.k < 60 ? 'Your doubles are good. The setup darts cost you, so practise the scoring part of your routes.' : dr < 25 ? 'The double is where these finishes slip away. Add some Doubles practice.' : 'Your setup and your doubles are well balanced.');
    a.extra = `<div class="plot"><b>Finishes</b><div class="chips">${res.map(r => `<span class="${r.ok ? 'ok' : ''}" title="${r.ok ? `checked out in ${r.d} darts` : 'missed'}">${r.n} ${r.ok ? '✓ ' + r.d : '✗'}</span>`).join('')}</div></div>`;
    if (coords) a.plots = boardPlot('Where they landed', {}) + groupPlot();
  } else if (game === 'bul') {
    const b = darts.filter(d => d.seg === 25 && d.mult === 2).length, o = darts.filter(d => d.seg === 25 && d.mult === 1).length;
    a.k = pct(b + o, n); a.kTxt = `${a.k}% in the bull`;
    a.tiles = [[b, `bullseyes (${pct(b, n)}%)`], [o, 'outer bulls'], [`${a.k}%`, 'in the bull'], [q.score, 'points']];
    if (coords) a.plots = boardPlot('Where they landed', {half: 58, aim: [0, 0], mean: T.mean});
  } else if (game === 'atc') {
    const hits = darts.filter(isHit).length, done = q.idx >= 21, m = new Map();
    darts.forEach(d => d.aim && m.set(d.aim.seg, (m.get(d.aim.seg) || 0) + 1));
    a.k = pct(hits, n); a.kTxt = `${a.k}% hit`;
    a.tiles = [[done ? n : `${Math.min(q.idx, 21)}/21`, done ? 'darts to finish' : 'numbers hit'], [`${a.k}%`, 'hit rate'], [hits, 'targets hit']];
    const tough = [...m].filter(([, c]) => c > 3).sort((x, y) => y[1] - x[1]).slice(0, 3);
    if (tough.length) a.notes.push(`The numbers that took longest: ${tough.map(([s, c]) => `<b>${s === 25 ? 'bull' : s}</b> (${c} darts)`).join(', ')}.`);
    if (coords) a.plots = boardPlot('Where they landed', {});
  }
  if (game !== 'atc') a.notes.push(...T.notes);
  if (n && !coords) a.notes.push('These darts were entered without a position (by voice or with the buttons). Tap the board or use the camera to see where your darts land and how you group.');
  return a;
}
const optText = (game, opts) => (D().GAMES[game].opts || []).map(o => o.names?.[opts[o.id]] ?? (o.check ? (opts[o.id] ? o.label : '') : `${opts[o.id]} ${(o.label || '').toLowerCase()}`)).filter(Boolean).join(' · ');
function anaHTML(t, a, opts, cmp = '') {
  return `<div class="ana"><div class="anah"><b>${esc(t.name)}</b><span>${esc(optText(t.id, opts))}</span></div>
    <div class="tiles">${a.tiles.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>${cmp}
    ${a.plots ? `<div class="plots">${a.plots}</div>` : ''}${a.extra}
    ${a.notes.length ? `<ul class="notes">${a.notes.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`;
}
// a small trend line: one series, 2px, the latest session marked, values on hover
function spark(h, t) {
  if (h.length < 2) return '';
  const v = h.slice(-12), W = 160, H = 40, lo = Math.min(...v.map(x => x.k)), hi = Math.max(...v.map(x => x.k)), sp = hi - lo || 1;
  const P = v.map((x, i) => [4 + i * (W - 8) / (v.length - 1), H - 6 - (x.k - lo) / sp * (H - 12)]);
  const day = x => new Date(x.t).toLocaleDateString(undefined, {day: 'numeric', month: 'short'});
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(t.key)} over your last ${v.length} sessions"><path d="M4 ${H - 2}H${W - 4}" stroke="#dbe3ee" stroke-width="1"/><polyline points="${P.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' ')}" fill="none" stroke="#2563b8" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>${P.map((p, i) => `<g><title>${day(v[i])}: ${esc(v[i].s)}</title><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === P.length - 1 ? 4 : 9}" fill="${i === P.length - 1 ? '#2563b8' : 'transparent'}" stroke="${i === P.length - 1 ? '#fff' : 'none'}" stroke-width="2" vector-effect="non-scaling-stroke"/></g>`).join('')}</svg>`;
}
function trainOpts(id) {
  const saved = ls.get('trainOpts', {})[id] || {}, o = {};
  (D().GAMES[id].opts || []).forEach(x => { o[x.id] = saved[x.id] ?? x.def; });
  return o;
}
function drawTrain() {
  const p = me(); if (!p) return;
  $('trainList').innerHTML = TRAIN.map(t => {
    const g = D().GAMES[t.id], o = trainOpts(t.id), h = (p.train || {})[t.id] || [], best = h.length ? h.reduce((a, x) => x.k > a.k ? x : a) : null;
    const main = (g.opts || []).find(x => x.values && x.names) || (g.opts || []).find(x => x.values);
    const sel = main ? `<select data-topt="${t.id}:${main.id}" aria-label="${esc(main.label)}">${main.values.map(v => `<option value="${v}" ${v == o[main.id] ? 'selected' : ''}>${esc(main.names?.[v] ?? `${v} ${main.label.toLowerCase()}`)}</option>`).join('')}</select>` : '';
    return `<article class="tr"><div class="trh"><b>${esc(t.name)}</b><span class="xpp">+${t.xp(o)} XP</span></div><p class="what">${esc(t.what)}</p>
      <div class="trs">${h.length ? `<div class="k"><b>${esc(best.s)}</b><span>personal best</span></div><div class="k"><b>${esc(h[h.length - 1].s)}</b><span>last time</span></div><div class="k"><b>${h.length}</b><span>${h.length === 1 ? 'session' : 'sessions'}</span></div>${spark(h, t)}` : '<div class="k"><span>No sessions yet</span></div>'}</div>
      <div class="tro">${sel}${(p.trainLast || {})[t.id] ? `<button class="btn" data-tlast="${t.id}">Last analysis</button>` : ''}<button class="btn pri" data-tgo="${t.id}">Start</button></div></article>`;
  }).join('');
}
function startTrain(id) {
  const p = me(); if (!p) return;
  D().newGame(id, trainOpts(id), [{name: p.name, pid: p.id}], {train: id}); go('play');
}
function showLast(id) {
  const p = me(), L = (p.trainLast || {})[id], t = TRAIN.find(x => x.id === id); if (!L || !t) return;
  $('anaTitle').textContent = 'Last session';
  $('anaBody').innerHTML = `<p class="lede">${new Date(L.t).toLocaleString(undefined, {weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'})}</p>` + anaHTML(t, analyse(id, L.opts, L.q), L.opts);
  $('anaSheet').hidden = false;
}

/* ---------- rewards after a game ----------
   Matches (two or more players, tour included) pay for playing, winning, big scores and checkouts.
   Training pays a flat amount for finishing a drill, never for single darts; a solo game from the
   game menu counts as practice and pays a flat amount too. */
function award(S) {
  if (!S || !S.over || S.rewarded) return [];
  S.rewarded = true; D()?.save?.();
  const out = [], scoreGame = ['x01', 'countup', 'shanghai'].includes(S.game), solo = S.players.length === 1;
  const g = D().GAMES[S.game] || {}, train = solo && (S.train || g.drill) ? TRAIN.find(t => t.id === S.game) : null;
  S.players.forEach((q, idx) => {
    const p = q.pid && prof(q.pid); if (!p) return;
    const before = lvOf(p.xp), lines = [], A = (t, x) => { if (x > 0) lines.push([t, Math.round(x)]); };
    const finish = extra => {
      const gain = lines.reduce((a, l) => a + l[1], 0), from = p.xp; p.xp += gain;
      const after = lvOf(p.xp);
      out.push({p, lines, gain, from, before, after, unlocks: B.filter(b => b.lv > before && b.lv <= after), champNow: false, ...extra});
    };
    const daily = () => { if (p.day !== today()) { A('First game today', 100); p.day = today(); } };
    if (train) {
      const ana = analyse(S.game, S.opts, q), all = (p.train ||= {}), h = (all[train.id] ||= []);
      const best = h.length ? Math.max(...h.map(x => x.k)) : null, last = h[h.length - 1];
      A(`Finished ${train.name}`, train.xp(S.opts));
      if (best != null && ana.k > best) A('New personal best', 30);
      const th = {clock: S.game === 'atc' && q.idx >= 21, bob: S.game === 'bobs27' && q.score >= 100 && !q.out};
      ACH.filter(a => th[a.id] && !p.ach.includes(a.id)).forEach(a => { p.ach.push(a.id); A(`Milestone: ${a.name}`, a.xp); });
      daily();
      h.push({t: Date.now(), k: ana.k, s: ana.kTxt}); if (h.length > 40) h.shift();
      (p.trainLast ||= {})[train.id] = {t: Date.now(), opts: S.opts, q: {log: q.log, score: q.score, res: q.res, idx: q.idx, out: !!q.out}};
      p.st.train = (p.st.train || 0) + 1;
      const d = last ? +(ana.k - last.k).toFixed(1) : 0;
      const cmp = `<div class="cmp">${best == null ? '<span>Your first session: this is your score to beat.</span>' : `<span>Personal best <b>${esc(ana.k > best ? ana.kTxt : h.slice(0, -1).reduce((a, x) => x.k > a.k ? x : a).s)}</b>${ana.k > best ? ' (new!)' : ''}</span><span>Last time <b>${esc(last.s)}</b> <span class="${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${d > 0 ? '▲ +' + d : d < 0 ? '▼ ' + d : 'same'}</span></span>`}</div>`;
      return finish({ana: anaHTML(train, ana, S.opts, cmp), train});
    }
    if (solo) { A('Practice game finished', 40); daily(); return finish({}); }
    const log = q.log || [], darts = log.flatMap(t => t.d), won = S.winners.length === 1 && S.winners[0] === idx;
    A('Match played', 40);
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
    if (S.game === 'bobs27') A('Bob\'s 27 score', Math.max(0, q.score / 4));
    const rv = S.rival && RIVALS.find(r => r.id === S.rival);
    if (rv && won) { A(`Beat ${rv.name}`, rv.xp); if (!p.beat.includes(rv.id)) p.beat.push(rv.id); if (rv.final) p.champ = true; }
    if (p.day !== today()) { A('First game today', 100); p.day = today(); }
    // stats
    const st = p.st; st.games++; if (won) st.wins++; st.darts += darts.length;
    if (S.game === 'x01') { st.x01p += log.reduce((a, t) => a + (t.bust ? 0 : t.t), 0); st.x01d += darts.length; }
    st.t180 += t180; st.tons += t100 + t140 + t180; st.best = Math.max(st.best, ...cos, 0); st.hi = Math.max(st.hi, ...log.map(t => t.bust ? 0 : t.t), 0);
    // milestones
    const hit = {ton: st.tons > 0, ton40: t140 + t180 > 0 || p.ach.includes('ton40'), max: st.t180 > 0, bigfin: st.best >= 100, nine, clock: S.game === 'atc' && won,
      bob: S.game === 'bobs27' && q.score >= 100 && !q.out, g25: st.games >= 25, w10: st.wins >= 10, d1000: st.darts >= 1000};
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
  return `<div class="unl"><div class="uv">${buildingSVG(b)}</div><div><b>${b.shirt ? 'New building and shirt' : 'New in your city'}</b><span>${esc(b.name)}</span></div></div>`;
}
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
  ['home', 'play', 'train', 'tour', 'collect'].forEach(k => { $('v-' + k).hidden = k !== v; $('nav-' + k).classList.toggle('on', k === v); $('nav-' + k).setAttribute('aria-current', k === v ? 'page' : 'false'); });
  if (v === 'home') drawHome(); if (v === 'tour') drawTour(); if (v === 'train') drawTrain(); if (v === 'collect') drawCollect();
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
  $('city').innerHTML = citySVG(L, {name: p.name, champ: p.champ}); requestAnimationFrame(() => focusCity(L));
  $('hero').innerHTML = `<div class="heroav">${avatar(p.char, {tone: p.tone, tier: tierOf(p), cls: 'av big'})}</div>
    <div class="herotx"><span class="ttlb">${esc(title(p))}</span><h2>${esc(p.name)}</h2><div class="lvline"><span class="hex">${L}</span><span>Level ${L} of ${MAXL}</span></div>${xpBar(p)}</div>`;
  $('nextUp').innerHTML = nb ? `<div class="nxv">${nb.char ? avatar(nb.char, {tone: p.tone, locked: true}) : nb.skin ? skinDot(nb.skin) : buildingSVG(nb)}</div>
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
      <div class="rvt"><b>${esc(r.name)}</b><span>${esc(r.line)}</span><span class="rvm">${r.final ? 'First to 3 legs, 501' : 'First to 2 legs, 501'} · ${r.final ? `always averages around ${r.avg}` : `averages ${range(r)}, depending on the day`} · +${r.xp} XP for a win</span></div>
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
  $('builds').innerHTML = B.filter(b => b.name && !b.char).map(b => `<li class="${L >= b.lv ? 'ok' : ''}"><span class="hex sm">${b.lv}</span>${b.skin && !b.arena ? "" : buildingSVG(b).replace('class="thumb px"', `class="bth px${L >= b.lv ? '' : ' off'}"`)}<b>${esc(b.name)}</b><span>${L >= b.lv ? 'Built' : 'Level ' + b.lv}</span></li>`).join('');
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
  const tr = res.some(r => r.train);
  $('rwTitle').textContent = tr ? 'Training results' : 'Match rewards';
  $('rwAgain').textContent = tr ? 'Go again' : 'Play again';
  $('rwClose').textContent = tr ? 'Back to training' : 'See your city';
  $('rwBody').innerHTML = res.map((r, k) => `<section class="rw">
    ${r.ana || ''}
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
  const startIt = () => { D().newGame('x01', {start: 501, dout: true, din: false, legs: r.final ? 3 : 2}, [{name: p.name, pid: p.id}, {name: r.name, bot: .2, form: {...rollDay(r), strict: !!r.final}, char: r.char, tone: r.tone, rival: r.id}], {rival: r.id}); go('play'); };
  if (!r.final) return startIt();
  $('walkScene').innerHTML = stageSVG(p, r);
  $('walkon').hidden = false;
  D()?.clip?.('crowd', 1);
  D()?.say?.(`Ladies and gentlemen, welcome to the World Final! Please welcome ${p.name}!`, .9, 1.1);
  $('walkGo').onclick = () => { $('walkon').hidden = true; startIt(); };
}
function stageSVG(p, r) {
  const short = n => n.replace(/\s*"[^"]*"\s*/, ' ').trim();
  return `<img class="stage px" src="${PX.stage(CHARS[p.char] || CHARS.rookie, {tone: p.tone, tier: tierOf(p)}, CHARS[r.char], {tone: r.tone, tier: 2}, `${p.name} v ${short(r.name)}`)}" alt="Your walk-on at the World Final">`;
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
// drag the town around with a mouse (touch screens scroll it natively)
document.addEventListener('pointerdown', e => {
  const v = e.target.closest?.('.cityview'); if (!v || e.pointerType !== 'mouse') return;
  const x0 = e.clientX, y0 = e.clientY, l0 = v.scrollLeft, t0 = v.scrollTop; v.classList.add('drag');
  const mv = ev => { v.scrollLeft = l0 - (ev.clientX - x0); v.scrollTop = t0 - (ev.clientY - y0); };
  const up = () => { v.classList.remove('drag'); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); e.preventDefault();
});
function wire() {
  ['home', 'play', 'train', 'tour', 'collect'].forEach(k => { $('nav-' + k).onclick = () => go(k); });
  $('trainList').addEventListener('click', e => { const b = e.target.closest('[data-tgo],[data-tlast]'); if (!b) return; b.dataset.tgo ? startTrain(b.dataset.tgo) : showLast(b.dataset.tlast); });
  $('trainList').addEventListener('change', e => { const [id, k] = (e.target.dataset.topt || '').split(':'); if (!id) return; const all = ls.get('trainOpts', {}); all[id] = {...trainOpts(id), [k]: +e.target.value}; ls.set('trainOpts', all); drawTrain(); });
  $('anaX').onclick = $('anaClose').onclick = () => { $('anaSheet').hidden = true; };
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
  $('rwClose').onclick = () => { $('rewards').hidden = true; go(D().S?.train ? 'train' : 'home'); };
  $('rwAgain').onclick = () => { $('rewards').hidden = true; const S = D().S; if (S) D().newGame(S.game, S.opts, S.players.map(q => ({name: q.name, pid: q.pid, bot: q.bot, char: q.char, tone: q.tone, rival: q.rival})), {rival: S.rival, train: S.train}); };
  $('quickPlay').onclick = () => { D().openSetup(); go('play'); };
  $('trainPlay').onclick = () => go('train');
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
  citySVG, award, analyse, TRAIN, _test: {total, need, B, SKINS}
};
})();
