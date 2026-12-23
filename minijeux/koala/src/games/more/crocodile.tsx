// Croco-Taxi : un grand fleuve de mangrove vu du dessus, des passagers à déposer au ponton de leur couleur.
import { ARCADE_H, ARCADE_W, type ArcadeGameEngine } from '../types';
import {
  drawBossHealthBar, drawFloatingPopups, drawParticles, spawnParticles, stepFloatingPopups, stepParticles,
  type AnimParticle, type FloatingPopup,
} from '../bonusVisuals';
import { counted, type AnimalGame, type ArcadeRuntime, type AudioFxBridge } from './kit';

type Ctx = CanvasRenderingContext2D;
type Pt = { x: number; y: number };

/* ---------- pinceaux (aussi pour l'hippopotame) ---------- */
export const INK = '#4a2c1a';
export function oval(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string | null, line = 0, rot = 0, ink = INK): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  paint(ctx, fill, line, ink);
}
export function shape(ctx: Ctx, d: string, fill: string | null, line = 0, ink = INK): void {
  const p = path2d(d);
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (line) { ctx.strokeStyle = ink; ctx.lineWidth = line; ctx.stroke(p); }
}
export function paint(ctx: Ctx, fill: string | null, line = 0, ink = INK): void {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (line) { ctx.strokeStyle = ink; ctx.lineWidth = line; ctx.stroke(); }
}
const paths = new Map<string, Path2D>();
function path2d(d: string): Path2D {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  return p;
}
const stills = new Map<string, HTMLCanvasElement>();
/** Décor fixe peint une fois : le redessiner à chaque image coûterait trop aux petits téléphones. */
export function still(ctx: Ctx, key: string, draw: (g: Ctx) => void): void {
  let c = stills.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = ARCADE_W * 1.3;
    c.height = ARCADE_H * 1.3;
    const g = c.getContext('2d')!;
    g.scale(1.3, 1.3);
    g.lineCap = g.lineJoin = 'round';
    draw(g);
    stills.set(key, c);
  }
  ctx.drawImage(c, 0, 0, ARCADE_W, ARCADE_H);
}
/** Hasard toujours pareil, pour semer le décor. */
export const seeded = (i: number): number => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };
export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/* ---------- le fleuve ---------- */
const DOCKS = [
  { x: 180, y: 104, color: '#ef5b5b', sign: '♥' },
  { x: 540, y: 536, color: '#3f8ff0', sign: '★' },
  { x: 540, y: 104, color: '#f6b52e', sign: '◆' },
  { x: 180, y: 536, color: '#a463e0', sign: '▲' },
];
const ISLETS = [{ x: 220, y: 320, r: 40 }, { x: 500, y: 320, r: 40 }];
const SPOTS: Pt[] = [
  ...ISLETS, { x: 360, y: 84 }, { x: 66, y: 86 }, { x: 654, y: 86 }, { x: 360, y: 556 }, { x: 66, y: 554 }, { x: 654, y: 554 },
];
const HIPPO_SPOTS: Pt[] = [{ x: 110, y: 230 }, { x: 610, y: 230 }, { x: 360, y: 205 }, { x: 110, y: 420 }, { x: 610, y: 420 }, { x: 360, y: 440 }];
const LANES = [205, 435];
const TOP = 112;
const BOTTOM = 528;

const KINDS = ['singe', 'grenouille', 'oiseau', 'souris'] as const;
interface Rider { kind: (typeof KINDS)[number]; dock: number; x: number; y: number; hop: number }
interface Waiting extends Rider { spot: number; age: number }
interface Hippo extends Pt { t: number; bit: boolean }
interface CrabBoss extends Pt { hp: number; maxHp: number; invuln: number; throwIn: number; angle: number; under: boolean }

export interface CrocState {
  x: number; y: number; vx: number; vy: number; angle: number;
  built: number; time: number; invuln: number; spin: number;
  /** Plongée en cours, puis recharge. */
  dive: number; recharge: number;
  riders: Rider[]; waiting: Waiting[]; leaving: Rider[]; spawnIn: number;
  baby: { x: number; y: number; angle: number } | null;
  logs: Array<{ x: number; y: number; v: number; hit: boolean }>; logIn: number;
  whirls: Array<{ x: number; y: number; cx: number; cy: number }>;
  hippos: Hippo[]; hippoIn: number;
  fruits: Array<{ x: number; y: number; heart: boolean; life: number }>; fruitIn: number;
  boss: CrabBoss | null; bossSeen: boolean; bye: Pt & { t: number } | null;
  nuts: Array<{ x: number; y: number; fromX: number; fromY: number; t: number }>;
  popups: FloatingPopup[]; particles: AnimParticle[];
}
type Rt = ArcadeRuntime<CrocState>;

const DIVE = 1.35;
const RECHARGE = 1.8;
/** Avant de bâiller, l'hippo fait des bulles : le temps de s'écarter. */
export const HIPPO_WARN = 1.3;
const HIPPO_YAWN = 1.5;
export const NUT_FALL = 1.25;
const docksOpen = (level: number) => (level < 2 ? 2 : level < 5 ? 3 : 4);
const seats = (level: number) => (level < 2 ? 2 : 3);
const far = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

function build(s: CrocState, level: number): void {
  s.built = level;
  s.waiting = [];
  s.spawnIn = 0;
  s.baby = level >= 2 ? { x: s.x - 70, y: s.y, angle: -Math.PI / 2 } : null;
  s.logs = [];
  s.logIn = 1.5;
  s.whirls = level < 3 ? [] : (level < 5 ? [360] : [86, 634]).map((x) => ({ x, y: 320, cx: x, cy: 320 }));
  s.hippos = [];
  s.hippoIn = 3;
}

function addWaiting(s: CrocState, level: number): void {
  const taken = new Set(s.waiting.map((w) => w.spot));
  const free = SPOTS.map((_, i) => i).filter((i) => !taken.has(i) && far(SPOTS[i], s) > 90);
  if (!free.length) return;
  const spot = pick(free);
  // la couleur la moins demandée d'abord : tous les pontons servent
  const load = (d: number) => [...s.waiting, ...s.riders].filter((r) => r.dock === d).length + Math.random() * 0.9;
  const dock = Array.from({ length: docksOpen(level) }, (_, d) => ({ d, n: load(d) })).sort((a, b) => a.n - b.n)[0].d;
  s.waiting.push({ kind: pick([...KINDS]), dock, spot, x: SPOTS[spot].x, y: SPOTS[spot].y - 8, hop: 0, age: 0 });
}

/** Où sont assis les passagers : deux sur le dos, un sur Bébé croco. */
function seat(s: CrocState, i: number): Pt {
  if (i === 2 && s.baby) return { x: s.baby.x, y: s.baby.y - 12 };
  const back = i === 0 ? -10 : -36;
  return { x: s.x + Math.cos(s.angle) * back, y: s.y + Math.sin(s.angle) * back - 14 };
}

function ouch(rt: Rt, fx: AudioFxBridge, from: Pt, text: string): void {
  const s = rt.state;
  if (s.invuln > 0) return;
  const a = Math.atan2(s.y - from.y, s.x - from.x);
  s.vx = Math.cos(a) * 340;
  s.vy = Math.sin(a) * 340;
  s.invuln = 2.6;
  s.spin = 0.7;
  rt.lives -= 1;
  rt.banner = text;
  fx.hit();
  spawnParticles(s.particles, s.x, s.y, 12, { color: '#e0fbff', kind: 'bubble', speed: 120, size: 5, life: 0.7 });
  if (rt.lives <= 0) {
    rt.status = 'gameover';
    rt.statusText = 'Croco a besoin d’une sieste. On recommence ?';
  }
}

