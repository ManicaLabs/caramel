// De Liane en Liane : le tigre se balance, lâche au bon moment, attrape les mangues au vol et la liane d'après.
import {
  drawBossHealthBar, drawFloatingPopups, drawParticles, spawnParticles, stepFloatingPopups, stepParticles,
  type AnimParticle, type FloatingPopup,
} from '../bonusVisuals';
import { drawCompanionTag } from '../levelElements';
import type { ArcadeGameEngine } from '../types';
import { counted, type AnimalGame, type ArcadeInput, type ArcadeRuntime, type AudioFxBridge } from './kit';

type Ctx = CanvasRenderingContext2D;
interface Pt { x: number; y: number }
interface Flight extends Pt { vx: number; vy: number }
const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const hash = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// ---------- règles ----------
const SWING_G = 850;
const FLY_G = 800;
const WATER = 582;
const LEAF_Y = 512;
const TOP = 46;
const CRACK_WARN = 1.8;
const CRACK = 4;
const GUST_WARN = 1.3;
const GUST = 3.6;
const LEFT = 190;
/** Bouton pressé trop tôt : le tigre attend le bon moment, au plus ce temps-là. */
const patienceOf = (level: number) => [2, 1.9, 1.7, 1.5, 1.4, 1.3][level - 1] ?? 1.3;
/** L'aimant des lianes : très généreux au début. */
const magnetOf = (level: number) => 74 - level * 6;

/** x du monde (le décor défile) ; a = angle, w = vitesse de balancement. */
interface Vine { id: number; x: number; len: number; a: number; w: number; old: boolean; hang: number; gone: number }
interface Mango extends Pt { gold: boolean }
interface Leaf { x: number; bounce: number }
interface Boss extends Pt { hp: number; maxHp: number; vine: number; mode: 'sit' | 'aim' | 'leap'; t: number; from: Pt }
interface Nut extends Pt { vx: number; vy: number; rot: number }
export interface TigreState {
  time: number; laid: number; mode: 'vine' | 'air' | 'carry';
  /** Les pattes du tigre, dans le monde ; y sert aussi à la caméra. */
  wx: number; y: number; vx: number; vy: number;
  on: number; r: number; free: number; slideX: number; slideY: number;
  ready: number;
  carry: { x: number; y: number; t: number; bird: boolean } | null;
  cam: number; vines: Vine[]; nextId: number; mangoes: Mango[]; leaves: Leaf[];
  bird: { x: number; y: number; rest: number } | null;
  gust: { dir: number; t: number } | null; gustT: number; wind: number;
  boss: Boss | null; bossDone: boolean; nuts: Nut[];
  invuln: number; cheer: number;
  popups: FloatingPopup[]; particles: AnimParticle[];
}
type Rt = ArcadeRuntime<TigreState>;

const CREAK = [{ f: 170, to: 120, dur: 0.22, gain: 0.06, type: 'sawtooth' as const }, { f: 200, to: 110, dur: 0.3, at: 0.26, gain: 0.06, type: 'sawtooth' as const }];
const WHOOSH = [{ f: 500, to: 1100, dur: 0.22, gain: 0.06, noise: true }, { f: 300, to: 520, dur: 0.18, gain: 0.06 }];
const GRAB = [{ f: 240, to: 170, dur: 0.1, gain: 0.09, type: 'triangle' as const }, { f: 900, dur: 0.05, gain: 0.05, noise: true }];
const BOING = [{ f: 180, to: 620, dur: 0.28, gain: 0.1 }];
const WIND = [{ f: 420, dur: 1.1, gain: 0.07, noise: true }, { f: 700, dur: 1.4, at: 0.7, gain: 0.05, noise: true }];
const GIGGLE = [{ f: 620, to: 780, dur: 0.08, gain: 0.08 }, { f: 680, to: 860, dur: 0.08, at: 0.11, gain: 0.08 }, { f: 740, to: 980, dur: 0.12, at: 0.22, gain: 0.08 }];

const vineAt = (s: TigreState, id: number) => s.vines.find((v) => v.id === id);
const point = (v: Vine, r: number): Pt => ({ x: v.x + Math.sin(v.a) * r, y: TOP + Math.cos(v.a) * r });

function grow(s: TigreState, level: number) {
  while ((s.vines.at(-1)?.x ?? -999) < s.wx + 900) {
    const id = s.nextId++;
    const last = s.vines.at(-1);
    // un grand vide de temps en temps : une feuille-trampoline attend au milieu
    const wide = level >= 2 && id > 1 && id % 4 === 0;
    const gap = wide ? 370 : 228 + level * 8 + hash(id * 3 + level) * 26;
    const x = last ? last.x + gap : 0;
    s.vines.push({ id, x, len: 372 + hash(id) * 24, a: 0, w: 0, old: level >= 3 && id > 1 && !last?.old && hash(id * 7 + level) < 0.42, hang: 0, gone: 0 });
    if (!last) continue;
    if (wide) {
      s.leaves.push({ x: last.x + gap / 2, bounce: 0 });
      s.mangoes.push({ x: last.x + gap / 2 - 34, y: 400, gold: false }, { x: last.x + gap / 2 + 30, y: 330, gold: false }, { x: last.x + gap / 2 + 62, y: 215, gold: true });
      continue;
    }
    // un arc de mangues sur le chemin du saut ; plus tard, il faut monter ou descendre sur la liane
    const shift = level >= 3 ? [0, -46, 30][Math.floor(hash(id * 5) * 3)] : 0;
    const n = 1 + (hash(id * 11) > 0.45 ? 1 : 0);
    for (let i = 0; i < n; i++) s.mangoes.push({ x: last.x + gap * (0.56 + i * 0.2), y: 322 - i * 20 + shift, gold: false });
  }
  const back = s.wx - 700;
  s.vines = s.vines.filter((v) => v.x > back || v.id === s.on);
  s.leaves = s.leaves.filter((l) => l.x > back);
  s.mangoes = s.mangoes.filter((m) => m.x > back);
}

/** Vitesse du tigre s'il lâche maintenant. */
export function release(s: TigreState): Flight | null {
  const v = vineAt(s, s.on);
  if (s.mode !== 'vine' || !v) return null;
  const p = point(v, s.r);
  return { ...p, vx: Math.cos(v.a) * v.w * s.r + 20, vy: -Math.sin(v.a) * v.w * s.r - 215 };
}
function fly(p: Flight, dt: number, wind: number, push: number) {
  p.vx += (wind * 170 + (push > 0 ? 300 : push < 0 ? -90 : 0)) * dt;
  p.vy += FLY_G * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
}
/** La liane que l'on touche à cet endroit. */
function reach(s: TigreState, p: Flight, level: number, not: number, k = 1): { v: Vine; r: number } | null {
  let best: { v: Vine; r: number } | null = null;
  let near = magnetOf(level) * k;
  for (const v of s.vines) {
    // celle d'avant, qui se balance encore, ne le reprend pas en plein élan
    if (v.id === not || v.gone > 0 || (v.id < s.on && p.vx > -40)) continue;
    const r = clamp((p.x - v.x) * Math.sin(v.a) + (p.y - TOP) * Math.cos(v.a), 165, v.len - 14);
    const q = point(v, r);
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d < near) { near = d; best = { v, r }; }
  }
  return best;
}
/** Où mène le saut : points de la trajectoire, et liane attrapée au bout. */
export function aim(s: TigreState, level: number): { dots: Pt[]; vine: number | null; leaf: boolean } {
  const p = release(s);
  const dots: Pt[] = [];
  if (!p) return { dots, vine: null, leaf: false };
  for (let i = 0; i < 80; i++) {
    fly(p, 1 / 60, s.wind, 0);
    if (i % 4 === 3) dots.push({ x: p.x, y: p.y });
    const hit = i > 3 && reach(s, p, level, s.on, 0.75);
    if (hit) return { dots, vine: hit.v.id, leaf: false };
    if (p.vy > 0 && p.y > LEAF_Y - 80 && s.leaves.some((l) => Math.abs(l.x - p.x) < 70)) return { dots, vine: null, leaf: true };
    if (p.y > WATER) break;
  }
  return { dots, vine: null, leaf: false };
}

