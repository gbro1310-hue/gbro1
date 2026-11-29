// The street, London c. 1290: the curfew bell of St Martin's, your door, the tavern that bolts its door, the city gate, the watch.
import * as THREE from 'three';
import { PX, ramp, hex, h2, texOf, cobbles, ground, woodPlanks, glow, mulberry } from './px.js';
import { mats, mat, mesh, box, house, crate, barrel, windowMat } from './kit.js';
import { sky, stars, sea, flick } from './fx.js';
import { makePerson } from './chars.js';
import { T } from './story.js';
import { clamp, seg, ss, eio, lerp, track } from '/core/lib.js';

const C3 = c => new THREE.Color(c), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const TOD = {
  night: { top: '#060a1e', mid: '#14244a', hor: '#34507a', fog: '#1c2a46', fogD: .0065, dir: '#9ab4ec', dirI: 1.9, hs: '#7084c0', hg: '#1a1a26', hI: 2.3, sunCol: '#dfe8ff', sunI: 1, exp: 1.55 },
  dawn: { top: '#1c2c5c', mid: '#6c6aa2', hor: '#f2a676', fog: '#6e6478', fogD: .006, dir: '#ff9a58', dirI: 2.8, hs: '#c0a4b8', hg: '#3a2c2c', hI: 1.6, sunCol: '#ffd2a0', sunI: .9, exp: 1.2 },
  day: { top: '#3672c4', mid: '#78ace0', hor: '#e2ecf2', fog: '#b4c6d8', fogD: .004, dir: '#fff0d6', dirI: 3.6, hs: '#c4d8f4', hg: '#5a5040', hI: 2.0, sunCol: '#fff4dc', sunI: .5, exp: 1.3 },
  eve: { top: '#24345e', mid: '#9a7488', hor: '#ffb070', fog: '#8a6a6a', fogD: .005, dir: '#ff9248', dirI: 3.0, hs: '#c8a0a0', hg: '#3a2a26', hI: 1.6, sunCol: '#ffc890', sunI: 1, exp: 1.25 },
};
function mixTod(a, b, k) { const o = {}; for (const key in a) o[key] = typeof a[key] === 'number' ? lerp(a[key], b[key], k) : C3(a[key]).lerp(C3(b[key]), k); return o; }

// —— 16×16 trade icons on round parchment plaques ——
function icon(kind) {
  const P = new PX(20, 20), PA = ramp(['#8a7a5a', '#c8b48a', '#efe0b8']), INK = hex('#2a1a12'), GO = hex('#e0b040'), BR = hex('#a8642c'), GR = hex('#8a8e96'), RD = hex('#a82a24'), WH = hex('#f4f0e4'), BL = hex('#3a5a9a');
  P.ellipse(10, 10, 9.6, 9.6, (x, y, dx, dy) => Math.hypot(dx, dy) > .86 ? INK : PA(.6 - dy * .3, x, y));
  const R = (x, y, w, h, c) => P.rect(x, y, w, h, c);
  if (kind === 'bread') { P.ellipse(10, 11, 6, 3.4, BR); R(7, 10, 1, 2, INK); R(10, 9, 1, 2, INK); R(13, 10, 1, 2, INK); }
  if (kind === 'hammer') { R(9, 8, 2, 8, BR); R(6, 5, 8, 3, GR); }
  if (kind === 'knife') { R(5, 12, 5, 2, BR); P.poly([[10, 11], [16, 9], [15, 12], [10, 14]], GR); }
  if (kind === 'hat') { R(5, 13, 10, 2, INK); R(7, 8, 6, 5, RD); }
  if (kind === 'shoe') { P.poly([[5, 9], [8, 9], [9, 12], [15, 12], [15, 15], [5, 15]], BR); R(5, 15, 10, 1, INK); }
  if (kind === 'needle') { R(5, 14, 1, 1, GR); for (let i = 0; i < 9; i++) R(5 + i, 14 - i, 1, 1, GR); R(13, 5, 2, 1, INK); for (let i = 0; i < 6; i++) R(14 - (i % 2), 6 + i, 1, 1, GO); }
  if (kind === 'barrel') { P.ellipse(10, 10, 4.6, 6, BR); R(5, 7, 10, 1, INK); R(5, 12, 10, 1, INK); }
  if (kind === 'key') { P.ellipse(7, 8, 2.6, 2.6, GO); R(7, 8, 1, 1, PA(.6, 0, 0)); R(9, 8, 6, 1, GO); R(13, 9, 1, 2, GO); R(11, 9, 1, 2, GO); }
  if (kind === 'fish') { P.ellipse(10, 10, 5, 2.6, BL); P.poly([[14, 10], [16, 7], [16, 13]], BL); R(7, 9, 1, 1, WH); }
  if (kind === 'pot') { P.ellipse(10, 11, 5, 4, GR); R(6, 6, 8, 2, INK); }
  if (kind === 'scissors') { P.ellipse(7, 14, 2, 2, GR); P.ellipse(13, 14, 2, 2, GR); for (let i = 0; i < 8; i++) { R(8 + i * .5 | 0, 12 - i, 1, 1, GR); R(12 - i * .5 | 0, 12 - i, 1, 1, GR); } }
  if (kind === 'horseshoe') { P.ellipse(10, 9, 5, 5, GR); P.ellipse(10, 9, 2.6, 2.6, PA(.6, 0, 0)); R(5, 9, 10, 6, PA(.6, 0, 0)); R(5, 9, 2, 6, GR); R(13, 9, 2, 6, GR); }
  return texOf(P.done());
}
const KINDS = ['bread', 'hammer', 'knife', 'hat', 'shoe', 'barrel', 'key', 'fish', 'pot', 'scissors', 'horseshoe', 'needle'];

