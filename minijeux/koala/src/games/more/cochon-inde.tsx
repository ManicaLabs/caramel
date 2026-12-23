// La Boule qui Roule : inertie douce, vue de dessus un peu penchée. Le sol, les trous et les rails sont peints une fois par niveau.
import {
  drawBossHealthBar, drawFloatingPopups, drawParticles, spawnParticles, stepFloatingPopups, stepParticles,
  type AnimParticle, type FloatingPopup,
} from '../bonusVisuals';
import { ARCADE_H, ARCADE_W, type ArcadeGameEngine, type ArcadeInput, type ArcadeRuntime, type AudioFxBridge } from '../types';
import { counted, type AnimalGame } from './kit';

const R = 30;
const HOLE = 35;
const INK = '#4a2c1a';
const TOP_SPEED = 205;
const TURBO_TIME = 0.4;
const LIP = 150;

type Box = { x: number; y: number; w: number; h: number };
type Block = Box & { kind: 'cube' | 'book'; tint: string; text?: string };
type Belt = Box & { dx: number; dy: number };
type Fan = Box & { dx: number };
interface P2 { x: number; y: number }
interface Plan {
  area: [number, number, number, number];
  table?: boolean;
  start: P2;
  blocks: Block[];
  holes: P2[];
  belts: Belt[];
  fan?: Fan;
  marbles: number;
  train?: Box;
  mouse?: boolean;
  boss?: number;
}

const ROOM: Plan['area'] = [46, 100, 674, 562];
const TABLE: Plan['area'] = [76, 112, 644, 540];
const cube = (x: number, y: number, text: string, tint: string): Block => ({ x: x - 28, y: y - 28, w: 56, h: 56, kind: 'cube', text, tint });
const book = (x: number, y: number, w: number, h: number, tint: string): Block => ({ x: x - w / 2, y: y - h / 2, w, h, kind: 'book', tint });

const PLANS: Plan[] = [
  {
    area: ROOM, start: { x: 130, y: 470 }, holes: [], belts: [], marbles: 0,
    blocks: [cube(250, 250, 'A', '#f2695c'), cube(500, 420, 'B', '#4fa3e0'), book(490, 210, 116, 66, '#58b368')],
  },
  {
    area: ROOM, start: { x: 120, y: 470 }, belts: [], marbles: 0, mouse: true,
    holes: [{ x: 360, y: 220 }, { x: 535, y: 400 }],
    blocks: [cube(200, 290, 'C', '#f6b83c'), book(330, 450, 110, 64, '#9b6fd0')],
  },
  {
    area: ROOM, start: { x: 360, y: 335 }, marbles: 0, mouse: true,
    holes: [{ x: 115, y: 340 }, { x: 610, y: 340 }],
    belts: [{ x: 180, y: 424, w: 360, h: 66, dx: 1, dy: 0 }],
    fan: { x: 330, y: 150, w: 270, h: 96, dx: -1 },
    blocks: [cube(200, 200, 'D', '#58b368')],
  },
  {
    area: ROOM, start: { x: 120, y: 480 }, belts: [], marbles: 4, mouse: true, boss: 3,
    holes: [{ x: 190, y: 220 }, { x: 540, y: 440 }],
    blocks: [cube(360, 330, 'E', '#4fa3e0')],
  },
  {
    area: TABLE, table: true, start: { x: 238, y: 330 }, holes: [], belts: [], marbles: 2, mouse: true,
    train: { x: 176, y: 180, w: 368, h: 290 },
    blocks: [book(360, 330, 120, 70, '#f2695c')],
  },
  {
    area: ROOM, start: { x: 268, y: 330 }, marbles: 2, mouse: true, boss: 4,
    holes: [{ x: 360, y: 335 }],
    train: { x: 190, y: 165, w: 340, h: 330 },
    belts: [{ x: 74, y: 230, w: 64, h: 220, dx: 0, dy: -1 }, { x: 582, y: 230, w: 64, h: 220, dx: 0, dy: 1 }],
    blocks: [],
  },
];
export const planOf = (level: number) => PLANS[Math.max(1, Math.min(6, level)) - 1];

interface Veg extends P2 { kind: number; born: number }
interface Marble extends P2 { vx: number; vy: number; spin: number; tint: string }
interface Vacuum extends P2 { hp: number; maxHp: number; phase: 'roam' | 'warn' | 'dash' | 'tired' | 'dizzy'; t: number; angle: number; push: P2 }

export interface BouleState {
  built: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: number;
  run: number;
  /** Points peints sur la boule (sphère unité) : ils tournent quand elle roule. */
  dots: [number, number, number][];
  turbo: number;
  cool: number;
  safe: P2;
  fall: { t: number; x: number; y: number } | null;
  /** Répit après un coup : rien ne touche, et la boule ne peut pas tomber. */
  shield: number;
  veg: Veg[];
  served: number;
  mouse: (P2 & { charge: number; target: Veg | null; face: number; home: P2 }) | null;
  marbles: Marble[];
  /** Position de la locomotive le long des rails. */
  train: number;
  trainStop: number;
  boss: Vacuum | null;
  bossSeen: boolean;
  time: number;
  since: number;
  smile: number;
  warned: number;
  popups: FloatingPopup[];
  particles: AnimParticle[];
}
type Rt = ArcadeRuntime<BouleState>;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const dist = (a: P2, b: P2) => Math.hypot(a.x - b.x, a.y - b.y);
const inBox = (p: P2, b: Box, m = 0) => p.x > b.x - m && p.x < b.x + b.w + m && p.y > b.y - m && p.y < b.y + b.h + m;
const boxGap = (p: P2, b: Box) => Math.hypot(p.x - clamp(p.x, b.x, b.x + b.w), p.y - clamp(p.y, b.y, b.y + b.h));

/** Circuit aux coins arrondis, parcouru dans le sens des aiguilles d'une montre. */
const BEND = 60;
export const loopLength = (b: Box) => 2 * (b.w + b.h) - 8 * BEND + 2 * Math.PI * BEND;
export function onLoop(b: Box, at: number): P2 & { a: number } {
  const arc = (Math.PI / 2) * BEND;
  const w = b.w - 2 * BEND;
  const h = b.h - 2 * BEND;
  let d = ((at % loopLength(b)) + loopLength(b)) % loopLength(b);
  const sides: [number, number, number, number][] = [
    [b.x + BEND, b.y, 0, w], [b.x + b.w, b.y + BEND, 1, h], [b.x + b.w - BEND, b.y + b.h, 2, w], [b.x, b.y + b.h - BEND, 3, h],
  ];
  for (const [x, y, q, len] of sides) {
    const a = (q * Math.PI) / 2;
    if (d <= len) return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, a };
    d -= len;
    if (d <= arc) {
      const t = d / BEND;
      const ex = x + Math.cos(a) * len;
      const ey = y + Math.sin(a) * len;
      // centre du virage : à droite du sens de marche
      const ox = ex - Math.sin(a) * BEND;
      const oy = ey + Math.cos(a) * BEND;
      return { x: ox + Math.sin(a + t) * BEND, y: oy - Math.cos(a + t) * BEND, a: a + t };
    }
    d -= arc;
  }
  return { x: b.x + BEND, y: b.y, a: 0 };
}
/** Distance aux rails. */
function railGap(p: P2, b: Box): number {
  let best = Infinity;
  for (let d = 0; d < loopLength(b); d += 24) best = Math.min(best, dist(p, onLoop(b, d)));
  return best;
}
export const WAGONS = 3;
const WAGON = 46;
export const wagonAt = (b: Box, train: number, i: number) => onLoop(b, train - i * WAGON);

function vegSpot(s: BouleState, level: number): P2 {
  const plan = planOf(level);
  const [x0, y0, x1, y1] = plan.area;
  let best: P2 = plan.start;
  let score = -1;
  for (let i = 0; i < 40; i++) {
    const p = { x: x0 + 46 + Math.random() * (x1 - x0 - 92), y: y0 + 46 + Math.random() * (y1 - y0 - 92) };
    if (plan.blocks.some((b) => boxGap(p, b) < R + 12) || plan.holes.some((h) => dist(p, h) < HOLE + 48)) continue;
    if (plan.train && railGap(p, plan.train) < 40) continue;
    if (plan.fan && dist(p, { x: plan.fan.x + plan.fan.w + 26, y: plan.fan.y + plan.fan.h / 2 }) < 60) continue;
    const near = Math.min(dist(p, s), ...s.veg.map((v) => dist(p, v)));
    if (near > 170) return p;
    if (near > score) [best, score] = [p, near];
  }
  return best;
}
function serve(s: BouleState, level: number): void {
  while (s.veg.length < 2) {
    s.served += 1;
    s.veg.push({ ...vegSpot(s, level), kind: s.served % VEG.length, born: s.time });
  }
}

