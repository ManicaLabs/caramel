// Le Jardin du Toutou : pelouse tondue, clôture blanche, niche et massifs, vus d'un peu haut.
import type { ChienState } from '../engines/stealthParkGames';
import { drawSpeedStreaks } from '../bonusVisuals';
import { vertical } from '../more/panda';
import { blinks, cheeks, dizzy, DOG, drawBete, eyes, halo, hash, INK, limb, mouth, oval, PUPPY, shape, stamp, star, TAU, type Ctx } from './betes';
import { backdrop } from './pinceaux';

const LAWN = [
  ['#a9d86a', '#86c456'], ['#a4d873', '#7dc25f'], ['#c6d765', '#98bd4d'], ['#9fd58a', '#74bd77'], ['#d6d676', '#a6bb58'], ['#96cf9c', '#6cb389'],
];
const PETALS = ['#ffffff', '#ff9fb8', '#ffd34f', '#c9a4f5', '#ff8f6b'];

function flower(ctx: Ctx, x: number, y: number, r: number, c: string, w = 0) {
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5 - 1.57;
    oval(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.78, r * 0.78, c, w);
  }
  oval(ctx, x, y, r * 0.72, r * 0.72, c === '#ffd34f' ? '#f08a3c' : '#ffd34f', w * 0.8);
}
function tuft(ctx: Ctx, x: number, y: number, k: number, c: string) {
  ctx.strokeStyle = c;
  ctx.lineWidth = 2 * k;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const d of [-1, 0, 1]) { ctx.moveTo(x + d * 2 * k, y); ctx.quadraticCurveTo(x + d * 3 * k, y - 5 * k, x + d * 6 * k, y - (d ? 7 : 10) * k); }
  ctx.stroke();
}
/** Haie festonnée : feuillage rond, clair sur le dessus. */
function hedge(ctx: Ctx, x0: number, x1: number, y: number, r: number, seed: number) {
  const n = Math.round((x1 - x0) / (r * 1.25));
  for (const [dy, c, w] of [[0, '#3f8d4c', 5], [0, '#4d9f52', 0], [-r * 0.24, '#6cb95c', 0]] as const) for (let i = 0; i <= n; i++) {
    const q = r * (0.86 + hash(seed + i) * 0.3) * (dy ? 0.72 : 1);
    const x = x0 + ((x1 - x0) * i) / n;
    if (w) oval(ctx, x, y, q + 1.5, q + 1.5, INK);
    else oval(ctx, x - (dy ? r * 0.12 : 0), y + dy, q, q, c);
  }
}

