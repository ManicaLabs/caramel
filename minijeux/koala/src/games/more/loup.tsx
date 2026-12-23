// La Meute sous la Lune : le loup retrouve ses louveteaux dans la neige ; ils le suivent à la queue leu leu jusqu'à la tanière.
import {
  drawBossHealthBar, drawFloatingPopups, drawParticles, spawnParticles, stepFloatingPopups, stepParticles,
  type AnimParticle, type FloatingPopup,
} from '../bonusVisuals';
import { drawCompanionTag } from '../levelElements';
import type { ArcadeGameEngine } from '../types';
import { counted, type AnimalGame, type ArcadeInput, type ArcadeRuntime, type AudioFxBridge } from './kit';

type Ctx = CanvasRenderingContext2D;
interface Pt { x: number; y: number }
const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const hash = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// ---------- règles ----------
export const DEN: Pt = { x: 360, y: 176 };
const TREES: Pt[] = [
  [88, 200], [212, 168], [508, 164], [646, 214], [168, 322], [262, 436], [70, 462], [196, 556], [408, 566], [610, 566], [462, 296],
].map(([x, y]) => ({ x, y }));
/** Cachettes : buissons et souches enneigés. */
const SPOTS: Pt[] = [
  [138, 238], [262, 262], [54, 340], [584, 244], [664, 330], [118, 404], [330, 512], [128, 528], [508, 588], [668, 494], [372, 418], [430, 232], [258, 548],
].map(([x, y]) => ({ x, y }));
const POND = { x: 540, y: 420, rx: 104, ry: 68 };
export const HOLE = { x: 556, y: 424, r: 21 };
const SPEED = 165;
const HOWL_REACH = 330;
const HOWL_WAIT = 3.2;
const FALL_R = 46;
const PACK = 40;

const warnOf = (level: number) => 1.55 - level * 0.07;
const packOf = (level: number) => (level < 3 ? 3 : 4);

type CubMode = 'hide' | 'out' | 'line' | 'flee' | 'escort' | 'home';
interface Cub extends Pt { mode: CubMode; spot: number; seen: number; called: number; tint: number; dir: number; walk: number }
interface Fall extends Pt { t: number; warn: number }
interface Owl extends Pt { tx: number; ty: number; t: number; warn: number; vx: number; vy: number; gone: boolean }
interface Boss extends Pt { hp: number; maxHp: number; mode: 'aim' | 'dive' | 'tired' | 'flee'; t: number; tx: number; ty: number }
export interface LoupState {
  time: number; x: number; y: number; vx: number; vy: number; dir: number; walk: number; invuln: number; buried: number;
  laid: number; cubs: Cub[]; trail: Pt[];
  howl: number; wave: { x: number; y: number; r: number } | null; clear: number;
  falls: Fall[]; fallT: number;
  owl: Owl | null; owlT: number;
  mum: { x: number; y: number; dir: number; walk: number; t: number; cub: Cub | null } | null;
  boss: Boss | null; bossDone: boolean;
  popups: FloatingPopup[]; particles: AnimParticle[];
}
type Rt = ArcadeRuntime<LoupState>;

const HOWL = [
  { f: 290, to: 520, dur: 0.3, gain: 0.1, type: 'triangle' as const }, { f: 520, to: 500, dur: 0.45, at: 0.28, gain: 0.1, type: 'triangle' as const },
  { f: 500, to: 320, dur: 0.36, at: 0.7, gain: 0.08, type: 'triangle' as const },
];
const YIP = [{ f: 760, to: 980, dur: 0.14, at: 0.55, gain: 0.05, type: 'triangle' as const }, { f: 820, to: 1100, dur: 0.18, at: 0.8, gain: 0.05, type: 'triangle' as const }];
const HOOT = [{ f: 330, to: 300, dur: 0.18, gain: 0.09 }, { f: 330, to: 280, dur: 0.34, at: 0.26, gain: 0.09 }];
const FLUMP = [{ f: 260, dur: 0.22, gain: 0.14, noise: true }, { f: 120, to: 60, dur: 0.24, gain: 0.1 }];

const onIce = (s: LoupState, level: number) => level >= 3 && ((s.x - POND.x) / POND.rx) ** 2 + ((s.y - POND.y) / POND.ry) ** 2 < 1;
export const line = (s: LoupState) => s.cubs.filter((c) => c.mode === 'line');
/** Au niveau 1, les louveteaux se montrent ; ensuite, il faut hurler ou passer tout près. */
export const visible = (s: LoupState, c: Cub, level: number) => c.mode === 'out' || (c.mode === 'hide' && (level === 1 || c.seen > 0));

const freeSpots = (s: LoupState, from: Pt, min: number) =>
  SPOTS.map((_, i) => i).filter((i) => !s.cubs.some((c) => c.spot === i) && dist(SPOTS[i], from) > min);

function addCub(s: LoupState) {
  const free = freeSpots(s, s, 150);
  const spot = free[Math.floor(Math.random() * free.length)];
  if (spot === undefined) return;
  s.cubs.push({ ...SPOTS[spot], mode: 'hide', spot, seen: 0, called: 0, tint: Math.floor(Math.random() * 4), dir: 1, walk: 0 });
}

/** Effrayé, il court se cacher un peu plus loin : jamais perdu. */
function scare(s: LoupState, c: Cub) {
  const free = freeSpots(s, c, 90).sort((a, b) => dist(SPOTS[a], c) - dist(SPOTS[b], c));
  if (free.length === 0) return;
  c.spot = free[Math.floor(Math.random() * Math.min(3, free.length))];
  c.mode = 'flee';
  c.seen = 0;
  s.popups.push({ x: c.x, y: c.y - 34, text: 'Ouh, j’ai peur !', color: '#bfdbfe', life: 1 });
}

function hurt(rt: Rt, fx: AudioFxBridge, why: string) {
  const s = rt.state;
  rt.lives -= 1;
  s.invuln = 2.2;
  rt.banner = why;
  fx.hit();
  if (rt.lives <= 0) {
    rt.status = 'gameover';
    rt.statusText = 'Le loup rentre se réchauffer. On recommence ?';
  }
}

/** Marche vers un point ; rend true à l'arrivée. */
function walkTo(p: Pt & { dir: number; walk: number }, to: Pt, speed: number, dt: number, stop = 2): boolean {
  const d = dist(p, to);
  if (d <= stop) return true;
  const go = Math.min(d, speed * dt);
  p.x += ((to.x - p.x) / d) * go;
  p.y += ((to.y - p.y) / d) * go;
  p.walk += go * 0.16;
  if (Math.abs(to.x - p.x) > 3) p.dir = Math.sign(to.x - p.x);
  return false;
}

function howl(rt: Rt, fx: AudioFxBridge) {
  const s = rt.state;
  s.howl = HOWL_WAIT;
  s.wave = { x: s.x, y: s.y - 30, r: 30 };
  s.clear = 4.5;
  fx.play(HOWL);
  let answers = 0;
  for (const c of s.cubs) {
    if ((c.mode !== 'hide' && c.mode !== 'out') || dist(c, s) > HOWL_REACH) continue;
    c.seen = 9;
    c.called = 2.6;
    answers += 1;
    s.popups.push({ x: c.x, y: c.y - 40, text: 'Aouh !', color: '#fef9c3', life: 1.3 });
  }
  if (answers) fx.play(YIP);
  else if (s.cubs.some((c) => c.mode === 'hide')) rt.banner = 'Pas de réponse ici : va hurler plus loin.';
  if (s.owl && !s.owl.gone) {
    s.owl.gone = true;
    rt.score += 50;
    s.popups.push({ x: s.owl.x, y: s.owl.y, text: 'Ouste !', color: '#fde047', life: 1 });
  }
  const b = s.boss;
  if (b && b.mode === 'tired' && dist(b, s) < 250) {
    b.hp -= 1;
    rt.score += 100;
    spawnParticles(s.particles, b.x, b.y - 20, 14, { color: '#d6b48a', kind: 'feather' });
    fx.bossHit?.();
    if (b.hp <= 0) {
      s.boss = null;
      s.bossDone = true;
      rt.score += 300;
      rt.banner = 'Le Grand-Duc s’en va : les louveteaux sont tranquilles !';
      fx.bonus();
    } else {
      b.mode = 'flee';
      b.t = 1.1;
      s.popups.push({ x: b.x, y: b.y - 60, text: 'Ouille, mes oreilles !', color: '#fbcfe8', life: 1.1 });
    }
  }
}