/** Deux bandes en croix et des pastilles, sur la boule. */
function newDots(): BouleState['dots'] {
  const out: BouleState['dots'] = [];
  for (let i = 0; i < 32; i++) {
    // au départ, la bande fait le tour de la boule sans barrer le museau
    const a = (i * Math.PI) / 16;
    out.push([Math.cos(a), Math.sin(a) * 0.93, Math.sin(a) * 0.37]);
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) out.push([x * 0.48, y * 0.73, z * 0.48]);
  return out;
}

function build(s: BouleState, level: number): void {
  const plan = planOf(level);
  Object.assign(s, {
    built: level, ...plan.start, vx: 0, vy: 0, face: 1, run: 0, dots: newDots(), turbo: 0, cool: 0, safe: { ...plan.start }, fall: null,
    shield: 0, veg: [], served: 0, train: 0, trainStop: 0, boss: null, bossSeen: false, since: 0, smile: 0, warned: 0,
  });
  const home = { x: plan.area[0] + 40, y: plan.area[1] + 34 };
  s.mouse = plan.mouse ? { ...home, home, charge: 0, target: null, face: 1 } : null;
  const [x0, y0, x1, y1] = plan.area;
  s.marbles = Array.from({ length: plan.marbles }, (_, i) => ({
    x: i % 2 ? x1 - 70 : x0 + (x1 - x0) * 0.55, y: i < 2 ? y0 + 60 : y1 - 60, spin: 0,
    vx: Math.cos(i * 1.9 + 0.6) * 75, vy: Math.sin(i * 1.9 + 0.6) * 75, tint: ['#4fa3e0', '#f2695c', '#58b368', '#f6b83c'][i],
  }));
  serve(s, level);
}

/** Écarte un rond des meubles ; rend la normale du choc, ou null. */
function pushOut(p: P2, r: number, blocks: Box[]): P2 | null {
  for (const b of blocks) {
    const qx = clamp(p.x, b.x, b.x + b.w);
    const qy = clamp(p.y, b.y, b.y + b.h);
    const d = Math.hypot(p.x - qx, p.y - qy);
    if (d >= r) continue;
    const n = d > 0.01 ? { x: (p.x - qx) / d, y: (p.y - qy) / d } : { x: 0, y: -1 };
    p.x = qx + n.x * r;
    p.y = qy + n.y * r;
    return n;
  }
  return null;
}
/** Garde un rond dans le cadre ; rend la normale du bord touché. */
function keepIn(p: P2, r: number, [x0, y0, x1, y1]: Plan['area']): P2 | null {
  const x = clamp(p.x, x0 + r, x1 - r);
  const y = clamp(p.y, y0 + r, y1 - r);
  const n = { x: Math.sign(x - p.x), y: Math.sign(y - p.y) };
  p.x = x;
  p.y = y;
  return n.x || n.y ? n : null;
}
/** Rebond ; rend la force du choc. */
function bounce(v: { vx: number; vy: number }, n: P2, keep: number): number {
  const into = v.vx * n.x + v.vy * n.y;
  if (into >= 0) return 0;
  v.vx -= n.x * into * (1 + keep);
  v.vy -= n.y * into * (1 + keep);
  return -into;
}

function hurt(rt: Rt, fx: AudioFxBridge, banner: string, over: string): void {
  const s = rt.state;
  rt.lives -= 1;
  s.shield = 2.4;
  s.turbo = 0;
  fx.hit();
  rt.banner = banner;
  spawnParticles(s.particles, s.x, s.y, 10, { color: '#fde68a', kind: 'spark' });
  if (rt.lives <= 0) {
    rt.status = 'gameover';
    rt.statusText = over;
  }
}

function collect(rt: Rt, v: Veg, fx: AudioFxBridge, mouse: boolean): void {
  const s = rt.state;
  s.veg.splice(s.veg.indexOf(v), 1);
  rt.count = (rt.count ?? 0) + 1;
  const quick = !mouse && s.since < 2.5 ? 50 : 0;
  rt.score += 100 + quick;
  if (!mouse) {
    s.since = 0;
    s.smile = 1;
    if (s.mouse) s.mouse.charge += 1;
  }
  fx.play([{ f: 900, to: 1700, dur: 0.1, gain: 0.06 }, { f: 2400, dur: 0.05, at: 0.06, gain: 0.05, noise: true }, { f: 2100, dur: 0.05, at: 0.14, gain: 0.05, noise: true }]);
  spawnParticles(s.particles, v.x, v.y, 7, { color: VEG[v.kind][0], kind: 'leaf', speed: 80 });
  s.popups.push({ x: v.x, y: v.y - 26, text: mouse ? 'Pour toi !' : quick ? 'Vite ! +150' : '+100', color: '#fef08a', life: 0.9 });
  serve(s, rt.level);
}

function stepBall(rt: Rt, input: ArcadeInput, dt: number, fx: AudioFxBridge): void {
  const s = rt.state;
  const plan = planOf(rt.level);
  let ax = Number(input.right) - Number(input.left);
  let ay = Number(input.down) - Number(input.up);
  let force = Math.hypot(ax, ay);
  if (!force && input.pointerDown && input.pointerX !== null && input.pointerY !== null) {
    ax = input.pointerX - s.x;
    ay = input.pointerY - s.y;
    const d = Math.hypot(ax, ay);
    force = d > 20 ? Math.min(1, d / 90) : 0;
    if (d > 0) [ax, ay] = [ax / d, ay / d];
  } else if (force) {
    [ax, ay] = [ax / force, ay / force];
    force = 1;
  }
  if (Math.abs(ax) > 0.25 && force) s.face = Math.sign(ax);

  if (input.justAction && s.cool <= 0) {
    const v = Math.hypot(s.vx, s.vy);
    const [dx, dy] = force ? [ax, ay] : v > 25 ? [s.vx / v, s.vy / v] : [s.face, 0];
    s.vx = dx * 440;
    s.vy = dy * 440;
    s.turbo = TURBO_TIME;
    s.cool = 1.1;
    fx.play([{ f: 260, to: 900, dur: 0.28, gain: 0.08, type: 'triangle' }, { f: 1800, to: 3200, dur: 0.3, gain: 0.04, noise: true }]);
  }
  if (s.turbo > 0) {
    if (Math.random() < dt * 50) spawnParticles(s.particles, s.x, s.y + 16, 1, { color: '#fff3c4', kind: 'dust', speed: 40 });
  } else {
    // sans direction, la boule freine vite : lâcher le joystick suffit à s'arrêter
    const drag = Math.exp(-dt * (force ? 1.5 : 3.4));
    s.vx = s.vx * drag + ax * force * 620 * dt;
    s.vy = s.vy * drag + ay * force * 620 * dt;
    const v = Math.hypot(s.vx, s.vy);
    const most = Math.max(TOP_SPEED, v * Math.exp(-dt * 5));
    if (v > most) {
      s.vx *= most / v;
      s.vy *= most / v;
    }
  }
  let mx = s.vx * dt;
  let my = s.vy * dt;
  for (const b of plan.belts) {
    if (!inBox(s, b)) continue;
    mx += b.dx * 85 * dt;
    my += b.dy * 85 * dt;
  }
  if (plan.fan && fanOn(s.time) && inBox(s, plan.fan, 6)) s.vx += plan.fan.dx * 330 * dt;
  s.x += mx;
  s.y += my;

  // la boule roule vraiment : ses motifs tournent de la distance parcourue
  const l = Math.hypot(mx, my);
  s.run += l;
  if (l > 1e-4) {
    const [ux, uy] = [-my / l, mx / l];
    const c = Math.cos(l / R);
    const si = Math.sin(l / R);
    s.dots = s.dots.map(([x, y, z]) => {
      const k = (ux * x + uy * y) * (1 - c);
      return [x * c + uy * z * si + ux * k, y * c - ux * z * si + uy * k, z * c + (ux * y - uy * x) * si];
    });
  }

  let shock = 0;
  const wall = pushOut(s, R, plan.blocks);
  if (wall) shock = bounce(s, wall, 0.45);
  if (!plan.table || s.shield > 0) {
    const edge = keepIn(s, R, plan.area);
    if (edge) shock = Math.max(shock, bounce(s, edge, 0.45));
  } else {
    // petit rebord de la table : il retient la boule, sauf si elle arrive vite
    const at = { x: s.x, y: s.y };
    const edge = keepIn(at, 4, plan.area);
    if (edge && s.vx * edge.x + s.vy * edge.y > -LIP) {
      Object.assign(s, at);
      shock = Math.max(shock, bounce(s, edge, 0.3));
    }
  }
  if (shock > 90) fx.play([{ f: 230, to: 140, dur: 0.09, gain: 0.07, type: 'triangle' }]);

  // trous et bord de la table
  const [x0, y0, x1, y1] = plan.area;
  const rim = Math.min(s.x - x0, s.y - y0, x1 - s.x, y1 - s.y);
  const hole = plan.holes.find((h) => dist(s, h) < HOLE + 16);
  s.warned = (hole && s.turbo <= 0) || (plan.table && rim < 26) ? s.warned + dt : 0;
  if (s.shield <= 0) {
    if (hole && s.turbo <= 0) {
      const d = dist(s, hole) || 1;
      s.vx += ((hole.x - s.x) / d) * 150 * dt;
      s.vy += ((hole.y - s.y) / d) * 150 * dt;
      if (d < HOLE - 10) startFall(rt, hole, fx);
    } else if (plan.table && rim < -8) startFall(rt, { x: s.x + Math.sign(s.vx) * 14, y: s.y + 26 }, fx);
  }
  const calm = !plan.belts.some((b) => inBox(s, b, 20)) && !plan.holes.some((h) => dist(s, h) < HOLE + 45)
    && rim > (plan.table ? 60 : 0) && !(plan.train && railGap(s, plan.train) < 62);
  if (calm && !s.fall) s.safe = { x: s.x, y: s.y };
}
export const fanOn = (time: number) => time % 4.4 < 2.6;

