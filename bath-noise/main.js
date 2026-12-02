// Above the Baths — Ordinary Lives Short, flat 2D (flatlib.js). Seneca, Letters 56: living over a bathhouse.
import { W, H, g, clamp, seg, ss, lerp, eob, hash, C, rect, poly, circ, glow, vgrad, mixc, person, cam, headline, stamp, label, title, boot, strokeText, F } from './flatlib.js';
const DUR = 59.5;
const SHOTS = [
  { id: 'open', a: 0, b: 7.4 }, { id: 'seneca', a: 7.4, b: 13.8 }, { id: 'weights', a: 13.8, b: 18.9 }, { id: 'massage', a: 18.9, b: 23.4 },
  { id: 'singer', a: 23.4, b: 29.0 }, { id: 'splash', a: 29.0, b: 32.9 }, { id: 'plucker', a: 32.9, b: 39.3 }, { id: 'sellers', a: 39.3, b: 46.4 }, { id: 'end', a: 46.4, b: DUR },
];
const T = { loud: 6.6, seneca: 9.5, wrote: 12.3, lead: 15.0, hisses: 17.9, massage: 20.1, slap: 21.1, voice: 26.4, singing: 27.2, splash: 31.8, plucker: 34.1, shriek: 38.4,
  drinks: 41.0, sausages: 42.0, pastries: 43.2, used: 48.1, title: 55.9 };
const SKIN = '#d9a882', SKIND = '#b88866', WATER = '#5a9ac8';