function paintGarden(ctx: Ctx, level: number) {
  const [hi, lo] = LAWN[Math.min(6, Math.max(1, level)) - 1];
  ctx.fillStyle = vertical(ctx, 60, 640, [hi, lo]);
  ctx.fillRect(0, 0, 720, 640);
  // bandes de tonte, en éventail
  ctx.fillStyle = 'rgba(255,255,225,0.13)';
  for (let i = -1; i < 9; i += 2) {
    ctx.beginPath();
    ctx.moveTo(i * 96 - 40, 60);
    ctx.quadraticCurveTo(i * 96 + 20, 340, i * 96 - 20, 640);
    ctx.lineTo(i * 96 + 80, 640);
    ctx.quadraticCurveTo(i * 96 + 116, 340, i * 96 + 56, 60);
    ctx.fill();
  }
  for (let i = 0; i < 18; i++) oval(ctx, hash(i + 5) * 720, 110 + hash(i + 40) * 500, 26 + hash(i) * 44, 9 + hash(i + 9) * 12, 'rgba(255,255,210,0.12)');
  // pas japonais : du portillon à la niche, en serpentant
  for (let i = 0; i < 17; i++) {
    const q = i / 16;
    const x = 330 + Math.sin(q * 5.2 + 0.4) * 196 * Math.sin(q * 2.9 + 0.25) + (i % 2 ? 8 : -8);
    const y = 106 + q * 500;
    const r = 16 + hash(i + 60) * 6;
    const rot = hash(i + 7) * 0.7 - 0.35;
    oval(ctx, x, y + 4, r, r * 0.62, 'rgba(48,96,52,0.35)', 0, rot);
    oval(ctx, x, y, r, r * 0.6, '#c8c6ae', 1.6, rot, 'rgba(112,118,88,0.6)');
    oval(ctx, x - 3, y - 2.4, r * 0.72, r * 0.36, '#dbd9c4', 0, rot);
  }
  for (let i = 0; i < 120; i++) tuft(ctx, 24 + hash(i + 300) * 672, 104 + hash(i + 420) * 500, 0.6 + hash(i) * 0.5, i % 3 ? 'rgba(62,134,62,0.42)' : 'rgba(235,255,180,0.5)');
  for (let i = 0; i < 54; i++) {
    const x = 26 + hash(i + 130) * 668;
    const y = 112 + hash(i + 190) * 486;
    ctx.globalAlpha = 0.85;
    flower(ctx, x, y, 2 + hash(i) * 1.1, PETALS[i % 9 === 0 ? 1 : i % 5 === 0 ? 2 : 0]);
    ctx.globalAlpha = 1;
  }
  // fond du jardin : arbres, clôture blanche, massif
  ctx.fillStyle = vertical(ctx, 0, 60, ['#bfe8f5', '#e9f6e2']);
  ctx.fillRect(0, 0, 720, 58);
  for (let i = 0; i < 15; i++) oval(ctx, i * 52 + hash(i) * 20, 34 + hash(i + 2) * 12, 40, 32, i % 2 ? '#a9d8a4' : '#94cb98');
  hedge(ctx, -10, 730, 50, 17, 20);
  oval(ctx, 360, 76, 370, 10, 'rgba(40,96,48,0.25)');
  for (const y of [38, 58]) { ctx.fillStyle = '#e8e0d0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.roundRect(-10, y, 740, 7, 2); ctx.fill(); ctx.stroke(); }
  for (let i = 0; i < 25; i++) {
    const x = i * 30 - 4;
    shape(ctx, `M${x},76V30Q${x + 9},16 ${x + 18},30V76Z`, '#fffaf0', 2.4);
    shape(ctx, `M${x + 13},75V31Q${x + 15},28 ${x + 17},31V75Z`, '#e2d8c6');
  }
  // niche, sur le côté droit du fond
  ctx.save();
  ctx.translate(566, 84);
  ctx.scale(0.8, 0.8); // plus petite, son toit ne touche pas le bord : il s'y étirerait en traînée rouge
  ctx.translate(-566, -84);
  oval(ctx, 566, 84, 62, 10, 'rgba(40,96,48,0.32)');
  shape(ctx, 'M516,84V40L566,10L616,40V84Z', '#e8a657', 3);
  shape(ctx, 'M519,54H613M519,68H613', null, 2, 'rgba(150,86,40,0.45)');
  shape(ctx, 'M546,84V62C546,40 586,40 586,62V84Z', '#5b3527', 3);
  shape(ctx, 'M552,84C552,76 580,76 580,84Z', '#ef8f7a', 2);
  shape(ctx, 'M500,44L561,2Q566,-2 571,2L632,44Q635,50 628,52L566,14L504,52Q497,50 500,44Z', '#e25b52', 3);
  shape(ctx, 'M508,42L562,6', null, 2.4, 'rgba(255,255,255,0.45)');
  oval(ctx, 566, 31, 5, 4, '#fff6e4', 1.6);
  ctx.restore();
  // gamelle, arrosoir et pots
  shape(ctx, 'M640,84L645,70H677L682,84Z', '#58a9e0', 2.6);
  oval(ctx, 661, 70, 16, 4.6, '#a8683c', 2.4);
  shape(ctx, 'M96,60L70,50L66,56L96,76Z', '#5cb3a6', 2.6);
  shape(ctx, 'M122,56C146,50 146,80 124,76', null, 7.4);
  shape(ctx, 'M122,56C146,50 146,80 124,76', null, 3, '#5cb3a6');
  shape(ctx, 'M92,54H126L128,86H90Z', '#6cc7b9', 2.8);
  shape(ctx, 'M98,60V80', null, 3, 'rgba(255,255,255,0.5)');
  for (const [x, c] of [[190, 1], [226, 2], [420, 3], [456, 4], [30, 2]]) {
    oval(ctx, x, 87, 16, 4, 'rgba(40,96,48,0.3)');
    shape(ctx, `M${x - 12},68H${x + 12}L${x + 8},88H${x - 8}Z`, '#d9774a', 2.4);
    for (const [dx, dy] of [[-8, -7], [8, -8], [0, -15]]) {
      shape(ctx, `M${x},68Q${x + dx * 0.4},${64 + dy * 0.6} ${x + dx},${66 + dy}`, null, 2.4, '#3f8d4c');
      flower(ctx, x + dx, 62 + dy, 3.8, PETALS[c], 1.4);
    }
  }
  // haies de côté et de devant, piquées de fleurs
  for (const [x, d] of [[-2, 1], [722, -1]]) {
    for (const [dx, r, c] of [[0, 20.5, INK], [0, 18, '#4d9f52'], [2, 11, '#6cb95c']] as const) for (let y = 104; y < 650; y += 21) oval(ctx, x + d * dx, y - (dx ? 4 : 0), r + hash(y) * 3, r, c);
    for (let y = 114; y < 620; y += 42) flower(ctx, x + d * (11 + hash(y) * 3), y + hash(y + x) * 16, 3.4, PETALS[Math.floor(hash(y + x) * 5)], 1.3);
  }
  hedge(ctx, -10, 730, 640, 19, 70);
  for (let i = 0; i < 24; i++) flower(ctx, 16 + i * 30 + hash(i) * 12, 630 + hash(i + 3) * 6, 3.6, PETALS[Math.floor(hash(i + 11) * 5)], 1.3);
  halo(ctx, 120, 90, 420, 'rgba(255,246,190,0.34)', 'rgba(255,246,190,0)');
}

export function drawGarden(ctx: Ctx, s: ChienState, level: number) {
  backdrop(ctx, `chien${level}`, (g) => paintGarden(g, level));
  // papillons
  for (const i of [0, 1, 2]) {
    const x = 360 + Math.sin(s.time * 0.31 + i * 2.1) * 290;
    const y = 300 + Math.cos(s.time * 0.43 + i * 1.7) * 190 + Math.sin(s.time * 3 + i) * 6;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.35 + Math.abs(Math.sin(s.time * 11 + i)) * 0.65, 1);
    stamp(ctx, `papillon${i}`, -11, -9, 22, 18, (g) => {
      for (const d of [-1, 1]) {
        oval(g, d * 4.4, -2, 4.6, 5, ['#ffb3c9', '#fff3a8', '#b9dcff'][i], 1, d * 0.5, 'rgba(74,44,26,0.6)');
        oval(g, d * 3.2, 4, 3, 3, ['#ffcfdc', '#ffe27a', '#d8ebff'][i]);
      }
      oval(g, 0, 0, 1.4, 5, INK);
    });
    ctx.restore();
  }
}

