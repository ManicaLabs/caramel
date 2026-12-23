// Écho de la Jungle : clairière à la cascade, branche moussue, quatre aras chanteurs, toucan et petit singe.
import { at, blush, eyes, glow, hash, hinge, mod, oval, shape, shine, TAU, wash, type Ctx } from './encre';
import { backdrop } from './pinceaux';

interface Jungle { sky: string[]; sun: string; far: string; mid: string; near: string; dark: string; lit: string; rock: string; pond: [string, string]; bark: [string, string] }
const JUNGLES: Jungle[] = [
  { sky: ['#8fd8c0', '#d3f2c4', '#f3f8cf'], sun: '255,252,200', far: '#8fcfa2', mid: '#5cae82', near: '#2f8062', dark: '#1d5c4c', lit: '#4fa371', rock: '#7fb5a4', pond: ['#6fc9c4', '#2b8585'], bark: ['#9a6a44', '#7a4f33'] },
  { sky: ['#f5b27c', '#ffd99a', '#fff0bf'], sun: '255,240,180', far: '#d9b574', mid: '#a89a58', near: '#5f7f4c', dark: '#3f5c42', lit: '#87a058', rock: '#c39a78', pond: ['#e6b98c', '#6f8a72'], bark: ['#a0643f', '#7b472e'] },
  { sky: ['#4a6fb0', '#8fb6d6', '#cfe6e0'], sun: '225,245,255', far: '#7ba8bd', mid: '#4d8399', near: '#2d5d78', dark: '#1f435c', lit: '#4b8a92', rock: '#8099b8', pond: ['#7fb4d0', '#2f5f88'], bark: ['#85664f', '#644a40'] },
];

/** Palme courbée, folioles des deux côtés. */
function frond(ctx: Ctx, x: number, y: number, len: number, rot: number, c: string, vein: string) {
  at(ctx, x, y, len / 100, len / 100, rot, () => {
    let d = 'M0,0Q50,-26 100,8';
    for (let i = 14; i > 1; i--) { const t = i / 14.5; const px = 100 * t; const py = -52 * t * (1 - t) + 8 * t * t; const l = 12 + 24 * Math.sin(t * 3); d += `L${px + 8},${py}L${px + 3 + l * 0.3},${py + l}L${px - 3},${py + 1}`; }
    d += 'L0,0Q50,-26 100,8';
    for (let i = 14; i > 1; i--) { const t = i / 14.5; const px = 100 * t; const py = -52 * t * (1 - t) + 8 * t * t; const l = 10 + 20 * Math.sin(t * 3); d += `L${px + 8},${py}L${px + 5 + l * 0.6},${py - l * 0.8}L${px - 3},${py - 1}`; }
    shape(ctx, `${d}Z`, c);
    shape(ctx, 'M0,0Q50,-26 98,7', null, 2, vein);
  });
}
/** Grande feuille fendue. */
function monstera(ctx: Ctx, x: number, y: number, k: number, rot: number, c: string, vein: string) {
  at(ctx, x, y, k, k, rot, () => {
    shape(ctx, 'M0,0C-20,-6 -40,-18 -42,-40L-26,-36L-44,-52Q-42,-66 -34,-74L-20,-60L-28,-80Q-16,-94 0,-100Q16,-94 28,-80L20,-60L34,-74Q42,-66 44,-52L26,-36L42,-40C40,-18 20,-6 0,0Z', c);
    shape(ctx, 'M0,6V-90M0,-20L-28,-34M0,-20L28,-34M0,-44L-30,-58M0,-44L30,-58M0,-66L-18,-80M0,-66L18,-80', null, 2.4, vein);
  });
}
function flower(ctx: Ctx, x: number, y: number, k: number, c: string, c2: string) {
  at(ctx, x, y, k, k, hash(x) * 2, () => {
    for (let i = 0; i < 5; i++) at(ctx, 0, 0, 1, 1, (i * TAU) / 5, () => shape(ctx, 'M0,0C-9,-5 -10,-16 -3,-18Q0,-15 3,-18C10,-16 9,-5 0,0Z', c, 1.6));
    oval(ctx, 0, 0, 4.4, 4.4, c2, 1.6);
  });
}
function bushes(ctx: Ctx, y: number, c: string, r: number, seed: number) {
  ctx.fillStyle = c;
  ctx.beginPath();
  for (let x = -20; x < 760; x += r * 0.8) { const q = r * (0.7 + hash(x + seed) * 0.6); const yy = y + hash(x + seed + 3) * r * 0.6; ctx.moveTo(x + q, yy); ctx.arc(x, yy, q, 0, TAU); }
  ctx.rect(0, y + r * 0.4, 720, 640 - y);
  ctx.fill();
}
function trunk(ctx: Ctx, x: number, w: number, c: string, lean: number) {
  shape(ctx, `M${x - w * 1.5},480Q${x - w * 0.6},420 ${x - w * 0.5 + lean * 0.4},240Q${x - w * 0.4 + lean},100 ${x - w * 0.8 + lean},-10H${x + w * 0.8 + lean}Q${x + w * 0.4 + lean},100 ${x + w * 0.5 + lean * 0.4},240Q${x + w * 0.6},420 ${x + w * 1.6},480Z`, c);
}
/** La branche en arche : elle passe juste sous les pattes des quatre aras. */
const BRANCH = 'M-30,446C50,424 96,384 150,378C214,370 224,280 292,278H428C496,280 506,370 570,378C624,384 670,424 750,446';

