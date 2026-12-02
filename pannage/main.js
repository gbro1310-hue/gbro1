// Pannage — Ordinary Lives Short, flat 2D (flatlib.js). Autumn pigs in the lord's woods.
import { W, H, g, clamp, seg, ss, lerp, eob, hash, C, rect, poly, circ, glow, vgrad, mixc, person, flame, cam, headline, stamp, label, title, boot, strokeText, F } from './flatlib.js';
const DUR = 59.5;
const SHOTS = [
  { id: 'open', a: 0, b: 5.2 }, { id: 'eat', a: 5.2, b: 8.1 }, { id: 'acorns', a: 8.1, b: 15.2 }, { id: 'word', a: 15.2, b: 17.6 }, { id: 'lord', a: 17.6, b: 29.2 },
  { id: 'herd', a: 29.2, b: 37.2 }, { id: 'winter', a: 37.2, b: 43.8 }, { id: 'year', a: 43.8, b: 48.4 }, { id: 'end', a: 48.4, b: DUR },
];
const T = { woods: 4.3, eat: 7.1, acorns: 9.6, beech: 11.5, free: 14.6, pannage: 16.3, lord: 21.5, pay: 22.7, pig: 24.2, fee: 27.4, swineherd: 29.7, fatten: 34.5, heavy: 36.3,
  killed: 40.3, salted: 41.2, smoke: 42.7, meat: 46.0, year: 47.3, title: 55.9 };
const PIG = '#5a3a2a', PIGL = '#7a5440';

