// The King Bans Football — Ordinary Lives Short, detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome } from './fx.js';
import { M, boxM, house, person } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 62.0;
const SHOTS = [
  { id: 'open', a: 0, b: 6.7 }, { id: 'letter', a: 6.7, b: 12.4 }, { id: 'crier', a: 12.4, b: 19.0 }, { id: 'banned', a: 19.0, b: 27.4 },
  { id: 'why', a: 27.4, b: 38.9 }, { id: 'butts', a: 38.9, b: 48.4 }, { id: 'barn', a: 48.4, b: 54.0 }, { id: 'end', a: 54.0, b: DUR },
];
const T = { ball: 3.2, illegal: 5.4, y1363: 8.0, edward: 9.2, sheriff: 11.3, feast: 12.6, bow: 17.1, football: 21.1, handball: 21.8, stones: 22.5, cock: 24.0, prison: 26.0, archers: 30.2, years: 35.1, tall: 37.2, butts: 40.8, shoot: 44.1, again: 44.8, again2: 45.7, bleed: 47.0, barn: 49.8, home: 52.6, subscribe: 58.3, title: 59.2 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(42, W / H, .03, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#c8c8c0', .012);
const SKY = skyDome({ top: '#4a78b0', mid: '#9ab8d8', hor: '#f0e0c8', moonDir: new THREE.Vector3(.5, .3, -1), moonCol: '#fff0d0', moonI: .5 }); scene.add(SKY.mesh);
const sun = new THREE.DirectionalLight('#ffecd0', 2.3); sun.position.set(25, 30, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 150 }); sun.shadow.bias = -.0005; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#c8d4e0', '#4a4030', .8); scene.add(hemi);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), M('thatch', '#6a8040', { rep: [70, 70] })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; ground.receiveShadow = true; scene.add(ground);
const WALLS = ['#d8c8a8', '#e0d4b8', '#c8b490', '#d4c09c'], ROOFS = ['#8a7a50', '#9a8a5a', '#7a6a44', '#8a7040'];
// —— the village: cottages round a green, a church, a stone cross ——
let k = 0; for (let a = 0; a < 6.28; a += .5) { if (a > 2.6 && a < 3.7) continue; const r = 18 + (k % 3) * 2; const h = house({ x: Math.cos(a) * r, z: Math.sin(a) * r, w: 5, d: 5, h1: 2.6, h2: 2.2, wall: WALLS[k % 4], roof: ROOFS[k % 4], seed: k, chimney: k % 2 === 0, ry: -a - Math.PI / 2 }); scene.add(h); k++; }
const st = M('stone', '#b8ac94', { seed: 12, rep: [4, 2] }); const church = new THREE.Group(); church.position.set(0, 0, -26); scene.add(church);
church.add(boxM(8, 6, 16, st)); church.add(boxM(4, 12, 4, st, 0, 0, 9)); const sp = new THREE.Mesh(new THREE.ConeGeometry(3, 5, 4), M('tiles', '#5a5a62')); sp.position.set(0, 14.5, 9); sp.rotation.y = Math.PI / 4; church.add(sp);
const cross = new THREE.Group(); cross.position.set(-3, 0, -6); scene.add(cross); cross.add(boxM(1.8, .6, 1.8, st)); cross.add(boxM(1.2, .4, 1.2, st, 0, .6, 0)); cross.add(boxM(.3, 3.2, .3, st, 0, 1, 0)); cross.add(boxM(1.2, .3, .3, st, 0, 3.4, 0));
// the ball: a leather-covered pig's bladder
const ballM = M('plaster', '#8a5a32', { seed: 3 }); const ball = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), ballM); ball.castShadow = true; scene.add(ball);
const seam = new THREE.Mesh(new THREE.TorusGeometry(.171, .006, 6, 30), M(null, '#3a2414')); ball.add(seam);
// people
const you = person({ col: '#5a6a3a', seed: 1, hood: true, belt: '#3a2a1a' }); scene.add(you);
const mates = [0, 1, 2].map(i => { const p = person({ col: ['#7a3a2a', '#3a5a8a', '#8a6a2a'][i], seed: 10 + i, cap: i === 1 ? '#efe6d0' : null, hood: i === 2 }); scene.add(p); return p; });
const sheriffMan = person({ col: '#2a3a5a', seed: 30, hat: '#1a1414', belt: '#c9a14a' }); scene.add(sheriffMan);
const crowd = []; for (let i = 0; i < 9; i++) { const p = person({ col: ['#7a3a2a', '#5a4a36', '#3a5a8a', '#8a6a2a', '#5a5a6a'][i % 5], seed: 40 + i, hood: i % 3 === 0, cap: i % 4 === 1 ? '#efe6d0' : null }); scene.add(p); crowd.push(p); }
// the letter (close-up set at x = 60)
const LT = new THREE.Group(); LT.position.set(60, 0, 0); scene.add(LT);
LT.add(boxM(2.4, .9, 1.4, M('wood', '#4a3020'), 0, 0, 0));
function letterCanvas() { const c = document.createElement('canvas'); c.width = 720; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#e6d8b4'; x.fillRect(0, 0, 720, 512); x.fillStyle = '#2a1a10';
  const L = ['Edwardus Dei gratia Rex Anglie', 'vicecomiti salutem. Quia populus', 'regni nostri ... in ludis inutilibus', 'pile manualis, pedinalis et baculorie', 'et ad cambucam et gallorum pugnam', 'se exercent ... precipimus quod', 'quilibet ... diebus festivis', 'arcubus et sagittis utatur ...', 'sub pena imprisonamenti.']; x.font = 'italic 30px serif';
  L.forEach((s, i) => { x.fillStyle = /pedinalis|imprison/.test(s) ? '#a82a1a' : '#2a1a10'; x.fillText(s, 40, 60 + i * 48); }); x.font = 'bold 64px serif'; x.fillStyle = '#a82a1a'; x.fillText('E', 4, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const lp = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .78), new THREE.MeshStandardMaterial({ map: letterCanvas(), roughness: .95 })); lp.rotation.x = -Math.PI / 2; lp.position.set(0, .905, 0); lp.receiveShadow = true; LT.add(lp);
