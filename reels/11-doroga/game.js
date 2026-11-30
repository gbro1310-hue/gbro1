// «Как бишкекчанин объясняет дорогу» — Lemo-Opuscar 16-bit Pixel RPG, vertical.
// Native 270×480 indexed framebuffer (ENDESGA-32 palette) scaled ×4 nearest-neighbour to 1080×1920.
// The quest is told the way a game tells it: dialog boxes with portraits, a quest log, an item-get, a save screen.
'use strict';
const NW = 270, NH = 480, SCALE = 4, W = NW * SCALE, H = NH * SCALE;
const out = document.getElementById('c').getContext('2d'); out.imageSmoothingEnabled = false;
const nat = document.createElement('canvas'); nat.width = NW; nat.height = NH; const NX = nat.getContext('2d');
const FB = new Uint8Array(NW * NH);
const PAL = ['be4a2f', 'd77643', 'ead4aa', 'e4a672', 'b86f50', '733e39', '3e2731', 'a22633', 'e43b44', 'f77622', 'feae34', 'fee761', '63c74d', '3e8948', '265c42', '193c3e',
  '124e89', '0099db', '2ce8f5', 'ffffff', 'c0cbdc', '8b9bb4', '5a6988', '3a4466', '262b44', '181425', 'ff0044', '68386c', 'b55088', 'f6757a', 'e8b796', 'c28569'].map(h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
// named indices
const I = { rust: 0, orange2: 1, sand: 2, tan: 3, brown: 4, dbrown: 5, ddbrown: 6, dred: 7, red: 8, orange: 9, gold: 10, yellow: 11, green: 12, dgreen: 13, ddgreen: 14, teal: 15,
  dblue: 16, blue: 17, cyan: 18, white: 19, silver: 20, grey: 21, slate: 22, dslate: 23, navy: 24, ink: 25, pink: 26, plum: 27, mag: 28, salmon: 29, skin: 30, skin2: 31 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
function hash(i, j = 0) { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

// ============================================================ framebuffer primitives (palette indices)
const px = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < NW && y < NH) FB[y * NW + x] = c; };
const rect = (x, y, w, h, c) => { for (let j = Math.max(0, y | 0); j < Math.min(NH, (y + h) | 0); j++) for (let i = Math.max(0, x | 0); i < Math.min(NW, (x + w) | 0); i++) FB[j * NW + i] = c; };
const ditherRect = (x, y, w, h, c1, c2, k) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, bayer(i, j) < k ? c2 : c1); };
const disc = (cx, cy, r, c) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) px(cx + i, cy + j, c); };
// sprites: draw into a local mask, then 1-px ink outline (8-neighbour)
function sprite(x0, y0, w, h, drawFn) {
  const buf = new Int16Array(w * h).fill(-1);
  const sp = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) buf[y * w + x] = c; };
  drawFn(sp, (x, y, ww, hh, c) => { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) sp(i, j, c); });
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    const v = x >= 0 && y >= 0 && x < w && y < h ? buf[y * w + x] : -1;
    if (v >= 0) { px(x0 + x, y0 + y, v); continue; }
    let edge = false; for (let dy = -1; dy <= 1 && !edge; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && buf[yy * w + xx] >= 0) { edge = true; break; } }
    if (edge) px(x0 + x, y0 + y, I.ink);
  }
}
// characters: 3/4 top-down RPG sprite, 14×22, two walk frames; o = {hat, hair, top, top2, legs, kind}
function person(x, y, o, frame = 0, facing = 'down') {
  sprite(x - 7, y - 22, 14, 22, (p, r) => {
    const step = frame % 2;
    // legs
    r(4, 16, 2, 5 - (step ? 1 : 0), o.legs); r(8, 16, 2, 5 - (step ? 0 : 1), o.legs);
    r(4, 20 - (step ? 1 : 0), 2, 1, I.ink); r(8, 20 - (step ? 0 : 1), 2, 1, I.ink);
    // body (coat) with a darker inner line
    r(3, 9, 8, 8, o.top); r(3, 15, 8, 1, o.top2); r(7, 9, 1, 7, o.top2);
    if (o.kind === 'robe') { r(2, 11, 10, 7, o.top); r(2, 17, 10, 1, o.top2); }
    if (o.kind === 'apron') r(4, 11, 6, 6, I.white);
    // arms
    r(2, 10, 1, 5, o.top2); r(11, 10, 1, 5, o.top2);
    p(2, 15, I.skin); p(11, 15, I.skin);
    if (o.phone) { r(11, 12, 2, 3, I.ink); p(12, 13, I.cyan); }
    // head
    r(4, 2, 6, 7, I.skin); r(4, 8, 6, 1, I.skin2);
    if (facing !== 'up') { p(5, 5, I.ink); p(8, 5, I.ink); p(6, 7, I.skin2); p(7, 7, I.skin2); }
    // hair / headwear (silhouette marks)
    r(4, 1, 6, 2, o.hair); if (facing === 'up') r(4, 3, 6, 5, o.hair); else { p(4, 3, o.hair); p(9, 3, o.hair); }
    if (o.hat === 'cap') { r(3, 0, 8, 2, I.red); r(8, 2, 4, 1, I.dred); }
    if (o.hat === 'kalpak') { r(4, -1 + 1, 6, 1, I.white); r(4, 0, 6, 2, I.white); p(5, 0, I.ink); p(8, 0, I.ink); r(5, 0, 4, 1, I.white); }
    if (o.hat === 'curls') { for (const [cx, cy] of [[4, 1], [6, 0], [8, 0], [10, 1], [3, 3], [10, 3]]) p(cx, cy, o.hair); }
    if (o.hat === 'taxi') { r(3, 1, 8, 2, I.dgreen); r(9, 3, 3, 1, I.ddgreen); }
    if (o.hat === 'bun') { r(6, -1 + 1, 2, 1, o.hair); r(5, 0, 4, 1, o.hair); }
  });
  if (o.hat === 'kalpak') { rect(x - 3, y - 26, 6, 4, I.white); px(x - 2, y - 26, I.ink); px(x + 1, y - 25, I.ink); rect(x - 3, y - 22, 6, 1, I.ink); }
}
const HERO = { hat: 'cap', hair: I.ddbrown, top: I.blue, top2: I.dblue, legs: I.dslate };
const EJE = { hat: 'curls', hair: I.dbrown, top: I.orange, top2: I.rust, legs: I.dbrown, kind: 'apron' };
const TAXI = { hat: 'taxi', hair: I.ink, top: I.green, top2: I.dgreen, legs: I.navy };
const BAIKE = { hat: 'kalpak', hair: I.grey, top: I.plum, top2: I.ink, legs: I.ddbrown, kind: 'robe' };
const FRIEND = { hat: 'bun', hair: I.dbrown, top: I.mag, top2: I.plum, legs: I.navy, phone: true };