function grab(s: TigreState, v: Vine, at: number) {
  // attrapée tout en haut, il glisse jusqu'à une bonne prise
  const r = clamp(at, 205, 310);
  const q = point(v, r);
  s.slideX = s.wx - q.x;
  s.slideY = s.y - q.y;
  v.w = clamp((s.vx * Math.cos(v.a)) / r, 0.6, 0.95);
  v.hang = 0;
  s.mode = 'vine';
  s.ready = 0;
  s.on = v.id;
  s.r = r;
}

function goHome(rt: Rt, bird: boolean) {
  const s = rt.state;
  s.mode = 'carry';
  s.carry = { x: s.wx, y: s.y, t: 0, bird };
  const v = vineAt(s, s.on);
  if (v) { v.gone = 0; v.old = false; v.hang = 0; v.a = -0.35; v.w = 0.6; }
}

function hurt(rt: Rt, fx: AudioFxBridge, why: string) {
  const s = rt.state;
  rt.lives -= 1;
  s.invuln = 2;
  rt.banner = why;
  fx.hit();
  if (rt.lives <= 0) {
    rt.status = 'gameover';
    rt.statusText = 'Le tigre se sèche au soleil. On recommence ?';
  }
}

function stepBoss(rt: Rt, b: Boss, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  b.t -= dt;
  const v = vineAt(s, b.vine);
  const seat = v ? point(v, v.len * 0.62) : b;
  if (b.mode === 'leap') {
    const k = clamp(1 - b.t / 0.7, 0, 1);
    b.x = b.from.x + (seat.x - b.from.x) * k;
    b.y = b.from.y + (seat.y - b.from.y) * k - Math.sin(k * Math.PI) * 90;
    if (b.t <= 0) { b.mode = 'sit'; b.t = 1.5; }
    return;
  }
  b.x = seat.x;
  b.y = seat.y;
  const leap = () => {
    b.mode = 'leap';
    b.t = 0.7;
    b.from = { x: b.x, y: b.y };
    b.vine = Math.max(s.on, b.vine) + 1;
  };
  if (Math.hypot(b.x - s.wx, b.y - s.y - 20) < 74 || (s.mode === 'vine' && s.on === b.vine)) {
    b.hp -= 1;
    rt.score += 100;
    s.cheer = 0.8;
    s.popups.push({ x: b.x - s.cam, y: b.y - 50, text: 'Guili-guili !', color: '#fbcfe8', life: 1 });
    spawnParticles(s.particles, b.x - s.cam, b.y, 12, { color: '#f9a8d4' });
    fx.play(GIGGLE);
    if (b.hp <= 0) {
      s.boss = null;
      s.bossDone = true;
      s.nuts = [];
      rt.score += 300;
      rt.banner = 'Le singe rit aux éclats et te laisse passer !';
      fx.bonus();
    } else leap();
  } else if (b.vine < s.on) leap();
  else if (b.t <= 0) {
    if (b.mode === 'sit') { b.mode = 'aim'; b.t = 1; fx.warn(); }
    else {
      const d = Math.hypot(s.wx - b.x, s.y + 30 - b.y) || 1;
      const sp = 205 + rt.level * 8;
      s.nuts.push({ x: b.x, y: b.y, vx: ((s.wx - b.x) / d) * sp, vy: ((s.y + 30 - b.y) / d) * sp, rot: 0 });
      b.mode = 'sit';
      b.t = 2.3;
      fx.jump();
    }
  }
}