function startFall(rt: Rt, to: P2, fx: AudioFxBridge): void {
  const s = rt.state;
  s.fall = { t: 0.8, ...to };
  s.vx = 0;
  s.vy = 0;
  fx.play([{ f: 700, to: 180, dur: 0.45, gain: 0.09, type: 'triangle' }, { f: 140, to: 260, dur: 0.2, at: 0.5, gain: 0.09, type: 'sine' }]);
  hurt(rt, fx, 'Pouf, sur un coussin ! On remonte.', 'La boule a besoin d’une pause. On recommence ?');
}

function stepMarbles(s: BouleState, plan: Plan, dt: number, fx: AudioFxBridge): void {
  for (const m of s.marbles) {
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    m.spin += dt * 4;
    const n = pushOut(m, 14, plan.blocks) ?? keepIn(m, 16, plan.area);
    if (n) bounce(m, n, 1);
    for (const h of plan.holes) {
      const d = dist(m, h);
      if (d < HOLE + 16) bounce(m, { x: (m.x - h.x) / d, y: (m.y - h.y) / d }, 1);
    }
    const d = dist(m, s) || 1;
    if (d < R + 14 && !s.fall) {
      const k = { x: (m.x - s.x) / d, y: (m.y - s.y) / d };
      m.x = s.x + k.x * (R + 15);
      m.y = s.y + k.y * (R + 15);
      const hit = Math.max(60, (s.vx - m.vx) * k.x + (s.vy - m.vy) * k.y);
      m.vx += k.x * hit;
      m.vy += k.y * hit;
      if (s.turbo <= 0) {
        s.vx -= k.x * hit * 0.55;
        s.vy -= k.y * hit * 0.55;
      }
      fx.play([{ f: 1700, dur: 0.05, gain: 0.07 }, { f: 2300, dur: 0.07, at: 0.03, gain: 0.05 }]);
    }
    const v = Math.hypot(m.vx, m.vy) || 1;
    const slow = v > 75 ? Math.exp(-dt * 0.9) : 75 / v;
    m.vx *= slow;
    m.vy *= slow;
  }
}

function stepTrain(rt: Rt, plan: Plan, dt: number, fx: AudioFxBridge): void {
  const s = rt.state;
  if (!plan.train) return;
  s.trainStop = Math.max(0, s.trainStop - dt);
  if (s.trainStop <= 0) {
    const before = Math.floor(s.train / 300);
    s.train += (rt.level === 5 ? 70 : 85) * dt;
    if (Math.floor(s.train / 300) > before) fx.play([{ f: 780, dur: 0.12, gain: 0.04 }, { f: 620, dur: 0.18, at: 0.14, gain: 0.04 }]);
  }
  if (s.fall || s.shield > 0) return;
  for (let i = 0; i < WAGONS; i++) {
    const w = wagonAt(plan.train, s.train, i);
    const d = dist(w, s) || 1;
    if (d > R + 17) continue;
    s.vx = ((s.x - w.x) / d) * 260;
    s.vy = ((s.y - w.y) / d) * 260;
    s.trainStop = 1;
    hurt(rt, fx, 'Tut tut ! Laisse passer le petit train.', 'Le train a gagné la course. On recommence ?');
    return;
  }
}

function stepVacuum(rt: Rt, plan: Plan, dt: number, fx: AudioFxBridge): void {
  const s = rt.state;
  if (!s.bossSeen && plan.boss && rt.goal && (rt.count ?? 0) >= rt.goal / 2) {
    s.bossSeen = true;
    s.boss = {
      x: s.x < 360 ? 640 : 80, y: s.y < 330 ? 520 : 140, hp: plan.boss, maxHp: plan.boss, phase: 'tired', t: 1.8,
      angle: 0, push: { x: 0, y: 0 },
    };
    rt.banner = 'L’aspirateur ! Fonce dedans avec le turbo.';
    fx.play([{ f: 90, to: 220, dur: 0.8, gain: 0.1, type: 'sawtooth' }, { f: 900, to: 2000, dur: 0.8, gain: 0.05, noise: true }]);
  }
  const b = s.boss;
  if (!b) return;
  b.t -= dt;
  const aim = Math.atan2(s.y - b.y, s.x - b.x);
  const turn = (speed: number) => {
    b.angle += clamp(Math.atan2(Math.sin(aim - b.angle), Math.cos(aim - b.angle)), -speed * dt, speed * dt);
  };
  const go = (v: number) => {
    b.x += Math.cos(b.angle) * v * dt;
    b.y += Math.sin(b.angle) * v * dt;
  };
  if (b.phase === 'roam') {
    turn(2.2);
    go(62);
    if (b.t <= 0) {
      b.phase = 'warn';
      b.t = 1;
      fx.warn();
    }
  } else if (b.phase === 'warn') {
    if (b.t > 0.45) turn(3); // puis il ne tourne plus : on peut s'écarter
    if (b.t <= 0) {
      b.phase = 'dash';
      b.t = 0.8;
      fx.play([{ f: 160, to: 420, dur: 0.6, gain: 0.08, type: 'sawtooth' }]);
    }
  } else if (b.phase === 'dash') {
    go(320);
    if (b.t <= 0) {
      b.phase = 'tired';
      b.t = 2.2;
    }
  } else if (b.t <= 0) {
    b.phase = 'roam';
    b.t = 2.6;
  }
  b.x += b.push.x * dt;
  b.y += b.push.y * dt;
  b.push.x *= Math.exp(-dt * 4);
  b.push.y *= Math.exp(-dt * 4);
  for (const h of plan.holes) {
    const d = dist(b, h) || 1;
    if (d < HOLE + 34) {
      b.x = h.x + ((b.x - h.x) / d) * (HOLE + 34);
      b.y = h.y + ((b.y - h.y) / d) * (HOLE + 34);
    }
  }
  const stop = [pushOut(b, 38, plan.blocks), keepIn(b, 40, plan.area)].some(Boolean);
  if (stop && b.phase === 'dash') {
    b.phase = 'tired';
    b.t = 2.4;
    (fx.land ?? fx.step)();
  }

  const d = dist(b, s) || 1;
  if (d > R + 38 || s.fall) return;
  const n = { x: (s.x - b.x) / d, y: (s.y - b.y) / d };
  s.x = b.x + n.x * (R + 39);
  s.y = b.y + n.y * (R + 39);
  if (s.turbo > 0 && b.phase !== 'dizzy') {
    b.hp -= 1;
    b.phase = 'dizzy';
    b.t = 1.8;
    b.push = { x: -n.x * 330, y: -n.y * 330 };
    s.turbo = 0;
    s.shield = Math.max(s.shield, 0.8);
    s.vx = n.x * 190;
    s.vy = n.y * 190;
    rt.score += 150;
    (fx.bossHit ?? fx.bonus)();
    spawnParticles(s.particles, b.x + n.x * 34, b.y + n.y * 34, 12, { color: '#fde047', kind: 'spark', speed: 140 });
    s.popups.push({ x: b.x, y: b.y - 50, text: b.hp > 0 ? 'Bing !' : 'Bzzz… dodo', color: '#fef08a', life: 1.2 });
    if (b.hp <= 0) {
      spawnParticles(s.particles, b.x, b.y, 20, { color: '#e5e7eb', kind: 'dust', speed: 130 });
      s.boss = null;
      rt.score += 400;
      rt.banner = 'L’aspirateur retourne se recharger !';
      fx.win();
    } else rt.banner = `Bien visé ! Encore ${b.hp}.`;
    return;
  }
  bounce(s, n, 0.6);
  if (s.shield > 0 || b.phase === 'dizzy' || b.phase === 'tired') return;
  s.vx = n.x * 280;
  s.vy = n.y * 280;
  b.phase = 'tired';
  b.t = 2;
  hurt(rt, fx, 'Vroum ! Esquive, puis fonce avec le turbo.', 'L’aspirateur a tout nettoyé. On recommence ?');
}

