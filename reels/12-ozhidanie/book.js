// «Бишкек: ожидание и реальность» — Lemo-Opuscar Paper Pop-up Book, 1080×1920.
// A pop-up book on a real walnut desk. Each spread is an expectation; pulling the paper tab flips the backdrop's
// slats and swaps the pop-up pieces to the reality. render(t) is a pure function of t.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

for (const f of ['900 40px Rubik', '800 40px Nunito', '900 40px Nunito']) await document.fonts.load(f, 'АБВабвёй ABC 0123 ▼');
const W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const ease = p => p * p * (3 - 2 * p);
const back = p => { const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const INK = '#3b2418', BORDER = '#fbf6ea', EDGE = '#9c9184';

// ============================================================ timeline
const SP0 = 5.0, SPL = 6.2;
const SPREADS = [
  { exp: ['e1', 'Выходные на Иссык-Куле'], real: ['r1', '5 часов в пробке'] },
  { exp: ['e2', 'Быстро доеду до центра'], real: ['r2', 'Час в маршрутке'] },
  { exp: ['e3', 'Горы из окна'], real: ['r3', 'Смог из окна'] },
  { exp: ['e4', 'Тихий семейный той'], real: ['r4', '300 гостей'] },
];
SPREADS.forEach((s, i) => { s.t0 = SP0 + i * SPL; s.t1 = s.t0 + SPL; s.pull = s.t0 + 3.0; });
const END0 = SP0 + 4 * SPL;            // 29.8
const DUR = END0 + 5.2; window.DUR = DUR;
const CLOSE = DUR - 1.6;
const EV = [], TEXTS_ = [], SUBS = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(4), type, ...o });
ev(0.3, 'voice', { id: 'h0' }); SUBS.push({ t0: 0.25, t1: SP0, text: 'Бишкек: ожидание и реальность' });
ev(1.6, 'creak'); ev(2.75, 'thump');
SPREADS.forEach((s, i) => {
  ev(s.t0 + 0.3, 'voice', { id: s.exp[0] }); ev(s.pull + 0.4, 'voice', { id: s.real[0] });
  SUBS.push({ t0: s.t0 + 0.25, t1: s.pull + 0.35, text: s.exp[1], tag: 'ОЖИДАНИЕ' });
  SUBS.push({ t0: s.pull + 0.35, t1: s.t1, text: s.real[1], tag: 'РЕАЛЬНОСТЬ' });
  ev(s.pull, 'tab'); for (let k = 0; k < 8; k++) ev(s.pull + 0.1 + k * 0.09, 'slat');
  ev(s.pull + 0.45, 'popups'); if (i < 3) ev(s.t1 - 0.6, 'turn');
});
ev(END0 + 0.3, 'voice', { id: 'f0' }); SUBS.push({ t0: END0 + 0.25, t1: DUR, text: 'А у тебя какое ожидание и реальность? Пиши в комменты 👇' });
ev(CLOSE, 'creak'); ev(CLOSE + 0.75, 'close');
SUBS.forEach((s, i) => TEXTS_.push({ id: `sub${i}`, text: s.text, t0: s.t0, t1: s.t1, box: [70, 1330, 920, 1520] }));