// ============================================================ the overworld (a vertical strip of Bishkek street, top-down)
const MAPH = 980;
const MAP = new Uint8Array(NW * MAPH);
const TREES = [];
const mp = (x, y, c) => { if (x >= 0 && y >= 0 && x < NW && y < MAPH) MAP[y * NW + x] = c; };
const mrect = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) mp(i, j, c); };
function buildMap() {
  for (let y = 0; y < MAPH; y++) for (let x = 0; x < NW; x++) mp(x, y, bayer(x, y) < 0.15 + 0.1 * hash(x >> 3, y >> 3) ? I.dgreen : I.green);   // grass
  mrect(112, 0, 50, MAPH, I.dslate); for (let y = 0; y < MAPH; y++) for (let x = 112; x < 162; x++) if (hash(x, y) < 0.04) mp(x, y, I.slate);   // road
  for (let y = 0; y < MAPH; y += 24) mrect(136, y, 2, 12, I.silver);                                                                           // centre dashes
  mrect(92, 0, 20, MAPH, I.silver); mrect(162, 0, 20, MAPH, I.silver);                                                                         // sidewalks
  for (let y = 0; y < MAPH; y += 8) { mrect(92, y, 20, 1, I.grey); mrect(162, y, 20, 1, I.grey); }
  mrect(111, 0, 1, MAPH, I.grey); mrect(162, 0, 1, MAPH, I.grey);
  // khrushchyovkas from above: roofs with vents and AC boxes
  const house = (x, y, w, h) => { mrect(x + 2, y + 2, w, h, I.dslate); mrect(x, y, w, h, I.grey); mrect(x, y, w, 2, I.silver); for (let k = 0; k < 4; k++) { mrect(x + 6 + k * (w - 12) / 3, y + 8, 4, 4, I.slate); } for (let k = 0; k < 6; k++) mrect(x + w - 2, y + 6 + k * (h - 12) / 5, 3, 3, I.white); };
  house(8, 40, 74, 150); house(8, 520, 74, 160); house(192, 60, 70, 120); house(192, 470, 70, 110); house(192, 820, 70, 140); house(8, 760, 74, 200);
  // ЦУМ: a big department store with a sign on the roof
  mrect(10, 240, 76, 120, I.tan); mrect(10, 240, 76, 3, I.sand); mrect(14, 250, 68, 26, I.blue); mrect(12, 360, 80, 4, I.dslate);
  // the empty lot where the kiosk used to be
  mrect(190, 690, 60, 60, I.grey); for (let y = 690; y < 750; y++) for (let x = 190; x < 250; x++) if (hash(x, y) < 0.08) mp(x, y, I.slate);
  // trees along both sidewalks, many many trees
  for (let y = 10; y < MAPH; y += 22) for (const x of [86, 186]) TREES.push([x + (hash(y, x) - 0.5) * 4 | 0, y + (hash(x, y) * 6 | 0)]);
  for (let k = 0; k < 40; k++) TREES.push([hash(k, 1) < 0.5 ? 12 + hash(k, 2) * 64 | 0 : 196 + hash(k, 3) * 60 | 0, 200 + hash(k, 4) * 560 | 0]);
  // the taxi parking pocket
  mrect(96, 600, 16, 34, I.dslate);
}
function drawTree(x, y, glow = false) {
  disc(x + 2, y + 3, 9, I.ddgreen);
  disc(x, y, 9, I.dgreen); disc(x - 2, y - 2, 6, I.green); px(x - 4, y - 4, I.yellow); px(x - 3, y - 5, I.yellow);
  if (glow) { for (let a = 0; a < 24; a++) { const A = a / 24 * Math.PI * 2; px(x + Math.round(Math.cos(A) * 12), y + Math.round(Math.sin(A) * 12), I.yellow); } }
}
function drawCar(x, y) {
  sprite(x - 9, y - 16, 18, 30, (p, r) => { r(1, 0, 16, 30, I.gold); r(3, 6, 12, 7, I.cyan); r(3, 18, 12, 6, I.cyan); r(1, 13, 16, 4, I.yellow); r(6, 1, 6, 2, I.white); r(0, 4, 1, 5, I.ink); r(17, 4, 1, 5, I.ink); r(0, 21, 1, 5, I.ink); r(17, 21, 1, 5, I.ink); });
}

