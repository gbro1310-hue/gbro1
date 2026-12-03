// Detailed 3D kit for Ordinary Lives (three.js): smooth procedural textures, timber-framed houses, people with faces, water.
import * as THREE from 'three';

// —— value noise + canvas textures ——
function rng(s) { return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function noiseGrid(n, seed) { const r = rng(seed), a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = r(); return (x, y) => { x = ((x % n) + n) % n; y = ((y % n) + n) % n; const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), x1 = (xi + 1) % n, y1 = (yi + 1) % n;
  const v00 = a[yi * n + xi], v10 = a[yi * n + x1], v01 = a[y1 * n + xi], v11 = a[y1 * n + x1]; return (v00 * (1 - sx) + v10 * sx) * (1 - sy) + (v01 * (1 - sx) + v11 * sx) * sy; }; }
function fbmF(seed) { const ns = [noiseGrid(8, seed), noiseGrid(16, seed + 1), noiseGrid(32, seed + 2), noiseGrid(64, seed + 3)]; return (u, v) => ns.reduce((s, f, i) => s + f(u * 8 * 2 ** i, v * 8 * 2 ** i) / 2 ** (i + 1), 0) / .9375; }
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function paint(size, fn) { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), id = x.createImageData(size, size);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const [r, g, b] = fn(i / size, j / size, i, j); const k = (j * size + i) * 4; id.data[k] = r; id.data[k + 1] = g; id.data[k + 2] = b; id.data[k + 3] = 255; } x.putImageData(id, 0, 0); return c; }
function toTex(c, rep = [1, 1]) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const mixRGB = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const TEX = {};
export function tex(kind, col = '#a89070', o = {}) {
  const key = kind + col + JSON.stringify(o); if (TEX[key]) return TEX[key];
  const base = hexRGB(col), f = fbmF(o.seed ?? 7), S = o.size ?? 256;
  let fn;
  if (kind === 'plaster') fn = (u, v) => { const n = f(u, v); return mixRGB(base, [255, 250, 240], .12 * (n - .5) * 2).map(c => c * (.88 + .24 * n)); };
  if (kind === 'wood') fn = (u, v) => { const n = f(u * .2, v * 4), g = .5 + .5 * Math.sin((v * 40 + n * 6) * Math.PI); return base.map(c => c * (.75 + .2 * g + .15 * n)); };
  if (kind === 'stone') fn = (u, v) => { const row = Math.floor(v * 6), uu = u * 4 + (row % 2) * .5, joint = Math.min(Math.abs(v * 6 - Math.round(v * 6)), Math.abs(uu - Math.round(uu)) * 1.5) < .05; const n = f(u, v); return joint ? base.map(c => c * .55) : base.map(c => c * (.8 + .35 * n)); };
  if (kind === 'tiles') fn = (u, v) => { const row = Math.floor(v * 10), uu = u * 8 + (row % 2) * .5, edge = (v * 10) % 1 > .82 || Math.abs(uu - Math.round(uu)) < .04; const n = f(u, v); return base.map(c => c * (edge ? .6 : .82 + .3 * n + .1 * ((v * 10) % 1))); };
  if (kind === 'cobble') fn = (u, v) => { const n = f(u, v), cx = u * 10, cy = v * 10, d = Math.hypot(cx - Math.round(cx), cy - Math.round(cy)); return base.map(c => c * (d > .44 ? .72 : .82 + .28 * n)); };
  if (kind === 'planks') fn = (u, v) => { const n = f(u * .3, v * 3), seam = (u * 6) % 1 < .04; return base.map(c => c * (seam ? .55 : .78 + .3 * n)); };
  if (kind === 'thatch') fn = (u, v) => { const n = f(u * 6, v * .8); return base.map(c => c * (.7 + .5 * n)); };
  const t = toTex(paint(S, fn), o.rep ?? [1, 1]); TEX[key] = t; return t;
}
export function M(kind, col, o = {}) { return new THREE.MeshStandardMaterial({ map: kind ? tex(kind, col, o) : null, color: kind ? '#ffffff' : col, roughness: o.rough ?? .9, metalness: o.metal ?? 0 }); }
export function boxM(w, h, d, m, x = 0, y = 0, z = 0) { const g = new THREE.BoxGeometry(w, h, d); const me = new THREE.Mesh(g, m); me.position.set(x, y + h / 2, z); me.castShadow = me.receiveShadow = true; return me; }

