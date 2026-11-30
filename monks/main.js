// Not a Sound — Ordinary Lives Short, flat 2D (flatlib.js). Silence at the table and the Cluny sign lists.
import { W, H, g, clamp, seg, ss, lerp, eob, hash, C, rect, poly, circ, glow, vgrad, mixc, person, cam, headline, stamp, label, title, boot, strokeText, F } from './flatlib.js';
const DUR = 49.5;
const SHOTS = [
  { id: 'open', a: 0, b: 6.0 }, { id: 'rule', a: 6.0, b: 10.5 }, { id: 'hands', a: 10.5, b: 17.1 }, { id: 'bread', a: 17.1, b: 20.6 },
  { id: 'fish', a: 20.6, b: 23.9 }, { id: 'milk', a: 23.9, b: 28.7 }, { id: 'reader', a: 28.7, b: 34.2 }, { id: 'end', a: 34.2, b: DUR },
];
const T = { word: 5.0, rule: 7.9, silence: 8.5, hands: 11.0, signs: 13.8, hundred: 15.7, bread: 17.6, circle: 18.8, fish: 20.8, tail: 22.7, milk: 24.1, finger: 25.7, baby: 27.5,
  reads: 29.5, signs2: 32.9, whole: 34.6, sound: 39.0, ordinary: 41.2, title: 46.2 };
const HABIT = '#2a2430', HABITD = '#1a161e', SKIN = '#d9a882';

function monk(x, y, h, o = {}) { person(x, y, h, HABIT, HABITD, { hood: true, ...o }); }
function hall(t, lit = 1) {
  g.fillStyle = vgrad(0, H, '#3e3640', '#241e26'); g.fillRect(0, 0, W, H);
  // arches and tall windows
  for (let i = 0; i < 3; i++) { const x = 60 + i * 340; g.fillStyle = '#4c4450'; g.beginPath(); g.moveTo(x, 1250); g.lineTo(x, 520); g.arc(x + 140, 520, 140, Math.PI, 0); g.lineTo(x + 280, 1250); g.closePath(); g.fill();
    g.fillStyle = mixc('#2a3048', '#e8d8a8', lit * .8); g.beginPath(); g.moveTo(x + 90, 900); g.lineTo(x + 90, 560); g.arc(x + 140, 560, 50, Math.PI, 0); g.lineTo(x + 190, 900); g.closePath(); g.fill();
    glow(x + 140, 720, 300, 'rgba(255,230,170,.35)', lit); }
  rect(-100, 1250, W + 200, 800, '#5a4a3e'); for (let i = 0; i < 8; i++) rect(-100, 1290 + i * 70, W + 200, 4, 'rgba(0,0,0,.2)');
}
function table(y, x0 = 40, x1 = 1040) { rect(x0, y, x1 - x0, 40, '#7a5230'); rect(x0 + 40, y + 40, 24, 160, '#5a3a20'); rect(x1 - 64, y + 40, 24, 160, '#5a3a20'); }
function bowl(x, y, s = 1) { poly([[x - 40 * s, y], [x + 40 * s, y], [x + 28 * s, y + 26 * s], [x - 28 * s, y + 26 * s]], '#a8805a'); }
function loaf(x, y, s = 1) { g.fillStyle = '#c8894a'; g.beginPath(); g.ellipse(x, y, 46 * s, 26 * s, 0, Math.PI, 0); g.fill(); }
function row(t, y, n, h, opts = () => ({})) { for (let i = 0; i < n; i++) { const x = 120 + i * (840 / (n - 1)); monk(x, y, h, opts(i)); } }

