// You Live on London Bridge — Ordinary Lives Short, detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome } from './fx.js';
import { M, boxM, house, person, cart, boat, water, foam } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 54.0;
const SHOTS = [
  { id: 'open', a: 0, b: 6.0 }, { id: 'street', a: 6.0, b: 15.3 }, { id: 'narrow', a: 15.3, b: 23.2 }, { id: 'river', a: 23.2, b: 34.2 },
  { id: 'gate', a: 34.2, b: 42.6 }, { id: 'end', a: 42.6, b: DUR },
];
const T = { bridge: 3.7, onit: 5.1, street: 7.2, shops: 8.6, hundred: 10.5, houses: 11.8, hanging: 13.3, narrow: 17.2, carts: 18.2, window: 20.6, hands: 22.2,
  roars: 25.2, arches: 26.1, waterfall: 29.8, boatmen: 30.6, drown: 33.0, gate: 34.9, spikes: 36.7, traitors: 38.2, children: 39.3, bread: 41.5, title: 50.0 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(38, W / H, .3, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#b8c4cc', .006);
const SKY = skyDome({ top: '#5a86b8', mid: '#9ab8d4', hor: '#e8e0d0', moonDir: new THREE.Vector3(.6, .25, -.5), moonCol: '#fff0d0', moonI: .6 }); scene.add(SKY.mesh);
const sun = new THREE.DirectionalLight('#fff1dc', 3.0); sun.position.set(40, 60, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 220 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#c8dcf0', '#5a4a3a', 1.1); scene.add(hemi);

// —— the river, the banks ——
const river = water(400, 110, '#3a5a62'); river.position.y = 0; scene.add(river);
const bankM = M('plaster', '#7a8a5a', { seed: 31, rep: [20, 4] });
for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(400, 4, 200), bankM); b.position.set(0, 0, s * 155); b.receiveShadow = true; scene.add(b); }
// city on both banks
const R = (() => { let s = 99; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
const ROOFS = ['#8a4a32', '#6a4a3a', '#7a5a40', '#5a4a48'], WALLS = ['#d8c8a8', '#e0d4b8', '#c8b898', '#d0c0a0'];
for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const x = -90 + i * 7 + (R() - .5) * 2, z = s * (62 + R() * 30); if (Math.abs(x) < 9 && Math.abs(z) < 70) continue;
  scene.add(house({ x, y: 2, z, w: 5 + R() * 2, d: 6, h1: 2.6, h2: 2.4 + R(), ry: s > 0 ? Math.PI : 0, wall: WALLS[i % 4], roof: ROOFS[(i + 1) % 4], seed: i + (s > 0 ? 50 : 0), chimney: R() > .5 })); }
// a church on the north bank
const ch = new THREE.Group(); ch.add(boxM(8, 9, 18, M('stone', '#a8a090'), 0, 0, 0)); ch.add(boxM(5, 22, 5, M('stone', '#a09888'), 0, 0, 10)); const sp = new THREE.Mesh(new THREE.ConeGeometry(3.6, 16, 4), M('tiles', '#5a5a62')); sp.position.set(0, 30, 10); sp.rotation.y = Math.PI / 4; ch.add(sp); ch.position.set(-30, 2, -85); scene.add(ch);

// —— the bridge: stone piers on boat-shaped starlings, arches, a deck, two rows of houses ——
const stone = M('stone', '#a89c88', { seed: 12, rep: [2, 1] });
const BZ0 = -52, BZ1 = 52, DECK = 6.2;
const deck = boxM(12, 1.2, BZ1 - BZ0, stone, 0, DECK - 1.2, 0); scene.add(deck);
const road = new THREE.Mesh(new THREE.PlaneGeometry(4.2, BZ1 - BZ0), M('cobble', '#8a8070', { rep: [1, 20] })); road.rotation.x = -Math.PI / 2; road.position.y = DECK + .02; road.receiveShadow = true; scene.add(road);
const PIERS = []; for (let z = BZ0 + 4; z <= BZ1 - 4; z += 8.5) PIERS.push(z);
for (const z of PIERS) {
  const p = boxM(12.6, DECK - 1.2, 4.2, stone, 0, 0, z); scene.add(p);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 1.6, 6), stone); st.scale.set(2.4, 1, .9); st.position.set(0, .4, z); st.castShadow = st.receiveShadow = true; scene.add(st);
}
// house rows (fronts facing the road)
const ROW = [];
let k = 0;
for (const side of [-1, 1]) for (let z = BZ0 + 6; z < BZ1 - 8; z += 4.3) { if (Math.abs(z - 2) < 2.5 && side > 0) continue; // one gap: a view of the river
  const h = house({ x: side * 4.1, y: DECK, z, w: 4.0, d: 4.0, h1: 2.7, h2: 2.4 + (k % 3) * .3, jet: .5, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, wall: WALLS[k % 4], roof: ROOFS[k % 4], seed: k, shop: true, awning: ['#8a3a2a', '#3a5a8a', '#6a7a3a', '#8a6a2a'][k % 4], chimney: k % 3 === 0 });
  scene.add(h); ROW.push(h);
  // timber struts under the overhang
  for (const dz of [-1.4, 1.4]) { const s = boxM(.2, 2.2, .2, M('wood', '#4a3220'), side * 6.6, DECK - 2.4, z + dz); s.rotation.z = side * .5; scene.add(s); }
  k++;
}
// the stone gatehouse at the south end, with spikes on top
const gate = new THREE.Group(); scene.add(gate);
const gs = M('stone', '#9a9080', { seed: 40, rep: [2, 2] });
gate.add(boxM(4, 12, 6, gs, -4.6, DECK, 0)); gate.add(boxM(4, 12, 6, gs, 4.6, DECK, 0)); gate.add(boxM(13.2, 4, 6, gs, 0, DECK + 8, 0));
for (let i = 0; i < 7; i++) gate.add(boxM(1.1, 1.2, 6.2, gs, -5.4 + i * 1.8, DECK + 12, 0));
const SPIKES = new THREE.Group(); gate.add(SPIKES);
for (let i = 0; i < 6; i++) { const x = -4.5 + i * 1.8; const p = boxM(.08, 3.4, .08, M(null, '#2a2420'), x, DECK + 12.6, 2.6); SPIKES.add(p); const hd = new THREE.Mesh(new THREE.SphereGeometry(.24, 10, 8), M(null, '#2a2220')); hd.position.set(x, DECK + 16.1, 2.6); SPIKES.add(hd); }
gate.position.z = BZ1 - 4;

