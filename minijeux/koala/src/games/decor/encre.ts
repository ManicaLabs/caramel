// Pinceaux des décors : tracés gardés en mémoire, yeux du compagnon, lueurs, et toiles peintes une seule fois.
export type Ctx = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
/** Contour brun chaud du compagnon de l'appli. */
export const INK = '#4a2c1a';
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const mod = (v: number, m: number) => ((v % m) + m) % m;
/** Hasard toujours pareil : un décor ne change pas d'une partie à l'autre. */
export const hash = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

const paths = new Map<string, Path2D>();
export function shape(ctx: Ctx, d: string, fill: string | CanvasGradient | null, w = 0, stroke = INK) {
  let p = paths.get(d);
  if (!p) {
    // tracés calculés à chaque image : on ne garde pas tout
    if (paths.size > 500) paths.clear();
    paths.set(d, (p = new Path2D(d)));
  }
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(p); }
}
export function oval(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string | null, w = 0, rot = 0, stroke = INK) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
}
export function at(ctx: Ctx, x: number, y: number, sx: number, sy: number, rot: number, paint: () => void) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.scale(sx, sy);
  paint();
  ctx.restore();
}
/** Pièce articulée d'un dessin du compagnon : tourne autour de (x, y) dans ses propres coordonnées. */
export const hinge = (ctx: Ctx, x: number, y: number, rot: number, paint: () => void, sx = 1, sy = 1) =>
  at(ctx, x, y, sx, sy, rot, () => { ctx.translate(-x, -y); paint(); });
export const shine = (ctx: Ctx, x: number, y: number, rx: number, ry: number, deg = 0, a = 0.45) =>
  oval(ctx, x, y, rx, ry, `rgba(255,255,255,${a})`, 0, (deg * Math.PI) / 180);

