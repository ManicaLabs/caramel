// Le Long Cou : la girafe reste posée au milieu de la savane, l'enfant guide sa tête ; le cou suit comme un ruban souple.
import { drawBossHealthBar, drawFloatingPopups, drawParticles, spawnParticles, stepFloatingPopups, stepParticles, type AnimParticle, type FloatingPopup } from '../bonusVisuals';
import { drawCompanionTag } from '../levelElements';
import type { ArcadeGameEngine } from '../types';
import { counted, type AnimalGame, type ArcadeInput, type ArcadeRuntime, type AudioFxBridge } from './kit';

type Ctx = CanvasRenderingContext2D;
type Pt = [number, number];
const TAU = Math.PI * 2;
const INK = '#4a2c1a';
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const hash = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// ---------- le terrain ----------
const BASE: Pt = [376, 508];          // naissance du cou
export const HOME: Pt = [376, 330];
const SPEED = 290;
const NECK = 13;
const TONGUE = 150;
/** Étages de feuillage des deux acacias : [x, y, largeur]. */
const CANOPIES = [[112, 118, 236], [84, 254, 188], [118, 396, 176], [612, 104, 236], [638, 234, 188], [596, 376, 184], [362, 46, 230]] as const;
/** Là où pendent feuilles et fruits, sous le feuillage. */
const SLOTS: Pt[] = CANOPIES.flatMap(([x, y, w]) => [[clamp(x - w * 0.3, 62, 658), y + 26] as Pt, [clamp(x + w * 0.3, 62, 658), y + 30] as Pt]);
/** Branches épineuses, du bord vers le milieu : [x du bord, x de la pointe, y]. */
const THORNS = [[0, 146, 334], [720, 582, 184], [0, 128, 192]] as const;
const HIVES: Pt[] = [[548, 268], [190, 146]];
const HIVE_R = 98;
const HIVE_WAIT = 2;
const PERCHES: Pt[] = [[150, 206], [590, 320], [574, 176], [160, 330]];
const GUST_WARN = 1.3;
const GUST = 3;
const AIM = 1.25;
const LOCK = 0.35;

export interface Food { x: number; y: number; slot: number; kind: 'leaf' | 'fruit' | 'gold'; age: number }
export interface Hive { x: number; y: number; heat: number }
interface Boss { x: number; y: number; hp: number; maxHp: number; perch: number; mode: 'come' | 'aim' | 'shoot' | 'tired' | 'leave'; t: number; tx: number; ty: number }
export interface GirafeState {
  time: number; x: number; y: number; vx: number; vy: number; face: number; turn: number;
  neck: { x: number; y: number; vx: number; vy: number }[];
  tongue: { t: number; x: number; y: number; food: Food | null; boss: boolean } | null;
  munch: number; invuln: number; retract: number; prick: number;
  foods: Food[]; eaten: number;
  hives: Hive[]; bees: { x: number; y: number; t: number } | null;
  gust: { dir: number; t: number } | null; gustT: number; wind: number;
  bird: { x: number; y: number; ready: number; goal: Food | null; carry: boolean } | null;
  boss: Boss | null; bossDone: boolean;
  popups: FloatingPopup[]; particles: AnimParticle[];
}
type Rt = ArcadeRuntime<GirafeState>;

export const thornsOf = (level: number) => (THORNS.slice(0, level < 3 ? 0 : level < 5 ? 2 : 3));
const mouthOf = (s: GirafeState): Pt => [s.x + 33 * s.face, s.y + 13];
const dist = (x0: number, y0: number, x1: number, y1: number) => Math.hypot(x0 - x1, y0 - y1);

/** Le cou monte d'abord tout droit, puis se penche vers la tête : on passe au-dessus d'une branche en restant au milieu. */
function curve(s: GirafeState, t: number): Pt {
  const [bx, by] = BASE;
  const dx = s.x - bx, dy = s.y - by, u = 1 - t;
  const ex = s.x - s.face * 10, ey = s.y + 14;
  const p = [bx, bx + 4, s.x - dx * 0.5, ex], q = [by, by + dy * 0.72, s.y - dy * 0.22, ey];
  const mix = (a: number[]) => u * u * u * a[0] + 3 * u * u * t * a[1] + 3 * u * t * t * a[2] + t * t * t * a[3];
  return [mix(p), mix(q)];
}

function grow(s: GirafeState, level: number) {
  while (s.foods.length < 4) {
    const free = SLOTS.map((_, i) => i).filter((i) => !s.foods.some((f) => f.slot === i) && !s.hives.some((h) => dist(SLOTS[i][0], SLOTS[i][1], h.x, h.y) < 56) && dist(SLOTS[i][0], SLOTS[i][1], s.x, s.y) > 110);
    const slot = free[Math.floor(Math.random() * free.length)];
    s.eaten += 1;
    const kind = level >= 3 && s.eaten % 7 === 0 ? 'gold' : s.eaten % 3 === 0 ? 'fruit' : 'leaf';
    s.foods.push({ x: SLOTS[slot][0], y: SLOTS[slot][1], slot, kind, age: 0 });
  }
}

// ---------- sons ----------
const CRUNCH = [{ f: 1900, dur: 0.05, gain: 0.12, noise: true }, { f: 1300, dur: 0.06, at: 0.1, gain: 0.1, noise: true }, { f: 392, to: 587, dur: 0.12, at: 0.03, gain: 0.07, type: 'triangle' as const }];
const SLURP = [{ f: 260, to: 820, dur: 0.17, gain: 0.07 }, { f: 1500, to: 700, dur: 0.12, at: 0.1, gain: 0.04, noise: true }];
const BUZZ = [{ f: 210, to: 250, dur: 0.3, gain: 0.05, type: 'sawtooth' as const }, { f: 230, to: 200, dur: 0.35, at: 0.28, gain: 0.05, type: 'sawtooth' as const }];
const WIND = [{ f: 420, dur: 1.1, gain: 0.07, noise: true }, { f: 700, dur: 1.4, at: 0.7, gain: 0.05, noise: true }];
const GIGGLE = [{ f: 520, to: 680, dur: 0.08, gain: 0.08 }, { f: 580, to: 760, dur: 0.08, at: 0.11, gain: 0.08 }, { f: 640, to: 880, dur: 0.12, at: 0.22, gain: 0.08 }];
const CHIRP = [{ f: 1500, to: 1900, dur: 0.07, gain: 0.05 }, { f: 1700, to: 2100, dur: 0.08, at: 0.1, gain: 0.05 }];

// ---------- règles ----------
const TASTE = { leaf: ['Miam !', '#d9f99d', '#7cc242'], fruit: ['Juteux !', '#ffd9a8', '#ff8a3d'], gold: ['Fruit doré : +2 !', '#fde047', '#facc15'] } as const;
function eat(rt: Rt, f: Food, fx: AudioFxBridge) {
  const s = rt.state;
  if (!s.foods.includes(f)) return;
  s.foods = s.foods.filter((o) => o !== f);
  const [text, color, bits] = TASTE[f.kind];
  rt.count = (rt.count ?? 0) + (f.kind === 'gold' ? 2 : 1);
  rt.score += { leaf: 40, fruit: 60, gold: 120 }[f.kind];
  s.popups.push({ x: f.x, y: f.y - 30, text, color, life: 0.9 });
  spawnParticles(s.particles, f.x, f.y, 8, { color: bits, kind: 'leaf', size: 5 });
  fx.play(CRUNCH);
  if (f.kind === 'gold') fx.bonus();
}

