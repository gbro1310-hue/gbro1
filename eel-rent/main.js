// Rent in Eels — Ordinary Lives Short, detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome } from './fx.js';
import { M, boxM, house, person, water, boat } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 61.0;
const SHOTS = [
  { id: 'open', a: 0, b: 7.2 }, { id: 'fens', a: 7.2, b: 10.5 }, { id: 'book', a: 10.5, b: 21.7 }, { id: 'stick', a: 21.7, b: 29.1 },
  { id: 'traps', a: 29.1, b: 36.6 }, { id: 'fast', a: 36.6, b: 47.2 }, { id: 'pay', a: 47.2, b: 52.8 }, { id: 'end', a: 52.8, b: DUR },
];
const T = { coins: 3.4, eels: 4.8, y1086: 7.6, fens: 9.1, domesday: 15.7, rent: 20.2, sticks: 22.9, n25: 24.8, gills: 27.0, traps: 31.3, pull: 34.1, meat: 39.0, third: 41.7, fish: 43.3, eel: 44.9, abbey: 48.3, pay: 49.1, friday: 51.3, subscribe: 56.7, title: 58.0 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(42, W / H, .03, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#b8c0c0', .018);
const SKY = skyDome({ top: '#5a7aa0', mid: '#a8b8c8', hor: '#e8dcc8', moonDir: new THREE.Vector3(.5, .3, -1), moonCol: '#fff0d0', moonI: .5 }); scene.add(SKY.mesh);
const sun = new THREE.DirectionalLight('#ffe8c8', 2.2); sun.position.set(30, 25, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 120 }); sun.shadow.bias = -.0005; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#c8d4e0', '#4a4a30', .8); scene.add(hemi);

// —— eels ——
const eelM = M(null, '#3e3a20', { rough: .35, metal: .1 }), eelB = M(null, '#8a8050', { rough: .4 });
function eel(len = .65, seed = 0) {
  const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(.05 * Math.sin(u * 7 + seed), -u * len, .03 * Math.cos(u * 5 + seed))); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .018, 8, false); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = -p.getY(i) / len; const k = y < .08 ? .7 + y * 3 : Math.max(.12, 1 - Math.pow(y, 2.2) * .9); const cx = .05 * Math.sin(y * 7 + seed), cz = .03 * Math.cos(y * 5 + seed); p.setX(i, cx + (p.getX(i) - cx) * k); p.setZ(i, cz + (p.getZ(i) - cz) * k); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, seed % 3 ? eelM : eelB); m.castShadow = true; return m;
}
function stick(n = 25) { const G = new THREE.Group(); const rod = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1.5, 8), M('wood', '#8a6a40')); rod.rotation.z = Math.PI / 2; G.add(rod);
  for (let i = 0; i < n; i++) { const e = eel(.55 + (i % 4) * .05, i); e.position.x = -.68 + i * .056; e.rotation.y = (i % 2 ? 1 : -1) * .3; G.add(e); } return G; }

// —— the fens (origin): water, reeds, a watermill, a fisher's boat ——
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M('thatch', '#6a7a46', { rep: [50, 50] })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.05; ground.receiveShadow = true; scene.add(ground);
const river = water(18, 400, '#3a4a48'); river.position.set(-6, .02, 0); scene.add(river);
const pools = [[-30, -40, 40], [25, -60, 30], [-50, 30, 26]].map(([x, z, s]) => { const w = water(s, s * .6, '#4a5a5a'); w.position.set(x, .02, z); scene.add(w); return w; });
const reedG = new THREE.ConeGeometry(.03, 1.6, 4), reedM = M(null, '#8a8a4a'); const REEDS = 2600, reeds = new THREE.InstancedMesh(reedG, reedM, REEDS); const dm = new THREE.Object3D();
for (let i = 0; i < REEDS; i++) { const side = i % 2 ? 1 : -1, a = (i * 7.31) % 1, b = (i * 3.77) % 1; let x = -6 + side * (9 + a * 4), z = -80 + b * 160; if (i > 1800) { const p = [[-30, -40, 20], [25, -60, 15], [-50, 30, 13]][i % 3]; const ang = a * 6.283; x = p[0] + Math.cos(ang) * p[2] * (1 + b * .15); z = p[1] + Math.sin(ang) * p[2] * .6 * (1 + b * .15); }
  dm.position.set(x, .7, z); dm.rotation.set((a - .5) * .3, 0, (b - .5) * .3); dm.scale.setScalar(.7 + a * .7); dm.updateMatrix(); reeds.setMatrixAt(i, dm.matrix); } scene.add(reeds);
