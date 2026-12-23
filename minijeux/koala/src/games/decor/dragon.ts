// Gardien des Cavernes : grotte de lave et de cristaux, dragon turquoise vu de face, monstres et boss tout ronds.
import type { DragonBossKind } from '../levels';
import { at, blush, crown, eyes, glow, hash, hidden, INK, mod, oval, shape, shine, TAU, wash, type Ctx, type Mood } from './encre';
import { backdrop } from './pinceaux';

interface Cave { back: string[]; ring: [string, string, string]; wall: [string, string, string]; glow: string; lava: [string, string, string]; gem: [string, string]; gem2: [string, string] }
const CAVES: Cave[] = [
  { back: ['#4f1f3e', '#83334a', '#bd5644'], ring: ['#85344b', '#6b2a48', '#552240'], wall: ['#4d2140', '#6d3050', '#341530'], glow: '255,150,80', lava: ['#ffd65c', '#ff9338', '#e4572e'], gem: ['#7fd6e8', '#c8f5fa'], gem2: ['#ff9ec4', '#ffd8e8'] },
  { back: ['#33245c', '#573c84', '#98609a'], ring: ['#553a80', '#452f70', '#372660'], wall: ['#33245a', '#503a80', '#221840'], glow: '225,140,235', lava: ['#ffe07a', '#ff9f5c', '#e0607a'], gem: ['#b79bff', '#e4d8ff'], gem2: ['#7fe0d8', '#d0fbf4'] },
  { back: ['#4b2c20', '#7c4a2e', '#bd7f42'], ring: ['#7a482e', '#643a28', '#502e22'], wall: ['#4a2c22', '#6e4630', '#321c18'], glow: '255,205,100', lava: ['#fff08a', '#ffbe3d', '#ef7d2b'], gem: ['#ffd970', '#fff3c0'], gem2: ['#ff9b7a', '#ffd9c4'] },
];

type P2 = [number, number];
const n1 = (v: number) => v.toFixed(1);
/** Courbe douce qui passe entre les points. */
const soft = (p: P2[]) => p.slice(1, -1).map((q, i) => `Q${n1(q[0])},${n1(q[1])} ${n1((q[0] + p[i + 2][0]) / 2)},${n1((q[1] + p[i + 2][1]) / 2)}`).join('');
/** Anneau de roche : une ouverture arrondie, dentelée de stalactites arrondies en haut. */
function ring(ctx: Ctx, c: string, inset: number, top: number, seed: number) {
  const right: P2[] = [];
  const left: P2[] = [];
  for (let y = 660; y > top + 60; y -= 46) {
    const b = Math.max(0, (top + 210 - y) / 150) ** 2 * 60;
    right.push([720 - inset - b + (hash(y + seed) - 0.5) * 34, y]);
    left.push([inset + b + (hash(y + seed + 5) - 0.5) * 34, y]);
  }
  const roof: P2[] = [];
  const [x0, x1] = [right[right.length - 1][0], left[left.length - 1][0]];
  for (let i = 0; i <= 12; i++) roof.push([x0 + ((x1 - x0) * i) / 12, top + 26 + (i % 2 ? 26 + hash(i + seed) * 44 : -20) + Math.abs(i - 6) * 4]);
  const all = [...right, ...roof, ...left.reverse()];
  shape(ctx, `M0,-10H720V660H${all[0][0]}${soft(all)}L${n1(all[all.length - 1][0])},660H0Z`, c);
}
function gems(ctx: Ctx, x: number, y: number, k: number, rot: number, [c, l]: [string, string], rgb: string) {
  glow(ctx, x, y, 62 * k, rgb, 0.35);
  at(ctx, x, y, k, k, rot, () => {
    for (const [dx, h, w, a] of [[-13, 26, 7, -0.45], [13, 30, 8, 0.4], [0, 44, 10, -0.03]]) at(ctx, dx, 2, 1, 1, a, () => {
      shape(ctx, `M${-w},0V${-h + 10}L0,${-h}L${w},${-h + 10}V0Z`, c, 2.4);
      shape(ctx, `M${-w + 1},-1V${-h + 10}L0,${-h + 2}L-1,-1Z`, l);
    });
  });
}

