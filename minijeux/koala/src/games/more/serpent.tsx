// Le Long Serpent : le Snake classique, en douceur. Le corps est une file de cases ; le dessin glisse d'une case à l'autre.
import {
  drawBossHealthBar, drawFloatingPopups, drawParticles, spawnParticles, stepFloatingPopups, stepParticles,
  type AnimParticle, type FloatingPopup,
} from '../bonusVisuals';
import { ARCADE_H, ARCADE_W, type ArcadeGameEngine, type ArcadeInput, type ArcadeRuntime, type AudioFxBridge } from '../types';
import { counted, type AnimalGame } from './kit';

const N = 11;
const T = 48;
const OX = (ARCADE_W - N * T) / 2;
const OY = 60;
const INK = '#4a2c1a';
/** Au-delà, on ne grandit plus : le jardin deviendrait trop petit. */
const MAX_LEN = 20;

type Dir = 'left' | 'right' | 'up' | 'down';
const VEC: Record<Dir, [number, number]> = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const BACK: Record<Dir, Dir> = { left: 'right', right: 'left', up: 'down', down: 'up' };
const DIRS = Object.keys(VEC) as Dir[];

export interface Cell { x: number; y: number }
/** jump : cette case est la sortie d'un terrier ; rien ne la relie à la suivante du corps. */
interface BodyCell extends Cell { jump?: boolean }
interface Fruit extends Cell { kind: number; legs: boolean; hops: number; rest: number; vx: number; vy: number; born: number; gold?: boolean }
interface Toad extends Cell { hp: number; maxHp: number; phase: 'sit' | 'warn' | 'jump'; t: number; to: Cell; hurt: number }

export interface SerpentState {
  built: number;
  /** Tête, en unités du terrain (suivie par la coque). */
  x: number;
  y: number;
  body: BodyCell[];
  len: number;
  /** Avancée de body[1] vers body[0], de 0 à 1. */
  p: number;
  grow: number;
  grew: boolean;
  dir: Dir;
  /** Virages demandés d'avance, avec le nombre de cases d'attente. */
  queue: { dir: Dir; wait: number }[];
  /** Nez contre un obstacle : encore un instant pour tourner. */
  grace: number;
  /** Répit après un choc. */
  wait: number;
  hurt: number;
  touch: { x: number; y: number; moved: boolean } | null;
  stones: Set<number>;
  holes: Cell[];
  fruits: Fruit[];
  served: number;
  hedge: (Cell & { from: Cell; dx: number; p: number }) | null;
  /** Coccinelle : prête à zéro, sinon secondes avant son retour. */
  bug: number;
  boss: Toad | null;
  bossSeen: boolean;
  time: number;
  since: number;
  angle: number;
  chew: number;
  popups: FloatingPopup[];
  particles: AnimParticle[];
}
type Rt = ArcadeRuntime<SerpentState>;

interface Plan { speed: number; stones: [number, number][]; holes?: [number, number][]; hedge?: number; legs?: boolean; boss?: number }
const PLANS: Plan[] = [
  { speed: 2.5, stones: [] },
  { speed: 2.8, stones: [[3, 3], [7, 3], [3, 7], [7, 7]] },
  { speed: 3, stones: [[3, 5], [4, 5], [5, 5], [6, 5], [7, 5]], holes: [[5, 2], [5, 8]] },
  { speed: 3.1, stones: [[2, 5], [8, 5], [5, 2], [5, 8]], legs: true, boss: 3 },
  { speed: 3.5, stones: [[3, 2], [7, 2], [3, 8], [7, 8]], holes: [[1, 5], [9, 5]], hedge: 4, legs: true },
  { speed: 4, stones: [[8, 2], [2, 8], [5, 2], [5, 8]], holes: [[2, 2], [8, 8]], hedge: 5, legs: true, boss: 4 },
];
const planOf = (level: number) => PLANS[Math.max(1, Math.min(6, level)) - 1];

const key = (x: number, y: number) => y * N + x;
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N;
const cx = (x: number) => OX + x * T + T / 2;
const cy = (y: number) => OY + y * T + T / 2;
const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const far = (a: Cell, b: Cell) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const onToad = (b: Cell, x: number, y: number) => x >= b.x && x <= b.x + 1 && y >= b.y && y <= b.y + 1;

const bodyAt = (s: SerpentState, x: number, y: number) => s.body.some((c, i) => i < s.body.length - 1 && c.x === x && c.y === y);

/** La tête ne peut pas aller là. La dernière case du corps, qui se libère, ne compte pas. */
export function blocked(s: SerpentState, x: number, y: number): boolean {
  if (!inside(x, y) || s.stones.has(key(x, y)) || bodyAt(s, x, y)) return true;
  if (s.hedge && (same(s.hedge, { x, y }) || (s.hedge.p < 0.4 && same(s.hedge.from, { x, y })))) return true;
  return !!s.boss && s.boss.phase !== 'jump' && onToad(s.boss, x, y);
}
const canGo = (s: SerpentState, d: Dir, from: Cell = s.body[0]) => !blocked(s, from.x + VEC[d][0], from.y + VEC[d][1]);

/** Place libre accessible depuis une case (jusqu'à 40 : au-delà, c'est assez). */
function room(s: SerpentState, from: Cell): number {
  const seen = new Set([key(from.x, from.y)]);
  const todo = [from];
  while (todo.length && seen.size < 40) {
    const c = todo.shift()!;
    for (const d of DIRS) {
      const n = { x: c.x + VEC[d][0], y: c.y + VEC[d][1] };
      if (seen.has(key(n.x, n.y)) || blocked(s, n.x, n.y)) continue;
      seen.add(key(n.x, n.y));
      todo.push(n);
    }
  }
  return seen.size;
}

/** La direction la plus dégagée, ou null si tout est bouché. */
function bestDir(s: SerpentState): Dir | null {
  let best: Dir | null = null;
  let most = 0;
  for (const d of DIRS) {
    if (!canGo(s, d)) continue;
    const [vx, vy] = VEC[d];
    const h = s.body[0];
    let run = 1;
    while (run < N && !blocked(s, h.x + vx * (run + 1), h.y + vy * (run + 1))) run++;
    const v = room(s, { x: h.x + vx, y: h.y + vy }) * 2 + run;
    if (v > most) [best, most] = [d, v];
  }
  return best;
}

function trim(s: SerpentState): void {
  while (s.body.filter((c) => !c.jump).length > s.len + 1) s.body.pop();
}

function freeCell(s: SerpentState, minHead: number): Cell | null {
  const head = s.body[0];
  const spots: Cell[] = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const c = { x, y };
      if (blocked(s, x, y) || far(c, head) < minHead) continue;
      if (s.holes.some((h) => same(h, c)) || s.fruits.some((f) => same(f, c))) continue;
      if (s.boss && (onToad(s.boss, x, y) || onToad(s.boss.to, x, y))) continue;
      // pas dans un cul-de-sac ni dans un coin
      if (DIRS.filter((d) => inside(x + VEC[d][0], y + VEC[d][1]) && !s.stones.has(key(x + VEC[d][0], y + VEC[d][1]))).length < 3) continue;
      spots.push(c);
    }
  }
  return spots.length ? spots[Math.floor(Math.random() * spots.length)] : minHead > 1 ? freeCell(s, 1) : null;
}

