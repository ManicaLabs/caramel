// Grand Galop de la Prairie : collines, ferme et fleurs qui défilent, cheval et poulain articulés.
import {
  INK, TAU, at, blinking, blush, clamp, crown, eye, glow, halo, hash, laugh, layer, mod, oval, shape, shine, stamp, turn, vertical, type Ctx, type Mood,
} from './pinceaux';

interface Look { sky: string[]; sun: string; glow: string; cloud: string; far: [string, string]; mid: [string, string, string]; grass: string[]; path: string[]; tree: [string, string]; flower: string[] }
const LOOKS: Look[] = [
  { sky: ['#7fcbf3', '#c3e9f7', '#fdf3d2'], sun: '#fffbe0', glow: '255,248,205', cloud: '#ffffff', far: ['#a9cfd8', '#93c0b4'], mid: ['#a9d38a', '#8fc274', '#e8d27e'], grass: ['#8ccb5e', '#74b44c'], path: ['#eccf9c', '#d9b47c', '#c39a63'], tree: ['#6fae66', '#8a6048'], flower: ['#ff8fa3', '#fff', '#ffd24a'] },
  { sky: ['#f58f73', '#fdbd84', '#ffe9b4'], sun: '#fff3c4', glow: '255,232,160', cloud: '#ffe2cc', far: ['#d59a9c', '#c48a84'], mid: ['#dcae6a', '#c9965a', '#f0c878'], grass: ['#c0a94e', '#a38f42'], path: ['#f0c795', '#dba774', '#bf8659'], tree: ['#c97f4a', '#85543e'], flower: ['#ff7f6a', '#fff0c8', '#ffd24a'] },
  { sky: ['#4b5ba8', '#8d8ed2', '#e4bcdc'], sun: '#fdf9e6', glow: '244,240,255', cloud: '#d3cdf0', far: ['#7f86c0', '#7078b0'], mid: ['#6f94a4', '#5f8494', '#a49ac0'], grass: ['#5f9a7c', '#4c8268'], path: ['#c4b0c4', '#a893b0', '#8d7898'], tree: ['#4f7c80', '#5c4a60'], flower: ['#f0a0d8', '#fff', '#c8c4ff'] },
];
const look = (level: number) => (Math.max(1, level) - 1) % LOOKS.length;
const GROUND = 470;