function paint(ctx: Ctx, v: Cave) {
  wash(ctx, 0, 640, v.back);
  glow(ctx, 360, 500, 340, v.glow, 0.5);
  // au fond : piliers de roche, chutes de lave et lac lointain
  for (const [x, w] of [[300, 15], [404, 21], [506, 13], [218, 18]]) shape(ctx, `M${x - w * 2.4},90Q${x - w},180 ${x - w * 0.7},330Q${x - w},470 ${x - w * 2.6},590H${x + w * 2.6}Q${x + w},470 ${x + w * 0.7},330Q${x + w},180 ${x + w * 2.4},90Z`, v.ring[0]);
  ctx.globalAlpha = 0.62;
  for (const [x, w, y] of [[256, 9, 292], [454, 12, 250]]) {
    shape(ctx, `M${x - w * 2.6},${y - 6}Q${x},${y - 26} ${x + w * 2.6},${y - 6}Q${x + w * 2},${y + 14} ${x + w},${y + 12}Q${x + w - 1},440 ${x + w * 1.7},566H${x - w * 1.7}Q${x - w + 1},440 ${x - w},${y + 12}Q${x - w * 2},${y + 14} ${x - w * 2.6},${y - 6}Z`, v.lava[1]);
    shape(ctx, `M${x - w * 0.2},${y}Q${x},400 ${x - w * 0.4},566M${x + w * 0.5},${y + 60}V${y + 130}`, null, w * 0.5, v.lava[0]);
    glow(ctx, x, 566, 70, v.glow, 0.9);
  }
  shape(ctx, 'M0,566Q180,556 360,564T720,562V640H0Z', v.lava[1]);
  for (let i = 0; i < 16; i++) oval(ctx, 170 + hash(i + 31) * 380, 574 + hash(i + 12) * 26, 16 + hash(i) * 26, 2.4, v.lava[0]);
  ctx.globalAlpha = 1;
  ring(ctx, v.ring[0], 176, 120, 3);
  ring(ctx, v.ring[1], 140, 66, 21);
  for (const [x, y, k, a] of [[196, 470, 0.7, 0.2], [540, 430, 0.8, -0.3]]) gems(ctx, x, y, k, a, v.gem2, v.glow);
  ring(ctx, v.ring[2], 116, 16, 40);
  for (const [x, h, w] of [[150, 96, 20], [178, 58, 15], [566, 112, 22], [538, 62, 15], [592, 60, 16]]) { shape(ctx, `M${x - w},610Q${x - w * 0.4},${610 - h * 0.5} ${x},${610 - h}Q${x + w * 0.4},${610 - h * 0.5} ${x + w},610Z`, v.ring[2]); shape(ctx, `M${x - w * 0.5},600Q${x - w * 0.24},${610 - h * 0.5} ${x - 1},${614 - h}`, null, 3, v.ring[0]); }
  // parois du couloir : elles s'arrêtent là où le dragon s'arrête
  for (const s of [1, -1]) at(ctx, s > 0 ? 0 : 720, 0, s, 1, 0, () => {
    const p: P2[] = [];
    for (let i = 0; i <= 15; i++) p.push([104 + (i % 2 ? 13 : -7) + (hash(i + s * 9) - 0.5) * 8, -20 + i * 46]);
    const edge = `M${p[0][0]},-20${soft(p)}`;
    shape(ctx, `${edge}V680H-10V-20Z`, v.wall[0], 3);
    at(ctx, -15, 0, 1, 1, 0, () => shape(ctx, edge, null, 17, v.wall[1]));
    shape(ctx, edge, null, 2.6, `rgba(${v.glow},0.5)`);
    for (let i = 0; i < 14; i++) {
      const [x, y, r] = [8 + hash(i + 3) * 58, 20 + i * 45, 16 + hash(i + 60) * 14];
      shape(ctx, `M${x - r},${y + r * 0.5}Q${x - r},${y - r * 0.6} ${x},${y - r * 0.6}Q${x + r},${y - r * 0.6} ${x + r},${y + r * 0.5}Q${x},${y + r} ${x - r},${y + r * 0.5}Z`, i % 2 ? v.wall[1] : v.wall[2]);
      shape(ctx, `M${x - r * 0.6},${y - r * 0.2}Q${x - r * 0.2},${y - r * 0.5} ${x + r * 0.3},${y - r * 0.45}`, null, 2.2, `rgba(${v.glow},0.3)`);
    }
    // veines de lave
    for (const [x, y] of [[34, 190], [58, 402], [30, 540]]) { const d = `M${x - 12},${y - 20}Q${x + 8},${y - 12} ${x},${y}T${x + 10},${y + 24}M${x},${y}Q${x + 14},${y - 2} ${x + 22},${y - 12}`; shape(ctx, d, null, 9, `rgba(${v.glow},0.22)`); shape(ctx, d, null, 3.4, v.lava[1]); shape(ctx, d, null, 1.2, v.lava[0]); }
    gems(ctx, 92, s > 0 ? 300 : 210, 1, 1.35, v.gem, '170,235,255');
    gems(ctx, 96, s > 0 ? 512 : 452, 0.8, 1.2, v.gem2, v.glow);
    for (const [x, y, k] of [[104, s > 0 ? 400 : 332, 1], [96, s > 0 ? 420 : 352, 0.7]]) at(ctx, x, y, k, k, 0.5, () => {
      shape(ctx, 'M-4,0Q-2,-8 -3,-13H3Q2,-8 4,0Z', '#fbeed8', 2.2);
      shape(ctx, 'M-13,-11Q-12,-25 0,-25Q12,-25 13,-11Q0,-6 -13,-11Z', '#ffb35c', 2.2);
      oval(ctx, -4, -17, 2.2, 1.8, '#fff3d6'); oval(ctx, 5, -16, 1.8, 1.5, '#fff3d6');
    });
  });
  // stalactites du plafond, tout en haut
  for (let i = 0; i < 9; i++) { const x = 128 + i * 58; const l = 26 + hash(i + 70) * 34; shape(ctx, `M${x - 26},-6Q${x - 9},${l * 0.3} ${x - 4},${l - 4}Q${x},${l + 3} ${x + 4},${l - 4}Q${x + 9},${l * 0.3} ${x + 26},-6Z`, v.wall[0], 2.6); shape(ctx, `M${x - 13},2Q${x - 5},${l * 0.4} ${x - 2},${l * 0.75}`, null, 3, v.wall[1]); }
  // lac de lave et rocher du nid
  const g = ctx.createLinearGradient(0, 596, 0, 640);
  v.lava.forEach((c, i) => g.addColorStop(i / 2, c));
  shape(ctx, 'M0,606Q60,598 120,606T240,606T360,606T480,606T600,606T720,606V640H0Z', g);
  shape(ctx, 'M168,630Q176,604 214,598Q262,578 360,578Q458,578 506,598Q544,604 552,630Q360,650 168,630Z', v.wall[1], 3);
  shape(ctx, 'M168,630Q176,612 206,606Q270,618 360,618Q450,618 514,606Q544,612 552,630Q360,650 168,630Z', v.wall[2]);
  // nid de brindilles
  for (let i = 0; i < 44; i++) {
    const a = (i / 43) * Math.PI;
    const x = 360 - Math.cos(a) * 122;
    const y = 606 + Math.sin(a) * 12 + hash(i) * 5;
    at(ctx, x, y, 1, 1, (hash(i + 9) - 0.5) * 1.1, () => { shape(ctx, 'M-17,2Q0,-4 17,1', null, 7); shape(ctx, 'M-17,2Q0,-4 17,1', null, 3.6, i % 3 ? '#c98f4e' : '#e3b36a'); });
  }
}