function serveFruits(s: SerpentState, level: number): void {
  const want = s.boss ? 3 : 2;
  while (s.fruits.length < want) {
    const c = freeCell(s, 3);
    if (!c) return;
    s.served += 1;
    const gold = !!s.boss && !s.fruits.some((f) => f.gold);
    s.fruits.push({
      ...c, vx: c.x, vy: c.y, kind: s.served % FRUITS.length, hops: 3, rest: 0.8, born: s.time, gold,
      legs: !gold && !!planOf(level).legs && s.served % 3 === 0,
    });
  }
}

function build(s: SerpentState, level: number): void {
  const plan = planOf(level);
  s.built = level;
  s.stones = new Set(plan.stones.map(([x, y]) => key(x, y)));
  s.holes = (plan.holes ?? []).map(([x, y]) => ({ x, y }));
  s.body = [3, 2, 1, 0].map((x) => ({ x, y: 9 }));
  Object.assign(s, { len: 3, p: 1, grow: 0, grew: false, dir: 'right', queue: [], grace: 0, wait: 2, hurt: 0, bug: 0, boss: null, bossSeen: false, angle: 0, served: 0, since: 0, fruits: [] });
  s.hedge = plan.hedge ? { x: 0, y: plan.hedge, from: { x: 0, y: plan.hedge }, dx: 1, p: 1 } : null;
  serveFruits(s, level);
  s.x = cx(3);
  s.y = cy(9);
}

/** Demande de virage. Le demi-tour se fait en deux virages, du côté libre. */
function want(s: SerpentState, d: Dir): void {
  const last = s.queue.length ? s.queue[s.queue.length - 1].dir : s.dir;
  if (s.wait > 0) {
    if (canGo(s, d)) s.dir = d;
    return;
  }
  if (d === last || s.queue.length >= 2) return;
  if (d !== BACK[last]) {
    s.queue.push({ dir: d, wait: 0 });
    return;
  }
  if (s.queue.length) return;
  const h = s.body[0];
  const sides = DIRS.filter((q) => q !== d && q !== s.dir && canGo(s, q))
    .map((q) => ({ q, to: { x: h.x + VEC[q][0], y: h.y + VEC[q][1] } }))
    .filter(({ to }) => canGo(s, d, to))
    .sort((a, b) => room(s, b.to) - room(s, a.to));
  if (sides.length) s.queue.push({ dir: sides[0].q, wait: 0 }, { dir: d, wait: 0 });
}

