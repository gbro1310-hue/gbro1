// Twenty Seats — Ordinary Lives Short, flat 2D (flatlib.js). The public latrine at Ostia and the sponge on a stick.
import { W, H, g, clamp, seg, ss, lerp, eob, hash, C, rect, poly, circ, glow, vgrad, mixc, person, cam, headline, stamp, label, title, boot, strokeText, F } from './flatlib.js';
const DUR = 46.5;
const SHOTS = [
  { id: 'open', a: 0, b: 5.4 }, { id: 'seats', a: 5.4, b: 9.9 }, { id: 'chat', a: 9.9, b: 14.4 }, { id: 'water', a: 14.4, b: 23.0 },
  { id: 'sponge', a: 23.0, b: 31.2 }, { id: 'rinse', a: 31.2, b: 35.9 }, { id: 'end', a: 35.9, b: DUR },
];
const T = { toilet: 3.0, twenty: 6.0, side: 6.8, walls: 8.3, stranger: 11.3, chat: 12.4, normal: 13.3, under: 14.6, runs: 15.9, sewer: 18.7, front: 19.3, clean: 21.7,
  stick: 24.6, sponge: 25.3, historians: 26.9, paper: 28.5, shared: 30.1, rinse: 31.7, back: 32.7, next: 33.9, uses: 34.6, ordinary: 37.2, public: 41.0, title: 41.8 };
const MARBLE = '#e8e2d6', MARBLED = '#c8c0b0', WATER = '#5a8ab8', WATERL = '#8ab4d8';
const TOGAS = [['#f0ead8', '#c8c0a8'], ['#b8643a', '#8a4626'], ['#6a7aa0', '#4a5878'], ['#a8a050', '#7a7436'], ['#8a5a8a', '#643e64'], ['#d8c8a0', '#a89870']];

function sky() { g.fillStyle = vgrad(0, 1300, '#7ab0d8', '#f0e4c8'); g.fillRect(0, 0, W, H); }
// a seated figure, seen from the front: head, torso above the bench, shins below
function sitter(x, y, s, i, t, o = {}) {
  const [c, d] = TOGAS[i % TOGAS.length], talk = o.talk ? Math.sin(t * 8 + i) : 0;
  rect(x - 22 * s, y + 10 * s, 18 * s, 90 * s, d); rect(x + 4 * s, y + 10 * s, 18 * s, 90 * s, d);
  poly([[x - 50 * s, y + 20 * s], [x + 50 * s, y + 20 * s], [x + 36 * s, y - 120 * s], [x - 36 * s, y - 120 * s]], c);
  circ(x, y - 160 * s + Math.abs(talk) * 3 * s, 38 * s, o.skin ?? '#d9a882');
  if (o.talk) { g.lineCap = 'round'; g.lineWidth = 18 * s; g.strokeStyle = c; g.beginPath(); g.moveTo(x + 30 * s, y - 90 * s); g.lineTo(x + 70 * s, y - 120 * s - talk * 30 * s); g.stroke(); }
}
// the bench: marble slab with keyhole openings, the sewer channel under it, the clean gutter in front
function bench(t, y, n, x0, step, o = {}) {
  // sewer (under the seats)
  rect(-300, y + 30, W + 600, 220, '#2a3440');
  const fl = (t * 300) % 120; g.fillStyle = WATER; g.fillRect(-300, y + 170, W + 600, 80); g.fillStyle = WATERL; for (let x = -300 - fl; x < W + 300; x += 120) g.fillRect(x, y + 190, 60, 8);
  rect(-300, y - 20, W + 600, 50, MARBLE); rect(-300, y + 30, W + 600, 14, MARBLED);
  for (let i = 0; i < n; i++) { const x = x0 + i * step; g.fillStyle = '#20262e'; g.beginPath(); g.ellipse(x, y + 4, 22, 14, 0, 0, Math.PI * 2); g.fill(); rect(x - 7, y + 4, 14, 28, '#20262e'); }
  // front of the bench, then the floor gutter with clean water
  rect(-300, y + 250, W + 600, 30, MARBLED);
  rect(-300, y + 300, W + 600, 50, '#1e2a36'); g.fillStyle = mixc(WATER, '#7ac0e8', .4); g.fillRect(-300, y + 310, W + 600, 34); g.fillStyle = '#c8e4f4'; const f2 = (t * 160) % 90; for (let x = -300 - f2; x < W + 300; x += 90) g.fillRect(x, y + 320, 40, 5);
  rect(-300, y + 350, W + 600, 600, '#d8cdb8'); for (let i = 0; i < 12; i++) rect(-300 + i * 140, y + 350, 4, 600, 'rgba(0,0,0,.08)');
}
function sponge(x, y, s, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(-.5); rect(-6 * s, -260 * s, 12 * s, 260 * s, C.wood); g.fillStyle = '#e0c060'; g.beginPath(); g.ellipse(0, 10 * s, 34 * s, 26 * s, 0, 0, Math.PI * 2); g.fill(); for (let i = 0; i < 6; i++) circ(-14 * s + hash(i) * 28 * s, 4 * s + hash(i, 2) * 20 * s, 4 * s, '#b89a40'); g.restore(); }

