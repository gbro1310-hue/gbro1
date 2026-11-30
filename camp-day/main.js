// A Day in a Roman Legion Camp — Ordinary Lives long video (16:9), flat 2D (flatlib.js).
import { W, H, g, clamp, seg, ss, lerp, eob, hash, flick, C, rect, poly, circ, glow, vgrad, mixc, person, flame, cam, stars, headline, stamp, label, title, boot, strokeText, F } from './flatlib.js';
const DUR = 246.5;
const SHOTS = [
  { id: 'dawn', a: 0, b: 11.7 }, { id: 'tent', a: 11.7, b: 27.1 }, { id: 'food', a: 27.1, b: 50.0 }, { id: 'orders', a: 50.0, b: 67.4 },
  { id: 'train', a: 67.4, b: 90.1 }, { id: 'march', a: 90.1, b: 100.8 }, { id: 'work', a: 100.8, b: 120.0 }, { id: 'pay', a: 120.0, b: 144.9 },
  { id: 'letter', a: 144.9, b: 167.7 }, { id: 'baths', a: 167.7, b: 180.7 }, { id: 'evening', a: 180.7, b: 189.7 }, { id: 'watch', a: 189.7, b: 214.0 },
  { id: 'years', a: 214.0, b: 225.8 }, { id: 'end', a: 225.8, b: DUR },
];
const T = { seven: 13.5, eight: 14.6, contub: 16.9, mill: 21.0, mule: 23.3, kitchen: 29.4, cook: 30.6, grain: 32.0, mill2: 35.8, porridge: 38.6, biscuit: 41.0, posca: 42.9,
  officers: 51.8, tablet: 57.0, watchword: 59.4, vegetius: 69.7, wicker: 73.1, twice: 75.9, post: 78.9, head: 81.7, legs: 82.3, sides: 82.9, light: 88.8, marches: 91.0, month: 93.7,
  wood: 106.9, water: 107.8, walls: 108.9, drains: 109.8, latrines: 111.0, carpenter: 114.0, year81: 123.7, food: 129.5, boots: 130.3, hay: 131.7, saturnalia: 133.7, burial: 136.2, savings: 140.3,
  vindolanda: 149.1, socks: 158.1, sandals: 159.7, under: 161.2, baths: 170.0, hot: 172.6, warm: 173.6, cold: 174.6, fire: 184.6, mend: 185.3, polish: 186.3,
  four: 192.0, asleep: 199.4, polybius: 203.2, clubs: 206.6, listen: 212.8, twenty: 215.0, twentyfive: 216.8, glorious: 229.6, subscribe: 239.5, title: 241.6 };
const RED = '#a8312a', REDD = '#6e1c18', STEEL = '#9aa0a8', STEELD = '#6a7078', GY = 800;