const seal = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .02, 24), new THREE.MeshStandardMaterial({ color: '#9a1a12', roughness: .4 })); seal.position.set(.35, .92, .45); LT.add(seal);
const tag = boxM(.06, .004, .2, M(null, '#d8c8a0'), .35, .905, .32); LT.add(tag);
const lL = new THREE.PointLight('#ffd0a0', 2.5, 5, 1.5); lL.position.set(-.6, 1.8, .6); LT.add(lL);
const LWALL = boxM(6, 4, .3, M('stone', '#8a7e6c', { rep: [2, 1] }), 0, 0, -1.2); LT.add(LWALL);
// the longbow
function longbow() { const G = new THREE.Group(); const arc = new THREE.Mesh(new THREE.TorusGeometry(1.4, .022, 8, 40, 1.25), M('wood', '#8a5a2a')); arc.rotation.z = -.625; arc.position.x = -1.4; G.add(arc);
  const a0 = new THREE.Vector3(1.4 * Math.cos(.625) - 1.4, 1.4 * Math.sin(.625), 0), a1 = new THREE.Vector3(a0.x, -a0.y, 0);
  const sg = new THREE.BufferGeometry().setFromPoints([a0, new THREE.Vector3(a0.x, 0, 0), a1]); G.userData.string = new THREE.Line(sg, new THREE.LineBasicMaterial({ color: '#efe6d0' })); G.add(G.userData.string); G.userData.ends = [a0, a1];
  G.traverse(m => { if (m.isMesh) m.castShadow = true; }); return G; }