// —— a timber-framed house with a jettied upper floor and a tiled gable roof (front faces +z) ——
const WOOD = () => M('wood', '#4a3220', { seed: 3 });
export function house(o = {}) {
  const w = o.w ?? 4, d = o.d ?? 5, h1 = o.h1 ?? 2.8, h2 = o.h2 ?? 2.6, jet = o.jet ?? .45, G = new THREE.Group();
  const pl = M('plaster', o.wall ?? '#d8c8a8', { seed: o.seed ?? 5 }), beam = WOOD(), dark = M(null, '#1e1814', { rough: .4 });
  G.add(boxM(w, h1, d, o.ground ? M('stone', '#9a9084') : pl, 0, 0, 0));
  G.add(boxM(w + .1, .25, d + jet * 2, beam, 0, h1, 0));
  G.add(boxM(w, h2, d + jet * 2, pl, 0, h1 + .25, 0));
  // beams on the front: posts, a rail, braces
  const fz = d / 2 + jet + .03;
  for (let i = 0; i <= 3; i++) G.add(boxM(.16, h2, .08, beam, -w / 2 + .08 + i * (w - .16) / 3, h1 + .25, fz));
  G.add(boxM(w, .14, .08, beam, 0, h1 + .25 + h2 * .5, fz));
  for (const s of [-1, 1]) { const b = boxM(.12, h2 * .62, .06, beam, s * w * .33, h1 + .5, fz + .01); b.rotation.z = s * .55; G.add(b); }
  // windows
  const winLit = o.lit ?? 0, wm = new THREE.MeshStandardMaterial({ color: '#1a1820', emissive: '#ffb25a', emissiveIntensity: winLit, roughness: .3 });
  G.userData.win = wm;
  for (const x of o.wins ?? [-w * .22, w * .22]) { G.add(boxM(.8, .9, .06, wm, x, h1 + .25 + h2 * .55, fz + .01)); G.add(boxM(.95, .1, .14, beam, x, h1 + .2 + h2 * .55, fz + .03)); G.add(boxM(.06, .9, .07, beam, x, h1 + .25 + h2 * .55, fz + .04)); }
  // shop front: an open counter with a shutter and goods
  if (o.shop) { G.add(boxM(w * .7, 1.5, .1, dark, 0, .5, d / 2 + .02)); G.add(boxM(w * .78, .1, .7, beam, 0, 1.0, d / 2 + .35)); const awn = boxM(w * .8, .06, 1.0, M(null, o.awning ?? '#8a3a2a'), 0, 2.1, d / 2 + .45); awn.rotation.x = .3; G.add(awn);
    for (let i = 0; i < 4; i++) G.add(boxM(.3, .25, .3, M(null, ['#c9a14a', '#a8603a', '#6a8a4a', '#8a6a9a'][(i + (o.seed ?? 0)) % 4]), -w * .27 + i * w * .18, 1.1, d / 2 + .35)); }
  else G.add(boxM(.95, 1.9, .08, M('planks', '#5a3a22'), o.door ?? 0, 0, d / 2 + .02));
  // the roof: a tiled prism
  const rh = o.rh ?? w * .55, sh = new THREE.Shape([new THREE.Vector2(-w / 2 - .3, 0), new THREE.Vector2(w / 2 + .3, 0), new THREE.Vector2(0, rh)]);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: d + jet * 2 + .4, bevelEnabled: false }); rg.translate(0, 0, -(d + jet * 2 + .4) / 2);
  const roof = new THREE.Mesh(rg, M('tiles', o.roof ?? '#8a4a32', { seed: (o.seed ?? 1) + 11, rep: [2, 2] })); roof.position.y = h1 + .25 + h2; roof.castShadow = roof.receiveShadow = true; G.add(roof);
  if (o.gableFront) roof.rotation.y = Math.PI / 2;
  if (o.chimney) G.add(boxM(.5, rh + .8, .5, M('stone', '#8a7a6a'), w * .25, h1 + h2, -d * .2));
  G.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); G.rotation.y = o.ry ?? 0; return G;
}

