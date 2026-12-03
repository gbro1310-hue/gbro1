// Gong Farmer — Ordinary Lives Short, detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome } from './fx.js';
import { M, boxM, house, person, cart } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 55.0;
const SHOTS = [
  { id: 'open', a: 0, b: 7.4 }, { id: 'you', a: 7.4, b: 9.8 }, { id: 'pit', a: 9.8, b: 17.8 }, { id: 'dark', a: 17.8, b: 23.0 },
  { id: 'newgate', a: 23.0, b: 33.2 }, { id: 'danger', a: 33.2, b: 42.9 }, { id: 'end', a: 42.9, b: DUR },
];
const T = { paid: 4.3, gong: 8.2, cess: 11.1, hand: 15.0, bucket: 15.8, lantern: 16.7, smell: 20.9, y1281: 23.9, men: 25.2, five: 26.0, newgate: 28.0, paidwell: 29.4, dangerous: 34.2, y1326: 35.8, raker: 37.8, fell: 38.2, drowned: 40.8, title: 50.6 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.6;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(40, W / H, .2, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#1c2640', .007);
const SKY = skyDome({ top: '#050a1a', mid: '#122040', hor: '#2a3a5a', moonDir: new THREE.Vector3(-.4, .35, -1), moonCol: '#dfe8ff', moonI: 1 }); scene.add(SKY.mesh);
const moon = new THREE.DirectionalLight('#9ab0e0', 2.4); moon.position.set(-30, 50, -40); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
Object.assign(moon.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 160 }); moon.shadow.bias = -.0005; scene.add(moon, moon.target);
const hemi = new THREE.HemisphereLight('#4a5a8a', '#1a1612', 1.1); scene.add(hemi);

// —— the street: two rows of timber houses facing a cobbled lane (running along z) ——
const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 200), M('cobble', '#6a6460', { rep: [6, 40] })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const ROOFS = ['#6a3a2a', '#5a4a40', '#7a4a32', '#4a4048'], WALLS = ['#c8b898', '#d0c0a0', '#b8a888', '#c0b090'];
const HOUSES = [];
let k = 0;
for (const side of [-1, 1]) for (let z = -40; z <= 30; z += 5.2) { const h = house({ x: side * 5.5, z, w: 5, d: 5, h1: 2.8, h2: 2.6 + (k % 3) * .3, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, wall: WALLS[k % 4], roof: ROOFS[k % 4], seed: k, lit: 0, chimney: k % 2 === 0 }); scene.add(h); HOUSES.push(h); k++; }

// —— the cesspit stage (cut-away), away from the street at x = 40 ——
const PX = 40;
const stoneM = M('stone', '#6a6054', { seed: 3, rep: [2, 1] }), muck = new THREE.MeshStandardMaterial({ color: '#3a2e1a', roughness: .35, metalness: .1 });
const pitG = new THREE.Group(); pitG.position.set(PX, 0, 0); scene.add(pitG);
pitG.add(boxM(.6, 4, 4, stoneM, -2.3, -4, 0)); pitG.add(boxM(.6, 4, 4, stoneM, 2.3, -4, 0)); pitG.add(boxM(5.2, 4, .6, stoneM, 0, -4, -2.3)); pitG.add(boxM(5.2, .4, 4.6, stoneM, 0, -4.4, 0));
const sludge = new THREE.Mesh(new THREE.BoxGeometry(4, 1.6, 4), muck); sludge.position.set(0, -3.2, 0); pitG.add(sludge);
// soil around (a block with the pit cut out, front open)
pitG.add(boxM(8, 4.2, 6, M('plaster', '#3a2c20', { seed: 9 }), -6.6, -4.2, -.6)); pitG.add(boxM(8, 4.2, 6, M('plaster', '#3a2c20', { seed: 9 }), 6.6, -4.2, -.6)); pitG.add(boxM(5.2, 4.2, 6, M('plaster', '#3a2c20', { seed: 9 }), 0, -4.2, -5.6));
const pitHouse = house({ x: 0, z: -4.8, w: 6, d: 4, h1: 2.8, h2: 2.4, wall: '#c8b898', roof: '#5a4a40', seed: 77 }); pitG.add(pitHouse);
const ladder = new THREE.Group(); for (const sx of [-.3, .3]) ladder.add(boxM(.08, 4.4, .08, M('wood', '#5a3a20'), sx, -4, 0)); for (let i = 0; i < 8; i++) ladder.add(boxM(.6, .06, .06, M('wood', '#5a3a20'), 0, -3.8 + i * .5, 0)); ladder.position.set(-1.4, 0, -1.6); ladder.rotation.x = -.2; pitG.add(ladder);