function readInput(s: SerpentState, input: ArcadeInput): void {
  if (input.justLeft) want(s, 'left');
  if (input.justRight) want(s, 'right');
  if (input.justUp) want(s, 'up');
  if (input.justDown) want(s, 'down');
  if (s.wait > 0) {
    const held = DIRS.find((d) => input[d]);
    if (held) want(s, held);
  }
  // le doigt : chaque glissé est un virage ; une simple touche tourne vers le point touché
  const { pointerX: px, pointerY: py } = input;
  if (input.pointerDown && px !== null && py !== null) {
    s.touch ??= { x: px, y: py, moved: false };
    const dx = px - s.touch.x;
    const dy = py - s.touch.y;
    if (Math.hypot(dx, dy) > 26) {
      want(s, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
      s.touch = { x: px, y: py, moved: true };
    }
  } else if (s.touch) {
    if (!s.touch.moved) {
      const dx = s.touch.x - s.x;
      const dy = s.touch.y - s.y;
      const flat = s.dir === 'left' || s.dir === 'right';
      if (Math.abs(flat ? dy : dx) > T / 2) want(s, flat ? (dy > 0 ? 'down' : 'up') : dx > 0 ? 'right' : 'left');
      else if ((flat ? dx * VEC[s.dir][0] : dy * VEC[s.dir][1]) < -T / 2) want(s, BACK[s.dir]);
    }
    s.touch = null;
  }
}

/** La tête est arrivée au milieu d'une case : terrier, virage, case suivante. Faux si c'est bouché. */
function advance(s: SerpentState, fx: AudioFxBridge): boolean {
  const h = s.body[0];
  const hole = s.holes.findIndex((c) => same(c, h));
  if (hole >= 0 && !h.jump) {
    const out = s.holes[1 - hole];
    s.body.unshift({ ...out, jump: true });
    fx.magic();
    spawnParticles(s.particles, cx(out.x), cy(out.y), 8, { color: '#b98350', kind: 'dust', speed: 80 });
  }
  while (s.queue.length) {
    const q = s.queue[0];
    if (q.dir === s.dir || q.dir === BACK[s.dir]) {
      s.queue.shift();
      continue;
    }
    if (canGo(s, q.dir)) {
      s.dir = q.dir;
      s.queue.shift();
      break;
    }
    // virage bouché : gardé deux cases, pour tourner dès que le passage s'ouvre
    if (s.grace === 0) q.wait += 1;
    if (q.wait <= 2) break;
    s.queue.shift();
  }
  if (!canGo(s, s.dir)) return false;
  const [vx, vy] = VEC[s.dir];
  const c = s.body[0];
  s.body.unshift({ x: c.x + vx, y: c.y + vy });
  // grandir : la queue attend une case
  s.grew = s.grow > 0;
  if (s.grew) {
    s.grow -= 1;
    s.len += 1;
  }
  trim(s);
  s.p = 0;
  s.grace = 0;
  return true;
}

function bump(rt: Rt, fx: AudioFxBridge): void {
  const s = rt.state;
  const [vx, vy] = VEC[s.dir];
  s.queue = [];
  s.grace = 0;
  if (rt.level >= 2 && s.bug <= 0) {
    s.bug = rt.level >= 5 ? 20 : 14;
    s.wait = 0.9;
    (fx.shield ?? fx.bonus)();
    spawnParticles(s.particles, s.x, s.y, 10, { color: '#f43f5e', kind: 'spark' });
    s.popups.push({ x: Math.max(OX + 70, Math.min(OX + N * T - 70, s.x)), y: s.y - 34, text: 'Merci, coccinelle !', color: '#fecdd3', life: 1.4 });
    rt.banner = 'La coccinelle t’a protégé. Elle revient bientôt.';
  } else {
    rt.lives -= 1;
    s.wait = 1.4;
    s.hurt = 1.2;
    s.len = Math.max(3, s.len - 2);
    s.grow = 0;
    trim(s);
    fx.hit();
    spawnParticles(s.particles, s.x + vx * 20, s.y + vy * 20, 10, { color: '#fde68a', kind: 'spark' });
    s.popups.push({ x: s.x, y: s.y - 34, text: 'Aïe !', color: '#fecaca', life: 1 });
    rt.banner = 'Boum ! Choisis par où repartir.';
    if (rt.lives <= 0) {
      rt.status = 'gameover';
      rt.statusText = 'Le serpent a besoin d’une sieste. On recommence ?';
      return;
    }
  }
  s.dir = bestDir(s) ?? s.dir;
}

function eat(rt: Rt, f: Fruit, fx: AudioFxBridge): void {
  const s = rt.state;
  s.fruits.splice(s.fruits.indexOf(f), 1);
  s.chew = 0.5;
  rt.count = (rt.count ?? 0) + 1;
  const quick = s.since < 5 ? 50 : 0;
  s.since = 0;
  rt.score += 100 + quick + (f.legs ? 50 : 0);
  if (s.len + s.grow < MAX_LEN) {
    s.grow += 1;
  }
  const x = cx(f.x);
  const y = cy(f.y);
  fx.play([{ f: 300, to: 620, dur: 0.1, gain: 0.09, type: 'triangle' }, { f: 1500, dur: 0.05, at: 0.05, gain: 0.05, noise: true }, { f: 880, dur: 0.12, at: 0.1, gain: 0.06 }]);
  spawnParticles(s.particles, x, y, 8, { color: f.gold ? '#fde047' : FRUITS[f.kind][0], kind: 'spark', speed: 80 });
  s.popups.push({ x, y: y - 26, text: quick ? 'Vite ! +150' : '+100', color: '#fef08a', life: 0.9 });
  const b = s.boss;
  if (f.gold && b) {
    b.hp -= 1;
    b.hurt = 1;
    (fx.bossHit ?? fx.bonus)();
    fx.play([{ f: 190, to: 90, dur: 0.35, gain: 0.1, type: 'sawtooth', at: 0.1 }]);
    s.popups.push({ x: cx(b.x + 0.5), y: cy(b.y) - 30, text: b.hp > 0 ? 'Croâ ?!' : 'Je m’en vais !', color: '#bbf7d0', life: 1.3 });
    if (b.hp <= 0) {
      spawnParticles(s.particles, cx(b.x + 0.5), cy(b.y + 0.5), 18, { color: '#86efac', kind: 'leaf', speed: 150 });
      s.boss = null;
      s.fruits.forEach((g) => { g.gold = false; });
      rt.score += 400;
      rt.banner = 'Le Roi Crapaud te laisse le jardin !';
      fx.win();
    } else rt.banner = `Encore ${b.hp} fruit${b.hp > 1 ? 's' : ''} doré${b.hp > 1 ? 's' : ''} !`;
  }
  serveFruits(s, rt.level);
}

/** Les fruits à pattes sautent d'une case quand la tête approche ; après trois sauts, ils sont fatigués. */
function stepFruits(s: SerpentState, dt: number, fx: AudioFxBridge): void {
  for (const f of s.fruits) {
    f.vx += (f.x - f.vx) * Math.min(1, dt * 9);
    f.vy += (f.y - f.vy) * Math.min(1, dt * 9);
    if (!f.legs || f.hops <= 0) continue;
    f.rest -= dt;
    const h = s.body[0];
    if (f.rest > 0 || s.wait > 0 || far(f, h) > 2 || far(f, h) < 1) continue;
    const to = DIRS.map((d) => ({ x: f.x + VEC[d][0], y: f.y + VEC[d][1] }))
      .filter((c) => !blocked(s, c.x, c.y) && ![...s.holes, ...s.fruits].some((o) => same(o, c)) && far(c, h) > far(f, h))
      .sort((a, b) => room(s, b) - room(s, a))[0];
    if (!to) continue;
    f.x = to.x;
    f.y = to.y;
    f.hops -= 1;
    f.rest = 1.1;
    fx.play([{ f: 700, to: 1100, dur: 0.08, gain: 0.05 }]);
  }
}

function stepHedgehog(s: SerpentState, dt: number): void {
  const w = s.hedge;
  if (!w) return;
  w.p = Math.min(1, w.p + dt / 1.1);
  if (w.p < 1) return;
  const next = { x: w.x + w.dx, y: w.y };
  const [vx, vy] = VEC[s.dir];
  const h = s.body[0];
  // il ne coupe jamais la route juste devant le nez du serpent
  const ahead = [1, 2, 3].some((k) => same(next, { x: h.x + vx * k, y: h.y + vy * k }));
  const stop = !inside(next.x, next.y) || s.stones.has(key(next.x, next.y)) || s.body.some((c) => same(c, next))
    || s.holes.some((c) => same(c, next)) || (s.boss && (onToad(s.boss, next.x, next.y) || onToad(s.boss.to, next.x, next.y)));
  w.from = { x: w.x, y: w.y };
  if (stop || ahead) {
    if (stop) w.dx *= -1;
    w.p = 0.5;
  } else {
    w.x = next.x;
    w.p = 0;
  }
}

/** Le Roi Crapaud occupe 2 × 2 cases ; son ombre montre où il va sauter. */
function stepToad(rt: Rt, dt: number, fx: AudioFxBridge): void {
  const s = rt.state;
  const plan = planOf(rt.level);
  if (!s.bossSeen && plan.boss && rt.goal && (rt.count ?? 0) >= rt.goal / 2) {
    const spot = toadSpot(s, null);
    if (spot) {
      s.bossSeen = true;
      s.boss = { x: -9, y: -9, hp: plan.boss, maxHp: plan.boss, phase: 'warn', t: 1.6, to: spot, hurt: 0 };
      rt.banner = 'Le Roi Crapaud ! Mange les fruits dorés pour qu’il parte.';
      fx.warn();
      const f = s.fruits.find((g) => !g.legs) ?? s.fruits[0];
      if (f) Object.assign(f, { gold: true, legs: false });
      serveFruits(s, rt.level);
    }
  }
  const b = s.boss;
  if (!b) return;
  b.hurt = Math.max(0, b.hurt - dt);
  b.t -= dt;
  if (b.t > 0) return;
  if (b.phase === 'sit') {
    const spot = toadSpot(s, b);
    b.t = spot ? 1.3 : 0.6;
    if (spot) {
      b.phase = 'warn';
      b.to = spot;
    }
  } else if (b.phase === 'warn') {
    b.phase = 'jump';
    b.t = 0.55;
    fx.play([{ f: 160, to: 320, dur: 0.18, gain: 0.08, type: 'triangle' }]);
  } else {
    // place prise pendant le saut : il cherche ailleurs, sans jamais retomber sur le serpent
    if (!toadFits(s, b.to)) {
      const spot = toadSpot(s, b);
      b.t = spot ? 0.45 : 0.2;
      if (spot) b.to = spot;
      return;
    }
    Object.assign(b, { ...b.to, phase: 'sit', t: 2.8 });
    s.fruits = s.fruits.filter((f) => !onToad(b, f.x, f.y));
    serveFruits(s, rt.level);
    (fx.land ?? fx.step)();
    spawnParticles(s.particles, cx(b.x + 0.5), cy(b.y + 1), 10, { color: '#d6c08d', kind: 'dust', speed: 90 });
  }
}
function toadFits(s: SerpentState, c: Cell): boolean {
  const [vx, vy] = VEC[s.dir];
  const h = s.body[0];
  const ahead = [1, 2].map((k) => ({ x: h.x + vx * k, y: h.y + vy * k }));
  return [0, 1].every((i) => [0, 1].every((j) => {
    const q = { x: c.x + i, y: c.y + j };
    return inside(q.x, q.y) && !s.stones.has(key(q.x, q.y))
      && ![...s.body, ...s.holes, ...ahead, ...(s.hedge ? [s.hedge, s.hedge.from] : [])].some((o) => same(o, q));
  }));
}
function toadSpot(s: SerpentState, b: Toad | null): Cell | null {
  const spots: Cell[] = [];
  // pas contre une haie : le serpent garde toujours un passage autour de lui
  for (let y = 1; y < N - 2; y++) {
    for (let x = 1; x < N - 2; x++) {
      const c = { x, y };
      if (toadFits(s, c) && far(c, s.body[0]) >= 4 && !(b && far(c, b) < 3)) spots.push(c);
    }
  }
  return spots.length ? spots[Math.floor(Math.random() * spots.length)] : null;
}

function step(rt: Rt, input: ArcadeInput, dt: number, fx: AudioFxBridge): void {
  const s = rt.state;
  if (s.built !== rt.level) build(s, rt.level);
  const plan = planOf(rt.level);
  s.time += dt;
  s.since += dt;
  s.chew = Math.max(0, s.chew - dt);
  s.bug = Math.max(0, s.bug - dt);
  s.hurt = Math.max(0, s.hurt - dt);
  stepFloatingPopups(s.popups, dt);
  stepParticles(s.particles, dt);
  readInput(s, input);
  stepFruits(s, dt, fx);
  stepHedgehog(s, dt);
  stepToad(rt, dt, fx);

  if (s.wait > 0) {
    s.wait -= dt;
    if (s.wait <= 0 && !canGo(s, s.dir)) {
      const d = bestDir(s);
      if (d) s.dir = d;
      else {
        // tout est bouché : on raccourcit jusqu'à ce qu'un passage s'ouvre
        s.wait = 0.4;
        s.len = 3;
        trim(s);
      }
    }
  } else {
    let left = dt * plan.speed;
    while (left > 0) {
      if (s.p >= 1 && !advance(s, fx)) {
        s.grace += dt;
        if (s.grace > 0.42) bump(rt, fx);
        break;
      }
      const go = Math.min(left, 1 - s.p);
      s.p += go;
      left -= go;
      if (1 - s.p < 1e-6) s.p = 1;
      if (s.p >= 0.45) {
        const f = s.fruits.find((g) => same(g, s.body[0]));
        if (f) eat(rt, f, fx);
      }
    }
  }
  if (rt.status !== 'playing') return;

  const [a, b] = s.body;
  const from = a.jump ? a : b;
  s.x = cx(from.x + (a.x - from.x) * s.p);
  s.y = cy(from.y + (a.y - from.y) * s.p);
  const aim = Math.atan2(VEC[s.dir][1], VEC[s.dir][0]);
  s.angle += Math.atan2(Math.sin(aim - s.angle), Math.cos(aim - s.angle)) * Math.min(1, dt * 14);
  rt.metrics = [{ label: 'Longueur', value: `${s.len}`, tone: 'good' }];
}

// ---------- dessin ----------
type Ctx = CanvasRenderingContext2D;
/** Hasard toujours pareil, pour semer l'herbe et les fleurs. */
const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const disc = (g: Ctx, x: number, y: number, rx: number, ry = rx, rot = 0) => {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
};

/** [couleur, ombre, dessin] ; dessinés autour de (0, 0), rayon ≈ 15. */
const leaf = (g: Ctx, x: number, y: number, rot: number, k = 1) => {
  g.fillStyle = '#4fae4a';
  disc(g, x, y, 7 * k, 3.4 * k, rot);
  g.fill();
  g.lineWidth = 1.8;
  g.stroke();
};
const FRUITS: [string, (g: Ctx) => void][] = [
  ['#f0504a', (g) => { // pomme
    g.beginPath();
    g.moveTo(0, -9);
    g.bezierCurveTo(8, -15, 18, -9, 15, 3);
    g.bezierCurveTo(13, 13, 6, 17, 0, 13);
    g.bezierCurveTo(-6, 17, -13, 13, -15, 3);
    g.bezierCurveTo(-18, -9, -8, -15, 0, -9);
    body(g, '#f0504a');
    leaf(g, 6, -15, -0.5);
  }],
  ['#ffa43a', (g) => { // mangue
    disc(g, 0, 1, 16, 12.5, -0.5);
    body(g, '#ffa43a');
    g.save();
    g.clip();
    g.fillStyle = 'rgba(240, 80, 74, 0.55)';
    disc(g, 9, -7, 11, 8);
    g.fill();
    g.restore();
    leaf(g, 13, -12, -0.2);
  }],
  ['#9b5de5', (g) => { // raisin
    for (const [x, y] of [[-8, -5], [0, -6], [8, -5], [-4, 2], [4, 2], [0, 9]]) {
      disc(g, x, y, 5.8);
      body(g, '#9b5de5', 1.8);
    }
    leaf(g, 5, -14, -0.4);
  }],
  ['#ff6f91', (g) => { // fraise
    g.beginPath();
    g.moveTo(0, 16);
    g.bezierCurveTo(-10, 10, -17, -1, -13, -8);
    g.quadraticCurveTo(0, -14, 13, -8);
    g.bezierCurveTo(17, -1, 10, 10, 0, 16);
    body(g, '#ff5577');
    g.fillStyle = '#ffe08a';
    for (const [x, y] of [[-6, -2], [5, -3], [0, 3], [-4, 7], [5, 6]]) {
      disc(g, x, y, 1.2, 1.7);
      g.fill();
    }
    leaf(g, -5, -10, 0.5, 0.9);
    leaf(g, 5, -10, -0.5, 0.9);
  }],
];
function body(g: Ctx, color: string, line = 2.6): void {
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = line;
  g.stroke();
}

function flower(g: Ctx, x: number, y: number, color: string, r: number): void {
  g.fillStyle = color;
  for (let k = 0; k < 5; k++) {
    disc(g, x + Math.cos(k * 1.257) * r, y + Math.sin(k * 1.257) * r, r * 0.72);
    g.fill();
  }
  g.fillStyle = '#ffe08a';
  disc(g, x, y, r * 0.6);
  g.fill();
}
const BLOOMS = ['#ff8fb3', '#ffffff', '#ffd166', '#c9a2ff', '#ff9a62'];

function paintGarden(g: Ctx): void {
  g.fillStyle = '#2c6e3f';
  g.fillRect(0, 0, ARCADE_W, ARCADE_H);
  // feuillage de la jungle, du plus sombre au plus clair
  for (let i = 0; i < 260; i++) {
    const side = i % 4;
    const a = rnd(i);
    const b = rnd(i + 900);
    const [x, y] = side === 0 ? [a * 720, b * 56] : side === 1 ? [a * 720, 592 + b * 48] : side === 2 ? [b * 90, a * 640] : [630 + b * 90, a * 640];
    g.fillStyle = ['#235c36', '#2f7a44', '#3b8f4c', '#4aa457'][Math.floor((i / 260) * 4)];
    disc(g, x, y, 20 + rnd(i + 5) * 14, 7 + rnd(i + 6) * 4, rnd(i + 7) * 6.3);
    g.fill();
  }
  // bordure de terre et pelouse
  g.fillStyle = '#7a5230';
  g.beginPath();
  g.roundRect(OX - 13, OY - 13, N * T + 26, N * T + 30, 24);
  g.fill();
  g.fillStyle = '#a4713f';
  g.beginPath();
  g.roundRect(OX - 10, OY - 11, N * T + 20, N * T + 21, 21);
  g.fill();
  g.save();
  g.beginPath();
  g.roundRect(OX - 2, OY - 2, N * T + 4, N * T + 4, 14);
  g.clip();
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      g.fillStyle = (x + y) % 2 ? '#a9dc7c' : '#9dd36f';
      g.fillRect(OX + x * T - 2, OY + y * T - 2, T + 4, T + 4);
    }
  }
  for (let i = 0; i < 120; i++) {
    const x = OX + rnd(i + 40) * N * T;
    const y = OY + rnd(i + 340) * N * T;
    if (i % 9 === 0) {
      g.globalAlpha = 0.75;
      flower(g, x, y, BLOOMS[i % 5], 3);
      g.globalAlpha = 1;
      continue;
    }
    g.strokeStyle = '#84c05c';
    g.lineWidth = 2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 4, y - 5);
    g.lineTo(x - 1, y);
    g.lineTo(x + 1, y - 7);
    g.moveTo(x + 2, y);
    g.lineTo(x + 6, y - 5);
    g.stroke();
  }
  const sun = g.createRadialGradient(230, 150, 40, 230, 150, 480);
  sun.addColorStop(0, 'rgba(255, 250, 190, 0.38)');
  sun.addColorStop(1, 'rgba(255, 250, 190, 0)');
  g.fillStyle = sun;
  g.fillRect(OX - 4, OY - 4, N * T + 8, N * T + 8);
  g.restore();
  // rondins et fleurs sur la bordure
  for (let i = 0; i < 44; i++) {
    const along = (i % 11) * (N * T / 11) + 24;
    const side = Math.floor(i / 11);
    const [x, y] = [[OX + along, OY - 10], [OX + along, OY + N * T + 9], [OX - 11, OY + along], [OX + N * T + 11, OY + along]][side];
    g.strokeStyle = '#235c36';
    g.lineWidth = 2;
    g.fillStyle = i % 2 ? '#4aa457' : '#5cb85f';
    for (const k of [-13, 0, 13]) {
      disc(g, side < 2 ? x + k : x, side < 2 ? y : y + k, 11, 11);
      g.fill();
    }
    if (i % 3 === 0) flower(g, x, y, BLOOMS[i % 5], 5);
  }
}