function stepBoss(rt: Rt, b: Boss, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  b.t -= dt;
  if (b.mode === 'aim') {
    // il plane au-dessus du loup ; la cible se fige 0,8 s avant qu'il plonge
    if (b.t > 0.8) { b.tx = s.x; b.ty = s.y; }
    b.x += (b.tx - b.x) * Math.min(1, dt * 3);
    b.y += (b.ty - 170 - b.y) * Math.min(1, dt * 3);
    if (b.t <= 0) { b.mode = 'dive'; b.t = 0.32; fx.play([{ f: 900, to: 300, dur: 0.3, gain: 0.06, noise: true }]); }
  } else if (b.mode === 'dive') {
    b.x += (b.tx - b.x) * Math.min(1, dt * 12);
    b.y += (b.ty - b.y) * Math.min(1, dt * 12);
    if (b.t <= 0) {
      b.mode = 'tired';
      b.t = 5;
      fx.play(FLUMP);
      spawnParticles(s.particles, b.tx, b.ty, 14, { color: '#ffffff', kind: 'dust', size: 7 });
      if (Math.hypot(s.x - b.tx, s.y - b.ty) < 48 && s.invuln <= 0) hurt(rt, fx, 'Bousculé ! Sors du cercle avant qu’il plonge.');
      else rt.banner = 'Il est étourdi : approche et hurle !';
      for (const c of line(s)) if (Math.hypot(c.x - b.tx, c.y - b.ty) < 60) scare(s, c);
    }
  } else if (b.mode === 'flee') {
    b.y -= 220 * dt;
    if (b.t <= 0) { b.mode = 'aim'; b.t = 2.4; fx.play(HOOT); }
  } else if (b.t <= 0) { b.mode = 'aim'; b.t = 2.4; fx.play(HOOT); }
}

