// Chant des Abysses : du lagon ensoleillé aux grands fonds qui scintillent, et ses habitants.
import { coral, drawBubbles, school, starfish } from './eau';
import {
  TAU, at, backdrop, blinking, blush, clamp, crown, eye, forget, glow, halo, hash, laugh, layer, limb, mod, oval, ribbon, shape, shine, stamp, turn, vertical, type Ctx, type Mood,
} from './pinceaux';

interface Look { sea: string[]; far: string; mid: string; near: string; sand: string; ray: string; coral: string[]; spark: string }
const LOOKS: Look[] = [
  { sea: ['#7fe0ee', '#2f9fcb', '#1f6aa8', '#1b4785', '#1d3a70'], far: '#2a62a0', mid: '#20508c', near: '#1a3c70', sand: '#3f6597', ray: '225,252,255', coral: ['#a8587f', '#d488a4', '#7c5fa8', '#a98ad0', '#3f8d94', '#70bdb8'], spark: '#a8f4ff' },
  { sea: ['#7fe8dc', '#2aa8b4', '#1a7494', '#185078', '#1b3c66'], far: '#22698c', mid: '#1b5577', near: '#173f60', sand: '#3a6d85', ray: '225,255,240', coral: ['#a5633f', '#d8965f', '#9c4f74', '#cc80a0', '#3e8a62', '#74bf8c'], spark: '#b8ffd8' },
  { sea: ['#8fd0f2', '#4685cc', '#3a5cae', '#33418c', '#2c2f70'], far: '#4055a2', mid: '#36468e', near: '#2b3474', sand: '#505a9a', ray: '232,238,255', coral: ['#8a4f9c', '#bb82cc', '#3f79ac', '#74b0d8', '#a8587f', '#d488a4'], spark: '#d8c8ff' },
];

function mounts(ctx: Ctx, base: number, amp: number, seed: number, c: string) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  for (let x = 0; x <= 720; x += 12) ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.0072 + seed)) * amp - Math.sin(x * 0.031 + seed * 3) * amp * 0.12 - Math.sin(x * 0.083 + seed) * 4);
  ctx.lineTo(720, 640);
  ctx.fill();
}

function paintSea(ctx: Ctx, p: Look) {
  ctx.fillStyle = vertical(ctx, 0, 640, p.sea);
  ctx.fillRect(0, 0, 726, 646);
  glow(ctx, 380, -30, 420, '235,255,255', 0.6);
  mounts(ctx, 500, 170, 0.6, p.far);
  // arche de pierre au lointain
  ctx.strokeStyle = p.far; ctx.lineWidth = 46; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(470, 560); ctx.bezierCurveTo(468, 330, 640, 330, 634, 560); ctx.stroke();
  ctx.fillStyle = vertical(ctx, 260, 560, ['rgba(255,255,255,0)', 'rgba(150,215,255,0.16)']);
  ctx.fillRect(0, 260, 720, 380);
  mounts(ctx, 560, 120, 2.1, p.mid);
  // vieux voilier endormi
  at(ctx, 170, 524, 1, 1, -0.16, () => {
    shape(ctx, 'M-78,-6Q-60,34 -34,42H44Q70,28 82,-22L58,-10Q0,4 -78,-6Z', p.near);
    shape(ctx, 'M-22,0V-92M30,-4V-70M-52,-62H8M10,-46H52M58,-12L92,-34', null, 6, p.near);
    shape(ctx, 'M-46,-58Q-22,-46 2,-58Q-4,-34 4,-22Q-22,-12 -44,-24Q-38,-42 -46,-58Z', p.mid);
    for (const x of [-30, -4, 22]) oval(ctx, x, 18, 5.4, 5.4, 'rgba(255,226,140,0.6)');
  });
  mounts(ctx, 606, 46, 4.4, p.near);
  // fond de sable
  ctx.fillStyle = vertical(ctx, 590, 640, [p.sand, p.near]);
  ctx.beginPath(); ctx.moveTo(0, 640);
  for (let x = 0; x <= 720; x += 20) ctx.lineTo(x, 608 + Math.sin(x * 0.016) * 9 + Math.sin(x * 0.047) * 3);
  ctx.lineTo(720, 640); ctx.fill();
  ctx.strokeStyle = 'rgba(210,235,255,0.16)'; ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) { const x = hash(i + 4) * 700; const y = 618 + hash(i + 40) * 16; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y - 5, x + 30, y); ctx.stroke(); }
  for (let i = 0; i < 13; i++) {
    const j = Math.floor(hash(i + 60) * 3) * 2;
    coral(ctx, i % 4, 26 + i * 56 + hash(i) * 22, 616 + hash(i + 9) * 12, 0.62 + hash(i + 21) * 0.4, p.coral[j], p.coral[j + 1]);
  }
  // voile d'eau : le fond reste plus doux que les bêtes
  ctx.fillStyle = 'rgba(40,85,150,0.28)';
  ctx.fillRect(0, 540, 720, 100);
  for (const [x, y, k] of [[250, 625, 0.9], [492, 629, 0.8], [664, 624, 1]]) starfish(ctx, x, y, k, p.coral[1]);
  // coffre entrouvert
  at(ctx, 398, 612, 0.9, 0.9, 0.06, () => {
    glow(ctx, 0, -14, 34, '255,220,120', 0.55);
    shape(ctx, 'M-20,-10Q-22,-30 0,-31Q22,-30 20,-10Z', '#6d4b56');
    oval(ctx, 0, -9, 18, 5, '#ffd86b');
    shape(ctx, 'M-21,-8H21L19,12H-19Z', '#8a5f5c');
    shape(ctx, 'M-3,-8H4V0H-3Z', '#ffd86b');
  });
}