function paint(ctx: Ctx, j: Jungle) {
  wash(ctx, 0, 470, j.sky);
  glow(ctx, 360, 190, 360, j.sun, 0.95);
  for (const [x, w, l] of [[90, 16, 14], [205, 12, -8], [530, 13, 10], [640, 17, -14]]) trunk(ctx, x, w, j.far, l);
  bushes(ctx, 330, j.far, 44, 1);
  // falaise et cascade
  shape(ctx, 'M226,470Q218,330 252,250Q246,206 286,188Q320,164 360,172Q410,160 440,190Q478,206 470,252Q506,330 494,470Z', j.rock);
  shape(ctx, 'M252,250Q246,206 286,188Q320,164 360,172Q410,160 440,190Q478,206 470,252Q450,226 424,236Q392,214 360,226Q322,212 296,236Q270,228 252,250Z', j.mid);
  shape(ctx, 'M250,300q18,8 14,30M262,360q14,12 6,34M468,290q-16,14 -10,34M458,366q-12,10 -4,28', null, 4, 'rgba(40,80,80,0.18)');
  const f = ctx.createLinearGradient(0, 200, 0, 470);
  ['rgba(255,255,255,0.95)', 'rgba(226,250,250,0.9)', 'rgba(255,255,255,0.75)'].forEach((c, i) => f.addColorStop(i / 2, c));
  shape(ctx, 'M322,206Q360,192 398,206Q404,330 422,476H298Q316,330 322,206Z', f);
  for (const [x, w, l] of [[24, 34, 10], [168, 20, 20], [566, 22, -16], [700, 36, -14]]) trunk(ctx, x, w, j.mid, l);
  bushes(ctx, 424, j.mid, 38, 7);
  // étang
  const g = ctx.createLinearGradient(0, 446, 0, 640);
  j.pond.forEach((c, i) => g.addColorStop(i, c));
  shape(ctx, 'M0,468Q140,446 360,450T720,464V640H0Z', g);
  for (let i = 0; i < 22; i++) oval(ctx, 360 + (hash(i) - 0.5) * (120 + i * 16), 470 + i * 7.6, 14 + hash(i + 3) * 26, 2.2, 'rgba(255,255,255,0.3)');
  glow(ctx, 360, 458, 130, '255,255,255', 0.75);
  for (const [x, y, r, fl] of [[120, 520, 34, 1], [196, 556, 26, 0], [560, 530, 32, 1], [624, 572, 28, 0], [470, 594, 30, 1], [300, 602, 24, 0]]) {
    shape(ctx, `M${x},${y}L${x + r},${y - r * 0.12}A${r},${r * 0.4} 0 1 1 ${x + r * 0.7},${y - r * 0.29}Z`, j.lit, 2.2, j.dark);
    shape(ctx, `M${x - 3},${y}L${x - r * 0.8},${y - r * 0.08}M${x - 2},${y + 2}L${x - r * 0.4},${y + r * 0.28}M${x},${y + 2}L${x + r * 0.3},${y + r * 0.3}`, null, 1.6, j.near);
    if (fl) for (const a of [-0.9, -0.45, 0.9, 0.45, 0]) at(ctx, x - 6, y - 3, 1, 1, a, () => shape(ctx, 'M0,0Q-7,-9 0,-18Q7,-9 0,0Z', a ? '#ffb7d0' : '#ffe1ec', 1.6));
  }
  // rayons de soleil
  for (const [x, w, a] of [[90, 60, 0.13], [250, 40, 0.1], [470, 70, 0.12]]) shape(ctx, `M${x},0H${x + w}L${x + w + 190},470H${x + 90}Z`, `rgba(${j.sun},${a})`);
  // berges et grandes feuilles du premier plan
  for (const s of [-1, 1]) at(ctx, s < 0 ? 0 : 720, 0, -s, 1, 0, () => {
    shape(ctx, 'M0,470Q70,470 96,520Q120,580 90,640H0Z', j.near);
    for (const [x, y, k, r, d] of [[24, 560, 0.9, 0.2, 1], [64, 600, 0.8, 0.7, 0], [18, 640, 1, 0.9, 0], [104, 648, 0.7, 0.4, 1]]) monstera(ctx, x, y, k, r, d ? j.near : j.lit, j.dark);
    for (const [x, y, l, r] of [[-20, 250, 150, 0.32], [-20, 216, 140, -0.16], [-14, 490, 130, -0.5]]) frond(ctx, x, y, l, r, j.near, j.dark);
    flower(ctx, 40, 500, 0.95, '#ff7f9e', '#ffe27a');
    flower(ctx, 86, 548, 0.7, '#ffb054', '#fff0a8');
  });
  // voûte de feuilles, et la liane où se balance le singe
  for (let i = 0; i < 15; i++) monstera(ctx, i * 52 - 6, -18, 0.62 + hash(i) * 0.2, Math.PI + (hash(i + 5) - 0.5) * 0.7, i % 2 ? j.near : j.dark, j.lit);
  shape(ctx, 'M-10,34Q170,56 360,46T730,36', null, 8, j.dark);
  shape(ctx, 'M-10,33Q170,55 360,45T730,35', null, 4.4, j.lit);
  for (let i = 0; i < 12; i++) at(ctx, 30 + i * 60, 47 - Math.abs(i - 5) * 1.6, 0.8, 0.8, (hash(i) - 0.5) * 1.2, () => shape(ctx, 'M0,0Q-9,8 0,19Q9,8 0,0Z', i % 2 ? j.lit : j.near, 1.8, j.dark));
  // branche moussue
  shape(ctx, BRANCH, null, 27);
  shape(ctx, BRANCH, null, 22, j.bark[0]);
  at(ctx, 0, 6, 1, 1, 0, () => shape(ctx, BRANCH, null, 8, j.bark[1]));
  shape(ctx, 'M30,424q24,-10 40,-22M190,352q12,-14 20,-32M318,280h30M384,284h34M510,320q8,20 20,34M600,392q22,10 40,24', null, 2.2, '#5a3622');
  at(ctx, 0, -9, 1, 1, 0, () => { ctx.setLineDash([0, 8, 0, 9, 0, 7, 0, 38, 0, 9, 0, 52]); shape(ctx, BRANCH, null, 11, '#6fb64e'); at(ctx, 0, -2, 1, 1, 0, () => shape(ctx, BRANCH, null, 7, '#9bdc68')); ctx.setLineDash([]); });
  for (const [x, y, r] of [[60, 412, -0.6], [214, 326, 0.7], [360, 292, 3], [506, 326, -0.7], [660, 412, 0.6], [240, 300, -0.8], [480, 300, 0.8]]) for (const q of [-0.5, 0.4]) at(ctx, x, y, 1, 1, r + q, () => { shape(ctx, 'M0,0C-12,-6 -11,-20 0,-27C11,-20 12,-6 0,0Z', '#6fbf58', 2.3); shape(ctx, 'M0,-3V-20', null, 1.4, '#3f8f45'); });
  flower(ctx, 98, 398, 0.8, '#ff8fb0', '#ffe27a');
  flower(ctx, 622, 398, 0.8, '#ff8fb0', '#ffe27a');
}

