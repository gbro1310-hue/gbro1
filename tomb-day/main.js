// The Tomb Builders — Ordinary Lives long video (16:9), flat 2D (flatlib.js). Deir el-Medina, c. 1200 BC.
import { W, H, g, clamp, seg, ss, lerp, eob, hash, C, rect, poly, circ, glow, vgrad, mixc, person, flame, cam, stars, headline, stamp, label, title, boot, strokeText, F } from './flatlib.js';
const DUR = 231.5;
const SHOTS = [
  { id: 'village', a: 0, b: 18.2 }, { id: 'paid', a: 18.2, b: 36.0 }, { id: 'week', a: 36.0, b: 51.2 }, { id: 'crew', a: 51.2, b: 66.0 },
  { id: 'wicks', a: 66.0, b: 80.7 }, { id: 'copper', a: 80.7, b: 95.2 }, { id: 'paint', a: 95.2, b: 111.5 }, { id: 'absence', a: 111.5, b: 131.1 },
  { id: 'ostraca', a: 131.1, b: 150.6 }, { id: 'pay', a: 150.6, b: 169.2 }, { id: 'strike', a: 169.2, b: 189.4 }, { id: 'home', a: 189.4, b: 201.5 },
  { id: 'again', a: 201.5, b: 213.3 }, { id: 'end', a: 213.3, b: DUR },
];
const T = { slave: 19.0, seventy: 25.1, donkeys: 31.7, ten: 36.7, eight: 38.4, cliffs: 44.2, huts: 48.0, right: 53.5, left: 54.4, foreman: 61.7, scribe: 62.6, wicks: 70.5, one: 72.4,
  copper: 82.0, weighed: 90.6, plaster: 95.6, red: 100.1, black: 102.6, painters: 104.2, register: 118.9, scorpion: 121.1, beer: 123.3, embalm: 124.3, wife: 127.0, drink: 129.1,
  ostraca: 134.6, shopping: 138.8, cat: 144.3, grain: 151.4, fish: 157.6, coffin: 163.9, year29: 171.4, tools: 177.0, hungry: 180.8, strike: 188.2, shrine: 195.3, kitchen: 196.1, roof: 198.7,
  path: 205.2, wicks2: 206.9, meet: 212.0, subscribe: 224.7, title: 226.4 };
const GY = 820, SAND = '#d8b878', SAND2 = '#c09a5a', CLIFF = '#c8925a', CLIFFD = '#a87040', LINEN = '#efe6d0', LINEND = '#c8bca0', SKIN = '#b07a52';

