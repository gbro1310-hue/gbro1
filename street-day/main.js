// Your Street in Medieval London — Ordinary Lives long video (16:9), detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome } from './fx.js';
import { M, boxM, house, person, cart } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 181.0;
const SHOTS = [
  { id: 'intro', a: 0, b: 14.9 }, { id: 'water', a: 14.9, b: 36.2 }, { id: 'houses', a: 36.2, b: 49.0 }, { id: 'roofs', a: 49.0, b: 60.9 }, { id: 'kennel', a: 60.9, b: 81.8 },
  { id: 'pigs', a: 81.8, b: 95.4 }, { id: 'signs', a: 95.4, b: 115.8 }, { id: 'shops', a: 115.8, b: 136.8 }, { id: 'hue', a: 136.8, b: 151.8 }, { id: 'curfew', a: 151.8, b: 162.5 }, { id: 'end', a: 162.5, b: DUR },
];
const T = { conduit: 20.2, queue: 24.5, tankard: 28.0, wells: 31.8, further: 40.3, noon: 47.9, y1212: 51.3, straw: 54.1, tile: 55.3, kennel: 64.5, rakers: 70.6, clean: 78.2, kill: 89.9, fee: 93.4, bush: 100.3, key: 102.9, boot: 103.5, pot: 104.0, grapes: 105.0, seven: 113.4,
  shutter: 118.3, butchers: 122.4, bread: 128.1, milk: 128.8, wood: 129.4, market: 131.6, thief: 141.2, hue: 142.6, chase: 147.6, fined: 150.5, curfew: 154.1, shut: 155.6, close: 156.7, subscribe: 174.1, title: 176.6 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(42, W / H, .2, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#c8ccd0', .012);
const SKY = skyDome({ top: '#5a86b8', mid: '#9ab8d4', hor: '#e8e0d0', moonDir: new THREE.Vector3(.5, .4, -.6), moonCol: '#fff0d0', moonI: .5 }); scene.add(SKY.mesh);
const sun = new THREE.DirectionalLight('#fff1dc', 3.0); sun.position.set(25, 50, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 160 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#c8dcf0', '#5a4a3a', 1.0); scene.add(hemi);

// —— the street (along z), the kennel down the middle, a square with the conduit at z = -40 ——
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M('cobble', '#8a8070', { rep: [80, 80] })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const kennelM = new THREE.MeshStandardMaterial({ color: '#3a3428', roughness: .25, metalness: .2 });
const kennel = new THREE.Mesh(new THREE.PlaneGeometry(.7, 150), kennelM); kennel.rotation.x = -Math.PI / 2; kennel.position.set(0, .02, 20); scene.add(kennel);
const ROOFS = ['#8a4a32', '#6a4a3a', '#7a5a40', '#5a4a48'], WALLS = ['#d8c8a8', '#e0d4b8', '#c8b898', '#d0c0a0'];
const HOUSES = []; let k = 0;
for (const side of [-1, 1]) for (let z = -28; z <= 60; z += 5.0) { const h = house({ x: side * 4.6, z, w: 4.8, d: 4.6, h1: 2.8, h2: 2.6 + (k % 3) * .35, jet: .6, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, wall: WALLS[k % 4], roof: ROOFS[k % 4], seed: k, shop: k % 2 === 0, awning: ['#8a3a2a', '#3a5a8a', '#6a7a3a', '#8a6a2a'][k % 4], chimney: k % 3 === 0 }); scene.add(h); HOUSES.push(h); k++; }
// square houses around the conduit
for (let i = 0; i < 6; i++) { const a = Math.PI + i * .5 - 1.2; scene.add(house({ x: Math.cos(a) * 22, z: -42 + Math.sin(a) * 14, w: 6, d: 5, h1: 3, h2: 2.8, ry: -a - Math.PI / 2, wall: WALLS[i % 4], roof: ROOFS[(i + 1) % 4], seed: 40 + i, chimney: true })); }
// the conduit: a stone house with spouts and a lead cistern
const cond = new THREE.Group(); cond.position.set(0, 0, -42); scene.add(cond);
const cs = M('stone', '#b8ac98', { seed: 21, rep: [2, 1] });
cond.add(boxM(4, 3.2, 3, cs)); const cr = new THREE.Mesh(new THREE.ConeGeometry(3, 1.6, 4), M('tiles', '#5a5a62')); cr.rotation.y = Math.PI / 4; cr.position.y = 4.0; cr.castShadow = true; cond.add(cr);
const lead = new THREE.MeshStandardMaterial({ color: '#7a8088', metalness: .6, roughness: .4 });
for (const sx of [-1, 1]) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .5, 8), lead); sp.rotation.x = Math.PI / 2; sp.position.set(sx * 1.2, 1.6, 1.7); cond.add(sp); }
const jets = [-1, 1].map(sx => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.04, .07, 1.2, 8), new THREE.MeshStandardMaterial({ color: '#cfe4f0', roughness: .1, transparent: true, opacity: .7 })); m.position.set(sx * 1.2, 1.0, 2.0); cond.add(m); return m; });
cond.add(boxM(4.4, .5, 1.2, cs, 0, 0, 2.2));

