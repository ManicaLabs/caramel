// Le Grand Bond : on tient le bouton pour charger le saut, on lâche, et le petit attrape les mangues au vol.
import {
  drawBossHealthBar, drawFloatingPopups, drawParticles, spawnParticles, stepFloatingPopups, stepParticles,
  type AnimParticle, type FloatingPopup,
} from '../bonusVisuals';
import { drawCompanionTag } from '../levelElements';
import type { ArcadeGameEngine } from '../types';
import type { AnimalGame, ArcadeInput, ArcadeRuntime, AudioFxBridge } from './kit';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const INK = '#4a2c1a';
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const mod = (v: number, m: number) => ((v % m) + m) % m;
const hash = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const between = (a: number, b: number) => a + Math.random() * (b - a);

// ---------- règles ----------
const G = 1100;
/** Où se tient le kangourou à l'écran quand il est posé. */
const STAND = 114;
const FLOOR = 610;
/** La jauge monte puis redescend : trop tard n'est jamais perdu. */
const SWING = 1.25;
const TAP = 0.17;
const GRIP = 24;
export const power = (held: number) => { const u = (held / SWING) % 2; return u < 1 ? u : 2 - u; };
const launch = (c: number) => ({ vx: 140 + 190 * c, vy: -(400 + 230 * c) });

type Kind = 'rock' | 'move' | 'spring' | 'emu' | 'king';
export interface Spot { id: number; kind: Kind; x: number; y: number; half: number; ax: number; ay: number; ph: number; squash: number }
interface Fruit { x: number; y: number; flower: boolean }
interface Geyser { x: number; top: number }
interface Flight { x: number; y: number; vx: number; vy: number; t: number }
export interface KangourouState {
  /** wx : place dans le monde ; à l'écran, wx - cam. */
  time: number; wx: number; y: number; vx: number; vy: number; cam: number; mode: 'stand' | 'air' | 'back';
  on: Spot; home: Spot; held: number; tapped: boolean; buffer: number; nudge: number; invuln: number; land: number; catchT: number; back: { x: number; y: number; t: number } | null;
  spots: Spot[]; fruits: Fruit[]; geysers: Geyser[]; nextId: number; hops: number;
  boomT: number; boom: { t: number; y: number; hit: boolean } | null;
  bird: { x: number; y: number; t: number; goal: Fruit | null } | null;
  boss: { x: number; y: number; hp: number; maxHp: number } | null; bossDone: boolean;
  popups: FloatingPopup[]; particles: AnimParticle[];
}
type Rt = ArcadeRuntime<KangourouState>;

const solid = (p: Spot) => p.kind === 'rock' || p.kind === 'move';
export const spotX = (p: Spot, t: number) => p.x + p.ax * Math.sin(t * 0.9 + p.ph);
export const spotY = (p: Spot, t: number) => p.y + p.ay * Math.sin(t * 0.8 + p.ph);

/** Un pas de vol ; un souffle d'air (geyser) retient la chute et porte vers le haut. */
function fly(s: KangourouState, f: Flight, dt: number) {
  f.t += dt;
  f.vy += G * dt;
  if (s.geysers.some((g) => Math.abs(f.x - g.x) < 46 && f.y > g.top)) f.vy += (-330 - f.vy) * Math.min(1, dt * 9);
  f.x += f.vx * dt;
  f.y += f.vy * dt;
}
/** Où l'on se pose ; le bord des rochers rattrape un saut un peu court ou un peu long. */
function touch(s: KangourouState, f: Flight): Spot | null {
  if (f.vy <= 0) return null;
  return s.spots.find((p) => {
    const dy = f.y - spotY(p, f.t);
    return dy >= 0 && dy < 38 && Math.abs(f.x - spotX(p, f.t)) < p.half + GRIP;
  }) ?? null;
}
/** Vol simulé depuis (x, y) : sert aux pointillés, au décor (les fruits sont sur l'arc) et aux tests. */
export function predict(s: KangourouState, vx: number, vy: number, x = s.wx, y = s.y, t = s.time): { spot: Spot | null; f: Flight; pts: Array<[number, number]> } {
  const f: Flight = { x, y, vx, vy, t };
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < 180; i++) {
    fly(s, f, 1 / 60);
    if (i % 4 === 0) pts.push([f.x, f.y]);
    const spot = touch(s, f);
    if (spot) return { spot, f, pts };
    if (f.y > FLOOR) break;
  }
  return { spot: null, f, pts };
}
/** Vitesse pour atterrir pile sur p, avec un élan vertical donné. */
function aim(s: KangourouState, p: Spot, vy: number): number {
  const drop = p.y - s.y;
  const T = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * G * drop))) / G;
  return (spotX(p, s.time + T) - s.wx) / T;
}

function grow(s: KangourouState, level: number) {
  while (s.spots[s.spots.length - 1].x < s.cam + 980) {
    const prev = s.spots[s.spots.length - 1];
    const bouncy = !solid(prev);
    const r = Math.random();
    let kind: Kind = 'rock';
    if (!bouncy && s.nextId > 2) {
      if (s.boss) kind = 'king';
      else if (level >= 5 && r < 0.2) kind = 'emu';
      else if (level >= 2 && r < (level === 2 ? 0.4 : 0.36)) kind = 'spring';
      else if (level >= 3 && r > (level === 3 ? 0.4 : 0.62)) kind = 'move';
    }
    const geyser = kind === 'rock' && !bouncy && !s.boss && level >= 4 && s.nextId > 2 && Math.random() < 0.45;
    const up = kind === 'move' && Math.random() < 0.5;
    const p: Spot = {
      id: s.nextId++, kind, squash: 0, ph: Math.random() * TAU,
      x: prev.x + (bouncy ? between(230, 275) : geyser ? between(345, 365) : between(200, 232 + level * 8)),
      y: solid({ kind } as Spot) ? clamp(prev.y + between(-34 - level * 5, 34 + level * 5), 380, 474) : kind === 'spring' ? between(440, 474) : 486,
      half: kind === 'spring' ? 34 : kind === 'emu' ? 40 : kind === 'king' ? 52 : 66 - level * 3,
      ax: kind === 'move' && !up ? 34 : kind === 'emu' ? 38 : kind === 'king' ? 24 : 0,
      ay: up ? 34 : 0,
    };
    s.spots.push(p);
    // les fruits sont sur l'arc qui mène au rocher : bien viser, c'est tout attraper
    const from: Pick<KangourouState, 'wx' | 'y' | 'time'> = { wx: prev.x, y: prev.y, time: 0 };
    let arc: Array<[number, number]> = [];
    if (bouncy) {
      const sim = { ...s, ...from } as KangourouState;
      arc = predict(sim, aim(sim, { ...p, ax: 0, ay: 0 }, -640), -640, prev.x, prev.y, 0).pts;
    } else {
      if (geyser) s.geysers.push({ x: (prev.x + p.x) / 2 - 10, top: 250 });
      let best = 1e9;
      for (let c = 0; c <= 1; c += 0.04) {
        const v = launch(c);
        const q = predict({ ...s, spots: [{ ...p, ax: 0, ay: 0 }] }, v.vx, v.vy, prev.x, prev.y, 0);
        const miss = q.spot ? Math.abs(q.f.x - p.x) : 1e8 + c;
        if (miss < best) { best = miss; arc = q.pts; }
      }
      // garantie : tout rocher est à portée
      if (best >= 1e8) { p.x -= 40; s.spots.pop(); s.nextId--; if (geyser) s.geysers.pop(); continue; }
    }
    for (const u of bouncy ? [0.3, 0.5, 0.7] : geyser ? [0.38, 0.62] : Math.random() < 0.6 ? [0.5] : [0.4, 0.62]) {
      const q = arc[Math.floor(arc.length * u)];
      if (q) s.fruits.push({ x: q[0], y: q[1] - 44, flower: Math.random() < 0.3 });
    }
    if (kind === 'rock' && Math.random() < 0.18) s.fruits.push({ x: p.x, y: p.y - 58, flower: true });
  }
  s.spots = s.spots.filter((p) => p.x > s.cam - 200 || p === s.home || p === s.on);
  s.geysers = s.geysers.filter((g) => g.x > s.cam - 200);
}