// ============================================================ paper art kit (Canvas2D → cut-paper cards)
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function wobPath(g, pts, close = true, r = rng(pts.length * 7)) {
  g.beginPath(); pts.forEach(([x, y], i) => { const jx = x + (r() - 0.5) * 2.5, jy = y + (r() - 0.5) * 2.5; i ? g.lineTo(jx, jy) : g.moveTo(jx, jy); }); if (close) g.closePath();
}
function shape(g, pts, fill, lw = 7, shade = null) {
  wobPath(g, pts); g.fillStyle = fill; g.fill();
  if (shade) { g.save(); wobPath(g, pts); g.clip(); g.translate(14, 10); wobPath(g, pts); g.fillStyle = shade; g.globalCompositeOperation = 'source-over'; g.restore(); }
  g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; wobPath(g, pts); g.stroke();
}
function circle(g, x, y, r, fill, lw = 6) { const pts = Array.from({ length: 28 }, (_, i) => [x + r * Math.cos(i / 28 * Math.PI * 2), y + r * Math.sin(i / 28 * Math.PI * 2)]); shape(g, pts, fill, lw); }
function rectS(g, x, y, w, h, fill, lw = 6) { shape(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, lw); }
function label(g, s, x, y, size, fill = INK, font = 'Rubik', w = 900, stroke = null) { g.save(); g.font = `${w} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = size * 0.16; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); g.restore(); }
const GRAIN = (() => { const c = cnv(256, 256), g = c.getContext('2d'), im = g.createImageData(256, 256), r = rng(4); for (let i = 0; i < 65536; i++) { const v = 128 + (r() - 0.5) * 40; im.data.set([v, v, v, 22], i * 4); } g.putImageData(im, 0, 0); return c; })();
// cut-paper finish: white border by dilating the silhouette, a grey cardboard edge below it, paper grain on top
function cutPaper(art, pad = 26) {
  const w = art.width + pad * 2, h = art.height + pad * 2, c = cnv(w, h), g = c.getContext('2d');
  const ring = (rad, col, dy) => { const t = cnv(w, h), tg = t.getContext('2d'); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; tg.drawImage(art, pad + Math.cos(a) * rad, pad + Math.sin(a) * rad + dy); } tg.globalCompositeOperation = 'source-in'; tg.fillStyle = col; tg.fillRect(0, 0, w, h); g.drawImage(t, 0, 0); };
  ring(pad * 0.75, EDGE, 6); ring(pad * 0.75, BORDER, 0);
  g.drawImage(art, pad, pad);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h);
  return c;
}
// people: flat cut-paper figures with simple faces
function person(o = {}) {
  const c = cnv(220, 420), g = c.getContext('2d');
  const { top = '#3f7fd9', legs = '#3a4a6a', hair = '#3d2b22', skin = '#f2c6a0', hat = null, face = 'smile', mask = false, sweat = false, pose = 'stand', glasses = false } = o;
  // legs
  if (pose === 'lie') { rectS(g, 30, 320, 160, 40, legs); }
  else { rectS(g, 70, 290, 32, 110, legs); rectS(g, 118, 290, 32, 110, legs); rectS(g, 60, 392, 46, 20, INK, 3); rectS(g, 114, 392, 46, 20, INK, 3); }
  // body + arms
  shape(g, [[52, 170], [168, 170], [178, 300], [42, 300]], top);
  if (pose === 'wave') { shape(g, [[160, 180], [205, 90], [190, 80], [150, 175]], top); circle(g, 198, 78, 14, skin, 4); }
  else { shape(g, [[160, 180], [185, 280], [170, 284], [150, 195]], top); circle(g, 178, 288, 13, skin, 4); }
  shape(g, [[60, 180], [35, 280], [50, 284], [70, 195]], top); circle(g, 42, 288, 13, skin, 4);
  // head
  circle(g, 110, 110, 62, skin, 6);
  shape(g, [[48, 100], [56, 58], [110, 40], [164, 58], [172, 100], [150, 78], [70, 78]], hair, 5);
  if (hat === 'kalpak') { shape(g, [[60, 66], [80, 0], [140, 0], [160, 66]], '#ffffff'); shape(g, [[56, 66], [164, 66], [160, 82], [60, 82]], INK, 2); }
  if (hat === 'scarf') shape(g, [[48, 96], [58, 46], [110, 30], [162, 46], [172, 96], [150, 70], [70, 70]], '#d8453a', 5);
  // face
  g.fillStyle = INK; g.beginPath(); g.arc(88, 112, 7, 0, 7); g.arc(132, 112, 7, 0, 7); g.fill();
  if (glasses) { g.fillStyle = INK; g.fillRect(70, 102, 36, 18); g.fillRect(114, 102, 36, 18); g.fillRect(104, 106, 12, 4); }
  if (mask) { shape(g, [[74, 128], [146, 128], [140, 160], [80, 160]], '#ffffff', 4); }
  else if (face === 'smile') { g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(110, 132, 18, 0.2, Math.PI - 0.2); g.stroke(); }
  else if (face === 'sad') { g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(110, 158, 18, Math.PI + 0.3, -0.3); g.stroke(); }
  else if (face === 'o') { circle(g, 110, 144, 11, INK, 2); }
  g.fillStyle = '#f39a8f'; g.globalAlpha = 0.7; g.beginPath(); g.arc(70, 134, 10, 0, 7); g.arc(150, 134, 10, 0, 7); g.fill(); g.globalAlpha = 1;
  if (sweat) for (const [x, y] of [[40, 80], [180, 70], [186, 110]]) shape(g, [[x, y - 16], [x - 9, y + 4], [x, y + 12], [x + 9, y + 4]], '#9fd4ff', 3);
  return cutPaper(c, 18);
}
function car(col, faces = 1, sweat = false) {
  const c = cnv(360, 220), g = c.getContext('2d');
  shape(g, [[20, 120], [70, 60], [270, 60], [330, 120], [340, 180], [10, 180]], col);
  shape(g, [[86, 72], [174, 72], [174, 118], [64, 118]], '#bfe6ff', 5); shape(g, [[186, 72], [262, 72], [300, 118], [186, 118]], '#bfe6ff', 5);
  for (let k = 0; k < faces; k++) { circle(g, 120 + k * 90, 104, 18, '#f2c6a0', 4); g.fillStyle = INK; g.fillRect(112 + k * 90, 100, 4, 4); g.fillRect(124 + k * 90, 100, 4, 4); }
  if (sweat) shape(g, [[150, 76], [144, 90], [150, 96], [156, 90]], '#9fd4ff', 3);
  circle(g, 80, 180, 30, '#2b2b33'); circle(g, 270, 180, 30, '#2b2b33'); circle(g, 80, 180, 10, '#c9ccd6', 3); circle(g, 270, 180, 10, '#c9ccd6', 3);
  return cutPaper(c, 16);
}
function marshrutka() {
  const c = cnv(520, 300), g = c.getContext('2d');
  shape(g, [[16, 60], [440, 50], [500, 120], [504, 250], [12, 252]], '#ffd23f');
  const cols = ['#ff7aa8', '#ff9f43', '#2fbf5b', '#5ac8fa', '#f2c6a0', '#c9ccd6'];
  for (let w = 0; w < 4; w++) { shape(g, [[40 + w * 110, 80], [130 + w * 110, 80], [130 + w * 110, 160], [40 + w * 110, 160]], '#d6f3ff', 5); for (let k = 0; k < 3; k++) { circle(g, 60 + w * 110 + k * 26, 128 + (k % 2) * 6, 17, cols[(w * 3 + k) % cols.length], 3); g.fillStyle = INK; g.fillRect(54 + w * 110 + k * 26, 124, 3, 3); g.fillRect(64 + w * 110 + k * 26, 124, 3, 3); } }
  rectS(g, 16, 200, 488, 16, '#ff9f43', 4); label(g, '№ 110', 440, 228, 30, INK, 'Rubik', 900);
  circle(g, 110, 252, 34, '#2b2b33'); circle(g, 410, 252, 34, '#2b2b33');
  return cutPaper(c, 16);
}
function clockCard(txt, col) {
  const c = cnv(240, 240), g = c.getContext('2d');
  circle(g, 120, 120, 104, '#ffffff', 8);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillStyle = INK; g.fillRect(118 + Math.cos(a) * 84, 118 + Math.sin(a) * 84, 5, 5); }
  label(g, txt, 120, 128, 54, col, 'Rubik', 900);
  return cutPaper(c, 14);
}
function umbrella() { const c = cnv(300, 380), g = c.getContext('2d'); rectS(g, 144, 120, 12, 250, '#c98a55', 4); shape(g, [[10, 140], [60, 50], [150, 16], [240, 50], [290, 140], [220, 120], [150, 140], [80, 120]], '#e4433a'); for (const x of [80, 150, 220]) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(150, 20); g.lineTo(x, 128); g.stroke(); } return cutPaper(c, 16); }
function watermelon() { const c = cnv(220, 140), g = c.getContext('2d'); shape(g, [[10, 30], [210, 30], [110, 130]], '#ff5a6a'); shape(g, [[10, 30], [210, 30], [200, 18], [20, 18]], '#2fa36b'); g.fillStyle = INK; for (const [x, y] of [[70, 50], [110, 70], [150, 50], [100, 46], [125, 92]]) g.fillRect(x, y, 6, 10); return cutPaper(c, 14); }
function plant(wilt) { const c = cnv(200, 260), g = c.getContext('2d'); shape(g, [[50, 170], [150, 170], [140, 250], [60, 250]], '#c96f4a'); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.45 + (wilt ? (k - 2) * 0.5 : 0); const x2 = 100 + Math.cos(a) * 110, y2 = 170 + Math.sin(a) * (wilt ? 50 : 140); shape(g, [[100, 170], [x2 - 14, y2], [x2 + 10, y2 - 6]], wilt ? '#9a9a5a' : '#4fae5b', 4); } return cutPaper(c, 14); }
function table(long) { const c = cnv(long ? 900 : 420, 200), g = c.getContext('2d'); const w = long ? 880 : 400; shape(g, [[10, 40], [w, 40], [w - 20, 90], [30, 90]], '#f3e3c0'); for (let k = 0; k < (long ? 9 : 4); k++) { circle(g, 60 + k * (w - 80) / (long ? 8 : 3), 58, 18, ['#e4433a', '#f2b33d', '#4fae5b'][k % 3], 3); } rectS(g, 40, 90, 16, 100, '#a8754e', 4); rectS(g, w - 50, 90, 16, 100, '#a8754e', 4); return cutPaper(c, 14); }
function sign(txt, col) { const c = cnv(560, 150), g = c.getContext('2d'); shape(g, [[10, 20], [550, 10], [546, 140], [14, 134]], col, 8); label(g, txt, 280, 78, 72, '#ffffff', 'Rubik', 900, INK); return cutPaper(c, 14); }
function tabArt() { const c = cnv(200, 110), g = c.getContext('2d'); shape(g, [[10, 10], [190, 10], [190, 100], [10, 100]], '#f2b33d', 6); label(g, 'ТЯНИ ▼', 100, 58, 34, INK, 'Rubik', 900); return cutPaper(c, 10); }

// backdrops (one per spread; expectation on the slats' fronts, reality on their backs) — 1024×720
function sky(g, top, bot) { const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 1024, 720); }
function peaks(g, col, snow, y0 = 420, amp = 200) { const pts = [[0, 720], [0, y0]]; for (let x = 0; x <= 1024; x += 64) pts.push([x, y0 - amp * Math.abs(Math.sin(x * 0.006 + 0.4)) * (0.7 + 0.3 * Math.sin(x * 0.03))]); pts.push([1024, 720]); shape(g, pts, col, 7); const sn = pts.slice(2, -1).map(([x, y]) => [x, y]); for (let i = 1; i < sn.length - 1; i++) if (sn[i][1] < sn[i - 1][1] && sn[i][1] < sn[i + 1][1]) shape(g, [[sn[i][0] - 40, sn[i][1] + 46], [sn[i][0], sn[i][1]], [sn[i][0] + 40, sn[i][1] + 46], [sn[i][0], sn[i][1] + 30]], snow, 5); }
function windowFrame(g) { g.lineWidth = 46; g.strokeStyle = '#f3e3c0'; g.strokeRect(23, 23, 978, 674); g.lineWidth = 7; g.strokeStyle = INK; g.strokeRect(46, 46, 932, 628); g.strokeRect(2, 2, 1020, 716); g.lineWidth = 30; g.strokeStyle = '#f3e3c0'; g.beginPath(); g.moveTo(512, 46); g.lineTo(512, 674); g.stroke(); g.lineWidth = 7; g.strokeStyle = INK; g.strokeRect(497, 46, 30, 628); }
function backdrop(k, real) {
  const c = cnv(1024, 720), g = c.getContext('2d');
  if (k === 0 && !real) { sky(g, '#7fc8f0', '#d8f1ff'); circle(g, 820, 150, 70, '#ffd23f'); peaks(g, '#8a9bc4', '#ffffff', 470, 220); shape(g, [[0, 520], [1024, 500], [1024, 720], [0, 720]], '#2ec4c4'); for (let i = 0; i < 18; i++) { g.fillStyle = '#ffffff'; g.fillRect(40 + i * 56, 560 + (i % 3) * 40, 28, 5); } }
  if (k === 0 && real) { sky(g, '#b9c3d1', '#efe2c8'); peaks(g, '#a3a9bf', '#ffffff', 330, 120); shape(g, [[380, 720], [500, 380], [524, 380], [644, 720]], '#5e6070'); const cols = ['#e4433a', '#f2b33d', '#3f7fd9', '#4fae5b', '#ffffff']; for (let r = 0; r < 9; r++) { const y = 400 + r * 36, s = 0.4 + r * 0.12; for (const side of [-1, 1]) rectS(g, 512 + side * (14 + r * 10) - 20 * s, y, 40 * s, 24 * s, cols[(r + (side > 0 ? 2 : 0)) % 5], 3); } label(g, '5 ч', 820, 160, 120, '#e4433a', 'Rubik', 900, INK); }
  if (k === 1 && !real) { sky(g, '#9fd0f2', '#fff1d8'); for (let i = 0; i < 6; i++) rectS(g, 40 + i * 165, 300 - (i % 3) * 70, 140, 460, ['#f2b33d', '#ff8fb8', '#8fd0c8', '#e3c28f', '#a98bff', '#f0a46a'][i]); label(g, '10 мин', 512, 130, 110, '#2fa36b', 'Rubik', 900, INK); }
  if (k === 1 && real) { sky(g, '#c9b98d', '#e8dcc0'); for (let i = 0; i < 6; i++) rectS(g, 40 + i * 165, 360 - (i % 3) * 50, 140, 400, '#b8ab90'); label(g, '60 мин', 512, 130, 110, '#e4433a', 'Rubik', 900, INK); }
  if (k === 2 && !real) { sky(g, '#6fb8f2', '#d8f1ff'); peaks(g, '#7f8fbf', '#ffffff', 560, 360); windowFrame(g); }
  if (k === 2 && real) { sky(g, '#c9b58a', '#d9c69a'); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(100 + i * 110, 200 + (i % 3) * 120, 220, 70, 0, 0, 7); g.fill(); } label(g, '???', 512, 330, 140, '#8a7a5a', 'Rubik', 900, INK); windowFrame(g); }
  if (k === 3 && !real) { sky(g, '#ffd9a8', '#fff3dd'); for (let i = 0; i < 11; i++) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(i * 100, 80 + (i % 2) * 20); g.lineTo(i * 100 + 100, 80 + ((i + 1) % 2) * 20); g.stroke(); circle(g, i * 100 + 50, 96, 14, ['#ffd23f', '#ff7aa8', '#5ac8fa'][i % 3], 3); } shape(g, [[260, 720], [260, 330], [512, 200], [764, 330], [764, 720]], '#f0a46a'); rectS(g, 440, 450, 140, 270, '#a8754e'); }
  if (k === 3 && real) { sky(g, '#ffcf8a', '#ffe9c4'); for (let i = 0; i < 11; i++) circle(g, i * 100 + 50, 90, 14, ['#ffd23f', '#ff7aa8', '#5ac8fa'][i % 3], 3); const r = rng(9); for (let row = 0; row < 6; row++) for (let i = 0; i < 16; i++) { const x = 20 + i * 64 + (row % 2) * 32, y = 260 + row * 70; circle(g, x, y, 26, ['#f2c6a0', '#e0b090', '#c9956f'][Math.floor(r() * 3)], 3); shape(g, [[x - 26, y + 22], [x + 26, y + 22], [x + 32, y + 80], [x - 32, y + 80]], ['#e4433a', '#3f7fd9', '#4fae5b', '#a98bff', '#f2b33d'][Math.floor(r() * 5)], 3); } label(g, '300', 820, 200, 120, '#e4433a', 'Rubik', 900, INK); }
  g.globalCompositeOperation = 'multiply'; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, 1024, 720);
  return c;
}
function groundArt(k) {
  const c = cnv(1024, 740), g = c.getContext('2d');
  if (k === 0) { g.fillStyle = '#f3dfa8'; g.fillRect(0, 0, 1024, 740); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(160,120,60,0.25)'; g.fillRect((i * 97) % 1000, (i * 53) % 720, 6, 6); } shape(g, [[0, 0], [1024, 0], [1024, 90], [0, 120]], '#2ec4c4'); }
  if (k === 1) { g.fillStyle = '#9aa0ad'; g.fillRect(0, 0, 1024, 740); g.fillStyle = '#d8cdb8'; g.fillRect(0, 520, 1024, 220); for (let x = 0; x < 1024; x += 120) { g.fillStyle = '#ffffff'; g.fillRect(x, 260, 70, 14); } }
  if (k === 2) { g.fillStyle = '#d8a46a'; g.fillRect(0, 0, 1024, 740); for (let y = 0; y < 740; y += 70) { g.fillStyle = 'rgba(80,40,20,0.25)'; g.fillRect(0, y, 1024, 4); } shape(g, [[180, 260], [840, 260], [880, 620], [140, 620]], '#c94a4a'); shape(g, [[230, 300], [790, 300], [820, 580], [200, 580]], '#e9c46a', 5); }
  if (k === 3) { g.fillStyle = '#9fcf78'; g.fillRect(0, 0, 1024, 740); shape(g, [[100, 200], [924, 200], [960, 640], [64, 640]], '#e4433a'); for (let i = 0; i < 6; i++) shape(g, [[140 + i * 130, 240], [230 + i * 130, 240], [240 + i * 130, 600], [130 + i * 130, 600]], '#f2b33d', 4); }
  g.globalCompositeOperation = 'multiply'; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, 1024, 740);
  return c;
}
function coverArt() {
  const c = cnv(1024, 740), g = c.getContext('2d');
  g.fillStyle = '#b8483e'; g.fillRect(0, 0, 1024, 740);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + (i % 5) * 0.01})`; g.fillRect((i * 131) % 1024, (i * 71) % 740, 2, 2); }
  g.strokeStyle = '#e6c46a'; g.lineWidth = 8; g.strokeRect(40, 40, 944, 660);
  label(g, 'БИШКЕК', 512, 250, 150, '#f3d27a', 'Rubik', 900); label(g, 'ожидание', 512, 400, 90, '#f3d27a', 'Nunito', 900); label(g, 'и реальность', 512, 500, 90, '#f3d27a', 'Nunito', 900);
  return c;
}

