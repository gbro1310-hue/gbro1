// Market Day — Ordinary Lives long video (16:9), detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome } from './fx.js';
import { M, boxM, house, person, cart } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 170.0;
const SHOTS = [
  { id: 'road', a: 0, b: 11.0 }, { id: 'charter', a: 11.0, b: 30.1 }, { id: 'wait', a: 30.1, b: 43.9 }, { id: 'tolls', a: 43.9, b: 66.2 }, { id: 'women', a: 66.2, b: 77.9 },
  { id: 'checks', a: 77.9, b: 94.1 }, { id: 'court', a: 94.1, b: 111.6 }, { id: 'penrose', a: 111.6, b: 125.9 }, { id: 'buy', a: 125.9, b: 137.0 }, { id: 'mess', a: 137.0, b: 150.1 }, { id: 'end', a: 150.1, b: DUR },
];
const T = { eggs: 6.7, charter: 15.8, bracton: 20.5, six: 23.0, bell: 31.1, forest: 34.8, fined: 41.5, rings: 44.5, stall: 47.1, stallage: 55.2, pickage: 63.0, women: 68.3, hucksters: 73.2, counted: 78.6, ale: 79.7, yard: 84.2, scales: 84.9,
  piepowder: 99.3, feet: 102.4, closed: 110.2, y1364: 115.6, penrose: 117.7, draught: 120.7, head: 123.4, trade: 124.6, salt: 128.4, knife: 131.0, cloth: 131.8, fish: 132.9, messy: 138.7, down: 143.1, home: 146.5, subscribe: 162.5, title: 166.0 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(42, W / H, .2, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#c8ccd0', .008);
const SKY = skyDome({ top: '#5a86b8', mid: '#9ab8d4', hor: '#e8e0d0', moonDir: new THREE.Vector3(.5, .4, -.6), moonCol: '#fff0d0', moonI: .5 }); scene.add(SKY.mesh);
const sun = new THREE.DirectionalLight('#fff1dc', 3.0); sun.position.set(25, 50, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 160 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#c8dcf0', '#5a4a3a', 1.0); scene.add(hemi);

// —— the country around (green), the road coming in from +z, the square at the origin ——
const field = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), M('thatch', '#7a8a4a', { rep: [60, 60] })); field.rotation.x = -Math.PI / 2; field.position.y = -.02; field.receiveShadow = true; scene.add(field);
const square = new THREE.Mesh(new THREE.PlaneGeometry(36, 30), M('cobble', '#8a8070', { rep: [8, 7] })); square.rotation.x = -Math.PI / 2; square.receiveShadow = true; scene.add(square);
const road = new THREE.Mesh(new THREE.PlaneGeometry(4, 160), M('plaster', '#8a7458', { seed: 5, rep: [1, 30] })); road.rotation.x = -Math.PI / 2; road.position.set(0, .01, 95); road.receiveShadow = true; scene.add(road);
for (let i = 0; i < 30; i++) { const z = 25 + i * 5, x = (i % 2 ? 1 : -1) * (6 + (i * 37 % 7)); const tr = new THREE.Group(); tr.add(boxM(.4, 2.4, .4, M('wood', '#4a3220'))); const cr = new THREE.Mesh(new THREE.SphereGeometry(1.8, 10, 8), M(null, ['#4a6a2a', '#5a7a32', '#3e5a24'][i % 3])); cr.position.y = 3.4; cr.castShadow = true; tr.add(cr); tr.position.set(x, 0, z); scene.add(tr); }
// houses around the square (fronts facing in)
const ROOFS = ['#8a4a32', '#6a4a3a', '#7a5a40', '#5a4a48'], WALLS = ['#d8c8a8', '#e0d4b8', '#c8b898', '#d0c0a0'];
const HOUSES = []; let k = 0;
for (let x = -15; x <= 15; x += 5.2) { const h = house({ x, z: -17, w: 5, d: 5, h1: 2.8, h2: 2.6 + (k % 3) * .3, wall: WALLS[k % 4], roof: ROOFS[k % 4], seed: k, chimney: k % 2 === 0, shop: k % 3 === 0 }); scene.add(h); HOUSES.push(h); k++; }
for (const side of [-1, 1]) for (let z = -11; z <= 9; z += 5.2) { const h = house({ x: side * 20, z, w: 5, d: 5, h1: 2.8, h2: 2.5 + (k % 3) * .3, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, wall: WALLS[k % 4], roof: ROOFS[k % 4], seed: k, chimney: k % 3 === 0 }); scene.add(h); HOUSES.push(h); k++; }
// church tower with a bell (north-east)
const tower = new THREE.Group(); tower.position.set(14, 0, -24); scene.add(tower); tower.add(boxM(4, 16, 4, M('stone', '#a8a090', { rep: [2, 4] }))); const tsp = new THREE.Mesh(new THREE.ConeGeometry(3.2, 7, 4), M('tiles', '#5a5a62')); tsp.position.y = 19.5; tsp.rotation.y = Math.PI / 4; tsp.castShadow = true; tower.add(tsp);
const bellM = new THREE.Mesh(new THREE.CylinderGeometry(.4, .8, 1.1, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: .7, roughness: .3, side: THREE.DoubleSide })); bellM.position.set(0, 13.5, 2.05); tower.add(bellM);
// market cross on steps
const cross = new THREE.Group(); scene.add(cross); const cs = M('stone', '#b8ac98', { seed: 21 });
for (let i = 0; i < 3; i++) cross.add(boxM(3.4 - i * .9, .3, 3.4 - i * .9, cs, 0, i * .3, 0)); cross.add(boxM(.4, 4.2, .4, cs, 0, .9, 0)); cross.add(boxM(1.4, .3, .3, cs, 0, 4.2, 0)); cross.position.set(0, 0, -6);

