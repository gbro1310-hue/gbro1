// Rushes — Ordinary Lives Short, detailed 3D (three.js + d3kit.js), overlay text from flatlib.js. Erasmus on English rush floors (1520s).
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome } from './fx.js';
import { M, boxM, house, person } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 52.5;
const SHOTS = [
  { id: 'open', a: 0, b: 6.3 }, { id: 'rushes', a: 6.3, b: 13.3 }, { id: 'fresh', a: 13.3, b: 21.5 }, { id: 'erasmus', a: 21.5, b: 29.2 },
  { id: 'list', a: 29.2, b: 37.2 }, { id: 'unhealthy', a: 37.2, b: 41.8 }, { id: 'end', a: 41.8, b: DUR },
];
const T = { soft: 4.6, carpet: 7.4, rushes: 8.4, reeds: 9.5, fresh: 14.2, sweet: 15.7, top1: 18.4, top2: 20.1, erasmus: 23.0, under: 24.9, twenty: 28.1, beer: 30.0, grease: 30.8, fish: 31.8, spit: 33.0, dogs: 34.8, cats: 35.4, unhealthy: 40.5, title: 49.1 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(42, W / H, .05, 1500);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#c8c0b0', .01);
const SKY = skyDome({ top: '#5a86b8', mid: '#9ab8d4', hor: '#e8e0d0', moonDir: new THREE.Vector3(.5, .4, -.6), moonCol: '#fff0d0', moonI: .5 }); scene.add(SKY.mesh);
const sun = new THREE.DirectionalLight('#fff1dc', 3.2); sun.position.set(-14, 22, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 80 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#c8dcf0', '#5a4a3a', .9); scene.add(hemi);

// —— outside: a street with the house you enter (front at z = 6) ——
const street = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), M('cobble', '#8a8070', { rep: [40, 40] })); street.rotation.x = -Math.PI / 2; street.receiveShadow = true; scene.add(street);
for (let i = -3; i <= 3; i++) if (i !== 0) scene.add(house({ x: i * 6, z: 0, w: 5.6, d: 12, h1: 3, h2: 2.8 + (i % 2) * .3, wall: ['#d8c8a8', '#e0d4b8', '#c8b898'][(i + 3) % 3], roof: ['#7a4a32', '#6a4a3a', '#5a4a48'][(i + 3) % 3], seed: i + 10, chimney: true }));
// —— the room: an open-fronted interior (the house at x = 0), plastered walls, timber, a window, a table ——
const room = new THREE.Group(); scene.add(room);
const pl = M('plaster', '#d8ccb0', { seed: 4, rep: [2, 1] }), beam = M('wood', '#4a3220', { seed: 3 });
room.add(boxM(6, 5, .3, pl, 0, 0, -6)); room.add(boxM(.3, 5, 12, pl, -3, 0, 0)); room.add(boxM(.3, 5, 12, pl, 3, 0, 0)); room.add(boxM(6.4, .3, 12.4, pl, 0, 5, 0));
// front wall with a door gap
room.add(boxM(2.4, 5, .3, pl, -1.8, 0, 6)); room.add(boxM(2.4, 5, .3, pl, 1.8, 0, 6)); room.add(boxM(1.2, 2.6, .3, pl, 0, 2.4, 6));
for (const z of [-4, -1, 2, 5]) room.add(boxM(6, .25, .25, beam, 0, 4.7, z));
for (const x of [-2.85, 2.85]) for (const z of [-5.8, -2, 2, 5.8]) room.add(boxM(.2, 5, .2, beam, x, 0, z));
const winGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.6), new THREE.MeshBasicMaterial({ color: '#fff4d8' })); winGlow.position.set(-2.84, 2.6, -1); winGlow.rotation.y = Math.PI / 2; room.add(winGlow);
const winL = new THREE.SpotLight('#fff0d0', 40, 14, .7, .6, 1.4); winL.position.set(-2.6, 2.8, -1); winL.target.position.set(1, 0, 0); winL.castShadow = true; winL.shadow.mapSize.set(1024, 1024); room.add(winL, winL.target);
room.add(boxM(3.2, .1, 1, M('wood', '#6a4a2a'), .6, .8, -3.5)); for (const [x, z] of [[-.8, -3.9], [2, -3.9], [-.8, -3.1], [2, -3.1]]) room.add(boxM(.1, .8, .1, beam, x, 0, z));
room.add(boxM(2.6, .45, .4, M('wood', '#5a3a22'), .6, 0, -2.6));
const inner = new THREE.PointLight('#ffd8a8', 6, 12, 1.6); inner.position.set(0, 3.6, 0); room.add(inner);
// the floor: beaten earth (y = 0) inside the room
room.add(boxM(5.7, .02, 11.7, M('plaster', '#4a3a28', { seed: 8 }), 0, 0, 0));