function step(rt: Rt, input: ArcadeInput, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  const lv = rt.level;
  s.time += dt;
  s.invuln = Math.max(0, s.invuln - dt);
  s.buried = Math.max(0, s.buried - dt);
  s.howl = Math.max(0, s.howl - dt);
  s.clear = Math.max(0, s.clear - dt);
  stepFloatingPopups(s.popups, dt);
  stepParticles(s.particles, dt);
  if (s.wave && (s.wave.r += 460 * dt) > HOWL_REACH + 40) s.wave = null;

  // ----- le loup -----
  let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  let call = input.justAction;
  if (input.justTap && input.tapX !== null && input.tapY !== null && Math.hypot(input.tapX - s.x, input.tapY - s.y + 25) < 45) call = true;
  if (!dx && !dy && input.pointerDown && input.pointerX !== null && input.pointerY !== null) {
    const d = Math.hypot(input.pointerX - s.x, input.pointerY - s.y);
    if (d > 22) { dx = (input.pointerX - s.x) / d; dy = (input.pointerY - s.y) / d; }
  }
  const norm = Math.max(1, Math.hypot(dx, dy));
  const speed = s.buried > 0 ? 0 : SPEED;
  const grip = Math.min(1, dt * (onIce(s, lv) ? 1.7 : 13));
  s.vx += ((dx / norm) * speed - s.vx) * grip;
  s.vy += ((dy / norm) * speed - s.vy) * grip;
  if (dx) s.dir = Math.sign(dx);
  const old = { x: s.x, y: s.y };
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  for (const t of TREES) {
    const d = dist(s, t);
    if (d < 20 && d > 0) {
      s.x = t.x + ((s.x - t.x) / d) * 20; s.y = t.y + ((s.y - t.y) / d) * 20;
      // jamais coincé contre un tronc : il en fait le tour
      const [tx, ty] = [(t.y - s.y) / 20, (s.x - t.x) / 20];
      const way = tx * s.vx + ty * s.vy >= 0 ? 1 : -1;
      if (dx || dy) { s.x += tx * way * 130 * dt; s.y += ty * way * 130 * dt; }
    }
  }
  s.x = clamp(s.x, 42, 678);
  s.y = clamp(s.y, 152, 604);
  const moved = dist(s, old);
  const steps = Math.floor(s.walk / Math.PI);
  s.walk += moved * 0.1;
  if (Math.floor(s.walk / Math.PI) > steps && steps % 2 === 0) fx.step();
  if (s.trail.length === 0 || dist(s.trail[0], s) > 5) s.trail.unshift({ x: s.x, y: s.y });
  if (s.trail.length > 70) s.trail.length = 60;
  if (call && s.howl <= 0 && s.buried <= 0) howl(rt, fx);

  if (lv >= 3 && s.invuln <= 0 && Math.hypot(s.x - HOLE.x, s.y - HOLE.y) < HOLE.r) {
    fx.splash();
    spawnParticles(s.particles, HOLE.x, HOLE.y, 14, { color: '#e0f2fe', kind: 'bubble' });
    hurt(rt, fx, 'Plouf ! Sur la glace, freine avant le trou.');
    s.x = HOLE.x - 78;
    s.vx = s.vy = 0;
  }

  // ----- les louveteaux -----
  if (s.laid !== lv) {
    s.laid = lv;
    s.cubs = [];
    while (s.cubs.length < packOf(lv)) addCub(s);
  }
  let rank = 0;
  for (const c of s.cubs) {
    c.seen = Math.max(0, c.seen - dt);
    c.called = Math.max(0, c.called - dt);
    if (c.mode === 'hide' || c.mode === 'out') {
      if (c.called > 0 && dist(c, s) > 40) { c.mode = 'out'; c.spot = -1; walkTo(c, s, 95, dt); }
      if (dist(c, s) < 46 && s.buried <= 0) {
        c.mode = 'line';
        c.spot = -1;
        rt.score += 20;
        s.popups.push({ x: c.x, y: c.y - 36, text: 'Je te suis !', color: '#d9f99d', life: 0.9 });
        fx.good();
      }
    } else if (c.mode === 'flee') {
      if (walkTo(c, SPOTS[c.spot], 210, dt)) c.mode = 'hide';
    } else if (c.mode === 'home') walkTo(c, { x: DEN.x, y: DEN.y - 14 }, 210, dt);
    if (c.mode === 'line') {
      rank += 1;
      const to = s.trail[Math.min(s.trail.length - 1, Math.round((rank * PACK) / 5.4))] ?? s;
      walkTo(c, to, 290, dt);
    }
  }
  s.cubs = s.cubs.filter((c) => c.mode !== 'home' || dist(c, { x: DEN.x, y: DEN.y - 14 }) > 6);

  const back = line(s);
  if (back.length && Math.hypot(s.x - DEN.x, s.y - DEN.y) < 60) {
    const n = back.length;
    for (const c of back) c.mode = 'home';
    rt.count = (rt.count ?? 0) + n;
    const pts = 40 * n + 25 * n * (n - 1);
    rt.score += pts;
    s.popups.push({ x: DEN.x, y: DEN.y - 60, text: n > 1 ? `${n} d’un coup ! +${pts}` : `Au chaud ! +${pts}`, color: '#fde047', life: 1.4 });
    spawnParticles(s.particles, DEN.x, DEN.y - 20, 8 + n * 5, { color: '#fcd34d' });
    if (n > 1) fx.bonus();
    else fx.good();
  }
  while (s.cubs.filter((c) => c.mode !== 'home').length < packOf(lv) && freeSpots(s, s, 150).length) addCub(s);

  // ----- maman louve (à partir du niveau 2) : elle va chercher un louveteau et le confie au loup -----
  if (lv >= 2) {
    s.mum ??= { x: DEN.x - 84, y: DEN.y + 30, dir: 1, walk: 0, t: 6, cub: null };
    const m = s.mum;
    m.t -= dt;
    if (!m.cub && m.t <= 0) m.cub = s.cubs.find((c) => c.mode === 'hide') ?? null;
    const c = m.cub;
    if (!c) walkTo(m, { x: DEN.x - 84, y: DEN.y + 30 }, 110, dt);
    else if (c.mode === 'escort') {
      if (dist(m, c) > 34) walkTo(c, m, 130, dt);
      if (walkTo(m, s, 125, dt, 64)) {
        c.mode = 'line';
        m.cub = null;
        m.t = 13;
        s.popups.push({ x: c.x, y: c.y - 40, text: 'Voilà un petit !', color: '#fbcfe8', life: 1 });
        fx.good();
      }
    } else if (c.mode === 'hide' || c.mode === 'out') {
      if (walkTo(m, c, 125, dt, 30)) { c.mode = 'escort'; c.spot = -1; }
    } else m.cub = null;
  }

  // ----- paquets de neige (à partir du niveau 2) : le cercle grandit, puis tout tombe -----
  if (lv >= 2 && !s.boss && (s.fallT -= dt) <= 0) {
    const ahead = Math.random() < 0.6 ? 0.55 : 0;
    s.falls.push({
      x: clamp(s.x + s.vx * ahead + (Math.random() - 0.5) * 60, 50, 670), y: clamp(s.y + s.vy * ahead + (Math.random() - 0.5) * 60, 215, 596), t: 0, warn: warnOf(lv),
    });
    s.fallT = 6.6 - lv * 0.45 + Math.random() * 1.5;
    fx.warn();
  }
  for (const f of s.falls) {
    const before = f.t;
    f.t += dt;
    if (before < f.warn && f.t >= f.warn) {
      fx.play(FLUMP);
      spawnParticles(s.particles, f.x, f.y, 16, { color: '#ffffff', kind: 'dust', size: 8, speed: 130 });
      if (Math.hypot(s.x - f.x, s.y - f.y) < FALL_R && s.invuln <= 0) {
        s.buried = 0.7;
        hurt(rt, fx, 'Brrr, de la neige ! Sors vite du cercle.');
      }
      for (const c of line(s)) if (dist(c, f) < FALL_R) scare(s, c);
    }
  }
  s.falls = s.falls.filter((f) => f.t < f.warn + 1.6);

  // ----- le hibou (à partir du niveau 4) : il vise le bout de la file ; un hurlement le chasse -----
  if (s.owl) {
    const o = s.owl;
    o.t += dt;
    if (o.gone) { o.y -= 330 * dt; o.x += Math.sign(o.x - 360 || 1) * 160 * dt; if (o.y < -90) s.owl = null; }
    else if (o.t < o.warn) {
      const c = line(s).pop();
      if (c && o.t < o.warn - 0.7) { o.tx = c.x; o.ty = c.y; }
      const d = Math.hypot(o.tx - o.x, o.ty - o.y) || 1;
      o.vx = ((o.tx - o.x) / d) * 430;
      o.vy = ((o.ty - o.y) / d) * 430;
    } else {
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      for (const c of line(s)) if (dist(c, o) < 42) { scare(s, c); rt.banner = 'Le hibou a effrayé un louveteau ! Hurle pour le chasser.'; fx.hit(); }
      if (o.x < -80 || o.x > 800 || o.y > 720 || o.y < -90) s.owl = null;
    }
  } else if (lv >= 4 && !s.boss && line(s).length && (s.owlT -= dt) <= 0) {
    s.owl = { x: s.x + (s.x < 360 ? 170 : -170), y: Math.max(130, s.y - 150), tx: s.x, ty: s.y, t: 0, warn: 2.1 - lv * 0.05, vx: 0, vy: 0, gone: false };
    s.owlT = 11 - lv * 0.5;
    fx.play(HOOT);
  }

  // ----- le Grand-Duc (niveaux 4 et 6), à mi-chemin -----
  if (!s.boss && !s.bossDone && (lv === 4 || lv === 6) && rt.goal && (rt.count ?? 0) >= rt.goal / 2) {
    s.boss = { x: 360, y: -60, hp: 3, maxHp: 3, mode: 'aim', t: 3, tx: s.x, ty: s.y };
    s.falls = [];
    s.owl = null;
    rt.banner = 'Le Grand-Duc Grognon ! Évite son cercle, puis hurle.';
    fx.roar();
  }
  if (s.boss) stepBoss(rt, s.boss, dt, fx);

  rt.metrics = [
    { label: 'En file', value: String(line(s).length), tone: line(s).length > 1 ? 'good' : 'normal' },
    { label: 'Hurler', value: s.howl > 0 ? `${Math.ceil(s.howl)} s` : 'prêt', tone: s.howl > 0 ? 'normal' : 'good' },
  ];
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
function halo(ctx: Ctx, x: number, y: number, r: number, inner: string, outer: string, flat = 1) {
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
/** Dessin fixe, peint une seule fois en plus fin que le terrain. */
const canvases = new Map<string, HTMLCanvasElement>();
function once(key: string, w: number, h: number, paint: (ctx: Ctx) => void): HTMLCanvasElement {
  let c = canvases.get(key);
  if (!c) {
    canvases.set(key, (c = document.createElement('canvas')));
    c.width = w * 1.5;
    c.height = h * 1.5;
    const g = c.getContext('2d')!;
    g.scale(1.5, 1.5);
    paint(g);
  }
  return c;
}

// ---------- décor ----------
function paintGround(ctx: Ctx, pond: boolean) {
  // ciel, lune et montagnes, au fond de la clairière
  const sky = ctx.createLinearGradient(0, 0, 0, 130);
  sky.addColorStop(0, '#0f1b4c');
  sky.addColorStop(1, '#3d4f9c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 720, 140);
  for (let i = 0; i < 60; i++) oval(ctx, hash(i) * 720, hash(i + 70) * 84, 0.7 + hash(i + 9) * 1.2, 0.7 + hash(i + 9) * 1.2, `rgba(255,255,240,${0.4 + hash(i + 3) * 0.6})`);
  halo(ctx, 556, 52, 130, 'rgba(255,250,220,0.75)', 'rgba(255,250,220,0)');
  oval(ctx, 556, 52, 38, 38, '#fffbe6');
  for (const [x, y, r] of [[544, 42, 8], [570, 60, 6], [560, 34, 4], [544, 66, 4]]) oval(ctx, x, y, r, r, 'rgba(226,214,178,0.6)');
  for (const [i, c] of ['#5465ad', '#3a4b8e'].entries()) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, 150);
    for (let x = 0; x <= 720; x += 36) ctx.lineTo(x, 84 + i * 18 - Math.abs(Math.sin(x * 0.012 + i * 1.3)) * (36 - i * 12) - hash(x + i) * 8);
    ctx.lineTo(720, 150);
    ctx.fill();
  }
  // neige : claire sous la lune, bleue au loin
  const snow = ctx.createLinearGradient(560, 110, 200, 660);
  snow.addColorStop(0, '#e9f0ff');
  snow.addColorStop(0.45, '#c3d3f6');
  snow.addColorStop(1, '#94abe0');
  ctx.fillStyle = snow;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(0, 124);
  for (let x = 0; x <= 720; x += 24) ctx.lineTo(x, 122 + Math.sin(x * 0.02) * 5);
  ctx.lineTo(720, 640);
  ctx.fill();
  // lisière
  for (let i = 0; i < 34; i++) {
    const x = (i + hash(i)) * 21.5;
    if (Math.abs(x - 360) < 74) continue;
    const h = 40 + hash(i + 4) * 26;
    ctx.fillStyle = i % 2 ? '#2f4a7a' : '#27406c';
    ctx.beginPath();
    ctx.moveTo(x, 132 - h); ctx.lineTo(x + 15, 134); ctx.lineTo(x - 15, 134);
    ctx.fill();
    ctx.fillStyle = 'rgba(226,236,255,0.7)';
    ctx.beginPath();
    ctx.moveTo(x, 132 - h); ctx.lineTo(x + 6, 132 - h + 16); ctx.lineTo(x - 1, 132 - h + 12); ctx.lineTo(x - 6, 132 - h + 16);
    ctx.fill();
  }
  // bosses de neige
  for (let i = 0; i < 46; i++) {
    const x = hash(i + 200) * 720;
    const y = 160 + hash(i + 260) * 470;
    const r = 20 + hash(i + 300) * 40;
    oval(ctx, x, y + 4, r, r * 0.26, 'rgba(110,136,205,0.2)');
    oval(ctx, x - 3, y, r * 0.95, r * 0.22, 'rgba(255,255,255,0.4)');
  }
  // empreintes qui mènent à la tanière
  for (let i = 0; i < 16; i++) {
    const y = 215 + i * 22;
    const x = 360 + Math.sin(i * 0.5) * 24 + (i % 2 ? 7 : -7);
    oval(ctx, x, y, 4, 3, 'rgba(92,118,190,0.42)');
    for (const d of [-4, 0, 4]) oval(ctx, x + d, y - 5, 1.5, 1.5, 'rgba(92,118,190,0.42)');
  }
  if (pond) {
    const { x, y, rx, ry } = POND;
    oval(ctx, x, y + 3, rx + 12, ry + 11, '#f4f8ff');
    const ice = ctx.createLinearGradient(x, y - ry, x, y + ry);
    ice.addColorStop(0, '#8fd6ee');
    ice.addColorStop(1, '#4d9fd4');
    oval(ctx, x, y, rx, ry, ice, 3, 0, '#6d93cc');
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, rx - 2, ry - 2, 0, 0, TAU);
    ctx.clip();
    oval(ctx, x - 46, y - 22, 24, 15, 'rgba(255,252,225,0.7)');
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineCap = 'round';
    for (const [a, b, l] of [[-70, 24, 36], [10, -44, 46], [40, 44, 34], [-30, 46, 24], [58, -20, 26]]) {
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + a, y + b); ctx.lineTo(x + a + l, y + b - l * 0.5); ctx.stroke();
    }
    ctx.restore();
    // trou de pêche et sa fissure
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(38,84,140,0.6)';
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + 0.3;
      ctx.beginPath();
      ctx.moveTo(HOLE.x + Math.cos(a) * 24, HOLE.y + Math.sin(a) * 17);
      ctx.lineTo(HOLE.x + Math.cos(a + 0.15) * 35, HOLE.y + Math.sin(a + 0.15) * 25);
      ctx.stroke();
    }
    oval(ctx, HOLE.x, HOLE.y, 27, 20, '#eaf6ff', 2, 0, '#6d93cc');
    oval(ctx, HOLE.x, HOLE.y + 1, 21, 14.5, '#123f73');
    oval(ctx, HOLE.x - 5, HOLE.y - 3, 8, 3, 'rgba(255,255,255,0.4)');
  }
  // lueur chaude, puis la tanière : un gros rocher enneigé
  halo(ctx, DEN.x, DEN.y + 6, 130, 'rgba(255,190,90,0.75)', 'rgba(255,190,90,0)', 0.5);
  shape(ctx, 'M272,170C262,136 284,100 316,92C336,70 388,68 410,92C442,102 458,138 448,170C430,180 290,180 272,170Z', '#7d86a8', 3.4);
  shape(ctx, 'M284,160C280,136 296,112 320,106C312,128 308,148 312,166Z', 'rgba(255,255,255,0.16)');
  shape(ctx, 'M280,122C284,100 304,92 316,92C336,70 388,68 410,92C424,96 438,108 444,124C434,132 428,120 418,124C408,130 400,112 386,116C372,122 364,108 350,114C336,120 330,110 318,118C306,126 292,114 280,122Z', '#f8fbff', 3);
  shape(ctx, 'M318,174C314,140 334,122 360,122C386,122 406,140 402,174Z', '#3a2437', 3.2);
  const fire = ctx.createRadialGradient(360, 170, 4, 360, 168, 44);
  fire.addColorStop(0, '#ffcf70');
  fire.addColorStop(0.6, 'rgba(240,130,60,0.65)');
  fire.addColorStop(1, 'rgba(120,50,50,0)');
  shape(ctx, 'M321,173C318,143 336,125 360,125C384,125 402,143 399,173Z', fire);
  for (const [x, r] of [[300, 9], [416, 11], [430, 7], [286, 6]]) oval(ctx, x, 174, r, r * 0.72, '#98a1c2', 2.4);
}