export function drawCave(ctx: Ctx, level: number, time: number) {
  const i = Math.floor((level - 1) / 3) % 3;
  const v = CAVES[i];
  backdrop(ctx, `dragon${i}`, (c) => paint(c, v));
  // la lave ondule et fait des bulles, des braises montent
  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.strokeStyle = v.lava[0]; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.rect(0, 590, 164, 50); ctx.rect(556, 590, 164, 50); ctx.clip();
  ctx.beginPath();
  ctx.moveTo(-20, 612);
  for (let x = 0; x <= 760; x += 40) ctx.quadraticCurveTo(x - 10, 607 + Math.sin(time * 2 + x) * 3, x + 10, 612);
  ctx.stroke();
  for (let k = 0; k < 6; k++) { const u = mod(time * 0.5 + hash(k), 1); const x = (k % 2 ? 562 : 6) + hash(k + 20) * 150; oval(ctx, x, 626 - u * 14, 3 + u * 5, 3 + u * 5, u > 0.92 ? null : v.lava[0], 1.6, 0, v.lava[2]); }
  ctx.restore();
  for (let k = 0; k < 16; k++) {
    const u = mod(time * (0.06 + hash(k) * 0.06) + hash(k + 40), 1);
    oval(ctx, 130 + hash(k + 50) * 460 + Math.sin(time + k) * 14, 610 - u * 560, 1.6 + hash(k) * 1.4, 1.6 + hash(k) * 1.4, `rgba(${v.glow},${n1((1 - u) * 0.9)})`);
  }
}

/** Stalactite de cristal bleu : vive, pour qu'on la voie tomber. */
export function drawStalactite(ctx: Ctx, x: number, y: number, vy: number) {
  shape(ctx, `M-8,-30V${-44 - vy * 0.08}M7,-31V${-52 - vy * 0.1}`.replace(/(-?[\d.]+),(-?[\d.]+)V(-?[\d.]+)/g, (_, a, b, c) => `${n1(+a + x)},${n1(+b + y)}V${n1(+c + y)}`), null, 2.4, 'rgba(200,240,255,0.5)');
  at(ctx, x, y, 1.06, 1.06, 0, () => {
    shape(ctx, 'M-11,-17L-17,-24L-9,-28L0,-25L9,-29L17,-23L12,-15L11,-2L5,8L0,22L-6,7L-12,-3Z', '#4fb4f2', 2.8);
    shape(ctx, 'M9,-29L17,-23L12,-15L11,-2L5,8L0,22L3,-10Z', '#2c86d8');
    shape(ctx, 'M-9,-27L0,-24L2,-10L-1,14L-6,5L-11,-4L-10,-17Z', '#9be0ff');
    shape(ctx, 'M-7,-21L-4,-20L-4,-2L-7,-7Z', '#f0fcff');
    shape(ctx, 'M-11,-17L-17,-24L-9,-28L0,-25L9,-29L17,-23L12,-15L11,-2L5,8L0,22L-6,7L-12,-3Z', null, 2.6);
  });
}
export function drawEgg(ctx: Ctx, x: number, y: number, i: number, time: number) {
  const w = Math.max(0, Math.sin(time * 1.1 + i * 2.1) - 0.86) * 7;
  at(ctx, x, y + 12, 1.06, 1.06, Math.sin(time * 16) * 0.14 * w, () => {
    shape(ctx, 'M0,-32C11,-31 15,-14 12.4,-4C10,4 -10,4 -12.4,-4C-15,-14 -11,-31 0,-32Z', '#ffd640', 2.6);
    shape(ctx, 'M-12.4,-4C-10,4 10,4 12.4,-4C13,-7 13,-10 12.6,-13C8,-3 -3,0 -12.4,-4Z', '#f2ab2c');
    for (const [a, b, r] of [[-4, -8, 3.2], [6, -17, 3], [4, -4, 2], [-6, -20, 2]]) oval(ctx, a, b, r, r * 0.85, '#ff9a4a');
    shine(ctx, -4.4, -23, 2.8, 5, 20, 0.75);
    shape(ctx, 'M0,-32C11,-31 15,-14 12.4,-4C10,4 -10,4 -12.4,-4C-15,-14 -11,-31 0,-32Z', null, 2.6);
  });
}

