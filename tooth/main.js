// The Tooth-Drawer — Ordinary Lives Short, detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome, particles, flick } from './fx.js';
import { M, boxM, house, person } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 68.0;
const SHOTS = [
  { id: 'open', a: 0, b: 4.2 }, { id: 'year', a: 4.2, b: 9.2 }, { id: 'worm', a: 9.2, b: 13.7 }, { id: 'cure', a: 13.7, b: 21.0 },
  { id: 'crack', a: 21.0, b: 27.9 }, { id: 'pain', a: 27.9, b: 30.7 }, { id: 'market', a: 30.7, b: 34.0 }, { id: 'necklace', a: 34.0, b: 38.9 },
  { id: 'stool', a: 38.9, b: 49.0 }, { id: 'pull', a: 49.0, b: 57.2 }, { id: 'end', a: 57.2, b: DUR },
];
const T = { worm: 1.5, year: 5.3, week: 8.9, tworm: 10.5, eats: 11.5, cure: 14.5, henbane: 16.2, poison: 17.0, smoke: 19.2, crack: 21.3, bits: 22.6, proof: 24.5, leaving: 26.9,
  pain: 28.4, notleave: 29.5, market: 31.3, drawer: 33.1, necklace: 35.5, teeth: 37.9, noroom: 40.0, stool: 41.2, sit: 43.2, crowd: 44.3, show: 46.6,
  nothing: 49.7, pliers: 52.2, head: 53.7, pull: 56.1, claps: 58.3, subscribe: 63.9, title: 64.6 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(42, W / H, .02, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#c8c8c0', .012);
const SKY = skyDome({ top: '#4a78b0', mid: '#9ab8d8', hor: '#f0e0c8', moonDir: new THREE.Vector3(.5, .3, -1), moonCol: '#fff0d0', moonI: .5 }); scene.add(SKY.mesh);
const sun = new THREE.DirectionalLight('#ffecd0', 2.3); sun.position.set(25, 30, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 150 }); sun.shadow.bias = -.0005; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#c8d4e0', '#4a4030', .8); scene.add(hemi);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), M('thatch', '#6a8040', { rep: [90, 90] })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; ground.receiveShadow = true; scene.add(ground);
const WALLS = ['#d8c8a8', '#e0d4b8', '#c8b490', '#d4c09c'], ROOFS = ['#8a7a50', '#9a8a5a', '#7a6a44', '#8a7040'];

// —— people helpers: reach the arms/legs/hips of a d3kit person ——
const parts = p => { const hips = p.children[0]; const legs = hips.children.slice(0, 2); const arms = hips.children.filter(c => c.isGroup && Math.abs(c.position.y - .82) < .01 && Math.abs(Math.abs(c.position.x) - .23) < .01); const head = hips.children.find(c => c.isGroup && Math.abs(c.position.y - 1.08) < .01); return { hips, legs, arms, head }; };
function sit(p, h = .5) { const P = parts(p); P.hips.position.y = h; P.legs.forEach(L => L.rotation.x = -1.45); }
// toothache kerchief: a cloth tied under the jaw, knotted on top of the head
function kerchief(p) { const P = parts(p); const cm = M(null, '#ece4d0', { rough: .95 }); const band = new THREE.Mesh(new THREE.TorusGeometry(.17, .035, 8, 24), cm); band.scale.set(1, 1.15, 1); band.position.y = -.01; P.head.add(band);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), cm); ear.position.set(s * .04, .2, 0); ear.scale.set(1, .7, .6); P.head.add(ear); } }