// —— stalls (they appear when the bell rings and come down at the end) ——
const AWN = ['#8a3a2a', '#3a5a8a', '#6a7a3a', '#8a6a2a', '#7a3a6a', '#3a7a7a'];
function stall(i) { const g = new THREE.Group(); const wd = M('wood', '#6a4a2a', { seed: i });
  g.add(boxM(2.4, .1, 1.1, wd, 0, .85, 0)); for (const [x, z] of [[-1.1, -.5], [1.1, -.5], [-1.1, .5], [1.1, .5]]) g.add(boxM(.08, .85, .08, wd, x, 0, z));
  for (const x of [-1.15, 1.15]) g.add(boxM(.08, 2.4, .08, wd, x, 0, -.6));
  const awn = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), new THREE.MeshStandardMaterial({ color: AWN[i % 6], roughness: .9, side: THREE.DoubleSide })); awn.rotation.x = -Math.PI / 2 + .4; awn.position.set(0, 2.25, .05); awn.castShadow = true; g.add(awn);
  const goods = new THREE.Group(); g.add(goods); for (let j = 0; j < 5; j++) { const c = ['#f0e8d8', '#e8c060', '#c8a070', '#a87a4a', '#d8d0c0'][(i + j) % 5]; const m = new THREE.Mesh(j % 2 ? new THREE.SphereGeometry(.12, 10, 8) : new THREE.BoxGeometry(.3, .2, .3), M(null, c)); m.position.set(-.9 + j * .45, 1.0, (j % 2) * .2 - .1); m.castShadow = true; goods.add(m); }
  g.userData.awn = awn; g.userData.goods = goods; return g; }
const STALLS = []; const POS = [[-8, -2], [-4, -2], [4, -2], [8, -2], [-8, 4], [-4, 4], [4, 4], [8, 4], [-12, 1], [12, 1]];
POS.forEach(([x, z], i) => { const s = stall(i); s.position.set(x, 0, z); s.rotation.y = z < 0 ? 0 : Math.PI; scene.add(s); STALLS.push(s); });
// scales, the yard, the court table, the toll box, debris
const brass = new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: .7, roughness: .3 });
const scales = new THREE.Group(); scales.add(boxM(.06, .8, .06, brass, 0, 0, 0)); const sbar = boxM(1.0, .04, .04, brass, 0, .78, 0); scales.add(sbar); for (const x of [-.48, .48]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.18, .14, .04, 14), brass); p.position.set(x, .45, 0); scales.add(p); } scales.position.set(4, .9, -2.1); scene.add(scales);
const yardStick = boxM(1.8, .05, .05, M('wood', '#c8a060'), 0, 0, 0); yardStick.position.set(-4, .95, -2.0); scene.add(yardStick);
const court = new THREE.Group(); court.add(boxM(3, .1, 1.2, M('wood', '#5a3a22'), 0, .9, 0)); for (const [x, z] of [[-1.4, -.5], [1.4, -.5], [-1.4, .5], [1.4, .5]]) court.add(boxM(.1, .9, .1, M('wood', '#4a3020'), x, 0, z)); court.add(boxM(.6, .02, .4, M('plaster', '#efe6d0'), .5, 1.0, 0)); court.position.set(-14, 0, -8); court.rotation.y = .5; scene.add(court);
const tollBox = boxM(.5, .4, .4, M('wood', '#3a2614'), 0, .9, 0); scene.add(tollBox);
const debris = new THREE.Group(); scene.add(debris); for (let i = 0; i < 80; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.2 + (i % 5) * .05, .03, .12), M(null, ['#b8a060', '#6a5030', '#efe6d0', '#8a9aa0'][i % 4])); m.position.set(Math.sin(i * 12.9) * 12, .02, Math.cos(i * 7.3) * 9); m.rotation.y = i; debris.add(m); }
const wine = new THREE.Mesh(new THREE.CylinderGeometry(.03, .08, 1.0, 10), new THREE.MeshStandardMaterial({ color: '#6a1428', transparent: true, opacity: .8, roughness: .1 })); scene.add(wine);