export function drawMud(ctx: Ctx, x: number, y: number, rx: number, ry: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  stamp(ctx, `boue${rx},${ry}`, -rx - 6, -ry - 6, 2 * rx + 12, 2 * ry + 14, (g) => {
    oval(g, 0, 1, rx + 4, ry + 4, 'rgba(74,60,40,0.26)');
    oval(g, 0, 0, rx, ry, '#96643c', 2.4, 0, '#6b4226');
    oval(g, 2, 2, rx * 0.82, ry * 0.76, '#84552f');
    oval(g, -rx * 0.34, -ry * 0.34, rx * 0.36, ry * 0.2, 'rgba(255,238,214,0.5)', 0, -0.1);
  });
  ctx.restore();
  for (const [i, dx, dy] of [[0, 0.4, 0.2], [1, -0.2, 0.42]]) {
    const q = (time * 0.6 + i * 0.5) % 1;
    ctx.globalAlpha = 1 - q;
    oval(ctx, x + dx * rx, y + dy * ry, 2 + q * 5, 1 + q * 2.6, 'rgba(0,0,0,0)', 1.4, 0, '#d8ab7c');
    ctx.globalAlpha = 1;
  }
}

/** Buisson de ronces, rond : son bord est la zone de contact. Sert aussi à la savane. */
export function drawBramble(ctx: Ctx, x: number, y: number, r: number, dry = false) {
  ctx.save();
  ctx.translate(x, y);
  stamp(ctx, `ronce${r}${dry}`, -r - 8, -r - 8, 2 * r + 16, 2 * r + 16, (g) => paintBramble(g, r, dry));
  ctx.restore();
}
function paintBramble(ctx: Ctx, r: number, dry: boolean) {
  const [a, b, c] = dry ? ['#8c8a45', '#a9a551', '#c9c46d'] : ['#3c7d47', '#4f9a50', '#74bb5f'];
  oval(ctx, 0, r * 0.72, r * 1.1, r * 0.4, 'rgba(40,40,30,0.28)');
  ctx.fillStyle = INK;
  ctx.beginPath();
  for (let i = 0; i < 13; i++) {
    const q = (i / 13) * TAU;
    ctx.moveTo(Math.cos(q - 0.13) * r * 0.9, Math.sin(q - 0.13) * r * 0.9);
    ctx.lineTo(Math.cos(q) * (r + 5), Math.sin(q) * (r + 5));
    ctx.lineTo(Math.cos(q + 0.13) * r * 0.9, Math.sin(q + 0.13) * r * 0.9);
  }
  ctx.fill();
  for (let i = 0; i < 8; i++) oval(ctx, Math.cos(i * 0.785) * r * 0.6, Math.sin(i * 0.785) * r * 0.6, r * 0.42, r * 0.42, a, 4);
  for (let i = 0; i < 8; i++) oval(ctx, Math.cos(i * 0.785) * r * 0.6, Math.sin(i * 0.785) * r * 0.6, r * 0.42, r * 0.42, i > 3 ? b : a);
  oval(ctx, -r * 0.06, -r * 0.12, r * 0.62, r * 0.56, b);
  oval(ctx, -r * 0.24, -r * 0.4, r * 0.34, r * 0.22, c);
  shape(ctx, 'M-13,8C-6,-2 4,10 13,-4M-8,-8C0,-14 6,-4 12,-12', null, 2.2, dry ? '#6f5a2c' : '#2c5f3a');
  for (const [bx, by] of [[-11, 2], [7, -9], [9, 8], [-3, 11], [-2, -3]]) {
    oval(ctx, bx, by, 3.1, 3.1, dry ? '#e07a4a' : '#8d3f86', 1.4);
    oval(ctx, bx - 0.9, by - 1, 0.9, 0.9, '#fff');
  }
}

