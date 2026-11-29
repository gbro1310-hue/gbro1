// The Curfew — Ordinary Lives Short, flat 2D (the channel's look: flat shapes, faceless figures, big captions).
// Canvas 2D, rendered frame by frame by Lemo-Opuscar's core/render (window.render(t)).
const W = 1080, H = 1920, cv = document.getElementById('c'), g = cv.getContext('2d');
export const DUR = 59.5;
const SHOTS = [
  { id: 'open', a: 0, b: 7.6 }, { id: 'word', a: 7.6, b: 12.5 }, { id: 'rake', a: 12.5, b: 17.3 }, { id: 'burn', a: 17.3, b: 22.4 },
  { id: 'tavern', a: 22.4, b: 29.0 }, { id: 'gates', a: 29.0, b: 34.8 }, { id: 'watch', a: 34.8, b: 40.0 }, { id: 'tun', a: 40.0, b: 46.4 },
  { id: 'stay', a: 46.4, b: 50.0 }, { id: 'end', a: 50.0, b: 59.5 },
];
const T = { bell: 2.9, stops: 5.1, curfew: 8.8, cover: 10.9, rake: 13.2, embers: 14.6, flame: 15.5, timber: 17.5, burns: 21.3,
  bolts: 23.3, fine: 27.2, gates: 29.8, shut: 30.3, in: 31.2, out: 32.8, found: 35.6, watch: 38.6, tun: 40.9, walkers: 44.8,
  stay: 47.1, dark: 49.0, ordinary: 51.3, title: 54.3 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];

// —— helpers ——
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const eob = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const flick = (t, s = 0) => .85 + .1 * Math.sin(t * 11 + s) + .05 * Math.sin(t * 23.7 + s * 3);
const C = {
  ink: '#1b1a24', sky0: '#2c3550', sky1: '#6b6a86', dusk: '#c98a6a', night0: '#0e1424', night1: '#1f2a44',
  wall: '#3a3d52', wall2: '#2c2f40', roof: '#23222f', ground: '#cdbb98', ground2: '#b5a37f', road: '#8f8270',
  win: '#f2b450', winHot: '#ffd98a', fire: '#ff8a2a', fire2: '#ffc04a', ember: '#d8431c', ash: '#5c5550',
  stone: '#8a8478', stone2: '#6e685e', wood: '#7a5230', wood2: '#5a3a20', red: '#a8312a', you: '#3f7a46', youD: '#2c5a33',
  watch: '#8c2a26', watchD: '#5e1a18', cream: '#f4ead2', gold: '#f1c35a',
};
function rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function poly(pts, c) { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
function circ(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function glow(x, y, r, col, a = 1) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
function vgrad(y0, y1, c0, c1) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr; }
function mixc(a, b, k) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }

// a faceless figure: round head, cloak, two legs. dir ±1, walk phase, opts: hood, lantern, arm ('up' | 'rake' | 'out')
function person(x, y, h, col, colD, o = {}) {
  const ph = o.walk == null ? 0 : Math.sin(o.walk * Math.PI * 2), d = o.dir ?? 1, hr = h * .13, sh = y - h * .74;
  g.save(); g.translate(x, y); g.scale(d, 1); g.translate(-x, -y);
  const lw = h * .09, ll = h * .26;
  rect(x - h * .1 + ph * h * .05, y - ll, lw, ll, colD); rect(x + h * .02 - ph * h * .05, y - ll, lw, ll, colD);
  poly([[x - h * .13, sh], [x + h * .13, sh], [x + h * .22, y - ll + 4], [x - h * .22, y - ll + 4]], col);
  if (o.belt) rect(x - h * .19, y - h * .42, h * .38, h * .035, o.belt);
  const hy = sh - hr * .9 + (o.walk == null ? 0 : Math.abs(ph) * -h * .012);
  if (o.hood) { poly([[x - hr * 1.25, hy + hr * .9], [x + hr * 1.25, hy + hr * .9], [x + hr * 1.1, hy - hr * .5], [x + hr * .2, hy - hr * 1.6], [x - hr * 1.1, hy - hr * .6]], col); circ(x + hr * .15, hy + hr * .15, hr * .78, '#d9a882'); }
  else circ(x, hy, hr, o.skin ?? '#d9a882');
  if (o.cap) poly([[x - hr, hy - hr * .3], [x + hr, hy - hr * .3], [x + hr * .6, hy - hr * 1.2], [x - hr * .6, hy - hr * 1.2]], o.cap);
  g.lineCap = 'round'; g.lineWidth = h * .07; g.strokeStyle = col;
  const ax = x + h * .08, ay = sh + h * .06;
  if (o.arm === 'up') { g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + h * .12, ay - h * .32); g.stroke(); }
  if (o.arm === 'out' || o.lantern) { g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + h * .24, ay + h * .1); g.stroke(); }
  if (o.arm === 'rake') { const k = o.rk ?? 0; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + h * (.2 + .06 * k), ay + h * .12); g.stroke(); g.strokeStyle = C.wood; g.lineWidth = h * .025; g.beginPath(); g.moveTo(ax + h * (.1 + .06 * k), ay - h * .02); g.lineTo(ax + h * (.5 + .1 * k), ay + h * .42); g.stroke(); rect(ax + h * (.44 + .1 * k), ay + h * .41, h * .16, h * .025, C.wood2); }
  g.restore();
  if (o.lantern) { const lx = x + d * h * .34, ly = sh + h * .2; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(lx, ly - h * .06); g.lineTo(lx, ly - h * .02); g.stroke(); rect(lx - h * .04, ly - h * .02, h * .08, h * .1, C.ink); rect(lx - h * .028, ly, h * .056, h * .065, C.winHot); }
}
// a row house (front view): body, roof, windows (lit 0..1), door
function house(x, y, w, h, o = {}) {
  const rh = o.rh ?? w * .42, col = o.col ?? C.wall, rc = o.roof ?? C.roof;
  rect(x, y - h, w, h, col);
  poly([[x - 14, y - h], [x + w + 14, y - h], [x + w / 2, y - h - rh]], rc);
  if (o.beams) { g.fillStyle = 'rgba(0,0,0,.22)'; for (let i = 1; i < 3; i++) g.fillRect(x + w * i / 3 - 4, y - h, 8, h); g.fillRect(x, y - h * .55, w, 8); }
  (o.wins ?? []).forEach(([wx, wy, lit], i) => { const ww = w * .2, wh = w * .26, X = x + w * wx - ww / 2, Y = y - h * wy - wh / 2;
    rect(X, Y, ww, wh, lit > .02 ? mixc('#1a1a22', C.win, lit) : '#15151d'); if (lit > .02) glow(X + ww / 2, Y + wh / 2, w * .5, 'rgba(242,180,80,.5)', lit * .6);
    rect(X + ww / 2 - 2, Y, 4, wh, col); rect(X, Y + wh / 2 - 2, ww, 4, col); });
  if (o.door != null) rect(x + w * o.door - w * .11, y - h * .42, w * .22, h * .42, C.wood2);
  if (o.chimney) rect(x + w * .7, y - h - rh * .9, w * .12, rh * .7, rc);
}
// flame: a stack of flat tongues
function flame(x, y, s, t, k = 1, seed = 0) {
  if (k <= .01) return;
  glow(x, y - s * .4, s * 2.2, 'rgba(255,150,60,.55)', k);
  for (let i = 0; i < 3; i++) {
    const c = [C.ember, C.fire, C.fire2][i], sc = s * k * (1 - i * .25), w = Math.sin(t * 9 + i * 2 + seed) * .12;
    poly([[x - sc * .5, y], [x + sc * .5, y], [x + sc * (.35 + w), y - sc * .7], [x + sc * w * 2, y - sc * (1.5 + .2 * Math.sin(t * 13 + i + seed))], [x - sc * (.35 - w), y - sc * .65]], c);
  }
}
// paper grain
const grain = document.createElement('canvas'); grain.width = 540; grain.height = 960;
{ const x = grain.getContext('2d'), id = x.createImageData(540, 960), r = rng(7); for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } x.putImageData(id, 0, 0); }
function paper(t) { g.save(); g.globalAlpha = .07; g.globalCompositeOperation = 'overlay'; const o = Math.floor(t * 12) % 4; g.drawImage(grain, -o * 20, -o * 13, W + 120, H + 120); g.restore(); }
function vignette(a = .55) { const gr = g.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .5, H * .78); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
// camera: zoom about a point, with a slow drift
function cam(z, cx = W / 2, cy = H / 2, dx = 0, dy = 0) { g.translate(W / 2 + dx, H / 2 + dy); g.scale(z, z); g.translate(-cx, -cy); }
function stars(t, a) { if (a <= 0) return; const r = rng(3); for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * H * .5, s = r() * 2.4 + .6; g.globalAlpha = a * (.5 + .5 * Math.sin(t * 2 + i)); rect(x, y, s, s, '#e8ecff'); } g.globalAlpha = 1; }
const GROUND_Y = 1400;