/** La souris rapporte un légume chaque fois que le cochon d'Inde en a ramassé quatre. */
function stepMouse(rt: Rt, dt: number, fx: AudioFxBridge): void {
  const s = rt.state;
  const m = s.mouse;
  if (!m) return;
  if (!m.target && m.charge >= 4) {
    m.charge = 0;
    m.target = [...s.veg].sort((a, b) => dist(b, s) - dist(a, s))[0] ?? null;
  }
  if (m.target && !s.veg.includes(m.target)) m.target = null;
  const to = m.target ?? m.home;
  const d = dist(m, to);
  if (d > 6) {
    m.x += ((to.x - m.x) / d) * Math.min(d, 125 * dt);
    m.y += ((to.y - m.y) / d) * Math.min(d, 125 * dt);
    if (Math.abs(to.x - m.x) > 4) m.face = Math.sign(to.x - m.x);
  } else if (m.target) {
    const v = m.target;
    m.target = null;
    collect(rt, v, fx, true);
  }
}

function step(rt: Rt, input: ArcadeInput, dt: number, fx: AudioFxBridge): void {
  const s = rt.state;
  if (s.built !== rt.level) build(s, rt.level);
  const plan = planOf(rt.level);
  s.time += dt;
  s.since += dt;
  for (const k of ['turbo', 'cool', 'shield', 'smile'] as const) s[k] = Math.max(0, s[k] - dt);
  stepFloatingPopups(s.popups, dt);
  stepParticles(s.particles, dt);
  if (s.fall) {
    s.fall.t -= dt;
    if (s.fall.t <= 0) {
      s.fall = null;
      s.shield = 1.8;
      Object.assign(s, s.safe, { vx: 0, vy: 0 });
      spawnParticles(s.particles, s.x, s.y, 10, { color: '#bae6fd', kind: 'bubble' });
    }
  } else {
    stepBall(rt, input, dt, fx);
    for (const v of [...s.veg]) if (!s.fall && dist(v, s) < R + 20) collect(rt, v, fx, false);
  }
  stepMarbles(s, plan, dt, fx);
  if (rt.status === 'playing') stepTrain(rt, plan, dt, fx);
  if (rt.status === 'playing') stepVacuum(rt, plan, dt, fx);
  stepMouse(rt, dt, fx);
  rt.metrics = [{ label: 'Turbo', value: s.cool > 0 ? '…' : 'prêt', tone: s.cool > 0 ? 'normal' : 'good' }];
}

// ---------- dessin ----------
type Ctx = CanvasRenderingContext2D;
const rnd = (i: number) => {
  const v = Math.sin(i * 91.7 + 4.3) * 43758.5453;
  return v - Math.floor(v);
};
const oval = (g: Ctx, x: number, y: number, rx: number, ry = rx, rot = 0) => {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
};
const blob = (g: Ctx, color: string, x: number, y: number, rx: number, ry = rx, rot = 0) => {
  oval(g, x, y, rx, ry, rot);
  g.fillStyle = color;
  g.fill();
};
const round = (g: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};
function ink(g: Ctx, color: string, line = 2.6): void {
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = line;
  g.lineJoin = 'round';
  g.stroke();
}
const line = (g: Ctx, color: string, w: number, pts: [number, number][]) => {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y]) => g.lineTo(x, y));
  g.stroke();
};

/** [couleur, dessin autour de (0, 0)] */
const VEG: [string, (g: Ctx) => void][] = [
  ['#ff8a3a', (g) => { // carotte
    for (const a of [-0.5, 0, 0.5]) {
      oval(g, 9 + Math.cos(-0.8 + a) * 9, -9 + Math.sin(-0.8 + a) * 9, 8, 3.4, -0.8 + a);
      ink(g, '#58b34a', 1.8);
    }
    g.beginPath();
    g.moveTo(13, -4);
    g.quadraticCurveTo(12, -14, 3, -12);
    g.quadraticCurveTo(-8, -4, -16, 15);
    g.quadraticCurveTo(5, 9, 13, -4);
    ink(g, '#ff8a3a');
    line(g, '#d9641e', 2, [[2, -6], [6, -3]]);
    line(g, '#d9641e', 2, [[-5, 2], [-1, 5]]);
  }],
  ['#7ccf5a', (g) => { // salade
    for (let k = 0; k < 7; k++) {
      oval(g, Math.cos(k * 0.9) * 9, Math.sin(k * 0.9) * 8, 9, 7.6, k * 0.9);
      ink(g, k % 2 ? '#7ccf5a' : '#68bd4a', 2.2);
    }
    blob(g, '#b8ea8e', 0, 0, 9.5, 8.5);
    line(g, '#7ccf5a', 2, [[-4, 3], [0, -4], [4, 3]]);
  }],
  ['#4fae58', (g) => { // rondelle de concombre
    oval(g, 0, 3, 16, 14);
    ink(g, '#3f9150');
    oval(g, 0, -1, 16, 14);
    ink(g, '#4fae58');
    blob(g, '#dcf5b8', 0, -1, 12, 10.4);
    for (let k = 0; k < 6; k++) blob(g, '#8fcf72', Math.cos(k * 1.05) * 6, -1 + Math.sin(k * 1.05) * 5, 2.4, 1.4, k * 1.05);
  }],
  ['#f0504a', (g) => { // poivron
    g.beginPath();
    g.moveTo(0, -9);
    g.bezierCurveTo(8, -15, 18, -9, 15, 3);
    g.bezierCurveTo(13, 16, 6, 17, 0, 14);
    g.bezierCurveTo(-6, 17, -13, 16, -15, 3);
    g.bezierCurveTo(-18, -9, -8, -15, 0, -9);
    ink(g, '#f0504a');
    line(g, '#c93a38', 2, [[-4, -5], [-5, 9]]);
    line(g, INK, 7, [[0, -10], [3, -17]]);
    line(g, '#58b34a', 3.6, [[0, -10], [3, -17]]);
  }],
];

function drawHole(g: Ctx, h: P2): void {
  oval(g, h.x, h.y, HOLE + 6, HOLE + 3);
  ink(g, '#f6c344', 3);
  oval(g, h.x, h.y + 1, HOLE - 1, HOLE - 4);
  ink(g, '#5b3520', 2.4);
  g.save();
  g.clip();
  blob(g, '#2e1a12', h.x, h.y + 9, HOLE + 2, HOLE - 4);
  g.restore();
  for (let k = 0; k < 12; k++) { // rayures d'avertissement
    const a = (k * Math.PI) / 6;
    line(g, '#d8483f', 4, [[h.x + Math.cos(a) * (HOLE + 1), h.y + Math.sin(a) * (HOLE - 1.5)], [h.x + Math.cos(a + 0.12) * (HOLE + 4.5), h.y + Math.sin(a + 0.12) * (HOLE + 1.6)]]);
  }
}

function crayon(g: Ctx, x: number, y: number, a: number, tint: string): void {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(-26, -5);
  g.lineTo(18, -5);
  g.lineTo(28, 0);
  g.lineTo(18, 5);
  g.lineTo(-26, 5);
  g.closePath();
  ink(g, tint, 2.2);
  g.fillStyle = '#ffe3bd';
  g.beginPath();
  g.moveTo(18, -4);
  g.lineTo(27, 0);
  g.lineTo(18, 4);
  g.fill();
  g.restore();
}

function planks(g: Ctx, x0: number, y0: number, w: number, h: number, tones: string[], seam: string): void {
  for (let r = 0; r * 44 < h; r++) {
    for (let c = -1; c * 150 < w; c++) {
      const x = x0 + c * 150 + (r % 3) * 50;
      g.fillStyle = tones[Math.floor(rnd(r * 17 + c + 3) * tones.length)];
      g.fillRect(x, y0 + r * 44, 150, 44);
      g.strokeStyle = seam;
      g.lineWidth = 1.6;
      g.strokeRect(x, y0 + r * 44, 150, 44);
      g.globalAlpha = 0.5;
      g.beginPath();
      for (let k = 0; k < 2; k++) {
        const v = y0 + r * 44 + 12 + k * 18;
        g.moveTo(x + 14 + rnd(r + c + k) * 40, v);
        g.quadraticCurveTo(x + 80, v + 5, x + 128, v);
      }
      g.stroke();
      g.globalAlpha = 1;
    }
  }
}