// ---------- dragons vus de face ----------
interface Scale { body: string; dark: string; belly: string; wing: string; rib: string; spike: string; horn: string }
const TEAL: Scale = { body: '#3db6a2', dark: '#2a9383', belly: '#fdf0c4', wing: '#ffcf8c', rib: '#e09a4e', spike: '#f59e45', horn: '#fff3d6' };
const BABY: Scale = { body: '#7ad8a4', dark: '#55b886', belly: '#fff7d6', wing: '#ffd8a8', rib: '#e8aa66', spike: '#ffb869', horn: '#fff3d6' };
const SHADE: Scale = { body: '#8a63d8', dark: '#6643b0', belly: '#e6d6ff', wing: '#5c3da0', rib: '#a98af0', spike: '#f0a6f5', horn: '#f3e8ff' };
const MEMBRANE = 'M0,0C-1.6,-7.6 -4.6,-14.6 -8.4,-20.6C-12.6,-21.4 -17.6,-20.6 -21.6,-17.6Q-17.8,-13.6 -19.6,-8.4Q-15.4,-5.8 -13,-1.2Q-8,-2.6 -3.4,1.8Z';

function dragonFront(ctx: Ctx, c: Scale, time: number, mood: Mood, puff: number, speed: number, lean: number, baby = false) {
  const beat = Math.sin(time * speed);
  for (const s of [-1, 1]) at(ctx, s * 9, 1, -s * 1.95, 1.95, 0, () => at(ctx, 0, 0, 1, 1 - beat * 0.06, -0.62 - beat * 0.42, () => {
    shape(ctx, MEMBRANE, c.wing, 1.5);
    shape(ctx, 'M-8.4,-20.6L-20.8,-17.8M-8.4,-20.6L-18.8,-8.6M-8.4,-20.6L-12.6,-1.8', null, 1, c.rib);
    shape(ctx, 'M-.6,-.6C-2.2,-7.6 -4.8,-14.2 -8.2,-19.8', null, 3.8);
    shape(ctx, 'M-.6,-.6C-2.2,-7.6 -4.8,-14.2 -8.2,-19.8', null, 2, c.body);
    shape(ctx, 'M-9.6,-20.2L-8.8,-24.4L-6.8,-20.2Z', c.horn, 0.9);
  }));
  // queue
  const w = Math.sin(time * 5) * 6 - lean * 9;
  const tail = `M0,16C${n1(w)},25 ${n1(-w)},31 ${n1(w * 0.5)},37`;
  shape(ctx, tail, null, 10.6);
  shape(ctx, tail, null, 6, c.body);
  at(ctx, w * 0.5, 36, 1, 1, w * 0.04, () => shape(ctx, 'M0,-2C-8,-1 -10,4 -7,8Q-3,6 0,12Q3,6 7,8C10,4 8,-1 0,-2Z', c.spike, 2.1));
  for (const s of [-1, 1]) {
    oval(ctx, s * 9, 20, 6, 5, c.dark, 2.3, s * 0.3);
    shape(ctx, `M${s * 9 - 3},23.6l1,2.4l1.6,-2.2M${s * 9 + 1},23.8l1.2,2.2l1.4,-2.4`, c.horn, 0.9);
  }
  const body = 'M0,-9C10,-9 15.4,2 15,11C14.4,19.6 8,23.6 0,23.6C-8,23.6 -14.4,19.6 -15,11C-15.4,2 -10,-9 0,-9Z';
  shape(ctx, body, c.body);
  shape(ctx, 'M15,8C15,19.6 8,23.6 0,23.6C-8,23.6 -14.4,19.6 -15,11C-10,20 8,21 15,8Z', c.dark);
  shape(ctx, 'M0,-6C7,-6 10,3 9.6,10.4C9,17.6 5,21 0,21C-5,21 -9,17.6 -9.6,10.4C-10,3 -7,-6 0,-6Z', c.belly);
  shape(ctx, 'M-8.6,4Q0,7 8.6,4M-9,10Q0,13 9,10M-7.4,16Q0,18.6 7.4,16', null, 1.3, c.rib);
  shape(ctx, body, null, 2.4);
  for (const s of [-1, 1]) at(ctx, s * 13, 5, s, 1, -0.25 + beat * 0.12, () => { shape(ctx, 'M-2,-3Q6,-2 5,6Q3,10 -1,8Q-4,3 -2,-3Z', c.body, 2.2); shape(ctx, 'M1.4,8.4l1,2l1.4,-2.2', c.horn, 0.8); });
  at(ctx, 0, -8 - puff * 1.5, 1 + puff * 0.04, 1 + puff * 0.05, lean * 0.1, () => {
    for (const s of [-1, 1]) at(ctx, s * 14, -11, s, 1, beat * 0.08, () => { shape(ctx, 'M-2,-4L10,-9L8.6,-3L12,0L7.6,2.6L8,7L-2,4Z', c.wing, 1.9); shape(ctx, 'M0,-1.6L8,-6.4M0,.4L9,0M0,2L6,4.6', null, 1, c.rib); });
    for (const s of [-1, 1]) at(ctx, s * 8, -23, s, 1, 0, () => { shape(ctx, 'M-4,2C-2,-3 1,-8 6,-11C6.6,-5 5,1 3.6,5Z', c.horn, 2); shape(ctx, 'M0,-2.6L3.8,-1M2.4,-6L5.4,-4.8', null, 1, c.rib); });
    const head = 'M0,-27C11,-27 17.6,-20.6 17.6,-12.4C17.6,-8 16.4,-4.6 13.6,-1.8C10.4,2.4 5.4,4.4 0,4.4C-5.4,4.4 -10.4,2.4 -13.6,-1.8C-16.4,-4.6 -17.6,-8 -17.6,-12.4C-17.6,-20.6 -11,-27 0,-27Z';
    shape(ctx, head, c.body, 2.5);
    shape(ctx, 'M-2.4,-26.4L0,-33L2.4,-26.4Z', c.spike, 1.8);
    shape(ctx, 'M0,-6.6C7,-6.6 11.6,-4 11.4,-.6C11,3 6,4.6 0,4.6C-6,4.6 -11,3 -11.4,-.6C-11.6,-4 -7,-6.6 0,-6.6Z', baby ? c.belly : c.body);
    shape(ctx, 'M-10.6,1.2C-7,3.8 7,3.8 10.6,1.2C7,4.6 3.6,4.8 0,4.8C-3.6,4.8 -7,4.6 -10.6,1.2Z', c.belly);
    shine(ctx, -8.6, -21.4, 4, 1.9, -35);
    blush(ctx, -12, -5, 0.95);
    blush(ctx, 12, -5, 0.95);
    eyes(ctx, [[-7.2, -12.4, 1.24], [7.2, -12.4, 1.24]], mood, time);
    oval(ctx, -2.6, -4.6, 0.9, 1.1, INK);
    oval(ctx, 2.6, -4.6, 0.9, 1.1, INK);
    if (puff > 0) oval(ctx, 0, 0.6, 3 + puff, 2 + puff * 1.6, '#8c3b30', 1.4);
    else { shape(ctx, 'M-5.6,-.8Q0,3.4 5.6,-.8', null, 1.6); shape(ctx, 'M3,.6l1,2l1.2,-2.6', '#fff', 0.8); }
  });
}

