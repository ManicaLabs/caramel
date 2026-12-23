// Outils communs aux décors : images peintes une fois, calques, tampons, yeux et bouches.
import { INK, hash, limb, oval, shape, vertical } from '../more/panda';

export { INK, hash, limb, oval, shape, vertical };
export type Ctx = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
export const mod = (v: number, m: number) => ((v % m) + m) % m;
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

const baked = new Map<string, HTMLCanvasElement>();
/** Peint une fois, gardé en mémoire ; se dessine ensuite avec drawImage(…, w, h). */
export function bake(key: string, w: number, h: number, paint: (ctx: Ctx) => void, k = 1.25): HTMLCanvasElement {
  let c = baked.get(key);
  if (c) return c;
  baked.set(key, (c = document.createElement('canvas')));
  c.width = Math.ceil(w * k);
  c.height = Math.ceil(h * k);
  const ctx = c.getContext('2d')!;
  ctx.scale(k, k);
  paint(ctx);
  return c;
}
/** Calque de décor, repeint à l'échelle de l'écran dès que la caméra se stabilise : une copie pixel à pixel coûte dix fois moins. */
const layers = new Map<string, { c: HTMLCanvasElement; s: number; want: number; calm: number }>();
const KEPT = 14; // plus que n'en montre un seul jeu
export function layer(ctx: Ctx, key: string, w: number, h: number, x: number, y: number, paint: (ctx: Ctx) => void, alpha = true) {
  const m = ctx.getTransform();
  let l = layers.get(key);
  const fresh = !l;
  if (!l) l = { c: document.createElement('canvas'), s: 0, want: m.a, calm: 0 };
  // rangé en dernier à chaque usage : au-delà de KEPT, le plus ancien s'en va
  layers.delete(key);
  layers.set(key, l);
  if (layers.size > KEPT) layers.delete(layers.keys().next().value!);
  if (Math.abs(l.want - m.a) < 0.001) l.calm += 1;
  else { l.want = m.a; l.calm = 0; }
  if (fresh || (l.calm > 8 && Math.abs(l.s - m.a) > 0.001)) {
    l.s = m.a;
    l.c.width = Math.ceil(w * m.a) + 1;
    l.c.height = Math.ceil(h * m.a) + 1;
    const g = l.c.getContext('2d', { alpha })!;
    g.scale(m.a, m.a);
    paint(g);
  }
  if (Math.abs(l.s - m.a) > 0.001 || Math.abs(m.b) + Math.abs(m.c) > 0.0001) { ctx.drawImage(l.c, x, y, l.c.width / l.s, l.c.height / l.s); return; }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, Math.round(m.e + x * m.a), Math.round(m.f + y * m.a));
  ctx.drawImage(l.c, 0, 0);
  ctx.restore();
}
export const forget = (key: string) => layers.delete(key);
/** Le fond d'un tableau : tout le terrain (720 × 640), opaque ; un cheveu plus grand, pour couvrir le dernier pixel. */
export const backdrop = (ctx: Ctx, key: string, paint: (ctx: Ctx) => void) =>
  layer(ctx, key, 721, 641, 0, 0, (c) => { c.scale(721 / 720, 641 / 640); paint(c); }, false);