const HOP = [{ f: 150, to: 420, dur: 0.18, gain: 0.1, type: 'triangle' as const }];
const BIG = [{ f: 180, to: 680, dur: 0.3, gain: 0.1, type: 'triangle' as const }, { f: 420, to: 900, dur: 0.16, at: 0.14, gain: 0.05 }];
const THUD = [{ f: 120, to: 70, dur: 0.1, gain: 0.12, type: 'triangle' as const }, { f: 500, dur: 0.05, gain: 0.05, noise: true }];
const SPRING = [{ f: 200, to: 700, dur: 0.12, gain: 0.09, type: 'triangle' as const }, { f: 600, to: 340, dur: 0.08, at: 0.12, gain: 0.07, type: 'triangle' as const }, { f: 380, to: 760, dur: 0.12, at: 0.2, gain: 0.06, type: 'triangle' as const }];
const EMU = [{ f: 95, to: 80, dur: 0.12, gain: 0.14, type: 'triangle' as const }, { f: 100, to: 82, dur: 0.14, at: 0.16, gain: 0.14, type: 'triangle' as const }];
const WHIRR = [0, 0.14, 0.28, 0.42].map((at) => ({ f: 700, to: 420, dur: 0.11, at, gain: 0.06, type: 'triangle' as const }));

function hurt(rt: Rt, fx: AudioFxBridge, why: string) {
  const s = rt.state;
  rt.lives -= 1;
  s.invuln = 2;
  rt.banner = why;
  fx.hit();
  if (rt.lives <= 0) {
    rt.status = 'gameover';
    rt.statusText = 'Le kangourou va faire la sieste. On recommence ?';
  }
}

function take(rt: Rt, f: Fruit, x: number, y: number, fx: AudioFxBridge) {
  const s = rt.state;
  s.fruits.splice(s.fruits.indexOf(f), 1);
  rt.count = (rt.count ?? 0) + 1;
  rt.score += 40;
  s.catchT = 0.5;
  s.popups.push({ x, y: y - 26, text: f.flower ? 'Jolie !' : 'Miam !', color: f.flower ? '#fbcfe8' : '#fde047', life: 0.8 });
  spawnParticles(s.particles, x, y, 8, { color: f.flower ? '#f472b6' : '#fbbf24' });
  fx.good();
}

function takeOff(s: KangourouState, vx: number, vy: number) {
  s.mode = 'air';
  s.tapped = false;
  s.vx = vx;
  s.vy = vy;
  s.nudge = 0;
  s.held = -1;
  s.on.squash = 1;
  spawnParticles(s.particles, s.wx - s.cam - 12, s.y, 6, { color: '#e8a86a', kind: 'dust', size: 6, speed: 70 });
}

function landOn(rt: Rt, p: Spot, fx: AudioFxBridge) {
  const s = rt.state;
  const px = spotX(p, s.time);
  s.wx = clamp(s.wx, px - p.half + 14, px + p.half - 14);
  s.y = spotY(p, s.time);
  if (p !== s.on && p.x > s.on.x) { s.hops += 1; rt.score += 10; }
  s.on = p;
  p.squash = 1;
  s.land = 0.22;
  if (solid(p)) {
    s.home = p;
    s.mode = 'stand';
    s.held = -1;
    s.vx = s.vy = 0;
    fx.play(THUD);
    spawnParticles(s.particles, s.wx - s.cam, s.y, 6, { color: '#e8a86a', kind: 'dust', size: 6, speed: 60 });
    return;
  }
  // termitière ou émeu : rebond tout seul, vers le rocher suivant
  const next = s.spots.find((q) => q.x > p.x && solid(q));
  takeOff(s, next ? aim(s, next, -640) : 220, -640);
  fx.play(p.kind === 'spring' ? SPRING : EMU);
  if (p.kind === 'king' && s.boss) {
    s.boss.hp -= 1;
    rt.score += 100;
    s.popups.push({ x: s.wx - s.cam, y: s.y - 96, text: 'Hop là !', color: '#fde047', life: 1 });
    spawnParticles(s.particles, s.wx - s.cam, s.y, 12, { color: '#8a6a52', kind: 'feather', size: 6 });
    fx.bossHit?.();
    if (s.boss.hp <= 0) {
      s.boss = null;
      s.bossDone = true;
      rt.score += 300;
      rt.banner = 'Le Grand Émeu a bien ri : il te laisse ses mangues !';
      fx.bonus();
    }
  }
}

