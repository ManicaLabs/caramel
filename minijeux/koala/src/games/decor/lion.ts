// Roi de la Savane : plaine dorée au pied de la montagne, hautes herbes et rocher des lionceaux.
import { drawSpeedStreaks } from '../bonusVisuals';
import type { LionState } from '../engines/stealthParkGames';
import { vertical } from '../more/panda';
import { blinks, cheeks, cycle, dizzy, drawBete, drawHead, eyes, facing, halo, hash, INK, limb, mouth, oval, shape, stamp, TAU, tube, type Ctx, type Look, type Mood } from './betes';
import { backdrop } from './pinceaux';

/** Ciel (haut, bas), montagne, arbres, sol (haut, bas), herbe (ombre, corps, pointe), du matin à la nuit. */
const TIMES = [
  ['#ffd9a0', '#fff0c8', '#e8b48e', '#c98f5e', '#f7e4b2', '#e9c98c', '#7f8f3d', '#9cab4b', '#c9cf74'],
  ['#9fd8ef', '#eef7df', '#b9cbd3', '#8fae7a', '#f6e8b0', '#e0ca84', '#6d9441', '#8bb04f', '#bcd577'],
  ['#ffb26e', '#ffe3a4', '#dd8f74', '#b0684a', '#f8d9a0', '#e4b679', '#8a8a38', '#a9a546', '#d8c96a'],
  ['#a8d3e6', '#f6ecd2', '#a9bfc6', '#6f9a72', '#e9e4a6', '#c9cc86', '#4f8a4a', '#6ca655', '#a5cf74'],
  ['#c98fc0', '#ffc09a', '#a9709a', '#7d4a6c', '#f3d2b0', '#d8a98c', '#78713f', '#978b4c', '#c8b56b'],
  ['#2c3a7a', '#9a86c4', '#5d5a9c', '#3f4480', '#c2b8dc', '#9990c4', '#3f6d6c', '#548a80', '#8fbfa4'],
];
const time6 = (level: number) => TIMES[Math.min(6, Math.max(1, level)) - 1];

/** Acacia parasol, pied en (x, y). */
function acacia(ctx: Ctx, x: number, y: number, k: number, leaf: string, trunk: string, w: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  shape(ctx, 'M-4,0C-2,-16 -4,-26 -18,-38M0,-20C6,-30 12,-34 20,-40M-2,-24V-42', null, 5 + w, INK);
  shape(ctx, 'M-4,0C-2,-16 -4,-26 -18,-38M0,-20C6,-30 12,-34 20,-40M-2,-24V-42', null, 5, trunk);
  shape(ctx, 'M-46,-38C-50,-46 -38,-52 -30,-50C-24,-60 -6,-62 2,-56C12,-62 32,-58 34,-50C44,-52 52,-44 46,-38C30,-34 -30,-34 -46,-38Z', leaf, w);
  shape(ctx, 'M-36,-45C-30,-49 -22,-49 -16,-46M-8,-53C0,-57 10,-55 16,-51', null, 3, 'rgba(255,255,230,0.35)');
  ctx.restore();
}

function blade(ctx: Ctx, x: number, y: number, h: number, lean: number, w: number) {
  ctx.moveTo(x - w, y);
  ctx.quadraticCurveTo(x - w * 0.4 + lean * 0.3, y - h * 0.6, x + lean, y - h);
  ctx.quadraticCurveTo(x + w + lean * 0.3, y - h * 0.55, x + w, y);
}