const swim = (angle: number, to: number, k: number) => angle + Math.atan2(Math.sin(to - angle), Math.cos(to - angle)) * k;

const engine: ArcadeGameEngine<CrocState> = {
  id: 'crocodile',
  controlScheme: 'dpad-action',
  actionLabel: 'Plonger',
  backdropColors: ['#0f3d3a', '#1d5c4a'],
  instructions: 'Nage vers un passager, puis dépose-le au ponton de la même couleur. Plonge pour passer sous les dangers.',
  createInitial: () => ({
    state: {
      x: 360, y: 470, vx: 0, vy: 0, angle: -Math.PI / 2,
      built: 0, time: 0, invuln: 0, spin: 0, dive: 0, recharge: 0,
      riders: [], waiting: [], leaving: [], spawnIn: 0, baby: null,
      logs: [], logIn: 1.5, whirls: [], hippos: [], hippoIn: 3, fruits: [], fruitIn: 8,
      boss: null, bossSeen: false, bye: null, nuts: [], popups: [], particles: [],
    },
    score: 0, lives: 5, maxLives: 5, level: 1, count: 0,
    status: 'playing', statusText: '', banner: null,
    metrics: [{ label: 'À bord', value: '0/2' }],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    const level = rt.level;
    if (s.built !== level) build(s, level);
    s.time += dt;
    s.invuln = Math.max(0, s.invuln - dt);
    s.spin = Math.max(0, s.spin - dt);
    stepFloatingPopups(s.popups, dt);
    stepParticles(s.particles, dt);

    /* nager */
    let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    if (!dx && !dy && input.pointerDown && input.pointerX !== null && input.pointerY !== null) {
      dx = input.pointerX - s.x;
      dy = input.pointerY - s.y;
      if (Math.hypot(dx, dy) < 14) dx = dy = 0;
    }
    const len = Math.hypot(dx, dy) || 1;
    const speed = s.dive > 0 ? 235 : 180;
    const grip = Math.min(1, dt * (s.spin > 0 ? 1.6 : 6.5));
    s.vx += ((dx / len) * speed - s.vx) * grip;
    s.vy += ((dy / len) * speed - s.vy) * grip;
    if (dx || dy) s.angle = swim(s.angle, Math.atan2(dy, dx), Math.min(1, dt * 9));
    s.x += (s.vx + (level >= 5 && s.dive <= 0 ? 34 : 0)) * dt;
    s.y += s.vy * dt;

    /* plonger */
    const wasDiving = s.dive > 0;
    s.dive = Math.max(0, s.dive - dt);
    if (wasDiving && s.dive <= 0) {
      s.recharge = RECHARGE;
      fx.splash();
      spawnParticles(s.particles, s.x, s.y, 10, { color: '#ffffff', kind: 'bubble', speed: 100, size: 5, life: 0.5 });
    } else if (s.dive <= 0) {
      s.recharge = Math.max(0, s.recharge - dt);
      if (input.justAction && s.recharge <= 0) {
        s.dive = DIVE;
        fx.play([{ f: 420, to: 150, dur: 0.28, gain: 0.1 }, { f: 700, to: 300, dur: 0.3, gain: 0.08, noise: true }]);
        spawnParticles(s.particles, s.x, s.y, 8, { color: '#d9fbff', kind: 'bubble', speed: 70, size: 4, life: 0.6 });
      }
    }
    const under = s.dive > 0;

    /* rives et îlots */
    s.x = clamp(s.x, 44, ARCADE_W - 44);
    s.y = clamp(s.y, TOP + 24, BOTTOM - 24);
    for (const isle of ISLETS) {
      const d = far(s, isle);
      const min = isle.r + 24;
      if (d < min) {
        const k = min / (d || 1);
        s.x = isle.x + (s.x - isle.x) * k;
        s.y = isle.y + (s.y - isle.y) * k;
      }
    }
    if (s.baby) {
      const b = s.baby;
      const to = { x: s.x - Math.cos(s.angle) * 74, y: s.y - Math.sin(s.angle) * 74 };
      const d = far(b, to);
      if (d > 3) b.angle = swim(b.angle, Math.atan2(to.y - b.y, to.x - b.x), Math.min(1, dt * 8));
      const k = Math.min(1, dt * 4.5);
      b.x += (to.x - b.x) * k;
      b.y += (to.y - b.y) * k;
      // il reste dans l'eau et ne grimpe pas sur Croco
      const gap = Math.max(1, far(b, s));
      if (gap < 58) { b.x += ((b.x - s.x) / gap) * (58 - gap); b.y += ((b.y - s.y) / gap) * (58 - gap); }
      b.x = clamp(b.x, 26, ARCADE_W - 26);
      b.y = clamp(b.y, TOP + 16, BOTTOM - 16);
    }

    /* passagers */
    if (s.waiting.length < Math.min(4, level + 1)) {
      s.spawnIn -= dt;
      if (s.spawnIn <= 0) {
        addWaiting(s, level);
        s.spawnIn = 0.7;
      }
    }
    for (let i = s.waiting.length - 1; i >= 0; i--) {
      const w = s.waiting[i];
      w.age += dt;
      if (under || s.riders.length >= seats(level) || far(s, SPOTS[w.spot]) > 74) continue;
      s.waiting.splice(i, 1);
      s.riders.push({ kind: w.kind, dock: w.dock, x: w.x, y: w.y, hop: 1 });
      fx.jump();
      s.popups.push({ x: w.x, y: w.y - 30, text: 'Hop !', color: DOCKS[w.dock].color, life: 0.9 });
    }
    s.riders.forEach((r, i) => {
      const to = seat(s, i);
      r.hop = Math.max(0, r.hop - dt * 2.8);
      const k = r.hop > 0 ? Math.min(1, dt * 11) : 1;
      r.x += (to.x - r.x) * k;
      r.y += (to.y - r.y) * k;
    });
    let landed = 0;
    for (let i = s.riders.length - 1; i >= 0; i--) {
      const r = s.riders[i];
      const dock = DOCKS[r.dock];
      if (under || r.hop > 0 || far(s, dock) > 66) continue;
      s.riders.splice(i, 1);
      s.leaving.push({ ...r, hop: 1 });
      landed += 1;
      rt.count = (rt.count ?? 0) + 1;
      rt.score += 100 * landed;
      s.popups.push({ x: dock.x, y: dock.y - 20 - landed * 16, text: landed > 1 ? `Merci ×${landed} !` : 'Merci !', color: '#fff7c2', life: 1.2 });
      spawnParticles(s.particles, dock.x, dock.y, 12, { color: dock.color, speed: 120, size: 5, life: 0.7 });
    }
    if (landed) fx.play([0, 1, 2].map((i) => ({ f: [523, 659, 784][i] * (landed > 1 ? 1.12 : 1), dur: 0.16, at: i * 0.08, gain: 0.09, type: 'triangle' as const })));
    for (let i = s.leaving.length - 1; i >= 0; i--) {
      const r = s.leaving[i];
      const dock = DOCKS[r.dock];
      r.hop -= dt * 0.8;
      r.x += (dock.x - r.x) * Math.min(1, dt * 7);
      r.y += (dock.y + (dock.y < 320 ? -46 : 40) - r.y) * Math.min(1, dt * 7);
      if (r.hop <= 0) s.leaving.splice(i, 1);
    }

    /* troncs */
    if (level >= 2) {
      s.logIn -= dt;
      if (s.logIn <= 0 && s.logs.length < 2 + Math.floor(level / 3)) {
        const y = pick(LANES);
        if (!s.logs.some((l) => l.y === y && l.x < 200)) s.logs.push({ x: -70, y, v: 58 + Math.min(level, 4) * 7, hit: false });
        s.logIn = Math.max(2.4, 5.2 - Math.min(level, 4) * 0.4);
      }
    }
    for (let i = s.logs.length - 1; i >= 0; i--) {
      const l = s.logs[i];
      l.x += l.v * dt;
      if (l.x > ARCADE_W + 80) { s.logs.splice(i, 1); continue; }
      const gap = Math.hypot(Math.max(0, Math.abs(s.x - l.x) - 40), s.y - l.y);
      if (!under && gap < 31) ouch(rt, fx, { x: l.x, y: l.y }, 'Boum, un tronc ! Plonge pour passer dessous.');
    }

    /* tourbillons : ils tirent moins fort que Croco ne nage */
    s.whirls.forEach((w, i) => {
      if (level >= 5) {
        w.x = w.cx + Math.sin(s.time * 0.5 + i * 2) * 8;
        w.y = w.cy + Math.cos(s.time * 0.4 + 3 + i * 2) * 70;
      }
      const d = far(s, w);
      if (under || d > 98) return;
      if (d < 24) { ouch(rt, fx, w, 'Le tourbillon t’a fait tourner ! Plonge dessous.'); return; }
      const pull = 30 + (98 - d) * 1.1;
      s.x += ((w.x - s.x) / d) * pull * dt;
      s.y += ((w.y - s.y) / d) * pull * dt;
    });

    /* hippos */
    if (level >= 4) {
      s.hippoIn -= dt;
      if (s.hippoIn <= 0 && s.hippos.length < 1) {
        const free = HIPPO_SPOTS.filter((p) => !s.hippos.some((h) => far(h, p) < 60) && (!s.boss || far(s.boss, p) > 120));
        s.hippos.push({ ...pick(free), t: 0, bit: false });
        s.hippoIn = 4.8;
        fx.play([{ f: 110, to: 90, dur: 0.35, gain: 0.08, type: 'triangle' }]);
      }
    }
    for (let i = s.hippos.length - 1; i >= 0; i--) {
      const h = s.hippos[i];
      const before = h.t;
      h.t += dt;
      if (before < HIPPO_WARN && h.t >= HIPPO_WARN) fx.play([{ f: 105, to: 165, dur: 0.4, gain: 0.12, type: 'sawtooth' }, { f: 165, to: 80, dur: 0.6, at: 0.4, gain: 0.1, type: 'sawtooth' }]);
      const open = h.t > HIPPO_WARN && h.t < HIPPO_WARN + HIPPO_YAWN;
      if (open && !under && far(s, h) < 54) ouch(rt, fx, h, 'Oups, l’hippo bâille ! Écarte-toi des bulles.');
      if (h.t > HIPPO_WARN + HIPPO_YAWN + 0.6) s.hippos.splice(i, 1);
    }

    /* mangues et cœurs au fil de l'eau */
    s.fruitIn -= dt;
    if (s.fruitIn <= 0) {
      s.fruitIn = 9;
      s.fruits.push({ x: 130 + Math.random() * 460, y: pick([170, 250, 390, 470]), heart: rt.lives < rt.maxLives, life: 9 });
    }
    for (let i = s.fruits.length - 1; i >= 0; i--) {
      const f = s.fruits[i];
      f.life -= dt;
      if (far(s, f) < 46 && !under) {
        if (f.heart && rt.lives < rt.maxLives) rt.lives += 1;
        rt.score += 50;
        s.popups.push({ x: f.x, y: f.y - 16, text: f.heart ? '+1 vie' : 'Miam !', color: f.heart ? '#ffb3c1' : '#ffd86b', life: 1 });
        fx.bonus();
        f.life = 0;
      }
      if (f.life <= 0) s.fruits.splice(i, 1);
    }

    /* Capitaine Crabe */
    // à mi-chemin (bossTime de levels.ts ferait une boucle d'imports)
    if (!s.bossSeen && level >= 4 && level % 2 === 0 && (rt.count ?? 0) >= (rt.goal ?? 0) / 2) {
      const hp = 3;
      s.bossSeen = true;
      s.boss = { x: 360, y: 205, hp, maxHp: hp, invuln: 1, throwIn: 2.4, angle: -Math.PI / 2, under: false };
      rt.banner = 'Le Capitaine Crabe ! Plonge sous son radeau.';
      fx.warn();
    }
    const b = s.boss;
    if (b) {
      b.invuln = Math.max(0, b.invuln - dt);
      b.angle += dt * (0.24 + level * 0.02);
      b.x = 360 + Math.cos(b.angle) * 240;
      b.y = 320 + Math.sin(b.angle) * 146;
      const d = far(s, b);
      if (under && d < 50 && !b.under && b.invuln <= 0) {
        b.hp -= 1;
        b.invuln = 0.6;
        b.under = true;
        rt.score += 150;
        (fx.bossHit ?? fx.good)();
        s.popups.push({ x: b.x, y: b.y - 44, text: 'Ça tangue !', color: '#fff7c2', life: 1.1 });
        spawnParticles(s.particles, b.x, b.y, 14, { color: '#ffffff', kind: 'bubble', speed: 140, size: 6, life: 0.7 });
        if (b.hp <= 0) {
          s.boss = null;
          s.nuts = [];
          s.bye = { x: b.x, y: b.y, t: 0 };
          rt.score += 400;
          rt.banner = 'Bravo ! Le Capitaine Crabe rentre à la nage.';
          fx.win();
        }
      }
      if (!under) b.under = false;
      if (!under && d < 60) {
        s.x = b.x + ((s.x - b.x) / (d || 1)) * 60;
        s.y = b.y + ((s.y - b.y) / (d || 1)) * 60;
      }
      b.throwIn -= dt;
      if (s.boss && b.throwIn <= 0) {
        b.throwIn = 2.9;
        s.nuts.push({ x: s.x, y: s.y, fromX: b.x, fromY: b.y, t: 0 });
        fx.play([{ f: 300, to: 620, dur: 0.25, gain: 0.07, type: 'triangle' }]);
      }
    }
    for (let i = s.nuts.length - 1; i >= 0; i--) {
      const n = s.nuts[i];
      n.t += dt;
      if (n.t < NUT_FALL) continue;
      s.nuts.splice(i, 1);
      fx.splash();
      spawnParticles(s.particles, n.x, n.y, 10, { color: '#e6fdff', kind: 'bubble', speed: 110, size: 5, life: 0.5 });
      if (!under && far(s, n) < 42) ouch(rt, fx, n, 'Ploc, une noix de coco ! Nage plus loin.');
    }
    if (s.bye && (s.bye.t += dt) > 3) s.bye = null;

    rt.metrics = [
      { label: 'À bord', value: `${s.riders.length}/${seats(level)}`, tone: s.riders.length ? 'good' : 'normal' },
    ];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const dusk = rt.level >= 6;
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    still(ctx, dusk ? 'fleuve-soir' : 'fleuve', (g) => paintRiver(g, dusk));
    drawWater(ctx, s, rt.level);
    for (const w of s.whirls) drawWhirl(ctx, w, s.time);
    for (const f of s.fruits) drawFruit(ctx, f, s.time);
    DOCKS.slice(0, docksOpen(rt.level)).forEach((d, i) => drawDock(ctx, d, s.riders.some((r) => r.dock === i), s.time));

    const under = s.dive > 0;
    if (under) drawCrocs(ctx, s);
    for (const l of s.logs) drawLog(ctx, l, s.time);
    for (const h of s.hippos) drawHippo(ctx, h);
    if (s.boss) drawRaft(ctx, s.boss, s.time);
    if (!under) drawCrocs(ctx, s);
    still(ctx, dusk ? 'rives-soir' : 'rives', (g) => paintBanks(g, dusk));
    for (const isle of ISLETS) drawPalm(ctx, isle, s.time);
    DOCKS.slice(0, docksOpen(rt.level)).forEach((d) => drawFlag(ctx, d, s.time));

    for (const w of s.waiting) {
      const jump = Math.abs(Math.sin(s.time * 4 + w.spot)) * 5;
      drawCritter(ctx, w.kind, w.x, w.y - jump, 1.15 * Math.min(1, w.age * 4), DOCKS[w.dock].color, s.time);
      if (w.age > 0.25) drawBubble(ctx, w.x + 27, w.y - 31 + Math.sin(s.time * 3 + w.spot) * 2, DOCKS[w.dock]);
    }
    for (const r of s.leaving) drawCritter(ctx, r.kind, r.x, r.y - Math.abs(Math.sin(r.hop * 9)) * 9, 1.15 * Math.min(1, r.hop * 3), DOCKS[r.dock].color, s.time);
    if (s.bye) drawBye(ctx, s.bye);
    for (const n of s.nuts) drawNut(ctx, n);
    drawGuide(ctx, s);
    if (dusk) {
      ctx.fillStyle = 'rgba(54, 24, 92, 0.16)';
      ctx.fillRect(0, 0, ARCADE_W, ARCADE_H);
      for (let i = 0; i < 16; i++) {
        const x = seeded(i) * ARCADE_W + Math.sin(s.time * 0.6 + i) * 26;
        const y = seeded(i + 50) * ARCADE_H + Math.cos(s.time * 0.8 + i * 2) * 18;
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(s.time * 2.4 + i * 1.7);
        oval(ctx, x, y, 8, 8, 'rgba(255, 233, 120, 0.35)');
        oval(ctx, x, y, 2.6, 2.6, '#fff6b0');
      }
      ctx.globalAlpha = 1;
    }
    drawParticles(ctx, s.particles);
    drawFloatingPopups(ctx, s.popups);
    if (s.boss) drawBossHealthBar(ctx, 'Capitaine Crabe', s.boss.hp, s.boss.maxHp, '#ff8a4c');
    ctx.restore();
  },
};

/* ================= DESSIN ================= */
function paintRiver(g: Ctx, dusk: boolean): void {
  const w = g.createLinearGradient(0, 60, 0, 580);
  const c = dusk ? ['#4c4a86', '#c9728a', '#4c4a86'] : ['#2f9c93', '#57c4ae', '#2f9c93'];
  w.addColorStop(0, c[0]); w.addColorStop(0.5, c[1]); w.addColorStop(1, c[2]);
  g.fillStyle = w;
  g.fillRect(0, 0, ARCADE_W, ARCADE_H);
  // fonds sableux
  for (let i = 0; i < 12; i++) oval(g, seeded(i + 3) * 720, 150 + seeded(i + 90) * 340, 50 + seeded(i) * 60, 16 + seeded(i + 7) * 16, dusk ? 'rgba(255, 196, 160, 0.10)' : 'rgba(226, 246, 190, 0.16)');
  for (const { x, y, r } of ISLETS) {
    oval(g, x, y + 4, r + 17, r + 14, dusk ? 'rgba(255, 214, 180, 0.25)' : 'rgba(224, 255, 240, 0.35)');
    oval(g, x, y, r + 5, r + 2, '#e9cf92', 2.5, 0, '#a77f45');
    oval(g, x, y - 3, r - 6, r - 10, dusk ? '#5f8f56' : '#7fc05c');
    for (let i = 0; i < 9; i++) oval(g, x + (seeded(i + x) - 0.5) * r * 1.2, y + (seeded(i + y + 9) - 0.5) * r, 2, 1.5, '#ffffff66');
  }
}
/** Rives, racines de palétuviers et feuillages, par-dessus l'eau. */
function paintBanks(g: Ctx, dusk: boolean): void {
  const leaf = dusk ? ['#2c4a4f', '#3c6156', '#517a5c'] : ['#2e7d4a', '#46a052', '#74c25c'];
  for (const side of [0, 1]) {
    g.save();
    if (side) { g.translate(0, ARCADE_H); g.scale(1, -1); }
    // racines arquées, qui trempent dans l'eau
    for (let i = 0; i < 22; i++) {
      const x = i * 34 + seeded(i + side * 40) * 14;
      if ([180, 540, 360, 66, 654].some((d) => Math.abs(d - x) < 46)) continue;
      const h = 100 + seeded(i + 20) * 16;
      g.beginPath();
      g.moveTo(x, 60); g.quadraticCurveTo(x - 16, 80, x - 13, h);
      g.moveTo(x, 60); g.quadraticCurveTo(x + 18, 80, x + 15, h - 6);
      paint(g, null, 8, '#5b3b22'); paint(g, null, 4.4, dusk ? '#7d5846' : '#99683c');
    }
    // plage
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(0, 74);
    for (let x = 0; x <= 720; x += 60) g.quadraticCurveTo(x + 30, 84 + seeded(x + side) * 12, x + 60, 74);
    g.lineTo(720, 0); g.closePath();
    paint(g, dusk ? '#c79a7a' : '#ecd39a', 3, '#a77f45');
    // feuillage : trois rangs de touffes, le plus clair devant
    leaf.forEach((color, row) => {
      for (let i = 0; i < 15; i++) {
        const x = i * 52 + row * 17 - 8;
        const y = 34 - row * 15 + seeded(i * 3 + row + side * 9) * 10;
        if (row === 0) oval(g, x, y, 34, 25, color, 3, 0, '#1f4a34');
        else oval(g, x, y, 31, 22, color);
        if (row === 2) oval(g, x - 8, y + 6, 9, 5, 'rgba(255,255,255,0.16)');
      }
    });
    for (let i = 0; i < 9; i++) {
      const x = 28 + i * 82 + seeded(i + 77) * 22;
      const y = 34 + seeded(i + side * 13) * 12;
      for (let k = 0; k < 5; k++) oval(g, x + Math.cos(k * 1.26) * 5, y + Math.sin(k * 1.26) * 5, 3.6, 3.6, ['#ff9ec4', '#ffd45c', '#ffffff'][i % 3]);
      oval(g, x, y, 2.4, 2.4, '#f08a3c');
    }
    g.restore();
  }
}
function drawWater(ctx: Ctx, s: CrocState, level: number): void {
  const drift = s.time * (level >= 5 ? 58 : 20);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i < 26; i++) {
    const x = ((seeded(i) * 800 + drift * (0.7 + seeded(i + 9) * 0.6)) % 800) - 40;
    const y = 130 + seeded(i + 31) * 380 + Math.sin(s.time + i) * 3;
    const w = level >= 5 ? 20 : 11;
    ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x - w / 2, y - 5, x, y);
    ctx.quadraticCurveTo(x + w / 2, y + 5, x + w, y);
  }
  ctx.stroke();
  // poissons en ombre, au fond
  for (let i = 0; i < 5; i++) {
    const x = ((i * 190 + s.time * (24 + i * 6)) % 820) - 50;
    const y = 160 + i * 78 + Math.sin(s.time * 0.9 + i) * 14;
    const wag = Math.sin(s.time * 9 + i) * 4;
    ctx.fillStyle = 'rgba(10, 60, 66, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, 12, 5, 0, 0, Math.PI * 2);
    ctx.moveTo(x - 10, y); ctx.lineTo(x - 20, y - 6 + wag); ctx.lineTo(x - 20, y + 6 + wag);
    ctx.fill();
  }
}
function drawWhirl(ctx: Ctx, w: Pt, time: number): void {
  ctx.save();
  ctx.translate(w.x, w.y);
  oval(ctx, 0, 0, 96, 96, 'rgba(12, 82, 104, 0.13)');
  oval(ctx, 0, 0, 58, 58, 'rgba(12, 72, 98, 0.22)');
  oval(ctx, 0, 0, 27, 27, 'rgba(8, 48, 74, 0.55)');
  ctx.rotate(time * 2.6);
  for (let arm = 0; arm < 3; arm++) {
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const r = 10 + i * 4.8;
      const a = arm * 2.094 - i * 0.2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  oval(ctx, 0, 0, 9, 9, '#0b3350');
  ctx.restore();
}
function drawFruit(ctx: Ctx, f: Pt & { heart: boolean; life: number }, time: number): void {
  ctx.save();
  ctx.translate(f.x, f.y + Math.sin(time * 3) * 2);
  ctx.globalAlpha = f.life < 2 ? 0.55 + 0.45 * Math.sin(time * 12) : 1;
  oval(ctx, 0, 6, 26, 18, '#3f9a55', 2.4, 0, '#1f5a34');
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(24, -2); ctx.lineTo(24, 12); ctx.closePath(); paint(ctx, '#44b0a2');
  if (f.heart) shape(ctx, 'M0,12C-18,0 -13,-14 -5,-13C-2,-13 0,-10 0,-8C0,-10 2,-13 5,-13C13,-14 18,0 0,12Z', '#ff6f86', 2.6);
  else {
    oval(ctx, 0, -1, 12, 14, '#ffb52e', 2.6, 0.5);
    oval(ctx, 5, 3, 5, 8, '#ff7d45', 0, 0.5);
    oval(ctx, -4, -6, 3, 2, 'rgba(255,255,255,0.6)', 0, -0.6);
    oval(ctx, 8, -14, 7, 3, '#5fbf4a', 1.6, -0.5);
  }
  ctx.restore();
}
function drawDock(ctx: Ctx, d: (typeof DOCKS)[number], wanted: boolean, time: number): void {
  const up = d.y < 320 ? 1 : -1;
  ctx.save();
  ctx.translate(d.x, d.y);
  if (wanted) {
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(time * 6);
    oval(ctx, 0, up * 20, 62 + Math.sin(time * 6) * 5, 34, null, 6, 0, '#ffffff');
    oval(ctx, 0, up * 20, 62 + Math.sin(time * 6) * 5, 34, null, 3, 0, d.color);
    ctx.globalAlpha = 1;
  }
  ctx.scale(1, up);
  for (const x of [-32, 32]) oval(ctx, x, 20, 6, 6, '#7a4e2b', 2.4);
  ctx.beginPath(); ctx.roundRect(-38, -44, 76, 64, 6); paint(ctx, '#d59a58', 3);
  ctx.beginPath();
  for (const y of [-29, -14, 1]) { ctx.moveTo(-35, y); ctx.lineTo(35, y); }
  paint(ctx, null, 2, '#a26c38');
  // tapis à la couleur du ponton
  ctx.beginPath(); ctx.roundRect(-26, -38, 52, 50, 8); paint(ctx, d.color, 2.4);
  ctx.beginPath(); ctx.roundRect(-20, -32, 40, 38, 6); paint(ctx, null, 2, 'rgba(255,255,255,0.65)');
  ctx.scale(1, up);
  sign(ctx, d.sign, 0, -13 * up, 26);
  ctx.restore();
}
function sign(ctx: Ctx, text: string, x: number, y: number, size: number, color = '#ffffff'): void {
  ctx.font = `800 ${size}px Andika, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + size * 0.04);
}
function drawFlag(ctx: Ctx, d: (typeof DOCKS)[number], time: number): void {
  const y = d.y < 320 ? d.y - 34 : d.y + 58;
  ctx.save();
  ctx.translate(d.x - 46, y);
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -48); paint(ctx, null, 6.5); paint(ctx, null, 3, '#e8c48a');
  const f = Math.sin(time * 4 + d.x) * 4;
  ctx.beginPath(); ctx.moveTo(1, -47); ctx.quadraticCurveTo(15, -52 + f, 31, -45 + f); ctx.lineTo(24, -34 + f); ctx.lineTo(31, -23 + f); ctx.quadraticCurveTo(15, -29 + f, 1, -24); ctx.closePath();
  paint(ctx, d.color, 2.6);
  sign(ctx, d.sign, 13, -36 + f * 0.5, 15);
  ctx.restore();
}
function drawPalm(ctx: Ctx, isle: Pt & { r: number }, time: number): void {
  ctx.save();
  ctx.translate(isle.x - 24, isle.y + 4);
  const sway = Math.sin(time * 1.2 + isle.x) * 3;
  const tx = -10 + sway;
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(-8, -14, tx, -36); paint(ctx, null, 11); paint(ctx, null, 6.4, '#b57a42');
  for (let i = 0; i < 6; i++) {
    const a = -2.9 + i * 0.52;
    const ex = tx + Math.cos(a) * 31;
    const ey = -36 + Math.sin(a) * 17 + 15;
    ctx.beginPath(); ctx.moveTo(tx, -36); ctx.quadraticCurveTo(tx + Math.cos(a) * 20, -54 + Math.sin(a) * 10, ex, ey); ctx.quadraticCurveTo(tx + Math.cos(a) * 14, -38 + Math.sin(a) * 6, tx, -36);
    paint(ctx, i % 2 ? '#4fae54' : '#72c95c', 2.2, '#23603a');
  }
  oval(ctx, tx - 4, -33, 4.4, 4.4, '#8a5a30', 1.8);
  oval(ctx, tx + 5, -32, 4.4, 4.4, '#8a5a30', 1.8);
  ctx.restore();
}
function drawLog(ctx: Ctx, l: Pt, time: number): void {
  ctx.save();
  ctx.translate(l.x, l.y + Math.sin(time * 2.4 + l.y) * 2);
  oval(ctx, 5, 9, 62, 19, 'rgba(8, 52, 60, 0.25)');
  ctx.beginPath(); ctx.moveTo(-60, -14); ctx.quadraticCurveTo(-82, 0, -60, 14); paint(ctx, null, 2.5, 'rgba(255,255,255,0.6)');
  ctx.beginPath(); ctx.roundRect(-54, -17, 108, 34, 15); paint(ctx, '#a0683a', 3.2);
  ctx.beginPath(); ctx.moveTo(-40, -7); ctx.lineTo(8, -7); ctx.moveTo(-20, 2); ctx.lineTo(24, 2); ctx.moveTo(-42, 9); ctx.lineTo(-10, 9); paint(ctx, null, 2.2, '#7a4a26');
  oval(ctx, 43, 0, 11, 15, '#e8bd84', 2.8);
  oval(ctx, 43, 0, 5.5, 8, null, 1.8, 0, '#b07b42');
  oval(ctx, -14, -15, 15, 6, '#78bd55', 2, 0, '#2f6b35');
  oval(ctx, 9, -20, 5, 4, '#ff8f8f', 1.8);
  ctx.restore();
}
/** Hippo vu de dessus : des bulles d'abord, puis la grande bouche. */
function drawHippo(ctx: Ctx, h: Hippo): void {
  const open = clamp((h.t - HIPPO_WARN) * 5, 0, 1) * clamp((HIPPO_WARN + HIPPO_YAWN + 0.2 - h.t) * 5, 0, 1);
  const rise = Math.min(1, h.t * 1.6) * clamp((HIPPO_WARN + HIPPO_YAWN + 0.6 - h.t) * 2.5, 0, 1);
  ctx.save();
  ctx.translate(h.x, h.y);
  if (h.t < HIPPO_WARN) {
    const r = 58;
    ctx.setLineDash([9, 8]);
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(h.t * 14);
    oval(ctx, 0, 0, r, r, 'rgba(255, 120, 90, 0.16)', 3.5, 0, '#fff0c8');
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    for (let i = 0; i < 7; i++) {
      const k = (h.t * 1.5 + i * 0.37) % 1;
      oval(ctx, Math.cos(i * 2.4) * 40, Math.sin(i * 2.4) * 34 - k * 12, 3 + k * 6, 3 + k * 6, `rgba(255,255,255,${0.5 - k * 0.4})`, 1.8, 0, 'rgba(255,255,255,0.8)');
    }
  }
  ctx.globalAlpha = rise;
  ctx.scale(0.8 + rise * 0.2, 0.8 + rise * 0.2);
  oval(ctx, 0, 6, 50, 46, 'rgba(8, 52, 60, 0.28)');
  const body = '#a792b8';
  for (const k of [-1, 1]) {
    oval(ctx, k * 27, -36, 9, 11, body, 3, k * 0.5);
    oval(ctx, k * 27, -35, 4, 6, '#f0b6c4', 0, k * 0.5);
  }
  oval(ctx, 0, -14, 35, 30, body, 3.2);
  for (const k of [-1, 1]) {
    if (open > 0.3) {
      ctx.beginPath(); ctx.arc(k * 15, -23, 6, Math.PI * 1.1, Math.PI * 1.9); paint(ctx, null, 3.2);
    } else {
      oval(ctx, k * 15, -24, 5.6, 7, '#2b1810');
      oval(ctx, k * 15 - 2, -27, 2.4, 2.4, '#fff');
    }
  }
  const mh = 21 + open * 15;
  oval(ctx, 0, 14 + open * 6, 42, mh, '#c3aecb', 3.2);
  if (open > 0.05) {
    oval(ctx, 0, 19 + open * 6, 32, mh * 0.74 * open, '#a2404e', 2.8);
    oval(ctx, 0, 30 + open * 7, 19, 10 * open, '#ff8fa3');
    for (const [x, y, d] of [[-19, 2, 1], [19, 2, 1], [-15, 41, -1], [15, 41, -1]] as const) {
      ctx.beginPath(); ctx.roundRect(x - 5, 8 + (y - 2) * open - (d < 0 ? 10 * open : 0), 10, 11 * open, 4); paint(ctx, '#fffdf2', 2);
    }
  }
  for (const k of [-1, 1]) {
    oval(ctx, k * 12, 1 - open * 5, 4, 5, '#5e4a6e', 0, k * -0.3);
    oval(ctx, k * 32, 10, 6, 4, 'rgba(255, 120, 140, 0.5)');
  }
  ctx.restore();
}
const LIMBS = [[15, 1], [15, -1], [-14, 1], [-14, -1]] as const;
/** Le crocodile vu du dessus, tourné vers `angle` : longue queue qui ondule, pattes qui pagaient, gros yeux en bosses. */
function drawCroc(ctx: Ctx, p: Pt & { angle: number }, k: number, time: number, move: number, blink: boolean, under: boolean): void {
  const g = '#6fae4e';
  const dark = '#47803a';
  ctx.save();
  ctx.translate(p.x, p.y);
  if (!under) {
    ctx.save(); ctx.translate(4, 8); ctx.rotate(p.angle); oval(ctx, 0, 0, 58 * k, 20 * k, 'rgba(8, 52, 60, 0.26)'); ctx.restore();
  }
  ctx.rotate(p.angle);
  ctx.scale(k, k);
  const wag = (i: number) => Math.sin(time * (4 + move * 6) - i * 0.75) * i * (0.9 + move * 1.1);
  const spine = Array.from({ length: 8 }, (_, i) => ({ x: -20 - i * 8.4, y: wag(i), r: 15.5 - i * 1.75 }));
  LIMBS.forEach(([x, side], i) => {
    const a = Math.sin(time * (3 + move * 7) + i * 1.6) * (0.18 + move * 0.4);
    ctx.save(); ctx.translate(x, side * 13); ctx.rotate(side * (0.9 + a) + (x < 0 ? side * 0.5 : 0));
    oval(ctx, 9, 0, 11, 5.6, dark, 2.8);
    ctx.beginPath();
    for (const t of [-3.5, 0, 3.5]) { ctx.moveTo(17, t); ctx.lineTo(21, t * 1.3); }
    paint(ctx, null, 2.4);
    ctx.restore();
  });
  // contour puis couleur : queue et corps d'un seul tenant
  for (const c of spine) oval(ctx, c.x, c.y, c.r + 1.5, c.r + 1.5, INK);
  oval(ctx, 0, 0, 29.5, 20.5, INK);
  for (const c of spine) oval(ctx, c.x, c.y, c.r - 1.5, c.r - 1.5, g);
  oval(ctx, 0, 0, 26.5, 17.5, g);
  oval(ctx, 0, -9, 17, 4.5, 'rgba(255, 255, 255, 0.2)');
  for (const c of [{ x: 12, y: 0, r: 15 }, { x: 0, y: 0, r: 15 }, { x: -12, y: 0, r: 15 }, ...spine.slice(1, 7)]) {
    const z = c.r * 0.34 + 1;
    ctx.beginPath(); ctx.moveTo(c.x + z, c.y); ctx.lineTo(c.x - z, c.y - z); ctx.lineTo(c.x - z * 0.4, c.y); ctx.lineTo(c.x - z, c.y + z); ctx.closePath();
    paint(ctx, dark, 1.6, '#33591f');
  }
  // tête : museau long et rond, dents qui dépassent de chaque côté
  ctx.translate(26, 0);
  ctx.rotate(Math.sin(time * (4 + move * 6) + 1) * 0.06 * (1 + move));
  for (const side of [-1, 1]) for (const x of [21, 30, 39]) oval(ctx, x, side * (x > 35 ? 12 : 11.4), 3.2, 3.6, '#ffffff', 1.8);
  shape(ctx, 'M-4,-15C2,-21 12,-20 18,-13C26,-10 34,-12 42,-12C52,-12 56,-6 56,0C56,6 52,12 42,12C34,12 26,10 18,13C12,20 2,21 -4,15C-8,10 -8,-10 -4,-15Z', g, 3);
  oval(ctx, 34, 0, 13, 4.6, 'rgba(255, 255, 255, 0.16)');
  for (const side of [-1, 1]) {
    oval(ctx, 48, side * 5, 2.4, 1.9, '#33591f');
    oval(ctx, 17, side * 11, 4, 2.6, 'rgba(255, 120, 130, 0.75)');
    oval(ctx, 5, side * 12, 9, 8.4, '#83c25e', 2.6);
    if (blink) { ctx.beginPath(); ctx.moveTo(3, side * 7.6); ctx.quadraticCurveTo(9, side * 12, 3, side * 16.4); paint(ctx, null, 2.6); }
    else {
      oval(ctx, 7, side * 12, 5.6, 6, '#ffffff', 1.4);
      oval(ctx, 8.4, side * 12, 3.8, 4.4, '#2b1810');
      oval(ctx, 9.6, side * 12 - 1.8, 1.5, 1.5, '#ffffff');
    }
  }
  ctx.restore();
}
function drawCrocs(ctx: Ctx, s: CrocState): void {
  const under = s.dive > 0;
  const move = clamp(Math.hypot(s.vx, s.vy) / 180, 0, 1);
  const blink = s.spin > 0 || s.time % 3.4 < 0.14;
  ctx.save();
  if (under) ctx.globalAlpha = 0.55;
  else if (s.invuln > 0 && Math.sin(s.time * 22) > 0.2) ctx.globalAlpha = 0.5;
  if (s.baby) drawCroc(ctx, s.baby, 0.62, s.time + 1, move, blink, under);
  drawCroc(ctx, { x: s.x, y: s.y, angle: s.angle + s.spin * 9 }, 1.06, s.time, move, blink, under);
  // recharge de la plongée : un anneau de bulles se remplit
  if (!under && s.recharge > 0) {
    ctx.beginPath(); ctx.arc(s.x, s.y, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - s.recharge / RECHARGE)); paint(ctx, null, 4, 'rgba(255,255,255,0.6)');
  }
  ctx.globalAlpha = 1;
  s.riders.forEach((r) => {
    if (under) oval(ctx, r.x, r.y - 1, 21, 21, 'rgba(210, 248, 255, 0.45)', 2, 0, '#ffffff');
    drawCritter(ctx, r.kind, r.x, r.y - Math.sin(r.hop * Math.PI) * 34, 0.92, DOCKS[r.dock].color, s.time, under);
  });
  ctx.restore();
}
/** Petit passager, foulard à la couleur de son ponton ; joues gonflées sous l'eau. */
function drawCritter(ctx: Ctx, kind: Rider['kind'], x: number, y: number, k: number, scarf: string, time: number, breath = false): void {
  const fur = { singe: '#a96b3e', grenouille: '#8edb5a', oiseau: '#ffd24d', souris: '#b9bfcc' }[kind];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  if (kind === 'singe') {
    ctx.beginPath(); ctx.moveTo(9, 15); ctx.quadraticCurveTo(22, 14, 18 + Math.sin(time * 3) * 2, 3); paint(ctx, null, 5.4); paint(ctx, null, 2.6, fur);
  } else if (kind === 'oiseau') {
    const flap = Math.sin(time * 8) * 0.35;
    for (const m of [-1, 1]) oval(ctx, m * 12, 11, 7, 4.4, '#f0a92e', 2.2, m * (0.6 + flap));
    shape(ctx, 'M-2,-14C-5,-20 -1,-22 1,-17C4,-22 8,-19 3,-13Z', '#ff8a5c', 2);
  } else if (kind === 'souris') for (const m of [-1, 1]) { oval(ctx, m * 11, -11, 8, 8, fur, 2.4); oval(ctx, m * 11, -11, 4.4, 4.4, '#ffc2cf'); }
  if (kind === 'singe') for (const m of [-1, 1]) oval(ctx, m * 13, -2, 5, 5.4, '#eec39a', 2.4);
  oval(ctx, 0, 12, 10, 9.4, fur, 2.4);
  oval(ctx, 0, 14, 5.6, 5.6, 'rgba(255, 250, 235, 0.65)');
  if (kind === 'grenouille') for (const m of [-1, 1]) oval(ctx, m * 7, -11, 5.8, 6, fur, 2.4);
  oval(ctx, 0, -2, 13.4, 12, fur, 2.4);
  if (kind === 'singe') { oval(ctx, -4.4, -2.6, 5.4, 6, '#f3cfa8'); oval(ctx, 4.4, -2.6, 5.4, 6, '#f3cfa8'); oval(ctx, 0, 3, 8.4, 5.4, '#f3cfa8'); }
  const ey = kind === 'grenouille' ? -11 : -3.4;
  const ex = kind === 'grenouille' ? 7 : 5;
  for (const m of [-1, 1]) {
    oval(ctx, m * ex, ey, 2.5, 3.1, '#2b1810');
    oval(ctx, m * ex - 0.8, ey - 1.2, 1.1, 1.1, '#ffffff');
    oval(ctx, m * 9, 2, breath ? 4.2 : 2.6, breath ? 3.8 : 1.7, 'rgba(255, 110, 130, 0.6)');
  }
  if (kind === 'oiseau') shape(ctx, 'M-4,0L4,0L0,6Z', '#ff8a3c', 1.8);
  else if (breath) oval(ctx, 0, 3.6, 1.7, 1.7, '#8c3b30');
  else { ctx.beginPath(); ctx.moveTo(-3.4, 2.4); ctx.quadraticCurveTo(0, 6, 3.4, 2.4); paint(ctx, null, 1.8); }
  if (kind === 'souris') oval(ctx, 0, 0.6, 1.8, 1.4, '#ff7f9c');
  shape(ctx, 'M-10,7C-4,11 4,11 10,7L10.4,11.4C4,15 -4,15 -10.4,11.4ZM4,12L11,20L2.6,19Z', scarf, 1.8);
  ctx.restore();
}
function drawBubble(ctx: Ctx, x: number, y: number, d: (typeof DOCKS)[number]): void {
  oval(ctx, x - 17, y + 17, 3, 3, '#ffffff', 1.8);
  oval(ctx, x - 12, y + 11, 4.6, 4.6, '#ffffff', 2);
  oval(ctx, x, y, 17, 16, '#ffffff', 2.6);
  oval(ctx, x, y, 12.6, 12, d.color);
  sign(ctx, d.sign, x, y, 16);
}
function drawRaft(ctx: Ctx, b: CrabBoss, time: number): void {
  ctx.save();
  ctx.translate(b.x, b.y);
  oval(ctx, 4, 12, 56, 42, 'rgba(8, 52, 60, 0.28)');
  ctx.rotate(Math.sin(time * 2) * 0.06 + (b.invuln > 0 ? Math.sin(time * 34) * 0.16 : 0));
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.roundRect(-46, i * 15 - 8, 92, 16, 8); paint(ctx, i % 2 ? '#c98a4b' : '#dba25f', 2.8); }
  ctx.beginPath(); ctx.moveTo(-30, -37); ctx.lineTo(-30, 37); ctx.moveTo(30, -37); ctx.lineTo(30, 37); paint(ctx, null, 7); paint(ctx, null, 3.6, '#f1dcae');
  // le crabe, bandeau de capitaine et pinces qui claquent
  const snap = Math.sin(time * 7) * 0.2;
  for (const m of [-1, 1]) {
    for (const y of [4, 12, 20]) { ctx.beginPath(); ctx.moveTo(m * 20, y - 2); ctx.quadraticCurveTo(m * 32, y - 4, m * 34, y + 6); paint(ctx, null, 6); paint(ctx, null, 3, '#e8603f'); }
    ctx.save(); ctx.translate(m * 31, -15); ctx.scale(m, 1); ctx.rotate(-0.5 + (b.throwIn < 0.7 ? -0.7 : 0));
    oval(ctx, 5, -5, 11, 9, '#ff7a50', 2.8);
    ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(18, -13 + snap * 10); ctx.lineTo(18, -1); ctx.closePath(); paint(ctx, '#dba25f', 2);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(m * 9, -10); ctx.lineTo(m * 10, -20); paint(ctx, null, 5);
  }
  oval(ctx, 0, 6, 27, 20, '#ff7a50', 3);
  oval(ctx, -9, -1, 8, 4, 'rgba(255, 255, 255, 0.35)', 0, -0.3);
  for (const m of [-1, 1]) {
    oval(ctx, m * 10, -22, 7.4, 8, '#ffffff', 2.4);
    if (b.invuln > 0) { ctx.beginPath(); ctx.moveTo(m * 10 - 4, -26); ctx.lineTo(m * 10 + 4, -18); ctx.moveTo(m * 10 + 4, -26); ctx.lineTo(m * 10 - 4, -18); paint(ctx, null, 2.4); }
    else oval(ctx, m * 9, -21, 3.4, 4.4, '#2b1810');
    oval(ctx, m * 17, 9, 4.4, 2.8, 'rgba(255, 210, 190, 0.8)');
  }
  shape(ctx, 'M-9,11Q0,20 9,11Q0,14 -9,11Z', '#8c3b30', 2);
  shape(ctx, 'M-20,-29C-16,-45 16,-45 20,-29C10,-34 -10,-34 -20,-29Z', '#2f4b7c', 2.8);
  sign(ctx, '⚓', 0, -36, 11, '#ffe08a');
  ctx.restore();
}
/** Battu, il s'en va dans sa bouée en saluant. */
function drawBye(ctx: Ctx, b: Pt & { t: number }): void {
  ctx.save();
  ctx.translate(b.x + b.t * 60, b.y + Math.sin(b.t * 6) * 4);
  ctx.globalAlpha = clamp((3 - b.t) * 1.5, 0, 1);
  oval(ctx, 0, 8, 30, 17, '#ffffff', 3);
  for (let i = 0; i < 6; i += 2) { ctx.beginPath(); ctx.ellipse(0, 8, 23, 12, 0, i * 1.05, i * 1.05 + 1.05); paint(ctx, null, 9, '#ef5b5b'); }
  oval(ctx, 0, 0, 19, 14, '#ff7a50', 2.8);
  for (const m of [-1, 1]) { oval(ctx, m * 7, -14, 5, 5.6, '#ffffff', 2); oval(ctx, m * 7, -13, 2.4, 3, '#2b1810'); }
  oval(ctx, 24, -14 + Math.sin(b.t * 14) * 5, 8, 7, '#ff7a50', 2.6);
  ctx.beginPath(); ctx.moveTo(-5, 3); ctx.quadraticCurveTo(0, 8, 5, 3); paint(ctx, null, 2.2);
  ctx.restore();
}
function drawNut(ctx: Ctx, n: CrocState['nuts'][number]): void {
  const k = n.t / NUT_FALL;
  ctx.globalAlpha = 0.45 + 0.4 * k;
  oval(ctx, n.x, n.y, 42, 42, 'rgba(255, 96, 76, 0.24)', 3.5, 0, '#fff0c8');
  oval(ctx, n.x, n.y, 42 * (1 - k), 42 * (1 - k), null, 3, 0, '#ff6b4c');
  ctx.globalAlpha = 1;
  const x = n.fromX + (n.x - n.fromX) * k;
  const y = n.fromY + (n.y - n.fromY) * k - Math.sin(k * Math.PI) * 120;
  oval(ctx, x, y, 13, 12, '#8a5a30', 2.8, k * 6);
  for (const a of [0, 0.9, -0.9]) oval(ctx, x + Math.cos(k * 6 + a) * 6, y + Math.sin(k * 6 + a) * 6, 1.7, 1.7, '#3a2010');
}
/** Une flèche dit où aller : au ponton du premier passager, sinon vers celui qui attend le plus près. */
function drawGuide(ctx: Ctx, s: CrocState): void {
  const near = [...s.waiting].sort((a, b) => far(s, a) - far(s, b))[0];
  const goal = s.riders.length ? DOCKS[s.riders[0].dock] : near;
  if (!goal || far(s, goal) < 130) return;
  const a = Math.atan2(goal.y - s.y, goal.x - s.x);
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(a);
  ctx.translate(82 + Math.sin(s.time * 6) * 4, 0);
  shape(ctx, 'M16,0L-8,-14L-3,0L-8,14Z', s.riders.length ? DOCKS[s.riders[0].dock].color : '#ffffff', 3);
  ctx.restore();
}

export const crocodile: AnimalGame = {
  meta: {
    id: 'crocodile',
    animalName: 'Crocodile',
    title: 'Croco-Taxi',
    genre: 'Taxi sur le fleuve',
    category: 'action',
    tagline: 'Prends les passagers sur ton dos et dépose-les au ponton de leur couleur.',
    controlsHint: 'Flèches Nager · Espace Plonger',
    accentColor: '#6fae4e',
    cardBg: '#17352a',
    badgeText: 'Taxi',
  },
  engine,
  levels: {
    hints: [
      'Dépose chaque passager au ponton de sa couleur.',
      'Bébé croco t’aide : une place de plus ! Gare aux troncs.',
      'Un tourbillon ! Plonge pour passer dessous.',
      'Des hippos bâillent, et le Capitaine Crabe arrive.',
      'Le courant te pousse. Un quatrième ponton ouvre.',
      'La grande tournée du soir, avec le Capitaine Crabe.',
    ],
    goal: counted('🛟', 9, 2),
  },
  framing: { see: [470, 440] },
  stars: { oneStar: 500, twoStars: 1200, threeStars: 2200 },
  // calypso tranquille, basse qui rebondit
  music: {
    tempoMs: 250,
    melody: [392, 0, 493.88, 523.25, 0, 587.33, 0, 493.88, 440, 0, 523.25, 440, 0, 392, 329.63, 0],
    harmony: [0, 293.66, 0, 293.66, 0, 293.66, 0, 293.66, 0, 261.63, 0, 261.63, 0, 246.94, 0, 246.94],
    bass: [98, 0, 0, 146.83, 0, 0, 98, 0, 130.81, 0, 0, 130.81, 146.83, 0, 146.83, 0],
    wave: 'triangle',
  },
  cry: [{ f: 92, to: 70, dur: 0.42, gain: 0.12, type: 'sawtooth' }, { f: 900, dur: 0.05, at: 0.46, gain: 0.16, noise: true }],
  icon: (
    <>
      <path d="M8 23C6 13 12 8 17 11C20 6 28 6 31 11C36 8 42 13 40 23C44 30 40 41 24 41C8 41 4 30 8 23Z" fill="#6fae4e" stroke="#2f4a22" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M8 31C14 34 34 34 40 31C39 38 33 40.6 24 40.6C15 40.6 9 38 8 31Z" fill="#f1ecb8" />
      <path d="M8 30.6C14 34 34 34 40 30.6" stroke="#2f4a22" strokeWidth="2" strokeLinecap="round" />
      <path d="M13 32.4L15 36L17 33ZM22 33.4L24 37L26 33.4ZM31 33L33 36L35 32.4Z" fill="#fff" stroke="#2f4a22" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="15.5" cy="17" r="4.6" fill="#fff" stroke="#2f4a22" strokeWidth="1.4" />
      <circle cx="32.5" cy="17" r="4.6" fill="#fff" stroke="#2f4a22" strokeWidth="1.4" />
      <circle cx="16.4" cy="17.4" r="2.7" fill="#2b1810" />
      <circle cx="31.6" cy="17.4" r="2.7" fill="#2b1810" />
      <circle cx="20.6" cy="27" r="1.4" fill="#33591f" />
      <circle cx="27.4" cy="27" r="1.4" fill="#33591f" />
      <ellipse cx="11.4" cy="26" rx="2.6" ry="1.7" fill="#ff8f9c" />
      <ellipse cx="36.6" cy="26" rx="2.6" ry="1.7" fill="#ff8f9c" />
    </>
  ),
};