// —— rushes: three instanced layers (old brown, middle, fresh green) ——
function rushLayer(n, y, cols, seed, area = [5.4, 11.4]) {
  const g = new THREE.BoxGeometry(.7, .018, .03), m = new THREE.MeshStandardMaterial({ roughness: .9 }), inst = new THREE.InstancedMesh(g, m, n), d = new THREE.Object3D(), c = new THREE.Color();
  let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < n; i++) { d.position.set((r() - .5) * area[0], y + r() * .03, (r() - .5) * area[1]); d.rotation.set((r() - .5) * .2, r() * Math.PI, (r() - .5) * .2); d.scale.set(.6 + r() * .8, 1, 1); d.updateMatrix(); inst.setMatrixAt(i, d.matrix); c.set(cols[Math.floor(r() * cols.length)]); inst.setColorAt(i, c); }
  inst.castShadow = true; inst.receiveShadow = true; return inst;
}
const L0 = rushLayer(2600, .03, ['#5a4628', '#4a3a22', '#6a5430'], 3), L1 = rushLayer(2600, .07, ['#8a7440', '#9a8048', '#7a6a3a'], 7), L2 = rushLayer(2600, .11, ['#a8b05a', '#90a04a', '#c0b868'], 11);
room.add(L0, L1, L2);
// things in the bottom layer (shown in 'list')
const things = new THREE.Group(); room.add(things);
const beer = new THREE.Mesh(new THREE.CircleGeometry(.5, 24), new THREE.MeshStandardMaterial({ color: '#6a4214', roughness: .1, metalness: .2 })); beer.rotation.x = -Math.PI / 2; beer.position.set(-.8, .045, 3.2); things.add(beer);
const grease = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), M(null, '#d8c890', { rough: .3 })); grease.scale.y = .3; grease.position.set(.4, .05, 3.6); things.add(grease);
const fish = new THREE.Group(); fish.add(boxM(.7, .03, .03, M(null, '#efe6d0'), 0, 0, 0)); for (let i = 0; i < 7; i++) { const r = boxM(.02, .02, .22, M(null, '#efe6d0'), -.28 + i * .09, 0, 0); fish.add(r); } const fh = new THREE.Mesh(new THREE.ConeGeometry(.08, .2, 8), M(null, '#e0d8c0')); fh.rotation.z = Math.PI / 2; fh.position.x = .42; fish.add(fh); fish.position.set(1.2, .06, 3.0); fish.rotation.y = .5; things.add(fish);
const spit = new THREE.Mesh(new THREE.CircleGeometry(.12, 16), new THREE.MeshStandardMaterial({ color: '#cfd8c8', roughness: .05 })); spit.rotation.x = -Math.PI / 2; spit.position.set(-.1, .05, 2.6); things.add(spit);
function beast(col, s) { const g = new THREE.Group(), m = M(null, col, { rough: .9 }); const b = new THREE.Mesh(new THREE.SphereGeometry(.35, 12, 8), m); b.scale.set(1.6, .8, .7); b.position.y = .5; b.castShadow = true; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), m); h.position.set(.6, .7, 0); g.add(h);
  for (const [x, z] of [[-.35, -.15], [-.35, .15], [.35, -.15], [.35, .15]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .4, 6), m); l.position.set(x, .2, z); g.add(l); } const tail = new THREE.Mesh(new THREE.CylinderGeometry(.03, .02, .5, 6), m); tail.rotation.z = 1; tail.position.set(-.7, .65, 0); g.add(tail);
  for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.06, .14, 6), m); e.position.set(.62, .88, sz * .09); g.add(e); } g.scale.setScalar(s); return g; }
