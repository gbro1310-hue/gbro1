// Your Pay Is Late — Ordinary Lives Short, flat 2D (flatlib.js). The Deir el-Medina strike, year 29 of Ramesses III.
import { W, H, g, clamp, seg, ss, lerp, eob, hash, C, rect, poly, circ, glow, vgrad, mixc, person, flame, cam, headline, stamp, label, title, boot, strokeText, F } from './flatlib.js';
const DUR = 59.5;
const SHOTS = [
  { id: 'open', a: 0, b: 7.0 }, { id: 'late', a: 7.0, b: 9.2 }, { id: 'grain', a: 9.2, b: 15.9 }, { id: 'none', a: 15.9, b: 20.4 }, { id: 'walk', a: 20.4, b: 29.5 },
  { id: 'scribe', a: 29.5, b: 33.2 }, { id: 'shout', a: 33.2, b: 39.8 }, { id: 'again', a: 39.8, b: 44.3 }, { id: 'first', a: 44.3, b: 48.6 }, { id: 'end', a: 48.6, b: DUR },
];
const T = { late: 8.3, coins: 10.6, grain: 11.5, bread: 12.8, beer: 13.9, month: 14.8, notcome: 17.5, last: 19.3, tools: 22.8, walk: 24.1, sit: 25.4, temples: 26.5, back: 28.5,
  scribe: 29.9, papyrus: 32.0, hungry: 34.6, clothes: 36.2, fish: 37.3, veg: 38.2, officials: 40.1, again: 42.5, again2: 43.2, first: 45.0, wrote: 47.1, title: 55.9 };
