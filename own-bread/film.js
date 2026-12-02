// Why You Couldn't Bake Your Own Bread in 1350 — Impasto Oil Painting (1080×1920), from the owner's storyboard.
import { Impasto, Strokes, KNIFE, BRUSH, DAB, hex } from './engine/impasto.js';
import * as SC from './scenes.js';
import { lerp, clamp, ss, seg, eo, eio, hash } from './common.js';

const W = 1080, H = 1920;
const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
const TR = (x, y) => [1, 0, 0, 1, x, y], SCm = (sx, sy = sx) => [sx, 0, 0, sy, 0, 0];

let E, Pl = {}, dyn, sub, WORDS, PARAS, SHOTS, SUBS = [], EV = [], DUR = 58.3;
const wordT = (re, from = 0) => { const w = WORDS.find(w => w[1] >= from && re.test(w[0])); return w ? w[1] : from; };
const POST = {
  warm: { light: [.4, .55, .72], lightCol: [1.06, .9, .74], expo: 1.0, vig: .42, sat: 1.05, spec: .18 },
  cold: { light: [-.5, -.55, .7], lightCol: [.9, .94, 1.05], expo: 1.0, vig: .34, sat: .95, spec: .16 },
  dark: { light: [.3, .5, .7], lightCol: [1.05, .86, .7], expo: .92, vig: .5, sat: 1.0, spec: .16 },
};

export async function setup(canvas) {
  await document.fonts.load('600 100px "Cormorant SC"'); await document.fonts.load('500 40px "Cormorant Garamond"');
  WORDS = await (await fetch('words.json')).json(); PARAS = await (await fetch('paras.json')).json();
  E = new Impasto(canvas, { W, H, ss: 2 }); dyn = new Strokes(8192);
  const up = (b, ox = 0, oy = 0) => ({ b: E.batch(b.strokes.data()), tex: E.texture(b.ref.ctx.canvas), w: b.w, h: b.h, ox, oy });
  Pl.oven = up(SC.build(SC.drawOven, SC.SW, SC.SH, .5, undefined, 1));
  Pl.queue = up(SC.build(SC.drawQueue, SC.SW, SC.SH, .5, undefined, 2));
  Pl.mill = up(SC.build(SC.drawMill, SC.SW, SC.SH, .5, undefined, 3));
  Pl.stamp = up(SC.build(SC.drawStamp, SC.SW, SC.SH, .5, undefined, 4));
  Pl.hands = up(SC.build(SC.drawHands, 600, 600, .6, [16, 8, 4, 2], 5));
  Pl.bakery = up(SC.build(SC.drawBakery, SC.SW, SC.SH, .5, undefined, 6));
  Pl.hurdle = up(SC.build(SC.drawHurdle, SC.SW, SC.SH, .5, undefined, 7));
  Pl.table = up(SC.build(SC.drawTable, SC.SW, SC.SH, .5, undefined, 8));
  Pl.family = up(SC.build(SC.drawFamily, SC.SW, SC.SH, .5, undefined, 9));
  Pl.brand = up(SC.build(R => SC.drawTitle(R, 'ONE ORDINARY LIFE AT A TIME', 1000, 160, 66), 1000, 160, 1, [6, 3, 1.6], 21, { app: (x, y) => x / 1000 * .9 }));
  buildTimeline();
  sub = document.createElement('div');
  sub.style.cssText = 'position:fixed;left:60px;right:60px;top:1560px;text-align:center;font-family:"Cormorant Garamond",serif;font-weight:500;font-size:74px;line-height:1.14;color:#f6ead2;opacity:0;text-shadow:0 2px 10px rgba(0,0,0,.85)';
  const inner = document.createElement('span'); inner.style.cssText = 'background:rgba(14,10,6,.72);padding:10px 24px;border-radius:12px;box-decoration-break:clone;-webkit-box-decoration-break:clone';
  sub.appendChild(inner); sub.inner = inner; document.body.appendChild(sub);
  window.DUR = DUR; window.EV = EV; window.TEXTS = texts;
  return frame;
}
function plate(pl, o) { const M = o.M || [1, 0, 0, 1, 0, 0]; if (!o.noUnder) E.under(pl.tex, pl.w, pl.h, { ...o, M: mul(M, TR(-pl.ox, -pl.oy)) }); E.draw(pl.b, { ...o, M }); }
const flush = o => { if (dyn.n) E.drawNow(dyn.data(), o); dyn.clear(); };
const C = h => hex(h);