function step(rt: Rt, input: ArcadeInput, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  const lv = rt.level;
  if (s.laid !== lv) {
    Object.assign(s, { laid: lv, vines: [], leaves: [], mangoes: [], nextId: 0, wx: 0, on: 0, r: 262, mode: 'vine', cam: -LEFT });
    grow(s, lv);
    Object.assign(s.vines[0], { a: -0.5, w: 0.2 });
  }
  s.time += dt;
  s.invuln = Math.max(0, s.invuln - dt);
  s.cheer = Math.max(0, s.cheer - dt);
  s.free = Math.max(0, s.free - dt);
  const calm = Math.exp(-dt * 11);
  s.slideX *= calm;
  s.slideY *= calm;
  stepFloatingPopups(s.popups, dt);
  stepParticles(s.particles, dt);

  // ----- vent (niveaux 5 et 6) -----
  if (lv >= 5) {
    if (s.gust) {
      s.gust.t += dt;
      if (s.gust.t > GUST_WARN + GUST) { s.gust = null; s.gustT = 5; }
    } else if ((s.gustT -= dt) <= 0) {
      s.gust = { dir: Math.random() < 0.6 ? 1 : -1, t: 0 };
      rt.banner = s.gust.dir > 0 ? 'Le vent te pousse : tu voles plus loin !' : 'Vent de face : prends plus d’élan !';
      fx.play(WIND);
    }
  }
  const blow = s.gust && s.gust.t > GUST_WARN ? s.gust.dir : 0;
  s.wind += (blow - s.wind) * Math.min(1, dt * 2);

  // ----- lianes -----
  const side = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const climb = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  for (const v of s.vines) {
    if (v.gone > 0 && (v.gone += dt) > 5) { v.gone = 0; v.hang = 0; }
    const held = s.mode === 'vine' && v.id === s.on;
    const g = SWING_G / (held ? s.r : v.len);
    v.w -= g * Math.sin(v.a - s.wind * 0.12) * dt;
    if (held) {
      // la liane garde toujours un peu d'élan ; le joystick en donne plus
      const amp = Math.hypot(v.a, v.w / Math.sqrt(g));
      if (amp < 0.72 - lv * 0.02) v.w += Math.sign(v.w || 1) * 0.9 * dt;
      v.w += side * (amp < 0.78 ? 2.1 : 0) * dt;
      if (amp > 0.82) v.w *= 1 - 1.6 * dt;
    } else {
      v.w += Math.sin(s.time * 1.1 + v.id * 2) * 0.12 * dt;
      v.w *= 1 - 0.9 * dt;
    }
    v.a += v.w * dt;
  }

  // ----- le tigre -----
  const jump = input.justAction || input.justTap;
  if (s.mode === 'vine') {
    const v = vineAt(s, s.on)!;
    // sans rien toucher, il revient doucement à la bonne hauteur
    s.r = clamp(s.r + (climb * 170 || clamp((250 - s.r) * 4, -220, 220)) * dt, 130, 320);
    const p = point(v, s.r);
    s.wx = p.x + s.slideX;
    s.y = p.y + s.slideY;
    if (v.old) {
      const before = v.hang;
      v.hang += dt;
      if (before < CRACK - CRACK_WARN && v.hang >= CRACK - CRACK_WARN) fx.play(CREAK);
      if (v.hang >= CRACK) {
        v.gone = 0.01;
        s.mode = 'air';
        s.vx = 40;
        s.vy = -60;
        s.free = 9;
        fx.play([{ f: 900, dur: 0.12, gain: 0.14, noise: true }]);
        rt.banner = 'La liane a cassé ! Saute dès qu’elle craque.';
      }
    }
    if (jump && s.ready <= 0) s.ready = patienceOf(lv);
    let go = false;
    if (s.ready > 0 && s.mode === 'vine') {
      const a = aim(s, lv);
      s.ready -= dt;
      go = a.leaf || (a.vine ?? -1) > s.on;
      if (!go && s.ready <= 0) {
        // jamais lancé en arrière : il attend de repartir vers l'avant
        if (v.a < 0.35) s.ready = dt;
        // les deux premiers niveaux ne laissent pas sauter dans le vide
        else if (lv > 2) go = true;
        else s.popups.push({ x: s.wx - s.cam, y: s.y - 30, text: 'Prends de l’élan !', color: '#fde68a', life: 1 });
      }
    }
    if (go) {
      const f = release(s)!;
      s.ready = 0;
      s.mode = 'air';
      s.vx = f.vx;
      s.vy = f.vy;
      s.free = 0.8;
      fx.play(WHOOSH);
    }
  } else if (s.mode === 'air') {
    const p: Flight = { x: s.wx, y: s.y, vx: s.vx, vy: s.vy };
    fly(p, dt, s.wind, side);
    s.wx = p.x; s.y = p.y; s.vx = p.vx; s.vy = p.vy;
    const hit = reach(s, p, lv, s.free > 0 ? s.on : -1);
    const leaf = s.leaves.find((l) => Math.abs(l.x - s.wx) < 78 && s.vy > 0 && s.y > LEAF_Y - 84 && s.y < LEAF_Y);
    if (hit) {
      const fresh = hit.v.id > s.on;
      grab(s, hit.v, hit.r);
      if (fresh) rt.score += 10;
      fx.play(GRAB);
    } else if (leaf) {
      leaf.bounce = 1;
      s.vy = -800;
      s.vx = clamp(s.vx, 120, 190);
      s.free = 9;
      s.cheer = 0.6;
      s.popups.push({ x: s.wx - s.cam, y: s.y, text: 'Boing !', color: '#d9f99d', life: 0.9 });
      fx.play(BOING);
    } else if (s.y > WATER - 46 && s.bird && s.bird.rest <= 0) {
      s.bird.rest = 15;
      rt.banner = 'Ouf ! Le toucan t’a rattrapé.';
      fx.bonus();
      goHome(rt, true);
    } else if (s.y > WATER) {
      fx.splash();
      spawnParticles(s.particles, s.wx - s.cam, WATER, 18, { color: '#fff3d6', kind: 'bubble', speed: 150, size: 6 });
      hurt(rt, fx, 'Plouf ! On repart de la dernière liane.');
      goHome(rt, false);
    }
  } else if (s.carry) {
    // une bulle (ou le toucan) le ramène doucement à la dernière liane
    const v = vineAt(s, s.on)!;
    const c = s.carry;
    c.t = Math.min(1, c.t + dt / 1.1);
    const k = c.t * c.t * (3 - 2 * c.t);
    const p = point(v, 250);
    s.wx = c.x + (p.x - c.x) * k;
    s.y = c.y + (p.y - c.y) * k;
    if (c.t >= 1) { s.carry = null; s.vx = 0; grab(s, v, 250); }
  }
  // la vue suit la liane, pas le balancement : la suivante reste à l'écran
  const view = s.mode === 'vine' ? vineAt(s, s.on)!.x : s.wx;
  s.cam += (view - LEFT - s.cam) * Math.min(1, dt * 4);
  for (const l of s.leaves) l.bounce = Math.max(0, l.bounce - dt * 1.6);
  grow(s, lv);

  // ----- mangues : au vol comme en se balançant -----
  if (s.mode !== 'carry') for (const m of s.mangoes) {
    if (Math.hypot(m.x - s.wx, m.y - s.y - 22) > 47) continue;
    const n = m.gold ? 2 : 1;
    rt.count = (rt.count ?? 0) + n;
    rt.score += 30 * n;
    s.cheer = 0.5;
    s.popups.push({ x: m.x - s.cam, y: m.y - 26, text: m.gold ? 'Mangue d’or : 2 !' : 'Miam !', color: m.gold ? '#fde047' : '#fed7aa', life: 0.8 });
    spawnParticles(s.particles, m.x - s.cam, m.y, 7, { color: m.gold ? '#fde047' : '#fb923c' });
    if (m.gold) fx.bonus();
    else fx.good();
    m.x = -1e6;
  }

  // ----- le toucan (à partir du niveau 2) : il rattrape une chute, puis se repose -----
  if (lv >= 2) {
    s.bird ??= { x: s.wx - 60, y: 150, rest: 0 };
    s.bird.rest = Math.max(0, s.bird.rest - dt);
    const to = s.carry?.bird ? { x: s.wx, y: s.y - 34 } : s.bird.rest > 0 ? { x: s.cam + 60, y: 96 } : { x: s.wx - 78, y: Math.max(120, s.y - 120) };
    const k = Math.min(1, dt * (s.carry?.bird ? 14 : 3));
    s.bird.x += (to.x - s.bird.x) * k;
    s.bird.y += (to.y - s.bird.y) * k;
  }

  // ----- le Singe Farceur (niveaux 4 et 6), à mi-chemin -----
  if (!s.boss && !s.bossDone && (lv === 4 || lv === 6) && rt.goal && (rt.count ?? 0) >= rt.goal / 2) {
    s.boss = { x: s.wx + 480, y: 120, hp: 3, maxHp: 3, vine: s.on + 1, mode: 'leap', t: 0.7, from: { x: s.wx + 480, y: 120 } };
    rt.banner = 'Le Singe Farceur ! Saute sur sa liane, chatouille-le.';
    fx.roar();
  }
  if (s.boss) stepBoss(rt, s.boss, dt, fx);
  for (const n of s.nuts) {
    n.x += n.vx * dt;
    n.y += n.vy * dt;
    n.rot += dt * 6;
    if (s.invuln <= 0 && s.mode !== 'carry' && Math.hypot(n.x - s.wx, n.y - s.y - 34) < 34) {
      hurt(rt, fx, 'Aïe, une noix de coco ! Monte ou descends sur la liane.');
      n.y = 9999;
    }
  }
  s.nuts = s.nuts.filter((n) => n.y < 700 && n.y > -60 && n.x > s.cam - 60);

  rt.metrics = [{ label: 'Lianes', value: String(Math.max(0, s.on)) }];
}

// ---------- pinceaux ----------
const INK = '#4a2c1a';
const paths = new Map<string, Path2D>();
function shape(ctx: Ctx, d: string, fill: string | CanvasGradient | null, w = 0, stroke = INK) {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(p); }
}
function oval(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient | null, w = 0, rot = 0, stroke = INK) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
}
/** Trait courbe cerné (pattes, queue, liane) : x0, y0, cx, cy, x1, y1. */
function tube(ctx: Ctx, p: number[], w: number, color: string, rim = 4.4, edge = INK) {
  ctx.lineCap = 'round';
  for (const [lw, c] of [[w + rim, edge], [w, color]] as const) {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.quadraticCurveTo(p[2], p[3], p[4], p[5]);
    ctx.lineWidth = lw;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
}
function frond(ctx: Ctx, x: number, y: number, len: number, rot: number, fill: string, w = 0, stroke = INK) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(len / 40, len / 40);
  shape(ctx, 'M0,0C8,-9 26,-10 40,0C26,8 8,8 0,0Z', fill, w, stroke);
  ctx.restore();
}
const canvases = new Map<string, HTMLCanvasElement>();
/** Plan de décor peint une seule fois, à l'échelle k. */
function once(key: string, w: number, h: number, k: number, paint: (ctx: Ctx) => void): HTMLCanvasElement {
  let c = canvases.get(key);
  if (!c) {
    canvases.set(key, (c = document.createElement('canvas')));
    c.width = w * k;
    c.height = h * k;
    const g = c.getContext('2d')!;
    g.scale(k, k);
    paint(g);
  }
  return c;
}