function tree(ctx: Ctx, x: number, y: number, k: number, p: Look) {
  at(ctx, x, y, k, k, 0, () => {
    shape(ctx, 'M-5,3Q-2,-22 -7,-42H7Q3,-20 6,3Z', p.tree[1]);
    for (const [dx, dy, r] of [[-20, -48, 20], [20, -48, 20], [0, -68, 25], [0, -46, 20]]) oval(ctx, dx, dy, r, r, p.tree[0]);
    for (const [dx, dy, r] of [[-17, -56, 9], [2, -79, 12], [18, -57, 8]]) oval(ctx, dx, dy, r, r * 0.8, 'rgba(255,255,255,0.17)');
  });
}
const W = 960;
/** Ligne de collines qui se referme sur elle-même. */
function ridge(ctx: Ctx, c: string, base: number, amp: number, n: number, off: number, h: number) {
  const f = (x: number) => base - Math.sin((x / W) * TAU * n + off) * amp - Math.sin((x / W) * TAU * (n + 2) + off * 2) * amp * 0.4;
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.moveTo(0, h);
  for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, f(x));
  ctx.lineTo(W + 12, h); ctx.fill();
  return f;
}
function paintFar(ctx: Ctx, p: Look) {
  const f = ridge(ctx, p.far[0], 84, 44, 2, 0.4, 230);
  for (let x = 0; x <= W; x += 30) { const y = f(x); if (y < 52) shape(ctx, `M${x - 26},${y + 17}Q${x},${y - 13} ${x + 26},${y + 17}Q${x + 13},${y + 9} ${x},${y + 19}Q${x - 13},${y + 9} ${x - 26},${y + 17}Z`, 'rgba(255,255,255,0.55)'); }
  ridge(ctx, p.far[1], 132, 20, 3, 2, 230);
}
function paintMid(ctx: Ctx, p: Look) {
  const f = ridge(ctx, p.mid[0], 62, 20, 2, 1, 210);
  for (const x of [70, 128, 420, 640, 905]) tree(ctx, x, f(x) + 6, 0.5, p);
  // la ferme et son moulin
  at(ctx, 288, f(288) + 6, 1, 1, 0, () => {
    shape(ctx, 'M0,0V-32L22,-50L44,-32V0Z', '#d8705c'); shape(ctx, 'M-5,-29L22,-53L49,-29L45,-26L22,-45L-1,-26Z', '#a44c44');
    shape(ctx, 'M15,0V-20H29V0Z', '#fff3dc'); shape(ctx, 'M15,-20L29,0M29,-20L15,0', null, 1.6, '#d8705c'); oval(ctx, 22, -33, 4, 4, '#fff3dc');
    shape(ctx, 'M50,0V-44Q59,-56 68,-44V0Z', '#e9ddd0'); shape(ctx, 'M48,-42Q59,-60 70,-42Z', '#a44c44');
  });
  shape(ctx, `M736,${f(740) + 6}L741,${f(740) - 48}H759L764,${f(740) + 6}Z`, '#fff3dc');
  shape(ctx, `M737,${f(740) - 46}Q750,${f(740) - 64} 763,${f(740) - 46}Z`, '#a44c44');
  // champs en bandes
  const g = ridge(ctx, p.mid[1], 112, 13, 3, 3, 210);
  ctx.lineCap = 'round';
  for (const [x0, w] of [[180, 170], [560, 200]]) for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = i % 2 ? p.mid[0] : p.mid[2]; ctx.lineWidth = 6;
    ctx.beginPath();
    for (let x = x0 + i * 9; x < x0 + w - i * 7; x += 10) ctx.lineTo(x, g(x) + 15 + i * 9);
    ctx.stroke();
  }
  for (const x of [30, 480, 520, 820]) tree(ctx, x, g(x) + 12, 0.8, p);
  for (let i = 0; i < 24; i++) { const x = i * 40 + hash(i) * 20; oval(ctx, x, g(x) + 10, 13 + hash(i + 3) * 9, 8, p.tree[0]); }
}
function flower(ctx: Ctx, x: number, y: number, k: number, c: string) {
  at(ctx, x, y, k, k, 0, () => {
    shape(ctx, 'M0,0Q2,-9 0,-17M0,-5Q6,-10 9,-9', null, 2.4, '#5c9444');
    for (let i = 0; i < 5; i++) oval(ctx, Math.cos((i * TAU) / 5) * 4.4, -19 + Math.sin((i * TAU) / 5) * 4.4, 3.8, 3.8, c);
    oval(ctx, 0, -19, 2.7, 2.7, c === '#ffd24a' ? '#c98a3a' : '#ffd24a');
  });
}
const tuft = (ctx: Ctx, x: number, y: number, k: number, c: string) => at(ctx, x, y, k, k, 0, () => shape(ctx, 'M-10,2Q-11,-7 -15,-11Q-6,-9 -4,-2Q-4,-12 0,-18Q4,-12 4,-2Q6,-9 15,-11Q11,-7 10,2Z', c));
function paintGround(ctx: Ctx, p: Look) {
  ctx.fillStyle = vertical(ctx, 0, 222, p.grass);
  ctx.fillRect(0, 12, W + 6, 220);
  for (let i = 0; i < 49; i++) oval(ctx, i * 20, 13, 13, 5 + hash(i % 48) * 5, p.grass[0]);
  // le chemin
  ctx.fillStyle = vertical(ctx, 28, 98, p.path);
  ctx.fillRect(0, 30, W + 6, 66);
  for (let i = 0; i < 41; i++) { const j = i % 40; oval(ctx, i * 24, 29, 15, 4 + hash(j) * 4, p.grass[0]); oval(ctx, i * 24, 98, 16, 5 + hash(j + 9) * 5, p.grass[1]); }
  for (let i = 0; i < 26; i++) { const x = 16 + hash(i) * 920, y = 42 + hash(i + 30) * 46, r = 3 + hash(i + 60) * 5; oval(ctx, x, y + 1.6, r, r * 0.55, p.path[2]); oval(ctx, x, y, r, r * 0.55, p.path[0]); }
  ctx.strokeStyle = p.path[2]; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.globalAlpha = 0.55;
  ctx.beginPath(); for (let i = 0; i < 14; i++) { const x = 20 + i * 66, y = 56 + hash(i + 5) * 26; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y + 3, x + 30, y); } ctx.stroke(); ctx.globalAlpha = 1;
  // herbes et fleurs, derrière puis devant
  for (let i = 0; i < 22; i++) { const x = 24 + i * 42 + hash(i) * 14; if (i % 3) tuft(ctx, x, 27, 0.5, p.grass[1]); else flower(ctx, x, 28, 0.6, p.flower[(i / 3) % 3]); }
  for (let i = 0; i < 30; i++) { const x = 24 + hash(i + 11) * 900, y = 122 + (i / 30) * 88; if (hash(i + 77) > 0.42) tuft(ctx, x, y, 0.75 + (y - 122) / 220, i % 2 ? p.grass[0] : '#ffffff22'); else flower(ctx, x, y, 0.8 + (y - 122) / 180, p.flower[i % 3]); }
}
function scroll(ctx: Ctx, key: string, x: number, y: number, h: number, paint: (c: Ctx) => void, alpha = true) {
  const o = -mod(x, W);
  for (const d of [0, W]) if (o + d < 720) layer(ctx, key, W, h, o + d, y, paint, alpha);
}
export function drawPrairie(ctx: Ctx, level: number, time: number, cam: number) {
  const n = look(level);
  const p = LOOKS[n];
  layer(ctx, `ciel-p${n}`, 721, 380, 0, 0, (c) => {
    c.fillStyle = vertical(c, 0, 320, p.sky); c.fillRect(0, 0, 726, 386);
    glow(c, 552, 118, 200, p.glow, 0.95); oval(c, 552, 118, 36, 36, p.sun);
    if (n === 2) for (let i = 0; i < 34; i++) oval(c, hash(i) * 720, hash(i + 50) * 190, 1.2, 1.2, 'rgba(255,255,255,0.85)');
  }, false);
  ctx.globalAlpha = 0.88;
  for (let i = 0; i < 4; i++) layer(ctx, `nuage-p${n}${i % 2}`, 200, 90, mod(i * 245 + 40 - time * 6 - cam * 0.02, 930) - 205, 60 + hash(i + 8) * 110, (c) => {
    const k = 0.75 + (i % 2) * 0.32;
    for (const [dx, dy, r] of [[-46, 6, 20], [-20, -8, 28], [16, -14, 34], [48, 2, 23], [0, 8, 34]]) oval(c, 100 + dx * k, 50 + dy * k, r * k * 1.25, r * k * 0.8, p.cloud);
  });
  ctx.globalAlpha = 1;
  scroll(ctx, `loin${n}`, cam * 0.05, 212, 230, (c) => paintFar(c, p));
  scroll(ctx, `pres${n}`, cam * 0.18, 290, 210, (c) => paintMid(c, p));
  // les ailes du moulin tournent
  const mx = mod(750 - cam * 0.18 + 60, W) - 60;
  if (mx < 780) at(ctx, mx, 290 + 26, 1, 1, time * 0.9, () => { for (let i = 0; i < 4; i++) at(ctx, 0, 0, 1, 1, (i * TAU) / 4, () => shape(ctx, 'M-1.4,0V-30H8V-8L1.4,0Z', '#fffaf0', 1.4, '#a44c44')); oval(ctx, 0, 0, 3, 3, '#a44c44'); });
  scroll(ctx, `sol${n}`, cam, GROUND - 48, 222, (c) => paintGround(c, p));
  // papillons
  for (let i = 0; i < 3; i++) {
    const x = mod(i * 290 + 500 - cam * 0.5 + Math.sin(time + i) * 30, 860) - 60, y = 392 + i * 14 + Math.sin(time * 2.3 + i * 2) * 14;
    at(ctx, x, y, 0.3 + Math.abs(Math.sin(time * 9 + i)) * 0.7, 1, 0.2, () => { oval(ctx, -4, -2, 4.4, 5, p.flower[i], 1.2, -0.5); oval(ctx, 4, -2, 4.4, 5, p.flower[i], 1.2, 0.5); });
  }
}