function pig(x, y, s, t, o = {}) {
  const ph = o.walk == null ? 0 : Math.sin(o.walk * Math.PI * 2), d = o.dir ?? 1, fat = o.fat ?? 1;
  g.save(); g.translate(x, y); g.scale(d * s, s);
  for (const lx of [-45, -25, 25, 45]) rect(lx - 6 + (lx > 0 ? ph : -ph) * 5, -30, 12, 30, '#3a2418');
  g.fillStyle = PIG; g.beginPath(); g.ellipse(0, -60, 75 * fat, 42 * fat, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = PIGL; g.beginPath(); g.ellipse(-10, -70, 50 * fat, 20 * fat, 0, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 7; i++) rect(-50 + i * 15, -100 * fat - 6, 3, 10, '#2a1810');
  poly([[60 * fat, -85], [105 * fat, -70], [110 * fat, -50], [60 * fat, -40]], PIG); rect(104 * fat, -66, 14, 18, '#c88a7a'); circ(82 * fat, -72, 4, '#1b1a24');
  poly([[62 * fat, -88], [72 * fat, -108], [80 * fat, -86]], '#3a2418');
  g.restore();
}
function oak(x, y, s, col = '#c8863a') { rect(x - 22 * s, y - 260 * s, 44 * s, 260 * s, '#5a3a20'); circ(x, y - 320 * s, 150 * s, col); circ(x - 110 * s, y - 260 * s, 100 * s, mixc(col, '#000000', .1)); circ(x + 110 * s, y - 270 * s, 110 * s, mixc(col, '#ffffff', .08)); }
function autumn(dark = 0) {
  g.fillStyle = vgrad(0, 1300, mixc('#8fa8c0', '#2a3048', dark), mixc('#f0d8a8', '#5a4a48', dark)); g.fillRect(0, 0, W, H);
  rect(-300, 1300, W + 600, 900, mixc('#8a7a3a', '#3a3428', dark)); rect(-300, 1300, W + 600, 24, mixc('#6a5a2a', '#2a2420', dark));
}
function acornsFall(t, a, n = 40) { for (let i = 0; i < n; i++) { const u = ((t - a) * .5 + hash(i)) % 1; if (t < a) return; const x = hash(i, 2) * W, y = 300 + u * 1100; g.save(); g.translate(x, y); g.rotate(u * 6); circ(0, 0, 12, '#8a5a2a'); rect(-10, -16, 20, 8, '#5a3a20'); g.restore(); } }
function village() { for (let i = 0; i < 3; i++) { const x = 80 + i * 330; rect(x, 1100, 260, 200, '#c8b890'); poly([[x - 20, 1100], [x + 280, 1100], [x + 130, 960]], '#a8904a'); rect(x + 100, 1200, 60, 100, '#5a3a20'); } }

function sceneOpen(t) {
  autumn(); g.save(); cam(lerp(1.0, 1.1, seg(t, 0, 5.2)), 540, 1300);
  village(); oak(900, 1300, .8); oak(1150, 1300, .9);
  person(380, 1520, 300, '#3f7a46', '#2c5a33', { hood: true, walk: t * 1.4, dir: 1 });
  pig(560, 1540, 1.0, t, { walk: t * 1.6, dir: 1 });
  g.restore();
}
function sceneEat(t) {
  autumn(); g.save(); cam(1.2, 540, 1300);
  oak(300, 1300, 1); oak(820, 1300, 1.1);
  pig(540, 1520, 1.4, t, { walk: t < T.eat ? t * 1.8 : null, dir: -1 });
  g.restore();
  if (t < T.eat - .3) stamp(t, 5.6, 'NOT RUNNING AWAY', W / 2, 520, '#d8402e', -.06, 64);
  else stamp(t, T.eat, 'EATING', W / 2, 520, '#3a8a4a', -.06, 84);
}
function sceneAcorns(t) {
  autumn(); g.save(); cam(lerp(1.0, 1.05, seg(t, 8.1, 15.2)), 540, 1200);
  oak(300, 1300, 1.1, '#c8863a'); oak(800, 1300, 1.0, '#b8702a');
  acornsFall(t, 8.4);
  for (let i = 0; i < 3; i++) pig(200 + i * 330, 1560, .9, t, { dir: i % 2 ? -1 : 1 });
  g.restore();
  label(t, T.acorns, 'ACORNS', 300, 330, 60); label(t, T.beech, 'BEECH NUTS', 780, 330, 60);
  if (t > T.free - .2) stamp(t, T.free, 'FREE FOOD', W / 2, 520, '#3a8a4a', -.06, 84);
}
function sceneWord(t) {
  autumn(.2); acornsFall(t, 15);
  const k = eob(seg(t, T.pannage - .3, T.pannage + .1)); if (k > 0) { g.save(); g.translate(W / 2, 760); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F.cap(150); strokeText('PANNAGE', 0, 0, C.gold, 18); g.font = F.it(56); strokeText('pigs in the woods, in autumn', 0, 130, C.cream, 9); g.restore(); }
}
function sceneLord(t) {
  autumn(); g.save(); cam(1.0, 540, 1200);
  // a fence and the lord's manor beyond the wood
  for (let x = -100; x < W + 100; x += 60) rect(x, 1240, 14, 120, '#6a4a2a'); rect(-100, 1260, W + 200, 12, '#6a4a2a'); rect(-100, 1310, W + 200, 12, '#6a4a2a');
  rect(620, 900, 380, 300, '#a8a090'); poly([[600, 900], [1020, 900], [810, 760]], '#5a4a48'); rect(780, 1080, 60, 120, '#3a2a20');
  person(820, 1500, 360, '#6a3a7a', '#4a2a5a', { cap: '#c9a14a', dir: -1, arm: t > T.pay ? 'out' : null });
  person(300, 1500, 300, '#3f7a46', '#2c5a33', { hood: true, dir: 1 });
  if (t > T.pig - .2 && t < T.fee - .2) { const u = ss(seg(t, T.pig, T.pig + 1.5)); pig(lerp(400, 700, u), 1540, .7, t, { walk: u < 1 ? t * 2 : null, dir: 1 }); }
  if (t > T.fee - .2) { const u = ss(seg(t, T.fee, T.fee + .8)); circ(lerp(400, 700, u), 1300 - Math.sin(u * Math.PI) * 150, 26, '#c9a14a'); }
  g.restore();
  if (t < T.lord + .5) headline(t, 17.8, T.lord + .4, "NOT YOUR", 'WOODS');
  if (t > T.pay - .2) { const k = ss(seg(t, T.pay - .2, T.pay + .2)); g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.font = F.cap(90); strokeText('YOU PAY', W / 2, 300, C.gold, 14); g.restore(); }
  label(t, T.pig, 'A PIG FOR SO MANY', W / 2, 420, 48); label(t, T.fee, 'OR A FEE EACH', W / 2, 500, 48);
}
function sceneHerd(t) {
  autumn(); g.save(); cam(lerp(1.0, 1.08, seg(t, 29.2, 37.2)), 540, 1300);
  oak(180, 1300, .9); oak(560, 1300, 1.0, '#b8702a'); oak(940, 1300, .9);
  acornsFall(t, 29, 20);
  const fat = 1 + .35 * ss(seg(t, T.fatten - .4, T.heavy));
  for (let i = 0; i < 7; i++) pig(80 + (i % 4) * 280 + (i > 3 ? 140 : 0), 1460 + (i > 3 ? 140 : 0), .7, t, { fat, dir: i % 2 ? -1 : 1, walk: Math.sin(t + i) > .5 ? t * 1.5 : null });
  person(900, 1420, 320, '#7a6a4a', '#5a4a30', { hood: true, dir: -1, arm: 'up' });
  g.restore();
  label(t, T.swineherd, 'THE SWINEHERD', W / 2, 330, 56);
  if (t > T.heavy - .2) stamp(t, T.heavy, 'HEAVY', W / 2, 520, '#3a8a4a', -.06, 90);
}
function sceneWinter(t) {
  g.fillStyle = vgrad(0, H, '#2a2228', '#141016'); g.fillRect(0, 0, W, H);
  g.save(); cam(1.0, 540, 1100);
  // the smokehouse: hams and sides of bacon hanging over a low fire
  rect(-100, 600, W + 200, 40, '#5a3a20');
  const n = t > T.smoke - .3 ? 5 : t > T.salted ? 3 : 1;
  for (let i = 0; i < n; i++) { const x = 180 + i * 180; rect(x - 2, 640, 4, 80, '#c8b890'); g.fillStyle = '#8a4a3a'; g.beginPath(); g.ellipse(x, 820, 60, 110, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#efe6d0'; g.beginPath(); g.ellipse(x, 930, 22, 18, 0, 0, Math.PI * 2); g.fill(); }
  flame(540, 1500, 90, t); glow(540, 1450, 600, 'rgba(255,140,60,.35)', 1);
  for (let i = 0; i < 12; i++) { const u = (t * .2 + i / 12) % 1; g.globalAlpha = .3 * (1 - u); circ(540 + Math.sin(u * 5 + i) * 200, 1400 - u * 900, 50 + u * 80, '#6a6070'); } g.globalAlpha = 1;
  g.restore();
  label(t, T.killed, 'BEFORE WINTER', W / 2, 300, 56); label(t, T.salted, 'SALTED', 320, 420, 60); label(t, T.smoke, 'SMOKED', 760, 420, 60);
}
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
function sceneYear(t) {
  autumn(.6);
  MONTHS.forEach((m, i) => { const k = eob(seg(t, 44.2 + i * .18, 44.5 + i * .18)); if (k <= 0) return; const x = 190 + (i % 4) * 233, y = 620 + Math.floor(i / 4) * 260; g.save(); g.translate(x, y); g.scale(k, k); rect(-90, -100, 180, 200, '#e8dcbc'); g.font = F.cin(46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2a1a'; g.fillText(m, 0, -50); g.fillStyle = '#8a4a3a'; g.beginPath(); g.ellipse(0, 30, 40, 50, 0, 0, Math.PI * 2); g.fill(); g.restore(); });
  headline(t, 44.0, 48.2, 'MEAT FOR', 'THE WHOLE YEAR');
}
function sceneEnd(t) {
  autumn(.3 * ss(seg(t, 48.4, 56))); g.save(); cam(lerp(1.2, 1.0, ss(seg(t, 48.4, 54))), 540, 1300);
  village(); oak(900, 1300, .8); oak(1150, 1300, .9);
  person(380, 1520, 300, '#3f7a46', '#2c5a33', { hood: true, dir: -1 });
  pig(600, 1540, 1.0, t, { dir: -1, fat: 1.3 });
  g.restore();
  title(t, T.title, DUR, 'ONE PIG', 'AT A TIME', 'Ordinary Lives · England, 1200s', 130);
}
const SCENES = { open: sceneOpen, eat: sceneEat, acorns: sceneAcorns, word: sceneWord, lord: sceneLord, herd: sceneHerd, winter: sceneWinter, year: sceneYear, end: sceneEnd };
function overlay(t) { headline(t, .5, 5.0, 'YOUR PIG GOES', 'TO THE WOODS'); }
boot({ DUR, SHOTS, SCENES, overlay, capEnd: T.title - .1 });
