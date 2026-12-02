// Reference illustrations (flat, value-planned) for each painted plate of "Why You Couldn't Bake Your Own Bread". Units = px at zoom 1.
import { Ref, paintRef } from './engine/plate.js';
import { KNIFE } from './engine/impasto.js';
import { P, E, RR, lin, rad, lerp, hash } from './common.js';

export const SW = 1200, SH = 2133;
const tf = (pts, s, ox, oy, flip = false) => pts.map(([x, y]) => [ox + (flip ? -x : x) * s, oy + y * s]);
const SKIN = [[0, '#f2b47c'], [.6, '#a8643c'], [1, '#4a2a18']];

// a standing figure (feet at oy), facing right unless flip; light from the lit side
export function stander(R, s, ox, oy, { flip = false, tunic = '#5c6e48', g = 'st', light = '#e8a060', hood = false, apron = null, hair = '#3a3026' } = {}) {
  const body = tf([[-70, -330], [70, -330], [95, -200], [110, 0], [-110, 0], [-95, -200]], s, ox, oy, flip);
  R.fill(P(body), lin(ox + (flip ? -110 : 110) * s, 0, ox - (flip ? -110 : 110) * s, 0, [[0, light], [.35, tunic], [1, '#1e1a14']]), { dir: 90, maxR: 12, group: g });
  if (apron) R.fill(P(tf([[-60, -250], [60, -250], [75, -30], [-75, -30]], s, ox, oy, flip)), apron, { dir: 90, maxR: 8, group: g + 'a' });
  const hx = ox, hy = oy - 385 * s;
  R.fill(E(hx, hy, 48 * s, 56 * s), lin(hx + (flip ? -48 : 48) * s, 0, hx - (flip ? -48 : 48) * s, 0, SKIN), { maxR: 6, group: g + 'f', detail: 1.6 });
  if (hood) R.fill(P(tf([[-62, -360], [0, -470], [62, -360], [70, -320], [52, -330], [40, -410], [-40, -410], [-52, -330], [-70, -320]], s, ox, oy, flip)), tunic, { maxR: 6, group: g + 'h' });
  else R.fill(P(tf([[-50, -400], [0, -446], [50, -404], [56, -370], [-56, -370]], s, ox, oy, flip)), hair, { maxR: 6, group: g + 'h' });
}
function stoneWall(R, x0, y0, x1, y1, g, a = '#8a7a66', b = '#4a4036') {
  R.fill(P([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), lin(x0, y0, x1, y1, [[0, a], [1, b]]), { dir: 0, maxR: 22, group: g });
  for (let r = 0; r < (y1 - y0) / 70; r++) for (let c = 0; c < (x1 - x0) / 140; c++) { const x = x0 + c * 140 + (r % 2) * 70, y = y0 + r * 70; if (x + 130 > x1) continue; R.line(cc => { cc.moveTo(x, y + 68); cc.lineTo(x + 132, y + 68); cc.moveTo(x + 132, y); cc.lineTo(x + 132, y + 68); }, 'rgba(30,24,20,.6)', 5, { maxR: 3, group: g + 'j' + r + '_' + c }); }
}
// ---------------- 1 · the mouth of the stone oven, glowing (hook)
export function drawOven(R) {
  R.fill(P([[0, 0], [SW, 0], [SW, SH], [0, SH]]), rad(600, 1150, 100, 1400, [[0, '#6a4a34'], [.5, '#2e2018'], [1, '#0e0a08']]), { dir: 0, maxR: 40, group: 'bg' });
  stoneWall(R, 0, 500, SW, 1500, 'wall', '#7a6654', '#2a221c');
  R.fill(c => { c.moveTo(330, 1400); c.lineTo(330, 1100); c.arc(600, 1100, 270, Math.PI, 0); c.lineTo(870, 1400); c.closePath(); }, rad(600, 1250, 30, 420, [[0, '#fff0b0'], [.3, '#ffb44a'], [.7, '#c8501a'], [1, '#3a140a']]), { maxR: 10, group: 'mouth', detail: 1.4 });
  R.fill(P([[0, 1500], [SW, 1500], [SW, SH], [0, SH]]), rad(600, 1480, 40, 900, [[0, '#d88a4a'], [.4, '#6a4028'], [1, '#140c08']]), { dir: { radial: [600, 1450] }, maxR: 26, group: 'floor' });
  R.fill(P([[300, 1400], [900, 1400], [940, 1500], [260, 1500]]), lin(0, 1400, 0, 1500, [[0, '#a89070'], [1, '#4a3c30']]), { dir: 0, maxR: 10, group: 'sill' });
}
// ---------------- 2 · the queue at the lord's bakehouse (cold)
export function drawQueue(R) {
  R.fill(P([[0, 0], [SW, 0], [SW, 1350], [0, 1350]]), lin(0, 0, 0, 1350, [[0, '#3a4660'], [.7, '#8a8ea0'], [1, '#c8b8a0']]), { dir: -3, maxR: 40, group: 'sky' });
  R.fill(P([[0, 1350], [SW, 1330], [SW, SH], [0, SH]]), lin(0, 1330, 0, SH, [[0, '#8a8478'], [1, '#3a362e']]), { dir: { radial: [900, 1300] }, maxR: 34, group: 'ground' });
  // the bakehouse: stone, a big chimney, a warm door
  stoneWall(R, 640, 900, 1200, 1500, 'bh', '#9a8a74', '#5a4c40');
  R.fill(P([[600, 920], [920, 640], [1240, 920]]), lin(0, 640, 0, 920, [[0, '#6a4a3a'], [1, '#3a2a22']]), { dir: { fn: x => x < 920 ? -.8 : .8 }, maxR: 14, group: 'roof' });
  R.fill(P([[980, 760], [1080, 760], [1080, 420], [980, 420]]), lin(980, 0, 1080, 0, [[0, '#8a7a66'], [1, '#4a4036']]), { dir: 90, maxR: 10, group: 'chim' });
  R.fill(c => { c.moveTo(760, 1500); c.lineTo(760, 1260); c.arc(840, 1260, 80, Math.PI, 0); c.lineTo(920, 1500); c.closePath(); }, lin(0, 1180, 0, 1500, [[0, '#ffd07a'], [1, '#e0782a']]), { maxR: 8, group: 'door' });
  // the line of villagers, holding dough bowls, coming toward the door
  const cols = ['#5c6e48', '#7a3a2a', '#4a4a6a', '#6a5a3a', '#5a3a4a', '#4a5a5a', '#7a6a4a'];
  for (let i = 0; i < 7; i++) {
    const s = .55 + i * .09, x = 660 - i * 95 + (i > 3 ? -30 : 0), y = 1450 + i * 75;
    stander(R, s, x, y, { tunic: cols[i], g: 'q' + i, hood: i % 2 === 0, light: '#c8a080' });
    R.fill(E(x + 70 * s, y - 210 * s, 60 * s, 26 * s), lin(0, y - 236 * s, 0, y - 184 * s, [[0, '#e8dcc0'], [1, '#8a6a4a']]), { maxR: 6, group: 'q' + i + 'b' });
  }
}
// ---------------- 3 · the lord's watermill
export function drawMill(R) {
  R.fill(P([[0, 0], [SW, 0], [SW, 1300], [0, 1300]]), lin(0, 0, 0, 1300, [[0, '#4a5a78'], [1, '#b0b4b8']]), { dir: -3, maxR: 40, group: 'sky' });
  R.fill(P([[0, 1300], [SW, 1280], [SW, 1600], [0, 1620]]), lin(0, 1280, 0, 1620, [[0, '#5a6a50'], [1, '#3a4434']]), { dir: 0, maxR: 30, group: 'bank' });
  R.fill(P([[0, 1600], [SW, 1580], [SW, SH], [0, SH]]), lin(0, 1580, 0, SH, [[0, '#5a7488'], [1, '#1e2a34']]), { dir: 0, maxR: 30, group: 'water' });
  stoneWall(R, 280, 900, 1000, 1560, 'mill', '#a09078', '#5a4e42');
  R.fill(P([[230, 920], [640, 600], [1050, 920]]), lin(0, 600, 0, 920, [[0, '#7a5a40'], [1, '#4a3424']]), { dir: { fn: x => x < 640 ? -.8 : .8 }, maxR: 14, group: 'roof' });
  R.fill(RR(560, 1300, 140, 260, 10), '#2a1c14', { maxR: 6, group: 'mdoor' });
  R.fill(E(170, 1440, 250, 250), '#3a2a1c', { maxR: 10, group: 'wheelbg' });
}
// ---------------- 4 · hands stamping a mark into the dough; other marked loaves
export function drawStamp(R) {
  R.fill(P([[0, 0], [SW, 0], [SW, SH], [0, SH]]), rad(560, 1150, 60, 1300, [[0, '#8a6038'], [.5, '#4a3020'], [1, '#140c08']]), { dir: { fn: (x, y) => .2 + Math.sin(y * .01) * .3 }, maxR: 34, group: 'table', type: KNIFE });
  for (let k = 0; k < 6; k++) R.line(c => { c.moveTo(0, 500 + k * 280); c.lineTo(SW, 520 + k * 270); }, 'rgba(30,18,10,.6)', 8, { maxR: 4, group: 'grain' + k });
  // the raw dough round
  R.fill(E(600, 1220, 300, 200), rad(560, 1160, 20, 330, [[0, '#f6e8cc'], [.6, '#e0c89c'], [1, '#9a7a54']]), { maxR: 10, group: 'dough', detail: 1.4 });
  // marked loaves around it
  const marks = [[200, 640, 'x'], [980, 700, 'o'], [180, 1780, 'l'], [1010, 1760, 'v']];
  marks.forEach(([x, y, m], i) => {
    R.fill(E(x, y, 170, 120), rad(x - 40, y - 40, 10, 200, [[0, '#d8a060'], [.6, '#a8642c'], [1, '#4a2410']]), { maxR: 10, group: 'lf' + i, detail: 1.3 });
    R.line(c => { if (m === 'x') { c.moveTo(x - 60, y - 40); c.lineTo(x + 60, y + 40); c.moveTo(x + 60, y - 40); c.lineTo(x - 60, y + 40); } if (m === 'o') c.ellipse(x, y, 55, 38, 0, 0, Math.PI * 2); if (m === 'l') { for (let k = -1; k <= 1; k++) { c.moveTo(x + k * 40, y - 50); c.lineTo(x + k * 40, y + 50); } } if (m === 'v') { c.moveTo(x - 60, y - 40); c.lineTo(x, y + 40); c.lineTo(x + 60, y - 40); } }, '#5a2a10', 12, { maxR: 4, group: 'mk' + i });
  });
}
// the stamp and two hands (local plate, stamp face centred at 300,520)
export function drawHands(R) {
  R.fill(E(300, 520, 150, 40), '#6a4428', { maxR: 6, group: 'face' });
  R.fill(P([[250, 520], [350, 520], [340, 200], [260, 200]]), lin(250, 0, 350, 0, [[0, '#8a5a34'], [1, '#4a2e18']]), { dir: 90, maxR: 8, group: 'handle' });
  R.fill(E(300, 190, 60, 40), '#7a4a28', { maxR: 6, group: 'knob' });
  R.fill(E(230, 260, 90, 70, .4), lin(160, 200, 300, 320, SKIN), { maxR: 8, group: 'h1', detail: 1.4 });
  R.fill(E(380, 230, 90, 70, -.4), lin(320, 170, 460, 290, SKIN), { maxR: 8, group: 'h2', detail: 1.4 });
  R.fill(P([[100, 0], [220, 0], [240, 230], [140, 260]]), '#5c6e48', { dir: 80, maxR: 10, group: 's1' });
  R.fill(P([[380, 0], [500, 0], [470, 230], [380, 210]]), '#5c6e48', { dir: 100, maxR: 10, group: 's2' });
}
// ---------------- 5 · the bakery: baker with the peel, a man with scales behind
export function drawBakery(R) {
  R.fill(P([[0, 0], [SW, 0], [SW, 1500], [0, 1500]]), rad(900, 1100, 60, 1200, [[0, '#8a5a34'], [.5, '#3a2618'], [1, '#120c08']]), { dir: 2, maxR: 36, group: 'wall' });
  stoneWall(R, 640, 820, 1200, 1500, 'ov', '#8a6a50', '#3a2a20');
  R.fill(c => { c.moveTo(780, 1380); c.lineTo(780, 1200); c.arc(920, 1200, 140, Math.PI, 0); c.lineTo(1060, 1380); c.closePath(); }, rad(920, 1280, 20, 240, [[0, '#ffe08a'], [.5, '#f07a2a'], [1, '#4a160a']]), { maxR: 8, group: 'mouth' });
  R.fill(P([[0, 1500], [SW, 1500], [SW, SH], [0, SH]]), rad(800, 1500, 40, 900, [[0, '#c88a4a'], [.5, '#5a3a22'], [1, '#140c08']]), { dir: 0, maxR: 26, group: 'floor' });
  // the baker in white, holding the long peel into the oven
  stander(R, 1.05, 480, 1800, { flip: false, tunic: '#d8d0c0', apron: '#f0ece0', g: 'bk', light: '#ffd8a0', hair: '#e8e0d0' });
  R.line(c => { c.moveTo(560, 1440); c.lineTo(880, 1300); }, '#6a4428', 16, { maxR: 5, group: 'peel' });
  R.fill(E(900, 1292, 70, 18, -.4), '#7a5030', { maxR: 4, group: 'blade' });
  R.fill(E(905, 1270, 52, 30, -.4), rad(900, 1260, 4, 60, [[0, '#4a2a14'], [1, '#0e0806']]), { maxR: 5, group: 'burnt' });
  // the assize man with scales in the background, left
  stander(R, .7, 170, 1520, { flip: true, tunic: '#4a2a3a', g: 'of', light: '#a88070', hood: true });
  R.line(c => { c.moveTo(250, 1180); c.lineTo(250, 1060); c.moveTo(170, 1080); c.lineTo(330, 1080); }, '#c8a050', 8, { maxR: 3, group: 'scale' });
  R.fill(E(170, 1130, 40, 10), '#c8a050', { maxR: 3, group: 'pan1' }); R.fill(E(330, 1130, 40, 10), '#c8a050', { maxR: 3, group: 'pan2' });
}
// ---------------- 6 · the hurdle, dragged through the street
export function drawHurdle(R) {
  R.fill(P([[0, 0], [SW, 0], [SW, 1100], [0, 1100]]), lin(0, 0, 0, 1100, [[0, '#6a7088'], [1, '#c8b8a0']]), { dir: -3, maxR: 40, group: 'sky' });
  // the street running away: far houses and a church tower in haze
  R.fill(P([[300, 1100], [900, 1100], [900, 1500], [300, 1500]]), lin(0, 1100, 0, 1500, [[0, '#a8a098'], [1, '#6a5e54']]), { dir: 90, maxR: 20, group: 'far' });
  for (let i = 0; i < 5; i++) { const x = 320 + i * 115, h = 160 + hash(i) * 120; R.fill(P([[x, 1500], [x + 105, 1500], [x + 105, 1500 - h], [x + 52, 1500 - h - 60], [x, 1500 - h]]), ['#8a7a6a', '#9a8a76', '#7a6a5e'][i % 3], { dir: 90, maxR: 10, group: 'fh' + i }); }
  R.fill(P([[560, 1100], [640, 1100], [640, 1360], [560, 1360]]), '#6a6460', { dir: 90, maxR: 8, group: 'twr' }); R.fill(P([[545, 1100], [600, 990], [655, 1100]]), '#4a4448', { maxR: 6, group: 'spr' });
  // timber houses both sides
  for (const [x0, x1, col, g] of [[0, 330, '#c8b08a', 'hl'], [870, SW, '#b89a7a', 'hr']]) {
    R.fill(P([[x0, 1500], [x1, 1500], [x1, 700], [x0, 700]]), col, { dir: 90, maxR: 16, group: g });
    for (let k = 0; k < 3; k++) R.line(c => { const x = x0 + (x1 - x0) * (k + .5) / 3; c.moveTo(x, 1500); c.lineTo(x, 700); }, '#2a1c16', 12, { maxR: 5, group: g + 'b' + k });
    R.fill(P([[x0 - 30, 720], [(x0 + x1) / 2, 520], [x1 + 30, 720]]), '#4a3028', { maxR: 12, group: g + 'r' });
  }
  R.fill(P([[0, 1500], [SW, 1500], [SW, SH], [0, SH]]), lin(0, 1500, 0, SH, [[0, '#7a6a58'], [1, '#2e2620']]), { dir: { radial: [600, 1400] }, maxR: 30, group: 'street', type: KNIFE });
  // the hurdle (wattle frame) with a man lying on it, a loaf hung at his neck
  R.fill(P([[300, 1720], [900, 1660], [930, 1800], [330, 1870]]), lin(0, 1660, 0, 1870, [[0, '#a8804a'], [1, '#5a4024']]), { dir: { fn: () => -.1 }, maxR: 10, group: 'wattle', type: KNIFE });
  for (let k = 0; k < 6; k++) R.line(c => { c.moveTo(330 + k * 110, 1700 - k * 8); c.lineTo(345 + k * 110, 1860 - k * 8); }, '#4a3420', 9, { maxR: 3, group: 'wr' + k });
  R.fill(P([[380, 1700], [760, 1660], [770, 1720], [390, 1760]]), lin(380, 0, 770, 0, [[0, '#4a4a6a'], [1, '#2a2a40']]), { dir: -6, maxR: 10, group: 'man' });
  R.fill(E(800, 1670, 46, 40), lin(760, 0, 840, 0, SKIN), { maxR: 6, group: 'head' });
  R.fill(E(720, 1640, 50, 30), rad(710, 1630, 4, 60, [[0, '#c88a4a'], [1, '#6a3a18']]), { maxR: 5, group: 'loaf' });
  R.line(c => { c.moveTo(900, 1680); c.lineTo(1180, 1560); }, '#8a7a5a', 7, { maxR: 3, group: 'rope' });
  // onlookers
  [[120, 1580, '#7a3a2a'], [1080, 1560, '#4a5a5a'], [990, 1520, '#6a5a3a']].forEach(([x, y, c], i) => stander(R, .45, x, y, { tunic: c, g: 'on' + i, flip: x > 600, hood: i === 1, light: '#c8a080' }));
}
// ---------------- 7 · the moulding table with a hole cut in it (cross-section), a boy underneath
export function drawTable(R) {
  R.fill(P([[0, 0], [SW, 0], [SW, SH], [0, SH]]), rad(600, 900, 60, 1400, [[0, '#6a4a30'], [.5, '#2e2016'], [1, '#0e0a08']]), { dir: 2, maxR: 36, group: 'wall' });
  R.fill(P([[0, 1700], [SW, 1700], [SW, SH], [0, SH]]), lin(0, 1700, 0, SH, [[0, '#4a3624'], [1, '#140c08']]), { dir: 0, maxR: 26, group: 'floor' });
  // table top (front edge), legs, a hanging cloth front that hides the boy from the room
  R.fill(P([[80, 1060], [1120, 1060], [1120, 1140], [80, 1140]]), lin(0, 1060, 0, 1140, [[0, '#b88a54'], [1, '#5a3a20']]), { dir: 0, maxR: 8, group: 'top' });
  R.fill(P([[120, 1140], [170, 1140], [170, 1700], [120, 1700]]), '#4a2e18', { dir: 90, maxR: 6, group: 'leg1' }); R.fill(P([[1030, 1140], [1080, 1140], [1080, 1700], [1030, 1700]]), '#4a2e18', { dir: 90, maxR: 6, group: 'leg2' });
  // the dough on top, the hole under it
  R.fill(E(600, 1030, 200, 60), rad(580, 1010, 10, 220, [[0, '#f6e8cc'], [.7, '#d8c094'], [1, '#8a6a44']]), { maxR: 8, group: 'dough', detail: 1.3 });
  R.fill(RR(560, 1060, 80, 80, 4), '#120a06', { maxR: 3, group: 'hole' });
  // the boy underneath, crouching, reaching up through the hole
  R.fill(P([[470, 1690], [690, 1690], [700, 1450], [620, 1360], [500, 1380], [450, 1480]]), lin(450, 0, 700, 0, [[0, '#3a3a2a'], [1, '#6a6a4a']]), { dir: 90, maxR: 10, group: 'boy' });
  R.fill(E(560, 1320, 52, 58), lin(520, 0, 610, 0, SKIN), { maxR: 6, group: 'boyh', detail: 1.4 });
  R.fill(P([[600, 1380], [640, 1380], [620, 1150], [585, 1150]]), '#6a6a4a', { dir: 90, maxR: 5, group: 'arm' });
  R.fill(E(600, 1150, 30, 24), '#d8a070', { maxR: 4, group: 'hand' });
  // the customer standing at the table, unaware (left)
  stander(R, .95, 270, 1700, { tunic: '#7a3a2a', g: 'cust', light: '#e8a070', hood: true });
  // the baker smiling (right), white
  stander(R, .95, 930, 1700, { flip: true, tunic: '#d8d0c0', apron: '#f0ece0', g: 'bkr', light: '#ffd8a0', hair: '#e8e0d0' });
}
// ---------------- 8 · the family at the table, half-dark, one dark loaf
export function drawFamily(R) {
  R.fill(P([[0, 0], [SW, 0], [SW, SH], [0, SH]]), rad(600, 1180, 40, 1300, [[0, '#7a4e2c'], [.35, '#3a2618'], [1, '#0a0806']]), { dir: 2, maxR: 40, group: 'bg' });
  R.fill(P([[60, 1300], [1140, 1300], [1180, 1420], [20, 1420]]), lin(0, 1300, 0, 1420, [[0, '#9a6a3a'], [1, '#3a2414']]), { dir: 0, maxR: 10, group: 'table' });
  R.fill(E(600, 1265, 150, 70), rad(570, 1240, 10, 170, [[0, '#8a5a30'], [.6, '#4a2a14'], [1, '#1a0c06']]), { maxR: 8, group: 'loaf', detail: 1.3 });
  R.fill(RR(820, 1150, 26, 120, 6), '#efe2c0', { maxR: 4, group: 'candle' });
  [[260, '#5c6e48', false], [430, '#7a3a2a', false], [780, '#4a4a6a', true], [960, '#6a5a3a', true]].forEach(([x, c, f], i) => stander(R, .72 - (i % 2) * .08, x, 1300, { tunic: c, flip: f, g: 'fm' + i, light: '#e8a060', hood: i === 0 }));
}
export function drawTitle(R, txt, w, h, size, col = '#f2dca6') { R.text(txt, w / 2, h * .72, `600 ${size}px "Cormorant SC"`, col, { maxR: 3, group: 'tx' }); }

export function build(draw, w, h, scale = .5, R0 = [26, 13, 6.5, 3.2, 1.8], seed = 1, opts = {}) {
  const R = new Ref(w, h, scale); draw(R);
  const st = paintRef(R, { R: R0, T: 12, seed, ...opts });
  return { ref: R, strokes: st, w, h };
}
