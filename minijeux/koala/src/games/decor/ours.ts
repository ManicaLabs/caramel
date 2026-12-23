// Torrent des Saumons : la cascade d'automne que l'hiver recouvre peu à peu, l'ours et son ourson.
import {
  INK, TAU, at, backdrop, blinking, blush, clamp, crown, eye, glow, halo, hash, laugh, layer, mod, oval, shape, shine, stamp, turn, vertical, type Ctx, type Mood,
} from './pinceaux';

interface Look { sky: string[]; sun: string; glow: string; hills: [string, string]; pine: [string, string]; leaf: string[]; water: string[]; pool: string[]; rock: [string, string, string]; moss: string }
const LOOKS: Look[] = [
  { sky: ['#8fd3f2', '#d9f2f4', '#fdf0cf'], sun: '#fff6d0', glow: '255,244,200', hills: ['#a9c6d6', '#8fb3bd'], pine: ['#6fa08c', '#558872'], leaf: ['#f0a04a', '#e8c25a', '#d97a4a'], water: ['#b5e6f2', '#7cc9e4', '#56b0d6'], pool: ['#4aa6d0', '#2f7fb4'], rock: ['#a3988f', '#857a74', '#c2b8ad'], moss: '#8fb35e' },
  { sky: ['#f59a7e', '#fdc48f', '#ffeab8'], sun: '#fff2c0', glow: '255,228,150', hills: ['#c795a4', '#a97e98'], pine: ['#8d7488', '#735f7a'], leaf: ['#ee8a4a', '#f2b84e', '#cf6450'], water: ['#fbd9cc', '#c3b5dc', '#8f9fd2'], pool: ['#7c8fc8', '#5a6cae'], rock: ['#a48c94', '#84707e', '#c9b0b2'], moss: '#a8a45a' },
  { sky: ['#41559c', '#7b8fcc', '#c9c6e8'], sun: '#fdf9e4', glow: '240,240,255', hills: ['#6c80b4', '#566a9e'], pine: ['#4c6a8c', '#3d5778'], leaf: ['#b87a7a', '#c49a72', '#96648a'], water: ['#b4cdf0', '#7ea4d8', '#5a83c2'], pool: ['#4c74b4', '#36569a'], rock: ['#8088a4', '#666e8c', '#a2aac4'], moss: '#6c9488' },
];
const look = (level: number) => (Math.max(1, level) - 1) % LOOKS.length;
const LEDGES = [212, 318, 424];