export function drawJungle(ctx: Ctx, level: number, time: number) {
  const i = Math.floor((level - 1) / 2) % 3;
  backdrop(ctx, `perroquet${i}`, (c) => paint(c, JUNGLES[i]));
  // l'eau tombe derrière la branche
  ctx.beginPath();
  for (let k = 0; k < 12; k++) {
    const u = mod(time * (0.5 + hash(k) * 0.25) + k / 12, 1);
    const x = 360 + (hash(k + 4) - 0.5) * 66 * (1 + u * 0.5);
    const y = 300 + u * 132;
    ctx.moveTo(x, y); ctx.lineTo(x, y + 14 + hash(k) * 16);
  }
  ctx.strokeStyle = 'rgba(140,215,225,0.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
  for (let k = 0; k < 5; k++) { const u = mod(time * 0.35 + k / 5, 1); oval(ctx, 360, 470 + u * 60, 40 + u * 130, 6 + u * 16, null, 2.4, 0, `rgba(255,255,255,${0.5 * (1 - u)})`); }
  // feuilles qui tombent et papillons
  for (let k = 0; k < 6; k++) {
    const y = mod(hash(k) * 700 + time * (18 + k * 3), 700) - 30;
    at(ctx, hash(k + 8) * 700 + Math.sin(time + k) * 26, y, 0.55, 0.55, Math.sin(time * 1.4 + k) * 1.2, () => shape(ctx, 'M0,10C-9,4 -8,-7 0,-13C8,-7 9,4 0,10Z', k % 2 ? '#b8dc6a' : '#ffd36b'));
  }
  for (let k = 0; k < 2; k++) {
    const x = 360 + Math.sin(time * 0.5 + k * 3) * 250;
    const y = 190 + k * 210 + Math.sin(time * 1.3 + k) * 26;
    const f = 0.25 + Math.abs(Math.sin(time * 9 + k)) * 0.75;
    for (const s of [-1, 1]) at(ctx, x, y, s * f, 1, 0.2 * s, () => shape(ctx, 'M0,0C4,-13 15,-12 13,-3C12,2 5,3 0,2C6,3 9,9 4,11C1,11 0,6 0,0Z', k ? '#ffa2c2' : '#8fd0ff', 1.6));
  }
}