let scene: HTMLCanvasElement | null = null;
/** Le jardin ne bouge pas : peint une fois, puis recopié. */
function garden(): HTMLCanvasElement {
  if (!scene) {
    scene = document.createElement('canvas');
    scene.width = ARCADE_W * 1.5;
    scene.height = ARCADE_H * 1.5;
    const g = scene.getContext('2d')!;
    g.scale(1.5, 1.5);
    paintGarden(g);
  }
  return scene;
}

function drawStone(g: Ctx, x: number, y: number, i: number): void {
  g.fillStyle = 'rgba(40, 70, 30, 0.28)';
  disc(g, x + 2, y + 15, 23, 9);
  g.fill();
  g.beginPath();
  g.roundRect(x - 21, y - 21, 42, 38, [16, 19, 12, 13]);
  body(g, '#a9aeb8');
  g.fillStyle = '#8d93a1';
  g.beginPath();
  g.roundRect(x - 19.5, y + 5, 39, 10.5, [0, 0, 11, 11]);
  g.fill();
  g.fillStyle = '#cdd1d8';
  disc(g, x - 7, y - 11, 9, 5, -0.3);
  g.fill();
  g.fillStyle = '#6cb856';
  disc(g, x + (i % 2 ? 9 : -10), y - 18, 10, 5);
  g.fill();
  if (i % 3 === 0) flower(g, x + 12, y - 15, '#ff8fb3', 3.4);
}