// —— shop signs hanging over the street (painted icons) ——
function signTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#6a4a2a'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#3a2614'; x.lineWidth = 8; x.strokeRect(4, 4, 120, 120);
  x.fillStyle = '#e8c060'; x.strokeStyle = '#e8c060'; x.lineWidth = 9; x.lineCap = 'round';
  if (kind === 'key') { x.beginPath(); x.arc(42, 50, 18, 0, 7); x.stroke(); x.beginPath(); x.moveTo(58, 62); x.lineTo(100, 96); x.moveTo(86, 84); x.lineTo(96, 74); x.stroke(); }
  if (kind === 'boot') { x.beginPath(); x.moveTo(40, 24); x.lineTo(64, 24); x.lineTo(66, 80); x.lineTo(104, 84); x.lineTo(104, 104); x.lineTo(36, 104); x.closePath(); x.fill(); }
  if (kind === 'pot') { x.beginPath(); x.ellipse(64, 72, 38, 30, 0, 0, 7); x.fill(); x.fillRect(30, 36, 68, 10); }
  if (kind === 'grapes') { x.fillStyle = '#8a4aa0'; for (let i = 0; i < 4; i++) for (let j = 0; j <= 3 - i; j++) { x.beginPath(); x.arc(40 + j * 16 + i * 8, 40 + i * 16, 9, 0, 7); x.fill(); } x.fillStyle = '#5a8a3a'; x.fillRect(58, 18, 12, 18); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const SIGNS = [];
[['key', 1, 6], ['boot', -1, 11], ['pot', 1, 16], ['grapes', -1, 21]].forEach(([kind, side, z]) => { const g = new THREE.Group(); const pole = boxM(1.6, .1, .1, M('wood', '#3a2614'), side * 1.9, 4.6, 0); g.add(pole);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshStandardMaterial({ map: signTex(kind), side: THREE.DoubleSide, roughness: .8 })); board.position.set(side * 1.4, 4.1, 0); board.rotation.y = Math.PI / 2; board.castShadow = true; g.add(board); g.position.z = z; scene.add(g); SIGNS.push({ g, board, kind }); });
// the ale-stake: a pole with a bush on the end
const stake = new THREE.Group(); stake.add(boxM(2.4, .12, .12, M('wood', '#3a2614'), 1.2 - 2.3, 4.8, 0)); const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(.55, 1), M(null, '#4a6a2a')); bush.position.set(-1.6, 4.4, 0); bush.castShadow = true; stake.add(bush); stake.position.z = 26; scene.add(stake);

// —— people, pigs, carts ——
const COLS = ['#3f7a46', '#8a3a2a', '#3a5a8a', '#8a6a2a', '#6a4a7a', '#7a7a6a', '#5a4a36'];
const crowd = []; for (let i = 0; i < 14; i++) { const p = person({ col: COLS[i % 7], seed: i, hood: i % 3 === 0, cap: i % 4 === 1 ? '#efe6d0' : null, belt: '#3a2a1a' }); scene.add(p); crowd.push(p); }
const you = person({ col: '#3f7a46', seed: 1, hood: true }); scene.add(you);
const carrier = person({ col: '#6a5a40', seed: 3, cap: '#3a3026' }); scene.add(carrier); const tank = new THREE.Mesh(new THREE.CylinderGeometry(.12, .17, .7, 12), M('planks', '#7a5434')); tank.castShadow = true; scene.add(tank);
const rakers = [0, 1].map(i => { const p = person({ col: '#5a4a36', seed: 10 + i, cap: '#3a3026' }); scene.add(p); const br = boxM(.06, 1.5, .06, M('wood', '#5a3a20'), 0, 0, 0); scene.add(br); return { p, br }; });
const muckCart = cart(); scene.add(muckCart);
const thief = person({ col: '#2a2a2a', seed: 9, hood: true }); scene.add(thief);
function pigMesh() { const g = new THREE.Group(), m = M(null, '#d8a090', { rough: .8 }); const b = new THREE.Mesh(new THREE.SphereGeometry(.45, 14, 10), m); b.scale.set(1.5, .9, .9); b.position.y = .55; b.castShadow = true; g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(.28, 12, 8), m); h.position.set(.68, .62, 0); g.add(h); const sn = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .1, 10), M(null, '#c88070')); sn.rotation.z = Math.PI / 2; sn.position.set(.95, .58, 0); g.add(sn);
  const legs = [[-.4, -.2], [-.4, .2], [.35, -.2], [.35, .2]].map(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.07, .06, .4, 6), m); l.position.set(x, .2, z); g.add(l); return l; }); g.userData.legs = legs; return g; }