// ---------- décor ----------
interface Mood { sky: string[]; sun: string; sunY: number; far: string; mid: string; near: string; water: [string, string] }
const DAYS: Mood[] = [
  { sky: ['#ffd98a', '#ffb765', '#ff9468'], sun: '#fff6cf', sunY: 300, far: '#e59a63', mid: '#a96a55', near: '#5d5340', water: ['#ffb668', '#3f8f86'] },
  { sky: ['#ffcf86', '#ffa866', '#f9826b'], sun: '#fff2c2', sunY: 320, far: '#dd8a62', mid: '#9c5f58', near: '#554b42', water: ['#ffa765', '#3b8483'] },
  { sky: ['#ffc487', '#ff966b', '#ec6f73'], sun: '#ffecb3', sunY: 342, far: '#cf7869', mid: '#8b535e', near: '#4b4346', water: ['#ff9568', '#377783'] },
  { sky: ['#ffb38a', '#fb7f74', '#d0607f'], sun: '#ffe3a0', sunY: 362, far: '#b96574', mid: '#784a65', near: '#40394b', water: ['#fb8670', '#346a80'] },
  { sky: ['#f79d92', '#dc6a86', '#9d528f'], sun: '#ffd691', sunY: 384, far: '#96587f', mid: '#634569', near: '#36334d', water: ['#ea7a7e', '#335b7c'] },
  { sky: ['#5b4a9c', '#9a5aa4', '#ef7f8d'], sun: '#ffcb8a', sunY: 410, far: '#754c8b', mid: '#4b3a70', near: '#2a2a4c', water: ['#c66a93', '#2c4878'] },
];

function paintSky(ctx: Ctx, d: Mood, night: boolean) {
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  d.sky.forEach((c, i) => g.addColorStop(i / 2, c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 720, 640);
  if (night) for (let i = 0; i < 40; i++) oval(ctx, hash(i) * 720, hash(i + 50) * 240, 0.8 + hash(i + 7), 0.8 + hash(i + 7), 'rgba(255,250,225,0.8)');
  const h = ctx.createRadialGradient(330, d.sunY, 20, 330, d.sunY, 330);
  h.addColorStop(0, 'rgba(255,246,205,0.95)');
  h.addColorStop(0.3, 'rgba(255,226,150,0.45)');
  h.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = h;
  ctx.fillRect(0, 0, 720, 640);
  oval(ctx, 330, d.sunY, 74, 74, d.sun);
  for (const [x, y, w] of [[120, 150, 90], [560, 110, 120], [430, 210, 70], [250, 80, 60]]) {
    oval(ctx, x, y, w, 9, 'rgba(255,244,220,0.4)');
    oval(ctx, x + w * 0.3, y - 8, w * 0.55, 9, 'rgba(255,244,220,0.4)');
  }
}

/** Rangée d'arbres en ombre chinoise, qui se répète tous les 720. */
function paintTrees(ctx: Ctx, color: string, base: number, seed: number, big: number) {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.fillRect(0, base, 720, 640 - base);
  for (let i = 0; i < 9; i++) {
    const x0 = (i + hash(seed + i) * 0.7) * 80;
    const h = (90 + hash(seed + i + 20) * 120) * big;
    // chaque arbre est peint aussi de l'autre côté du raccord
    for (const x of [x0 - 720, x0, x0 + 720]) {
      if (hash(seed + i + 40) > 0.5) {
        ctx.lineWidth = 8 * big;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, base + 10); ctx.quadraticCurveTo(x + 22, base - h * 0.5, x + 10, base - h); ctx.stroke();
        for (let k = 0; k < 7; k++) frond(ctx, x + 10, base - h, 62 * big, -Math.PI + (k / 6) * Math.PI + (k < 3 ? -0.35 : k > 3 ? 0.35 : 0), color);
      } else {
        ctx.fillRect(x - 7 * big, base - h * 0.8, 14 * big, h);
        for (let k = 0; k < 5; k++) oval(ctx, x + (hash(k + i + seed) - 0.5) * 90 * big, base - h * 0.8 - hash(k * 3 + i) * 34 * big, 40 * big, 25 * big, color);
      }
    }
    oval(ctx, x0, base + 6, 60, 26 * big, color);
  }
  oval(ctx, 0, base + 6, 60, 26 * big, color);
  oval(ctx, 720, base + 6, 60, 26 * big, color);
}