// the building in cross-section: your room on top, the bathhouse below
function building(t, shake = 0) {
  g.fillStyle = vgrad(0, H, '#8fb4d8', '#efe2c8'); g.fillRect(0, 0, W, H);
  rect(-100, 300, W + 200, 1500, '#c8a070');
  // your room (upper floor)
  rect(60, 360, 960, 420, '#e8d4b0'); rect(60, 760, 960, 40, '#7a5230');
  rect(140, 640, 300, 60, '#8a5a3a'); rect(140, 610, 120, 40, '#efe6d0'); rect(800, 450, 140, 180, '#6a8ab8');
  // the bathhouse (ground floor): columns and a pool
  rect(60, 800, 960, 760, '#d8c8a8'); for (const x of [120, 400, 680, 960]) rect(x - 22, 800, 44, 760, '#efe2c8');
  rect(60, 1380, 960, 180, '#bfa888'); g.fillStyle = WATER; g.fillRect(140, 1400, 800, 120); g.fillStyle = '#8ac0e8'; for (let i = 0; i < 6; i++) g.fillRect(160 + ((i * 140 + t * 60) % 760), 1420 + (i % 2) * 40, 80, 6);
  rect(-100, 1560, W + 200, 600, '#a89070');
}
// sound burst: a jagged comic star with a word, rising from (x, y)
function burst(t, at, word, x, y, col = '#ffffff', size = 64) {
  const k = seg(t, at - .1, at + .3); if (k <= 0) return; const s = eob(k), wob = 1 + .05 * Math.sin(t * 20);
  g.save(); g.translate(x, y); g.scale(s * wob, s * wob); g.rotate(-.08);
  g.font = F.cap(size); const w = g.measureText(word).width / 2 + 50, h = size * 1.1;
  g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = i % 2 ? 1 : 1.25; g.lineTo(Math.cos(a) * w * r, Math.sin(a) * h * r); } g.closePath(); g.fillStyle = '#ffe14a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1b1a24'; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; strokeText(word, 0, 4, '#d8402e', 10); g.restore();
}
function bather(x, y, h, o = {}) { person(x, y, h, SKIN, SKIND, { belt: '#efe6d0', ...o }); }
function you(t, x = 230, y = 640, cover = 0) { // you, lying in bed; a pillow over your head at the end
  rect(x - 70, y - 40, 260, 40, '#5a7a4a'); circ(x - 60, y - 40, 34, SKIN); if (cover > 0) { g.globalAlpha = cover; rect(x - 110, y - 90, 100, 60, '#efe6d0'); g.globalAlpha = 1; }
}
function sceneOpen(t) {
  building(t); g.save(); cam(lerp(.9, 1.0, seg(t, 0, 7.4)), 540, 960);
  you(t); for (let i = 0; i < 4; i++) bather(250 + i * 180, 1380, 320, { dir: i % 2 ? -1 : 1 });
  g.restore();
  if (t > T.loud - .3) burst(t, T.loud, 'LOUD!', 700, 560, '#fff', 70);
}
function sceneSeneca(t) {
  building(t); g.save(); cam(1.0, 540, 960); you(t); g.restore();
  const k = ss(seg(t, T.seneca - .3, T.seneca + .2)); if (k > 0) { g.save(); g.globalAlpha = k; const x = 540, y = 1100; rect(x - 300, y - 110, 600, 220, '#e8dcbc'); rect(x - 320, y - 120, 34, 240, '#c8b890'); rect(x + 286, y - 120, 34, 240, '#c8b890');
    g.font = F.cin(64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2a1a'; g.fillText('SENECA', x, y - 30); g.font = F.it(46); g.fillText('Letters, 56', x, y + 44); g.restore(); }
}
function zoomBath(t, a, b) { building(t); g.save(); cam(lerp(1.3, 1.4, seg(t, a, b)), 540, 1180); }
function sceneWeights(t) {
  zoomBath(t, 13.8, 18.9);
  const up = Math.max(0, Math.sin(t * 3)); for (let i = 0; i < 2; i++) { const x = 380 + i * 320; bather(x, 1390, 280, { arm: 'up' }); rect(x - 10 + 30, 1390 - 300 - up * 40, 80, 40, '#6a6e76'); }
  g.restore();
  burst(t, 15.6, 'HNNGH!', 330, 620, '#fff', 60); burst(t, T.hisses, 'HSSS…', 760, 760, '#fff', 60);
}
function sceneMassage(t) {
  zoomBath(t, 18.9, 23.4);
  rect(260, 1250, 560, 70, '#8a5a3a'); circ(300, 1230, 40, SKIN); rect(330, 1220, 420, 40, SKIN);
  const hit = Math.sin(t * 9) > 0; bather(620, 1390, 270, { arm: hit ? 'up' : 'out', dir: -1 });
  g.restore();
  burst(t, T.slap, 'SLAP!', 540, 620, '#fff', 76); if (t > T.slap + 1) burst(t, T.slap + 1, 'SLAP!', 760, 800, '#fff', 60);
}
function sceneSinger(t) {
  zoomBath(t, 23.4, 29.0);
  bather(540, 1410, 300, { arm: 'up' });
  for (let i = 0; i < 6; i++) { const u = (t * .5 + i / 6) % 1; g.save(); g.globalAlpha = 1 - u; g.font = F.cap(80); g.fillStyle = C.gold; g.fillText(i % 2 ? '♪' : '♫', 600 + Math.sin(u * 6 + i) * 120, 900 - u * 500); g.restore(); }
  g.restore();
  if (t > T.singing - .2) burst(t, T.singing, 'LA-LAAA!', 540, 620, '#fff', 60);
}
function sceneSplash(t) {
  zoomBath(t, 29.0, 32.9);
  const u = seg(t, 30.4, T.splash), x = lerp(320, 560, u), y = lerp(1150, 1450, u * u) - Math.sin(u * Math.PI) * 220;
  if (t < T.splash) bather(x, y + 300, 300, { arm: 'up' });
  if (t > T.splash) for (let i = 0; i < 16; i++) { const v = seg(t, T.splash, T.splash + 1.2), a = Math.PI * (1.05 + i / 15 * .9); circ(560 + Math.cos(a) * 260 * v, 1440 + Math.sin(a) * 340 * v + v * v * 300, 18 * (1 - v * .5), '#8ac0e8'); }
  g.restore();
  burst(t, T.splash, 'SPLOOSH!', 540, 620, '#fff', 70);
}
function scenePlucker(t) {
  zoomBath(t, 32.9, 39.3);
  bather(420, 1390, 280, { arm: 'out', cap: '#8a5a8a' }); bather(700, 1390, 270, { dir: -1 });
  g.restore();
  if (t < T.shriek - .6) burst(t, T.plucker + .4, 'HAIR PLUCKING!', 540, 620, '#fff', 52);
  if (t > T.shriek - .3) burst(t, T.shriek, 'AAAAH!', 540, 620, '#fff', 84);
}
const SELL = [['drinks', 'DRINKS!', '#6a8ab8'], ['sausages', 'SAUSAGES!', '#a8312a'], ['pastries', 'PASTRIES!', '#c9a14a']];
function sceneSellers(t) {
  building(t); g.save(); cam(lerp(1.15, 1.2, seg(t, 39.3, 46.4)), 540, 1100);
  SELL.forEach(([k, w, c], i) => { const x = 260 + i * 280; person(x, 1390, 270, c, mixc(c, '#000000', .3), { arm: t > T[k] ? 'up' : null, dir: i === 2 ? -1 : 1 }); rect(x - 50, 1390 - 150, 100, 40, '#7a5230'); });
  g.restore();
  SELL.forEach(([k, w], i) => burst(t, T[k], w, 280 + i * 260, 520 + i * 170, '#fff', 48));
}
function sceneEnd(t) {
  building(t); g.save(); cam(lerp(1.0, 1.25, ss(seg(t, 46.4, 52))), 420, 760);
  you(t, 230, 640, ss(seg(t, T.used - .2, T.used + .4)));
  for (let i = 0; i < 4; i++) bather(250 + i * 180, 1380, 320, { dir: i % 2 ? -1 : 1, arm: Math.sin(t * 4 + i) > 0 ? 'up' : null });
  g.restore();
  if (t < T.title) { for (let i = 0; i < 4; i++) { const u = (t * .7 + i / 4) % 1; g.save(); g.globalAlpha = (1 - u) * .8; g.font = F.cap(54); g.textAlign = 'center'; strokeText(['HNNGH', 'SLAP', 'LA-LAA', 'SAUSAGES!'][i], 300 + i * 160, 1200 - u * 500, '#ffe14a', 8); g.restore(); } }
  title(t, T.title, DUR, 'ABOVE THE', 'BATHS', 'Ordinary Lives · Rome, 1st century', 160);
}
const SCENES = { open: sceneOpen, seneca: sceneSeneca, weights: sceneWeights, massage: sceneMassage, singer: sceneSinger, splash: sceneSplash, plucker: scenePlucker, sellers: sceneSellers, end: sceneEnd };
function overlay(t) {
  headline(t, .5, 6.3, 'YOU LIVE ABOVE', 'A ROMAN BATH');
  if (t > T.used - .2 && t < T.title) stamp(t, T.used + .3, 'GETTING USED TO IT', W / 2, 330, '#3a8a4a', -.06, 64);
}
boot({ DUR, SHOTS, SCENES, overlay, capEnd: T.title - .1 });