// —— rushing water through the arches (foam), people, carts, a boat ——
const GAPS = PIERS.slice(0, -1).map((z, i) => (z + PIERS[i + 1]) / 2);
const FOAM = foam(260, null, (i, t, o) => { const gz = GAPS[i % GAPS.length], u = ((t * .9 + i * .137) % 1); o.x = -2 + u * 22; o.z = gz + Math.sin(i * 7.1) * 1.6 * (1 + u); o.y = .08 + .25 * Math.exp(-u * 4) * Math.abs(Math.sin(i)); o.s = .12 + .3 * (1 - u); });
scene.add(FOAM);
const cascM = new THREE.MeshStandardMaterial({ color: '#e4eef2', roughness: .4, transparent: true, opacity: .45 });
const CASC = GAPS.map(z => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.2), cascM); m.rotation.set(-Math.PI / 2, 0, 0); m.position.set(7.4, .12, z); scene.add(m); return m; });
const crowd = [];
const COLS = ['#3f7a46', '#8a3a2a', '#3a5a8a', '#8a6a2a', '#6a4a7a', '#7a7a6a'];
for (let i = 0; i < 10; i++) { const p = person({ col: COLS[i % 6], seed: i, hood: i % 3 === 0, cap: i % 4 === 1 ? '#efe6d0' : null, belt: '#3a2a1a', h: i === 0 ? .8 : 1 }); scene.add(p); crowd.push(p); }
const kidA = person({ col: '#3f7a46', seed: 1, hood: true, h: .62 }), kidB = person({ col: '#a8603a', seed: 2, h: .58 }); scene.add(kidA, kidB);
const neighbourL = person({ col: '#6a4a7a', seed: 4, hair: '#5a3a20' }), neighbourR = person({ col: '#3a5a8a', seed: 5, cap: '#efe6d0' }); scene.add(neighbourL, neighbourR);
const cartA = cart({ ry: 0 }), cartB = cart({ ry: Math.PI }); scene.add(cartA, cartB);
const BOAT = boat(); scene.add(BOAT); const boatman = person({ col: '#7a5a3a', seed: 6, h: .9 }); BOAT.add(boatman); boatman.position.set(0, .3, -.6);