/** Terre remuée où dort un os ; déterré par le flair, l'os brille. */
export function drawBone(ctx: Ctx, b: ChienState['bones'][number], time: number) {
  const { x, y } = b;
  if (b.revealedTimer <= 0) {
    ctx.save();
    ctx.translate(x, y);
    stamp(ctx, 'taupinière', -17, -10, 34, 22, (g) => {
      oval(g, 0, 4, 15, 5.4, 'rgba(48,96,40,0.28)');
      for (const [dx, dy, q] of [[-10, 5, 2.2], [-3, 7, 1.7], [9, 6, 2.4]]) oval(g, dx, dy, q, q * 0.8, '#8f623a');
      shape(g, 'M-12,4C-11,-1 -7,-2 -5,-5C-2,-8 3,-8 5,-4C8,-3 11,0 12,4C5,7 -5,7 -12,4Z', '#a9794c', 1.7, 'rgba(96,60,34,0.8)');
      shape(g, 'M-6,-2C-4,-6 1,-6.6 3,-4C0,-3 -3,-1.4 -6,-2Z', '#c99b66');
    });
    ctx.restore();
    return;
  }
  // le flair s'épuise : l'os clignote avant de se cacher
  const fade = b.revealedTimer < 1.4 && Math.sin(time * 14) < 0 ? 0.45 : 1;
  oval(ctx, x, y + 9, 21, 8, '#a9794c', 1.8, 0, 'rgba(96,60,34,0.8)');
  oval(ctx, x, y + 9, 15, 5, '#7c5030');
  halo(ctx, x, y, 34, b.golden ? 'rgba(255,226,90,0.8)' : 'rgba(255,255,235,0.7)', 'rgba(255,240,170,0)');
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(x, y - 1 + Math.sin(time * 4 + x) * 2);
  ctx.rotate(-0.35 + Math.sin(time * 5 + x) * 0.08);
  ctx.scale(1.15, 1.15);
  shape(ctx, 'M-8,-3.6C-9,-10 -17,-8.6 -16.4,-3C-19.4,-1.8 -19.4,2.4 -16.4,3.2C-17,8.8 -9,10 -8,3.6L8,3.6C9,10 17,8.8 16.4,3.2C19.4,2.4 19.4,-1.8 16.4,-3C17,-8.6 9,-10 8,-3.6Z', b.golden ? '#ffd34a' : '#fff8ea', 2.4);
  shape(ctx, 'M-13,4.6C-11,6.6 -9.4,4.6 -8,2L8,2C10,5 12,6.4 14,4', null, 2, b.golden ? '#e79c22' : '#e3d2b4');
  shape(ctx, 'M-13,-4.4L-10.6,-4.8M-5,-1.4H3', null, 1.8, '#fff');
  ctx.restore();
  if (b.golden) for (const i of [0, 1, 2]) {
    const q = Math.max(0, Math.sin(time * 3.4 + i * 2.1));
    star(ctx, x + [-19, 18, 6][i], y + [-9, -12, -20][i], 5 * q, '#fff6b8');
  }
}