function drawHole(g: Ctx, c: Cell, time: number, tint: string): void {
  const x = cx(c.x);
  const y = cy(c.y);
  disc(g, x, y + 2, 24, 21);
  body(g, '#b98350');
  g.fillStyle = '#d6a56b';
  disc(g, x, y - 1, 21, 17);
  g.fill();
  disc(g, x, y + 3, 17, 14);
  body(g, '#3b2416', 2);
  g.save();
  g.strokeStyle = tint;
  g.lineWidth = 3;
  g.globalAlpha = 0.55 + Math.sin(time * 4) * 0.3;
  disc(g, x, y + 3, 13, 10);
  g.stroke();
  g.restore();
}

function drawFruit(g: Ctx, f: Fruit, time: number, near: boolean): void {
  const age = Math.min(1, (time - f.born) * 3);
  const hop = Math.abs(f.vx - f.x) + Math.abs(f.vy - f.y);
  const lift = Math.sin(Math.min(1, hop) * Math.PI) * 14 + (f.legs ? 4 : 0) + Math.sin(time * 3 + f.x) * 1.5;
  g.save();
  g.translate(cx(f.vx), cy(f.vy));
  g.fillStyle = 'rgba(40, 70, 30, 0.28)';
  disc(g, 0, 15, 14, 5);
  g.fill();
  g.scale(age * 1.2, age * 1.2);
  if (f.gold) {
    g.save();
    g.rotate(time);
    g.fillStyle = 'rgba(255, 236, 130, 0.75)';
    for (let k = 0; k < 8; k++) {
      g.rotate(Math.PI / 4);
      g.beginPath();
      g.moveTo(-4, -14);
      g.lineTo(0, -29);
      g.lineTo(4, -14);
      g.fill();
    }
    g.restore();
  }
  if (f.legs) {
    const run = near || hop > 0.05 ? Math.sin(time * 22) * 4 : 0;
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-5, 7);
    g.lineTo(-6 + run, 17);
    g.lineTo(-1 + run, 17);
    g.moveTo(5, 7);
    g.lineTo(5 - run, 17);
    g.lineTo(10 - run, 17);
    g.stroke();
  }
  g.translate(0, -lift);
  g.strokeStyle = INK;
  if (f.gold) {
    disc(g, 0, 0, 15);
    body(g, '#ffd23f');
    leaf(g, 5, -15, -0.5);
  } else FRUITS[f.kind][1](g);
  g.fillStyle = 'rgba(255, 255, 255, 0.6)';
  disc(g, -6, -5, 4, 2.4, -0.7);
  g.fill();
  if (f.legs) {
    for (const k of [-5, 5]) {
      g.fillStyle = '#fff';
      disc(g, k, 0, 4, 4.8);
      g.fill();
      g.fillStyle = '#2b1810';
      disc(g, k + (f.hops <= 0 ? 0 : 1), f.hops <= 0 ? 2 : 0.4, 2.1, f.hops <= 0 ? 1.2 : 2.8);
      g.fill();
    }
    if (f.hops <= 0) { // fatigué : une goutte
      g.fillStyle = '#7dd3fc';
      disc(g, 15, -8 + ((time * 14) % 9), 2.4, 3.6);
      g.fill();
    }
  }
  g.restore();
}

function drawHedgehog(g: Ctx, s: SerpentState): void {
  const w = s.hedge!;
  const x = cx(w.from.x + (w.x - w.from.x) * w.p);
  const walk = Math.sin(s.time * 9);
  g.save();
  g.translate(x, cy(w.y));
  g.scale(w.dx, 1);
  g.fillStyle = 'rgba(40, 70, 30, 0.28)';
  disc(g, 0, 16, 21, 6);
  g.fill();
  for (const [k, d] of [[-9, 1], [0, -1], [9, 1]]) {
    disc(g, k + walk * d * 2, 14, 4, 3);
    body(g, '#e9b98c', 1.8);
  }
  g.beginPath();
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * 0.9 + (i / 14) * Math.PI * 1.05;
    const r = i % 2 ? 23 : 17;
    g.lineTo(-2 + Math.cos(a) * r, 2 + Math.sin(a) * r * 0.95);
  }
  g.quadraticCurveTo(12, 15, -4, 14);
  g.quadraticCurveTo(-18, 14, -18, 5);
  g.closePath();
  body(g, '#8a5a3c');
  g.strokeStyle = '#c79a6d';
  g.lineWidth = 2;
  g.beginPath();
  for (const [a, b] of [[-10, -6], [-2, -10], [-12, 3], [-4, -1], [4, -7]]) {
    g.moveTo(a, b);
    g.lineTo(a - 3, b - 5);
  }
  g.stroke();
  g.beginPath();
  g.moveTo(6, -6);
  g.quadraticCurveTo(17, -5, 24, 6);
  g.quadraticCurveTo(20, 13, 7, 13);
  g.quadraticCurveTo(1, 4, 6, -6);
  body(g, '#f3cfa4', 2.2);
  g.fillStyle = '#2b1810';
  disc(g, 13, 2, 2.6, 3.2);
  g.fill();
  disc(g, 23.4, 6, 3);
  g.fill();
  g.fillStyle = '#fff';
  disc(g, 12.4, 0.8, 1);
  g.fill();
  g.fillStyle = 'rgba(255, 125, 146, 0.7)';
  disc(g, 11, 8, 3, 1.8);
  g.fill();
  g.restore();
}