function paintSavanna(ctx: Ctx, s: LionState, level: number) {
  const [sky0, sky1, far, tree, g0, g1, h0, h1, h2] = time6(level);
  const night = level >= 6;
  ctx.fillStyle = vertical(ctx, 0, 74, [sky0, sky1]);
  ctx.fillRect(0, 0, 720, 80);
  if (night) for (let i = 0; i < 40; i++) oval(ctx, hash(i) * 720, hash(i + 50) * 50, 0.8 + hash(i + 9), 0.8 + hash(i + 9), 'rgba(255,255,235,0.85)');
  halo(ctx, 476, 44, 150, night ? 'rgba(255,250,225,0.7)' : 'rgba(255,246,190,0.95)', 'rgba(255,240,180,0)', 0.6);
  oval(ctx, 476, 42, 25, 25, night ? '#fffbe4' : '#fff3bd');
  // montagne enneigée et collines
  shape(ctx, 'M70,76C130,60 160,14 204,12C216,11 236,11 246,13C290,18 330,60 392,76Z', far);
  shape(ctx, 'M176,24C186,14 196,12 204,12C216,11 236,11 246,13C258,15 268,20 276,28C264,26 258,33 250,27C242,35 232,25 222,33C212,24 204,34 194,26C188,31 182,27 176,24Z', night ? '#dfe0ff' : '#fffaf0');
  shape(ctx, 'M-10,80C60,50 120,60 190,70C300,52 420,66 500,66C600,46 680,58 730,52V90H-10Z', far);
  ctx.globalAlpha = 0.55;
  for (const [x, k] of [[330, 0.42], [410, 0.34], [560, 0.44], [608, 0.3], [150, 0.36], [262, 0.3]]) acacia(ctx, x, 74, k, tree, tree, 0);
  // girafe et éléphants au loin
  shape(ctx, 'M372,74V60L380,58L386,40L392,41L391,44L388,45L386,62V74H384V64H376V74Z', tree);
  shape(ctx, 'M516,74V66C516,59 528,58 533,60C536,57 542,59 542,64V72H540V67L538,68V74H535V69H521V74ZM496,74V69C496,65 504,64 508,66C510,64 513,66 513,69V73H511V71L509,74H507V70H500V74Z', tree);
  ctx.globalAlpha = 1;
  // plaine
  ctx.fillStyle = vertical(ctx, 70, 640, [g0, g1]);
  ctx.beginPath();
  ctx.moveTo(-5, 645); ctx.lineTo(-5, 76); ctx.quadraticCurveTo(180, 66, 360, 74); ctx.quadraticCurveTo(560, 80, 725, 70); ctx.lineTo(725, 645);
  ctx.fill();
  for (let i = 0; i < 26; i++) oval(ctx, hash(i + 500) * 720, 100 + hash(i + 540) * 520, 40 + hash(i) * 60, 9 + hash(i + 3) * 12, i % 2 ? 'rgba(255,255,235,0.2)' : 'rgba(150,96,50,0.07)');
  // piste de poussière autour du rocher et sentiers
  ctx.lineCap = 'round';
  for (const [w, c] of [[40, 'rgba(255,250,225,0.22)'], [24, 'rgba(255,250,225,0.26)']] as const) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.ellipse(360, 330, 90, 84, 0, 0, TAU);
    ctx.moveTo(360, 420); ctx.bezierCurveTo(330, 480, 390, 560, 350, 650);
    ctx.moveTo(445, 300); ctx.bezierCurveTo(520, 280, 620, 350, 730, 320);
    ctx.moveTo(275, 300); ctx.bezierCurveTo(180, 330, 90, 290, -10, 330);
    ctx.stroke();
  }
  // empreintes
  for (let i = 0; i < 15; i++) {
    const x = 356 + Math.sin(i * 0.55) * 18 + (i % 2 ? 7 : -7);
    const y = 430 + i * 13;
    oval(ctx, x, y, 3.4, 2.7, 'rgba(140,88,48,0.28)');
    for (const d of [-3.6, 0, 3.6]) oval(ctx, x + d, y - 4.2, 1.3, 1.3, 'rgba(140,88,48,0.28)');
  }
  // cailloux, herbes sèches, petites fleurs
  for (let i = 0; i < 34; i++) {
    const x = hash(i + 700) * 720;
    const y = 96 + hash(i + 740) * 530;
    const r = 3 + hash(i) * 4;
    oval(ctx, x, y + r * 0.6, r * 1.2, r * 0.5, 'rgba(120,76,44,0.2)');
    oval(ctx, x, y, r, r * 0.7, night ? '#aaa3cc' : '#d6b99a', 1.2, 0, 'rgba(120,84,62,0.55)');
    oval(ctx, x - r * 0.25, y - r * 0.25, r * 0.5, r * 0.25, 'rgba(255,255,255,0.5)');
  }
  for (const [n, c, h] of [[90, h1, 9], [60, h2, 11]] as const) {
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = hash(i + h * 90) * 720;
      const y = 92 + hash(i + h * 130) * 540;
      for (const d of [-5, 0, 5]) blade(ctx, x + d * 0.5, y, h + (d ? 0 : 4), d, 1.1);
    }
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 22; i++) {
    const x = 20 + hash(i + 810) * 680;
    const y = 110 + hash(i + 850) * 500;
    for (let j = 0; j < 5; j++) oval(ctx, x + Math.cos(j * 1.257) * 2.2, y + Math.sin(j * 1.257) * 2.2, 1.7, 1.7, i % 3 ? '#fff6e2' : '#ff9d6e');
    oval(ctx, x, y, 1.5, 1.5, '#f2b632');
  }
  // hautes herbes : la touffe s'arrête exactement où l'on cesse d'être caché
  for (const [n, g] of s.grassPatches.entries()) {
    const rim = (a: number) => g.r - 3 + Math.sin(a * 5 + n) * 2.4 + Math.sin(a * 9 + n * 2) * 1.8;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU; ctx.lineTo(g.x + 3 + Math.cos(a) * (rim(a) + 5), g.y + 13 + Math.sin(a) * (rim(a) + 2)); }
    ctx.fillStyle = 'rgba(120,88,40,0.2)';
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU; ctx.lineTo(g.x + Math.cos(a) * rim(a), g.y + 7 + Math.sin(a) * rim(a)); }
    const light = ctx.createRadialGradient(g.x - 26, g.y - 28, 10, g.x, g.y + 8, g.r + 8);
    light.addColorStop(0, h1);
    light.addColorStop(1, h0);
    ctx.fillStyle = light;
    ctx.fill();
    // rangées de touffes, du fond vers l'avant : chaque rang couvre le pied du précédent
    for (let row = -5; row <= 5; row++) for (const [c, up, wide] of [[h0, 0, 3.4], [h1, 3, 2.8], [h2, 7, 1.7]] as const) {
      ctx.beginPath();
      for (let x = 4 - g.r; x < g.r - 3; x += c === h2 ? 15 : 8) {
        const q = hash(x + row * 31 + up * 7 + n * 77);
        // rangs bombés : le tour de la touffe reste rond
        const y = g.y + 12 + (row / 5) * Math.sqrt(g.r * g.r - x * x) * 0.97 + (q - 0.5) * 7;
        blade(ctx, g.x + x + q * 5 - 2, y, 20 + q * 13 - up, (hash(x * 3 + row) - 0.5) * 13 + x * 0.05, wide);
      }
      ctx.fillStyle = c;
      ctx.globalAlpha = c === h2 ? 0.8 : 1;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    // épis mûrs
    for (let i = 0; i < 13; i++) {
      const a = hash(i + n * 21 + 900) * TAU;
      const q = Math.sqrt(hash(i + n * 33 + 940)) * (g.r - 14);
      const x = g.x + Math.cos(a) * q;
      const y = g.y + Math.sin(a) * q;
      const d = (hash(i + n) - 0.5) * 10;
      shape(ctx, `M${x.toFixed(1)},${(y + 10).toFixed(1)}q${(d * 0.2).toFixed(1)},-14 ${d.toFixed(1)},-25`, null, 1.5, h2);
      oval(ctx, x + d * 1.12, y - 19, 2.4, 6, level >= 6 ? '#c9d8d0' : '#efd48a', 1, d * 0.05, 'rgba(120,88,40,0.55)');
    }
  }
  // acacias du bord, puis herbes du premier plan
  acacia(ctx, 34, 92, 1.05, h0, '#96694a', 2.8);
  acacia(ctx, 676, 90, 1.2, h0, '#96694a', 2.8);
  for (const [c, dy, h] of [[h0, 8, 26], [h1, 12, 22], [h2, 14, 14]] as const) {
    ctx.beginPath();
    for (let i = 0; i < 104; i++) blade(ctx, i * 7 + hash(i + dy) * 6, 634 + dy, h + hash(i + h) * 9, (hash(i + 60) - 0.5) * 12, 3.4);
    ctx.fillStyle = c;
    ctx.fill();
  }
}

