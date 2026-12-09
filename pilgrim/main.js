// The Road to Canterbury — Ordinary Lives long video (16:9), detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome } from './fx.js';
import { M, boxM, house, person, water, cart } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, title, captions, prepText, F } from './flatlib.js';

const DUR = 161.0;
const SHOTS = [
  { id: 'yard', a: 0, b: 14.9 }, { id: 'becket', a: 14.9, b: 28.7 }, { id: 'vow', a: 28.7, b: 40.9 }, { id: 'kit', a: 40.9, b: 54.5 }, { id: 'road', a: 54.5, b: 68.6 },
  { id: 'towers', a: 68.6, b: 79.8 }, { id: 'shrine', a: 79.8, b: 101.2 }, { id: 'offer', a: 101.2, b: 106.1 }, { id: 'stalls', a: 106.1, b: 126.8 }, { id: 'pin', a: 126.8, b: 133.4 },
  { id: 'thames', a: 133.4, b: 144.1 }, { id: 'end', a: 144.1, b: DUR },
];
const T = { y1390: 2.2, southwark: 5.0, four: 10.1, becket: 16.2, murdered: 18.2, y1170: 20.3, saint: 23.2, sixty: 26.3, promise: 30.5, holiday: 38.6, debt: 39.6, scrip: 42.3, staff: 45.3, hat: 48.6, group: 55.3, merchant: 58.4, nun: 59.2, plough: 59.8, fifteen: 66.4,
  fourth: 69.0, sing: 75.0, barefoot: 78.3, queue: 81.0, died: 83.5, knees: 85.9, worn: 87.8, shrine: 91.7, gold: 93.3, cover: 97.8, offering: 101.9, penny: 102.7, shopping: 104.7,
  badges: 109.9, tin: 110.5, ampulla: 117.0, water: 119.3, blood: 122.3, never: 125.1, pin: 127.3, knows: 130.2, thames: 136.3, thousand: 137.1, subscribe: 154.7, title: 158.0 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(40, W / H, .03, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#c8c8c0', .008);
const SKY = skyDome({ top: '#4a78b0', mid: '#9ab8d8', hor: '#f0e0c8', moonDir: new THREE.Vector3(.5, .3, -1), moonCol: '#fff0d0', moonI: .5 }); scene.add(SKY.mesh);
const sun = new THREE.DirectionalLight('#ffecd0', 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 220 }); sun.shadow.bias = -.0005; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#c8d4e0', '#4a4030', .8); scene.add(hemi);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), M('thatch', '#6a7e44', { rep: [120, 120] })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; ground.receiveShadow = true; scene.add(ground);
const WALLS = ['#d8c8a8', '#e0d4b8', '#c8b490', '#d4c09c'], ROOFS = ['#8a4a32', '#6a4a3a', '#9a5a3a', '#7a6a50'];
const stoneM = M('stone', '#c0b090', { seed: 41, rep: [6, 3] });

// —— Southwark inn yard (origin) ——
const inn = house({ x: 0, z: -6, w: 10, d: 6, h1: 3, h2: 2.8, wall: '#d8c8a8', roof: '#6a4a3a', seed: 2, chimney: true, wins: [-3, 0, 3] }); scene.add(inn);
const inn2 = house({ x: -7.5, z: 0, w: 6, d: 5, h1: 3, h2: 2.4, wall: '#e0d4b8', roof: '#8a4a32', seed: 5, ry: Math.PI / 2 }); scene.add(inn2);
const inn3 = house({ x: 7.5, z: 0, w: 6, d: 5, h1: 3, h2: 2.4, wall: '#c8b490', roof: '#9a5a3a', seed: 7, ry: -Math.PI / 2, shop: true }); scene.add(inn3);
const yard = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), M('stone', '#8a8070', { rep: [5, 5] })); yard.rotation.x = -Math.PI / 2; yard.position.set(0, .005, 1); yard.receiveShadow = true; scene.add(yard);
scene.add(cart({ x: 4, z: -1.5, ry: .5 }));
// —— the road (south, z from 10 to 300) and the village cross ——
const road = new THREE.Mesh(new THREE.PlaneGeometry(4, 600), M('plaster', '#8a7a5a', { seed: 5, rep: [1, 100] })); road.rotation.x = -Math.PI / 2; road.position.set(0, .01, 300); road.receiveShadow = true; scene.add(road);
const TREES = []; for (let i = 0; i < 70; i++) { const tr = new THREE.Group(); const tk = new THREE.Mesh(new THREE.CylinderGeometry(.15, .22, 2.4, 8), M('wood', '#4a3220')); tk.position.y = 1.2; tk.castShadow = true; tr.add(tk);
  const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + (i % 3) * .4, 1), M(null, ['#4a6a2a', '#5a7a32', '#3e5e26'][i % 3])); cr.position.y = 3.2; cr.castShadow = true; tr.add(cr); const side = i % 2 ? 1 : -1; tr.position.set(side * (6 + (i * 7.3) % 14), 0, 20 + (i * 13.7) % 440); scene.add(tr); TREES.push(tr); }