function drawToad(g: Ctx, s: SerpentState): void {
  const b = s.boss!;
  const tx = cx(b.to.x + 0.5);
  const ty = cy(b.to.y + 0.5);
  if (b.phase !== 'sit') {
    const k = b.phase === 'warn' ? 0.6 + Math.sin(s.time * 12) * 0.12 : 1;
    g.fillStyle = 'rgba(90, 20, 40, 0.26)';
    disc(g, tx, ty + 14, 44 * k, 30 * k);
    g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    g.lineWidth = 3;
    g.setLineDash([9, 8]);
    g.beginPath();
    g.roundRect(tx - T + 3, ty - T + 3, T * 2 - 6, T * 2 - 6, 18);
    g.stroke();
    g.setLineDash([]);
  }
  if (b.x < 0 && b.phase === 'warn') return;
  const k = b.phase === 'jump' ? Math.min(1, 1 - b.t / 0.55) : 0;
  const sx = b.x < 0 ? tx : cx(b.x + 0.5);
  const sy = b.x < 0 ? -140 : cy(b.y + 0.5);
  const squash = b.phase === 'warn' ? 0.9 + Math.sin(s.time * 12) * 0.03 : 1 + Math.sin(s.time * 3) * 0.02;
  g.save();
  g.translate(sx + (tx - sx) * k + (b.hurt > 0 ? Math.sin(s.time * 50) * 3 : 0), sy + (ty - sy) * k - Math.sin(k * Math.PI) * 70);
  if (!k) {
    g.fillStyle = 'rgba(40, 70, 30, 0.3)';
    disc(g, 0, 34, 46, 12);
    g.fill();
  }
  g.translate(0, 34);
  g.scale(2 - squash, squash);
  g.translate(0, -34);
  for (const d of [-1, 1]) {
    disc(g, d * 33, 22, 14, 18, d * 0.4);
    body(g, '#7aa23e', 3);
  }
  g.beginPath();
  g.moveTo(-42, 12);
  g.bezierCurveTo(-44, -24, -22, -32, 0, -32);
  g.bezierCurveTo(22, -32, 44, -24, 42, 12);
  g.bezierCurveTo(40, 38, 20, 40, 0, 40);
  g.bezierCurveTo(-20, 40, -40, 38, -42, 12);
  body(g, '#93bd4c', 3.2);
  g.fillStyle = '#f2ecb4';
  disc(g, 0, 24, 27, 14);
  g.fill();
  g.fillStyle = '#7aa23e';
  for (const [x, y, r] of [[-31, -4, 5], [32, -2, 4], [-22, -17, 3.4], [23, -16, 4.4], [35, 9, 3]]) {
    disc(g, x, y, r);
    g.fill();
  }
  for (const d of [-1, 1]) {
    disc(g, d * 18, -30, 13);
    body(g, '#93bd4c', 3);
    g.fillStyle = '#fff';
    disc(g, d * 18, -30, 9);
    g.fill();
    g.fillStyle = '#2b1810';
    const lx = Math.max(-3, Math.min(3, (s.x - sx) / 60));
    disc(g, d * 18 + lx, -29, b.hurt > 0 ? 2.4 : 5.4, b.hurt > 0 ? 2.4 : 6);
    g.fill();
    g.fillStyle = '#fff';
    disc(g, d * 18 + lx - 1.6, -31.4, 1.8);
    g.fill();
    disc(g, d * 24, 26, 9, 6, d * 0.3);
    body(g, '#93bd4c', 2.4);
  }
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.lineCap = 'round';
  if (b.hurt > 0) {
    disc(g, 0, 4, 9, 11);
    body(g, '#8c3b30');
  } else {
    g.beginPath();
    g.moveTo(-26, -4);
    g.quadraticCurveTo(0, 15, 26, -4);
    g.stroke();
  }
  g.fillStyle = 'rgba(255, 125, 146, 0.65)';
  disc(g, -31, 3, 6, 3.6);
  g.fill();
  disc(g, 31, 3, 6, 3.6);
  g.fill();
  g.beginPath(); // couronne
  g.moveTo(-13, -40);
  g.lineTo(-16, -56);
  g.lineTo(-7, -49);
  g.lineTo(0, -60);
  g.lineTo(7, -49);
  g.lineTo(16, -56);
  g.lineTo(13, -40);
  g.closePath();
  body(g, '#f6c344', 2.6);
  g.fillStyle = '#f05a6e';
  disc(g, 0, -46, 2.8);
  g.fill();
  g.restore();
}

/** Points du corps, de la tête à la queue, arrondis aux virages ; un trou (null) à chaque terrier. */
function spine(s: SerpentState): ({ x: number; y: number; d: number } | null)[] {
  const b = s.body;
  const line: { x: number; y: number; cut?: boolean }[] = [{ x: s.x, y: s.y, cut: b[0].jump }];
  for (let i = 1; i < b.length - 1; i++) line.push({ x: cx(b[i].x), y: cy(b[i].y), cut: b[i].jump });
  const tail = b[b.length - 1];
  const prev = b[b.length - 2];
  if (!prev.jump) {
    const t = s.grew ? 1 : s.p;
    line.push({ x: cx(tail.x + (prev.x - tail.x) * t), y: cy(tail.y + (prev.y - tail.y) * t) });
  }
  const out: ({ x: number; y: number; d: number } | null)[] = [];
  let d = 0;
  const add = (x: number, y: number) => {
    const last = out[out.length - 1];
    if (last) d += Math.hypot(x - last.x, y - last.y);
    if (last && Math.hypot(x - last.x, y - last.y) < 0.1) return;
    out.push({ x, y, d });
  };
  const seg = (ax: number, ay: number, bx: number, by: number) => {
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 5));
    for (let k = 1; k <= n; k++) add(ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n);
  };
  let from = line[0];
  add(from.x, from.y);
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i];
    const c = line[i + 1];
    if (a.cut) {
      seg(from.x, from.y, a.x, a.y);
      out.push(null);
      add(c.x, c.y);
      from = c;
      continue;
    }
    const mid = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 };
    if (i === 0 || line[i - 1].cut) seg(from.x, from.y, mid.x, mid.y);
    else {
      for (let k = 1; k <= 8; k++) {
        const t = k / 8;
        const u = 1 - t;
        add(u * u * from.x + 2 * u * t * a.x + t * t * mid.x, u * u * from.y + 2 * u * t * a.y + t * t * mid.y);
      }
    }
    from = mid;
  }
  const end = line[line.length - 1];
  seg(from.x, from.y, end.x, end.y);
  return out;
}