function pine(ctx: Ctx, x: number, y: number, k: number, c: string) {
  at(ctx, x, y, k, k, 0, () => shape(ctx, 'M-3,0V-10H-20Q-10,-20 -7,-27H-15Q-6,-37 -4,-44H-10Q-2,-54 0,-64Q2,-54 10,-44H4Q6,-37 15,-27H7Q10,-20 20,-10H3V0Z', c));
}
function tree(ctx: Ctx, x: number, y: number, k: number, c: string, trunk: string) {
  at(ctx, x, y, k, k, 0, () => {
    shape(ctx, 'M-5,2Q-2,-22 -6,-40H6Q3,-20 6,2Z', trunk);
    for (const [dx, dy, r] of [[-17, -46, 18], [17, -46, 18], [0, -64, 22], [0, -44, 18]]) oval(ctx, dx, dy, r, r, c);
    for (const [dx, dy, r] of [[-15, -53, 8], [2, -73, 10], [16, -54, 7]]) oval(ctx, dx, dy, r, r * 0.8, 'rgba(255,255,255,0.18)');
  });
}
function crag(ctx: Ctx, x: number, y: number, w: number, h: number, p: Look, seed: number) {
  at(ctx, x, y, w / 40, h / 60, 0, () => {
    shape(ctx, 'M6,30Q2,2 14,-4Q27,-6 31,10Q34,24 30,30Q18,36 6,30Z', p.rock[1]);
    shape(ctx, 'M-31,31Q-37,14 -26,6Q-22,-16 -6,-22Q9,-25 15,-8Q22,8 18,30Q-6,38 -31,31Z', p.rock[0]);
    shape(ctx, 'M2,-22Q12,-18 15,-8Q22,8 18,30Q10,34 2,34Q12,10 2,-22Z', p.rock[1]);
    shape(ctx, 'M-26,16Q-22,10 -15,12M-14,-2Q-8,-6 -3,-2', null, 2.4, p.rock[2]);
    shape(ctx, 'M-22,-3Q-18,-18 -6,-23Q9,-26 15,-9Q10,-13 5,-8Q0,-14 -6,-7Q-13,-12 -22,-3ZM11,1Q16,-6 23,-4Q30,0 31,9Q25,3 21,7Q16,1 11,1Z', p.moss);
  });
  if (seed % 2) tree(ctx, x - w * 0.12, y - h * 0.32, 0.62, p.leaf[seed % 3], '#8a6048');
  else for (const d of [-7, 0, 7]) at(ctx, x - w * 0.12 + d, y - h * 0.32, 0.9, 0.9, d * 0.06, () => shape(ctx, 'M-3,4Q-5,-10 0,-20Q5,-10 3,4Z', p.moss));
}
function paint(ctx: Ctx, p: Look, n: number) {
  ctx.fillStyle = vertical(ctx, 0, 150, p.sky);
  ctx.fillRect(0, 0, 726, 646);
  glow(ctx, 452, 44, 120, p.glow, 0.95);
  oval(ctx, 452, 44, 21, 21, p.sun);
  if (n === 2) for (let i = 0; i < 26; i++) oval(ctx, hash(i) * 720, hash(i + 40) * 70, 1.1, 1.1, 'rgba(255,255,255,0.85)');
  shape(ctx, 'M-10,150L70,40Q82,26 94,42L150,104L206,34Q220,18 234,36L312,122L380,64Q392,54 404,66L470,120L560,30Q574,16 588,32L730,150Z', p.hills[0]);
  shape(ctx, 'M193,50L206,34Q220,18 234,36L250,54L237,50L226,61L214,49ZM543,47L560,30Q574,16 588,32L604,48L589,46L575,60L560,46Z', '#fff');
  shape(ctx, 'M-10,130Q90,70 190,108Q320,62 420,106Q540,64 730,116V170H-10Z', p.hills[1]);
  for (let i = 0; i < 30; i++) pine(ctx, i * 25 + hash(i) * 10, 128 + hash(i + 7) * 8, 0.62 + hash(i + 3) * 0.3, p.pine[0]);
  for (let i = 0; i < 22; i++) if (hash(i + 60) > 0.45) pine(ctx, i * 34 + 8, 136, 0.8 + hash(i + 13) * 0.24, p.pine[1]); else tree(ctx, i * 34 + 8, 134, 0.5, p.leaf[i % 3], p.pine[1]);
  // la cascade, en quatre marches
  ctx.fillStyle = vertical(ctx, 118, 520, p.water);
  ctx.beginPath(); ctx.moveTo(60, 646); ctx.lineTo(74, 126);
  for (let x = 74; x <= 650; x += 24) ctx.quadraticCurveTo(x + 12, 116, x + 24, 124);
  ctx.lineTo(670, 646); ctx.fill();
  [126, ...LEDGES].forEach((y, i) => {
    const h = [86, 106, 106, 84][i];
    for (let j = 0; j < 26; j++) {
      const x = 78 + j * 22 + hash(j + i * 31) * 14;
      ctx.fillStyle = vertical(ctx, y, y + h, j % 3 ? ['rgba(255,255,255,0.42)', 'rgba(255,255,255,0.04)'] : ['rgba(40,110,170,0.05)', 'rgba(40,110,170,0.2)']);
      const w = 5 + hash(j + i * 17) * 9;
      ctx.beginPath(); ctx.roundRect(x, y, w, h * (0.55 + hash(j + i * 7) * 0.43), w / 2); ctx.fill();
    }
  });
  LEDGES.forEach((y, i) => {
    ctx.fillStyle = vertical(ctx, y - 4, y + 62, ['rgba(40,90,150,0.24)', 'rgba(40,90,150,0)']);
    ctx.fillRect(66, y + 3, 594, 60);
    for (let x = 80; x < 654; x += 15) oval(ctx, x, y + Math.sin(x * 0.05 + i) * 4, 12, 4 + hash(x + i) * 3, 'rgba(255,255,255,0.62)');
  });
  // éperons moussus entre les trois couloirs
  [[270, 194, 38, 50], [450, 188, 40, 54], [266, 300, 42, 54], [455, 298, 44, 58], [272, 404, 46, 58], [450, 402, 46, 60]].forEach(([x, y, w, h], i) => {
    crag(ctx, x, y, w, h, p, i);
    for (const d of [-24, -8, 8, 24]) oval(ctx, x + d, y + h * 0.54, 12, 5, 'rgba(255,255,255,0.7)');
  });
  // rives
  for (const side of [0, 1]) at(ctx, side ? 720 : 0, 0, side ? -1 : 1, 1, 0, () => {
    shape(ctx, 'M-10,110Q50,108 78,136Q96,176 78,222Q104,268 82,330Q106,382 84,446Q100,496 76,530Q60,560 66,650H-10Z', p.rock[1]);
    shape(ctx, 'M-10,110Q46,110 66,140Q78,180 60,222Q84,272 62,330Q86,386 64,446Q76,496 54,530Q42,570 48,650H-10Z', p.rock[0]);
    for (const [y, w] of [[140, 84], [226, 80], [336, 86], [450, 86]]) shape(ctx, `M-10,${y - 12}Q${w * 0.6},${y - 18} ${w},${y}Q${w * 0.8},${y + 10} ${w * 0.62},${y + 3}Q${w * 0.4},${y + 14} ${w * 0.2},${y + 4}Q8,${y + 12} -10,${y + 6}Z`, p.moss);
    tree(ctx, 30, 136, 1.05, p.leaf[side], '#8a6048'); tree(ctx, 44, 334, 0.9, p.leaf[1 + side], '#8a6048'); pine(ctx, 20, 226, 1.2, p.pine[1]); pine(ctx, 22, 450, 1.3, p.pine[1]);
  });
  ctx.fillStyle = vertical(ctx, 504, 640, p.pool);
  ctx.beginPath(); ctx.moveTo(-6, 510);
  for (let x = -6; x < 726; x += 40) ctx.quadraticCurveTo(x + 20, 500, x + 40, 510);
  ctx.lineTo(726, 646); ctx.lineTo(-6, 646); ctx.fill();
  for (let x = 0; x < 726; x += 19) oval(ctx, x, 508 + Math.sin(x) * 3, 15, 6, 'rgba(255,255,255,0.6)');
  ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath();
  for (let i = 0; i < 22; i++) { const x = hash(i + 70) * 700, y = 534 + hash(i + 90) * 100; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y - 5, x + 30, y); }
  ctx.stroke();
  for (const [x, y, f] of [[130, 566, 1], [350, 590, -1], [560, 560, 1], [600, 584, 1]]) at(ctx, x, y, f, 1, 0.1, () => shape(ctx, 'M20,0Q8,-8 -8,-2L-18,-8Q-15,0 -18,7L-8,2Q8,8 20,0Z', 'rgba(20,60,120,0.2)'));
  for (const [x, y, w] of [[60, 606, 74], [250, 622, 52], [470, 616, 60], [668, 602, 78]]) { oval(ctx, x, y + 7, w, 17, 'rgba(255,255,255,0.22)'); oval(ctx, x, y, w * 0.86, 18, p.rock[1]); oval(ctx, x - 5, y - 4, w * 0.7, 11, p.rock[0]); }
}
/** Neige déposée : apparaît avec la jauge d'hiver. */
function paintSnow(ctx: Ctx) {
  for (let i = 0; i < 30; i++) { const x = i * 25 + hash(i) * 10; at(ctx, x, 128 + hash(i + 7) * 8, 0.62 + hash(i + 3) * 0.3, 0.62 + hash(i + 3) * 0.3, 0, () => shape(ctx, 'M0,-64Q2,-54 8,-46Q3,-50 0,-46Q-3,-50 -8,-46Q-2,-54 0,-64ZM-14,-28L-6,-36L0,-32L6,-36L14,-28Q6,-31 0,-27Q-6,-31 -14,-28Z', '#fff')); }
  for (const [x, y, w] of [[266, 176, 13], [446, 169, 13], [262, 281, 14], [451, 278, 15], [267, 384, 16], [445, 381, 16]]) { oval(ctx, x, y, w, 5, '#fff'); oval(ctx, x - 5, y - 3, w * 0.5, 4.4, '#fff'); }
  for (const s of [1, -1]) for (const [y, w] of [[134, 76], [220, 72], [330, 78], [444, 78]]) oval(ctx, s > 0 ? 6 : 714, y, w, 9, '#fff');
  for (const [x, y, w] of [[60, 596, 50], [250, 613, 32], [470, 607, 40], [668, 592, 52]]) oval(ctx, x, y, w, 6.4, '#fff');
}