let seen = 0;
export function drawSea(ctx: Ctx, level: number, time: number, whale: { x: number; y: number }, near: number) {
  const n = (Math.max(1, level) - 1) % LOOKS.length;
  const p = LOOKS[n];
  backdrop(ctx, `mer${n}`, (c) => paintSea(c, p));
  // rayons du soleil qui ondulent
  for (let i = 0; i < 4; i++) {
    ctx.globalAlpha = 0.55 + Math.sin(time * 0.8 + i * 1.9) * 0.35;
    layer(ctx, `rayon${n}${i % 2}`, 160, 380, -20 + i * 175 + Math.sin(time * 0.35 + i * 2) * 24, 0, (c) => {
      c.fillStyle = vertical(c, 0, 380, [`rgba(${p.ray},0.34)`, `rgba(${p.ray},0)`]);
      const w = 34 + (i % 2) * 26;
      c.beginPath(); c.moveTo(100, 0); c.lineTo(100 + w, 0); c.lineTo(20 + w * 1.2, 380); c.lineTo(0, 380); c.fill();
    });
  }
  ctx.globalAlpha = 1;
  school(ctx, 760 - mod(time * 16, 960), 214, -1, time, 'rgba(190,232,255,0.2)');
  school(ctx, mod(time * 11 + 300, 1000) - 150, 402, 1, time, 'rgba(150,205,255,0.16)');
  // algues du fond
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 86 + hash(i + 3) * 26;
    const h = 60 + hash(i + 15) * 76;
    const pts: Array<[number, number]> = [];
    for (let j = 0; j <= 4; j++) pts.push([x + Math.sin(time * 1.1 + i + j * 0.9) * j * 3.6, 628 - (h * j) / 4]);
    ribbon(ctx, pts, 9 - (i % 3) * 2, i % 2 ? 'rgba(62,140,140,0.8)' : 'rgba(48,112,136,0.8)');
  }
  // la baleine éclaire autour d'elle : on voit jusqu'où elle voit
  const r = near * 1.12;
  if (r !== seen) { forget('vue'); seen = r; }
  layer(ctx, 'vue', r * 2, r * 2, whale.x - r, whale.y - r, (c) => glow(c, r, r, r, '165,228,255', 0.36));
  // plancton
  ctx.fillStyle = p.spark;
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = 0.15 + 0.5 * Math.abs(Math.sin(time * (0.5 + hash(i) * 0.8) + i));
    const r = 1.1 + hash(i + 8) * 1.5;
    ctx.beginPath(); ctx.arc(mod(hash(i + 2) * 720 + time * (3 + hash(i) * 5), 720), 170 + hash(i + 70) * 430 + Math.sin(time * 0.5 + i) * 8, r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawBubbles(ctx, time, 40, 13);
  // surface : on y ramène les petits
  for (const [y, a, amp, sp] of [[26, 0.3, 7, 1.2], [14, 0.6, 6, -1.6]]) {
    ctx.fillStyle = `rgba(236,253,255,${a})`;
    ctx.beginPath(); ctx.moveTo(0, 0);
    for (let x = 0; x <= 720; x += 24) ctx.lineTo(x, y + Math.sin(x * 0.028 + time * sp) * amp);
    ctx.lineTo(720, 0); ctx.fill();
  }
  ctx.setLineDash([2, 13]);
  ctx.lineCap = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(240,254,255,0.5)';
  ctx.lineDashOffset = -time * 8;
  ctx.beginPath();
  for (let x = 0; x <= 720; x += 30) ctx.lineTo(x, 119 + Math.sin(x * 0.02 + time * 1.4) * 3);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawSonar(ctx: Ctx, x: number, y: number, r: number, a: number) {
  ctx.lineCap = 'round';
  for (const [k, w, o] of [[1, 5, 0.95], [0.86, 3.4, 0.5], [0.72, 2.4, 0.25]]) {
    ctx.strokeStyle = `rgba(178,246,255,${(a * o).toFixed(2)})`;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.arc(x, y, r * k, 0, TAU); ctx.stroke();
  }
}

// ---------- la baleine (courbes du compagnon, centrée sur 54, 45) ----------
const FLUKE = 'M18,29.6C17.4,27 15,25.2 11.8,24.6C9,24 6.8,22.2 5.6,19C9.4,17.6 14.6,18.2 18.6,21L20.7,22.6L22.8,21C26.8,18.2 32,17.6 35.8,19C34.6,22.2 32.4,24 29.6,24.6C26.4,25.2 24,27 23.4,29.6Z';
const BODY = 'M60.9,23.5C52.4,25.7 42.6,29 35.6,32.6C31,35 27,35 25.2,31.6L24,28.4L17.4,28.8C16.2,34.6 17.4,41.4 21,46.6C25.6,53 33,57.4 42,60.4C48,62.4 54,64.6 58.5,66.2A24.4,22.6 0 1 0 60.9,23.5Z';
const SHADE = 'M18.6,36.4C18.8,42 22.4,48.6 29,53.4C34.4,57.2 40.4,59.6 46,62.2C38.6,61.2 30,58.6 24.4,54.2C19.4,50.2 17,43.6 18.6,36.4Z';
const THROAT = 'M90.7,47.4C85,52.6 74.4,56.4 63.4,58.8C60.4,59.4 58.2,60.8 54.6,63A23.3,21.5 0 0 0 90.7,47.4Z';
const FIN = 'M44.8,53.6C41.8,57 37.6,59.8 33.4,60.8C32.2,61.1 31.7,60 32.5,59.4C35.8,57 39,54 41.6,51.6Z';

export interface WhaleLook { k: number; face: number; tilt: number; time: number; mood: Mood; laugh?: boolean; spout?: boolean; baby?: boolean; swim: number }
export function drawWhale(ctx: Ctx, x: number, y: number, o: WhaleLook) {
  const { time } = o;
  const beat = Math.sin(time * (o.baby ? 7 : 3 + o.swim * 5));
  const coat = o.baby ? '#93c1ee' : '#6f9fd8';
  const breath = Math.sin(time * 2.2) * 0.016;
  at(ctx, x, y + Math.sin(time * 2) * 1.6, o.k * o.face * (1 - breath), o.k * (1 + breath), 0, () => {
    ctx.rotate(o.tilt + beat * 0.025);
    ctx.translate(-54, -45);
    if (o.spout) {
      const u = 0.86 + Math.sin(time * 9) * 0.12;
      at(ctx, 63.4, 22.9, 1, u, 0, () => {
        shape(ctx, 'M-1.8,2C-2,-4.6 -2.4,-9.6 -3.2,-12.2C-5.2,-13.4 -8.2,-12.6 -10.2,-9.6C-10.8,-8.6 -12,-8.8 -11.8,-10C-10.8,-14.8 -5.6,-17.6 0,-17.6C5.6,-17.6 10.8,-14.8 11.8,-10C12,-8.8 10.8,-8.6 10.2,-9.6C8.2,-12.6 5.2,-13.4 3.2,-12.2C2.4,-9.6 1.8,-4.6 1.8,2Z', '#d5f2ff', 1.4, '#4f9fd0');
        for (let i = 0; i < 4; i++) { const v = mod(time * 1.4 + i / 4, 1); oval(ctx, (i - 1.5) * 8 * (0.6 + v * 0.7), -20 + v * 20 - Math.sin(v * 3) * 5, 1.4, 1.4, '#d5f2ff', 0.9, 0, '#4f9fd0'); }
      });
    }
    shape(ctx, BODY, coat, 2.5);
    shape(ctx, SHADE, 'rgba(50,70,140,0.2)');
    at(ctx, 20.7, 29.6, 1, 1 + beat * 0.3, beat * 0.2, () => {
      ctx.translate(-20.7, -29.6);
      shape(ctx, FLUKE, coat, 2.5);
      shine(ctx, 11.4, 21.2, 2.6, 0.9, 0.3); shine(ctx, 30, 21.2, 2.6, 0.9, -0.3);
    });
    shape(ctx, THROAT, '#eaf4ff');
    shape(ctx, 'M88,51.8C82,55.6 73.6,58.6 65.4,60.2M85.4,55.2C80,58.2 73,60.6 66.6,61.8', null, 1.1, '#adcaec');
    shape(ctx, 'M67.6,22.6A24.4,22.6 0 1 1 56.9,65.5', null, 2.5);
    shine(ctx, 38.4, 33.4, 4.6, 1.3, -0.4); shine(ctx, 60.4, 30.4, 5.4, 1.8, -0.7); shine(ctx, 87, 32.4, 2.2, 0.9, 0.8);
    turn(ctx, 43.4, 52.8, -0.12 + Math.sin(time * 3.4 + 1) * 0.38, () => shape(ctx, FIN, '#5d8fcc', 2.4));
    const big = o.baby ? 1.28 : 1.1;
    blush(ctx, 71.6, 49, 1.15); blush(ctx, 88.4, 46.8, 0.7);
    eye(ctx, 76, 42.2, big, o.mood); eye(ctx, 86.4, 40.6, big * 0.84, o.mood, -1);
    if (o.laugh) laugh(ctx, 84.8, 49.6, 0.95, 0.9 + Math.sin(time * 10) * 0.12);
    else if (o.mood === 'ouch') oval(ctx, 84.8, 51.2, 1.7, 2.1, '#8c3b30', 1.3);
    else shape(ctx, 'M80.8,48.6Q82.6,51.4 84.8,50.7Q87.2,50.4 88.8,49.9', null, 1.6);
  });
}

// ---------- habitants ----------
export function drawKrill(ctx: Ctx, x: number, y: number, time: number) {
  stamp(ctx, 'crevette', 25, x, y + Math.sin(time * 3 + x) * 2.5, Math.sin(time * 2.4 + x) * 0.14, 1, 1, (ctx) => {
    oval(ctx, 0, 0, 19, 19, 'rgba(255,190,200,0.26)');
    shape(ctx, 'M10,-6Q17,-13 21,-10M10,-4Q19,-7 22,-3', null, 1.5, '#ffd0cc');
    shape(ctx, 'M-9,7L-17,5L-13,11L-15,16L-7,12Z', '#ff9a86', 1.9);
    shape(ctx, 'M13,-4C12,-11 1,-12 -5,-6C-10,-1 -12,5 -9,11C-4,12 -3,7 0,5C6,5 14,3 13,-4Z', '#ff8f80', 2);
    shape(ctx, 'M-1,-8Q2,-3 0,4M-6,-4Q-3,0 -5,8', null, 1.4, '#d95f5a');
    shape(ctx, 'M3,5L2,9M7,4L7,8', null, 1.6);
    shine(ctx, 4, -7.4, 3, 1, 0.1);
    eye(ctx, 8.4, -3.2, 0.72);
  });
}

export function drawMine(ctx: Ctx, x: number, y: number, time: number) {
  const on = Math.sin(time * 5 + x);
  oval(ctx, x, y, 27 + on * 1.6, 27 + on * 1.6, 'rgba(255,120,110,0.2)');
  stamp(ctx, 'mine', 26, x, y + Math.sin(time * 1.6 + x) * 2, Math.sin(time * 1.2 + x) * 0.14, 1, 1, (ctx) => {
    for (let i = 0; i < 8; i++) at(ctx, 0, 0, 1, 1, (i * TAU) / 8 + 0.2, () => { limb(ctx, [0, 10, 0, 17], 4.4, '#a4384a'); oval(ctx, 0, 19, 3.6, 3.6, '#ffb35c', 1.8); });
    oval(ctx, 0, 0, 14.4, 14.4, '#d4485a', 2.4);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 13.4, 0, TAU); ctx.clip(); oval(ctx, -3, -4, 14, 13, '#ee6c72'); ctx.restore();
    shine(ctx, -6, -8, 3.8, 2, -0.6);
    eye(ctx, -4.6, 0, 0.9, 'angry', 1); eye(ctx, 4.6, 0, 0.9, 'angry', -1);
    shape(ctx, 'M-3,7.4Q0,5 3,7.4', null, 1.7);
  });
}