/** Voûte de feuilles d'où pendent les lianes. */
function paintCanopy(ctx: Ctx) {
  for (const [row, [y, len, colors]] of ([[34, 66, ['#1f5a46', '#26694d']], [16, 60, ['#2f7d50', '#3a8f56']], [-2, 54, ['#4aa35c', '#61b866']]] as const).entries()) {
    for (let i = 0; i < 20; i++) {
      const x0 = (i + hash(i + row * 30) * 0.6) * 36;
      for (const x of [x0 - 720, x0, x0 + 720]) frond(ctx, x, y - 14, len * (0.8 + hash(i * 3 + row) * 0.5), Math.PI / 2 + (hash(i * 7 + row) - 0.5) * 1.5, colors[i % 2], row ? 2 : 0, '#173f33');
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = 70 + i * 144;
    for (let k = 0; k < 5; k++) oval(ctx, x + Math.cos(k * 1.256) * 7, 34 + Math.sin(k * 1.256) * 7, 5.5, 5.5, i % 2 ? '#ff7fa8' : '#ffd34e', 1.6);
    oval(ctx, x, 34, 4, 4, '#fff6d8', 1.2);
  }
}

/** Répète un plan en largeur ; seule la bande utile [y, y + h] est recopiée (petits téléphones). */
function tiled(ctx: Ctx, img: HTMLCanvasElement, scroll: number, y: number, h: number) {
  const x = -Math.floor(((scroll % 720) + 720) % 720);
  const k = img.width / 720;
  // un petit pixel de recouvrement cache le raccord
  for (const at of [x, x + 720]) if (at < 720) ctx.drawImage(img, 0, y * k, 720 * k, h * k, at, y, 720.5, h);
}

function drawRiver(ctx: Ctx, s: TigreState, d: Mood) {
  const g = ctx.createLinearGradient(0, 560, 0, 640);
  g.addColorStop(0, d.water[0]);
  g.addColorStop(0.35, d.water[1]);
  g.addColorStop(1, '#1d4a5c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  for (let x = 0; x <= 720; x += 24) ctx.lineTo(x, 566 + Math.sin((x + s.cam) * 0.03 + s.time * 1.6) * 3);
  ctx.lineTo(720, 640);
  ctx.fill();
  ctx.lineCap = 'round';
  for (let i = 0; i < 20; i++) {
    const x = ((((hash(i) * 800 - s.cam * (0.85 + (i % 4) * 0.08) + Math.sin(s.time + i) * 8) % 800) + 800) % 800) - 40;
    const y = 576 + hash(i + 30) * 58;
    ctx.strokeStyle = i % 3 ? 'rgba(255,240,205,0.5)' : 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12, y - 4, x + 26 + hash(i + 8) * 18, y); ctx.stroke();
  }
  // traînée du soleil
  for (let i = 0; i < 6; i++) oval(ctx, 330 + Math.sin(s.time * 2 + i * 1.7) * 6, 574 + i * 11, 44 - i * 4 + Math.sin(s.time * 3 + i) * 6, 2.6, 'rgba(255,246,205,0.55)');
}

function drawVine(ctx: Ctx, s: TigreState, v: Vine, next: boolean) {
  const x = v.x - s.cam;
  if (x < -240 || x > 960) return;
  if (v.gone > 0) {
    // le bout qui reste, puis une jeune liane repousse
    const k = clamp((v.gone - 4) / 1, 0.12, 1);
    tube(ctx, [x, 20, x, 40, x, TOP + v.len * k], 6, '#7ba84b', 4);
    return;
  }
  const held = s.mode === 'vine' && s.on === v.id;
  const worn = v.old ? clamp((v.hang - (CRACK - CRACK_WARN)) / CRACK_WARN, 0, 1) : 0;
  const shake = worn > 0 ? Math.sin(s.time * 55) * (1 + worn * 2.4) : 0;
  const p = point(v, v.len);
  // elle traîne un peu derrière son mouvement
  const bend = held ? 0 : clamp(-v.w * 26, -26, 26);
  const ex = p.x - s.cam + shake;
  const mx = (x + ex) / 2 + bend;
  const my = (TOP + p.y) / 2;
  if (next) {
    ctx.globalAlpha = 0.35 + Math.sin(s.time * 6) * 0.12;
    tube(ctx, [x, TOP + 60, mx, my, ex, p.y], 20, '#fff3b0', 0);
    ctx.globalAlpha = 1;
  }
  tube(ctx, [x, 14, mx, my, ex, p.y], v.old ? 6.4 : 8, v.old ? '#c99a55' : '#7fb34a', 4.4, v.old ? '#5e3a1c' : '#2f5426');
  tube(ctx, [x - 1.6, 14, mx - 1.6, my, ex - 1.6, p.y], 2, v.old ? '#e9c98c' : '#b9dc78', 0);
  for (let i = 1; i <= 5; i++) {
    const q = point(v, (v.len * i) / 5.3);
    const sd = i % 2 ? 1 : -1;
    const w = bend * (1 - Math.abs(i / 2.65 - 1));
    if (v.old) {
      // fibres qui dépassent : on la reconnaît de loin
      ctx.strokeStyle = '#5e3a1c';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(q.x - s.cam + w - 5, q.y - 4); ctx.lineTo(q.x - s.cam + w + 5, q.y + 2);
      ctx.moveTo(q.x - s.cam + w + sd * 4, q.y); ctx.lineTo(q.x - s.cam + w + sd * 13, q.y - 7);
      ctx.stroke();
    } else frond(ctx, q.x - s.cam + w + sd * 3, q.y, 24, (sd > 0 ? 0.5 : Math.PI - 0.5) + Math.sin(s.time * 2 + i) * 0.1, '#5da046', 1.8, '#2f5426');
  }
  if (worn > 0) {
    const y = TOP + 70;
    const q = point(v, 70);
    ctx.save();
    ctx.translate(q.x - s.cam, y);
    ctx.scale(1 + Math.sin(s.time * 14) * 0.1, 1 + Math.sin(s.time * 14) * 0.1);
    shape(ctx, 'M0,-22L22,16Q22,20 16,20H-16Q-22,20 -22,16Z', '#ffcf3f', 3);
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.roundRect(-3, -8, 6, 15, 3); ctx.fill();
    oval(ctx, 0, 13, 3.2, 3.2, INK);
    ctx.restore();
  }
}

function drawLeafPad(ctx: Ctx, s: TigreState, l: Leaf) {
  const x = l.x - s.cam;
  if (x < -120 || x > 840) return;
  const dip = Math.sin(l.bounce * 14) * l.bounce * 14;
  tube(ctx, [x, 610, x - 10, 560, x, LEAF_Y + 10 + dip], 9, '#4d8f3f', 4.4, '#23492a');
  ctx.save();
  ctx.translate(x, LEAF_Y + dip);
  ctx.scale(1, 1 - l.bounce * 0.15);
  shape(ctx, 'M-74,-8C-60,14 -30,24 0,24C30,24 60,14 74,-8C60,-16 30,-4 0,-4C-30,-4 -60,-16 -74,-8Z', '#4fa84c', 3.2, '#23492a');
  shape(ctx, 'M-74,-8C-56,-22 -28,-24 0,-22C28,-24 56,-22 74,-8C58,4 30,8 0,8C-30,8 -58,4 -74,-8Z', '#8fd85f', 3.2, '#23492a');
  shape(ctx, 'M-60,-8Q0,-2 60,-8M-34,-17L-22,-6M34,-17L22,-6M-8,-19L-4,-4M10,-19L6,-4', null, 2.2, '#5aa945');
  ctx.restore();
  // chevrons : ici, on rebondit
  for (let i = 0; i < 2; i++) {
    const k = (s.time * 0.9 + i * 0.5) % 1;
    ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9;
    ctx.save();
    ctx.translate(x, LEAF_Y - 34 - k * 44);
    shape(ctx, 'M-15,7L0,-7L15,7', null, 7, '#2f5426');
    shape(ctx, 'M-15,7L0,-7L15,7', null, 4, '#fdf6b2');
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawMango(ctx: Ctx, x: number, y: number, gold: boolean, time: number) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 3 + x * 0.02) * 3);
  oval(ctx, 0, 0, 25, 25, gold ? 'rgba(255,240,140,0.5)' : 'rgba(255,248,215,0.4)');
  ctx.rotate(0.25 + Math.sin(time * 2.4 + x * 0.01) * 0.12);
  shape(ctx, 'M-2,-14C10,-17 18,-6 15,5C12,16 0,19 -9,14C-18,8 -17,-3 -11,-9C-8,-12 -5,-13 -2,-14Z', gold ? '#ffd52e' : '#ffa42b', 2.8);
  shape(ctx, 'M13,-6C16,2 13,12 3,15C-3,17 -9,14 -11,11C0,12 11,6 13,-6Z', gold ? '#f5a60f' : '#f2603c');
  oval(ctx, -6, -4, 3, 5, 'rgba(255,255,255,0.65)', 0, 0.5);
  frond(ctx, 0, -14, 20, -0.5, '#6cbd45', 2);
  ctx.restore();
  if (gold) for (let i = 0; i < 3; i++) {
    const a = time * 2 + (i * TAU) / 3;
    oval(ctx, x + Math.cos(a) * 27, y + Math.sin(a) * 27, 2.4, 2.4, '#fffbe0');
  }
}