function soldier(x, y, h, o = {}) {
  person(x, y, h, o.col ?? RED, o.colD ?? REDD, { ...o, belt: '#3a2a1a' });
  if (o.nohelm) return;
  const hr = h * .13, hy = y - h * .74 - hr * .9 + (o.walk == null ? 0 : -Math.abs(Math.sin(o.walk * Math.PI * 2)) * h * .012);
  poly([[x - hr * 1.1, hy - hr * .1], [x + hr * 1.1, hy - hr * .1], [x + hr * .9, hy - hr * 1.0], [x - hr * .9, hy - hr * 1.0]], STEEL);
  if (o.crest) rect(x - hr * .2, hy - hr * 1.6, hr * .4, hr * .7, '#c23a2a');
}
function sky(mode) {
  const P = { dawn: ['#2e3a62', '#e8a070'], day: ['#8fb0d0', '#e8e2d0'], eve: ['#3a3a66', '#e8946a'], night: ['#0a1020', '#1e2a46'], rain: ['#5a6474', '#9aa2aa'] }[mode];
  g.fillStyle = vgrad(0, GY, P[0], P[1]); g.fillRect(0, 0, W, H);
}
function hills(c = '#8a8aa0') { poly([[-100, GY], [300, GY - 220], [700, GY]], c); poly([[500, GY], [1000, GY - 280], [1500, GY]], mixc(c, '#000000', .08)); poly([[1300, GY], [1700, GY - 200], [2100, GY]], c); }
function ground(c = C.ground, c2 = C.ground2) { rect(-400, GY, W + 800, H - GY + 400, c); rect(-400, GY + 150, W + 800, 20, c2); }
function palisade(y, x0, x1, h, col = '#5a3a20') { for (let x = x0; x < x1; x += 34) poly([[x, y], [x + 30, y], [x + 30, y - h], [x + 15, y - h - 22], [x, y - h]], col); }
function tent(x, y, s = 1, col = '#d8cdb0') { poly([[x - 90 * s, y], [x + 90 * s, y], [x, y - 120 * s]], col); poly([[x - 22 * s, y], [x + 22 * s, y], [x, y - 46 * s]], '#3a3226'); }
function tentRows(y, n = 9, s = 1, x0 = 80, dx = 220) { for (let i = 0; i < n; i++) tent(x0 + i * dx, y, s, i % 2 ? '#d8cdb0' : '#c8bc9e'); }
function camp(mode, t) { sky(mode); hills(mode === 'night' ? '#1c2438' : mode === 'eve' ? '#6a5a7a' : '#8a8aa0'); ground(mode === 'night' ? '#2a2e3e' : C.ground, mode === 'night' ? '#22263a' : C.ground2); palisade(GY, -100, W + 100, 110, mode === 'night' ? '#2a2020' : '#5a3a20'); }
function pop(t, at) { return eob(seg(t, at - .1, at + .25)); }
function badge(t, at, text, x, y, size = 46, col = C.cream) { const k = pop(t, at); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.font = F.cin(size); g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(text).width + 50; g.fillStyle = 'rgba(20,18,28,.85)'; g.fillRect(-w / 2, -size * .8, w, size * 1.6); g.strokeStyle = C.gold; g.lineWidth = 3; g.strokeRect(-w / 2, -size * .8, w, size * 1.6); g.fillStyle = col; g.fillText(text, 0, 3); g.restore(); }
function bigNum(t, at, n, sub, x = W / 2, y = 260) { const k = pop(t, at); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F.cap(160); strokeText(String(n), 0, 0, C.gold, 18); if (sub) { g.font = F.cin(44); strokeText(sub, 0, 110, C.cream, 9); } g.restore(); }
function scroll(t, at, l1, l2, x, y) { const k = ss(seg(t, at - .2, at + .3)); if (k <= 0) return; g.save(); g.globalAlpha = k; y += (1 - k) * 20; rect(x - 230, y - 70, 460, 140, '#e8dcbc'); rect(x - 250, y - 80, 30, 160, '#c8b890'); rect(x + 220, y - 80, 30, 160, '#c8b890'); g.font = F.cin(46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2a1a'; g.fillText(l1, x, y - 16); g.font = F.it(34); g.fillText(l2, x, y + 34); g.restore(); }

function sceneDawn(t) {
  camp('dawn', t); g.save(); cam(lerp(1.0, 1.1, seg(t, 0, 11.7)), 960, 700);
  circ(1500, GY - 20, 90, '#ffcf8a'); glow(1500, GY - 40, 420, 'rgba(255,190,120,.5)', 1); palisade(GY, -100, W + 100, 110);
  tentRows(GY + 120, 9, 1.0); tentRows(GY + 260, 9, 1.2, -20);
  // the trumpeter on the rampart
  soldier(420, GY + 10, 260, { dir: 1, crest: true }); g.save(); g.strokeStyle = '#c9a14a'; g.lineWidth = 12; g.beginPath(); g.arc(470, GY - 170, 60, Math.PI * 1.1, Math.PI * 2.2); g.stroke(); g.restore();
  for (let i = 0; i < 3; i++) { const u = ((t - .8) * .7 - i * .3); const v = u - Math.floor(u); if (t < .8) continue; g.save(); g.globalAlpha = (1 - v) * .7; g.strokeStyle = C.gold; g.lineWidth = 5; g.beginPath(); g.arc(540, GY - 180, 40 + v * 360, -.7, .7); g.stroke(); g.restore(); }
  g.restore();
}
function sceneTent(t) {
  sky('dawn'); ground(); g.save(); cam(lerp(1.05, 1.0, seg(t, 11.7, 27.1)), 960, 600);
  // a cut-away tent with eight sleepers
  poly([[260, GY + 120], [1660, GY + 120], [1260, 200], [660, 200]], '#c8b890'); poly([[300, GY + 120], [1620, GY + 120], [1230, 250], [690, 250]], '#3a3226');
  for (let i = 0; i < 8; i++) { const x = 420 + i * 155, k = ss(seg(t, T.seven - .4 + i * .12, T.seven - .1 + i * .12)); if (k <= 0) continue; g.globalAlpha = k; rect(x - 60, GY + 40, 120, 70, i % 2 ? '#7a5a3a' : '#6a4a30'); circ(x - 40, GY + 50, 26, '#d9a882'); rect(x - 20, GY + 30, 90, 40, RED); g.globalAlpha = 1; }
  g.restore();
  bigNum(t, T.eight, 8, 'MEN, ONE TENT', 960, 140);
  if (t > T.contub - .2) { const k = ss(seg(t, T.contub - .2, T.contub + .2)); g.save(); g.globalAlpha = k * (1 - ss(seg(t, 20.4, 20.8))); g.textAlign = 'center'; g.font = F.cap(80); strokeText('CONTUBERNIUM', 960, 140 + 200, C.gold, 14); g.restore(); }
  if (t > T.mill - .4) { badge(t, T.mill - .9, 'TENT', 460, 360); badge(t, T.mill - .5, 'FIRE', 760, 360); badge(t, T.mill, 'HAND MILL', 1110, 360); badge(t, T.mule, 'ONE MULE', 1470, 360); }
}
function handMill(x, y, s, t, turn = 1) {
  rect(x - 110 * s, y - 40 * s, 220 * s, 40 * s, C.stone2); g.save(); g.translate(x, y - 80 * s); g.scale(1, .35); circ(0, 0, 110 * s, C.stone); g.restore(); rect(x - 110 * s, y - 80 * s, 220 * s, 40 * s, C.stone);
  const a = t * 3 * turn, hx = x + Math.cos(a) * 80 * s; rect(hx - 6 * s, y - 150 * s, 12 * s, 70 * s, C.wood);
  for (let i = 0; i < 10; i++) circ(x - 100 * s + hash(i) * 200 * s, y + 4 * s + hash(i, 2) * 10 * s, 4 * s, '#efe6d0');
}
function sceneFood(t) {
  camp('day', t); g.save(); cam(1.0, 960, 600);
  tentRows(GY + 40, 9, .8, 60, 230);
  handMill(760, GY + 260, 1.3, t); soldier(560, GY + 260, 300, { dir: 1, arm: 'out' }); soldier(960, GY + 260, 300, { dir: -1, arm: 'out' });
  // fire and pot
  const pk = ss(seg(t, T.porridge - 1, T.porridge)); flame(1350, GY + 260, 90, t); rect(1290, GY + 150, 120, 90, '#3a3436'); g.globalAlpha = pk; poly([[1300, GY + 150], [1400, GY + 150], [1380, GY + 135], [1320, GY + 135]], '#e8dcb8'); g.globalAlpha = 1;
  soldier(1520, GY + 260, 300, { dir: -1 });
  g.restore();
  if (t < T.grain) { if (t > T.kitchen - .2) stamp(t, T.kitchen, 'NO KITCHEN', 640, 220, '#d8402e', -.08, 74); if (t > T.cook - .2) stamp(t, T.cook, 'NO COOK', 1280, 220, '#d8402e', .06, 74); }
  if (t > T.grain - .2 && t < T.biscuit) badge(t, T.grain, 'GRAIN → YOU GRIND IT', 960, 200, 50);
  if (t > T.biscuit - .2 && t < T.posca - .3) badge(t, T.biscuit, 'ON THE MARCH: HARD BISCUIT', 960, 200, 50);
  if (t > T.posca - .2) { badge(t, T.posca, 'POSCA', 960, 170, 64, C.gold); const k = ss(seg(t, T.posca + .6, T.posca + 1.0)); if (k > 0) { g.save(); g.globalAlpha = k; g.font = F.it(56); g.textAlign = 'center'; strokeText('sour wine + water', 960, 280, C.cream, 9); g.restore(); } }
}
function sceneOrders(t) {
  camp('day', t); g.save(); cam(1.0, 960, 600);
  // the commander's tent and officers, then the watchword tablet travelling along the tents
  poly([[700, GY + 60], [1220, GY + 60], [1150, GY - 200], [770, GY - 200]], '#e0d4b4'); poly([[680, GY - 200], [1240, GY - 200], [960, GY - 330]], '#b84030'); rect(910, GY - 60, 100, 120, '#3a3226');
  for (let i = 0; i < 4; i++) soldier(560 + i * 260 + (i > 1 ? 260 : 0), GY + 200, 240, { dir: i < 2 ? 1 : -1, crest: true, col: i === 0 ? '#c9a14a' : RED });
  if (t > T.tablet - .5) { tentRows(GY + 300, 9, .9, 100, 215); const u = seg(t, T.tablet, 66.8), x = lerp(100, 1820, u), hop = Math.abs(Math.sin(u * Math.PI * 8)) * 40;
    rect(x - 34, GY + 150 - hop, 68, 48, '#c9a87a'); rect(x - 26, GY + 160 - hop, 52, 4, '#5a3a20'); rect(x - 26, GY + 172 - hop, 40, 4, '#5a3a20'); }
  g.restore();
  if (t > T.officers - .2 && t < T.tablet - .3) badge(t, T.officers, 'ORDERS OF THE DAY', 960, 170, 56);
  if (t > T.watchword - .2) badge(t, T.watchword, 'THE WATCHWORD', 960, 170, 60, C.gold);
}
function sceneTrain(t) {
  camp('day', t); g.save(); cam(lerp(1.0, 1.15, seg(t, 67.4, 90.1)), 960, 650);
  // the post (palus) and a recruit with wicker shield and wooden sword
  rect(1100, GY + 260 - 360, 50, 360, C.wood); rect(1090, GY + 250, 70, 14, C.wood2);
  const hit = Math.sin(t * 7), hx = 900 + Math.max(0, hit) * 60;
  person(hx, GY + 270, 330, '#c8b89a', '#8a7a60', { dir: 1 });
  g.save(); g.translate(hx + 70, GY + 60); g.rotate(-1.2 + Math.max(0, hit) * 1.4); rect(-8, -150, 16, 150, '#a88050'); g.restore();
  g.fillStyle = '#b88a48'; g.beginPath(); g.ellipse(hx + 30, GY + 120, 55, 90, 0, 0, Math.PI * 2); g.fill(); for (let i = 0; i < 5; i++) rect(hx - 20, GY + 50 + i * 30, 100, 5, '#8a6230');
  for (let i = 0; i < 4; i++) { const x = 200 + i * 150; rect(x + 80, GY + 20, 22, 240, C.wood); person(x, GY + 270, 220, '#c8b89a', '#8a7a60', { dir: 1, arm: Math.sin(t * 7 + i) > 0 ? 'up' : 'out' }); }
  g.restore();
  scroll(t, T.vegetius, 'VEGETIUS', 'On Military Matters, 1.11', 960, 200);
  if (t > T.twice - .2 && t < T.post) badge(t, T.twice, '× 2 WEIGHT', 960, 200, 64, C.gold);
  if (t > T.post - .2) { badge(t, T.post, 'THE POST · 6 FEET', 960, 170, 52); badge(t, T.head, 'HEAD', 700, 300, 50); badge(t, T.legs, 'LEGS', 960, 300, 50); badge(t, T.sides, 'SIDES', 1220, 300, 50); }
  if (t > T.light - .3) stamp(t, T.light, 'IT FEELS LIGHT', 960, 460, '#3a8a4a', -.05, 70);
}
function sceneMarch(t) {
  sky('day'); hills(); ground(); g.save();
  const off = (t * 140) % 400; for (let i = -1; i < 7; i++) { const x = i * 400 - off; rect(x + 180, GY - 40, 18, 40, '#c8bca0'); }
  rect(-100, GY + 90, W + 200, 120, '#b8a888');
  for (let i = 0; i < 9; i++) { const x = 140 + i * 200; soldier(x, GY + 200, 260, { walk: t * 1.6 + i * .2, dir: 1, crest: i === 0 }); g.save(); g.strokeStyle = C.wood; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 20, GY + 20); g.lineTo(x + 90, GY - 80); g.stroke(); circ(x + 90, GY - 70, 26, '#c8b080'); g.restore(); }
  g.restore();
  if (t > T.month - .3) bigNum(t, T.month, '3×', 'A MONTH, IN FULL KIT', 960, 200);
}
const CHORES = [['wood', 'CUT WOOD'], ['water', 'CARRY WATER'], ['walls', 'REPAIR WALLS'], ['drains', 'DIG DRAINS'], ['latrines', 'CLEAN LATRINES']];
function sceneWork(t) {
  camp('day', t); g.save(); cam(1.0, 960, 600);
  tentRows(GY + 40, 9, .8, 60, 230);
  for (let i = 0; i < 6; i++) soldier(220 + i * 300, GY + 260, 250, { dir: i % 2 ? -1 : 1, arm: Math.sin(t * 5 + i) > 0 ? 'up' : 'out', nohelm: true });
  g.restore();
  headline(t, 101.0, 106.4, 'NOT FIGHTING.', 'WORK.');
  CHORES.forEach(([k, txt], i) => { if (t > T[k] - .2) badge(t, T[k], txt, 260 + i * 350, 360 + (i % 2) * 110, 40); });
  if (t > T.carpenter - .3) { const k = ss(seg(t, T.carpenter - .3, T.carpenter + .2)); g.save(); g.globalAlpha = k; rect(560, 120, 800, 150, 'rgba(20,18,28,.85)'); g.font = F.cap(62); g.textAlign = 'center'; g.textBaseline = 'middle'; strokeText('CARPENTER · SMITH · CLERK', 960, 170, C.gold, 12); g.font = F.it(48); strokeText('excused the worst jobs', 960, 235, C.cream, 8); g.restore(); }
}
const DEDUCT = [['food', 'FOOD'], ['boots', 'BOOTS & STRAPS'], ['hay', 'HAY FOR THE ANIMALS'], ['saturnalia', 'SATURNALIA DINNER'], ['burial', 'BURIAL FUND']];
function scenePay(t) {
  sky('day'); rect(0, 0, W, H, '#3a3036');
  // the pay sheet
  rect(260, 90, 760, 760, '#e8dcbc'); g.fillStyle = '#3a2a1a'; g.font = F.cin(44); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('PAY RECORD · EGYPT · AD 81', 310, 160);
  rect(310, 200, 660, 4, '#8a7a5a');
  DEDUCT.forEach(([k, txt], i) => { const a = ss(seg(t, T[k] - .2, T[k] + .2)); if (a <= 0) return; g.globalAlpha = a; g.font = F.cap(44); g.fillStyle = '#3a2a1a'; g.fillText('− ' + txt, 330, 270 + i * 90); g.globalAlpha = 1; });
  if (t > T.savings - .2) { const a = ss(seg(t, T.savings - .2, T.savings + .2)); g.globalAlpha = a; g.font = F.cap(44); g.fillStyle = '#2a6a3a'; g.fillText('= SAVINGS', 330, 730); g.font = F.it(38); g.fillText('kept by the standard-bearer', 330, 785); g.globalAlpha = 1; }
  // the coin stack shrinking with every deduction
  const n = 14 - DEDUCT.reduce((s, [k]) => s + (t > T[k] ? 2 : 0), 0);
  for (let i = 0; i < n; i++) { g.fillStyle = '#c9a14a'; g.beginPath(); g.ellipse(1440, 760 - i * 34, 120, 30, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#a8803a'; g.fillRect(1320, 760 - i * 34, 240, 14); }
  if (t > T.burial + 1.2 && t < T.savings) badge(t, T.burial + 1.2, 'so your friends can bury you', 1440, 160, 40);
  if (t < T.food) headline(t, 120.3, 128.8, 'YOU PAY FOR', 'YOUR OWN LIFE');
}
function sceneLetter(t) {
  sky('rain'); hills('#6a727a'); ground('#6a7060', '#5a6052');
  // Vindolanda: a stone fort, rain
  rect(380, GY - 260, 1160, 260, '#8a8478'); for (let i = 0; i < 18; i++) rect(380 + i * 66, GY - 300, 40, 40, '#8a8478'); rect(880, GY - 160, 160, 160, '#3a3436');
  g.strokeStyle = 'rgba(200,210,225,.5)'; g.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = (hash(i) * W + t * 60) % W, y = (hash(i, 3) * H + t * 900) % H; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 30); g.stroke(); }
  if (t < T.socks - 2) label(t, T.vindolanda, 'VINDOLANDA · NORTHERN BRITAIN', 960, 140, 50);
  // the wooden tablet letter
  const k = ss(seg(t, 151.5, 152.5)); if (k > 0) { g.save(); g.globalAlpha = k; g.translate(960, 470 + (1 - k) * 40); rect(-380, -200, 760, 400, '#c8a87a'); rect(-4, -200, 8, 400, '#8a6a40'); g.strokeStyle = '#4a3a28'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-340, -140 + i * 50); g.bezierCurveTo(-200, -150 + i * 50, -100, -130 + i * 50, -40, -140 + i * 50); g.stroke(); g.beginPath(); g.moveTo(40, -140 + i * 50); g.bezierCurveTo(140, -150 + i * 50, 260, -130 + i * 50, 340, -140 + i * 50); g.stroke(); } g.restore(); }
  if (t > T.socks - .2) { badge(t, T.socks, 'SOCKS', 420, 760, 44, C.gold); badge(t, T.sandals, '2 PAIRS OF SANDALS', 920, 760, 40, C.gold); badge(t, T.under, '2 PAIRS OF UNDERPANTS', 1480, 760, 40, C.gold); }
}
function sceneBaths(t) {
  rect(0, 0, W, H, '#3a3036');
  const rooms = [['HOT', '#b8603a', T.hot], ['WARM', '#b8904a', T.warm], ['COLD', '#4a7aa0', T.cold]];
  rooms.forEach(([n, c, at], i) => { const x = 80 + i * 600; rect(x, 160, 560, 720, mixc('#e0d4bc', c, .25)); rect(x, 700, 560, 180, c);
    for (let j = 0; j < 3; j++) { circ(x + 120 + j * 160, 680, 40, '#d9a882'); rect(x + 80 + j * 160, 710, 80, 80, '#d9a882'); }
    if (i < 2) for (let j = 0; j < 6; j++) { const u = (t * .3 + j / 6) % 1; g.globalAlpha = .3 * (1 - u) * (i === 0 ? 1 : .6); circ(x + 100 + j * 70, 640 - u * 400, 30 + u * 40, '#ffffff'); g.globalAlpha = 1; }
    badge(t, at, n, x + 280, 240, 60, i === 0 ? '#ff9a6a' : i === 1 ? C.gold : '#9ac8f0'); });
  if (t < T.hot - .3) headline(t, 167.9, T.hot - .3, 'THE BATHS', null);
}
function sceneEvening(t) {
  camp('eve', t); g.save(); cam(1.08, 960, 650);
  tent(960, GY + 40, 2.2);
  flame(960, GY + 300, 120, t); glow(960, GY + 240, 600, 'rgba(255,150,70,.5)', 1);
  for (let i = 0; i < 6; i++) { const a = Math.PI * (.15 + i * .14), x = 960 + Math.cos(a) * 420 * (i < 3 ? -1 : 1) * (i % 3 === 0 ? 1 : .8); soldier(x, GY + 320 + (i % 2) * 20, 230, { dir: x < 960 ? 1 : -1, nohelm: true, arm: t > T.mend && i % 2 ? 'out' : null }); }
  g.restore();
  if (t > T.mend - .2) { badge(t, T.mend, 'MEND YOUR KIT', 700, 200, 48); badge(t, T.polish, 'POLISH', 1220, 200, 48); }
}
function sceneWatch(t) {
  camp('night', t); stars(t, 1); circ(1600, 160, 50, '#e8ecff');
  g.save(); cam(lerp(1.0, 1.15, seg(t, 189.7, 214)), 960, 600);
  tentRows(GY + 120, 9, 1.0, 80, 220);
  // the sentry on the rampart with a torch
  const nod = t > T.asleep - .5 && t < T.polybius ? Math.min(1, (t - T.asleep + .5) * 2) : 0;
  g.save(); g.translate(960, GY + 10); g.rotate(nod * .15); g.translate(-960, -(GY + 10)); soldier(960, GY + 10, 280, { dir: 1, crest: false }); g.restore();
  flame(1050, GY - 210, 40, t); glow(1050, GY - 230, 300, 'rgba(255,170,80,.6)', 1);
  g.restore();
  const wk = Math.min(4, 1 + Math.floor(seg(t, T.four - .2, T.four + 1.6) * 4));
  if (t > T.four - .3 && t < T.asleep - .5) { for (let i = 0; i < 4; i++) badge(t, T.four + i * .4, ['I', 'II', 'III', 'IV'][i], 660 + i * 200, 200, 60, i < wk ? C.gold : C.cream); }
  if (t > T.polybius - .2 && t < T.clubs) scroll(t, T.polybius, 'POLYBIUS', 'Histories, 6.37', 960, 210);
  if (t > T.clubs - .2) { stamp(t, T.clubs, 'FUSTUARIUM', 960, 190, '#d8402e', -.05, 80); const k = ss(seg(t, T.clubs + .5, T.clubs + .9)); if (k > 0) { g.save(); g.globalAlpha = k * (1 - ss(seg(t, 211.5, 212))); g.font = F.it(54); g.textAlign = 'center'; strokeText('beaten by your own comrades', 960, 300, C.cream, 9); g.restore(); } }
}
function sceneYears(t) {
  rect(0, 0, W, H, '#1e1a24');
  const n = t < T.twentyfive ? Math.round(lerp(1, 20, ss(seg(t, 214, T.twenty + .6)))) : Math.round(lerp(20, 25, ss(seg(t, T.twentyfive - .2, T.twentyfive + .8))));
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F.cap(260); strokeText(String(n), 960, 420, C.gold, 20); g.font = F.cin(60); strokeText('YEARS', 960, 590, C.cream, 10); g.restore();
  // the same day, over and over: trumpet, mill, post icons cycling
  const icons = ['TRUMPET', 'MILL', 'POST', 'WATCH']; const i = Math.floor(t * 3) % 4; badge(t, 214.2, icons[i], 960, 760, 54);
}
function sceneEnd(t) {
  const k = ss(seg(t, 225.8, 240));
  camp('eve', t); circ(1500, GY - 60, 100, '#ffcf8a'); glow(1500, GY - 60, 460, 'rgba(255,190,120,.5)', 1); palisade(GY, -100, W + 100, 110);
  g.save(); cam(lerp(1.2, 1.0, k), 960, 650); tentRows(GY + 120, 9, 1.0); tentRows(GY + 260, 9, 1.2, -20); soldier(960, GY + 330, 300, { dir: 1, crest: true }); g.restore();
  if (t > T.subscribe - .2 && t < T.title) { const a = pop(t, T.subscribe); g.save(); g.translate(960, 300); g.scale(a, a); g.fillStyle = '#c4302b'; g.beginPath(); g.roundRect(-220, -60, 440, 120, 20); g.fill(); g.font = F.cin(52); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('SUBSCRIBE', 0, 4); g.restore(); }
  title(t, T.title, DUR, 'A DAY IN THE', 'LEGION', 'Ordinary Lives · Rome, 1st century', 150);
}
const SCENES = { dawn: sceneDawn, tent: sceneTent, food: sceneFood, orders: sceneOrders, train: sceneTrain, march: sceneMarch, work: sceneWork, pay: scenePay, letter: sceneLetter, baths: sceneBaths, evening: sceneEvening, watch: sceneWatch, years: sceneYears, end: sceneEnd };
function overlay(t) { headline(t, .5, 7.5, 'A NORMAL DAY', 'IN THE LEGION'); }
boot({ DUR, SHOTS, SCENES, overlay, capEnd: T.title - .1 }).then(() => {
  // thumbnail: ?thumb → the drill post, big hook text
  if (!new URLSearchParams(location.search).has('thumb')) return;
  window.render = () => { g.setTransform(1, 0, 0, 1, 0, 0); sceneTrain(68.4); g.save(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = F.cap(120); strokeText('A NORMAL DAY', W / 2, 170, '#ffffff', 22); g.font = F.cap(130); strokeText('IN THE LEGION', W / 2, 320, C.gold, 22); g.restore(); };
});