function sceneOpen(t) {
  hall(t); g.save(); cam(lerp(1.0, 1.1, seg(t, 0, 6)), 540, 1300);
  row(t, 1500, 6, 360); table(1380); for (let i = 0; i < 6; i++) { bowl(120 + i * 168, 1352); loaf(170 + i * 168, 1380, .7); }
  g.restore();
}
function sceneRule(t) {
  hall(t); g.save(); cam(1.12, 540, 1300); row(t, 1500, 6, 360); table(1380); for (let i = 0; i < 6; i++) bowl(120 + i * 168, 1352); g.restore();
  // the Rule: a book
  const k = ss(seg(t, T.rule - .3, T.rule + .2)); if (k > 0) { g.save(); g.globalAlpha = k; const y = 760 + (1 - k) * 30; rect(300, y - 150, 480, 300, '#e8dcbc'); rect(536, y - 150, 8, 300, '#b8a888'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2a1a'; g.font = F.cin(40); g.fillText('THE RULE', 420, y - 60); g.font = F.it(38); g.fillText('of St Benedict', 420, y); g.font = F.cin(30); g.fillText('ch. 38', 420, y + 60);
    g.font = F.cap(42); g.fillStyle = '#8a2a20'; g.fillText('SILENCE', 660, y - 20); g.font = F.it(34); g.fillStyle = '#3a2a1a'; g.fillText('at the table', 660, y + 30); g.restore(); }
}
function hand(x, y, s, pose, t) {
  // a big flat hand: palm + fingers, in a few poses
  g.save(); g.translate(x, y); g.scale(s, s);
  const f = (dx, dy, w, h, rot = 0) => { g.save(); g.translate(dx, dy); g.rotate(rot); g.fillStyle = SKIN; g.beginPath(); g.roundRect(-w / 2, -h, w, h, w / 2); g.fill(); g.restore(); };
  if (pose === 'open') { g.fillStyle = SKIN; g.beginPath(); g.roundRect(-70, -40, 140, 150, 40); g.fill(); [-48, -16, 16, 48].forEach((dx, i) => f(dx, -30, 30, 110 + (i === 1 || i === 2 ? 20 : 0))); f(-80, 40, 32, 90, -.9); rect(-60, 100, 120, 140, HABIT); }
  if (pose === 'little') { g.fillStyle = SKIN; g.beginPath(); g.roundRect(-70, -40, 140, 130, 50); g.fill(); f(52, -30, 28, 120, .1); rect(-60, 80, 120, 160, HABIT); }
  if (pose === 'fish') { const w = Math.sin(t * 10) * .35; g.rotate(w); g.fillStyle = SKIN; g.beginPath(); g.roundRect(-150, -36, 260, 72, 36); g.fill(); poly([[100, -10], [170, -60], [170, 50], [100, 10]], SKIN); rect(-260, -40, 120, 80, HABIT); }
  g.restore();
}
function circleHands(x, y, s, k) { // two hands, thumbs and forefingers making a circle
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = SKIN; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 110, Math.PI * (1 - k), Math.PI * (1 + k) + .001); g.stroke(); g.beginPath(); g.arc(0, 0, 110, -Math.PI * k, Math.PI * k); g.stroke();
  for (const sx of [-1, 1]) { g.fillStyle = SKIN; g.beginPath(); g.roundRect(sx * 170 - 70, -60, 140, 170, 50); g.fill(); rect(sx * 170 - 60, 100, 120, 200, HABIT); }
  g.restore();
}
function signCard(t, at, big, sub) { const k = eob(seg(t, at - .1, at + .3)); if (k <= 0) return; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(W / 2, 330); g.scale(k, k); g.font = F.cap(120); strokeText(big, 0, 0, C.gold, 16); if (sub) { g.font = F.it(56); strokeText(sub, 0, 100, C.cream, 9); } g.restore(); }
function sceneHands(t) {
  hall(t, .8); g.save(); cam(lerp(1.0, 1.05, seg(t, 10.5, 17.1)), 540, 1300);
  table(1380); row(t, 1500, 5, 380, i => ({ arm: Math.floor(t * 2 + i) % 3 === 0 ? 'up' : (Math.floor(t * 2 + i) % 3 === 1 ? 'out' : null) }));
  g.restore();
  // a page of signs, filling up
  const k = ss(seg(t, T.signs - .3, T.signs + .3));
  if (k > 0) { g.save(); g.globalAlpha = k; rect(240, 520, 600, 520, '#e8dcbc'); g.fillStyle = '#3a2a1a'; g.font = F.cin(34); g.textAlign = 'center'; g.fillText('SIGNS', 540, 580);
    const n = Math.floor(lerp(0, 40, ss(seg(t, T.signs, T.hundred + .4)))); for (let i = 0; i < n; i++) { const cx = 290 + (i % 8) * 70, cy = 640 + Math.floor(i / 8) * 80; rect(cx, cy, 44, 6, '#5a4a3a'); circ(cx + 22, cy + 30, 14, '#8a6a4a'); }
    g.restore(); }
  if (t > T.hundred - .2) stamp(t, T.hundred, '100+ SIGNS', W / 2, 1120, '#d8402e', -.08, 80);
}
function sceneBread(t) {
  hall(t, .6); g.fillStyle = 'rgba(20,16,24,.45)'; g.fillRect(0, 0, W, H);
  loaf(540, 1300, 3.2); circleHands(540, 1000, 1.3, ss(seg(t, T.circle - .4, T.circle + .4)) * .5 + .02);
  signCard(t, T.bread, 'BREAD', 'a circle');
}
function sceneFish(t) {
  hall(t, .6); g.fillStyle = 'rgba(20,16,24,.45)'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(80,120,170,.5)'; g.fillRect(0, 1250, W, 400);
  hand(560, 1050, 1.6, 'fish', t);
  signCard(t, T.fish, 'FISH', 'a tail in water');
}
function sceneMilk(t) {
  hall(t, .6); g.fillStyle = 'rgba(20,16,24,.45)'; g.fillRect(0, 0, W, H);
  // a big head in profile, the little finger to the lips
  const k = ss(seg(t, T.finger - .4, T.finger + .3));
  monk(540, 1750, 1100, {});
  hand(lerp(760, 650, k), lerp(1300, 1000, k), 1.2, 'little', t);
  signCard(t, T.milk, 'MILK', 'like a baby');
}
function sceneReader(t) {
  hall(t, .8); g.save(); cam(1.0, 540, 1300);
  // the pulpit
  rect(760, 900, 220, 40, '#7a5230'); rect(800, 940, 140, 380, '#6a4428'); monk(870, 900, 300, { arm: 'out' }); rect(880, 770, 120, 14, '#e8dcbc');
  // sound lines from the reader, nowhere else
  for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1; g.save(); g.globalAlpha = (1 - u) * .7; g.strokeStyle = C.gold; g.lineWidth = 5; g.beginPath(); g.arc(860, 640, 40 + u * 220, Math.PI * .65, Math.PI * 1.25); g.stroke(); g.restore(); }
  table(1380, 40, 700); for (let i = 0; i < 4; i++) { monk(110 + i * 180, 1500, 360, { arm: t > T.signs2 - .5 && i % 2 ? 'up' : null }); bowl(110 + i * 180, 1352); }
  g.restore();
}
function sceneEnd(t) {
  const k = ss(seg(t, 34.2, 42));
  hall(t, lerp(1, .3, k)); g.save(); cam(lerp(1.15, .95, k), 540, 1300);
  row(t, 1500, 6, 360); table(1380); for (let i = 0; i < 6; i++) { bowl(120 + i * 168, 1352); loaf(170 + i * 168, 1380, .7); }
  g.restore();
  title(t, T.title, DUR, 'NOT A', 'SOUND', 'Ordinary Lives · Cluny, c. 1080', 160);
}
const SCENES = { open: sceneOpen, rule: sceneRule, hands: sceneHands, bread: sceneBread, fish: sceneFish, milk: sceneMilk, reader: sceneReader, end: sceneEnd };
function overlay(t) {
  headline(t, .5, 5.8, 'DINNER IS SERVED.', 'NOBODY SPEAKS.');
  headline(t, 10.6, 13.6, 'SO YOU TALK', 'WITH YOUR HANDS');
  headline(t, 28.9, 34.0, 'ONE VOICE', 'IN THE ROOM');
}
boot({ DUR, SHOTS, SCENES, overlay, capEnd: T.title - .1 });