/** Rocher des lionceaux, autour de (360, 320) : une dalle au soleil, sa falaise et un éperon derrière. */
function paintRock(ctx: Ctx, night: boolean, grass: string) {
  const [dark, side, top, light] = night ? ['#5f5a86', '#7d77a4', '#aba6cf', '#cdc9e8'] : ['#8d7a70', '#ab988a', '#d8c9b4', '#f1e6d2'];
  const crack = 'rgba(74,44,26,0.42)';
  ctx.save();
  ctx.translate(360, 320);
  shape(ctx, 'M-56,26C-44,46 34,48 60,32C70,22 54,8 30,8L-40,10C-54,14 -62,18 -56,26Z', 'rgba(110,66,40,0.28)');
  // éperon, derrière
  shape(ctx, 'M-46,6L-49,-14L-43,-30L-31,-41L-17,-38L-11,-29L0,-33L12,-25L18,2Z', side, 3);
  shape(ctx, 'M-43,-30L-31,-41L-17,-38L-21,-27L-33,-19Z', light);
  shape(ctx, 'M-11,-29L0,-33L12,-25L2,-20Z', light);
  shape(ctx, 'M-33,-19L-35,-6M-21,-27L-17,-12M-11,-29L-8,-14', null, 2, crack);
  // falaise à pans coupés, puis la dalle en surplomb
  shape(ctx, 'M-48,0L-46,21L-35,32L-18,31L-10,38L15,37L25,31L39,30L48,14L56,-4L-20,-10Z', side, 3);
  shape(ctx, 'M12,15L15,37L25,31L39,30L48,14L56,-4Z', dark);
  shape(ctx, 'M-39,9L-35,32M-20,16L-18,31M-20,16L-10,38M40,8L39,30M27,12L25,31', null, 2, crack);
  shape(ctx, 'M-48,0L-37,-11L-9,-17L25,-19L50,-12L57,-4L41,8L12,16L-21,17L-40,9Z', top, 2.8);
  shape(ctx, 'M-43,0L-34,-8L-8,-14L14,-15L2,-7L-20,-3L-26,8L-37,6Z', light);
  shape(ctx, 'M36,-14L33,-7L40,-2M-4,10L8,8L12,12', null, 1.8, crack);
  ctx.beginPath();
  for (const [x, y] of [[-42, 33], [-14, 40], [38, 37], [50, 30]]) for (const d of [-6, -2, 2, 6]) blade(ctx, x + d, y, 13 - Math.abs(d), d * 0.9, 1.7);
  ctx.fillStyle = grass;
  ctx.fill();
  ctx.restore();
}

