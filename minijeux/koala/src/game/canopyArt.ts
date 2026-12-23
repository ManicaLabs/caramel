// Le dessin de la forêt des koalas : décor peint une fois par saison, puis ce qui bouge à chaque image.
import { forget, hash, INK, layer, limb, oval, shape, stamp, vertical } from '../games/decor/pinceaux';
import type { ClimateState, FamilyState, SeasonId } from './simulation';
import { FLOOR_Y, WORLD_HEIGHT, WORLD_WIDTH, type Branch, type CanopyWorld, type LeafNode, type Trunk } from './world';

type Ctx = CanvasRenderingContext2D;
/** Partie du monde montrée à l'écran. */
export interface Seen { x: number; y: number; w: number; h: number }
const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Le décor peint dépasse le monde en haut (cimes) et en bas (sol sous les commandes). */
export const ART_TOP = -110;
export const ART_BOTTOM = WORLD_HEIGHT + 90;

interface Look {
  sky: string[];
  hills: [string, string, string];
  /** ombre, moyen, clair, contour */
  leaf: [string, string, string, string];
  ground: [string, string, string];
  blooms: string[];
}
const LOOKS: Record<SeasonId, Look> = {
  spring: {
    sky: ['#7fcdf0', '#c4ebf2', '#fdf3d2'], hills: ['#bfe3d0', '#9ed3b0', '#79bd8f'],
    leaf: ['#4f9f68', '#74bf78', '#a9dc86', '#3b7d52'], ground: ['#a3dc78', '#68b35c', '#3f8250'], blooms: ['#ff9ec2', '#fff2a8', '#ffffff', '#c9a7f5'],
  },
  summer: {
    sky: ['#56bdf0', '#a9e1f7', '#fff0b8'], hills: ['#c3e4b6', '#a0d08f', '#7cb873'],
    leaf: ['#4a9455', '#6fb35c', '#b0d56b', '#38713f'], ground: ['#bfdc6a', '#83b04c', '#53823f'], blooms: ['#ffd54a', '#ff8f6b', '#ffffff', '#ff9ec2'],
  },
  autumn: {
    sky: ['#8fbfe0', '#f3d9b8', '#ffe3a8'], hills: ['#ecd0a4', '#dcb07a', '#c08f60'],
    leaf: ['#c47a3c', '#e39d49', '#f8cf6c', '#8f5526'], ground: ['#dcb65e', '#b18542', '#7d5c33'], blooms: ['#ff8f4a', '#ffd54a', '#c9563f', '#fff2d0'],
  },
  winter: {
    sky: ['#86b4d8', '#c5deee', '#f4f7fa'], hills: ['#d4e4ec', '#b7d0dc', '#97b8c8'],
    leaf: ['#558d84', '#7cb3a5', '#c2e2d8', '#3f6c68'], ground: ['#edf6f9', '#b8d3dc', '#7fa3b2'], blooms: ['#ffffff', '#cfe6ff', '#e9dcff', '#ffffff'],
  },
};

/** 0 en plein jour, 1 au cœur de la nuit. */
export const nightOf = (dayTime: number) => Math.max(0, Math.sin((dayTime - 0.68) * TAU));

// ---------- ciel ----------
const near = (t: number, at: number, spread: number) => Math.max(0, 1 - Math.abs(t - at) / spread);

function drawCloud(ctx: Ctx, x: number, y: number, k: number, alpha: number) {
  ctx.globalAlpha = Math.max(0, alpha);
  stamp(ctx, 'k-nuage', 90, x, y, 0, k, k, (c) => {
    shape(c, 'M-70,20C-92,20 -92,-8 -66,-8C-62,-32 -28,-36 -16,-20C-2,-44 40,-38 42,-12C70,-16 82,20 54,20Z', '#ffffff');
    shape(c, 'M-74,18C-60,8 -30,14 -10,8C10,16 40,6 62,16C60,19 58,20 54,20L-70,20Z', 'rgba(140,175,205,0.28)');
  });
  ctx.globalAlpha = 1;
}

let air: HTMLCanvasElement | null = null;
export function drawSky(ctx: Ctx, climate: ClimateState, seen: Seen, time: number) {
  const look = LOOKS[climate.season];
  const t = climate.dayTime;
  const night = nightOf(t);
  const { x, y, w, h } = seen;
  // tous ces voiles sont des dégradés verticaux : on les mêle dans une bande étroite, étirée une seule fois, sans lissage
  const tall = ctx.canvas.height;
  if (!air) { air = document.createElement('canvas'); air.width = 2; }
  if (air.height !== tall) air.height = tall;
  const g = air.getContext('2d', { alpha: false })!;
  g.setTransform(1, 0, 0, tall / h, 0, (-y * tall) / h);
  const wash = (fill: string | CanvasGradient, a = 1) => { g.globalAlpha = a; g.fillStyle = fill; g.fillRect(0, y, 2, h); };
  wash(vertical(g, Math.min(y, 0), FLOOR_Y - 90, look.sky));
  const veil = climate.weather === 'storm' ? 'rgba(92,108,138,0.42)' : climate.weather === 'rain' ? 'rgba(120,146,170,0.32)' : climate.weather === 'heatwave' ? 'rgba(255,150,70,0.24)' : null;
  if (veil) wash(veil);
  const dusk = Math.max(near(t, 0.67, 0.12), near(t, 0.15, 0.1));
  if (dusk > 0) wash(vertical(g, 60, FLOOR_Y - 60, ['rgba(255,170,120,0)', 'rgba(255,146,104,0.75)']), dusk);
  if (night > 0.02) wash(vertical(g, y, FLOOR_Y, ['#182455', '#3d3f86', '#7a6aa8']), Math.min(1, night * 1.25));
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(air, x, y, w, h);
  ctx.imageSmoothingEnabled = true;
  if (night > 0.02) {
    for (let i = 0; i < 46; i++) {
      const sx = hash(i) * WORLD_WIDTH;
      if (sx < x || sx > x + w) continue;
      ctx.globalAlpha = night * (0.45 + 0.45 * Math.sin(time * (1 + hash(i + 7)) + i));
      const r = 1 + hash(i + 40) * 1.5;
      oval(ctx, sx, ART_TOP + hash(i + 90) * 480, r, r, '#fffbe2');
    }
    ctx.globalAlpha = 1;
  }
  // le soleil, puis la lune, d'un bord à l'autre de la partie visible
  const disc = (u: number, moon: boolean) => {
    const cx = x + w * (0.1 + 0.8 * u);
    const cy = 250 - Math.sin(u * Math.PI) * 170;
    const halo = ctx.createRadialGradient(cx, cy, 20, cx, cy, 150);
    halo.addColorStop(0, moon ? 'rgba(220,226,255,0.55)' : 'rgba(255,240,170,0.85)');
    halo.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 150, cy - 150, 300, 300);
    if (moon) {
      oval(ctx, cx, cy, 28, 28, '#fffbe6');
      for (const [dx, dy, r] of [[-9, -6, 6], [8, 6, 4.5], [-3, 11, 3.5]]) oval(ctx, cx + dx, cy + dy, r, r, '#ece3c4');
    } else oval(ctx, cx, cy, 33, 33, climate.weather === 'heatwave' ? '#ffd76b' : '#fff6c4');
  };
  if (t > 0.06 && t < 0.74) disc((t - 0.06) / 0.68, false);
  if (t > 0.72 || t < 0.1) disc(((t + 0.28) % 1) / 0.38, true);
  const grey = climate.weather === 'storm' || climate.weather === 'rain';
  for (let i = 0; i < 6; i++) {
    const drift = time * (4 + hash(i) * 5) * (climate.weather === 'storm' ? 4 : 1);
    const cx = ((hash(i + 3) * 1700 + drift) % 1700) - 130;
    if (cx > x - 140 && cx < x + w + 140) drawCloud(ctx, cx, 20 + hash(i + 11) * 330, 0.7 + hash(i + 5) * 0.8, (grey ? 0.62 : 0.85) - night * 0.5);
  }
}