// ============================================================ text: Pixelify (dialog) and Press Start (titles), thresholded into the framebuffer
const TX = document.createElement('canvas'); TX.width = NW; TX.height = 40; const TC = TX.getContext('2d', { willReadFrequently: true });
function text(s, x, y, col, size = 11, font = 'Pixelify', shadow = I.ink, maxW = 999) {
  TC.clearRect(0, 0, NW, 40); TC.font = `${size}px ${font}`; TC.fillStyle = '#fff'; TC.textBaseline = 'top'; TC.fillText(s, 0, 4);
  const w = Math.min(NW, Math.ceil(TC.measureText(s).width) + 2);
  const d = TC.getImageData(0, 0, w, 40).data;
  for (let j = 0; j < 40; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 110) { if (shadow != null) px(x + i + 1, y + j - 4 + 1, shadow); }
  for (let j = 0; j < 40; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 110) px(x + i, y + j - 4, col);
  return w;
}
const measure = (s, size = 11, font = 'Pixelify') => { TC.font = `${size}px ${font}`; return Math.ceil(TC.measureText(s).width); };
function wrap(s, maxW, size = 11, font = 'Pixelify') { const words = s.split(' '); const lines = []; let cur = ''; for (const w of words) { const t = cur ? cur + ' ' + w : w; if (measure(t, size, font) > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }

// ============================================================ UI windows
function windowBox(x, y, w, h) {
  rect(x, y, w, h, I.ink); rect(x + 1, y + 1, w - 2, h - 2, I.white); rect(x + 2, y + 2, w - 4, h - 4, I.silver);
  for (let j = y + 3; j < y + h - 3; j++) for (let i = x + 3; i < x + w - 3; i++) px(i, j, bayer(i, j) < 0.35 + 0.4 * (j - y) / h ? I.navy : I.dblue);
  for (const [cx, cy] of [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]) px(cx, cy, 25);
}
// portraits 32×32: base face + eyes/brows + mouth overlays
function portrait(x, y, who, talk, blink) {
  rect(x, y, 32, 32, I.ink); rect(x + 1, y + 1, 30, 30, { hero: I.dblue, eje: I.rust, taxi: I.dgreen, baike: I.plum, friend: I.mag, narr: I.slate }[who]);
  if (who === 'narr') { text('?', x + 11, y + 6, I.yellow, 16, 'PressStart'); return; }
  const o = { hero: HERO, eje: EJE, taxi: TAXI, baike: BAIKE, friend: FRIEND }[who];
  disc(x + 16, y + 18, 10, I.skin); rect(x + 6, y + 18, 20, 9, I.skin); rect(x + 8, y + 27, 16, 4, o.top);
  rect(x + 7, y + 7, 18, 5, o.hair); rect(x + 6, y + 9, 3, 8, o.hair); rect(x + 23, y + 9, 3, 8, o.hair);
  if (o.hat === 'cap') { rect(x + 6, y + 5, 20, 5, I.red); rect(x + 18, y + 10, 10, 2, I.dred); }
  if (o.hat === 'kalpak') { rect(x + 9, y + 1, 14, 9, I.white); rect(x + 8, y + 9, 16, 2, I.ink); px(x + 12, y + 3, I.ink); px(x + 19, y + 5, I.ink); rect(x + 10, y + 24, 12, 4, I.silver); }
  if (o.hat === 'taxi') { rect(x + 6, y + 5, 20, 5, I.dgreen); rect(x + 6, y + 10, 22, 2, I.ddgreen); }
  if (o.hat === 'curls') for (let k = 0; k < 7; k++) disc(x + 7 + k * 3, y + 7 + (k % 2) * 2, 2, o.hair);
  if (o.hat === 'bun') disc(x + 16, y + 5, 4, o.hair);
  const ey = y + 17;
  if (blink) { rect(x + 10, ey + 1, 4, 1, I.ink); rect(x + 19, ey + 1, 4, 1, I.ink); }
  else { rect(x + 11, ey, 2, 3, I.ink); rect(x + 20, ey, 2, 3, I.ink); px(x + 11, ey, I.white); px(x + 20, ey, I.white); }
  rect(x + 10, ey - 3, 4, 1, o.hair); rect(x + 19, ey - 3, 4, 1, o.hair);
  px(x + 16, y + 21, I.skin2); px(x + 16, y + 22, I.skin2);
  if (talk) { rect(x + 13, y + 25, 6, 3, I.ink); rect(x + 14, y + 27, 4, 1, I.red); } else rect(x + 13, y + 25, 6, 1, I.dbrown);
  px(x + 8, y + 22, I.salmon); px(x + 24, y + 22, I.salmon);
}
// a dialog box that types with the voice (~38 chars/s), ▼ blinks when done
function dialog(t, d) {
  const x = 4, y = 326, w = 228, h = 64;
  const k = seg(t, d.t0, d.t0 + 0.25); const yy = y + Math.round((1 - (1 - Math.pow(1 - k, 3))) * 60);
  windowBox(x, yy, w, h);
  portrait(x + 6, yy + 9, d.who, t > d.v && t < d.v + d.vd && Math.floor(t * 10) % 2 === 0, Math.floor(t * 2.3) % 7 === 0);
  const name = { hero: 'ТЫ', eje: 'ЭЖЕ У КИОСКА', taxi: 'ТАКСИСТ', baike: 'БАЙКЕ', friend: 'ПОДРУГА', narr: 'СИСТЕМА' }[d.who];
  text(name, x + 44, yy + 5, I.yellow, 9, 'PressStart', I.ink);
  const lines = wrap(d.text, w - 50, 8, 'PressStart');
  let n = Math.floor((t - d.v + 0.05) * 38); if (t < d.v) n = 0;
  let shown = 0;
  lines.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, n - shown)); shown += ln.length + 1; if (part) text(part, x + 44, yy + 19 + i * 12, I.white, 8, 'PressStart'); });
  const done = n >= d.text.length;
  if (done && Math.floor(t * 4) % 2 === 0) { for (let j = 0; j < 3; j++) rect(x + w - 12 + j, yy + h - 9 + j, 6 - 2 * j, 1, I.white); }
}
// thin system window at the top (quest log / battle message)
function sysMsg(t, m) {
  const k = seg(t, m.t0, m.t0 + 0.25); const x = 8 - Math.round((1 - (1 - Math.pow(1 - k, 3))) * 260);
  windowBox(x - 4, 66, 230, 28);
  text(m.icon, x + 3, 76, I.yellow, 8, 'PressStart');
  text(m.text, x + 16, 76, I.white, 8, 'PressStart');
}
// cursor hand
function hand(x, y) { sprite(x, y, 9, 7, (p, r) => { r(0, 2, 6, 3, I.white); r(5, 1, 3, 5, I.white); r(2, 0, 2, 2, I.white); }); }

