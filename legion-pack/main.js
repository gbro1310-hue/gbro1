// Marius's Mules — Ordinary Lives Short, flat 2D (flatlib.js). What a legionary carried (Josephus, Jewish War 3.5.5).
import { W, H, g, clamp, seg, ss, lerp, eob, hash, C, rect, poly, circ, glow, vgrad, mixc, person, flame, cam, stars, headline, stamp, label, title, boot, strokeText, F } from './flatlib.js';
const DUR = 57.5;
const SHOTS = [
  { id: 'open', a: 0, b: 6.4 }, { id: 'wagons', a: 6.4, b: 9.7 }, { id: 'kit', a: 9.7, b: 24.4 }, { id: 'load', a: 24.4, b: 30.9 },
  { id: 'mules', a: 30.9, b: 35.7 }, { id: 'dig', a: 35.7, b: 46.2 }, { id: 'end', a: 46.2, b: DUR },
];
const T = { wagons: 7.0, you: 8.3, saw: 11.6, basket: 12.5, pick: 13.5, axe: 14.6, strap: 15.5, sickle: 16.8, chain: 18.0, josephus: 19.9,
  food: 25.4, armour: 27.3, shield: 28.0, javelin: 28.8, sword: 29.7, mules: 32.0, rest: 38.2, dig: 39.4, ditch: 40.6, wall: 41.6, camp: 43.1, night: 44.1, title: 54.4 };
const RED = '#a8312a', REDD = '#6e1c18', STEEL = '#9aa0a8', STEELD = '#6a7078';

// the legionary: a faceless figure in a red tunic with a helmet and crest
function soldier(x, y, h, o = {}) {
  person(x, y, h, RED, REDD, { ...o, belt: '#3a2a1a' });
  const hr = h * .13, hy = y - h * .74 - hr * .9 + (o.walk == null ? 0 : -Math.abs(Math.sin(o.walk * Math.PI * 2)) * h * .012);
  poly([[x - hr * 1.1, hy - hr * .1], [x + hr * 1.1, hy - hr * .1], [x + hr * .9, hy - hr * 1.0], [x - hr * .9, hy - hr * 1.0]], STEEL);
  rect(x - hr * .2, hy - hr * 1.6, hr * .4, hr * .7, '#c23a2a');
  if (o.armour) { rect(x - h * .14, y - h * .7, h * .28, h * .06, STEELD); rect(x - h * .15, y - h * .62, h * .3, h * .06, STEELD); rect(x - h * .16, y - h * .54, h * .32, h * .06, STEELD); }
}
// the kit, as flat icons; s = size, a = alpha
const ICON = {
  saw: (s) => { poly([[-s * .6, -s * .1], [s * .5, -s * .1], [s * .5, s * .12], [-s * .6, s * .12]], STEEL); for (let i = 0; i < 8; i++) poly([[-s * .6 + i * s * .14, s * .12], [-s * .53 + i * s * .14, s * .24], [-s * .46 + i * s * .14, s * .12]], STEEL); rect(s * .45, -s * .2, s * .22, s * .42, C.wood); },
  basket: (s) => { poly([[-s * .45, -s * .3], [s * .45, -s * .3], [s * .35, s * .35], [-s * .35, s * .35]], '#b88a48'); for (let i = 0; i < 4; i++) rect(-s * .42 + i * s * .03, -s * .18 + i * s * .15, s * .84 - i * s * .06, s * .04, '#8a6230'); },
  pick: (s) => { g.save(); g.rotate(-.5); rect(-s * .04, -s * .55, s * .08, s * 1.1, C.wood); poly([[-s * .5, -s * .5], [s * .5, -s * .5], [s * .1, -s * .38], [-s * .1, -s * .38]], STEEL); g.restore(); },
  axe: (s) => { g.save(); g.rotate(.4); rect(-s * .04, -s * .55, s * .08, s * 1.1, C.wood); poly([[s * .04, -s * .5], [s * .4, -s * .62], [s * .4, -s * .2], [s * .04, -s * .32]], STEEL); g.restore(); },
  strap: (s) => { g.strokeStyle = '#6a4024'; g.lineWidth = s * .1; g.beginPath(); g.arc(0, 0, s * .35, .3, Math.PI * 2 - .3); g.stroke(); rect(s * .25, -s * .12, s * .16, s * .24, '#c9a14a'); },
  sickle: (s) => { g.strokeStyle = STEEL; g.lineWidth = s * .1; g.beginPath(); g.arc(s * .05, -s * .05, s * .38, Math.PI * 1.1, Math.PI * 2.2); g.stroke(); rect(-s * .4, -s * .02, s * .1, s * .5, C.wood); },
  chain: (s) => { g.strokeStyle = STEELD; g.lineWidth = s * .07; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-s * .45 + i * s * .3, 0, s * .17, s * .1, 0, 0, Math.PI * 2); g.stroke(); } },
  food: (s) => { poly([[-s * .4, s * .4], [s * .4, s * .4], [s * .32, -s * .2], [s * .1, -s * .35], [-s * .1, -s * .35], [-s * .32, -s * .2]], '#c8b080'); rect(-s * .14, -s * .38, s * .28, s * .06, '#6a4024'); },
  shield: (s) => { g.fillStyle = RED; g.beginPath(); g.ellipse(0, 0, s * .36, s * .55, 0, 0, Math.PI * 2); g.fill(); rect(-s * .36, -s * .04, s * .72, s * .08, '#c9a14a'); circ(0, 0, s * .1, '#c9a14a'); },
  javelin: (s) => { g.save(); g.rotate(-.3); rect(-s * .025, -s * .7, s * .05, s * 1.4, C.wood); rect(-s * .015, -s * .95, s * .03, s * .3, STEEL); g.restore(); },
  sword: (s) => { poly([[-s * .06, -s * .5], [s * .06, -s * .5], [s * .06, s * .2], [0, s * .32], [-s * .06, s * .2]], STEEL); rect(-s * .18, -s * .52, s * .36, s * .06, '#c9a14a'); rect(-s * .04, -s * .7, s * .08, s * .18, C.wood); },
};
function icon(k, x, y, s, a = 1, rot = 0) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); circ(0, 0, s * .78, 'rgba(244,234,210,.92)'); g.lineWidth = 6; g.strokeStyle = '#1b1a24'; g.beginPath(); g.arc(0, 0, s * .78, 0, Math.PI * 2); g.stroke(); ICON[k](s); g.restore(); }
function pop(t, at) { return eob(seg(t, at - .1, at + .25)); }

