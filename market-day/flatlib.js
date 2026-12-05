// Flat 2D toolkit for Ordinary Lives Shorts (the channel's look). Shared by every flat project; copy it with the project.
export const cv = document.getElementById('c'), W = cv.width, H = cv.height, g = cv.getContext('2d');
// —— helpers ——
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const eob = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
export function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export const hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
export const flick = (t, s = 0) => .85 + .1 * Math.sin(t * 11 + s) + .05 * Math.sin(t * 23.7 + s * 3);
export const C = {
  ink: '#1b1a24', sky0: '#2c3550', sky1: '#6b6a86', dusk: '#c98a6a', night0: '#0e1424', night1: '#1f2a44',
  wall: '#3a3d52', wall2: '#2c2f40', roof: '#23222f', ground: '#cdbb98', ground2: '#b5a37f', road: '#8f8270',
  win: '#f2b450', winHot: '#ffd98a', fire: '#ff8a2a', fire2: '#ffc04a', ember: '#d8431c', ash: '#5c5550',
  stone: '#8a8478', stone2: '#6e685e', wood: '#7a5230', wood2: '#5a3a20', red: '#a8312a', you: '#3f7a46', youD: '#2c5a33',
  watch: '#8c2a26', watchD: '#5e1a18', cream: '#f4ead2', gold: '#f1c35a',
};
export function rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
export function poly(pts, c) { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
export function circ(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
export function glow(x, y, r, col, a = 1) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
export function vgrad(y0, y1, c0, c1) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr; }
export function mixc(a, b, k) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }

// a faceless figure: round head, cloak, two legs. dir ±1, walk phase, opts: hood, lantern, arm ('up' | 'rake' | 'out')
export function person(x, y, h, col, colD, o = {}) {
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
export function house(x, y, w, h, o = {}) {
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
export function flame(x, y, s, t, k = 1, seed = 0) {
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
export function paper(t) { g.save(); g.globalAlpha = .07; g.globalCompositeOperation = 'overlay'; const o = Math.floor(t * 12) % 4; g.drawImage(grain, -o * 20, -o * 13, W + 120, H + 120); g.restore(); }
export function vignette(a = .55) { const gr = g.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .5, H * .78); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
// camera: zoom about a point, with a slow drift
export function cam(z, cx = W / 2, cy = H / 2, dx = 0, dy = 0) { g.translate(W / 2 + dx, H / 2 + dy); g.scale(z, z); g.translate(-cx, -cy); }
export function stars(t, a) { if (a <= 0) return; const r = rng(3); for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * H * .5, s = r() * 2.4 + .6; g.globalAlpha = a * (.5 + .5 * Math.sin(t * 2 + i)); rect(x, y, s, s, '#e8ecff'); } g.globalAlpha = 1; }
export const GROUND_Y = 1400;

// —— city skyline (back) ——
export const SKY = (() => { const r = rng(11), a = []; let x = -200; while (x < W + 200) { const w = 120 + r() * 90, h = 260 + r() * 260; a.push({ x, w, h, k: r(), chim: r() > .5 }); x += w - 8; } return a; })();
export function skyline(y, lit, col = C.wall2, seed = 0) {
  SKY.forEach((b, i) => { const L = clamp(lit(i, b.k)); house(b.x, y, b.w, b.h, { col, roof: C.roof, rh: b.w * .45, chimney: b.chim, wins: [[.3, .6, L], [.7, .6, L * (b.k > .4 ? 1 : 0)], [.5, .28, L * (b.k > .7 ? 1 : 0)]] }); });
}
export function tower(x, y, t, swing) {
  rect(x - 70, y - 760, 140, 760, '#2a2b3a'); poly([[x - 92, y - 760], [x + 92, y - 760], [x, y - 1020]], C.roof);
  rect(x - 46, y - 700, 92, 120, '#0e0e16');
  g.save(); g.translate(x, y - 690); g.rotate(swing); poly([[-30, 70], [30, 70], [20, 18], [0, 8], [-20, 18]], '#c9a14a'); circ(0, 74, 9, '#8a6a2a'); g.restore();
  rect(x - 4, y - 1100, 8, 90, C.ink); rect(x - 26, y - 1076, 52, 8, C.ink);
}
export function rings(x, y, t, starts) { starts.forEach(b0 => { for (let i = 0; i < 3; i++) { const u = (t - b0 - i * .35) / 2.0; if (u <= 0 || u >= 1) continue; g.save(); g.globalAlpha = (1 - u) * .8; g.strokeStyle = C.gold; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 60 + u * 520, -Math.PI * .95, -Math.PI * .05); g.stroke(); g.restore(); } }); }

// —— text ——
const WORDS = [];
export const F = { cap: n => `700 ${n}px "Libre Baskerville"`, cin: n => `700 ${n}px Cinzel`, cin5: n => `500 ${n}px Cinzel`, it: n => `italic 500 ${n}px "Cormorant Garamond"` };
export function strokeText(s, x, y, fill, sw = 12) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = '#0b0a10'; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y); }
// big captions: a phrase of a few words, the word being spoken in gold
const CHUNKS = [];
export function buildChunks() {
  const out = []; let cur = [];
  WORDS.forEach((w, i) => { cur.push({ w: w[0].replace(/["“”]/g, ''), a: w[1], b: w[2] }); const end = /[.,!?;:]$/.test(w[0].replace(/["“”]/g, '')) || cur.length >= 4 || w[3]; if (end || i === WORDS.length - 1) { out.push(cur); cur = []; } });
  return out.map((c, i) => ({ words: c, a: c[0].a - .05, b: Math.min(c[c.length - 1].b + .35, out[i + 1] ? out[i + 1][0].a - .05 : 99) }));
}
export function captions(t) {
  const ch = CHUNKS.find(c => t >= c.a && t < c.b); if (!ch) return;
  g.save(); g.font = F.cap(H > W ? 70 : 62); g.textBaseline = 'middle'; g.textAlign = 'left';
  const txt = ch.words.map(w => w.w.toLowerCase());
  const sp = g.measureText(' ').width, ws = txt.map(s => g.measureText(s).width);
  // wrap into lines of ≤ 900 px
  const lines = [[]]; let lw = 0; ws.forEach((w, i) => { if (lw + w > (W > H ? 1500 : 900) && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(i); lw += w + sp; });
  const pop = 1 + .06 * (1 - ss(seg(t, ch.a, ch.a + .15)));
  lines.forEach((L, li) => {
    const tot = L.reduce((s, i) => s + ws[i], 0) + sp * (L.length - 1); let x = W / 2 - tot / 2; const y = (H > W ? 1560 : 935) + (li - (lines.length - 1) / 2) * (H > W ? 92 : 80);
    L.forEach(i => { const w = ch.words[i], on = t >= w.a - .03; g.save(); g.translate(x + ws[i] / 2, y); g.scale(pop, pop); strokeText(txt[i], -ws[i] / 2, 0, on && t < w.b + .25 ? C.gold : '#ffffff', 14); g.restore(); x += ws[i] + sp; });
  });
  g.restore();
}
// headline: a hook line at the top, uppercase, white + gold, with a rule under it
export function headline(t, a, b, l1, l2, y = H > W ? 300 : 120) {
  const k = ss(seg(t, a, a + .3)) * (1 - ss(seg(t, b - .3, b))); if (k <= 0) return;
  g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle'; const dy = (1 - eob(seg(t, a, a + .4))) * 30;
  g.font = F.cap(78); strokeText(l1, W / 2, y + dy, '#ffffff', 14);
  if (l2) { g.font = F.cap(78); strokeText(l2, W / 2, y + 96 + dy, C.gold, 14); }
  const rw = 420 * ss(seg(t, a + .1, a + .6)); rect(W / 2 - rw, y - 62 + dy, rw * 2, 5, C.gold); if (l2) rect(W / 2 - rw, y + 152 + dy, rw * 2, 5, C.gold);
  g.restore();
}
export function stamp(t, at, text, x, y, col = '#d8402e', rot = -.12, size = 96) {
  const k = seg(t, at, at + .25); if (k <= 0) return;
  g.save(); g.translate(x, y); g.rotate(rot); const s = lerp(1.8, 1, eob(k)); g.scale(s, s); g.globalAlpha = Math.min(1, k * 3);
  g.font = F.cin(size); g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(text).width + 60;
  g.lineWidth = 10; g.strokeStyle = col; g.strokeRect(-w / 2, -size * .75, w, size * 1.5); g.fillStyle = col; g.fillText(text, 0, 4);
  g.restore();
}
export function label(t, at, text, x, y, size = 46) { const k = ss(seg(t, at, at + .3)); if (k <= 0) return; g.save(); g.globalAlpha = k; g.font = F.cin(size); g.textAlign = 'center'; g.textBaseline = 'middle'; strokeText(text, x, y + (1 - k) * 16, C.cream, 10); g.restore(); }
// title card: small line, big gold word, subtitle and channel line
export function title(t, at, dur, l1, big, sub, bigSize = 150) {
  const a = ss(seg(t, at, at + 1.0)), out = 1 - ss(seg(t, dur - .9, dur - .3)); if (a * out <= 0) return;
  g.save(); g.globalAlpha = a * out; g.textAlign = 'center'; g.textBaseline = 'middle';
  const oy = H > W ? 0 : -60;
  if (l1) { g.font = F.cap(64); strokeText(l1, W / 2, 330 + oy, '#ffffff', 14); }
  g.font = F.cap(bigSize); strokeText(big, W / 2, 460 + oy, C.gold, 18);
  rect(W / 2 - 300, 560 + oy, 600, 5, C.gold);
  const b = ss(seg(t, at + .8, at + 1.6)); g.globalAlpha = b * out; g.font = F.it(56); strokeText(sub, W / 2, 630 + oy, C.cream, 8);
  g.font = F.cin5(30); strokeText('ONE ORDINARY LIFE AT A TIME', W / 2, 700 + oy, C.gold, 7);
  g.restore();
}
export function dips(t, cuts, dur) {
  let a = 1 - ss(seg(t, 0, .4));
  for (const c of cuts) { if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, dur - .5, dur - .05)));
  if (a > 0) rect(0, 0, W, H, `rgba(0,0,0,${a})`);
}
// boot: fonts, words → captions, then window.render
export async function boot({ DUR, SHOTS, SCENES, overlay, capEnd = 999 }) {
  await Promise.all(['700 40px "Libre Baskerville"', '700 40px Cinzel', '500 40px Cinzel', 'italic 500 40px "Cormorant Garamond"'].map(f => document.fonts.load(f)));
  WORDS.push(...await (await fetch('words.json')).json());
  CHUNKS.push(...buildChunks());
  const cuts = SHOTS.slice(1).map(s => s.a), shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  window.DUR = DUR;
  window.render = t => {
    const s = shotAt(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    SCENES[s.id](t, s);
    vignette(.5); paper(t);
    overlay(t, s); if (t < capEnd) captions(t); dips(t, cuts, DUR);
  };
  window.READY = true;
}
// text only (for 3D projects that draw the picture themselves): fonts, words → caption chunks
export async function prepText() {
  await Promise.all(['700 40px "Libre Baskerville"', '700 40px Cinzel', '500 40px Cinzel', 'italic 500 40px "Cormorant Garamond"'].map(f => document.fonts.load(f)));
  WORDS.push(...await (await fetch('words.json')).json());
  CHUNKS.push(...buildChunks());
}