// ============================================================ timeline (chip music grid: 120 BPM)
const BEAT = 0.5;
const DUR_V = { h0: 2.786, n1: 3.253, n2: 2.027, n3: 3.027, n4: 2.461, f0: 2.461 };
const DLG = [
  { t0: 4.5, t1: 10.0, v: 4.7, id: 'n1', who: 'eje', text: 'Иди прямо, а где раньше был ларёк — налево.' },
  { t0: 10.6, t1: 15.0, v: 10.8, id: 'n2', who: 'taxi', text: 'Да тут рядом, брат! Пять минут!' },
  { t0: 15.6, t1: 21.0, v: 15.8, id: 'n3', who: 'baike', text: 'За ЦУМом, у большого дерева. Там спросишь.' },
  { t0: 22.0, t1: 26.0, v: 22.2, id: 'n4', who: 'friend', text: 'Ты где вообще? Стой там, я сама выйду!' },
  { t0: 27.4, t1: 33.0, v: 27.6, id: 'f0', who: 'narr', text: 'А как тебе объясняли дорогу? Пиши в комменты!' },
];
DLG.forEach(d => d.vd = DUR_V[d.id]);
const SYS = [
  { t0: 3.0, t1: 7.4, icon: '!', text: 'КВЕСТ: дойти до подруги' },
  { t0: 7.6, t1: 12.4, icon: '?', text: 'Найти ларёк,которого нет' },
  { t0: 12.6, t1: 17.4, icon: '!', text: '"Рядом" = 40 минут' },
  { t0: 17.6, t1: 22.0, icon: '?', text: 'Больших деревьев: 1000+' },
];
const DUR = 33.0; window.DUR = DUR;
const EV = [], TEXTS_ = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(4), type, ...o });
ev(0.3, 'voice', { id: 'h0' });
DLG.forEach(d => { ev(d.t0, 'window'); ev(d.v, 'voice', { id: d.id }); ev(d.v, 'blips', { who: d.who, dur: d.text.length / 38 }); TEXTS_.push({ id: d.id, text: d.text, t0: d.t0 + 0.25, t1: d.t1, box: [16, 1304, 928, 1560] }); });
SYS.forEach((m, i) => { ev(m.t0, 'sys', { i }); TEXTS_.push({ id: `sys${i}`, text: m.text, t0: m.t0 + 0.25, t1: m.t1, box: [32, 264, 920, 384] }); });
TEXTS_.push({ id: 'title', text: 'ДОРОГА ПО-БИШКЕКСКИ', t0: 0.2, t1: 3.6, box: [40, 520, 900, 760] });
TEXTS_.push({ id: 'item', text: 'ПОЛУЧЕНО: ГЕОЛОКАЦИЯ!', t0: 25.0, t1: 27.9, box: [60, 760, 880, 960] });
TEXTS_.push({ id: 'save', text: 'СОХРАНИТЬ ИГРУ? ДА / НЕТ', t0: 29.6, t1: 33.0, box: [80, 560, 880, 760] });
ev(3.6, 'start'); ev(25.0, 'fanfare'); ev(21.4, 'ring'); ev(29.6, 'window'); ev(31.0, 'select'); ev(31.2, 'save');