function hurt(rt: Rt, why: string, fx: AudioFxBridge) {
  const s = rt.state;
  if (s.invuln > 0) return;
  rt.lives -= 1;
  s.invuln = 2.6;
  s.retract = 0.8;
  s.tongue = null;
  rt.banner = why;
  spawnParticles(s.particles, s.x, s.y, 9, { color: '#fff3b0' });
  fx.hit();
  if (rt.lives <= 0) {
    rt.status = 'gameover';
    rt.statusText = 'La girafe se repose à l’ombre. On recommence ?';
  }
}

function tickle(rt: Rt, b: Boss, fx: AudioFxBridge) {
  const s = rt.state;
  b.hp -= 1;
  rt.score += 100;
  s.popups.push({ x: b.x, y: b.y - 44, text: 'Guili-guili !', color: '#fbcfe8', life: 1 });
  spawnParticles(s.particles, b.x, b.y, 12, { color: '#f9a8d4' });
  fx.play(GIGGLE);
  if (b.hp <= 0) {
    s.boss = null;
    s.bossDone = true;
    rt.score += 300;
    rt.banner = 'Le Roi Caméléon éclate de rire et s’en va !';
    fx.bonus();
    return;
  }
  b.mode = 'leave';
  b.t = 0.6;
}

function stepBoss(rt: Rt, b: Boss, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  b.t -= dt;
  if (b.mode === 'aim' && b.t > LOCK) { b.tx = s.x; b.ty = s.y; }
  if (b.mode === 'shoot' && Math.abs(b.t - 0.16) < 0.06 && dist(b.tx, b.ty, s.x, s.y) < 38) hurt(rt, 'Slurp ! Bouge la tête quand il te vise.', fx);
  if (b.t > 0) return;
  if (b.mode === 'come') { b.mode = 'aim'; b.t = AIM; fx.warn(); }
  else if (b.mode === 'aim') { b.mode = 'shoot'; b.t = 0.32; fx.play(SLURP); }
  else if (b.mode === 'shoot') { b.mode = 'tired'; b.t = 4; }
  else if (b.mode === 'tired') { b.mode = 'leave'; b.t = 0.6; }
  else {
    // il repart se cacher loin de la tête
    b.perch = (b.perch + 1 + Math.floor(Math.random() * 3)) % 4;
    [b.x, b.y] = PERCHES[b.perch];
    b.mode = 'come';
    b.t = 0.9;
  }
}

function step(rt: Rt, input: ArcadeInput, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  const lv = rt.level;
  s.time += dt;
  for (const key of ['munch', 'invuln', 'retract'] as const) s[key] = Math.max(0, s[key] - dt);
  stepFloatingPopups(s.popups, dt);
  stepParticles(s.particles, dt);

  // ----- vent (niveaux 5 et 6) -----
  if (lv >= 5) {
    if (s.gust) {
      s.gust.t += dt;
      if (s.gust.t > GUST_WARN + GUST) { s.gust = null; s.gustT = 6; }
    } else if ((s.gustT -= dt) <= 0) {
      s.gust = { dir: Math.random() < 0.5 ? -1 : 1, t: 0 };
      rt.banner = s.gust.dir > 0 ? 'Le vent va pousser vers la droite !' : 'Le vent va pousser vers la gauche !';
      fx.play(WIND);
    }
  }
  s.wind += ((s.gust && s.gust.t > GUST_WARN ? s.gust.dir : 0) - s.wind) * Math.min(1, dt * 2.5);

  // ----- la tête -----
  let ix = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let iy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const norm = Math.hypot(ix, iy);
  if (norm > 0) { ix /= norm; iy /= norm; }
  else if (input.pointerDown && input.pointerX !== null && input.pointerY !== null) {
    const dx = input.pointerX - s.x, dy = input.pointerY - s.y, d = Math.hypot(dx, dy);
    if (d > 4) { ix = (dx / d) * Math.min(1, d / 55); iy = (dy / d) * Math.min(1, d / 55); }
  }
  let [wx, wy] = [ix * SPEED, iy * SPEED];
  if (s.retract > 0) { wx = (HOME[0] - s.x) * 4; wy = (HOME[1] - s.y) * 4; }
  const k = 1 - Math.exp(-dt * 8);
  s.vx += (wx + s.wind * 105 - s.vx) * k;
  s.vy += (wy - s.vy) * k;
  s.x = clamp(s.x + s.vx * dt, 46, 674);
  s.y = clamp(s.y + s.vy * dt, 74, 452);
  if (Math.abs(ix) > 0.3) s.turn = Math.sign(ix);
  s.face += (s.turn - s.face) * Math.min(1, dt * 12);
  // le cou : chaque anneau est tiré vers la courbe par un petit ressort, d'où l'ondulation
  s.neck.forEach((p, i) => {
    const [tx, ty] = curve(s, i / (NECK - 1));
    if (i === 0 || i === NECK - 1) { p.x = tx; p.y = ty; return; }
    p.vx += ((tx - p.x) * 300 - p.vx * 21) * dt;
    p.vy += ((ty - p.y) * 300 - p.vy * 21) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  });

  // ----- croquer : du bout du museau, ou de loin avec la langue -----
  if (s.time > 0.05) grow(s, lv);
  for (const f of s.foods) f.age += dt;
  const [mx, my] = mouthOf(s);
  if (s.retract <= 0) {
    const near = s.foods.find((f) => dist(f.x, f.y, mx, my) < 32 || dist(f.x, f.y, s.x, s.y) < 40);
    if (near && s.munch <= 0.1) { s.munch = 0.55; eat(rt, near, fx); }
    if (input.justAction && !s.tongue && s.munch <= 0.15) {
      const f = s.foods.filter((o) => dist(o.x, o.y, mx, my) < TONGUE).sort((a, b) => dist(a.x, a.y, mx, my) - dist(b.x, b.y, mx, my))[0];
      const b = s.boss && s.boss.mode !== 'leave' && s.boss.mode !== 'come' && dist(s.boss.x, s.boss.y, mx, my) < TONGUE + 20 ? s.boss : null;
      s.tongue = { t: 0, x: b?.x ?? f?.x ?? mx + s.face * 90, y: b?.y ?? f?.y ?? my - 24, food: b ? null : f ?? null, boss: Boolean(b) };
      if (Math.abs(s.tongue.x - s.x) > 16) s.turn = Math.sign(s.tongue.x - s.x);
      fx.play(SLURP);
    }
  }
  if (s.tongue) {
    const before = s.tongue.t;
    s.tongue.t += dt / 0.34;
    if (before < 0.5 && s.tongue.t >= 0.5) {
      if (s.tongue.food) { eat(rt, s.tongue.food, fx); s.munch = 0.55; }
      if (s.tongue.boss && s.boss) tickle(rt, s.boss, fx);
    }
    if (s.tongue.t >= 1) s.tongue = null;
  }

  // ----- ruches (dès le niveau 2) : on peut passer, pas s'attarder -----
  const count = lv < 2 ? 0 : lv < 5 ? 1 : 2;
  while (s.hives.length < count) s.hives.push({ x: HIVES[s.hives.length][0], y: HIVES[s.hives.length][1], heat: 0 });
  // le caméléon fait peur aux abeilles : tant qu'il est là, les ruches dorment
  for (const h of s.hives) {
    const close = dist(h.x, h.y, s.x, s.y) < HIVE_R && s.invuln <= 0 && !s.bees && !s.boss;
    const before = h.heat;
    h.heat = clamp(h.heat + (close ? dt / HIVE_WAIT : -dt / 1.2), 0, 1);
    if (before < 0.3 && h.heat >= 0.3) fx.play(BUZZ);
    if (h.heat >= 1) {
      h.heat = 0;
      s.bees = { x: h.x, y: h.y + 20, t: 4.2 };
      rt.banner = 'Les abeilles sortent ! Éloigne vite ta tête.';
      fx.play(BUZZ);
    }
  }
  if (s.bees) {
    const b = s.bees;
    b.t -= dt;
    const d = Math.max(1, dist(b.x, b.y, s.x, s.y));
    const v = Math.min(d, (125 + lv * 7) * dt);
    b.x += ((s.x - b.x) / d) * v;
    b.y += ((s.y - b.y) / d) * v;
    if (d < 34 && s.invuln <= 0) { hurt(rt, 'Bzz ! Ne reste pas trop près de la ruche.', fx); b.t = 0; }
    if (b.t <= 0) s.bees = null;
  }

  // ----- branches épineuses (dès le niveau 3) : pour la tête et le haut du cou -----
  // un frôlement prévient (tout rougit), rester dessus une demi-seconde pique
  const pricked = s.invuln <= 0 && thornsOf(lv).some(([edge, tip, y]) =>
    s.neck.some((p, i) => i > 5 && Math.abs(p.y - y) < 20 && (edge === 0 ? p.x < tip + 6 : p.x > tip - 6)));
  if (pricked && s.prick === 0) fx.warn();
  s.prick = pricked ? s.prick + dt : Math.max(0, s.prick - dt * 1.5);
  if (s.prick > 0.5) { s.prick = 0; hurt(rt, 'Aïe, ça pique ! Passe par le milieu.', fx); }

  // ----- le pique-bœuf : après quatre bouchées, il en rapporte une -----
  if (lv >= 2) {
    const seat = s.neck[5];
    const b = (s.bird ??= { x: seat.x - 60, y: seat.y - 60, ready: 0, goal: null, carry: false });
    if (b.goal && !s.foods.includes(b.goal)) b.goal = null;
    const done = rt.count ?? 0;
    if (!b.goal && done - b.ready >= 5) {
      b.goal = [...s.foods].filter((f) => f.kind !== 'gold').sort((p, q) => dist(q.x, q.y, s.x, s.y) - dist(p.x, p.y, s.x, s.y))[0] ?? null;
      if (b.goal) fx.play(CHIRP);
    }
    const [tx, ty] = b.goal ? [b.goal.x, b.goal.y - 14] : [seat.x - 32, seat.y - 12];
    const d = dist(b.x, b.y, tx, ty);
    const v = b.goal || d > 60 ? Math.min(d, 230 * dt) : d * Math.min(1, dt * 14);
    if (d > 0.1) { b.x += ((tx - b.x) / d) * v; b.y += ((ty - b.y) / d) * v; }
    if (b.goal && d < 12) { eat(rt, b.goal, fx); b.goal = null; b.ready = rt.count ?? 0; }
  }

  // ----- le Roi Caméléon (niveaux 4 et 6), à mi-chemin -----
  if (!s.boss && !s.bossDone && (lv === 4 || lv === 6) && rt.goal && (rt.count ?? 0) >= rt.goal / 2) {
    s.boss = { x: PERCHES[0][0], y: PERCHES[0][1], hp: 3, maxHp: 3, perch: 0, mode: 'come', t: 1.4, tx: s.x, ty: s.y };
    rt.banner = 'Le Roi Caméléon ! Chatouille-le avec ta langue.';
    fx.roar();
  }
  if (s.boss) stepBoss(rt, s.boss, dt, fx);

  const len = s.neck.reduce((a, p, i) => (i ? a + dist(p.x, p.y, s.neck[i - 1].x, s.neck[i - 1].y) : 0), 0);
  rt.metrics = [{ label: 'Cou', value: `${(len / 70).toFixed(1).replace('.', ',')} m` }];
}