const mill = house({ x: 6.2, z: -4, w: 5, d: 5, h1: 3, h2: 2.4, wall: '#d8c8a8', roof: '#8a7a50', seed: 4, ry: -Math.PI / 2, chimney: false }); scene.add(mill);
const wheel = new THREE.Group(); wheel.position.set(3.1, 1.4, -4); scene.add(wheel); const wwd = M('wood', '#5a3a22');
const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .15, 24, 1, true), wwd); rim.rotation.z = Math.PI / 2; wheel.add(rim);
for (let i = 0; i < 12; i++) { const b = boxM(.5, .06, .7, wwd, 0, 0, 0); b.position.set(0, Math.cos(i * Math.PI / 6) * 1.55, Math.sin(i * Math.PI / 6) * 1.55); b.rotation.x = i * Math.PI / 6; wheel.add(b); }
const weir = boxM(.6, .4, 18, M('planks', '#5a4a30'), 2.6, -.2, -4); weir.rotation.y = Math.PI / 2; scene.add(weir);
const punt = boat({ x: 1.0, z: 2.5, ry: .2 }); punt.scale.set(.8, .7, .8); scene.add(punt);
// wicker traps (long cone baskets) at the weir
const wick = M('thatch', '#a8884a', { seed: 31 });
function trap() { const G = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(.22, .05, 1.1, 14, 1, true), wick); c.material.side = THREE.DoubleSide; c.castShadow = true; G.add(c); for (let i = 0; i < 3; i++) { const e = eel(.5, i + 4); e.rotation.z = Math.PI / 2 + i * .4; e.position.set(-.1 + i * .08, .2, 0); e.scale.setScalar(.8); G.add(e); } return G; }
const traps = [0, 1, 2].map(i => { const tp = trap(); tp.position.set(1.6, -.2, -1.4 - i * 1.3); tp.rotation.x = Math.PI / 2; scene.add(tp); return tp; });
const you = person({ col: '#5a6a3a', seed: 1, hood: true, belt: '#3a2a1a' }); scene.add(you);
const steward = person({ col: '#3a2a4a', seed: 6, hat: '#1a1414', belt: '#c9a14a' }); scene.add(steward);
const youStick = stick(25); scene.add(youStick);
// —— the clerks' hall (x = -40) ——
const hall = new THREE.Group(); hall.position.set(-40, 0, 0); scene.add(hall); const hs = M('stone', '#9a8e7a', { seed: 14, rep: [3, 2] });
hall.add(boxM(10, 5, .4, hs, 0, 0, -3)); hall.add(boxM(.4, 5, 8, hs, -5, 0, 1)); hall.add(boxM(.4, 5, 8, hs, 5, 0, 1)); hall.add(boxM(10.4, .2, 8.4, M('planks', '#3a2818'), 0, 5, 1));
const hfl = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), M('planks', '#5a3a22', { rep: [4, 4] })); hfl.rotation.x = -Math.PI / 2; hfl.position.z = 1; hfl.receiveShadow = true; hall.add(hfl);
hall.add(boxM(2.4, .9, 1.1, M('wood', '#4a3020'), 0, 0, -1));
function bookCanvas() { const c = document.createElement('canvas'); c.width = 512; c.height = 720; const x = c.getContext('2d'); x.fillStyle = '#e4d6b4'; x.fillRect(0, 0, 512, 720);
  const L = ['TERRA ABBATIS DE ELY', 'In ead. uilla ten. abb.', 'ii. hidas. Tra. e. iiii. car.', 'Ibi. i. molin. de', 'iiii. mill. anguill.', 'piscaria. de. M.D.', 'anguillis. Silua.', 'ad. c. porc. Valet.', 'xl. sol. In ead. uilla', 'ten. abb. iii. uirg.', 'Ibi. ii. piscariae', 'de. iii. mill. anguill.', 'et. dim. Valet. x. sol.', 'TRE. reddeb. anguill.'];
  L.forEach((s, i) => { x.fillStyle = i === 0 || /anguill/.test(s) ? '#a82a1a' : '#2a1a10'; x.font = (i === 0 ? 'bold 30px' : '30px') + ' serif'; x.fillText(s, 40, 70 + i * 46); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const BK = bookCanvas(); const bkM = new THREE.MeshStandardMaterial({ map: BK, roughness: .95 });
for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.42, .58), bkM); p.rotation.x = -Math.PI / 2; p.rotation.y = -s * .05; p.position.set(s * .22, .93, -1); p.receiveShadow = true; hall.add(p); }
const clerk = person({ col: '#2a2a3a', seed: 3, hood: true }); hall.add(clerk); clerk.position.set(0, 0, -1.9); clerk.scale.setScalar(.95);
const quill = new THREE.Mesh(new THREE.ConeGeometry(.012, .35, 6), M(null, '#efe8d8')); hall.add(quill);
const clerk2 = person({ col: '#4a2a3a', seed: 5, cap: '#efe6d0' }); hall.add(clerk2); clerk2.position.set(1.8, 0, -1.4); clerk2.rotation.y = -.8;
const hL = new THREE.PointLight('#ffd0a0', 12, 10, 1.4); hL.position.set(.8, 2.4, .2); hall.add(hL); const cdl = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .2, 8), M(null, '#efe2c0')); cdl.position.set(.9, 1.0, -1.3); hall.add(cdl);
// —— the abbey (x = 40): refectory inside, gate outside ——
const ab = new THREE.Group(); ab.position.set(40, 0, 0); scene.add(ab); const as = M('stone', '#b8ac94', { seed: 22, rep: [4, 2] });
ab.add(boxM(12, 6, .4, as, 0, 0, -4)); ab.add(boxM(.4, 6, 9, as, -6, 0, .5)); ab.add(boxM(.4, 6, 9, as, 6, 0, .5)); ab.add(boxM(12.4, .2, 9.4, M('planks', '#3a2818'), 0, 6, .5));
const afl = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), M('stone', '#8a7a6a', { rep: [5, 4] })); afl.rotation.x = -Math.PI / 2; afl.position.z = .5; afl.receiveShadow = true; ab.add(afl);
for (const x of [-3, 0, 3]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(.9, 2.2), new THREE.MeshBasicMaterial({ color: '#fff0c8' })); w.position.set(x, 3.6, -3.79); ab.add(w); }
ab.add(boxM(7, .1, 1.1, M('wood', '#6a4a2a'), 0, .85, -1.5)); for (const x of [-3.3, 3.3]) ab.add(boxM(.12, .85, .9, wwd, x, 0, -1.5)); for (const z of [-2.4, -.6]) ab.add(boxM(6.6, .45, .35, wwd, 0, 0, z));
const plates = []; for (let i = 0; i < 6; i++) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.2, .16, .05, 16), M(null, '#8a6a4a')); pl.position.set(-2.5 + i, .98, -1.5 + (i % 2 ? .25 : -.25)); ab.add(pl); const e = eel(.4, i); e.rotation.z = Math.PI / 2; e.rotation.y = .3; e.position.set(-2.3 + i, 1.03, -1.5 + (i % 2 ? .25 : -.25)); e.scale.setScalar(.7); ab.add(e); plates.push(e); }
const monks = []; for (let i = 0; i < 6; i++) { const m = person({ col: '#1e1a22', leg: '#1a161e', seed: 40 + i, hood: i % 2 === 0, belt: '#efe6d0' }); ab.add(m); const back = i % 2; m.position.set(-2.5 + i, 0, back ? -.35 : -2.65); m.rotation.y = back ? Math.PI : 0; monks.push(m); }
const aL = new THREE.PointLight('#ffe0b0', 18, 14, 1.3); aL.position.set(0, 4, 0); ab.add(aL);
// gate: an arch in the abbey's outer wall (x = 40, z = 20 side), where you hand over the stick
const gate = new THREE.Group(); gate.position.set(40, 0, 22); scene.add(gate); gate.add(boxM(4, 5, .8, as, -3.6, 0, 0)); gate.add(boxM(4, 5, .8, as, 3.6, 0, 0)); gate.add(boxM(3.2, 1.6, .8, as, 0, 3.4, 0)); gate.add(boxM(12, 7, 8, as, 0, 0, -5));
const tw = boxM(3, 10, 3, as, 4.5, 0, -5); gate.add(tw); const sp = new THREE.Mesh(new THREE.ConeGeometry(2.3, 4, 4), M('tiles', '#5a5a62')); sp.position.set(4.5, 12, -5); sp.rotation.y = Math.PI / 4; gate.add(sp);
const porter = person({ col: '#1e1a22', leg: '#1a161e', seed: 60, hood: true, belt: '#efe6d0' }); scene.add(porter);

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const CAMS = {
  open: { p: tr([[0, [6.5, 2.0, 6.5]], [7.2, [5.6, 1.9, 3.4]]]), l: tr([[0, [4.4, 1.5, 1.2]], [7.2, [4.4, 1.4, 1.2]]]) },
  fens: { p: tr([[7.2, [10, 14, 40]], [10.5, [8, 11, 30]]]), l: tr([[7.2, [-6, 0, -10]], [10.5, [-4, 0, -12]]]) },
  book: { p: tr([[10.5, [-39.0, 2.2, .6]], [16, [-39.6, 1.75, -.3]], [21.7, [-39.85, 1.55, -.6]]]), l: tr([[10.5, [-40, 1.2, -1.6]], [16, [-40, .95, -1.0]], [21.7, [-40, .93, -1.0]]]) },
  stick: { p: tr([[21.7, [3.7, 1.55, 2.7]], [29.1, [3.9, 1.4, 2.1]]]), l: tr([[21.7, [4.4, 1.2, .95]], [29.1, [4.4, 1.15, .95]]]) },
  traps: { p: tr([[29.1, [-.4, 1.7, 1.6]], [36.6, [.2, 1.5, .6]]]), l: tr([[29.1, [2.0, .7, -2.4]], [36.6, [2.0, .9, -2.2]]]) },
  fast: { p: tr([[36.6, [43.5, 2.6, 3.2]], [47.2, [41.6, 2.6, 1.4]]]), l: tr([[36.6, [40, 1.0, -1.5]], [47.2, [40, 1.0, -1.5]]]) },
  pay: { p: tr([[47.2, [43.5, 2.0, 28.5]], [52.8, [42.3, 1.9, 26.3]]]), l: tr([[47.2, [40, 1.6, 22.5]], [52.8, [40, 1.5, 22.5]]]) },
  end: { p: tr([[52.8, [6.5, 2.4, 6.5]], [DUR, [22, 26, 48]]]), l: tr([[52.8, [3, 1.4, -2]], [DUR, [-4, 0, -10]]]) },
};
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  river.userData.update(t); pools.forEach(p => p.userData.update(t, .01)); wheel.rotation.x = -t * .6;
  const dawn = id === 'traps'; sun.color.set(dawn ? '#ffc890' : '#ffe8c8'); sun.position.set(dawn ? 40 : 30, dawn ? 8 : 25, dawn ? -10 : 20); scene.fog.color.set(dawn ? '#d8c8b8' : '#b8c0c0'); scene.fog.density = dawn ? .03 : id === 'fens' || id === 'end' ? .012 : .018;
  // you and the steward at the mill
  you.visible = ['open', 'traps', 'pay', 'end'].includes(id); steward.visible = id === 'open';
  if (id === 'open' || id === 'stick' || id === 'end') { you.position.set(4.8, 0, 1.6); you.rotation.y = -2.2; you.userData.pose(t, { arm: 'out' }); }
  if (id === 'traps') { you.position.set(2.6, 0, -1.6); you.rotation.y = -Math.PI / 2; you.userData.pose(t, { arm: t > T.pull - .5 ? 'up' : 'out', nod: .4 }); }
  if (id === 'pay') { you.position.set(lerp(41.6, 40.9, ss(seg(t, 47.2, 49.5))), 0, 23.4); you.rotation.y = -2.4; you.userData.pose(t, { arm: 'out', walk: t < 49.5 ? t * 6 : null }); }
  steward.position.set(3.7, 0, .5); steward.rotation.y = .9; steward.userData.pose(t, { arm: t > T.coins - .3 ? 'out' : null, nod: t > T.coins && t < T.coins + 1 ? -.15 * Math.sin(t * 12) : 0 });
  porter.visible = id === 'pay'; porter.position.set(40, 0, 22.4); porter.rotation.y = .6; porter.userData.pose(t, { arm: t > T.pay - .3 ? 'out' : null });
  // the stick of eels: in your hand
  youStick.visible = ['open', 'stick', 'pay', 'end'].includes(id) && !(id === 'open' && t < T.eels - .3);
  if (id === 'pay') youStick.position.set(you.position.x - .35, 1.45, you.position.z - .25); else youStick.position.set(4.4, id === 'stick' ? 1.55 : 1.45, .95);
  youStick.rotation.set(0, id === 'pay' ? .8 : .55, 0); youStick.children.forEach((e, i) => { if (i) e.rotation.z = .08 * Math.sin(t * 2.2 + i); });
  // traps come up
  traps.forEach((tp, i) => { const up = id === 'traps' ? ss(seg(t, T.pull - .6 + i * .5, T.pull + .9 + i * .5)) : 0; tp.position.y = lerp(-.25, .9, up); tp.rotation.x = Math.PI / 2 - up * 1.1; tp.children.forEach((e, j) => { if (j) e.rotation.y = .4 * Math.sin(t * 6 + j + i); }); });
  // clerk writing
  clerk.userData.pose(t, { arm: 'out', nod: .45 }); quill.position.set(-40 + .15 + .05 * Math.sin(t * 3), 1.12, -1.05 + .03 * Math.sin(t * 5)); quill.rotation.set(.5, 0, -.4);
  clerk2.userData.pose(t, { nod: .2 });
  monks.forEach((m, i) => m.userData.pose(t, { nod: .3 + .05 * Math.sin(t * 2 + i), arm: Math.sin(t * 1.3 + i) > .6 ? 'out' : null }));
  const fp = id === 'open' ? v3(4.4, 1.5, 1.2) : id === 'stick' ? v3(4.4, 1.25, .95) : id === 'traps' ? v3(1.8, .7, -2.2) : id === 'book' ? (t < 16 ? v3(-40, 1.2, -1.6) : v3(-40, .93, -1)) : id === 'fast' ? v3(40, 1, -1.5) : id === 'pay' ? v3(40.4, 1.5, 22.9) : Cm.l(t);
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'fens' || id === 'end' ? 220 : id === 'stick' || id === 'book' ? 80 : 130; post.dof.maxCoc = 16;
  post.dof.tiltAmt = id === 'fens' || id === 'end' ? 9 : 0; post.dof.tiltC = .55; post.dof.tiltW = .12; post.dof.tiltF = .3;
  post.bloom.strength = .4; post.bloom.radius = .6; post.bloom.threshold = .85; V.amt.value = .4; V.warm.value = .05; V.contrast.value = .12; V.sat.value = 1.05; V.fade.value = 1;
}
function big(t, at, a, b, y = 420) { const k = eob(seg(t, at - .2, at + .2)); if (k <= 0) return; g2.save(); g2.translate(W / 2, y); g2.scale(k, k); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cap(150); strokeText(a, 0, 0, C.gold, 18); if (b) { g2.font = F.cin(54); strokeText(b, 0, 120, C.cream, 10); } g2.restore(); }
function overlay(t, s) {
  g2.clearRect(0, 0, W, H); const id = s.id;
  if (id === 'open') { headline(t, .4, 3.2, 'YOUR RENT', 'IS DUE'); if (t > T.coins - .2) stamp(t, T.coins, 'NO COINS', W / 2, 660, '#d8402e', -.07, 90); if (t > T.eels - .3) big(t, T.eels, 'EELS', 'THOUSANDS OF THEM', 330); }
  if (id === 'fens') { big(t, T.y1086, '1086', 'THE FENS · ENGLAND', 360); }
  if (id === 'book') { label(t, 11.0, "THE KING'S CLERKS", W / 2, 320, 60); if (t > T.domesday - .2) label(t, T.domesday, 'THE DOMESDAY BOOK', W / 2, 410, 64); if (t > T.rent - .3) stamp(t, T.rent, 'RENT: EELS', W / 2, 560, '#3a8a4a', -.05, 84); }
  if (id === 'stick') { if (t > T.n25 - .3) big(t, T.n25, '1 STICK', '= 25 EELS', 340); if (t > T.gills - .2) label(t, T.gills, 'THREADED THROUGH THE GILLS', W / 2, 560, 50); }
  if (id === 'traps') { label(t, T.traps, 'WICKER TRAPS AT THE MILL', W / 2, 330, 54); }
  if (id === 'fast') { if (t > T.meat - .3) stamp(t, T.meat, 'MEAT: FORBIDDEN', W / 2, 320, '#d8402e', -.05, 76); if (t > T.third - .3) big(t, T.third, '1/3', 'OF THE YEAR', 520); if (t > T.eel - .3) stamp(t, T.eel, 'EEL = FISH', W / 2, 760, '#3a8a4a', .05, 80); }
  if (id === 'pay') { label(t, T.abbey, 'YOUR LORD: THE ABBEY', W / 2, 320, 58); if (t > T.friday - .3) stamp(t, T.friday, 'FRIDAY SUPPER', W / 2, 450, '#3a8a4a', -.05, 76); }
  if (id === 'end' && t > T.subscribe - .2 && t < T.title) { const a = eob(seg(t, T.subscribe - .1, T.subscribe + .25)); g2.save(); g2.translate(W / 2, 420); g2.scale(a, a); g2.fillStyle = '#c4302b'; g2.beginPath(); g2.roundRect(-240, -66, 480, 132, 22); g2.fill(); g2.font = F.cin(58); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#fff'; g2.fillText('SUBSCRIBE', 0, 4); g2.restore(); }
  title(t, T.title, DUR, 'RENT IN', 'EELS', 'Ordinary Lives · England, 1086', 170);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