/** Plan qui défile : un motif large de `tile`, répété ; (y, h) : sa bande utile. Un cheveu plus large, pour cacher le raccord. */
export function strip(ctx: Ctx, key: string, tile: number, y: number, h: number, scroll: number, paint: (ctx: Ctx) => void) {
  for (let x = -mod(scroll, tile); x < 720; x += tile) layer(ctx, key, tile + 2, h, x, y, (c) => { c.scale(1 + 2 / tile, 1); c.translate(0, -y); paint(c); });
}
/** Objet répété, peint une fois dans un carré de demi-côté r, puis posé comme un tampon. */
export function stamp(ctx: Ctx, key: string, r: number, x: number, y: number, rot: number, sx: number, sy: number, paint: (ctx: Ctx) => void) {
  const img = bake(key, r * 2, r * 2, (c) => { c.translate(r, r); paint(c); }, 2);
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.drawImage(img, -r * sx, -r * sy, r * 2 * sx, r * 2 * sy);
  ctx.restore();
}
export function at(ctx: Ctx, x: number, y: number, sx: number, sy: number, rot: number, fn: () => void) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.scale(sx, sy);
  fn();
  ctx.restore();
}
/** Tourne autour d'un point de l'animal (épaule, base de la queue…). */
export function turn(ctx: Ctx, px: number, py: number, rot: number, fn: () => void) {
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(rot);
  ctx.translate(-px, -py);
  fn();
  ctx.restore();
}
/** Lueur douce, peinte dans le décor ; `halo` pour celles qui bougent. */
export function glow(ctx: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
export function halo(ctx: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  const img = bake(`halo${rgb}`, 64, 64, (c) => glow(c, 32, 32, 32, rgb, 1), 1);
  const was = ctx.globalAlpha;
  ctx.globalAlpha = was * a;
  ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = was;
}
export const shine = (ctx: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) => oval(ctx, x, y, rx, ry, 'rgba(255,255,255,0.45)', 0, rot);
export const blush = (ctx: Ctx, x: number, y: number, k = 1) => oval(ctx, x, y, 2.6 * k, 1.6 * k, 'rgba(255,143,160,0.6)');
export const blinking = (time: number) => time % 3.3 < 0.13;

export type Mood = 'open' | 'blink' | 'joy' | 'ouch' | 'angry';
/** Œil du compagnon : grand, brillant, deux reflets. */
export function eye(ctx: Ctx, x: number, y: number, k: number, mood: Mood = 'open', side = 1) {
  if (mood === 'open' || mood === 'angry') {
    oval(ctx, x, y, 2.7 * k, 3.4 * k, '#2b1810');
    oval(ctx, x - 0.9 * k, y - 1.2 * k, 1.15 * k, 1.15 * k, '#fff');
    oval(ctx, x + 1 * k, y + 1.3 * k, 0.55 * k, 0.55 * k, '#fff');
  }
  if (mood === 'open') return;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7 * k;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  if (mood === 'angry') {
    ctx.lineWidth = 2 * k;
    ctx.moveTo(x - 3.4 * k * side, y - 5.6 * k); ctx.lineTo(x + 2.6 * k * side, y - 3.6 * k);
  } else if (mood === 'ouch') {
    ctx.moveTo(x - 2.4 * k, y - 2.2 * k); ctx.lineTo(x + 2.4 * k, y + 2.2 * k); ctx.moveTo(x + 2.4 * k, y - 2.2 * k); ctx.lineTo(x - 2.4 * k, y + 2.2 * k);
  } else {
    const up = mood === 'joy' ? -1 : 0.7;
    ctx.moveTo(x - 2.7 * k, y + (up < 0 ? 1 : 0) * k); ctx.quadraticCurveTo(x, y + up * 3.6 * k, x + 2.7 * k, y + (up < 0 ? 1 : 0) * k);
  }
  ctx.stroke();
}
/** Bouche ouverte et contente. */
export function laugh(ctx: Ctx, x: number, y: number, k: number, open = 1) {
  ctx.beginPath();
  ctx.moveTo(x - 4 * k, y);
  ctx.quadraticCurveTo(x, y + 0.6 * k, x + 4 * k, y);
  ctx.quadraticCurveTo(x + 2.6 * k, y + 6 * k * open, x, y + 6 * k * open);
  ctx.quadraticCurveTo(x - 2.6 * k, y + 6 * k * open, x - 4 * k, y);
  ctx.fillStyle = '#8c3b30';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3 * k;
  ctx.stroke();
  oval(ctx, x + 0.2 * k, y + 4 * k * open, 1.8 * k, 1.2 * k * open, '#ff8fa3');
}
export function crown(ctx: Ctx, x: number, y: number, k: number) {
  at(ctx, x, y, k, k, 0, () => {
    shape(ctx, 'M-13,6L-15,-8L-7,-2L0,-13L7,-2L15,-8L13,6Q0,9.6 -13,6Z', '#f6c344', 2.4);
    shape(ctx, 'M-11,3.4Q0,6.4 11,3.4', null, 1.6, '#fff0b3');
    for (const [cx, cy, c] of [[-15, -9, '#7cc8ff'], [0, -14, '#ff7f96'], [15, -9, '#7cc8ff']] as const) oval(ctx, cx, cy, 2.4, 2.4, c, 1.6);
  });
}
/** Ruban fait de points calculés : vagues, algues, tentacules (pas de Path2D, il changerait à chaque image). */
export function ribbon(ctx: Ctx, pts: Array<[number, number]>, w: number, color: string, edge = 0) {
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  ctx.lineTo(...pts[pts.length - 1]);
  if (edge) { ctx.lineWidth = w + edge * 2; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.stroke();
}