// hero route (world coordinates; y up the street decreases)
const KEYS = [[0, 135, 860], [4.0, 135, 860], [4.5, 176, 770], [10.0, 176, 770], [10.6, 120, 640], [15.0, 120, 640], [15.6, 166, 430], [21.0, 166, 430],
  [21.6, 100, 380], [22.0, 88, 380], [26.2, 88, 380], [33, 88, 380]];
const WANDER = [[21.0, 166, 430], [21.4, 150, 400], [21.8, 120, 410], [22.0, 100, 390]];
function heroPos(t) {
  if (t > 21.0 && t < 22.0) { for (let i = 0; i < WANDER.length - 1; i++) if (t <= WANDER[i + 1][0]) { const p = seg(t, WANDER[i][0], WANDER[i + 1][0]); return [lerp(WANDER[i][1], WANDER[i + 1][1], p), lerp(WANDER[i][2], WANDER[i + 1][2], p), true]; } }
  for (let i = 0; i < KEYS.length - 1; i++) if (t <= KEYS[i + 1][0]) { const p = seg(t, KEYS[i][0], KEYS[i + 1][0]); const moving = KEYS[i][1] !== KEYS[i + 1][1] || KEYS[i][2] !== KEYS[i + 1][2]; return [lerp(KEYS[i][1], KEYS[i + 1][1], p), lerp(KEYS[i][2], KEYS[i + 1][2], p), moving]; }
  return [88, 380, false];
}
// footsteps on the grid while walking
for (let t = 0; t < DUR; t += 0.25) { const [, , m] = heroPos(t + 0.01); if (m) ev(t, 'step'); }