export function drawAngler(ctx: Ctx, x: number, y: number, stun: number, time: number, face: number) {
  const out = stun > 0;
  const b = Math.sin(time * 6);
  at(ctx, x, y + Math.sin(time * 2.4) * 2, face * 1.05, 1.05, out ? 0.2 : 0, () => {
    halo(ctx, 22, -22, 28, out ? '190,190,220' : '255,236,140', out ? 0.25 : 0.85);
    turn(ctx, -14, 0, b * 0.24, () => shape(ctx, 'M-14,0Q-26,-14 -30,-9Q-25,0 -30,10Q-24,13 -14,2Z', '#8a5cc0', 2.4));
    ribbon(ctx, [[2, -15], [6, -30], [18, -32], [22, -24]], 2.4, '#8a5cc0', 1.5);
    oval(ctx, 22, -21 + b, 4.6, 4.6, out ? '#c9c4d8' : '#fff3a0', 1.8);
    oval(ctx, 0, 0, 19, 16.4, '#7a55b4', 2.6);
    oval(ctx, -2, -5, 14, 8.6, '#9674cf');
    shine(ctx, -6, -10, 4.4, 1.7, -0.3);
    shape(ctx, 'M3,7Q12,1 21,3Q22,14 9,15.6Q4,12 3,7Z', '#5a2f63', 2.2);
    shape(ctx, 'M5,6L8,10L10.4,4.8ZM12,4L14.6,8.4L17,3.2Z', '#fff', 1.2);
    turn(ctx, -6, 5, b * 0.3, () => shape(ctx, 'M-4,4Q-14,8 -14,15Q-5,16 1,8Z', '#a988dd', 2));
    eye(ctx, 4.4, -5, 1.25, out ? 'ouch' : 'angry', 1); eye(ctx, 14, -5.4, 1, out ? 'ouch' : 'angry', -1);
    if (out) for (let i = 0; i < 3; i++) { const a = time * 3 + (i * TAU) / 3; oval(ctx, Math.cos(a) * 16, -23 + Math.sin(a) * 4, 2.6, 2.6, '#ffe066', 1.2); }
  });
}