const cross = new THREE.Group(); cross.position.set(4, 0, 40); scene.add(cross); cross.add(boxM(1.4, .5, 1.4, stoneM)); cross.add(boxM(.3, 3, .3, stoneM, 0, .5, 0)); cross.add(boxM(1.2, .3, .3, stoneM, 0, 2.6, 0));
// —— Canterbury (x = -200): roofs and the cathedral ——
const CAN = new THREE.Group(); CAN.position.set(-200, 0, 0); scene.add(CAN);
const cat = new THREE.Group(); CAN.add(cat); cat.add(boxM(46, 16, 13, stoneM, 0, 0, 0)); cat.add(boxM(13, 14, 30, stoneM, 6, 0, 0));
for (const z of [-5, 5]) cat.add(boxM(6, 30, 6, stoneM, -24, 0, z)); cat.add(boxM(9, 46, 9, stoneM, 6, 0, 0));
const rM = M('tiles', '#5a5a62', { rep: [8, 2] }); const ng = new THREE.CylinderGeometry(7.6, 7.6, 46, 3); ng.rotateX(-Math.PI / 2); ng.rotateY(Math.PI / 2); const nroof = new THREE.Mesh(ng, rM); nroof.position.y = 16 + 3.8; nroof.castShadow = true; cat.add(nroof);
const tg = new THREE.CylinderGeometry(7.6, 7.6, 30, 3); tg.rotateX(-Math.PI / 2); const troof = new THREE.Mesh(tg, rM); troof.position.set(6, 14 + 3.8, 0); cat.add(troof);
for (const [x, z] of [[-24, -5], [-24, 5]]) for (const dx of [-2.6, 2.6]) for (const dz of [-2.6, 2.6]) { const pin = new THREE.Mesh(new THREE.ConeGeometry(.5, 3, 4), stoneM); pin.position.set(x + dx, 31.5, z + dz); cat.add(pin); }
for (const dx of [-4, 4]) for (const dz of [-4, 4]) { const pin = new THREE.Mesh(new THREE.ConeGeometry(.7, 4, 4), stoneM); pin.position.set(6 + dx, 48, dz); cat.add(pin); }
for (let k = 0; k < 40; k++) { const a = k * 2.4, r = 34 + (k * 7) % 30; if (Math.hypot(Math.cos(a) * r - 30, Math.sin(a) * r - 42) < 20) continue; const h = house({ x: Math.cos(a) * r, z: Math.sin(a) * r, w: 5, d: 5, h1: 2.8, h2: 2.4 + (k % 3) * .3, wall: WALLS[k % 4], roof: ROOFS[k % 4], seed: k, chimney: k % 3 === 0, ry: -a + Math.PI / 2 }); CAN.add(h); }

