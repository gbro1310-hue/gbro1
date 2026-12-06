// The Tally Stick — Ordinary Lives Short, detailed 3D (three.js + d3kit.js), overlay text from flatlib.js.
import * as THREE from 'three';
import { makePost } from './post_ts.js';
import { sky as skyDome } from './fx.js';
import { M, boxM, house, person } from './d3kit.js';
import { g as g2, W, H, seg, ss, lerp, eob, C, headline, stamp, label, title, captions, prepText, strokeText, F } from './flatlib.js';

const DUR = 60.0;
const SHOTS = [
  { id: 'open', a: 0, b: 6.2 }, { id: 'stick', a: 6.2, b: 17.9 }, { id: 'split', a: 17.9, b: 29.3 }, { id: 'match', a: 29.3, b: 36.3 },
  { id: 'years', a: 36.3, b: 39.5 }, { id: 'fire', a: 39.5, b: 49.9 }, { id: 'end', a: 49.9, b: DUR },
];
const T = { stick: 5.2, notched: 7.5, hand: 11.0, barley: 13.6, penny: 15.6, split: 19.2, stock: 24.8, foil: 28.0, cheat: 30.2, fits: 34.8, six: 38.1, y1834: 40.3, furnace: 43.8, fire: 45.6, burned: 48.6, title: 56.2 };
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const Q = new URLSearchParams(location.search), SS = +(Q.get('ss') ?? 1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(40, W / H, .05, 2000);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#2a2420', .01);
const SKY = skyDome({ top: '#050a1a', mid: '#122040', hor: '#3a2a3a', moonDir: new THREE.Vector3(-.4, .35, -1), moonCol: '#dfe8ff', moonI: .6 }); scene.add(SKY.mesh);
const hemi = new THREE.HemisphereLight('#c8b8a0', '#2a1a12', .7); scene.add(hemi);

// —— the Exchequer: a stone hall with the chequered table (at the origin) ——
const hall = new THREE.Group(); scene.add(hall);
const st = M('stone', '#8a7e6c', { seed: 4, rep: [3, 2] });
hall.add(boxM(16, 7, .5, st, 0, 0, -6)); hall.add(boxM(.5, 7, 14, st, -8, 0, 0)); hall.add(boxM(.5, 7, 14, st, 8, 0, 0));
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), M('stone', '#6a6054', { seed: 7, rep: [4, 4] })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; hall.add(floor);
// the chequered cloth
const cc = document.createElement('canvas'); cc.width = cc.height = 256; const cx = cc.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { cx.fillStyle = (i + j) % 2 ? '#1e3a28' : '#2e5a3c'; cx.fillRect(i * 32, j * 32, 32, 32); }
const clothT = new THREE.CanvasTexture(cc); clothT.colorSpace = THREE.SRGBColorSpace;
hall.add(boxM(4.4, .9, 2.2, M('wood', '#4a3020'), 0, 0, -2)); const cloth = new THREE.Mesh(new THREE.BoxGeometry(4.5, .04, 2.3), new THREE.MeshStandardMaterial({ map: clothT, roughness: .9 })); cloth.position.set(0, .92, -2); cloth.receiveShadow = true; hall.add(cloth);
const coinM = new THREE.MeshStandardMaterial({ color: '#d8d8d0', metalness: .8, roughness: .3 });
for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .015, 14), coinM); c.position.set(-1.2 + (i % 7) * .32, .95 + Math.floor(i / 7) * .016, -1.6); hall.add(c); }
const candleL = new THREE.PointLight('#ffc070', 14, 12, 1.6); candleL.position.set(1.5, 2.2, -1.2); hall.add(candleL); const wl = new THREE.PointLight('#ffd0a0', 8, 16, 1.6); wl.position.set(-4, 4, 3); hall.add(wl);
const clerk = person({ col: '#4a2a3a', seed: 3, hat: '#1a1414' }); hall.add(clerk); clerk.position.set(0, 0, -3.6); clerk.userData.pose(0, { arm: 'out' });
const you = person({ col: '#5a4a36', seed: 1, cap: '#3a3026' }); hall.add(you); you.position.set(.4, 0, -.2); you.rotation.y = Math.PI; you.userData.pose(0, { arm: 'out' });