export function drawFrisbee(ctx: Ctx, x: number, y: number, vx: number, vy: number, time: number) {
  oval(ctx, x + 3, y + 26, 16, 5, 'rgba(40,80,40,0.24)');
  const a = Math.atan2(vy, vx);
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 6) * 2);
  ctx.save();
  ctx.rotate(a);
  for (const [dy, len] of [[-6, 34], [0, 46], [6, 30]]) shape(ctx, `M-22,${dy}H${-22 - len}`, null, 2.6, 'rgba(255,255,255,0.55)');
  ctx.restore();
  ctx.rotate(Math.sin(time * 5) * 0.14);
  oval(ctx, 0, 3, 20, 10, '#c23b46', 2.6);
  oval(ctx, 0, 0, 20, 10, '#ff6b6b', 2.6);
  oval(ctx, 0, -0.6, 13, 6, '#fff3d6', 1.6);
  star(ctx, 0, -0.6, 5, '#ffb52e', 0, time * 9);
  shape(ctx, 'M-15,-4.4C-11,-7.4 -5,-8.6 0,-8.4', null, 2.2, 'rgba(255,255,255,0.8)');
  ctx.restore();
}

/** Écureuil au panache roux, qui détale par bonds. */
export function drawSquirrel(ctx: Ctx, x: number, y: number, dir: number, scared: boolean, time: number) {
  const t = time * (scared ? 15 : 9.5) + x * 0.01;
  const hop = Math.abs(Math.sin(t));
  const r = Math.cos(t * 2);
  oval(ctx, x, y + 13, 16 - hop * 3, 4.4, 'rgba(36,80,40,0.28)');
  ctx.save();
  ctx.translate(x, y + 12 - hop * 7);
  ctx.scale(dir * (1 + hop * 0.06), 1 - hop * 0.05);
  ctx.save();
  ctx.translate(-9, -5);
  ctx.rotate(r * 0.12 - 0.1);
  stamp(ctx, 'panache', -24, -31, 32, 38, (g) => {
    shape(g, 'M2,3C-12,6 -22,-3 -20,-16C-18.6,-28 -5,-31 -1,-23C2,-16 -5,-12 -8,-15C-9,-8 -2,-6 4,-5Z', '#c9682c', 2.4);
    shape(g, 'M-15,-14C-14,-22 -8,-25 -5,-22', null, 3.4, '#f0a765');
  });
  ctx.restore();
  for (const [lx, d] of [[-5, 1], [7, -1]]) limb(ctx, [lx, -3, lx + r * 3 * d, 0], 3.8, '#a8521f');
  const blink = blinks(time + 1);
  stamp(ctx, `écureuil${scared}${blink}`, -15, -34, 40, 38, (g) => paintSquirrel(g, scared, blink));
  ctx.restore();
}
function paintSquirrel(ctx: Ctx, scared: boolean, blink: boolean) {
  shape(ctx, 'M-12,-3C-13,-12 -4,-15 4,-13C11,-11 13,-4 9,0C4,3 -10,3 -12,-3Z', '#d9793a', 2.4);
  oval(ctx, 5, -3.6, 4.6, 3.6, '#ffe9cb');
  for (const [ex, q] of [[6, -0.15], [14, 0.2]]) { ctx.save(); ctx.translate(ex, -20); ctx.rotate(q); shape(ctx, 'M-3,2C-4,-4 -2,-9 0,-11C2,-8 4,-4 3,2Z', '#c9682c', 2); ctx.restore(); }
  shape(ctx, 'M1,-14C0,-21 5,-24 11,-24C18,-24 22,-19 21,-14C20,-9 16,-7 11,-7C5,-7 2,-9 1,-14Z', '#e08a48', 2.4);
  oval(ctx, 16, -10.6, 5, 3.4, '#ffe9cb');
  cheeks(ctx, [[6, -11.4, 0.85]]);
  eyes(ctx, [[9, -15.6, 0.86], [17, -15.8, 0.76]], scared ? 'ouch' : 'open', blink);
  oval(ctx, 19, -12.6, 1.6, 1.2, '#3a2218');
  if (!scared) { // le gland qu'il emporte
    oval(ctx, 14, -4, 3.4, 3.8, '#c98a3e', 1.6);
    shape(ctx, 'M10.4,-5.4C10.6,-9 17.4,-9 17.6,-5.4Z', '#7d5230', 1.6);
  }
}