/** Sapin enneigé, pied en (60, 146). */
function paintTree(ctx: Ctx, kind: number) {
  oval(ctx, 48, 146, 38, 9, 'rgba(50,72,140,0.35)');
  ctx.fillStyle = '#6d4630';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(53, 122, 14, 25, 4); ctx.fill(); ctx.stroke();
  const greens = kind ? ['#2d6670', '#377a7e', '#45908c'] : ['#2f5f58', '#3a756a', '#4a8d7b'];
  for (const [i, [y, w]] of ([[128, 46], [98, 37], [68, 27]] as const).entries()) {
    const top = y - 48;
    shape(ctx, `M60,${top}C${60 + w * 0.35},${y - 26} ${60 + w * 0.7},${y - 12} ${60 + w},${y}C${60 + w * 0.7},${y + 7} ${60 + w * 0.5},${y + 2} ${60 + w * 0.3},${y + 6}C${60 + w * 0.1},${y + 9} ${60 - w * 0.1},${y + 9} ${60 - w * 0.3},${y + 6}C${60 - w * 0.5},${y + 2} ${60 - w * 0.7},${y + 7} ${60 - w},${y}C${60 - w * 0.7},${y - 12} ${60 - w * 0.35},${y - 26} 60,${top}Z`, greens[i], 3);
    shape(ctx, `M60,${top + 1}C${60 + w * 0.35},${y - 26} ${60 + w * 0.66},${y - 13} ${60 + w * 0.92},${y - 2}C${60 + w * 0.6},${y - 2} ${60 + w * 0.5},${y - 14} ${60 + w * 0.22},${y - 10}C${60 + w * 0.05},${y - 6} ${60 - w * 0.1},${y - 17} ${60 - w * 0.3},${y - 12}C${60 - w * 0.5},${y - 6} ${60 - w * 0.65},${y - 8} ${60 - w * 0.86},${y - 3}C${60 - w * 0.6},${y - 14} ${60 - w * 0.35},${y - 26} 60,${top + 1}Z`, '#eef4ff');
  }
}

