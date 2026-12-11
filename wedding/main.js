// Married at the Church Door — Ordinary Lives Short, detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome, flick } from './fx.js';
import { M, boxM, house, person } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 66.0;
const SHOTS = [
  { id: 'open', a: 0, b: 4.6 }, { id: 'banns', a: 4.6, b: 15.5 }, { id: 'nobody', a: 15.5, b: 22.1 }, { id: 'vows', a: 22.1, b: 28.8 },
  { id: 'book', a: 28.8, b: 37.9 }, { id: 'inside', a: 37.9, b: 42.5 }, { id: 'ale', a: 42.5, b: 51.0 }, { id: 'chaucer', a: 51.0, b: 57.4 }, { id: 'end', a: 57.4, b: DUR },
];
const T = { outside: 1.4, door: 2.7, year: 6.8, banns: 8.7, s1: 10.1, s2: 10.5, s3: 10.9, stop: 13.3, nobody: 15.9, steps: 18.6, watching: 20.6, agree: 23.1, yes: 25.7, counts: 27.3,
  ring: 29.8, coins: 31.9, dower: 34.8, die: 36.7, inside: 39.5, mass: 41.3, bride: 43.9, brewed: 45.6, pay: 47.3, fund: 49.9, chaucer: 51.7, five: 54.0, door2: 56.2, subscribe: 61.6, title: 62.4 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(42, W / H, .02, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#c8c8c0', .011);
const SKY = skyDome({ top: '#4a78b0', mid: '#9ab8d8', hor: '#f0e0c8', moonDir: new THREE.Vector3(.5, .3, -1), moonCol: '#fff0d0', moonI: .5 }); scene.add(SKY.mesh);
const sun = new THREE.DirectionalLight('#ffecd0', 2.4); sun.position.set(25, 30, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 150 }); sun.shadow.bias = -.0005; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#c8d4e0', '#4a4030', .8); scene.add(hemi);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), M('thatch', '#6a8040', { rep: [90, 90] })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; ground.receiveShadow = true; scene.add(ground);
const WALLS = ['#d8c8a8', '#e0d4b8', '#c8b490', '#d4c09c'], ROOFS = ['#8a7a50', '#9a8a5a', '#7a6a44', '#8a7040'];
const parts = p => { const hips = p.children[0]; const legs = hips.children.slice(0, 2); const arms = hips.children.filter(c => c.isGroup && Math.abs(c.position.y - .82) < .01 && Math.abs(Math.abs(c.position.x) - .23) < .01); const head = hips.children.find(c => c.isGroup && Math.abs(c.position.y - 1.08) < .01); return { hips, legs, arms, head }; };
function sit(p, h = .48) { const P = parts(p); P.hips.position.y = h; P.legs.forEach(L => L.rotation.x = -1.45); }

// —— village and church ——
let k = 0; for (let a = 0; a < 6.28; a += .36) { const r = 24 + (k % 3) * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z < -6 && Math.abs(x) < 16) { k++; continue; } scene.add(house({ x, z, w: 5, d: 5, h1: 2.8, h2: 2.2, wall: WALLS[k % 4], roof: ROOFS[k % 4], seed: k, chimney: k % 2 === 0, ry: -a - Math.PI / 2 })); k++; }
const st = M('stone', '#b8ac94', { seed: 12, rep: [5, 3] }), stD = M('stone', '#a89c84', { seed: 13, rep: [2, 1] });
const CH = new THREE.Group(); CH.position.set(0, 0, -20); scene.add(CH);
CH.add(boxM(10, 7, 18, st)); const roofG = new THREE.CylinderGeometry(6.4, 6.4, 18.6, 3); roofG.rotateX(-Math.PI / 2); roofG.rotateY(Math.PI / 2); roofG.rotateZ(Math.PI / 2); const roof = new THREE.Mesh(roofG, M('tiles', '#5a5a62', { rep: [6, 4] })); roof.position.y = 7 + 3.2; roof.scale.set(1, .5, 1); roof.castShadow = true; CH.add(roof);
CH.add(boxM(5, 15, 5, st, 0, 0, -9)); const sp = new THREE.Mesh(new THREE.ConeGeometry(3.6, 6, 4), M('tiles', '#4a4a52')); sp.position.set(0, 18, -9); sp.rotation.y = Math.PI / 4; CH.add(sp);
for (const x of [-3.6, 3.6]) { const wnd = boxM(1, 2.4, .1, M(null, '#2a3040'), x, 2.6, 9.02); CH.add(wnd); }
// the door: a dark arch with two oak leaves that swing open
const DZ = -10.98; const arch = new THREE.Mesh(new THREE.CircleGeometry(1.2, 24, 0, Math.PI), M(null, '#1a1410')); arch.position.set(0, 3.2, DZ); scene.add(arch);
const holeMat = new THREE.MeshStandardMaterial({ color: '#100c0a', emissive: '#000000' }); const doorHole = boxM(2.4, 2.6, .05, holeMat, 0, .6, DZ); scene.add(doorHole);
const glowC = [0, 1, 2, 3, 4, 5].map(i => { const c = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd080' })); c.position.set(-.9 + i * .36, 1.3 + (i % 2) * .3, DZ + .03); scene.add(c); return c; });
const leaves = [-1, 1].map(s => { const pv = new THREE.Group(); pv.position.set(s * 1.2, .6, DZ + .05); scene.add(pv); const lf = boxM(1.2, 2.6, .1, M('planks', '#5a3a20', { rep: [1, 2] }), -s * .6, 0, 0); pv.add(lf); const ring = new THREE.Mesh(new THREE.TorusGeometry(.08, .015, 6, 16), M(null, '#2a2420', { metal: .6 })); ring.position.set(-s * 1.0, 1.3, .07); pv.add(ring); return pv; });
for (const s of [-1, 1]) scene.add(boxM(.5, 3.6, .5, stD, s * 1.55, .6, DZ + .2));
const insideL = new THREE.PointLight('#ffb060', 0, 8, 1.4); insideL.position.set(0, 2, DZ - 3); scene.add(insideL);
for (let i = 0; i < 3; i++) { const d = 2.2 - i * .5; scene.add(boxM(6 - i * .9, .2, d, stD, 0, i * .2, -11 + d / 2)); }
// the priest's book on a lectern; ring and coins drop onto it
const lect = new THREE.Group(); lect.position.set(0, .6, -10.35); scene.add(lect); lect.add(boxM(.12, 1.0, .12, M('wood', '#4a3020'))); const top = boxM(.6, .05, .45, M('wood', '#5a3a20'), 0, 1.0, 0); top.rotation.x = .25; lect.add(top);
function pageCanvas() { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#e8dcbc'; x.fillRect(0, 0, 512, 384); x.fillStyle = '#7a5a30'; x.fillRect(254, 0, 4, 384);
  x.font = 'italic 22px serif'; for (let i = 0; i < 9; i++) { x.fillStyle = i === 0 ? '#a82a1a' : '#2a1a10'; x.fillText(['Ego N. accipio te N.', 'in meam uxorem', 'tenendum et habendum', 'a die ista in antea', 'pro meliori pro peiori', 'pro diviciori pro pauperiori', 'in sanitate et in infirmitate', 'usque ad mortem', 'et ad hoc fidem meam do'][i], 274, 40 + i * 37); x.fillText(['Cum isto anulo', 'te desponso', 'et hoc auro et argento', 'te honoro', 'et de dote mea', 'te doto', '', '', ''][i], 22, 40 + i * 37); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const book = new THREE.Group(); book.position.set(0, 1.06, 0); book.rotation.x = .25; lect.add(book); book.add(boxM(.5, .04, .36, M(null, '#5a2a1a')));
const pg = new THREE.Mesh(new THREE.PlaneGeometry(.48, .34), new THREE.MeshStandardMaterial({ map: pageCanvas(), roughness: .95 })); pg.rotation.x = -Math.PI / 2; pg.position.y = .042; book.add(pg);
const goldM = new THREE.MeshStandardMaterial({ color: '#e8b84a', metalness: .9, roughness: .25 }), silverM = new THREE.MeshStandardMaterial({ color: '#d8d8dc', metalness: .9, roughness: .3 });
const ringM = new THREE.Mesh(new THREE.TorusGeometry(.022, .006, 10, 24), goldM); ringM.rotation.x = Math.PI / 2; book.add(ringM);
const coins = []; for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .004, 20), i % 3 === 0 ? goldM : silverM); book.add(c); coins.push(c); }
const bookL = new THREE.PointLight('#fff0d0', 0, 3, 1.5); bookL.position.set(.5, 2.2, -9.6); scene.add(bookL);
// people: you, the bride, the priest, the village
const groom = person({ col: '#3a5a3a', seed: 1, belt: '#c9a14a', hair: '#4a3020' }); scene.add(groom);
const brideP = person({ col: '#4a6aa8', seed: 2, belt: '#e0d0a0', hair: '#8a5a2a', leg: '#3a4a7a' }); scene.add(brideP);
{ const P = parts(brideP); const wr = new THREE.Mesh(new THREE.TorusGeometry(.14, .025, 8, 20), M(null, '#5a8a3a')); wr.rotation.x = Math.PI / 2 - .25; wr.position.y = .1; P.head.add(wr);
  for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), M(null, i % 2 ? '#f0e8f0' : '#e8c040')); const a = i / 8 * 6.28; f.position.set(Math.cos(a) * .14, .1 + Math.sin(a) * .035, Math.sin(a) * .14 * .97); P.head.add(f); }
  const hairB = new THREE.Mesh(new THREE.CylinderGeometry(.11, .14, .42, 10), M(null, '#8a5a2a')); hairB.position.set(0, -.15, -.09); P.head.add(hairB);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(.24, .34, .75, 16), M(null, '#4a6aa8')); skirt.position.y = -.42; skirt.scale.z = .8; P.hips.add(skirt); }