// —— inside the cathedral (x = 200): nave, worn steps, the shrine ——
const IN = new THREE.Group(); IN.position.set(200, 0, 0); scene.add(IN); const ist = M('stone', '#c8b898', { seed: 44, rep: [4, 3] });
IN.add(boxM(14, 14, .5, ist, 0, 0, -16)); IN.add(boxM(.5, 14, 34, ist, -7, 0, 0)); IN.add(boxM(.5, 14, 34, ist, 7, 0, 0)); IN.add(boxM(14.5, .3, 34.5, ist, 0, 14, 0));
const ifl = new THREE.Mesh(new THREE.PlaneGeometry(14, 34), M('stone', '#9a8a74', { seed: 45, rep: [6, 14] })); ifl.rotation.x = -Math.PI / 2; ifl.receiveShadow = true; IN.add(ifl);
for (const x of [-4.5, 4.5]) for (let z = -12; z <= 14; z += 4) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.55, .6, 14, 12), ist); c.position.set(x, 7, z); c.castShadow = true; IN.add(c); }
for (let i = 0; i < 6; i++) { const st = boxM(8, .22, .6, M('stone', '#b8a888', { seed: 46 }), 0, i * .22, -4 - i * .6); IN.add(st); const hol = new THREE.Mesh(new THREE.SphereGeometry(.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(null, '#8a7a64')); hol.rotation.x = Math.PI; hol.scale.set(1, .15, .7); hol.position.set((i % 2 ? -.6 : .6), i * .22 + .225, -4 - i * .6); IN.add(hol); }
const plat = boxM(8, 1.32, 6, M('stone', '#b8a888'), 0, 0, -10.6); IN.add(plat);
const shrine = new THREE.Group(); shrine.position.set(0, 1.32, -10.8); IN.add(shrine); shrine.add(boxM(3.2, 1.4, 1.5, ist, 0, 0, 0));
const goldM = new THREE.MeshStandardMaterial({ color: '#e8b84a', metalness: .9, roughness: .25, emissive: '#3a2400', emissiveIntensity: .4 });
const chest = new THREE.Group(); chest.position.y = 1.4; shrine.add(chest); chest.add(boxM(2.8, 1.0, 1.2, goldM)); const lid = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 2.8, 4, 1), goldM); lid.rotation.set(0, 0, Math.PI / 2); lid.rotation.x = Math.PI / 4; lid.position.y = 1.05; lid.scale.set(1, 1, .8); chest.add(lid);
const gemCols = ['#c02030', '#2050c0', '#20a050', '#f0f0ff'];
for (let i = 0; i < 40; i++) { const gm = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshStandardMaterial({ color: gemCols[i % 4], emissive: gemCols[i % 4], emissiveIntensity: .5, roughness: .1, metalness: .3 })); gm.position.set(-1.3 + (i % 10) * .29, .2 + Math.floor(i / 10) * .2, .61); chest.add(gm); }
const coverM = M('planks', '#5a3a22'); const cover = new THREE.Group(); cover.add(boxM(3.3, 2.0, 1.6, coverM)); shrine.add(cover); const rope = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 12, 6), M(null, '#c8b080')); shrine.add(rope);
const shrL = new THREE.PointLight('#ffd890', 0, 10, 1.3); shrL.position.set(0, 4, -8.5); IN.add(shrL);
for (let i = 0; i < 6; i++) { const cdl = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .5, 8), M(null, '#efe2c0')); cdl.position.set(-1.8 + i * .72, 1.57, -8.4); IN.add(cdl); const fl = new THREE.Mesh(new THREE.ConeGeometry(.04, .12, 8), new THREE.MeshBasicMaterial({ color: '#ffd070' })); fl.position.set(-1.8 + i * .72, 1.88, -8.4); IN.add(fl); }
const inL = new THREE.PointLight('#ffe0b0', 30, 26, 1.2); inL.position.set(0, 10, 2); IN.add(inL); const winL = new THREE.PointLight('#c8d8ff', 14, 30, 1.2); winL.position.set(-5, 10, -12); IN.add(winL);
const offBox = boxM(.7, .9, .5, M('wood', '#4a3020'), -2.2, 0, -2.2); IN.add(offBox);
const coin = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .012, 16), new THREE.MeshStandardMaterial({ color: '#d8d8d0', metalness: .85, roughness: .3 })); IN.add(coin);
const sacrist = person({ col: '#1e1a22', leg: '#1a161e', seed: 70, hood: true, belt: '#efe6d0' }); IN.add(sacrist); sacrist.position.set(2.2, 1.32, -10.4); sacrist.rotation.y = -1.2;
const queue = []; for (let i = 0; i < 7; i++) { const p = person({ col: ['#7a3a2a', '#5a4a36', '#3a5a8a', '#8a6a2a', '#5a5a6a', '#6a2a4a', '#3a6a4a'][i], seed: 80 + i, hood: i % 3 === 0, hat: i % 3 === 1 ? '#4a3a2a' : null }); IN.add(p); queue.push(p); }
// —— stalls outside (x = -200, z = 70: by the cathedral gate) ——
const ST = new THREE.Group(); ST.position.set(-170, 0, 40); scene.add(ST); ST.add(boxM(16, 7, 3, stoneM, 0, 0, -6)); const gateArch = boxM(4, 2, 3, stoneM, 0, 5, -6); ST.add(gateArch);
const tinM = new THREE.MeshStandardMaterial({ color: '#b8b8b0', metalness: .8, roughness: .35 });
function badgeMesh(k) { const G = new THREE.Group(); if (k % 2) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .09, 12, 1, true), tinM); b.material.side = THREE.DoubleSide; G.add(b); const cl = new THREE.Mesh(new THREE.SphereGeometry(.015, 6, 4), tinM); cl.position.y = -.05; G.add(cl); }
  else { const hd = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), tinM); hd.scale.z = .3; G.add(hd); const mitre = new THREE.Mesh(new THREE.ConeGeometry(.04, .07, 4), tinM); mitre.position.y = .07; mitre.scale.z = .3; G.add(mitre); } return G; }