// —— the cottage (x = 100): floor, walls, hearth, table, a dish over a candle ——
const CT = new THREE.Group(); CT.position.set(100, 0, 0); scene.add(CT);
const plank = M('planks', '#5a4028', { rep: [3, 3] }), daub = M('plaster', '#b8a688', { seed: 4, rep: [2, 1] });
const cfl = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), M('stone', '#6a5a48', { rep: [4, 4] })); cfl.rotation.x = -Math.PI / 2; cfl.receiveShadow = true; CT.add(cfl);
CT.add(boxM(8, 3.2, .2, daub, 0, 0, -3)); CT.add(boxM(.2, 3.2, 8, daub, -3.5, 0, 0)); CT.add(boxM(.2, 3.2, 8, daub, 3.5, 0, 0)); CT.add(boxM(8, .2, 8, plank, 0, 3.2, 0)); CT.add(boxM(8, 3.2, .2, daub, 0, 0, 4));
for (const x of [-2, 0, 2]) CT.add(boxM(.22, .22, 8, M('wood', '#3a2818'), x, 2.98, 0));
// hearth in the back-left corner
const hearth = new THREE.Group(); hearth.position.set(-2.2, 0, -2.2); CT.add(hearth); hearth.add(boxM(1.6, .25, 1.2, M('stone', '#7a6e60')));
for (let i = 0; i < 5; i++) { const l = boxM(.12, .12, .9, M('wood', '#2a1a10'), 0, .25, 0); l.rotation.y = i * .63; hearth.add(l); }
const embers = new THREE.Mesh(new THREE.SphereGeometry(.35, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff8a30' })); embers.position.y = .25; embers.scale.y = .5; hearth.add(embers);
const fireL = new THREE.PointLight('#ff9a50', 9, 9, 1.6); fireL.position.set(-2.2, 1, -2.0); fireL.castShadow = true; CT.add(fireL);
const fireP = particles(60, (i, t, o) => { const u = (t * .9 + i / 60) % 1; o.x = -2.2 + Math.sin(i * 7.1 + t * 3) * .18 * (1 - u); o.y = .35 + u * .9; o.z = -2.2 + Math.cos(i * 3.3) * .15; o.a = (1 - u) * .9; o.s = .18 * (1 - u * .6); o.r = 1; o.g = .55 - u * .3; o.b = .15; }, { soft: 1 }); CT.add(fireP);
// table, stool, dish
CT.add(boxM(1.6, .08, .9, M('wood', '#6a4a2a'), .6, .78, -.2)); for (const [x, z] of [[-.1, -.55], [1.3, -.55], [-.1, .15], [1.3, .15]]) CT.add(boxM(.08, .78, .08, M('wood', '#4a3020'), x, 0, z));
const stoolC = new THREE.Group(); stoolC.position.set(.6, 0, .75); CT.add(stoolC); stoolC.add(boxM(.42, .06, .42, M('wood', '#6a4a2a'), 0, .44, 0)); for (const [x, z] of [[-.15, -.15], [.15, -.15], [-.15, .15], [.15, .15]]) stoolC.add(boxM(.05, .44, .05, M('wood', '#4a3020'), x, 0, z));
const DISH = new THREE.Vector3(100.6, .86, -.15);
const dish = new THREE.Mesh(new THREE.CylinderGeometry(.13, .08, .05, 20, 1, true), M('plaster', '#8a5a3a', { seed: 8 })); dish.position.set(.6, 1.02, -.15); dish.material.side = THREE.DoubleSide; CT.add(dish);
const dishB = new THREE.Mesh(new THREE.CircleGeometry(.08, 20), M('plaster', '#7a4a2a')); dishB.rotation.x = -Math.PI / 2; dishB.position.set(.6, .997, -.15); CT.add(dishB);
for (const s of [-1, 1]) for (const r of [-1, 1]) CT.add(boxM(.02, .16, .02, M(null, '#2a2420', { metal: .6 }), .6 + s * .12, .82, -.15 + r * .12));
const candle = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .07, 10), M(null, '#e8dcc0')); candle.position.set(.6, .855, -.15); CT.add(candle);
const flameM = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd080' })); flameM.scale.y = 2.2; flameM.position.set(.6, .91, -.15); CT.add(flameM);
const candleL = new THREE.PointLight('#ffc070', 1.6, 3, 1.5); candleL.position.set(.6, 1.05, .05); CT.add(candleL);
const seedM = M(null, '#3a2a20', { rough: .6 }), bitM = new THREE.MeshStandardMaterial({ color: '#e8e0d0', roughness: .6 });
const seeds = [], bits = []; for (let i = 0; i < 18; i++) { const a = i * 2.4, r = .02 + (i % 5) * .012; const s = new THREE.Mesh(new THREE.SphereGeometry(.0065, 6, 5), seedM); s.scale.set(1.2, .8, 1); s.position.set(.6 + Math.cos(a) * r, 1.005, -.15 + Math.sin(a) * r); CT.add(s); seeds.push(s);
  const b = new THREE.Mesh(new THREE.TorusGeometry(.008, .003, 5, 10, 4.2), bitM); CT.add(b); bits.push({ m: b, a, r, k: i }); }