export function drawDragon(ctx: Ctx, x: number, y: number, invuln: number, time: number, puff: number, lean: number) {
  if (hidden(invuln, time)) return;
  at(ctx, x, y - Math.sin(time * 12) * 1.6, 1, 1, lean * 0.2, () => dragonFront(ctx, TEAL, time, invuln > 1 ? 'ouch' : 'open', puff, 12, lean));
}
export function drawBabyDragon(ctx: Ctx, x: number, y: number, time: number, busy: boolean) {
  at(ctx, x, y + Math.sin(time * 5.5) * 3.5, 0.56, 0.56, 0, () => dragonFront(ctx, BABY, time + 1, busy ? 'happy' : 'open', busy ? 1 : 0, 16, 0, true));
}

// ---------- monstres ----------
/** Ailes de chauve-souris, une de chaque côté ; r : envergure d'une aile. */
function batWings(ctx: Ctx, r: number, beat: number, c: string, rib: string, dx: number, dy: number) {
  for (const s of [-1, 1]) at(ctx, s * dx, dy, (s * r) / 26, r / 26, 0, () => at(ctx, 0, 0, 1, 1, -beat * 0.4, () => {
    shape(ctx, 'M-2,-2C4,-13 14,-17 25,-14Q22,-8 25,-1Q19,-3 16,4Q11,0 7,6Q3,3 -2,6Z', c, 2.3);
    shape(ctx, 'M1,-2Q8,-10 22,-12.6M8,-8L15,1M4,-5L7,3', null, 1.3, rib);
  }));
}
/** Chauve-souris joufflue ; hp > 1 : la grosse violette. */
export function drawBat(ctx: Ctx, x: number, y: number, hp: number, time: number) {
  const [c, c2, wing] = hp > 1 ? ['#a06be0', '#7a48bc', '#7a48bc'] : ['#8b93b8', '#68709a', '#68709a'];
  const beat = Math.sin(time * 14 + x * 0.1);
  at(ctx, x, y - beat * 2, 1.06, 1.06, 0, () => {
    batWings(ctx, 27, beat, wing, c, 9, 0);
    for (const s of [-1, 1]) { shape(ctx, `M${s * 3},-9L${s * 12},-22L${s * 14},-7Z`, c, 2.3); shape(ctx, `M${s * 6.6},-11L${s * 11},-17.6L${s * 11.6},-9Z`, '#f7b3c8'); }
    oval(ctx, 0, 1, 14, 13, c, 2.5);
    shape(ctx, 'M-13,5C-8,13 8,13 13,5C11,11 6,14 0,14C-6,14 -11,11 -13,5Z', c2);
    oval(ctx, 0, 7, 6.6, 5, '#f1e6fb');
    eyes(ctx, [[-5, -1.4, 1.02], [5, -1.4, 1.02]], 'open', time + x);
    shape(ctx, 'M-9.6,-7.4L-3.4,-5.4M9.6,-7.4L3.4,-5.4', null, 1.8);
    shape(ctx, 'M-4,4.4Q0,7 4,4.4', null, 1.5);
    shape(ctx, 'M-3,5.2l1,3l1.4,-2.6M3,5.2l-1,3l-1.4,-2.6', '#fff', 0.9);
    blush(ctx, -9, 4, 0.7);
    blush(ctx, 9, 4, 0.7);
    shine(ctx, -6, -7.6, 3, 1.4, -35);
  });
}
/** Lutin de feu : une flamme à petites ailes. */
export function drawImp(ctx: Ctx, x: number, y: number, hp: number, time: number) {
  const t = Math.sin(time * 11 + x);
  const c = hp > 1 ? '#f2543d' : '#ff8a3c';
  at(ctx, x, y + Math.sin(time * 8) * 3, 1.04, 1.04, 0, () => {
    batWings(ctx, 19, Math.sin(time * 13), '#b93a4a', '#ff9d7a', 9, 1);
    shape(ctx, `M-13,4C-16,-6 -8,-10 -9,-18C-5,-16 -3,-14 -2,-11C-2,-18 ${n1(1 + t)},-22 ${n1(4 + t * 2)},-25C5,-19 7,-16 7,-11C9,-12 10,-14 10,-17C15,-9 16,-2 13,4C11,12 6,15 0,15C-6,15 -11,12 -13,4Z`, c, 2.5);
    shape(ctx, 'M-8,5C-9,-1 -4,-3 -3,-8C1,-6 2,-3 3,-6C8,-1 9,3 8,6C6,12 -6,12 -8,5Z', '#ffc94a');
    eyes(ctx, [[-4.4, 0, 0.98], [4.6, 0, 0.98]], 'open', time + x);
    shape(ctx, 'M-8.6,-5.4L-2.8,-3.8M8.8,-5.4L3,-3.8', null, 1.7);
    shape(ctx, 'M-4,6Q0,10 4.4,6Q0,7.4 -4,6Z', '#8c3b30', 1.2);
    blush(ctx, -8.4, 4.6, 0.6);
    blush(ctx, 8.6, 4.6, 0.6);
  });
}
export function drawEmber(ctx: Ctx, x: number, y: number, vx: number, vy: number, time: number) {
  oval(ctx, x, y, 11, 11, 'rgba(255,120,110,0.35)');
  at(ctx, x, y, 1, 1, Math.atan2(vy, vx) - Math.PI / 2, () => {
    shape(ctx, `M0,7.4C-7,7.4 -8,0 -5,-4L${n1(Math.sin(time * 20) * 2)},-14L5,-4C8,0 7,7.4 0,7.4Z`, '#f2405a', 1.8);
    oval(ctx, 0, 2, 3.4, 3.4, '#ffd0c0');
  });
}
/** Casque : doré tant qu'il arrête encore plusieurs tirs. */
export function drawHelmet(ctx: Ctx, x: number, y: number, armor = 0) {
  if (!armor) return;
  const [c, l] = armor > 1 ? ['#ffc42e', '#ffeb9a'] : ['#b9c6da', '#eef4fb'];
  at(ctx, x, y - 8, 1, 1, 0, () => {
    shape(ctx, 'M-3.4,-14Q-6,-24 0,-28Q6,-24 3.4,-14Z', '#f2543d', 2);
    shape(ctx, 'M-17,1C-17,-11 -9,-18 0,-18C9,-18 17,-11 17,1Q0,-4 -17,1Z', c, 2.5);
    shape(ctx, 'M-13,-3C-12,-10 -7,-14 -2,-14.6', null, 2.8, l);
    shape(ctx, 'M-18,1.4Q0,-4 18,1.4', null, 6.4);
    shape(ctx, 'M-18,1.4Q0,-4 18,1.4', null, 2.8, l);
    for (const a of [-11, 0, 11]) oval(ctx, a, a ? 0 : -1.4, 1.2, 1.2, INK);
  });
}