// ---------- les aras ----------
/** [plumage, ombre, aile, bout d'aile, ventre] : chacun garde la couleur de sa touche. */
const COATS: ReadonlyArray<readonly [string, string, string, string, string]> = [
  ['#f0504a', '#cf3a3c', '#d93b3f', '#ffc93d', '#ffb08f'],
  ['#ffd640', '#eab326', '#f2b22c', '#ff8f4a', '#fff2ae'],
  ['#46b2f4', '#2f90d6', '#2b86d2', '#ffd84a', '#c4ebff'],
  ['#45c667', '#2ea651', '#2a9f56', '#ff7f6a', '#cdf3a6'],
];
const BODY = 'M30.6,54.4C29.4,43.6 35.8,34.6 45.4,33.8C54.4,33 60,39.8 59.4,49C58.8,59.4 52.6,67 43.6,67.4C36.4,67.8 31.4,62 30.6,54.4Z';
const WING = 'M-1.6,-1.2C4,-1.8 9,2.6 9.6,9.6C10,14 8.4,18.4 5.6,21.6C4.6,19.8 3.2,19.4 2,20.2C1.8,18.4 .8,17.4 -.6,17.6C-1.6,12.6 -2.4,5.6 -1.6,-1.2Z';
const TIP = 'M-1,9.4C1.6,10.4 5,10.2 9.4,8.6C9.6,12.4 8.4,16.4 5.6,21.6C4.6,19.8 3.2,19.4 2,20.2C1.8,18.4 .8,17.4 -.6,17.6Z';
const FEET = 'M41.6,64V71M41.6,71L46,74M41.6,71L38,74M49.6,63V71M49.6,71L54,74M49.6,71L46.4,74';

