// The First Glasses — Ordinary Lives Short, detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome } from './fx.js';
import { M, boxM, person } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 60.0;
const SHOTS = [
  { id: 'open', a: 0, b: 8.9 }, { id: 'age', a: 8.9, b: 13.1 }, { id: 'stone', a: 13.1, b: 20.2 }, { id: 'shop', a: 20.2, b: 27.7 },
  { id: 'hold', a: 27.7, b: 32.1 }, { id: 'friar', a: 32.1, b: 45.5 }, { id: 'read', a: 45.5, b: 51.5 }, { id: 'end', a: 51.5, b: DUR },
];
const T = { y1300: 5.3, end: 7.3, sick: 10.0, stone: 15.7, dome: 18.8, two: 22.8, bone: 25.5, rivet: 27.2, arms: 28.5, nose: 30.1, florence: 34.5, twenty: 37.5, useful: 40.2, man: 42.9, read: 45.9, ten: 46.8, subscribe: 55.4, title: 56.5 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(40, W / H, .02, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#2a2420', .01);
const SKY = skyDome({ top: '#1a2a4a', mid: '#4a5a7a', hor: '#c89a70', moonDir: new THREE.Vector3(-.4, .35, -1), moonCol: '#ffe0b0', moonI: .4 }); scene.add(SKY.mesh);
const hemi = new THREE.HemisphereLight('#c8b8a0', '#2a1a12', .6); scene.add(hemi);

// —— page textures: sharp and swimming ——
function pageCanvas(blur) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 720; const x = c.getContext('2d');
  x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, 512, 720); x.filter = blur ? 'blur(9px)' : 'none';
  const words = 'In principio erat verbum et verbum erat apud deum et deus erat verbum hoc erat in principio apud deum omnia per ipsum facta sunt et sine ipso factum est nihil quod factum est in ipso vita erat et vita erat lux hominum'.split(' ');
  x.fillStyle = '#a82a1a'; x.font = 'bold 110px serif'; x.fillText('I', 50, 150); x.font = '26px serif'; let k = 0;
  for (let l = 0; l < 22; l++) { let px = l < 3 ? 120 : 50; x.fillStyle = l % 7 === 3 ? '#a82a1a' : '#2a1a10'; while (px < 460) { const w = words[k++ % words.length]; x.fillText(w, px, 70 + l * 29); px += x.measureText(w + ' ').width; } }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
const PAGE = pageCanvas(false), PAGEB = pageCanvas(true);
const pageM = new THREE.MeshStandardMaterial({ map: PAGEB, roughness: .95 });

// —— the study (origin): stone walls, a standing reading desk, a candle, a window ——
const st = M('stone', '#8a7e6c', { seed: 4, rep: [3, 2] });
scene.add(boxM(8, 5, .4, st, 0, 0, -3)); scene.add(boxM(.4, 5, 7, st, -4, 0, .5)); scene.add(boxM(.4, 5, 7, st, 4, 0, .5));
const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), M('planks', '#5a3a22', { rep: [4, 4] })); floor.rotation.x = -Math.PI / 2; floor.position.z = .5; floor.receiveShadow = true; scene.add(floor);
const winM = new THREE.MeshBasicMaterial({ color: '#9ab8e0' }); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.6), winM); win.position.set(1.8, 2.6, -2.79); scene.add(win);
const winL = new THREE.DirectionalLight('#b0c8f0', 1.4); winL.position.set(3, 5, -6); winL.target.position.set(0, 1, 0); winL.castShadow = true; scene.add(winL, winL.target);
const shelf = boxM(2.4, .08, .4, M('wood', '#4a3020'), -2, 2.2, -2.6); scene.add(shelf); for (let i = 0; i < 9; i++) scene.add(boxM(.12, .4 + (i % 3) * .06, .3, M(null, ['#6a2a1a', '#3a4a2a', '#5a4a2a', '#2a2a4a'][i % 4]), -3 + i * .2, 2.28, -2.6));
const desk = new THREE.Group(); desk.position.set(0, 0, -.8); scene.add(desk); const dw = M('wood', '#5a3a22');
desk.add(boxM(.12, 1.3, .12, dw, 0, 0, 0)); desk.add(boxM(.8, .08, .6, dw, 0, 0, 0));
const top = new THREE.Group(); top.position.set(0, 1.36, 0); top.rotation.x = -Math.PI / 2 + .5; desk.add(top);
top.add(new THREE.Mesh(new THREE.BoxGeometry(.9, .7, .04), dw)); top.children[0].castShadow = top.children[0].receiveShadow = true;
const pL = new THREE.Mesh(new THREE.PlaneGeometry(.36, .5), pageM), pR = new THREE.Mesh(new THREE.PlaneGeometry(.36, .5), pageM);
pL.position.set(-.19, 0, .03); pR.position.set(.19, 0, .03); pL.rotation.y = .06; pR.rotation.y = -.06; top.add(pL, pR); pL.receiveShadow = pR.receiveShadow = true;
// the reading stone: a crystal dome, with a magnified patch of the page under it
const stoneG = new THREE.Group(); stoneG.position.set(.17, -.06, .03); top.add(stoneG);
const dome = new THREE.Mesh(new THREE.SphereGeometry(.07, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#eef4ff', transparent: true, opacity: .28, roughness: .03, metalness: .2 })); dome.rotation.x = Math.PI / 2; stoneG.add(dome);
const magT = PAGE.clone(); magT.needsUpdate = true; magT.repeat.set(.12, .09); magT.offset.set(.62, .4);
const mag = new THREE.Mesh(new THREE.CircleGeometry(.068, 40), new THREE.MeshBasicMaterial({ map: magT })); mag.position.z = .002; stoneG.add(mag);
const candle = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .2, 10), M(null, '#efe2c0')); candle.position.set(-.55, 1.42, -.65); scene.add(candle); scene.add(boxM(.25, 1.32, .25, dw, -.55, 0, -.65));
const flame = new THREE.Mesh(new THREE.ConeGeometry(.02, .07, 8), new THREE.MeshBasicMaterial({ color: '#ffd070' })); flame.position.set(-.55, 1.56, -.65); scene.add(flame);
const candleL = new THREE.PointLight('#ffb060', 5, 6, 1.6); candleL.position.set(-.5, 1.7, -.5); scene.add(candleL);
const you = person({ col: '#4a3a5a', seed: 1, hair: '#8a8478' }); scene.add(you); you.position.set(0, 0, .05); you.rotation.y = Math.PI;