// ---- moving paint
function fire(cx, cy, s, t) {
  const k = Math.floor(t * 12);
  for (let i = 0; i < 30; i++) { const r = hash(k * 31 + i), r2 = hash(k * 17 + i * 3), x = cx + (r - .5) * 230 * s, h = (80 + r2 * 160) * s * (1.1 - Math.abs(r - .5) * 1.4);
    dyn.push({ x, y: cy - h * .45, ang: -Math.PI / 2 + (r2 - .5) * .7, len: h, wid: (34 + r * 26) * s, c: C(['#d8481a', '#f08a2a', '#ffd36a'][i % 3]), c2: C(i % 2 ? '#ffe9a8' : '#f0a040'), type: KNIFE, taper: .96, seed: i, hgt: .6 }); }
}
function sparks(cx, cy, t, n = 26, spread = 260, rise = 700) {
  for (let i = 0; i < n; i++) { const ph = (t * (.35 + hash(i) * .3) + hash(i * 7)) % 1; dyn.push({ x: cx + (hash(i * 3) - .5) * spread + Math.sin(ph * 9 + i) * 30, y: cy - ph * rise, len: 10, wid: 9, c: C(i % 2 ? '#ffd36a' : '#ff9a3a'), type: DAB, seed: 700 + i, alpha: (1 - ph) * .95, hgt: .4 }); }
}
function dust(cx, cy, t, n = 60, r = 400, col = '#f4ecd8', a = .5) {
  for (let i = 0; i < n; i++) { const ph = (t * .08 + hash(i * 11)) % 1; dyn.push({ x: cx + (hash(i) - .5) * r * 2 + Math.sin(t * .6 + i) * 40, y: cy + (hash(i * 5) - .5) * r - ph * 200, len: 7, wid: 7, c: C(col), type: DAB, seed: 800 + i, alpha: a * Math.sin(Math.PI * ph), hgt: .3 }); }
}
function steam(cx, cy, t, n = 16) {
  for (let i = 0; i < n; i++) { const ph = (t * .12 + hash(i)) % 1, y = cy - ph * 420, sw = Math.sin(ph * 6 + i) * (20 + ph * 80);
    dyn.push({ x: cx + sw, y, len: 60 + ph * 100, wid: 40 + ph * 90, c: C('#d8d0c4'), type: DAB, alpha: .22 * Math.sin(Math.PI * ph), seed: 900 + i, hgt: .15 }); }
}
function smoke(cx, cy, top, t, n = 20) {
  for (let i = 0; i < n; i++) { const ph = (t * .09 + hash(i)) % 1, y = lerp(cy, top, ph), sw = Math.sin(ph * 6 + i) * (30 + ph * 140);
    dyn.push({ x: cx + sw, y, len: 70 + ph * 150, wid: 60 + ph * 130, c: C('#7a726c'), c2: C('#a49a92'), type: DAB, alpha: .2 * Math.sin(Math.PI * ph), seed: 60 + i, hgt: .15 }); }
}
// the plate-to-screen transform (to place dynamic strokes in plate coordinates)
const toS = (cam, x, y) => [(x - cam.x) * cam.zoom + W / 2, (y - cam.y) * cam.zoom + H / 2];

const SH = {};
SH.oven = (t, lt, d) => { const cam = { x: 600, y: lerp(1200, 1240, eio(lt / d)), zoom: lerp(1.0, 1.5, eio(lt / d)) };
  plate(Pl.oven, { t, cam, grey: 0 }); fire(600, 1380, 1.15, t); flush({ t, cam, grey: 0, run: .2 });
  const [sx, sy] = toS(cam, 600, 1250); sparks(sx, sy, t, 30, 300 * cam.zoom, 900); flush({ t, grey: 0 }); return POST.warm; };
SH.queue = (t, lt, d) => { const cam = { x: lerp(520, 600, eio(lt / d)), y: 1350, zoom: lerp(1.0, 1.12, eio(lt / d)) };
  plate(Pl.queue, { t, cam, grey: 0 }); smoke(1030, 420, -200, t); flush({ t, cam, grey: 0 }); dust(W / 2, 600, t, 40, 600, '#e8ecf4', .35); flush({ t, grey: 0 }); return POST.cold; };
SH.mill = (t, lt, d) => { const cam = { x: lerp(560, 520, eio(lt / d)), y: 1300, zoom: lerp(1.05, 1.18, eio(lt / d)) };
  plate(Pl.mill, { t, cam, grey: 0 });
  for (let i = 0; i < 12; i++) { const a = t * .9 + i / 12 * Math.PI * 2; dyn.push({ x: 170 + Math.cos(a) * 120, y: 1440 + Math.sin(a) * 120, ang: a, len: 240, wid: 26, c: C('#6a4a2a'), c2: C('#3a2814'), type: KNIFE, seed: 30 + i, hgt: .6 }); dyn.push({ x: 170 + Math.cos(a) * 235, y: 1440 + Math.sin(a) * 235, ang: a + Math.PI / 2, len: 70, wid: 30, c: C('#7a5a34'), type: KNIFE, seed: 50 + i, hgt: .6 }); }
  flush({ t, cam, grey: 0 }); return POST.cold; };