const smoke = particles(90, (i, t, o) => { const u = (t * .22 + i / 90) % 1; o.x = 100.6 + Math.sin(i * 5.3 + t * .8 + u * 4) * .05 * (1 + u * 3); o.y = 1.03 + u * .9; o.z = -.15 + Math.cos(i * 2.1 + u * 3) * .05 * (1 + u * 2); o.a = Math.sin(u * Math.PI) * .32 * smoke.userData.k; o.s = .05 + u * .22; o.r = o.g = o.b = .78; }, { soft: 1, blend: THREE.NormalBlending }); smoke.userData.k = 0; scene.add(smoke);
const you = person({ col: '#5a6a3a', seed: 1, belt: '#3a2a1a', hair: '#4a3020' }); kerchief(you); scene.add(you);

// —— the tooth-worm (x = 200): a giant molar, cut open, with a worm inside ——
const TW = new THREE.Group(); TW.position.set(200, 0, 0); scene.add(TW);
const ivory = new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: .45 });
const crownG = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(.6, 0), new THREE.Vector2(.78, .3), new THREE.Vector2(.8, .7), new THREE.Vector2(.7, 1.0), new THREE.Vector2(.45, 1.12), new THREE.Vector2(.2, 1.02), new THREE.Vector2(0, 1.08)], 32, 0, Math.PI * 1.5);
const crown = new THREE.Mesh(crownG, ivory); crown.material.side = THREE.DoubleSide; crown.position.y = 1.6; crown.castShadow = true; TW.add(crown);
for (const s of [-1, 1]) { const rt = new THREE.Mesh(new THREE.ConeGeometry(.3, 1.6, 16), ivory); rt.rotation.x = Math.PI; rt.rotation.z = s * .12; rt.position.set(s * .32, .85, 0); rt.castShadow = true; TW.add(rt); }
const pulp = new THREE.Mesh(new THREE.SphereGeometry(.5, 20, 14), new THREE.MeshStandardMaterial({ color: '#7a3a2a', roughness: .8 })); pulp.scale.set(1, .8, 1); pulp.position.y = 2.1; TW.add(pulp);
const holeM = new THREE.Mesh(new THREE.CircleGeometry(.16, 16), new THREE.MeshStandardMaterial({ color: '#2a1810' })); holeM.rotation.x = -Math.PI / 2; holeM.position.set(-.2, 2.73, .25); TW.add(holeM);
const wormSeg = []; const wormM = new THREE.MeshStandardMaterial({ color: '#d8b8a0', roughness: .5 }); for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.065 - i * .0025, 10, 8), wormM); TW.add(m); wormSeg.push(m); }
const twL = new THREE.SpotLight('#fff4e0', 9, 14, .45, .5, 1.2); twL.position.set(2.5, 5, 4); twL.target.position.set(0, 1.8, 0); TW.add(twL, twL.target);
const twBack = boxM(12, 10, .2, M('plaster', '#2a2228', { seed: 2 }), 0, 0, -3); TW.add(twBack);
const twFloor = new THREE.Mesh(new THREE.CircleGeometry(4, 32), M('plaster', '#3a3034')); twFloor.rotation.x = -Math.PI / 2; twFloor.position.y = .01; twFloor.receiveShadow = true; TW.add(twFloor);