export function drawSavanna(ctx: Ctx, s: LionState, level: number) {
  backdrop(ctx, `lion${level}`, (g) => { paintSavanna(g, s, level); paintRock(g, level >= 6, time6(level)[7]); });
  const [, , , , , , , h1, h2] = time6(level);
  // oiseaux au loin, brins qui ondulent
  ctx.strokeStyle = 'rgba(74,44,26,0.55)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const x = ((s.time * 16 + i * 22) % 860) - 70;
    const y = 26 + (i % 2) * 8 + Math.sin(s.time + i) * 3;
    const f = Math.sin(s.time * 6 + i) * 3;
    ctx.moveTo(x - 6, y - f); ctx.quadraticCurveTo(x - 2, y - 3, x, y); ctx.quadraticCurveTo(x + 2, y - 3, x + 6, y - f);
  }
  ctx.stroke();
  for (const [k, c] of [h1, h2].entries()) {
    ctx.beginPath();
    for (const [n, g] of s.grassPatches.entries()) for (let i = 0; i < 9; i++) {
      const a = hash(i + n * 9 + k * 50) * TAU;
      const q = Math.sqrt(hash(i + n * 13 + k * 60)) * (g.r - 14);
      const x = g.x + Math.cos(a) * q;
      blade(ctx, x, g.y + 14 + Math.sin(a) * q, 27, Math.sin(s.time * 1.7 + x * 0.03) * 6 + 2, 2.4);
    }
    ctx.fillStyle = c;
    ctx.fill();
  }
}

