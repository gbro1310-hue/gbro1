// A Night at a Medieval Inn — Ordinary Lives long video (16:9), detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome } from './fx.js';
import { M, boxM, house, person } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 160.0;
const SHOTS = [
  { id: 'road', a: 0, b: 14.2 }, { id: 'abbey', a: 14.2, b: 28.8 }, { id: 'bed', a: 28.8, b: 50.7 }, { id: 'stable', a: 50.7, b: 64.5 }, { id: 'rules', a: 64.5, b: 80.9 },
  { id: 'theft', a: 80.9, b: 96.7 }, { id: 'supper', a: 96.7, b: 117.4 }, { id: 'curfew', a: 117.4, b: 130.8 }, { id: 'morning', a: 130.8, b: 141.7 }, { id: 'end', a: 141.7, b: DUR },
];
const T = { bush: 9.5, abbey: 15.3, charity: 24.0, business: 25.4, shared: 33.5, stranger: 35.6, phrase: 39.7, bill: 46.1, clean: 47.8, night: 49.6, hay: 52.7, fined: 59.5, answerable: 68.5, day: 73.6, crime: 77.8, stolen: 83.7, pay: 87.3, realm: 89.2,
  bread: 99.5, merchant: 109.1, pilgrim: 111.2, messenger: 113.9, curfew: 120.7, barred: 122.8, candles: 125.9, dark: 129.6, purse: 132.4, light: 136.3, road: 140.5, subscribe: 153.2, title: 156.6 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(42, W / H, .1, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#8a7a7a', .01);
const SKY = skyDome({ top: '#2a2a5a', mid: '#8a6a8a', hor: '#f09a6a', moonDir: new THREE.Vector3(-.6, .15, -1), moonCol: '#ffb070', moonI: .8 }); scene.add(SKY.mesh);
const sun = new THREE.DirectionalLight('#ff9a5a', 1.8); sun.position.set(-50, 14, -40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 200 }); sun.shadow.bias = -.0005; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#8a8ab0', '#3a2a22', .7); scene.add(hemi);

// —— outside: fields, the road, the inn with its ale-stake (at x = 0), an abbey gate further off (x = -40) ——
const field = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), M('thatch', '#6a7a40', { rep: [60, 60] })); field.rotation.x = -Math.PI / 2; field.position.y = -.02; field.receiveShadow = true; scene.add(field);
const road = new THREE.Mesh(new THREE.PlaneGeometry(4, 200), M('plaster', '#7a6a50', { seed: 5, rep: [1, 40] })); road.rotation.x = -Math.PI / 2; road.position.set(6, .01, 20); road.receiveShadow = true; scene.add(road);
const inn = house({ x: 0, z: 0, w: 9, d: 7, h1: 3, h2: 2.8, wall: '#d8c8a8', roof: '#6a4a3a', seed: 3, chimney: true, wins: [-2.5, 0, 2.5], ry: Math.PI / 2 }); scene.add(inn);
const lantern = new THREE.PointLight('#ffb060', 12, 10, 1.4); lantern.position.set(4.8, 2.6, 0); scene.add(lantern);
const stake = new THREE.Group(); stake.add(boxM(2.6, .12, .12, M('wood', '#3a2614'), 1.3, 4.8, 0)); const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 1), M(null, '#4a6a2a')); bush.position.set(2.5, 4.4, 0); bush.castShadow = true; stake.add(bush); stake.position.set(3.6, 0, 2.2); scene.add(stake);
const stableB = new THREE.Group(); stableB.position.set(0, 0, -9); scene.add(stableB); const stL = new THREE.PointLight('#ffb060', 14, 12, 1.4); stL.position.set(1.5, 2.2, 0); stableB.add(stL); stableB.add(boxM(.2, 2.6, 5, M('planks', '#6a4a2a'), -3, 0, 0)); stableB.add(boxM(6, 2.6, .2, M('planks', '#6a4a2a'), 0, 0, -2.5)); const sroof = boxM(6.6, .15, 5.6, M('thatch', '#9a7a40'), 0, 2.7, 0); stableB.add(sroof);
const hay = new THREE.Mesh(new THREE.BoxGeometry(1.6, .8, 1), M('thatch', '#c8a050')); hay.position.set(-1.8, .4, -1.8); stableB.add(hay);
const abbey = new THREE.Group(); abbey.position.set(-40, 0, -10); scene.add(abbey); const as = M('stone', '#a8a090', { rep: [4, 2] });
abbey.add(boxM(18, 7, 6, as)); abbey.add(boxM(5, 12, 5, as, 6, 0, 0)); const asp = new THREE.Mesh(new THREE.ConeGeometry(4, 6, 4), M('tiles', '#5a5a62')); asp.position.set(6, 15, 0); asp.rotation.y = Math.PI / 4; abbey.add(asp); abbey.add(boxM(2.4, 3.4, .3, M('planks', '#3a2614'), -2, 0, 3.05));
const monk = person({ col: '#2a2430', leg: '#1a161e', seed: 9, hood: true }); abbey.add(monk); monk.position.set(-2, 0, 3.8);
// —— inside (a separate set at x = 40): the bedchamber, the hall with the long table ——
const IN = new THREE.Group(); IN.position.set(40, 0, 0); scene.add(IN);
const pl = M('plaster', '#d0c0a0', { seed: 6, rep: [3, 1] }), beam = M('wood', '#4a3220');
IN.add(boxM(14, 4, .3, pl, 0, 0, -5)); IN.add(boxM(.3, 4, 10, pl, -7, 0, 0)); IN.add(boxM(.3, 4, 10, pl, 7, 0, 0)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), M('planks', '#6a4a2a', { rep: [6, 4] })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; IN.add(fl);
for (const x of [-4.5, 0, 4.5]) IN.add(boxM(.25, .25, 10, beam, x, 3.8, 0));
IN.add(boxM(14.6, .2, 10.6, M('planks', '#3a2818', { rep: [6, 4] }), 0, 4, 0)); IN.add(boxM(14, 4, .3, pl, 0, 0, 5.2));
// bedchamber (left half, x < 0): a big bed with three sleepers
const bed = new THREE.Group(); bed.position.set(-3.6, 0, -3); IN.add(bed); bed.add(boxM(3.2, .5, 2.4, M('wood', '#5a3a22'))); const sheet = boxM(3.0, .22, 2.2, M('plaster', '#e8e0d0', { seed: 2 }), 0, .5, 0); bed.add(sheet); bed.add(boxM(.2, 1.3, 2.4, M('wood', '#5a3a22'), -1.6, 0, 0));
const blanket = boxM(3.0, .08, 1.5, M('thatch', '#6a3a3a'), 0, .9, .4); bed.add(blanket);
const sleepers = [0, 1, 2].map(i => { const p = person({ col: ['#3f7a46', '#5a4a36', '#3a5a8a'][i], seed: 40 + i, hood: i === 0 }); bed.add(p); p.rotation.set(-Math.PI / 2, 0, 0); p.position.set(-1 + i * 1.0, .9, .95); p.scale.setScalar(.95); return p; });
const purse = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), M(null, '#6a4a2a')); purse.position.set(-1.3, .8, -.85); bed.add(purse);
const bag = new THREE.Mesh(new THREE.BoxGeometry(.5, .35, .3), M('plaster', '#7a5a3a')); bag.position.set(-2.4, .18, .8); IN.add(bag);
const candle = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .25, 8), M(null, '#efe2c0')); candle.position.set(-1.2, .7, -4.2); IN.add(candle); IN.add(boxM(.6, .6, .5, M('wood', '#5a3a22'), -1.2, 0, -4.2));
const candleL = new THREE.PointLight('#ffb060', 6, 8, 1.6); candleL.position.set(-1.2, 1.1, -4.0); IN.add(candleL);
const flame = new THREE.Mesh(new THREE.ConeGeometry(.03, .1, 8), new THREE.MeshBasicMaterial({ color: '#ffd070' })); flame.position.set(-1.2, .88, -4.2); IN.add(flame);
// the hall (right half, x > 0): long table, benches, a hearth
IN.add(boxM(5, .12, 1.2, M('wood', '#6a4a2a'), 3.5, .85, -1)); for (const [x, z] of [[1.3, -1.5], [5.7, -1.5], [1.3, -.5], [5.7, -.5]]) IN.add(boxM(.12, .85, .12, beam, x, 0, z));
for (const z of [-2.1, .1]) IN.add(boxM(4.6, .45, .35, M('wood', '#5a3a22'), 3.5, 0, z));
for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.18, .14, .1, 12), M(null, '#8a6a4a')); b.position.set(1.8 + i * .85, .96, -1); IN.add(b); }
IN.add(boxM(1.8, 2.2, .8, M('stone', '#8a7a6a'), 6.2, 0, -4.4)); const hearthL = new THREE.PointLight('#ff9040', 10, 10, 1.6); hearthL.position.set(6.2, 1, -3.6); IN.add(hearthL);
const door = new THREE.Group(); door.position.set(6.78, 0, 2.5); IN.add(door); door.add(boxM(.12, 2.2, 1.2, M('planks', '#4a2e18'), 0, 0, 0)); const bar = boxM(.08, .12, 1.5, M('wood', '#3a2614'), -.1, 1.1, 0); door.add(bar);
const diners = [['#7a5a3a', 'merchant'], ['#5a5a6a', 'pilgrim'], ['#2a4a6a', 'messenger'], ['#3f7a46', 'you'], ['#8a3a2a', 'x']].map(([c, k], i) => { const p = person({ col: c, seed: 50 + i, hat: k === 'pilgrim' ? '#4a3a2a' : null, hood: k === 'you' }); IN.add(p); p.userData.k = k; return p; });
const packs = boxM(.6, .5, .4, M('plaster', '#8a6a4a'), 1.6, 0, .9); IN.add(packs);
const host = person({ col: '#6a4a2a', seed: 60, cap: '#efe6d0', belt: '#efe6d0' }); scene.add(host);
const you = person({ col: '#3f7a46', seed: 1, hood: true }); scene.add(you);
function horse(col) { const g = new THREE.Group(), m = M(null, col, { rough: .85 }); const b = new THREE.Mesh(new THREE.SphereGeometry(.55, 14, 10), m); b.scale.set(1.9, .9, .8); b.position.y = 1.3; b.castShadow = true; g.add(b);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(.18, .26, .9, 10), m); n.position.set(.95, 1.75, 0); n.rotation.z = -.7; g.add(n); const h = new THREE.Mesh(new THREE.BoxGeometry(.55, .25, .25), m); h.position.set(1.35, 2.05, 0); h.rotation.z = -.4; g.add(h);
  for (const [x, z] of [[-.7, -.2], [-.7, .2], [.7, -.2], [.7, .2]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.08, .07, 1.0, 8), m); l.position.set(x, .5, z); l.castShadow = true; g.add(l); }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.06, .02, .8, 6), M(null, '#2a1a10')); tail.position.set(-1.1, 1.1, 0); tail.rotation.z = .4; g.add(tail); return g; }
