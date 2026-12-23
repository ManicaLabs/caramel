// Tisseuse d'Arc-en-Ciel : ciel pastel, îles flottantes et château ; licorne au galop sur ses ponts.
import { at, blush, crown, eyes, glow, hash, hidden, mod, oval, scene, shape, shine, TAU, wash, type Ctx } from './encre';
import { drawEquine, UNICORN } from './ecurie';

interface Sky { sky: string[]; orb: string; halo: string; far: string; mid: string; near: [string, string]; rock: [string, string]; grass: [string, string]; wall: [string, string, string] }
const SKIES: Sky[] = [
  { sky: ['#5b4aa8', '#9a68c0', '#dc88b8', '#f6b3b4'], orb: '#ffe9c4', halo: '255,225,190', far: '#a874c2', mid: '#c988c4', near: ['#e3a5cc', '#f3c4da'], rock: ['#8a62ae', '#74509a'], grass: ['#7fc0a8', '#a4dcbc'], wall: ['#c9a0dc', '#ab7fc8', '#7d5cae'] },
  { sky: ['#3f6cb4', '#5f9fce', '#8fc6d8', '#f4d3c0'], orb: '#fff3c0', halo: '255,240,190', far: '#7fb0d6', mid: '#9cc8e0', near: ['#b9dcea', '#d9eef2'], rock: ['#7288bc', '#5d72a8'], grass: ['#74bf92', '#a0dcaa'], wall: ['#c0cdec', '#9fb0dc', '#e08fa8'] },
  { sky: ['#232058', '#40337e', '#6d4b9e', '#a868a8'], orb: '#fff6d8', halo: '215,205,255', far: '#50408c', mid: '#65509e', near: ['#7c63b0', '#9a7dc6'], rock: ['#4c3c86', '#3d3070'], grass: ['#4f9a94', '#74c0ae'], wall: ['#8d78c4', '#7060ac', '#4e3f8c'] },
];
const BOWS = ['#ff6b7d', '#ffa552', '#ffe066', '#6fd88a', '#62b6f7', '#b58af0'];