// ---------- personnages ----------
const HEAD = 'M45.2,31C45,20.8 53.2,14.8 64.4,14.8C75.6,14.8 83.4,20.6 83.2,30.4L86.4,36.4L82.6,37L82.8,41.6L78.4,41.2C75.2,45.4 70.4,47.4 65,47.4C59,47.4 53.4,45.6 50,42L45,43L46,38L41.4,37.4Z';
const MASK = 'M41.4,37.4L47.6,33.4C50.8,34.8 52.6,37.4 55.6,37.4C58.6,37.2 60.4,33 66.2,33C72,33 73.4,36.8 75.6,37C78.2,37.2 79.8,34.4 83.4,32.4L86.4,36.4L82.6,37L82.8,41.6L78.4,41.2C75.2,45.4 70.4,47.4 65,47.4C59,47.4 53.4,45.6 50,42L45,43L46,38Z';
const MARKS = 'M46,25.4L52.4,26.4L45.4,28.6ZM45.6,31.2L50.4,31.2L44.4,34ZM83,24.8L77.8,26L83.4,28ZM83.2,30.6L79.6,30.8L84.6,33.2ZM47,40.6L52,38.6L49.4,41.8ZM81.6,40L77.8,38.4L79.4,41.2Z';
const WANG = 'M65.6,15.8V25.4M61,18.2Q65.6,20.4 70.2,18M61.8,22Q65.6,23.8 69.4,21.8';
const NOSE = 'M62.6,34.8C62.6,33.2 70,33.2 70,34.8C70,36.6 67.4,38.4 66.3,38.4C65.2,38.4 62.6,36.6 62.6,34.8Z';
const COAT = '#f39a34';
const STRIPE = '#3b2a22';
const CREAM = '#fff6e4';
type Face = 'open' | 'happy' | 'ouch';

/** Tête du compagnon (js/ui/species/tiger.js), dans son repère (centre vers 64, 31). */
function tigerHead(ctx: Ctx, mood: Face, time: number) {
  for (const [x, y, r] of [[50, 17, 6.4], [78.8, 16.4, 6]]) { oval(ctx, x, y, r, r, STRIPE, 2.3); oval(ctx, x + (x < 60 ? 1.4 : -1.2), y + 1.4, r * 0.58, r * 0.58, '#fff0dc'); }
  shape(ctx, HEAD, COAT);
  shape(ctx, MASK, CREAM);
  oval(ctx, 56.4, 25.2, 4, 2.2, CREAM, 0, -0.24);
  oval(ctx, 74.8, 24.8, 3.5, 2, CREAM, 0, 0.24);
  shape(ctx, WANG, null, 2, STRIPE);
  shape(ctx, MARKS, STRIPE);
  shape(ctx, HEAD, null, 2.3);
  oval(ctx, 52.6, 37, 2.6, 1.6, 'rgba(255,143,160,0.65)');
  oval(ctx, 79, 36.4, 2, 1.3, 'rgba(255,143,160,0.65)');
  for (const [x, y] of [[57.2, 30.8], [74.6, 30.4]]) {
    if (mood === 'open' && time % 3.6 > 0.13) {
      oval(ctx, x, y, 3.3, 4.1, '#2b1810');
      oval(ctx, x + 1.1, y - 1.5, 1.4, 1.5, '#fff');
      oval(ctx, x - 1.1, y + 1.6, 0.7, 0.7, '#fff');
    } else {
      ctx.beginPath();
      if (mood === 'ouch') { ctx.moveTo(x - 2.7, y - 2); ctx.lineTo(x + 2.7, y + 2); ctx.moveTo(x + 2.7, y - 2); ctx.lineTo(x - 2.7, y + 2); }
      else { ctx.moveTo(x - 3.1, y + 1.4); ctx.quadraticCurveTo(x, y - 3.6, x + 3.1, y + 1.4); }
      ctx.strokeStyle = '#2b1810';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
  if (mood === 'happy') shape(ctx, 'M61.6,40Q66.3,47 71,40Q66.3,41.6 61.6,40Z', '#8c3b30', 1.5);
  else if (mood === 'ouch') oval(ctx, 66.3, 42.4, 2.6, 2.2, '#8c3b30', 1.4);
  else shape(ctx, 'M62.6,40.2Q64.6,43 66.3,40.4Q68.2,43 70.2,40.2', null, 1.7);
  shape(ctx, NOSE, '#e07a7a', 1.1);
}

/** Tigre pendu par les pattes avant (point tenu en x, y) ; lean = angle du corps, air = en plein vol. */
function drawTiger(ctx: Ctx, x: number, y: number, o: { lean: number; air: boolean; climb: number; mood: Face; time: number }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(o.lean);
  const sway = Math.sin(o.time * 5) * 5;
  const c = Math.sin(o.climb) * 5;
  // queue annelée
  const tail = [-10, 70, -34, 78 + sway, -36, 50 + sway];
  tube(ctx, tail, 8, COAT);
  ctx.save();
  ctx.setLineDash([4, 7]);
  ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(tail[0], tail[1]); ctx.quadraticCurveTo(tail[2], tail[3], tail[4], tail[5]);
  ctx.lineWidth = 8; ctx.strokeStyle = STRIPE; ctx.stroke();
  ctx.restore();
  oval(ctx, tail[4], tail[5], 4.6, 6, STRIPE);
  // patte et bras du fond
  tube(ctx, o.air ? [-2, 72, -8, 88, -18, 94] : [-3, 70, 12, 84, 3, 90 - c], 11, '#d17d25');
  tube(ctx, [6, 40, 14, 20, o.air ? 9 : 2, 12 + c], 10, '#d17d25');
  // corps
  shape(ctx, 'M-15,38C-20,50 -21,68 -11,77C-3,83 8,82 13,74C19,64 18,48 13,37C6,29 -9,29 -15,38Z', COAT);
  shape(ctx, 'M10,36C2,46 2,66 8,79C12,77 17,70 17.4,58C17.6,48 16,42 13,37Z', CREAM);
  shape(ctx, 'M-18.4,47L-5,50L-19,53ZM-19.4,58L-4,61L-18.6,64ZM-16.6,69L-3,70L-12.4,75Z', STRIPE);
  shape(ctx, 'M-15,38C-20,50 -21,68 -11,77C-3,83 8,82 13,74C19,64 18,48 13,37C6,29 -9,29 -15,38Z', null, 2.8);
  // patte et bras de devant
  tube(ctx, o.air ? [4, 74, 2, 92, -7, 100] : [6, 72, 21, 82, 4, 96 + c], 12, COAT);
  oval(ctx, o.air ? -8 : 4, o.air ? 101 : 96 + c, 7.4, 6, CREAM, 2.4);
  // tête, toujours à peu près droite
  ctx.save();
  ctx.translate(6, 30);
  ctx.rotate(-o.lean * 0.75);
  ctx.scale(1.12, 1.12);
  ctx.translate(-64, -33);
  tigerHead(ctx, o.mood, o.time);
  ctx.restore();
  tube(ctx, [-10, 42, -20, 18, o.air ? 1 : 0, -c], 11, COAT);
  oval(ctx, o.air ? 1 : 0, -c - 1, 7.2, 7, CREAM, 2.4);
  shape(ctx, 'M-19,30L-10,30M-17,22L-8,24', null, 3, STRIPE);
  ctx.restore();
}

function drawToucan(ctx: Ctx, x: number, y: number, time: number, sleepy: boolean) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 4) * 3);
  ctx.scale(1.15, 1.15);
  shape(ctx, 'M-14,4L-32,12L-27,17L-10,12Z', '#23263a', 2.2);
  shape(ctx, 'M-17,2C-16,-10 -4,-16 6,-14C16,-12 18,2 10,10C2,17 -14,15 -17,2Z', '#2f3450', 2.4);
  shape(ctx, 'M4,-10C14,-8 14,6 6,8C0,6 -1,-6 4,-10Z', '#fff3c4');
  oval(ctx, 8, -14, 10, 9.6, '#2f3450', 2.4);
  oval(ctx, 11, -13, 6.4, 6, '#fff3c4');
  shape(ctx, 'M15,-19C28,-25 41,-18 41,-6C35,-10 26,-9 16,-9Z', '#ff9d2e', 2.4);
  shape(ctx, 'M34,-19C40,-15 41,-11 41,-6C38,-8 35,-9 32,-9.4Z', '#e2495c');
  if (sleepy) shape(ctx, 'M7,-14Q10,-11 13,-14', null, 2);
  else { oval(ctx, 10, -15, 3.4, 3.8, '#2b1810', 1.4, 0, '#43b7e8'); oval(ctx, 11, -16.4, 1.2, 1.2, '#fff'); }
  ctx.translate(-5, -4);
  ctx.rotate(Math.sin(time * 13) * 0.7 - 0.2);
  shape(ctx, 'M4,-2C-2,-22 -20,-28 -28,-20C-26,-8 -14,4 2,6Z', '#444b70', 2.4);
  ctx.restore();
}