const bows = [0, 1, 2, 3].map(() => { const b = longbow(); scene.add(b); return b; });
function drawBow(b, pull) { const [a0, a1] = b.userData.ends; const p = b.userData.string.geometry.attributes.position; p.setXYZ(0, a0.x, a0.y, a0.z); p.setXYZ(1, a0.x - pull, 0, 0); p.setXYZ(2, a1.x, a1.y, a1.z); p.needsUpdate = true; }
// the butts: two earth mounds with targets (x = -40)
const BT = new THREE.Group(); BT.position.set(-40, 0, 0); scene.add(BT); const earth = M('plaster', '#6a5038', { seed: 21 });
for (const z of [-30, 0]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.4, 2.2, 10), earth); m.position.set(0, 1.1, z); m.castShadow = m.receiveShadow = true; BT.add(m); const tg = new THREE.Mesh(new THREE.CircleGeometry(.5, 24), new THREE.MeshStandardMaterial({ color: '#e8e0d0' })); tg.position.set(0, 1.4, z + (z ? 1.75 : -1.75)); tg.rotation.y = z ? 0 : Math.PI; BT.add(tg); const bull = new THREE.Mesh(new THREE.CircleGeometry(.18, 24), new THREE.MeshStandardMaterial({ color: '#2a1a14' })); bull.position.copy(tg.position); bull.position.z += z ? .01 : -.01; bull.rotation.y = tg.rotation.y; BT.add(bull); }
const arrowM = M('wood', '#c8a870'); const arrows = []; for (let i = 0; i < 8; i++) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .8, 6), arrowM); a.rotation.x = Math.PI / 2; const f = boxM(.004, .06, .14, M(null, '#efefef'), 0, -.06, 0); f.rotation.x = Math.PI / 2; a.add(f); scene.add(a); arrows.push(a); }
const archers = [0, 1, 2, 3].map(i => { const p = person({ col: i === 0 ? '#5a6a3a' : ['#7a3a2a', '#3a5a8a', '#8a6a2a'][i - 1], seed: i === 0 ? 1 : 10 + i, hood: i === 0 || i === 3, cap: i === 2 ? '#efe6d0' : null, belt: '#3a2a1a' }); scene.add(p); return p; });
// the barn (x = 40)
const BR = new THREE.Group(); BR.position.set(40, 0, 0); scene.add(BR); const pk = M('planks', '#6a4a2a', { rep: [3, 1] });
BR.add(boxM(6, 3.4, .2, pk, 0, 0, -2.5)); BR.add(boxM(.2, 3.4, 5, pk, -3, 0, 0)); BR.add(boxM(.2, 3.4, 5, pk, 3, 0, 0)); BR.add(boxM(6.4, .15, 5.4, M('thatch', '#9a8050'), 0, 3.4, 0));
const bfl = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), M('thatch', '#b8984a', { rep: [3, 3] })); bfl.rotation.x = -Math.PI / 2; bfl.position.y = .01; BR.add(bfl);
for (let i = 0; i < 3; i++) BR.add(boxM(1.4, .7, .9, M('thatch', '#c8a050'), -1.8 + i * .2, i * .7, -1.8));
const barnL = new THREE.SpotLight('#fff0d0', 30, 12, .5, .6, 1.2); barnL.position.set(2.8, 3, 2.5); barnL.target.position.set(.5, 0, -.8); BR.add(barnL, barnL.target);
const barnBall = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), ballM); barnBall.position.set(.5, .17, -1.2); barnBall.castShadow = true; BR.add(barnBall); barnBall.add(seam.clone());

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const CAMS = {
  open: { p: tr([[0, [3.5, 1.4, 7.5]], [6.7, [2.2, 1.0, 5.2]]]), l: tr([[0, [0, .8, 2]], [6.7, [.4, .5, 2.4]]]) },
  letter: { p: tr([[6.7, [60.5, 2.4, 1.3]], [12.4, [60.25, 1.9, .85]]]), l: tr([[6.7, [60, .9, 0]], [12.4, [60.05, .9, .05]]]) },
  crier: { p: tr([[12.4, [4, 2.2, 4]], [19.0, [2.2, 2.0, 1.4]]]), l: tr([[12.4, [-3, 2.4, -5.4]], [19.0, [-3, 2.4, -5.4]]]) },
  banned: { p: tr([[19.0, [1.0, .45, 3.6]], [27.4, [.8, .35, 3.0]]]), l: tr([[19.0, [0, .2, 2.4]], [27.4, [0, .2, 2.4]]]) },
  why: { p: tr([[27.4, [-35.6, 1.8, 6.4]], [38.9, [-36.8, 1.7, 5.6]]]), l: tr([[27.4, [-39.6, 1.5, 5.7]], [38.9, [-39.6, 1.5, 5.7]]]) },
  butts: { p: tr([[38.9, [-34, 3.5, 12]], [48.4, [-36.5, 2.2, 9]]]), l: tr([[38.9, [-40, 1, 0]], [48.4, [-40, 1.4, 0]]]) },
  barn: { p: tr([[48.4, [41.6, 1.8, 3.2]], [54.0, [41.0, 1.2, 1.4]]]), l: tr([[48.4, [40.5, .3, -1.2]], [54.0, [40.5, .25, -1.2]]]) },
  end: { p: tr([[54.0, [3.5, 1.8, 7.0]], [DUR, [14, 20, 30]]]), l: tr([[54.0, [0, 1.0, 1.5]], [DUR, [0, 0, -6]]]) },
};
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  sun.target.position.set(camera.position.x, 0, camera.position.z - 6); sun.position.set(camera.position.x + 25, 30, camera.position.z + 20);
  // kickabout on the green
  const play = id === 'open' || id === 'end';
  you.visible = play || id === 'crier'; mates.forEach(p => p.visible = play || id === 'crier');
  if (play) { const u = t * 1.4; ball.position.set(Math.sin(u) * 1.6, .17 + Math.abs(Math.sin(u * 2)) * .5, 2.4 + Math.cos(u * .7) * 1.0); ball.rotation.x = t * 6;
    you.position.set(ball.position.x - .5, 0, ball.position.z + .7); you.rotation.y = Math.PI + .5; you.userData.pose(t, { walk: t * 7 });
    mates.forEach((p, i) => { p.position.set(-1.8 + i * 1.8, 0, .3 - (i % 2) * .6); p.rotation.y = Math.atan2(ball.position.x - p.position.x, ball.position.z - p.position.z); p.userData.pose(t, { walk: t * 6 + i, arm: i === 1 && Math.sin(t * 3) > .5 ? 'up' : null }); }); }
  else if (id === 'banned') { ball.position.set(0, .17, 2.4); ball.rotation.set(.4, t * .2, 0); }
  ball.visible = play || id === 'banned';
  // the sheriff's man reads at the cross; everyone listens
  sheriffMan.visible = id === 'crier' || id === 'barn' || id === 'end'; crowd.forEach(p => p.visible = id === 'crier');
  if (id === 'crier') { sheriffMan.position.set(-3, .6, -5.2); sheriffMan.rotation.y = .2; sheriffMan.userData.pose(t, { arm: t > T.bow - .5 ? 'up' : 'out', nod: .1 });
    crowd.forEach((p, i) => { p.position.set(-5.5 + (i % 5) * 1.3, 0, -2.4 + Math.floor(i / 5) * 1.2); p.rotation.y = Math.PI + .15 * Math.sin(i); p.userData.pose(t, { look: .1 * Math.sin(t + i) }); });
    you.position.set(.2, 0, -1.3); you.rotation.y = Math.PI - .4; you.userData.pose(t, {}); mates.forEach((p, i) => { p.position.set(1.2 + i * .9, 0, -.8 - (i % 2) * .6); p.rotation.y = Math.PI - .5; p.userData.pose(t, {}); }); }
  if (id === 'barn' || id === 'end') { sheriffMan.position.set(id === 'barn' ? 9 : lerp(-2, -14, seg(t, 54, 60)), 0, id === 'barn' ? 9 : -9); sheriffMan.rotation.y = Math.PI * .8; sheriffMan.userData.pose(t, { walk: t * 6 }); if (id === 'barn') sheriffMan.visible = false; }
  // archers
  const arch = id === 'why' || id === 'butts'; archers.forEach((p, i) => { p.visible = arch && (id === 'butts' || i === 0); }); bows.forEach((b, i) => b.visible = arch && (id === 'butts' || i === 0));
  archers.forEach((p, i) => { const x = -40 - 1.5 + i * 1.1, z = 6.5; p.position.set(id === 'why' ? -39.6 : x, 0, id === 'why' ? 6.0 : z); p.rotation.y = Math.PI;
    const cyc = (t * .45 + i * .27) % 1, pull = id === 'why' ? .55 * ss(seg(t, 28.5, 31)) * (t < 33 ? 1 : 1 - ss(seg(t, 33, 33.3))) : (cyc < .7 ? .55 * ss(cyc / .7) : 0); p.userData.pose(t, { arm: 'out', look: -.5 });
    const b = bows[i], c = Math.cos(p.rotation.y), s2 = Math.sin(p.rotation.y); b.position.set(p.position.x + s2 * .5, 1.5, p.position.z + c * .5); b.rotation.set(0, p.rotation.y - Math.PI / 2, 0); drawBow(b, pull); b.scale.setScalar(1.15); });
  arrows.forEach((a, i) => { a.visible = id === 'butts'; const ai = i % 4, cyc = ((t * .45 + ai * .27) % 1), u = (cyc - .7) / .3; const from = v3(-40 - 1.5 + ai * 1.1, 1.6, 6.5), to = v3(-40 + (ai - 1.5) * .15, 1.4 + (ai % 2) * .2, 1.8);
    if (i < 4) { if (u > 0) { a.position.lerpVectors(from, to, u); a.position.y += Math.sin(u * Math.PI) * .6; } else a.position.copy(to); } else { a.position.set(-40 + (ai - 1.5) * .18, 1.35 + (ai % 3) * .12, 2.05); } a.lookAt(to.x, to.y, to.z - 1); a.rotateX(Math.PI / 2); });
  const fp = id === 'open' || id === 'end' ? ball.position : id === 'letter' ? v3(60.05, .9, .05) : id === 'crier' ? v3(-3, 2.4, -5.2) : id === 'banned' ? ball.position : id === 'why' ? v3(-39.6, 1.8, 6.0) : id === 'butts' ? v3(-40, 1.4, 4) : v3(40.5, .2, -1.2);
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'letter' || id === 'banned' ? 80 : id === 'end' ? 220 : 130; post.dof.maxCoc = 16; post.dof.tiltAmt = id === 'end' ? 9 : 0; post.dof.tiltC = .55; post.dof.tiltW = .12; post.dof.tiltF = .3;
  post.bloom.strength = .4; post.bloom.radius = .6; post.bloom.threshold = .85; V.amt.value = .4; V.warm.value = .05; V.contrast.value = .12; V.sat.value = 1.05; V.fade.value = 1;
}
function big(t, at, a, b, y = 420, col = C.gold) { const k = eob(seg(t, at - .2, at + .2)); if (k <= 0) return; g2.save(); g2.translate(W / 2, y); g2.scale(k, k); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cap(150); strokeText(a, 0, 0, col, 18); if (b) { g2.font = F.cin(54); strokeText(b, 0, 120, C.cream, 10); } g2.restore(); }
function strike(t, at, text, y) { const k = ss(seg(t, at - .1, at + .2)); if (k <= 0) return; g2.save(); g2.globalAlpha = k; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cin(76); strokeText(text, W / 2, y, C.cream, 12); const w = g2.measureText(text).width; const u = ss(seg(t, at + .15, at + .45)); g2.strokeStyle = '#d8402e'; g2.lineWidth = 10; g2.beginPath(); g2.moveTo(W / 2 - w / 2 - 20, y); g2.lineTo(W / 2 - w / 2 - 20 + (w + 40) * u, y); g2.stroke(); g2.restore(); }
function overlay(t, s) {
  g2.clearRect(0, 0, W, H); const id = s.id;
  if (id === 'open') { headline(t, .4, 4.9, 'THE KING', 'BANNED FOOTBALL'); if (t > T.illegal - .3) stamp(t, T.illegal, 'ILLEGAL', W / 2, 560, '#d8402e', -.08, 120); }
  if (id === 'letter') { big(t, T.y1363, '1363', 'KING EDWARD III', 330); if (t > T.sheriff - .2) label(t, T.sheriff, 'TO EVERY SHERIFF', W / 2, 560, 58); }
  if (id === 'crier') { label(t, T.feast, 'ON FEAST DAYS', W / 2, 320, 64); if (t > T.bow - .3) big(t, T.bow, 'BOW', '& ARROW. EVERY MAN.', 470); }
  if (id === 'banned') { strike(t, T.football, 'FOOTBALL', 330); strike(t, T.handball, 'HANDBALL', 450); strike(t, T.stones, 'STONE-THROWING', 570); strike(t, T.cock, 'COCKFIGHTING', 690); if (t > T.prison - .3) stamp(t, T.prison, 'PRISON', W / 2, 860, '#d8402e', -.06, 110); }
  if (id === 'why') { label(t, T.archers, 'ARCHERS WIN BATTLES', W / 2, 320, 60); if (t > T.years - .3) big(t, T.years, 'YEARS', 'OF PRACTICE', 480); if (t > T.tall - .2) label(t, T.tall, 'A BOW AS TALL AS YOU', W / 2, 720, 54); }
  if (id === 'butts') { label(t, T.butts, 'THE BUTTS', W / 2, 320, 70); if (t > T.again - .2) label(t, T.again, 'AGAIN.', W / 2, 440, 64); if (t > T.again2 - .2) label(t, T.again2, 'AND AGAIN.', W / 2, 530, 64); if (t > T.bleed - .3) stamp(t, T.bleed, 'FINGERS BLEED', W / 2, 680, '#d8402e', -.05, 74); }
  if (id === 'barn') { label(t, T.barn, 'THE BALL WAITS', W / 2, 330, 66); if (t > T.home - .3) label(t, T.home, "...TILL THE SHERIFF'S MAN LEAVES", W / 2, 430, 44); }
  if (id === 'end' && t > T.subscribe - .2 && t < T.title) { const a = eob(seg(t, T.subscribe - .1, T.subscribe + .25)); g2.save(); g2.translate(W / 2, 420); g2.scale(a, a); g2.fillStyle = '#c4302b'; g2.beginPath(); g2.roundRect(-240, -66, 480, 132, 22); g2.fill(); g2.font = F.cin(58); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#fff'; g2.fillText('SUBSCRIBE', 0, 4); g2.restore(); }
  title(t, T.title, DUR, 'THE KING', 'BANS FOOTBALL', 'Ordinary Lives · England, 1363', 110);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