// —— Newgate: a stone gatehouse at the north end of the street ——
const gate = new THREE.Group(); scene.add(gate); const gs = M('stone', '#7a7266', { seed: 40, rep: [2, 2] });
gate.add(boxM(4, 13, 7, gs, -5, 0, 0)); gate.add(boxM(4, 13, 7, gs, 5, 0, 0)); gate.add(boxM(14, 4, 7, gs, 0, 8, 0)); for (let i = 0; i < 7; i++) gate.add(boxM(1.2, 1.2, 7.2, gs, -6 + i * 2, 13, 0));
const portc = boxM(6, 8, .3, M('wood', '#2a1c12'), 0, 0, 3.2); gate.add(portc); gate.position.z = -50;

// —— the privy over a pit (for 1326) at x = -40 ——
const privy = new THREE.Group(); privy.position.set(-40, 0, 0); scene.add(privy);
privy.add(boxM(.15, 2.4, 2.4, M('planks', '#6a4a2a'), -1.2, 0, 0)); privy.add(boxM(.15, 2.4, 2.4, M('planks', '#6a4a2a'), 1.2, 0, 0)); privy.add(boxM(2.5, 2.4, .15, M('planks', '#6a4a2a'), 0, 0, -1.2));
const planks = []; for (let i = 0; i < 5; i++) { const p = boxM(2.4, .1, .44, M('planks', '#7a5a36', { seed: i }), 0, -.05, -1 + i * .48); privy.add(p); planks.push(p); }
privy.add(boxM(4, 4, 4, stoneM, 0, -4.2, -3.2)); const priSludge = new THREE.Mesh(new THREE.BoxGeometry(2.4, .2, 2.4), muck); priSludge.position.set(0, -2.6, 0); privy.add(priSludge);
for (const sx of [-1, 1]) privy.add(boxM(.3, 3, 2.6, stoneM, sx * 1.35, -3, 0));
const yard = M('plaster', '#4a3c2c', { seed: 12, rep: [3, 3] });
privy.add(boxM(10, .3, 10, yard, -6.25, -.3, 0)); privy.add(boxM(10, .3, 10, yard, 6.25, -.3, 0)); privy.add(boxM(2.5, .3, 10, yard, 0, -.3, -6.2));