// —— people ——
const COLS = ['#3f7a46', '#8a3a2a', '#3a5a8a', '#8a6a2a', '#6a4a7a', '#7a7a6a', '#5a4a36'];
const crowd = []; for (let i = 0; i < 18; i++) { const p = person({ col: COLS[i % 7], seed: i, hood: i % 4 === 0, cap: i % 3 === 1 ? '#efe6d0' : null, belt: '#3a2a1a' }); scene.add(p); crowd.push(p); }
const you = person({ col: '#3f7a46', seed: 1, hood: true }); scene.add(you); const basket = new THREE.Mesh(new THREE.CylinderGeometry(.22, .16, .25, 12), M('thatch', '#b8984a')); scene.add(basket);
const sellers = POS.map((p, i) => { const s = person({ col: ['#7a3a2a', '#6a4a7a', '#8a6a2a', '#3a5a8a'][i % 4], seed: 20 + i, cap: '#efe6d0', belt: '#efe6d0' }); scene.add(s); return s; });
const official = person({ col: '#2a3a5a', seed: 31, hat: '#2a2020' }); scene.add(official);
const judge = person({ col: '#4a2a3a', seed: 32, hat: '#1a1414' }); scene.add(judge);
const taverner = person({ col: '#8a5a3a', seed: 33, cap: '#efe6d0' }); scene.add(taverner);
const forestaller = person({ col: '#2a2a2a', seed: 34, hood: true }); scene.add(forestaller);
const carter = cart(); scene.add(carter);

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const CAMS = {
  road: { p: tr([[0, [3, 2.2, 74]], [11, [2.2, 1.9, 58]]]), l: tr([[0, [0, 1.4, 64]], [11, [0, 2, 30]]]) },
  charter: { p: tr([[11, [20, 26, 34]], [30.1, [10, 34, 26]]]), l: tr([[11, [0, 0, 0]], [30.1, [0, 0, -2]]]) },
  wait: { p: tr([[30.1, [6, 3, 10]], [36, [4, 3.5, 9]], [43.9, [2, 2.6, 26]]]), l: tr([[30.1, [0, 3.5, -6]], [36, [6, 8, -20]], [43.9, [0, 1.4, 34]]]) },
  tolls: { p: tr([[43.9, [10, 6, 14]], [55, [6, 3, 7]], [66.2, [5, 2.2, 5]]]), l: tr([[43.9, [0, 1, 0]], [55, [3, 1, 0]], [66.2, [2, 1, 1]]]) },
  women: { p: tr([[66.2, [-2, 2.0, 9]], [77.9, [2, 2.0, 9]]]), l: tr([[66.2, [-6, 1.2, 4]], [77.9, [6, 1.2, 4]]]) },
  checks: { p: tr([[77.9, [5.2, 1.8, .6]], [86, [4.4, 1.6, .2]], [94.1, [-3, 1.8, .4]]]), l: tr([[77.9, [4, 1.1, -2]], [86, [4, 1.1, -2.1]], [94.1, [-4, 1, -2]]]) },
  court: { p: tr([[94.1, [-9, 2.4, -2]], [111.6, [-10, 2.2, -4]]]), l: tr([[94.1, [-14, 1.4, -8]], [111.6, [-14, 1.4, -8]]]) },
  penrose: { p: tr([[111.6, [3.6, 2.2, 13]], [125.9, [2.6, 2.0, 11]]]), l: tr([[111.6, [0, 1.6, 8]], [125.9, [0, 1.6, 8]]]) },
  buy: { p: tr([[125.9, [-6.2, 1.8, 6.6]], [137, [-5.0, 1.6, 6.0]]]), l: tr([[125.9, [-8, 1.0, 4]], [137, [-7.6, 1.0, 4]]]) },
  mess: { p: tr([[137, [14, 10, 18]], [150.1, [10, 14, 22]]]), l: tr([[137, [0, 0, 0]], [150.1, [0, 0, 0]]]) },
  end: { p: tr([[150.1, [3, 2.4, 40]], [DUR, [12, 18, 90]]]), l: tr([[150.1, [0, 1.4, 52]], [DUR, [0, 2, 60]]]) },
};
const MOOD = { day: ['#5a86b8', '#9ab8d4', '#e8e0d0', '#fff1dc', 3.0, 1.0, '#c8ccd0', 1.05], eve: ['#2a2a5a', '#8a6a8a', '#f09a6a', '#ff9a5a', 1.8, .6, '#7a6a78', 1.2] };
function mood(k) { const a = MOOD.day, b = MOOD.eve, c = i => new THREE.Color(a[i]).lerp(new THREE.Color(b[i]), k);
  SKY.u.top.value.copy(c(0)); SKY.u.mid.value.copy(c(1)); SKY.u.hor.value.copy(c(2)); sun.color.copy(c(3)); sun.intensity = lerp(a[4], b[4], k); hemi.intensity = lerp(a[5], b[5], k); scene.fog.color.copy(c(6)); renderer.toneMappingExposure = lerp(a[7], b[7], k); sun.position.set(lerp(25, 60, k), lerp(50, 12, k), lerp(18, 30, k)); }
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  mood(id === 'road' ? .35 * (1 - ss(seg(t, 0, 10))) : id === 'mess' ? ss(seg(t, 137, 150)) * .5 : id === 'end' ? .5 + .5 * ss(seg(t, 150, 165)) : 0);
  // stalls: up after the bell, down in the mess
  const up = id === 'road' || id === 'charter' || id === 'wait' ? 0 : id === 'tolls' ? ss(seg(t, T.rings, T.rings + 4)) : id === 'mess' ? 1 - ss(seg(t, T.down - 1, T.down + 3)) : id === 'end' ? 0 : 1;
  STALLS.forEach((st, i) => { const k = clamp01((up * 10 - i * .4) / 4); st.visible = k > .01; st.scale.set(1, Math.max(.01, k), 1); });
  debris.visible = id === 'mess'; bellM.rotation.z = (id === 'wait' || id === 'tolls') && t > T.bell - .5 && t < T.rings + 3 ? Math.sin(t * 5) * .5 : 0;
  // sellers behind their stalls
  sellers.forEach((p, i) => { const [x, z] = POS[i]; p.visible = up > .5 && id !== 'mess'; p.position.set(x, 0, z < 0 ? z - .9 : z + .9); p.rotation.y = z < 0 ? 0 : Math.PI; p.userData.pose(t, { arm: Math.sin(t * 1.3 + i) > .6 ? 'out' : null }); });
  // the crowd: waiting by the cross, then browsing
  crowd.forEach((c, i) => { c.visible = id !== 'road' && id !== 'end' && id !== 'court'; if (id === 'wait' || id === 'charter') { const a = i / 18 * Math.PI * 2; c.position.set(Math.cos(a) * 4, 0, -6 + Math.sin(a) * 3.4); c.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); c.userData.pose(t, {}); }
    else { const u = ((t * .04 + i * .11) % 1); c.position.set(lerp(-13, 13, u), 0, i % 2 ? 1 : 7.2); c.rotation.y = Math.PI / 2; c.userData.pose(t, { walk: t * 6 + i }); } });
  // you
  you.visible = basket.visible = id === 'road' || id === 'women' || id === 'end' || id === 'buy';
  if (id === 'road') { you.position.set(0, 0, lerp(66, 58, seg(t, 0, 11))); you.rotation.y = Math.PI; you.userData.pose(t, { walk: t * 6, arm: 'out' }); }
  if (id === 'women' || id === 'buy') { you.position.set(-6.8, 0, 6.2); you.rotation.y = Math.PI * .95; you.userData.pose(t, { arm: id === 'buy' ? 'out' : null }); }
  if (id === 'end') { you.position.set(0, 0, lerp(40, 60, seg(t, 150, 168))); you.rotation.y = 0; you.userData.pose(t, { walk: t * 6, arm: 'out' }); }
  basket.position.set(you.position.x + (you.rotation.y > 1 ? -.35 : .35), .95, you.position.z + (you.rotation.y > 1 ? -.35 : .35));
  // forestalling on the road (in 'wait'): a man buying from a woman coming in
  forestaller.visible = id === 'wait' && t > 33; forestaller.position.set(-.8, 0, 32); forestaller.rotation.y = 1.2; forestaller.userData.pose(t, { arm: 'out' });
  // tolls: the official with a toll box
  official.visible = id === 'tolls' || id === 'checks'; tollBox.visible = id === 'tolls';
  if (id === 'tolls') { official.position.set(2.4, 0, 1.2); official.rotation.y = -1.2; official.userData.pose(t, { arm: 'out' }); tollBox.position.set(2.0, 0, 1.5); }
  if (id === 'checks') { official.position.set(4.6, 0, -.8); official.rotation.y = Math.PI * .9; official.userData.pose(t, { arm: 'out' }); }
  sbar.rotation.z = id === 'checks' ? Math.sin(t * 2) * .12 * (1 - seg(t, 84, 90)) : 0; yardStick.visible = scales.visible = up > .5 && id !== 'mess';
  // court
  judge.visible = id === 'court'; judge.position.set(-14.4, 0, -9); judge.rotation.y = .5; judge.userData.pose(t, { arm: t > T.closed - 2 ? 'up' : null });
  [crowd[0], crowd[1]].forEach((c, i) => { if (id === 'court') { c.visible = true; c.position.set(-13 + i * 1.4, 0, -6.4 + i * .6); c.rotation.y = Math.PI + .5; c.userData.pose(t, { arm: Math.sin(t * 2 + i) > 0 ? 'out' : null }); } });
  // Penrose: wine poured over the taverner's head
  taverner.visible = id === 'penrose'; taverner.position.set(0, 0, 8); taverner.rotation.y = .3; taverner.userData.pose(t, { arm: t > T.draught - .3 && t < T.head - .3 ? 'up' : null, nod: t > T.head - .2 ? .3 : 0 });
  wine.visible = id === 'penrose' && t > T.head - .3 && t < T.trade + .6; wine.position.set(0, 2.3, 8);
  carter.visible = id === 'road' || id === 'mess'; carter.position.set(id === 'road' ? 1.2 : 6, 0, id === 'road' ? lerp(50, 40, seg(t, 0, 11)) : lerp(0, 18, seg(t, T.down, 150))); carter.rotation.y = id === 'road' ? Math.PI : 0;
  const fp = id === 'checks' ? v3(4, 1.2, -2) : id === 'court' ? v3(-14, 1.4, -8) : id === 'penrose' ? v3(0, 1.6, 8) : id === 'women' ? v3(0, 1.2, 4.5) : id === 'buy' ? v3(-8, 1.0, 4) : Cm.l(t);
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'charter' || id === 'mess' || id === 'end' ? 260 : 150; post.dof.maxCoc = 14;
  post.dof.tiltAmt = id === 'charter' || id === 'mess' ? 9 : 0; post.dof.tiltC = .5; post.dof.tiltW = .12; post.dof.tiltF = .3;
  post.bloom.strength = .35; post.bloom.radius = .6; post.bloom.threshold = .9; V.amt.value = .35; V.warm.value = .05; V.contrast.value = .12; V.sat.value = 1.05; V.fade.value = 1;
}
function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function badge(t, at, text, x, y, size = 46, col = C.cream) { const k = eob(seg(t, at - .1, at + .25)); if (k <= 0) return; g2.save(); g2.translate(x, y); g2.scale(k, k); g2.font = F.cin(size); g2.textAlign = 'center'; g2.textBaseline = 'middle'; const w = g2.measureText(text).width + 50; g2.fillStyle = 'rgba(20,18,28,.85)'; g2.fillRect(-w / 2, -size * .8, w, size * 1.6); g2.strokeStyle = C.gold; g2.lineWidth = 3; g2.strokeRect(-w / 2, -size * .8, w, size * 1.6); g2.fillStyle = col; g2.fillText(text, 0, 3); g2.restore(); }
function milesMap(t) { const k = ss(seg(t, T.six - .5, T.six + .5)) * (1 - ss(seg(t, 29.4, 30))); if (k <= 0) return; g2.save(); g2.globalAlpha = k; const cx = [700, 1220], cy = 560; g2.fillStyle = 'rgba(20,18,28,.75)'; g2.fillRect(440, 380, 1040, 360);
  cx.forEach(x => { g2.strokeStyle = C.gold; g2.lineWidth = 4; g2.setLineDash([12, 10]); g2.beginPath(); g2.arc(x, cy, 120, 0, 7); g2.stroke(); g2.setLineDash([]); g2.fillStyle = C.gold; g2.beginPath(); g2.arc(x, cy, 14, 0, 7); g2.fill(); });
  g2.strokeStyle = C.cream; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(cx[0], cy + 70); g2.lineTo(cx[1], cy + 70); g2.stroke(); g2.font = F.cap(52); g2.textAlign = 'center'; strokeText('6⅔ MILES', 960, cy + 130, C.gold, 10); g2.restore(); }
