// Les compagnons à quatre pattes (mêmes courbes que js/ui/mount-svg.js), animés pour les mini-jeux du chien, du lion et du chat.
import { hash, INK, limb, oval, shape } from '../more/panda';

export type Ctx = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
export type Mood = 'open' | 'happy' | 'ouch' | 'cross' | 'sleep' | 'roar';

/** Le fond fixe d'un jeu : peint une fois par clé (le niveau), puis recopié à l'échelle exacte de l'écran. Sans mise à l'échelle, la copie coûte cinq fois moins. */
export function scenery(w = 720, h = 640) {
  const near = (p: number, q: number, d = 5e-4) => Math.abs(p - q) < d;
  const sheet = () => {
    const c = document.createElement('canvas');
    const g = c.getContext('2d', { alpha: false })!;
    return { c, g, k: 0, size(k: number) { this.k = k; c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); g.setTransform(k, 0, 0, k, 0, 0); return g; } };
  };
  let art: ReturnType<typeof sheet> | null = null;
  let fit: ReturnType<typeof sheet> | null = null; // copie à la nouvelle échelle, quand la caméra a reculé devant un boss
  let was = '';
  let last = 0;
  return (ctx: Ctx, key: string, paint: (g: Ctx) => void) => {
    const { a, e, f } = ctx.getTransform();
    art ??= sheet();
    if (was !== key) {
      paint(art.size(Math.min(2.5, Math.max(1.5, a))));
      was = key;
      if (fit) fit.k = 0;
    }
    if (!near(a, art.k) && near(a, last, 5e-5) && a <= 2.5 && !(fit && near(a, fit.k))) {
      fit ??= sheet();
      const g = fit.size(a);
      g.imageSmoothingQuality = 'high';
      g.drawImage(art.c, 0, 0, w, h);
    }
    last = a;
    const s = fit && near(a, fit.k) ? fit : art;
    if (!near(a, s.k)) { ctx.drawImage(s.c, 0, 0, w, h); return; }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(s.c, Math.round(e), Math.round(f));
    ctx.restore();
  };
}

const book = new Map<string, HTMLCanvasElement>();
/** Vignette : ce qui ne change pas d'une image à l'autre est peint une fois, à la taille de l'écran, puis recopié (un appel au lieu de vingt). */
export function stamp(ctx: Ctx, key: string, x: number, y: number, w: number, h: number, draw: (g: Ctx) => void) {
  const m = ctx.getTransform();
  const k = Math.max(1, Math.ceil(Math.hypot(m.a, m.b) * 2.4) / 2);
  const id = `${key}|${k}`;
  let c = book.get(id);
  if (!c) {
    book.set(id, (c = document.createElement('canvas')));
    c.width = Math.ceil(w * k);
    c.height = Math.ceil(h * k);
    const g = c.getContext('2d')!;
    g.setTransform(k, 0, 0, k, -x * k, -y * k);
    draw(g);
  }
  ctx.drawImage(c, x, y, c.width / k, c.height / k);
}

export function halo(ctx: Ctx, x: number, y: number, r: number, inner: string, outer: string, flat = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, flat);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(-r, -r, 2 * r, 2 * r);
  ctx.restore();
}

/** Trait épais cerné, pour les queues. */
export function tube(ctx: Ctx, d: string, w: number, color: string, ink = INK) {
  shape(ctx, d, null, w + 4.6, ink);
  shape(ctx, d, null, w, color);
}

export function star(ctx: Ctx, x: number, y: number, r: number, fill: string, w = 0, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.48 : r;
    ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (w) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}

/** Étoiles qui tournent autour d'une tête étourdie. */
export function dizzy(ctx: Ctx, x: number, y: number, r: number, time: number) {
  for (let i = 0; i < 3; i++) {
    const a = time * 3.4 + (i * TAU) / 3;
    star(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.3, 5, '#fde047', 1.4, a);
  }
}