// ============================================================ three.js scene
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(34, W / H, 0.005, 20);
scene.add(new THREE.HemisphereLight('#fff1dc', '#3a2a20', 1.1));
const lamp = new THREE.SpotLight('#ffd9a8', 9, 3, 0.7, 0.6, 1.4); lamp.position.set(-0.45, 0.7, 0.25); lamp.target.position.set(0, 0.05, 0.12);
lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -0.0004; lamp.shadow.radius = 4; scene.add(lamp, lamp.target);
const fill = new THREE.DirectionalLight('#cfe0ff', 0.6); fill.position.set(0.6, 0.5, 0.8); scene.add(fill);
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// room backdrop (blurred), desk
const room = cnv(1024, 1024); { const g = room.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#3a2a22'); gr.addColorStop(1, '#6b4a34'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); g.filter = 'blur(30px)'; for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,${200 + (i % 3) * 20},140,${0.18 + (i % 4) * 0.06})`; g.beginPath(); g.arc((i * 173) % 1024, 200 + (i * 97) % 500, 40 + (i % 5) * 18, 0, 7); g.fill(); } g.fillStyle = 'rgba(200,225,255,0.25)'; g.fillRect(620, 80, 300, 420); }
const roomPlane = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: tex(room) })); roomPlane.position.set(0, 1.0, -1.6); scene.add(roomPlane);
const deskTex = new THREE.TextureLoader().load('/core/assets/polyhaven/walnut_diff.jpg'); deskTex.colorSpace = THREE.SRGBColorSpace; deskTex.wrapS = deskTex.wrapT = THREE.RepeatWrapping; deskTex.repeat.set(3, 3);
const desk = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshStandardMaterial({ map: deskTex, roughness: 0.55 })); desk.rotation.x = -Math.PI / 2; desk.receiveShadow = true; scene.add(desk);
// real objects: a tea set and a desk lamp (Poly Haven, CC0)
const loader = new GLTFLoader();
const loadP = url => new Promise(res => loader.load(url, g => res(g.scene), undefined, () => res(null)));