// ============================================================ render
function present(fadeStep = 0) {
  const im = NX.createImageData(NW, NH), d = im.data;
  for (let i = 0; i < NW * NH; i++) { let c = PAL[FB[i]]; if (fadeStep) c = c.map(v => v * (1 - fadeStep / 4)); d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; }
  NX.putImageData(im, 0, 0);
  out.imageSmoothingEnabled = false; out.drawImage(nat, 0, 0, W, H);
}
function titleScreen(t) {
  // night-blue sky gradient by ordered dither, mountains, a big pixel title
  for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) { const k = y / NH; FB[y * NW + x] = bayer(x, y) < k ? (bayer(x, y) < k - 0.5 ? I.plum : I.dslate) : I.navy; }
  for (let x = 0; x < NW; x++) { const tri = (p, c) => Math.abs(((x + p) % c) - c / 2) * 2 / c; const h = 260 + Math.round(70 * Math.min(tri(0, 90), tri(37, 64) * 1.2)); for (let y = h; y < NH; y++) px(x, y, y < h + 8 ? I.white : (bayer(x, y) < 0.3 ? I.slate : I.dslate)); }
  for (let i = 0; i < 40; i++) if ((Math.floor(t * 3) + i) % 5) px(hash(i, 1) * NW, hash(i, 2) * 220, I.white);
  // title: letters appear by Bayer dissolve
  const k = seg(t, 0.2, 1.0);
  const L1 = 'ДОРОГА', L2 = 'ПО-БИШКЕКСКИ';
  const w1 = measure(L1, 24, 'PressStart'), w2 = measure(L2, 16, 'PressStart');
  if (k > 0) { text(L1, (NW - 40 - w1) / 2 | 0, 140, I.yellow, 24, 'PressStart', I.ink); text(L2, (NW - 40 - w2) / 2 | 0, 172, I.white, 16, 'PressStart', I.ink); if (k < 1) for (let y = 130; y < 200; y++) for (let x = 0; x < NW; x++) if (bayer(x, y) > k) px(x, y, I.navy); }
  if (t > 1.2 && Math.floor(t * 2) % 2 === 0) { const s = 'PRESS START'; text(s, (NW - 40 - measure(s, 8, 'PressStart')) / 2 | 0, 236, I.white, 8, 'PressStart'); }
  text('© bishkek.motion', 10, 384, I.grey, 8, 'PressStart', null);
}
window.render = (t) => {
  FB.fill(I.ink);
  if (t < 3.6) {
    titleScreen(t);
    if (t > 3.0) { for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) if (bayer(x, y) < seg(t, 3.0, 3.6)) FB[y * NW + x] = I.white; }
    SYS.filter(m => t >= m.t0 && t < m.t1).forEach(m => sysMsg(t, m));
    present(); return;
  }
  // ---- overworld
  const [hx, hy, moving] = heroPos(t);
  const camY = Math.round(clamp(hy - 150, 0, MAPH - 330)) | 0;
  const vy0 = 98, vh = 224;                  // the world view sits between the quest log and the dialog box
  for (let y = 0; y < vh; y++) { const my = y + camY; FB.set(MAP.subarray(my * NW, my * NW + NW), (vy0 + y) * NW); }
  const toS = (wx, wy) => [Math.round(wx), Math.round(wy - camY + vy0)];
  const inView = (sy) => sy > vy0 - 30 && sy < vy0 + vh + 30;
  // ЦУМ sign + the ghost kiosk (a dotted outline of something that isn't there any more)
  { const [sx, sy] = toS(14, 252); if (inView(sy)) text('ЦУМ', sx + 14, sy + 6, I.white, 16, 'PressStart', I.dblue); }
  { const [sx, sy] = toS(196, 700); if (inView(sy) && t > 5.6 && t < 10.5 && Math.floor(t * 6) % 3) { for (let i = 0; i < 44; i += 3) { px(sx + i, sy, I.white); px(sx + i, sy + 36, I.white); } for (let j = 0; j < 36; j += 3) { px(sx, sy + j, I.white); px(sx + 44, sy + j, I.white); } text('?', sx + 17, sy + 12, I.white, 12, 'PressStart', null); } }
  // NPCs + props
  const blinkTrees = t > 17.6 && t < 22.0;
  TREES.forEach(([x, y], i) => { const [sx, sy] = toS(x, y); if (inView(sy)) drawTree(sx, sy, blinkTrees && (Math.floor(t * 4) + i) % 3 === 0); });
  { const [sx, sy] = toS(104, 618); if (inView(sy)) drawCar(sx, sy); }
  const npcs = [[EJE, 200, 762, 'down'], [TAXI, 98, 644, 'right'], [BAIKE, 186, 424, 'down']];
  npcs.forEach(([o, x, y, f]) => { const [sx, sy] = toS(x, y); if (inView(sy)) person(sx, sy + (Math.floor(t * 2) % 2 ? 0 : -1), o, 0, f); });
  // friend arrives at the end
  if (t > 26.2) { const p = seg(t, 26.2, 28.4); const [sx, sy] = toS(lerp(88, 112, p), lerp(250, 360, p)); person(sx, sy, FRIEND, p < 1 ? Math.floor(t * 8) : 0, 'down'); }
  // the hero
  { const [sx, sy] = toS(hx, hy); const fr = moving ? Math.floor(t * 8) : 0; const holding = t > 25.0 && t < 27.5; person(sx, sy - (holding ? 2 : 0), { ...HERO, phone: t > 21.4 }, fr, moving && hy < 860 ? 'up' : 'down');
    if (t > 21.0 && t < 22.0) text('?', sx - 3, sy - 38, I.yellow, 12, 'PressStart'); // confused
    if (t > 21.4 && t < 22.0 && Math.floor(t * 8) % 2) text('♪', sx + 8, sy - 30, I.cyan, 8, 'PressStart', null);
  }
  // item get: the hero lifts the phone, a fanfare window in the middle
  if (t >= 25.0 && t < 27.9) {
    const [sx, sy] = toS(hx, hy);
    for (let a = 0; a < 8; a++) { const A = a / 8 * Math.PI * 2 + t * 3; px(sx + Math.round(Math.cos(A) * 14), sy - 30 + Math.round(Math.sin(A) * 8), I.yellow); }
    windowBox(16, 196, 208, 40); text('ПОЛУЧЕНО:', 28, 204, I.yellow, 8, 'PressStart'); text('ГЕОЛОКАЦИЯ!', 28, 218, I.white, 12, 'PressStart');
  }
  // save menu at the end
  if (t >= 29.6) {
    windowBox(24, 150, 192, 52); text('СОХРАНИТЬ ИГРУ?', 36, 160, I.white, 8, 'PressStart'); text('ДА', 62, 180, I.white, 8, 'PressStart'); text('НЕТ', 130, 180, I.white, 8, 'PressStart');
    const cx = t < 31.0 ? 116 : 48; hand(cx + ((Math.floor(t * 4) % 2) ? 1 : 0), 180);
    if (t > 31.2) { const n = Math.min(3, Math.floor((t - 31.2) / 0.3)); text('СОХРАНЕНО' + '.'.repeat(n), 60, 210, I.yellow, 8, 'PressStart'); }
  }
  // clip the world to its view, then the HUD frame
  rect(0, 0, NW, vy0, I.ink); rect(0, vy0 + vh, NW, NH - vy0 - vh, I.ink);
  rect(0, vy0 - 2, NW, 2, I.ink); rect(0, vy0 + vh, NW, 2, I.ink);
  text('bishkek.motion', 6, vy0 + 5, I.white, 8, 'PressStart', I.ink);
  // windows
  SYS.filter(m => t >= m.t0 && t < m.t1).forEach(m => sysMsg(t, m));
  const d = DLG.filter(d => t >= d.t0 && t < d.t1).pop(); if (d) dialog(t, d);
  // the opening dissolve from white into the street
  if (t < 4.2) for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) if (bayer(x, y) > seg(t, 3.6, 4.2)) FB[y * NW + x] = I.white;
  present();
};
window.TEXTS = (t) => TEXTS_.filter(x => t >= x.t0 && t < x.t1).map(x => ({ id: x.id, text: x.text, x0: x.box[0], y0: x.box[1], x1: x.box[2], y1: x.box[3] }));

(async () => {
  for (const f of ['11px Pixelify', '8px PressStart', '16px PressStart', '24px PressStart']) await document.fonts.load(f, 'АБВабвёйЩЫ ABC 0123 ?!«»✓');
  buildMap();
  EV.sort((a, b) => a.t - b.t); window.EV = EV;
  window.render(0); window.READY = true;
})();
