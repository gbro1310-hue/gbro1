// «Зима в Бишкеке» — Lemo-Opuscar Paper-cut Lightbox, 1080×1920, 30 fps.
// A shadow-box lamp of cut paper: sheets parallel to the box front, lit from behind; each layer casts a soft
// shadow on the layers behind it; windows burn through holes. Pinhole camera with true depth parallax.
// Everything is a pure function of t; layers, lit/unlit versions and shadows are prebuilt once.
'use strict';
const W = 1080, H = 1920;
const out = document.getElementById('c'), X = out.getContext('2d');
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const ease = p => p * p * (3 - 2 * p);
function hash(i, j = 0) { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// ============================================================ timeline
const T = { lampOn: 0.6, title: 2.4, dolly1: 5.2, smog: 7.4, street: 11.0, interior: 16.6, fortochka: 18.8, house: 22.4, hat: 25.0, pull: 28.4, end: 34.0 };
const DUR = T.end; window.DUR = DUR;
const VO = [['h0', 0.5], ['a1', 5.6], ['b1', 7.6], ['a2', 11.3], ['a3', 17.3], ['a4', 22.9], ['m4', 25.0], ['f0', 28.8]];
const SUBS = [
  { t0: 0.45, t1: 5.2, lines: ['Как понять, что в Бишкек пришла зима?'] },
  { t0: 5.55, t1: 11.0, lines: ['Горы наконец-то белые.', 'Но их не видно из-за смога.'], t2: 7.55 },
  { t0: 11.25, t1: 16.6, lines: ['Тротуар превращается в каток —', 'и весь город ходит, как пингвины.'], t2: 12.9 },
  { t0: 17.25, t1: 22.4, lines: ['Батареи жарят так,', 'что зимой открываешь форточку.'], t2: 18.4 },
  { t0: 22.85, t1: 28.4, lines: ['И мама в двадцатый раз за день:'] },
  { t0: 28.75, t1: DUR, lines: ['А ты как понимаешь, что зима пришла?', 'Пиши в комменты 👇'], t2: 29.9 },
];
const EV = [], TEXTS_ = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(4), type, ...o });
VO.forEach(([id, t]) => ev(t, 'voice', { id }));
ev(T.lampOn, 'switch'); ev(T.title, 'strip'); ev(T.smog, 'slide'); ev(T.interior - 0.4, 'dissolve'); ev(T.fortochka, 'window'); ev(T.house - 0.4, 'dissolve'); ev(T.hat, 'strip'); ev(T.pull, 'whoosh');
SUBS.forEach((s, i) => { TEXTS_.push({ id: `s${i}a`, text: s.lines[0], t0: s.t0, t1: s.t1, box: [60, 1400, 930, 1480] }); if (s.lines[1]) TEXTS_.push({ id: `s${i}b`, text: s.lines[1], t0: s.t2, t1: s.t1, box: [60, 1480, 930, 1560] }); });
TEXTS_.push({ id: 'title', text: 'ЗИМА В БИШКЕКЕ', t0: T.title + 0.4, t1: T.dolly1 + 1.0, box: [140, 520, 860, 700] });
TEXTS_.push({ id: 'hat', text: 'Шапку надел?', t0: T.hat + 0.35, t1: T.pull + 0.4, box: [300, 520, 920, 720] });