export function buildStreet() {
  const scene = new THREE.Scene(), MM = mats();
  scene.fog = new THREE.FogExp2('#16223a', .008);
  const SK = sky({ moonDir: V3(.6, .32, -1) }); scene.add(SK.mesh);
  const ST = stars(700, 7); scene.add(ST);
  const sunL = new THREE.DirectionalLight('#8fa8e0', 1.1); sunL.position.set(30, 38, -30);
  sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); Object.assign(sunL.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 160 }); sunL.shadow.bias = -.0006; sunL.shadow.normalBias = .02;
  scene.add(sunL, sunL.target);
  const hemi = new THREE.HemisphereLight('#3a4c7a', '#0a0a12', 1); scene.add(hemi);

  const cob = mat(cobbles(96, 96, { seed: 6, cols: ['#1d1b20', '#38343a', '#524c50', '#6c6566', '#878079'] }));
  const dirt = mat(ground(128, 128, { seed: 4, mask: () => 0, dirt: ['#1d1611', '#33271c', '#4a3a28', '#5e4a33'] }));
  scene.add(mesh(new THREE.BoxGeometry(140, .4, 120).translate(0, -.21, 0), dirt));
  scene.add(mesh(new THREE.BoxGeometry(140, .06, 5.2), cob));
  scene.add(mesh(new THREE.BoxGeometry(2.2, .05, 30).translate(-.6, 0, -19), cob));
  const RIV = sea(60, { ppm: 8, deep: '#0a1a2c', shallow: '#1a3450', crest: '#4a7090' }); RIV.mesh.scale.set(2.4, .22, 1); RIV.mesh.position.set(0, -.25, 33); scene.add(RIV.mesh);
  const bankM = mat(woodPlanks(64, 64, { pw: 64, seed: 9, nails: false, cols: ['#1e1a16', '#3a322a', '#58483a'] }));
  scene.add(mesh(new THREE.BoxGeometry(140, .7, .5).translate(0, -.2, 26.6), bankM));

  // —— Houses ——
  const R = mulberry(37), WALLS = ['wall', 'wall2', 'wall3'], ROOFS = ['roof', 'roof2', 'roof3'];
  const darkWin = new THREE.MeshStandardMaterial({ color: '#141218', roughness: .7 });
  const allHouses = [];
  function addHouse(o, role) { const hh = house(o); scene.add(hh); allHouses.push(hh); hh.userData.windows.forEach(w => w.material = darkWin); hh.userData.role = role; return hh; }
  addHouse({ x: -4.2, z: -5.6, w: 5, d: 5, h: 4.4, wall: 'wall', roof: 'roof', door: 1.4, windows: [[-1.2, 2.0]], upper: [[0, 3.6]] }, 'row');
  const shop = addHouse({ x: 4.6, z: -6.1, w: 8, d: 6, h: 4.8, wall: 'wall3', roof: 'roof3', windows: [[-.6, 2.0], [1.4, 2.0], [3.2, 2.0]], upper: [[-.8, 3.8], [1.6, 3.8]] }, 'shop');
  [[-10.4, 5.2], [-16.2, 5.6], [-22, 5], [12.4, 5.4], [18.4, 5.2], [24, 5]].forEach(([x, w], i) => addHouse({ x, z: -5.6, w, d: 5, h: 3.8 + R() * 1.6, wall: WALLS[i % 3], roof: ROOFS[(i + 1) % 3], door: (R() - .5) * 2, windows: [[(R() - .5) * 2, 2]], upper: [[(R() - .5) * 2, 3.4]] }, 'row'));
  [-21, -15, -9, -3, 3, 9, 15, 21].forEach((x, i) => addHouse({ x, z: 6.4, w: 5.2, d: 4.6, h: 3.6 + R() * 1.2, wall: WALLS[(i + 2) % 3], roof: ROOFS[i % 3], ry: Math.PI, windows: [[0, 2]], chimney: i % 2 === 0 }, 'near'));
  for (const z of [-15, -23, -31, 14.5, 21]) for (let x = -24; x <= 24; x += 5.6 + R() * 1.2) {
    if (Math.abs(x + .6) < 1.6 && z < 0) continue;
    addHouse({ x: x + (R() - .5) * .8, z: z + (R() - .5) * 1.2, w: 4.4 + R() * 1.4, d: 4.4 + R() * .8, h: 3.4 + R() * 2.6, wall: WALLS[(R() * 3) | 0], roof: ROOFS[(R() * 3) | 0], ry: z > 0 ? Math.PI : 0, windows: [[0, 2]], chimney: R() > .3 }, 'city');
  }
  const TW = V3(-14, 0, -27);
  const tower = box(3.2, 13, 3.2, MM.wall2); tower.position.copy(TW); scene.add(tower);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(2.6, 6, 4), MM.roof2); spire.rotation.y = Math.PI / 4; spire.position.set(TW.x, 16, TW.z); spire.castShadow = true; scene.add(spire);
  // belfry opening + bell rings (sound made visible)
  const belfry = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshBasicMaterial({ color: '#0a0806' })); belfry.position.set(TW.x, 11.4, TW.z + 1.62); scene.add(belfry);
  const rings = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 6, 48), new THREE.MeshBasicMaterial({ color: '#ffe6a8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(TW.x, 11.4, TW.z + 1.8); scene.add(m); return m; });

  // —— Signs: the embroiderer's (a frame with a gold needle) + other trades' boards ——
  function signBoard(kind, x, z, y = 3.15) {
    const P = new PX(24, 24), B = ramp(['#2a1a10', '#4a2e1a', '#6e4626', '#8c6034']);
    P.fill((xx, yy) => B(xx === 0 || yy === 0 || xx === 23 || yy === 23 ? .15 : .5 + (h2(xx >> 2, yy, 4) - .5) * .3, xx, yy));
    const ic = icon(kind).image, c2 = document.createElement('canvas'); c2.width = c2.height = 24; const x2 = c2.getContext('2d'); x2.drawImage(P.done(), 0, 0); x2.imageSmoothingEnabled = false; x2.drawImage(ic, 2, 2, 20, 20);
    const sm = new THREE.MeshStandardMaterial({ map: texOf(c2), roughness: .8, side: THREE.DoubleSide });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), sm); board.rotation.y = Math.PI / 2; board.position.set(x, y, z + .55); board.castShadow = true; scene.add(board);
    const br = box(.9, .07, .07, MM.beam); br.position.set(x, y + .5, z + .15); br.rotation.y = Math.PI / 2; scene.add(br);
    return board;
  }
  const shopSign = signBoard('barrel', .75, -3.1);
  const otherSigns = [['bread', -7.0, -3.1], ['shoe', -12.4, -3.1], ['knife', -18.6, -3.1], ['hat', 10.4, -3.1], ['key', 16.6, -3.1], ['pot', 22.0, -3.1]].map(([k, x, z]) => signBoard(k, x, z));
  [[-6.2, -2.6], [9.8, -2.7]].forEach(([x, z]) => { const b = barrel(); b.position.set(x, 0, z); scene.add(b); });
  [[8.6, -2.7], [-12, -2.8]].forEach(([x, z]) => { const c = crate(.7); c.position.set(x, 0, z); c.rotation.y = .3; scene.add(c); });

  // the workshop's window glows warm by day (seen from the street)
  const shopWin = windowMat().clone(); shopWin.emissiveIntensity = 0; shop.userData.windows.forEach(w => w.material = shopWin);


  // tavern: warm windows, an open doorway with light, a door that swings shut
  const DOOR = V3(2.0, 0, -3.08);
  const doorway = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.9), new THREE.MeshBasicMaterial({ color: '#ffb060' })); doorway.position.set(DOOR.x, .95, DOOR.z + .01); scene.add(doorway);
  const tDoor = new THREE.Group(); const tdp = box(1.0, 1.9, .1, MM.plankDark); tdp.position.set(.5, 0, 0); tDoor.add(tdp); tDoor.position.set(DOOR.x - .5, 0, DOOR.z + .08); scene.add(tDoor);
  const tavL = new THREE.PointLight('#ffa050', 0, 7, 2); tavL.position.set(DOOR.x, 1.4, DOOR.z + 1.0); scene.add(tavL);
  // other windows in the city: lit at first, going out one by one after the bell
  const litM = allHouses.filter(h => h.userData.role !== 'shop').map((h, i) => { const m = windowMat().clone(); h.userData.windows.forEach(w => w.material = m); m.userData.k = h2(i, 3, 7); return m; });
  // your house (the row house left of the tavern)
  const YOURDOOR = V3(-3.0, 0, -2.6);

  // —— the city gate at the west end of the street ——
  const GX = -27;
  const gw = box(.9, 6.0, 30, MM.wall2); gw.position.set(GX, 0, -18.4); scene.add(gw);
  const gw2 = box(.9, 6.0, 30, MM.wall2); gw2.position.set(GX, 0, 18.4); scene.add(gw2);
  for (const z of [-4.2, 4.2]) { const tw = box(3.2, 8.4, 3.2, MM.wall2); tw.position.set(GX, 0, z); scene.add(tw); const cap = new THREE.Mesh(new THREE.ConeGeometry(2.5, 2.4, 4), MM.roof2); cap.rotation.y = Math.PI / 4; cap.position.set(GX, 9.6, z); cap.castShadow = true; scene.add(cap); }
  const lint = box(1.4, 2.6, 5.4, MM.wall2); lint.position.set(GX, 4.2, 0); scene.add(lint);
  const gateDark = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.2), new THREE.MeshBasicMaterial({ color: '#1a2438' })); gateDark.rotation.y = Math.PI / 2; gateDark.position.set(GX - .6, 2.1, 0); scene.add(gateDark);
  const leaves = [-1, 1].map(s => { const g = new THREE.Group(); const p = box(.16, 4.2, 2.6, MM.plankDark); p.position.set(0, 0, -s * 1.3); g.add(p); g.position.set(GX + .5, 0, s * 2.6); scene.add(g); return { g, s }; });
  const torchG = [-1, 1].map(s => { const f = glow('#ffa040', 1.6, 1); f.position.set(GX + 1.8, 3.4, s * 2.9); scene.add(f); return f; });
  const gateL = new THREE.PointLight('#ff9a40', 3, 9, 2); gateL.position.set(GX + 2.2, 3.2, 0); scene.add(gateL);

  // —— People ——
  const you = makePerson('you'), j1 = makePerson('jure'), j2 = makePerson('jure2'), keeper = makePerson('m1'), drinker = makePerson('m3'), porter = makePerson('father');
  scene.add(you.root, j1.root, j2.root, keeper.root, drinker.root, porter.root);
  const walk = (t, k = 9) => ['w0', 'w1', 'w2', 'w3'][Math.floor(t * k) % 4];
  const idle = (t, s = 0) => Math.floor(t * 8 + s * 7) % 29 === 0 ? 'blink' : (Math.floor(t * 1.2 + s) % 2 ? 'idle1' : 'idle0');
  const fillL = new THREE.PointLight('#ffd8b0', 0, 7, 2); scene.add(fillL);
  const lantern = new THREE.PointLight('#ffb060', 0, 9, 1.6); scene.add(lantern);
  const lanG = glow('#ffb060', .6, .8); scene.add(lanG);

  const cams = {
    open: { p: track([[0, [4.0, 5.5, 10.5]], [4.2, [3.2, 3.6, 8.0]], [7.6, [1.2, 2.0, 5.4]]]), l: track([[0, [-12.5, 10.5, -26]], [4.2, [-9, 7, -18]], [7.6, [-3.0, 1.2, -2.6]]]), fov: 40, aper: 260 },
    tavern: { p: track([[22.4, [5.6, 1.9, 4.6]], [29, [4.6, 1.8, 3.4]]]), l: track([[22.4, [2.4, 1.6, -3.0]], [29, [2.2, 1.6, -3.0]]]), fov: 40, aper: 200 },
    gates: { p: track([[29, [-2.0, 3.4, .6]], [34.8, [-5.0, 3.1, .3]]]), l: track([[29, [-27, 3.8, 0]], [34.8, [-27, 3.6, 0]]]), fov: 40, aper: 260 },
    watch: { p: track([[34.8, [-2.4, 1.7, 5.6]], [46.4, [-1.8, 1.6, 4.6]]]), l: track([[34.8, [.7, 1.1, -.5]], [46.4, [.8, 1.0, -.4]]]), fov: 40, aper: 200 },
  };

  function update(t, shot, cam, post, renderer) {
    const id = shot.id, C = cams[id] || cams.open, p = C.p(t), l = C.l(t);
    cam.position.set(...p); cam.fov = C.fov; cam.up.set(0, 1, 0); cam.updateProjectionMatrix(); cam.lookAt(...l);

    let D, nightK;
    if (id === 'open') { const k = .25 + .45 * ss(seg(t, 1, 7.6)); D = mixTod(TOD.eve, TOD.night, k); nightK = k; }
    else if (id === 'tavern') { D = mixTod(TOD.eve, TOD.night, .8); nightK = .8; }
    else { D = mixTod(TOD.night, TOD.night, 0); nightK = 1; }
    SK.u.top.value.copy(D.top); SK.u.mid.value.copy(D.mid); SK.u.hor.value.copy(D.hor); SK.u.moonCol.value.copy(D.sunCol); SK.u.moonI.value = D.sunI;
    scene.fog.color.copy(D.fog); scene.fog.density = D.fogD;
    sunL.color.copy(D.dir); sunL.intensity = D.dirI; hemi.color.copy(D.hs); hemi.groundColor.copy(D.hg); hemi.intensity = D.hI;
    ST.material.uniforms.t.value = t; ST.material.uniforms.k.value = nightK;
    if (nightK > .9) { sunL.position.set(30, 38, -30); SK.u.moonDir.value.set(.6, .32, -1).normalize(); }
    else { sunL.position.set(-40, 14, 20); SK.u.moonDir.value.set(-.9, .1, -.6).normalize(); }
    renderer.toneMappingExposure = D.exp;
    RIV.u.t.value = t; RIV.u.camPos.value.copy(cam.position); RIV.u.fogColor.value.copy(scene.fog.color); RIV.u.fogDensity.value = scene.fog.density; RIV.setLights([]);
    allHouses.forEach(h => { if (h.userData.role === 'near') h.visible = false; });

    // windows: lit at the bell, going out after it (the fires are covered)
    const outT = id === 'open' ? t : id === 'tavern' ? 99 : 999;
    litM.forEach(m => { const k0 = T.stops + m.userData.k * 3.0; m.emissiveIntensity = 1.6 * (1 - ss(seg(outT, k0, k0 + .5))) * flick(t + m.userData.k * 9, 2); });
    // tavern: lit, until the door is bolted
    const bolt = id === 'tavern' ? ss(seg(t, T.bolts - .5, T.bolts + .2)) : (id === 'open' ? 0 : 1);
    const tavOn = id === 'tavern' ? 1 - ss(seg(t, T.bolts + .4, T.bolts + 1.6)) : (id === 'open' ? 1 : 0);
    shopWin.emissiveIntensity = 1.8 * tavOn * flick(t, 2); tDoor.rotation.y = -1.7 * (1 - bolt);
    doorway.material.color.set('#ffb060').multiplyScalar(.2 + .8 * tavOn); tavL.intensity = 3.5 * tavOn * (1 - bolt * .8);
    // the gate
    const shut = id === 'gates' ? ss(seg(t, T.gates - .4, T.shut + .9)) : (id === 'watch' ? 1 : 0);
    leaves.forEach(({ g, s }) => { g.rotation.y = s * (1 - shut) * 1.5; });
    torchG.forEach((f, i) => f.material.opacity = .9 * flick(t + i, 3)); gateL.intensity = id === 'gates' ? 3.2 * flick(t, 3) : 0;

    // bell rings
    rings.forEach((r, i) => { let a = 0, sc = 1; for (const b0 of [T.bell, T.bell + 2.2]) { const u = (t - b0 - i * .45) / 2.4; if (id === 'open' && u > 0 && u < 1) { a = Math.max(a, (1 - u) * .9); sc = 1 + u * 9; } } r.material.opacity = a; r.scale.setScalar(sc); r.lookAt(cam.position); });

    // —— people ——
    [you, j1, j2, keeper, drinker, porter].forEach(q => { q.root.visible = false; q.root.scale.setScalar(1); });
    const show = (q, x, z, f, flip = false, sc = 1) => { q.root.visible = true; q.root.position.set(x, 0, z); q.root.scale.setScalar(sc); q.frame(f); q.face(cam, flip); };
    let focus = null; lantern.intensity = 0; lanG.visible = false;
    if (id === 'open') { show(you, YOURDOOR.x, YOURDOOR.z + .3, idle(t, 1), false, .8); focus = t > 5 ? you.root.position.clone().setY(.8) : null; }
    if (id === 'tavern') {
      const u = clamp((t - 22.4) / 1.6); show(drinker, lerp(DOOR.x, DOOR.x - 2.6, eio(u)), lerp(-2.5, -1.4, u), u < 1 ? walk(t) : idle(t, 3), true);
      if (t > 22.4 && t < T.bolts + .2) show(keeper, DOOR.x + .1, DOOR.z + .45, idle(t, 2));
      focus = V3(DOOR.x, 1.1, DOOR.z + .4);
    }
    if (id === 'gates') { const u = clamp((t - 29) / 1.0); show(porter, lerp(-24.6, -25.6, u), lerp(1.4, 1.2, u), u < 1 ? walk(t) : idle(t, 4), true); focus = V3(GX + 1, 2.0, 0); }
    if (id === 'watch') {
      show(you, -.2, -.4, t > T.watch ? 'idle0' : idle(t, 1), false, .8);
      const u = clamp((t - 35.0) / 3.6), x1 = lerp(11, 1.5, eio(u));
      show(j1, x1, -.6, u < 1 ? walk(t) : idle(t), true); show(j2, x1 + .9, -.05, u < 1 ? walk(t + .3) : idle(t, 3), true);
      lantern.position.set(x1 - .45, .85, -.15); lantern.intensity = 3.2 * flick(t, 3); lanG.visible = true; lanG.position.copy(lantern.position); lanG.material.opacity = .7;
      focus = V3(.6, .9, -.4);
    }
    fillL.position.copy(focus || V3(...l)).add(V3(.4, 1.6, 2.2)); fillL.intensity = focus ? (id === 'watch' ? .5 : 1.0) : 0;

    const look = V3(...l);
    post.dof.focus = cam.position.distanceTo(focus || look); post.dof.aper = C.aper; post.dof.maxCoc = 20;
    post.tiltBand = null; post.tiltTarget = focus || look;
  }
  return { scene, update };
}