export function drawMacaw(ctx: Ctx, x: number, y: number, i: number, lit: boolean, time: number, hint: string) {
  const [c, c2, w, tip, belly] = COATS[i];
  const t = time + i * 1.37;
  const face = i < 2 ? 1 : -1;
  const sing = lit ? Math.abs(Math.sin(time * 15)) : 0;
  const breath = Math.sin(t * 2.6);
  const k = 1.34 * (lit ? 1.14 : 1);
  if (lit) {
    const rgb = ['255,150,140', '255,240,140', '170,225,255', '170,250,170'][i];
    glow(ctx, x, y - 4, 92, '255,255,235', 0.95);
    oval(ctx, x, y - 4, 58 + sing * 4, 58 + sing * 4, `rgba(${rgb},0.45)`, 3, 0, 'rgba(255,255,255,0.85)');
  }
  // pattes posées sur la branche, à 38 sous le centre
  at(ctx, x, y + 40, face * k, k * (1 + breath * 0.012 + sing * 0.035), 0, () => {
    ctx.translate(-46, -74);
    hinge(ctx, 35, 62, -0.62 + Math.sin(t * 1.7) * 0.05 - sing * 0.12, () => {
      shape(ctx, 'M33.2,60.8C27,63.6 19.6,67.4 12.6,71.8C11.8,72.4 12.2,73.4 13.2,73.2C20.6,71.4 27.6,68.4 34.4,64.8Z', tip, 2.2);
      shape(ctx, 'M32.8,58.6C26.2,60 18.6,62.4 11.6,65.6C10.8,66 11,67.2 12,67.2C19.6,66.6 27,65 34.2,62.4Z', c2, 2.2);
    });
    shape(ctx, FEET, null, 4.6);
    shape(ctx, FEET, null, 2.2, '#9a96a8');
    const flap = lit ? 1.5 + Math.sin(time * 22) * 0.45 : Math.max(0, Math.sin(t * 0.7) - 0.93) * 8;
    at(ctx, 56, 41.4, 0.95, 0.95, -0.17 - flap, () => { shape(ctx, WING, c2, 2.3); shape(ctx, TIP, tip); });
    shape(ctx, BODY, c);
    shape(ctx, 'M31.6,58.8C33.6,64.4 38,67.4 43.6,67.4C39.4,66 35.6,62.6 34,57.6Z', c2);
    shape(ctx, 'M47.8,64.8C53.6,62 57.6,56 58.6,48.6C59,44.4 58,40.6 55.4,38.2C53.4,44 49.4,50.4 47,56.6C45.8,59.6 46.2,62.8 47.8,64.8Z', belly);
    shape(ctx, BODY, null, 2.3);
    at(ctx, 34.4, 41, -1.1, 1.1, 0.17 + flap, () => { shape(ctx, WING, w); shape(ctx, TIP, tip); shape(ctx, 'M-1.2,1C2,.6 5.2,2.4 6.4,5.2C3.6,5.6 1,5 -1,4Z', belly); shape(ctx, 'M-1,9.4C1.6,10.4 5,10.2 9.4,8.6', null, 1.2, c2); shape(ctx, WING, null, 2.3); });
    hinge(ctx, 52, 38, lit ? -0.2 - sing * 0.06 : Math.sin(t * 1.3) * 0.05, () => {
      for (const [a, l] of [[-0.75, 0.86], [-0.3, 1.05], [0.15, 0.9]]) at(ctx, 52, 17.4, l, l * (1 + sing * 0.2), a - sing * 0.15, () => shape(ctx, 'M-3,2C-5,-5 -3,-10 0,-12.6C3,-10 5,-5 3,2Z', a === -0.3 ? tip : c, 2.1));
      oval(ctx, 54.6, 27.6, 13.4, 13, c, 2.4);
      shape(ctx, 'M42.6,31C44.6,37.6 49.8,40.4 55,40.2C50.4,38.6 46.4,35.4 44.8,29.6Z', c2);
      oval(ctx, 52.4, 27.4, 5.6, 6, '#fffaf0');
      oval(ctx, 63.6, 25.6, 3.8, 4.8, '#fffaf0');
      shine(ctx, 47.2, 19.6, 3.2, 1.5, -40);
      hinge(ctx, 59.6, 34, sing * 0.5, () => shape(ctx, 'M59,33.8L66.4,35.2C67.6,36.8 67,39.2 64.8,40C62.2,40.8 59.6,38.6 59,33.8Z', lit ? '#c2453e' : '#4a3a34', 1.8));
      hinge(ctx, 58, 31, -sing * 0.18, () => {
        shape(ctx, 'M57.4,31.2C57.4,28.8 59.4,27.4 62,27.4C67,27.4 70.6,30.6 70.8,35C70.8,37.6 69.8,39.6 68,40.4C68.2,38.4 67.6,36.4 66,35.6L58.6,34.2C57.8,33.4 57.4,32.4 57.4,31.2Z', '#f8ecd2', 1.8);
        shine(ctx, 64.6, 29.6, 2.2, 0.8, 15, 0.8);
      });
      blush(ctx, 48.4, 33.4, 0.9);
      eyes(ctx, [[52.8, 26.8, 1.08], [63.2, 25.2, 0.88]], lit ? 'happy' : 'open', t);
    });
  });
  // sa touche, sur une petite médaille de bois
  at(ctx, x, y + 63, 1, 1, Math.sin(t * 1.5) * 0.05, () => {
    oval(ctx, 0, 0, 13, 13, '#7a4f33', 2.4);
    oval(ctx, 0, -0.6, 10, 10, c, 1.4);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#4a2c1a'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.font = '700 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeText(hint, 0, 0); ctx.fillText(hint, 0, 0);
    ctx.textBaseline = 'alphabetic';
  });
}