function step(rt: Rt, input: ArcadeInput, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  const lv = rt.level;
  s.time += dt;
  for (const k of ['invuln', 'land', 'catchT', 'buffer'] as const) s[k] = Math.max(0, s[k] - dt);
  for (const p of s.spots) p.squash = Math.max(0, p.squash - dt * 3);
  stepFloatingPopups(s.popups, dt);
  stepParticles(s.particles, dt);
  const side = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const press = input.action || input.pointerDown;
  const just = input.justAction || input.justTap;

  if (s.mode === 'stand') {
    // le rocher emporte le kangourou ; le joystick le déplace un peu dessus
    const px = spotX(s.on, s.time);
    s.wx = clamp(s.wx + px - spotX(s.on, s.time - dt) + (s.held < 0 ? side * 85 * dt : 0), px - s.on.half + 12, px + s.on.half - 12);
    s.y = spotY(s.on, s.time);
    if (s.held < 0 && (press || just || s.buffer > 0)) { s.held = 0; s.buffer = 0; }
    else if (s.held >= 0 && press) s.held += dt;
    else if (s.held >= 0) {
      if (s.held < TAP) {
        // simple tape : saut rasant et sûr jusqu'au rocher suivant (ou le premier élan qui y mène, ou sur place) ; les fruits sont plus haut
        const next = s.spots.find((p) => p.x > s.on.x);
        const vx = next ? aim(s, next, -400) : 0;
        const good = next && vx < 440 && predict(s, vx, -400).spot === next;
        const v = good ? { vx, vy: -400 } : [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(launch).find((l) => predict(s, l.vx, l.vy).spot === next);
        takeOff(s, v?.vx ?? 0, v?.vy ?? -400);
        // dès le niveau 3, taper fait avancer mais n'attrape rien : il faut viser pour gagner vite
        s.tapped = lv >= 3;
        if (s.tapped) rt.banner = 'Tiens le bouton plus longtemps pour attraper les fruits !';
        fx.play(HOP);
      } else {
        const v = launch(power(s.held));
        takeOff(s, v.vx, v.vy);
        fx.play(power(s.held) > 0.6 ? BIG : HOP);
      }
    }
  } else if (s.mode === 'air') {
    if (just) s.buffer = 0.25;
    const push = clamp(side * 300 * dt, -95 - s.nudge, 95 - s.nudge);
    s.nudge += push;
    s.vx += push;
    const f: Flight = { x: s.wx, y: s.y, vx: s.vx, vy: s.vy, t: s.time };
    fly(s, f, dt);
    f.t = s.time;
    s.wx = f.x; s.y = f.y; s.vx = f.vx; s.vy = f.vy;
    const p = touch(s, f);
    if (p) landOn(rt, p, fx);
    else if (s.y > FLOOR) {
      spawnParticles(s.particles, s.wx - s.cam, FLOOR - 10, 14, { color: '#bfe9ff', kind: 'bubble', size: 7, speed: 130 });
      fx.splash();
      hurt(rt, fx, 'Plouf ! Tiens le bouton plus ou moins longtemps.');
      s.mode = 'back';
      s.back = { x: s.wx, y: s.y, t: 0 };
    }
  } else if (s.back) {
    // retour tout doux au dernier rocher, porté par une bulle
    const b = s.back;
    b.t = Math.min(1, b.t + dt / 1.1);
    const e = b.t * b.t * (3 - 2 * b.t);
    const hx = spotX(s.home, s.time);
    const hy = spotY(s.home, s.time);
    s.wx = b.x + (hx - b.x) * e;
    s.y = b.y + (hy - b.y) * e - Math.sin(b.t * Math.PI) * 130;
    if (b.t >= 1) { s.back = null; s.mode = 'stand'; s.on = s.home; s.held = -1; s.y = hy; }
  }

  const want = s.mode === 'air' ? Math.max(s.cam, s.wx - 250) : s.wx - STAND;
  s.cam += (want - s.cam) * Math.min(1, dt * (s.mode === 'air' ? 5 : 4));
  grow(s, lv);

  // ----- le petit attrape -----
  if (s.mode !== 'back' && !(s.mode === 'air' && s.tapped)) {
    for (const f of [...s.fruits]) if (Math.hypot(f.x - s.wx - 8, f.y - s.y + 44) < 48) take(rt, f, f.x - s.cam, f.y, fx);
  }

  // ----- cacatoès (dès le niveau 2) : il ramasse un fruit oublié de temps en temps -----
  if (lv >= 2) {
    s.bird ??= { x: 60, y: 200, t: 5, goal: null };
    const b = s.bird;
    b.t -= dt;
    if (b.goal && !s.fruits.includes(b.goal)) b.goal = null;
    if (!b.goal && b.t <= 0) b.goal = s.fruits.find((f) => f.x < s.on.x - 24 && f.x > s.cam - 30) ?? null;
    const [gx, gy] = b.goal ? [b.goal.x - s.cam, b.goal.y] : [84 + Math.sin(s.time * 0.8) * 14, Math.min(300, s.y - 130) + Math.sin(s.time * 1.7) * 12];
    const d = Math.hypot(gx - b.x, gy - b.y);
    const go = Math.min(d, (b.goal ? 340 : 170) * dt);
    if (d > 0.5) { b.x += ((gx - b.x) / d) * go; b.y += ((gy - b.y) / d) * go; }
    if (b.goal && d < 16) { take(rt, b.goal, b.x, b.y, fx); b.goal = null; b.t = 6; }
  }
  s.fruits = s.fruits.filter((f) => f.x > s.cam - 40);

  // ----- boomerang (niveaux 5 et 6) : il s'annonce, passe au-dessus de la tête, puis revient -----
  if (s.boom) {
    const b = s.boom;
    b.t += dt;
    const [bx, by] = boomAt(b);
    if (b.t > 0 && !b.hit && s.invuln <= 0 && s.mode === 'air' && Math.hypot(bx - (s.wx - s.cam), by - (s.y - 44)) < 42) {
      b.hit = true;
      hurt(rt, fx, 'Toc, le boomerang ! Saute quand il est passé.');
    }
    if (b.t > 4) { s.boom = null; s.boomT = 6.5; }
  } else if (lv >= 5 && s.hops > 1 && (s.boomT -= dt) <= 0) {
    s.boom = { t: -1.4, y: s.on.y - 172, hit: false };
    fx.play(WHIRR);
  }

  // ----- le Grand Émeu (niveaux 4 et 6), à mi-chemin -----
  if (!s.boss && !s.bossDone && (lv === 4 || lv === 6) && rt.goal && (rt.count ?? 0) >= rt.goal / 2 && s.mode === 'stand') {
    s.boss = { x: 600, y: 380, hp: 3, maxHp: 3 };
    // la suite du chemin se redessine avec lui, hors de l'écran
    const keep = s.spots.filter((p) => p.x < s.cam + 620);
    while (!solid(keep[keep.length - 1])) keep.pop();
    const end = keep[keep.length - 1].x;
    s.spots = keep;
    s.fruits = s.fruits.filter((f) => f.x < end + 10);
    s.geysers = s.geysers.filter((g) => g.x < end);
    rt.banner = 'Le Grand Émeu ! Rebondis trois fois sur son dos.';
    fx.play(EMU);
  }
  if (s.boss) {
    const k = s.spots.find((p) => p.kind === 'king' && spotX(p, s.time) > s.cam + 40);
    s.boss.x = k ? spotX(k, s.time) - s.cam : 640;
    s.boss.y = 380;
  }
  rt.metrics = [{ label: 'Bonds', value: `${s.hops}` }];
}
const boomAt = (b: { t: number; y: number }): [number, number] => {
  const u = clamp(b.t / 4, 0, 1);
  return [770 - 730 * Math.sin(u * Math.PI), b.y + Math.sin(u * TAU) * 26];
};

// ---------- pinceaux ----------
const paths = new Map<string, Path2D>();
function shape(ctx: Ctx, d: string, fill: string | CanvasGradient | null, w = 0, stroke = INK) {
  let p = paths.get(d);
  if (!p) {
    // tracés calculés à chaque image : on ne garde pas tout
    if (paths.size > 400) paths.clear();
    paths.set(d, (p = new Path2D(d)));
  }
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(p); }
}
function oval(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string, w = 0, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (w) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.stroke(); }
}
function at(ctx: Ctx, x: number, y: number, sx: number, sy: number, paint: () => void, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.scale(sx, sy);
  paint();
  ctx.restore();
}
const eye = (ctx: Ctx, x: number, y: number, r: number) => {
  oval(ctx, x, y, r, r * 1.25, '#2b1810');
  oval(ctx, x - r * 0.3, y - r * 0.45, r * 0.42, r * 0.42, '#fff');
};

// ---------- le kangourou (courbes du compagnon) ----------
const FUR = '#c98250';
const FUR2 = '#a5673d';
const BROWN = '#8f5430';
const CREAM = '#f3d5b0';
const BODY = 'M32.6,57.6C32,49.6 38.4,45.6 43.6,41.4C46.8,38.6 47.6,34 52.8,33C58.6,32.2 62.8,35.4 64,40.6C65.8,46.8 70.4,51 69.8,57C69,63.6 59.6,66 50.6,66C41,66 33.2,64.6 32.6,57.6Z';
const BELLY = 'M57.4,33.2C61,34.4 63.2,37.2 64,40.6C65.8,46.8 70.4,51 69.8,57C69,63.6 59.6,66 51.6,66C53.6,58 53,42 57.4,33.2Z';
const HEAD = 'M46,26.4C45.6,18.4 51.6,13.4 59,13.4C64.6,13.4 68.4,16 70.6,19.8C73,22 78,22.8 80.4,25.6C82.8,28.8 81.4,34 77,35.4C72.4,36.8 67.6,36.6 63.6,37C56,37.8 46.6,35 46,26.4Z';
const MUZZLE = 'M66,31C67.4,27.2 71,24.6 76.4,23.4C78.2,24 79.6,24.6 80.4,25.6C82.8,28.8 81.4,34 77,35.4C72.4,36.8 67.6,36.6 63.6,37C58.8,37.4 53.6,36.6 50.2,33.8C55,34.8 62.6,35 66,31Z';
const EAR_L = 'M50.4,20.4C45.4,14.2 43.2,4.8 46,.4C51.6,.8 58,8.2 59.6,16Z';
const EAR_R = 'M61.6,15.8C61.2,8 64.6,.6 69.8,-.8C73.4,3.4 72.6,12 68.8,18.4Z';
const TAIL = 'M39,50.6C34.6,58 27.4,64.6 17.4,66.2C12.6,66.8 8.4,67 5.6,68.4C3.8,69.6 4.2,71.6 6.4,72C16.4,73.8 32,72.8 41.4,65.6Z';
const FOOT = 'M36.6,62V69.4Q36.6,71.7 39,71.7H56.6Q60.2,71.7 60.2,69.4Q60.2,66.8 56.2,66.4L45.6,65.4V62Z';
const TOE = 'M51.6,66L56.2,66.4Q60.2,66.8 60.2,69.4Q60.2,71.7 56.6,71.7H51Q53.2,69 51.6,66Z';
const NOSE = '#3a251a';