// —— city skyline (back) ——
const SKY = (() => { const r = rng(11), a = []; let x = -200; while (x < W + 200) { const w = 120 + r() * 90, h = 260 + r() * 260; a.push({ x, w, h, k: r(), chim: r() > .5 }); x += w - 8; } return a; })();
function skyline(y, lit, col = C.wall2, seed = 0) {
  SKY.forEach((b, i) => { const L = clamp(lit(i, b.k)); house(b.x, y, b.w, b.h, { col, roof: C.roof, rh: b.w * .45, chimney: b.chim, wins: [[.3, .6, L], [.7, .6, L * (b.k > .4 ? 1 : 0)], [.5, .28, L * (b.k > .7 ? 1 : 0)]] }); });
}
function tower(x, y, t, swing) {
  rect(x - 70, y - 760, 140, 760, '#2a2b3a'); poly([[x - 92, y - 760], [x + 92, y - 760], [x, y - 1020]], C.roof);
  rect(x - 46, y - 700, 92, 120, '#0e0e16');
  g.save(); g.translate(x, y - 690); g.rotate(swing); poly([[-30, 70], [30, 70], [20, 18], [0, 8], [-20, 18]], '#c9a14a'); circ(0, 74, 9, '#8a6a2a'); g.restore();
  rect(x - 4, y - 1100, 8, 90, C.ink); rect(x - 26, y - 1076, 52, 8, C.ink);
}
function rings(x, y, t, starts) { starts.forEach(b0 => { for (let i = 0; i < 3; i++) { const u = (t - b0 - i * .35) / 2.0; if (u <= 0 || u >= 1) continue; g.save(); g.globalAlpha = (1 - u) * .8; g.strokeStyle = C.gold; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 60 + u * 520, -Math.PI * .95, -Math.PI * .05); g.stroke(); g.restore(); } }); }