// book
const BW = 0.44, BD = 0.30, BH = 0.30, PAGE_Y = 0.024;
const book = new THREE.Group(); scene.add(book);
const box = (w, h, d, col, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; book.add(m); return m; };
box(BW + 0.02, 0.008, BD + 0.02, '#8f3a32', 0, 0.004, BD / 2);                 // back board
box(BW, 0.016, BD, '#f6efe0', 0, 0.016, BD / 2);                                // page block
const groundMat = new THREE.MeshStandardMaterial({ roughness: 0.95 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(BW, BD), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.set(0, PAGE_Y + 0.0005, BD / 2); ground.receiveShadow = true; book.add(ground);
const GROUND_TEX = [0, 1, 2, 3].map(k => tex(groundArt(k)));
// cover: pivots at the gutter; outside = cover art, inside = first backdrop (shown while it opens)
const coverPivot = new THREE.Group(); coverPivot.position.set(0, PAGE_Y + 0.002, 0); book.add(coverPivot);
const coverOut = new THREE.Mesh(new THREE.PlaneGeometry(BW + 0.02, BH + 0.02), new THREE.MeshStandardMaterial({ map: tex(coverArt()), roughness: 0.8 }));
coverOut.rotation.x = -Math.PI / 2; coverOut.position.set(0, 0.0052, (BH + 0.02) / 2); coverOut.castShadow = true; coverPivot.add(coverOut);
const BACK_TEX = [0, 1, 2, 3].map(k => [tex(backdrop(k, false)), tex(backdrop(k, true))]);
const coverIn = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshStandardMaterial({ map: BACK_TEX[0][0], roughness: 0.9 }));
coverIn.rotation.x = Math.PI / 2; coverIn.position.set(0, -0.0022, BH / 2); coverPivot.add(coverIn);
const coverBoard = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.02, 0.006, BH + 0.02), new THREE.MeshStandardMaterial({ color: '#8f3a32', roughness: 0.85 })); coverBoard.position.set(0, 0.0015, (BH + 0.02) / 2); coverBoard.castShadow = true; coverPivot.add(coverBoard);
// slats: the standing backdrop, 8 vertical strips that flip to reality
const NS = 8, slats = [];
for (let i = 0; i < NS; i++) {
  const g = new THREE.Group(); const sw = BW / NS;
  const mk = (realSide) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.9 }); const me = new THREE.Mesh(new THREE.PlaneGeometry(sw, BH), m); if (realSide) me.rotation.y = Math.PI; me.position.z = realSide ? -0.0008 : 0.0008; me.castShadow = true; me.receiveShadow = true; g.add(me); return m; };
  const fm = mk(false), bm = mk(true);
  g.position.set(-BW / 2 + sw * (i + 0.5), PAGE_Y + BH / 2, -0.004); book.add(g);
  slats.push({ g, fm, bm, i });
}
const sliceTex = (t, i, flip) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(1 / NS, 1); c.offset.set((flip ? (NS - 1 - i) : i) / NS, 0); return c; };
const SLAT_TEX = BACK_TEX.map(([e, r]) => slats.map(s => [sliceTex(e, s.i, false), sliceTex(r, s.i, false)]));
// paper cards that pop up around their bottom edge (shadow = the cut-out silhouette)
function card(canvas, heightM) {
  const t = tex(canvas), w = heightM * canvas.width / canvas.height;
  const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, heightM), m); me.position.y = heightM / 2; me.castShadow = true; me.receiveShadow = true;
  me.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  const pivot = new THREE.Group(); pivot.add(me); book.add(pivot); pivot.visible = false;
  return pivot;
}
const P = (canvas, h, x, z, dir = 1) => ({ g: card(canvas, h * 1.35), x, z, dir });
const PIECES = [
  { exp: [P(umbrella(), 0.11, -0.12, 0.08), P(person({ top: '#3fb4d9', glasses: true, pose: 'wave' }), 0.07, 0.02, 0.17), P(watermelon(), 0.035, 0.12, 0.2), P(person({ top: '#ff7aa8', hair: '#5a3a2a', face: 'smile' }), 0.065, 0.11, 0.11)],
    real: [P(car('#3f7fd9'), 0.05, -0.13, 0.08), P(car('#f2b33d', 2, true), 0.055, 0.03, 0.15), P(car('#e4433a'), 0.05, 0.14, 0.09), P(car('#4fae5b'), 0.045, -0.06, 0.22, -1)] },
  { exp: [P(person({ top: '#4fae5b', face: 'smile', pose: 'wave' }), 0.075, -0.05, 0.16), P(clockCard('10', '#2fa36b'), 0.05, 0.11, 0.12)],
    real: [P(marshrutka(), 0.085, -0.02, 0.12), P(clockCard('60', '#e4433a'), 0.05, 0.15, 0.2), P(person({ top: '#4fae5b', face: 'sad', sweat: true }), 0.065, -0.15, 0.21)] },
  { exp: [P(plant(false), 0.06, -0.14, 0.1), P(person({ top: '#a98bff', face: 'o', pose: 'wave' }), 0.075, 0.04, 0.16)],
    real: [P(plant(true), 0.055, -0.14, 0.1), P(person({ top: '#a98bff', mask: true }), 0.075, 0.04, 0.16)] },
  { exp: [P(table(false), 0.04, 0, 0.12), ...[-0.08, -0.03, 0.03, 0.08].map((x, i) => P(person({ top: ['#e4433a', '#3f7fd9', '#4fae5b', '#f2b33d'][i], hat: i === 0 ? 'kalpak' : i === 2 ? 'scarf' : null }), 0.055, x, 0.08))],
    real: [P(table(true), 0.035, 0, 0.08), ...Array.from({ length: 14 }, (_, i) => P(person({ top: ['#e4433a', '#3f7fd9', '#4fae5b', '#f2b33d', '#a98bff', '#ff7aa8'][i % 6], hat: i % 5 === 0 ? 'kalpak' : i % 4 === 1 ? 'scarf' : null, face: i % 3 ? 'smile' : 'o' }), 0.05, -0.19 + (i % 7) * 0.063, i < 7 ? 0.05 : 0.2))] },
];
PIECES.forEach(sp => { for (const k of ['exp', 'real']) sp[k].forEach(p => { p.g.position.set(p.x, PAGE_Y, p.z); }); });
// hanging signs on strings
const SIGN_EXP = card(sign('ОЖИДАНИЕ', '#2fa36b'), 0.045), SIGN_REAL = card(sign('РЕАЛЬНОСТЬ', '#e4433a'), 0.045);
[SIGN_EXP, SIGN_REAL].forEach(s => { s.children[0].position.y = -0.03; s.children[0].castShadow = false; const strM = new THREE.LineBasicMaterial({ color: '#efe6d2' }); for (const x of [-0.035, 0.035]) s.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, -0.01, 0), new THREE.Vector3(x, 0.3, 0)]), strM)); });
// the pull-tab at the front edge of the page
const TAB = card(tabArt(), 0.03); TAB.rotation.x = -Math.PI / 2;
// the turning leaf: a strip that curls as it swings over the gutter
const LEAFSEG = 24;
const leafGeo = new THREE.PlaneGeometry(BW, BD, 1, LEAFSEG);
const leaf = new THREE.Mesh(leafGeo, new THREE.MeshStandardMaterial({ color: '#f6efe0', emissive: '#d8cfbb', emissiveIntensity: 0.7, side: THREE.DoubleSide, roughness: 0.95 })); leaf.castShadow = true; book.add(leaf); leaf.visible = false;
function setLeaf(a) {   // a: 0 lying on the ground page → π/2 standing against the backdrop; the free edge lags (curl)
  const pos = leafGeo.attributes.position;
  for (let j = 0; j <= LEAFSEG; j++) {
    const u = j / LEAFSEG; let y = PAGE_Y + 0.001, z = 0, ang = 0;
    // integrate the bend along the leaf: the far part bends less than the hinge part (curl)
    const N = 20; let py = 0, pz = 0;
    for (let k = 0; k < N * u; k++) { const s = k / N; const th = a * (1 - 0.45 * s * Math.sin(Math.PI * Math.min(1, a / (Math.PI / 2)))); py += Math.sin(th) * BD / N; pz += Math.cos(th) * BD / N; }
    for (const i of [0, 1]) { const idx = j * 2 + i; pos.setXYZ(idx, i ? BW / 2 : -BW / 2, y + py, pz); }
  }
  pos.needsUpdate = true; leafGeo.computeVertexNormals();
}