interface Pose { squat: number; air: number; tilt: number; grab: number; mood: 'open' | 'happy' | 'ouch'; time: number }
/** Le kangourou, pieds en (x, y) ; air : -1 il monte, 1 il descend, 0 au sol. */
function drawRoo(ctx: Ctx, x: number, y: number, o: Pose) {
  at(ctx, x, y, 1.04 * (1 + o.squat * 0.1), 1.04 * (1 - o.squat * 0.2), () => {
    ctx.translate(-46, -73);
    const rise = Math.max(0, -o.air);
    const fall = Math.max(0, o.air);
    const legs = (far: boolean) => at(ctx, 43 + (far ? 9 : 0), 58 + (far ? -1 : 0), 1, 1, () => {
      ctx.translate(-43, -58);
      const c = far ? FUR2 : FUR;
      shape(ctx, FOOT, c, 4.6);
      shape(ctx, FOOT, c);
      shape(ctx, TOE, far ? '#74421f' : BROWN);
      if (!far) {
        oval(ctx, 43.8, 57.4, 9.8, 9.6, FUR);
        shape(ctx, 'M35,52C37.4,48.4 41.6,47.2 45.6,48.2C52.2,49.8 55,56.2 52.8,62.4C52.4,63.6 51.8,64.6 51,65.4', null, 2);
        oval(ctx, 42.6, 51.4, 3.6, 1.2, 'rgba(255,255,255,0.4)');
      }
    }, rise * 0.95 - fall * 0.35);
    // queue : elle pousse le sol, puis balance en l'air
    at(ctx, 39, 60, 1, 1, () => {
      ctx.translate(-39, -60);
      shape(ctx, TAIL, FUR, 2.6);
      shape(ctx, 'M17.4,66.2C12.6,66.8 8.4,67 5.6,68.4C3.8,69.6 4.2,71.6 6.4,72C10.2,72.7 14.8,73 19.4,72.8Q15.8,69.8 17.4,66.2Z', BROWN);
    }, rise * -0.35 + fall * 0.5 + (o.air ? Math.sin(o.time * 9) * 0.05 : 0));
    legs(true);
    const arm = (ax: number, ay: number, rot: number, c: string) => at(ctx, ax, ay, 1, 1, () => {
      shape(ctx, 'M-3,0C-3.4,3 -3.2,6 -2.6,8.6C-2,11 -1,12.2 .6,12.2C2.4,12.2 3.4,10.8 3.4,8.6C3.4,6 3.2,3 3,0', c, 2.4);
      shape(ctx, 'M-2.6,8C-2,11 -1,12.2 .6,12.2C2.4,12.2 3.4,10.8 3.4,8Q.4,6.4 -2.6,8Z', BROWN);
    }, rot);
    arm(62.4, 39.4, -1.5 - rise * 0.9 - fall * 1.2, FUR2);
    shape(ctx, BODY, FUR);
    shape(ctx, BELLY, CREAM);
    // le petit : il se penche hors de la poche, bras tendus, pour attraper
    const g = o.grab;
    at(ctx, 64 + g * 5, 55 - g * 7, 1, 1, () => {
      if (g > 0) for (const sd of [-1, 1]) shape(ctx, `M${sd * 5},-1L${sd * 8 + 5},-11`, null, 5.4);
      if (g > 0) for (const sd of [-1, 1]) shape(ctx, `M${sd * 5},-1L${sd * 8 + 5},-11`, null, 2.6, FUR);
      shape(ctx, 'M-5.6,-2.6C-8,-6 -8.4,-9.4 -6.8,-10.8C-4.6,-10.6 -2.6,-8 -2,-5ZM2,-5C2.4,-8.2 4.2,-10.8 6.4,-10.8C7.8,-9 7.2,-5.6 5,-2.6Z', FUR, 2.2);
      oval(ctx, 0, 0, 6.8, 6.2, FUR, 2.2);
      oval(ctx, 1.4, 2.4, 4, 2.9, CREAM);
      if (g > 0) shape(ctx, 'M-4,-.4Q-2.6,-2.6 -1.2,-.4M2,-.6Q3.4,-2.8 4.8,-.6', null, 1.4);
      else { oval(ctx, -2.6, -0.8, 1.25, 1.6, '#2b1810'); oval(ctx, 3.4, -1, 1.15, 1.5, '#2b1810'); }
      oval(ctx, 1.2, 1.2, 1.3, 0.95, NOSE);
    }, g * 0.2);
    shape(ctx, 'M54.6,58Q62.4,62 70,57.2C70.8,62.4 67.2,66.4 61.6,66.4C56.4,66.2 54,62.6 54.6,58Z', '#e0c09b', 2.3);
    shape(ctx, BODY, null, 2.6);
    legs(false);
    arm(52.4, 40.4, -1.15 - rise * 1 - fall * 1.3, FUR);
    at(ctx, 54.6, 35.4, 1, 1, () => {
      ctx.translate(-54.6, -35.4);
      for (const [d, inner, ex, ey] of [
        [EAR_L, 'M51.2,16.4C48.2,12 46.8,6.4 47.8,3.6C51.2,5 55,10 56.4,14.6Z', 55, 18],
        [EAR_R, 'M64,14.4C64,8.8 66.2,4 69,2.6C70.8,5.6 70,11.4 67.6,15.8Z', 65, 17],
      ] as const) at(ctx, ex, ey, 1, 1, () => { ctx.translate(-ex, -ey); shape(ctx, d, FUR, 2.6); shape(ctx, inner, '#efb09a'); }, rise * -0.35 + fall * 0.25 + Math.sin(o.time * 1.7 + ex) * 0.03);
      shape(ctx, HEAD, FUR);
      shape(ctx, MUZZLE, CREAM);
      shape(ctx, HEAD, null, 2.6);
      oval(ctx, 55, 17.4, 3.2, 1.3, 'rgba(255,255,255,0.4)', 0, -0.5);
      oval(ctx, 51.8, 31, 2.7, 1.7, '#ff9fa6');
      for (const [ex, ey, r] of [[56.2, 25.4, 3.1], [68.4, 24.4, 2.7]]) {
        if (o.mood === 'open' && o.time % 3.9 > 0.12) eye(ctx, ex, ey, r);
        else if (o.mood === 'ouch') shape(ctx, `M${ex - 2.6},${ey - 2}L${ex + 2.6},${ey + 2}M${ex + 2.6},${ey - 2}L${ex - 2.6},${ey + 2}`, null, 2);
        else shape(ctx, `M${ex - 3},${ey + 1}Q${ex},${ey - 4} ${ex + 3},${ey + 1}`, null, 2);
      }
      shape(ctx, 'M75.4,25C75.8,23.2 80,23.4 81.2,25.4C82.2,27.2 81.2,29.2 79.4,29.2C77.4,29.2 75,27 75.4,25Z', NOSE, 1.1);
      if (o.mood === 'happy') shape(ctx, 'M70.6,31Q74.6,33 78,31.2Q76.6,35.6 73.6,35Q71.2,34.4 70.6,31Z', '#8c3b30', 1.4);
      else shape(ctx, 'M71,31.4Q74.6,34.4 78.4,31.4', null, 1.6);
    }, o.air * 0.12);
  }, o.tilt);
}