SH.pay = (t, lt, d) => { const u = eio(lt / d), cam = { x: lerp(700, 840, u), y: lerp(1300, 1360, u), zoom: lerp(1.15, 1.7, u) };
  plate(Pl.queue, { t, cam, grey: 0 }); smoke(1030, 420, -200, t); flush({ t, cam, grey: 0 });
  // two coins dropping, one per payment
  for (const [at, k] of [[wordT(/^grind/, 9), 0], [wordT(/^again/, 9), 1]]) { const v = clamp((t - at) / .5); if (v <= 0) continue; const [sx, sy] = toS(cam, 900 + k * 40, lerp(1200, 1440, eo(v))); dyn.push({ x: sx, y: sy, len: 38 * cam.zoom, wid: 34 * cam.zoom, c: C('#e8c060'), c2: C('#a8803a'), type: DAB, seed: 990 + k, hgt: .7 }); }
  flush({ t, grey: 0 }); return POST.cold; };
SH.stamp = (t, lt, d) => { const cam = { x: 600, y: 1200, zoom: lerp(1.25, 1.45, eio(lt / d)) };
  plate(Pl.stamp, { t, cam, grey: 0 });
  const press = wordT(/^stamps/, 13), down = clamp((t - press + .4) / .4) * (1 - clamp((t - press - 1.2) / .5));
  plate(Pl.hands, { t, cam, grey: 0, M: mul(TR(600 - 300 * 1.8, 1220 - 520 * 1.8 - 200 * (1 - down)), SCm(1.8)), noUnder: true });
  const [sx, sy] = toS(cam, 600, 1150); dust(sx, sy, t, 70, 380, '#fbf4e4', .6); flush({ t, grey: 0 }); return POST.warm; };
SH.loaves = (t, lt, d) => { const u = eio(lt / d), cam = { x: lerp(260, 940, u), y: lerp(700, 1760, u), zoom: lerp(1.9, 1.5, u) };
  plate(Pl.stamp, { t, cam, grey: 0 }); dust(W / 2, H / 2, t, 50, 500, '#fbf4e4', .4); flush({ t, grey: 0 }); return POST.warm; };
SH.bakery = (t, lt, d) => { const cam = { x: lerp(640, 720, eio(lt / d)), y: 1400, zoom: lerp(1.05, 1.25, eio(lt / d)) };
  plate(Pl.bakery, { t, cam, grey: 0 }); fire(920, 1360, .6, t); flush({ t, cam, grey: 0, run: .2 });
  const [sx, sy] = toS(cam, 920, 1250); sparks(sx, sy, t, 18, 140 * cam.zoom, 500); flush({ t, grey: 0 }); return POST.warm; };
SH.hurdle = (t, lt, d) => { const u = eio(lt / d), cam = { x: lerp(560, 640, u), y: lerp(1450, 1620, u), zoom: lerp(1.05, 1.35, u) };
  plate(Pl.hurdle, { t, cam, grey: 0 }); dust(W / 2, 1500, t, 40, 500, '#a89878', .35); flush({ t, grey: 0 }); return POST.cold; };
SH.twist = (t, lt, d) => { const u = eio(lt / d), cam = { x: 600, y: lerp(1300, 1080, u), zoom: lerp(1.0, 1.9, u) };
  plate(Pl.table, { t, cam, grey: 0 }); dust(W / 2, H / 2 - 200, t, 40, 400, '#fbf4e4', .35); flush({ t, grey: 0 }); return POST.dark; };
SH.under = (t, lt, d) => { const u = eio(lt / d), cam = { x: 600, y: lerp(1150, 1380, u), zoom: lerp(1.9, 1.45, u) };
  plate(Pl.table, { t, cam, grey: 0 });
  // the stolen dough: a lump pulled down through the hole, handful by handful
  const k = (t * .8) % 1, [hx, hy] = toS(cam, 600, lerp(1100, 1250, ss(k)));
  dyn.push({ x: hx, y: hy, len: 50 * cam.zoom, wid: 40 * cam.zoom, c: C('#f2e2c0'), c2: C('#c8a878'), type: DAB, seed: 1200, hgt: .7 }); flush({ t, grey: 0 }); return POST.dark; };