// —— the spectacles: two glass discs in bone rings, two stems joined by one rivet ——
function specs() {
  const G = new THREE.Group(), bone = M(null, '#e6dcc4', { rough: .5 }), glass = new THREE.MeshStandardMaterial({ color: '#dfefff', transparent: true, opacity: .22, roughness: .02, metalness: .3 });
  for (const s of [-1, 1]) { const r = new THREE.Group(); r.position.x = s * .042; r.add(new THREE.Mesh(new THREE.TorusGeometry(.019, .0045, 10, 32), bone), new THREE.Mesh(new THREE.CircleGeometry(.019, 32), glass));
    const stem = new THREE.Mesh(new THREE.BoxGeometry(.006, .045, .004), bone); stem.position.set(-s * .012, .036, 0); stem.rotation.z = s * .55; r.add(stem); G.add(r); }
  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .012, 10), M(null, '#8a7a5a', { metal: .7, rough: .3 })); rivet.rotation.x = Math.PI / 2; rivet.position.y = .055; G.add(rivet);
  G.traverse(m => { if (m.isMesh) m.castShadow = true; }); return G;
}
const glasses = specs(); scene.add(glasses);
// —— the spectacle-maker's bench (x = 20) ——
const shop = new THREE.Group(); shop.position.set(20, 0, 0); scene.add(shop);
shop.add(boxM(6, 4, .3, M('plaster', '#c8b494', { seed: 3 }), 0, 0, -2)); const sfl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), M('stone', '#6a6054', { rep: [3, 3] })); sfl.rotation.x = -Math.PI / 2; sfl.receiveShadow = true; shop.add(sfl);
shop.add(boxM(2.4, .1, .9, M('wood', '#6a4a2a'), 0, 1.0, -1)); for (const x of [-1.1, 1.1]) shop.add(boxM(.1, 1.0, .8, dw, x, 0, -1));
const discM = new THREE.MeshStandardMaterial({ color: '#cfe6f0', transparent: true, opacity: .5, roughness: .05, metalness: .3 });
for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .004, 24), discM); d.position.set(-.8 + (i % 5) * .09, 1.105, -1.25 + Math.floor(i / 5) * .08); shop.add(d); }
for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.019, .0045, 10, 28), M(null, '#e6dcc4')); r.rotation.x = -Math.PI / 2; r.position.set(.5 + i * .07, 1.108, -1.2); shop.add(r); }
const maker = person({ col: '#6a4a2a', seed: 8, cap: '#3a2a1a', belt: '#efe6d0' }); shop.add(maker); maker.position.set(-.2, 0, -1.9);
const shopL = new THREE.PointLight('#ffd0a0', 10, 8, 1.5); shopL.position.set(.6, 2.4, 0); shop.add(shopL);
// —— a church in Florence (x = -40): a friar in the pulpit, a crowd ——
const ch = new THREE.Group(); ch.position.set(-40, 0, 0); scene.add(ch); const cs = M('stone', '#b8a888', { seed: 21, rep: [4, 2] });
ch.add(boxM(16, 9, .5, cs, 0, 0, -6)); ch.add(boxM(.5, 9, 16, cs, -8, 0, 2)); ch.add(boxM(.5, 9, 16, cs, 8, 0, 2)); const cf = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), M('stone', '#8a7a6a', { seed: 9, rep: [6, 6] })); cf.rotation.x = -Math.PI / 2; cf.position.z = 2; cf.receiveShadow = true; ch.add(cf);
for (const x of [-4, 0, 4]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 3.2), new THREE.MeshBasicMaterial({ color: '#ffe0a0' })); w.position.set(x, 5.2, -5.74); ch.add(w); }
const pulpit = new THREE.Mesh(new THREE.CylinderGeometry(.7, .6, 1.6, 8), M('stone', '#c8b898')); pulpit.position.set(2.6, .8, -3); pulpit.castShadow = true; ch.add(pulpit);
const friar = person({ col: '#4a3a2a', leg: '#3a2a1a', seed: 12, hood: true, belt: '#d8ccb0' }); ch.add(friar); friar.position.set(2.6, 1.6, -3.1);
const crowd = []; for (let i = 0; i < 16; i++) { const p = person({ col: ['#3f7a46', '#7a3a2a', '#5a4a36', '#3a5a8a', '#8a6a2a'][i % 5], seed: 30 + i, hood: i % 3 === 0, cap: i % 4 === 1 ? '#efe6d0' : null }); ch.add(p); p.position.set(-2.6 + (i % 4) * 1.1 + (Math.floor(i / 4) % 2) * .5, 0, 1 + Math.floor(i / 4) * 1.1); p.rotation.y = Math.PI + .3 * Math.sin(i); crowd.push(p); }
const chL = new THREE.PointLight('#ffe0b0', 30, 20, 1.3); chL.position.set(0, 6, -3); ch.add(chL);

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const PG = v3(0, 1.36, -.8); // the page
const CAMS = {
  open: { p: tr([[0, [1.6, 2.3, 1.8]], [8.9, [.35, 2.05, .25]]]), l: tr([[0, [0, 1.6, -.8]], [8.9, [.05, 1.4, -.8]]]) },
  age: { p: tr([[8.9, [.25, 1.98, -1.45]], [13.1, [.15, 1.95, -1.15]]]), l: tr([[8.9, [0, 1.82, .05]], [13.1, [0, 1.85, .05]]]) },
  stone: { p: tr([[13.1, [.25, 1.75, -.35]], [20.2, [.18, 1.62, -.55]]]), l: tr([[13.1, [.15, 1.36, -.85]], [20.2, [.16, 1.36, -.86]]]) },
  shop: { p: tr([[20.2, [20.45, 1.5, -.25]], [27.7, [20.2, 1.32, -.72]]]), l: tr([[20.2, [20.05, 1.12, -1.05]], [27.7, [20.0, 1.22, -1.05]]]) },
  hold: { p: tr([[27.7, [.4, 1.98, -1.3]], [32.1, [.2, 1.95, -.95]]]), l: tr([[27.7, [0, 1.84, .05]], [32.1, [0, 1.88, .05]]]) },
  friar: { p: tr([[32.1, [-37, 2.4, 8]], [45.5, [-38.2, 2.6, 3.5]]]), l: tr([[32.1, [-38.6, 2.4, -3]], [45.5, [-37.4, 2.6, -3]]]) },
  read: { p: tr([[45.5, [.25, 2.2, .4]], [51.5, [.15, 2.05, .15]]]), l: tr([[45.5, [.0, 1.4, -.8]], [51.5, [.05, 1.38, -.8]]]) },
  end: { p: tr([[51.5, [.9, 2.2, 1.4]], [DUR, [2.2, 3.6, 5.5]]]), l: tr([[51.5, [0, 1.6, -.6]], [DUR, [0, 1.6, -1.2]]]) },
};
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  // the page swims until you have the glasses
  const sharp = id === 'read' || id === 'end'; pageM.map = sharp ? PAGE : PAGEB; pageM.needsUpdate = true;
  stoneG.visible = id === 'stone';
  you.userData.pose(t, { nod: id === 'age' ? .05 * Math.sin(t * 1.3) : id === 'read' || id === 'end' ? .35 : .25, arm: id === 'hold' || id === 'read' || id === 'end' ? 'out' : null });
  // the spectacles: on the bench in 'shop'; at your nose in 'hold' and 'read'
  glasses.visible = id === 'shop' || id === 'hold' || id === 'read' || id === 'end';
  if (id === 'shop') { glasses.position.set(20.0, 1.15 + .06 * ss(seg(t, 21, 23)), -1.05); glasses.rotation.set(-.35, Math.sin(t * .6) * .5, 0); glasses.scale.setScalar(1); }
  else { const up = id === 'hold' ? ss(seg(t, 28.3, T.nose)) : 1; glasses.position.set(0, lerp(1.55, 1.885, up), lerp(-.25, -.15, up)); glasses.rotation.set(id === 'read' || id === 'end' ? .3 : 0, Math.PI, 0); glasses.scale.setScalar(1.3); }
  maker.userData.pose(t, { arm: 'out', nod: .3 });
  friar.userData.pose(t, { arm: t > T.useful - .5 ? 'up' : Math.sin(t * 1.4) > .3 ? 'out' : null });
  crowd.forEach((p, i) => p.userData.pose(t, { nod: .05 * Math.sin(t + i) }));
  flame.scale.y = 1 + .15 * Math.sin(t * 13);
  const fp = id === 'open' ? (t > 5 ? PG : v3(0, 1.7, -.4)) : id === 'age' || id === 'hold' ? v3(0, 1.9, -.12) : id === 'stone' ? v3(.15, 1.36, -.85) : id === 'shop' ? glasses.position : id === 'friar' ? v3(-37.4, 2.6, -3) : PG;
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'friar' || id === 'end' ? 140 : 70; post.dof.maxCoc = 18; post.dof.tiltAmt = 0;
  post.bloom.strength = .45; post.bloom.radius = .6; post.bloom.threshold = .82; V.amt.value = .45; V.warm.value = .07; V.contrast.value = .14; V.sat.value = 1.05; V.fade.value = 1;
}
function overlay(t, s) {
  g2.clearRect(0, 0, W, H); const id = s.id;
  if (id === 'open') { headline(t, .4, 4.9, 'YOUR EYES', 'ARE GIVING UP'); if (t > T.y1300 - .2) label(t, T.y1300, 'THE YEAR 1300', W / 2, 330, 64); if (t > T.end - .2) stamp(t, T.end, 'NO MORE READING', W / 2, 460, '#d8402e', -.06, 76); }
  if (id === 'age') { const k = eob(seg(t, T.sick - .2, T.sick + .2)); g2.save(); g2.translate(W / 2, 400); g2.scale(k, k); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cap(170); strokeText('45', 0, 0, C.gold, 18); g2.font = F.cin(52); strokeText('NOT SICK. JUST 45.', 0, 130, C.cream, 10); g2.restore(); }
  if (id === 'stone') { label(t, T.stone, 'THE READING STONE', W / 2, 320, 62); if (t > T.dome - .2) label(t, T.dome, 'POLISHED CRYSTAL', W / 2, 410, 52); }
  if (id === 'shop') { label(t, T.two, 'NEW: SPECTACLES', W / 2, 320, 66); if (t > T.bone - .2) label(t, T.bone, 'GLASS IN BONE RINGS', W / 2, 410, 52); if (t > T.rivet - .2) stamp(t, T.rivet, 'ONE RIVET', W / 2, 520, '#3a8a4a', .05, 70); }
  if (id === 'hold') { if (t > T.arms - .2) stamp(t, T.arms, 'NO ARMS', W / 2, 360, '#d8402e', -.06, 84); if (t > T.nose - .2) label(t, T.nose, 'YOU HOLD THEM ON', W / 2, 500, 56); }
  if (id === 'friar') { label(t, 32.4, 'FLORENCE · 1306', W / 2, 320, 62); if (t > T.twenty - .2) label(t, T.twenty, 'INVENTED < 20 YEARS AGO', W / 2, 410, 52); if (t > T.useful - .3) stamp(t, T.useful, 'MOST USEFUL ART', W / 2, 540, '#3a8a4a', -.05, 72); }
  if (id === 'read') { const k = eob(seg(t, T.ten - .2, T.ten + .2)); g2.save(); g2.translate(W / 2, 400); g2.scale(k, k); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cap(150); strokeText('+10', 0, 0, C.gold, 18); g2.font = F.cin(52); strokeText('YEARS OF WORK', 0, 120, C.cream, 10); g2.restore(); }
  if (id === 'end' && t > T.subscribe - .2 && t < T.title) { const a = eob(seg(t, T.subscribe - .1, T.subscribe + .25)); g2.save(); g2.translate(W / 2, 420); g2.scale(a, a); g2.fillStyle = '#c4302b'; g2.beginPath(); g2.roundRect(-240, -66, 480, 132, 22); g2.fill(); g2.font = F.cin(58); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#fff'; g2.fillText('SUBSCRIBE', 0, 4); g2.restore(); }
  title(t, T.title, DUR, 'THE FIRST', 'GLASSES', 'Ordinary Lives · Italy, c. 1300', 150);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