function paintRoom(g: Ctx, plan: Plan): void {
  const [x0, y0, x1, y1] = plan.area;
  const [w, h] = [x1 - x0, y1 - y0];
  planks(g, 0, 0, ARCADE_W, ARCADE_H, ['#b98350', '#b27b48', '#c08b58'], '#94602f');
  // mur, fenêtre et étagère au fond
  g.fillStyle = '#a9d8e6';
  g.fillRect(0, 0, ARCADE_W, 62);
  for (let i = 0; i < 24; i++) blob(g, i % 2 ? '#bfe5ee' : '#fff3c4', 15 + i * 30, 14 + (i % 3) * 16, i % 2 ? 6 : 3.5);
  g.fillStyle = '#fff8ea';
  g.fillRect(0, 56, ARCADE_W, 13);
  line(g, '#cdb48c', 2, [[0, 69], [ARCADE_W, 69]]);
  ['#f2695c', '#f6b83c', '#58b368', '#4fa3e0', '#9b6fd0', '#f2695c', '#f6b83c'].forEach((c, i) => {
    round(g, 470 + i * 19, 16 + (i % 3) * 4, 17, 44 - (i % 3) * 4, 3);
    ink(g, c, 2.2);
  });
  blob(g, '#c98f5a', 120, 34, 21); // ours en peluche
  blob(g, '#c98f5a', 104, 17, 8);
  blob(g, '#c98f5a', 136, 17, 8);
  blob(g, '#f3dcb8', 120, 41, 10, 8);
  blob(g, INK, 112, 31, 2.6);
  blob(g, INK, 128, 31, 2.6);
  blob(g, INK, 120, 38, 3.4, 2.4);
  // jouets autour du parc
  crayon(g, 24, 200, 1.3, '#4fa3e0');
  crayon(g, 22, 420, 1.9, '#f2695c');
  crayon(g, 700, 300, 1.4, '#58b368');
  crayon(g, 250, 612, 0.2, '#f6b83c');
  crayon(g, 470, 610, -0.3, '#9b6fd0');
  for (const [x, y, c] of [[90, 612, '#f2695c'], [620, 614, '#4fa3e0'], [700, 520, '#f6b83c']] as const) {
    oval(g, x, y, 20);
    ink(g, c);
    line(g, '#fff', 5, [[x - 13, y - 6], [x, y + 3], [x + 14, y - 3]]);
  }
  // sol du parc
  g.save();
  round(g, x0 - 4, y0 - 4, w + 8, h + 8, 20);
  g.clip();
  planks(g, x0 - 4, y0 - 4, w + 8, h + 8, ['#eac08a', '#e4b87f', '#efc995'], '#d3a267');
  // tapis rond
  for (const [r, c] of [[178, '#f7a6b8'], [164, '#fff3e2'], [150, '#8fd0c4'], [104, '#fff3e2'], [94, '#ffd98a']] as const) blob(g, c, 360, 335, r * 1.12, r * 0.98);
  for (let k = 0; k < 16; k++) blob(g, '#fff3e2', 360 + Math.cos(k * 0.3927) * 142, 335 + Math.sin(k * 0.3927) * 125, 7);
  // soleil de la fenêtre
  g.fillStyle = 'rgba(255, 246, 200, 0.24)';
  for (const k of [0, 120]) {
    g.beginPath();
    g.moveTo(190 + k, y0);
    g.lineTo(290 + k, y0);
    g.lineTo(180 + k, y1);
    g.lineTo(50 + k, y1);
    g.fill();
  }
  g.restore();
  // barrière en bois de couleur
  const post = (x: number, y: number, i: number) => {
    round(g, x - 9, y - 12, 18, 20, 7);
    ink(g, ['#f2695c', '#f6b83c', '#58b368', '#4fa3e0'][i % 4], 2.2);
    blob(g, 'rgba(255,255,255,.5)', x - 3, y - 7, 3, 2);
  };
  round(g, x0 - 9, y0 - 9, w + 18, h + 18, 22);
  g.strokeStyle = INK;
  g.lineWidth = 12;
  g.stroke();
  g.strokeStyle = '#fff8ea';
  g.lineWidth = 7;
  g.stroke();
  for (let i = 0; i <= 14; i++) {
    post(x0 + (w * i) / 14, y0 - 9, i);
    post(x0 + (w * i) / 14, y1 + 9, i + 2);
  }
  for (let i = 1; i < 10; i++) {
    post(x0 - 9, y0 + (h * i) / 10, i);
    post(x1 + 9, y0 + (h * i) / 10, i + 1);
  }
}

function paintTable(g: Ctx, plan: Plan): void {
  const [x0, y0, x1, y1] = plan.area;
  const [w, h] = [x1 - x0, y1 - y0];
  // le sol, plus bas : sombre, avec des coussins pour les chutes
  planks(g, 0, 0, ARCADE_W, ARCADE_H, ['#6f5a7c', '#695477', '#756083'], '#584566');
  for (let i = 0; i < 18; i++) {
    const [x, y] = i < 7 ? [30 + i * 110, 612] : i < 11 ? [26, 130 + (i - 7) * 125] : i < 15 ? [694, 130 + (i - 11) * 125] : [150 + (i - 15) * 210, 40];
    g.save();
    g.translate(x, y);
    g.rotate(rnd(i) - 0.5);
    round(g, -34, -25, 68, 50, 20);
    ink(g, ['#8f6fb0', '#5f8fb8', '#b8708c', '#6fa38c'][i % 4], 2.4);
    blob(g, 'rgba(255,255,255,.16)', -8, -8, 14, 8);
    blob(g, 'rgba(0,0,0,.3)', 0, 0, 3);
    g.restore();
  }
  g.fillStyle = 'rgba(30, 16, 40, 0.42)';
  round(g, x0 + 6, y0 + 18, w + 8, h + 32, 26);
  g.fill();
  for (const x of [x0 + 34, x1 - 62]) {
    round(g, x, y1 + 8, 28, 60, 6);
    ink(g, '#a86a38', 3);
  }
  round(g, x0 - 4, y0 + 6, w + 8, h + 20, 24);
  ink(g, '#b87a43', 3);
  round(g, x0 - 4, y0 - 4, w + 8, h + 8, 24);
  ink(g, '#eebd82', 3);
  g.save();
  g.clip();
  planks(g, x0 - 4, y0 - 4, w + 8, h + 8, ['#f0c48b', '#ecbd81', '#f3cb96'], '#dca86c');
  // napperon à carreaux
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 6; j++) {
      g.fillStyle = (i + j) % 2 ? '#fdf6e6' : '#a6d9e8';
      g.fillRect(225 + i * 30, 240 + j * 30, 30, 30);
    }
  }
  g.strokeStyle = '#fff';
  g.lineWidth = 5;
  g.strokeRect(225, 240, 270, 180);
  g.restore();
  // liseré rouge : attention au bord
  round(g, x0 + 7, y0 + 7, w - 14, h - 14, 16);
  g.setLineDash([16, 12]);
  g.strokeStyle = '#ef6a5a';
  g.lineWidth = 5;
  g.stroke();
  g.setLineDash([]);
}

function paintRails(g: Ctx, b: Box): void {
  const n = Math.round(loopLength(b) / 17);
  for (let i = 0; i < n; i++) {
    const p = onLoop(b, (i * loopLength(b)) / n);
    line(g, '#8a5a34', 6, [[p.x - Math.sin(p.a) * 15, p.y + Math.cos(p.a) * 15], [p.x + Math.sin(p.a) * 15, p.y - Math.cos(p.a) * 15]]);
  }
  for (const [w, c] of [[5, '#5d6472'], [2.4, '#c9d0db']] as const) {
    for (const o of [-8, 8]) {
      round(g, b.x + o, b.y + o, b.w - 2 * o, b.h - 2 * o, BEND - o);
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke();
    }
  }
}

let scene: { level: number; canvas: HTMLCanvasElement } | null = null;
function backdrop(level: number): HTMLCanvasElement {
  if (scene?.level !== level) {
    const canvas = scene?.canvas ?? document.createElement('canvas');
    canvas.width = ARCADE_W * 1.5;
    canvas.height = ARCADE_H * 1.5;
    const g = canvas.getContext('2d')!;
    g.scale(1.5, 1.5);
    const plan = planOf(level);
    (plan.table ? paintTable : paintRoom)(g, plan);
    if (plan.train) paintRails(g, plan.train);
    plan.holes.forEach((h) => drawHole(g, h));
    scene = { level, canvas };
  }
  return scene.canvas;
}

function drawBelt(g: Ctx, b: Belt, time: number): void {
  round(g, b.x, b.y, b.w, b.h, 12);
  ink(g, '#5d6b8a', 3);
  g.save();
  g.clip();
  const long = b.dx ? b.w : b.h;
  g.translate(b.x + (b.dx < 0 ? b.w : 0), b.y + (b.dy < 0 ? b.h : 0));
  if (b.dy) g.transform(0, b.dy, 1, 0, 0, 0);
  else g.scale(b.dx, 1);
  const wide = b.dx ? b.h : b.w;
  for (let x = ((time * 85) % 44) - 44; x < long; x += 44) line(g, '#ffe08a', 7, [[x + 8, wide / 2 - 14], [x + 22, wide / 2], [x + 8, wide / 2 + 14]]);
  g.restore();
}