export function drawTorrent(ctx: Ctx, level: number, time: number, winter: number) {
  const n = look(level);
  backdrop(ctx, `torrent${n}`, (c) => paint(c, LOOKS[n], n));
  // filets d'eau qui dévalent
  ctx.lineCap = 'round';
  for (const [w, c, k] of [[7, 'rgba(255,255,255,0.26)', 0], [3.6, 'rgba(255,255,255,0.5)', 50]] as const) {
    ctx.lineWidth = w; ctx.strokeStyle = c;
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const top = [130, 218, 324, 430][i % 4], end = [206, 312, 418, 502][i % 4];
      const x = 180 + (i % 3) * 180 + (hash(i + k) - 0.5) * 112;
      const y = top + ((hash(i + k + 9) + time * 1.5) % 1.3) * (end - top) - 14;
      const a = Math.max(top, y), z = Math.min(end, y + 34);
      if (z > a) { ctx.moveTo(x, a); ctx.lineTo(x, z); }
    }
    ctx.stroke();
  }
  // écume au pied des marches
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  for (let i = 0; i < 30; i++) {
    const y = i < 18 ? LEDGES[i % 3] : 508;
    const x = i < 18 ? [124, 160, 204, 330, 370, 392, 506, 548, 600][Math.floor(i / 3) + (i % 3 ? 3 : 0)] : 20 + (i - 18) * 62;
    const r = 5 + Math.sin(time * 5 + i * 1.9) * 2.4;
    ctx.moveTo(x + r, y); ctx.arc(x, y + Math.sin(time * 4 + i) * 2, r, 0, TAU);
  }
  ctx.fill();
  if (winter > 12) { ctx.globalAlpha = clamp((winter - 12) / 45, 0, 0.95); layer(ctx, 'neige', 721, 641, 0, 0, paintSnow); ctx.globalAlpha = 1; }
  // feuilles mortes, puis flocons
  const flakes = Math.floor(clamp(winter / 3, 0, 26));
  for (let i = 0; i < 8 - Math.floor(flakes / 4); i++) {
    const y = mod(i * 93 + time * 34, 560) - 20;
    stamp(ctx, `feuille${i % 3}`, 9, mod(i * 131 + Math.sin(time + i) * 40 + time * 9, 720), y, time * 1.3 + i, 1, Math.cos(time * 2 + i) * 0.7 + 0.3, (c) => shape(c, 'M-7,2Q-4,-6 7,-5Q5,5 -4,4L-8,6Z', LOOKS[0].leaf[i % 3]));
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  for (let i = 0; i < flakes; i++) { const x = mod(i * 83 + Math.sin(time * 0.8 + i) * 26, 720); const y = mod(i * 61 + time * (38 + (i % 4) * 9), 660) - 10; const r = 1.8 + (i % 3) * 0.8; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
  ctx.fill();
}

export function drawRock(ctx: Ctx, x: number, level: number, time: number, hot: boolean, winter: number) {
  const p = LOOKS[look(level)];
  const w = Math.sin(time * 3 + x) * 2;
  oval(ctx, x, 519, 55 + w, 13, 'rgba(255,255,255,0.4)');
  oval(ctx, x, 518, 49 - w, 10, 'rgba(255,255,255,0.75)');
  if (hot) halo(ctx, x, 498, 78, '255,214,80', 0.75);
  at(ctx, x, 495, 1, 1, 0, () => {
    shape(ctx, 'M-43,-3C-48,12 -45,22 -38,25Q0,34 38,25C45,22 48,12 43,-3Z', p.rock[1], 2.8);
    shape(ctx, 'M-38,8Q-42,20 -34,22Q-16,27 -6,27Q-20,18 -20,9Z', 'rgba(255,255,255,0.16)');
  });
  oval(ctx, x, 492, 43, 19, p.rock[2], 2.8);
  if (hot) { ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(x, 492, 40, 16.4, 0, 0, TAU); ctx.stroke(); }
  oval(ctx, x + 3, 494, 33, 12.6, p.rock[0]);
  at(ctx, x, 495, 1, 1, 0, () => {
    shape(ctx, 'M-42,-6Q-36,-20 -14,-21Q-20,-14 -26,-13Q-26,-6 -34,-5Q-37,4 -42,-6Z', p.moss);
    shape(ctx, 'M41,-4Q36,-14 24,-17Q24,-9 31,-8Q33,1 41,-4Z', p.moss);
  });
  if (winter > 40) { ctx.globalAlpha = clamp((winter - 40) / 30, 0, 0.9); oval(ctx, x - 22, 482, 15, 5, '#fff'); oval(ctx, x + 25, 484, 12, 4, '#fff'); ctx.globalAlpha = 1; }
}

/** Remous qui annonce un saut : couleur et silhouette disent qui arrive. */
export function drawRipple(ctx: Ctx, x: number, left: number, time: number, kind: 'fish' | 'golden' | 'crab' | 'pike') {
  const c = { fish: '#ffffff', golden: '#ffe27a', crab: '#ff9c8a', pike: '#ffbe6a' }[kind];
  const k = clamp(1 - left, 0, 1);
  oval(ctx, x, 519, 23, 8, 'rgba(30,70,120,0.32)');
  ctx.strokeStyle = c;
  for (const o of [0, 0.5]) { const u = (time * 1.3 + o) % 1; ctx.globalAlpha = 1 - u * 0.75; ctx.lineWidth = 3.4 - u; ctx.beginPath(); ctx.ellipse(x, 519, 12 + u * 16, 4.4 + u * 6, 0, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 5; i++) { const u = (time * 2.2 + i * 0.2) % 1; oval(ctx, x - 12 + i * 6, 516 - u * (9 + k * 16), 2.6 - u, 2.6 - u, c); }
  if (kind === 'crab') for (const s of [-1, 1]) at(ctx, x + s * 11, 515 - k * 5, s * 0.55, 0.55, 0.2, () => shape(ctx, CLAW, '#f0705a', 3));
  if (kind === 'pike') at(ctx, x, 519 - k * 5, 1, 1, 0, () => shape(ctx, 'M-6,0Q-4,-9 0,-13Q4,-9 6,0Z', '#8fae4e', 2));
}

export function drawSalmon(ctx: Ctx, x: number, y: number, vy: number, golden: boolean, time: number) {
  if (golden) halo(ctx, x, y, 42, '255,226,110', 0.85);
  const [body, dark, belly] = golden ? ['#ffc93c', '#f09a1e', '#fff3c0'] : ['#ff9080', '#e2685e', '#ffe6d6'];
  const wag = Math.sin(time * 20 + x);
  at(ctx, x, y, 1.12, 1.12, Math.atan(vy / 110) + wag * 0.05, () => {
    turn(ctx, -13, 0, wag * 0.36, () => shape(ctx, 'M-12,0Q-19,-10 -27,-11Q-22,0 -27,11Q-19,10 -12,0Z', dark, 2.3));
    shape(ctx, 'M-4,-8Q-1,-15 7,-13Q8,-9 7,-6Z', dark, 2.1);
    shape(ctx, 'M22,1C18,-9 6,-11 -4,-8C-11,-6 -14,-2 -16,0C-13,4 -9,7 -3,8.6C8,11 18,8 22,1Z', body, 2.4);
    shape(ctx, 'M21,2.6Q8,5 -13,2.4C-10,5.6 -7,7 -3,7.6C8,10 17,7.4 21,2.6Z', belly);
    for (const [dx, dy] of [[-6, -3.6], [-1, -5.6], [4, -4]]) oval(ctx, dx, dy, 1.3, 1.1, dark);
    turn(ctx, 2, 3, wag * 0.3, () => shape(ctx, 'M4,3Q0,11 -6,10Q-5,5 -1,2Z', dark, 1.9));
    shine(ctx, 7, -7, 4, 1.2, 0.1);
    blush(ctx, 10, 2.6, 0.9);
    eye(ctx, 13, -2, 1);
    if (golden) at(ctx, 9, -10, 0.42, 0.42, 0.15, () => crown(ctx, 0, -4, 1));
  });
}
export function drawPike(ctx: Ctx, x: number, y: number, vy: number, time: number) {
  const wag = Math.sin(time * 18);
  at(ctx, x, y, 1.12, 1.12, Math.atan(vy / 110), () => {
    turn(ctx, -17, 0, wag * 0.36, () => shape(ctx, 'M-16,0Q-22,-9 -29,-10Q-25,0 -29,10Q-22,9 -16,0Z', '#e08a3c', 2.3));
    shape(ctx, 'M-13,-6Q-11,-13 -3,-11L-3,-5Z', '#e08a3c', 2.1);
    shape(ctx, 'M29,-1.6Q22,-4 16,-7C6,-10 -10,-8 -20,0C-10,8 6,10 16,6.6Q23,5 28,3.6Q25,1.6 29,-1.6Z', '#8fae4e', 2.4);
    shape(ctx, 'M27,3.4Q6,4 -15,2.4C-6,7.4 6,8.8 16,5.6Q22,4.4 27,3.4Z', '#f2f0c4');
    for (const [dx, dy] of [[-10, -2.6], [-4, -4.6], [2, -3], [6, -6]]) oval(ctx, dx, dy, 2, 1.2, '#6c8c38');
    shape(ctx, 'M20,2.6L21.4,5.4L23,2.4L24.6,4.8L26,2.2', '#fff', 1.2);
    blush(ctx, 10, 1.6, 0.9);
    eye(ctx, 13.4, -3, 1, 'angry', -1);
  });
}
const CLAW = 'M-3,9C-13,4 -13,-11 -2,-14Q-4,-8 1,-5Q4,-12 9,-12C14,-4 10,6 3,9Z';
export function drawCrab(ctx: Ctx, x: number, y: number, time: number) {
  const b = Math.sin(time * 14);
  at(ctx, x, y, 1.1, 1.1, b * 0.08, () => {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) at(ctx, s * 12, 5 + i * 2, s, 1, 0.3 + i * 0.34 + b * 0.12, () => shape(ctx, 'M0,0Q6,-3 10,3', null, 3.4, INK));
      at(ctx, s * 17, -8, s * 0.72, 0.72, 0.2 + b * 0.22, () => shape(ctx, CLAW, '#ff7a5e', 3));
    }
    shape(ctx, 'M-17,1C-17,-13 17,-13 17,1C16,12 -16,12 -17,1Z', '#f05f4c', 2.5);
    shape(ctx, 'M-13,5Q0,10 13,5Q9,9.4 0,9.4Q-9,9.4 -13,5Z', '#ffc9a8');
    shine(ctx, -8, -6, 3.6, 1.5, -0.5);
    blush(ctx, -9.6, 3, 1); blush(ctx, 9.6, 3, 1);
    eye(ctx, -4.6, -1.4, 1.05, 'angry', 1); eye(ctx, 4.6, -1.4, 1.05, 'angry', -1);
    shape(ctx, 'M-2,5Q0,3.4 2,5', null, 1.5);
  });
}
export function drawLog(ctx: Ctx, x: number, y: number, time: number) {
  const r = Math.sin(time * 5 + x);
  for (const d of [-26, -9, 9, 26]) oval(ctx, x + d, y + 11 + Math.sin(time * 9 + d) * 1.6, 11, 5, 'rgba(255,255,255,0.8)');
  at(ctx, x, y, 1, 1, r * 0.07, () => {
    shape(ctx, 'M-8,-9L-11,-20L-3,-19L0,-9Z', '#8a5a34', 2.4);
    shape(ctx, 'M-26,-11H24Q32,0 24,11H-26Q-34,0 -26,-11Z', '#a56d3e', 2.7);
    shape(ctx, 'M-28,5H25L23,9.6H-25Z', '#7f5230');
    shape(ctx, 'M-22,-5H-8M-2,-3H12M-16,2H2', null, 1.6, '#7f5230');
    shine(ctx, -10, -8.4, 9, 1.3);
    oval(ctx, 24, 0, 6.6, 10.6, '#f0cf9a', 2.5);
    oval(ctx, 24, 0, 3.6, 6, 'rgba(0,0,0,0)', 1.3); oval(ctx, 24, 0, 1.2, 2.2, '#a56d3e');
    shape(ctx, 'M-22,-11Q-18,-18 -12,-11Z', '#8fb35e');
  });
}