export function drawSquid(ctx: Ctx, x: number, y: number, invuln: number, time: number) {
  const hit = invuln > 0;
  const push = Math.sin(time * 3.2);
  halo(ctx, x, y, 92, '225,170,255', 0.42);
  at(ctx, x + (hit ? Math.sin(time * 60) * 3 : 0), y, 1.16 * (1 + push * 0.025), 1.16 * (1 - push * 0.03), Math.sin(time * 1.4) * 0.05, () => {
    for (let i = -3; i <= 3; i++) {
      if (!i) continue;
      const w = Math.sin(time * 3.4 + i * 0.9) * 6;
      const end: [number, number] = [i * 10.5 - w * 0.4, 45 - Math.abs(i) * 4];
      ribbon(ctx, [[i * 5, 8], [i * 9 + w * 0.3, 22], [i * 12 + w, 34], end], 7, Math.abs(i) % 2 ? '#b56ad6' : '#c884e6', 2);
      oval(ctx, end[0], end[1], 2, 2, '#ffd9f4');
    }
    for (const d of [-1, 1]) at(ctx, 0, 0, d, 1, push * 0.08 * d, () => shape(ctx, 'M12,-30Q36,-40 34,-20Q30,-10 17,-10Z', '#a457c8', 2.5));
    shape(ctx, 'M-22,2C-26,-18 -14,-46 0,-50C14,-46 26,-18 22,2Q20,18 0,18Q-20,18 -22,2Z', '#c27ae4', 2.7);
    shape(ctx, 'M-17,4C-20,-14 -12,-38 -2,-44C-8,-28 -10,-6 -4,14Q-15,13 -17,4Z', 'rgba(255,255,255,0.18)');
    for (const [dx, dy, r] of [[9, -27, 3.4], [-8, -23, 2.8], [3, -36, 2.4], [14, -17, 2.2]]) oval(ctx, dx, dy, r, r, 'rgba(255,214,250,0.75)');
    shine(ctx, -9, -31, 2.6, 6, 0.4);
    blush(ctx, -14.6, 7, 1.7); blush(ctx, 14.6, 7, 1.7);
    eye(ctx, -8, -1, 1.7, hit ? 'ouch' : 'angry', 1); eye(ctx, 8, -1, 1.7, hit ? 'ouch' : 'angry', -1);
    if (hit) oval(ctx, 0, 10, 3, 3.6, '#8c3b30', 1.7);
    else shape(ctx, 'M-4,10.6Q0,7.4 4,10.6', null, 2.1);
    crown(ctx, 0, -51, 0.86);
  });
}