// —— the market square (x = -60): houses round a square, a stall, the tooth-drawer's stool ——
const MK = new THREE.Group(); MK.position.set(-60, 0, 0); scene.add(MK);
const cobble = new THREE.Mesh(new THREE.CircleGeometry(16, 40), M('stone', '#9a8e7c', { rep: [10, 10] })); cobble.rotation.x = -Math.PI / 2; cobble.position.y = .005; cobble.receiveShadow = true; MK.add(cobble);
let k = 0; for (let a = 0; a < 6.28; a += .42) { const r = 15 + (k % 2) * 1.2; MK.add(house({ x: Math.cos(a) * r, z: Math.sin(a) * r, w: 5.2, d: 5, h1: 3.2 + (k % 3) * .6, h2: 2.4, wall: WALLS[k % 4], roof: ROOFS[k % 4], seed: 60 + k, chimney: k % 2 === 1, ry: -a - Math.PI / 2, shop: k % 3 === 0 })); k++; }
const mst = M('stone', '#b8ac94', { seed: 12, rep: [4, 2] }); const mcross = new THREE.Group(); mcross.position.set(4, 0, -6); MK.add(mcross); mcross.add(boxM(2, .5, 2, mst)); mcross.add(boxM(.35, 3.6, .35, mst, 0, .5, 0)); mcross.add(boxM(1.3, .3, .3, mst, 0, 3.4, 0));
// stalls with awnings
for (const [x, z, ry, col] of [[-7, -4, .6, '#a83a2a'], [7.5, 2, -1.2, '#3a5a8a'], [-6, 6, 2.4, '#c8a040']]) { const S = new THREE.Group(); S.position.set(x, 0, z); S.rotation.y = ry; MK.add(S); S.add(boxM(2.2, .9, 1, M('wood', '#6a4a2a'))); const aw = boxM(2.6, .06, 1.5, M(null, col), 0, 2.1, .2); aw.rotation.x = -.25; S.add(aw); for (const sx of [-1.1, 1.1]) S.add(boxM(.08, 2.1, .08, M('wood', '#4a3020'), sx, 0, -.4));
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), M(null, ['#c84a2a', '#8aa040', '#e0b040'][i % 3])); f.position.set(-.8 + i * .32, .99, 0); S.add(f); } }
// the stool in the open square
const SPOT = new THREE.Vector3(-60, 0, 2);
const stool = new THREE.Group(); stool.position.copy(SPOT); scene.add(stool); stool.add(boxM(.45, .07, .45, M('wood', '#6a4a2a'), 0, .44, 0)); for (const [x, z] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) stool.add(boxM(.06, .44, .06, M('wood', '#4a3020'), x, 0, z));
// the tooth-drawer: hat, belt, a necklace of teeth, iron pliers
const drawer = person({ col: '#6a2a3a', seed: 32, hat: '#2a1a14', belt: '#c9a14a', leg: '#2a2226' }); scene.add(drawer);
{ const P = parts(drawer); const cord = new THREE.Mesh(new THREE.TorusGeometry(.2, .008, 6, 30), M(null, '#3a2a1a')); cord.rotation.x = Math.PI / 2 - .55; cord.position.set(0, .82, .06); cord.scale.set(1, .8, 1); P.hips.add(cord);
  for (let i = 0; i < 13; i++) { const a = Math.PI * (.12 + .76 * i / 12); const tth = new THREE.Group(); const cr = new THREE.Mesh(new THREE.BoxGeometry(.034, .03, .03), ivory); const r1 = new THREE.Mesh(new THREE.ConeGeometry(.012, .04, 5), ivory); r1.rotation.x = Math.PI; r1.position.y = .033; tth.add(cr, r1); tth.position.set(Math.cos(a) * .2, .8 - Math.sin(a) * .1, .06 + Math.sin(a) * .18); tth.rotation.z = (a - Math.PI / 2) * .6; P.hips.add(tth); }
  const hand = P.arms[1]; const pl = new THREE.Group(); pl.position.set(0, -.64, 0); hand.add(pl); const iron = M(null, '#3a3836', { metal: .7, rough: .4 }); pl.scale.setScalar(1.7);
  for (const s of [-1, 1]) { const j = new THREE.Mesh(new THREE.BoxGeometry(.014, .26, .014), iron); j.position.set(s * .012, -.12, 0); j.rotation.z = s * .06; pl.add(j); }
  const tip = new THREE.Mesh(new THREE.TorusGeometry(.016, .006, 5, 10), iron); tip.position.y = -.25; pl.add(tip);
  const pulled = new THREE.Group(); pulled.position.y = -.27; const pc = new THREE.Mesh(new THREE.BoxGeometry(.03, .026, .028), ivory); const pr = new THREE.Mesh(new THREE.ConeGeometry(.01, .035, 5), new THREE.MeshStandardMaterial({ color: '#c8a090', roughness: .5 })); pr.position.y = .03; pulled.add(pc, pr); pl.add(pulled); drawer.userData.pulled = pulled; drawer.userData.pl = pl; }