// —— the stick (built from a top and a bottom half, so it can split) ——
const stickG = new THREE.Group(); scene.add(stickG); stickG.position.set(0, 1.25, -2);
const hazel = M('wood', '#b08a58', { seed: 11 }), bark = M('wood', '#6a4a2a', { seed: 13 });
const L = 2.2, R = .09;
const stock = new THREE.Group(), foil = new THREE.Group(); stickG.add(stock, foil);
const halfGeo = (len) => { const g = new THREE.CylinderGeometry(R, R, len, 16, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); return g; };
const sTop = new THREE.Mesh(halfGeo(L), bark); sTop.rotation.x = 0; stock.add(sTop); const sFace = new THREE.Mesh(new THREE.PlaneGeometry(L, R * 2), hazel); sFace.rotation.x = -Math.PI / 2; sFace.position.y = .001; stock.add(sFace);
const fBot = new THREE.Mesh(halfGeo(L * .72), bark); fBot.rotation.x = Math.PI; foil.add(fBot); const fFace = new THREE.Mesh(new THREE.PlaneGeometry(L * .72, R * 2), hazel); fFace.rotation.x = Math.PI / 2; fFace.position.y = -.001; foil.add(fFace); foil.position.x = L * .14;
[stock, foil].forEach(o => o.traverse(m => { if (m.isMesh) m.castShadow = true; }));
// notches cut across both halves (dark wedges): hand's width, barleycorn, penny
const notchM = M(null, '#3a2414');
const NOTCH = [[-.15, .26, 'hand'], [.35, .07, 'barley'], [.52, .07, 'barley'], [.75, .02, 'penny'], [.82, .02, 'penny'], [.89, .02, 'penny']];
const notches = NOTCH.map(([x, w, kind]) => { const n = new THREE.Mesh(new THREE.BoxGeometry(w, .02, R * 1.3), notchM); n.position.set(x, R * .99, 0); stickG.add(n); n.userData.kind = kind; return n; });
// a pile of old tallies (600 years)
const pile = new THREE.Group(); scene.add(pile); for (let i = 0; i < 160; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.6 + (i % 5) * .2, 8), M('wood', ['#9a7a48', '#7a5a34', '#b08a58'][i % 3])); m.rotation.z = Math.PI / 2; m.rotation.y = (i * 1.3) % Math.PI; m.position.set((i % 10 - 5) * .16, .06 + Math.floor(i / 20) * .1, ((i * 7) % 10 - 5) * .1); m.castShadow = true; pile.add(m); } pile.position.set(30, 0, 0);
// —— 1834: the Palace of Westminster at night, on fire (x = -60) ——
const pal = new THREE.Group(); pal.position.set(-60, 0, -10); scene.add(pal); const ps = M('stone', '#b8a888', { seed: 51, rep: [6, 3] });
pal.add(boxM(40, 10, 10, ps)); for (let i = 0; i < 9; i++) { const tw = boxM(1.4, 14, 1.4, ps, -18 + i * 4.5, 0, 5.2); pal.add(tw); const sp = new THREE.Mesh(new THREE.ConeGeometry(1, 2.6, 4), M('tiles', '#4a4a52')); sp.position.set(-18 + i * 4.5, 15.3, 5.2); pal.add(sp); }
pal.add(boxM(6, 22, 6, ps, -14, 0, 0)); pal.add(boxM(5, 18, 5, ps, 15, 0, 0));
const ground2 = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), M('stone', '#2a2a30', { rep: [20, 12] })); ground2.rotation.x = -Math.PI / 2; ground2.position.set(-60, -.01, 10); ground2.receiveShadow = true; scene.add(ground2);
const river = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), new THREE.MeshStandardMaterial({ color: '#1a2230', roughness: .1, metalness: .4 })); river.rotation.x = -Math.PI / 2; river.position.set(-60, .02, 40); scene.add(river);
const flameM = new THREE.MeshBasicMaterial({ color: '#ff9030', transparent: true, opacity: .9 }), flameM2 = new THREE.MeshBasicMaterial({ color: '#ffd060', transparent: true, opacity: .85 });
const FL = []; for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.8 + (i % 4) * .4, 3 + (i % 5), 7), i % 3 ? flameM : flameM2); f.position.set(-78 + (i * 9.1) % 38, 10 + (i % 3), -10 + ((i * 5) % 9) - 4); pal.parent.add(f); FL.push(f); }
const fireL = [0, 1, 2].map(i => { const l = new THREE.PointLight('#ff8030', 0, 80, 1.4); l.position.set(-72 + i * 12, 14, -2); scene.add(l); return l; });
const smoke = []; for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(2.5 + (i % 4), 10, 8), new THREE.MeshStandardMaterial({ color: '#3a3438', transparent: true, opacity: .5, roughness: 1 })); scene.add(s); smoke.push(s); }