/** Petite méduse-lanterne qui tourne autour de la baleine. */
export function drawLantern(ctx: Ctx, x: number, y: number, time: number) {
  halo(ctx, x, y, 32, '255,232,120', 0.75);
  const b = Math.sin(time * 6 + x * 0.02);
  for (const i of [-1, 0, 1]) ribbon(ctx, [[x + i * 4, y + 3], [x + i * 5 + b * 2, y + 9], [x + i * 5 - b * 2, y + 15]], 2.4, '#ffd36b');
  at(ctx, x, y, 1 + b * 0.05, 1 - b * 0.06, 0, () => {
    shape(ctx, 'M-10,3C-11,-13 11,-13 10,3Q5,6 0,3.4Q-5,6 -10,3Z', '#ffe78a', 2);
    shine(ctx, -4, -5, 2.4, 1.2, -0.5);
    eye(ctx, -3, -0.6, 0.6); eye(ctx, 3.4, -0.6, 0.6);
  });
}

/** Sens et inclinaison de nage : lus dans la traînée, adoucis d'une image à l'autre. */
const pose = { face: 1, dir: 1, tilt: 0, swim: 0 };
export function whalePose(trail: Array<{ x: number; y: number }>) {
  const a = trail[0];
  const b = trail[trail.length - 1];
  const dx = a ? b.x - a.x : 0;
  const dy = a ? b.y - a.y : 0;
  if (Math.abs(dx) > 5) pose.dir = Math.sign(dx);
  pose.face += (pose.dir - pose.face) * 0.2;
  pose.tilt += (clamp(dy / 60, -0.42, 0.42) - pose.tilt) * 0.12;
  pose.swim += (Math.min(1, Math.hypot(dx, dy) / 22) - pose.swim) * 0.12;
  return { ...pose, face: Math.abs(pose.face) < 0.15 ? 0.15 * pose.dir : pose.face };
}
export const moodOf = (time: number, ouch: boolean, joy: boolean): Mood => (ouch ? 'ouch' : joy ? 'joy' : blinking(time) ? 'blink' : 'open');