/** Hérisson bougon ; roulé en boule quand le chien l'a surpris. */
export function drawHedgehog(ctx: Ctx, x: number, y: number, dir: number, curled: boolean, time: number) {
  oval(ctx, x, y + 13, 18, 4.6, 'rgba(36,80,40,0.3)');
  ctx.save();
  ctx.translate(x, y + (curled ? 1 : Math.abs(Math.sin(time * 9)) * -1.6));
  ctx.scale(dir, 1);
  if (!curled) for (const [lx, ph] of [[-7, 0], [1, 2], [9, 4]]) limb(ctx, [lx, 8, lx + Math.sin(time * 10 + ph) * 2.4, 12.4], 3.6, '#c99a6a');
  const blink = blinks(time);
  stamp(ctx, `hérisson${curled}${blink}`, -24, -24, 52, 48, (g) => paintHedgehog(g, curled, blink));
  ctx.restore();
}
function paintHedgehog(ctx: Ctx, curled: boolean, blink: boolean) {
  const spikes = (r: number, c: string, w: number) => {
    ctx.beginPath();
    const [a0, a1] = curled ? [0, TAU] : [2.3, 5.9];
    const n = curled ? 18 : 12;
    for (let i = 0; i <= n * 2; i++) {
      const a = a0 + ((a1 - a0) * i) / (n * 2);
      const q = i % 2 ? r + 5 : r;
      ctx.lineTo(-1 + Math.cos(a) * q * 1.08, Math.sin(a) * q);
    }
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
    if (w) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
  };
  if (!curled) {
    shape(ctx, 'M-13,8C-14,0 -4,-4 6,-5C14,-5 18,0 23,3.4C24.4,5 23,7 21,7.4C14,11 -10,12 -13,8Z', '#f0cf9f', 2.4);
  }
  spikes(13.4, '#7d5438', 2.4);
  spikes(8, '#a87650', 0);
  if (curled) eyes(ctx, [[-4, 1, 0.8], [5, 1, 0.8]], 'sleep', blink);
  else {
    oval(ctx, 7, -4.6, 3, 3.2, '#e0a877', 1.8);
    cheeks(ctx, [[12, 6, 0.8]]);
    eyes(ctx, [[14.6, 1, 0.8]], 'cross', blink);
    oval(ctx, 23, 3.6, 2.4, 2.1, '#3a2218');
    mouth(ctx, 17.6, 7, 4, 'cross');
  }
}

