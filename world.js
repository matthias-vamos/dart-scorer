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