const pigs = [0, 1, 2].map(() => { const p = pigMesh(); scene.add(p); return p; });

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const CAMS = {
  intro: { p: tr([[0, [14, 26, 60]], [8, [4, 8, 30]], [14.9, [1.8, 1.8, 22]]]), l: tr([[0, [0, 2, 10]], [8, [0, 2, 14]], [14.9, [-1, 1.4, 16]]]) },
  water: { p: tr([[14.9, [8, 6, -28]], [26, [5, 3, -32]], [36.2, [3, 2.2, -34]]]), l: tr([[14.9, [0, 2, -42]], [26, [0, 1.5, -40]], [36.2, [0, 1.6, -38]]]) },
  houses: { p: tr([[36.2, [.2, .6, 4]], [49, [.2, .6, 14]]]), l: tr([[36.2, [0, 6, 20]], [49, [0, 6.5, 30]]]) },
  roofs: { p: tr([[49, [10, 22, 10]], [60.9, [6, 16, 22]]]), l: tr([[49, [0, 6, 20]], [60.9, [0, 6, 30]]]) },
  kennel: { p: tr([[60.9, [.4, .5, 4]], [72, [.4, .7, 10]], [81.8, [3, 2.4, 16]]]), l: tr([[60.9, [0, .2, 18]], [72, [0, .6, 22]], [81.8, [0, 1, 26]]]) },
  pigs: { p: tr([[81.8, [1.0, 1.4, 31]], [95.4, [.8, 1.2, 34]]]), l: tr([[81.8, [0, .5, 38]], [95.4, [0, .5, 40]]]) },
  signs: { p: tr([[95.4, [0, 3.6, 0]], [115.8, [0, 3.8, 22]]]), l: tr([[95.4, [0, 4.2, 12]], [115.8, [0, 4.4, 34]]]) },
  shops: { p: tr([[115.8, [2.2, 1.7, 36]], [136.8, [2.0, 1.7, 52]]]), l: tr([[115.8, [-4, 1.4, 38]], [136.8, [-4, 1.4, 54]]]) },
  hue: { p: tr([[136.8, [.5, 2.2, 54]], [151.8, [.5, 2.4, 36]]]), l: tr([[136.8, [0, 1.4, 40]], [151.8, [0, 1.4, 20]]]) },
  curfew: { p: tr([[151.8, [0, 12, 70]], [162.5, [0, 9, 62]]]), l: tr([[151.8, [0, 3, 30]], [162.5, [0, 3, 26]]]) },
  end: { p: tr([[162.5, [0, 9, 62]], [DUR, [30, 50, 90]]]), l: tr([[162.5, [0, 3, 26]], [DUR, [0, 2, 10]]]) },
};
const MOOD = { day: ['#5a86b8', '#9ab8d4', '#e8e0d0', '#fff1dc', 3.0, 1.0, '#c8ccd0', 1.05], eve: ['#2a2a5a', '#8a6a8a', '#f09a6a', '#ff9a5a', 1.6, .55, '#7a6a78', 1.2] };
function mood(k) { const a = MOOD.day, b = MOOD.eve, c = i => new THREE.Color(a[i]).lerp(new THREE.Color(b[i]), k);
  SKY.u.top.value.copy(c(0)); SKY.u.mid.value.copy(c(1)); SKY.u.hor.value.copy(c(2)); sun.color.copy(c(3)); sun.intensity = lerp(a[4], b[4], k); hemi.intensity = lerp(a[5], b[5], k); scene.fog.color.copy(c(6)); renderer.toneMappingExposure = lerp(a[7], b[7], k);
  sun.position.set(lerp(25, 60, k), lerp(50, 12, k), lerp(18, 30, k)); HOUSES.forEach(h => h.userData.win.emissiveIntensity = k * 1.6); }