// ---------- obstacles : mêmes tailles que les zones de contact ----------
type Kind = 'fence' | 'wall' | 'trough' | 'apple' | 'mud' | 'bramble';
export function drawObstacle(ctx: Ctx, kind: Kind, x: number, time: number) {
  if (x < -70 || x > 790) return;
  if (kind === 'apple') {
    const b = Math.sin(time * 4 + x * 0.01);
    halo(ctx, x, 385, 32, '255,238,150', 0.8);
    stamp(ctx, 'pomme', 20, x, 385 + b * 2, b * 0.1, 1, 1, (c) => {
      shape(c, 'M0,-8C-5,-13 -14,-10 -13,1C-12,10 -6,13 0,11C6,13 12,10 13,1C14,-10 5,-13 0,-8Z', '#f05a5a', 2.4);
      shape(c, 'M-10,4C-8,10 -4,11 0,9C5,11 10,8 11,2Q2,9 -10,4Z', '#cc3f48');
      shape(c, 'M0,-8Q0,-13 2,-16', null, 2.6); shape(c, 'M2,-12Q6,-19 13,-16Q10,-9 2,-12Z', '#6fc25a', 1.8);
      oval(c, -6, -4, 2.6, 4, 'rgba(255,255,255,0.6)', 0, 0.4);
    });
    return;
  }
  if (kind === 'mud') {
    oval(ctx, x, 468, 36, 14.6, INK); oval(ctx, x, 467.4, 33.6, 12.4, '#a9764a');
    oval(ctx, x + 2, 469.4, 28, 8.8, '#8a5b38'); oval(ctx, x - 12, 463, 10, 2, 'rgba(255,255,255,0.35)');
    for (let i = 0; i < 3; i++) { const u = (time * 0.7 + i * 0.35) % 1; oval(ctx, x - 14 + i * 13, 468 + (i % 2) * 3, 2 + u * 3.4, 1.4 + u * 2.4, '#b98858', 1.2); }
    return;
  }
  oval(ctx, x + 3, 472, kind === 'trough' ? 27 : 24, 5, 'rgba(70,45,30,0.25)');
  if (kind === 'fence') stamp(ctx, 'haie', 34, x, 446, 0, 1, 1, (c) => {
    // une haie de concours : buisson et barre rayée
    for (const [w, f] of [[2.6, INK], [0, '#6fae54']] as const) for (const [dx, dy, r] of [[-10, 14, 9], [10, 14, 9], [-9, 3, 8.4], [9, 3, 8.4], [0, -3, 8], [0, 12, 11]]) oval(c, dx, dy, r + w, r + w, f);
    for (const [dx, dy] of [[-10, 2], [2, -5], [10, 10], [-4, 12]]) shape(c, `M${dx - 4},${dy}q4,-5 8,0`, null, 1.8, '#94cc70');
    for (const s of [-15, 15]) { c.beginPath(); c.roundRect(s - 3, -21, 6, 45, 2.4); c.fillStyle = '#fff6e4'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); oval(c, s, -22, 3.4, 3.4, '#ffd24a', 1.8); }
    c.beginPath(); c.roundRect(-18, -16, 36, 8.4, 4); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.fillStyle = '#f0605c'; for (const d of [-18, -4, 10]) c.fillRect(d, -17, 7, 11); c.restore(); c.lineWidth = 2.3; c.stroke();
  });
  else if (kind === 'wall') stamp(ctx, 'muret', 34, x, 446, 0, 1, 1, (c) => {
    shape(c, 'M-18,24V-16Q-17,-24 -8,-25Q0,-28 9,-25Q18,-23 18,-15V24Z', '#8d857e', 2.7);
    for (const [bx, by, w, h, f] of [[-15, -19, 14, 11, '#c0b7ac'], [1, -21, 14, 12, '#aea59b'], [-15, -5, 9, 12, '#aea59b'], [-4, -6, 19, 12, '#c9c0b5'], [-15, 10, 17, 11, '#c0b7ac'], [4, 9, 11, 12, '#b5aca1']] as const) { c.beginPath(); c.roundRect(bx, by, w, h, 4); c.fillStyle = f; c.fill(); }
    shape(c, 'M-18,-14Q-17,-24 -8,-25Q0,-28 9,-25Q14,-24 16,-20Q10,-22 7,-17Q2,-22 -3,-17Q-8,-22 -11,-15Q-15,-17 -18,-14Z', '#8cbc5c');
    flower(c, 11, -20, 0.42, '#fff');
  });
  else if (kind === 'trough') stamp(ctx, 'auge', 34, x, 452, 0, 1, 1, (c) => {
    shape(c, 'M-23,0H23L19,18H-19Z', '#b0763f', 2.6); shape(c, 'M-21,9H21', null, 2, '#85552c');
    oval(c, 0, 0, 22, 5, '#85552c', 2.4); oval(c, 0, 0.6, 18.6, 3.4, '#7fd4f5'); oval(c, -6, -0.2, 7, 1.1, '#fff');
    shape(c, 'M12,-22Q19,-12 12,-10Q5,-12 12,-22Z', '#7fd4f5', 2); oval(c, 10, -14, 1.1, 2, '#fff');
  });
  else stamp(ctx, 'ronce', 34, x, 452, Math.sin(time * 2 + x * 0.01) * 0.03, 1, 1, (c) => {
    for (const [w, f] of [[8.6, INK], [4.6, '#7c5a94']] as const) shape(c, 'M-20,17Q-26,-6 -8,-14Q8,-20 11,-5Q11,7 0,5Q-10,2 -5,-7M20,17Q25,-6 10,-17Q-2,-24 -13,-17M-10,17Q-14,8 -4,9Q12,12 15,1', null, w, f);
    for (const [px, py, a] of [[-24, 0, -1.5], [-15, -13, -0.6], [0, -22, 0], [14, -17, 0.6], [23, -3, 1.4], [23, 9, 1.7], [-23, 10, -1.8], [4, 6, 2.6], [-2, -13, 0.2]]) at(c, px, py, 1, 1, a, () => shape(c, 'M-3,1L0,-7L3,1Z', '#fff0d0', 1.6));
    for (const [px, py] of [[-12, 13], [11, 11], [3, -9]]) { oval(c, px, py, 4, 4, '#d0509a', 1.8); oval(c, px - 1.2, py - 1.3, 1.2, 1.2, '#fff'); }
  });
}