/** Banc de nuages qui se raccorde d'un bord à l'autre. */
function bank(ctx: Ctx, y: number, r: number, n: number, seed: number, c: string, top?: string) {
  const puff = (dy: number, dr: number, col: string) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = -1; i <= n; i++) {
      const j = mod(i, n);
      const rr = r * (0.75 + hash(j + seed) * 0.6) + dr;
      ctx.moveTo((i + 0.5) * (720 / n) + rr, y + hash(j + seed + 9) * r * 0.6 + dy);
      ctx.arc((i + 0.5) * (720 / n), y + hash(j + seed + 9) * r * 0.6 + dy, rr, 0, TAU);
    }
    ctx.fill();
  };
  if (top) puff(-5, 0, top);
  puff(0, 0, c);
  ctx.fillRect(0, y + r * 0.4, 720, 640);
}
function castle(ctx: Ctx, x: number, y: number, k: number, [c, d, roof]: [string, string, string]) {
  at(ctx, x, y, k, k, 0, () => {
    const tower = (tx: number, w: number, h: number) => {
      shape(ctx, `M${tx - w},0V${-h}H${tx + w}V0Z`, c);
      shape(ctx, `M${tx + w * 0.3},0V${-h}H${tx + w}V0Z`, d);
      shape(ctx, `M${tx - w - 4},${-h}Q${tx - 3},${-h - w * 1.6} ${tx},${-h - w * 3}Q${tx + 3},${-h - w * 1.6} ${tx + w + 4},${-h}Z`, roof);
      shape(ctx, `M${tx},${-h - w * 3}v-9l9,3l-9,3`, '#ffd3e4', 1.4, roof);
      shape(ctx, `M${tx - 3},${-h + 20}V${-h + 12}Q${tx},${-h + 7} ${tx + 3},${-h + 12}V${-h + 20}Z`, '#ffeeb0');
    };
    tower(-46, 10, 48); tower(46, 10, 56); tower(-20, 12, 82); tower(22, 11, 70);
    shape(ctx, 'M-52,0V-34H-46V-40H-38V-34H-30V-40H-22V-34H-14V-40H-6V-34H2V-40H10V-34H18V-40H26V-34H34V-40H42V-34H52V0Z', c);
    tower(0, 14, 62);
    shape(ctx, 'M-8,0V-14Q0,-24 8,-14V0Z', roof);
  });
}
function island(ctx: Ctx, x: number, y: number, k: number, v: Sky, seed: number) {
  at(ctx, x, y, k, k, 0, () => {
    shape(ctx, 'M-62,0Q-50,26 -30,30Q-22,54 -4,72Q8,58 18,38Q46,30 62,0Z', v.rock[0]);
    shape(ctx, 'M14,2Q20,30 -4,72Q8,58 18,38Q46,30 62,0Z', v.rock[1]);
    shape(ctx, 'M-66,2Q-60,-12 -30,-13Q0,-20 34,-13Q62,-12 66,2Q52,12 40,4Q28,16 14,6Q0,16 -14,6Q-28,16 -40,5Q-54,12 -66,2Z', v.grass[0]);
    shape(ctx, 'M-54,-4Q-30,-11 0,-13Q28,-12 46,-7', null, 3.4, v.grass[1]);
    // cascade
    shape(ctx, 'M30,-8Q40,-6 40,10V62Q34,72 28,62V10Q28,0 30,-8Z', 'rgba(225,245,255,0.75)');
    shape(ctx, 'M32,8V50M36,16V56', null, 1.6, '#fff');
    for (let i = 0; i < 3; i++) {
      const tx = -44 + i * 22;
      const r = 11 + hash(seed + i) * 6;
      shape(ctx, `M${tx},-8V${-20 - r}`, null, 4, v.rock[1]);
      oval(ctx, tx, -24 - r, r, r * 1.05, i % 2 ? '#f0a3c8' : v.grass[0]);
      oval(ctx, tx - r * 0.3, -28 - r, r * 0.5, r * 0.42, i % 2 ? '#ffc8de' : v.grass[1]);
    }
  });
}
function paintSky(ctx: Ctx, v: Sky) {
  wash(ctx, 0, 640, v.sky);
  for (let i = 0; i < 70; i++) { const r = 0.8 + hash(i + 7) * 1.3; oval(ctx, hash(i) * 720, hash(i + 90) * 330, r, r, 'rgba(255,255,255,0.7)'); }
  glow(ctx, 520, 170, 260, v.halo, 0.75);
  oval(ctx, 520, 170, 62, 62, v.orb);
  oval(ctx, 502, 152, 11, 9, 'rgba(230,190,170,0.3)'); oval(ctx, 540, 184, 15, 12, 'rgba(230,190,170,0.3)'); oval(ctx, 512, 200, 8, 6, 'rgba(230,190,170,0.3)');
  // grand arc-en-ciel au loin
  ctx.globalAlpha = 0.3;
  BOWS.forEach((c, i) => shape(ctx, `M${-60 + i * 11},640A${330 - i * 11},${370 - i * 11} 0 0 1 ${600 - i * 11},640`, null, 11.6, c));
  ctx.globalAlpha = 1;
  // nuages étirés
  for (const [x, y, w] of [[120, 120, 90], [330, 74, 60], [640, 280, 80], [250, 236, 64]]) { ctx.globalAlpha = 0.4; oval(ctx, x, y, w, 9, v.near[1]); oval(ctx, x + w * 0.3, y - 8, w * 0.5, 9, v.near[1]); ctx.globalAlpha = 1; }
  bank(ctx, 520, 58, 7, 4, v.far);
  castle(ctx, 236, 512, 1.25, v.wall);
  bank(ctx, 548, 48, 9, 30, v.mid);
}

export function drawSky(ctx: Ctx, level: number, time: number) {
  const m = Math.floor((level - 1) / 2) % 3;
  const v = SKIES[m];
  scene(ctx, `licorne${m}`, (c) => paintSky(c, v));
  for (let i = 0; i < 9; i++) {
    const a = Math.max(0, Math.sin(time * (1 + hash(i)) + i * 2));
    const x = 20 + hash(i + 40) * 680;
    const y = 30 + hash(i + 60) * 270;
    if (a > 0.1) shape(ctx, 'M0,-7Q1,-1 7,0Q1,1 0,7Q-1,1 -7,0Q-1,-1 0,-7Z'.replace(/(-?\d+),(-?\d+)/g, (_, p, q) => `${Math.round(x + p * a)},${Math.round(y + q * a)}`), '#fff');
  }
  // deux plans qui défilent
  const strip = (key: string, speed: number, y: number, h: number, paint: (c: Ctx) => void) => {
    const x = -Math.round(mod(time * speed, 720) * 2) / 2;
    scene(ctx, key + m, paint, x, y, 720, h);
    scene(ctx, key + m, paint, x + 720, y, 720, h);
  };
  ctx.globalAlpha = 0.5; // estompées : on ne peut pas s'y poser
  strip('iles', 16, 300, 210, (c) => { island(c, 130, 90, 0.8, v, 3); island(c, 520, 62, 1.02, v, 11); });
  ctx.globalAlpha = 1;
  strip('brume', 42, 540, 100, (c) => bank(c, 56, 36, 11, 50, v.near[0], v.near[1]));
}