// —— post ——
const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const CAMS = {
  open: { p: tr([[0, [70, 46, 46]], [6, [46, 26, 30]]]), l: tr([[0, [0, 4, 0]], [6, [0, 7, 2]]]) },
  street: { p: tr([[6, [0, 8.6, -40]], [15.3, [0, 8.2, -24]]]), l: tr([[6, [0, 7.6, 0]], [15.3, [0, 7.8, 8]]]) },
  narrow: { p: tr([[15.3, [1.6, 8.3, -10]], [19.5, [1.2, 8.6, -7]], [23.2, [.4, 10.6, -2]]]), l: tr([[15.3, [-.3, 7.4, 4]], [19.5, [-.3, 7.6, 4]], [23.2, [0, 10.4, 6]]]) },
  river: { p: tr([[23.2, [30, 2.2, 14]], [34.2, [22, 1.6, 8]]]), l: tr([[23.2, [0, 3.4, 4]], [34.2, [0, 3.0, 2]]]) },
  gate: { p: tr([[34.2, [.3, 8.8, 20]], [42.6, [.2, 8.6, 27]]]), l: tr([[34.2, [0, 10.5, 48]], [42.6, [0, 11, 48]]]) },
  end: { p: tr([[42.6, [30, 14, 30]], [54, [90, 56, 70]]]), l: tr([[42.6, [0, 7, 0]], [54, [0, 4, -6]]]) },
};
const MOOD = { day: { top: '#5a86b8', mid: '#9ab8d4', hor: '#e8e0d0', sun: '#fff1dc', sunI: 3.0, hemi: 1.1, fog: '#b8c4cc', exp: 1.05 }, eve: { top: '#3a3a6a', mid: '#a87a8a', hor: '#f0a070', sun: '#ffb070', sunI: 2.4, hemi: .7, fog: '#a88a80', exp: 1.15 } };
function mood(k) { const a = MOOD.day, b = MOOD.eve, c = (x, y) => new THREE.Color(x).lerp(new THREE.Color(y), k);
  SKY.u.top.value.copy(c(a.top, b.top)); SKY.u.mid.value.copy(c(a.mid, b.mid)); SKY.u.hor.value.copy(c(a.hor, b.hor)); sun.color.copy(c(a.sun, b.sun)); sun.intensity = lerp(a.sunI, b.sunI, k); hemi.intensity = lerp(a.hemi, b.hemi, k);
  scene.fog.color.copy(c(a.fog, b.fog)); renderer.toneMappingExposure = lerp(a.exp, b.exp, k); sun.position.set(lerp(40, 70, k), lerp(60, 18, k), lerp(30, -20, k)); ROW.forEach(h => h.userData.win.emissiveIntensity = k * 1.4); }