/** Cachette, pied en (45, 50) : buisson enneigé ou souche creuse. */
function paintSpot(ctx: Ctx, kind: number) {
  oval(ctx, 41, 48, 36, 8, 'rgba(50,72,140,0.3)');
  if (kind) {
    shape(ctx, 'M20,48L22,22C22,16 68,16 68,22L70,48C66,53 24,53 20,48Z', '#8d6243', 3);
    shape(ctx, 'M30,28L31,46M41,30L41,48M54,28L55,44', null, 2, '#6a452d');
    shape(ctx, 'M18,24C16,14 28,12 34,13C44,8 56,10 62,13C72,14 74,22 70,25C64,30 60,22 54,26C46,31 42,23 35,27C28,30 22,30 18,24Z', '#f6faff', 2.6);
    return;
  }
  shape(ctx, 'M10,48C2,40 8,28 18,28C20,18 34,14 42,20C50,12 66,16 68,28C80,28 86,40 78,48C64,53 24,53 10,48Z', '#3d7268', 3);
  shape(ctx, 'M12,36C10,28 16,27 20,28C22,18 34,15 42,20C50,13 65,17 67,28C74,27 80,32 80,37C72,40 70,32 62,35C54,39 50,28 42,33C34,38 28,30 22,35C18,38 14,39 12,36Z', '#f1f6ff');
  for (const [x, y] of [[26, 43], [44, 42], [62, 43], [35, 47]]) oval(ctx, x, y, 3.2, 3.2, '#e2495c', 1.4);
}