// ============================================================ 2D compositing: fake macro depth of field, subtitles
const outC = document.getElementById('out').getContext('2d');
const blurC = cnv(W, H), BC = blurC.getContext('2d');
function subtitle(t) {
  const s = SUBS.find(s => t >= s.t0 && t < s.t1); if (!s) return;
  const a = clamp((t - s.t0) / 0.2);
  outC.save(); outC.globalAlpha = a; outC.textAlign = 'center'; outC.lineJoin = 'round';
  const lines = s.text.length > 30 ? [s.text.slice(0, s.text.indexOf(' ', 18)), s.text.slice(s.text.indexOf(' ', 18) + 1)] : [s.text];
  const y0 = 1500 - (lines.length - 1) * 34;
  if (s.tag) { outC.font = '900 40px Rubik'; outC.lineWidth = 10; outC.strokeStyle = INK; outC.strokeText(s.tag, 495, y0 - 70); outC.fillStyle = s.tag === 'ОЖИДАНИЕ' ? '#8fe3a8' : '#ff9a8a'; outC.fillText(s.tag, 495, y0 - 70); }
  outC.font = '800 60px Nunito';
  lines.forEach((ln, i) => { outC.shadowColor = 'rgba(0,0,0,0.35)'; outC.shadowBlur = 12; outC.lineWidth = 14; outC.strokeStyle = INK; outC.strokeText(ln, 495, y0 + i * 68); outC.shadowBlur = 0; outC.fillStyle = '#fff4dc'; outC.fillText(ln, 495, y0 + i * 68); });
  outC.restore();
}