const priest = person({ col: '#e8e4da', seed: 30, leg: '#2a2226', hair: '#6a6a6a' }); scene.add(priest);
{ const P = parts(priest); const st2 = boxM(.1, .9, .02, M(null, '#a83a3a'), .08, -.4, .18); P.hips.add(st2); const st3 = boxM(.1, .9, .02, M(null, '#a83a3a'), -.08, -.4, .18); P.hips.add(st3); }
const CROWD = []; for (let i = 0; i < 22; i++) { const p = person({ col: ['#7a3a2a', '#5a4a36', '#3a5a8a', '#8a6a2a', '#5a5a6a', '#4a6a4a', '#8a4a6a'][i % 7], seed: 40 + i, hood: i % 4 === 0, cap: i % 3 === 1 ? '#efe6d0' : null, hat: i % 9 === 4 ? '#3a2a1a' : null }); scene.add(p); const a = -1.1 + (i % 11) * .22, r = 4.2 + Math.floor(i / 11) * 1.1 + (i % 2) * .3; CROWD.push({ p, x: Math.sin(a) * r, z: -9.6 + Math.cos(a) * r }); }
// the bride-ale (x = 40): trestle table, benches, jugs, cups, a bowl for coins
const AL = new THREE.Group(); AL.position.set(40, 0, 0); scene.add(AL); const wd = M('wood', '#6a4a2a');
AL.add(boxM(5, .08, 1, wd, 0, .74, 0)); for (const x of [-2.2, 2.2]) for (const z of [-.35, .35]) AL.add(boxM(.08, .74, .08, M('wood', '#4a3020'), x, 0, z));
for (const z of [-.95, .95]) { AL.add(boxM(5, .06, .3, wd, 0, .44, z)); for (const x of [-2.2, 2.2]) AL.add(boxM(.06, .44, .2, M('wood', '#4a3020'), x, 0, z)); }
AL.add(boxM(6, 3, .2, M('planks', '#6a4a2a', { rep: [3, 1] }), 0, 0, -2.6)); const cl = M(null, '#efe6d0'); AL.add(boxM(5.1, .01, 1.06, cl, 0, .78, 0));
const jugs = []; for (let i = 0; i < 4; i++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(.08, .11, .28, 14), M('plaster', '#8a5a3a', { seed: 30 + i })); j.position.set(-1.8 + i * 1.2, .93, (i % 2 ? .15 : -.15)); j.castShadow = true; AL.add(j); jugs.push(j); }
for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.045, .035, .1, 10), M('wood', '#8a6a3a')); c.position.set(-2 + i * .57, .84, i % 2 ? .33 : -.33); AL.add(c); }
const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.18, .12, .08, 18, 1, true), M('wood', '#6a4a2a')); bowl.material.side = THREE.DoubleSide; bowl.position.set(2.2, .83, 0); AL.add(bowl);
const bowlCoins = []; for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .005, 16), i % 4 === 0 ? goldM : silverM); AL.add(c); bowlCoins.push(c); }
const guests = []; for (let i = 0; i < 8; i++) { const p = person({ col: ['#7a3a2a', '#5a4a36', '#3a5a8a', '#8a6a2a', '#5a5a6a', '#4a6a4a'][i % 6], seed: 80 + i, hood: i % 3 === 0, cap: i % 3 === 1 ? '#efe6d0' : null }); scene.add(p); guests.push(p); }
const barrel = new THREE.Mesh(new THREE.CylinderGeometry(.35, .3, .8, 16), M('planks', '#6a4a2a')); barrel.position.set(43, .4, -1.6); barrel.castShadow = true; scene.add(barrel);
// Chaucer's wife: wide hat, red stockings — and five husbands in a row
const wife = person({ col: '#7a2a2a', seed: 5, hat: '#2a2a3a', belt: '#c9a14a', leg: '#c83a2a' }); scene.add(wife);
{ const P = parts(wife); const skirt = new THREE.Mesh(new THREE.CylinderGeometry(.24, .36, .75, 16), M(null, '#7a2a2a')); skirt.position.y = -.42; skirt.scale.z = .8; P.hips.add(skirt); }
const husbands = []; for (let i = 0; i < 5; i++) { const p = person({ col: ['#3a5a3a', '#5a4a36', '#3a4a6a', '#6a5a2a', '#4a4a4a'][i], seed: 90 + i, hair: ['#4a3020', '#6a6a6a', '#2a1a10', '#8a6a3a', '#9a9a9a'][i], h: .95 + (i % 2) * .05 }); scene.add(p); husbands.push(p); }

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const CAMS = {
  open: { p: tr([[0, [3.2, 2.0, -3.5]], [4.6, [2.2, 1.9, -5.6]]]), l: tr([[0, [0, 2.0, -10.6]], [4.6, [0, 2.1, -10.6]]]) },
  banns: { p: tr([[4.6, [-3.4, 2.5, -4.2]], [15.5, [-2.4, 2.3, -5.8]]]), l: tr([[4.6, [0, 1.9, -10.0]], [15.5, [0, 2.0, -10.0]]]) },
  nobody: { p: tr([[15.5, [0, 3.8, 1.5]], [22.1, [0, 2.8, -3.2]]]), l: tr([[15.5, [0, 1.6, -9.6]], [22.1, [0, 1.8, -10.3]]]) },
  vows: { p: tr([[22.1, [.6, 2.1, -5.9]], [28.8, [.4, 2.05, -6.9]]]), l: tr([[22.1, [0, 1.95, -10.5]], [28.8, [0, 2.0, -10.5]]]) },
  book: { p: tr([[28.8, [.35, 2.25, -9.75]], [37.9, [.2, 2.15, -9.9]]]), l: tr([[28.8, [0, 1.62, -10.38]], [37.9, [0, 1.62, -10.38]]]) },
  inside: { p: tr([[37.9, [1.2, 2.4, -4.6]], [42.5, [.6, 2.2, -6.0]]]), l: tr([[37.9, [0, 1.8, -11]], [42.5, [0, 1.8, -11]]]) },
  ale: { p: tr([[42.5, [45.0, 2.6, 3.8]], [51.0, [44.0, 2.2, 3.0]]]), l: tr([[42.5, [40.4, .9, 0]], [51.0, [41.0, .95, 0]]]) },
  chaucer: { p: tr([[51.0, [.9, 2.4, -3.6]], [57.4, [.4, 2.2, -4.6]]]), l: tr([[51.0, [0, 1.6, -10.2]], [57.4, [0, 1.6, -10.2]]]) },
  end: { p: tr([[57.4, [2.0, 2.4, -6.0]], [DUR, [6, 13, 6]]]), l: tr([[57.4, [0, 1.8, -10.4]], [DUR, [0, 2, -10]]]) },
};
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  sun.target.position.set(camera.position.x, 0, camera.position.z - 6); sun.position.set(camera.position.x + 18, 30, camera.position.z + 26);
  const atChurch = id !== 'ale';
  // the door opens for the mass
  const op = id === 'inside' ? ss(seg(t, 38.0, 39.6)) : id === 'end' ? 1 : 0; leaves[0].rotation.y = -op * 1.7; leaves[1].rotation.y = op * 1.7; insideL.intensity = op * 6 * flick(t, 2); holeMat.emissive.set('#6a3a14').multiplyScalar(op * .5 * flick(t, 3)); glowC.forEach(c => c.visible = op > .3);
  // couple and priest at the door
  const couple = ['open', 'nobody', 'vows', 'book', 'inside', 'end'].includes(id) || (id === 'banns');
  groom.visible = brideP.visible = couple; priest.visible = atChurch && id !== 'inside' && id !== 'chaucer'; lect.visible = atChurch && id !== 'chaucer' && id !== 'inside';
  if (id === 'banns') { groom.position.set(-1.4, 0, -5.4); groom.rotation.y = Math.PI; brideP.position.set(1.0, 0, -5.6); brideP.rotation.y = Math.PI; groom.userData.pose(t, {}); brideP.userData.pose(t, { look: .2 }); }
  else if (id === 'nobody') { const u = ss(seg(t, 16.6, 20.6)); const z = lerp(-6.2, -10.35, u), y = .6 * ss(seg(z, -8.5, -10.0)); groom.position.set(-.45, y, z); brideP.position.set(.45, y, z); groom.rotation.y = brideP.rotation.y = Math.PI; const w = u > 0 && u < 1 ? t * 6 : null; groom.userData.pose(t, { walk: w }); brideP.userData.pose(t, { walk: w == null ? null : w + 1 }); }
  else if (id === 'inside') { const u = ss(seg(t, 39.2, 42.4)); groom.position.set(-.45, .6, -9.6 - u * 1.1); brideP.position.set(.45, .6, -9.6 - u * 1.1); groom.rotation.y = brideP.rotation.y = Math.PI; const w = u > 0 && u < 1 ? t * 6 : null; groom.userData.pose(t, { walk: w }); brideP.userData.pose(t, { walk: w == null ? null : w + 1 }); }
  else { groom.position.set(-.5, .6, -10.0); groom.rotation.y = Math.PI / 2; brideP.position.set(.5, .6, -10.0); brideP.rotation.y = -Math.PI / 2;
    groom.userData.pose(t, { nod: id === 'vows' && t > T.yes - .2 && t < T.yes + .6 ? .25 : 0 }); brideP.userData.pose(t, { nod: id === 'vows' && t > T.yes + .2 && t < T.yes + 1 ? .25 : 0, look: .1 * Math.sin(t * .5) }); }
  if (id === 'end') { groom.position.set(-.45, .6, -9.9); brideP.position.set(.45, .6, -9.9); groom.rotation.y = brideP.rotation.y = 0; groom.userData.pose(t, { arm: 'wave' }); brideP.userData.pose(t, {}); }
  priest.position.set(0, .6, id === 'banns' ? -10.0 : -10.75); priest.rotation.y = 0; priest.userData.pose(t, { arm: id === 'banns' ? (t > T.stop - .5 ? 'up' : 'out') : id === 'vows' && t > T.agree - .3 && t < T.yes ? 'out' : null, nod: id === 'book' ? .5 : .1 });
  lect.position.set(0, .6, id === 'banns' ? -9.6 : -10.35); lect.visible = lect.visible && id !== 'banns';
  // ring and coins land on the book
  const ru = ss(seg(t, T.ring - .2, T.ring + .4)); ringM.visible = id === 'book' && ru > 0; ringM.position.set(-.1, .05 + (1 - ru) * .3, .02);
  coins.forEach((c, i) => { const at = T.coins + i * .32, u = seg(t, at, at + .35); c.visible = id === 'book' && u > 0; const bounce = u < 1 ? (1 - u) * .25 : 0; c.position.set(.08 + (i % 3) * .045, .046 + bounce, -.05 + Math.floor(i / 3) * .05 + (i % 2) * .01); c.rotation.set(0, i, (1 - u) * 3); });
  bookL.intensity = id === 'book' ? 1.5 : 0;
  // the village watches
  CROWD.forEach(({ p, x, z }, i) => { p.visible = atChurch && id !== 'chaucer' && id !== 'book'; p.position.set(x, 0, z); p.rotation.y = Math.atan2(-x, -9.9 - z) + (id === 'banns' ? 0 : 0); const cheer = id === 'end' && t > 57.6 + (i % 5) * .15;
    p.userData.pose(t, { arm: cheer ? (i % 3 === 0 ? 'wave' : 'up') : null, look: id === 'nobody' ? .25 * Math.sin(t * .6 + i) : .08 * Math.sin(t + i), nod: id === 'nobody' && i % 4 === 0 ? .2 : 0 }); });
  // the bride-ale
  guests.forEach((p, i) => { p.visible = id === 'ale'; const side = i % 2 ? 1 : -1, x = 40 - 1.9 + Math.floor(i / 2) * 1.25; p.position.set(x, 0, side * .95); p.rotation.y = side > 0 ? Math.PI : 0; p.userData.pose(t, { arm: (Math.sin(t * 1.3 + i * 1.7) > .55) ? 'out' : null, nod: .1 * Math.sin(t * 2 + i), look: .3 * Math.sin(t * .7 + i) }); sit(p, .46); });
  if (id === 'ale') { brideP.visible = true; brideP.position.set(42.9, 0, .3); brideP.rotation.y = -Math.PI / 2 - .3; brideP.userData.pose(t, { arm: 'out', nod: .2 }); groom.visible = true; groom.position.set(43.1, 0, -.7); groom.rotation.y = -Math.PI / 2 + .3; groom.userData.pose(t, { look: -.3 }); }
  bowlCoins.forEach((c, i) => { const at = T.pay + i * .25, u = seg(t, at, at + .3); c.visible = id === 'ale' && u > 0; c.position.set(42.2 + Math.cos(i * 2.3) * .07, .8 + (1 - u) * .3 + i * .003, Math.sin(i * 2.3) * .07); c.rotation.z = (1 - u) * 4; });
  // Chaucer's wife and her five husbands
  wife.visible = id === 'chaucer'; husbands.forEach(p => p.visible = id === 'chaucer');
  if (id === 'chaucer') { wife.position.set(0, .6, -10.2); wife.rotation.y = 0; wife.userData.pose(t, { arm: t > T.five ? 'wave' : null, look: .3 * Math.sin(t * .8) });
    husbands.forEach((p, i) => { const u = eob(seg(t, T.five + i * .22, T.five + i * .22 + .35)); p.position.set([-2.4, -1.6, -.85, .85, 1.6][i], .6 - (1 - u) * 2.5, -10.4 + Math.abs(i - 2) * .12); p.rotation.y = .1 * (2 - i); p.scale.setScalar(.95 * Math.max(.01, u)); p.userData.pose(t, { look: .2 * Math.sin(t + i) }); }); }
  const fp = id === 'book' ? v3(0, 1.66, -10.35) : id === 'ale' ? v3(41.2, 1.0, 0) : id === 'nobody' ? (groom.position.clone().setY(1.6)) : id === 'chaucer' ? v3(0, 1.7, -10.0) : v3(0, 1.9, -10.1);
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'book' ? 60 : id === 'end' ? 220 : 120; post.dof.maxCoc = 16; post.dof.tiltAmt = id === 'end' ? 9 : 0; post.dof.tiltC = .55; post.dof.tiltW = .12; post.dof.tiltF = .3;
  post.bloom.strength = .4; post.bloom.radius = .6; post.bloom.threshold = .85; V.amt.value = .4; V.warm.value = .06; V.contrast.value = .12; V.sat.value = 1.05; V.fade.value = 1;
}
function big(t, at, a, b, y = 420, col = C.gold, size = 150) { const k = eob(seg(t, at - .2, at + .2)); if (k <= 0) return; g2.save(); g2.translate(W / 2, y); g2.scale(k, k); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cap(size); strokeText(a, 0, 0, col, 18); if (b) { g2.font = F.cin(54); strokeText(b, 0, size * .8, C.cream, 10); } g2.restore(); }
function tally(t, ats, x, y) { ats.forEach((at, i) => { const k = ss(seg(t, at, at + .25)); if (k <= 0) return; g2.save(); g2.strokeStyle = C.gold; g2.lineWidth = 16; g2.lineCap = 'round'; g2.beginPath(); g2.moveTo(x + (i - 1) * 70, y - 60); g2.lineTo(x + (i - 1) * 70, y - 60 + 120 * k); g2.stroke(); g2.restore(); }); }
function overlay(t, s) {
  g2.clearRect(0, 0, W, H); const id = s.id;
  if (id === 'open') { headline(t, .3, 4.4, 'YOU GET MARRIED', 'OUTSIDE'); }
  if (id === 'banns') { big(t, T.year, '1390', 'ENGLAND', 330); if (t > T.banns - .2) label(t, T.banns, 'THE BANNS: READ 3 SUNDAYS', W / 2, 540, 50); tally(t, [T.s1, T.s2, T.s3], W / 2, 700); if (t > T.stop - .3) label(t, T.stop, 'ANY OBJECTIONS?', W / 2, 860, 62); }
  if (id === 'nobody') { if (t > T.nobody - .3) stamp(t, T.nobody, 'NOBODY', W / 2, 360, '#d8402e', -.06, 100); if (t > T.watching - .3) label(t, T.watching, 'THE WHOLE VILLAGE WATCHES', W / 2, 520, 50); }
  if (id === 'vows') { label(t, T.agree, 'DO YOU BOTH AGREE?', W / 2, 330, 60); if (t > T.yes - .3) big(t, T.yes, 'YES.', null, 480, C.gold, 150); if (t > T.counts - .2) label(t, T.counts, 'THAT IS THE WEDDING', W / 2, 640, 56); }
  if (id === 'book') { label(t, T.ring, 'THE RING', W / 2, 320, 64); if (t > T.coins - .2) label(t, T.coins, 'GOLD & SILVER ON THE BOOK', W / 2, 420, 50); if (t > T.dower - .3) big(t, T.dower, 'HER DOWER', 'IF YOU DIE FIRST', 580, C.gold, 110); }
  if (id === 'inside') { label(t, T.inside, 'ONLY THEN: INSIDE', W / 2, 330, 60); if (t > T.mass - .2) label(t, T.mass, 'FOR THE MASS', W / 2, 430, 56); }
  if (id === 'ale') { big(t, T.bride, 'BRIDE-ALE', null, 340, C.gold, 130); if (t > T.pay - .2) label(t, T.pay, 'GUESTS PAY TO DRINK', W / 2, 500, 56); if (t > T.fund - .3) stamp(t, T.fund, 'FUNDRAISER', W / 2, 660, '#d8402e', -.06, 90); }
  if (id === 'chaucer') { label(t, T.chaucer, "CHAUCER'S WIFE OF BATH", W / 2, 320, 54); if (t > T.five - .3) big(t, T.five, '5 HUSBANDS', null, 470, C.gold, 120); if (t > T.door2 - .2) label(t, T.door2, '"AT CHIRCHE DORE"', W / 2, 620, 56); }
  if (id === 'end' && t > T.subscribe - .2 && t < T.title) { const a = eob(seg(t, T.subscribe - .1, T.subscribe + .25)); g2.save(); g2.translate(W / 2, 420); g2.scale(a, a); g2.fillStyle = '#c4302b'; g2.beginPath(); g2.roundRect(-240, -66, 480, 132, 22); g2.fill(); g2.font = F.cin(58); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#fff'; g2.fillText('SUBSCRIBE', 0, 4); g2.restore(); }
  title(t, T.title, DUR, 'MARRIED AT', 'THE DOOR', 'Ordinary Lives · England, 1390', 120);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