/** Ponts : un seul ruban cerné, même quand les morceaux se chevauchent. */
export function drawBridges(ctx: Ctx, list: ReadonlyArray<{ x: number; y: number; w: number }>, time: number) {
  const row = (dx: number, dy: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (const b of list) ctx.roundRect(b.x + dx, b.y + dy, b.w + 4 - dx * 2, h, Math.min(h / 2, 6));
    ctx.fill();
  };
  row(-6, -6, 30, 'rgba(255,255,255,0.22)');
  row(-2.4, -2.4, 23, '#5a3a78');
  BOWS.forEach((c, i) => row(0, i * 3, 3.6, c));
  row(3, 1, 1.6, 'rgba(255,255,255,0.75)');
  for (const [i, b] of list.entries()) {
    const a = Math.sin(time * 6 + i * 1.7);
    if (a > 0.3) at(ctx, b.x + b.w * 0.5, b.y + 6 + (i % 3) * 5, a * 0.7, a * 0.7, 0, () => shape(ctx, 'M0,-7Q1,-1 7,0Q1,1 0,7Q-1,1 -7,0Q-1,-1 0,-7Z', '#fff'));
  }
}

/** Nuage : on se pose sur son dos (y) ; l'orageux boude et lance de petits éclairs. */
export function drawCloud(ctx: Ctx, x: number, y: number, w: number, storm: boolean, time: number) {
  const [c, d, l] = storm ? ['#8b83b8', '#6a6298', '#aea6d6'] : ['#fff7fc', '#e3cdee', '#ffffff'];
  const h = w / 2;
  if (!storm) y += 12; // le dos moelleux affleure sous les sabots
  if (storm) for (const s of [-0.5, 0.12, 0.55]) {
    const on = Math.sin(time * 9 + s * 9 + x * 0.02) > 0;
    at(ctx, x + h + s * h, y + 18, 1, on ? 1.1 : 0.85, 0, () => shape(ctx, 'M2,-4L-6,8H0L-3,19L8,4H2L6,-4Z', on ? '#fff3a0' : '#ffd23f', 2));
  }
  at(ctx, x + h, y + (storm ? Math.sin(time * 20) * 0.6 : 0), h / 60, 1, 0, () => {
    const body = 'M-50,16C-64,16 -64,-4 -50,-5C-48,-17 -33,-20 -26,-12C-20,-25 0,-26 6,-14C14,-24 32,-21 34,-9C46,-14 58,-6 54,4C62,8 58,17 48,17C40,24 28,23 22,18C12,25 -4,25 -12,18C-22,25 -38,24 -50,16Z';
    shape(ctx, body, c, 3);
    shape(ctx, 'M-50,16C-60,16 -61,6 -57,1C-46,14 -20,4 -8,9C8,16 40,14 55,3C62,8 58,17 48,17C40,24 28,23 22,18C12,25 -4,25 -12,18C-22,25 -38,24 -50,16Z', d);
    shape(ctx, 'M-47,-3C-45,-11 -36,-14 -30,-9M-20,-12C-15,-19 -5,-20 0,-15M12,-13C18,-18 26,-17 29,-10', null, 3.4, l);
    shape(ctx, body, null, 2.6);
  });
  const e = Math.min(1.1, w / 110);
  eyes(ctx, [[x + h - 9 * e, y + 2, e], [x + h + 9 * e, y + 2, e]], storm ? 'open' : 'happy', time + x * 0.01);
  if (storm) shape(ctx, 'M-15,-6L-5,-3M15,-6L5,-3M-4,10Q0,6.6 4,10'.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${Math.round((x + h + a * e) * 2) / 2},${Math.round((y + +b) * 2) / 2}`), null, 2);
  else shape(ctx, `M${Math.round(x + h - 3)},${Math.round(y + 6)}q3,3 6,0`, null, 1.7);
  blush(ctx, x + h - 16 * e, y + 7, e);
  blush(ctx, x + h + 16 * e, y + 7, e);
}

const STAR = 'M0,-14C1.6,-14 3.4,-6.4 4.6,-5.4C6,-4.6 13.6,-4.6 13.8,-3C14,-1.6 7.6,2.6 7.2,4C6.8,5.6 9.6,12 8.4,12.8C7.2,13.6 1.6,8.8 0,8.8C-1.6,8.8 -7.2,13.6 -8.4,12.8C-9.6,12 -6.8,5.6 -7.2,4C-7.6,2.6 -14,-1.6 -13.8,-3C-13.6,-4.6 -6,-4.6 -4.6,-5.4C-3.4,-6.4 -1.6,-14 0,-14Z';
export function drawStar(ctx: Ctx, x: number, y: number, time: number) {
  const p = 1 + Math.sin(time * 5 + x * 0.02) * 0.07;
  oval(ctx, x, y, 21 * p, 21 * p, 'rgba(255,240,150,0.28)');
  at(ctx, x, y, p, p, Math.sin(time * 2.4 + x * 0.02) * 0.22, () => {
    shape(ctx, STAR, '#ffd83d', 2.6);
    shape(ctx, 'M12,-3C9,5 -2,7 -8.4,12.4C-7.2,13.6 -1.6,8.8 0,8.8C1.6,8.8 7.2,13.6 8.4,12.8C9.6,12 6.8,5.6 7.2,4C7.6,2.6 13,-1 12,-3Z', '#ffb52e');
    shine(ctx, -3.6, -5, 3.6, 1.7, -40, 0.85);
    oval(ctx, -3, 0.6, 1.3, 1.8, '#4a2c1a'); oval(ctx, 3, 0.6, 1.3, 1.8, '#4a2c1a');
    shape(ctx, 'M-1.6,3.8Q0,5.2 1.6,3.8', null, 1.1);
  });
}
/** Petit tourbillon de vent ; r est son rayon de contact. */
export function drawWhirl(ctx: Ctx, x: number, y: number, r: number, time: number) {
  oval(ctx, x, y, r, r, 'rgba(90,70,170,0.5)', 2.6);
  for (let i = 0; i < 3; i++) at(ctx, x, y, r / 34, r / 34, time * 4 + (i * TAU) / 3, () => {
    shape(ctx, 'M2,0C10,-4 22,-2 24,12C25,20 18,26 10,28', null, 6, i ? '#9c8df0' : '#7fd8f0');
    shape(ctx, 'M4,-1C12,-3 20,0 21,11', null, 2, 'rgba(255,255,255,0.8)');
  });
  oval(ctx, x, y, r * 0.22, r * 0.22, '#f1ecff');
}
export function drawPrism(ctx: Ctx, x: number, y: number, time: number) {
  oval(ctx, x, y, 16, 16, 'rgba(255,150,210,0.35)');
  at(ctx, x, y, 1, 1, time * 5, () => {
    shape(ctx, 'M0,-11L9.5,-3L6,9H-6L-9.5,-3Z', '#ff7fc0', 2.4);
    shape(ctx, 'M0,-9L0,1L-7.6,-2.6Z', '#ffd6ec'); shape(ctx, 'M0,1L7.6,-2.6L5,7.6Z', '#ffe066');
  });
}
export function drawFairy(ctx: Ctx, x: number, y: number, time: number, busy: boolean) {
  const f = 0.72 + Math.sin(time * 18) * 0.28;
  at(ctx, x, y + Math.sin(time * 4) * 2, 1, 1, Math.sin(time * 3) * 0.1, () => {
    oval(ctx, 0, 0, 21, 21, 'rgba(255,200,235,0.28)');
    for (const s of [-1, 1]) at(ctx, s * 2, 2, s * f, 1, 0, () => {
      shape(ctx, 'M0,2C6,2 13,6 11,12C8,17 1,11 0,4Z', '#a7d8ff', 1.9);
      shape(ctx, 'M0,2C2,-12 14,-19 19,-12C22,-5 12,4 0,4Z', '#ffa3cf', 2);
      oval(ctx, 12.6, -9, 3.2, 3.2, '#fff0a6'); oval(ctx, 7.6, 9.4, 1.8, 1.8, '#fff');
    });
    shape(ctx, 'M-3,1Q-6,9 -5,11Q0,14 5,11Q6,9 3,1Z', '#c79bf2', 1.8);
    shape(ctx, 'M-3,-12Q-6,-18 -9,-17M3,-12Q6,-18 9,-17', null, 1.6);
    oval(ctx, -9.4, -17, 1.8, 1.8, '#ffe066', 1.2); oval(ctx, 9.4, -17, 1.8, 1.8, '#ffe066', 1.2);
    oval(ctx, 0, -5, 8.4, 7.8, '#ffe3d0', 2);
    shape(ctx, 'M-8.4,-5C-8,-15 8,-15 8.4,-5C5,-7 3,-9 2,-11C-1,-7 -5,-6 -8.4,-5Z', '#ffcf5c', 1.6);
    eyes(ctx, [[-3.2, -3.8, 0.62], [3.2, -3.8, 0.62]], busy ? 'happy' : 'open', time);
    shape(ctx, 'M-1.6,-.6Q0,.8 1.6,-.6', null, 1.1);
    blush(ctx, -5.6, -1.6, 0.5); blush(ctx, 5.6, -1.6, 0.5);
  });
}
/** Roi Tempête : un gros nuage couronné qui boude. */
export function drawStormKing(ctx: Ctx, x: number, y: number, invuln: number, time: number) {
  if (hidden(invuln, time)) return;
  glow(ctx, x, y, 88, '190,160,255', 0.5);
  at(ctx, x, y + Math.sin(time * 3) * 3, 1, 1, Math.sin(time * 2) * 0.03, () => {
    for (const [dx, k, o] of [[-26, 1.5, 0], [4, 1.8, 2], [30, 1.4, 4]]) { const on = Math.sin(time * 8 + o) > 0; at(ctx, dx, 36, k, on ? k : k * 0.85, 0, () => shape(ctx, 'M2,-4L-6,8H0L-3,18L8,4H2L6,-4Z', on ? '#fff3a0' : '#ffd23f', 1.7)); }
    for (const s of [-1, 1]) at(ctx, s * 48, 8, s, 1, Math.sin(time * 5) * 0.2, () => { shape(ctx, 'M-10,4C-12,-8 0,-12 5,-6C14,-6 15,6 7,9C2,15 -8,12 -10,4Z', '#8a80c4', 2.8); });
    const body = 'M-38,34C-54,34 -56,14 -46,6C-54,-10 -40,-26 -26,-24C-20,-40 4,-42 12,-32C28,-40 46,-26 42,-10C56,-2 54,22 44,28C36,42 18,42 10,36C-2,44 -26,44 -38,34Z';
    shape(ctx, body, '#8a80c4', 3);
    shape(ctx, 'M-38,34C-52,34 -54,20 -49,10C-34,30 30,32 49,4C54,18 50,24 44,28C36,42 18,42 10,36C-2,44 -26,44 -38,34Z', '#675da2');
    shape(ctx, 'M-42,-6C-42,-16 -34,-20 -26,-18M-16,-28C-10,-34 0,-34 6,-29', null, 4, '#b8b0e6');
    shape(ctx, body, null, 3);
    eyes(ctx, [[-13, -2, 1.9], [13, -2, 1.9]], invuln > 0 ? 'ouch' : 'open', time);
    if (invuln <= 0) shape(ctx, 'M-23,-15L-7,-10M23,-15L7,-10', null, 3.4);
    // moustache de nuage
    shape(ctx, 'M0,9C-6,4 -18,8 -24,15C-16,19 -5,18 0,13C5,18 16,19 24,15C18,8 6,4 0,9Z', '#efeaff', 2.2);
    shape(ctx, 'M-5,21Q0,17.6 5,21', null, 2.2);
    blush(ctx, -26, 8, 1.6); blush(ctx, 26, 8, 1.6);
    crown(ctx, 0, -31, 1.02, 0.04);
  });
}

/** Licorne : sabots 18 sous y, là où elle se pose. Elle galope posée, replie les pattes en l'air. */
export function drawUnicorn(ctx: Ctx, x: number, y: number, vy: number, invuln: number, time: number, weaving: boolean, wings: number) {
  if (hidden(invuln, time)) return;
  const air = Math.min(1, Math.abs(vy) / 90);
  const tilt = Math.max(-0.26, Math.min(0.26, vy / 900));
  if (weaving) oval(ctx, x + 22, y - 33, 13, 13, 'rgba(255,255,255,0.35)');
  at(ctx, x, y + 18 - (1 - air) * Math.abs(Math.sin(time * 9)) * 3, 0.82, 0.82, tilt, () => {
    ctx.translate(-47, -74);
    drawEquine(ctx, UNICORN, { phase: time * 18, run: 1 - air * 0.6, tuck: air * 0.8, mood: invuln > 0 ? 'ouch' : weaving ? 'happy' : 'open', time, wind: 0.8 });
    // ailes gagnées avec le bonus : elles grandissent à chaque fois
    if (wings > 0) at(ctx, 42, 42, -0.7 - wings * 0.14, 0.7 + wings * 0.14, Math.sin(time * 13) * 0.35, () => {
      shape(ctx, 'M0,4C-2,-10 8,-24 26,-27C25,-22 23,-19 21,-17C24,-17 25,-16 25,-15C22,-10 19,-8 16,-7C19,-6 19,-5 19,-4C14,3 6,7 0,4Z', '#fff', 2.4);
      shape(ctx, 'M4,-2C6,-10 12,-17 20,-20M6,1C9,-4 13,-7 18,-9', null, 1.7, '#c9b6f0');
    });
  });
}