SH.family = (t, lt, d) => { const cam = { x: 600, y: lerp(1260, 1240, eio(lt / d)), zoom: lerp(1.35, 1.15, eio(lt / d)) };
  plate(Pl.family, { t, cam, grey: 0 }); const [sx, sy] = toS(cam, 600, 1240); steam(sx, sy, t); flush({ t, grey: 0 });
  const [cx, cy] = toS(cam, 833, 1140); dyn.push({ x: cx, y: cy, len: 30 * cam.zoom, wid: 22 * cam.zoom, c: C('#ffcf6a'), c2: C('#fff0b0'), type: DAB, seed: 1300, alpha: .9 + .1 * Math.sin(t * 9) }); flush({ t, grey: 0 }); return POST.dark; };
SH.endp = (t, lt, d) => { const u = eio(lt / d), cam = { x: 600, y: lerp(1240, 1200, u), zoom: lerp(1.15, .95, u) };
  plate(Pl.family, { t, cam, grey: 0 }); const [sx, sy] = toS(cam, 600, 1240); steam(sx, sy, t); flush({ t, grey: 0 });
  plate(Pl.brand, { t, cam: { x: W / 2, y: H / 2, zoom: 1 }, M: TR(40, 300), grey: 0, appear: SHOTS.find(s => s.id === 'endp').t0 + .2, appDur: .8, noUnder: true });
  return POST.dark; };

function buildTimeline() {
  const L = WORDS[WORDS.length - 1]; DUR = +(L[2] + 1.6).toFixed(2);
  const cut = (re, from) => wordT(re, from) - .25;
  const marks = [['oven', 0], ['queue', 4.4], ['mill', cut(/^The$/, 6.5)], ['pay', cut(/^You$/, 9)], ['stamp', cut(/^So$/, 13)], ['loaves', cut(/^Otherwise/, 16)],
    ['bakery', cut(/^And$/, 22)], ['hurdle', cut(/^He$/, 27.5)], ['twist', cut(/^Now$/, 33)], ['under', cut(/^A$/, 40.5)], ['family', cut(/^You$/, 46)], ['endp', cut(/^One$/, 53.5)]];
  SHOTS = marks.map(([id, t0], i) => ({ id, t0: Math.max(0, t0), t1: i + 1 < marks.length ? marks[i + 1][1] : DUR }));
  // subtitles: short phrases (≤ 6 words), bottom only
  const out = []; let cur = null;
  for (const w of WORDS) { if (!cur) cur = { t0: w[1], text: '', n: 0 }; cur.text += (cur.text ? ' ' : '') + w[0]; cur.n++; cur.end = w[2]; if (/[.?!,]$/.test(w[0]) || cur.n >= 6) { out.push(cur); cur = null; } }
  if (cur) out.push(cur);
  SUBS = out.map((s, i) => ({ t0: Math.max(0, s.t0 - .05), t1: i + 1 < out.length ? out[i + 1].t0 - .05 : DUR - .3, text: s.text.replace('thirteen-fifty', '1350').replace('thirteen twenty-seven', '1327') }));
  EV.length = 0; SHOTS.forEach((s, i) => EV.push({ t: s.t0, type: i ? 'cut' : 'open', id: s.id }));
  EV.push({ t: wordT(/^stamps/, 13), type: 'thump' }, { t: wordT(/^grind/, 9), type: 'coin' }, { t: wordT(/^again/, 9), type: 'coin' }, { t: wordT(/^dragged/, 27), type: 'drag' }, { t: wordT(/^twist/, 33), type: 'hit' }, { t: wordT(/^break/, 46), type: 'crunch' });
  EV.sort((a, b) => a.t - b.t);
}
function texts(t) { const s = SUBS.find(s => t >= s.t0 && t < s.t1); return s ? [{ id: 'sub' + SUBS.indexOf(s), text: s.text, x0: 60, y0: 1560, x1: W - 60, y1: 1820 }] : []; }
function frame(t) {
  const s = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  E.begin([.08, .06, .05]);
  const post = SH[s.id](t, t - s.t0, s.t1 - s.t0) || {};
  const fade = Math.min(seg(t, 0, .25), 1 - seg(t, DUR - .6, DUR));
  E.finish({ ...post, expo: (post.expo ?? 1) * fade });
  const c = SUBS.find(x => t >= x.t0 && t < x.t1);
  if (c && t < DUR - 4.2) { sub.inner.textContent = c.text; sub.style.opacity = Math.min(seg(t, c.t0, c.t0 + .1), 1 - seg(t, c.t1 - .1, c.t1)); } else sub.style.opacity = 0;
}