function drawFan(g: Ctx, f: Fan, time: number): void {
  const on = fanOn(time);
  const x = f.dx < 0 ? f.x + f.w + 26 : f.x - 26;
  const y = f.y + f.h / 2;
  if (on) {
    g.save();
    for (let i = 0; i < 7; i++) {
      const p = (time * 1.1 + i / 7) % 1;
      const px = x + f.dx * (30 + p * f.w);
      const py = f.y + 10 + ((i * 37) % (f.h - 20));
      g.globalAlpha = Math.sin(p * Math.PI) * 0.85;
      line(g, '#ffffff', 4, [[px, py], [px - f.dx * 14, py + 4], [px - f.dx * 34, py]]);
    }
    g.restore();
  }
  blob(g, 'rgba(74, 44, 26, 0.25)', x, y + 34, 30, 10);
  round(g, x - 18, y + 16, 36, 18, 8);
  ink(g, '#f2695c');
  oval(g, x, y - 6, 28, 32);
  ink(g, '#dff1fa', 3);
  g.save();
  g.translate(x, y - 6);
  g.scale(0.86, 1);
  g.rotate(on ? time * 16 : time * 1.2);
  for (let k = 0; k < 4; k++) {
    g.rotate(Math.PI / 2);
    blob(g, '#4fa3e0', 0, -14, 7.5, 13, 0.3);
  }
  blob(g, '#f6b83c', 0, 0, 6);
  g.restore();
}

function drawBlock(g: Ctx, b: Block): void {
  const tall = b.kind === 'cube' ? 26 : 13;
  g.fillStyle = 'rgba(74, 44, 26, 0.24)';
  round(g, b.x + 3, b.y + 8, b.w + 4, b.h + 4, 10);
  g.fill();
  if (b.kind === 'cube') {
    round(g, b.x, b.y - tall, b.w, b.h + tall, 9);
    ink(g, b.tint, 3);
    g.fillStyle = 'rgba(60, 20, 10, 0.2)';
    round(g, b.x + 1.4, b.y + b.h - tall, b.w - 2.8, tall - 1.4, [0, 0, 8, 8] as unknown as number);
    g.fill();
    round(g, b.x + 7, b.y - tall + 7, b.w - 14, b.h - 14, 6);
    g.fillStyle = '#fff3e2';
    g.fill();
    g.fillStyle = b.tint;
    g.font = '800 34px Andika, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(b.text ?? '', b.x + b.w / 2, b.y - tall + b.h / 2 + 2);
    return;
  }
  round(g, b.x, b.y - tall + 9, b.w, b.h + 4, 6);
  ink(g, b.tint, 3);
  round(g, b.x + 5, b.y + b.h - 11, b.w - 7, 10, 3);
  ink(g, '#fff8ea', 2);
  line(g, '#d9c7a8', 1.4, [[b.x + 9, b.y + b.h - 6], [b.x + b.w - 5, b.y + b.h - 6]]);
  round(g, b.x, b.y - tall, b.w, b.h, 6);
  ink(g, b.tint, 3);
  g.fillStyle = 'rgba(60, 20, 10, 0.18)';
  g.fillRect(b.x + 1.5, b.y - tall + 1.5, 11, b.h - 3);
  round(g, b.x + b.w / 2 - 24, b.y - tall + 13, 56, 18, 5);
  g.fillStyle = '#fff3e2';
  g.fill();
  line(g, b.tint, 2.6, [[b.x + b.w / 2 - 15, b.y - tall + 22], [b.x + b.w / 2 + 22, b.y - tall + 22]]);
}

function drawTrain(g: Ctx, s: BouleState, b: Box): void {
  // les rails s'allument devant la locomotive
  if (s.trainStop <= 0) {
    for (let k = 1; k <= 5; k++) {
      const p = onLoop(b, s.train + 26 + k * 24);
      g.globalAlpha = 0.75 - k * 0.12;
      blob(g, '#ff5a4a', p.x, p.y, 6);
    }
    g.globalAlpha = 1;
  }
  for (let i = WAGONS - 1; i >= 0; i--) {
    const p = wagonAt(b, s.train, i);
    if (i) {
      const q = onLoop(b, s.train - i * WAGON + WAGON / 2);
      line(g, INK, 5, [[p.x, p.y], [q.x, q.y]]);
    }
    g.save();
    g.translate(p.x, p.y);
    blob(g, 'rgba(74, 44, 26, 0.28)', 2, 9, 23, 17, p.a);
    g.rotate(p.a);
    for (const [x, y] of [[-12, -15], [10, -15], [-12, 15], [10, 15]]) {
      oval(g, x, y, 6, 4);
      ink(g, '#474e5e', 2);
    }
    round(g, -20, -14, 40, 28, i ? 7 : 11);
    ink(g, ['#e8504f', '#4fa3e0', '#f6b83c'][i], 3);
    if (i) {
      round(g, -13, -8, 26, 16, 4);
      ink(g, '#8a5a34', 2);
      for (const [x, y] of [[-6, -2], [1, 2], [7, -2]]) blob(g, i === 1 ? '#ff8a3a' : '#7ccf5a', x, y, 5);
    } else {
      round(g, -17, -11, 15, 22, 4);
      ink(g, '#ffd98a', 2.2);
      oval(g, 9, 0, 6);
      ink(g, '#474e5e', 2.4);
      blob(g, '#fff3a8', 18.5, -7, 3.4);
      blob(g, '#fff3a8', 18.5, 7, 3.4);
    }
    g.restore();
  }
  const loco = onLoop(b, s.train + 8);
  for (let k = 0; k < 3; k++) {
    const t = (s.time * 0.9 + k / 3) % 1;
    g.globalAlpha = (1 - t) * 0.7;
    blob(g, '#fff', loco.x + Math.sin(k * 4 + t * 3) * 5, loco.y - 10 - t * 34, 5 + t * 8);
  }
  g.globalAlpha = 1;
}

function drawVacuum(g: Ctx, s: BouleState): void {
  const b = s.boss!;
  const warn = b.phase === 'warn';
  const off = b.phase === 'tired' || b.phase === 'dizzy';
  if (warn) {
    g.save();
    g.translate(b.x, b.y);
    g.rotate(b.angle);
    g.globalAlpha = 0.35 + Math.sin(s.time * 20) * 0.15;
    g.fillStyle = '#ff5a4a';
    g.fillRect(30, -34, 250, 68);
    g.globalAlpha = 0.9;
    for (let k = 0; k < 4; k++) line(g, '#fff', 6, [[70 + k * 52, -15], [88 + k * 52, 0], [70 + k * 52, 15]]);
    g.restore();
  }
  g.save();
  g.translate(b.x + (warn || b.phase === 'dizzy' ? Math.sin(s.time * 60) * 2 : 0), b.y);
  blob(g, 'rgba(74, 44, 26, 0.3)', 2, 12, 43, 36);
  g.save();
  g.rotate(b.angle);
  // brosses et bouche, à l'avant
  for (const d of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const a = s.time * (off ? 2 : 16) * d + k * 1.257;
      line(g, '#6b7280', 3, [[24, d * 28], [24 + Math.cos(a) * 15, d * 28 + Math.sin(a) * 15]]);
    }
  }
  g.restore();
  oval(g, 0, 6, 39, 36);
  ink(g, '#565d6e', 3);
  oval(g, 0, 0, 39, 36);
  ink(g, '#7b8499', 3);
  blob(g, '#98a1b5', 0, -2, 31, 28);
  blob(g, 'rgba(255,255,255,.35)', -13, -17, 11, 6, -0.4);
  g.save();
  g.rotate(b.angle);
  round(g, 24, -15, 13, 30, 6);
  ink(g, '#2f3543', 2.4);
  g.restore();
  // le visage suit la direction, mais reste droit
  const fx = Math.cos(b.angle) * 7;
  const fy = Math.sin(b.angle) * 6;
  for (const d of [-1, 1]) {
    const [x, y] = [fx + d * 11, fy - 6];
    oval(g, x, y, 8.5, 9.5);
    ink(g, '#fff', 2.2);
    if (b.phase === 'dizzy') {
      line(g, INK, 2.4, [[x - 4, y - 4], [x + 4, y + 4]]);
      line(g, INK, 2.4, [[x + 4, y - 4], [x - 4, y + 4]]);
    } else blob(g, '#2b1810', x + fx * 0.4, y + fy * 0.4 + (b.phase === 'tired' ? 3 : 0), 4.2, b.phase === 'tired' ? 2.6 : 5);
    if (!off) line(g, INK, 3, [[x - 7, y - 11 - d * -3], [x + 7, y - 11 - d * 3]]);
  }
  if (off) {
    oval(g, fx, fy + 11, 5, 4);
    ink(g, '#8c3b30', 2);
  } else line(g, INK, 2.8, [[fx - 7, fy + 12], [fx, fy + 9], [fx + 7, fy + 12]]);
  blob(g, warn ? '#ff3b30' : off ? '#6ee787' : '#ffd23f', 0, -29, 5);
  if (b.phase === 'dizzy') {
    for (let k = 0; k < 3; k++) blob(g, '#ffe066', Math.cos(s.time * 5 + k * 2.1) * 34, -36 + Math.sin(s.time * 5 + k * 2.1) * 8, 4.4);
  }
  g.restore();
}