// —— people: tunic, legs, arms, a head with eyes and nose, hair or a hood ——
const SKINS = ['#e0b090', '#c89070', '#d8a080'];
export function person(o = {}) {
  const G = new THREE.Group(), skin = M(null, o.skin ?? SKINS[(o.seed ?? 0) % 3], { rough: .7 }), cloth = M(null, o.col ?? '#3f7a46', { rough: .95 }), clothD = M(null, o.leg ?? '#3a2e26'), dark = M(null, '#1b1612', { rough: .5 });
  const s = o.h ?? 1.0;
  const hips = new THREE.Group(); hips.position.y = .82; G.add(hips);
  const legs = [-1, 1].map(sx => { const L = new THREE.Group(); L.position.set(sx * .1, 0, 0); hips.add(L); const m = new THREE.Mesh(new THREE.CylinderGeometry(.065, .055, .78, 8), clothD); m.position.y = -.39; m.castShadow = true; L.add(m); const f = new THREE.Mesh(new THREE.BoxGeometry(.12, .07, .24), dark); f.position.set(0, -.79, .05); f.castShadow = true; L.add(f); return L; });
  const tunicG = new THREE.LatheGeometry([new THREE.Vector2(.0, -.38), new THREE.Vector2(.3, -.38), new THREE.Vector2(.24, .1), new THREE.Vector2(.2, .5), new THREE.Vector2(.08, .6), new THREE.Vector2(0, .6)], 16);
  const tunic = new THREE.Mesh(tunicG, cloth); tunic.position.y = .3; tunic.castShadow = true; tunic.scale.z = .75; hips.add(tunic);
  if (o.belt) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.215, .215, .05, 16), M(null, o.belt)); b.position.y = .42; b.scale.z = .75; hips.add(b); }
  const arms = [-1, 1].map(sx => { const A = new THREE.Group(); A.position.set(sx * .23, .82, 0); hips.add(A); const m = new THREE.Mesh(new THREE.CylinderGeometry(.055, .045, .6, 8), cloth); m.position.y = -.3; m.castShadow = true; A.add(m); const hnd = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 6), skin); hnd.position.y = -.62; A.add(hnd); return A; });
  const head = new THREE.Group(); head.position.y = 1.08; hips.add(head);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(.15, 20, 14), skin); hm.scale.set(1, 1.1, 1); hm.castShadow = true; head.add(hm);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.02, 8, 6), dark); e.position.set(sx * .055, .03, .135); head.add(e); }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(.025, .06, 6), skin); nose.rotation.x = Math.PI / 2; nose.position.set(0, -.01, .16); head.add(nose);
  if (o.hood) { const hd = new THREE.Mesh(new THREE.SphereGeometry(.19, 16, 12, 0, Math.PI * 2, 0, Math.PI * .62), cloth); hd.rotation.x = -.35; hd.position.set(0, .02, -.02); hd.castShadow = true; head.add(hd); const tip = new THREE.Mesh(new THREE.ConeGeometry(.07, .22, 8), cloth); tip.position.set(0, -.02, -.2); tip.rotation.x = -2.6; head.add(tip); }
  else { const hair = new THREE.Mesh(new THREE.SphereGeometry(.158, 16, 10, 0, Math.PI * 2, 0, Math.PI * .5), M(null, o.hair ?? '#3a2618')); hair.position.y = .02; hair.rotation.x = -.25; head.add(hair); }
  if (o.cap) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.13, .16, .1, 12), M(null, o.cap)); c.position.y = .14; head.add(c); }
  if (o.hat) { const br = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .02, 16), M(null, o.hat)); br.position.y = .13; head.add(br); const cr = new THREE.Mesh(new THREE.CylinderGeometry(.12, .15, .16, 12), M(null, o.hat)); cr.position.y = .2; head.add(cr); }
  G.scale.setScalar(s);
  // pose: walk phase (radians, null = stand), arm: 'up' | 'out' | 'wave' | null
  G.userData.pose = (t, p = {}) => {
    const w = p.walk; const sw = w == null ? 0 : Math.sin(w);
    legs[0].rotation.x = sw * .5; legs[1].rotation.x = -sw * .5; hips.position.y = .82 + (w == null ? 0 : Math.abs(Math.cos(w)) * .03);
    arms[0].rotation.x = -sw * .4; arms[1].rotation.x = sw * .4; arms[0].rotation.z = -.08; arms[1].rotation.z = .08;
    if (p.arm === 'up') { arms[1].rotation.z = 2.6 + .15 * Math.sin(t * 6); arms[1].rotation.x = 0; }
    if (p.arm === 'out') { arms[1].rotation.x = -1.3; }
    if (p.arm === 'wave') { arms[1].rotation.z = 2.4 + .4 * Math.sin(t * 8); }
    head.rotation.y = p.look ?? 0; head.rotation.x = p.nod ?? 0;
  };
  G.userData.pose(0, {}); return G;
}
export function cart(o = {}) {
  const G = new THREE.Group(), wd = M('planks', '#7a5434'), wh = M('wood', '#4a3220');
  G.add(boxM(1.2, .5, 2.2, wd, 0, .55, 0));
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .1, 16), wh); w.rotation.z = Math.PI / 2; w.position.set(sx * .68, .5, 0); w.castShadow = true; G.add(w); }
  for (const sx of [-1, 1]) G.add(boxM(.08, .08, 1.6, wh, sx * .4, .7, 1.8));
  for (let i = 0; i < 3; i++) G.add(boxM(.4, .35, .4, M(null, ['#c8b080', '#a8784a', '#8a6a3a'][i]), -.3 + i * .3, 1.05, -.5 + i * .45));
  G.position.set(o.x ?? 0, 0, o.z ?? 0); G.rotation.y = o.ry ?? 0; return G;
}
export function boat(o = {}) {
  const G = new THREE.Group(), wd = M('planks', '#6a4a2a');
  const sh = new THREE.Shape(); sh.moveTo(-.8, 0); sh.quadraticCurveTo(-.9, -.4, 0, -.45); sh.quadraticCurveTo(.9, -.4, .8, 0); sh.lineTo(-.8, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 3.2, bevelEnabled: false }); g.translate(0, .45, -1.6);
  const hull = new THREE.Mesh(g, wd); hull.castShadow = true; G.add(hull);
  G.position.set(o.x ?? 0, 0, o.z ?? 0); G.rotation.y = o.ry ?? 0; return G;
}
// —— animated water: a smooth plane with scrolling normal map ——
export function water(w, d, col = '#2a4a5a') {
  const nc = paint(256, (u, v) => { const f = fbmF(21); const e = .02, h = f(u, v), hx = f(u + e, v), hy = f(u, v + e); const nx = (h - hx) * 6, ny = (h - hy) * 6; return [128 + nx * 127, 128 + ny * 127, 255]; });
  const nt = new THREE.CanvasTexture(nc); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.repeat.set(w / 6, d / 6);
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: .18, metalness: .35, normalMap: nt, normalScale: new THREE.Vector2(.8, .8) });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); me.rotation.x = -Math.PI / 2; me.receiveShadow = true;
  me.userData.update = (t, speed = .03) => { nt.offset.set(t * speed, t * speed * .3); };
  return me;
}
export function foam(n, box, fn) { // white rushing foam blobs, positions driven by fn(i, t, out)
  const g = new THREE.SphereGeometry(1, 8, 6), m = new THREE.MeshStandardMaterial({ color: '#dfe9ee', roughness: .5, transparent: true, opacity: .7 });
  g.scale(1.6, .3, 1); const inst = new THREE.InstancedMesh(g, m, n), d = new THREE.Object3D(), o = {};
  inst.userData.update = t => { for (let i = 0; i < n; i++) { fn(i, t, o); d.position.set(o.x, o.y, o.z); d.scale.setScalar(o.s); d.updateMatrix(); inst.setMatrixAt(i, d.matrix); } inst.instanceMatrix.needsUpdate = true; };
  return inst;
}