// ---------- rochers, termitières, émeus ----------
interface Look { sky: string[]; sun: [number, number]; far: string; mid: string; near: string; rock: [string, string, string]; water: string }
const LOOKS: Look[] = [
  { sky: ['#8fd3ef', '#fbe3a8', '#ffc56b'], sun: [560, 130], far: '#e59a62', mid: '#cf7844', near: '#a9572f', rock: ['#e98a4c', '#cf6a35', '#a94f28'], water: '#6fc3d8' },
  { sky: ['#6cc4ec', '#d6ecd2', '#ffd98a'], sun: [470, 100], far: '#ea9f63', mid: '#d47c42', near: '#ad5a2c', rock: ['#ee9450', '#d47236', '#ad5528'], water: '#5fbfd6' },
  { sky: ['#ffd07a', '#ffb765', '#ff9d5c'], sun: [580, 150], far: '#d97e52', mid: '#bd5f3b', near: '#94452a', rock: ['#e67c45', '#c65c30', '#9b4425'], water: '#7fb9c4' },
  { sky: ['#7fd0dd', '#f4e2ae', '#ffb574'], sun: [520, 110], far: '#dc8e63', mid: '#c06a45', near: '#96492f', rock: ['#e58450', '#c96538', '#9e4a29'], water: '#69bccb' },
  { sky: ['#ffb46b', '#ff8f5e', '#e86a55'], sun: [540, 180], far: '#b85a4a', mid: '#96433d', near: '#6f2f30', rock: ['#dd6f41', '#b9502f', '#8a3a26'], water: '#c58a7c' },
  { sky: ['#4a3f7d', '#b2557c', '#ff9a66'], sun: [560, 230], far: '#7a3f63', mid: '#5f3052', near: '#452340', rock: ['#c9623f', '#a04733', '#74322c'], water: '#8d6a96' },
];

function drawRock(ctx: Ctx, p: Spot, x: number, y: number, look: Look, time: number) {
  const w = p.half + 8;
  const [a, b, c] = look.rock;
  const n = p.id * 7;
  if (p.kind === 'move') {
    // rocher qui flotte sur un petit nuage de poussière d'or
    for (let i = 0; i < 5; i++) oval(ctx, x + (i - 2) * w * 0.42, y + 62 + Math.sin(time * 3 + i) * 3, 15, 9, 'rgba(255,240,200,0.5)');
    shape(ctx, `M${x - w},${y + 6}Q${x - w},${y - 2} ${x - w + 12},${y - 2}H${x + w - 12}Q${x + w},${y - 2} ${x + w},${y + 6}Q${x + w * 0.8},${y + 34} ${x + w * 0.35},${y + 44}Q${x},${y + 66} ${x - w * 0.3},${y + 46}Q${x - w * 0.86},${y + 34} ${x - w},${y + 6}Z`, b, 3);
  } else {
    const edge = (sd: number, k: number, h: number) => `${x + sd * w * (k + hash(n + h + sd) * 0.08)},${y + h}`;
    shape(ctx, `M${x - w},${y + 8}Q${x - w},${y - 2} ${x - w + 14},${y - 2}H${x + w - 14}Q${x + w},${y - 2} ${x + w},${y + 8}L${edge(1, 0.84, 44)}L${edge(1, 0.9, 80)}L${edge(1, 0.74, 130)}L${edge(1, 0.86, 280)}H${x - w * 0.86}L${edge(-1, 0.74, 130)}L${edge(-1, 0.9, 80)}L${edge(-1, 0.84, 44)}Z`, b, 3);
    // couches de grès
    for (const [h, k] of [[40, 0.8], [76, 0.82], [122, 0.7]]) shape(ctx, `M${x - w * k},${y + h}Q${x},${y + h + 9} ${x + w * k},${y + h - 2}`, null, 5, c);
    shape(ctx, `M${x + w * 0.42},${y + 14}Q${x + w * 0.5},${y + 90} ${x + w * 0.44},${y + 280}H${x + w * 0.8}L${x + w * 0.7},${y + 130}L${x + w * 0.84},${y + 80}L${x + w * 0.8},${y + 44}L${x + w * 0.92},${y + 14}Z`, 'rgba(70,25,20,0.2)');
    shape(ctx, `M${x - w * 0.36},${y + 50}l7,14l-5,12M${x + w * 0.1},${y + 92}l-8,12l4,14`, null, 2.4, c);
  }
  shape(ctx, `M${x - w + 4},${y + 5}Q${x - w + 6},${y + 1} ${x - w + 14},${y + 1}H${x + w - 14}Q${x + w - 6},${y + 1} ${x + w - 4},${y + 5}Q${x + w * 0.5},${y + 17} ${x},${y + 13}Q${x - w * 0.5},${y + 18} ${x - w + 4},${y + 5}Z`, a);
  oval(ctx, x - w * 0.4, y + 5, w * 0.26, 2.4, 'rgba(255,240,210,0.55)');
  // herbes sèches, et une fleur parfois
  for (const sd of [-1, 1]) at(ctx, x + sd * w * 0.82, y, sd, 1, () => shape(ctx, 'M-8,0Q-10,-10 -14,-14Q-5,-11 -3,-3Q-4,-14 0,-20Q4,-12 3,-3Q6,-10 13,-12Q8,-6 8,0Z', '#d8b24a', 1.6), Math.sin(time * 1.5 + p.id + sd) * 0.05);
}

function drawTermites(ctx: Ctx, p: Spot, x: number, y: number, time: number) {
  const q = p.squash * Math.sin(p.squash * 9) * 0.22;
  at(ctx, x, 640, 1 + q, 1 - q * 0.5, () => {
    const h = 640 - y;
    shape(ctx, `M-58,0Q-44,${-h * 0.5} -36,${-h + 14}Q-30,${-h - 2} -16,${-h}Q0,${-h - 8} 16,${-h}Q32,${-h - 2} 36,${-h + 14}Q46,${-h * 0.5} 58,0Z`, '#d9843f', 3);
    shape(ctx, `M10,${-h + 6}Q32,${-h + 2} 34,${-h + 18}Q44,${-h * 0.5} 54,0H22Q28,${-h * 0.5} 10,${-h + 6}Z`, 'rgba(90,35,20,0.22)');
    shape(ctx, `M-34,${-h + 26}Q0,${-h + 36} 34,${-h + 24}M-38,${-h + 56}Q0,${-h + 68} 40,${-h + 54}M-42,${-h + 92}Q0,${-h + 106} 44,${-h + 90}`, null, 4, '#b5622b');
    for (const [tx, ty] of [[-14, 44], [12, 78], [-20, 116]]) oval(ctx, tx, -h + ty, 6, 7, '#5f2f18', 2);
    // chapeau élastique
    shape(ctx, `M-36,${-h + 10}Q-34,${-h - 6} 0,${-h - 6}Q34,${-h - 6} 36,${-h + 10}Q0,${-h + 20} -36,${-h + 10}Z`, '#ffc95c', 2.6);
    shape(ctx, `M-20,${-h + 1}Q0,${-h - 5} 20,${-h + 1}`, null, 3, 'rgba(255,255,255,0.7)');
  });
  for (const sd of [-1, 1]) {
    const k = Math.abs(Math.sin(time * 3)) * 6;
    shape(ctx, `M${x + sd * 50 - 7},${y - 14 - k}l7,-8l7,8`, null, 4, '#fff3c4');
  }
}