function drawMonkey(ctx: Ctx, x: number, y: number, b: Boss, time: number) {
  const aiming = b.mode === 'aim';
  const fur = '#8a5a86';
  const dark = '#6a4068';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(-1.35, 1.35);
  tube(ctx, [6, 26, 36, 30, 28, 4 + Math.sin(time * 4) * 5], 4.4, dark, 4);
  for (const sd of [-1, 1]) tube(ctx, [sd * 7, 22, sd * 17, 30, sd * 3, 36], 6.4, dark, 4);
  oval(ctx, 0, 13, 15, 16, fur, 2.4);
  oval(ctx, 1, 16, 9, 10, '#f3d7b6');
  tube(ctx, [-10, 6, -20, -8, -2, -26], 6, dark, 4);
  if (aiming) {
    tube(ctx, [11, 6, 26, -2, 24, -22], 6, dark, 4);
    drawNut(ctx, 24, -30, time * 3, 0.8);
  } else tube(ctx, [11, 6, 24, 10, 18 + Math.sin(time * 6) * 3, 20], 6, dark, 4);
  for (const sd of [-1, 1]) { oval(ctx, sd * 18, -12, 6.4, 7, '#f0a58c', 2.2); oval(ctx, sd * 18, -12, 3, 3.6, '#d97f6c'); }
  shape(ctx, 'M-18,-10C-19,-24 -10,-30 0,-30C10,-30 19,-24 18,-10C17,0 9,5 0,5C-9,5 -17,0 -18,-10Z', fur, 2.4);
  shape(ctx, 'M-13,-10C-15,-20 -5,-22 0,-16C5,-22 15,-20 13,-10C12,-1 7,2 0,2C-7,2 -12,-1 -13,-10Z', '#f3c3a2');
  for (const sd of [-1, 1]) {
    if (b.mode === 'leap') shape(ctx, sd < 0 ? 'M-9,-11Q-5.6,-16 -2.4,-11' : 'M9,-11Q5.6,-16 2.4,-11', null, 2);
    else { oval(ctx, sd * 5.6, -11.6, 3.2, 3.9, '#fff', 1.4); oval(ctx, sd * 5.6 + 0.8, -11, 1.8, 2.3, '#2b1810'); }
  }
  oval(ctx, 0, -6.4, 2, 1.3, '#8c3b30');
  shape(ctx, 'M-6.4,-3.6Q0,4 6.4,-3.6Q0,-1.6 -6.4,-3.6Z', '#fff', 1.4);
  // banane en guise de chapeau
  shape(ctx, 'M-14,-28C-8,-40 10,-42 17,-31C8,-34 -4,-32 -14,-28Z', '#ffd93b', 2.2);
  ctx.restore();
}

function drawNut(ctx: Ctx, x: number, y: number, rot: number, k = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k, k);
  oval(ctx, 0, 0, 15, 14, '#8f5b34', 2.8);
  shape(ctx, 'M-9,-6Q-2,-11 6,-9M-10,3Q-6,9 2,9', null, 2, '#c08a58');
  for (const [a, b] of [[5, -2], [10, 2], [5, 5]]) oval(ctx, a, b, 1.8, 1.8, '#3f2413');
  ctx.restore();
}

function draw(ctx: Ctx, rt: Rt) {
  const s = rt.state;
  const lv = clamp(rt.level, 1, 6);
  const d = DAYS[Math.round(lv) - 1];
  ctx.drawImage(once(`ciel${lv}`, 720, 640, 1, (g) => paintSky(g, d, lv === 6)), 0, 0, 720, 640);
  tiled(ctx, once(`loin${lv}`, 720, 640, 1, (g) => paintTrees(g, d.far, 470, 3, 0.8)), s.cam * 0.12, 230, 330);
  // brume dorée entre les plans
  ctx.fillStyle = 'rgba(255,220,160,0.14)';
  ctx.fillRect(0, 380, 720, 190);
  tiled(ctx, once(`moyen${lv}`, 720, 640, 1, (g) => paintTrees(g, d.mid, 520, 60, 1.05)), s.cam * 0.3, 220, 350);
  ctx.save();
  ctx.globalAlpha = 0.12 + Math.sin(s.time * 0.5) * 0.03;
  ctx.fillStyle = '#fff3c4';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(330, d.sunY); ctx.lineTo(-80 + i * 330, 660); ctx.lineTo(40 + i * 330, 660);
    ctx.fill();
  }
  ctx.restore();
  tiled(ctx, once(`pres${lv}`, 720, 640, 1, (g) => paintTrees(g, d.near, 556, 120, 0.5)), s.cam * 0.6, 420, 150);
  drawRiver(ctx, s, d);

  for (const l of s.leaves) drawLeafPad(ctx, s, l);
  const next = lv <= 2 && s.mode === 'vine' ? s.on + 1 : -1;
  for (const v of s.vines) drawVine(ctx, s, v, v.id === next);
  tiled(ctx, once('voute', 720, 130, 1.5, paintCanopy), s.cam, 0, 130);

  // trajectoire du saut : entière aux niveaux 1 et 2, courte au niveau 3 ; verte quand le saut est bon
  if (lv <= 3 && s.mode === 'vine') {
    const a = aim(s, lv);
    const good = a.vine !== null ? a.vine > s.on : a.leaf;
    // rien à montrer quand il repart en arrière
    if (good || (vineAt(s, s.on)?.w ?? 0) > 0) for (const [i, p] of a.dots.slice(0, lv === 3 ? 5 : 20).entries()) oval(ctx, p.x - s.cam, p.y, 6.4 - i * 0.18, 6.4 - i * 0.18, good ? '#8df05a' : 'rgba(255,255,255,0.75)', good ? 2.2 : 1.2, 0, good ? '#235c1d' : 'rgba(74,44,26,0.5)');
  }
  for (const m of s.mangoes) if (m.x - s.cam > -40 && m.x - s.cam < 760) drawMango(ctx, m.x - s.cam, m.y, m.gold, s.time);
  const b = s.boss;
  if (b) {
    if (b.mode === 'aim') {
      ctx.save();
      ctx.setLineDash([4, 11]);
      ctx.lineCap = 'round';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ff5a5a';
      ctx.beginPath(); ctx.moveTo(b.x - s.cam, b.y); ctx.lineTo(s.wx - s.cam, s.y + 30); ctx.stroke();
      ctx.restore();
    }
    drawMonkey(ctx, b.x - s.cam, b.y, b, s.time);
  }

  const x = s.wx - s.cam;
  if (s.invuln <= 0 || s.mode === 'carry' || Math.floor(s.time * 10) % 2 === 0) {
    const v = vineAt(s, s.on);
    const air = s.mode === 'air';
    const lean = air ? clamp(0.55 + s.vx / 900 - s.vy / 2600, 0.3, 1.25) : s.mode === 'vine' && v ? -v.a + clamp(v.w * 0.16, -0.3, 0.3) : 0;
    drawTiger(ctx, x, s.y, { lean, air, climb: s.r * 0.12, mood: s.invuln > 1 ? 'ouch' : s.cheer > 0 || air ? 'happy' : 'open', time: s.time });
  }
  if (s.mode === 'vine' && s.ready > 0) drawCompanionTag(ctx, x + 6, s.y - 26, 'Prêt à sauter…', '#d9f99d');
  if (s.carry && !s.carry.bird) {
    oval(ctx, x, s.y + 44, 66, 66, 'rgba(210,240,255,0.28)', 3, 0, 'rgba(255,255,255,0.9)');
    oval(ctx, x - 26, s.y + 12, 9, 15, 'rgba(255,255,255,0.75)', 0, 0.7);
  }
  if (s.bird) {
    drawToucan(ctx, s.bird.x - s.cam, s.bird.y, s.time, s.bird.rest > 0 && !s.carry);
    drawCompanionTag(ctx, s.bird.x - s.cam, s.bird.y + 32, s.bird.rest > 0 && !s.carry ? 'Il se repose' : 'Toucan', '#fde68a');
  }
  for (const n of s.nuts) drawNut(ctx, n.x - s.cam, n.y, n.rot);

  // feuilles (et lucioles, le soir) ; une rafale s'annonce par leur course
  const rush = s.gust ? s.gust.dir * (s.gust.t < GUST_WARN ? 260 : 460) * s.gust.t : 0;
  for (let i = 0; i < (s.gust ? 26 : 10); i++) {
    const px = (((hash(i + 60) * 780 + Math.sin(s.time * 0.9 + i) * 24 - s.cam * 0.9 + rush * (0.7 + hash(i + 5))) % 780) + 780) % 780 - 30;
    const py = (hash(i + 20) * 640 + s.time * (20 + hash(i) * 26)) % 640;
    frond(ctx, px, py, 15, s.time * (1 + hash(i)) + i, i % 3 ? 'rgba(150,205,90,0.9)' : 'rgba(255,190,90,0.9)');
  }
  if (lv >= 5) for (let i = 0; i < 12; i++) {
    const px = (((hash(i + 300) * 760 + Math.sin(s.time * 0.7 + i * 2) * 40 - s.cam * 0.7) % 760) + 760) % 760 - 20;
    const py = 200 + hash(i + 330) * 340 + Math.cos(s.time * 0.9 + i) * 24;
    const k = 0.5 + Math.sin(s.time * 3 + i * 1.7) * 0.5;
    oval(ctx, px, py, 9, 9, `rgba(255,240,130,${0.22 * k})`);
    oval(ctx, px, py, 2.6, 2.6, `rgba(255,250,190,${0.3 + 0.7 * k})`);
  }
  drawParticles(ctx, s.particles);
  drawFloatingPopups(ctx, s.popups);
  if (b) drawBossHealthBar(ctx, 'Singe Farceur', b.hp, b.maxHp, '#f59e0b');
}