const dog = beast('#6a5a4a', 1.1), cat = beast('#3a3430', .55); room.add(dog, cat);
// you, and a woman scattering fresh rushes from a basket
const you = person({ col: '#3f7a46', seed: 1, hood: true }); scene.add(you);
const maid = person({ col: '#7a3a2a', seed: 2, cap: '#efe6d0', belt: '#3a2a1a' }); room.add(maid);
const basket = new THREE.Mesh(new THREE.CylinderGeometry(.28, .2, .3, 12), M('thatch', '#a8884a')); room.add(basket);
const falling = rushLayer(60, 0, ['#a8b05a', '#c0b868'], 21, [.6, .6]); room.add(falling);
// the cut-away of the floor layers (erasmus): a slab stack in front of the camera
const slab = new THREE.Group(); room.add(slab); const SL = ['#3a2a18', '#5a4428', '#7a6038', '#9a7c48', '#b89a58', '#b8c060'];
SL.forEach((c, i) => slab.add(boxM(1.6, .1, 1.0, M('thatch', c, { seed: 30 + i }), 0, i * .1, 0))); slab.position.set(.4, .15, 3.4); slab.scale.set(1.2, 1.6, 1.2); const slabL = new THREE.PointLight('#fff0d0', 5, 4, 1.5); slabL.position.set(1.2, 1.2, 4.6); room.add(slabL);

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const CAMS = {
  open: { p: tr([[0, [3, 2.2, 16]], [6.3, [.3, 1.7, 9]]]), l: tr([[0, [0, 2.2, 6]], [6.3, [0, 1.4, 4]]]) },
  rushes: { p: tr([[6.3, [1.4, .35, 4.6]], [13.3, [-.6, .3, 3.4]]]), l: tr([[6.3, [0, .1, 1]], [13.3, [-.4, .1, 0]]]) },
  fresh: { p: tr([[13.3, [1.8, 1.6, 4.6]], [21.5, [1.2, 1.2, 3.6]]]), l: tr([[13.3, [0, .6, 0]], [21.5, [0, .4, .4]]]) },
  erasmus: { p: tr([[21.5, [1.7, 1.1, 5.6]], [29.2, [1.3, .9, 5.3]]]), l: tr([[21.5, [.4, .45, 3.4]], [29.2, [.4, .4, 3.4]]]) },
  list: { p: tr([[29.2, [.3, 2.0, 6.6]], [37.2, [.4, 1.5, 5.8]]]), l: tr([[29.2, [.2, .05, 2.9]], [37.2, [.3, .1, 2.7]]]) },
  unhealthy: { p: tr([[37.2, [0, 2.2, 5.0]], [41.8, [0, 1.8, 5.0]]]), l: tr([[37.2, [0, .6, -2]], [41.8, [0, .6, -2]]]) },
  end: { p: tr([[41.8, [0, 1.8, 5.0]], [45.5, [0, 1.7, 7.6]], [DUR, [5, 7, 18]]]), l: tr([[41.8, [0, .6, -2]], [45.5, [0, 1.2, 0]], [DUR, [0, 2.5, 2]]]) },
};
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  // the fresh layer: hidden until it is thrown down
  L2.visible = !(id === 'rushes' || (id === 'fresh' && t < T.top1)) ; L1.visible = !(id === 'fresh' && t < T.sweet);
  slab.visible = slabL.visible = id === 'erasmus'; if (id === 'list') { L1.visible = L2.visible = false; } slab.children.forEach((c, i) => c.visible = t > 22 + i * .5);
  things.visible = id === 'list'; beer.visible = t > T.beer - .2; grease.visible = t > T.grease - .2; fish.visible = t > T.fish - .2; spit.visible = t > T.spit - .2;
  dog.visible = id === 'list' && t > T.dogs - .5; cat.visible = id === 'list' && t > T.cats - .4; dog.position.set(lerp(3.5, 1.6, ss(seg(t, T.dogs - .5, T.dogs + 1))), 0, 2.2); dog.rotation.y = Math.PI; cat.position.set(-1.6, 0, 2.0); cat.rotation.y = -.4;
  // the maid with the basket
  maid.visible = basket.visible = falling.visible = id === 'fresh'; maid.position.set(-.8, 0, .4); maid.rotation.y = .7; maid.userData.pose(t, { arm: 'out' }); basket.position.set(-.45, .95, .75);
  const fk = (t * 1.2) % 1; falling.position.set(-.1, lerp(.9, .1, fk), .9);
  // you walk in
  you.visible = id === 'open'; you.position.set(0, 0, lerp(10, 5.2, ss(seg(t, 0, 6)))); you.rotation.y = Math.PI; you.userData.pose(t, { walk: t * 6 });
  // the room gets darker and greener for 'unhealthy'
  const sick = id === 'unhealthy' ? ss(seg(t, 37.2, 40.6)) : id === 'end' ? 1 - ss(seg(t, 41.8, 45)) : 0;
  inner.color.set('#ffd8a8').lerp(new THREE.Color('#8aa070'), sick); inner.intensity = 6 - sick * 3; winL.intensity = 40 - sick * 25; scene.fog.color.set('#c8c0b0').lerp(new THREE.Color('#5a6048'), sick); scene.fog.density = .01 + sick * .05;
  const fp = id === 'rushes' ? v3(0, .1, 2) : id === 'erasmus' ? v3(.4, .3, 3.4) : id === 'list' ? v3(.2, .05, 3.0) : id === 'fresh' ? v3(-.2, .5, .8) : Cm.l(t);
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'end' ? 220 : 120; post.dof.maxCoc = 18; post.dof.tiltAmt = id === 'end' ? 10 : 0; post.dof.tiltC = .5; post.dof.tiltW = .12; post.dof.tiltF = .3;
  post.bloom.strength = .4; post.bloom.radius = .6; post.bloom.threshold = .88; V.amt.value = .4; V.warm.value = .06; V.contrast.value = .14; V.sat.value = 1.05 - sick * .3; V.fade.value = 1;
}
function overlay(t, s) {
  g2.clearRect(0, 0, W, H); const id = s.id;
  if (id === 'rushes' && t > T.carpet - .3 && t < T.rushes - .2) stamp(t, T.carpet, 'NOT A CARPET', W / 2, 360, '#d8402e', -.06, 80);
  if (id === 'rushes' && t > T.rushes - .2) { const k = eob(seg(t, T.rushes - .2, T.rushes + .2)); g2.save(); g2.translate(W / 2, 360); g2.scale(k, k); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cap(140); strokeText('RUSHES', 0, 0, C.gold, 18); g2.font = F.it(56); strokeText('dried river reeds', 0, 110, C.cream, 9); g2.restore(); }
  if (id === 'fresh') { label(t, T.sweet, 'FRESH = SWEET', W / 2, 320, 60); if (t > T.top1 - .2) stamp(t, T.top1, '+ A NEW LAYER', W / 2, 440, '#3a8a4a', -.05, 66); if (t > T.top2 - .2) stamp(t, T.top2, '+ AND ANOTHER', W / 2, 560, '#3a8a4a', .05, 60); }
  if (id === 'erasmus') { label(t, T.erasmus, 'ERASMUS · 1520s', W / 2, 300, 60); if (t > T.twenty - .2) stamp(t, T.twenty, 'UP TO 20 YEARS', W / 2, 440, '#d8402e', -.05, 74); }
  if (id === 'list') [['beer', 'BEER'], ['grease', 'GREASE'], ['fish', 'FISH BONES'], ['spit', 'SPIT'], ['dogs', 'DOGS & CATS']].forEach(([k, txt], i) => { if (t > T[k] - .2) label(t, T[k], txt, W / 2, 260 + i * 90, 58); });
  if (id === 'unhealthy' && t > T.unhealthy - .3) stamp(t, T.unhealthy, 'UNHEALTHY', W / 2, 360, '#d8402e', -.06, 96);
  title(t, T.title, DUR, 'THE FLOOR OF', 'RUSHES', 'Ordinary Lives · England, 1520s', 150);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