function update(t, shot) {
  const id = shot.id, Cm = CAMS[id], p = Cm.p(t), l = Cm.l(t);
  camera.position.copy(p); camera.lookAt(l); camera.fov = id === 'river' ? 44 : 38; camera.updateProjectionMatrix();
  mood(id === 'end' ? ss(seg(t, 42.6, 50)) : 0);
  river.userData.update(t, .05); FOAM.userData.update(t); SKY.mesh.position.copy(camera.position);
  // people walking along the road
  crowd.forEach((c, i) => { const dir = i % 2 ? 1 : -1, z = ((i * 9.7 + t * 1.2 * dir) % 90 + 90) % 90 - 45; c.position.set(i % 2 ? .9 : -.9, DECK, z); c.rotation.y = dir > 0 ? 0 : Math.PI; c.userData.pose(t, { walk: t * 6 + i }); c.visible = id !== 'river' && id !== 'gate'; });
  // carts squeezing past each other in 'narrow'
  const cu = ss(seg(t, 15.3, 23)); cartA.position.set(-.85, DECK, lerp(-2, 6, cu)); cartB.position.set(.85, DECK, lerp(12, 4, cu)); cartA.visible = cartB.visible = id === 'narrow' || id === 'street';
  // neighbours leaning out of facing upper windows
  const nk = id === 'narrow' ? ss(seg(t, T.window - .4, T.window + .4)) : 0;
  neighbourL.visible = neighbourR.visible = nk > 0; neighbourL.position.set(-2.2 + nk * .3, DECK + 2.95 - .8, 6.1); neighbourL.rotation.y = Math.PI / 2; neighbourL.userData.pose(t, { arm: t > T.hands - .3 ? 'out' : 'wave' });
  neighbourR.position.set(2.2 - nk * .3, DECK + 2.95 - .8, 6.1); neighbourR.rotation.y = -Math.PI / 2; neighbourR.userData.pose(t, { arm: t > T.hands - .3 ? 'out' : null });
  // the boat shooting the arch
  const bu = seg(t, T.boatmen - .6, T.drown + .6); BOAT.visible = id === 'river'; BOAT.position.set(lerp(-14, 26, bu), .1 + Math.sin(t * 9) * .12 * bu, GAPS[5]); BOAT.rotation.set(Math.sin(t * 7) * .08 * bu, Math.PI / 2, Math.sin(t * 5) * .1 * bu); boatman.userData.pose(t, { arm: 'up' });
  // children walking to the gate
  const ku = seg(t, 35, 42.6); kidA.visible = kidB.visible = id === 'gate'; kidA.position.set(-.5, DECK, lerp(28, 40, ku)); kidB.position.set(.4, DECK, lerp(27.5, 39.5, ku)); kidA.rotation.y = kidB.rotation.y = 0; kidA.userData.pose(t, { walk: t * 7 }); kidB.userData.pose(t, { walk: t * 7 + 1 });
  // post
  const focusP = id === 'narrow' ? v3(0, 8, 5) : id === 'gate' ? v3(0, 10, 40) : id === 'river' ? v3(4, 2, GAPS[5]) : l;
  post.dof.focus = camera.position.distanceTo(focusP); post.dof.aper = id === 'open' || id === 'end' ? 260 : 140; post.dof.maxCoc = 16;
  post.dof.tiltAmt = id === 'open' || id === 'end' ? 10 : 0; post.dof.tiltC = .5; post.dof.tiltW = .12; post.dof.tiltF = .3;
  post.bloom.strength = .35; post.bloom.radius = .6; post.bloom.threshold = .9; V.amt.value = .35; V.warm.value = .05; V.contrast.value = .12; V.sat.value = 1.05; V.fade.value = 1;
}
function overlay(t, s) {
  g2.clearRect(0, 0, W, H);
  headline(t, .4, 5.8, 'YOU LIVE ON', 'A BRIDGE');
  if (s.id === 'street') { if (t > T.hundred - .3) { const n = Math.round(lerp(1, 138, ss(seg(t, T.hundred - .3, T.hundred + 1.2)))); g2.save(); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cap(160); strokeText(String(n), W / 2, 330, C.gold, 18); g2.font = F.cin(48); strokeText('SHOPS ON THE BRIDGE', W / 2, 450, C.cream, 10); g2.restore(); } else headline(t, 6.3, T.hundred - .4, 'A STREET', 'OVER THE THAMES'); }
  if (s.id === 'narrow') { if (t < T.window - .3) stamp(t, T.carts + .2, 'TWO CARTS BARELY PASS', W / 2, 360, '#d8402e', -.05, 64); else stamp(t, T.hands, 'CLOSE ENOUGH TO SHAKE HANDS', W / 2, 360, '#3a8a4a', -.04, 54); }
  if (s.id === 'river') { if (t > T.waterfall - .3 && t < T.boatmen) label(t, T.waterfall - .2, 'LIKE A WATERFALL', W / 2, 320, 64); if (t > T.boatmen) headline(t, T.boatmen, 34.0, 'SHOOTING', 'THE BRIDGE'); }
  if (s.id === 'gate') { if (t > T.traitors - .2) stamp(t, T.traitors, "TRAITORS' HEADS", W / 2, 300, '#d8402e', -.05, 72); }
  title(t, T.title, DUR, 'LONDON', 'BRIDGE', 'Ordinary Lives · London, 1350s', 150);
  if (t < T.title - .1) captions(t);
  // dips at cuts
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}

await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
