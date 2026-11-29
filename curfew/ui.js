// 2D overlay for a 9:16 Short (1080×1920): place card, the CURFEW word card, the half-mark fine, the gate, the Tun panel, subtitles, title, fades.
import { T, SHOTS, DUR } from './story.js';

const cv = document.getElementById('ov'), g = cv.getContext('2d');
const W = 1080, H = 1920;
let SUBS = [];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const GOLD = '#e2c989', PARCH = '#f6f0e2', DIM = 'rgba(244,239,228,.72)';
const FR = { cin: n => `500 ${n}px Cinzel`, cinB: n => `700 ${n}px Cinzel`, it: n => `italic 500 ${n}px "Cormorant Garamond"`, sb: n => `600 ${n}px "Cormorant Garamond"`, rg: n => `500 ${n}px "Cormorant Garamond"` };

export async function overlayReady() {
  await Promise.all(['500 40px Cinzel', '700 40px Cinzel', 'italic 500 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', '500 40px "Cormorant Garamond"'].map(f => document.fonts.load(f)));
  SUBS = await (await fetch('subs.json')).json();
}
const fadeIO = (t, a, b, d = .35) => ss(seg(t, a, a + d)) * (1 - ss(seg(t, b - d, b)));
function ornament(cx, y, w, a) {
  g.save(); g.globalAlpha *= a; g.fillStyle = GOLD; g.lineWidth = 1.5;
  for (const s of [-1, 1]) {
    const gr = g.createLinearGradient(cx, 0, cx + s * w, 0); gr.addColorStop(0, 'rgba(226,201,137,1)'); gr.addColorStop(1, 'rgba(226,201,137,0)');
    g.strokeStyle = gr; g.beginPath(); g.moveTo(cx + s * 16, y); g.lineTo(cx + s * w, y); g.stroke(); g.beginPath(); g.arc(cx + s * 26, y, 2.5, 0, 7); g.fill();
  }
  g.strokeStyle = '#c9a863'; g.beginPath(); g.moveTo(cx, y - 8); g.lineTo(cx + 8, y); g.lineTo(cx, y + 8); g.lineTo(cx - 8, y); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(cx, y - 3.5); g.lineTo(cx + 3.5, y); g.lineTo(cx, y + 3.5); g.lineTo(cx - 3.5, y); g.closePath(); g.fill();
  g.restore();
}
function spaced(text, x, y, sp) { const ws = [...text].map(c => g.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let cx = x - tot / 2; [...text].forEach((c, i) => { g.fillText(c, cx + ws[i] / 2, y); cx += ws[i] + sp; }); }
function glowText(fn, col, blur) { g.save(); g.shadowColor = col; g.shadowBlur = blur; fn(); g.restore(); fn(); }
function wrap(text, maxW) { const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; } if (cur) lines.push(cur); return lines; }
function band(y, h, a) { const sh = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.5, `rgba(0,0,0,${.48 * a})`); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, y - h / 2, W, h); }
function plate(x, y, w, h) {
  const bgr = g.createLinearGradient(0, y, 0, y + h); bgr.addColorStop(0, 'rgba(14,18,34,.88)'); bgr.addColorStop(1, 'rgba(6,8,18,.93)');
  g.fillStyle = bgr; g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(214,190,130,.9)'; g.lineWidth = 2; g.strokeRect(x + .5, y + .5, w - 1, h - 1);
  g.strokeStyle = 'rgba(214,190,130,.35)'; g.lineWidth = 1; g.strokeRect(x + 7.5, y + 7.5, w - 15, h - 15);
  for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { g.fillStyle = GOLD; g.beginPath(); g.moveTo(cx, cy - 7); g.lineTo(cx + 7, cy); g.lineTo(cx, cy + 7); g.lineTo(cx - 7, cy); g.fill(); }
}
function nameTag(x, y, who) { g.font = FR.sb(34); const nw = g.measureText(who).width + 52; g.fillStyle = 'rgba(10,12,24,.96)'; g.fillRect(x, y - 26, nw, 50); g.strokeStyle = 'rgba(214,190,130,.9)'; g.lineWidth = 1.5; g.strokeRect(x + .5, y - 25.5, nw - 1, 49); g.fillStyle = '#e8d5a4'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(who, x + 26, y - 1); }
function mark(kind, x, y, a = 1, s = 1) {
  g.save(); g.globalAlpha *= a; g.lineWidth = 6 * s; g.lineCap = 'square';
  if (kind === 'ok') { g.strokeStyle = '#9ad06a'; g.beginPath(); g.moveTo(x - 13 * s, y); g.lineTo(x - 4 * s, y + 10 * s); g.lineTo(x + 15 * s, y - 12 * s); g.stroke(); }
  if (kind === 'no') { g.strokeStyle = '#e0574a'; g.beginPath(); g.moveTo(x - 12 * s, y - 12 * s); g.lineTo(x + 12 * s, y + 12 * s); g.moveTo(x + 12 * s, y - 12 * s); g.lineTo(x - 12 * s, y + 12 * s); g.stroke(); }
  g.restore();
}