export function drawKingCrab(ctx: Ctx, x: number, y: number, b: { state: 'wait' | 'telegraph' | 'snap'; timer: number; invuln: number }, time: number) {
  const hit = b.invuln > 0;
  const tele = b.state === 'telegraph', snap = b.state === 'snap';
  // le jet d'eau qui le porte
  const g = Math.sin(time * 9) * 2;
  ctx.fillStyle = 'rgba(214,242,255,0.85)';
  ctx.beginPath(); ctx.moveTo(x - 20 - g, 506); ctx.quadraticCurveTo(x - 11, 450, x - 27 + g, y + 14); ctx.lineTo(x + 27 - g, y + 14); ctx.quadraticCurveTo(x + 11, 450, x + 20 + g, 506); ctx.fill();
  for (let i = 0; i < 9; i++) oval(ctx, x - 36 + i * 9, y + 20 + Math.sin(time * 10 + i * 2) * 3, 8, 7, '#fff');
  if (tele) halo(ctx, x, y, 92, '255,190,90', 0.55 + Math.sin(time * 20) * 0.25);
  at(ctx, x + (tele ? Math.sin(time * 42) * 3 : hit ? Math.sin(time * 60) * 3 : 0), y + Math.sin(time * 3) * 2, 1.1, 1.1, 0, () => {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) at(ctx, s * 25, 2 + i * 5, s, 1, i * 0.3 + Math.sin(time * 5 + i) * 0.1, () => { shape(ctx, 'M0,0Q13,-8 18,8', null, 8); shape(ctx, 'M0,0Q13,-8 18,8', null, 4, '#e2603c'); });
    const lift = snap ? 1 : tele ? 0.7 : 0;
    for (const s of [-1, 1]) at(ctx, s * (39 - lift * 4), -16 - lift * 12, s * 1.55, 1.55, 0.25 + Math.sin(time * (snap ? 34 : 4) + s) * (snap ? 0.34 : 0.1) - lift * 0.35, () => { shape(ctx, CLAW, '#ff8446', 2); shine(ctx, -6, -3, 1.6, 4, 0.2); });
    shape(ctx, 'M-35,0C-36,-30 36,-30 35,0C33,22 -33,22 -35,0Z', '#f4743c', 2.8);
    shape(ctx, 'M-29,8Q0,19 29,8Q20,16.6 0,16.8Q-20,16.6 -29,8Z', '#ffd9a8');
    shine(ctx, -18, -14, 7, 2.6, -0.5);
    for (const [dx, dy, r] of [[20, -14, 3], [26, -7, 2.2], [13, -19, 2]]) oval(ctx, dx, dy, r, r, '#ffb072');
    blush(ctx, -21, 5, 1.9); blush(ctx, 21, 5, 1.9);
    eye(ctx, -9.6, -3, 1.9, hit ? 'ouch' : 'angry', 1); eye(ctx, 9.6, -3, 1.9, hit ? 'ouch' : 'angry', -1);
    if (hit || snap) oval(ctx, 0, 9, 4.6, 4, '#8c3b30', 2); else shape(ctx, 'M-5,10Q0,5.8 5,10', null, 2.2);
    crown(ctx, 0, -29, 0.95);
  });
}