// ============================================================ layers: metre space, PX px per metre
const PX = 4000, LW = 1920, LH = 2640;            // X ∈ [−0.24, 0.24], Y ∈ [−0.06, 0.6]
function layerCanvas() { const c = cnv(LW, LH), g = c.getContext('2d'); g.setTransform(PX, 0, 0, -PX, LW / 2, 0.6 * PX); return { c, g }; }
function poly(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }
function hole(g, f) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); f(g); g.fill(); g.restore(); }
const GRAIN = (() => { const c = cnv(256, 256), g = c.getContext('2d'), im = g.createImageData(256, 256), r = rng(4); for (let i = 0; i < 65536; i++) { const v = 128 + (r() - 0.5) * 60; im.data.set([v, v, v, 26], i * 4); } g.putImageData(im, 0, 0); return c; })();
const MOTTLE = (() => { const c = cnv(512, 512), g = c.getContext('2d'); g.filter = 'blur(14px)'; const r = rng(8); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.3})`; g.beginPath(); g.arc(r() * 512, r() * 512, 10 + r() * 40, 0, 7); g.fill(); } return c; })();
// finish a layer: grain, warm rim on top edges, dark band on bottom edges; then build lit / unlit / shadow versions
function finish(L, col, trans, light) {
  const { c } = L, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
  const band = (dy, colr, a) => { const m = cnv(LW, LH), mg = m.getContext('2d'); mg.drawImage(c, 0, 0); mg.globalCompositeOperation = 'destination-out'; mg.drawImage(c, 0, dy); mg.globalCompositeOperation = 'source-in'; mg.fillStyle = colr; mg.fillRect(0, 0, LW, LH); g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'source-atop'; g.drawImage(m, 0, 0); g.restore(); };
  band(7, '#ffd9a0', 0.75); band(-8, '#000000', 0.45);
  g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, LW, LH); g.restore();
  // lit: albedo + backlight through the paper (gaussian falloff around the light point, pulp mottle)
  const lit = cnv(LW, LH), lg = lit.getContext('2d'); lg.drawImage(c, 0, 0);
  const glow = cnv(LW, LH), gg = glow.getContext('2d');
  const lx = LW / 2 + light[0] * PX, ly = (0.6 - light[1]) * PX;
  const gr = gg.createRadialGradient(lx, ly, 0, lx, ly, light[2] * PX); gr.addColorStop(0, `rgba(255,214,150,${trans})`); gr.addColorStop(1, 'rgba(255,214,150,0)');
  gg.fillStyle = gr; gg.fillRect(0, 0, LW, LH);
  gg.globalCompositeOperation = 'destination-out'; gg.drawImage(MOTTLE, 0, 0, LW, LH);
  gg.globalCompositeOperation = 'destination-in'; gg.drawImage(c, 0, 0);
  lg.globalCompositeOperation = 'lighter'; lg.drawImage(glow, 0, 0);
  // unlit: the same sheet in a dark room
  const dark = cnv(LW, LH), dg = dark.getContext('2d'); dg.drawImage(c, 0, 0); dg.globalCompositeOperation = 'source-atop'; dg.fillStyle = 'rgba(4,6,12,0.86)'; dg.fillRect(0, 0, LW, LH);
  // soft shadow: the silhouette, blurred, at quarter resolution
  const sh = cnv(LW / 4, LH / 4), sg = sh.getContext('2d'); sg.filter = 'blur(6px)'; sg.drawImage(c, 0, 0, LW / 4, LH / 4); sg.filter = 'none'; sg.globalCompositeOperation = 'source-in'; sg.fillStyle = 'rgba(0,0,10,0.6)'; sg.fillRect(0, 0, LW / 4, LH / 4);
  return { lit, dark, sh };
}
// ------------------------------------------------------------ the city stack (cool night ladder)
const R = rng(21);
const WINDOWS = [];   // {layer, x, y, w, h, on}
function cityStack() {
  const L = [];
  const light = [0.0, 0.56, 0.75];
  // L0 sky with the moon and stars burned through
  { const l = layerCanvas(), g = l.g; g.fillStyle = '#18264f'; g.fillRect(-0.3, -0.1, 0.6, 0.8);
    hole(g, gg => { gg.arc(0.11, 0.5, 0.028, 0, 7); }); for (let i = 0; i < 60; i++) hole(g, gg => gg.arc(-0.22 + hash(i, 1) * 0.44, 0.35 + hash(i, 2) * 0.25, 0.0012 + hash(i, 3) * 0.0012, 0, 7));
    L.push({ ...l, z: -0.14, col: '#18264f', trans: 0.55, name: 'sky' }); }
  // L1 Ala-Too: far range, flat cool colour
  { const l = layerCanvas(), g = l.g; const pts = [[-0.26, -0.1], [-0.26, 0.36]]; for (let x = -0.26; x <= 0.26; x += 0.01) pts.push([x, 0.36 + 0.09 * Math.abs(Math.sin(x * 14 + 0.6)) * (0.6 + 0.4 * Math.sin(x * 40)) ]); pts.push([0.26, -0.1]);
    g.fillStyle = '#6a86c2'; poly(g, pts); g.fill(); L.push({ ...l, z: -0.12, col: '#6a86c2', trans: 0.45, name: 'mount' });
    const c2 = layerCanvas(), g2 = c2.g; g2.fillStyle = '#f2f6ff';     // L1b: snow caps, thin white paper just in front
    for (let i = 1; i < pts.length - 2; i++) { const [x, y] = pts[i]; if (pts[i - 1] && pts[i + 1] && y > pts[i - 1][1] && y > pts[i + 1][1]) { poly(g2, [[x - 0.03, y - 0.03], [x, y + 0.002], [x + 0.03, y - 0.03], [x + 0.01, y - 0.022], [x, y - 0.035], [x - 0.012, y - 0.02]]); g2.fill(); } }
    L.push({ ...c2, z: -0.115, col: '#dfe8fb', trans: 0.35, name: 'caps' }); }
  // L2 smog: a ragged translucent sheet (slides in on its cue)
  { const l = layerCanvas(), g = l.g; g.fillStyle = '#8f8470'; const pts = [[-0.26, -0.1]]; for (let x = -0.26; x <= 0.26; x += 0.008) pts.push([x, 0.47 + 0.012 * Math.sin(x * 60) + 0.008 * Math.sin(x * 170)]); pts.push([0.26, -0.1]); poly(g, pts); g.fill();
    L.push({ ...l, z: -0.1, col: '#8f8470', trans: 0.35, name: 'smog', alpha: 0.9 }); }
  // L3 far khrushchyovkas with windows
  { const l = layerCanvas(), g = l.g; g.fillStyle = '#3f5a92';
    const blocks = []; for (let x = -0.25; x < 0.25;) { const w = 0.05 + R() * 0.04, h = 0.14 + R() * 0.1; blocks.push([x, w, h]); x += w + 0.008; }
    blocks.forEach(([x, w, h]) => { g.fillRect(x, -0.1, w, h + 0.1); });
    blocks.forEach(([x, w, h]) => { for (let yy = 0.02; yy < h - 0.012; yy += 0.016) for (let xx = x + 0.006; xx < x + w - 0.008; xx += 0.011) { if (R() < 0.6) { hole(g, gg => gg.rect(xx, yy, 0.006, 0.008)); WINDOWS.push({ layer: 'far', x: xx, y: yy, w: 0.006, h: 0.008, on: 1.9 + R() * 0.8, lit: R() < 0.75 }); } } });
    L.push({ ...l, z: -0.08, col: '#3f5a92', trans: 0.22, name: 'far' }); }
  // L4 karagach trees and the near house (two windows that matter later)
  { const l = layerCanvas(), g = l.g; g.fillStyle = '#22305e';
    g.fillRect(0.0, -0.1, 0.21, 0.42);                     // near house
    for (let k = 0; k < 7; k++) { const x = -0.23 + k * 0.035; g.fillRect(x - 0.002, 0.0, 0.004, 0.16); for (let b = 0; b < 9; b++) { g.beginPath(); g.ellipse(x + (hash(k, b) - 0.5) * 0.05, 0.17 + hash(b, k) * 0.07, 0.016, 0.012, 0, 0, 7); g.fill(); } }
    for (let row = 0; row < 6; row++) for (let c = 0; c < 4; c++) { const xx = 0.018 + c * 0.048, yy = 0.04 + row * 0.055; hole(g, gg => gg.rect(xx, yy, 0.026, 0.034)); WINDOWS.push({ layer: 'near', x: xx, y: yy, w: 0.026, h: 0.034, on: 2.0 + R() * 0.7, lit: (row === 3 && c === 1) || (row === 4 && c === 2) || (!(row === 3 && c === 0) && R() < 0.8), key: row === 3 && c === 1 ? 'kid' : row === 4 && c === 2 ? 'mama' : null }); }
    L.push({ ...l, z: -0.05, col: '#22305e', trans: 0.1, name: 'near' }); }
  // L5 the street: snow banks with lit tops
  { const l = layerCanvas(), g = l.g; g.fillStyle = '#16203f'; const pts = [[-0.26, -0.1]]; for (let x = -0.26; x <= 0.26; x += 0.01) pts.push([x, 0.035 + 0.008 * Math.sin(x * 50) + 0.005 * Math.sin(x * 130)]); pts.push([0.26, -0.1]); poly(g, pts); g.fill();
    L.push({ ...l, z: -0.025, col: '#121a36', trans: 0.05, name: 'street' }); }
  // L6 front: snowy branches as a near-black frame
  { const l = layerCanvas(), g = l.g; g.fillStyle = '#080c1c';
    poly(g, [[-0.26, -0.1], [-0.26, 0.012], [0.26, 0.006], [0.26, -0.1]]); g.fill();
    for (const s of [-1, 1]) { g.save(); g.translate(s * 0.215, 0.62); g.scale(s, 1); for (let b = 0; b < 6; b++) { g.save(); g.rotate(-0.4 - b * 0.18); g.fillRect(0, -0.003, 0.09 - b * 0.008, 0.006); for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(0.015 + k * 0.016, 0.004, 0.008, 0.004, 0.3, 0, 7); g.fill(); } g.restore(); } g.restore(); }
    L.push({ ...l, z: 0, col: '#070a18', trans: 0.02, name: 'front' }); }
  L.forEach(l => Object.assign(l, finish(l, l.col, l.trans, light)));
  return L;
}
// ------------------------------------------------------------ the interior stack (warm ladder)
function interiorStack() {
  const L = [], light = [-0.02, 0.18, 0.6];
  { const l = layerCanvas(), g = l.g; const gr = g.createLinearGradient(0, 0.6, 0, 0); gr.addColorStop(0, '#1d2a55'); gr.addColorStop(1, '#5a6fa8'); g.fillStyle = gr; g.fillRect(-0.3, -0.1, 0.6, 0.8);
    L.push({ ...l, z: -0.14, col: '#3a4a80', trans: 0.15, name: 'outside' }); }
  { const l = layerCanvas(), g = l.g; g.fillStyle = '#b8703f'; g.fillRect(-0.3, -0.1, 0.6, 0.8);
    hole(g, gg => gg.rect(-0.12, 0.22, 0.24, 0.3));                         // the window
    L.push({ ...l, z: -0.1, col: '#b8703f', trans: 0.5, name: 'wall' }); }
  { const l = layerCanvas(), g = l.g; g.fillStyle = '#6a3020';                // window frame + sill
    g.fillRect(-0.13, 0.2, 0.26, 0.02); g.fillRect(-0.13, 0.2, 0.012, 0.33); g.fillRect(0.118, 0.2, 0.012, 0.33); g.fillRect(-0.13, 0.52, 0.26, 0.012); g.fillRect(-0.004, 0.22, 0.008, 0.3); g.fillRect(-0.12, 0.42, 0.116, 0.006);
    L.push({ ...l, z: -0.07, col: '#6a3020', trans: 0.15, name: 'frame' }); }
  { const l = layerCanvas(), g = l.g; g.fillStyle = '#3a1a0e';                // radiator under the window, a plant on the sill
    for (let k = 0; k < 9; k++) { g.beginPath(); g.roundRect(-0.11 + k * 0.025, 0.04, 0.02, 0.13, 0.008); g.fill(); } g.fillRect(-0.12, 0.08, 0.235, 0.008);
    g.fillRect(0.07, 0.21, 0.03, 0.03); for (let k = 0; k < 5; k++) { g.save(); g.translate(0.085, 0.24); g.rotate(-0.8 + k * 0.4); g.beginPath(); g.ellipse(0, 0.025, 0.006, 0.025, 0, 0, 7); g.fill(); g.restore(); }
    L.push({ ...l, z: -0.04, col: '#3a1a0e', trans: 0.06, name: 'radiator' }); }
  { const l = layerCanvas(), g = l.g; g.fillStyle = '#1a0a06';                // curtains (near-plane occluder)
    for (const s of [-1, 1]) { const pts = [[s * 0.26, -0.1], [s * 0.26, 0.7]]; for (let y = 0.7; y >= -0.1; y -= 0.02) pts.push([s * (0.17 + 0.012 * Math.sin(y * 50)), y]); poly(g, pts); g.fill(); }
    g.fillRect(-0.26, 0.56, 0.52, 0.1);
    L.push({ ...l, z: 0, col: '#1a0a06', trans: 0.04, name: 'curtain' }); }
  L.forEach(l => Object.assign(l, finish(l, l.col, l.trans, light)));
  return L;
}

// ============================================================ camera + drawing
const F = 1625;
let cam = { x: 0, y: 0.3, d: 1.25 };
const sOf = z => F / (cam.d - z);
const toScr = (Xm, Ym, z) => { const s = sOf(z); return [W / 2 + (Xm - cam.x) * s, H / 2 - (Ym - cam.y) * s, s]; };
function drawLayerImg(img, z, dx = 0, dy = 0, scaleFrac = 1) {
  const s = sOf(z); const [x0, y0] = toScr(-0.24 + dx, 0.6 + dy, z);
  X.drawImage(img, x0, y0, LW / PX * s, LH / PX * s);
}
// draw metre-space content at depth z (figures, strips, flakes)
function atDepth(z, fn) { const s = sOf(z); X.save(); X.translate(W / 2 - cam.x * s, H / 2 + cam.y * s); X.scale(s, -s); fn(X, s); X.restore(); }

let CITY, INT;
function lightLevel(t, i) { return seg(t, T.lampOn + 0.1 + i * 0.18, T.lampOn + 0.5 + i * 0.18); }
function drawStack(L, t, opts) {
  // back to front: shadow of each layer falls on what is already drawn, then the layer (lit/unlit mix)
  if (opts.backplate) { const [x0, y0, s] = toScr(-0.24, 0.6, -0.15); X.save(); X.globalAlpha = opts.backplate; X.fillStyle = '#ffe7c4'; X.fillRect(x0, y0, 0.48 * s, 0.66 * s); X.restore(); }
  L.forEach((l, i) => {
    if (l.name === 'smog') { const p = ease(seg(t, T.smog, T.smog + 1.1)); if (p <= 0) return; l.dx = lerp(-0.5, 0, p); } else l.dx = 0;
    if (opts.before) opts.before(l, i);
    const lv = opts.lit(i);
    if (i > 0) { X.save(); X.globalAlpha = 0.85 * lv; const s = sOf(l.z); const [x0, y0] = toScr(-0.24 + l.dx + 0.0025, 0.6 - 0.006, l.z); X.drawImage(l.sh, x0, y0, LW / PX * s * 1.01, LH / PX * s * 1.01); X.restore(); }
    X.save(); X.globalAlpha = l.alpha ?? 1;
    drawLayerImg(l.dark, l.z, l.dx); if (lv > 0) { X.globalAlpha = (l.alpha ?? 1) * lv; drawLayerImg(l.lit, l.z, l.dx); }
    X.restore();
    if (opts.after) opts.after(l, i);
  });
}
// warm windows burning through the holes (drawn just behind their layer), plus a bloom pass
const glowC = cnv(W, H), GC = glowC.getContext('2d');
function windowsBehind(layerName, z, t) {
  WINDOWS.filter(w => w.layer === layerName).forEach((w, i) => {
    const on = w.lit ? seg(t, w.on, w.on + 0.12) : 0;
    const fl = 1 + 0.06 * Math.sin(7.3 * t + i) * Math.sin(3.1 * t + i * 2);
    atDepth(z - 0.002, (g) => { g.fillStyle = on > 0 ? `rgba(255,${180 + (i % 3) * 15},98,${on * fl})` : '#0b1228'; g.fillRect(w.x - 0.002, w.y - 0.002, w.w + 0.004, w.h + 0.004); });
    if (on > 0) { const [sx, sy, s] = toScr(w.x + w.w / 2, w.y + w.h / 2, z); GC.fillStyle = `rgba(255,190,110,${0.5 * on})`; GC.fillRect(sx - w.w * s * 0.7, sy - w.h * s * 0.7, w.w * s * 1.4, w.h * s * 1.4); }
  });
}
// jointed silhouettes
function walker(g, x, y, h, phase, tilt = 0, col = '#080c1c') {
  g.save(); g.translate(x, y); g.rotate(tilt); g.fillStyle = col;
  const sw = Math.sin(phase) * 0.18;
  g.save(); g.rotate(sw); g.beginPath(); g.ellipse(0, h * 0.42, h * 0.2, h * 0.36, 0, 0, 7); g.fill();       // puffer body, rocking like a penguin
  g.beginPath(); g.arc(0, h * 0.86, h * 0.13, 0, 7); g.fill();                                               // head with a hat
  g.beginPath(); g.ellipse(0, h * 0.96, h * 0.12, h * 0.06, 0, 0, 7); g.fill();
  for (const s of [-1, 1]) { g.save(); g.translate(s * h * 0.17, h * 0.6); g.rotate(s * (0.7 + 0.15 * Math.sin(phase * 2))); g.fillRect(-h * 0.04, -h * 0.3, h * 0.08, h * 0.3); g.restore(); }   // arms out for balance
  g.restore();
  for (const s of [-1, 1]) { g.save(); g.translate(s * h * 0.07, h * 0.08); g.rotate(s * 0.1 + Math.sin(phase + (s > 0 ? Math.PI : 0)) * 0.15); g.fillRect(-h * 0.035, -h * 0.1, h * 0.07, h * 0.12); g.restore(); }
  g.restore();
}
function flakes(t, zMin, zMax, n, alpha = 1) {
  for (let i = 0; i < n; i++) {
    const z = lerp(zMin, zMax, hash(i, 5)); const x = -0.22 + hash(i, 1) * 0.44 + Math.sin(t * 0.8 + i) * 0.006;
    const y = 0.62 - ((hash(i, 2) * 0.66 + t * (0.012 + hash(i, 3) * 0.012)) % 0.66);
    atDepth(z, g => { g.fillStyle = `rgba(236,242,255,${0.9 * alpha})`; g.save(); g.translate(x, y); g.rotate(t * 0.5 + i); for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); g.fillRect(-0.0028, -0.0005, 0.0056, 0.001); } g.restore(); });
  }
}
function paperStrip(z, x, y, w, h, text, p, size) {
  atDepth(z, g => {
    g.save(); g.translate(x, y);
    g.beginPath(); g.rect(0, -h / 2, w * p, h); g.clip();
    g.fillStyle = 'rgba(0,0,8,0.35)'; g.fillRect(0.002, -h / 2 - 0.003, w, h);
    g.fillStyle = '#f3e6cc'; g.fillRect(0, -h / 2, w, h);
    g.translate(w / 2, 0); g.scale(size / 100, -size / 100); g.fillStyle = '#2a1a12'; g.font = '700 100px Cormorant'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(text, 0, 4);
    g.restore();
  });
}
// ------------------------------------------------------------ the real room around the box (box framing)
function room(t, bf) {
  X.fillStyle = '#050608'; X.fillRect(0, 0, W, H);
  if (bf <= 0) return;
  X.save(); X.globalAlpha = bf;
  const g1 = X.createLinearGradient(0, 0, 0, H); g1.addColorStop(0, '#0c0b0d'); g1.addColorStop(0.62, '#17110d'); g1.addColorStop(0.63, '#3b2618'); g1.addColorStop(1, '#1c120b'); X.fillStyle = g1; X.fillRect(0, 0, W, H);
  const [cx, cy, s] = toScr(0, -0.02, 0); const lit = clamp((t - T.lampOn) / 0.6);
  const g2 = X.createRadialGradient(cx, cy, 10, cx, cy, 0.5 * s); g2.addColorStop(0, `rgba(255,190,120,${0.45 * lit})`); g2.addColorStop(1, 'rgba(255,190,120,0)'); X.fillStyle = g2; X.fillRect(0, 0, W, H);
  X.restore();
}
function boxFrame(bf) {
  if (bf <= 0) return;
  const [x0, y0, s] = toScr(-0.2, 0.6, 0.004), w = 0.4 * s, h = 0.6 * s, fw = 0.03 * s;
  X.save(); X.globalAlpha = bf;
  const wood = X.createLinearGradient(x0, 0, x0 + w, 0); wood.addColorStop(0, '#5a3a22'); wood.addColorStop(0.5, '#7a5232'); wood.addColorStop(1, '#4e3220');
  X.fillStyle = wood; X.fillRect(x0 - fw, y0 - fw, w + 2 * fw, fw); X.fillRect(x0 - fw, y0 + h, w + 2 * fw, fw); X.fillRect(x0 - fw, y0, fw, h); X.fillRect(x0 + w, y0, fw, h);
  X.strokeStyle = '#0a0705'; X.lineWidth = Math.max(2, 0.004 * s); X.strokeRect(x0, y0, w, h);
  X.restore();
}

// ============================================================ render
const camKeys = [
  [0, { x: 0, y: 0.3, d: 1.25 }], [T.dolly1, { x: 0, y: 0.3, d: 1.25 }], [T.dolly1 + 1.4, { x: 0, y: 0.42, d: 0.42 }], [T.street, { x: 0, y: 0.42, d: 0.4 }],
  [T.street + 0.9, { x: -0.05, y: 0.115, d: 0.3 }], [T.interior, { x: 0.05, y: 0.115, d: 0.3 }],
  [T.house, { x: 0.06, y: 0.25, d: 0.34 }], [T.house + 0.8, { x: 0.075, y: 0.25, d: 0.3 }], [T.pull, { x: 0.075, y: 0.25, d: 0.29 }], [T.pull + 1.6, { x: 0, y: 0.3, d: 1.25 }], [DUR, { x: 0, y: 0.3, d: 1.3 }],
];
const intKeys = [[T.interior - 0.8, { x: 0, y: 0.32, d: 0.5 }], [T.house, { x: 0.0, y: 0.33, d: 0.4 }]];
function camAt(keys, t) { for (let i = 0; i < keys.length - 1; i++) if (t <= keys[i + 1][0]) { const p = ease(seg(t, keys[i][0], keys[i + 1][0])); const a = keys[i][1], b = keys[i + 1][1]; return { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), d: lerp(a.d, b.d, p) }; } return { ...keys[keys.length - 1][1] }; }
function drift(t) { return { x: Math.sin(t * 0.7) * 0.0006, y: Math.sin(t * 0.53 + 1) * 0.0005 }; }

function renderCity(t) {
  cam = camAt(camKeys, t); const dr = drift(t); cam.x += dr.x; cam.y += dr.y;
  const bf = clamp((cam.d - 0.62) / 0.45);
  room(t, bf);
  GC.clearRect(0, 0, W, H);
  // moon glow behind the sky sheet
  const lamp = seg(t, T.lampOn, T.lampOn + 0.25);
  // the box opening clips the sheets in box framing
  X.save(); if (bf > 0) { const [x0, y0, s] = toScr(-0.2, 0.6, 0); const k = 1 - bf; X.beginPath(); X.rect(lerp(x0, -50, k), lerp(y0, -50, k), lerp(0.4 * s, W + 100, k), lerp(0.6 * s, H + 100, k)); X.clip(); }
  drawStack(CITY, t, {
    lit: i => lightLevel(t, i) * lamp, backplate: lamp,
    before: (l) => {
      if (l.name === 'sky') { const [mx, my, s] = toScr(0.11, 0.5, -0.141); X.save(); X.globalAlpha = lamp; X.fillStyle = '#fff1c8'; X.beginPath(); X.arc(mx, my, 0.03 * s, 0, 7); X.fill(); X.restore(); GC.fillStyle = `rgba(255,236,190,${0.8 * lamp})`; GC.beginPath(); GC.arc(mx, my, 0.045 * s, 0, 7); GC.fill(); }
      if (l.name === 'far') windowsBehind('far', l.z, t);
      if (l.name === 'near') windowsBehind('near', l.z, t);
      if (l.name === 'street') { for (let k = 0; k < 4; k++) { const lx = -0.2 + k * 0.13; atDepth(l.z - 0.004, g => { const gr = g.createRadialGradient(lx, 0.06, 0, lx, 0.06, 0.06); gr.addColorStop(0, 'rgba(255,200,120,0.85)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(lx - 0.07, -0.01, 0.14, 0.14); g.fillStyle = '#0d1430'; g.fillRect(lx - 0.0015, 0.02, 0.003, 0.09); g.fillRect(lx - 0.012, 0.108, 0.014, 0.003); }); const [sx, sy, s] = toScr(lx - 0.01, 0.105, l.z); GC.fillStyle = 'rgba(255,200,120,0.9)'; GC.beginPath(); GC.arc(sx, sy, 0.006 * s, 0, 7); GC.fill(); } }
    },
    after: (l) => {
      if (l.name === 'near') {
        // two windows, one evening: the kid with the red scarf, and mama
        const kid = WINDOWS.find(w => w.key === 'kid'), mama = WINDOWS.find(w => w.key === 'mama');
        if (t > T.house - 0.5) {
          atDepth(l.z - 0.001, g => {
            g.fillStyle = '#080c1c';
            const k = kid; g.beginPath(); g.arc(k.x + k.w * 0.5, k.y + k.h * 0.55, k.w * 0.18, 0, 7); g.fill(); g.fillRect(k.x + k.w * 0.25, k.y, k.w * 0.5, k.h * 0.4);
            g.fillStyle = '#d8262c'; g.fillRect(k.x + k.w * 0.22, k.y + k.h * 0.36, k.w * 0.56, k.h * 0.09); g.fillRect(k.x + k.w * 0.6, k.y + k.h * 0.18, k.w * 0.1, k.h * 0.2);   // the one accent
            const m = mama; g.fillStyle = '#080c1c'; g.beginPath(); g.arc(m.x + m.w * 0.5, m.y + m.h * 0.62, m.w * 0.17, 0, 7); g.fill(); g.beginPath(); g.ellipse(m.x + m.w * 0.5, m.y + m.h * 0.18, m.w * 0.27, m.h * 0.3, 0, 0, 7); g.fill();
            const wave = t > T.hat ? Math.sin((t - T.hat) * 9) * 0.4 : 0; g.save(); g.translate(m.x + m.w * 0.68, m.y + m.h * 0.38); g.rotate(-0.8 + wave); g.fillRect(0, -m.w * 0.04, m.w * 0.32, m.w * 0.08); g.restore();
          });
        }
      }
      if (l.name === 'street') {
        // penguins on the ice: five walkers; one slips on «пингвины»
        if (t > T.street - 0.6 && t < T.interior + 0.2) {
          for (let k = 0; k < 6; k++) {
            const dir = k % 2 ? -1 : 1, sp = 0.006 + hash(k, 3) * 0.004;
            const x = -0.13 + k * 0.05 + dir * (t - T.street) * sp;
            const y = 0.03 + (k % 3) * 0.004, ph = (t - T.street) * 9 + k;
            let tilt = 0; if (k === 2) { const s0 = 14.0; tilt = t < s0 ? 0 : t < s0 + 0.25 ? -1.3 * ease(seg(t, s0, s0 + 0.25)) : t < s0 + 1.1 ? -1.3 : -1.3 * (1 - ease(seg(t, s0 + 1.1, s0 + 1.5))); }
            atDepth(l.z - 0.001, g => { g.save(); g.scale(dir, 1); walker(g, x * dir, y, 0.062, ph, tilt * dir); g.restore(); });
          }
          for (let k = 0; k < 8; k++) atDepth(l.z - 0.0005, g => { g.fillStyle = 'rgba(210,228,255,0.25)'; g.fillRect(-0.22 + k * 0.06, 0.028, 0.035, 0.0025); });   // ice glints
        }
      }
      if (l.name === 'front') {
        if (t >= T.title && t < T.dolly1 + 1.2) paperStrip(-0.01, -0.13, 0.5, 0.26, 0.05, 'ЗИМА В БИШКЕКЕ', ease(seg(t, T.title, T.title + 0.45)), 0.026);
        if (t >= T.hat) { const w = WINDOWS.find(w => w.key === 'mama'); paperStrip(-0.03, w.x - 0.105, w.y + w.h + 0.022, 0.12, 0.026, 'Шапку надел?', ease(seg(t, T.hat, T.hat + 0.35)), 0.016); }
      }
    },
  });
  // flakes in front, smog dims the far stack (already in the sheet)
  if (t > T.lampOn + 1.3) flakes(t, -0.06, -0.005, 70, seg(t, T.lampOn + 1.3, T.lampOn + 2.3));
  X.restore();
  boxFrame(bf);
  // bloom of windows and moon
  X.save(); X.globalCompositeOperation = 'lighter'; X.filter = 'blur(22px)'; X.globalAlpha = 0.9; X.drawImage(glowC, 0, 0); X.filter = 'none'; X.restore();
}
function renderInterior(t) {
  cam = camAt(intKeys, t); const dr = drift(t); cam.x += dr.x; cam.y += dr.y;
  X.fillStyle = '#050608'; X.fillRect(0, 0, W, H); GC.clearRect(0, 0, W, H);
  drawStack(INT, t, {
    lit: () => 1, backplate: 1,
    before: (l) => {
      if (l.name === 'frame') {
        // fortochka: the small top-left pane swings open; warm steam escapes into the night
        const p = ease(seg(t, T.fortochka, T.fortochka + 0.5));
        atDepth(-0.085, g => { g.fillStyle = 'rgba(150,190,230,0.35)'; g.fillRect(-0.12, 0.428, 0.116 * (1 - 0.8 * p), 0.092); g.strokeStyle = '#7a3a22'; g.lineWidth = 0.004; g.strokeRect(-0.12, 0.428, 0.116 * (1 - 0.8 * p), 0.092); });
        if (t > T.fortochka + 0.2) for (let k = 0; k < 6; k++) { const s = (t - T.fortochka - 0.2 - k * 0.35); if (s < 0) continue; const q = (s % 2.1) / 2.1;
          atDepth(-0.09, g => { g.fillStyle = `rgba(255,236,214,${0.5 * (1 - q)})`; g.beginPath(); g.ellipse(-0.06 - q * 0.05 + Math.sin(q * 6 + k) * 0.01, 0.45 + q * 0.12, 0.016 + q * 0.02, 0.01 + q * 0.012, 0, 0, 7); g.fill(); }); }
      }
      if (l.name === 'radiator') {
        // heat, drawn as glowing wavy cuts rising from the radiator
        for (let k = 0; k < 6; k++) atDepth(-0.041, g => { g.strokeStyle = `rgba(255,160,80,${0.55 + 0.25 * Math.sin(t * 4 + k)})`; g.lineWidth = 0.003; g.beginPath(); for (let y = 0; y < 0.08; y += 0.004) g.lineTo(-0.1 + k * 0.04 + Math.sin(y * 120 + t * 5 + k) * 0.004, 0.18 + y); g.stroke(); });
        const [rx, ry, s] = toScr(0, 0.11, -0.04); GC.fillStyle = 'rgba(255,140,60,0.5)'; GC.fillRect(rx - 0.12 * s, ry - 0.06 * s, 0.24 * s, 0.12 * s);
      }
    },
  });
  flakes(t, -0.135, -0.12, 40);   // snow outside the window
  X.save(); X.globalCompositeOperation = 'lighter'; X.filter = 'blur(26px)'; X.globalAlpha = 0.8; X.drawImage(glowC, 0, 0); X.filter = 'none'; X.restore();
}
function subtitles(t) {
  const s = SUBS.find(s => t >= s.t0 && t < s.t1); if (!s) return;
  const a = clamp((t - s.t0) / 0.25);
  X.save(); const gr = X.createLinearGradient(0, 1370, 0, 1590); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.4, `rgba(3,4,10,${0.45 * a})`); gr.addColorStop(1, `rgba(3,4,10,${0.45 * a})`); X.fillStyle = gr; X.fillRect(0, 1370, W, 220);
  X.font = '600 58px Cormorant'; X.textAlign = 'center'; X.shadowColor = 'rgba(0,0,0,0.7)'; X.shadowBlur = 14;
  X.globalAlpha = a; X.fillStyle = '#fff1dc'; X.fillText(s.lines[0], 495, s.lines[1] ? 1452 : 1490);
  if (s.lines[1]) { X.globalAlpha = clamp((t - s.t2) / 0.25); X.fillText(s.lines[1], 495, 1528); }
  X.restore();
}
window.render = (t) => {
  // dissolves between the two stacks (0.8 s)
  const toInt = seg(t, T.interior - 0.8, T.interior), back = seg(t, T.house - 0.8, T.house);
  const inInt = toInt > 0 && back < 1;
  if (!inInt) renderCity(t);
  else if (toInt < 1) { renderCity(t); const snap = cnv(W, H); snap.getContext('2d').drawImage(out, 0, 0); renderInterior(t); X.save(); X.globalAlpha = 1 - toInt; X.drawImage(snap, 0, 0); X.restore(); }
  else if (back > 0) { renderInterior(t); const snap = cnv(W, H); snap.getContext('2d').drawImage(out, 0, 0); renderCity(t); X.save(); X.globalAlpha = 1 - back; X.drawImage(snap, 0, 0); X.restore(); }
  else renderInterior(t);
  // vignette, subtitles, watermark
  const v = X.createRadialGradient(495, 900, 520, 495, 900, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.5)'); X.fillStyle = v; X.fillRect(0, 0, W, H);
  subtitles(t);
  X.save(); X.font = '600 34px Cormorant'; X.fillStyle = 'rgba(255,241,220,0.75)'; X.fillText('bishkek.motion', 64, 300); X.restore();
};
window.TEXTS = (t) => TEXTS_.filter(x => t >= x.t0 && t < x.t1).map(x => ({ id: x.id, text: x.text, x0: x.box[0], y0: x.box[1], x1: x.box[2], y1: x.box[3] }));

(async () => {
  for (const w of [600, 700]) await document.fonts.load(`${w} 40px Cormorant`, 'АБВабвёй ABC 0123');
  CITY = cityStack(); INT = interiorStack();
  EV.sort((a, b) => a.t - b.t); window.EV = EV;
  window.render(0); window.READY = true;
})();