const EYE = '#2b1810';
const BLUSH = 'rgba(255,128,150,0.5)';
export const blinks = (t: number) => t % 3.6 < 0.13;
/** Yeux [x, y, taille] : deux reflets, clignement, humeurs. `time` : l'heure, ou directement « paupières fermées ». */
export function eyes(ctx: Ctx, list: number[][], mood: Mood, time: number | boolean, phase = 0) {
  const blink = typeof time === 'number' ? blinks(time + phase) : time;
  list.forEach(([x, y, k], i) => {
    if ((mood === 'open' || mood === 'cross') && !blink) {
      oval(ctx, x, y, 3 * k, 3.8 * k, EYE);
      oval(ctx, x + 0.9 * k, y - 1.4 * k, 1.3 * k, 1.4 * k, '#fff');
      oval(ctx, x - 1 * k, y + 1.5 * k, 0.65 * k, 0.65 * k, '#fff');
    } else {
      const w = 2.9 * k;
      ctx.beginPath();
      if (mood === 'ouch') {
        const d = i ? -1 : 1;
        ctx.moveTo(x - w * d, y - 2.2 * k); ctx.lineTo(x + w * d * 0.8, y); ctx.lineTo(x - w * d, y + 2.2 * k);
      } else if (mood === 'sleep' || (blink && mood !== 'happy' && mood !== 'roar')) {
        ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y + 2.8 * k, x + w, y);
      } else {
        ctx.moveTo(x - w, y + 1.2 * k); ctx.quadraticCurveTo(x, y - 3.6 * k, x + w, y + 1.2 * k);
      }
      ctx.strokeStyle = EYE;
      ctx.lineWidth = 1.9 * k;
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.stroke();
    }
    if (mood === 'cross') {
      const d = i ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(x - 3.4 * k * d, y - 6.4 * k); ctx.lineTo(x + 3 * k * d, y - 4.4 * k);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2 * k;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  });
}
export const cheeks = (ctx: Ctx, list: number[][]) => { for (const [x, y, k] of list) oval(ctx, x, y, 2.9 * k, 1.8 * k, BLUSH); };
/** Petite bouche en ω, ou grande ouverte. */
export function mouth(ctx: Ctx, x: number, y: number, w: number, mood: Mood) {
  const h = w / 2;
  if (mood === 'roar' || mood === 'happy') {
    const d = mood === 'roar' ? w * 1.5 : w * 0.8;
    ctx.beginPath();
    ctx.moveTo(x - h, y - 0.4);
    ctx.quadraticCurveTo(x, y + 0.6, x + h, y - 0.4);
    ctx.bezierCurveTo(x + h, y + d, x - h, y + d, x - h, y - 0.4);
    ctx.fillStyle = '#8c3b30';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    oval(ctx, x, y + d * 0.52, h * 0.5, d * 0.16, '#ff8fa0');
    return;
  }
  ctx.beginPath();
  if (mood === 'ouch' || mood === 'cross') { ctx.moveTo(x - h * 0.8, y + 1.6); ctx.quadraticCurveTo(x, y - 0.8, x + h * 0.8, y + 1.6); }
  else { ctx.moveTo(x - h, y - 0.4); ctx.quadraticCurveTo(x - h / 2, y + 2, x, y - 0.2); ctx.quadraticCurveTo(x + h / 2, y + 2, x + h, y - 0.4); }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export interface Look {
  /** Nom unique : il range ses vignettes. */
  id: string;
  body: string; coat: string; dark: string; light: string; paw: string; leg: number;
  tail: (ctx: Ctx, l: Look) => void; pivot: [number, number]; wag?: number;
  marks: (ctx: Ctx, l: Look) => void;
  head: (ctx: Ctx, l: Look, mood: Mood, blink: boolean, ear: number) => void;
  /** Petit mouvement des oreilles ou de la crinière, par crans de -2 à 2 ; décalage du clignement. */
  ear?: (t: number, mood: Mood) => number;
  blink?: number;
}
export interface Pose {
  dir: number; time: number; k?: number; go?: boolean; mood?: Mood;
  /** Vitesse des pattes ; pattes tendues en l'air (1 = montée, -1 = descente) ; tête penchée ; étirement ; grosse tête de bébé. */
  pace?: number; air?: number; nod?: number; stretch?: number; big?: number; shadow?: boolean; phase?: number;
  /** Ventre à terre, en unités du dessin (0 à 9). */
  low?: number;
}

/** Une oreille tressaille de temps en temps : la gauche (-1, -2) ou la droite (1, 2). */
export function twitch(t: number) {
  for (const [px, s] of [[57, -1], [72, 1]]) { const a = Math.sin(t * 1.7 + px) - 0.94; if (a > 0) return a > 0.03 ? s * 2 : s; }
  return 0;
}
export function drawHead(ctx: Ctx, l: Look, mood: Mood, t: number) {
  const blink = blinks(t + (l.blink ?? 0));
  const ear = l.ear?.(t, mood) ?? 0;
  stamp(ctx, `${l.id} ${mood}${blink}${ear}`, 32, 0, 60, 60, (g) => l.head(g, l, mood, blink, ear));
}

/** Un pas complet en vingt images : l'angle est arrondi au cran le plus proche. */
export const cycle = (a: number) => (Math.floor((a / TAU) * 20) % 20) * (TAU / 20);
function drawLegs(ctx: Ctx, l: Look, run: number, air: number, low: number, go: boolean) {
  const far = shade(l.coat, 0.82);
  for (const [lx, ph, back] of [[31, 0, 1], [52, 2.7, 1], [36.6, Math.PI, 0], [58, 5.8, 0]]) {
    let fx = 0;
    let up = 0;
    if (air) { fx = (lx > 45 ? 1 : -1) * (air > 0 ? 7 : 4); up = air > 0 ? 3 : 5; }
    else if (go) { fx = Math.sin(run + ph) * 6.4; up = Math.max(0, Math.cos(run + ph)) * 4.6; }
    const knee = lx > 45 ? 1.6 + up * 0.5 : -1.8 - up * 0.3;
    limb(ctx, [lx, 57, lx + knee * (1 + low * 0.3) + fx * 0.35, 64 - up * 0.4 - low * 0.4, lx + fx, 71 - up - low], l.leg, back ? far : l.coat);
    oval(ctx, lx + fx + 1.2, 72 - up - low, l.leg * 0.72, 2.6, back ? shade(l.paw, 0.85) : l.paw, 1.8);
  }
}

/** Un animal debout, pattes en (x, y). */
export function drawBete(ctx: Ctx, x: number, y: number, l: Look, o: Pose) {
  const k = o.k ?? 0.72;
  const mood = o.mood ?? 'open';
  const t = o.time + (o.phase ?? 0);
  const run = t * (o.pace ?? 13);
  const low = o.low ?? 0;
  if (o.shadow !== false) oval(ctx, x, y, 27 * k, 6 * k, 'rgba(40,25,30,0.24)');
  ctx.save();
  ctx.translate(x, y - (o.go ? Math.abs(Math.sin(run)) * 4 * k : 0));
  const st = o.stretch ?? 1;
  ctx.scale(o.dir * k * st, (k * (o.go ? 1 : 1 + Math.sin(t * 2.6) * 0.012)) / st);
  if (o.air) ctx.rotate(-o.air * 0.2);
  ctx.translate(-46, -74 + low);
  ctx.save();
  ctx.translate(...l.pivot);
  ctx.rotate(Math.sin(t * (o.go || mood === 'happy' ? 15 : 4)) * (l.wag ?? 0.16) + (o.air ?? 0) * -0.3);
  ctx.translate(-l.pivot[0], -l.pivot[1]);
  stamp(ctx, `${l.id} queue`, 0, 20, 36, 57, (g) => l.tail(g, l));
  ctx.restore();
  if (o.air || low) drawLegs(ctx, l, 0, o.air ?? 0, low, Boolean(o.go));
  else {
    const step = cycle(run);
    stamp(ctx, `${l.id} pattes ${o.go ? step : ''}`, 16, 49, 60, 29, (g) => drawLegs(g, l, step, 0, 0, Boolean(o.go)));
  }
  stamp(ctx, l.id, 12, 36, 58, 33, (g) => {
    shape(g, l.body, l.coat);
    l.marks(g, l);
    shape(g, l.body, null, 2.4);
    oval(g, 37.6, 47, 4.8, 1.2, 'rgba(255,255,255,0.4)', 0, -0.08);
  });
  ctx.translate(59, 45);
  ctx.rotate((o.nod ?? 0) + (o.air ?? 0) * 0.12 + Math.sin(t * (o.go ? 13 : 2)) * 0.025);
  if (o.big) ctx.scale(o.big, o.big);
  ctx.translate(-59, -45);
  drawHead(ctx, l, mood, t);
  ctx.restore();
}

/** Assombrit une couleur #rrggbb (k < 1). */
const shades = new Map<string, string>();
export function shade(c: string, k: number) {
  const key = c + k;
  let v = shades.get(key);
  if (!v) shades.set(key, (v = '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('')));
  return v;
}

let veil: HTMLCanvasElement | null = null;
/** Un personnage translucide : dessiné d'un bloc à part, sinon ses contours se voient au travers les uns des autres. */
export function ghost(ctx: Ctx, x: number, y: number, alpha: number, draw: (g: Ctx) => void) {
  if (alpha >= 1) { draw(ctx); return; }
  if (!veil) { veil = document.createElement('canvas'); veil.width = 220; veil.height = 200; }
  const g = veil.getContext('2d')!;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, 220, 200);
  g.setTransform(2, 0, 0, 2, 110 - x * 2, 160 - y * 2);
  draw(g);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(veil, x - 55, y - 80, 110, 100);
  ctx.restore();
}

/** Sens de marche, déduit du dernier déplacement (gardé d'une image à l'autre, hors du moteur). */
const seen = new Map<string, [number, number]>();
export function facing(key: string, x: number, min = 0.12) {
  const [was, d] = seen.get(key) ?? [x, 1];
  const now = Math.abs(x - was) > min ? Math.sign(x - was) : d;
  seen.set(key, [x, now]);
  return now;
}

// ---------- décor ----------
/** Arbres et haies en petits nuages festonnés : [x, y, rayon]. */
export function foliage(ctx: Ctx, blobs: number[][], [base, dark, light]: string[], seed: number) {
  const puff = (grow: number, dx: number, dy: number, k: number, c: string) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (const [x, y, r] of blobs) for (let i = 0; i < 9; i++) {
      const a = (i / 8) * TAU + x;
      const d = i < 8 ? r * k * 0.66 : 0;
      const q = (i < 8 ? r * 0.4 : r * 0.74) * k + grow;
      const px = x + dx * r + Math.cos(a) * d;
      const py = y + dy * r + Math.sin(a) * d * 0.9;
      ctx.moveTo(px + q, py);
      ctx.arc(px, py, q, 0, TAU);
    }
    ctx.fill();
  };
  puff(2.4, 0, 0.03, 1, shade(dark, 0.84));
  puff(0, 0, 0, 1, dark);
  puff(0, -0.05, -0.12, 0.86, base);
  blobs.forEach(([x, y, r], i) => {
    for (let n = 0; n < 9; n++) {
      const a = hash(seed + i * 5 + n) * TAU;
      const d = r * (0.2 + hash(seed + n * 3 + i) * 0.62);
      const k = 2 + hash(n + i) * 2.6;
      oval(ctx, x - r * 0.12 + Math.cos(a) * d, y - r * 0.2 + Math.sin(a) * d * 0.8, k, k * 0.8, n % 3 ? light : dark);
    }
  });
}

/** Nuage à fond plat. */
export function cloud(ctx: Ctx, x: number, y: number, w: number, c: string) {
  ctx.fillStyle = c;
  ctx.beginPath();
  for (const [dx, dy, r] of [[-0.34, -0.06, 0.13], [-0.16, -0.14, 0.19], [0.08, -0.17, 0.23], [0.29, -0.08, 0.16]]) { ctx.moveTo(x + (dx + r) * w, y + dy * w); ctx.arc(x + dx * w, y + dy * w, r * w, 0, TAU); }
  ctx.roundRect(x - w / 2, y - w * 0.1, w, w * 0.17, w * 0.08);
  ctx.fill();
}

/** Ce qui vole dans l'air : pétales ou feuilles, flocons, lucioles. */
export function drift(ctx: Ctx, kind: 'leaf' | 'snow' | 'firefly', color: string, t: number, n = 14) {
  for (let i = 0; i < n; i++) {
    if (kind === 'firefly') {
      const a = Math.max(0, Math.sin(t * 1.3 + i * 1.9));
      const x = hash(i + 300) * 720 + Math.sin(t * 0.5 + i) * 26;
      const y = 300 + hash(i + 340) * 170 + Math.sin(t * 0.8 + i * 2) * 14;
      if (a > 0.05) { halo(ctx, x, y, 11, `rgba(255,243,160,${0.6 * a})`, 'rgba(255,243,160,0)'); oval(ctx, x, y, 1.8, 1.8, `rgba(255,250,210,${a})`); }
      continue;
    }
    const q = (hash(i + 300) + t * (0.045 + hash(i + 320) * 0.03)) % 1;
    const x = ((hash(i + 360) * 760 + Math.sin(t * 0.9 + i * 2) * 18 + q * 60) % 740) - 10;
    ctx.globalAlpha = Math.min(1, (1 - q) * 5) * 0.9;
    if (kind === 'snow') oval(ctx, x, 60 + q * 430, 2.6 + hash(i) * 1.6, 2.6 + hash(i) * 1.6, color);
    else oval(ctx, x, 60 + q * 430, 4.4, 2.5, color, 0, t * 1.5 + i);
    ctx.globalAlpha = 1;
  }
}

// ---------- chien ----------
const DOG_HEAD = 'M51.4,31.6C51.2,23.4 57,18.4 64.2,18.4C71.2,18.4 76.6,22.8 77.2,29.2C80.8,29.6 84,32.2 84,36.2C84,40.6 80.6,43.6 76,43.6C72.8,45 68.6,45.4 64.8,45.2C57,45 51.6,39.6 51.4,31.6Z';
export const DOG: Look = {
  id: 'chien',
  body: 'M27.2,49.2C30.8,44.8 40.6,44 48.8,44.2C55.6,44.4 61.8,46.2 63.6,51.4C65.2,56.6 62.8,61.4 56.8,62.6C48.8,64 36,64 30,62.8C24.4,61.4 23,53.4 27.2,49.2Z',
  coat: '#d9a066', dark: '#8a5a32', light: '#fff1dc', paw: '#fff1dc', leg: 5.4,
  pivot: [30, 50], wag: 0.3,
  tail: (ctx, l) => {
    tube(ctx, 'M31,51C24,50 18.6,45 20.4,35.6', 4.6, l.coat);
    shape(ctx, 'M19.8,40.4C19.6,38.8 19.9,37.2 20.4,35.6', null, 4.6, l.light);
  },
  marks: (ctx, l) => {
    shape(ctx, 'M30.6,47.2C35.6,44.4 43,43.6 50,43.8C50.4,47.8 47.4,50.8 42.6,51C37.4,51.2 32.4,49.8 30.6,47.2Z', l.dark);
    shape(ctx, 'M32.6,63C37.6,60 46.6,58.8 54.6,57.2C58.6,56.4 61.4,53.4 62,48.4L63.6,51.4C65.2,56.6 62.8,61.4 56.8,62.6C48.8,64 38,64 32.6,63Z', l.light);
  },
  ear: (t) => Math.round(Math.sin(t * 13) * 2),
  head: (ctx, l, mood, blink, ear) => {
    // collier rouge et médaille
    shape(ctx, 'M52.6,44.2C55.4,48.4 61.4,49.8 66,47.4', null, 5.8);
    shape(ctx, 'M52.6,44.2C55.4,48.4 61.4,49.8 66,47.4', null, 2.8, '#e5484d');
    oval(ctx, 61.6, 51, 2.6, 2.6, '#ffd23e', 1.4);
    shape(ctx, DOG_HEAD, l.coat);
    shape(ctx, 'M64.4,19.2C65.6,18.9 66.6,19.5 66.9,20.6L67.6,29.4C66.8,30.2 66,31 65.4,32L63.6,21.2C63.4,20.2 63.7,19.4 64.4,19.2Z', l.light);
    shape(ctx, 'M66.6,39C67.2,33.4 71.4,29.4 77.2,29.2C80.8,29.6 84,32.2 84,36.2C84,40.6 80.6,43.6 76,43.6C72.8,45 68.6,45.4 66.8,44.6C66,43 66.2,40.8 66.6,39Z', l.light);
    shape(ctx, DOG_HEAD, null, 2.4);
    // oreilles qui ballottent
    for (const [px, py, d, s] of [
      [58, 21, 'M57.6,20.2C52.4,19 47.8,23 46.6,29.8C45.8,34.6 46.8,39.4 49.6,40.6C52.2,41.6 54.4,39 55,35C55.6,30.4 57.6,26 60.2,23.2Z', 1],
      [72, 21, 'M71.4,20.4C75.2,19.6 78.6,22 79.6,26.2C80.2,28.8 79.6,31 78,31.4C76.4,31.8 75.2,30 74.6,27.8C74,25.4 73,23.2 71.4,21.6Z', -1],
    ] as const) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ear * 0.025 * s + (mood === 'happy' ? 0.16 * s : 0));
      ctx.translate(-px, -py);
      shape(ctx, d, l.dark, 2.4);
      ctx.restore();
    }
    oval(ctx, 57.8, 25, 2.4, 1.1, 'rgba(255,255,255,0.45)', 0, -0.7);
    cheeks(ctx, [[57, 36.4, 1], [73.4, 36.2, 0.7]]);
    eyes(ctx, [[59.8, 29.8, 1], [70.4, 29.4, 0.92]], mood, blink);
    if (mood === 'happy' || mood === 'open') shape(ctx, 'M78.2,40.4C77.6,42 77.6,43.4 77.8,44.4C78,46.6 82,46.6 82.2,44.4C82.3,43 82,41.6 81.4,40.2Z', '#ff8fa0', 1.3);
    mouth(ctx, 79.8, 39.6, 5, mood === 'happy' ? 'open' : mood);
    shape(ctx, 'M78.2,32.6C78.2,30.5 84.6,30.3 85,32.4C85.4,34.6 83,36.2 81.6,36.2C80,36.2 78.2,34.6 78.2,32.6Z', '#2e1d14', 1);
    oval(ctx, 80.4, 31.9, 1.2, 0.6, 'rgba(255,255,255,0.6)');
  },
};
export const PUPPY: Look = { ...DOG, id: 'chiot', coat: '#f6e2bd', dark: '#d08a43', light: '#fffaf0', paw: '#fffaf0', leg: 6 };
export { hash, INK, limb, oval, shape };