/** Émeu, dos en (0, 0) : c'est là qu'on rebondit. */
function drawEmu(ctx: Ctx, p: Spot, x: number, y: number, time: number) {
  const king = p.kind === 'king';
  const k = king ? 1.36 : 1.06;
  const dir = Math.cos(time * 0.9 + p.ph) >= 0 ? 1 : -1;
  const run = time * (king ? 9 : 12);
  // plateau où il court
  shape(ctx, `M${x - 90},640Q${x - 96},${y + 84 * k} ${x - 60},${y + 78 * k}H${x + 60}Q${x + 96},${y + 84 * k} ${x + 90},640Z`, '#c26a38', 3);
  oval(ctx, x, y + 80 * k, 46, 6, 'rgba(70,25,20,0.3)');
  at(ctx, x, y + 6 + p.squash * 12 + Math.abs(Math.sin(run)) * -3, dir * k, k * (1 - p.squash * 0.18), () => {
    for (const [n, c] of [[Math.PI, '#6a5a50'], [0, '#8a786a']] as const) {
      const a = Math.sin(run + n) * 14;
      const lift = Math.max(0, Math.cos(run + n)) * 9;
      const d = `M${n ? 6 : -4},34L${2 + a * 0.4},${54 - lift * 0.5}L${a},${74 - lift}L${a + 10},${75 - lift}`;
      shape(ctx, d, null, 8.4);
      shape(ctx, d, null, 4.6, c);
    }
    // corps de plumes ébouriffées
    shape(ctx, 'M-42,18Q-48,4 -30,2Q-22,-6 -6,-4Q16,-8 28,6Q38,18 28,30Q14,44 -8,42Q-14,48 -20,41Q-28,44 -32,36Q-42,36 -40,28Q-48,26 -42,18Z', king ? '#6d5a86' : '#8a6a52', 2.8);
    shape(ctx, 'M-30,14q8,4 6,12M-16,8q8,6 4,16M0,10q8,6 4,16M14,14q6,6 2,14M-24,30q6,2 8,6M-6,32q6,2 6,6', null, 2.2, king ? '#4f3f68' : '#66493a');
    shape(ctx, 'M22,12Q34,-4 30,-26', null, 13);
    shape(ctx, 'M22,12Q34,-4 30,-26', null, 8.6, '#7fb8d6');
    oval(ctx, 32, -32, 11, 10, king ? '#6d5a86' : '#6f5342', 2.6);
    shape(ctx, 'M24,-40Q22,-50 28,-46Q30,-54 34,-46Q41,-50 38,-40', king ? '#4f3f68' : '#4a372c', 2);
    shape(ctx, 'M41,-35L56,-30Q48,-25 40,-27Z', '#e0a23c', 2.2);
    oval(ctx, 36, -34, 4.6, 4.8, '#ffe9a8', 1.6);
    oval(ctx, 37.4, -33.6, 2, 2.6, '#2b1810');
    if (king) shape(ctx, 'M22,-43L20,-57L28,-50L33,-61L38,-50L46,-56L42,-42Q32,-47 22,-43Z', '#ffcf3f', 2.4);
  });
  if (king) drawCompanionTag(ctx, x, y - 104, 'Rebondis sur son dos !');
}

function drawGeyser(ctx: Ctx, x: number, top: number, time: number) {
  const g = ctx.createLinearGradient(0, top, 0, 630);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.4)');
  g.addColorStop(1, 'rgba(255,255,255,0.75)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 30, 630);
  ctx.quadraticCurveTo(x - 38, 440, x - 46, top);
  ctx.lineTo(x + 46, top);
  ctx.quadraticCurveTo(x + 38, 440, x + 30, 630);
  ctx.fill();
  for (let i = 0; i < 12; i++) {
    const u = mod(time * 0.75 + i / 12, 1);
    const yy = 620 - u * (620 - top);
    const xx = x + Math.sin(u * 9 + i * 2) * (14 + u * 20);
    shape(ctx, `M${Math.round(xx) - 9},${Math.round(yy) + 5}l9,-10l9,10`, null, 3.6, `rgba(255,255,255,${(0.9 * (1 - u)).toFixed(1)})`);
  }
  shape(ctx, `M${x - 50},640Q${x - 40},606 ${x - 22},602H${x + 22}Q${x + 40},606 ${x + 50},640Z`, '#c98f63', 3);
  oval(ctx, x, 604, 25, 7, '#fff', 2.4);
}

function drawFruit(ctx: Ctx, f: Fruit, x: number, time: number) {
  const y = f.y + Math.sin(time * 2.6 + f.x) * 3;
  oval(ctx, x, y, 25, 25, 'rgba(255,248,200,0.35)');
  at(ctx, x, y, 1.12, 1.12, () => {
    if (f.flower) {
      // waratah : fleur rouge du bush
      for (let i = 0; i < 8; i++) at(ctx, 0, 0, 1, 1, () => shape(ctx, 'M0,2Q-7,-8 0,-17Q7,-8 0,2Z', i % 2 ? '#f0508a' : '#ff7fae', 1.8), (i * TAU) / 8);
      oval(ctx, 0, 0, 5.4, 5.4, '#ffe066', 1.8);
      return;
    }
    shape(ctx, 'M-13,4C-16,-8 -6,-16 4,-14C15,-12 17,0 11,8C5,16 -10,16 -13,4Z', '#ffb02e', 2.5);
    shape(ctx, 'M4,-14C15,-12 17,0 11,8C8,12 4,14 0,14C8,6 9,-6 4,-14Z', '#ff7a3c');
    oval(ctx, -5, -5, 3, 4.6, 'rgba(255,255,255,0.65)', 0, 0.5);
    shape(ctx, 'M3,-14Q6,-22 17,-20Q14,-11 3,-14Z', '#62b04a', 2);
  }, Math.sin(time * 1.8 + f.x) * 0.12);
}

function drawCockatoo(ctx: Ctx, x: number, y: number, time: number) {
  const flap = Math.sin(time * 14);
  at(ctx, x, y, 0.95, 0.95, () => {
    shape(ctx, `M-4,-2Q-20,${-14 - flap * 16} -30,${-6 - flap * 18}Q-22,${4 - flap * 4} -2,6Z`, '#f1e6e0', 2.2);
    shape(ctx, 'M-12,4L-28,12L-24,3Z', '#f7c9cf', 2);
    oval(ctx, 0, 2, 13, 9.6, '#ffffff', 2.4, 0.2);
    oval(ctx, 11, -8, 8.6, 8.2, '#ffffff', 2.4);
    shape(ctx, 'M6,-14Q-4,-20 -6,-28Q2,-26 6,-21Q6,-28 12,-31Q14,-22 11,-15Z', '#ffd84a', 2);
    shape(ctx, 'M18,-10Q26,-8 21,-1Q18,-3 17,-6Z', '#5b5560', 1.8);
    eye(ctx, 13.4, -9, 2);
    shape(ctx, `M2,0Q-12,${-10 - flap * 18} -16,${-4 - flap * 20}Q-14,${6 - flap * 3} 2,8Z`, '#fff', 2.2);
  });
}

// ---------- décor : deux plans peints une fois, qui défilent ----------
const TILE = 960;
const baked = new Map<string, HTMLCanvasElement>();
function bake(key: string, w: number, paint: (ctx: Ctx) => void): HTMLCanvasElement {
  let c = baked.get(key);
  if (c) return c;
  baked.set(key, (c = document.createElement('canvas')));
  c.width = w;
  c.height = 640;
  paint(c.getContext('2d')!);
  return c;
}