// ---------- la famille lion ----------
const MANE = (() => {
  const R = [16.2, 15, 16.8, 15.4, 16.4, 15, 17, 15.6, 16, 15.2, 16.8, 15.4, 16.2];
  let d = '';
  for (let i = 0; i <= 13; i++) {
    const a = (i / 13) * TAU - Math.PI / 2 + 0.1;
    const ra = [4.8, 5.4, 4.2][i % 3];
    d += `${i ? `A${ra},${ra} 0 0 1 ` : 'M'}${(64.6 + R[i % 13] * Math.cos(a)).toFixed(1)},${(31.6 + R[i % 13] * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}Z`;
})();
const FACE = 'M52.6,32.6C52.4,25 58,20.8 64.8,20.8C71.6,20.8 77,25.6 76.8,32.4C76.6,39.4 71.6,43.8 64.8,43.8C58,43.8 52.8,39.6 52.6,32.6Z';
function lionHead(ctx: Ctx, l: Look, mood: Mood, blink: boolean, ear: number, mane: boolean) {
  if (mane) {
    shape(ctx, 'M56.4,42.6C54.6,46.6 55.2,50.6 57.8,53.6C58.4,50.8 59.8,48.6 61.8,47.2ZM63.4,45.6C62.4,49.6 63.6,52.8 66.2,55C66.4,52 67.6,49.6 69.6,48Z', l.dark, 2.4);
    ctx.save();
    // la crinière gonfle quand il rugit
    const puff = mood === 'roar' ? 1.12 + ear * 0.02 : 1 + ear * 0.006;
    ctx.translate(64.6, 31.6);
    ctx.scale(puff, puff);
    ctx.translate(-64.6, -31.6);
    shape(ctx, MANE, l.dark, 2.4);
    oval(ctx, 64.6, 31.6, 13.2, 13.2, '#c0702b');
    ctx.restore();
  }
  for (const [x, y, r] of mane ? [[55.2, 20.2, 3.9], [73.8, 19.6, 3.7]] : [[54.6, 21.6, 4.9], [74.8, 21, 4.6]]) {
    oval(ctx, x, y, r, r, l.coat, 2.3);
    oval(ctx, x, y + 0.5, r * 0.52, r * 0.52, mane ? l.dark : '#e8927c');
  }
  shape(ctx, FACE, l.coat, 2.4);
  oval(ctx, 58.4, 25.8, 2.6, 1.2, 'rgba(255,255,255,0.45)', 0, -0.7);
  oval(ctx, 69.6, 38.2, 6.2, 4.5, l.light);
  cheeks(ctx, [[57, 36.4, 1], [75, 36, 0.7]]);
  eyes(ctx, [[60.2, 30.6, 0.98], [70.8, 30.2, 0.92]], mood, blink);
  mouth(ctx, 69.7, 38, mood === 'roar' ? 6.4 : 5, mood);
  shape(ctx, 'M66.8,34.4C66.8,33.2 72.6,33.2 72.6,34.4C72.6,35.8 70.4,37.4 69.7,37.4C69,37.4 66.8,35.8 66.8,34.4Z', '#7a4528', 1);
}
const lionTail = (ctx: Ctx, l: Look) => {
  tube(ctx, 'M29,53C20,54 15.6,59 18.4,66', 3, l.coat);
  shape(ctx, 'M18.4,64.4C22.4,63 25,66 23.8,69.6C22.8,72.6 19,73.2 16.8,71C15.2,69 16,65.4 18.4,64.4Z', l.dark, 2.2);
};
const LION: Look = {
  id: 'lion',
  body: 'M27,48.2C31,43.6 42,43 50.4,43.4C57,43.6 62.8,45.4 64.4,51C65.8,56.6 63.4,61.6 57.2,62.8C49,64.2 36,64.2 30,62.8C24,61.2 22.6,52.6 27,48.2Z',
  coat: '#efac42', dark: '#a8521e', light: '#fdeab8', paw: '#fdeab8', leg: 6.2, pivot: [29, 53], tail: lionTail,
  marks: (ctx, l) => oval(ctx, 45, 60.4, 11, 2.8, l.light),
  ear: (t, mood) => (mood === 'roar' ? Math.round(Math.sin(t * 40)) : Math.round(Math.sin(t * 2.6) * 2)),
  head: (ctx, l, mood, blink, ear) => lionHead(ctx, l, mood, blink, ear, true),
};
const LIONESS: Look = { ...LION, id: 'lionne', ear: undefined, coat: '#f2c46e', dark: '#b87a3c', leg: 5.6, head: (ctx, l, mood, blink) => lionHead(ctx, l, mood, blink, 0, false) };

/** Lionceau assis : grosse tête, petites taches, queue qui bat. */
function drawCub(ctx: Ctx, x: number, y: number, dir: number, mood: Mood, t: number) {
  const l = LIONESS;
  ctx.save();
  ctx.translate(x + (mood === 'ouch' ? Math.sin(t * 40) * 0.8 : 0), y);
  ctx.scale(dir * 1.18, 1.18);
  oval(ctx, 0, 11, 10, 3, 'rgba(74,44,26,0.28)');
  ctx.save();
  ctx.translate(-5, 8);
  ctx.rotate(Math.sin(t * 5) * 0.25);
  tube(ctx, 'M0,0C-6,1 -9,-3 -8,-8', 1.8, l.coat);
  oval(ctx, -8, -9, 2.5, 3, l.dark, 1.4);
  ctx.restore();
  stamp(ctx, 'lionceau', -11, -8, 22, 22, (g) => {
    shape(g, 'M-8,8C-9,0 -4,-6 1,-6C6,-6 8,0 7,8C5,12 -6,12 -8,8Z', l.coat, 2);
    oval(g, 1.6, 6, 3.6, 4.4, l.light);
    for (const px of [-2, 4]) oval(g, px, 10, 2.8, 2, l.light, 1.5);
  });
  ctx.translate(1, -7 + Math.sin(t * 2.4) * 0.5);
  ctx.rotate(Math.sin(t * 1.3) * 0.08);
  ctx.scale(0.66, 0.66);
  ctx.translate(-65, -33);
  drawHead(ctx, l, mood, t);
  ctx.restore();
}
export function drawCubs(ctx: Ctx, s: LionState) {
  const near = (a: { x: number; y: number }, r: number) => Math.hypot(a.x - 360, a.y - 320) < r;
  const fright = s.hyenas.some((h) => !h.scared && near(h, 74)) || (s.boss && near(s.boss, 84)) || (s.vulture && s.vulture.stunned <= 0 && near(s.vulture, 60));
  const joy = s.popups.some((p) => p.life > 0.5 && p.text.startsWith('+'));
  const mood: Mood = fright ? 'ouch' : joy ? 'happy' : 'open';
  drawCub(ctx, 344, 309 - (joy ? Math.abs(Math.sin(s.time * 10)) * 4 : 0), 1, mood, s.time);
  drawCub(ctx, 374, 312 - (joy ? Math.abs(Math.cos(s.time * 10)) * 4 : 0), -1, mood, s.time + 1.7);
}

/** Onde du rugissement : anneaux chauds et festonnés. */
export function drawRoar(ctx: Ctx, s: LionState) {
  if (s.roarAlpha <= 0) return;
  const big = s.megaroarTimer > 0;
  ctx.save();
  for (const [d, w, c, a] of [[0, big ? 10 : 7, big ? '#ff9d1f' : '#ffb52e', 0.95], [-20, 5, '#fffdf0', 0.95], [-38, 3, '#f5803a', 0.75]] as const) {
    const r = s.roarRadius + d;
    if (r < 12) continue;
    ctx.globalAlpha = s.roarAlpha * a;
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const q = (i / 72) * TAU;
      const rr = r + Math.sin(q * 18) * (2 + r * 0.012);
      ctx.lineTo(s.x + Math.cos(q) * rr, s.y + Math.sin(q) * rr);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLioness(ctx: Ctx, s: LionState, x: number, y: number) {
  const leap = Boolean(s.lionessAssist);
  drawBete(ctx, x, y + 18, LIONESS, { dir: facing('lionne', x), time: s.time, k: 0.62, go: true, pace: 10, mood: leap ? 'roar' : 'open', stretch: leap ? 1.12 : 1 });
}

export function drawKing(ctx: Ctx, s: LionState, level: number) {
  const dir = Math.abs(Math.cos(s.facingAngle)) > 0.2 ? (kingDir = Math.sign(Math.cos(s.facingAngle))) : kingDir;
  const go = Math.hypot(s.vx, s.vy) > 40;
  const roar = s.roarAlpha > 0.25;
  const joy = s.popups.some((p) => p.life > 0.45 && (p.text.startsWith('+')));
  if (go) {
    ctx.save();
    ctx.translate(s.x, s.y + 6);
    ctx.scale(dir, 1);
    drawSpeedStreaks(ctx, 0, 0, s.swiftStacks, true);
    ctx.restore();
  }
  const leap = s.pounceTimer > 0 ? Math.sin((s.pounceTimer / 0.25) * Math.PI) : 0;
  drawBete(ctx, s.x, s.y + 24 - leap * 7, LION, {
    dir, time: s.time, k: 0.84, go, pace: 11.5 + s.swiftStacks, mood: roar ? 'roar' : joy ? 'happy' : 'open',
    nod: roar ? -0.2 : 0, stretch: 1 + leap * 0.12 + (go ? Math.sin(s.time * 23) * 0.02 : 0), air: leap > 0.3 && go ? 0.6 : 0,
  });
  if (s.inGrass) {
    // tapi : les herbes passent devant lui
    const [, , , , , , h0, h1, h2] = time6(level);
    for (const [k, c] of [h0, h1, h2].entries()) {
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const q = hash(i + k * 20);
        const x = i * 6 - 33 + k * 2.4;
        blade(ctx, s.x + x, s.y + 34 - x * x * 0.008 + q * 4, 24 + q * 15 - k * 3, Math.sin(s.time * 3 + i) * 4 + (q - 0.5) * 10, k === 2 ? 1.8 : 3);
      }
      ctx.fillStyle = c;
      ctx.fill();
    }
  }
}
let kingDir = 1;

/** Esprit gardien : une petite flamme dorée au visage de lion. */
export function drawSpirit(ctx: Ctx, x: number, y: number, t: number) {
  halo(ctx, x, y, 26, 'rgba(255,214,90,0.75)', 'rgba(255,170,60,0)');
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) { const a = (i / 20) * TAU; const r = i % 2 ? 9 : 13 + Math.sin(t * 9 + i) * 1.2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.fillStyle = '#ff9d3c';
  ctx.fill();
  oval(ctx, 0, 0, 8.4, 8.4, '#ffe27a', 1.4, 0, '#c86a1e');
  eyes(ctx, [[-2.8, -0.8, 0.66], [2.8, -0.8, 0.66]], 'open', t);
  mouth(ctx, 0, 2.8, 3.6, 'open');
  ctx.restore();
}

// ---------- gazelles, hyènes, vautour ----------
export function drawGazelle(ctx: Ctx, g: LionState['gazelles'][number], time: number) {
  const dir = g.vx < 0 ? -1 : 1;
  const run = time * (g.alerted ? 15 : 8) + g.x * 0.01;
  const hop = Math.abs(Math.sin(run * 0.5)) * (g.alerted ? 9 : 3);
  oval(ctx, g.x, g.y + 18, 17 - hop * 0.5, 4.4, 'rgba(110,66,40,0.26)');
  ctx.save();
  ctx.translate(g.x, g.y + 17 - hop);
  ctx.scale(dir, 1);
  ctx.rotate(Math.cos(run * 0.5) * (g.alerted ? -0.1 : -0.03));
  const step = cycle(run);
  const legs = (back: boolean) => stamp(ctx, `gazelle pattes ${g.alerted}${back}${step}`, -25, -15, 50, 19, (c) => {
    for (const [lx, ph] of back ? [[-8, 0.7], [8, 3.6]] : [[-12, 0], [11, 2.9]]) {
      const f = Math.sin(step + ph) * (g.alerted ? 9 : 5);
      const up = Math.max(0, Math.cos(step + ph)) * (g.alerted ? 5 : 3);
      const bend = lx > 0 ? 2.2 + up * 0.5 : -3 - up * 0.4;
      limb(c, [lx, -11, lx + bend + f * 0.2, -6 - up * 0.3, lx + f, -up], 2.2, back ? '#b67d46' : '#d99a59');
      oval(c, lx + f + 0.6, 0.4 - up, 1.8, 1.4, '#4a2c1a');
    }
  });
  legs(true);
  stamp(ctx, 'gazelle', -24, -26, 42, 21, (c) => {
    shape(c, 'M-17,-19C-21,-20 -22,-16 -20,-13C-18,-12 -16,-14 -15,-16Z', '#5b3527', 1.6);
    shape(c, 'M-17,-15C-18,-23 -8,-24 1,-23C8,-23 13,-24 15,-19C16,-12 12,-8 3,-8C-6,-7 -15,-7 -17,-15Z', '#e0a566', 2.3);
    shape(c, 'M-14,-11C-8,-7.6 8,-7.6 13,-13C8,-14 -4,-12 -14,-11Z', '#fff6e4');
    shape(c, 'M-13,-13.4C-4,-14.6 5,-15 12,-16.4', null, 2.4, '#7c4a2a');
  });
  legs(false);
  const ear = g.alerted ? -2 : Math.round(Math.sin(time * 2 + g.x) * 2) / 2;
  const blink = blinks(time + g.x);
  stamp(ctx, `gazelle ${g.alerted}${blink}${ear}`, -4, -62, 44, 50, (c) => paintGazelleHead(c, g.alerted, blink, ear * 0.12));
  ctx.restore();
}
function paintGazelleHead(ctx: Ctx, alerted: boolean, blink: boolean, ear: number) {
  shape(ctx, 'M9,-19C11,-25 12,-30 14,-35L22,-32C20,-26 19,-20 15,-15Z', '#e0a566', 2.3);
  shape(ctx, 'M15,-16C18,-21 19,-26 20,-31L17,-30C15,-25 14,-20 13,-16Z', '#fff6e4');
  // cornes en lyre, puis la tête
  shape(ctx, 'M16,-43C13,-48 17,-52 13,-58M21,-43C20,-48 25,-52 22,-58', null, 4.4);
  shape(ctx, 'M16,-43C13,-48 17,-52 13,-58M21,-43C20,-48 25,-52 22,-58', null, 1.8, '#8a6a55');
  ctx.save();
  ctx.translate(13, -41);
  ctx.rotate(ear);
  shape(ctx, 'M1,2C-4,2 -11,-2 -13,-7C-7,-8 0,-6 3,-1Z', '#e0a566', 2);
  shape(ctx, 'M-1,0.4C-5,-1 -8,-3 -10,-5.6C-6,-5.6 -2,-4 0,-1Z', '#ffc4b0');
  ctx.restore();
  shape(ctx, 'M10,-37C10,-44 16,-47 21,-46C27,-45 29,-40 33,-36C35,-33 33,-30 29,-30C22,-28 10,-28 10,-37Z', '#e6ae70', 2.3);
  shape(ctx, 'M24,-36C28,-38 32,-37 33.4,-34.6C34,-32 32,-30.4 29,-30.4C26,-30 22,-33 24,-36Z', '#fff6e4');
  cheeks(ctx, [[15.4, -33.6, 0.8]]);
  eyes(ctx, [[17.6, -38, alerted ? 1.1 : 0.92], [25, -38.4, alerted ? 0.95 : 0.8]], 'open', blink);
  oval(ctx, 32, -35, 1.7, 1.3, '#4a2c1a');
  if (alerted) shape(ctx, 'M37,-52V-46M37,-42.6V-42', null, 3, '#e5484d');
}

const hyenaHead = (crown: boolean) => (ctx: Ctx, l: Look, mood: Mood, blink: boolean) => {
  shape(ctx, 'M50,38C45,33 45,25 49.6,20L49,25L53.4,17L53.4,22L58.6,14.6Z', l.dark, 2.2);
  for (const [x, y, r] of [[54, 18.4, 5.8], [73.4, 17, 5.4]]) { oval(ctx, x, y, r, r * 1.05, l.coat, 2.3); oval(ctx, x + 0.3, y + 0.6, r * 0.55, r * 0.6, l.dark); }
  const HEAD = 'M50.8,31.6C50.6,23.4 56.6,18 64.2,18C71.6,18 77,22.6 77.6,29C82,29.4 86,32 86,36.4C86,41 81.8,43.8 76.6,43.6C73,45.2 68.8,45.8 64.8,45.6C56.8,45.2 51,39.8 50.8,31.6Z';
  shape(ctx, HEAD, l.coat);
  shape(ctx, 'M68,40C68,33.6 72.4,29.6 77.6,29C82,29.4 86,32 86,36.4C86,41 81.8,43.8 76.6,43.6C72.6,45.4 68,44.8 68,40Z', l.light);
  shape(ctx, 'M61.6,18.4L64,25L66.6,18.4Z', l.dark);
  shape(ctx, HEAD, null, 2.4);
  for (const [x, y] of [[55.4, 38], [59, 41.4], [55, 33.4]]) oval(ctx, x, y, 1.4, 1.2, l.dark);
  cheeks(ctx, [[60.4, 37.4, 0.9]]);
  eyes(ctx, [[61.4, 30.4, 0.98], [72, 29.8, 0.9]], mood, blink);
  shape(ctx, 'M80,32.4C80,30.2 86.4,30 86.8,32.2C87,34.6 84.8,36 83.4,36C81.8,36 80,34.6 80,32.4Z', '#3a2a2e', 1);
  // sourire en coin et petite dent
  if (mood === 'ouch') oval(ctx, 78, 41, 2.6, 2, '#8c3b30', 1.4);
  else { shape(ctx, 'M71.6,38.8C74.6,41.8 79.6,41.8 83,38.8', null, 1.7); shape(ctx, 'M74.6,40.4L76,43L77.4,41Z', '#fff', 1.1); }
  if (crown) {
    shape(ctx, 'M54.6,18.4L53.4,6.4L59.6,11.4L64.4,3.6L69,11.2L75.4,6L74,18.2C68,20.4 60.6,20.6 54.6,18.4Z', '#ffcb3c', 2.4);
    oval(ctx, 64.4, 14, 2, 2.2, '#e5484d', 1);
  }
};
const HYENA: Look = {
  id: 'hyène',
  body: 'M27,53C30,48 39,46.4 47,43.6C55,41 63,43.6 64.4,50.4C65.6,56.6 63,61.6 57,62.8C49,64.2 37,64.2 31,63C25,61.6 24,57 27,53Z',
  coat: '#b3a7a6', dark: '#5c4a50', light: '#ece2da', paw: '#5c4a50', leg: 5, pivot: [28, 53], wag: 0.2,
  tail: (ctx, l) => shape(ctx, 'M30,52C24,50 17,52 15,60L18.6,59L18.4,64L22.6,60.4L25,63C26,59 28,57 31,56.6Z', l.dark, 2.2),
  marks: (ctx, l) => {
    shape(ctx, 'M29,51L30.6,45.6L34.6,48.4L36.6,43L41,46L43.6,40.4L47.4,44L51,38.6L55,42.6C50,48 38,50 29,51Z', l.dark, 2);
    oval(ctx, 45, 60.8, 10, 2.4, l.light);
    for (const [x, y, r] of [[34, 55, 1.9], [40, 52.4, 2.2], [46, 56, 2], [51, 51.4, 2], [31, 59, 1.5], [54, 57.4, 1.6]]) oval(ctx, x, y, r, r * 0.86, l.dark);
  },
  head: hyenaHead(false),
};
const ALPHA: Look = { ...HYENA, id: 'alpha', coat: '#a5867c', dark: '#4b3238', light: '#ecd8c6', leg: 5.8, head: hyenaHead(true) };

export function drawHyena(ctx: Ctx, h: LionState['hyenas'][number], time: number) {
  const dir = h.scared ? (h.vx < 0 ? -1 : 1) : h.x > 360 ? -1 : 1;
  drawBete(ctx, h.x, h.y + 18, HYENA, { dir, time, k: 0.66, go: true, pace: h.scared ? 19 : 9, mood: h.scared ? 'ouch' : 'cross', nod: h.scared ? -0.1 : 0.12, stretch: h.scared ? 1.08 : 1, phase: h.speed });
  if (h.scared) for (const i of [0, 1, 2]) { // gouttes de peur
    const q = (time * 2.6 + i / 3) % 1;
    ctx.globalAlpha = 1 - q;
    oval(ctx, h.x + dir * (4 - q * 22), h.y - 26 - Math.sin(q * 3) * 12 + i * 3, 2, 3, '#8fd6f5', 1.2);
    ctx.globalAlpha = 1;
  }
}
export function drawAlpha(ctx: Ctx, b: NonNullable<LionState['boss']>, time: number) {
  const dizzyNow = b.stunned > 0;
  ctx.save();
  if (b.invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.6;
  drawBete(ctx, b.x, b.y + 27, ALPHA, { dir: b.x > 360 ? -1 : 1, time, k: 1.02, go: !dizzyNow, pace: 9, mood: dizzyNow ? 'ouch' : 'cross', nod: dizzyNow ? 0.16 : 0.06 });
  ctx.restore();
  if (dizzyNow) dizzy(ctx, b.x + (b.x > 360 ? -20 : 20), b.y - 46, 22, time);
}

/** Vautour au col de plumes ; son ombre au sol annonce où il passe. */
export function drawVulture(ctx: Ctx, v: NonNullable<LionState['vulture']>, time: number) {
  const k = 0.85 + Math.sin(v.swoopPhase) * 0.25;
  oval(ctx, v.x, v.y + 38, 22 * k, 7 * k, 'rgba(90,50,40,0.3)');
  const flap = Math.sin(time * 7);
  ctx.save();
  ctx.translate(v.x, v.y - flap * 3);
  ctx.scale(v.vx < 0 ? -1 : 1, 1);
  const wing = (far: boolean) => {
    ctx.save();
    ctx.translate(far ? 5 : -5, -3);
    ctx.scale(far ? 1 : -1, 1);
    ctx.rotate(-0.16 - flap * 0.5);
    shape(ctx, 'M-4,4C2,-10 18,-16 36,-13L33,-8L38,-6L32,-2L35,2L27,3L28,8L19,7L17,11C8,12 0,10 -4,4Z', far ? '#6b4a4c' : '#7d585a', 2.4);
    shape(ctx, 'M4,-1C12,-8 20,-10 29,-9M7,4C14,0 20,-2 26,-2', null, 2, '#a57f7c');
    ctx.restore();
  };
  wing(true);
  shape(ctx, 'M-19,5L-30,3L-27,8L-31,11L-25,12L-26,17L-15,12Z', '#6b4a4c', 2.2);
  for (const x of [-3, 4]) shape(ctx, `M${x},12V17M${x - 2.6},19L${x},16L${x + 2.6},19`, null, 2, '#e0a03c');
  shape(ctx, 'M-19,3C-19,-7 -8,-11 3,-9C13,-7 15,3 9,10C1,16 -17,15 -19,3Z', '#7d585a', 2.4);
  wing(false);
  // cou, collerette et tête rose
  shape(ctx, 'M8,-3L15,-14', null, 9.6);
  shape(ctx, 'M8,-3L15,-14', null, 5.4, '#f3a9a4');
  shape(ctx, 'M1,-6C0,-11 5,-12 7,-10C9,-13 14,-11 14,-8C18,-6 17,-1 13,0C11,4 6,4 5,1C1,1 -1,-3 1,-6Z', '#fff3e0', 2.2);
  shape(ctx, 'M8,-19C8,-26 14,-29 19,-28C25,-27 27,-22 26,-18C24,-13 19,-12 15,-13C11,-13 8,-15 8,-19Z', '#f6b5ae', 2.4);
  shape(ctx, 'M12,-28L11,-33M15,-29L16,-34', null, 2);
  shape(ctx, 'M24,-22C30,-23 34,-19 32,-12C30,-13 28,-15 23,-15.6Z', '#f2b63f', 2.2);
  cheeks(ctx, [[13.6, -16.4, 0.8]]);
  eyes(ctx, [[15, -21, 0.9], [22.4, -21.4, 0.76]], 'cross', time);
  ctx.restore();
}