const engine: ArcadeGameEngine<TigreState> = {
  id: 'tigre',
  controlScheme: 'dpad-action',
  actionLabel: 'Sauter',
  stickLabel: 'Élan',
  backdropColors: ['#ffb765', '#1d4a5c'],
  instructions: 'Balance-toi, puis saute quand tu pars vers l’avant pour attraper les mangues et la liane suivante.',
  createInitial: () => ({
    state: {
      time: 0, laid: 0, mode: 'vine', wx: 0, y: 300, vx: 0, vy: 0, on: 0, r: 262, free: 0, slideX: 0, slideY: 0, ready: 0, carry: null,
      cam: -LEFT, vines: [], nextId: 0, mangoes: [], leaves: [], bird: null, gust: null, gustT: 5, wind: 0,
      boss: null, bossDone: false, nuts: [], invuln: 0, cheer: 0, popups: [], particles: [],
    },
    score: 0, lives: 5, maxLives: 5, level: 1, count: 0, status: 'playing', statusText: '',
    banner: null, metrics: [{ label: 'Lianes', value: '0' }],
  }),
  step,
  draw,
};

export const tigre: AnimalGame = {
  meta: {
    id: 'tigre',
    animalName: 'Tigre',
    title: 'De Liane en Liane',
    genre: 'Voltige dans la jungle',
    category: 'action',
    tagline: 'Balance-toi au soleil couchant, lâche au bon moment et croque les mangues en plein vol.',
    controlsHint: 'Flèches Élan & Grimper · Espace Sauter',
    accentColor: '#fdba74',
    cardBg: '#4a2417',
    badgeText: 'Voltige',
  },
  engine,
  levels: {
    hints: [
      'Appuie sur Sauter quand les points sont verts !',
      'Des feuilles-trampolines, et un toucan qui te rattrape.',
      'Les vieilles lianes craquent : ne t’attarde pas !',
      'Le Singe Farceur arrive : saute sur sa liane !',
      'Le vent souffle : avec toi, ou contre toi.',
      'La nuit tombe : tout à la fois, avec le Singe Farceur.',
    ],
    goal: counted('🥭', 30, 2),
  },
  framing: { see: [500, 520], focus: (_x, y) => [0, y * 0.5 + 160] },
  stars: { oneStar: 500, twoStars: 1000, threeStars: 1700 },
  music: {
    tempoMs: 250,
    melody: [392, 0, 493.88, 587.33, 0, 493.88, 659.25, 0, 587.33, 0, 493.88, 440, 0, 392, 440, 0],
    harmony: [293.66, 0, 0, 392, 0, 0, 392, 0, 349.23, 0, 0, 329.63, 0, 0, 293.66, 0],
    bass: [196, 0, 0, 196, 0, 0, 164.81, 0, 174.61, 0, 0, 220, 0, 0, 146.83, 0],
    wave: 'triangle',
  },
  cry: [
    { f: 150, to: 210, dur: 0.16, gain: 0.1, type: 'sawtooth' },
    { f: 210, to: 80, dur: 0.42, at: 0.15, gain: 0.11, type: 'sawtooth' },
    { f: 480, dur: 0.4, at: 0.12, gain: 0.05, noise: true },
  ],
  icon: (
    <g transform="translate(-37.4 -5.6) scale(0.96)" strokeLinejoin="round" strokeLinecap="round">
      <g fill={STRIPE} stroke={INK} strokeWidth="2">
        <circle cx="50" cy="17" r="6.4" />
        <circle cx="78.8" cy="16.4" r="6" />
      </g>
      <path d={HEAD} fill={COAT} />
      <path d={MASK} fill={CREAM} />
      <path d={MARKS} fill={STRIPE} />
      <path d={WANG} fill="none" stroke={STRIPE} strokeWidth="2" />
      <path d={HEAD} fill="none" stroke={INK} strokeWidth="2" />
      <ellipse cx="57.2" cy="30.8" rx="3.3" ry="4.1" fill="#2b1810" />
      <ellipse cx="74.6" cy="30.4" rx="3.1" ry="3.9" fill="#2b1810" />
      <circle cx="58.3" cy="29.2" r="1.4" fill="#fff" />
      <circle cx="75.6" cy="28.9" r="1.3" fill="#fff" />
      <path d={NOSE} fill="#e07a7a" stroke={INK} strokeWidth="1" />
      <path d="M62.6,40.4Q64.6,43.2 66.3,40.6Q68.2,43.2 70.2,40.4" fill="none" stroke={INK} strokeWidth="1.7" />
    </g>
  ),
};