function worker(x, y, h, o = {}) { person(x, y, h, LINEN, LINEND, { skin: SKIN, belt: '#c9a14a', ...o }); }
function scribeFig(x, y, h, o = {}) { person(x, y, h, '#f4f0e4', '#d8d0bc', { skin: SKIN, cap: '#1b1a24', ...o }); }
function desert(mode = 'day') {
  const P = { dawn: ['#3a4a7a', '#f0b080'], day: ['#7ab0d8', '#f4e4c0'], eve: ['#4a3a6a', '#f09a5a'], night: ['#0a1020', '#24304e'] }[mode];
  g.fillStyle = vgrad(0, GY, P[0], P[1]); g.fillRect(0, 0, W, H);
  poly([[-100, GY], [-100, 420], [200, 360], [520, 470], [760, 330], [1100, 450], [1400, 300], [1700, 420], [2100, 380], [2100, GY]], mode === 'night' ? '#3a2e2a' : CLIFF);
  poly([[-100, GY], [-100, 560], [400, 520], [900, 600], [1300, 540], [2100, 600], [2100, GY]], mode === 'night' ? '#2a2220' : CLIFFD);
  rect(-100, GY, W + 200, H - GY + 100, mode === 'night' ? '#4a3a2a' : SAND); rect(-100, GY + 140, W + 200, 16, SAND2);
}
function village(x0, y, n = 9, lit = 0) {
  rect(x0 - 40, y - 150, n * 170 + 60, 150, '#c8a06a');
  for (let i = 0; i < n; i++) { const x = x0 + i * 170; rect(x, y - 190, 150, 190, i % 2 ? '#e0c890' : '#d8bc80'); rect(x + 55, y - 90, 40, 90, '#4a3426'); rect(x + 20, y - 170, 30, 24, lit ? '#f2b450' : '#4a3426'); }
}
function donkey(x, y, s, t, walk = true) {
  const ph = walk ? Math.sin(t * 9) : 0;
  for (const dx of [-.4, -.25, .25, .4]) rect(x + dx * s * 100 - 5 + ph * 4 * Math.sign(dx), y - 50 * s, 10, 50 * s, '#6a6058');
  g.fillStyle = '#8a8078'; g.beginPath(); g.ellipse(x, y - 70 * s, 60 * s, 28 * s, 0, 0, Math.PI * 2); g.fill();
  poly([[x + 50 * s, y - 85 * s], [x + 85 * s, y - 115 * s], [x + 95 * s, y - 100 * s], [x + 62 * s, y - 62 * s]], '#8a8078'); poly([[x + 80 * s, y - 114 * s], [x + 76 * s, y - 145 * s], [x + 88 * s, y - 116 * s]], '#6a6058');
  for (const sx of [-1, 1]) { g.fillStyle = '#b8603a'; g.beginPath(); g.ellipse(x + sx * 30 * s, y - 70 * s, 18 * s, 26 * s, 0, 0, Math.PI * 2); g.fill(); }
}
function badge(t, at, text, x, y, size = 46, col = C.cream) { const k = eob(seg(t, at - .1, at + .25)); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.font = F.cin(size); g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(text).width + 50; g.fillStyle = 'rgba(20,18,28,.85)'; g.fillRect(-w / 2, -size * .8, w, size * 1.6); g.strokeStyle = C.gold; g.lineWidth = 3; g.strokeRect(-w / 2, -size * .8, w, size * 1.6); g.fillStyle = col; g.fillText(text, 0, 3); g.restore(); }
function tombBg(dark = 0) { rect(0, 0, W, H, mixc('#c8a878', '#120c08', dark)); rect(0, 0, W, 140, mixc('#a88858', '#0a0604', dark)); rect(0, 860, W, 220, mixc('#a88858', '#0a0604', dark)); }
function lamp(x, y, t, k = 1) { rect(x - 30, y, 60, 18, '#c8a070'); if (k > 0) { flame(x, y, 34 * k, t, 1, x); glow(x, y - 20, 380 * k, 'rgba(255,170,80,.6)', k); } }