// —— building blocks ——
function card(t, a0t, outT, label, name) {
  const a0 = ss(seg(t, a0t, a0t + .8)), a1 = ss(seg(t, a0t + .5, a0t + 1.3)), out = 1 - ss(seg(t, outT - .6, outT));
  if (a0 * out <= 0) return;
  g.save(); band(330, 300, a0 * out); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.globalAlpha = a0 * out; g.fillStyle = '#d8c28e'; g.font = FR.cin(48); glowText(() => spaced(label, W / 2, 292, 16), 'rgba(0,0,0,.8)', 12);
  ornament(W / 2, 340, 220 * (.4 + .6 * a0), a0 * out);
  if (name) { g.globalAlpha = a1 * out; g.fillStyle = '#f3ead6'; g.font = FR.it(66); glowText(() => g.fillText(name, W / 2, 398 - (1 - a1) * 10), 'rgba(0,0,0,.85)', 16); }
  g.restore();
}
function dialog(t, tin, tout, who, text, typeA, typeB, y0 = 250, h = 230) {
  const a = fadeIO(t, tin, tout); if (a <= 0) return;
  const bw = 940, x = (W - bw) / 2, y = y0 + (1 - a) * 14;
  g.save(); g.globalAlpha = a; plate(x, y, bw, h); nameTag(x + 36, y, who);
  g.font = FR.rg(52); g.fillStyle = '#f4efe4'; g.textAlign = 'left'; g.textBaseline = 'middle';
  const n = text.length, shown = Math.floor(n * clamp((t - typeA) / (typeB - typeA)));
  const lines = wrap(text, bw - 130); let k = shown;
  lines.forEach((L, i) => { const s = L.slice(0, Math.max(0, k)); k -= L.length + 1; g.fillText(s, x + 64, y + 84 + i * 64); });
  if (shown >= n && Math.floor(t * 2.5) % 2 === 0) { g.fillStyle = GOLD; const tx = x + bw - 52, ty = y + h - 36; g.beginPath(); g.moveTo(tx - 9, ty - 5); g.lineTo(tx + 9, ty - 5); g.lineTo(tx, ty + 6); g.fill(); }
  g.restore();
}
// the word: CURFEW ← couvre-feu, "cover the fire"
function wordCard(t) {
  const a = fadeIO(t, T.curfew - .4, 12.3, .4); if (a <= 0) return;
  const bw = 860, bh = 330, x = (W - bw) / 2, y = 230 + (1 - a) * 14;
  g.save(); g.globalAlpha = a; plate(x, y, bw, bh); g.textAlign = 'center'; g.textBaseline = 'middle';
  const gr = g.createLinearGradient(0, y + 60, 0, y + 160); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(1, '#c8963e');
  g.fillStyle = gr; g.font = FR.cinB(104); glowText(() => spaced('CURFEW', W / 2, y + 112, 14), 'rgba(255,170,90,.45)', 26);
  const b = ss(seg(t, T.cover - 1.0, T.cover - .4)); g.globalAlpha = a * b;
  g.font = FR.it(50); g.fillStyle = DIM; g.fillText('Old French  couvre-feu', W / 2, y + 205);
  const c = ss(seg(t, T.cover - .2, T.cover + .4)); g.globalAlpha = a * c; g.font = FR.sb(58); g.fillStyle = GOLD; g.fillText('“cover the fire”', W / 2, y + 270);
  g.restore();
}
// the fine
function fine(t) {
  const a = fadeIO(t, T.fine - .5, 28.9, .35); if (a <= 0) return;
  const bw = 780, bh = 250, x = (W - bw) / 2, y = 250 + (1 - a) * 14;
  g.save(); g.globalAlpha = a; plate(x, y, bw, bh); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#d8c28e'; g.font = FR.cin(30); spaced('OPEN AFTER THE BELL', W / 2, y + 52, 8); ornament(W / 2, y + 90, 200, 1);
  const s = 1 + .1 * (1 - ss(seg(t, T.fine, T.fine + .4))); g.translate(W / 2, y + 162); g.scale(s, s);
  g.font = FR.sb(80); g.fillStyle = '#ef8a7e'; glowText(() => g.fillText('fined ½ mark', 0, 0), 'rgba(0,0,0,.6)', 10);
  g.restore();
}
// the gate
function gate(t) {
  const a = fadeIO(t, T.shut - .2, 34.6, .35); if (a <= 0) return;
  const bw = 760, bh = 260, x = (W - bw) / 2, y = 250 + (1 - a) * 14;
  g.save(); g.globalAlpha = a; plate(x, y, bw, bh); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#d8c28e'; g.font = FR.cin(32); spaced('THE CITY GATES', W / 2, y + 52, 8); ornament(W / 2, y + 90, 200, 1);
  const rows = [['in', T.in], ['out', T.out]];
  rows.forEach(([w, at], i) => { const r = ss(seg(t, at - .2, at + .2)); if (r <= 0) return; g.globalAlpha = a * r; const cx = x + bw * (i ? .7 : .3), cy = y + 172;
    g.font = FR.sb(56); g.fillStyle = '#f4efe4'; g.fillText((i ? 'Out' : 'In') + '   ', cx - 20, cy); mark('no', cx + 70, cy, 1, 1.3); });
  g.restore();
}
// the Tun on Cornhill
function tunIcon(cx, cy, s) {
  g.save(); g.translate(cx, cy); const P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x * s, y * s, w * s, h * s); };
  for (let y = -8; y <= 8; y++) { const w = Math.round(7 + 2.2 * Math.cos(y / 8 * 1.4)); P(-w, y, 2 * w, 1, y % 4 === 0 ? '#3a2414' : (y < 0 ? '#8a5a30' : '#6e4626')); }
  P(-3, -2, 6, 6, '#120c0a'); for (let i = -2; i <= 2; i += 2) P(i, -2, 1, 6, '#8a8e96');
  P(-9, -11, 18, 3, '#5e2a1a'); P(-1, -14, 2, 3, '#5e2a1a');
  g.restore();
}
function tun(t) {
  const a = fadeIO(t, T.tun - .4, 46.2, .4); if (a <= 0) return;
  const bw = 900, bh = 400, x = (W - bw) / 2, y = 210 + (1 - a) * 14;
  g.save(); g.globalAlpha = a; plate(x, y, bw, bh); g.textBaseline = 'middle';
  tunIcon(x + 170, y + 200, 7.5);
  g.textAlign = 'left'; g.font = FR.cin(30); g.fillStyle = '#d8c28e'; g.fillText('PRISON · CORNHILL', x + 320, y + 110);
  g.font = FR.cinB(96); g.fillStyle = '#f4efe4'; glowText(() => g.fillText('THE TUN', x + 316, y + 196), 'rgba(0,0,0,.6)', 10);
  const b = ss(seg(t, T.walkers - .3, T.walkers + .2)); g.globalAlpha = a * b; g.font = FR.it(50); g.fillStyle = GOLD; g.fillText('for night walkers', x + 320, y + 290);
  g.restore();
}
function bigCenter(t, tin, tout, top, big, sub) {
  const a = fadeIO(t, tin, tout, .3); if (a <= 0) return;
  const s = 1 + .08 * (1 - ss(seg(t, tin, tin + .5))), cy = 560;
  g.save(); band(cy, 520, a); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#d8c28e'; g.font = FR.cin(40); spaced(top, W / 2, cy - 140, 12);
  g.translate(W / 2, cy - 10); g.scale(s, s);
  const gr = g.createLinearGradient(0, -90, 0, 70); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(.55, '#e2c27c'); gr.addColorStop(1, '#a8803e');
  g.fillStyle = gr; g.font = FR.cinB(170); glowText(() => spaced(big, 0, 0, 12), 'rgba(255,200,120,.5)', 36);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.font = FR.it(54); g.fillStyle = '#f3ead6'; glowText(() => g.fillText(sub, W / 2, cy + 120), 'rgba(0,0,0,.8)', 10);
  g.restore();
}
function subtitles(t) {
  for (const s of SUBS) {
    const a = ss(seg(t, s.t, s.t + .12)) * (1 - ss(seg(t, s.out - .1, s.out))); if (a <= 0) continue;
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = FR.it(62);
    const lines = wrap(s.sub, 880), y0 = 1500 - (lines.length - 1) * 34;
    band(y0 + (lines.length - 1) * 34 - 18, 130 + lines.length * 62, 1);
    g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 12; g.shadowOffsetY = 2; g.fillStyle = PARCH;
    lines.forEach((L, i) => g.fillText(L, W / 2, y0 + i * 70));
    g.restore();
  }
}
function title(t) {
  const a = ss(seg(t, T.title, T.title + 1.1)), out = 1 - ss(seg(t, DUR - 1.0, DUR - .4)); if (a * out <= 0) return;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; band(560, 560, a * out);
  g.globalAlpha = a * out; g.font = FR.cinB(104);
  const gr = g.createLinearGradient(0, 430, 0, 660); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(.55, '#e2c27c'); gr.addColorStop(1, '#a8803e');
  g.fillStyle = gr; glowText(() => { spaced('THE', W / 2, 470, 14); spaced('CURFEW', W / 2, 590, 14); }, 'rgba(255,200,120,.5)', 34);
  ornament(W / 2, 668, 260 * (.3 + .7 * a), a * out);
  const b = ss(seg(t, T.title + .8, T.title + 1.6)); g.globalAlpha = b * out; g.font = FR.it(52); g.fillStyle = '#f3ead6';
  glowText(() => g.fillText('Ordinary Lives · London, c. 1290', W / 2, 736), 'rgba(0,0,0,.8)', 10);
  const c = ss(seg(t, T.title + 1.6, T.title + 2.4)); g.globalAlpha = c * out; g.font = FR.cin(30); g.fillStyle = '#d8c28e';
  spaced('ONE ORDINARY LIFE AT A TIME', W / 2, 812, 5);
  g.restore();
}
const CUTS = SHOTS.slice(1).map(s => s.a);
function blackout(t) {
  let a = 1 - ss(seg(t, 0, .5));
  for (const c of CUTS) { const o = .18, i = .22; if (t < c && t > c - o) a = Math.max(a, ss((t - (c - o)) / o)); if (t >= c && t < c + i) a = Math.max(a, 1 - ss((t - c) / i)); }
  a = Math.max(a, ss(seg(t, DUR - .6, DUR - .05)));
  if (a > 0) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, W, H); }
}

export function drawOverlay(t) {
  g.clearRect(0, 0, W, H);
  card(t, T.cardIn, 7.3, 'LONDON', 'the late 1200s');
  wordCard(t);
  fine(t);
  gate(t);
  tun(t);
  title(t);
  subtitles(t);
  blackout(t);
}