function ampulla() { const pts = [[0, 0], [.05, .005], [.07, .04], [.07, .08], [.04, .11], [.02, .13], [.025, .16], [0, .165]].map(([x, y]) => new THREE.Vector2(x, y)); const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), tinM); m.castShadow = true; return m; }
const stalls = []; for (let s = 0; s < 3; s++) { const g = new THREE.Group(); g.position.set(-5 + s * 5, 0, 0); ST.add(g); g.add(boxM(3, .9, 1.2, M('planks', '#6a4a2a'), 0, 0, 0)); for (const x of [-1.4, 1.4]) g.add(boxM(.1, 2.6, .1, M('wood', '#4a3220'), x, 0, .5));
  const awn = boxM(3.4, .06, 1.8, M(null, ['#8a3a2a', '#3a5a8a', '#6a8a3a'][s]), 0, 2.6, .2); awn.rotation.x = -.2; g.add(awn); stalls.push(g);
  for (let i = 0; i < 18; i++) { const b = badgeMesh(i + s); b.position.set(-1.2 + (i % 9) * .3, .97, -.3 + Math.floor(i / 9) * .3); b.rotation.x = -Math.PI / 2 + .3; g.add(b); }
  for (let i = 0; i < 6; i++) { const a = ampulla(); a.position.set(-1.1 + i * .44, .9, .42); g.add(a); }
  const seller = person({ col: ['#6a4a2a', '#4a2a3a', '#2a4a3a'][s], seed: 90 + s, cap: '#efe6d0', belt: '#efe6d0' }); seller.position.set(0, 0, -.9); g.add(seller); g.userData.seller = seller; }
const crowd2 = []; for (let i = 0; i < 10; i++) { const p = person({ col: ['#7a3a2a', '#5a4a36', '#3a5a8a', '#8a6a2a', '#5a5a6a'][i % 5], seed: 100 + i, hood: i % 3 === 0, hat: i % 4 === 1 ? '#4a3a2a' : null }); ST.add(p); p.position.set(i < 5 ? -9.5 + i * 1.0 : 5.5 + (i - 5) * 1.0, 0, 2.0 + (i % 3) * 1.1); p.rotation.y = Math.PI + (i % 3 - 1) * .4; crowd2.push(p); }
// —— the Thames foreshore (x = 0, z = -200) ——
const TH = new THREE.Group(); TH.position.set(0, 0, -200); scene.add(TH);
const mud = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), M('plaster', '#4a3e30', { seed: 61, rep: [8, 4] })); mud.rotation.x = -Math.PI / 2; mud.position.y = .03; mud.receiveShadow = true; TH.add(mud);
const thames = water(200, 80, '#5a6a68'); thames.position.set(0, .0, -50); TH.add(thames);
const mudB = []; for (let i = 0; i < 9; i++) { const b = i % 3 === 2 ? ampulla() : badgeMesh(i); b.position.set(-1.2 + (i * .37) % 2.6, .05, -1.5 + (i * .53) % 2.2); b.rotation.set(-Math.PI / 2 + .2 * Math.sin(i), 0, i); TH.add(b); mudB.push(b); }
for (let i = 0; i < 60; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(.05 + (i % 4) * .03, 0), M(null, ['#6a5a48', '#8a7a68', '#3a3028'][i % 3])); s.position.set(-4 + (i * 1.37) % 8, .05, -4 + (i * 2.71) % 8); TH.add(s); }