/** Toucan souffleur : il vole sur place et montre l'oiseau suivant. */
export function drawToucan(ctx: Ctx, x: number, y: number, time: number, ready: boolean, helping: boolean) {
  const beat = Math.sin(time * (ready ? 13 : 8));
  if (ready) glow(ctx, x, y - 8, 46, '255,232,120', 0.75);
  at(ctx, x, y - 6 + Math.sin(time * 3.8) * 3 - beat * 1.4, 0.82, 0.82, helping ? 0.16 : 0, () => {
    const wing = (s: number, c: string) => at(ctx, s > 0 ? 7 : -7, -4, s, 1, -0.35 - beat * 0.65, () => {
      shape(ctx, 'M-2,-4C7,-11 20,-10 31,-3C28,-1.6 27,.6 27,3.4C23.6,2.4 21,3.6 20,7C16.6,5.4 14,6.6 12.4,9.6C7,9 1,8 -2,5Z', c, 2.4);
      shape(ctx, 'M3,-3C9,-6.6 16,-6 22,-3', null, 1.6, '#6c7899');
    });
    shape(ctx, 'M-9,10L-20,24L-12,23L-9,29L-1,15Z', '#e8574f', 2.2);
    wing(1, '#333c57');
    shape(ctx, 'M-15,2C-15,-12 -6,-19 3,-18C13,-17 16,-6 14,4C12,14 4,19 -4,18C-11,17 -15,11 -15,2Z', '#434e6e', 2.4);
    shape(ctx, 'M4,-15C12,-13 15,-5 13.4,3C11,10 3,10 1,3C-1,-4 0,-11 4,-15Z', '#fff3c9');
    shape(ctx, 'M2.6,6.4Q7.6,10 12.4,6', null, 2.6, '#ffb74a');
    wing(-1, '#434e6e');
    oval(ctx, 3, -17, 12.4, 11.6, '#434e6e', 2.4);
    oval(ctx, 6.4, -17, 7, 7.6, '#fffaf0');
    shape(ctx, 'M11,-23C22,-30 38,-25 39,-11C39,-8 37,-7 35.6,-8.6C30,-13.6 20,-12 12,-13C9,-15 9,-21 11,-23Z', '#ffa63d', 2.3);
    shape(ctx, 'M29,-24.6C36,-22 39,-16 39,-11C39,-8 37,-7 35.6,-8.6C33.6,-10.4 31,-11.4 28.4,-12Q31,-18 29,-24.6Z', '#e8574f');
    shape(ctx, 'M12,-17.6Q22,-18.6 29,-16', null, 1.5);
    shine(ctx, 20, -23.4, 4.6, 1.5, -4, 0.7);
    eyes(ctx, [[5.4, -18, 1.02]], helping ? 'happy' : 'open', time);
    blush(ctx, 2.4, -11.6, 0.8);
    shine(ctx, -3.4, -24, 2.8, 1.2, -35);
  });
}