const SAND = '#d8b878', CLIFF = '#c8925a', CLIFFD = '#a87040', LINEN = '#efe6d0', LINEND = '#c8bca0', SKIN = '#b07a52', GY = 1300;
function worker(x, y, h, o = {}) { person(x, y, h, LINEN, LINEND, { skin: SKIN, belt: '#c9a14a', ...o }); }
function sitter(x, y, s) { rect(x - 40 * s, y - 60 * s, 80 * s, 60 * s, LINEN); rect(x - 50 * s, y - 20 * s, 100 * s, 20 * s, LINEND); circ(x, y - 90 * s, 30 * s, SKIN); }
function valley(mode = 'day') {
  const P = { day: ['#7ab0d8', '#f4e4c0'], eve: ['#4a3a6a', '#f09a5a'] }[mode];
  g.fillStyle = vgrad(0, GY, P[0], P[1]); g.fillRect(0, 0, W, H);
  poly([[-100, GY], [-100, 700], [300, 600], [600, 760], [900, 560], [1200, 700], [1200, GY]], CLIFF); poly([[-100, GY], [-100, 950], [500, 900], [1200, 980], [1200, GY]], CLIFFD);
  rect(-100, GY, W + 200, 700, SAND);
}
function sack(x, y, s, full = 1) { g.fillStyle = '#c8b080'; g.beginPath(); g.ellipse(x, y - 80 * s * full, 70 * s, 90 * s * full, 0, 0, Math.PI * 2); g.fill(); rect(x - 26 * s, y - 175 * s * full, 52 * s, 20 * s, '#8a6a40'); }
function sceneOpen(t) {
  valley(); g.save(); cam(lerp(1.0, 1.15, seg(t, 0, 7)), 540, 1150);
  g.fillStyle = '#2a1c12'; g.beginPath(); g.moveTo(400, GY); g.lineTo(400, 1080); g.arc(540, 1080, 140, Math.PI, 0); g.lineTo(680, GY); g.closePath(); g.fill();
  worker(300, GY + 160, 340, { arm: Math.sin(t * 6) > 0 ? 'up' : 'out', dir: 1 }); worker(780, GY + 160, 340, { dir: -1, arm: 'out' });
  g.restore();
  label(t, 1.0, 'VALLEY OF THE KINGS · 1157 BC', W / 2, 520, 44);
}
function sceneLate(t) { valley(); g.save(); cam(1.3, 540, 1250); worker(540, GY + 180, 420, { dir: 1 }); g.restore(); stamp(t, T.late, 'PAY IS LATE', W / 2, 520, '#d8402e', -.06, 96); }
function sceneGrain(t) {
  valley(); g.save(); cam(1.0, 540, 1250);
  for (let i = 0; i < 4; i++) { const k = ss(seg(t, T.grain - .4 + i * .15, T.grain + i * .15)); g.globalAlpha = k; sack(240 + i * 200, GY + 200, 1.1); g.globalAlpha = 1; }
  g.restore();
  if (t < T.grain - .3) stamp(t, T.coins, 'NOT COINS', W / 2, 460, '#d8402e', -.06, 84);
  else { label(t, T.grain, 'GRAIN', W / 2, 330, 90); label(t, T.bread, 'WHEAT → BREAD', W / 2, 460, 54); label(t, T.beer, 'BARLEY → BEER', W / 2, 550, 54); label(t, T.month, 'EVERY MONTH', W / 2, 650, 54); }
}
function sceneNone(t) {
  valley(); g.save(); cam(1.0, 540, 1250); rect(200, 1000, 680, 360, '#c8a06a'); rect(260, 1060, 560, 300, '#3a2818'); g.restore();
  const months = ['THIS MONTH', 'LAST MONTH']; months.forEach((m, i) => { const at = i ? T.last : T.notcome; const k = eob(seg(t, at - .2, at + .2)); if (k <= 0) return; g.save(); g.translate(W / 2, 400 + i * 190); g.scale(k, k); rect(-260, -70, 520, 140, '#e8dcbc'); g.font = F.cin(54); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2a1a'; g.fillText(m, -30, 4); g.restore(); stampX(W / 2 + 190, 400 + i * 190, k); });
}
function stampX(x, y, k) { if (k <= 0) return; g.save(); g.globalAlpha = k; g.strokeStyle = '#d8402e'; g.lineWidth = 14; g.beginPath(); g.moveTo(x - 40, y - 40); g.lineTo(x + 40, y + 40); g.moveTo(x + 40, y - 40); g.lineTo(x - 40, y + 40); g.stroke(); g.restore(); }
function temple() { poly([[260, GY], [500, GY], [480, 760], [280, 760]], '#c8a06a'); poly([[580, GY], [820, GY], [800, 760], [600, 760]], '#c8a06a'); rect(500, 900, 80, 400, '#b8905a'); }
function sceneWalk(t) {
  valley('eve'); g.save(); cam(lerp(1.0, .92, seg(t, 20.4, 29.5)), 540, 1200); temple();
  const sit = t > T.sit;
  for (let i = 0; i < 6; i++) { const x = 140 + i * 160; if (t < T.walk) worker(x, GY + 220, 280, { arm: 'out', dir: 1 }); else if (!sit) worker(lerp(x - 200, x, seg(t, T.walk, T.sit)), GY + 220, 280, { walk: t * 1.6 + i, dir: 1 }); else sitter(x, GY + 220, 1.4); }
  if (t > T.tools - .2) for (let i = 0; i < 6; i++) { g.save(); g.translate(180 + i * 160, GY + 260); g.rotate(.5); rect(-36, -5, 72, 10, '#c87a4a'); g.restore(); }
  g.restore();
  if (t < T.walk) headline(t, T.tools - .3, T.walk, 'TOOLS', 'DOWN');
  if (t > T.temples - .2) label(t, T.temples, 'BEHIND THE TEMPLES', W / 2, 300, 56);
  if (t > T.back - .2) stamp(t, T.back, 'NOT GOING BACK', W / 2, 460, '#d8402e', -.06, 76);
}
function sceneScribe(t) {
  valley('eve'); g.save(); cam(1.4, 540, 1200);
  person(400, GY + 200, 360, '#f4f0e4', '#d8d0bc', { skin: SKIN, cap: '#1b1a24' });
  const k = ss(seg(t, T.papyrus - .6, T.papyrus)); rect(520, 1090, 420 * Math.max(.3, k), 200, '#e8d8a8'); g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(540, 1120 + i * 34); g.lineTo(540 + 380 * Math.max(.3, k) * clamp((t - 29.6 - i * .3) / .8), 1120 + i * 34); g.stroke(); }
  g.restore();
  label(t, T.scribe, 'A SCRIBE WRITES IT DOWN', W / 2, 330, 52);
}
const CRIES = [['hungry', 'WE ARE HUNGRY!'], ['clothes', 'NO CLOTHES!'], ['fish', 'NO FISH!'], ['veg', 'NO VEGETABLES!']];
function sceneShout(t) {
  valley('eve'); g.save(); cam(1.0, 540, 1200); temple();
  for (let i = 0; i < 6; i++) worker(140 + i * 160, GY + 220, 280, { arm: Math.sin(t * 5 + i) > 0 ? 'up' : 'out', dir: i % 2 ? -1 : 1 });
  g.restore();
  CRIES.forEach(([k, txt], i) => { if (t > T[k] - .2) stamp(t, T[k], txt, W / 2 + (i % 2 ? 80 : -80), 300 + i * 120, '#d8402e', (i % 2 ? .06 : -.06), 60); });
}
function sceneAgain(t) {
  valley('eve'); g.save(); cam(1.0, 540, 1200); temple();
  const k = ss(seg(t, T.officials - .2, T.officials + 1)); for (let i = 0; i < 3; i++) { g.globalAlpha = k; sack(300 + i * 240, GY + 200, .9); g.globalAlpha = 1; }
  person(900, GY + 220, 320, '#3a5a8a', '#2a4066', { skin: SKIN, cap: '#c9a14a', dir: -1, arm: 'out' });
  for (let i = 0; i < 4; i++) sitter(160 + i * 150, GY + 320, 1.2);
  g.restore();
  label(t, T.officials, 'SOME GRAIN', W / 2, 300, 60);
  if (t > T.again - .2) stamp(t, T.again, 'AGAIN', W / 2 - 150, 460, '#d8402e', -.08, 80); if (t > T.again2 - .2) stamp(t, T.again2, 'AND AGAIN', W / 2 + 140, 580, '#d8402e', .06, 70);
}
function sceneFirst(t) {
  rect(0, 0, W, H, '#3a3036');
  rect(140, 640, 800, 640, '#e8d8a8'); rect(110, 620, 40, 680, '#c8b080'); rect(930, 620, 40, 680, '#c8b080');
  g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(200, 700 + i * 46); g.lineTo(200 + 680 * (.6 + hash(i) * .4), 700 + i * 46); g.stroke(); }
  const k = eob(seg(t, T.first - .2, T.first + .2)); if (k > 0) { g.save(); g.translate(W / 2, 360); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F.cap(96); strokeText('THE FIRST', 0, -60, '#ffffff', 16); g.font = F.cap(110); strokeText('STRIKE', 0, 60, C.gold, 18); g.restore(); }
  label(t, T.wrote, 'THAT ANYONE WROTE DOWN', W / 2, 520, 48);
}
function sceneEnd(t) {
  valley('eve'); g.save(); cam(lerp(1.15, 1.0, ss(seg(t, 48.6, 54))), 540, 1200); temple();
  for (let i = 0; i < 6; i++) sitter(140 + i * 160, GY + 260, 1.4);
  g.restore();
  title(t, T.title, DUR, 'YOUR PAY', 'IS LATE', 'Ordinary Lives · Egypt, 1157 BC', 140);
}
const SCENES = { open: sceneOpen, late: sceneLate, grain: sceneGrain, none: sceneNone, walk: sceneWalk, scribe: sceneScribe, shout: sceneShout, again: sceneAgain, first: sceneFirst, end: sceneEnd };
function overlay(t) { headline(t, .5, 6.8, 'YOU BUILD', "THE KING'S TOMB"); }
boot({ DUR, SHOTS, SCENES, overlay, capEnd: T.title - .1 });