// ---------- décor peint une fois ----------
/** Feuille d'eucalyptus : longue, en faucille. */
const SICKLE = 'M0,0C6,-7 22,-10 40,-2C28,2 10,7 0,0Z';
function sickle(ctx: Ctx, x: number, y: number, len: number, rot: number, fill: string, line = 0, ink = INK) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(len / 40, len / 40);
  shape(ctx, SICKLE, fill, line * (40 / len), ink);
  ctx.restore();
}

/** Rameau qui pend : une tige courbe et ses feuilles alternées. */
function spray(ctx: Ctx, x: number, y: number, len: number, seed: number, leaf: Look['leaf']) {
  const bend = (hash(seed) - 0.5) * 26;
  ctx.strokeStyle = leaf[3];
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + bend * 0.2, y + len * 0.6, x + bend, y + len);
  ctx.stroke();
  const n = Math.max(3, Math.round(len / 9));
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    const side = i % 2 ? 1 : -1;
    sickle(ctx, x + bend * u * u, y + len * u, 17 + hash(seed + i) * 6, side > 0 ? 0.75 : Math.PI - 0.75, leaf[1 + (i % 2)], 1.2, leaf[3]);
  }
}

/** Boule de feuillage cernée, avec quelques feuilles qui dépassent. */
function bush(ctx: Ctx, x: number, y: number, r: number, seed: number, leaf: Look['leaf'], soft = false) {
  const puffs = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * TAU + hash(seed + i);
    const d = i === 0 ? 0 : r * 0.62;
    return [x + Math.cos(a) * d * 1.35, y + Math.sin(a) * d * 0.62, r * (0.5 + hash(seed + i * 3) * 0.2)];
  });
  if (!soft) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + hash(seed + i * 7) * 0.5;
      sickle(ctx, x + Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 0.72, 18 + hash(seed + i) * 9, a, leaf[1], 1.4, leaf[3]);
    }
    for (const [px, py, pr] of puffs) oval(ctx, px, py, pr + 2.4, pr + 2.4, leaf[3]);
  }
  for (const [px, py, pr] of puffs) oval(ctx, px, py, pr, pr, leaf[0]);
  for (const [px, py, pr] of puffs) oval(ctx, px - pr * 0.1, py - pr * 0.2, pr * 0.82, pr * 0.76, leaf[1]);
  ctx.save();
  ctx.globalAlpha *= 0.72;
  for (const [px, py, pr] of puffs) if (py < y + r * 0.2) oval(ctx, px - pr * 0.2, py - pr * 0.46, pr * 0.42, pr * 0.24, leaf[2], 0, -0.2);
  ctx.restore();
}