/** Traînée du coup de patte, à l'endroit et à la portée de la règle. */
export function drawSwipe(ctx: Ctx, x: number, wide: boolean, left: number) {
  const r = wide ? 78 : 52;
  ctx.lineCap = 'round';
  ctx.globalAlpha = clamp(left * 7, 0, 1);
  for (const [d, w, c] of [[0, 8, wide ? '#ffd24a' : '#ffffff'], [-11, 5, wide ? '#ffeaa0' : '#d8f1ff'], [9, 3.4, '#fff']] as const) {
    ctx.lineWidth = w; ctx.strokeStyle = c;
    ctx.beginPath(); ctx.arc(x, 425, r + d, Math.PI * (1.15 + Math.abs(d) * 0.006), Math.PI * (1.85 - Math.abs(d) * 0.006)); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

const ARM_F = 'M56.7,46C58.7,49 60.9,51.6 62.9,53C64.9,54.5 66.8,54.2 68.2,53.1C69.7,51.8 70.2,49.8 68.9,47.7C67.6,45.5 65.2,43 62.9,40.8C61,39 55.2,43.9 56.7,46Z';
const ARM_N = 'M37,43.4C36.1,47 35.7,50.3 35.9,52.8C36.2,55.2 37.6,56.5 39.4,56.7C41.4,57 43.1,56 43.9,53.7C44.6,51.2 44.9,47.8 45,44.6C45.1,42 37.6,40.9 37,43.4Z';
const pain = { lives: 9, t: -9 };
/** Vrai juste après une vie perdue : l'ours grimace. */
export function hurt(lives: number, time: number) {
  if (lives < pain.lives) pain.t = time;
  pain.lives = lives;
  return time >= pain.t && time - pain.t < 0.7;
}
/** L'ours et l'ourson : mêmes pinceaux que le compagnon. (x, y) = sous les pattes. */
export function drawBear(ctx: Ctx, x: number, y: number, k: number, o: { time: number; swipe: number; hop: number; dir: number; mood?: Mood; cub?: boolean }) {
  const { time } = o;
  const [coat, dark, cream] = o.cub ? ['#c08a52', '#a87440', '#f6deb4'] : ['#a8703f', '#926036', '#e8c79a'];
  const mood = o.mood ?? (o.swipe > 0 ? 'joy' : blinking(time + (o.cub ? 1.4 : 0)) ? 'blink' : 'open');
  const breath = Math.sin(time * 3.4 + (o.cub ? 1 : 0));
  const a = clamp(o.swipe * 7, 0, 1);
  const s = o.hop * 0.09;
  oval(ctx, x, y, 21 * k * (1 - o.hop * 0.25), 5 * k, 'rgba(60,40,30,0.28)');
  at(ctx, x, y - o.hop * 26, k * (1 - s - breath * 0.006), k * (1 + s + breath * 0.012 + a * 0.05), o.hop * o.dir * 0.16, () => {
    ctx.translate(-51, -72);
    oval(ctx, 35.4, 59.4 + breath * 0.5, 3.8, 3.8, coat, 2.3);
    const arm = (path: string, px: number, rot: number, c: string, padX: number, padY: number) => turn(ctx, px, 43, rot, () => {
      at(ctx, px, 43, 1 + a * 0.3, 1 + a * 0.45, 0, () => { ctx.translate(-px, -43); shape(ctx, path, c, 2.3); oval(ctx, padX, padY, 2.6, 2, cream); });
    });
    const leg = (dx: number, c: string, up: number) => at(ctx, dx, -up, 1, 1, 0, () => { shape(ctx, 'M40.6,60V68.8Q40.6,71.8 43.6,71.8H48.6Q51.2,71.8 51.2,69.2Q51.2,66.6 47.8,66.4V60Z', c, 2.3); oval(ctx, 48.4, 69.3, 1.9, 1.5, cream); });
    leg(11.4, dark, o.hop * 3); leg(0, coat, o.hop * 5);
    arm(ARM_F, 60, -0.1 + breath * 0.06 - a * 1.5 - o.hop * 0.7, dark, 66.4, 50.9);
    shape(ctx, 'M34.4,53C34,43.4 41,37.6 49.6,37.6C58.2,37.6 65,43.4 64.8,52.8C64.6,60.8 58.4,65.8 49.6,65.8C40.8,65.8 34.6,60.8 34.4,53Z', coat, 2.4);
    oval(ctx, 52.8, 54.6, 10, 9.4, cream);
    arm(ARM_N, 41, 0.16 - breath * 0.06 + a * 2.15 + o.hop * 0.8, coat, 39.8, 53.9);
    turn(ctx, 51, 40, Math.sin(time * 1.7) * 0.035 - a * 0.1, () => {
      const H = o.cub ? 1.13 : 1;
      at(ctx, 52, 41, H, H, 0, () => {
        ctx.translate(-52, -41);
        for (const [ex, ey, r] of [[41.2, 14.5, 5.5], [63.4, 14.1, 5.2]]) { oval(ctx, ex, ey, r, r, coat, 2.4); oval(ctx, ex, ey + 0.5, r * 0.56, r * 0.56, cream); }
        shape(ctx, 'M37.2,27.1C37,17.4 44,11.7 52.4,11.7C61,11.7 67.8,17.6 67.6,26.6C67.4,35.9 61,41.1 52.4,41.1C44,41.1 37.4,36.1 37.2,27.1Z', coat, 2.4);
        oval(ctx, 58.8, 34.1, 7.5, 5.3, cream);
        shine(ctx, 44.9, 18.3, 3.1, 1.4, -0.7);
        blush(ctx, 43.2, 31.5, 1.1); blush(ctx, 64.6, 29.3, 0.7);
        eye(ctx, 47.1, 25.1, 1.1, mood); eye(ctx, 59.2, 24.6, 1, mood, -1);
        if (mood === 'joy') laugh(ctx, 59, 34.8, 0.8, 0.9);
        else if (mood === 'ouch') oval(ctx, 59, 36.4, 1.5, 1.9, '#8c3b30', 1.2);
        else shape(ctx, 'M56.3,34.8Q57.6,36.8 59,35Q60.4,36.8 61.8,34.8', null, 1.5);
        shape(ctx, 'M55.7,30.6C55.7,28.8 62.3,28.8 62.3,30.6C62.3,32.3 59.9,33.9 59,33.9C58.1,33.9 55.7,32.3 55.7,30.6Z', '#2e1d14');
        shine(ctx, 57.7, 30, 1.2, 0.5);
      });
    });
  });
}