function sceneOpen(t) {
  sky(); g.save(); cam(lerp(1.0, 1.12, seg(t, 0, 5.4)), 540, 1250);
  // a street of Ostia: brick walls, a doorway into the latrine
  rect(-300, 500, W + 600, 900, '#b8643a'); for (let j = 0; j < 30; j++) for (let i = 0; i < 12; i++) rect(-300 + i * 120 + (j % 2) * 60, 500 + j * 30, 112, 4, 'rgba(0,0,0,.12)');
  g.fillStyle = '#2a2026'; g.beginPath(); g.moveTo(400, 1400); g.lineTo(400, 1020); g.arc(540, 1020, 140, Math.PI, 0); g.lineTo(680, 1400); g.closePath(); g.fill();
  rect(-300, 1400, W + 600, 700, '#c8bca0');
  person(lerp(120, 470, ss(seg(t, .5, 5.0))), 1480, 360, '#6a7aa0', '#4a5878', { walk: t < 5 ? t * 1.6 : null, dir: 1 });
  g.restore();
}
function sceneSeats(t) {
  sky(); rect(0, 0, W, H, '#c8b498'); g.save(); cam(lerp(1.4, .78, ss(seg(t, 5.4, 9.6))), 540, 1100);
  // the long bench: 20 seats, filling up
  for (let i = 0; i < 20; i++) { const x = -1200 + i * 180, k = ss(seg(t, 5.6 + i * .12, 5.9 + i * .12)); if (k > 0 && i !== 9) { g.globalAlpha = k; sitter(x, 1000, 1, i, t); g.globalAlpha = 1; } }
  bench(t, 1000, 20, -1200, 180);
  g.restore();
  if (t > T.twenty - .3) { const n = Math.min(20, Math.floor(lerp(1, 21, seg(t, T.twenty - .2, T.side + .4)))); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F.cap(170); strokeText(String(n), W / 2, 380, C.gold, 18); g.font = F.cin(48); strokeText('SEATS', W / 2, 510, C.cream, 10); g.restore(); }
  if (t > T.walls - .2) stamp(t, T.walls, 'NO WALLS', W / 2, 700, '#d8402e', -.08, 84);
}
function sceneChat(t) {
  rect(0, 0, W, H, '#c8b498'); g.save(); cam(1.6, 540, 900);
  sitter(330, 1000, 1, 1, t, { talk: t > T.chat - .3 }); sitter(540, 1000, 1, 2, t); sitter(750, 1000, 1, 0, t, { talk: t > T.chat });
  bench(t, 1000, 3, 330, 210);
  g.restore();
  // speech bubbles
  if (t > T.chat - .2) for (const [x, y, d] of [[260, 470, 0], [820, 420, .5]]) { const k = eob(seg(t, T.chat - .2 + d, T.chat + .1 + d)); if (k <= 0) continue; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 130, 80, 0, 0, Math.PI * 2); g.fill(); poly([[-20, 60], [20, 60], [x < 540 ? 40 : -40, 130]], '#fff'); for (let i = 0; i < 3; i++) circ(-50 + i * 50, 0, 14, '#1b1a24'); g.restore(); }
  if (t > T.normal - .2) stamp(t, T.normal, 'NORMAL', W / 2, 1280, '#3a8a4a', -.06, 80);
}
function sceneWater(t) {
  rect(0, 0, W, H, '#c8b498'); g.save(); cam(lerp(1.3, 1.45, seg(t, 14.4, 23)), 540, lerp(1000, 1130, ss(seg(t, T.front - .5, T.front + .5))));
  for (let i = 0; i < 4; i++) sitter(240 + i * 200, 1000, 1, i + 2, t);
  bench(t, 1000, 4, 240, 200);
  g.restore();
  const a = ss(seg(t, T.under, T.under + .3)), b = ss(seg(t, T.front, T.front + .3));
  if (a > 0 && t < T.front) { g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.font = F.cin(46); strokeText('→  TO THE SEWER  →', W / 2, 1340, C.cream, 10); g.restore(); }
  if (b > 0) { g.save(); g.globalAlpha = b; g.textAlign = 'center'; g.font = F.cin(46); strokeText('CLEAN WATER', W / 2, 1150, '#c8e4f4', 10); g.restore(); }
}
function sceneSponge(t) {
  rect(0, 0, W, H, '#c8b498'); g.save(); cam(1.5, 540, 1090);
  for (let i = 0; i < 3; i++) sitter(330 + i * 210, 1000, 1, i, t);
  bench(t, 1000, 3, 330, 210);
  sponge(560, 1320, 1.3, ss(seg(t, T.stick - .4, T.stick)));
  g.restore();
  if (t > T.historians - .2) { const k = ss(seg(t, T.historians - .2, T.historians + .2)); g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F.it(54); strokeText('most historians think…', W / 2, 340, C.cream, 9); g.restore(); }
  if (t > T.paper - .2) { const k = eob(seg(t, T.paper - .2, T.paper + .2)); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(W / 2, 460); g.scale(k, k); g.font = F.cap(96); strokeText('TOILET PAPER', 0, 0, C.gold, 16); g.restore(); }
  if (t > T.shared - .2) stamp(t, T.shared, 'SHARED', W / 2, 640, '#d8402e', -.08, 90);
}
function sceneRinse(t) {
  rect(0, 0, W, H, '#c8b498'); g.save(); cam(1.5, 540, 1090);
  for (let i = 0; i < 3; i++) sitter(330 + i * 210, 1000, 1, i + 3, t);
  bench(t, 1000, 3, 330, 210);
  // the stick passes along the bench, hand to hand
  const u = seg(t, T.back, T.uses + .4), x = lerp(360, 760, ss(u)), dip = Math.sin(seg(t, T.rinse - .2, T.rinse + .8) * Math.PI);
  sponge(x, 1320 - (1 - dip) * 40 + (u > 0 && u < 1 ? -60 * Math.sin(u * Math.PI) : 0), 1.3, 1);
  g.restore();
  label(t, T.rinse, '1 · RINSE', W / 2, 300, 60); label(t, T.back, '2 · PUT BACK', W / 2, 390, 60); label(t, T.next, '3 · NEXT MAN', W / 2, 480, 60);
}
function sceneEnd(t) {
  rect(0, 0, W, H, '#c8b498'); const k = ss(seg(t, 35.9, 41.5));
  g.save(); cam(lerp(1.3, .62, k), 540, 1050);
  for (let i = 0; i < 20; i++) sitter(-1200 + i * 180, 1000, 1, i, t, { talk: i % 3 === 0 });
  bench(t, 1000, 20, -1200, 180);
  g.restore();
  title(t, T.title, DUR, 'TWENTY', 'SEATS', 'Ordinary Lives · Ostia, Roman port', 150);
}
const SCENES = { open: sceneOpen, seats: sceneSeats, chat: sceneChat, water: sceneWater, sponge: sceneSponge, rinse: sceneRinse, end: sceneEnd };
function overlay(t) {
  headline(t, .5, 5.2, 'THE PUBLIC', 'TOILET');
  headline(t, 10.0, 11.9, 'NEXT TO', 'A STRANGER');
}
boot({ DUR, SHOTS, SCENES, overlay, capEnd: T.title - .1 });