function overlay(t, s) {
  g2.clearRect(0, 0, W, H); const id = s.id;
  if (id === 'road') { headline(t, .6, 6.2, 'MARKET DAY', 'c. 1300'); if (t > T.eggs) badge(t, T.eggs + .2, "YOU CAN'T SELL YET", 960, 260, 48); }
  if (id === 'charter') { badge(t, T.charter, "THE KING'S CHARTER", 960, 130, 54, C.gold); badge(t, T.bracton, 'BRACTON', 960, 240, 44); milesMap(t); }
  if (id === 'wait') { badge(t, T.bell, 'WAIT FOR THE BELL', 960, 130, 52, C.gold); if (t > T.forest - .2) stamp(t, T.forest, 'FORESTALLING', 960, 280, '#d8402e', -.05, 72); if (t > T.fined - .2) badge(t, T.fined, 'FINED', 960, 420, 50); }
  if (id === 'tolls') { if (t > T.stallage - .2) badge(t, T.stallage, 'STALLAGE', 760, 130, 50, C.gold); if (t > T.pickage - .2) badge(t, T.pickage, 'PICKAGE', 1160, 130, 50, C.gold); }
  if (id === 'women') { badge(t, T.women, 'BUTTER · CHEESE · EGGS · POULTRY', 960, 130, 44); if (t > T.hucksters - .2) badge(t, T.hucksters, 'HUCKSTERS', 960, 250, 54, C.gold); }
  if (id === 'checks') { badge(t, T.counted, 'COUNTED', 480, 130, 42); badge(t, T.ale, 'PRICE CHECKED', 960, 130, 42); badge(t, T.yard, "THE TOWN'S YARD", 1450, 130, 42); }
  if (id === 'court') { badge(t, T.piepowder, 'COURT OF PIEPOWDER', 960, 130, 54, C.gold); if (t > T.feet - .2) badge(t, T.feet, 'pieds poudrés = DUSTY FEET', 960, 250, 44); if (t > T.closed - .3) stamp(t, T.closed, 'SETTLED BY CLOSING', 960, 400, '#3a8a4a', -.05, 60); }
  if (id === 'penrose') { badge(t, T.y1364, 'LONDON · 1364', 960, 130, 50); badge(t, T.penrose, 'JOHN PENROSE · BAD WINE', 960, 240, 46); if (t > T.trade - .2) stamp(t, T.trade, 'BANNED FROM THE TRADE', 960, 400, '#d8402e', -.05, 60); }
  if (id === 'buy') [['salt', 'SALT'], ['knife', 'KNIFE'], ['cloth', 'CLOTH'], ['fish', 'FRIDAY FISH']].forEach(([k2, txt], i) => { if (t > T[k2] - .2) badge(t, T[k2], txt, 420 + i * 360, 130, 42, C.gold); });
  if (id === 'end' && t > T.subscribe - .2 && t < T.title) { const a = eob(seg(t, T.subscribe - .1, T.subscribe + .25)); g2.save(); g2.translate(960, 300); g2.scale(a, a); g2.fillStyle = '#c4302b'; g2.beginPath(); g2.roundRect(-220, -60, 440, 120, 20); g2.fill(); g2.font = F.cin(52); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#fff'; g2.fillText('SUBSCRIBE', 0, 4); g2.restore(); }
  title(t, T.title, DUR, 'A MEDIEVAL', 'MARKET DAY', 'Ordinary Lives · England, c. 1300', 130);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