/** Lueur ronde ; à peindre dans une toile, ou en petit nombre à chaque image. */
export function glow(ctx: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(0.4, `rgba(${rgb},${a * 0.4})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
export function wash(ctx: Ctx, y0: number, y1: number, stops: string[], w = 720) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, w, y1 - y0);
}

export type Mood = 'open' | 'happy' | 'ouch';
/** Grands yeux brillants à deux reflets : [x, y, taille] ; ils clignent tout seuls. */
export function eyes(ctx: Ctx, list: ReadonlyArray<readonly [number, number, number]>, mood: Mood, time: number) {
  for (const [x, y, k] of list) {
    if (mood === 'ouch') shape(ctx, `M${x - 2.4 * k},${y - 2 * k}L${x + 1.6 * k},${y}L${x - 2.4 * k},${y + 2 * k}`, null, 1.7 * k);
    else if (mood === 'happy' || time % 3.9 < 0.12) shape(ctx, `M${x - 2.6 * k},${y + k}Q${x},${y - 3.6 * k} ${x + 2.6 * k},${y + k}`, null, 1.7 * k);
    else {
      oval(ctx, x, y, 2.7 * k, 3.4 * k, '#2b1810');
      oval(ctx, x - 0.95 * k, y - 1.25 * k, 1.12 * k, 1.12 * k, '#fff');
      oval(ctx, x + 0.95 * k, y + 1.25 * k, 0.5 * k, 0.5 * k, '#fff');
    }
  }
}
export const blush = (ctx: Ctx, x: number, y: number, k: number) => oval(ctx, x, y, 3 * k, 1.9 * k, 'rgba(255,125,145,0.6)');

/** Vrai une image sur trois quand il vient d'être touché : on ne le dessine pas, il clignote. */
export const hidden = (invuln: number, time: number) => invuln > 0 && Math.floor(time * 15) % 3 === 0;

const baked = new Map<string, HTMLCanvasElement>();
/** Toile peinte une seule fois, un peu plus fine que le terrain pour rester nette sur téléphone. */
export function scene(ctx: Ctx, key: string, paint: (ctx: Ctx) => void, x = 0, y = 0, w = 720, h = 640, k = 1.5) {
  let c = baked.get(key);
  if (!c) {
    if (baked.size > 8) baked.clear();
    baked.set(key, (c = document.createElement('canvas')));
    c.width = w * k;
    c.height = h * k;
    const g = c.getContext('2d')!;
    g.scale(k, k);
    paint(g);
  }
  ctx.drawImage(c, x, y, w, h);
}

const ICONS: Record<string, string> = {
  '🛡': 'M0,-7.5Q4,-5 7,-5Q7,4 0,8Q-7,4 -7,-5Q-4,-5 0,-7.5Z',
  '♥': 'M0,7C-9,1 -8,-6 -4,-6Q-1,-6 0,-3Q1,-6 4,-6C8,-6 9,1 0,7Z',
  '☾': 'M3,-7.5A7.5,7.5 0 1 0 7,4A6.2,6.2 0 0 1 3,-7.5Z',
  '»': 'M-6,-6L-1,0L-6,6M1,-6L6,0L1,6',
  '⏱': 'M-5,-7H5M-5,7H5M-4,-7Q-4,-2 0,0Q4,-2 4,-7M-4,7Q-4,2 0,0Q4,2 4,7',
  '✦': 'M0,-9Q1.6,-1.6 9,0Q1.6,1.6 0,9Q-1.6,1.6 -9,0Q-1.6,-1.6 0,-9Z',
  '◎': 'M2.4,-9L4.4,-4.4L9.4,-4L5.6,-.7L6.8,4L2.8,1.8L-8,9L-3.6,-1.6L-4,-4L.6,-4.6Z',
  '★': 'M0,-8L2.3,-2.8L8,-2.3L3.7,1.5L5,7L0,4L-5,7L-3.7,1.5L-8,-2.3L-2.3,-2.8Z',
};
/** Bulle de bonus : même taille que drawPowerOrb, avec du volume et un vrai petit dessin dedans. */
export function bubble(ctx: Ctx, x: number, y: number, time: number, color: string, symbol: string, tag: string) {
  const p = 1 + Math.sin(time * 4 + x) * 0.05;
  at(ctx, x, y + Math.sin(time * 2.4 + x) * 2, p, p, 0, () => {
    oval(ctx, 0, 0, 21, 21, `${color}40`);
    oval(ctx, 0, 0, 15, 15, color, 2.4);
    ctx.beginPath(); ctx.arc(0, 0, 11.6, 0.25, 2.1); ctx.strokeStyle = 'rgba(70,30,20,0.22)'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.stroke();
    const d = ICONS[symbol];
    if (!d) {
      ctx.fillStyle = INK; ctx.font = 'bold 13px Andika, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(symbol, 0, 1);
    } else if (symbol === '»' || symbol === '⏱') { shape(ctx, d, null, 5); shape(ctx, d, null, 2.4, '#fff'); }
    else shape(ctx, d, '#fff', 1.8);
    shine(ctx, -6, -8.4, 4.6, 2.4, -35, 0.8);
  });
  ctx.save();
  ctx.font = '800 9.5px Andika, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.strokeText(tag, x, y + 25);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(tag, x, y + 25);
  ctx.restore();
}
/** Étoiles qui tournent au-dessus d'une tête étourdie. */
export function dizzy(ctx: Ctx, x: number, y: number, r: number, time: number) {
  for (let i = 0; i < 3; i++) {
    const a = time * 4 + (i * TAU) / 3;
    at(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.3, 0.6, 0.6, a, () => shape(ctx, ICONS['★'], '#ffe066', 2.2));
  }
}
/** Petite couronne dorée, posée sur (x, y). */
export function crown(ctx: Ctx, x: number, y: number, k: number, rot = 0) {
  at(ctx, x, y, k, k, rot, () => {
    shape(ctx, 'M-13,0L-16,-15L-7,-8L0,-19L7,-8L16,-15L13,0Q0,4 -13,0Z', '#ffcf3f', 2.6);
    shape(ctx, 'M-11,-3.4Q0,0 11,-3.4', null, 2, '#d99a1e');
    for (const [cx, cy, c] of [[-16, -15, '#ff7fae'], [0, -19, '#7fd3ff'], [16, -15, '#ff7fae']] as const) oval(ctx, cx, cy, 2.8, 2.8, c, 1.8);
  });
}