function drawAurora(ctx: Ctx, time: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 720, 92);
  ctx.clip();
  ctx.globalCompositeOperation = 'screen';
  for (const [i, c] of ['64,255,190', '110,190,255', '214,120,255'].entries()) {
    const g = ctx.createLinearGradient(0, 4 + i * 12, 0, 84);
    g.addColorStop(0, `rgba(${c},0)`);
    g.addColorStop(0.5, `rgba(${c},0.55)`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    const wave = (x: number) => 26 + i * 10 + Math.sin(x * 0.012 + time * 0.35 + i * 2) * 16 + Math.sin(x * 0.03 - time * 0.5 + i) * 6;
    ctx.moveTo(0, wave(0));
    for (let x = 0; x <= 720; x += 30) ctx.lineTo(x, wave(x) - 16);
    for (let x = 720; x >= 0; x -= 30) ctx.lineTo(x, wave(x) + 34);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- personnages (mêmes courbes que js/ui/species/wolf.js) ----------
const BODY = 'M28.6,49.4C32.4,44.8 41.6,44 49.4,44.2C56.6,44.4 62.4,46.4 64,51.8C65.4,57 63,61.6 57,62.8C49,64.2 37,64.2 31.2,63C25.4,61.6 24.4,53.8 28.6,49.4Z';
const CAPE = 'M28,50C32,44.8 41,44 50,44.2L50,50.6L46.4,48.8L43.6,53L40.2,49.6L36.6,53L33.8,49.8L29.6,52.6Z';
const HEAD = 'M48.4,28.4C49,20.6 56,16 64.6,16C73.2,16 80,20.4 80.6,28L85,34L81.2,34.6L82.6,39.8L77.8,39.6C75,44 71,46.6 66.4,46.6C60.6,46.6 55,44.6 51.4,40.8L45.4,42L47.4,36.6L42.8,35.8Z';
const RUFF = 'M49,43.4L44.6,47.6L49,48.8L46.8,54L52,53.4L51.8,59L56.6,56.2L59.4,61.4L62.6,56.6L67.2,58.6L66.8,53.2L71,52L68.4,48.4L71,44C64,40 55,40 49,43.4Z';
const TAIL = 'M32.4,49.4C25,45.4 15.6,46.4 10.4,52.6C5.8,58 5,64.6 7.4,71.4L11,68.8L12.4,72.6L16,68.6L18.8,71.2C20.4,66.4 24.6,62.6 32,59.6Z';
const TAIL_TIP = 'M8.2,56C5.4,61 5.2,66 7.4,71.4L11,68.8L12.4,72.6L16,68.6L18.8,71.2C19.6,68.8 20.8,66.8 22.6,65L18.4,63.6L17.4,59.6L13.4,60.8Z';
const EARS = ['M48.8,27L47,8.8C46.9,7 48.8,6.4 50.2,7.5L63.6,17.4Z', 'M67,17L78.4,7C79.8,5.8 81.6,6.6 81.6,8.4L81,26.6Z'];
const EARS_IN = ['M51.4,21.4L50.4,12.4L57.8,18Z', 'M72.2,17.8L78.2,12L78.2,21Z'];
const BROW = 'M52.6,20.8C55.6,17.8 59.8,16 64.6,16C69.4,16 73.8,17.4 76.8,20.2L71.8,22.4L69.2,28.6L67,33L64,28.8L60.4,22.8Z';
const MASK = 'M42.8,35.8L50.2,33.4C53.4,35.4 56.4,36.8 59.4,35.6C62,34.4 63.8,32.4 67,32.4C70.2,32.4 71.6,34.2 73.8,35.2C76.4,36.4 78.8,35 81,32.8L85,34L81.2,34.6L82.6,39.8L77.8,39.6C75,44 71,46.6 66.4,46.6C60.6,46.6 55,44.6 51.4,40.8L45.4,42L47.4,36.6Z';
const NOSE = 'M63.4,34.8C63.4,32.8 71,32.8 71,34.8C71,37 68.4,38.6 67.2,38.6C66,38.6 63.4,37 63.4,34.8Z';

interface Fur { coat: string; dark: string; light: string }
const WOLF: Fur = { coat: '#8b95a6', dark: '#566074', light: '#f1f3f7' };
const MUM: Fur = { coat: '#e9e4dd', dark: '#b9aa9d', light: '#ffffff' };
const CUBS: Fur[] = [
  { coat: '#a9b4c6', dark: '#727d92', light: '#ffffff' }, { coat: '#d3b795', dark: '#9b7a5a', light: '#fff8ec' },
  { coat: '#c4cbd9', dark: '#8f99ae', light: '#ffffff' }, { coat: '#b99c8c', dark: '#7f6558', light: '#fff3ea' },
];
type Mood = 'open' | 'happy' | 'ouch' | 'howl' | 'scared';

/** Tête du compagnon, dans son repère (centre vers 65, 31). */
function wolfHead(ctx: Ctx, f: Fur, mood: Mood, time: number) {
  for (const i of [0, 1]) { shape(ctx, EARS[i], f.dark, 2.4); shape(ctx, EARS_IN[i], '#e2abab'); }
  shape(ctx, HEAD, f.coat);
  shape(ctx, BROW, f.dark);
  shape(ctx, MASK, f.light);
  oval(ctx, 57, 24.8, 2.6, 1.5, f.light, 0, -0.3);
  oval(ctx, 75, 24.4, 2.2, 1.4, f.light, 0, 0.3);
  shape(ctx, HEAD, null, 2.4);
  oval(ctx, 52.4, 37.6, 2.7, 1.7, 'rgba(255,143,160,0.6)');
  oval(ctx, 79, 37, 2, 1.3, 'rgba(255,143,160,0.6)');
  const blink = time % 3.7 < 0.13;
  for (const [x, y] of [[57.6, 30.6], [74.4, 30.2]]) {
    if ((mood === 'open' || mood === 'scared') && !blink) {
      const r = mood === 'scared' ? 1.25 : 1;
      oval(ctx, x, y, 3.2 * r, 4 * r, '#2b1810');
      oval(ctx, x + 1, y - 1.5, 1.4, 1.5, '#fff');
      oval(ctx, x - 1.1, y + 1.5, 0.7, 0.7, '#fff');
    } else {
      ctx.beginPath();
      if (mood === 'ouch') { ctx.moveTo(x - 2.6, y - 2); ctx.lineTo(x + 2.6, y + 2); ctx.moveTo(x + 2.6, y - 2); ctx.lineTo(x - 2.6, y + 2); }
      else { ctx.moveTo(x - 3, y + 1.2); ctx.quadraticCurveTo(x, y - 3.4, x + 3, y + 1.2); }
      ctx.strokeStyle = '#2b1810';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
  if (mood === 'howl') oval(ctx, 67.4, 42, 3, 3.8, '#8c3b30', 1.4);
  else if (mood === 'happy') shape(ctx, 'M63.2,40.2Q67.2,46 71.2,40.2Q67.2,41.6 63.2,40.2Z', '#8c3b30', 1.4);
  else shape(ctx, 'M63.8,40.2Q65.6,42.8 67.2,40.4Q69,42.8 70.8,40.2', null, 1.6);
  shape(ctx, NOSE, '#2b2f3a', 1);
  oval(ctx, 65.8, 34.2, 1.3, 0.6, 'rgba(255,255,255,0.55)');
}

/** Un loup debout, pattes en (x, y) ; cub : petite silhouette à grosse tête. */
function drawWolf(ctx: Ctx, x: number, y: number, f: Fur, o: { k: number; dir: number; walk: number; go: boolean; mood: Mood; time: number; cub?: boolean }) {
  oval(ctx, x - 4, y + 1, 30 * o.k, 7 * o.k, 'rgba(48,68,138,0.36)');
  ctx.save();
  ctx.translate(x, y - (o.go ? Math.abs(Math.sin(o.walk)) * 4 * o.k : 0));
  ctx.scale(o.dir * o.k, o.k);
  ctx.translate(-46, -74);
  ctx.save();
  ctx.translate(31, 53);
  ctx.rotate(Math.sin(o.time * (o.go ? 7 : 2.4)) * 0.13 + (o.mood === 'scared' ? -0.4 : 0));
  ctx.translate(-31, -53);
  shape(ctx, TAIL, f.coat);
  shape(ctx, TAIL_TIP, f.dark);
  shape(ctx, TAIL, null, 2.4);
  ctx.restore();
  for (const [lx, ph, far] of [[33, 0, 1], [54, 2.6, 1], [38.4, Math.PI, 0], [59, 5.6, 0]] as const) {
    ctx.save();
    ctx.translate(lx, 57);
    ctx.rotate(o.go ? Math.sin(o.walk + ph) * 0.5 : 0);
    ctx.beginPath(); ctx.roundRect(-3, -2, 7, 18, 3);
    ctx.fillStyle = far ? f.dark : f.coat; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-2, 10.6, 6, 4.6, 2); ctx.fillStyle = f.light; ctx.fill();
    ctx.restore();
  }
  shape(ctx, BODY, f.coat);
  shape(ctx, CAPE, f.dark);
  shape(ctx, BODY, null, 2.4);
  shape(ctx, RUFF, f.light, 2.4);
  ctx.translate(60, 45);
  if (o.cub) ctx.scale(1.24, 1.24);
  ctx.rotate(o.mood === 'howl' ? -0.62 : Math.sin(o.time * 2) * 0.03);
  ctx.translate(-60, -45);
  wolfHead(ctx, f, o.mood, o.time);
  ctx.restore();
}

/** Hibou vu de face, ailes ouvertes ou replié et étourdi. */
function drawOwl(ctx: Ctx, x: number, y: number, k: number, time: number, tired: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  const flap = tired ? 0.9 : Math.sin(time * 9) * 0.35;
  for (const sd of [-1, 1]) {
    ctx.save();
    ctx.scale(sd, 1);
    ctx.translate(11, -4);
    ctx.rotate(flap);
    shape(ctx, tired ? 'M0,-6C8,-6 12,4 9,16C6,22 0,18 -2,12Z' : 'M0,-8C16,-20 34,-18 44,-8L38,-4L41,3L33,3L34,10L25,8L22,13L12,9L2,8Z', '#8a5f41', 2.4);
    if (!tired) shape(ctx, 'M6,-6C16,-13 28,-13 36,-8M8,0C16,-5 24,-5 30,-2', null, 2, '#c99b6d');
    ctx.restore();
  }
  shape(ctx, 'M-14,-8C-15,12 -8,21 0,21C8,21 15,12 14,-8Z', '#a5764f', 2.4);
  shape(ctx, 'M-8,2C-8,13 -4,17 0,17C4,17 8,13 8,2Z', '#f0d9b5');
  shape(ctx, 'M-4,6l2,2 2,-2 2,2 2,-2M-3,11l1.5,2 1.5,-2 1.5,2 1.5,-2', null, 1.4, '#a5764f');
  shape(ctx, 'M-16,-10L-17,-27L-7,-21C-3,-22.5 3,-22.5 7,-21L17,-27L16,-10C15,1 8,4 0,4C-8,4 -15,1 -16,-10Z', '#a5764f', 2.4);
  for (const sd of [-1, 1]) {
    oval(ctx, sd * 6.6, -10, 7.2, 7.4, '#f0d9b5');
    if (tired) shape(ctx, sd < 0 ? 'M-9.6,-13L-3.6,-7M-3.6,-13L-9.6,-7' : 'M9.6,-13L3.6,-7M3.6,-13L9.6,-7', null, 2);
    else {
      oval(ctx, sd * 6.4, -10, 5, 5.2, '#ffd23e', 1.6);
      oval(ctx, sd * 6, -9.6, 2.5, 3, '#2b1810');
      oval(ctx, sd * 6 + 1, -11, 1, 1, '#fff');
      shape(ctx, sd < 0 ? 'M-12.6,-17.6L-2.6,-14' : 'M12.6,-17.6L2.6,-14', null, 2.4);
    }
  }
  shape(ctx, 'M-2.8,-6.4L2.8,-6.4L0,0Z', '#f59e0b', 1.6);
  if (tired) for (let i = 0; i < 3; i++) {
    const a = time * 3 + (i * TAU) / 3;
    ctx.fillStyle = '#fde047';
    ctx.font = '800 11px Andika, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', Math.cos(a) * 20, -29 + Math.sin(a) * 5);
  }
  ctx.restore();
}

/** Zone dangereuse au sol : un cercle qui se remplit. */
function drawTarget(ctx: Ctx, x: number, y: number, r: number, k: number, time: number) {
  ctx.save();
  oval(ctx, x, y, r, r * 0.72, 'rgba(255,96,96,0.2)');
  oval(ctx, x, y, r * k, r * 0.72 * k, 'rgba(60,40,110,0.4)');
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -time * 30;
  oval(ctx, x, y, r, r * 0.72, null, 6, 0, 'rgba(255,255,255,0.9)');
  oval(ctx, x, y, r, r * 0.72, null, 3.4, 0, '#e5484d');
  ctx.restore();
}

function drawArrow(ctx: Ctx, s: LoupState, to: Pt, color: string) {
  const a = Math.atan2(to.y - s.y, to.x - s.x);
  const r = 66 + Math.sin(s.time * 6) * 4;
  ctx.save();
  ctx.translate(s.x + Math.cos(a) * r, s.y - 20 + Math.sin(a) * r);
  ctx.rotate(a);
  shape(ctx, 'M13,0L-7,-11L-3,0L-7,11Z', color, 2.6);
  ctx.restore();
}

function draw(ctx: Ctx, rt: Rt) {
  const s = rt.state;
  const lv = rt.level;
  ctx.drawImage(once(lv >= 3 ? 'sol-glace' : 'sol', 720, 640, (g) => paintGround(g, lv >= 3)), 0, 0, 720, 640);
  drawAurora(ctx, s.time);
  // l'aurore se reflète sur la neige
  const sheen = ctx.createLinearGradient(0, 130, 720, 400);
  const at = (0.5 + Math.sin(s.time * 0.22) * 0.3);
  sheen.addColorStop(0, 'rgba(90,240,200,0)');
  sheen.addColorStop(at - 0.18, 'rgba(90,240,200,0.16)');
  sheen.addColorStop(at + 0.16, 'rgba(190,130,255,0.15)');
  sheen.addColorStop(1, 'rgba(190,130,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 128, 720, 512);
  for (let i = 0; i < 22; i++) {
    const tw = Math.sin(s.time * 2 + i * 1.9);
    if (tw > 0.3) oval(ctx, hash(i + 400) * 720, 190 + hash(i + 440) * 430, tw * 1.9, tw * 1.9, '#ffffff');
  }
  halo(ctx, DEN.x, DEN.y + 14, 86, `rgba(255,205,110,${0.3 + Math.sin(s.time * 5) * 0.06})`, 'rgba(255,205,110,0)', 0.5);
  // ceux qui sont rentrés regardent dehors
  for (let i = 0; i < Math.min(3, rt.count ?? 0); i++) {
    ctx.save();
    ctx.translate(336 + i * 24, 164 + Math.sin(s.time * 2.4 + i * 2) * 2);
    ctx.scale(0.5, 0.5);
    ctx.translate(-65, -31);
    wolfHead(ctx, CUBS[i], 'happy', s.time + i);
    ctx.restore();
  }

  for (const f of s.falls) if (f.t < f.warn) drawTarget(ctx, f.x, f.y, FALL_R, f.t / f.warn, s.time);
  if (s.boss && (s.boss.mode === 'aim' || s.boss.mode === 'dive')) drawTarget(ctx, s.boss.tx, s.boss.ty, 48, s.boss.mode === 'dive' ? 1 : clamp(1 - s.boss.t / 2.4, 0, 1), s.time);
  if (s.owl && !s.owl.gone && s.owl.t < s.owl.warn) drawTarget(ctx, s.owl.tx, s.owl.ty, 34, s.owl.t / s.owl.warn, s.time);

  // ----- tout ce qui tient debout, du fond vers l'avant -----
  const items: [number, () => void][] = [];
  const tall = [s, ...s.cubs];
  for (const [i, t] of TREES.entries()) items.push([t.y, () => {
    const img = once(`sapin${i % 2}`, 120, 156, (g) => paintTree(g, i % 2));
    const hides = tall.some((p) => p.y < t.y && p.y > t.y - 110 && Math.abs(p.x - t.x) < 46);
    const shake = s.falls.some((f) => f.t < f.warn && dist(f, t) < 120) ? Math.sin(s.time * 40) * 1.5 : 0;
    ctx.globalAlpha = hides ? 0.55 : 1;
    ctx.drawImage(img, t.x - 60 + shake, t.y - 144, 120, 156);
    ctx.globalAlpha = 1;
  }]);
  for (const [i, p] of SPOTS.entries()) items.push([p.y + 6, () => {
    const c = s.cubs.find((q) => q.spot === i && q.mode === 'hide');
    if (c) {
      // il dépasse un peu ; repéré, il se montre
      const up = visible(s, c, lv) ? 25 + Math.sin(s.time * 5) * 2 : 13 + Math.max(0, Math.sin(s.time * 1.3 + i)) * 5;
      ctx.save();
      ctx.translate(p.x, p.y - 8 - up);
      ctx.scale(0.62, 0.62);
      ctx.translate(-65, -31);
      wolfHead(ctx, CUBS[c.tint], 'open', s.time + i);
      ctx.restore();
    }
    ctx.drawImage(once(`cache${i % 3 === 2 ? 1 : 0}`, 90, 58, (g) => paintSpot(g, i % 3 === 2 ? 1 : 0)), p.x - 45, p.y - 38, 90, 58);
  }]);
  for (const c of s.cubs) if (c.mode !== 'hide') items.push([c.y, () => {
    const go = c.mode === 'flee' || c.mode === 'home' || c.mode === 'escort' || c.called > 0 || (c.mode === 'line' && Math.hypot(s.vx, s.vy) > 20);
    drawWolf(ctx, c.x, c.y, CUBS[c.tint], { k: 0.5, dir: c.dir, walk: c.walk, go, mood: c.mode === 'flee' ? 'scared' : c.mode === 'out' ? 'open' : 'happy', time: s.time + c.tint, cub: true });
  }]);
  if (s.mum) {
    const m = s.mum;
    items.push([m.y, () => {
      drawWolf(ctx, m.x, m.y, MUM, { k: 0.74, dir: m.dir, walk: m.walk, go: !!m.cub, mood: 'open', time: s.time + 1.4 });
      drawCompanionTag(ctx, m.x, m.y + 13, 'Maman louve', '#fbcfe8');
    }]);
  }
  items.push([s.y, () => {
    if (s.invuln > 0 && s.buried <= 0 && Math.floor(s.time * 10) % 2) return;
    const howling = s.howl > HOWL_WAIT - 0.9;
    drawWolf(ctx, s.x, s.y, WOLF, { k: 0.86, dir: s.dir, walk: s.walk, go: Math.hypot(s.vx, s.vy) > 20 && !howling, mood: howling ? 'howl' : s.invuln > 1.2 ? 'ouch' : 'open', time: s.time });
    if (s.buried > 0) shape(ctx, `M${Math.round(s.x) - 40},${Math.round(s.y) + 6}q4,-30 24,-28q14,-14 28,0q24,-4 28,28z`, '#f8fbff', 2.6, '#8fa6d8');
  }]);
  for (const f of s.falls) if (f.t >= f.warn) items.push([f.y + 2, () => {
    // le tas fond doucement
    const k = clamp((f.warn + 1.6 - f.t) / 0.8, 0, 1);
    ctx.globalAlpha = k;
    for (const [x, y, r] of [[-20, 0, 18], [18, 2, 20], [0, -8, 22], [-4, 6, 16]]) oval(ctx, f.x + x, f.y + y, r, r * 0.62, '#f8fbff', 2, 0, '#a9bde8');
    ctx.globalAlpha = 1;
  }]);
  const b = s.boss;
  if (b && b.mode === 'tired') items.push([b.y, () => { oval(ctx, b.x, b.y + 4, 40, 11, 'rgba(48,68,138,0.36)'); drawOwl(ctx, b.x, b.y - 30, 1.7, s.time, true); }]);
  items.sort((p, q) => p[0] - q[0]);
  for (const [, paint] of items) paint();

  // paquet de neige qui tombe
  for (const f of s.falls) {
    const k = (f.t - f.warn + 0.35) / 0.35;
    if (k < 0 || k >= 1) continue;
    for (const [x, y, r] of [[-16, 4, 18], [16, 4, 18], [0, -6, 24]]) oval(ctx, f.x + x, f.y - (1 - k * k) * 260 + y, r, r * 0.9, '#ffffff', 2.4, 0, '#9db4e2');
  }

  // ----- brouillard (niveaux 5 et 6) : un hurlement l'écarte -----
  if (lv >= 5) {
    const r = 175 + clamp(Math.min(s.clear * 1.2, (4.5 - s.clear) * 4), 0, 1) * 300;
    const fog = ctx.createRadialGradient(s.x, s.y - 20, r * 0.45, s.x, s.y - 20, r);
    fog.addColorStop(0, 'rgba(206,218,244,0)');
    fog.addColorStop(1, 'rgba(200,213,242,0.74)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, 720, 640);
    for (let i = 0; i < 5; i++) {
      const x = ((hash(i + 700) * 1000 + s.time * (14 + i * 4)) % 1000) - 140;
      const y = 200 + i * 95;
      if (Math.hypot(x - s.x, y - s.y) > r * 0.7) halo(ctx, x, y, 130, 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0)', 0.35);
    }
  }

  if (s.wave) {
    const k = 1 - s.wave.r / (HOWL_REACH + 40);
    ctx.globalAlpha = clamp(k * 1.5, 0, 1);
    for (const d of [0, 26, 52]) if (s.wave.r > d + 10) oval(ctx, s.wave.x, s.wave.y, s.wave.r - d, (s.wave.r - d) * 0.86, null, 6 - d * 0.07, 0, d ? '#a5f3fc' : '#fffbe0');
    ctx.globalAlpha = 1;
  }
  // repères des louveteaux repérés
  const spotted = s.cubs.filter((c) => visible(s, c, lv));
  for (const c of spotted) {
    const y = c.y - 66 + Math.sin(s.time * 5) * 4;
    ctx.save();
    ctx.translate(c.x, y);
    shape(ctx, 'M0,13L-11,-2Q-13,-13 0,-13Q13,-13 11,-2Z', '#fde047', 2.6);
    oval(ctx, 0, -3, 3.4, 2.8, INK);
    for (const d of [-4.4, 0, 4.4]) oval(ctx, d, -8 + Math.abs(d) * 0.3, 1.5, 1.7, INK);
    ctx.restore();
  }
  if (s.owl) {
    if (!s.owl.gone && s.owl.t < s.owl.warn) {
      ctx.save();
      ctx.setLineDash([4, 10]);
      ctx.lineCap = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath(); ctx.moveTo(s.owl.x, s.owl.y); ctx.lineTo(s.owl.tx, s.owl.ty); ctx.stroke();
      ctx.restore();
    }
    drawOwl(ctx, s.owl.x, s.owl.y, 1.05, s.time, false);
  }
  if (b && b.mode !== 'tired') drawOwl(ctx, b.x, b.y, 1.7, s.time, false);
  if (b?.mode === 'tired') drawCompanionTag(ctx, b.x, b.y + 22, 'Hurle !', '#fde047');

  if (!b) {
    const n = line(s).length;
    const next = spotted.sort((p, q) => dist(p, s) - dist(q, s))[0];
    if (n > 0 && (!next || n >= packOf(lv) - 1)) { if (dist(s, DEN) > 150) drawArrow(ctx, s, DEN, '#ffb347'); }
    else if (next && dist(next, s) > 120) drawArrow(ctx, s, next, '#fde047');
  }
  // flocons, plus serrés au niveau 6
  for (let i = 0; i < (lv === 6 ? 46 : 20); i++) {
    const x = (((hash(i + 800) * 740 + Math.sin(s.time * 0.8 + i) * 22 - s.time * (lv === 6 ? 46 : 8)) % 740) + 740) % 740 - 10;
    const y = (hash(i + 850) * 660 + s.time * (26 + hash(i) * 34)) % 660 - 10;
    const r = 1.4 + hash(i + 5) * 2;
    oval(ctx, x, y, r, r, 'rgba(255,255,255,0.85)');
  }
  drawParticles(ctx, s.particles);
  drawFloatingPopups(ctx, s.popups);
  if (b) drawBossHealthBar(ctx, 'Grand-Duc Grognon', b.hp, b.maxHp, '#f59e0b');
}

const engine: ArcadeGameEngine<LoupState> = {
  id: 'loup',
  controlScheme: 'dpad-action',
  actionLabel: 'Hurler',
  backdropColors: ['#1b2a63', '#94abe0'],
  instructions: 'Hurle : les louveteaux cachés te répondent. Passe les chercher, puis ramène toute la file à la tanière.',
  createInitial: () => ({
    state: {
      time: 0, x: 360, y: 330, vx: 0, vy: 0, dir: 1, walk: 0, invuln: 0, buried: 0,
      laid: 0, cubs: [], trail: [], howl: 0, wave: null, clear: 0,
      falls: [], fallT: 5, owl: null, owlT: 3, mum: null, boss: null, bossDone: false, popups: [], particles: [],
    },
    score: 0, lives: 5, maxLives: 5, level: 1, count: 0, status: 'playing', statusText: '',
    banner: null, metrics: [{ label: 'En file', value: '0' }, { label: 'Hurler', value: 'prêt' }],
  }),
  step,
  draw,
};

export const loup: AnimalGame = {
  meta: {
    id: 'loup',
    animalName: 'Loup',
    title: 'La Meute sous la Lune',
    genre: 'Sauvetage de la meute',
    category: 'action',
    tagline: 'Hurle à la lune, retrouve tes louveteaux dans la neige et ramène la file au chaud.',
    controlsHint: 'Flèches Marcher · Espace Hurler',
    accentColor: '#a5b4fc',
    cardBg: '#1b2550',
    badgeText: 'Meute',
  },
  engine,
  levels: {
    hints: [
      'Trouve les louveteaux et ramène-les à la tanière.',
      'Hurle pour les trouver. Évite la neige qui tombe !',
      'L’étang est gelé : ça glisse ! Attention au trou.',
      'Un hibou leur fait peur : hurle pour le chasser !',
      'Du brouillard ! Ton hurlement l’écarte un moment.',
      'La grande nuit : tout à la fois, avec le Grand-Duc.',
    ],
    goal: counted('🐺', 12, 2),
  },
  framing: { see: [430, 400], focus: (x, y) => [x, y - 20] },
  stars: { oneStar: 500, twoStars: 1100, threeStars: 1900 },
  music: {
    tempoMs: 400,
    melody: [440, 0, 523.25, 659.25, 0, 587.33, 523.25, 0, 493.88, 0, 523.25, 440, 0, 0, 392, 0],
    harmony: [329.63, 0, 0, 392, 0, 0, 349.23, 0, 329.63, 0, 0, 293.66, 0, 0, 329.63, 0],
    bass: [220, 0, 0, 0, 174.61, 0, 0, 0, 196, 0, 0, 0, 164.81, 0, 0, 0],
    wave: 'triangle',
  },
  cry: [
    { f: 300, to: 520, dur: 0.28, gain: 0.09, type: 'triangle' },
    { f: 520, to: 500, dur: 0.4, at: 0.26, gain: 0.09, type: 'triangle' },
    { f: 500, to: 330, dur: 0.34, at: 0.64, gain: 0.07, type: 'triangle' },
  ],
  icon: (
    <g transform="translate(-37.4 -1.2) scale(0.96)" strokeLinejoin="round">
      <g fill="#566074" stroke={INK} strokeWidth="2">{EARS.map((d) => <path key={d} d={d} />)}</g>
      <path d={HEAD} fill="#8b95a6" />
      <path d={BROW} fill="#566074" />
      <path d={MASK} fill="#f1f3f7" />
      <path d={HEAD} fill="none" stroke={INK} strokeWidth="2" />
      <ellipse cx="57.6" cy="30.6" rx="3.2" ry="4" fill="#2b1810" />
      <ellipse cx="74.4" cy="30.2" rx="3" ry="3.8" fill="#2b1810" />
      <circle cx="58.6" cy="29" r="1.4" fill="#fff" />
      <circle cx="75.4" cy="28.7" r="1.3" fill="#fff" />
      <path d={NOSE} fill="#2b2f3a" />
      <path d="M63.8,40.4Q65.6,43 67.2,40.6Q69,43 70.8,40.4" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
};