function sky(t, mode) {
  const top = { dawn: '#5a6a8e', day: '#9fb4c8', eve: '#4a4a6e' }[mode], bot = { dawn: '#e8b48a', day: '#e8e2d0', eve: '#e89a6a' }[mode];
  g.fillStyle = vgrad(0, 1300, top, bot); g.fillRect(0, 0, W, H);
  const r = (x, y, h, c) => poly([[x - h * 1.4, 1300], [x, 1300 - h], [x + h * 1.4, 1300]], c);
  r(160, 300, 300, '#8a8aa0'); r(620, 380, 240, '#7a7a92'); r(1000, 260, 250, '#8a8aa0');
}
function ground(y = 1300, c = C.ground, c2 = C.ground2) { rect(-300, y, W + 600, H - y + 300, c); rect(-300, y + 260, W + 600, 30, c2); }
function palisade(y, x0, x1, h, col = '#5a3a20') { for (let x = x0; x < x1; x += 34) poly([[x, y], [x + 30, y], [x + 30, y - h], [x + 15, y - h - 22], [x, y - h]], col); }
function tents(y) { for (let i = 0; i < 6; i++) { const x = 40 + i * 180; poly([[x, y], [x + 150, y], [x + 75, y - 110]], i % 2 ? '#d8cdb0' : '#c8bc9e'); poly([[x + 60, y], [x + 90, y], [x + 75, y - 40]], '#3a3226'); } }