// ---------- tirs ----------
export interface Shot { x: number; y: number; vx: number; vy: number; kind: string; radius: number }
export function drawShot(ctx: Ctx, f: Shot, time: number) {
  const r = f.radius;
  const w = Math.sin(time * 30 + f.x) * 0.12;
  at(ctx, f.x, f.y, r / 12, r / 12, Math.atan2(f.vy, f.vx) + Math.PI / 2, () => {
    const flame = (c: string, c2: string, c3: string, halo: string, long = 1) => {
      oval(ctx, 0, 0, 17, 17, halo);
      shape(ctx, `M0,-12C8,-12 12,-6 12,0C12,8 6,10 ${n1(w * 20)},${n1(26 * long)}C-6,10 -12,8 -12,0C-12,-6 -8,-12 0,-12Z`.replace(/-?\d+\.\d+/g, (v) => String(Math.round(+v))), c);
      shape(ctx, 'M0,-10C6,-10 9,-5 9,0C9,6 4,8 0,17C-4,8 -9,6 -9,0C-9,-5 -6,-10 0,-10Z', c2);
      oval(ctx, 0, -2, 5, 5.4, c3);
    };
    if (f.kind === 'plasma') { flame('#2f9be8', '#7fe3fb', '#f0feff', 'rgba(90,200,255,0.35)', 0.8); oval(ctx, 0, 0, 14, 5, null, 1.6, time * 6, '#e8fcff'); }
    else if (f.kind === 'meteor') {
      flame('#f0592a', '#ff9a3c', '#ffe27a', 'rgba(255,130,50,0.4)', 1.3);
      shape(ctx, 'M-9,-5L-4,-11L5,-10L10,-3L7,5L-1,8L-8,4Z', '#8a4a3c', 1.6);
      oval(ctx, -2, -4, 2.6, 2.2, '#ffcf5c'); oval(ctx, 4, 1, 2, 1.7, '#ffcf5c');
    } else if (f.kind === 'lightning') {
      oval(ctx, 0, 0, 15, 15, 'rgba(195,140,255,0.42)');
      shape(ctx, 'M2,-15L-8,2H-1L-4,14L8,-3H1L6,-15Z', '#fff0a0', 2.2, '#8a4fe0');
    } else if (f.kind === 'vortex') {
      oval(ctx, 0, 0, 14, 14, 'rgba(70,215,195,0.4)');
      for (let i = 0; i < 3; i++) at(ctx, 0, 0, 1, 1, time * 10 + (i * TAU) / 3, () => shape(ctx, 'M0,0Q9,-2 9,-11', null, 3.4, i ? '#a8f7e8' : '#3fd0b8'));
      oval(ctx, 0, 0, 4.6, 4.6, '#f0fffb');
    } else if (f.kind === 'phoenix') {
      flame('#ff9a2e', '#ffdc4a', '#fffbe0', 'rgba(255,220,90,0.35)', 1.2);
      for (const s of [-1, 1]) shape(ctx, `M${s * 5},-4Q${s * 18},-8 ${s * 17},8Q${s * 10},2 ${s * 5},5Z`, '#ffb93c');
    } else if (f.kind === 'triple') flame('#f26a2c', '#ffa640', '#ffeb8a', 'rgba(255,150,60,0.35)');
    else flame('#f97a24', '#ffc53a', '#fff6b8', 'rgba(255,190,70,0.35)');
  });
}