// —— people, lanterns, carts with barrels ——
const you = person({ col: '#5a4a36', leg: '#3a2e24', seed: 1, cap: '#3a3026', belt: '#2a1a10' }); scene.add(you);
const crew = []; for (let i = 0; i < 13; i++) { const p = person({ col: ['#5a4a36', '#4a4030', '#6a5a40'][i % 3], seed: i, cap: '#3a3026', h: .95 }); scene.add(p); crew.push(p); }
const raker = person({ col: '#6a5a40', seed: 5, hood: true }); scene.add(raker);
const lampM = new THREE.MeshStandardMaterial({ color: '#2a2018', emissive: '#ffb050', emissiveIntensity: 3 });
function lantern() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(.18, .26, .18), lampM); g.add(b); const L = new THREE.PointLight('#ffb060', 6, 9, 1.8); g.add(L); g.userData.light = L; return g; }
const lamp = lantern(); scene.add(lamp); const lamps = [0, 1, 2, 3].map(() => { const l = lantern(); scene.add(l); return l; });
const bucketM = M('planks', '#5a3a20');
const bucket = new THREE.Mesh(new THREE.CylinderGeometry(.22, .18, .4, 12), bucketM); bucket.castShadow = true; scene.add(bucket);
const crt = cart(); scene.add(crt); const barrels = [0, 1].map(i => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .9, 14), M('wood', '#5a3a22')); b.castShadow = true; crt.add(b); b.position.set(i ? .25 : -.25, 1.25, -.3 + i * .6); return b; });

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const CAMS = {
  open: { p: tr([[0, [10, 22, 34]], [7.4, [3, 10, 18]]]), l: tr([[0, [0, 3, -10]], [7.4, [0, 2, 4]]]) },
  you: { p: tr([[7.4, [1.6, 1.7, 9.2]], [9.8, [1.2, 1.6, 8.2]]]), l: tr([[7.4, [0, 1.4, 5]], [9.8, [0, 1.4, 5]]]) },
  pit: { p: tr([[9.8, [PX, 1.5, 9]], [17.8, [PX, -.6, 7.5]]]), l: tr([[9.8, [PX, -1.4, -.5]], [17.8, [PX, -2.4, -.5]]]) },
  dark: { p: tr([[17.8, [0, 3.0, 22]], [23, [0, 2.6, 14]]]), l: tr([[17.8, [0, 2.4, -6]], [23, [0, 2.2, -10]]]) },
  newgate: { p: tr([[23, [0, 5, -16]], [33.2, [0, 4, -24]]]), l: tr([[23, [0, 6, -50]], [33.2, [0, 6.5, -50]]]) },
  danger: { p: tr([[33.2, [-40, 2.2, 6.5]], [38, [-40, 1.6, 5.5]], [42.9, [-40, .4, 4.5]]]), l: tr([[33.2, [-40, .2, -.2]], [42.9, [-40, -1.6, -.2]]]) },
  end: { p: tr([[42.9, [2, 4, 16]], [55, [14, 30, 40]]]), l: tr([[42.9, [0, 2, 0]], [55, [0, 3, -12]]]) },
};
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  // windows: lit in the opening, going out; dark street later; a little dawn at the end
  const wl = id === 'open' ? 1.6 * (1 - ss(seg(t, 3, 7))) : 0; HOUSES.forEach((h, i) => h.userData.win.emissiveIntensity = wl * (i % 3 ? 1 : .4));
  const dawn = id === 'end' ? ss(seg(t, 46, 55)) : 0;
  SKY.u.hor.value.set('#2a3a5a').lerp(new THREE.Color('#c88a6a'), dawn); SKY.u.mid.value.set('#122040').lerp(new THREE.Color('#4a4a7a'), dawn); hemi.intensity = 1.1 + dawn * .6; renderer.toneMappingExposure = 1.6 + dawn * .1;
  // you: walking with the lantern; down the pit with the bucket
  you.visible = id === 'open' || id === 'you' || id === 'pit' || id === 'end';
  let lx = 0, ly = -99, lz = 0;
  if (id === 'open' || id === 'you' || id === 'end') { const z = id === 'end' ? 4 : lerp(-6, 5, seg(t, 0, 9.8)); you.position.set(.6, 0, z); you.rotation.y = 0; you.userData.pose(t, { walk: id === 'end' ? null : t * 6, arm: 'out' }); lx = .9; ly = 1.0; lz = z + .55; }
  if (id === 'pit') { const climb = ss(seg(t, 10, 13)); you.position.set(PX - 1.2, lerp(0, -2.6, climb), -1.1); you.rotation.y = Math.PI / 6; you.userData.pose(t, { arm: t > T.hand - .4 ? 'up' : 'out' }); lx = PX - .2; ly = -1.2; lz = -.6; }
  if (id === 'danger') { lx = -41.1; ly = 1.6; lz = 1.3; }
  lamp.position.set(lx, ly, lz); lamp.visible = ly > -50; lamp.userData.light.intensity = 6 + Math.sin(t * 9) * .6;
  bucket.visible = id === 'pit'; if (id === 'pit') { const u = (t * .5) % 1, up = Math.sin(u * Math.PI); bucket.position.set(PX - .6, -2.4 + up * 2.8, -.8); }
  // the cart with barrels in the dark street
  crt.visible = id === 'dark' || id === 'end'; crt.position.set(-.6, 0, id === 'dark' ? lerp(4, -4, seg(t, 17.8, 23)) : 2); crt.rotation.y = Math.PI;
  // Newgate: thirteen men with lanterns gathering at the gate
  crew.forEach((p, i) => { p.visible = id === 'newgate'; const row = Math.floor(i / 5), col = i % 5; const u = ss(seg(t, 23 + i * .15, 26 + i * .15)); p.position.set(-4 + col * 2, 0, lerp(-30, -44 + row * 1.6, u)); p.rotation.y = Math.PI; p.userData.pose(t, { walk: u < 1 ? t * 6 + i : null, arm: i % 3 === 0 ? 'out' : null }); });
  lamps.forEach((l, i) => { l.visible = id === 'newgate'; const p = crew[i * 3]; l.position.set(p.position.x + .3, 1.0, p.position.z - .5); l.userData.light.intensity = 9; });
  // 1326: the planks give way
  raker.visible = id === 'danger'; const brk = ss(seg(t, T.fell - .2, T.fell + .8));
  planks.forEach((p, i) => { const fall = i === 2 || i === 3 ? brk : 0; p.position.y = -.05 - fall * 2.2; p.rotation.x = fall * (i === 2 ? .9 : -.7); });
  raker.position.set(-40, lerp(0, -2.4, brk), .1); raker.rotation.y = .3; raker.userData.pose(t, { arm: brk > .1 ? 'up' : null, nod: brk * .4 });
  // post
  const fp = id === 'pit' ? v3(PX - .8, -1.6, -.8) : id === 'danger' ? v3(-40, -.4, 0) : id === 'newgate' ? v3(0, 2, -42) : id === 'you' ? you.position.clone().setY(1.3) : Cm.l(t);
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'open' || id === 'end' ? 240 : 160; post.dof.maxCoc = 16;
  post.dof.tiltAmt = id === 'open' || id === 'end' ? 10 : 0; post.dof.tiltC = .5; post.dof.tiltW = .12; post.dof.tiltF = .3;
  post.bloom.strength = .55; post.bloom.radius = .6; post.bloom.threshold = .8; V.amt.value = .45; V.warm.value = .03; V.contrast.value = .14; V.sat.value = .95; V.fade.value = 1;
}
function overlay(t, s) {
  g2.clearRect(0, 0, W, H);
  if (s.id === 'you') { const k = eob(seg(t, T.gong - .2, T.gong + .2)); if (k > 0) { g2.save(); g2.translate(W / 2, 360); g2.scale(k, k); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cap(120); strokeText('GONG FARMER', 0, 0, C.gold, 18); g2.restore(); } }
  if (s.id === 'pit') { label(t, T.hand, 'BY HAND', W / 2, 300, 64); label(t, T.bucket, 'BY BUCKET', W / 2, 390, 64); label(t, T.lantern, 'BY LANTERN', W / 2, 480, 64); }
  if (s.id === 'newgate') { if (t > T.men - .3) { g2.save(); g2.textAlign = 'center'; g2.textBaseline = 'middle'; const k = eob(seg(t, T.men - .2, T.men + .2)); g2.font = F.cap(110); strokeText('13 MEN', W / 2, 300, C.gold, 16); if (t > T.five - .2) { g2.font = F.cap(84); strokeText('5 NIGHTS', W / 2, 420, '#ffffff', 14); } g2.restore(); } label(t, T.newgate, 'NEWGATE PRISON · 1281', W / 2, 540, 46); }
  if (s.id === 'danger' && t > T.y1326 - .3) stamp(t, T.y1326, '1326', W / 2, 300, '#d8402e', -.06, 100);
  if (s.id === 'danger' && t > T.raker - .3) label(t, T.raker, 'RICHARD THE RAKER', W / 2, 450, 56);
  title(t, T.title, DUR, 'THE', 'GONG FARMER', 'Ordinary Lives · London, 1300s', 120);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