function drawSnake(g: Ctx, s: SerpentState, level: number): void {
  const raw = spine(s);
  const total = raw.reduce((m, q) => (q ? q.d : m), 0);
  const moving = s.wait <= 0;
  // légère ondulation, nulle à la tête ; le corps s'affine vers la queue
  const pts = raw.map((q, i) => {
    if (!q) return null;
    const n = raw[i + 1] ?? raw[i - 1] ?? q;
    const p = raw[i - 1] ?? q;
    const l = Math.hypot(n.x - p.x, n.y - p.y) || 1;
    const w = Math.sin(q.d * 0.075 - (moving ? s.time * 7 : 0)) * Math.min(3, q.d * 0.05);
    const nx = -(n.y - p.y) / l;
    const ny = (n.x - p.x) / l;
    return { x: q.x + nx * w, y: q.y + ny * w, nx, ny, d: q.d, r: Math.min(15.5, 4 + (total - q.d) * 0.26) };
  });
  const tube = (extra: number, dx: number, dy: number, color: string, k = 1) => {
    g.beginPath();
    for (const q of pts) {
      if (!q) continue;
      const r = q.r * k + extra;
      g.moveTo(q.x + dx + r, q.y + dy);
      g.arc(q.x + dx, q.y + dy, r, 0, Math.PI * 2);
    }
    g.fillStyle = color;
    g.fill();
  };
  tube(1, 3, 8, 'rgba(40, 70, 30, 0.25)');
  tube(3, 0, 0, INK);
  tube(0, 0, 0, '#5fa73e');
  tube(-1, -0.6, -2, '#7cc552', 0.94);
  tube(0, -2, -6, 'rgba(255, 255, 255, 0.2)', 0.3);
  // losanges jaunes, attachés au corps
  let next = 32;
  for (const q of pts) {
    if (!q || q.d < next || total - q.d < 14) continue;
    next += 24;
    const k = q.r / 15.5;
    const [ax, ay, bx, by] = [q.ny * 8 * k, -q.nx * 8 * k, q.nx * 7 * k, q.ny * 7 * k];
    g.beginPath();
    g.moveTo(q.x + ax, q.y + ay);
    g.lineTo(q.x + bx, q.y + by);
    g.lineTo(q.x - ax, q.y - ay);
    g.lineTo(q.x - bx, q.y - by);
    g.closePath();
    g.fillStyle = '#f6b83c';
    g.fill();
    g.strokeStyle = '#4c9640';
    g.lineWidth = 1.6;
    g.lineJoin = 'round';
    g.stroke();
  }
  // la coccinelle, sur le dos
  const seat = pts.find((q) => q && q.d >= 34);
  if (level >= 2 && s.bug <= 0 && seat) drawLadybug(g, seat.x, seat.y - 9, s.time);

  // tête
  const inHole = s.holes.some((h) => same(h, s.body[0])) && !s.body[0].jump ? Math.max(0, s.p - 0.55) : 0;
  const outHole = s.body[1]?.jump ? Math.max(0, 0.45 - s.p) : 0;
  const size = 1 - (inHole + outHole) * 1.6;
  const shy = s.grace > 0;
  const dizzy = s.hurt > 0;
  const near = s.fruits.some((f) => Math.hypot(cx(f.vx) - s.x, cy(f.vy) - s.y) < 62);
  g.save();
  g.translate(s.x, s.y);
  g.scale(size, size);
  g.rotate(s.angle);
  const flick = Math.max(0, Math.sin(s.time * 2.4)) * (Math.sin(s.time * 26) > -0.4 ? 1 : 0.6);
  if (!near && s.chew <= 0 && flick > 0.3) {
    for (const [w, col] of [[5.4, INK], [2.8, '#f2566e']] as const) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(20, 0);
      g.lineTo(26 + flick * 8, 0);
      g.lineTo(31 + flick * 8, -5);
      g.moveTo(26 + flick * 8, 0);
      g.lineTo(31 + flick * 8, 5);
      g.stroke();
    }
  }
  const puff = s.chew > 0 ? 1 + Math.abs(Math.sin(s.chew * 16)) * 0.1 : 1;
  g.beginPath();
  g.moveTo(-19, 0);
  g.bezierCurveTo(-19, -16 * puff, -6, -22 * puff, 6, -20 * puff);
  g.bezierCurveTo(18, -18, 26, -10, 26, 0);
  g.bezierCurveTo(26, 10, 18, 18, 6, 20 * puff);
  g.bezierCurveTo(-6, 22 * puff, -19, 16 * puff, -19, 0);
  body(g, '#7cc552', 3);
  g.fillStyle = '#f6b83c';
  g.beginPath();
  g.moveTo(-14, 0);
  g.lineTo(-7, -6);
  g.lineTo(0, 0);
  g.lineTo(-7, 6);
  g.closePath();
  g.fill();
  g.strokeStyle = '#4c9640';
  g.lineWidth = 1.6;
  g.stroke();
  if (near && s.chew <= 0) { // gueule ouverte devant un fruit
    g.beginPath();
    g.moveTo(25, -8);
    g.quadraticCurveTo(13, 0, 25, 8);
    g.quadraticCurveTo(29, 0, 25, -8);
    body(g, '#8c3b30', 2.4);
  }
  for (const d of [-1, 1]) {
    g.fillStyle = 'rgba(255, 125, 146, 0.75)';
    disc(g, 13, d * 14.5, 4, 2.6, d * -0.5);
    g.fill();
    g.fillStyle = '#3c7030';
    disc(g, 22, d * 3.4, 1.2);
    g.fill();
    g.save();
    g.translate(5, d * 9.6);
    g.rotate(-s.angle); // les reflets restent en haut
    if (dizzy) {
      g.strokeStyle = '#2b1810';
      g.lineWidth = 2.6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-4, -4);
      g.lineTo(4, 4);
      g.moveTo(4, -4);
      g.lineTo(-4, 4);
      g.stroke();
    } else if (s.chew > 0) {
      g.strokeStyle = '#2b1810';
      g.lineWidth = 2.8;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(0, 2, 5, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
    } else {
      const blink = s.time % 3.7 < 0.13 ? 0.15 : 1;
      g.fillStyle = '#fff';
      disc(g, 0, 0, shy ? 8.4 : 7.4, (shy ? 9 : 8) * blink);
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 1.8;
      g.stroke();
      g.fillStyle = '#2b1810';
      const [vx, vy] = VEC[s.dir];
      disc(g, vx * 1.6, vy * 1.6, shy ? 3.2 : 5, (shy ? 3.4 : 5.6) * blink);
      g.fill();
      g.fillStyle = '#fff';
      if (blink === 1) {
        disc(g, vx * 1.6 - 1.7, vy * 1.6 - 2.2, 1.9);
        g.fill();
      }
    }
    g.restore();
  }
  g.restore();

  if (s.wait > 0) {
    // étoiles du choc, et flèche vers la sortie choisie
    if (dizzy) {
      for (let k = 0; k < 3; k++) {
        const a = s.time * 5 + k * 2.1;
        g.fillStyle = '#ffe066';
        disc(g, s.x + Math.cos(a) * 24, s.y - 26 + Math.sin(a) * 7, 3.6);
        g.fill();
      }
    }
    g.save();
    g.translate(s.x, s.y);
    g.rotate(Math.atan2(VEC[s.dir][1], VEC[s.dir][0]));
    g.translate(48 + Math.sin(s.time * 9) * 5, 0);
    g.beginPath();
    g.moveTo(-9, -7);
    g.lineTo(2, -7);
    g.lineTo(2, -15);
    g.lineTo(18, 0);
    g.lineTo(2, 15);
    g.lineTo(2, 7);
    g.lineTo(-9, 7);
    g.closePath();
    body(g, '#fff7c2', 3);
    g.restore();
  }
}