// ---------- pinceaux ----------
const paths = new Map<string, Path2D>();
function shape(ctx: Ctx, d: string, fill: string | CanvasGradient | null, w = 0, stroke = INK) {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(p); }
}
function oval(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string | null, w = 0, rot = 0, stroke = INK) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
}
function stroke(ctx: Ctx, w: number, color: string, trace: () => void) {
  ctx.beginPath();
  trace();
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.stroke();
}
const inked = (ctx: Ctx, w: number, color: string, trace: () => void) => { stroke(ctx, w + 5, INK, trace); stroke(ctx, w, color, trace); };
const vertical = (ctx: Ctx, y0: number, y1: number, stops: string[]) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
};
const LEAF = 'M0,0C8,-8 26,-9 40,0C26,7 8,7 0,0Z';
function leaf(ctx: Ctx, x: number, y: number, len: number, rot: number, fill: string, w = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(len / 40, len / 40);
  shape(ctx, LEAF, fill, w);
  ctx.restore();
}

// ---------- décor ----------
interface Light { sky: string[]; sun: string; glow: string; hill: [string, string, string]; grass: [string, string]; leaves: [string, string, string]; night: number }
const LIGHTS: Light[] = [
  { sky: ['#7fd0f2', '#bfe8f2', '#fdf0c8'], sun: '#fffbe0', glow: '255,250,210', hill: ['#b9cfd8', '#cfc98a', '#dcb95c'], grass: ['#e8c25a', '#b98a34'], leaves: ['#4f8f3a', '#74b548', '#a4d65e'], night: 0 },
  { sky: ['#8fd3e8', '#d5ecd8', '#ffe9ae'], sun: '#fff7cf', glow: '255,240,180', hill: ['#b3c6cc', '#cdbf78', '#deb04f'], grass: ['#e6b850', '#b47f30'], leaves: ['#558c37', '#7eb143', '#b0d35c'], night: 0 },
  { sky: ['#f7b267', '#fbd08a', '#fff0c0'], sun: '#fff6d0', glow: '255,232,160', hill: ['#cfa58e', '#d19a55', '#d98a3c'], grass: ['#dd9c40', '#a3662a'], leaves: ['#5f8034', '#8ba63d', '#bfc655'], night: 0 },
  { sky: ['#f0805a', '#f9ac6a', '#ffe0a0'], sun: '#fff0b8', glow: '255,215,140', hill: ['#c48078', '#c4713f', '#c4612e'], grass: ['#c97a34', '#8c4a22'], leaves: ['#5a6f33', '#869439', '#bcb552'], night: 0 },
  { sky: ['#8d9fc4', '#c9b8bf', '#f2d2a4'], sun: '#fff3d0', glow: '255,235,190', hill: ['#96a0b4', '#b39a72', '#b58a4a'], grass: ['#bf9446', '#80602e'], leaves: ['#4c7544', '#6f9850', '#9dbd66'], night: 0 },
  { sky: ['#1f2a5c', '#4a4684', '#a8688e'], sun: '#fdf6dc', glow: '225,225,255', hill: ['#4b4f86', '#5b4a78', '#4b3c62'], grass: ['#5a4a66', '#2f2a48'], leaves: ['#2f5550', '#467a62', '#74a378'], night: 1 },
];
const scenes = new Map<number, HTMLCanvasElement>();
function acacia(ctx: Ctx, x: number, k: number, color: string) {
  stroke(ctx, 6 * k, color, () => { ctx.moveTo(x, 500); ctx.quadraticCurveTo(x + 3 * k, 500 - 30 * k, x - 4 * k, 500 - 52 * k); ctx.moveTo(x, 500 - 34 * k); ctx.lineTo(x + 26 * k, 500 - 62 * k); });
  for (const [dx, dy, w] of [[-10, -60, 44], [24, -68, 34], [2, -72, 30]]) oval(ctx, x + dx * k, 500 + dy * k, w * k, 9 * k, color);
}
/** Ciel, montagne, savane et les deux grands acacias : peints une seule fois par niveau. */
function scene(level: number): HTMLCanvasElement {
  let c = scenes.get(level);
  if (c) return c;
  scenes.set(level, (c = document.createElement('canvas')));
  c.width = 1080;
  c.height = 960;
  const ctx = c.getContext('2d')!;
  ctx.scale(1.5, 1.5);
  const p = LIGHTS[level - 1];
  ctx.fillStyle = vertical(ctx, 0, 500, p.sky);
  ctx.fillRect(0, 0, 720, 640);
  if (p.night) for (let i = 0; i < 70; i++) oval(ctx, hash(i) * 720, hash(i + 90) * 330, 0.8 + hash(i + 40) * 1.4, 0.8 + hash(i + 40) * 1.4, 'rgba(255,255,255,0.85)');
  const [sx, sy, sr] = p.night ? [452, 190, 34] : [452, 210 + level * 28, 50];
  const g = ctx.createRadialGradient(sx, sy, 16, sx, sy, 250);
  g.addColorStop(0, `rgba(${p.glow},0.9)`);
  g.addColorStop(1, `rgba(${p.glow},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 720, 640);
  oval(ctx, sx, sy, sr, sr, p.sun);
  // la grande montagne enneigée
  shape(ctx, 'M90,500C190,470 236,398 282,364C300,352 336,352 356,364C410,402 460,470 580,500Z', p.hill[0]);
  shape(ctx, 'M250,390C262,378 272,370 282,364C300,352 336,352 356,364C368,372 380,382 392,394C380,390 374,402 362,396C352,390 346,404 334,398C322,392 314,406 302,398C290,392 284,404 272,396C264,392 258,392 250,390Z', 'rgba(255,255,255,0.85)');
  ctx.fillStyle = p.hill[1];
  ctx.beginPath(); ctx.moveTo(0, 640);
  for (let x = 0; x <= 720; x += 20) ctx.lineTo(x, 486 - Math.sin(x * 0.008 + 1) * 14 - Math.sin(x * 0.021) * 5);
  ctx.lineTo(720, 640); ctx.fill();
  for (const [x, k] of [[214, 0.8], [276, 0.55], [494, 0.9], [452, 0.5], [330, 0.45]]) acacia(ctx, x, k, p.hill[2]);
  ctx.fillStyle = vertical(ctx, 498, 640, p.grass);
  ctx.beginPath(); ctx.moveTo(0, 640);
  for (let x = 0; x <= 720; x += 20) ctx.lineTo(x, 506 + Math.sin(x * 0.012) * 8);
  ctx.lineTo(720, 640); ctx.fill();

  // les deux acacias du jeu
  const canopyArch = () => { ctx.moveTo(40, 170); ctx.quadraticCurveTo(130, 44, 360, 40); ctx.quadraticCurveTo(590, 44, 680, 170); };
  const [bark, light] = p.night ? ['#4a3a4c', '#6d5868'] : ['#8a5a3a', '#b17c50'];
  stroke(ctx, 19, INK, canopyArch); stroke(ctx, 14, bark, canopyArch);
  for (const m of [1, -1]) {
    ctx.save();
    if (m < 0) { ctx.translate(720, 0); ctx.scale(-1, 1); }
    const trunk = () => { ctx.moveTo(16, 620); ctx.bezierCurveTo(44, 500, 6, 420, 30, 330); ctx.bezierCurveTo(44, 260, 20, 210, 58, 130); };
    const arms = () => { ctx.moveTo(26, 450); ctx.quadraticCurveTo(50, 412, 120, 402); ctx.moveTo(30, 320); ctx.quadraticCurveTo(50, 276, 110, 262); ctx.moveTo(44, 170); ctx.quadraticCurveTo(80, 140, 150, 126); };
    stroke(ctx, 41, INK, trunk); stroke(ctx, 17, INK, arms); stroke(ctx, 36, bark, trunk); stroke(ctx, 12, bark, arms);
    ctx.translate(-8, 0); stroke(ctx, 8, light, trunk);
    ctx.restore();
  }
  // feuillage en étages plats, plus clair vers la lumière
  CANOPIES.forEach(([x, y, w], n) => {
    const puffs = Array.from({ length: 9 }, (_, i) => [x + (i / 8 - 0.5) * w, y - Math.sin((i / 8) * Math.PI) * 16 + hash(i + n * 11) * 8, 20 + Math.sin((i / 8) * Math.PI) * 12 + hash(i + n * 5) * 6]);
    for (const [px, py, r] of puffs) oval(ctx, px, py + 4, r + 3, r * 0.72 + 3, INK);
    for (const [px, py, r] of puffs) oval(ctx, px, py + 4, r, r * 0.72, p.leaves[0]);
    for (const [px, py, r] of puffs) oval(ctx, px, py - 3, r * 0.86, r * 0.5, p.leaves[1]);
    for (const [px, py, r] of puffs) oval(ctx, px - 3, py - 9, r * 0.5, r * 0.22, p.leaves[2]);
    for (let i = 0; i < 16; i++) leaf(ctx, x + (hash(i + n * 31) - 0.5) * w, y + 6 + hash(i + n * 17) * 10, 13, Math.PI / 2 + (hash(i + n * 3) - 0.5) * 1.6, i % 2 ? p.leaves[1] : p.leaves[0]);
  });
  return c;
}

function drawFood(ctx: Ctx, s: GirafeState, f: Food, close: boolean) {
  const pop = Math.min(1, f.age * 4);
  const k = pop * (close ? 1.12 + Math.sin(s.time * 10) * 0.05 : 1);
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(Math.sin(s.time * 1.8 + f.slot) * 0.08 - s.wind * 0.35);
  ctx.scale(k, k);
  oval(ctx, 0, 0, 34, 34, f.kind === 'gold' ? 'rgba(255,240,140,0.6)' : 'rgba(255,255,225,0.42)');
  if (f.kind === 'leaf') {
    // rameau d'acacia : petites feuilles en deux rangs
    stroke(ctx, 3.4, '#4d7a2e', () => { ctx.moveTo(0, -24); ctx.quadraticCurveTo(3, 0, 0, 22); });
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) leaf(ctx, 1, -15 + i * 11, 25 - i * 2, sd > 0 ? 0.42 : Math.PI - 0.42, i % 2 ? '#8fdc4a' : '#b2ee66', 3);
    leaf(ctx, 0, 14, 20, Math.PI / 2, '#b2ee66', 3);
  } else {
    const gold = f.kind === 'gold';
    stroke(ctx, 3.6, '#6b4a24', () => { ctx.moveTo(0, -26); ctx.lineTo(0, -12); });
    oval(ctx, 0, 3, 18, 19, gold ? '#ffd23a' : '#ff8a3d', 3);
    oval(ctx, 5, 8, 10, 11, gold ? '#ffb514' : '#f2622e');
    oval(ctx, -6, -4, 5, 3.4, 'rgba(255,255,255,0.75)', 0, -0.6);
    leaf(ctx, 0, -15, 22, -0.4, '#8fdc4a', 3);
    if (gold) for (let i = 0; i < 3; i++) { const a = s.time * 2 + (i * TAU) / 3; oval(ctx, Math.cos(a) * 26, Math.sin(a) * 26, 2.6, 2.6, '#fff8c8'); }
  }
  ctx.restore();
}

function drawThorn(ctx: Ctx, s: GirafeState, edge: number, tip: number, y: number) {
  const near = s.neck.reduce((m, p) => Math.min(m, Math.hypot(Math.max(0, edge === 0 ? p.x - tip : tip - p.x), p.y - y)), 999);
  const alert = clamp((70 - near) / 40, 0, 1);
  const dir = edge === 0 ? 1 : -1;
  const w = Math.abs(tip - edge);
  ctx.save();
  ctx.translate(edge, y);
  ctx.scale(dir, 1);
  const line = () => { ctx.moveTo(-10, 6); ctx.bezierCurveTo(w * 0.3, -9, w * 0.6, 10, w, 0); };
  if (alert > 0) { ctx.globalAlpha = alert * (0.45 + Math.sin(s.time * 12) * 0.15); stroke(ctx, 44, '#ff6a4a', line); ctx.globalAlpha = 1; }
  for (let i = 0; i < Math.floor(w / 17); i++) {
    const x = 12 + i * 17, up = i % 2 ? 1 : -1;
    ctx.save(); ctx.translate(x, Math.sin(x * 0.04) * 3); ctx.rotate(up > 0 ? 0.25 : -0.25);
    shape(ctx, up > 0 ? 'M-6,0L2,24L8,0Z' : 'M-6,0L2,-24L8,0Z', '#fff3da', 2.6);
    ctx.restore();
  }
  stroke(ctx, 16, INK, line); stroke(ctx, 11, '#8c4a5a', line); ctx.translate(0, -2.5); stroke(ctx, 3, '#c07a80', line);
  ctx.restore();
}

function drawHive(ctx: Ctx, s: GirafeState, h: Hive) {
  ctx.save();
  if (s.boss) ctx.globalAlpha = 0;
  ctx.setLineDash([9, 9]);
  ctx.lineDashOffset = -s.time * 14;
  oval(ctx, h.x, h.y, HIVE_R - 22, HIVE_R - 22, `rgba(255,190,60,${0.07 + h.heat * 0.22})`, 2.6, 0, `rgba(255,${200 - h.heat * 130},70,${0.4 + h.heat * 0.5})`);
  ctx.restore();
  ctx.save();
  if (s.boss) ctx.globalAlpha = 0.4;
  ctx.translate(h.x, h.y - 26);
  ctx.rotate(Math.sin(s.time * (h.heat > 0.1 ? 34 : 1.6)) * (0.03 + h.heat * 0.09));
  stroke(ctx, 5, INK, () => { ctx.moveTo(0, -16); ctx.lineTo(0, 0); });
  const hive = 'M-10,0H10C24,4 30,16 28,28C27,42 16,54 0,56C-16,54 -27,42 -28,28C-30,16 -24,4 -10,0Z';
  shape(ctx, hive, '#f2b13c');
  shape(ctx, 'M-25,14Q0,22 25,14M-28,28Q0,37 28,28M-23,42Q0,50 23,42', null, 3, '#c9801e');
  shape(ctx, hive, null, 3.2);
  oval(ctx, 0, 33, 8, 8, '#5b3417', 2.6);
  oval(ctx, -14, 11, 6, 3.4, 'rgba(255,255,255,0.5)', 0, -0.6);
  ctx.restore();
  if (h.heat > 0.02) stroke(ctx, 7, h.heat > 0.6 ? '#ff5a3c' : '#ffc03a', () => ctx.arc(h.x, h.y, 42, -Math.PI / 2, -Math.PI / 2 + TAU * h.heat));
  if (!s.bees && !s.boss) for (let i = 0; i < 2; i++) bee(ctx, h.x + Math.cos(s.time * 2.3 + i * 3) * 40, h.y + Math.sin(s.time * 3.1 + i * 2) * 20, s.time + i, 0.75);
}
function bee(ctx: Ctx, x: number, y: number, time: number, k: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  for (const r of [-0.5, 0.5]) oval(ctx, r * 8, -10, 5, 8, 'rgba(255,255,255,0.85)', 1.6, r + Math.sin(time * 50) * 0.3);
  oval(ctx, 0, 0, 12, 9, '#ffcf33', 2.4);
  stroke(ctx, 3.4, INK, () => { ctx.moveTo(-3, -7); ctx.lineTo(-3, 7); ctx.moveTo(3, -7); ctx.lineTo(3, 7); });
  oval(ctx, 9, -2, 1.8, 2.2, INK);
  ctx.restore();
}

// ---------- la girafe ----------
const COAT = '#f6c65b', SPOT = '#a9622c', BELLY = '#fff1cf';
const SPOTS = ['M-9,-7L6,-10L11,2L2,10L-10,6Z', 'M-8,-9L8,-6L10,6L-2,9L-11,2Z', 'M-10,-4L0,-10L10,-3L7,8L-7,8Z'];
const widthAt = (t: number) => 25 - 9 * t;
const swing = (s: GirafeState, i: number) => {
  const a = s.neck[Math.max(0, i - 1)], b = s.neck[Math.min(NECK - 1, i + 1)];
  const d = Math.max(1, dist(a.x, a.y, b.x, b.y));
  return [(b.x - a.x) / d, (b.y - a.y) / d];
};
/** Courbe lisse par les milieux des points. */
function smooth(ctx: Ctx, pts: Pt[], start = true) {
  if (start) ctx.moveTo(pts[0][0], pts[0][1]); else ctx.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
}

function drawBody(ctx: Ctx, s: GirafeState) {
  const t = s.time;
  oval(ctx, 318, 634, 118, 14, 'rgba(70,40,20,0.28)');
  // queue qui chasse les mouches
  const w = Math.sin(t * 2.1) * 12;
  inked(ctx, 6, COAT, () => { ctx.moveTo(238, 530); ctx.quadraticCurveTo(212, 540, 210 + w * 0.5, 578); });
  ctx.save(); ctx.translate(210 + w * 0.5, 576); ctx.rotate(w * 0.02); shape(ctx, 'M-4,0C-12,12 -10,24 -2,34C8,26 12,12 5,0Z', SPOT, 3); ctx.restore();
  for (const [x, far] of [[262, 1], [372, 1], [284, 0], [394, 0]]) {
    ctx.fillStyle = far ? '#c99a40' : COAT;
    ctx.beginPath(); ctx.roundRect(x - 10, 566, 21, 66, 6); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.fillStyle = far ? '#d8c9a4' : BELLY; ctx.fillRect(x - 8.4, 596, 17.8, 20);
    ctx.fillStyle = '#6b3f22'; ctx.beginPath(); ctx.roundRect(x - 11, 616, 23, 17, 5); ctx.fill(); ctx.stroke();
  }
  const breathe = Math.sin(t * 1.8) * 1.6;
  const body = () => { ctx.beginPath(); ctx.moveTo(236, 548); ctx.bezierCurveTo(232, 506, 290, 494 - breathe, 344, 486); ctx.bezierCurveTo(392, 474, 414, 500, 413, 540); ctx.bezierCurveTo(412, 584, 372, 592, 324, 592); ctx.bezierCurveTo(272, 592, 238, 586, 236, 548); };
  body(); ctx.fillStyle = COAT; ctx.fill();
  ctx.save(); ctx.clip();
  oval(ctx, 326, 594, 84, 16, BELLY);
  for (const [i, x, y, k] of [[0, 262, 534, 1.5], [1, 296, 516, 1.5], [2, 330, 540, 1.6], [0, 292, 558, 1.4], [1, 350, 506, 1.5], [2, 376, 552, 1.5], [0, 392, 516, 1.4], [1, 246, 566, 1.1], [2, 346, 572, 1.1]]) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); shape(ctx, SPOTS[i], SPOT); ctx.restore();
  }
  ctx.restore();
  body(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
}

function drawNeck(ctx: Ctx, s: GirafeState) {
  const L: Pt[] = [], R: Pt[] = [], M: Pt[] = [];
  s.neck.forEach((p, i) => {
    const t = i / (NECK - 1), [tx, ty] = swing(s, i), w = widthAt(t);
    L.push([p.x + ty * w, p.y - tx * w]);
    R.push([p.x - ty * w, p.y + tx * w]);
    // la crinière reste derrière la tête, même quand la girafe se retourne
    const side = 1 + (s.face - 1) * t;
    M.push([p.x + ty * (w + 2) * side, p.y - tx * (w + 2) * side]);
  });
  const mane = M.slice(1);
  stroke(ctx, 17, INK, () => smooth(ctx, mane)); stroke(ctx, 11, SPOT, () => smooth(ctx, mane));
  const outline = () => { ctx.beginPath(); smooth(ctx, L); smooth(ctx, [...R].reverse(), false); ctx.closePath(); };
  outline(); ctx.fillStyle = COAT; ctx.fill();
  ctx.save(); ctx.clip();
  for (let i = 0; i < 11; i++) {
    const t = 0.03 + i * 0.088, f = t * (NECK - 1), a = Math.min(NECK - 2, Math.floor(f)), u = f - a;
    const p = s.neck[a], q = s.neck[a + 1], [tx, ty] = swing(s, a);
    const off = (i % 2 ? 0.52 : -0.52) * widthAt(t);
    ctx.save();
    ctx.translate(p.x + (q.x - p.x) * u + ty * off, p.y + (q.y - p.y) * u - tx * off);
    ctx.rotate(Math.atan2(ty, tx) + Math.PI / 2);
    // les taches s'étirent avec le cou
    const pull = clamp(dist(p.x, p.y, q.x, q.y) / 24, 0.7, 1.5);
    ctx.scale(1.3 - t * 0.45, (1.3 - t * 0.35) * pull);
    shape(ctx, SPOTS[i % 3], SPOT);
    ctx.restore();
  }
  ctx.restore();
  stroke(ctx, 4, INK, () => smooth(ctx, L.slice(1))); stroke(ctx, 4, INK, () => smooth(ctx, R.slice(1)));
  // raccord avec l'épaule
  oval(ctx, BASE[0] - 2, BASE[1] + 14, 23, 17, COAT);
  ctx.save(); ctx.translate(BASE[0] - 6, BASE[1] + 12); shape(ctx, SPOTS[2], SPOT); ctx.restore();
}

const HEAD = 'M50.6,17.4C50.6,10 55.6,5.6 62.4,5.6C69,5.6 73.8,9.6 74.2,16.4C74.4,24 69.6,29 62.4,29C55.2,29 50.6,24.4 50.6,17.4Z';
const MUZZLE = 'M68.6,18.4C70.4,16.4 73.4,15.8 76.6,16C82,16.4 86.2,19.6 86.2,24C86.2,28.6 82,31 76.4,31C71,31 66.6,29 66.2,24.8C66,22.2 67,20 68.6,18.4Z';
function drawHead(ctx: Ctx, s: GirafeState, mood: 'open' | 'munch' | 'ouch') {
  const flip = Math.abs(s.face) < 0.2 ? 0.2 * Math.sign(s.face || 1) : s.face;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(1.85 * flip, 1.85);
  ctx.rotate(clamp(s.vy / 900, -0.3, 0.3) + (mood === 'munch' ? Math.sin(s.time * 22) * 0.05 : Math.sin(s.time * 1.6) * 0.03));
  ctx.translate(-63, -17);
  const flap = Math.sin(s.time * 2.4) * 0.12 + (mood === 'ouch' ? 0.5 : 0);
  for (const [ox, oy, r, d, inner] of [
    [54, 12, -flap, 'M53,13.4C48.4,14.6 42.8,13 39.8,8.4C44.8,5.6 51,6.6 54.4,10.4Z', 'M51.4,11.8C48.4,12.2 45.2,11.2 43.2,9.2C46.2,8.2 49.4,8.8 51.4,11.8Z'],
    [71, 11, flap, 'M70.8,10C73.4,5.6 78.6,3.6 83.4,5.4C81.6,10.4 76.6,13.2 72,12.8Z', 'M73.4,10.4C75.2,7.8 77.8,6.6 80.4,6.8C79,9.4 76.4,10.8 73.4,10.4Z'],
  ] as const) { ctx.save(); ctx.translate(ox, oy); ctx.rotate(r); ctx.translate(-ox, -oy); shape(ctx, d, COAT, 2.2); shape(ctx, inner, '#f0b3a0'); ctx.restore(); }
  for (const [x, dx] of [[58.4, -1.6], [66.6, 1.4]]) {
    const horn = () => { ctx.moveTo(x, 8); ctx.lineTo(x + dx, 1); };
    stroke(ctx, 5, INK, horn); stroke(ctx, 2.6, COAT, horn); oval(ctx, x + dx, 0, 2.7, 2.7, SPOT, 2);
  }
  shape(ctx, HEAD, COAT, 2.2);
  shape(ctx, 'M59.6,8.4L64.8,7.8L65.6,11L62.2,12.8L59.4,11.2Z', SPOT);
  shape(ctx, MUZZLE, '#fbe3a6', 2.2);
  shape(ctx, 'M68.4,18.6C66.4,20.6 65.8,23 66.4,25.6', null, 3, '#fbe3a6');
  oval(ctx, 79.4, 21.4, 1, 1.3, '#8a5a34'); oval(ctx, 83.4, 21.8, 0.8, 1.1, '#8a5a34');
  oval(ctx, 55.4, 23.4, 2.6, 1.6, 'rgba(255,130,150,0.55)');
  const blink = s.time % 3.6 < 0.12;
  for (const [x, y, k] of [[58.2, 17.4, 1.12], [69, 16.6, 1]] as const) {
    if (mood === 'ouch') shape(ctx, x < 60 ? 'M56,15.4L60,17.6L56,19.8' : 'M71,14.6L67,16.8L71,19', null, 1.7);
    else if (mood === 'munch' || blink) stroke(ctx, 1.7, INK, () => ctx.arc(x, y + 1.4, 2.8 * k, Math.PI * 1.1, Math.PI * 1.9));
    else { oval(ctx, x, y, 2.7 * k, 3.4 * k, '#2b1810'); oval(ctx, x - 0.95, y - 1.25, 1.15, 1.15, '#fff'); oval(ctx, x + 0.95, y + 1.25, 0.5, 0.5, '#fff'); }
  }
  shape(ctx, 'M55.4,15.2L52.8,13.8M55.2,17.2L52.2,16.8M71.8,14.6L74.2,13M72.2,16.6L74.8,15.8', null, 1.3);
  if (mood === 'munch') {
    oval(ctx, 78, 26.6, 2.6, 1 + Math.abs(Math.sin(s.time * 20)) * 1.7, '#8c3b30', 1.2);
    leaf(ctx, 79, 27, 9, 0.4, '#a2e25a', 1.6);
  } else if (mood === 'ouch' || s.tongue) oval(ctx, 80, 26.4, 2.2, 2, '#8c3b30', 1.2);
  else shape(ctx, 'M74.6,25.8Q78,29 81.6,25.6', null, 1.5);
  ctx.restore();
}

function drawTongue(ctx: Ctx, s: GirafeState) {
  if (!s.tongue) return;
  const [mx, my] = mouthOf(s);
  const k = Math.sin(clamp(s.tongue.t, 0, 1) * Math.PI);
  const x = mx + (s.tongue.x - mx) * k, y = my + (s.tongue.y - my) * k;
  inked(ctx, 9, '#7a6fc0', () => { ctx.moveTo(mx - s.face * 6, my); ctx.quadraticCurveTo((mx + x) / 2, (my + y) / 2 + 16 * k, x, y); });
  oval(ctx, x, y, 7, 7, '#9c92dd', 2.6);
}

// ---------- les voisins ----------
function drawBird(ctx: Ctx, s: GirafeState, x: number, y: number, flying: boolean, face: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * 1.15, 1.15);
  shape(ctx, 'M-10,2L-24,6L-22,-1Z', '#6d5340', 2.4);
  shape(ctx, 'M-12,2C-13,-8 -4,-13 5,-13C13,-13 16,-7 14,-1C12,8 4,12 -3,11C-9,10 -12,7 -12,2Z', '#8f7055', 2.6);
  oval(ctx, 1, 5, 8, 4.6, '#f3dfb4');
  shape(ctx, 'M13,-8L25,-5L13,-1Z', '#f0483a', 2.2);
  oval(ctx, 7, -6, 3.8, 3.8, '#ffd84a', 1.6); oval(ctx, 7.6, -6, 1.9, 2.2, '#2b1810');
  ctx.rotate(flying ? Math.sin(s.time * 26) * 0.9 : 0.1);
  shape(ctx, 'M2,-2C-6,-12 -18,-10 -22,-4C-14,2 -6,4 2,-2Z', '#6d5340', 2.4);
  ctx.restore();
}

function drawChameleon(ctx: Ctx, s: GirafeState, b: Boss) {
  const face = b.x < 360 ? 1 : -1;
  const show = b.mode === 'come' ? 1 - clamp(b.t / 0.9, 0, 1) : b.mode === 'leave' ? clamp(b.t / 0.6, 0, 1) : 1;
  const mouth: Pt = [b.x + face * 40, b.y - 10];
  if (b.mode === 'aim') {
    const locked = b.t <= LOCK;
    ctx.save();
    ctx.setLineDash([4, 14]);
    stroke(ctx, 6, locked ? '#ff3b4e' : '#fff2a0', () => { ctx.moveTo(mouth[0], mouth[1]); ctx.lineTo(b.tx, b.ty); });
    ctx.restore();
    oval(ctx, b.tx, b.ty, 46 - (1 - b.t / AIM) * 8, 46 - (1 - b.t / AIM) * 8, null, 4.5, 0, locked ? '#ff3b4e' : '#fff2a0');
  }
  if (b.mode === 'shoot') {
    const k = Math.sin((1 - clamp(b.t / 0.32, 0, 1)) * Math.PI);
    const x = mouth[0] + (b.tx - mouth[0]) * k, y = mouth[1] + (b.ty - mouth[1]) * k;
    inked(ctx, 9, '#ff7fa0', () => { ctx.moveTo(mouth[0], mouth[1]); ctx.lineTo(x, y); });
    oval(ctx, x, y, 13, 13, '#ff5a86', 3);
  }
  // perchoir
  inked(ctx, 9, '#8a5a3a', () => { ctx.moveTo(b.x < 360 ? b.x - 100 : b.x + 100, b.y + 34); ctx.lineTo(b.x + face * 46, b.y + 28); });
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(face * 1.2, 1.2);
  ctx.globalAlpha = 0.18 + show * 0.82;
  const hue = (s.time * 60) % 360;
  const [skin, dark] = show < 1 ? ['#7fb04c', '#5f8f38'] : [`hsl(${hue},68%,62%)`, `hsl(${(hue + 40) % 360},62%,46%)`];
  // queue en spirale
  inked(ctx, 7, dark, () => { ctx.moveTo(-24, 10); for (let i = 0; i <= 26; i++) { const a = 0.4 + i * 0.36, r = 21 - i * 0.72; ctx.lineTo(-38 + Math.cos(a) * r, 16 + Math.sin(a) * r); } });
  for (const x of [-14, 12]) inked(ctx, 6, dark, () => { ctx.moveTo(x, 10); ctx.lineTo(x - 5, 18); ctx.lineTo(x + 2, 25); });
  shape(ctx, 'M-28,10C-28,-10 -12,-18 4,-16C18,-14 24,-4 22,6C18,18 -4,20 -16,18C-24,17 -28,15 -28,10Z', skin, 3);
  for (let i = 0; i < 4; i++) oval(ctx, -17 + i * 10, 2 + (i % 2) * 5, 3.6, 5.6, dark);
  shape(ctx, 'M8,-12C4,-30 14,-40 24,-34C38,-32 46,-18 42,-6C36,4 20,8 12,0C8,-4 8,-8 8,-12Z', skin, 3);
  oval(ctx, 25, -20, 10.5, 10.5, dark, 2.8);
  if (b.mode === 'tired') shape(ctx, 'M20,-24L30,-16M30,-24L20,-16', null, 2.8);
  else { oval(ctx, 27, -20, 6, 6, '#fff', 1.8); oval(ctx, 28.6, -20, 3, 3.4, '#2b1810'); }
  if (b.mode === 'tired') oval(ctx, 34, -4, 4.4, 3.4, '#8c3b30', 2); else shape(ctx, 'M22,-3Q32,2 41,-6', null, 2.6);
  shape(ctx, 'M8,-34L7,-50L15,-42L21,-53L26,-42L34,-48L31,-33Z', '#ffd23a', 2.8);
  ctx.restore();
  if (b.mode === 'tired') drawCompanionTag(ctx, b.x, b.y + 58, 'Chatouille-le !', '#fbcfe8');
}

function draw(ctx: Ctx, rt: Rt) {
  const s = rt.state;
  const lv = clamp(rt.level, 1, 6);
  const p = LIGHTS[lv - 1];
  const t = s.time;
  ctx.drawImage(scene(lv), 0, 0, 720, 640);
  // nuages lents, oiseaux au loin
  for (let i = 0; i < 4; i++) {
    const x = ((hash(i) * 900 + t * (7 + i * 2) * (1 + Math.abs(s.wind) * 5)) % 900) - 90, y = 100 + i * 62;
    if (x < 200 || x > 520) continue;
    ctx.globalAlpha = 0.5 * clamp(Math.min(x - 200, 520 - x) / 60, 0, 1);
    for (const [dx, dy, r] of [[-24, 3, 15], [0, -4, 21], [24, 3, 15]]) oval(ctx, x + dx, y + dy, r * 1.3, r * 0.7, p.night ? '#8f86b8' : '#fff');
  }
  ctx.globalAlpha = 1;
  // un troupeau traverse l'horizon
  ctx.fillStyle = p.hill[2];
  for (let i = 0; i < 3; i++) {
    const x = ((t * 7 + i * 44) % 900) - 90, y = 506 + Math.sin(t * 3 + i) * 0.8, k = 1 - i * 0.18;
    ctx.beginPath(); ctx.ellipse(x, y - 13 * k, 15 * k, 10 * k, 0, 0, TAU); ctx.ellipse(x + 15 * k, y - 17 * k, 8 * k, 8 * k, 0, 0, TAU); ctx.fill();
    for (const dx of [-10, -4, 5, 11]) ctx.fillRect(x + dx * k - 2 * k, y - 8 * k, 4 * k, 11 * k);
    stroke(ctx, 3.4 * k, p.hill[2], () => { ctx.moveTo(x + 21 * k, y - 16 * k); ctx.quadraticCurveTo(x + 26 * k, y - 6 * k, x + 22 * k + Math.sin(t * 2 + i) * 3, y - k); });
  }

  for (const [edge, tip, y] of thornsOf(lv)) drawThorn(ctx, s, edge, tip, y);
  for (const h of s.hives) drawHive(ctx, s, h);
  const [mx, my] = mouthOf(s);
  for (const f of s.foods) drawFood(ctx, s, f, dist(f.x, f.y, mx, my) < TONGUE);
  if (s.boss) drawChameleon(ctx, s, s.boss);

  drawBody(ctx, s);
  const visible = s.invuln <= 0 || s.retract > 0 || Math.floor(t * 9) % 2 === 0;
  ctx.globalAlpha = visible ? 1 : 0.55;
  drawNeck(ctx, s);
  drawTongue(ctx, s);
  drawHead(ctx, s, s.invuln > 1.6 || s.prick > 0.08 ? 'ouch' : s.munch > 0 ? 'munch' : 'open');
  ctx.globalAlpha = 1;
  if (s.bird) {
    const seat = s.neck[5], flying = Boolean(s.bird.goal) || dist(s.bird.x, s.bird.y, seat.x - 32, seat.y - 12) > 26;
    drawBird(ctx, s, s.bird.x, s.bird.y, flying, s.bird.goal && s.bird.goal.x < s.bird.x ? -1 : 1);
    if (flying && s.bird.goal) drawCompanionTag(ctx, s.bird.x, s.bird.y + 26, 'Pique-bœuf', '#ffe3b0');
  }
  if (s.bees) for (let i = 0; i < 7; i++) bee(ctx, s.bees.x + Math.cos(t * 5 + i * 0.9) * (12 + i * 3), s.bees.y + Math.sin(t * 6.3 + i * 1.7) * (10 + i * 2), t + i, Math.min(1, s.bees.t * 2));

  // herbes au premier plan
  for (let i = 0; i < 46; i++) {
    const x = i * 16 + hash(i) * 10, h = 18 + hash(i + 7) * 24;
    stroke(ctx, 3.4, i % 2 ? p.grass[0] : p.grass[1], () => { ctx.moveTo(x, 642); ctx.quadraticCurveTo(x, 642 - h * 0.6, x + Math.sin(t * 1.5 + i * 0.6) * 5 + s.wind * 16, 642 - h); });
  }
  // feuilles portées par l'air : leur course annonce la rafale
  const rush = s.gust ? s.gust.dir * (s.gust.t < GUST_WARN ? 210 : 420) * s.gust.t : 0;
  for (let i = 0; i < (s.gust ? 22 : 7); i++) {
    const x = (((hash(i + 60) * 760 + Math.sin(t * 0.9 + i) * 24 + rush * (0.7 + hash(i + 5) * 0.6)) % 760) + 760) % 760 - 20;
    const y = (hash(i + 20) * 640 + t * (16 + hash(i) * 20)) % 660;
    if (p.night && i % 2) oval(ctx, x, y * 0.8 + 90, 3, 3, `rgba(255,246,150,${0.5 + 0.45 * Math.sin(t * 3 + i)})`);
    else leaf(ctx, x, y, 14, t * (1 + hash(i)) + i, i % 3 ? p.leaves[2] : '#f0c65a');
  }
  drawParticles(ctx, s.particles);
  drawFloatingPopups(ctx, s.popups);
  if (s.boss) drawBossHealthBar(ctx, 'Roi Caméléon', s.boss.hp, s.boss.maxHp, '#4ade80');
}

const engine: ArcadeGameEngine<GirafeState> = {
  id: 'girafe',
  controlScheme: 'dpad-action',
  actionLabel: 'Croquer',
  backdropColors: ['#fbd08a', '#a3662a'],
  instructions: 'Guide la tête de la girafe entre les branches et croque feuilles et fruits. Le bouton Croquer tire la langue, plus loin.',
  createInitial: () => {
    const s: GirafeState = {
      time: 0, x: HOME[0], y: HOME[1], vx: 0, vy: 0, face: 1, turn: 1, neck: [], tongue: null,
      munch: 0, invuln: 0, retract: 0, prick: 0, foods: [], eaten: 0, hives: [], bees: null, gust: null, gustT: 5, wind: 0,
      bird: null, boss: null, bossDone: false, popups: [], particles: [],
    };
    s.neck = Array.from({ length: NECK }, (_, i) => { const [x, y] = curve(s, i / (NECK - 1)); return { x, y, vx: 0, vy: 0 }; });
    return {
      state: s, score: 0, lives: 5, maxLives: 5, level: 1, count: 0, status: 'playing', statusText: '',
      banner: null, metrics: [{ label: 'Cou', value: '2,5 m' }],
    };
  },
  step,
  draw,
};

export const girafe: AnimalGame = {
  meta: {
    id: 'girafe',
    animalName: 'Girafe',
    title: 'Le Long Cou',
    genre: 'Cueillette dans la savane',
    category: 'action',
    tagline: 'Étire ton long cou entre les acacias et croque les feuilles les plus hautes.',
    controlsHint: 'Flèches Guider la tête · Espace Croquer',
    accentColor: '#f6c65b',
    cardBg: '#3a2a14',
    badgeText: 'Souplesse',
  },
  engine,
  levels: {
    hints: [
      'Étire ton cou et croque les feuilles et les fruits.',
      'Une ruche ! Ne reste pas à côté. Un oiseau t’aide.',
      'Des branches piquent : passe ton cou par le milieu.',
      'Le Roi Caméléon te vise : chatouille-le !',
      'Le vent pousse ta tête, et il y a deux ruches.',
      'La grande nuit : tout à la fois, avec le Caméléon.',
    ],
    goal: counted('🍃', 36, 2),
  },
  framing: { see: [440, 430], focus: (x, y) => [x, y + 30] },
  stars: { oneStar: 500, twoStars: 1100, threeStars: 1800 },
  music: {
    tempoMs: 290,
    melody: [392, 0, 440, 523.25, 0, 440, 392, 0, 329.63, 0, 392, 440, 0, 392, 293.66, 0],
    harmony: [261.63, 0, 0, 329.63, 0, 0, 261.63, 0, 220, 0, 0, 261.63, 0, 0, 246.94, 0],
    bass: [130.81, 0, 0, 130.81, 0, 0, 196, 0, 110, 0, 0, 110, 0, 0, 98, 0],
    wave: 'triangle',
  },
  cry: [
    { f: 112, to: 128, dur: 0.5, gain: 0.13 },
    { f: 128, to: 104, dur: 0.5, at: 0.46, gain: 0.12 },
  ],
  icon: (
    <g transform="translate(-38.6 6.6)" strokeLinejoin="round" strokeLinecap="round" stroke={INK} strokeWidth="2">
      <path d="M53,13.4C48.4,14.6 42.8,13 39.8,8.4C44.8,5.6 51,6.6 54.4,10.4ZM70.8,10C73.4,5.6 78.6,3.6 83.4,5.4C81.6,10.4 76.6,13.2 72,12.8Z" fill={COAT} />
      <path d="M58.4,8L56.8,1M66.6,8L68,1" strokeWidth="4" />
      <circle cx="56.8" cy="0" r="2.6" fill={SPOT} />
      <circle cx="68" cy="0" r="2.6" fill={SPOT} />
      <path d={HEAD} fill={COAT} />
      <path d="M59.6,8.4L64.8,7.8L65.6,11L62.2,12.8L59.4,11.2Z" fill={SPOT} stroke="none" />
      <path d={MUZZLE} fill="#fbe3a6" />
      <path d="M74.6,25.8Q78,29 81.6,25.6M55.4,15.2L52.8,13.8M71.8,14.6L74.2,13" fill="none" strokeWidth="1.5" />
      <g fill="#2b1810" stroke="none">
        <ellipse cx="58.2" cy="17.4" rx="3" ry="3.8" />
        <ellipse cx="69" cy="16.6" rx="2.7" ry="3.4" />
        <circle cx="79.4" cy="21.4" r="1.1" />
        <circle cx="83.2" cy="21.8" r="0.9" />
      </g>
      <g fill="#fff" stroke="none">
        <circle cx="57.2" cy="16" r="1.2" />
        <circle cx="68.1" cy="15.4" r="1.1" />
      </g>
    </g>
  ),
};