const hide = arr => arr.forEach(o => o.visible = false);
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  const ev = id === 'curfew' ? ss(seg(t, 151.8, 157)) : id === 'end' ? 1 : id === 'intro' ? .25 * (1 - ss(seg(t, 0, 10))) : 0; mood(ev);
  jets.forEach((j, i) => j.scale.y = 1 + .1 * Math.sin(t * 20 + i));
  hide([you, carrier, tank, thief, muckCart, ...pigs, ...rakers.map(r => r.p), ...rakers.map(r => r.br)]);
  // the crowd strolls the street (thinner at curfew)
  crowd.forEach((c, i) => { const dir = i % 2 ? 1 : -1, z = ((i * 7.3 + t * 1.1 * dir) % 80 + 80) % 80 - 20; c.position.set(i % 2 ? 1.3 : -1.3, 0, z); c.rotation.y = dir > 0 ? 0 : Math.PI; c.userData.pose(t, { walk: t * 6 + i });
    c.visible = !(id === 'curfew' && i % 3) && id !== 'end' && id !== 'kennel'; });
  if (id === 'intro') { you.visible = true; const u = ss(seg(t, 9, 14.5)); you.position.set(lerp(-2.6, -1, u), 0, 17); you.rotation.y = Math.PI / 2; you.userData.pose(t, { walk: u > 0 && u < 1 ? t * 6 : null }); }
  if (id === 'water') { // a queue at the conduit, then the water carrier walks off with his tankard
    crowd.forEach((c, i) => { if (i < 7) { c.visible = true; c.position.set(-1.2 + (i % 2) * 2.4, 0, -38.5 + Math.floor(i / 2) * 1.2); c.rotation.y = Math.PI; c.userData.pose(t, { arm: i === 0 ? 'out' : null }); } else c.visible = false; });
    carrier.visible = tank.visible = t > T.tankard - 1; const u = seg(t, T.tankard - 1, 36); carrier.position.set(-3.2, 0, lerp(-37, -31, u)); carrier.rotation.y = 0; carrier.userData.pose(t, { walk: t * 6, arm: 'up' }); tank.position.set(-2.95, 1.85, carrier.position.z); tank.rotation.z = -.2; }
  if (id === 'kennel' || id === 'roofs' || id === 'houses') { kennelM.color.set('#3a3428'); }
  if (id === 'kennel') { rakers.forEach(({ p, br }, i) => { p.visible = br.visible = t > T.rakers - 1; const z = 22 + i * 3; p.position.set(.9 - i * 1.8, 0, z); p.rotation.y = Math.PI; p.userData.pose(t, { arm: 'out' }); br.position.set(p.position.x - .2, 0, z - .7); br.rotation.x = -.7 + Math.sin(t * 4 + i) * .3; });
    muckCart.visible = t > T.rakers; muckCart.position.set(0, 0, 28); muckCart.rotation.y = Math.PI; }
  if (id === 'pigs') { pigs.forEach((p, i) => { p.visible = true; const z = 38 + i * 1.6 + Math.sin(t * .4 + i) * 1.2, x = Math.sin(t * .5 + i * 2) * 1.4; p.position.set(x, 0, z); p.rotation.y = Math.cos(t * .5 + i * 2) * .6 + (i % 2 ? Math.PI : 0); p.userData.legs.forEach((l, j) => l.rotation.z = Math.sin(t * 8 + j) * .3); });
    crowd[0].visible = true; crowd[0].position.set(1.8, 0, 42); crowd[0].rotation.y = Math.PI * 1.2; crowd[0].userData.pose(t, { arm: t > T.kill - .3 ? 'up' : 'out' }); }
  if (id === 'hue') { thief.visible = true; const u = seg(t, 138.5, 151.8); thief.position.set(.2, 0, lerp(46, 18, u)); thief.rotation.y = Math.PI; thief.userData.pose(t, { walk: t * 10 });
    crowd.forEach((c, i) => { if (t > T.hue + i * .2) { c.visible = true; c.position.set(-1.6 + (i % 4) * 1.1, 0, lerp(50 + Math.floor(i / 4) * 1.5, 24 + Math.floor(i / 4) * 1.5, seg(t, T.hue + i * .2, 152))); c.rotation.y = Math.PI; c.userData.pose(t, { walk: t * 9 + i, arm: i % 3 === 0 ? 'up' : null }); } else c.visible = false; }); }
  const fp = id === 'water' ? v3(0, 1.5, -40) : id === 'pigs' ? v3(0, .5, 39) : id === 'shops' ? v3(-3, 1.4, lerp(38, 54, seg(t, 115.8, 136.8))) : id === 'hue' ? thief.position.clone().setY(1.2) : Cm.l(t);
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'intro' || id === 'roofs' || id === 'end' ? 260 : 150; post.dof.maxCoc = 14;
  post.dof.tiltAmt = id === 'roofs' || id === 'end' || (id === 'intro' && t < 8) ? 9 : 0; post.dof.tiltC = .5; post.dof.tiltW = .12; post.dof.tiltF = .3;
  post.bloom.strength = .35; post.bloom.radius = .6; post.bloom.threshold = .9; V.amt.value = .35; V.warm.value = .05; V.contrast.value = .12; V.sat.value = 1.05; V.fade.value = 1;
}
function badge(t, at, text, x, y, size = 46, col = C.cream) { const k = eob(seg(t, at - .1, at + .25)); if (k <= 0) return; g2.save(); g2.translate(x, y); g2.scale(k, k); g2.font = F.cin(size); g2.textAlign = 'center'; g2.textBaseline = 'middle'; const w = g2.measureText(text).width + 50; g2.fillStyle = 'rgba(20,18,28,.85)'; g2.fillRect(-w / 2, -size * .8, w, size * 1.6); g2.strokeStyle = C.gold; g2.lineWidth = 3; g2.strokeRect(-w / 2, -size * .8, w, size * 1.6); g2.fillStyle = col; g2.fillText(text, 0, 3); g2.restore(); }
function overlay(t, s) {
  g2.clearRect(0, 0, W, H); const id = s.id;
  if (id === 'intro') headline(t, 1.0, 9.5, 'YOUR STREET', 'MEDIEVAL LONDON');
  if (id === 'water') { badge(t, T.conduit, 'THE GREAT CONDUIT', 960, 120, 52, C.gold); if (t > T.tankard - .2) badge(t, T.tankard, 'WATER CARRIER', 960, 230, 46); }
  if (id === 'houses' && t > T.noon - .3) badge(t, T.noon, 'DARK EVEN AT NOON', 960, 140, 50);
  if (id === 'roofs') { stamp(t, T.y1212, '1212', 760, 150, '#d8402e', -.06, 90); badge(t, T.straw, 'NO NEW THATCH', 1160, 150, 46); if (t > T.tile - .2) badge(t, T.tile, 'TILE · BOARDS · LEAD', 960, 280, 46, C.gold); }
  if (id === 'kennel') { badge(t, T.kennel, 'THE KENNEL', 960, 130, 54, C.gold); if (t > T.rakers - .2) badge(t, T.rakers, 'RAKERS', 960, 240, 48); }
  if (id === 'pigs') { if (t > T.kill - .2) stamp(t, T.kill, 'STRAY PIG = KILLED', 960, 160, '#d8402e', -.05, 64); if (t > T.fee - .2) badge(t, T.fee, 'OR BOUGHT BACK FOR A FEE', 960, 300, 44); }
  if (id === 'signs') { badge(t, T.bush, 'BUSH = ALE', 960, 120, 50, C.gold); ['key', 'boot', 'pot', 'grapes'].forEach((k2, i) => { if (t > T[k2] - .2) badge(t, T[k2], k2.toUpperCase(), 600 + i * 240, 240, 40); }); if (t > T.seven - .2) stamp(t, T.seven, 'MAX 7 FEET', 960, 380, '#d8402e', -.05, 70); }
  if (id === 'shops') { if (t > T.shutter - .2 && t < T.butchers - .3) badge(t, T.shutter, 'SHUTTER = COUNTER', 960, 130, 50); if (t > T.bread - .2) { badge(t, T.bread, 'BREAD ST', 620, 130, 46); badge(t, T.milk, 'MILK ST', 960, 130, 46); badge(t, T.wood, 'WOOD ST', 1300, 130, 46); } if (t > T.market - .2) badge(t, T.market, 'CHEAP = MARKET', 960, 260, 50, C.gold); }
  if (id === 'hue') { if (t > T.hue - .2) stamp(t, T.hue, 'HUE AND CRY!', 960, 160, '#d8402e', -.05, 80); if (t > T.fined - .2) badge(t, T.fined, "DON'T CHASE = FINED", 960, 320, 44); }
  if (id === 'curfew') { badge(t, T.curfew, 'CURFEW', 960, 130, 60, C.gold); }
  if (id === 'end' && t > T.subscribe - .2 && t < T.title) { const a = eob(seg(t, T.subscribe - .1, T.subscribe + .25)); g2.save(); g2.translate(960, 300); g2.scale(a, a); g2.fillStyle = '#c4302b'; g2.beginPath(); g2.roundRect(-220, -60, 440, 120, 20); g2.fill(); g2.font = F.cin(52); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#fff'; g2.fillText('SUBSCRIBE', 0, 4); g2.restore(); }
  title(t, T.title, DUR, 'YOUR STREET', 'LONDON, 1300', 'Ordinary Lives · one street, one day', 130);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