/** Méga-Taupe : une grosse taupe à casque de chantier, plus bougonne que méchante. */
export function drawMole(ctx: Ctx, b: NonNullable<ChienState['boss']>, time: number) {
  const { x, y, exposed, stunned } = b;
  ctx.save();
  ctx.translate(x, y);
  oval(ctx, 0, 21, 52, 12, 'rgba(40,80,36,0.32)');
  const wob = exposed ? 0 : Math.sin(time * 26) * 1.6;
  shape(ctx, 'M-46,20C-44,4 -30,-4 -16,-3C-6,-10 12,-9 20,-2C34,-3 44,8 46,20C30,29 -30,29 -46,20Z', '#8a5c38', 3);
  oval(ctx, 0, 3, 27, 9, '#54331f');
  if (exposed) {
    const up = Math.sin(time * 5) * 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-60, -90, 120, 95);
    ctx.ellipse(0, 3, 27, 10, 0, 0, Math.PI);
    ctx.clip();
    ctx.translate(0, stunned > 0 ? 3 : up);
    if (stunned > 0) ctx.rotate(Math.sin(time * 9) * 0.05);
    shape(ctx, 'M-27,20C-31,-10 -26,-42 0,-42C26,-42 31,-10 27,20Z', '#6f6680', 3);
    shape(ctx, 'M-15,20C-17,2 -10,-6 0,-6C10,-6 17,2 15,20Z', '#9d93ad');
    shape(ctx, 'M-22,-14C-22,-26 -17,-34 -10,-38', null, 3.4, 'rgba(255,255,255,0.28)');
    cheeks(ctx, [[-16, -10, 1.7], [16, -10, 1.7]]);
    eyes(ctx, [[-10, -19, 1.35], [10, -19, 1.35]], stunned > 0 ? 'ouch' : 'cross', time);
    mouth(ctx, 0, -2, 10, stunned > 0 ? 'ouch' : 'open');
    // moustaches et groin
    shape(ctx, 'M-13,-6L-25,-9M-13,-3L-25,-2M13,-6L25,-9M13,-3L25,-2', null, 1.5);
    oval(ctx, 0, -10, 9, 6.4, '#ff9db0', 2.4);
    oval(ctx, -3, -12.6, 3, 1.5, 'rgba(255,255,255,0.7)');
    oval(ctx, -3, -8.8, 1.3, 1.6, '#a84f62');
    oval(ctx, 3, -8.8, 1.3, 1.6, '#a84f62');
    // casque de chantier
    shape(ctx, 'M-22,-28C-23,-50 -12,-56 0,-56C12,-56 23,-50 22,-28Z', '#ffc93c', 3);
    shape(ctx, 'M-6,-55C-7,-44 -7,-36 -6,-30M6,-55C7,-44 7,-36 6,-30', null, 2.2, '#dd9320');
    shape(ctx, 'M-27,-27C-14,-33 14,-33 27,-27C29,-24 25,-22 22,-23C10,-26 -10,-26 -22,-23C-26,-22 -29,-24 -27,-27Z', '#ffd967', 2.8);
    halo(ctx, 0, -41, 26, 'rgba(255,250,200,0.75)', 'rgba(255,250,200,0)');
    oval(ctx, 0, -41, 6.4, 6.4, '#fffbe0', 2.4);
    ctx.restore();
    // grosses pattes roses posées sur le bord du trou
    for (const d of [-1, 1]) {
      const wave = stunned > 0 ? 0 : Math.max(0, Math.sin(time * 5 + d)) * 3;
      ctx.save();
      ctx.translate(d * 28, 4 - wave);
      ctx.scale(d, 1);
      shape(ctx, 'M-9,-3C-6,-10 7,-9 11,-4L13,3L8,1.4L8,6.4L3,3.4L1.4,7.6L-3,3.6L-7,6Z', '#ffb3bf', 2.4);
      ctx.restore();
    }
    if (stunned > 0) dizzy(ctx, 0, -60, 26, time);
  } else for (const [i, dx] of [-16, 0, 15].entries()) {
    const q = Math.abs(Math.sin(time * 9 + i * 1.4));
    oval(ctx, dx + wob, -2 - q * 9, 7 - q * 2, 6 - q * 2, '#a9794c', 2.2);
  }
  shape(ctx, 'M-46,20C-44,12 -38,10 -32,13C-24,8 -14,13 -8,16C0,10 14,12 20,15C28,9 40,12 46,20C30,29 -30,29 -46,20Z', '#a87148', 2.6);
  for (const [px, py] of [[-30, 19], [-10, 22], [14, 20], [32, 19]]) oval(ctx, px, py, 3.4, 2, '#c99261');
  ctx.restore();
}