function sceneOpen(t) {
  sky(t, 'dawn'); g.save(); cam(lerp(1.0, 1.12, seg(t, 0, 6.4)), 540, 1200);
  ground(); palisade(1300, -100, W + 100, 150); tents(1440);
  for (let i = 0; i < 7; i++) soldier(120 + i * 140, 1560 + (i % 2) * 20, 200, { dir: 1 });
  soldier(560, 1760, 420, { dir: 1 });
  g.restore();
}
function sceneWagons(t) {
  sky(t, 'day'); g.save(); cam(1.05, 540, 1200);
  ground(); palisade(1300, -100, W + 100, 150);
  const k = 1 - ss(seg(t, T.you - .2, T.you + .2));
  g.globalAlpha = k; // a wagon
  rect(260, 1260, 520, 160, C.wood); rect(260, 1240, 520, 24, C.wood2); for (const x of [340, 700]) { circ(x, 1440, 70, C.wood2); circ(x, 1440, 18, '#3a2a1a'); }
  g.globalAlpha = 1 - k; soldier(540, 1440, 500, { dir: 1 });
  g.globalAlpha = 1; g.restore();
  if (t > T.wagons && t < T.you) stamp(t, T.wagons + .2, 'NO WAGONS', W / 2, 700, '#d8402e', -.1, 84);
}
const KIT = [['saw', 'saw'], ['basket', 'basket'], ['pick', 'pick'], ['axe', 'axe'], ['strap', 'strap'], ['sickle', 'sickle'], ['chain', 'chain']];
const RING = KIT.map((_, i) => { const a = -Math.PI * .95 + i * (Math.PI * .9 / 6); return [540 + Math.cos(a) * 360, 1060 + Math.sin(a) * 420]; });
function sceneKit(t) {
  sky(t, 'day'); g.save(); cam(1.0, 540, 1200); ground(); palisade(1300, -100, W + 100, 120); g.restore();
  soldier(540, 1440, 500, { dir: 1 });
  KIT.forEach(([k], i) => { const p = pop(t, T[k]); if (p > 0) icon(k, RING[i][0], RING[i][1], 120 * p, 1, Math.sin(t * 1.4 + i) * .05); });
  // Josephus' list
  const j = ss(seg(t, T.josephus - .2, T.josephus + .3));
  if (j > 0) { g.save(); g.globalAlpha = j; const x = 540, y = 1180 + (1 - j) * 30; rect(x - 230, y - 70, 460, 140, '#e8dcbc'); rect(x - 250, y - 80, 30, 160, '#c8b890'); rect(x + 220, y - 80, 30, 160, '#c8b890');
    g.font = F.cin(52); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2a1a'; g.fillText('JOSEPHUS', x, y - 14); g.font = F.it(36); g.fillText('The Jewish War, 3.5', x, y + 36); g.restore(); }
}
const LOAD = [['food', [-180, -330]], ['armour', null], ['shield', [-250, -120]], ['javelin', [190, -420]], ['sword', [170, -140]]];
function sceneLoad(t) {
  sky(t, 'day'); g.save(); cam(1.0, 540, 1200); ground(); palisade(1300, -100, W + 100, 120); g.restore();
  const arm = t > T.armour;
  // the carrying pole (furca) with the whole kit hung on it
  const x = 540, y = 1440, h = 500;
  g.save(); g.strokeStyle = C.wood; g.lineWidth = 16; g.beginPath(); g.moveTo(x - 60, y - h * .7); g.lineTo(x + 220, y - h * 1.15); g.stroke(); g.restore();
  KIT.forEach(([k], i) => icon(k, x + 120 + (i % 4) * 34, y - h * 1.05 + Math.floor(i / 4) * 70 + i * 6, 46, 1, i * .4));
  soldier(x, y, h, { dir: 1, armour: arm });
  LOAD.forEach(([k, off]) => { if (!off) return; const p = pop(t, T[k]); if (p > 0) icon(k, x + off[0], y + off[1] - 300 * (1 - p), 120 * p, 1); });
  if (t > T.food) label(t, T.food + .3, '3 DAYS', x - 180, y - 470, 48);
}
function mule(x, y, s, t) {
  const ph = Math.sin(t * 9);
  rect(x - s * .5, y - s * .55, s, s * .32, '#7a6a5a');
  for (const dx of [-.42, -.28, .28, .42]) rect(x + s * dx - s * .03 + ph * s * .02 * Math.sign(dx), y - s * .25, s * .06, s * .25, '#5a4a3a');
  poly([[x + s * .45, y - s * .55], [x + s * .7, y - s * .82], [x + s * .82, y - s * .7], [x + s * .55, y - s * .42]], '#7a6a5a');
  poly([[x + s * .66, y - s * .82], [x + s * .62, y - s * 1.0], [x + s * .7, y - s * .84]], '#5a4a3a');
}
function sceneMules(t) {
  sky(t, 'day'); g.save(); cam(1.0, 540, 1200);
  const sc = (t * 120) % 600;
  ground(); for (let i = -1; i < 4; i++) palisade(1300, -sc + i * 600, -sc + i * 600 + 420, 100, '#6a5040');
  rect(-300, 1480, W + 600, 160, '#b8a888');
  for (let i = 0; i < 4; i++) { const x = 160 + i * 260; soldier(x, 1600, 300, { walk: t * 1.6 + i * .3, dir: 1, armour: true }); g.save(); g.strokeStyle = C.wood; g.lineWidth = 10; g.beginPath(); g.moveTo(x - 30, 1600 - 210); g.lineTo(x + 110, 1600 - 340); g.stroke(); circ(x + 110, 1600 - 330, 34, '#c8b080'); g.restore(); }
  if (t > T.mules - .4) { const k = ss(seg(t, T.mules - .4, T.mules + .2)); g.globalAlpha = k; mule(700, 1880, 360, t); g.globalAlpha = 1; }
  g.restore();
  stamp(t, T.mules, "MARIUS'S MULES", W / 2, 720, '#d8402e', -.08, 76);
}
function sceneDig(t) {
  sky(t, 'eve'); g.save(); cam(lerp(1.0, .9, seg(t, 35.7, 46.2)), 540, 1250);
  ground(1300, '#b8a07a', '#9a845e');
  const ditch = ss(seg(t, T.ditch - .4, T.ditch + 1.2)), wall = ss(seg(t, T.wall - .3, T.wall + 1.0)), camp = ss(seg(t, T.camp - .3, T.camp + 1.2));
  // the ditch, the bank (wall) behind it, the palisade on top, tents inside
  poly([[-300, 1500], [W + 300, 1500], [W + 300, 1500 + 120 * ditch], [-300, 1500 + 120 * ditch]], '#5a4630');
  poly([[-300, 1420], [W + 300, 1420], [W + 300, 1420 - 130 * wall], [-300, 1420 - 130 * wall]], '#8a7050');
  if (camp > 0) { g.save(); g.globalAlpha = camp; palisade(1420 - 130 * wall, -100, W + 100, 120 * camp); g.restore(); }
  if (camp > .5) { g.save(); g.globalAlpha = (camp - .5) * 2; tents(1290 - 130 * wall - 120); g.restore(); }
  for (let i = 0; i < 6; i++) { const x = 90 + i * 180, dig = Math.sin(t * 6 + i) ; soldier(x, 1620, 300, { dir: i % 2 ? -1 : 1, arm: dig > 0 ? 'up' : 'out' }); }
  g.restore();
  if (t < T.ditch) headline(t, 36.0, T.dig + .6, 'NO REST.', 'YOU DIG.');
  if (t > T.ditch - .2) { label(t, T.ditch, 'DITCH', 230, 860, 54); label(t, T.wall, 'WALL', 540, 860, 54); label(t, T.camp, 'CAMP', 850, 860, 54); }
  stamp(t, T.night, 'EVERY NIGHT', W / 2, 600, '#d8402e', -.08, 80);
}
function sceneEnd(t) {
  const k = seg(t, 46.2, DUR);
  g.fillStyle = vgrad(0, 1250, '#3a3a62', '#f0a060'); g.fillRect(0, 0, W, H);
  circ(540, 1000, 130, '#ffd28a'); glow(540, 1000, 500, 'rgba(255,190,110,.5)', 1);
  g.save(); cam(lerp(1.0, 1.1, k), 540, 1250);
  rect(-300, 1250, W + 600, 900, '#6a5a48');
  poly([[480, 1250], [600, 1250], [W + 300, 2200], [-300, 2200]], '#9a8a70');
  // milestones counting the miles
  for (let i = 0; i < 6; i++) { const d = ((i - t * .25) % 6 + 6) % 6, sc = 1 / (1 + d * .9), x = 540 + 520 * sc, y = 1250 + 900 * sc; rect(x - 30 * sc, y - 120 * sc, 60 * sc, 120 * sc, '#c8bca0'); }
  for (let i = 0; i < 3; i++) soldier(540 - 40 + i * 40, 1500 + i * 30, 170 + i * 20, { walk: t * 1.4 + i * .3, dir: -1, armour: true });
  g.restore();
  if (t < T.title) headline(t, 50.2, 54.2, 'TWENTY MILES.', 'EVERY DAY.', 1650 - 1350);
  title(t, T.title, DUR, "MARIUS'S", 'MULES', 'Ordinary Lives · Rome, 1st century', 150);
}
const SCENES = { open: sceneOpen, wagons: sceneWagons, kit: sceneKit, load: sceneLoad, mules: sceneMules, dig: sceneDig, end: sceneEnd };
function overlay(t) {
  headline(t, .5, 6.2, 'TOMORROW', 'YOU MARCH');
  headline(t, 9.8, 11.4, 'HERE IS WHAT', 'YOU CARRY');
}
boot({ DUR, SHOTS, SCENES, overlay, capEnd: T.title - .1 });