// —— scenes ——
function sceneOpen(t) {
  const k = ss(seg(t, 0, 7.6)), night = .35 + .5 * k;
  g.fillStyle = vgrad(0, GROUND_Y, mixc(C.sky0, C.night0, night), mixc(C.dusk, C.night1, night)); g.fillRect(0, 0, W, H);
  stars(t, night - .4);
  circ(780, 520, 46, mixc('#ffe2b0', '#e8ecff', night)); glow(780, 520, 220, 'rgba(255,220,170,.35)', 1);
  g.save(); cam(lerp(1.0, 1.18, k), W / 2, 1100, 0, lerp(0, 60, k));
  const sw = Math.sin(t * 2.86) * .5 * (1 - ss(seg(t, 6.6, 7.6))) * ss(seg(t, 2.4, 2.9));
  skyline(1260, (i, kk) => 1 - ss(seg(t, T.stops + kk * 2.2, T.stops + kk * 2.2 + .3)), '#353849');
  tower(300, 1300, t, sw); rings(300, 610, t, [T.bell, T.bell + 2.2, T.bell + 4.4]);
  // the near street: your house, the road
  rect(-200, GROUND_Y - 140, W + 400, 400, mixc('#6a6070', '#3a3a4c', night)); rect(-200, GROUND_Y + 60, W + 400, 600, mixc('#4e4858', '#2a2a38', night));
  house(560, GROUND_Y, 380, 520, { col: '#4a4658', beams: true, door: .3, rh: 170, chimney: true, wins: [[.72, .62, 1 - ss(seg(t, 6.2, 6.6))], [.5, .86, 0]] });
  house(-60, GROUND_Y, 360, 460, { col: '#3e4152', beams: true, rh: 150, wins: [[.5, .6, 1 - ss(seg(t, 5.6, 6.0))]] });
  person(660, GROUND_Y + 10, 230, C.you, C.youD, { hood: true, dir: -1 });
  g.restore();
}
function hearth(t, fireK, zoom, cx, cy) {
  g.fillStyle = vgrad(0, H, '#2a2228', '#141016'); g.fillRect(0, 0, W, H);
  g.save(); cam(zoom, cx, cy);
  // plaster wall + timber
  rect(-300, 0, W + 600, 1500, '#4a3f3e'); g.fillStyle = 'rgba(0,0,0,.25)'; [80, 520, 980].forEach(x => g.fillRect(x, 0, 30, 1500)); g.fillRect(-300, 360, W + 600, 30);
  // floor
  rect(-300, 1480, W + 600, 600, '#3a2a20'); for (let i = 0; i < 9; i++) rect(-300, 1520 + i * 60, W + 600, 4, 'rgba(0,0,0,.25)');
  // fireplace: stone hood and hearth
  poly([[220, 520], [860, 520], [960, 1060], [120, 1060]], C.stone2); rect(150, 1040, 780, 60, C.stone);
  rect(240, 1100, 600, 380, '#1b1414'); rect(200, 1460, 680, 50, C.stone);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) rect(170 + i * 128 + (j % 2) * 60, 580 + j * 150, 120, 8, 'rgba(0,0,0,.18)');
  // logs + ash
  const ashK = 1 - fireK;
  g.save(); g.translate(540, 1440); g.rotate(-.12); rect(-170, -30, 340, 52, C.wood2); g.restore(); g.save(); g.translate(540, 1430); g.rotate(.15); rect(-160, -30, 320, 48, C.wood); g.restore();
  const emb = (.5 + .5 * Math.sin(t * 2.3)) * ashK;
  for (let i = 0; i < 14; i++) circ(400 + i * 22 + hash(i) * 10, 1438 - hash(i, 2) * 26, 10 + hash(i, 3) * 8, mixc(C.ember, '#ff7a3a', emb * hash(i, 4)));
  if (ashK > 0) { g.globalAlpha = ss(ashK * 1.4); poly([[330, 1462], [750, 1462], [690, 1400], [600, 1372], [480, 1368], [390, 1396]], C.ash); g.globalAlpha = 1; for (let i = 0; i < 8; i++) circ(420 + i * 40, 1395 + hash(i, 9) * 30, 5, mixc(C.ember, '#ff9a4a', emb)); }
  flame(530, 1440, 200, t, fireK); flame(610, 1440, 140, t + .3, fireK, 2); flame(450, 1444, 130, t + .7, fireK, 4);
  glow(540, 1380, 900, 'rgba(255,140,60,.45)', .35 + .65 * fireK); glow(540, 1430, 320, 'rgba(255,70,20,.6)', ashK * (.6 + .3 * emb));
  g.restore();
}
function sceneWord(t) { hearth(t, 1, lerp(1.05, 1.15, seg(t, 7.6, 12.5)), 540, 1150); }
function sceneRake(t) {
  const fk = 1 - ss(seg(t, T.rake + .3, T.flame));
  hearth(t, fk, lerp(1.0, 1.06, seg(t, 12.5, 17.3)), 540, 1150);
  g.save(); cam(lerp(1.0, 1.06, seg(t, 12.5, 17.3)), 540, 1150);
  person(860, 1560, 520, C.you, C.youD, { hood: true, dir: -1, arm: 'rake', rk: t < T.flame + .3 ? Math.sin(t * 7) : 0 });
  g.restore();
}
function sceneBurn(t) {
  g.fillStyle = vgrad(0, H, C.night0, C.night1); g.fillRect(0, 0, W, H); stars(t, .8);
  const k = seg(t, 18.0, 21.6);
  g.save(); cam(lerp(1.0, .92, seg(t, 17.3, 22.4)), 540, 1100);
  const xs = [-80, 180, 430, 690, 950], hs = [520, 600, 540, 620, 560];
  xs.forEach((x, i) => {
    const on = ss(seg(k, i / 5, i / 5 + .2));
    house(x, 1400, 250, hs[i], { col: mixc('#3e4152', '#5a3a2e', on), beams: true, rh: 110, wins: [[.5, .55, on]] });
    if (on > 0) { flame(x + 125, 1400 - hs[i] - 40, 150 * on, t + i, 1, i); flame(x + 60, 1400 - hs[i] * .4, 90 * on, t + i * 2, 1, i + 3); }
  });
  rect(-200, 1400, W + 400, 600, '#2a2422');
  const sm = rng(5); for (let i = 0; i < 26; i++) { const u = (t * .25 + sm()) % 1, x = sm() * W; g.globalAlpha = .35 * k * (1 - u); circ(x, 900 - u * 700, 40 + u * 90, '#3a3036'); } g.globalAlpha = 1;
  g.restore();
  g.save(); g.globalAlpha = .5 * k; g.fillStyle = 'rgba(255,110,40,.35)'; g.fillRect(0, 0, W, H); g.restore();
}
function sceneTavern(t) {
  g.fillStyle = vgrad(0, H, C.night0, C.night1); g.fillRect(0, 0, W, H); stars(t, .6);
  const bolt = ss(seg(t, T.bolts - .5, T.bolts)), on = 1 - ss(seg(t, T.bolts + .4, T.bolts + 1.4));
  const shake = t > T.bolts && t < T.bolts + .25 ? Math.sin(t * 90) * 8 : 0;
  g.save(); cam(lerp(1.0, 1.1, seg(t, 22.4, 29)), 540, 1150, shake, 0);
  rect(-200, 1460, W + 400, 600, '#3a3a4c');
  house(60, 1460, 960, 900, { col: '#4c4252', beams: true, rh: 300, wins: [[.18, .62, on], [.82, .62, on], [.3, .88, 0], [.7, .88, 0]] });
  // doorway with light, door swinging shut
  rect(400, 1060, 280, 400, mixc('#1a1416', '#ffb862', on)); if (on > .02) glow(540, 1300, 520, 'rgba(255,180,90,.5)', on * .7);
  const dw = 280 * (1 - bolt * 1);
  rect(400 + 280 - Math.max(16, 280 - dw), 1060, Math.max(16, 280 - dw), 400, C.wood2); if (bolt > .95) { rect(400, 1060, 280, 400, C.wood2); rect(410, 1240, 260, 18, '#2a1a10'); }
  // sign: a tankard on a board
  rect(700, 760, 220, 12, C.ink); rect(905, 760, 12, 40, C.ink);
  g.save(); g.translate(810, 772); g.rotate(Math.sin(t * 1.3) * .05); rect(-80, 0, 160, 170, C.wood); rect(-40, 40, 70, 90, '#c9a14a'); g.lineWidth = 12; g.strokeStyle = '#c9a14a'; g.beginPath(); g.arc(40, 85, 26, -1.2, 1.2); g.stroke(); rect(-46, 34, 82, 16, C.cream); g.restore();
  // a drinker leaves, the keeper closes up
  const u = seg(t, 22.4, 24.6); if (u < 1) person(lerp(560, 120, u), 1480, 330, '#8a5a2a', '#5a3a1e', { walk: t * 1.6, dir: -1 });
  if (t < T.bolts + .3) person(560, 1460, 340, '#6a5a7a', '#463a54', { cap: '#e8e0d0', arm: 'out' });
  g.restore();
}
function sceneGates(t) {
  g.fillStyle = vgrad(0, H, C.night0, '#2a3456'); g.fillRect(0, 0, W, H); stars(t, 1);
  circ(820, 380, 50, '#e8ecff'); glow(820, 380, 260, 'rgba(220,230,255,.3)', 1);
  const k = ss(seg(t, T.gates - .4, T.shut + .7)), thud = t > T.shut + .7 && t < T.shut + .95 ? Math.sin(t * 90) * 10 : 0;
  g.save(); cam(lerp(1.0, 1.08, seg(t, 29, 34.8)), 540, 1150, thud);
  rect(-200, 1500, W + 400, 600, '#34364a');
  // the wall and two towers
  rect(-200, 820, W + 400, 680, '#5a5666'); for (let i = 0; i < 14; i++) rect(-200 + i * 100, 780, 60, 50, '#5a5666');
  for (const x of [100, 760]) { rect(x, 560, 220, 940, '#4e4a5a'); for (let i = 0; i < 3; i++) rect(x + i * 80, 520, 50, 50, '#4e4a5a'); rect(x + 90, 700, 40, 90, '#15151d'); }
  // arch opening: the road outside, darker
  g.fillStyle = '#1c2236'; g.beginPath(); g.moveTo(320, 1500); g.lineTo(320, 1060); g.arc(540, 1060, 220, Math.PI, 0); g.lineTo(760, 1500); g.closePath(); g.fill();
  // doors closing
  g.save(); g.beginPath(); g.moveTo(320, 1500); g.lineTo(320, 1060); g.arc(540, 1060, 220, Math.PI, 0); g.lineTo(760, 1500); g.closePath(); g.clip();
  const dw = 220 * k; rect(320, 840, dw, 660, C.wood2); rect(760 - dw, 840, dw, 660, C.wood2);
  g.fillStyle = 'rgba(0,0,0,.3)'; for (let i = 0; i < 6; i++) { g.fillRect(320 + dw - 6 - i * 40, 840, 4, 660); g.fillRect(760 - dw + 2 + i * 40, 840, 4, 660); }
  rect(320, 1150, dw, 20, '#2a1a10'); rect(760 - dw, 1150, dw, 20, '#2a1a10');
  g.restore();
  // torches
  for (const x of [290, 790]) { flame(x, 1000, 50, t, 1, x); }
  person(lerp(250, 300, seg(t, 29, 30)), 1520, 300, '#4a5a7a', '#33405a', { arm: 'up', dir: 1 });
  g.restore();
}
function sceneWatch(t) {
  g.fillStyle = vgrad(0, H, '#0a0f1c', '#18213a'); g.fillRect(0, 0, W, H); stars(t, 1);
  const u = ss(seg(t, 34.9, 38.4)), lx = lerp(1300, 700, u);
  g.save(); cam(lerp(1.0, 1.12, seg(t, 34.8, 40)), 540, 1250);
  SKY.slice(0, 9).forEach((b, i) => house(-80 + i * 140, 1200, 150, 380 + (i % 3) * 60, { col: '#252a3c', rh: 70, wins: [[.5, .55, 0]] }));
  rect(-200, 1200, W + 400, 800, '#2a3044'); for (let i = 0; i < 40; i++) rect(hash(i, 1) * W * 1.2 - 100, 1240 + hash(i, 2) * 600, 70, 14, 'rgba(0,0,0,.25)');
  // lantern light on the road
  glow(lx - 60, 1420, 620, 'rgba(255,190,100,.55)', .9);
  person(380, 1520, 300, C.you, C.youD, { hood: true, dir: 1 });
  const step = u < 1 ? t * 1.8 : null;
  person(lx, 1500, 420, C.watch, C.watchD, { walk: step, dir: -1, lantern: true, hood: true, belt: '#2a1a10' });
  person(lx + 190, 1470, 400, C.watchD, '#3a1210', { walk: step == null ? null : step + .5, dir: -1, hood: true, arm: t > T.watch ? 'out' : null });
  g.restore();
}
function sceneTun(t) {
  g.fillStyle = vgrad(0, H, '#0a0f1c', '#1c2440'); g.fillRect(0, 0, W, H); stars(t, 1);
  g.save(); cam(lerp(1.08, 1.0, seg(t, 40, 46.4)), 540, 1150);
  rect(-200, 1460, W + 400, 600, '#2a3044');
  // the Tun: a round, barrel-shaped lock-up on Cornhill
  const cx = 540, by = 1460;
  g.fillStyle = '#6e4626'; g.beginPath(); g.moveTo(cx - 250, by); g.bezierCurveTo(cx - 330, by - 260, cx - 330, by - 500, cx - 250, by - 720); g.lineTo(cx + 250, by - 720); g.bezierCurveTo(cx + 330, by - 500, cx + 330, by - 260, cx + 250, by); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 1; i < 8; i++) g.fillRect(cx - 300 + i * 75, by - 720, 6, 720);
  for (const y of [by - 110, by - 360, by - 610]) { g.fillStyle = '#2a1a10'; g.fillRect(cx - 312, y, 624, 26); }
  poly([[cx - 290, by - 720], [cx + 290, by - 720], [cx, by - 900]], '#3a2020');
  rect(cx - 70, by - 300, 140, 300, '#120c0a'); for (let i = 0; i < 4; i++) rect(cx - 56 + i * 36, by - 300, 10, 300, '#8a8e96');
  // a face behind the bars, a hand on them
  const pk = ss(seg(t, 41.5, 42.5)); if (pk > 0) { g.globalAlpha = pk; circ(cx + 6, by - 210, 28, '#c79a78'); g.globalAlpha = 1; for (let i = 0; i < 4; i++) rect(cx - 56 + i * 36, by - 300, 10, 300, '#8a8e96'); }
  glow(cx + 360, by - 140, 380, 'rgba(255,190,100,.4)', .8);
  person(cx + 400, by + 20, 400, C.watch, C.watchD, { lantern: true, hood: true, dir: -1, belt: '#2a1a10' });
  g.restore();
}
function interior(t, zoom, cy) {
  g.fillStyle = '#0c0a0e'; g.fillRect(0, 0, W, H);
  g.save(); cam(zoom, 540, cy);
  rect(-300, 300, W + 600, 1300, '#241e24'); g.fillStyle = 'rgba(0,0,0,.3)'; [100, 560, 990].forEach(x => g.fillRect(x, 300, 30, 1300));
  // window with the moon
  rect(640, 520, 260, 320, '#1c2848'); circ(800, 610, 34, '#e8ecff'); rect(766, 520, 8, 320, '#241e24'); rect(640, 676, 260, 8, '#241e24');
  glow(770, 680, 360, 'rgba(160,180,255,.25)', 1);
  rect(-300, 1560, W + 600, 600, '#1e1612');
  // the raked-over hearth: a low red glow
  rect(60, 1240, 420, 330, '#141010'); poly([[40, 1000], [500, 1000], [560, 1240], [-20, 1240]], '#3a3434');
  const emb = .5 + .5 * Math.sin(t * 2.1);
  poly([[110, 1560], [430, 1560], [380, 1500], [270, 1476], [160, 1500]], C.ash);
  for (let i = 0; i < 8; i++) circ(170 + i * 34, 1500 + hash(i, 5) * 30, 6, mixc(C.ember, '#ff9a4a', emb * hash(i)));
  glow(270, 1520, 520, 'rgba(255,70,20,.55)', .55 + .25 * emb);
  // you, sitting on a stool, and a sleeping master
  rect(560, 1440, 150, 120, C.wood2);
  person(635, 1470, 300, C.you, C.youD, { hood: true, dir: -1 });
  g.restore();
}
function sceneStay(t) { interior(t, lerp(1.1, 1.18, seg(t, 46.4, 50)), 1300); }
function sceneEnd(t) {
  const k = ss(seg(t, 50.0, 55.0));
  g.fillStyle = vgrad(0, H, '#060a16', '#18213a'); g.fillRect(0, 0, W, H); stars(t, 1);
  circ(800, 420, 50, '#e8ecff'); glow(800, 420, 280, 'rgba(220,230,255,.3)', 1);
  g.save(); cam(lerp(1.5, 1.0, k), 700, 1150);
  tower(170, 1260, t, 0);
  skyline(1260, () => 0, '#232738');
  rect(-200, 1400, W + 400, 600, '#1a1e2c');
  house(560, 1400, 380, 520, { col: '#2e2c3a', beams: true, door: .3, rh: 170, chimney: true, wins: [[.72, .62, .15 + .05 * Math.sin(t * 2)], [.5, .86, 0]] });
  // smoke from your chimney: the fire is covered, not out
  for (let i = 0; i < 8; i++) { const u = (t * .12 + i / 8) % 1; g.globalAlpha = .25 * (1 - u); circ(840 + Math.sin(u * 5 + i) * 30, 650 - u * 500, 26 + u * 60, '#56607a'); } g.globalAlpha = 1;
  g.restore();
}
const SCENES = { open: sceneOpen, word: sceneWord, rake: sceneRake, burn: sceneBurn, tavern: sceneTavern, gates: sceneGates, watch: sceneWatch, tun: sceneTun, stay: sceneStay, end: sceneEnd };