function sceneVillage(t) {
  desert('dawn'); g.save(); cam(lerp(1.0, 1.12, seg(t, 0, 18.2)), 960, 700);
  circ(1500, 560, 90, '#ffcf8a'); glow(1500, 560, 420, 'rgba(255,190,120,.45)', 1);
  village(280, GY + 40, 9, 1);
  for (let i = 0; i < 6; i++) { const u = ss(seg(t, 2 + i * .5, 6 + i * .5)); worker(lerp(380 + i * 220, 300 + i * 260, u), GY + 230, 220, { walk: u > 0 && u < 1 ? t * 1.5 + i : null, dir: 1 }); }
  g.restore();
  headline(t, .5, 9.5, 'THE TOMB', 'BUILDERS');
  label(t, 9.8, 'DEIR EL-MEDINA · c. 1200 BC', 960, 140, 52);
}
function scenePaid(t) {
  desert('day'); g.save(); cam(1.0, 960, 600);
  village(110, GY + 40, 10);
  if (t > T.donkeys - .3) { const u = seg(t, T.donkeys - .3, 36); for (let i = 0; i < 3; i++) donkey(lerp(-200, 900, u) - i * 260, GY + 300, 1.4, t + i); worker(lerp(-60, 1040, u), GY + 310, 230, { walk: t * 1.6 }); }
  g.restore();
  if (t < T.seventy - .3) stamp(t, T.slave, 'NOT SLAVES', 960, 220, '#3a8a4a', -.05, 80);
  if (t > T.seventy - .3 && t < T.donkeys - .3) { const n = Math.round(lerp(1, 70, ss(seg(t, T.seventy - .2, T.seventy + 1.4)))); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F.cap(150); strokeText(String(n), 960, 200, C.gold, 18); g.font = F.cin(44); strokeText('HOUSES', 960, 300, C.cream, 9); g.restore(); }
  if (t > T.donkeys) badge(t, T.donkeys + .4, 'EVERY JAR IS COUNTED', 960, 200, 52, C.gold);
}
function sceneWeek(t) {
  desert('day'); g.save(); cam(lerp(1.0, 1.1, seg(t, 42, 51)), 960, 560);
  // the path over the cliffs and the huts on the ridge
  g.strokeStyle = '#efd8a8'; g.lineWidth = 10; g.setLineDash([22, 16]); g.beginPath(); g.moveTo(200, GY + 100); g.bezierCurveTo(600, 700, 800, 380, 1200, 360); g.lineTo(1700, 420); g.stroke(); g.setLineDash([]);
  if (t > T.huts - .3) for (let i = 0; i < 5; i++) { const k = ss(seg(t, T.huts - .2 + i * .1, T.huts + .2 + i * .1)); g.globalAlpha = k; rect(1100 + i * 90, 300, 70, 56, '#e0c890'); rect(1125 + i * 90, 326, 20, 30, '#4a3426'); g.globalAlpha = 1; }
  if (t > T.cliffs - .5) { const u = seg(t, T.cliffs - .5, 50); for (let i = 0; i < 4; i++) { const v = clamp(u - i * .06), x = lerp(200, 1200, v), y = lerp(GY + 100, 360, Math.sin(v * Math.PI / 2)); worker(x, y, 120, { walk: t * 1.6 + i, dir: 1 }); } }
  g.restore();
  // the ten-day week
  if (t < T.cliffs - .4) { for (let i = 0; i < 10; i++) { const k = eob(seg(t, T.ten - .2 + i * .1, T.ten + .1 + i * .1)); if (k <= 0) continue; const x = 420 + i * 120, work = i < 8; g.save(); g.translate(x, 260); g.scale(k, k); rect(-50, -60, 100, 120, work && t > T.eight - .2 ? '#c9a14a' : '#e8dcbc'); g.font = F.cin(36); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2a1a'; g.fillText(String(i + 1), 0, 0); g.restore(); }
    if (t > T.eight) { label(t, T.eight, '8 WORK', 840, 400, 50); label(t, T.eight + .9, '2 REST', 1440, 400, 50); } }
}
function corridor(t, dark = 0) {
  tombBg(dark);
  // perspective corridor into the rock
  poly([[0, 140], [W, 140], [1220, 380], [700, 380]], mixc('#b89868', '#0a0604', dark)); poly([[0, 860], [W, 860], [1220, 640], [700, 640]], mixc('#9a7a4a', '#0a0604', dark));
  poly([[0, 140], [700, 380], [700, 640], [0, 860]], mixc('#d8b888', '#140c08', dark)); poly([[W, 140], [1220, 380], [1220, 640], [W, 860]], mixc('#ccac7c', '#140c08', dark));
  rect(700, 380, 520, 260, mixc('#5a4028', '#000000', dark));
}
function sceneCrew(t) {
  corridor(t, .1);
  for (let i = 0; i < 3; i++) { worker(200 + i * 140, 840, 260 - i * 30, { dir: -1, arm: Math.sin(t * 6 + i) > 0 ? 'up' : 'out' }); worker(1720 - i * 140, 840, 260 - i * 30, { dir: 1, arm: Math.sin(t * 6 + i + 1) > 0 ? 'up' : 'out' }); }
  if (t > T.foreman - .3) worker(960, 880, 300, { cap: '#3a5a8a', arm: 'out' });
  if (t > T.scribe - .3) { scribeFig(1140, 880, 260); rect(1160, 720, 70, 50, '#efe6d0'); }
  label(t, T.right, 'RIGHT SIDE', 360, 200, 54); label(t, T.left, 'LEFT SIDE', 1560, 200, 54);
  if (t > T.foreman - .2) badge(t, T.foreman, 'FOREMAN', 960, 260, 46); if (t > T.scribe - .2) badge(t, T.scribe, 'SCRIBE: WRITES EVERYTHING', 960, 360, 46, C.gold);
}
function sceneWicks(t) {
  const lit = ss(seg(t, T.wicks - .5, T.wicks + .5));
  corridor(t, .85 - lit * .5);
  lamp(420, 820, t, lit); lamp(1500, 820, t, lit);
  for (let i = 0; i < 2; i++) worker(560 + i * 800, 860, 260, { dir: i ? 1 : -1, arm: 'up' });
  if (t > T.one - .3) { const n = Math.min(24, Math.floor(seg(t, T.one - .2, 79) * 30)); for (let i = 0; i < n; i++) rect(640 + (i % 12) * 54, 200 + Math.floor(i / 12) * 70, 8, 50, '#efe6d0'); badge(t, T.one, 'EVERY WICK COUNTED', 960, 380, 50, C.gold); }
  if (t > 76) stamp(t, 76.5, 'LIGHT = STATE SUPPLY', 960, 520, '#d8402e', -.05, 64);
}
function sceneCopper(t) {
  tombBg(.2);
  const hit = Math.sin(t * 8);
  rect(1060, 200, 600, 700, '#d8b888'); for (let i = 0; i < 20; i++) circ(1100 + hash(i) * 260, 420 + hash(i, 2) * 300, 6, '#a88858');
  worker(760, 960, 520, { dir: 1, arm: hit > 0 ? 'up' : 'out' });
  g.save(); g.translate(960, 520); g.rotate(-.3); rect(0, -10, 140, 20, '#c87a4a'); g.restore();
  g.save(); g.translate(920 + Math.max(0, hit) * 30, 470 - Math.max(0, hit) * 60); rect(-30, -50, 60, 90, '#8a6a40'); g.restore();
  label(t, T.copper, 'COPPER CHISEL · WOODEN MALLET', 960, 140, 48);
  if (t > T.weighed - .4) { const k = ss(seg(t, T.weighed - .4, T.weighed)); g.save(); g.globalAlpha = k; rect(240, 380, 520, 420, 'rgba(20,18,28,.88)'); rect(490, 430, 20, 260, '#c9a14a'); rect(320, 440, 360, 14, '#c9a14a'); const tilt = Math.sin(t * 2) * 8; rect(300, 520 + tilt, 120, 12, '#c9a14a'); rect(580, 520 - tilt, 120, 12, '#c9a14a'); rect(330, 490 + tilt, 60, 30, '#c87a4a'); g.font = F.cin(42); g.textAlign = 'center'; g.fillStyle = C.gold; g.fillText('WEIGHED', 500, 760); g.restore(); }
}
function egyptFigure(x, y, s, col, stroke, k = 1) { // a profile figure on the wall, drawn progressively
  g.save(); g.globalAlpha = k; g.strokeStyle = stroke; g.lineWidth = 5; g.fillStyle = col;
  g.beginPath(); g.arc(x, y - 260 * s, 34 * s, 0, Math.PI * 2); if (col) g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - 40 * s, y - 220 * s); g.lineTo(x + 40 * s, y - 220 * s); g.lineTo(x + 26 * s, y - 80 * s); g.lineTo(x - 26 * s, y - 80 * s); g.closePath(); if (col) g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - 20 * s, y - 80 * s); g.lineTo(x - 30 * s, y); g.moveTo(x + 20 * s, y - 80 * s); g.lineTo(x + 40 * s, y); g.stroke(); g.restore();
}
function scenePaint(t) {
  tombBg(.1);
  const pl = ss(seg(t, T.plaster - .2, T.plaster + 1.2)); rect(260, 180, 1400 * pl, 640, '#f0e6cc');
  // grid lines
  if (t > T.red - .6) { g.strokeStyle = 'rgba(200,60,40,.35)'; g.lineWidth = 2; for (let x = 300; x < 1640; x += 60) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x, 800); g.stroke(); } }
  const red = ss(seg(t, T.red - .6, T.red + .8)), blk = ss(seg(t, T.black - .2, T.black + .8)), pnt = ss(seg(t, T.painters, T.painters + 2.5));
  for (let i = 0; i < 4; i++) { const x = 480 + i * 320; egyptFigure(x, 760, 1.6, null, '#c83a2a', red); if (blk > 0) egyptFigure(x + 8, 760, 1.6, null, '#1b1a24', blk * (i % 2 ? 1 : .6)); if (pnt > 0) egyptFigure(x + 8, 760, 1.6, ['#c8783a', '#3a6aa0', '#c8a03a', '#3a8a6a'][i], '#1b1a24', pnt); }
  label(t, T.plaster, 'PLASTER', 330, 110, 44); label(t, T.red, 'RED: DRAFT', 760, 110, 44); label(t, T.black, 'BLACK: CORRECTIONS', 1240, 110, 44); label(t, T.painters, 'PAINT', 1660, 110, 44);
}
const ABS = [['scorpion', 'STUNG BY A SCORPION'], ['beer', 'BREWING BEER'], ['embalm', 'EMBALMING HIS BROTHER'], ['wife', 'HIS WIFE WAS UNWELL'], ['drink', 'DRINKING WITH A FRIEND']];
function sceneAbsence(t) {
  rect(0, 0, W, H, '#3a3036');
  // a big limestone flake (ostracon) with the register
  g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(300, 140); g.lineTo(1640, 110); g.lineTo(1700, 520); g.lineTo(1580, 860); g.lineTo(380, 880); g.lineTo(240, 480); g.closePath(); g.fill();
  g.font = F.cin(46); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#3a2a1a'; g.fillText('ABSENT FROM WORK', 420, 210);
  ABS.forEach(([k, txt], i) => { const a = ss(seg(t, T[k] - .3, T[k] + .1)); if (a <= 0) return; g.globalAlpha = a; g.font = F.cap(48); g.fillStyle = i === 4 ? '#8a2a20' : '#3a2a1a'; g.fillText('— ' + txt, 440, 310 + i * 100); g.globalAlpha = 1; });
  if (t < T.scorpion - .5) headline(t, 111.8, T.scorpion - .5, 'WHO DID NOT', 'COME TO WORK');
  if (t > T.register - .2 && t < T.scorpion - .4) badge(t, T.register, 'THE REGISTER', 960, 470, 56, C.gold);
}
function sceneOstraca(t) {
  desert('day'); rect(0, GY - 40, W, H, SAND);
  for (let i = 0; i < 40; i++) { const x = hash(i) * W, y = GY + hash(i, 2) * 240, s = 30 + hash(i, 3) * 40; g.fillStyle = i % 3 ? '#b86a3a' : '#e8dcc0'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y - s * .4); g.lineTo(x + s * 1.3, y + s * .3); g.lineTo(x + s * .3, y + s * .5); g.closePath(); g.fill(); }
  const items = [[T.shopping, 'SHOPPING LISTS'], [T.shopping + .7, 'LOANS'], [T.shopping + 1.4, 'LETTERS'], [T.shopping + 2.1, 'COMPLAINTS']];
  items.forEach(([at, txt], i) => { if (t > at - .2) badge(t, at, txt, 360 + i * 400, 380, 44); });
  if (t > T.cat - .4) { const k = ss(seg(t, T.cat - .4, T.cat + .2)); g.save(); g.globalAlpha = k; g.translate(960, 600); rect(-260, -150, 520, 300, '#e8dcc0'); g.strokeStyle = '#1b1a24'; g.lineWidth = 5;
    g.beginPath(); g.arc(-80, -40, 34, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(-104, -66); g.lineTo(-96, -90); g.lineTo(-84, -72); g.moveTo(-60, -70); g.lineTo(-56, -94); g.lineTo(-44, -66); g.stroke(); g.beginPath(); g.ellipse(-80, 50, 50, 70, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(-60, 0); g.lineTo(-20, 30); g.stroke();
    for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(60 + i * 60, 60, 30, 20, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(80 + i * 60, 50); g.lineTo(90 + i * 60, 10); g.stroke(); }
    g.restore(); badge(t, T.cat + .5, 'A CAT HERDING GEESE', 960, 820, 44, C.gold); }
  if (t < T.shopping - .5) label(t, T.ostraca, 'OSTRACA: NOTEPAPER', 960, 180, 60);
}
function scenePay(t) {
  desert('day'); g.save(); cam(1.0, 960, 600);
  for (let i = 0; i < 5; i++) { const k = ss(seg(t, T.grain - .4 + i * .15, T.grain + i * .15)); g.globalAlpha = k; g.fillStyle = '#c8b080'; g.beginPath(); g.ellipse(420 + i * 150, GY + 160, 70, 90, 0, 0, Math.PI * 2); g.fill(); rect(395 + i * 150, GY + 60, 50, 20, '#8a6a40'); g.globalAlpha = 1; }
  if (t > T.coffin - .4) { const k = ss(seg(t, T.coffin - .4, T.coffin + .3)); g.globalAlpha = k; g.fillStyle = '#c8903a'; g.beginPath(); g.ellipse(1420, GY + 60, 110, 300, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a6aa0'; g.fillRect(1330, GY - 120, 180, 40); circ(1420, GY - 170, 70, '#e0b060'); g.globalAlpha = 1; }
  g.restore();
  badge(t, T.grain, 'WHEAT → BREAD', 520, 200, 44, C.gold); badge(t, T.grain + 1.2, 'BARLEY → BEER', 1000, 200, 44, C.gold);
  if (t > T.fish - .2 && t < T.coffin - .4) badge(t, T.fish, '+ FISH · VEGETABLES · WOOD · CLOTHES', 960, 320, 40);
  if (t > T.coffin) badge(t, T.coffin + .3, 'SIDE JOB > A MONTH\'S PAY', 1420, 320, 40, C.gold);
}
function sceneStrike(t) {
  desert('eve'); g.save(); cam(lerp(1.0, 1.1, seg(t, 169.2, 189.4)), 960, 620);
  // a temple pylon and the workers sitting behind it
  poly([[620, GY], [880, GY], [850, 300], [650, 300]], '#c8a06a'); poly([[1040, GY], [1300, GY], [1270, 300], [1070, 300]], '#c8a06a'); rect(880, 460, 160, 360, '#b8905a');
  const sit = t > T.tools;
  for (let i = 0; i < 8; i++) { const x = 260 + i * 200; if (sit) { worker(x, GY + 260, 200, { dir: i % 2 ? -1 : 1, arm: t > T.hungry - .5 && i % 3 === 0 ? 'up' : null }); } else worker(x, GY + 260, 220, { walk: t * 1.6 + i, dir: 1 }); }
  if (t > T.tools - .5) for (let i = 0; i < 5; i++) { g.save(); g.translate(300 + i * 320, GY + 290); g.rotate(.6); rect(-40, -6, 80, 12, '#c87a4a'); g.restore(); }
  g.restore();
  label(t, T.year29, 'YEAR 29 OF RAMESSES III · 1157 BC', 960, 140, 48);
  if (t > T.hungry - .3 && t < T.strike - .5) stamp(t, T.hungry, 'WE ARE HUNGRY!', 960, 300, '#d8402e', -.05, 80);
  if (t > T.strike - .3) stamp(t, T.strike, 'FIRST RECORDED STRIKE', 960, 300, '#d8402e', -.05, 74);
}
function sceneHome(t) {
  desert('eve'); g.save(); cam(1.0, 960, 560);
  // the house in cross-section: front room with shrine, kitchen open to the sky, roof
  rect(360, 360, 1200, 460, '#e0c890'); rect(360, 330, 1200, 40, '#a8804a');
  rect(400, 420, 380, 380, '#efe0b8'); rect(810, 420, 340, 380, '#efe0b8'); rect(1180, 420, 340, 380, mixc('#efe0b8', '#f0a060', .2));
  rect(520, 520, 120, 140, '#c8903a'); circ(580, 560, 20, C.gold);
  flame(1350, 780, 60, t); rect(1290, 780, 120, 20, '#8a6a40');
  person(950, 800, 260, LINEN, LINEND, { skin: SKIN }); person(700, 330, 160, '#c8783a', '#a85a2a', { skin: SKIN });
  g.restore();
  badge(t, T.shrine, 'SHRINE', 580, 300, 44); badge(t, T.kitchen, 'KITCHEN · OPEN SKY', 1350, 300, 40); badge(t, T.roof, 'ROOF · SUMMER BED', 700, 200, 40, C.gold);
}
function sceneAgain(t) {
  tombBg(.6);
  const depth = ss(seg(t, 202, 212));
  poly([[300, 140], [1620, 140], [960 + 260 * (1 - depth), 500], [960 - 260 * (1 - depth), 500]], '#2a1c12');
  lamp(960, 760, t, 1);
  const icons = ['THE PATH', 'THE WICKS', 'THE TOMB']; badge(t, 201.8, icons[Math.floor(t * 1.5) % 3], 960, 220, 56);
  if (t > T.meet - .3) stamp(t, T.meet, 'A KING YOU WILL NEVER MEET', 960, 420, '#d8402e', -.04, 56);
}
function sceneEnd(t) {
  desert(t < 222 ? 'eve' : 'night'); if (t > 222) stars(t, ss(seg(t, 222, 226)));
  g.save(); cam(lerp(1.2, 1.0, ss(seg(t, 213.3, 222))), 960, 600);
  circ(600, 520, 90, '#ffcf8a'); village(280, GY + 40, 9, t > 220 ? 1 : 0);
  g.restore();
  if (t > T.subscribe - .2 && t < T.title) { const a = eob(seg(t, T.subscribe - .1, T.subscribe + .25)); g.save(); g.translate(960, 300); g.scale(a, a); g.fillStyle = '#c4302b'; g.beginPath(); g.roundRect(-220, -60, 440, 120, 20); g.fill(); g.font = F.cin(52); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('SUBSCRIBE', 0, 4); g.restore(); }
  title(t, T.title, DUR, 'THE TOMB', 'BUILDERS', 'Ordinary Lives · Deir el-Medina, c. 1200 BC', 150);
}
const SCENES = { village: sceneVillage, paid: scenePaid, week: sceneWeek, crew: sceneCrew, wicks: sceneWicks, copper: sceneCopper, paint: scenePaint, absence: sceneAbsence, ostraca: sceneOstraca, pay: scenePay, strike: sceneStrike, home: sceneHome, again: sceneAgain, end: sceneEnd };
function overlay() {}
boot({ DUR, SHOTS, SCENES, overlay, capEnd: T.title - .1 }).then(() => {
  if (!new URLSearchParams(location.search).has('thumb')) return;
  window.render = () => { g.setTransform(1, 0, 0, 1, 0, 0); scenePaint(108); g.save(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = F.cap(118); strokeText('YOU BUILD', W / 2, 330, '#ffffff', 22); g.font = F.cap(128); strokeText("A PHARAOH'S TOMB", W / 2, 480, C.gold, 22); g.restore(); };
});