function drawLadybug(g: Ctx, x: number, y: number, time: number): void {
  g.save();
  g.translate(x, y + Math.sin(time * 4) * 1.2);
  disc(g, 6, -5, 5);
  body(g, '#3a2a2a', 1.6);
  disc(g, 0, -4, 9, 8);
  body(g, '#f2455c', 2.2);
  g.fillStyle = '#3a2a2a';
  for (const [a, b, r] of [[-4, -7, 2], [2, -3, 2], [-4, -1, 1.7]]) {
    disc(g, a, b, r);
    g.fill();
  }
  g.fillStyle = '#fff';
  disc(g, 8, -6.4, 1.7);
  g.fill();
  g.restore();
}

function drawAir(g: Ctx, time: number): void {
  // papillons, et feuilles qui se balancent dans les coins
  for (let i = 0; i < 3; i++) {
    const x = 360 + Math.sin(time * (0.21 + i * 0.05) + i * 2.1) * 300;
    const y = 300 + Math.sin(time * (0.33 + i * 0.04) + i * 1.4) * 250;
    const f = Math.abs(Math.sin(time * 9 + i)) * 0.8 + 0.2;
    g.save();
    g.translate(x, y);
    g.globalAlpha = 0.9;
    g.fillStyle = ['#ffd166', '#8fd3ff', '#ffb3d1'][i];
    for (const d of [-1, 1]) {
      disc(g, d * 6 * f, -3, 6 * f, 7, d * 0.4);
      g.fill();
      disc(g, d * 4.6 * f, 5, 4.4 * f, 5);
      g.fill();
    }
    g.fillStyle = INK;
    disc(g, 0, 0, 1.6, 6);
    g.fill();
    g.restore();
  }
  g.lineWidth = 2.5;
  g.strokeStyle = '#1f5230';
  for (let i = 0; i < 12; i++) {
    const right = i % 2;
    const low = i % 4 > 1;
    g.save();
    g.translate(right ? 716 : 4, low ? 632 : 6);
    g.rotate((low ? -1 : 1) * (0.1 + Math.floor(i / 4) * 0.55) * (right ? -1 : 1) + (right ? Math.PI : 0) + Math.sin(time * 0.9 + i) * 0.05);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(46, -24, 92, 0);
    g.quadraticCurveTo(46, 24, 0, 0);
    g.fillStyle = i % 3 ? '#4fae58' : '#3b8f4c';
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(4, 0);
    g.lineTo(80, 0);
    g.stroke();
    g.restore();
  }
}

function draw(g: Ctx, rt: Rt): void {
  const s = rt.state;
  g.drawImage(garden(), 0, 0, ARCADE_W, ARCADE_H);
  s.holes.forEach((h) => drawHole(g, h, s.time, '#ffd166'));
  drawAir(g, s.time);
  for (const f of s.fruits) if (cy(f.vy) <= s.y) drawFruit(g, f, s.time, far(f, s.body[0]) < 4);
  let i = 0;
  for (const k of s.stones) drawStone(g, cx(k % N), cy(Math.floor(k / N)), i++);
  drawSnake(g, s, rt.level);
  for (const f of s.fruits) if (cy(f.vy) > s.y) drawFruit(g, f, s.time, far(f, s.body[0]) < 4);
  if (s.hedge) drawHedgehog(g, s);
  if (s.boss) drawToad(g, s);
  drawParticles(g, s.particles);
  drawFloatingPopups(g, s.popups);
  if (s.boss) drawBossHealthBar(g, 'Roi Crapaud', s.boss.hp, s.boss.maxHp, '#84cc16');
}

const engine: ArcadeGameEngine<SerpentState> = {
  id: 'serpent',
  controlScheme: 'dpad-only',
  backdropColors: ['#2f7a44', '#1d4a2c'],
  instructions: 'Le serpent avance tout seul : choisis sa direction pour manger les fruits.',
  createInitial: () => {
    const state = { time: 0, touch: null, chew: 0, popups: [], particles: [] } as unknown as SerpentState;
    build(state, 1);
    return {
      state, score: 0, count: 0, lives: 5, maxLives: 5, level: 1, status: 'playing', statusText: '',
      banner: 'Mange les fruits pour grandir !', metrics: [{ label: 'Longueur', value: '3' }],
    };
  },
  step,
  draw,
};

export const serpent: AnimalGame = {
  meta: {
    id: 'serpent',
    animalName: 'Serpent',
    title: 'Le Long Serpent',
    genre: 'Snake du jardin',
    category: 'reflexion',
    tagline: 'Croque les fruits du jardin, grandis, et ne te cogne pas !',
    controlsHint: 'Flèches ou doigt qui glisse : tourner',
    accentColor: '#8ed45f',
    cardBg: '#1e3a22',
    badgeText: 'Snake',
  },
  engine,
  levels: {
    hints: [
      'Mange les fruits pour grandir.',
      'Des pierres ! La coccinelle te protège d’un choc.',
      'Entre dans un terrier : tu sors par l’autre.',
      'Des fruits s’enfuient, et le Roi Crapaud arrive.',
      'Un hérisson se promène : laisse-le passer.',
      'Le grand jardin, avec le Roi Crapaud.',
    ],
    goal: counted('🍎', 12, 2),
  },
  // tout le jardin reste visible : on prépare ses virages
  framing: { area: [84, 50, 636, 597] },
  stars: { oneStar: 700, twoStars: 1600, threeStars: 2600 },
  music: {
    tempoMs: 235,
    melody: [329.63, 0, 415.3, 440, 0, 493.88, 440, 415.3, 329.63, 0, 349.23, 415.3, 349.23, 329.63, 0, 0],
    harmony: [220, 0, 0, 261.63, 0, 0, 261.63, 0, 246.94, 0, 0, 207.65, 0, 0, 246.94, 0],
    bass: [110, 0, 0, 0, 110, 0, 164.81, 0, 82.41, 0, 0, 0, 103.83, 0, 82.41, 0],
    wave: 'triangle',
  },
  cry: [{ f: 5200, dur: 0.5, gain: 0.07, noise: true }, { f: 6400, dur: 0.22, at: 0.54, gain: 0.05, noise: true }],
  icon: (
    <>
      <path d="M23 36 L20 43 M23 40 L25 45" stroke="#f2566e" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M8 23 C8 12 15 7 24 7 C33 7 40 12 40 23 C40 33 33 38 24 38 C15 38 8 33 8 23 Z" fill="#7cc552" stroke="#2c4a1c" strokeWidth="2.2" />
      <path d="M10.5 30 C14 35.5 19 37 24 37 C29 37 34 35.5 37.5 30 C32 32 16 32 10.5 30 Z" fill="#fbf0a8" />
      <path d="M24 9 L28 13.5 L24 18 L20 13.5 Z" fill="#f6b83c" stroke="#4c9640" strokeWidth="1.4" />
      <ellipse cx="16.5" cy="22.5" rx="3.6" ry="4.2" fill="#2b1810" />
      <ellipse cx="31.5" cy="22.5" rx="3.6" ry="4.2" fill="#2b1810" />
      <circle cx="15.3" cy="20.8" r="1.4" fill="#fff" />
      <circle cx="30.3" cy="20.8" r="1.4" fill="#fff" />
      <circle cx="12.5" cy="28" r="2" fill="#ff7d92" />
      <circle cx="35.5" cy="28" r="2" fill="#ff7d92" />
      <path d="M20 29 Q24 32.5 28 29" stroke="#2c4a1c" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
};