// ---------- cheval et poulain ----------
const ADULT = { coat: '#9a5530', far: '#874a2a', mane: '#2e1c14', lock: '#5a3a28', muzzle: '#d6a679', hoof: '#2a1a12', sock: '#2e1c14', blaze: '#fffaf0', inner: '#c98a6a' };
const FOAL: typeof ADULT = { coat: '#c98a55', far: '#b07545', mane: '#6b4128', lock: '#96643e', muzzle: '#f2d2a8', hoof: '#4a2c1a', sock: '#fff3e0', blaze: '#fffaf0', inner: '#e8b48e' };
const rider = { air: false, land: 0, t: 0, lives: 9, hurt: -9 };
function leg(ctx: Ctx, x: number, hip: number, knee: number, c: string, p: typeof ADULT) {
  turn(ctx, x, 51, hip, () => {
    const low = (fn: () => void) => turn(ctx, x, 60.5, knee, fn);
    at(ctx, x, 0, 1, 1, 0, () => shape(ctx, 'M-2.7,48V61H2.7V48Z', null, 4.8));
    low(() => at(ctx, x, 0, 1, 1, 0, () => { shape(ctx, 'M-2.4,60V71.4H2.8V60Z', c, 4.6); shape(ctx, 'M-2.4,60V71.4H2.8V60Z', c); shape(ctx, 'M-2.4,64.4H2.6V68.4H-2.4Z', p.sock); shape(ctx, 'M-2.4,68H2.8L4,71.8H-2.6Z', p.hoof, 1); }));
    at(ctx, x, 0, 1, 1, 0, () => { shape(ctx, 'M-2.7,48V61H2.7V48Z', c); oval(ctx, 0, 60.6, 2.6, 2.6, c); });
  });
}
export interface HorseLook { phase: number; ground: boolean; vy: number; gait: number; invuln: number; time: number; lives: number; glad: boolean; wings: boolean; tired: boolean; foal?: boolean }
export function drawHorse(ctx: Ctx, x: number, y: number, k: number, o: HorseLook) {
  const p = o.foal ? FOAL : ADULT;
  const { time, phase } = o;
  let q = 0;
  if (!o.foal) {
    if (rider.air && o.ground) rider.land = 1;
    rider.air = !o.ground;
    rider.land = Math.max(0, rider.land - clamp(time - rider.t, 0, 0.1) * 5);
    if (o.lives < rider.lives || time < rider.hurt) rider.hurt = o.lives < rider.lives ? time : -9;
    rider.lives = o.lives; rider.t = time;
    q = Math.sin(rider.land * Math.PI) * 0.13;
  }
  const ouch = !o.foal && time - rider.hurt < 0.8;
  const mood: Mood = ouch ? 'ouch' : o.glad ? 'joy' : blinking(time + (o.foal ? 1.2 : 0)) ? 'blink' : 'open';
  // trot : diagonales ; galop : avant puis arrière, le corps bascule
  const run = o.gait > 1;
  const amp = o.gait === 1 ? 0.42 : o.gait === 2 ? 0.66 : 0.82;
  const legs: Array<[number, number]> = [];
  for (const off of run ? [3.5, 2.9, 0.6, 0] : [0, Math.PI, Math.PI, 0]) {
    const a = phase + off;
    legs.push([-Math.sin(a) * amp, Math.max(0, Math.cos(a)) * (run ? 1.15 : 0.8)]);
  }
  if (!o.ground) {
    const u = clamp(-o.vy / 590, -1, 1);
    legs[0] = [0.75 + u * 0.35, 0.25]; legs[1] = [0.95 + u * 0.35, 0.15];
    legs[2] = [-1.1 - u * 0.2, 1.5 + u * 0.4]; legs[3] = [-1.3 - u * 0.2, 1.3 + u * 0.4];
  }
  const rock = o.ground ? (run ? Math.sin(phase) * 0.055 : 0) : clamp(o.vy / 590, -1, 1) * 0.27;
  const bob = o.ground ? Math.abs(Math.sin(phase * (run ? 0.5 : 1))) * (run ? 5 : 2.4) : 0;
  const s = o.ground ? 0 : 0.05;
  oval(ctx, x + 2, 473, (30 - Math.min(14, (GROUND - y) * 0.12)) * k, 5.4 * k, 'rgba(70,45,30,0.28)');
  ctx.save();
  if (o.invuln > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.55;
  at(ctx, x, y + 1 - bob * k, k * (1 + q + s), k * (1 - q - s * 0.4), 0, () => {
    turn(ctx, 0, -30, rock, () => {
      ctx.translate(-44, -72);
      const wave = Math.sin(time * 9 + (o.foal ? 1 : 0));
      const fly = o.gait * 0.16 + (o.ground ? 0 : 0.25);
      if (o.wings) wing(ctx, 46, 38, time, true);
      leg(ctx, 29.7, legs[0][0], legs[0][1], p.far, p); leg(ctx, 51, legs[2][0], legs[2][1], p.far, p);
      turn(ctx, 25, 43, fly + wave * 0.09, () => {
        turn(ctx, 14, 56, wave * 0.22, () => shape(ctx, 'M14.4,53C10.6,58.6 10.2,65 12.2,70.6C13.8,68.6 15.2,67.6 16.6,67.6C17,69.6 18.2,71 19.8,71.8C20.2,64.6 19.6,58 18,52.4Z', p.mane, 2.3));
        shape(ctx, 'M26,40.5C19.5,38.5 13.8,43 12.6,51C12,56 12.8,60 14.6,63C16.4,57 19.4,52 25,48.6Z', p.mane, 2.3);
        shape(ctx, 'M22.6,43C17.8,44 15.4,48 15,53', null, 1.3, p.lock);
      });
      leg(ctx, 35.3, legs[1][0], legs[1][1], p.coat, p); leg(ctx, 56.7, legs[3][0], legs[3][1], p.coat, p);
      shape(ctx, 'M25,40.5C29,36.2 38,35.6 46,36C50,36.2 52,29.6 55.4,23.6L63.4,27.6C65,33.4 64.8,39.6 62.4,45C60,53 55,57.8 47,58C39,58.2 32,58.2 27.6,56.8C21.4,54 21,45 25,40.5Z', p.coat, 2.4);
      oval(ctx, 35.4, 51.4, 4.8, 5.2, p.coat); oval(ctx, 56.4, 50.6, 4.4, 5, p.coat);
      if (o.foal) for (const [dx, dy] of [[30, 44], [36, 47], [34, 41]]) oval(ctx, dx, dy, 1.5, 1.2, '#f2d2a8');
      shine(ctx, 36, 39.4, 6, 1.5);
      if (o.wings) wing(ctx, 44, 40, time, false);
      const H = o.foal ? 1.14 : 1;
      turn(ctx, 58, 32, (o.ground ? -rock * 1.4 + Math.sin(phase + 0.8) * 0.05 : -rock * 0.6) + (o.tired ? 0.16 : 0), () => at(ctx, 60, 30, H, H, 0, () => {
        ctx.translate(-60, -30);
        const ear = ouch ? -0.5 : Math.sin(time * 2.1) * 0.06 - (run ? 0.14 : 0);
        for (const [ex, a, b] of [[58, 'M56,12.4C54.4,7.4 55.2,3 58,.4C61.2,2.8 62.8,7 62,11.6Z', 'M57.8,10.6C57,7.6 57.4,5 58.4,3.6C59.9,5.2 60.6,7.4 60.4,10.2Z'], [67.6, 'M64.4,9.6C65,5 67,1.8 70,.2C71.8,3.2 71.8,7 70.6,10.4Z', 'M66.2,8.6C66.6,5.6 67.8,3.6 69.2,2.6C70,4.6 70,6.8 69.4,8.8Z']] as const) turn(ctx, ex, 11, ear, () => { shape(ctx, a, p.coat, 2.4); shape(ctx, b, p.inner); });
        turn(ctx, 58, 14, fly * 0.7 + wave * 0.07, () => {
          shape(ctx, 'M58.4,13.6C51.2,14 47.4,19.6 47.4,25.6C46.2,29.6 44.2,33.4 41.6,37.8C45.6,38.4 48.2,37.2 50,35C50.4,37.4 52,38.6 54,38.8C54,35.6 55,32.8 56.8,30.2C57.6,32.4 59.2,33.6 61,33.6C60,29.6 60.2,25.6 61.6,22Z', p.mane, 2.3);
          shape(ctx, 'M53.4,20C51.6,23.4 51.2,27.6 52,31', null, 1.2, p.lock);
        });
        shape(ctx, 'M56,20.4C54.4,13.2 58.8,8.2 64.6,8C69.6,7.8 73,10.4 74.8,13.8C76.8,17.4 79.6,19.6 82.8,21.4C86.8,23.6 88.4,27.6 86.8,30.8C85.2,34 80.6,34.8 76.8,33.8C73.6,33 71.2,31.4 68.4,31C63.8,30.4 57.8,27.6 56,20.4Z', p.coat, 2.4);
        shape(ctx, 'M64.2,11.6C65.8,10.8 67.6,11.2 68.2,12.8L72.6,23.4C73.2,25 72.2,26.2 70.8,25.8C69.8,25.6 69.2,24.8 68.8,23.8L64,13.8C63.6,12.8 63.6,12 64.2,11.6Z', p.blaze);
        shape(ctx, 'M74.6,30.6C74.2,25.6 77.6,21.8 82.4,21.2C86.4,22.8 88.6,27.2 86.8,30.8C85.2,34 80.6,34.8 76.8,33.8C75.6,33.2 74.8,32 74.6,30.6Z', p.muzzle, 2.3);
        shine(ctx, 80.6, 24.2, 2.6, 1, 0.35);
        shape(ctx, 'M59.4,10.8C61.4,6.4 67.4,5.8 70.4,9.2C68.4,9.6 67,10.8 66.2,12.8C65.2,11.4 63.6,10.8 61.8,11.2C62,10.8 61,10.6 59.4,10.8Z', p.mane, 2.3);
        blush(ctx, 59, 23.4, 0.95); blush(ctx, 72.6, 22.6, 0.7);
        eye(ctx, 61, 17.4, 0.98, mood); eye(ctx, 72, 16.4, 0.86, mood, -1);
        oval(ctx, 82.8, 25.6, 0.9, 1.3, '#78563a', 0, 0.5); oval(ctx, 86, 27, 0.8, 1.1, '#78563a', 0, 0.5);
        if (mood === 'joy' || !o.ground) laugh(ctx, 81.2, 30.6, 0.72, 0.9);
        else if (ouch || o.tired) oval(ctx, 81.4, 32, 1.3, 1.6, '#8c3b30', 1.2);
        else shape(ctx, 'M79.1,30.9Q81.4,33.1 83.7,30.9', null, 1.5);
        if (o.tired) shape(ctx, 'M53,7Q57,13 53,14.4Q49,13 53,7Z', '#9fdcff', 1.4);
      }));
    });
  });
  ctx.restore();
}
function wing(ctx: Ctx, x: number, y: number, time: number, back: boolean) {
  const f = Math.sin(time * 11);
  at(ctx, x, y, 1, 1, (back ? 0.24 : -0.1) + f * 0.32, () => {
    shape(ctx, 'M2,3C-2,-14 -14,-27 -34,-32C-31,-26 -30,-23 -27,-20C-32,-20 -34,-20 -37,-21C-33,-14 -29,-11 -25,-9C-29,-8 -31,-8 -34,-9C-27,0 -14,7 2,3Z', back ? '#e3e6f6' : '#ffffff', 2.4);
    shape(ctx, 'M-4,-2C-9,-10 -16,-16 -24,-20M-6,0C-12,-5 -18,-8 -24,-9M-7,2C-12,1 -17,-1 -22,-4', null, 1.5, '#f2c65a');
  });
}

export function drawCrow(ctx: Ctx, x: number, y: number, time: number) {
  const f = Math.sin(time * 13);
  at(ctx, x, y + f * 1.6, -1.12, 1.12, 0, () => {
    const wing = (c: string, r: number) => at(ctx, -1, -3, 1, 0.45 + (f + 1) * 0.35, r, () => shape(ctx, 'M5,1C3,-12 -5,-22 -18,-25L-15,-18L-20,-17L-15,-11L-18,-8Q-10,1 5,1Z', c, 2.2));
    wing('#4a4a78', 0.3);
    shape(ctx, 'M-10,0L-24,-5L-21,0L-25,4L-10,6Z', '#4a4a78', 2.2);
    oval(ctx, -1, 1.6, 12.6, 9.6, '#5d5d92', 2.4); oval(ctx, 1, 5.4, 7.6, 4.4, '#8787bb');
    oval(ctx, 9, -4.6, 8.8, 8.6, '#5d5d92', 2.4);
    shape(ctx, 'M5,-12Q2,-18 -2,-17Q1,-14 1,-11M8,-13Q8,-19 4,-21', null, 2.2);
    shape(ctx, 'M14,-5Q23,-5 25,-0.6Q19,2.4 13,0.4Z', '#ffb43c', 2);
    blush(ctx, 7, -0.6, 0.9); eye(ctx, 10.4, -5.6, 1, 'angry', -1); shine(ctx, 4, -10, 2.2, 1, -0.5);
    wing('#6c6ca4', 0);
  });
}

/** Onde de poussière du bison : même demi-ellipse 22 × 18 que la zone de contact. */
export function drawDust(ctx: Ctx, x: number, time: number) {
  for (let i = 0; i < 4; i++) { const u = (time * 2 + i * 0.25) % 1; oval(ctx, x + 22 + u * 34, 464 - u * 10 - (i % 2) * 5, 9 - u * 5, 7 - u * 4, `rgba(233,200,150,${0.85 - u * 0.7})`); }
  const w = Math.sin(time * 16) * 1.4;
  at(ctx, x, 456, 1, 1 + w * 0.03, 0, () => {
    shape(ctx, 'M22,14Q26,4 19,-3Q19,-12 9,-13Q3,-20 -6,-16Q-15,-17 -17,-7Q-26,-3 -23,6Q-26,11 -22,14Z', '#f3cd8c', 2.7);
    shape(ctx, 'M-14,3Q-13,-6 -5,-6Q1,-5 0,1M5,8Q5,0 12,1Q16,3 14,8', null, 2.3, '#c98f4e');
    shape(ctx, 'M-30,4H-37M-29,-5L-36,-9M-26,12H-34', null, 2.6, '#fff3d6');
  });
}

export function drawBison(ctx: Ctx, x: number, y: number, b: { invuln: number; waveX: number | null; attackTimer: number }, time: number) {
  const hit = b.invuln > 0;
  const wind = b.waveX === null ? clamp(1 - b.attackTimer / 0.5, 0, 1) : 0;
  const br = Math.sin(time * 4);
  oval(ctx, x + 4, y + 3, 56, 8, 'rgba(70,45,30,0.3)');
  if (wind) halo(ctx, x, y - 36, 92, '255,190,90', wind * 0.6);
  at(ctx, x + (hit ? Math.sin(time * 60) * 3 : 0), y, 1, 1, 0, () => {
    turn(ctx, 34, -4, wind * 0.17, () => {
      const L = (lx: number, c: string, lift: number) => at(ctx, lx, -lift, 1, 1, lift * 0.03, () => { shape(ctx, 'M-6.6,-24V0Q-6.6,3 -3.6,3H4Q7,3 7,0V-24Z', c, 2.6); shape(ctx, 'M-6,-3H6.4V0Q6.4,2.6 4,2.6H-3.6Q-6,2.6 -6,0Z', '#3a2418'); });
      L(-6, '#6b4128', wind * 9); L(44, '#6b4128', 0);
      turn(ctx, 58, -38, 0.2 + Math.sin(time * 5) * 0.2, () => { shape(ctx, 'M56,-38Q70,-30 66,-16', null, 6.4); shape(ctx, 'M56,-38Q70,-30 66,-16', null, 2.8, '#8f5c38'); oval(ctx, 66, -13, 4.4, 6, '#4f2f1e', 2); });
      L(-20, '#80502f', wind * 13); L(32, '#80502f', 0);
      at(ctx, 10, 0, 1, 1 + br * 0.012, 0, () => {
        shape(ctx, 'M-36,-24C-44,-52 -26,-76 -4,-72C14,-70 24,-60 38,-56C52,-52 54,-30 46,-18C38,-6 -26,-6 -36,-24Z', '#a56d42', 2.9);
        shape(ctx, 'M-36,-24C-44,-52 -26,-76 -4,-72C10,-70 14,-62 12,-52L6,-47L10,-38L2,-34L4,-24L-6,-22L-8,-12Q-30,-12 -36,-24Z', '#7a4a2c');
        shine(ctx, 28, -53, 9, 2, 0.35); shine(ctx, -10, -67, 9, 2.2, -0.1);
      });
      turn(ctx, -20, -36, br * 0.03 - wind * 0.16, () => {
        for (const s of [-1, 1]) at(ctx, -27 + s * 21, -52, s, 1, 0, () => { shape(ctx, 'M-3,5Q12,6 13,-13Q3,-10 -4,-4Z', '#fff3d6', 2.5); at(ctx, 0, 10, 1, 1, 0.3, () => shape(ctx, 'M-2,-3Q10,-7 14,1Q8,7 -2,4Z', '#7a4a2c', 2.3)); });
        shape(ctx, 'M-52,-38C-53,-56 -42,-64 -27,-64C-12,-64 -1,-56 -2,-38C-3,-22 -14,-10 -20,-8L-25,-3L-29,-9L-34,-5L-37,-11C-46,-17 -51,-26 -52,-38Z', '#8f5c38', 2.9);
        shape(ctx, 'M-46,-52Q-44,-70 -30,-68Q-26,-74 -20,-68Q-8,-68 -8,-52Q-13,-58 -17,-51Q-22,-59 -27,-50Q-32,-59 -37,-51Q-41,-58 -46,-52Z', '#5c3622', 2.4);
        oval(ctx, -27, -23, 14.6, 9.6, '#dcae80', 2.4);
        oval(ctx, -32.4, -25.4, 2, 2.6, '#5c3622'); oval(ctx, -21.6, -25.4, 2, 2.6, '#5c3622');
        blush(ctx, -43, -31, 1.7); blush(ctx, -11, -31, 1.7);
        eye(ctx, -37, -40, 1.6, hit ? 'ouch' : 'angry', 1); eye(ctx, -17.6, -40, 1.6, hit ? 'ouch' : 'angry', -1);
        if (hit || wind > 0.3) oval(ctx, -27, -18.6, 4, 2.8, '#8c3b30', 1.8); else shape(ctx, 'M-31,-17.4Q-27,-20.6 -23,-17.4', null, 2);
        crown(ctx, -27, -74, 0.9);
      });
      if (wind) for (const s of [-1, 1]) oval(ctx, -27 + s * 24, -18 - wind * 5, 4 + wind * 4, 3 + wind * 2, 'rgba(255,255,255,0.75)');
    });
  });
}