const nag = horse('#7a5030'); scene.add(nag);
const thief = person({ col: '#1a1a1a', seed: 70, hood: true }); IN.add(thief);

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const CAMS = {
  road: { p: tr([[0, [8, 3, 40]], [14.2, [7.5, 2.2, 12]]]), l: tr([[0, [3, 2, 0]], [9, [4, 4, 2]], [14.2, [2, 2, 1]]]) },
  abbey: { p: tr([[14.2, [-34, 3, 12]], [23.5, [-36, 2.6, 8]], [28.8, [8, 3, 12]]]), l: tr([[14.2, [-40, 3, -6]], [23.5, [-41, 2.4, -6]], [28.8, [2, 2, 0]]]) },
  bed: { p: tr([[28.8, [37, 2.4, 1.5]], [50.7, [37.6, 2.0, .6]]]), l: tr([[28.8, [36.4, .8, -3]], [50.7, [36.4, .8, -3]]]) },
  stable: { p: tr([[50.7, [5.5, 2.0, -6]], [64.5, [4.2, 1.8, -7]]]), l: tr([[50.7, [-.5, 1.2, -10]], [64.5, [-.5, 1.2, -10]]]) },
  rules: { p: tr([[64.5, [8.2, 2.0, 3.4]], [80.9, [7.4, 1.8, 2.4]]]), l: tr([[64.5, [4.6, 1.3, 0]], [80.9, [4.6, 1.3, 0]]]) },
  theft: { p: tr([[80.9, [39.4, 1.8, 3.8]], [96.7, [39.0, 1.6, 3.2]]]), l: tr([[80.9, [37.2, .6, .2]], [96.7, [37.0, .6, .2]]]) },
  supper: { p: tr([[96.7, [43.5, 2.2, 3.2]], [117.4, [44.5, 2.0, 2.6]]]), l: tr([[96.7, [43.5, 1.0, -1]], [117.4, [43.8, 1.0, -1]]]) },
  curfew: { p: tr([[117.4, [44, 1.8, 1]], [130.8, [44.5, 1.7, .6]]]), l: tr([[117.4, [47, 1.2, 2.5]], [130.8, [47, 1.2, 2.5]]]) },
  morning: { p: tr([[130.8, [8.5, 2.2, 1]], [141.7, [8.5, 2.4, 6]]]), l: tr([[130.8, [5.5, 1.2, 12]], [141.7, [5.5, 1.2, 22]]]) },
  end: { p: tr([[141.7, [8.5, 2.6, 7]], [DUR, [24, 22, 70]]]), l: tr([[141.7, [5.5, 1.2, 24]], [DUR, [6, 2, 40]]]) },
};
const MOOD = { dusk: ['#2a2a5a', '#8a6a8a', '#f09a6a', '#ff9a5a', 1.8, .7, '#8a7a7a', 1.1], night: ['#050a1a', '#122040', '#2a3a5a', '#9ab0e0', .9, .45, '#1c2640', 1.4], dawn: ['#3a4a7a', '#c8a0a0', '#f8c090', '#ffc890', 2.2, .9, '#b0a0a0', 1.05] };
function mood(a, b, k) { const A = MOOD[a], B = MOOD[b], c = i => new THREE.Color(A[i]).lerp(new THREE.Color(B[i]), k);
  SKY.u.top.value.copy(c(0)); SKY.u.mid.value.copy(c(1)); SKY.u.hor.value.copy(c(2)); sun.color.copy(c(3)); sun.intensity = lerp(A[4], B[4], k); hemi.intensity = lerp(A[5], B[5], k); scene.fog.color.copy(c(6)); renderer.toneMappingExposure = lerp(A[7], B[7], k); }
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  if (id === 'morning' || id === 'end') { mood('dawn', 'dawn', 0); sun.position.set(60, 12, 30); } else if (['bed', 'theft', 'supper', 'curfew'].includes(id)) mood('night', 'night', 0); else mood('dusk', 'night', id === 'rules' || id === 'stable' ? .4 : 0);
  inn.userData.win.emissiveIntensity = id === 'morning' || id === 'end' ? 0 : 1.6;
  // you
  you.visible = id === 'road' || id === 'morning' || id === 'end' || id === 'rules';
  if (id === 'road') { you.position.set(6, 0, lerp(30, 6, seg(t, 0, 14))); you.rotation.y = Math.PI; you.userData.pose(t, { walk: t * 6 }); }
  if (id === 'rules') { you.position.set(5.4, 0, .6); you.rotation.y = -Math.PI / 2; you.userData.pose(t, {}); }
  if (id === 'morning' || id === 'end') { const u = seg(t, 133, 158); you.position.set(5.4, 0, lerp(4, 40, u)); you.rotation.y = 0; you.userData.pose(t, { walk: t * 6 }); }
  nag.visible = id === 'stable' || id === 'morning' || id === 'end'; if (id === 'stable') { nag.position.set(0, 0, -10); nag.rotation.y = Math.PI * .9; } else { nag.position.set(6.6, 0, you.position.z - .6); nag.rotation.y = -Math.PI / 2; }
  host.visible = id === 'stable' || id === 'rules' || id === 'morning'; host.position.set(id === 'stable' ? 1.6 : id === 'rules' ? 4.2 : 5, 0, id === 'stable' ? -8 : id === 'rules' ? .4 : 3); host.rotation.y = id === 'rules' ? Math.PI / 2 : -1; host.userData.pose(t, { arm: id === 'stable' && t > T.fined - .5 ? 'up' : 'out' });
  monk.userData.pose(t, { arm: t > T.charity - 2 ? 'out' : null });
  // sleepers breathe; candle out at curfew; the bag goes in 'theft'
  sleepers.forEach((p, i) => { p.visible = id === 'bed' ? t > 30 + i * 1.2 : id === 'theft'; p.scale.setScalar(.95 * (1 + .01 * Math.sin(t * 1.6 + i))); });
  thief.visible = id === 'theft' && t > 82 && t < T.pay; const tu = seg(t, 82, 86); thief.position.set(lerp(-6.4, -2.9, tu), 0, .8); thief.rotation.y = Math.PI / 2; thief.userData.pose(t, { walk: tu < 1 ? t * 6 : null, arm: 'out' });
  bag.visible = !(id === 'theft' && t > 85.5);
  const lit = id === 'curfew' ? 1 - ss(seg(t, T.candles - .3, T.candles + 1.2)) : 1; candleL.intensity = 6 * lit; flame.visible = lit > .1; hearthL.intensity = id === 'curfew' ? 10 * (.4 + .6 * lit) : 10;
  bar.position.y = id === 'curfew' ? lerp(1.9, 1.1, ss(seg(t, T.barred - .5, T.barred + .3))) : 1.1;
  // supper
  diners.forEach((p, i) => { p.visible = id === 'supper' || id === 'curfew'; const side = i % 2 ? -1 : 1; p.position.set(1.8 + i * .9, 0, side > 0 ? -2.3 : .3); p.rotation.y = side > 0 ? 0 : Math.PI; p.userData.pose(t, { arm: Math.sin(t * 1.5 + i) > .5 ? 'out' : null }); });
  packs.visible = id === 'supper';
  const fp = id === 'bed' ? v3(36.4, .8, -3) : id === 'theft' ? v3(38, .3, 1.6) : id === 'supper' ? v3(43.5, 1, -1) : id === 'curfew' ? v3(47, 1.2, 2.5) : id === 'stable' ? v3(0, 1.2, -10) : Cm.l(t);
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'end' ? 240 : 150; post.dof.maxCoc = 14; post.dof.tiltAmt = id === 'end' ? 9 : 0; post.dof.tiltC = .5; post.dof.tiltW = .12; post.dof.tiltF = .3;
  post.bloom.strength = .45; post.bloom.radius = .6; post.bloom.threshold = .85; V.amt.value = .42; V.warm.value = .06; V.contrast.value = .12; V.sat.value = 1.05; V.fade.value = 1;
}
function badge(t, at, text, x, y, size = 46, col = C.cream) { const k = eob(seg(t, at - .1, at + .25)); if (k <= 0) return; g2.save(); g2.translate(x, y); g2.scale(k, k); g2.font = F.cin(size); g2.textAlign = 'center'; g2.textBaseline = 'middle'; const w = g2.measureText(text).width + 50; g2.fillStyle = 'rgba(20,18,28,.85)'; g2.fillRect(-w / 2, -size * .8, w, size * 1.6); g2.strokeStyle = C.gold; g2.lineWidth = 3; g2.strokeRect(-w / 2, -size * .8, w, size * 1.6); g2.fillStyle = col; g2.fillText(text, 0, 3); g2.restore(); }
function overlay(t, s) {
  g2.clearRect(0, 0, W, H); const id = s.id;
  if (id === 'road') { headline(t, .6, 8.8, 'A NIGHT', 'AT THE INN'); if (t > T.bush - .2) badge(t, T.bush, 'BUSH ON A POLE = INN', 960, 300, 48, C.gold); }
  if (id === 'abbey') { badge(t, T.abbey, 'THE MONASTERY', 960, 130, 50); if (t > T.charity - .2) badge(t, T.charity, 'CHARITY', 760, 250, 46); if (t > T.business - .2) badge(t, T.business, 'THE INN = BUSINESS', 1200, 250, 46, C.gold); }
  if (id === 'bed') { if (t > T.shared - .3) stamp(t, T.shared, 'SHARED BED', 960, 160, '#d8402e', -.05, 74); if (t > T.phrase - .2) { badge(t, T.phrase, 'A 1480s PHRASE BOOK', 960, 300, 44); badge(t, T.bill, '"THE BILL?"', 520, 420, 42, C.gold); badge(t, T.clean, '"CLEAN SHEETS?"', 960, 420, 42, C.gold); badge(t, T.night, '"GOOD NIGHT"', 1400, 420, 42, C.gold); } }
  if (id === 'stable') { badge(t, T.hay, 'HAY · OATS · STABLE', 960, 130, 48); if (t > T.fined - .2) stamp(t, T.fined, 'OVERCHARGE = FINED', 960, 280, '#d8402e', -.05, 64); }
  if (id === 'rules') { badge(t, T.answerable, 'THE HOST ANSWERS FOR YOU', 960, 130, 48, C.gold); if (t > T.day - .2) badge(t, T.day, 'STRANGERS: 1 DAY & 1 NIGHT', 960, 250, 44); }
  if (id === 'theft') { if (t > T.pay - .2) stamp(t, T.pay, 'THE INNKEEPER PAYS', 960, 170, '#3a8a4a', -.05, 66); if (t > T.realm - .2) badge(t, T.realm, 'THE CUSTOM OF THE REALM', 960, 320, 44); }
  if (id === 'supper') { badge(t, T.bread, 'BREAD · POTTAGE · ALE', 960, 130, 48); if (t > T.merchant - .2) { badge(t, T.merchant, 'MERCHANT', 620, 250, 44); badge(t, T.pilgrim, 'PILGRIM', 960, 250, 44); badge(t, T.messenger, 'MESSENGER', 1300, 250, 44); } }
  if (id === 'curfew') { badge(t, T.curfew, 'CURFEW', 960, 130, 54, C.gold); if (t > T.candles - .2) badge(t, T.candles, 'CANDLES COST MONEY', 960, 250, 46); }
  if (id === 'end' && t > T.subscribe - .2 && t < T.title) { const a = eob(seg(t, T.subscribe - .1, T.subscribe + .25)); g2.save(); g2.translate(960, 300); g2.scale(a, a); g2.fillStyle = '#c4302b'; g2.beginPath(); g2.roundRect(-220, -60, 440, 120, 20); g2.fill(); g2.font = F.cin(52); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#fff'; g2.fillText('SUBSCRIBE', 0, 4); g2.restore(); }
  title(t, T.title, DUR, 'A NIGHT AT', 'THE INN', 'Ordinary Lives · England, c. 1400', 140);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