const post = makePost(renderer, scene, camera, W, H, { ssaa: SS });
renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
const V = post.vig.uniforms;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tr = keys => t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1], u = ss(seg(t, a, b)); return v3(...A.map((x, j) => lerp(x, B[j], u))); };
const CAMS = {
  open: { p: tr([[0, [3.6, 3.2, 5.4]], [6.2, [1.8, 2.2, 2.2]]]), l: tr([[0, [0, 1.2, -2]], [6.2, [0, 1.2, -2]]]) },
  stick: { p: tr([[6.2, [.3, 1.75, -.6]], [17.9, [.5, 1.6, -.8]]]), l: tr([[6.2, [.1, 1.25, -2]], [17.9, [.4, 1.25, -2]]]) },
  split: { p: tr([[17.9, [1.2, 1.7, -.4]], [29.3, [.8, 1.5, -.6]]]), l: tr([[17.9, [.2, 1.25, -2]], [29.3, [.2, 1.25, -2]]]) },
  match: { p: tr([[29.3, [.2, 1.4, -.7]], [36.3, [.3, 1.35, -.9]]]), l: tr([[29.3, [.2, 1.25, -2]], [36.3, [.3, 1.25, -2]]]) },
  years: { p: tr([[36.3, [31.6, 1.4, 2.6]], [39.5, [32.6, 2.6, 4.2]]]), l: tr([[36.3, [30, .3, 0]], [39.5, [30, .3, 0]]]) },
  fire: { p: tr([[39.5, [-50, 6, 70]], [49.9, [-56, 9, 52]]]), l: tr([[39.5, [-60, 10, -6]], [49.9, [-60, 11, -6]]]) },
  end: { p: tr([[49.9, [.5, 1.5, -1.0]], [DUR, [2.4, 2.8, 3.4]]]), l: tr([[49.9, [.2, 1.25, -2]], [DUR, [0, 1.1, -2]]]) },
};
function update(t, s) {
  const id = s.id, Cm = CAMS[id]; camera.position.copy(Cm.p(t)); camera.lookAt(Cm.l(t)); camera.updateProjectionMatrix(); SKY.mesh.position.copy(camera.position);
  // the stick: shown from 'stick' on; notches appear on their words; it splits and rejoins
  stickG.visible = id !== 'open' && id !== 'years' && id !== 'fire';
  notches.forEach(n => { const at = n.userData.kind === 'hand' ? T.hand : n.userData.kind === 'barley' ? T.barley : T.penny; n.visible = id !== 'stick' || t > at - .2; n.scale.z = Math.max(.01, id === 'stick' ? ss(seg(t, at - .2, at + .3)) : 1); n.position.y = R * .99 + stock.position.y; });
  const gap = id === 'split' ? ss(seg(t, T.split, T.split + 1.4)) * .35 : id === 'match' ? .35 * (1 - ss(seg(t, 31.5, T.fits))) : 0;
  stock.position.y = gap / 2; foil.position.y = -gap / 2; stickG.rotation.y = id === 'stick' ? Math.sin(t * .4) * .3 : id === 'end' ? t * .2 : 0;
  notches.forEach(n => { n.material = notchM; });
  // the fire
  const fk = id === 'fire' ? ss(seg(t, T.furnace, T.fire + 1)) : 0;
  FL.forEach((f, i) => { f.visible = fk > .02; f.scale.set(1, fk * (1 + .3 * Math.sin(t * 9 + i)), 1); });
  fireL.forEach((l, i) => l.intensity = fk * (220 + 50 * Math.sin(t * 7 + i)));
  smoke.forEach((sm, i) => { sm.visible = fk > .02; const u = (t * .05 + i / 30) % 1; sm.position.set(-78 + (i * 7.7) % 38, 14 + u * 30, -12 + (i % 5)); sm.material.opacity = .5 * fk * (1 - u); });
  hemi.intensity = id === 'fire' ? .3 : .7; scene.fog.density = id === 'fire' ? .004 : .01; renderer.toneMappingExposure = id === 'fire' ? 1.0 : 1.15;
  const fp = id === 'open' ? v3(0, 1.2, -2) : id === 'years' ? v3(30, .3, 0) : id === 'fire' ? v3(-60, 10, -6) : v3(.2, 1.25, -2);
  post.dof.focus = camera.position.distanceTo(fp); post.dof.aper = id === 'stick' || id === 'split' || id === 'match' ? 90 : 160; post.dof.maxCoc = 18; post.dof.tiltAmt = 0;
  post.bloom.strength = id === 'fire' ? .55 : .45; post.bloom.radius = .6; post.bloom.threshold = .8; V.amt.value = .45; V.warm.value = .06; V.contrast.value = .14; V.sat.value = 1.05; V.fade.value = 1;
}
function overlay(t, s) {
  g2.clearRect(0, 0, W, H); const id = s.id;
  if (id === 'open' && t > T.stick - .3) { const k = eob(seg(t, T.stick - .3, T.stick + .1)); g2.save(); g2.translate(W / 2, 360); g2.scale(k, k); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cap(96); strokeText('YOUR RECEIPT', 0, 0, '#ffffff', 16); g2.font = F.cap(120); strokeText('IS A STICK', 0, 120, C.gold, 18); g2.restore(); }
  if (id === 'stick') { label(t, T.hand, "HAND'S WIDTH = £1,000", W / 2, 300, 54); label(t, T.barley, 'BARLEYCORN = £1', W / 2, 390, 54); label(t, T.penny, 'THIN CUT = 1d', W / 2, 480, 54); }
  if (id === 'split') { label(t, T.stock, 'STOCK · YOURS', W / 2, 320, 60); label(t, T.foil, 'FOIL · THE EXCHEQUER', W / 2, 420, 56); }
  if (id === 'match' && t > T.cheat - .2) stamp(t, T.cheat, "CAN'T CHEAT", W / 2, 340, '#d8402e', -.05, 80);
  if (id === 'match' && t > T.fits - .2) stamp(t, T.fits, 'ONLY YOURS FITS', W / 2, 480, '#3a8a4a', .04, 64);
  if (id === 'years') { const k = eob(seg(t, T.six - .2, T.six + .2)); g2.save(); g2.translate(W / 2, 380); g2.scale(k, k); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = F.cap(160); strokeText('600', 0, 0, C.gold, 18); g2.font = F.cin(52); strokeText('YEARS', 0, 120, C.cream, 10); g2.restore(); }
  if (id === 'fire') { label(t, T.y1834, '16 OCTOBER 1834', W / 2, 300, 56); if (t > T.burned - .3) stamp(t, T.burned, 'PARLIAMENT BURNS', W / 2, 440, '#d8402e', -.05, 74); }
  title(t, T.title, DUR, 'THE', 'TALLY STICK', 'Ordinary Lives · England, 1200s–1834', 130);
  if (t < T.title - .1) captions(t);
  let a = 1 - ss(seg(t, 0, .4)); for (const sh of SHOTS.slice(1)) { const c = sh.a; if (t < c && t > c - .12) a = Math.max(a, ss((t - (c - .12)) / .12) * .85); if (t >= c && t < c + .16) a = Math.max(a, (1 - ss((t - c) / .16)) * .85); }
  a = Math.max(a, ss(seg(t, DUR - .5, DUR - .05))); if (a > 0) { g2.fillStyle = `rgba(0,0,0,${a})`; g2.fillRect(0, 0, W, H); }
}
await prepText();
window.DUR = DUR;
window.render = t => { const s = shotAt(t); update(t, s); post.composer.render(); overlay(t, s); };
window.READY = true;