function paintSky(ctx: Ctx, look: Look, level: number) {
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  look.sky.forEach((c, i) => g.addColorStop(i / 2, c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 720, 640);
  if (level === 6) for (let i = 0; i < 40; i++) oval(ctx, hash(i) * 720, hash(i + 50) * 200, 1 + hash(i + 9), 1 + hash(i + 9), 'rgba(255,255,255,0.8)');
  const [sx, sy] = look.sun;
  const s = ctx.createRadialGradient(sx, sy, 20, sx, sy, 230);
  s.addColorStop(0, 'rgba(255,250,210,0.95)');
  s.addColorStop(0.25, 'rgba(255,236,160,0.45)');
  s.addColorStop(1, 'rgba(255,226,140,0)');
  ctx.fillStyle = s;
  ctx.fillRect(sx - 230, sy - 230, 460, 460);
  oval(ctx, sx, sy, 44, 44, '#fff6cf');
}

function paintFar(ctx: Ctx, look: Look) {
  // le grand rocher rouge et des plateaux
  for (const [x, w, h] of [[90, 210, 130], [470, 330, 190], [800, 180, 110]]) {
    const y = 440;
    shape(ctx, `M${x - w / 2},${y}Q${x - w * 0.46},${y - h * 0.7} ${x - w * 0.3},${y - h * 0.9}Q${x - w * 0.1},${y - h * 1.04} ${x + w * 0.16},${y - h * 0.94}Q${x + w * 0.4},${y - h * 0.86} ${x + w * 0.45},${y - h * 0.4}L${x + w / 2},${y}Z`, look.far);
    for (let i = 0; i < 5; i++) shape(ctx, `M${x - w * 0.3 + i * w * 0.14},${y - h * 0.8}q${6 - i * 2},${h * 0.4} ${-6 + i * 3},${h * 0.7}`, null, 4, look.mid);
  }
  ctx.fillStyle = look.far;
  ctx.fillRect(0, 436, TILE, 204);
}

function paintNear(ctx: Ctx, look: Look, level: number) {
  // savane : collines, eucalyptus et broussailles
  ctx.beginPath();
  ctx.moveTo(0, 640);
  for (let x = 0; x <= TILE; x += 20) ctx.lineTo(x, 470 + Math.sin((x / TILE) * TAU * 2) * 14 + Math.sin((x / TILE) * TAU * 5) * 6);
  ctx.lineTo(TILE, 640);
  ctx.fillStyle = look.mid;
  ctx.fill();
  const leaf = level === 6 ? '#4a3a5c' : level === 5 ? '#7a5a3a' : '#8fa656';
  const leaf2 = level === 6 ? '#5d4a72' : level === 5 ? '#94704a' : '#abc06a';
  const trunk = level === 6 ? '#7d6a86' : '#f0dcc0';
  for (let i = 0; i < 7; i++) {
    const x = 60 + i * 134 + hash(i + 3) * 30;
    const h = 90 + hash(i + 8) * 70;
    const y = 486;
    const lean = (hash(i + 12) - 0.5) * 40;
    shape(ctx, `M${x - 6},${y}Q${x + lean * 0.2},${y - h * 0.5} ${x + lean},${y - h}M${x + lean * 0.3},${y - h * 0.5}Q${x + 20},${y - h * 0.7} ${x + 34},${y - h * 0.86}`, null, 8, trunk);
    for (const [dx, dy, r] of [[lean - 26, -h - 4, 25], [lean + 6, -h - 20, 32], [lean + 34, -h, 23], [36, -h * 0.9, 21]]) oval(ctx, x + dx, y + dy, r, r * 0.62, leaf);
    for (const [dx, dy, r] of [[lean - 24, -h - 10, 16], [lean + 6, -h - 28, 20], [36, -h * 0.9 - 6, 12]]) oval(ctx, x + dx, y + dy, r, r * 0.5, leaf2);
  }
  ctx.beginPath();
  ctx.moveTo(0, 640);
  for (let x = 0; x <= TILE; x += 20) ctx.lineTo(x, 520 + Math.sin((x / TILE) * TAU * 3 + 1) * 9);
  ctx.lineTo(TILE, 640);
  ctx.fillStyle = look.near;
  ctx.fill();
  for (let i = 0; i < 30; i++) {
    const x = 14 + hash(i + 80) * (TILE - 28);
    at(ctx, x, 528 + hash(i + 120) * 24, 1, 1, () => shape(ctx, 'M-12,0Q-14,-12 -19,-16Q-8,-13 -5,-4Q-5,-18 0,-24Q6,-16 5,-4Q9,-13 19,-15Q12,-8 12,0Z', i % 2 ? '#d8b24a' : look.mid));
  }
}

function draw(ctx: Ctx, rt: Rt) {
  const s = rt.state;
  const lv = clamp(rt.level, 1, 6);
  const look = LOOKS[lv - 1];
  const t = s.time;
  ctx.drawImage(bake(`ciel${lv}`, 720, (c) => paintSky(c, look, lv)), 0, 0);
  for (let i = 0; i < 4; i++) {
    const x = mod(i * 260 + hash(i) * 90 - t * 6 - s.cam * 0.04, 960) - 120;
    const y = 90 + hash(i + 4) * 110;
    const c = lv >= 5 ? 'rgba(255,205,190,0.45)' : 'rgba(255,255,255,0.75)';
    oval(ctx, x, y, 44, 12, c); oval(ctx, x + 22, y - 9, 26, 12, c); oval(ctx, x - 16, y - 7, 20, 9, c);
  }
  for (const [key, speed, paint] of [['loin', 0.12, () => (c: Ctx) => paintFar(c, look)], ['pres', 0.35, () => (c: Ctx) => paintNear(c, look, lv)]] as const) {
    const img = bake(key + lv, TILE, paint());
    const x = -mod(s.cam * speed, TILE);
    ctx.drawImage(img, x, 0);
    if (x + TILE < 720) ctx.drawImage(img, x + TILE - 1, 0);
  }
  // rivière au fond du canyon
  ctx.fillStyle = look.water;
  ctx.fillRect(0, 590, 720, 50);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 14; i++) {
    const x = mod(i * 64 + t * 18 - s.cam, 820) - 50;
    const y = 602 + (i % 3) * 13;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 10, y - 5, x + 20, y);
    ctx.quadraticCurveTo(x + 30, y + 5, x + 40, y);
  }
  ctx.stroke();

  for (const g of s.geysers) if (g.x - s.cam > -80 && g.x - s.cam < 800) drawGeyser(ctx, g.x - s.cam, g.top, t);
  const aiming = s.mode === 'stand' && s.held >= TAP ? launch(power(s.held)) : null;
  const shot = aiming && predict(s, aiming.vx, aiming.vy);
  for (const p of s.spots) {
    const x = spotX(p, t) - s.cam;
    if (x < -130 || x > 850) continue;
    const y = spotY(p, t);
    if (solid(p)) drawRock(ctx, p, x, y + p.squash * 3, look, t);
    else if (p.kind === 'spring') drawTermites(ctx, p, x, y, t);
    else drawEmu(ctx, p, x, y, t);
  }
  for (const f of s.fruits) if (f.x - s.cam < 760) drawFruit(ctx, f, f.x - s.cam, t);

  const x = s.wx - s.cam;
  if (shot) {
    // pointillés : verts quand on va se poser
    const color = shot.spot ? '#4ade80' : '#ffffff';
    for (const [i, [qx, qy]] of shot.pts.entries()) if (i > 1 && i % 2 === 0) oval(ctx, qx - s.cam, qy, 6.4, 6.4, color, 2.4);
    if (shot.spot) {
      const r = 1 + Math.sin(t * 12) * 0.1;
      at(ctx, shot.f.x - s.cam, shot.f.y - 3, r, r * 0.36, () => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 6; ctx.stroke(); });
    }
  }
  if (s.bird) drawCockatoo(ctx, s.bird.x, s.bird.y, t);
  if (s.invuln <= 0 || s.mode === 'back' || Math.floor(t * 10) % 2 === 0) {
    const airborne = s.mode === 'air';
    drawRoo(ctx, x, s.y, {
      squat: aiming ? 0.35 + power(s.held) * 0.65 : s.land > 0 ? s.land * 3 : 0,
      air: airborne ? clamp(s.vy / 420, -1, 1) : 0,
      tilt: airborne ? clamp(s.vy / 420, -1, 1) * 0.2 : s.mode === 'stand' ? 0 : Math.sin(t * 4) * 0.2,
      grab: Math.min(1, s.catchT * 4),
      mood: s.invuln > 1.1 ? 'ouch' : s.catchT > 0 || (airborne && s.vy < 0) ? 'happy' : 'open',
      time: t,
    });
  }
  if (s.mode === 'back') {
    oval(ctx, x + 2, s.y - 38, 58, 58, 'rgba(200,240,255,0.32)');
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
    oval(ctx, x - 20, s.y - 64, 9, 6, 'rgba(255,255,255,0.8)', 0, -0.6);
  }
  if (aiming) {
    // jauge au-dessus de la tête
    const c = power(s.held);
    const [gx, gy] = [Math.max(108, x) - 46, s.y - 112];
    ctx.beginPath(); ctx.roundRect(gx - 3, gy - 3, 98, 20, 10); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.roundRect(gx, gy, 92, 14, 7); ctx.fillStyle = '#fff3d6'; ctx.fill();
    ctx.beginPath(); ctx.roundRect(gx, gy, Math.max(14, 92 * c), 14, 7); ctx.fillStyle = shot?.spot ? '#4ade80' : '#fb923c'; ctx.fill();
  }
  if (s.boom) {
    const b = s.boom;
    const [bx, by] = boomAt(b);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 12]);
    ctx.beginPath();
    ctx.moveTo(40, b.y);
    ctx.lineTo(720, b.y);
    ctx.stroke();
    ctx.setLineDash([]);
    if (b.t < 0) {
      // annonce, là où l'on regarde
      const k = 1 + Math.sin(t * 14) * 0.12;
      at(ctx, 400, b.y, k, k, () => { shape(ctx, 'M0,-21L-22,17Q-22,22 -16,22H16Q22,22 22,17Z', '#ffcf3f', 3); shape(ctx, 'M0,-7V6', null, 5); oval(ctx, 0, 14, 3, 3, INK); });
    } else at(ctx, bx, by, 1.2, 1.2, () => {
      shape(ctx, 'M-24,14Q-22,-14 2,-18Q26,-14 26,10Q26,18 18,14Q14,-2 1,-4Q-12,-2 -15,16Q-22,22 -24,14Z', '#e0a04f', 2.8);
      shape(ctx, 'M-18,4L-10,7M20,2L12,5', null, 3.4, '#d9483b');
      shape(ctx, 'M-6,-11Q1,-14 8,-11', null, 2.4, '#fff3c4');
    }, t * 13);
  }
  // poussière dorée dans l'air
  for (let i = 0; i < 12; i++) oval(ctx, mod(hash(i) * 760 + t * (8 + hash(i + 5) * 14) - s.cam * 0.6, 760) - 20, 140 + hash(i + 20) * 400 + Math.sin(t + i) * 12, 2.2, 2.2, 'rgba(255,240,180,0.7)');
  drawParticles(ctx, s.particles);
  drawFloatingPopups(ctx, s.popups);
  if (s.bird && t < 6) drawCompanionTag(ctx, s.bird.x + 14, s.bird.y + 28, 'Cacatoès');
  if (s.boss) drawBossHealthBar(ctx, 'Grand Émeu', s.boss.hp, s.boss.maxHp, '#a78bfa');
}