// the crowd
const CROWD = []; for (let i = 0; i < 16; i++) { const p = person({ col: ['#7a3a2a', '#5a4a36', '#3a5a8a', '#8a6a2a', '#5a5a6a', '#4a6a4a'][i % 6], seed: 40 + i, hood: i % 3 === 0, cap: i % 4 === 1 ? '#efe6d0' : null, hat: i % 7 === 3 ? '#3a2a1a' : null }); scene.add(p); const a = -2.6 + i * .33 + (i % 2) * .12, r = 2.2 + (i % 3) * .55; CROWD.push({ p, a, r, from: 4 + (i % 4) * 2.5, d: (i * .37) % 1 }); }
const walkers = []; for (let i = 0; i < 6; i++) { const p = person({ col: ['#6a5a3a', '#8a3a2a', '#3a4a6a'][i % 3], seed: 70 + i, hood: i % 2 === 0 }); scene.add(p); walkers.push(p); }

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const sx = SPOT.x, sz = SPOT.z;
const CAMS = {
  open: { p: tr([[0, [101.15, 1.5, -.4]], [4.2, [100.95, 1.45, -.15]]]), l: tr([[0, [100.6, 1.25, .75]], [4.2, [100.6, 1.27, .75]]]) },
  year: { p: tr([[4.2, [102.4, 1.9, -1.5]], [9.2, [101.9, 1.7, -1.0]]]), l: tr([[4.2, [100.4, 1.0, .3]], [9.2, [100.5, 1.05, .4]]]) },
  worm: { p: tr([[9.2, [197.6, 3.2, 3.6]], [13.7, [198.6, 2.7, 2.4]]]), l: tr([[9.2, [200, 1.9, 0]], [13.7, [199.8, 2.1, .2]]]) },
  cure: { p: tr([[13.7, [101.7, 1.6, .9]], [21.0, [101.25, 1.35, .55]]]), l: tr([[13.7, [100.6, 1.15, -.05]], [21.0, [100.6, 1.08, -.1]]]) },
  crack: { p: tr([[21.0, [100.82, 1.22, .12]], [27.9, [100.72, 1.15, .02]]]), l: tr([[21.0, [100.6, 1.0, -.15]], [27.9, [100.6, 1.02, -.15]]]) },
  pain: { p: tr([[27.9, [100.05, 1.5, -.35]], [30.7, [100.25, 1.46, -.1]]]), l: tr([[27.9, [100.6, 1.25, .75]], [30.7, [100.6, 1.27, .75]]]) },
  market: { p: tr([[30.7, [sx + 6, 4.5, sz + 11]], [34.0, [sx + 4, 3.2, sz + 8]]]), l: tr([[30.7, [sx, 1, sz - 1]], [34.0, [sx - .6, 1.2, sz - .6]]]) },
  necklace: { p: tr([[34.0, [sx - .45, 1.65, sz + .65]], [38.9, [sx - .5, 1.6, sz + .3]]]), l: tr([[34.0, [sx - .6, 1.55, sz - 1.4]], [38.9, [sx - .6, 1.55, sz - 1.4]]]) },
  stool: { p: tr([[38.9, [sx + 1.2, 1.3, sz + 3.2]], [43.5, [sx + .8, 1.6, sz + 4.0]], [49.0, [sx + 2.5, 3.6, sz + 6.4]]]), l: tr([[38.9, [sx, .5, sz]], [43.5, [sx, .9, sz]], [49.0, [sx, .9, sz]]]) },
  pull: { p: tr([[49.0, [sx - 1.5, 1.6, sz + .5]], [55.6, [sx - 1.1, 1.55, sz + .3]], [57.2, [sx - 1.35, 1.7, sz + .3]]]), l: tr([[49.0, [sx, 1.45, sz + .2]], [55.6, [sx, 1.5, sz + .2]], [57.2, [sx + .1, 1.8, sz + .3]]]) },
  end: { p: tr([[57.2, [sx + 2.4, 2.2, sz + 4.2]], [DUR, [sx + 3, 15, sz + 9]]]), l: tr([[57.2, [sx, 1.1, sz]], [DUR, [sx, 0, sz - 2]]]) },
};
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  const inside = ['open', 'year', 'cure', 'crack', 'pain'].includes(id), dark = id === 'worm', square = !inside && !dark;
  sun.target.position.set(camera.position.x, 0, camera.position.z - 6); sun.position.set(camera.position.x + 25, 30, camera.position.z + 20); sun.intensity = square ? 2.3 : 0; hemi.intensity = square ? .8 : inside ? .14 : .05;
  scene.fog.density = inside ? .02 : dark ? .01 : .012; scene.fog.color.set(inside ? '#2a1e16' : dark ? '#140f12' : '#c8c8c0');
  fireL.intensity = 9 * flick(t, 1); candleL.intensity = 1.6 * flick(t, 4); flameM.scale.set(1, 2.2 * flick(t, 4), 1); fireP.userData.update(t);
  // you: at home on the stool, or in the square
  you.visible = inside || id === 'market' || id === 'stool' || id === 'pull' || id === 'end';
  if (inside) { you.position.set(100.6, 0, .75); you.rotation.y = Math.PI; you.userData.pose(t, { nod: id === 'cure' ? .35 : id === 'crack' ? .45 : .1, look: id === 'pain' ? .15 * Math.sin(t) : 0 }); sit(you, .5); }
  else if (id === 'market') { const u = seg(t, 30.7, 34); you.position.set(sx + 3.5 - u * 2.6, 0, sz + 5 - u * 2.5); you.rotation.y = Math.PI + .7; you.userData.pose(t, { walk: t * 6 }); }
  else { const seated = id !== 'stool' || t > T.sit; if (seated) { you.position.set(sx, 0, sz); you.rotation.y = 0; you.userData.pose(t, { nod: id === 'pull' ? -.25 - (t > T.pull && t < T.pull + .25 ? .2 : 0) : 0 }); sit(you, .5); }
    else { const u = ss(seg(t, 40.5, 43.0)); you.position.set(sx + .9 - u * .9, 0, sz + 1.6 - u * 1.6); you.rotation.y = u > .95 ? 0 : Math.PI * .85; you.userData.pose(t, { walk: u < 1 && u > 0 ? t * 6 : null }); } }
  // seeds: heat, crack, white curls jump out
  const crk = ss(seg(t, T.crack - .1, T.crack + .9)); smoke.userData.k = ['cure', 'crack'].includes(id) ? ss(seg(t, T.smoke - 1.5, T.smoke)) : 0; smoke.userData.update(t); smoke.visible = smoke.userData.k > 0;
  seeds.forEach((m, i) => { const c = seg(t, T.crack + i * .06, T.crack + i * .06 + .2); m.scale.setScalar(1 + c * .3 - seg(t, T.crack + 1, T.crack + 2) * .5); m.material = seedM; m.position.y = 1.005 + (c > 0 && c < 1 ? Math.sin(c * Math.PI) * .01 : 0); });
  bits.forEach(({ m, a, r, k }) => { const c = seg(t, T.crack + k * .06, T.crack + k * .06 + .5); m.visible = c > 0 && ['crack', 'pain'].includes(id); const rr = r * .8 + .008 + c * .012; m.position.set(.6 + Math.cos(a + .3) * rr, 1.014 + Math.sin(c * Math.PI) * .03, -.15 + Math.sin(a + .3) * rr); m.rotation.set(Math.PI / 2, 0, a + c * 4); });
  // the worm wriggles through the tooth
  wormSeg.forEach((m, i) => { const u = t * 1.2 - i * .12; m.position.set(-.3 - Math.sin(u) * .14, 2.15 + Math.cos(u * 1.7) * .22, .3 + Math.cos(u * .8) * .14); });
  // market: the drawer at his stool; the crowd gathers
  drawer.visible = square; walkers.forEach(p => p.visible = id === 'market' || id === 'stool');
  const Pd = parts(drawer);
  if (id === 'market' || id === 'necklace' || (id === 'stool' && t < T.sit + .4)) { drawer.position.set(sx - .6, 0, sz - 1.0); drawer.rotation.y = id === 'stool' ? .4 : .2; drawer.userData.pose(t, { arm: id === 'market' ? 'wave' : null, look: id === 'necklace' ? 0 : .2 * Math.sin(t * .7) }); }
  else { drawer.position.set(sx + .25, 0, sz + .62); drawer.rotation.y = Math.PI; drawer.userData.pose(t, { nod: .25 }); const up = id === 'pull' ? ss(seg(t, T.pull - .05, T.pull + .25)) : id === 'end' ? 1 : 0; Pd.arms[1].rotation.x = lerp(-1.42, -2.15, up); Pd.arms[1].rotation.z = .1; Pd.arms[0].rotation.x = -1.55; Pd.arms[0].rotation.z = -.15; if (id === 'end') { Pd.arms[1].rotation.x = -2.9 - .1 * Math.sin(t * 3); } }
  drawer.userData.pl.visible = id === 'pull' || id === 'end' || id === 'stool'; drawer.userData.pulled.visible = (id === 'pull' && t > T.pull) || id === 'end';
  CROWD.forEach(({ p, a, r, from, d }, i) => { p.visible = id === 'stool' || id === 'pull' || id === 'end' || id === 'market'; const g = id === 'stool' ? ss(seg(t, T.crowd - .8 + d * 1.5, T.crowd + 1.6 + d * 1.5)) : id === 'market' ? 0 : 1; const R = lerp(r + from, r, g), A = a + (1 - g) * .4;
    p.position.set(sx + Math.sin(A) * R, 0, sz + Math.cos(A) * R - .3); p.rotation.y = Math.atan2(sx - p.position.x, sz - p.position.z); const clap = id === 'end' && t > T.claps - .3 + d * .3; p.userData.pose(t, { walk: g > 0 && g < 1 ? t * 6 + i : id === 'market' ? t * 5 + i : null, arm: clap ? (i % 3 === 0 ? 'wave' : 'up') : null, look: .15 * Math.sin(t * .8 + i) });
    if (id === 'market') { p.position.set(sx + Math.sin(a * 2.3) * (6 + (i % 5) * 1.6) + Math.sin(t * .3 + i) * 2, 0, sz + Math.cos(a * 2.3) * (6 + (i % 4) * 1.5)); p.rotation.y = t * .2 + i; } });
  walkers.forEach((p, i) => { const u = (t * .05 + i / 6) % 1, A = i * 1.1; p.position.set(sx + Math.cos(A) * lerp(-11, 11, u), 0, sz - 4 + Math.sin(A) * lerp(-9, 9, u)); p.rotation.y = Math.atan2(Math.cos(A), Math.sin(A)); p.userData.pose(t, { walk: t * 6 + i }); });
  const fp = id === 'open' || id === 'pain' ? v3(100.6, 1.36, .75) : id === 'year' ? v3(100.6, 1.0, .5) : id === 'worm' ? v3(199.7, 2.15, .3) : id === 'cure' ? v3(100.6, 1.05, -.1) : id === 'crack' ? DISH.clone().setY(1.0)
    : id === 'market' ? v3(sx - .6, 1.2, sz - .8) : id === 'necklace' ? v3(sx - .6, 1.55, sz - .9) : id === 'pull' ? v3(sx, 1.5, sz + .25) : v3(sx, 1.0, sz);
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'crack' ? 30 : id === 'necklace' || id === 'pull' ? 70 : id === 'end' ? 220 : 120; post.dof.maxCoc = 16; post.dof.tiltAmt = id === 'end' ? 9 : 0; post.dof.tiltC = .55; post.dof.tiltW = .12; post.dof.tiltF = .3;
  post.bloom.strength = id === 'crack' ? .25 : inside ? .7 : .4; post.bloom.radius = .6; post.bloom.threshold = inside ? .7 : .85; V.amt.value = inside || dark ? .6 : .4; V.warm.value = inside ? .12 : .05; V.contrast.value = .12; V.sat.value = 1.05; V.fade.value = 1;
}
function big(t, at, a, b, y = 420, col = C.gold, size = 150) { const k = eob(seg(t, at - .2, at + .2)); if (k <= 0) return; g2.save(); g2.translate(W / 2, y); g2.scale(k, k); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cap(size); strokeText(a, 0, 0, col, 18); if (b) { g2.font = F.cin(54); strokeText(b, 0, size * .8, C.cream, 10); } g2.restore(); }
function strike(t, at, text, y) { const k = ss(seg(t, at - .1, at + .2)); if (k <= 0) return; g2.save(); g2.globalAlpha = k; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cin(76); strokeText(text, W / 2, y, C.cream, 12); const w = g2.measureText(text).width; const u = ss(seg(t, at + .15, at + .45)); g2.strokeStyle = '#d8402e'; g2.lineWidth = 10; g2.beginPath(); g2.moveTo(W / 2 - w / 2 - 20, y); g2.lineTo(W / 2 - w / 2 - 20 + (w + 40) * u, y); g2.stroke(); g2.restore(); }
function overlay(t, s) {
  g2.clearRect(0, 0, W, H); const id = s.id;
  if (id === 'open') headline(t, .3, 4.0, "THERE'S A WORM", 'IN YOUR TOOTH');
  if (id === 'year') { big(t, T.year, '1360', 'ENGLAND', 340); if (t > T.week - .2) label(t, T.week, 'ONE WEEK OF PAIN', W / 2, 560, 58); }
  if (id === 'worm') { label(t, T.tworm, 'THE TOOTH-WORM', W / 2, 320, 70); if (t > T.eats - .2) label(t, T.eats, 'EATS IT FROM INSIDE', W / 2, 420, 50); label(t, 9.4, 'WHAT DOCTORS BELIEVED', W / 2, 1380, 40); }
  if (id === 'cure') { label(t, T.cure, 'THE CURE', W / 2, 320, 64); if (t > T.henbane - .3) big(t, T.henbane, 'HENBANE', 'SEEDS', 470, C.gold, 130); if (t > T.poison - .3) stamp(t, T.poison, 'POISONOUS', W / 2, 720, '#d8402e', -.07, 80); }
  if (id === 'crack') { if (t > T.bits - .2) label(t, T.bits, 'TINY WHITE "WORMS"', W / 2, 320, 60); if (t > T.proof - .3) stamp(t, T.proof, 'PROOF!', W / 2, 470, '#d8402e', -.08, 100); if (t > T.leaving - .2) label(t, T.leaving, 'REALLY: BITS OF SEED', W / 2, 640, 50); }
  if (id === 'pain') { if (t > T.notleave - .3) stamp(t, T.notleave, 'STILL HURTS', W / 2, 420, '#d8402e', -.06, 96); }
  if (id === 'market') { label(t, T.market, 'MARKET DAY', W / 2, 320, 66); if (t > T.drawer - .3) big(t, T.drawer, 'THE', 'TOOTH-DRAWER', 470, C.gold, 90); }
  if (id === 'necklace') { label(t, T.necklace, 'HIS SIGN', W / 2, 320, 66); if (t > T.teeth - .3) stamp(t, T.teeth, 'REAL TEETH', W / 2, 470, '#d8402e', -.06, 90); }
  if (id === 'stool') { strike(t, T.noroom, 'A SURGERY', 330); if (t > T.stool - .2) label(t, T.stool, 'A STOOL. IN THE SQUARE.', W / 2, 450, 56); if (t > T.show - .3) big(t, T.show, 'BEST SHOW', 'OF THE WEEK', 640, C.gold, 110); }
  if (id === 'pull') { label(t, T.nothing, 'NOTHING FOR THE PAIN', W / 2, 320, 58); if (t > T.pliers - .2) label(t, T.pliers, 'IRON PLIERS', W / 2, 420, 58); if (t > T.pull - .3) big(t, T.pull, 'ONE PULL', null, 620, C.gold, 140); }
  if (id === 'end' && t > T.claps - .3 && t < T.subscribe - .3) label(t, T.claps, '*APPLAUSE*', W / 2, 360, 70);
  if (id === 'end' && t > T.subscribe - .2 && t < T.title) { const a = eob(seg(t, T.subscribe - .1, T.subscribe + .25)); g2.save(); g2.translate(W / 2, 420); g2.scale(a, a); g2.fillStyle = '#c4302b'; g2.beginPath(); g2.roundRect(-240, -66, 480, 132, 22); g2.fill(); g2.font = F.cin(58); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#fff'; g2.fillText('SUBSCRIBE', 0, 4); g2.restore(); }
  title(t, T.title, DUR, 'THE', 'TOOTH-DRAWER', 'Ordinary Lives · England, 1360', 100);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