// —— people: you, the group ——
const you = person({ col: '#5a6a3a', seed: 1, belt: '#3a2a1a' }); scene.add(you);
const hat = new THREE.Group(); const brim = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .03, 20), M('thatch', '#6a5030')); hat.add(brim); const crown = new THREE.Mesh(new THREE.CylinderGeometry(.15, .17, .16, 16), M('thatch', '#6a5030')); crown.position.y = .09; hat.add(crown); hat.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(hat);
const hatBadge = badgeMesh(0); hatBadge.scale.setScalar(1.3); hat.add(hatBadge); hatBadge.position.set(0, .085, .16);
const staff = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, 2.1, 8), M('wood', '#6a4a2a')); staff.castShadow = true; scene.add(staff);
const scrip = new THREE.Mesh(new THREE.BoxGeometry(.32, .3, .1), M('plaster', '#8a6a42', { seed: 9 })); scrip.castShadow = true; scene.add(scrip);
const strap = new THREE.Mesh(new THREE.TorusGeometry(.33, .015, 6, 24), M(null, '#5a4026')); scene.add(strap);
const child = person({ col: '#8a6a3a', seed: 4, hair: '#6a4a2a' }); child.scale.setScalar(.6); scene.add(child);
const GROUP = [['#7a5a3a', 'hat'], ['#2a2428', 'nun'], ['#6a5a3a', 'hood'], ['#3a5a8a', 'cap'], ['#8a3a2a', 'hat']].map(([c, k], i) => { const p = person({ col: c, seed: 20 + i, hat: k === 'hat' ? '#3a2a1a' : null, hood: k === 'nun' || k === 'hood', cap: k === 'cap' ? '#efe6d0' : null, belt: k === 'nun' ? '#efe6d0' : '#3a2a1a' }); scene.add(p); return p; });

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const CAMS = {
  yard: { p: tr([[0, [3, 2.6, 9]], [14.9, [1.2, 2.0, 4.6]]]), l: tr([[0, [0, 1.8, -1]], [14.9, [0, 1.6, 1]]]) },
  becket: { p: tr([[14.9, [-140, 6, 70]], [28.7, [-150, 10, 50]]]), l: tr([[14.9, [-200, 16, 0]], [28.7, [-196, 22, 0]]]) },
  vow: { p: tr([[28.7, [7.5, 1.6, 44.5]], [40.9, [6.6, 1.4, 43.0]]]), l: tr([[28.7, [4, 1.3, 40.5]], [40.9, [4, 1.5, 40.5]]]) },
  kit: { p: tr([[40.9, [1.6, 1.9, 61.8]], [47.5, [1.2, 1.5, 61.3]], [54.5, [.7, 2.2, 61.2]]]), l: tr([[40.9, [0, 1.5, 60]], [47.5, [0, 1.3, 60]], [54.5, [0, 2.05, 60]]]) },
  road: { p: tr([[54.5, [6, 3, 112]], [68.6, [5, 2.4, 130]]]), l: tr([[54.5, [0, 1.4, 100]], [68.6, [0, 1.4, 120]]]) },
  towers: { p: tr([[68.6, [-118, 5, 30]], [79.8, [-123, 4.5, 27]]]), l: tr([[68.6, [-200, 20, 0]], [79.8, [-200, 18, 0]]]) },
  shrine: { p: tr([[79.8, [203, 2.0, 6]], [86, [202, -.0 + 1.8, -1.0]], [91, [201.4, 2.2, -2.5]], [101.2, [201.2, 2.4, -4.2]]]), l: tr([[79.8, [200, 1.4, -4]], [86, [200, .8, -5]], [91, [200, 2.3, -10.8]], [101.2, [200, 3.0, -10.8]]]) },
  offer: { p: tr([[101.2, [196.8, 1.6, -.3]], [106.1, [197.0, 1.5, -.6]]]), l: tr([[101.2, [197.8, .9, -2.2]], [106.1, [197.8, .9, -2.2]]]) },
  stalls: { p: tr([[106.1, [-172, 2.6, 50]], [115, [-170.4, 1.7, 43.4]], [126.8, [-169.8, 1.5, 42.3]]]), l: tr([[106.1, [-170, 1.2, 39]], [115, [-170, .95, 40]], [126.8, [-169.8, .95, 40.4]]]) },
  pin: { p: tr([[126.8, [.9, 2.25, 61.2]], [133.4, [.6, 2.15, 61.0]]]), l: tr([[126.8, [0, 2.1, 60]], [133.4, [0, 2.1, 60]]]) },
  thames: { p: tr([[133.4, [1.5, 1.4, -195.5]], [144.1, [.4, .9, -198.0]]]), l: tr([[133.4, [0, .1, -199.5]], [144.1, [0, .05, -199.6]]]) },
  end: { p: tr([[144.1, [3, 2.0, 66]], [DUR, [30, 40, 20]]]), l: tr([[144.1, [0, 1.6, 74]], [DUR, [0, 0, 120]]]) },
};
function carry(p, side = 1) { // staff in hand, scrip at hip, hat on head (for the person p)
  const q = p.position, ry = p.rotation.y, c = Math.cos(ry), s = Math.sin(ry);
  staff.position.set(q.x + c * .32 * side + s * .15, 1.05, q.z - s * .32 * side + c * .15); staff.rotation.set(0, 0, 0);
  scrip.position.set(q.x - c * .26 * side, .95, q.z + s * .26 * side); scrip.rotation.y = ry;
  strap.position.set(q.x - c * .05, 1.35, q.z + s * .05); strap.rotation.set(0, ry + Math.PI / 2, .5);
  hat.position.set(q.x, 2.07, q.z); hat.rotation.set(0, ry, 0);
}
const MOOD = { day: ['#4a78b0', '#9ab8d8', '#f0e0c8', '#ffecd0', 2.3, .8, '#c8c8c0', 1.1], dusk: ['#3a3a6a', '#a07a8a', '#f0a070', '#ff9a5a', 1.8, .6, '#a08a8a', 1.1], dawn: ['#5a6a9a', '#c8a8a8', '#f8c898', '#ffc890', 2.0, .8, '#c8b0a8', 1.08] };
function mood(k) { const A = MOOD[k]; SKY.u.top.value.set(A[0]); SKY.u.mid.value.set(A[1]); SKY.u.hor.value.set(A[2]); sun.color.set(A[3]); sun.intensity = A[4]; hemi.intensity = A[5]; scene.fog.color.set(A[6]); renderer.toneMappingExposure = A[7]; }
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  mood(id === 'yard' ? 'dawn' : id === 'end' || id === 'becket' ? 'dusk' : 'day'); scene.fog.density = id === 'becket' || id === 'towers' ? .003 : id === 'end' ? .004 : .008;
  sun.position.set(camera.position.x + 30, 40, camera.position.z + 20); sun.target.position.set(camera.position.x, 0, camera.position.z - 10);
  thames.userData.update(t, .02);
  // you
  you.visible = !['becket', 'towers'].includes(id); child.visible = id === 'vow'; GROUP.forEach(p => p.visible = id === 'road' || id === 'towers');
  let walk = null;
  if (id === 'yard') { you.position.set(0, 0, lerp(-.5, 2.2, ss(seg(t, 9, 14.9)))); you.rotation.y = 0; walk = t > 9 ? t * 6 : null; }
  if (id === 'vow') { you.position.set(4, 0, 41.6); you.rotation.y = Math.PI; child.position.set(4.7, 0, 41.8); child.rotation.y = Math.PI; child.userData.pose(t, {}); }
  if (id === 'kit' || id === 'pin') { you.position.set(0, 0, 60); you.rotation.y = 0; }
  if (id === 'road') { const z = lerp(104, 124, seg(t, 54.5, 68.6)); you.position.set(-.6, 0, z); you.rotation.y = 0; walk = t * 6; GROUP.forEach((p, i) => { p.position.set((i % 2 ? .8 : -.2) + (i === 4 ? -1 : 0), 0, z - 1.4 - i * 1.1); p.rotation.y = 0; p.userData.pose(t, { walk: t * 6 + i, arm: i === 3 && Math.sin(t * 2) > 0 ? 'out' : null, look: i === 3 ? .3 * Math.sin(t) : 0 }); }); }
  if (id === 'towers') GROUP.forEach((p, i) => { p.position.set(-128.5 - (i % 2) * .8, 0, 23.2 + i * .9); p.rotation.y = -Math.PI / 2 - .3; p.userData.pose(t, { arm: t > T.sing && i % 2 ? 'up' : null }); });
  if (id === 'shrine' || id === 'offer') { const kz = lerp(-1, -6.6, ss(seg(t, 84, 100))), ky = Math.max(0, (-4 - kz) / .6) * .22; you.position.set(200 + .2, id === 'offer' ? 0 : Math.min(1.32, ky) - (t > 84.5 && id === 'shrine' ? .55 : 0), id === 'offer' ? -1.6 : kz); you.rotation.y = Math.PI; if (id === 'offer') { you.position.set(198.9, 0, -2.0); you.rotation.y = -Math.PI / 2; } }
  if (id === 'stalls') { you.position.set(-168.5, 0, 41.8); you.rotation.y = Math.PI * .85; }
  if (id === 'thames') you.visible = false;
  if (id === 'end') { you.position.set(0, 0, lerp(70, 100, seg(t, 144.1, DUR))); you.rotation.y = 0; walk = t * 6; }
  you.userData.pose(t, { walk, arm: id === 'vow' ? null : id === 'kit' && t > T.hat - .3 ? 'up' : id === 'pin' ? 'up' : id === 'offer' ? 'out' : id === 'stalls' ? 'out' : null, nod: id === 'vow' ? .35 : id === 'shrine' && t > 90 ? -.25 : id === 'thames' ? .3 : 0 });
  carry(you); const showKit = you.visible && id !== 'shrine' && id !== 'offer' && id !== 'stalls'; staff.visible = scrip.visible = strap.visible = showKit; hat.visible = you.visible && id !== 'shrine' && id !== 'offer';
  if (id === 'shrine') hat.visible = false; hatBadge.visible = id === 'pin' ? t > T.pin : id === 'end';
  if (id === 'kit') { hat.visible = t > T.hat - .4; hat.position.y = lerp(2.5, 2.07, ss(seg(t, T.hat - .4, T.hat + .6))); }
  if (id === 'vow') { you.position.y = -.5; staff.visible = scrip.visible = strap.visible = hat.visible = false; }
  // inside: queue kneeling on the steps, the cover goes up on its rope
  queue.forEach((p, i) => { p.visible = id === 'shrine' || id === 'offer'; p.position.set(i % 2 ? -.8 : .8, 0, 1.2 + i * .9); p.rotation.y = Math.PI; p.userData.pose(t, { nod: .2 }); });
  const up = id === 'shrine' ? ss(seg(t, T.cover - .3, T.cover + 1.6)) : id === 'offer' ? 1 : 0; cover.position.y = .7 + up * 4.2; rope.position.y = cover.position.y + 6.0 + 1.0;
  shrL.intensity = 14 * up + 2; sacrist.userData.pose(t, { arm: t > T.cover - .6 ? 'up' : null });
  coin.visible = id === 'offer'; const cu = seg(t, T.penny - .3, T.penny + .5); coin.position.set(-2.2 + .2, lerp(1.4, .95, cu), -2.2 + .15); coin.rotation.x = t * 4;
  // stalls
  stalls.forEach(g => g.userData.seller.userData.pose(t, { arm: Math.sin(t * 1.5) > .2 ? 'out' : null }));
  crowd2.forEach((p, i) => p.userData.pose(t, { look: .3 * Math.sin(t * .7 + i) }));
  const fp = id === 'yard' ? v3(0, 1.6, you.position.z) : id === 'vow' ? v3(4, 1, 41.6) : id === 'kit' ? Cm.l(t) : id === 'road' ? v3(0, 1.4, you.position.z) : id === 'shrine' ? (t < 90 ? v3(200, 1, -5) : v3(200, 2.6, -10.8)) : id === 'offer' ? v3(197.8, .9, -2.2) : id === 'stalls' ? (t < 115 ? v3(-170, 1, 40) : v3(-169.8, .95, 40.4)) : id === 'pin' ? v3(0, 2.1, 60.17) : id === 'thames' ? v3(0, .05, -199.5) : Cm.l(t);
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'kit' || id === 'pin' || id === 'thames' || id === 'offer' ? 80 : id === 'becket' || id === 'towers' || id === 'end' ? 260 : 140; post.dof.maxCoc = 16;
  post.dof.tiltAmt = id === 'end' ? 9 : 0; post.dof.tiltC = .5; post.dof.tiltW = .12; post.dof.tiltF = .3;
  post.bloom.strength = id === 'shrine' ? .55 : .4; post.bloom.radius = .6; post.bloom.threshold = .82; V.amt.value = .4; V.warm.value = .06; V.contrast.value = .12; V.sat.value = 1.05; V.fade.value = 1;
}
function badge(t, at, text, x, y, size = 46, col = C.cream) { const k = eob(seg(t, at - .1, at + .25)); if (k <= 0) return; g2.save(); g2.translate(x, y); g2.scale(k, k); g2.font = F.cin(size); g2.textAlign = 'center'; g2.textBaseline = 'middle'; const w = g2.measureText(text).width + 50; g2.fillStyle = 'rgba(20,18,28,.85)'; g2.fillRect(-w / 2, -size * .8, w, size * 1.6); g2.strokeStyle = C.gold; g2.lineWidth = 3; g2.strokeRect(-w / 2, -size * .8, w, size * 1.6); g2.fillStyle = col; g2.fillText(text, 0, 3); g2.restore(); }
const B = (t, at, ...a) => { if (t > at - .2) badge(t, at, ...a); };
function overlay(t, s) {
  g2.clearRect(0, 0, W, H); const id = s.id;
  if (id === 'yard') { headline(t, .4, 4.6, 'THE ROAD', 'TO CANTERBURY'); B(t, T.southwark, 'SOUTHWARK · 1390', 960, 300, 48); B(t, T.four, '4 DAYS TO GO', 960, 420, 46, C.gold); }
  if (id === 'becket') { B(t, T.becket, 'THOMAS BECKET', 960, 130, 54, C.gold); B(t, T.y1170, 'MURDERED · 1170', 700, 250, 44); B(t, T.saint, 'SAINT · 1173', 1220, 250, 44); B(t, T.sixty, '60 MILES. ON FOOT.', 960, 370, 50, C.gold); }
  if (id === 'vow') { B(t, T.promise, 'A PROMISE', 960, 130, 54, C.gold); if (t > T.holiday - .3) stamp(t, T.holiday, 'NOT A HOLIDAY', 960, 280, '#d8402e', -.05, 70); B(t, T.debt, 'A DEBT', 960, 420, 52, C.gold); }
  if (id === 'kit') { B(t, T.scrip, 'SCRIP', 560, 300, 50); B(t, T.staff, 'STAFF', 960, 300, 50); B(t, T.hat, 'WIDE-BRIMMED HAT', 1360, 300, 50, C.gold); }
  if (id === 'road') { B(t, T.merchant, 'MERCHANT', 560, 160, 44); B(t, T.nun, 'NUN', 900, 160, 44); B(t, T.plough, 'PLOUGHMAN', 1260, 160, 44); B(t, T.fifteen, '~15 MILES A DAY', 960, 300, 52, C.gold); }
  if (id === 'towers') { B(t, T.fourth, 'DAY 4 · CANTERBURY', 960, 130, 54, C.gold); B(t, T.barefoot, 'THE LAST MILE BAREFOOT', 960, 260, 46); }
  if (id === 'shrine') { B(t, T.queue, 'THE QUEUE', 960, 130, 50); B(t, T.knees, 'ON YOUR KNEES', 960, 250, 46); B(t, T.worn, 'STEPS WORN INTO HOLLOWS', 960, 360, 44, C.gold); if (t > T.shrine) { B(t, T.gold, 'GOLD · JEWELS FROM KINGS', 960, 250, 48, C.gold); } }
  if (id === 'offer') { B(t, T.penny, 'OFFERING: 1d – 2d', 960, 160, 52, C.gold); if (t > T.shopping - .3) stamp(t, T.shopping, 'NOW: SHOPPING', 960, 320, '#3a8a4a', -.05, 70); }
  if (id === 'stalls') { B(t, T.badges, 'PILGRIM BADGES · TIN & LEAD', 960, 130, 48, C.gold); B(t, T.ampulla, 'AMPULLA', 640, 260, 46); B(t, T.water, 'CANTERBURY WATER', 1240, 260, 46); if (t > T.never - .3) stamp(t, T.never, 'NEVER RUNS OUT', 960, 400, '#d8402e', -.05, 70); }
  if (id === 'pin') { B(t, T.knows, 'EVERYONE KNOWS WHERE YOU WENT', 960, 140, 48, C.gold); }
  if (id === 'thames') { B(t, T.thames, 'THE THAMES MUD · TODAY', 960, 130, 50); B(t, T.thousand, 'FOUND BY THE THOUSAND', 960, 250, 48, C.gold); }
  if (id === 'end' && t > T.subscribe - .2 && t < T.title) { const a = eob(seg(t, T.subscribe - .1, T.subscribe + .25)); g2.save(); g2.translate(960, 300); g2.scale(a, a); g2.fillStyle = '#c4302b'; g2.beginPath(); g2.roundRect(-220, -60, 440, 120, 20); g2.fill(); g2.font = F.cin(52); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#fff'; g2.fillText('SUBSCRIBE', 0, 4); g2.restore(); }
  title(t, T.title, DUR, 'THE ROAD TO', 'CANTERBURY', 'Ordinary Lives · England, 1390', 130);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