const engine: ArcadeGameEngine<KangourouState> = {
  id: 'kangourou',
  controlScheme: 'dpad-action',
  actionLabel: 'Bondir',
  backdropColors: ['#fbe3a8', '#a9572f'],
  instructions: 'Tiens le bouton Bondir pour charger ton saut, puis lâche. En l’air, le joystick te décale un peu.',
  createInitial: () => {
    const start: Spot = { id: 0, kind: 'rock', x: STAND, y: 440, half: 84, ax: 0, ay: 0, ph: 0, squash: 0 };
    const s: KangourouState = {
      time: 0, wx: STAND, y: 440, vx: 0, vy: 0, cam: 0, mode: 'stand', on: start, home: start, held: -1, tapped: false, buffer: 0, nudge: 0,
      invuln: 0, land: 0, catchT: 0, back: null, spots: [start], fruits: [], geysers: [], nextId: 1, hops: 0,
      boomT: 4, boom: null, bird: null, boss: null, bossDone: false, popups: [], particles: [],
    };
    return {
      state: s, score: 0, lives: 5, maxLives: 5, level: 1, count: 0, status: 'playing', statusText: '',
      banner: null, metrics: [{ label: 'Bonds', value: '0' }],
    };
  },
  step,
  draw,
};

export const kangourou: AnimalGame = {
  meta: {
    id: 'kangourou',
    animalName: 'Kangourou',
    title: 'Le Grand Bond',
    genre: 'Sauts dans le bush',
    category: 'action',
    tagline: 'Charge ton saut, bondis de rocher en rocher et laisse le petit attraper les mangues au vol.',
    controlsHint: 'Tenir Espace Charger · Flèches Corriger en l’air',
    accentColor: '#f59e0b',
    cardBg: '#4a2415',
    badgeText: 'Grands sauts',
  },
  engine,
  levels: {
    hints: [
      'Tiens le bouton, puis lâche : hop, au rocher suivant !',
      'Les termitières font rebondir. Un cacatoès t’aide.',
      'Des rochers bougent : vise là où ils vont.',
      'L’air chaud te porte. Rebondis sur le Grand Émeu !',
      'Un boomerang passe : saute juste après lui.',
      'Le soir dans le bush : tout à la fois, et le Grand Émeu.',
    ],
    goal: { icon: '🥭', value: (rt) => rt.count ?? 0, target: (level) => 30 + 3 * (level - 1) },
  },
  framing: { area: [44, 0, 720, 640], see: [440, 420], focus: (_x, y) => [0, y * 0.4 + 250] },
  stars: { oneStar: 400, twoStars: 900, threeStars: 1500 },
  music: {
    tempoMs: 290,
    melody: [440, 0, 440, 523.25, 0, 587.33, 523.25, 0, 392, 0, 440, 523.25, 440, 0, 329.63, 0],
    harmony: [0, 220, 0, 0, 261.63, 0, 0, 220, 0, 196, 0, 0, 220, 0, 0, 164.81],
    bass: [110, 0, 0, 110, 0, 0, 110, 0, 98, 0, 0, 98, 110, 0, 82.41, 0],
    wave: 'triangle',
  },
  cry: [
    { f: 180, to: 520, dur: 0.18, gain: 0.1, type: 'triangle' },
    { f: 260, to: 170, dur: 0.09, at: 0.26, gain: 0.09, type: 'square' },
    { f: 250, to: 160, dur: 0.1, at: 0.38, gain: 0.08, type: 'square' },
  ],
  icon: (
    <g transform="translate(-39.6 5.4)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
      <path d={EAR_L} fill={FUR} />
      <path d={EAR_R} fill={FUR} />
      <path d={HEAD} fill={FUR} />
      <path d={MUZZLE} fill={CREAM} stroke="none" />
      <path d={HEAD} fill="none" />
      <g stroke="none">
        <ellipse cx="56.2" cy="25.4" rx="3" ry="3.7" fill="#2b1810" />
        <ellipse cx="68.4" cy="24.4" rx="2.6" ry="3.3" fill="#2b1810" />
        <circle cx="55.2" cy="23.8" r="1.3" fill="#fff" />
        <circle cx="67.6" cy="23" r="1.1" fill="#fff" />
        <ellipse cx="78.6" cy="26.4" rx="3" ry="2.6" fill={NOSE} />
      </g>
      <path d="M71,31.4Q74.6,34.4 78.4,31.4" fill="none" strokeWidth="1.6" />
    </g>
  ),
};