// ---------- boss : mêmes tailles qu'avant, visages ronds ----------
/** Grands yeux et gros sourcils : fâchés pour rire. */
function bossFace(ctx: Ctx, y: number, gap: number, k: number, time: number, hurt: boolean) {
  eyes(ctx, [[-gap, y, k], [gap, y, k]], hurt ? 'ouch' : 'open', time);
  if (!hurt) shape(ctx, `M${-gap - 4 * k},${y - 6.4 * k}L${-gap + 3 * k},${y - 4.4 * k}M${gap + 4 * k},${y - 6.4 * k}L${gap - 3 * k},${y - 4.4 * k}`, null, 2 * k);
  blush(ctx, -gap - 3.6 * k, y + 5 * k, k * 0.9);
  blush(ctx, gap + 3.6 * k, y + 5 * k, k * 0.9);
}
export function drawBoss(ctx: Ctx, kind: DragonBossKind, x: number, y: number, invuln: number, time: number) {
  if (hidden(invuln, time)) return;
  const hurt = invuln > 0;
  const beat = Math.sin(time * 6);
  if (kind === 'ombre') {
    glow(ctx, x, y, 96, '190,130,255', 0.45);
    at(ctx, x, y, 1.72, 1.72, 0, () => dragonFront(ctx, SHADE, time, hurt ? 'ouch' : 'open', 0, 6, 0));
    if (!hurt) at(ctx, x, y - 14, 1.72, 1.72, 0, () => shape(ctx, 'M-12,-19.4L-4,-17M12,-19.4L4,-17', null, 2.2));
    crown(ctx, x, y - 59, 0.8);
    return;
  }
  if (kind === 'magma') at(ctx, x, y - beat * 3, 1, 1, 0, () => {
    glow(ctx, 0, 0, 92, '255,150,60', 0.5);
    batWings(ctx, 56, beat, '#d2413a', '#ff9a5c', 26, -4);
    for (const s of [-1, 1]) at(ctx, s * 17, -22, s, 1, 0, () => { shape(ctx, 'M-7,4C-4,-8 6,-14 9,-30C19,-18 16,-2 8,8Z', '#5b3040', 2.8); shape(ctx, 'M1,-6L10,-3M6,-14L13,-11', null, 2, '#ff9a4a'); });
    for (const s of [-1, 1]) { oval(ctx, s * 17, 30, 10, 7, '#8e3230', 2.8); }
    shape(ctx, 'M0,-32C24,-32 40,-18 40,2C40,22 24,33 0,33C-24,33 -40,22 -40,2C-40,-18 -24,-32 0,-32Z', '#e25a36', 3);
    shape(ctx, 'M40,2C40,22 24,33 0,33C-24,33 -40,22 -40,2C-30,26 30,28 40,2Z', '#b23c30');
    for (const [a, b, r] of [[-28, -12, 6], [27, -14, 6.6], [31, 6, 5], [-32, 8, 5]]) { oval(ctx, a, b, r, r * 0.8, '#8e3230', 1.8); }
    shape(ctx, 'M0,6C15,6 23,12 21,20C18,28 9,31 0,31C-9,31 -18,28 -21,20C-23,12 -15,6 0,6Z', '#ffcf4a');
    shape(ctx, 'M-12,22q6,-6 12,0t12,0', null, 3, '#ff9a2e');
    shape(ctx, 'M0,-32C24,-32 40,-18 40,2C40,22 24,33 0,33C-24,33 -40,22 -40,2C-40,-18 -24,-32 0,-32Z', null, 3);
    shine(ctx, -18, -22, 8, 3.4, -28);
    bossFace(ctx, -8, 12, 1.9, time, hurt);
    shape(ctx, 'M-9,6Q0,14 9,6Q0,9 -9,6Z', '#7a2620', 2);
    shape(ctx, 'M-6,8l2,4l2.4,-3M6,8l-2,4l-2.4,-3', '#fff', 1);
    crown(ctx, 0, -30, 1.06);
  });
  else if (kind === 'glace') at(ctx, x, y + Math.sin(time * 3) * 3, 1, 1, 0, () => {
    glow(ctx, 0, 0, 92, '170,230,255', 0.5);
    for (const s of [-1, 1]) at(ctx, s * 16, -2, s, 1, -beat * 0.14, () => {
      shape(ctx, 'M0,-4L30,-40L38,-24L58,-22L48,-4L56,18L34,10L28,24L0,10Z', '#9bdcf8', 2.8);
      shape(ctx, 'M4,0L30,-33L32,-18ZM6,3L50,-18L40,-4ZM8,6L46,12L30,4Z', '#e4f8ff');
    });
    shape(ctx, 'M-13,-4Q-20,18 -36,34Q-28,40 -19,33Q-9,44 0,37Q9,44 19,33Q28,40 36,34Q20,18 13,-4Z', '#5db8ec', 2.8);
    shape(ctx, 'M-8,0Q-12,18 -20,30Q-10,36 0,31Q10,36 20,30Q12,18 8,0Z', '#bfeafd');
    shape(ctx, 'M0,10v14M-6,13.6l12,7M6,13.6l-12,7', null, 2.2, '#fff');
    shape(ctx, 'M-25,-14C-28,-36 -14,-43 0,-43C14,-43 28,-36 25,-14C27,-4 30,2 26,8Q18,4 18,-6H-18Q-18,4 -26,8C-30,2 -27,-4 -25,-14Z', '#8fd0f5', 2.8);
    oval(ctx, 0, -17, 21, 20, '#fbf3ee', 2.6);
    shape(ctx, 'M-21,-18C-20,-34 -8,-38 0,-38C8,-38 20,-34 21,-18Q12,-22 8,-30Q-2,-20 -21,-18Z', '#8fd0f5', 2);
    bossFace(ctx, -14, 8.6, 1.5, time, hurt);
    shape(ctx, 'M-4,-4.6Q0,-1.6 4,-4.6', null, 1.9);
    shape(ctx, 'M-19,-33L-22,-51L-11,-42L0,-61L11,-42L22,-51L19,-33Q0,-42 -19,-33Z', '#c9f1ff', 2.6);
    shape(ctx, 'M0,-55L4,-42L0,-38L-4,-42Z', '#5db8ec', 1.4);
  });
  else at(ctx, x, y, 1, 1, 0, () => {
    for (const s of [-1, 1]) {
      const l = Math.sin(time * 4 + s) * 5;
      shape(ctx, `M${s * 36},-6L${s * 48},${n1(2 + l)}`, null, 15); shape(ctx, `M${s * 36},-6L${s * 48},${n1(2 + l)}`, null, 10, '#8f8780');
      at(ctx, s * 57, 6 + l, s, 1, 0, () => { shape(ctx, 'M-15,-12Q-6,-22 6,-18Q17,-14 16,2Q16,18 2,19Q-14,20 -16,6Z', '#b5aca2', 2.8); shape(ctx, 'M-14,8Q0,14 16,2Q16,18 2,19Q-12,20 -14,8Z', '#8f8780'); shape(ctx, 'M2,6v10M9,4v9', null, 2); });
    }
    for (const s of [-1, 1]) shape(ctx, `M${s * 18 - 11},30H${s * 18 + 11}V41Q${s * 18},46 ${s * 18 - 11},41Z`, '#8f8780', 2.8);
    const rock = 'M-31,-40Q-14,-49 8,-46Q30,-46 38,-30Q48,-10 43,14Q38,34 12,37Q-20,40 -36,26Q-49,10 -44,-16Q-42,-34 -31,-40Z';
    shape(ctx, rock, '#c4bbb0', 3);
    shape(ctx, 'M43,14Q38,34 12,37Q-20,40 -36,26Q-42,20 -44,10Q-10,34 43,2Z', '#9a9188');
    shape(ctx, 'M-41,-26Q-38,-44 -14,-46Q20,-52 34,-37Q41,-28 41,-22Q32,-20 29,-30Q22,-22 14,-32Q4,-22 -6,-33Q-14,-22 -22,-31Q-30,-18 -41,-26Z', '#86bf55', 2.4);
    shape(ctx, 'M-30,-37Q-10,-45 14,-42', null, 3, '#b4e07c');
    at(ctx, 24, -45, 1, 1, 0.2 + Math.sin(time * 2) * 0.1, () => { shape(ctx, 'M0,2V-8', null, 2.4, '#5f9a3e'); for (let i = 0; i < 5; i++) at(ctx, 0, -12, 1, 1, i * 1.257, () => oval(ctx, 0, -4.4, 3, 4, '#ffb7d0', 1.2)); oval(ctx, 0, -12, 2.8, 2.8, '#ffd84a', 1.2); });
    const crack = 'M-26,30L-17,20L-9,28L2,17M28,26l-7,-9l6,-8';
    shape(ctx, crack, null, 6, 'rgba(255,190,70,0.4)'); shape(ctx, crack, null, 2.8, '#ffc23d');
    bossFace(ctx, -8, 14, 2, time, hurt);
    shape(ctx, 'M-9,10H9M-3,10v4M3,10v4', null, 2.4);
  });
}
/** Bulle de glace autour de la Reine. */
export function drawIceShield(ctx: Ctx, x: number, y: number, guard: number, time: number) {
  oval(ctx, x, y - 6, 62, 62, 'rgba(190,232,255,0.26)', 5 + guard);
  oval(ctx, x, y - 6, 62, 62, null, 2 + guard, 0, '#dff5ff');
  for (let i = 0; i < 6; i++) { const a = time * 0.6 + (i * TAU) / 6; at(ctx, x + Math.cos(a) * 62, y - 6 + Math.sin(a) * 62, 0.8, 0.8, a, () => shape(ctx, 'M0,-9L6,0L0,9L-6,0Z', '#fff', 2, '#6cc0ec')); }
  shine(ctx, x - 26, y - 44, 14, 6, -40, 0.7);
}