// —— text ——
let WORDS = [], SUBS = [];
const F = { cap: n => `700 ${n}px "Libre Baskerville"`, cin: n => `700 ${n}px Cinzel`, cin5: n => `500 ${n}px Cinzel`, it: n => `italic 500 ${n}px "Cormorant Garamond"` };
function strokeText(s, x, y, fill, sw = 12) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = '#0b0a10'; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y); }
// big captions: a phrase of a few words, the word being spoken in gold
const CHUNKS = (() => [])();
function buildChunks() {
  const out = []; let cur = [];
  WORDS.forEach((w, i) => { cur.push({ w: w[0].replace(/["“”]/g, ''), a: w[1], b: w[2] }); const end = /[.,!?;:]$/.test(w[0].replace(/["“”]/g, '')) || cur.length >= 4 || w[3]; if (end || i === WORDS.length - 1) { out.push(cur); cur = []; } });
  return out.map((c, i) => ({ words: c, a: c[0].a - .05, b: Math.min(c[c.length - 1].b + .35, out[i + 1] ? out[i + 1][0].a - .05 : 99) }));
}
function captions(t) {
  const ch = CHUNKS.find(c => t >= c.a && t < c.b); if (!ch) return;
  g.save(); g.font = F.cap(70); g.textBaseline = 'middle'; g.textAlign = 'left';
  const txt = ch.words.map(w => w.w.toLowerCase());
  const sp = g.measureText(' ').width, ws = txt.map(s => g.measureText(s).width);
  // wrap into lines of ≤ 900 px
  const lines = [[]]; let lw = 0; ws.forEach((w, i) => { if (lw + w > 900 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(i); lw += w + sp; });
  const pop = 1 + .06 * (1 - ss(seg(t, ch.a, ch.a + .15)));
  lines.forEach((L, li) => {
    const tot = L.reduce((s, i) => s + ws[i], 0) + sp * (L.length - 1); let x = W / 2 - tot / 2; const y = 1560 + (li - (lines.length - 1) / 2) * 92;
    L.forEach(i => { const w = ch.words[i], on = t >= w.a - .03; g.save(); g.translate(x + ws[i] / 2, y); g.scale(pop, pop); strokeText(txt[i], -ws[i] / 2, 0, on && t < w.b + .25 ? C.gold : '#ffffff', 14); g.restore(); x += ws[i] + sp; });
  });
  g.restore();
}
// headline: a hook line at the top, uppercase, white + gold, with a rule under it
function headline(t, a, b, l1, l2, y = 300) {
  const k = ss(seg(t, a, a + .3)) * (1 - ss(seg(t, b - .3, b))); if (k <= 0) return;
  g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; const dy = (1 - eob(seg(t, a, a + .4))) * 30;
  g.font = F.cap(78); strokeText(l1, W / 2, y + dy, '#ffffff', 14);
  if (l2) { g.font = F.cap(78); strokeText(l2, W / 2, y + 96 + dy, C.gold, 14); }
  const rw = 420 * ss(seg(t, a + .1, a + .6)); rect(W / 2 - rw, y - 62 + dy, rw * 2, 5, C.gold); if (l2) rect(W / 2 - rw, y + 152 + dy, rw * 2, 5, C.gold);
  g.restore();
}
function stamp(t, at, text, x, y, col = '#d8402e', rot = -.12, size = 96) {
  const k = seg(t, at, at + .25); if (k <= 0) return;
  g.save(); g.translate(x, y); g.rotate(rot); const s = lerp(1.8, 1, eob(k)); g.scale(s, s); g.globalAlpha = Math.min(1, k * 3);
  g.font = F.cin(size); g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(text).width + 60;
  g.lineWidth = 10; g.strokeStyle = col; g.strokeRect(-w / 2, -size * .75, w, size * 1.5); g.fillStyle = col; g.fillText(text, 0, 4);
  g.restore();
}
function label(t, at, text, x, y, size = 46) { const k = ss(seg(t, at, at + .3)); if (k <= 0) return; g.save(); g.globalAlpha = k; g.font = F.cin(size); g.textAlign = 'center'; g.textBaseline = 'middle'; strokeText(text, x, y + (1 - k) * 16, C.cream, 10); g.restore(); }
function title(t) {
  const a = ss(seg(t, T.title, T.title + 1.0)), out = 1 - ss(seg(t, DUR - .9, DUR - .3)); if (a * out <= 0) return;
  g.save(); g.globalAlpha = a * out; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = F.cap(64); strokeText('THE', W / 2, 330, '#ffffff', 14); g.font = F.cap(150); strokeText('CURFEW', W / 2, 460, C.gold, 18);
  rect(W / 2 - 300, 560, 600, 5, C.gold);
  const b = ss(seg(t, T.title + .8, T.title + 1.6)); g.globalAlpha = b * out; g.font = F.it(56); strokeText('Ordinary Lives · London, c. 1290', W / 2, 630, C.cream, 8);
  g.font = F.cin5(30); strokeText('ONE ORDINARY LIFE AT A TIME', W / 2, 700, C.gold, 7);
  g.restore();
}
function overlay(t) {
  headline(t, .5, 4.6, 'WHEN THIS BELL', 'STOPS…');
  headline(t, 4.8, 7.4, 'THE STREET IS', 'NOT YOURS');
  if (t > 7.6 && t < 12.5) { const k = ss(seg(t, T.curfew - .3, T.curfew)) * (1 - ss(seg(t, 12.2, 12.5))); g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F.cap(150); strokeText('CURFEW', W / 2, 330, C.gold, 18);
    const k2 = ss(seg(t, T.cover - 1.4, T.cover - .9)); g.globalAlpha = k * k2; g.font = F.it(64); strokeText('from couvre-feu', W / 2, 470, C.cream, 10); const k3 = ss(seg(t, T.cover - .2, T.cover + .2)); g.globalAlpha = k * k3; g.font = F.cap(72); strokeText('“COVER THE FIRE”', W / 2, 580, '#ffffff', 14); g.restore(); }
  headline(t, T.timber - .2, 22.2, 'A CITY', 'OF TIMBER');
  if (t > 22.4 && t < 29) stamp(t, T.fine, '½ MARK FINE', W / 2, 420, '#d8402e', -.1, 84);
  if (t > 29 && t < 34.8) { stamp(t, T.in, 'IN ✕', 300, 380, '#d8402e', -.12, 90); stamp(t, T.out, 'OUT ✕', 770, 380, '#d8402e', .1, 90); }
  headline(t, 35.0, 39.9, 'NO GOOD', 'REASON?');
  if (t > 40 && t < 46.4) { const k = ss(seg(t, T.tun - .2, T.tun + .2)) * (1 - ss(seg(t, 46.1, 46.4))); g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F.cin5(40); strokeText('PRISON ON CORNHILL', W / 2, 250, C.cream, 9); g.font = F.cap(130); strokeText('THE TUN', W / 2, 370, C.gold, 18); g.restore(); stamp(t, T.walkers - .1, 'NIGHT WALKERS', W / 2, 560, '#d8402e', -.06, 70); }
  title(t);
  if (t < 54.2) captions(t);
}
const CUTS = SHOTS.slice(1).map(s => s.a);
function dips(t) {
  let a = 1 - ss(seg(t, 0, .4));
  for (const c of CUTS) { if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05)));
  if (a > 0) rect(0, 0, W, H, `rgba(0,0,0,${a})`);
}

await Promise.all(['700 40px "Libre Baskerville"', '700 40px Cinzel', '500 40px Cinzel', 'italic 500 40px "Cormorant Garamond"'].map(f => document.fonts.load(f)));
WORDS = await (await fetch('words.json')).json();
CHUNKS.push(...buildChunks());
window.DUR = DUR;
window.render = t => {
  const s = shotAt(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  SCENES[s.id](t);
  vignette(.5); paper(t);
  overlay(t); dips(t);
};
window.READY = true;