/** Singe farceur, pendu à la liane ; vx : sens de sa balade. */
export function drawMonkey(ctx: Ctx, x: number, y: number, time: number) {
  const sw = Math.sin(time * 4.5) * 0.16;
  const left = Math.cos(time * 1.1) < 0;
  hinge(ctx, x, 46, sw, () => at(ctx, x, y + 8, left ? -0.92 : 0.92, 0.92, 0, () => {
    const arm = (d: string) => { shape(ctx, d, null, 8.4); shape(ctx, d, null, 4.8, '#a5653a'); };
    shape(ctx, 'M-9,16C-26,20 -30,4 -20,0C-14,-1 -13,7 -18,7', null, 6.6);
    shape(ctx, 'M-9,16C-26,20 -30,4 -20,0C-14,-1 -13,7 -18,7', null, 3.2, '#a5653a');
    arm('M-7,3Q-20,-10 -12,-30');
    arm(`M7,3Q${20 + sw * 14},-8 ${12 + sw * 18},-29`);
    arm(`M-5,18Q-10,26 ${-5 - sw * 20},31`);
    arm(`M5,18Q11,25 ${8 - sw * 20},30`);
    oval(ctx, 0, 11, 11, 12, '#a5653a', 2.4);
    oval(ctx, 1, 13, 6.6, 8, '#f3cfa0');
    for (const s of [-1, 1]) { oval(ctx, s * 13.4, -7, 5.4, 5.8, '#a5653a', 2.3); oval(ctx, s * 13.4, -6.6, 2.8, 3.2, '#f0a99a'); }
    oval(ctx, 0, -8, 13.4, 12, '#a5653a', 2.4);
    shape(ctx, 'M0,-13C4,-18 11,-15 10.6,-8.6C13,-3 8,2.6 0,2.6C-8,2.6 -13,-3 -10.6,-8.6C-11,-15 -4,-18 0,-13Z', '#f8dcb4');
    shape(ctx, 'M-4,-19Q-3,-26 1,-25Q-1,-22 3,-24Q5,-21 4,-19Z', '#a5653a', 2);
    eyes(ctx, [[-4.4, -8.4, 0.92], [4.8, -8.4, 0.92]], sw > 0.12 ? 'happy' : 'open', time);
    oval(ctx, 0.2, -4, 1.6, 1.1, '#5c3620');
    shape(ctx, 'M-4,-1.6Q0,2.6 4.4,-1.6Q0,0 -4,-1.6Z', '#a8443c', 1.4);
    blush(ctx, -8.4, -3.4, 0.7);
    blush(ctx, 8.6, -3.4, 0.7);
  }));
}
export function drawCoconut(ctx: Ctx, x: number, y: number) {
  at(ctx, x, y, 1, 1, y * 0.03, () => {
    oval(ctx, 0, 0, 13, 13, '#a06a40', 2.5);
    shape(ctx, 'M-12,3C-8,11 6,14 11.6,5C11,11 5,13 0,13C-6,13 -11,9 -12,3Z', '#7d4d2c');
    shape(ctx, 'M-9,-3q3,-1 5,1M3,8q3,0 5,-3M-6,6q2,0 4,2M6,-6q3,1 4,4', null, 1.5, '#7d4d2c');
    for (const [a, b] of [[-3, -5], [3, -5], [0, -0.6]]) oval(ctx, a, b, 1.8, 2, '#4a2c1a');
    shine(ctx, -6.4, -7, 2.8, 1.4, -40, 0.6);
  });
}