function drawMouse(g: Ctx, s: BouleState): void {
  const m = s.mouse!;
  const walk = m.target || dist(m, m.home) > 7 ? Math.sin(s.time * 20) : 0;
  g.save();
  g.translate(m.x, m.y - Math.abs(walk) * 3);
  g.scale(m.face, 1);
  blob(g, 'rgba(74, 44, 26, 0.22)', 0, 12, 17, 5);
  line(g, INK, 5, [[-12, 4], [-21, 0], [-26, -7 + walk * 3]]);
  line(g, '#f0a9a0', 2.4, [[-12, 4], [-21, 0], [-26, -7 + walk * 3]]);
  for (const d of [-1, 1]) {
    oval(g, d * 6 + walk * d * 2, 11, 4, 2.6);
    ink(g, '#f3b9a8', 1.8);
  }
  oval(g, -2, 2, 14, 10);
  ink(g, '#b8bfcc', 2.4);
  oval(g, 3, -11, 7);
  ink(g, '#b8bfcc', 2.4);
  blob(g, '#f0a9a0', 3, -11, 3.8);
  oval(g, 10, -3, 10, 8.6);
  ink(g, '#c9d0db', 2.4);
  oval(g, 13, -13, 6);
  ink(g, '#c9d0db', 2.2);
  blob(g, '#f0a9a0', 13, -13, 3.2);
  blob(g, '#2b1810', 12, -4, 2.2, 2.8);
  blob(g, '#fff', 11.4, -5, 0.9);
  blob(g, '#e58b8b', 20, -2, 2.4);
  g.restore();
}