/** Ondes du flair. */
export function drawSniff(ctx: Ctx, s: ChienState) {
  if (s.sniffPulseAlpha <= 0) return;
  ctx.save();
  for (const [d, w, c] of [[0, 7, '255,243,170'], [-22, 4, '255,255,255'], [-42, 2.5, '255,243,170']] as const) {
    const r = s.sniffPulseRadius + d;
    if (r < 4) continue;
    ctx.globalAlpha = s.sniffPulseAlpha * 0.8;
    ctx.strokeStyle = `rgb(${c})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(s.x, s.y, r, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

let side = 1;
let pupSide = 1;
export function drawDog(ctx: Ctx, s: ChienState) {
  const c = Math.cos(s.facingAngle);
  if (Math.abs(c) > 0.2) side = Math.sign(c);
  const ouch = s.popups.some((p) => p.text.startsWith('Pique'));
  const joy = s.popups.some((p) => p.life > 0.35 && (p.text.startsWith('+') || p.text.startsWith('Frisbee')));
  const sniff = s.sniffPulseAlpha > 0.25 && !joy;
  const hop = joy && !s.moving ? Math.abs(Math.sin(s.time * 9)) : 0;
  if (s.moving) {
    ctx.save();
    ctx.translate(s.x, s.y + 4);
    ctx.scale(side, 1);
    drawSpeedStreaks(ctx, 0, 0, s.turboStacks, true);
    ctx.restore();
  }
  oval(ctx, s.x, s.y + 22, 23 - hop * 4, 5.6, 'rgba(36,80,40,0.32)');
  drawBete(ctx, s.x, s.y + 22 - hop * 9, DOG, {
    dir: side, time: s.time, k: 0.78, go: s.moving, pace: 12 + s.turboStacks * 1.5, mood: ouch ? 'ouch' : joy ? 'happy' : 'open',
    nod: sniff ? 0.34 + Math.sin(s.time * 26) * 0.04 : 0, stretch: 1 + (s.moving ? Math.sin(s.time * 24) * 0.025 : -hop * 0.05), shadow: false,
  });
}
export function drawPup(ctx: Ctx, s: ChienState) {
  const p = s.puppy!;
  const d = p.assist ? p.assist.x - p.x : s.x - p.x;
  if (Math.abs(d) > 8) pupSide = Math.sign(d);
  const bark = p.barkTimer < 0.6;
  drawBete(ctx, p.x, p.y + 14, PUPPY, { dir: pupSide, time: s.time, k: 0.47, big: 1.3, go: s.moving || Math.hypot(s.x - p.x, s.y - p.y) > 60, pace: 16, mood: bark || p.assist ? 'happy' : 'open', phase: 1.3 });
  if (bark) for (const r of [13, 19]) {
    ctx.strokeStyle = 'rgba(255,243,170,0.9)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(p.x + pupSide * 16, p.y - 6, r, pupSide > 0 ? -0.6 : Math.PI - 0.6, pupSide > 0 ? 0.6 : Math.PI + 0.6);
    ctx.stroke();
  }
}