// ============================================================ render(t)
const camKeys = [ // t, position, target
  [0.0, [0, 1.25, 0.42], [0, 0, 0.15]], [1.4, [0, 1.2, 0.48], [0, 0, 0.15]], [4.3, [0, 0.22, 1.16], [0, 0.135, 0.1]], [DUR - 3.0, [0, 0.22, 1.12], [0, 0.135, 0.1]], [DUR, [0.03, 1.1, 0.7], [0, 0.0, 0.15]],
];
function camAt(t) { for (let i = 0; i < camKeys.length - 1; i++) if (t <= camKeys[i + 1][0]) { const p = ease(seg(t, camKeys[i][0], camKeys[i + 1][0])); return [camKeys[i][1].map((v, k) => lerp(v, camKeys[i + 1][1][k], p)), camKeys[i][2].map((v, k) => lerp(v, camKeys[i + 1][2][k], p))]; } const l = camKeys[camKeys.length - 1]; return [l[1], l[2]]; }
const popAngle = (t, t0, dir, d = 0.45) => { if (t < t0) return dir * Math.PI / 2; const p = seg(t, t0, t0 + d); return dir * Math.PI / 2 * (1 - back(p)); };
const foldAngle = (t, t0, dir, d = 0.3) => { if (t < t0) return 0; return dir * Math.PI / 2 * ease(seg(t, t0, t0 + d)); };
window.render = (t) => {
  // cover opens (0–2.8), closes at the end
  const open = t < CLOSE ? ease(seg(t, 1.6, 2.75)) : 1 - ease(seg(t, CLOSE, CLOSE + 0.75));
  coverPivot.rotation.x = -Math.PI / 2 * open * 1.0;
  coverPivot.visible = open < 0.999;
  const curSpread = SPREADS.findIndex(s => t >= s.t0 && t < s.t1);
  const sIdx = curSpread >= 0 ? curSpread : (t < SP0 ? 0 : 3);
  // backdrop slats
  slats.forEach(s => {
    s.g.visible = open >= 0.999;
    const sp = SPREADS[sIdx];
    const flipT = sp.pull + 0.1 + s.i * 0.09;
    const p = t >= SP0 ? ease(seg(t, flipT, flipT + 0.35)) : 0;
    s.g.rotation.y = Math.PI * p;
    const [eT, rT] = SLAT_TEX[sIdx][s.i]; if (s.fm.map !== eT) { s.fm.map = eT; s.fm.needsUpdate = true; } if (s.bm.map !== rT) { s.bm.map = rT; s.bm.needsUpdate = true; }
  });
  coverIn.material.map = BACK_TEX[sIdx][t >= END0 ? 1 : 0];
  // ground page per spread (changes as the leaf passes)
  let gIdx = sIdx; const turnI = SPREADS.findIndex((s, i) => i < 3 && t >= s.t1 - 0.6 && t < s.t1);
  if (turnI >= 0 && t > SPREADS[turnI].t1 - 0.45) gIdx = turnI + 1;
  if (groundMat.map !== GROUND_TEX[gIdx]) { groundMat.map = GROUND_TEX[gIdx]; groundMat.needsUpdate = true; }
  // the page turn
  if (turnI >= 0) { leaf.visible = true; setLeaf(Math.PI / 2 * ease(seg(t, SPREADS[turnI].t1 - 0.6, SPREADS[turnI].t1 - 0.02))); } else leaf.visible = false;
  // pop-up pieces: rise back to front at the spread start; at the pull, expectation folds down, reality pops up
  PIECES.forEach((sp, k) => {
    const S = SPREADS[k];
    const start = k === 0 ? 2.75 : S.t0 - 0.1, end = S.t1 - 0.6;
    sp.exp.forEach(p => { const d = (0.3 - p.z) * 1.2; const vis = t >= start && t < S.pull + 0.4; p.g.visible = vis && open > 0.95; if (vis) p.g.rotation.x = t < S.pull ? popAngle(t, start + d * 0.6, -p.dir) : foldAngle(t, S.pull, -p.dir); });
    sp.real.forEach(p => { const d = (0.3 - p.z) * 1.2; const last = k === 3; const vis = t >= S.pull + 0.3 && (last ? t < CLOSE + 0.3 : t < end + 0.3); p.g.visible = vis; if (vis) p.g.rotation.x = (!last && t >= end) ? foldAngle(t, end, -p.dir, 0.25) : (last && t >= CLOSE) ? foldAngle(t, CLOSE, -p.dir, 0.3) : popAngle(t, S.pull + 0.35 + d * 0.5, -p.dir); });
    // gentle sway for living pieces
    [...sp.exp, ...sp.real].forEach((p, i) => { p.g.rotation.z = Math.sin(t * 2.1 + i) * 0.02; });
  });
  // hanging signs: drop on strings and swing (spring)
  const sp = SPREADS[sIdx];
  const signFor = (s, t0, t1) => { const vis = t >= t0 && t < t1 && open > 0.95; s.visible = vis; if (!vis) return; const dt = t - t0; s.position.set(-0.115, PAGE_Y + 0.34 - 0.06 * Math.min(1, dt / 0.25) + 0.012 * Math.exp(-dt * 3) * Math.cos(dt * 14), 0.05); s.rotation.set(0, 0, 0.18 * Math.exp(-dt * 2.2) * Math.sin(dt * 9)); };
  signFor(SIGN_EXP, Math.max(sp.t0, 2.9), sp.pull + 0.3); signFor(SIGN_REAL, sp.pull + 0.3, t >= END0 ? CLOSE : sp.t1 - 0.5);
  if (t >= END0) signFor(SIGN_REAL, END0, CLOSE);
  // the pull-tab slides out
  TAB.visible = open > 0.95 && t >= SP0 && t < END0; TAB.position.set(0.12, PAGE_Y + 0.001, BD + 0.012 + 0.03 * ease(seg(t, sp.pull - 0.05, sp.pull + 0.3)) * (t < sp.t1 - 0.6 ? 1 : 0));
  // camera
  const [cp, ct] = camAt(t); cam.position.set(...cp); cam.lookAt(...ct);
  renderer.render(scene, cam);
  // composite: sharp frame + blurred top/bottom bands (macro lens), subtitles
  outC.drawImage(renderer.domElement, 0, 0);
  BC.filter = 'blur(10px)'; BC.drawImage(renderer.domElement, 0, 0); BC.filter = 'none';
  const mask = (y0, y1, a0, a1) => { outC.save(); const gr = outC.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(0,0,0,${a0})`); gr.addColorStop(1, `rgba(0,0,0,${a1})`); outC.beginPath(); outC.rect(0, y0, W, y1 - y0); outC.clip(); outC.globalAlpha = 1; outC.drawImage(blurC, 0, 0); outC.restore(); };
  const eye = seg(t, 2.5, 4.3);
  if (eye > 0) { outC.save(); outC.globalAlpha = eye; const gT = outC.createLinearGradient(0, 0, 0, 520); outC.beginPath(); outC.rect(0, 0, W, 460); outC.clip(); outC.drawImage(blurC, 0, 0); outC.restore(); outC.save(); outC.globalAlpha = eye * 0.9; outC.beginPath(); outC.rect(0, 1560, W, 360); outC.clip(); outC.drawImage(blurC, 0, 0); outC.restore(); }
  // warm vignette
  const v = outC.createRadialGradient(495, 900, 500, 495, 900, 1300); v.addColorStop(0, 'rgba(40,20,10,0)'); v.addColorStop(1, 'rgba(40,20,10,0.45)'); outC.fillStyle = v; outC.fillRect(0, 0, W, H);
  subtitle(t);
  outC.save(); outC.font = '800 32px Nunito'; outC.fillStyle = 'rgba(255,244,220,0.8)'; outC.shadowColor = 'rgba(0,0,0,0.5)'; outC.shadowBlur = 6; outC.fillText('bishkek.motion', 64, 300); outC.restore();
};
window.TEXTS = (t) => TEXTS_.filter(x => t >= x.t0 && t < x.t1).map(x => ({ id: x.id, text: x.text, x0: x.box[0], y0: x.box[1], x1: x.box[2], y1: x.box[3] }));

(async () => {
  const tea = await loadP('/core/assets/polyhaven/tea_set_01/tea_set_01.gltf');
  if (tea) { tea.scale.setScalar(0.9); tea.position.set(-0.38, 0, -0.18); tea.rotation.y = 0.6; tea.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(tea); }
  const lampM = await loadP('/core/assets/polyhaven/desk_lamp_arm_01/desk_lamp_arm_01.gltf');
  if (lampM) { lampM.scale.setScalar(1.0); lampM.position.set(0.42, 0, -0.25); lampM.rotation.y = -2.2; lampM.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(lampM); }
  await new Promise(r => { if (deskTex.image) r(); else deskTex.onUpdate = r; setTimeout(r, 3000); });
  EV.sort((a, b) => a.t - b.t); window.EV = EV;
  window.render(0); window.READY = true;
})();