/** Le cochon d'Inde, tricolore comme le compagnon, dans un cadre d'environ 44 × 34. */
function drawGuinea(g: Ctx, s: BouleState): void {
  const speed = Math.hypot(s.vx, s.vy);
  const gait = s.run / 9;
  const go = Math.min(1, speed / 60);
  const scared = s.warned > 0.05 || !!s.fall;
  g.save();
  g.scale(s.face, 1);
  g.translate(-1, 3 - Math.abs(Math.sin(gait)) * 3 * go);
  g.rotate(clamp(s.vy / 900, -0.22, 0.22));
  [[-12, 1], [-5, 0], [6, 1], [12, 0]].forEach(([x, far], i) => {
    oval(g, x + Math.sin(gait + i * 1.7) * 4 * go, 13, 4.2, 3.2);
    ink(g, far ? '#dd9f8d' : '#f3b9a8', 1.8);
  });
  const back = () => {
    g.beginPath();
    g.moveTo(-22, 2);
    g.bezierCurveTo(-23, -11, -12, -15, -1, -14);
    g.lineTo(8, 12);
    g.bezierCurveTo(-8, 15, -21, 13, -22, 2);
  };
  back();
  ink(g, '#c9793c', 4);
  g.save();
  back();
  g.clip();
  g.fillStyle = '#5d3a26';
  g.fillRect(-26, -18, 13, 36);
  g.fillStyle = '#fff6e8';
  g.fillRect(-13, -18, 10, 36);
  g.restore();
  // oreille du fond, tête, liste blanche
  oval(g, 18, -13, 6, 4, 0.5);
  ink(g, '#c9793c', 2);
  oval(g, 9, -1, 14, 13);
  ink(g, '#c9793c', 4);
  g.save();
  oval(g, 9, -1, 14, 13);
  g.clip();
  g.fillStyle = '#5d3a26';
  g.beginPath();
  g.ellipse(-2, -10, 9, 9, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fff6e8';
  g.beginPath();
  g.ellipse(13, 9, 12, 9, 0, 0, Math.PI * 2);
  g.fill();
  g.fillRect(9, -16, 6, 24);
  g.restore();
  oval(g, -1, -11, 6.4, 4.2, -0.5);
  ink(g, '#5d3a26', 2);
  blob(g, '#f0a9a0', -1, -10.6, 3.4, 2, -0.5);
  g.beginPath(); // épi
  g.moveTo(8, -13);
  g.lineTo(8, -19);
  g.lineTo(11, -16);
  g.lineTo(14, -21);
  g.lineTo(15, -13);
  ink(g, '#fff6e8', 1.8);
  const lookY = clamp(s.vy / 160, -1, 1);
  for (const [x, k] of [[5, 1], [17.4, 0.92]]) {
    if (s.smile > 0 && !scared) {
      g.beginPath();
      g.arc(x, 0, 3.2, Math.PI * 1.1, Math.PI * 1.9);
      g.strokeStyle = '#2b1810';
      g.lineWidth = 2.2;
      g.stroke();
      continue;
    }
    if (scared) {
      oval(g, x, -1.6, 4.4, 5);
      ink(g, '#fff', 1.3);
    }
    blob(g, '#2b1810', x, -1.6 + lookY, scared ? 2.2 : 3.2 * k, scared ? 2.4 : 3.9 * k);
    blob(g, '#fff', x - 1, -3.2 + lookY, 1.2);
  }
  blob(g, 'rgba(255, 125, 146, 0.7)', 2, 4.6, 3, 1.8);
  blob(g, 'rgba(255, 125, 146, 0.7)', 20, 4.4, 2.2, 1.6);
  blob(g, '#e58b8b', 12, 3, 2.2, 1.6);
  if (scared) {
    oval(g, 12, 7.6, 2, 2.6);
    ink(g, '#8c3b30', 1.4);
  } else line(g, INK, 1.6, [[9, 6], [10.6, 7.2], [12, 5.8], [13.4, 7.2], [15, 6]]);
  g.restore();
}

function drawBall(g: Ctx, s: BouleState): void {
  let k = 1;
  let [x, y] = [s.x, s.y];
  if (s.fall) {
    const t = 1 - s.fall.t / 0.8;
    k = Math.max(0, 1 - t * 1.35);
    x += (s.fall.x - x) * Math.min(1, t * 2);
    y += (s.fall.y - y) * Math.min(1, t * 2);
  }
  if (k <= 0) return;
  if (!s.fall) blob(g, 'rgba(74, 44, 26, 0.28)', x + 4, y + 17, R * 0.95, R * 0.62);
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  if (s.fall) g.rotate(s.time * 9);
  const shell = (front: boolean) => {
    // bande colorée puis pastilles ; les points de derrière se voient à travers la boule
    for (let i = 0; i < 32; i++) {
      const [a, b] = [s.dots[i], s.dots[(i + 1) % 32]];
      if (a[2] + b[2] > 0 !== front) continue;
      line(g, front ? 'rgba(255, 105, 125, 0.5)' : 'rgba(214, 72, 100, 0.34)', front ? 5 : 3.4, [[a[0] * R * 0.95, a[1] * R * 0.95], [b[0] * R * 0.95, b[1] * R * 0.95]]);
    }
    for (const [px, py, pz] of s.dots.slice(32)) {
      if (pz > 0 !== front) continue;
      const flat = Math.max(0.3, Math.abs(pz));
      blob(g, front ? 'rgba(255, 255, 255, 0.85)' : 'rgba(90, 160, 200, 0.4)', px * R * 0.92, py * R * 0.92, 4, 4 * flat, Math.atan2(py, px) + Math.PI / 2);
    }
  };
  blob(g, 'rgba(190, 232, 250, 0.5)', 0, 0, R);
  shell(false);
  g.save();
  g.scale(0.94, 0.94);
  drawGuinea(g, s);
  g.restore();
  g.globalAlpha = 0.8;
  shell(true);
  g.globalAlpha = 1;
  const glass = g.createRadialGradient(-9, -12, 4, 0, 0, R);
  glass.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
  glass.addColorStop(0.65, 'rgba(180, 228, 250, 0.06)');
  glass.addColorStop(1, 'rgba(110, 185, 225, 0.5)');
  g.fillStyle = glass;
  oval(g, 0, 0, R);
  g.fill();
  g.strokeStyle = '#3f86ac';
  g.lineWidth = 2.6;
  g.stroke();
  g.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(0, 0, R - 6, Math.PI * 1.12, Math.PI * 1.42);
  g.stroke();
  blob(g, 'rgba(255, 255, 255, 0.9)', 2, -R + 6, 2.2);
  if (s.shield > 0 && !s.fall) {
    g.strokeStyle = `rgba(253, 224, 71, ${0.5 + Math.sin(s.time * 16) * 0.35})`;
    g.lineWidth = 4;
    oval(g, 0, 0, R + 6);
    g.stroke();
  }
  g.restore();
}

function drawMarble(g: Ctx, m: Marble): void {
  blob(g, 'rgba(74, 44, 26, 0.26)', m.x + 2, m.y + 9, 13, 8);
  oval(g, m.x, m.y, 14);
  ink(g, '#e8f6fb', 2.4);
  g.save();
  g.translate(m.x, m.y);
  g.rotate(m.spin);
  g.beginPath();
  g.moveTo(-10, 0);
  g.quadraticCurveTo(0, -12, 10, 0);
  g.quadraticCurveTo(0, -3, -10, 0);
  g.fillStyle = m.tint;
  g.fill();
  g.beginPath();
  g.moveTo(-10, 0);
  g.quadraticCurveTo(0, 12, 10, 0);
  g.quadraticCurveTo(0, 3, -10, 0);
  g.fill();
  g.restore();
  blob(g, '#fff', m.x - 5, m.y - 6, 3.4, 2.4, -0.6);
}

function draw(g: Ctx, rt: Rt): void {
  const s = rt.state;
  const plan = planOf(s.built);
  g.drawImage(backdrop(s.built), 0, 0, ARCADE_W, ARCADE_H);
  plan.belts.forEach((b) => drawBelt(g, b, s.time));
  if (plan.train) drawTrain(g, s, plan.train);
  // ce qui est plus bas à l'écran passe devant
  const items: [number, () => void][] = [
    ...plan.blocks.map((b): [number, () => void] => [b.y + b.h - 20, () => drawBlock(g, b)]),
    ...s.veg.map((v): [number, () => void] => [v.y, () => {
      const k = Math.min(1, (s.time - v.born) * 3) * 1.2;
      blob(g, 'rgba(74, 44, 26, 0.24)', v.x + 1, v.y + 17, 16, 5);
      g.save();
      g.translate(v.x, v.y - 2 + Math.sin(s.time * 3 + v.x) * 2.5);
      g.scale(k, k);
      VEG[v.kind][1](g);
      blob(g, 'rgba(255, 255, 255, 0.5)', -5, -5, 3.4, 2, -0.7);
      g.restore();
    }]),
    ...s.marbles.map((m): [number, () => void] => [m.y, () => drawMarble(g, m)]),
    [s.fall ? -1 : s.y, () => drawBall(g, s)],
  ];
  if (plan.fan) items.push([plan.fan.y + plan.fan.h / 2, () => drawFan(g, plan.fan!, s.time)]);
  if (s.mouse) items.push([s.mouse.y, () => drawMouse(g, s)]);
  if (s.boss) items.push([s.boss.y, () => drawVacuum(g, s)]);
  items.sort((a, b) => a[0] - b[0]).forEach(([, paint]) => paint());

  // petite flèche vers le légume le plus proche, quand il est loin
  const goal = [...s.veg].sort((a, b) => dist(a, s) - dist(b, s))[0];
  if (goal && dist(goal, s) > 150 && !s.fall) {
    g.save();
    g.translate(s.x, s.y);
    g.rotate(Math.atan2(goal.y - s.y, goal.x - s.x));
    g.translate(R + 20 + Math.sin(s.time * 6) * 3, 0);
    g.beginPath();
    g.moveTo(-6, -9);
    g.lineTo(9, 0);
    g.lineTo(-6, 9);
    g.closePath();
    g.globalAlpha = 0.9;
    ink(g, '#ffb14a', 2.4);
    g.restore();
  }
  drawParticles(g, s.particles);
  drawFloatingPopups(g, s.popups);
  if (s.boss) drawBossHealthBar(g, 'Aspirateur', s.boss.hp, s.boss.maxHp, '#60a5fa');
}

const engine: ArcadeGameEngine<BouleState> = {
  id: 'cochon-inde',
  controlScheme: 'dpad-action',
  actionLabel: 'Turbo',
  backdropColors: ['#a9d8e6', '#b98350'],
  instructions: 'Roule vers les légumes. Lâche le joystick pour freiner ; le turbo passe au-dessus des trous.',
  createInitial: () => {
    const state = { time: 0, popups: [], particles: [] } as unknown as BouleState;
    build(state, 1);
    return {
      state, score: 0, count: 0, lives: 5, maxLives: 5, level: 1, status: 'playing', statusText: '',
      banner: 'Roule et ramasse les légumes !', metrics: [{ label: 'Turbo', value: 'prêt', tone: 'good' }],
    };
  },
  step,
  draw,
};

export const cochonInde: AnimalGame = {
  meta: {
    id: 'cochon-inde',
    animalName: 'Cochon d’Inde',
    title: 'La Boule qui Roule',
    genre: 'Boule & Équilibre',
    category: 'action',
    tagline: 'Fais rouler la boule dans la chambre et ramasse tous les légumes !',
    controlsHint: 'Flèches : rouler · Espace : turbo',
    accentColor: '#ffb14a',
    cardBg: '#3a2618',
    badgeText: 'Roulade',
  },
  engine,
  levels: {
    hints: [
      'Roule et ramasse les légumes.',
      'Attention aux trous ! Une souris t’aide.',
      'Le tapis roulant et le ventilateur te poussent.',
      'Des billes ! Tape l’aspirateur avec le turbo.',
      'Sur la table : ne tombe pas, et laisse passer le train.',
      'La grande chambre, avec le train et l’aspirateur.',
    ],
    goal: counted('🥕', 18, 2),
  },
  framing: { see: [430, 400] },
  stars: { oneStar: 900, twoStars: 2000, threeStars: 3200 },
  music: {
    tempoMs: 190,
    melody: [523.25, 0, 659.25, 0, 783.99, 659.25, 0, 523.25, 587.33, 0, 698.46, 0, 659.25, 587.33, 523.25, 0],
    harmony: [0, 392, 0, 392, 0, 392, 0, 392, 0, 440, 0, 440, 0, 392, 0, 392],
    bass: [130.81, 0, 0, 0, 164.81, 0, 0, 0, 146.83, 0, 0, 0, 196, 0, 130.81, 0],
    wave: 'sine',
  },
  cry: [{ f: 900, to: 1700, dur: 0.12, gain: 0.07 }, { f: 940, to: 1800, dur: 0.12, at: 0.17, gain: 0.07 }, { f: 1000, to: 2000, dur: 0.18, at: 0.34, gain: 0.07 }],
  icon: (
    <>
      <ellipse cx="9" cy="17" rx="7" ry="5" transform="rotate(-35 9 17)" fill="#5d3a26" stroke="#2e1a12" strokeWidth="2.2" />
      <ellipse cx="39" cy="17" rx="7" ry="5" transform="rotate(35 39 17)" fill="#c9793c" stroke="#2e1a12" strokeWidth="2.2" />
      <ellipse cx="24" cy="26" rx="17" ry="15.5" fill="#c9793c" stroke="#2e1a12" strokeWidth="2.2" />
      <path d="M8.5 21 C10 14.5 16 11.6 21 11.6 C22 17 18 23 9.5 27 C8.4 25 8.1 23 8.5 21 Z" fill="#5d3a26" />
      <path d="M21.5 11.6 C23.5 11.4 25.5 11.5 27 11.8 C27 18 28 22 33 25 C38 28 38 33 34 36.8 C28 41.5 20 41.5 14 36.8 C10 33 10 28 15 25 C20 22 21.5 18 21.5 11.6 Z" fill="#fff6e8" />
      <path d="M20 12 L19 6 L23 9 L26 4.5 L28 12 Z" fill="#fff6e8" stroke="#2e1a12" strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="15.5" cy="24" rx="3" ry="3.6" fill="#2b1810" />
      <ellipse cx="32.5" cy="24" rx="3" ry="3.6" fill="#2b1810" />
      <circle cx="14.5" cy="22.5" r="1.2" fill="#fff" />
      <circle cx="31.5" cy="22.5" r="1.2" fill="#fff" />
      <ellipse cx="24" cy="28.5" rx="2.8" ry="2" fill="#e58b8b" />
      <path d="M20.5 32 Q22.2 34 24 32 Q25.8 34 27.5 32" stroke="#2e1a12" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12.5" cy="30" r="2.2" fill="#ff7d92" fillOpacity="0.7" />
      <circle cx="35.5" cy="30" r="2.2" fill="#ff7d92" fillOpacity="0.7" />
    </>
  ),
};