function ridge(ctx: Ctx, y: number, seed: number, color: string, mist: string, trees: number) {
  const at = (x: number) => y - Math.sin(x * 0.0046 + seed) * 34 - Math.sin(x * 0.0113 + seed * 2) * 13;
  ctx.fillStyle = vertical(ctx, y - 90, y + 210, [color, mist]);
  for (let i = 0; i < trees; i++) {
    const x = (i + 0.2 + hash(seed * 9 + i) * 0.6) * (WORLD_WIDTH / trees);
    const k = 0.7 + hash(seed + i * 5) * 0.6;
    const g = at(x);
    ctx.fillRect(x - 2.5 * k, g - 58 * k, 5 * k, 64 * k);
    for (const [dx, dy, rx, ry] of [[0, -74, 30, 17], [-20, -60, 20, 12], [21, -62, 22, 13], [4, -88, 18, 12]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * k, g + dy * k, rx * k, ry * k, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.beginPath();
  ctx.moveTo(0, ART_BOTTOM);
  for (let x = 0; x <= WORLD_WIDTH; x += 24) ctx.lineTo(x, at(x));
  ctx.lineTo(WORLD_WIDTH, ART_BOTTOM);
  ctx.fill();
}

/** Contour du tronc, ouvert en bas : il sort de l'herbe. */
function trunkPath(t: Trunk): string {
  const h = t.width / 2;
  const mid = (t.topY + t.bottomY) / 2;
  const { x, topY: a, bottomY: b } = t;
  return `M${x - h * 2.3},${b + 12}C${x - h * 1.3},${b - 6} ${x - h * 1.05},${b - 46} ${x - h},${b - 120}C${x - h * 0.9},${mid} ${x - h * 0.86},${a + 90} ${x - h * 0.62},${a - 12}`
    + `L${x + h * 0.62},${a - 12}C${x + h * 0.86},${a + 90} ${x + h * 0.9},${mid} ${x + h},${b - 120}C${x + h * 1.05},${b - 46} ${x + h * 1.3},${b - 6} ${x + h * 2.3},${b + 12}`;
}

/** Eucalyptus : tronc pâle et lisse, écorce qui pèle en plaques pastel. */
function paintTrunk(ctx: Ctx, t: Trunk, seed: number, look: Look, snow: boolean) {
  const h = t.width / 2;
  const d = trunkPath(t);
  const bark = ctx.createLinearGradient(t.x - h, 0, t.x + h, 0);
  for (const [i, c] of ['#d9c3a4', '#fbf2e2', '#efdcc0', '#c6a684'].entries()) bark.addColorStop([0, 0.3, 0.6, 1][i], c);
  shape(ctx, d, bark, 3);
  ctx.save();
  ctx.clip(new Path2D(d));
  const tints = snow ? ['#b9c4c4', '#dfe6e4', '#a8b4b6', '#cdbfae'] : ['#d8a98a', '#c2cda9', '#fffaf0', '#a9b998', '#e6bf9b'];
  for (let y = t.topY, i = 0; y < t.bottomY + 10; y += 21, i++) {
    const s = seed * 31 + i;
    const px = t.x + (hash(s) - 0.5) * t.width * 1.1;
    ctx.globalAlpha = 0.55 + hash(s + 3) * 0.3;
    ctx.fillStyle = tints[Math.floor(hash(s + 9) * tints.length)];
    ctx.beginPath();
    ctx.ellipse(px, y + hash(s + 1) * 20, 4 + hash(s + 2) * 8, 13 + hash(s + 4) * 24, (hash(s + 5) - 0.5) * 0.3, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // écorce qui se décolle
  ctx.strokeStyle = 'rgba(134,96,66,0.6)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let y = t.topY + 34, i = 0; y < t.bottomY - 20; y += 62, i++) {
    const sx = t.x + (hash(seed + i * 3) - 0.5) * t.width * 0.6;
    ctx.moveTo(sx, y);
    ctx.quadraticCurveTo(sx + 5, y + 12, sx - 2, y + 27);
    ctx.quadraticCurveTo(sx - 6, y + 30, sx - 7, y + 23);
  }
  ctx.stroke();
  // ombre de l'autre côté du soleil
  const shade = ctx.createLinearGradient(t.x + h * 0.1, 0, t.x + h, 0);
  shade.addColorStop(0, 'rgba(92,60,48,0)');
  shade.addColorStop(1, 'rgba(92,60,48,0.34)');
  ctx.fillStyle = shade;
  ctx.fillRect(t.x, t.topY - 20, h * 2.4, t.bottomY);
  ctx.restore();
  shape(ctx, d, null, 3);
  for (let i = 0; i < 9; i++) tuft(ctx, t.x + (i - 4) * h * 0.6, t.bottomY + 12 + hash(seed + i) * 5, 1.25, i % 2 ? look.ground[2] : look.leaf[0]);
}

function tuft(ctx: Ctx, x: number, y: number, k: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const a of [-7, -2, 3, 8]) { ctx.moveTo(x + a * 0.4, y + 2); ctx.quadraticCurveTo(x + a * 0.6, y - 7 * k, x + a * 1.3 * k, y - (13 - Math.abs(a) * 0.5) * k); }
  ctx.stroke();
}

function paintBranch(ctx: Ctx, b: Branch, seed: number, look: Look, snow: boolean) {
  const h = b.thickness;
  const mid = (b.x1 + b.x2) / 2;
  const d = `M${b.x1},${b.y}Q${mid},${b.y - 3} ${b.x2},${b.y + 0.5}C${b.x2 + 11},${b.y + 2} ${b.x2 + 11},${b.y + h * 0.72} ${b.x2},${b.y + h * 0.76}Q${mid},${b.y + h * 1.12} ${b.x1},${b.y + h * 0.8}C${b.x1 - 11},${b.y + h * 0.76} ${b.x1 - 11},${b.y + 1} ${b.x1},${b.y}Z`;
  // ombre sous la branche
  ctx.save();
  ctx.translate(0, 7);
  shape(ctx, d, 'rgba(52,40,50,0.2)');
  ctx.restore();
  shape(ctx, d, vertical(ctx, b.y, b.y + h, ['#d9ae7e', '#b58457', '#83583a']), 2.8);
  ctx.strokeStyle = 'rgba(94,60,38,0.55)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  for (let x = b.x1 + 22, i = 0; x < b.x2 - 50; x += 58, i++) {
    const y = b.y + h * (0.4 + hash(seed + i) * 0.3);
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14, y + 3, x + 24 + hash(seed + i * 2) * 14, y - 0.5);
  }
  ctx.stroke();
  // bord éclairé, mousse (ou neige)
  ctx.strokeStyle = 'rgba(255,238,205,0.85)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(b.x1 + 4, b.y + 2.6);
  ctx.quadraticCurveTo(mid, b.y - 0.4, b.x2 - 4, b.y + 3);
  ctx.stroke();
  for (let i = 0; i < Math.round((b.x2 - b.x1) / 85); i++) {
    const x = b.x1 + 26 + hash(seed + i * 13) * (b.x2 - b.x1 - 60);
    const w = 13 + hash(seed + i) * 15;
    shape(ctx, `M${x - w},${b.y + 1}Q${x},${b.y - 7} ${x + w},${b.y + 1}Q${x + w * 0.7},${b.y + 8} ${x + w * 0.35},${b.y + 5}Q${x},${b.y + 12} ${x - w * 0.4},${b.y + 5}Q${x - w * 0.8},${b.y + 8} ${x - w},${b.y + 1}Z`,
      snow ? '#f7fcff' : look.leaf[2], 1.6, snow ? '#8fb0c0' : look.leaf[3]);
  }
}

function paintGround(ctx: Ctx, look: Look, snow: boolean) {
  const top = (x: number) => FLOOR_Y + Math.sin(x * 0.021) * 2.5 + Math.sin(x * 0.007 + 2) * 2;
  ctx.fillStyle = vertical(ctx, FLOOR_Y, ART_BOTTOM, look.ground);
  ctx.beginPath();
  ctx.moveTo(-10, ART_BOTTOM);
  for (let x = -10; x <= WORLD_WIDTH + 10; x += 12) ctx.lineTo(x, top(x));
  ctx.lineTo(WORLD_WIDTH + 10, ART_BOTTOM);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  for (let i = 0; i < 26; i++) oval(ctx, hash(i + 300) * WORLD_WIDTH, FLOOR_Y + 22 + hash(i + 340) * 90, 16 + hash(i) * 34, 4 + hash(i + 1) * 5, i % 2 ? 'rgba(255,255,255,0.14)' : 'rgba(30,60,50,0.12)');
  // touffes, fougères, fleurs, champignons
  for (let i = 0; i < 70; i++) {
    const x = hash(i + 400) * WORLD_WIDTH;
    const y = top(x) + (i % 3 ? hash(i + 420) * 84 : 1);
    const k = 0.8 + hash(i + 440) * 0.5;
    tuft(ctx, x, y, k, snow ? '#9dbcc8' : i % 3 ? look.ground[2] : look.leaf[0]);
  }
  for (let i = 0; i < 30; i++) {
    const x = hash(i + 500) * WORLD_WIDTH;
    const y = top(x) + 8 + hash(i + 520) * 78;
    const c = look.blooms[i % look.blooms.length];
    for (let j = 0; j < 5; j++) oval(ctx, x + Math.cos((j / 5) * TAU) * 3.6, y + Math.sin((j / 5) * TAU) * 3.6, 3, 3, c, 0.9, 0, 'rgba(74,44,26,0.55)');
    oval(ctx, x, y, 2.4, 2.4, c === '#fff2a8' ? '#f59e42' : '#ffcf3f');
  }
  if (!snow) for (const [x, k] of [[312, 1], [336, 0.7], [742, 0.9], [1082, 1.05], [1108, 0.72]]) {
    ctx.save();
    ctx.translate(x, top(x) + 4);
    ctx.scale(k, k);
    shape(ctx, 'M-5,0C-6,-8 -4,-14 0,-14C4,-14 6,-8 5,0Z', '#fff3df', 2);
    shape(ctx, 'M-14,-12C-13,-26 13,-26 14,-12C8,-9 -8,-9 -14,-12Z', '#ec6a5e', 2.2);
    for (const [dx, dy, r] of [[-6, -17, 2.4], [2, -20, 2.6], [8, -15, 2]]) oval(ctx, dx, dy, r, r, '#fff6ea');
    ctx.restore();
  }
  for (const [x, k] of [[60, 1.1], [410, 0.9], [610, 1.15], [830, 1], [1180, 1.2], [1376, 0.95]]) {
    for (const a of [-1.15, -0.7, -0.25, 0.25, 0.7, 1.15]) {
      const len = 44 * k * (1 - Math.abs(a) * 0.16);
      ctx.strokeStyle = look.leaf[3];
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const ex = x + Math.sin(a) * len, ey = top(x) - Math.cos(a) * len * 0.8;
      ctx.moveTo(x, top(x) + 4);
      ctx.quadraticCurveTo(x + Math.sin(a) * len * 0.3, top(x) - len * 0.7, ex, ey);
      ctx.stroke();
      for (let u = 0.25; u < 1; u += 0.16) {
        const px = x + Math.sin(a) * len * (0.6 * u + 0.4 * u * u), py = top(x) + 4 - (1.4 * u - 0.6 * u * u) * len * (0.7 + 0.3 * Math.cos(a));
        for (const s of [-1, 1]) sickle(ctx, px, py, 13 * k * (1.15 - u * 0.6), a - Math.PI / 2 + s * 0.95, snow ? look.leaf[2] : look.leaf[1], 0.8, look.leaf[3]);
      }
    }
  }
}

let shown: SeasonId | null = null;
/** Collines, arbres, branches et sol de la saison ; tout le reste est transparent. Se pose en (0, ART_TOP). */
/** Le décor de la saison, peint une fois à l'échelle de l'écran ; une seule saison en mémoire. */
export function drawForest(ctx: Ctx, season: SeasonId, world: CanopyWorld) {
  if (shown !== season) forget('foret');
  shown = season;
  layer(ctx, 'foret', WORLD_WIDTH, ART_BOTTOM - ART_TOP, 0, ART_TOP, (c) => { c.translate(0, -ART_TOP); paintForest(c, season, world); });
}
function paintForest(ctx: Ctx, season: SeasonId, world: CanopyWorld) {
  const look = LOOKS[season];
  const snow = season === 'winter';
  const [far, mid, close] = look.hills;
  ridge(ctx, 470, 1.3, far, look.sky[2], 13);
  ridge(ctx, 556, 3.1, mid, look.sky[2], 10);
  ridge(ctx, 642, 5.2, close, look.sky[2], 8);
  // troncs lointains, pris dans la brume
  for (const [i, x] of [70, 352, 700, 1100, 1352].entries()) {
    ctx.fillStyle = vertical(ctx, ART_TOP, FLOOR_Y, [far, mid, close]);
    ctx.beginPath();
    ctx.moveTo(x - 18, FLOOR_Y + 6);
    ctx.quadraticCurveTo(x - 6, 430, x - 6, ART_TOP);
    ctx.lineTo(x + 9, ART_TOP);
    ctx.quadraticCurveTo(x + 11, 430, x + 21, FLOOR_Y + 6);
    ctx.fill();
    for (const [dx, dy, r] of [[-30, 10, 50], [42, 34, 44], [6, -34, 60]]) bush(ctx, x + dx, dy + hash(i) * 60, r, i * 11 + dx, [mid, far, look.sky[1], far], true);
  }
  paintGround(ctx, look, snow);
  // cimes, puis troncs
  for (const [i, t] of world.trunks.entries()) {
    for (const [dx, dy, r] of [[-52, -14, 46], [54, -18, 48], [0, -44, 58]]) bush(ctx, t.x + dx, t.topY + dy, r, i * 40 + dx, look.leaf);
    paintTrunk(ctx, t, i + 1, look, snow);
  }
  for (const [i, b] of world.branches.entries()) {
    const span = b.x2 - b.x1;
    const n = Math.max(3, Math.round(span / 92));
    for (let j = 0; j <= n; j++) bush(ctx, b.x1 + (span * j) / n, b.y - 15 - (j % 2) * 12, 31 + hash(i * 7 + j) * 9, i * 50 + j, look.leaf);
    for (let x = b.x1 + 34, j = 0; x < b.x2 - 20; x += 88, j++) spray(ctx, x + hash(i + j * 3) * 26, b.y + b.thickness * 0.8, 26 + hash(i * 3 + j) * 22, i * 9 + j, look.leaf);
    paintBranch(ctx, b, i * 17, look, snow);
  }
}

/** Rayons du jour ; la nuit bleuit le décor (pas les personnages) et les lucioles sortent. */
export function drawLight(ctx: Ctx, climate: ClimateState, seen: Seen, time: number) {
  const night = nightOf(climate.dayTime);
  if (night < 0.02) {
    if (climate.weather === 'rain' || climate.weather === 'storm') return;
    ctx.fillStyle = '#fff6cf';
    for (const [i, w] of [70, 120, 60, 140].entries()) {
      const x = seen.x + seen.w * (0.2 + i * 0.27) + Math.sin(time * 0.12 + i) * 30;
      ctx.globalAlpha = 0.1 + Math.sin(time * 0.5 + i * 1.7) * 0.03;
      ctx.beginPath();
      ctx.moveTo(x, seen.y); ctx.lineTo(x + w * 0.5, seen.y); ctx.lineTo(x + w - seen.h * 0.3, seen.y + seen.h); ctx.lineTo(x - seen.h * 0.3 - w * 0.4, seen.y + seen.h);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return;
  }
  ctx.fillStyle = `rgba(34,36,92,${(night * 0.46).toFixed(3)})`;
  ctx.fillRect(seen.x, seen.y, seen.w, seen.h);
  for (let i = 0; i < 26; i++) {
    const x = hash(i + 60) * WORLD_WIDTH + Math.sin(time * 0.6 + i) * 34;
    const y = 210 + hash(i + 70) * 540 + Math.cos(time * 0.8 + i * 2) * 22;
    const on = night * Math.max(0, Math.sin(time * 1.6 + i * 1.3));
    if (on < 0.05 || x < seen.x || x > seen.x + seen.w) continue;
    ctx.globalAlpha = on * 0.35;
    oval(ctx, x, y, 11, 11, '#ffee9a');
    ctx.globalAlpha = on;
    oval(ctx, x, y, 3, 3, '#fffbd0');
  }
  ctx.globalAlpha = 1;
}

function lantern(ctx: Ctx, x: number, y: number, night: number, time: number) {
  if (night > 0.05) {
    const r = 74 + Math.sin(time * 3) * 3;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, `rgba(255,214,120,${(0.75 * night).toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 20); ctx.lineTo(x, y - 10); ctx.stroke();
  shape(ctx, `M${x - 7},${y - 9}H${x + 7}L${x + 8.5},${y + 8}H${x - 8.5}Z`, night > 0.05 ? '#ffe58a' : '#fff4cf', 2.2);
  shape(ctx, `M${x - 9},${y - 9}Q${x},${y - 16} ${x + 9},${y - 9}Z`, '#c9563f', 2);
}

/** Petite pancarte de bois. */
function sign(ctx: Ctx, x: number, y: number, text: string) {
  ctx.font = '600 15px Fredoka, sans-serif';
  const w = ctx.measureText(text).width / 2 + 11;
  ctx.beginPath();
  ctx.roundRect(x - w, y - 12, w * 2, 24, 7);
  ctx.fillStyle = '#f0cf98';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

// ---------- koalas (tracés du compagnon : js/ui/mount-svg.js) ----------
const BODY = 'M30.6,51.4C30.2,43.8 35.2,40.2 41.6,40.2C48,40.2 53.8,41.2 57.8,43C62.6,45.2 65,49.6 64.6,54.6C64.2,59.8 60.6,63.4 55.2,63.8C48.6,64.4 40.6,64.4 35.4,63.6C31.4,62.8 30.8,57.4 30.6,51.4Z';
const BELLY = 'M35.4,63.2C40,59.6 48,58 55.4,56.4C59.6,55.6 62.2,52.4 63,47.6C64.8,49.8 65,52.6 64.6,55.2C64.2,59.8 60.6,63.4 55.2,63.8C48.6,64.4 40.6,64.4 35.4,63.2Z';
const HEAD = 'M49.6,32.8C49.4,23.8 56.4,17.8 65.2,17.8C74,17.8 81,23.6 80.8,32.4C80.6,40.8 73.8,45.4 65.2,45.4C56.6,45.4 49.8,41.2 49.6,32.8Z';
const NOSE = 'M64.8,31.8C64.8,28.6 66.8,27.6 68.8,27.6C70.8,27.6 72.8,28.6 72.8,31.8C72.8,35.8 71.2,38.6 68.8,38.6C66.4,38.6 64.8,35.8 64.8,31.8Z';
/** Oreille duveteuse : un rond de petits arcs. */
const fluff = (cx: number, cy: number, r: number, n: number, ra: number) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (i / n) * TAU;
    d += `${i ? `A${ra},${ra} 0 0 1 ` : 'M'}${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)} `;
  }
  return `${d}Z`;
};
const EARS = [
  { x: 50.2, y: 22.8, out: fluff(50.2, 22.8, 6.9, 9, 2.9), in: fluff(49.4, 23.2, 3.9, 7, 1.8) },
  { x: 78.6, y: 21.4, out: fluff(78.6, 21.4, 6, 9, 2.5), in: fluff(79.4, 21.8, 3.4, 7, 1.6) },
];

export type KoalaWho = 'papa' | 'maman' | 'kid' | 'graduate' | 'baby';
/** pelage, ombre, ventre */
const FUR: Record<KoalaWho, [string, string, string]> = {
  papa: ['#98a0b2', '#7c8496', '#eef1f5'],
  maman: ['#b9afc4', '#9a8fa8', '#fbf4fb'],
  kid: ['#adb0bf', '#8f92a3', '#f4f3f7'],
  graduate: ['#adb0bf', '#8f92a3', '#f4f3f7'],
  baby: ['#c6c7d4', '#a7a9b9', '#fbfafc'],
};
const PAW = '#77748a';

export interface KoalaPose {
  who: KoalaWho;
  size: number;
  facing?: -1 | 1;
  time: number;
  /** Phase et vigueur de la marche (0 = arrêt). */
  step?: number;
  gait?: number;
  air?: number;
  climbing?: boolean;
  squash?: [number, number];
  mood?: 'open' | 'joy' | 'ouch';
  basket?: number;
  rider?: boolean;
}

function koalaHead(ctx: Ctx, o: KoalaPose) {
  const [fur, , light] = FUR[o.who];
  const { time } = o;
  for (const [i, e] of EARS.entries()) {
    ctx.save();
    ctx.translate(e.x, e.y + 5);
    ctx.rotate(Math.sin(time * 2.1 + i * 2) * 0.05 + (Math.sin(time * 0.9 + i) > 0.96 ? 0.14 : 0));
    ctx.translate(-e.x, -e.y - 5);
    shape(ctx, e.out, fur, 2.2);
    shape(ctx, e.in, light);
    ctx.restore();
  }
  shape(ctx, HEAD, fur, 2.3);
  oval(ctx, 57.4, 23.6, 3, 1.4, 'rgba(255,255,255,0.45)', 0, -0.7);
  const cheek = 'rgba(255,140,160,0.62)';
  oval(ctx, 55.2, 37, 3.3, 2.1, cheek);
  oval(ctx, 77.2, 36.6, 2.4, 1.7, cheek);
  const mood = o.mood ?? 'open';
  const blink = (time + o.size * 7) % 3.7 < 0.13;
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.7;
  for (const [x, y, k] of [[58.8, 30.8, 1.05], [75.8, 30.4, 0.95]]) {
    if (mood === 'open' && !blink) {
      oval(ctx, x, y, 2.8 * k, 3.6 * k, '#2b1810');
      oval(ctx, x - 0.95 * k, y - 1.3 * k, 1.2 * k, 1.2 * k, '#fff');
      oval(ctx, x + 0.95 * k, y + 1.3 * k, 0.55 * k, 0.55 * k, '#fff');
    } else {
      ctx.beginPath();
      if (mood === 'ouch') { ctx.moveTo(x - 2.4, y - 2.2); ctx.lineTo(x + 2, y); ctx.lineTo(x - 2.4, y + 2.2); }
      else if (mood === 'joy') { ctx.moveTo(x - 2.8, y + 1.2); ctx.quadraticCurveTo(x, y - 3.8, x + 2.8, y + 1.2); }
      else { ctx.moveTo(x - 2.6, y); ctx.quadraticCurveTo(x, y + 2.6, x + 2.6, y); }
      ctx.stroke();
    }
  }
  shape(ctx, NOSE, '#3a3340', 1.2);
  oval(ctx, 67, 30.6, 1.1, 1.8, 'rgba(255,255,255,0.4)');
  if (mood === 'joy') shape(ctx, 'M65.4,40.2Q68.8,41.4 72.2,40.2Q71.6,44.4 68.8,44.4Q66,44.4 65.4,40.2Z', '#a8483c', 1.3);
  else shape(ctx, 'M65.8,40.6Q67.4,42.4 68.8,40.8Q70.2,42.4 71.8,40.6', null, 1.4);
  if (o.who === 'maman') {
    for (let i = 0; i < 5; i++) oval(ctx, 54 + Math.cos((i / 5) * TAU - 1.57) * 3.5, 17.6 + Math.sin((i / 5) * TAU - 1.57) * 3.5, 2.7, 2.7, '#ff8fbc', 1.1);
    oval(ctx, 54, 17.6, 2.3, 2.3, '#ffd94a', 0.9);
  }
  if (o.who === 'graduate') {
    shape(ctx, 'M56,19.5L66,23L76,19V14L66,17L56,14.5Z', '#3f4a7c', 1.6);
    shape(ctx, 'M52,13.6L66,8.6L80,13L66,18Z', '#56639c', 1.8);
    shape(ctx, 'M66,13.2L77,15.4V21.6', null, 1.4, '#ffcf3f');
  }
  if (o.who === 'papa') {
    // écharpe nouée sous le menton
    shape(ctx, 'M53.4,47L49.6,58.6L56,60.4L59.4,49Z', '#f2852e', 1.9);
    shape(ctx, 'M52,51.6L58.2,53.4M50.8,55.4L57,57.2', null, 1.7, '#ffe2ae');
    shape(ctx, 'M50.6,41.8C54.6,46.6 69,48.4 76.4,43.4C78.4,45.2 78,48 75.4,49.2C68,52.4 56,51.6 50.6,47.2C48.8,45.6 48.8,43 50.6,41.8Z', '#ff9d42', 2);
    shape(ctx, 'M56.6,45.6L55.6,50M64,46.8L63.8,51.4M71,45.8L72,50.2', null, 1.7, '#ffe2ae');
  }
}

/** La tête seule, pour les pastilles du bandeau et de l'école (carré de `px` pixels). */
export function drawKoalaFace(ctx: Ctx, px: number, who: KoalaWho) {
  ctx.setTransform(px / 48, 0, 0, px / 48, (-40.5 * px) / 48, (-7 * px) / 48);
  koalaHead(ctx, { who, size: 1, time: 1 });
}

/** Le koala de l'enfant ; (x, y) = entre ses pattes. */
export function drawKoala(ctx: Ctx, x: number, y: number, o: KoalaPose) {
  const [fur, shade, light] = FUR[o.who];
  const { time, step = 0, gait = 0, air = 0, climbing = false } = o;
  const [sx, sy] = o.squash ?? [1, 1];
  const facing = o.facing ?? 1;
  ctx.save();
  ctx.translate(x, y);
  if (!climbing && !air) oval(ctx, 0, 0.5, 23 * o.size * sx, 4 * o.size, 'rgba(60,36,28,0.22)');
  ctx.scale(facing * o.size, o.size);
  if (climbing) {
    // de profil contre le tronc, la tête en haut
    ctx.translate(5, 4);
    ctx.rotate(-Math.PI / 2);
  }
  ctx.scale(sx, sy);
  ctx.translate(-47.4, -74);
  const run = step * 1.5;
  const bob = gait ? Math.abs(Math.sin(run)) * 1.8 * gait : Math.sin(time * 2.2) * 0.35;
  const leg = (lx: number, angle: number, far: boolean) => {
    ctx.save();
    ctx.translate(lx, 57 - bob * 0.5);
    ctx.rotate(angle);
    ctx.beginPath(); ctx.roundRect(-3.9, -4, 7.8, 20.8, 3.2);
    ctx.fillStyle = far ? shade : fur;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-3.9, 11.6, 9, 5.4, 2.6);
    ctx.fillStyle = PAW;
    ctx.fill(); ctx.stroke();
    ctx.restore();
  };
  const swing = Math.sin(climbing ? step * 2.4 : run) * (climbing ? 0.34 : 0.62) * (climbing ? 1 : gait);
  // en l'air : il s'étire vers l'avant en montant, se ramasse en retombant
  const reach = air * 0.75;
  leg(32.8, swing + reach, true);
  leg(51.4, -swing - reach, true);
  leg(38, -swing + reach * 0.85, false);
  leg(56.4, swing - reach * 0.85, false);
  ctx.translate(0, -bob);
  shape(ctx, 'M31.6,49C27.4,46.4 25.6,50.6 27.8,52.6C26.8,55.6 30.4,56.6 32,54.4Z', fur, 2);
  shape(ctx, BODY, fur, 2.3);
  shape(ctx, BELLY, light);
  oval(ctx, 41, 44.6, 5, 1.5, 'rgba(255,255,255,0.45)', 0, -0.07);
  shape(ctx, BODY, null, 2.3);
  if (o.rider) {
    // le bébé, accroché au dos de maman
    ctx.save();
    ctx.translate(35.5, 43 + Math.sin(run + 0.8) * gait);
    oval(ctx, 0, -3, 7.6, 7.4, FUR.baby[0], 2);
    limb(ctx, [3, -2, 10, 2], 3.4, FUR.baby[0]);
    ctx.translate(1.5, -8);
    ctx.scale(0.55, 0.55);
    ctx.translate(-65, -41);
    koalaHead(ctx, { who: 'baby', size: 1.3, time: time + 1.3, mood: o.mood });
    ctx.restore();
  }
  const n = Math.min(6, Math.ceil((o.basket ?? 0) / 1.8));
  if (n) {
    // sacoche tressée, de plus en plus pleine
    for (let i = 0; i < n; i++) sickle(ctx, 44.5 + (i - (n - 1) / 2) * 1.9, 51, 13, -Math.PI / 2 + (i - (n - 1) / 2) * 0.3, i % 2 ? '#a9e05c' : '#6fc35f', 1.3);
    ctx.beginPath(); ctx.roundRect(36.6, 50, 16, 11.4, 3.6);
    ctx.fillStyle = '#dba45c'; ctx.fill();
    ctx.strokeStyle = '#9c6a34'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const dy of [53.6, 57.2]) { ctx.moveTo(37.6, dy); ctx.lineTo(51.6, dy); }
    for (const dx of [41, 44.8, 48.6]) { ctx.moveTo(dx, 51); ctx.lineTo(dx, 60.6); }
    ctx.stroke();
    ctx.beginPath(); ctx.roundRect(36.6, 50, 16, 11.4, 3.6);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }
  // tête : elle suit le mouvement avec un petit retard
  ctx.translate(60, 46);
  ctx.rotate((climbing ? 0.62 : 0) + Math.sin(run - 0.6) * 0.05 * gait - air * 0.1 + Math.sin(time * 1.3) * 0.015);
  ctx.translate(-60, -46);
  koalaHead(ctx, o);
  ctx.restore();
}

// ---------- nid, école ----------
export function drawZones(ctx: Ctx, family: FamilyState, world: CanopyWorld, seen: Seen, night: number, time: number, fedAt: number) {
  const { nest, school } = world.zones;
  const visible = (z: { x: number; y: number }) => z.x > seen.x - 120 && z.x < seen.x + seen.w + 120 && z.y > seen.y - 120 && z.y < seen.y + seen.h + 140;
  if (visible(nest)) drawNest(ctx, nest, family, time, fedAt);
  if (visible(school)) drawSchool(ctx, school, family, night, time);
}
function drawNest(ctx: Ctx, nest: { x: number; y: number }, family: FamilyState, time: number, fedAt: number) {
  const happy = time - fedAt < 1.6;
  ctx.save();
  ctx.translate(nest.x, nest.y);
  stamp(ctx, 'k-nid', 84, 0, 0, 0, 1, 1, (c) => {
    oval(c, 0, 2, 76, 7, 'rgba(60,36,28,0.25)');
    shape(c, 'M-70,-14C-64,-26 -30,-29 0,-29C30,-29 64,-26 70,-14C62,-2 -62,-2 -70,-14Z', '#7b5131', 2.8);
    for (let i = 0; i < 12; i++) sickle(c, -52 + i * 9, -12 - hash(i) * 4, 22, -0.5 - hash(i + 3) * 2.1, i % 2 ? '#8fcf6d' : '#6db765', 1.3);
  });
  const waiting = family.activeParent === 'maman' ? 'papa' : 'maman';
  const jump = happy ? Math.abs(Math.sin((time - fedAt) * 7)) * 9 : 0;
  drawKoala(ctx, -26, -4 - jump, { who: waiting, size: 0.86, time: time + 2, mood: happy ? 'joy' : 'open' });
  if (family.activeParent === 'papa' && family.children.some((c) => c.stage === 'baby')) {
    drawKoala(ctx, 32, -4 - jump * 0.8, { who: 'baby', size: 0.56, facing: -1, time, mood: happy ? 'joy' : 'open' });
  }
  // rebord tressé, devant eux
  stamp(ctx, 'k-rebord', 92, 0, 0, 0, 1, 1, (c) => {
    shape(c, 'M-72,-15C-70,8 -42,15 0,15C42,15 70,8 72,-15C52,-3 26,0 0,0C-26,0 -52,-3 -72,-15Z', '#c08a52', 2.8);
    c.strokeStyle = '#8a5c34';
    c.lineWidth = 2;
    c.beginPath();
    for (let i = -5; i <= 5; i++) { c.moveTo(i * 12 - 7, 0 - Math.abs(i) * 1.3); c.quadraticCurveTo(i * 12 + 2, 4, i * 11 + 5, 12 - Math.abs(i) * 1.6); }
    c.stroke();
    shape(c, 'M-60,-3C-30,8 30,8 60,-3M-50,6C-24,12 24,12 50,6', null, 1.8, '#e2b27c');
    for (const [dx, r] of [[-68, -0.7], [66, 0.5], [-62, 0.3], [58, -0.6]]) shape(c, `M${dx},-8l${Math.cos(r) * 16 * Math.sign(dx)},${Math.sin(r) * 12}`, null, 2.6, '#8a5c34');
  });
  sign(ctx, 0, 34, 'Nid');
  ctx.restore();
}
function paintSchool(ctx: Ctx, lit: boolean) {
  // cabane
  oval(ctx, 0, 1, 66, 5, 'rgba(60,36,28,0.25)');
  shape(ctx, 'M-52,0V-56H52V0Z', '#eac38a', 2.8);
  ctx.strokeStyle = 'rgba(140,92,52,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (const dx of [-36, -20, -4, 12, 28, 42]) { ctx.moveTo(dx, -55); ctx.lineTo(dx, -1); }
  ctx.stroke();
  oval(ctx, -34, -34, 11, 11, lit ? '#ffe58a' : '#bfe6f5', 2.6);
  shape(ctx, 'M-45,-34H-23M-34,-45V-23', null, 2);
  ctx.beginPath(); ctx.roundRect(-14, -49, 58, 33, 5);
  ctx.fillStyle = '#2f6652'; ctx.fill();
  ctx.strokeStyle = '#8a5c34'; ctx.lineWidth = 4.4; ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(-16.6, -51.6, 63.2, 38.2, 6.5); ctx.stroke();
  // toit de tuiles
  const roof = 'M-68,-50C-52,-62 -30,-82 -8,-94Q0,-98 8,-94C30,-82 52,-62 68,-50C70,-46 66,-43 61,-44C30,-50 -30,-50 -61,-44C-66,-43 -70,-46 -68,-50Z';
  shape(ctx, roof, vertical(ctx, -96, -44, ['#ff9a72', '#e2624a']), 2.8);
  shape(ctx, 'M-54,-52q7,-6 13,-2q7,-7 14,-2q7,-6 13,-1q7,-6 14,0q7,-6 14,1q7,-5 14,2q7,-4 13,2M-32,-66q7,-6 13,-2q7,-6 13,-1q7,-6 13,1q7,-5 13,2M-13,-80q6,-5 13,-1q7,-4 13,1', null, 1.8, 'rgba(120,44,32,0.6)');
}
function drawSchool(ctx: Ctx, school: { x: number; y: number }, family: FamilyState, night: number, time: number) {
  ctx.save();
  ctx.translate(school.x, school.y);
  stamp(ctx, `k-ecole${night > 0.1}`, 112, 0, 0, 0, 1, 1, (c) => paintSchool(c, night > 0.1));
  ctx.fillStyle = '#f6fff2';
  ctx.font = '700 17px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('A B C', 15, -27);
  // cloche
  shape(ctx, 'M-8,-94V-104H8V-94', '#eac38a', 2.2);
  ctx.save();
  ctx.translate(0, -112);
  ctx.rotate(Math.sin(time * 2) * 0.12);
  shape(ctx, 'M-8,8C-6,4 -7,-7 0,-7C7,-7 6,4 8,8Z', '#ffcf3f', 2);
  oval(ctx, 0, 9.4, 2.2, 2.2, '#f0a51c', 1.4);
  ctx.restore();
  lantern(ctx, 61, -26, night, time);
  const pupils = family.children.filter((c) => c.stage !== 'baby').slice(0, 3);
  pupils.forEach((p, i) => drawKoala(ctx, -30 + i * 30, 0, { who: p.stage === 'graduate' ? 'graduate' : 'kid', size: 0.6, time: time + i * 1.7, facing: i % 2 ? -1 : 1 }));
  sign(ctx, 0, 34, 'École');
  ctx.restore();
}

// ---------- feuilles ----------
const LEAF_COLORS = { tender: ['#c4f35c', '#9adf3c', '#f3ffc4'], normal: ['#7fd68c', '#58bb72', '#d3f7d2'] };
function paintLeaf(ctx: Ctx, kind: LeafNode['kind']) {
  const r = kind === 'normal' ? 21 : 26;
  oval(ctx, 0, 0, r, r, kind === 'blossom' ? 'rgba(255,240,150,0.6)' : kind === 'tender' ? 'rgba(236,255,170,0.62)' : 'rgba(255,255,245,0.4)');
  if (kind === 'blossom') {
    // fleur d'eucalyptus : un pompon doré
    ctx.lineCap = 'round';
    for (const [n, len, w, c] of [[18, 15, 4.6, INK], [18, 14.4, 2.4, '#ffd23f'], [12, 9.5, 2.4, '#fff0a0']] as const) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); }
      ctx.stroke();
    }
    oval(ctx, 0, 0, 5, 5, '#f59e2a', 1.8);
    return;
  }
  const [a, b, vein] = LEAF_COLORS[kind];
  shape(ctx, 'M0,6Q0,12 -3,17', null, 3.2);
  for (const [rot, len, c] of [[-2.5, 0.92, b], [-0.64, 0.98, b], [-1.57, 1.06, a]] as const) {
    ctx.save();
    ctx.translate(0, 8);
    ctx.rotate(rot);
    ctx.scale(len, len);
    shape(ctx, 'M0,0C5,-11 17,-12 25,0C17,11 5,10 0,0Z', c, 2.3);
    shape(ctx, 'M4,0H17', null, 1.6, vein);
    ctx.restore();
  }
}
export function drawLeaf(ctx: Ctx, leaf: LeafNode, seen: Seen, time: number) {
  if (!leaf.available || leaf.x < seen.x - 40 || leaf.x > seen.x + seen.w + 40 || leaf.y < seen.y - 40 || leaf.y > seen.y + seen.h + 40) return;
  const { kind, bobPhase, x } = leaf;
  const y = leaf.y + Math.sin(bobPhase) * 4;
  const k = 1 + Math.sin(bobPhase * 1.4) * 0.04;
  stamp(ctx, `k-${kind}`, 32, x, y, kind === 'blossom' ? bobPhase * 0.1 : -0.12 + Math.sin(bobPhase * 0.8) * 0.1, k, k, (c) => paintLeaf(c, kind));
  if (kind === 'normal') return;
  ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 4 + leaf.id * 2);
  for (const [dx, dy, z] of [[15, -13, 1], [-15, -9, 0.7]]) stamp(ctx, 'k-eclat', 8, x + dx, y + dy, 0, z, z, (c) => shape(c, 'M0,-6Q1.2,-1.2 6,0Q1.2,1.2 0,6Q-1.2,1.2 -6,0Q-1.2,-1.2 0,-6Z', '#ffffff'));
  ctx.globalAlpha = 1;
}

// ---------- la pie, le vent ----------
export function drawMagpie(ctx: Ctx, world: CanopyWorld, seen: Seen, time: number) {
  const m = world.magpie;
  if (m.warningTimer > 0) {
    // annonce au bord de l'écran, du côté d'où elle arrive
    const y = clamp(m.targetY - 24, seen.y + 150, seen.y + seen.h - 60);
    const x = m.direction === 1 ? seen.x + 38 : seen.x + seen.w - 38;
    const k = 1 + Math.sin(time * 14) * 0.1;
    ctx.save();
    ctx.setLineDash([4, 16]);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x + 40 * m.direction, y); ctx.lineTo(x + 230 * m.direction, y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.translate(x, y);
    ctx.scale(k, k);
    shape(ctx, 'M0,-26Q5,-26 8,-20L27,13Q30,22 20,23H-20Q-30,22 -27,13L-8,-20Q-5,-26 0,-26Z', '#ffcf3f', 3);
    ctx.beginPath(); ctx.roundRect(-3.2, -14, 6.4, 18, 3.2); ctx.fillStyle = INK; ctx.fill();
    oval(ctx, 0, 12.5, 3.6, 3.6, INK);
    ctx.restore();
    return;
  }
  if (!m.active) return;
  const flap = Math.sin(time * 17);
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.scale(m.direction * 1.15, 1.15);
  shape(ctx, 'M-14,-2C-28,-6 -42,-3 -52,3C-42,6 -28,7 -13,5Z', '#3c4f8a', 2.2);
  shape(ctx, `M-4,-3C-10,${-10 - flap * 14} -18,${-16 - flap * 20} -26,${-14 - flap * 24}C-14,${-22 - flap * 18} 4,${-14 - flap * 12} 7,-2Z`, '#333a5e', 2.2);
  shape(ctx, 'M-16,1C-15,-9 2,-13 13,-8C20,-4 18,8 6,11C-6,13 -16,9 -16,1Z', '#2f3452', 2.4);
  shape(ctx, 'M-12,5C-4,2 6,2 14,3C12,9 4,11 -2,10.6C-8,10.4 -11,8 -12,5Z', '#ffffff');
  oval(ctx, 16, -9, 10.5, 10, '#2f3452', 2.4);
  shape(ctx, 'M25,-11C31,-11 36,-8 37,-6C33,-5 28,-5 25,-6Z', '#ffb43c', 2);
  oval(ctx, 18.6, -10.6, 3.6, 4, '#ffffff');
  oval(ctx, 19.6, -10.2, 2.1, 2.6, '#2b1810');
  oval(ctx, 18.9, -11.4, 0.9, 0.9, '#ffffff');
  shape(ctx, `M-2,0C-8,${flap * 16} -16,${flap * 24} -26,${2 + flap * 26}C-14,${8 + flap * 24} 4,${8 + flap * 12} 8,3Z`, '#46558f', 2.2);
  shape(ctx, `M-5,3C-10,${3 + flap * 14} -15,${4 + flap * 20} -21,${4 + flap * 23}C-13,${7 + flap * 20} -3,${7 + flap * 10} 1,4Z`, '#ffffff');
  ctx.restore();
}

export function drawGust(ctx: Ctx, climate: ClimateState, seen: Seen, time: number) {
  if (climate.gustWarningTimer <= 0 && climate.gustActiveTimer <= 0) return;
  const blowing = climate.gustActiveTimer > 0;
  const span = seen.w + 320;
  for (let i = 0; i < 7; i++) {
    const at = (hash(i) * span + time * (blowing ? 620 : 210)) % span;
    ctx.save();
    ctx.translate(climate.gustDirection === 1 ? seen.x - 160 + at : seen.x + seen.w + 160 - at, seen.y + seen.h * (0.16 + 0.1 * i));
    ctx.scale(climate.gustDirection, 1);
    ctx.globalAlpha = blowing ? 0.8 : 0.45;
    shape(ctx, 'M-120,6C-70,-8 -20,8 24,-4C46,-10 56,-28 40,-34C26,-38 20,-20 34,-18M-70,20C-30,12 10,22 50,14', null, blowing ? 5 : 3.5, '#ffffff');
    ctx.restore();
  }
}

// ---------- particules, petits textes ----------
export function drawFloating(ctx: Ctx, world: CanopyWorld) {
  for (const p of world.particles) {
    if (!p.active) continue;
    ctx.save();
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.translate(p.x, p.y);
    if (p.kind === 'rain' || p.kind === 'wind') {
      ctx.strokeStyle = p.color;
      ctx.lineCap = 'round';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      if (p.kind === 'rain') ctx.lineTo(-2, p.size * 2.2); else ctx.lineTo(Math.sign(p.vx) * 30, 3);
      ctx.stroke();
    } else if (p.kind === 'heart') {
      ctx.scale(p.size / 6, p.size / 6);
      shape(ctx, 'M0,7C-10,0 -8,-8 -3.4,-7C-1.4,-6.6 0,-4.4 0,-4.4C0,-4.4 1.4,-6.6 3.4,-7C8,-8 10,0 0,7Z', '#ff7a9c', 1.6);
    } else if (p.kind === 'leaf') {
      sickle(ctx, 0, 0, p.size * 2.6, p.life * 6, p.color, 1.2);
    } else {
      ctx.rotate(p.life * 3);
      oval(ctx, 0, 0, p.size, p.size * 0.55, p.color);
    }
    ctx.restore();
  }
  ctx.font = '700 19px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  for (const f of world.floatingTexts) {
    if (!f.active) continue;
    ctx.globalAlpha = clamp((f.life / f.maxLife) * 1.6, 0, 1);
    ctx.strokeStyle = 'rgba(74,44,26,0.95)';
    ctx.lineWidth = 5;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
