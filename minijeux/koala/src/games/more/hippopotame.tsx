// Ballon-Mare : une mare en été ; l'hippo renvoie une pastèque avec son museau pour éclater les bulles.
import { ARCADE_H, ARCADE_W, type ArcadeGameEngine } from '../types';
import {
  drawBossHealthBar, drawFloatingPopups, drawParticles, spawnParticles, stepFloatingPopups, stepParticles,
  type AnimParticle, type FloatingPopup,
} from '../bonusVisuals';
import { counted, type AnimalGame, type ArcadeRuntime, type AudioFxBridge } from './kit';
import { clamp, oval, paint, seeded, shape, still } from './crocodile';

type Ctx = CanvasRenderingContext2D;
type Pt = { x: number; y: number };

const LEFT = 132;
const RIGHT = ARCADE_W - LEFT;
const TOP = 62;
/** Ligne du museau ; plus bas, la pastèque file dans les roseaux. */
export const SNOUT = 500;
const LOST = 606;
const R = 15;
const CELL = 54;

type Gift = 'multi' | 'large' | 'lent' | 'coeur';
const GIFTS: Record<Gift, { color: string; text: string }> = {
  multi: { color: '#ff7f96', text: 'Des pastèques en plus !' },
  large: { color: '#b48be0', text: 'Un museau géant !' },
  lent: { color: '#5cc6e8', text: 'Tout doux, la pastèque !' },
  coeur: { color: '#ff6f86', text: 'Un cœur en plus !' },
};
interface Bubble extends Pt { row: number; col: number; kind: 'bulle' | 'nenuphar' | 'galet'; hp: number; gift: Gift | null; hue: number; shake: number; born: number }
interface Ball extends Pt { vx: number; vy: number; spin: number; power: boolean; trail: Pt[] }
interface Thief extends Pt { v: number; ball: Ball | null; t: number }
interface Toad extends Pt { hp: number; maxHp: number; invuln: number; t: number; spitIn: number }

export interface HippoState {
  x: number; y: number; vx: number;
  built: number; time: number;
  balls: Ball[];
  /** La pastèque attend sur le museau, en secondes. */
  hold: number;
  hop: number; hopWait: number; bump: number; muddy: number; wide: number; slow: number;
  bubbles: Bubble[]; rows: number; dry: number; combo: number;
  gifts: Array<Pt & { kind: Gift }>;
  /** Pique-bœuf : prêt à rattraper une pastèque perdue quand `wait` est à 0. */
  bird: (Pt & { wait: number; save: number }) | null;
  thief: Thief | null; thiefIn: number;
  boss: Toad | null; bossSeen: boolean; bye: Pt & { t: number } | null;
  mud: Array<Pt>;
  popups: FloatingPopup[]; particles: AnimParticle[];
}
type Rt = ArcadeRuntime<HippoState>;

const HOP = 0.36;
const SPEEDS = [210, 240, 252, 264, 276, 290];
const half = (s: HippoState, level: number) => (level < 2 ? 76 : 62) * (s.wide > 0 ? 1.45 : 1);
const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
const pace = (s: HippoState, level: number) => SPEEDS[Math.min(5, level - 1)] * (s.slow > 0 ? 0.72 : 1);

/** Une ligne de plus en haut ; les autres descendent d'un cran. */
function addRow(s: HippoState, level: number): void {
  for (const b of s.bubbles) b.row += 1;
  const n = s.rows++;
  const odd = n % 2;
  for (let col = 0; col < 8 - odd; col++) {
    if (seeded(n * 17 + col * 3 + level) < 0.14) continue;
    const roll = Math.random();
    const stone = level >= 5 && n % 3 === 1 && (col === 2 || col === 5 - odd);
    const kind = stone ? 'galet' : level >= 2 && roll < 0.1 + level * 0.035 ? 'nenuphar' : 'bulle';
    const gift = level >= 3 && kind === 'bulle' && Math.random() < 0.13 ? pick<Gift>(['multi', 'multi', 'large', 'lent', 'coeur']) : null;
    s.bubbles.push({ row: 0, col: col + odd / 2, kind, gift, hp: kind === 'nenuphar' ? 2 : 1, hue: (n + col) % 4, shake: 0, born: 0, x: 0, y: 20 });
  }
}
const spotX = (s: HippoState, b: Bubble, level: number) =>
  LEFT + 39 + b.col * CELL + (level >= 4 ? Math.sin(s.time * 0.7 + b.row * 1.3) * 12 : Math.sin(s.time * 1.1 + b.row + b.col) * 2);
const spotY = (s: HippoState, b: Bubble) => (s.boss ? 214 : 100) + b.row * 50 + Math.sin(s.time * 1.6 + b.col) * 2;

function build(s: HippoState, level: number): void {
  s.built = level;
  s.bubbles = [];
  s.rows = 0;
  for (let i = 0; i < (level < 3 ? 3 : 4); i++) addRow(s, level);
  for (const b of s.bubbles) { b.x = spotX(s, b, level); b.y = spotY(s, b); b.born = 1; }
  s.balls = [];
  s.hold = 0;
  s.bird = level >= 2 ? { x: 160, y: 566, wait: 0, save: 0 } : null;
  s.thiefIn = 7;
}

/** Jamais couchée : une pastèque trop horizontale rebondirait sans fin entre les rives. */
function steady(b: Ball, v: number): void {
  const len = Math.hypot(b.vx, b.vy) || 1;
  b.vx = (b.vx / len) * v;
  b.vy = (b.vy / len) * v;
  if (Math.abs(b.vy) < v * 0.42) {
    b.vy = (b.vy < 0 ? -1 : 1) * v * 0.42;
    b.vx = Math.sign(b.vx || 1) * v * 0.9075;
  }
}

function pop(rt: Rt, b: Bubble, fx: AudioFxBridge): void {
  const s = rt.state;
  b.hp = 0;
  s.combo += 1;
  s.dry = 0;
  rt.count = (rt.count ?? 0) + 1;
  rt.score += 20 + Math.min(8, s.combo) * 5;
  // la note monte avec la série
  const f = 440 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, s.combo - 1)] / 12);
  fx.play([{ f: f * 0.8, to: f * 1.5, dur: 0.1, gain: 0.09, type: 'sine' }]);
  spawnParticles(s.particles, b.x, b.y, 7, { color: b.kind === 'nenuphar' ? '#ff9ec4' : TINTS[b.hue][1], kind: b.kind === 'nenuphar' ? 'leaf' : 'bubble', speed: 100, size: 5, life: 0.5 });
  if (s.combo === 4 || s.combo === 8) s.popups.push({ x: b.x, y: b.y - 10, text: s.combo === 4 ? 'Super !' : 'Incroyable !', color: '#fff7c2', life: 1 });
  if (b.gift) s.gifts.push({ x: b.x, y: b.y, kind: b.gift });
}

const engine: ArcadeGameEngine<HippoState> = {
  id: 'hippopotame',
  controlScheme: 'lr-action',
  actionLabel: 'Hop !',
  backdropColors: ['#1b4b5a', '#3a7d6a'],
  instructions: 'Glisse à gauche et à droite pour renvoyer la pastèque. « Hop ! » juste au bon moment : tir puissant !',
  createInitial: () => ({
    state: {
      x: 360, y: SNOUT + 40, vx: 0, built: 0, time: 0, balls: [], hold: 0,
      hop: 0, hopWait: 0, bump: 0, muddy: 0, wide: 0, slow: 0,
      bubbles: [], rows: 0, dry: 0, combo: 0, gifts: [], bird: null, thief: null, thiefIn: 7,
      boss: null, bossSeen: false, bye: null, mud: [], popups: [], particles: [],
    },
    score: 0, lives: 5, maxLives: 5, level: 1, count: 0,
    status: 'playing', statusText: '', banner: null,
    metrics: [{ label: 'Série', value: '0' }],
  }),
  step: (rt, input, dt, fx) => {
    const s = rt.state;
    const level = rt.level;
    if (s.built !== level) build(s, level);
    s.time += dt;
    for (const k of ['bump', 'muddy', 'wide', 'slow', 'hopWait'] as const) s[k] = Math.max(0, s[k] - dt);
    s.hop = Math.max(0, s.hop - dt);
    stepFloatingPopups(s.popups, dt);
    stepParticles(s.particles, dt);
    const w = half(s, level);

    /* l'hippo glisse tant qu'on tient ; le doigt l'amène dessous */
    let want = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * 350;
    if (!want && input.pointerDown && input.pointerX !== null) want = clamp((input.pointerX - s.x) * 12, -520, 520);
    if (s.muddy > 0) want *= 0.45;
    s.vx += (want - s.vx) * Math.min(1, dt * 13);
    s.x = clamp(s.x + s.vx * dt, LEFT + w - 16, RIGHT - w + 16);
    if (Math.abs(s.vx) > 200 && Math.random() < dt * 14) spawnParticles(s.particles, s.x - Math.sign(s.vx) * w, SNOUT + 50, 1, { color: '#eaffff', kind: 'bubble', speed: 30, size: 4, life: 0.5 });

    /* hop ! */
    const tapped = input.justAction || input.justUp;
    if (s.balls.length === 0 && !s.thief?.ball) {
      s.hold += dt;
      if (s.hold > 5 && s.hold - dt <= 5) rt.banner = 'Bouge, ou touche « Hop ! », pour lancer la pastèque.';
      // elle attend que l'enfant soit prêt ; dès qu'il bouge un peu, elle part
      if (s.hold > 0.5 && (tapped || (want && s.hold > 1.2))) {
        const v = pace(s, level);
        const a = (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.2);
        s.balls.push({ x: s.x, y: SNOUT - R - 4, vx: Math.sin(a) * v, vy: -Math.cos(a) * v, spin: 0, power: false, trail: [] });
        s.hold = 0;
        s.hop = HOP;
        fx.jump();
      }
    } else if (tapped && s.hopWait <= 0) {
      s.hop = HOP;
      s.hopWait = 0.62;
      fx.play([{ f: 180, to: 330, dur: 0.16, gain: 0.08, type: 'triangle' }]);
    }
    const lift = Math.sin((s.hop / HOP) * Math.PI) * 24;

    /* bulles : elles flottent jusqu'à leur place */
    for (const b of s.bubbles) {
      b.born = Math.min(1, b.born + dt * 2);
      b.shake = Math.max(0, b.shake - dt * 3);
      const k = Math.min(1, dt * 4);
      b.x += (spotX(s, b, level) - b.x) * (b.born < 1 ? 1 : k * 2);
      b.y += (spotY(s, b) - b.y) * k;
    }
    const live = s.bubbles.filter((b) => b.kind !== 'galet').length;
    const lowest = s.bubbles.reduce((m, b) => Math.max(m, b.row), -1);
    if (live < (s.boss ? 5 : 12) && lowest < (s.boss ? 1 : live < 7 ? 6 : 4)) addRow(s, level);
    // les galets coulent avant de boucher la mare
    s.bubbles = s.bubbles.filter((b) => b.kind !== 'galet' || (live >= 4 && b.row < 4));

    /* pastèques */
    s.dry += dt;
    const target = s.boss ?? s.bubbles.filter((q) => q.kind !== 'galet').sort((p, q) => q.y - p.y)[0];
    for (let i = s.balls.length - 1; i >= 0; i--) {
      const b = s.balls[i];
      const v = pace(s, level) * (b.power ? 1.65 : 1);
      steady(b, v);
      // rien éclaté depuis un moment : elle dérive doucement vers une bulle, jamais de boucle sans fin
      if (s.dry > 4 && b.vy < 0 && target) {
        b.vx += (target.x - b.x) * dt * 5;
        steady(b, v);
      }
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 8) b.trail.shift();
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.spin += (b.vx / 40) * dt;
      if (b.x < LEFT + R) { b.x = LEFT + R; b.vx = Math.abs(b.vx); fx.step(); }
      if (b.x > RIGHT - R) { b.x = RIGHT - R; b.vx = -Math.abs(b.vx); fx.step(); }
      if (b.y < TOP + R) { b.y = TOP + R; b.vy = Math.abs(b.vy); b.power = false; fx.step(); }

      for (const q of s.bubbles) {
        const d = Math.hypot(b.x - q.x, b.y - q.y);
        if (q.hp <= 0 || q.born < 0.4 || d > R + 23) continue;
        const stone = q.kind === 'galet';
        if (stone && s.dry > 6) continue;
        if (!b.power || stone) {
          const nx = (b.x - q.x) / (d || 1);
          const ny = (b.y - q.y) / (d || 1);
          const dot = b.vx * nx + b.vy * ny;
          if (dot < 0) { b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny; }
          b.x = q.x + nx * (R + 23.5);
          b.y = q.y + ny * (R + 23.5);
        }
        q.shake = 1;
        if (stone) { fx.play([{ f: 240, to: 200, dur: 0.07, gain: 0.08, type: 'square' }]); break; }
        q.hp -= b.power ? 2 : 1;
        if (q.hp <= 0) pop(rt, q, fx);
        else { s.dry = 0; fx.play([{ f: 330, to: 500, dur: 0.12, gain: 0.08, type: 'triangle' }]); }
        if (!b.power) break;
      }

      const boss = s.boss;
      if (boss) {
        const d = Math.hypot(b.x - boss.x, b.y - boss.y);
        if (d < R + 42) {
          const nx = (b.x - boss.x) / (d || 1);
          const ny = (b.y - boss.y) / (d || 1);
          const dot = b.vx * nx + b.vy * ny;
          if (dot < 0) { b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny; }
          b.x = boss.x + nx * (R + 43);
          b.y = boss.y + ny * (R + 43);
          if (boss.invuln <= 0) {
            boss.hp -= b.power ? 2 : 1;
            boss.invuln = 0.8;
            s.dry = 0;
            rt.score += 120;
            (fx.bossHit ?? fx.good)();
            fx.play([{ f: 190, to: 90, dur: 0.3, gain: 0.12, type: 'sawtooth' }]);
            s.popups.push({ x: boss.x, y: boss.y + 40, text: b.power ? 'Super coup !' : 'Boing !', color: '#fff7c2', life: 1 });
          }
          b.power = false;
        }
      }

      /* le museau */
      const line = SNOUT - lift;
      if (b.vy > 0 && b.y + R >= line && b.y < SNOUT + 26 && Math.abs(b.x - s.x) < w + R * 0.7) {
        const off = clamp((b.x - s.x) / w, -1, 1);
        const a = s.dry > 7 && target ? clamp(Math.atan2(target.x - b.x, line - target.y), -1.1, 1.1) : off * 0.95 + (Math.random() - 0.5) * 0.16;
        b.power = s.hop > 0.04;
        const nv = pace(s, level) * (b.power ? 1.65 : 1);
        b.vx = Math.sin(a) * nv;
        b.vy = -Math.cos(a) * nv;
        b.y = line - R;
        s.bump = 0.25;
        s.combo = 0;
        rt.score += 5;
        if (b.power) {
          rt.score += 20;
          s.popups.push({ x: b.x, y: b.y - 24, text: 'Hop !', color: '#ffe66d', life: 0.8 });
          spawnParticles(s.particles, b.x, b.y, 10, { color: '#ffe66d', speed: 130, size: 5, life: 0.5 });
          fx.play([{ f: 260, to: 780, dur: 0.22, gain: 0.12, type: 'triangle' }]);
        } else fx.play([{ f: 150, to: 240, dur: 0.12, gain: 0.12, type: 'triangle' }]);
      }

      /* pique-bœuf : il rattrape une pastèque perdue, puis se repose */
      if (s.bird && s.bird.wait <= 0 && b.y > SNOUT + 44 && b.vy > 0) {
        s.bird.wait = 17 + level;
        s.bird.save = 0.7;
        s.bird.x = b.x;
        s.bird.y = b.y + 10;
        b.vy = -Math.abs(b.vy);
        b.vx *= 0.3;
        s.popups.push({ x: b.x, y: b.y - 30, text: 'Je l’ai !', color: '#ffe08a', life: 1.1 });
        fx.bonus();
      }
      if (b.y > LOST) {
        s.balls.splice(i, 1);
        fx.splash();
        spawnParticles(s.particles, b.x, 596, 12, { color: '#e6fdff', kind: 'bubble', speed: 120, size: 6, life: 0.6 });
        if (s.balls.length === 0 && !s.thief?.ball) {
          rt.lives -= 1;
          s.hold = 0;
          s.combo = 0;
          s.dry = 0;
          fx.hit();
          rt.banner = 'Plouf ! La pastèque est partie. En voilà une autre.';
          if (rt.lives <= 0) {
            rt.status = 'gameover';
            rt.statusText = 'Plus de pastèques ! On recommence ?';
            return;
          }
        }
      }
    }
    s.bubbles = s.bubbles.filter((b) => b.hp > 0);
    if (s.bird) {
      const d = s.bird;
      d.wait = Math.max(0, d.wait - dt);
      d.save = Math.max(0, d.save - dt);
      if (d.save <= 0) {
        // perché sur l'épaule de l'hippo
        d.x += (s.x + 50 - d.x) * Math.min(1, dt * 7);
        d.y += (SNOUT + 62 - d.y) * Math.min(1, dt * 7);
      }
    }

    /* cadeaux qui descendent */
    for (let i = s.gifts.length - 1; i >= 0; i--) {
      const g = s.gifts[i];
      g.y += 105 * dt;
      if (g.y > SNOUT - 16 && g.y < SNOUT + 50 && Math.abs(g.x - s.x) < w + 16) {
        s.gifts.splice(i, 1);
        rt.score += 60;
        rt.banner = GIFTS[g.kind].text;
        fx.bonus();
        if (g.kind === 'large') s.wide = 13;
        else if (g.kind === 'lent') s.slow = 10;
        else if (g.kind === 'coeur') rt.lives = Math.min(rt.maxLives, rt.lives + 1);
        else if (s.balls.length) for (const side of [-1, 1]) {
          if (s.balls.length >= 3) break;
          const b = s.balls[0];
          const v = pace(s, level);
          s.balls.push({ ...b, vx: side * v * 0.5, vy: -v * 0.86, power: false, trail: [] });
        }
      } else if (g.y > LOST) s.gifts.splice(i, 1);
    }

    /* la mouette emporte la pastèque, puis la relâche tout doucement */
    if (level >= 5 && !s.boss) {
      s.thiefIn -= dt;
      if (!s.thief && s.thiefIn <= 0 && s.balls.length) {
        const from = Math.random() < 0.5 ? 1 : -1;
        s.thief = { x: from > 0 ? 40 : 680, y: 390, v: from * 150, ball: null, t: 0 };
        s.thiefIn = 15;
        fx.play([{ f: 900, to: 1300, dur: 0.14, gain: 0.07, type: 'triangle' }, { f: 1250, to: 850, dur: 0.24, at: 0.16, gain: 0.07, type: 'triangle' }]);
      }
    }
    const th = s.thief;
    if (th) {
      th.t += dt;
      th.x += th.v * dt;
      if (!th.ball) {
        const prey = s.balls.findIndex((b) => !b.power && Math.hypot(b.x - th.x, b.y - th.y) < 40);
        if (prey >= 0) {
          th.ball = s.balls.splice(prey, 1)[0];
          th.t = 0;
          s.popups.push({ x: th.x, y: th.y - 34, text: 'À moi !', color: '#ffffff', life: 1 });
        }
      } else if (th.t > 1.1 && Math.abs(th.x - s.x) < 60 || th.x < LEFT + 24 && th.v < 0 || th.x > RIGHT - 24 && th.v > 0) {
        if (th.ball) {
          // relâchée vers le haut : le temps de revenir dessous
          s.balls.push({ ...th.ball, x: clamp(th.x, LEFT + R, RIGHT - R), y: th.y, vx: -Math.sign(th.v) * 60, vy: -200, power: false, trail: [] });
          th.ball = null;
          th.t = -99;
        }
      }
      if (th.x < -50 || th.x > ARCADE_W + 50) s.thief = null;
    }

    /* Roi Crapaud, à mi-chemin (bossTime de levels.ts ferait une boucle d'imports) */
    if (!s.bossSeen && level >= 4 && level % 2 === 0 && (rt.count ?? 0) >= (rt.goal ?? 0) / 2) {
      const hp = 4;
      s.bossSeen = true;
      s.boss = { x: 360, y: 20, hp, maxHp: hp, invuln: 1, t: 0, spitIn: 4 };
      s.bubbles = s.bubbles.filter((b) => b.kind !== 'galet' && b.row >= 2);
      for (const b of s.bubbles) b.row -= 2;
      rt.banner = 'Le Roi Crapaud ! Vise son gros ventre.';
      fx.warn();
    }
    const boss = s.boss;
    if (boss) {
      boss.t += dt;
      boss.invuln = Math.max(0, boss.invuln - dt);
      boss.y += (128 - boss.y) * Math.min(1, dt * 2.5);
      boss.x = 360 + Math.sin(boss.t * (0.5 + level * 0.03)) * 150;
      boss.spitIn -= dt;
      if (boss.spitIn <= 0) {
        boss.spitIn = 5.2;
        s.mud.push({ x: boss.x, y: boss.y + 40 });
        fx.play([{ f: 150, to: 80, dur: 0.24, gain: 0.1, type: 'sawtooth' }]);
      }
      if (boss.hp <= 0) {
        s.boss = null;
        s.mud = [];
        s.bye = { x: boss.x, y: boss.y, t: 0 };
        rt.score += 400;
        rt.banner = 'Bravo ! Le Roi Crapaud te fait la révérence.';
        fx.win();
      }
    }
    for (let i = s.mud.length - 1; i >= 0; i--) {
      const m = s.mud[i];
      m.y += 175 * dt;
      if (m.y > SNOUT && m.y < SNOUT + 60 && Math.abs(m.x - s.x) < w + 10) {
        s.mud.splice(i, 1);
        s.muddy = 2.4;
        rt.banner = 'Splotch, de la boue ! Tu glisses moins vite.';
        fx.splash();
        spawnParticles(s.particles, m.x, m.y, 10, { color: '#8a6a45', kind: 'dust', speed: 100, size: 6, life: 0.6 });
      } else if (m.y > LOST) s.mud.splice(i, 1);
    }
    if (s.bye && (s.bye.t += dt) > 2.6) s.bye = null;
    rt.metrics = [{ label: 'Série', value: String(s.combo), tone: s.combo >= 4 ? 'good' : 'normal' }];
  },
  draw: (ctx, rt) => {
    const s = rt.state;
    const night = rt.level >= 6;
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    still(ctx, night ? 'mare-nuit' : 'mare', (g) => paintPond(g, night));
    drawRipples(ctx, s.time);
    for (const b of s.bubbles) drawBubble(ctx, b, s.time);
    if (s.boss) drawToad(ctx, s.boss, s.time);
    if (s.bye) drawToad(ctx, { x: s.bye.x, y: s.bye.y - s.bye.t * s.bye.t * 26, hp: 0, maxHp: 1, invuln: 0, t: s.bye.t, spitIn: 9 }, s.time);
    for (const m of s.mud) { oval(ctx, m.x, m.y - 14, 8, 10, 'rgba(110, 80, 48, 0.4)'); oval(ctx, m.x, m.y, 14, 13, '#8a6a45', 2.8); oval(ctx, m.x - 4, m.y - 4, 4, 3, '#b8946a'); }
    // au bon moment pour « Hop ! », un anneau se resserre autour de la pastèque
    for (const b of s.balls) {
      const eta = (SNOUT - R - b.y) / b.vy;
      if (b.vy > 0 && eta > -0.05 && eta < 0.62) {
        ctx.globalAlpha = 0.9;
        oval(ctx, b.x, b.y, 18 + eta * 34, 18 + eta * 34, null, 4, 0, eta < HOP * 0.8 ? '#ffe66d' : 'rgba(255,255,255,0.7)');
        ctx.globalAlpha = 1;
      }
      b.trail.forEach((p, i) => oval(ctx, p.x, p.y, (R * (i + 1)) / 11, (R * (i + 1)) / 11, b.power ? 'rgba(255, 224, 90, 0.4)' : 'rgba(255, 255, 255, 0.16)'));
    }
    drawHippo(ctx, s, rt.level);
    if (s.bird) drawBird(ctx, s.bird, s.time);
    for (const g of s.gifts) drawGift(ctx, g, s.time);
    for (const b of s.balls) drawMelon(ctx, b.x, b.y, b.spin, b.power);
    if (!s.balls.length && !s.thief?.ball) drawMelon(ctx, s.x, SNOUT - R - 2 + Math.sin(s.time * 5) * 2, Math.sin(s.time * 3) * 0.3, false);
    if (s.thief) drawThief(ctx, s.thief, s.time);
    still(ctx, night ? 'roseaux-nuit' : 'roseaux', (g) => paintReeds(g, night));
    drawDragonfly(ctx, s.time);
    if (night) for (let i = 0; i < 16; i++) {
      const x = seeded(i + 4) * ARCADE_W + Math.sin(s.time * 0.5 + i) * 24;
      const y = seeded(i + 60) * ARCADE_H + Math.cos(s.time * 0.7 + i * 2) * 18;
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(s.time * 2.2 + i * 1.7);
      oval(ctx, x, y, 8, 8, 'rgba(255, 233, 120, 0.35)');
      oval(ctx, x, y, 2.6, 2.6, '#fff6b0');
      ctx.globalAlpha = 1;
    }
    drawParticles(ctx, s.particles);
    drawFloatingPopups(ctx, s.popups);
    if (s.boss) drawBossHealthBar(ctx, 'Roi Crapaud', s.boss.hp, s.boss.maxHp, '#8fd14f');
    ctx.restore();
  },
};

/* ================= DESSIN ================= */
const TINTS = [['#ffd6e6', '#ff8fb8'], ['#cdeeff', '#58b7ee'], ['#fff1b8', '#f2bd3c'], ['#e2d6ff', '#a27fe6']];

function paintPond(g: Ctx, night: boolean): void {
  const w = g.createLinearGradient(0, 0, 0, ARCADE_H);
  const c = night ? ['#27386f', '#3d5c94', '#2b4a7c'] : ['#5fd0d6', '#8be3d3', '#4fbfc0'];
  c.forEach((k, i) => w.addColorStop(i / 2, k));
  g.fillStyle = w;
  g.fillRect(0, 0, ARCADE_W, ARCADE_H);
  // taches de lumière et cailloux du fond
  for (let i = 0; i < 16; i++) oval(g, 130 + seeded(i) * 460, 40 + seeded(i + 40) * 560, 30 + seeded(i + 8) * 46, 12 + seeded(i + 9) * 16, night ? 'rgba(170, 200, 255, 0.07)' : 'rgba(255, 255, 255, 0.15)');
  for (let i = 0; i < 26; i++) oval(g, 130 + seeded(i + 5) * 460, 60 + seeded(i + 71) * 540, 4 + seeded(i) * 6, 3 + seeded(i) * 4, night ? 'rgba(12, 24, 60, 0.18)' : 'rgba(16, 110, 120, 0.14)');
  if (night) { oval(g, 480, 330, 40, 38, 'rgba(255, 246, 205, 0.22)'); oval(g, 480, 330, 27, 25, 'rgba(255, 246, 205, 0.4)'); }
}
/** Berges de chaque côté, plage de vase et roseaux ; en bas, le ruisseau s'en va entre les joncs. */
function paintReeds(g: Ctx, night: boolean): void {
  const grass = night ? ['#1f4250', '#2c5a57', '#3c7360'] : ['#3f9a55', '#5cb85c', '#86cf66'];
  for (const side of [0, 1]) {
    g.save();
    if (side) { g.translate(ARCADE_W, 0); g.scale(-1, 1); }
    g.beginPath();
    g.moveTo(0, -5); g.lineTo(LEFT - 12, -5);
    for (let y = 0; y < 640; y += 64) g.quadraticCurveTo(LEFT - 24 + seeded(y + side) * 26, y + 32, LEFT - 12, y + 64);
    g.lineTo(0, 645); g.closePath();
    paint(g, night ? '#7d6a78' : '#e6c98c', 3, night ? '#3d3350' : '#a77f45');
    grass.forEach((color, row) => {
      for (let i = 0; i < 13; i++) {
        const y = i * 54 + row * 18 - 6;
        const x = 78 - row * 26 + seeded(i * 5 + row + side * 7) * 12;
        oval(g, x, y, 27, 35, color, row ? 0 : 3, 0, night ? '#12303c' : '#23603a');
        if (row === 2) oval(g, x + 5, y - 10, 5, 9, 'rgba(255,255,255,0.15)');
      }
    });
    for (let i = 0; i < 9; i++) {
      const x = 30 + seeded(i + side * 30) * 62;
      const y = 40 + i * 68;
      for (let k = 0; k < 5; k++) oval(g, x + Math.cos(k * 1.26) * 5.4, y + Math.sin(k * 1.26) * 5.4, 4, 4, ['#ffffff', '#ff9ec4', '#ffd45c'][(i + side) % 3]);
      oval(g, x, y, 2.8, 2.8, '#f08a3c');
    }
    // joncs penchés sur l'eau
    for (let i = 0; i < 7; i++) {
      const y = 60 + i * 88 + seeded(i + side * 5) * 26;
      const x = LEFT - 26;
      for (const k of [0, 1]) {
        g.beginPath(); g.moveTo(x - 16, y + k * 11); g.quadraticCurveTo(x + 2, y - 10 + k * 6, x + 13 - k * 6, y - 26 + k * 13);
        paint(g, null, 6, night ? '#12303c' : '#23603a'); paint(g, null, 3, grass[2]);
        oval(g, x + 13 - k * 6, y - 27 + k * 13, 4.4, 8.4, '#9a6238', 2.2, 0.55);
      }
    }
    g.restore();
  }
  // en haut, une bordure de grandes feuilles
  for (let i = 0; i < 12; i++) oval(g, 112 + i * 46, 24 + (i % 2) * 8, 31, 18, grass[i % 2 ? 1 : 0], 2.8, 0, night ? '#12303c' : '#23603a');
  for (let i = 0; i < 5; i++) { const x = 160 + i * 100; for (const a of [-0.8, 0, 0.8]) oval(g, x + a * 8, 21 - Math.abs(a) * -3, 5.4, 10, i % 2 ? '#ffffff' : '#ff9ec4', 2, a); oval(g, x, 27, 3.6, 3, '#ffd45c'); }
  // en bas, le courant file entre les joncs
  for (let i = 0; i < 12; i++) {
    const x = 118 + i * 44 + seeded(i) * 12;
    for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + k * 6, 646); g.quadraticCurveTo(x + k * 8, 630, x + k * 15, 614 + Math.abs(k) * 8); paint(g, null, 6.4, night ? '#12303c' : '#23603a'); paint(g, null, 3.4, grass[1 + ((i + k + 3) % 2)]); }
  }
}
function drawRipples(ctx: Ctx, time: number): void {
  for (let i = 0; i < 6; i++) {
    const k = (time * 0.28 + i / 6) % 1;
    const n = Math.floor(time * 0.28 + i / 6);
    ctx.globalAlpha = (1 - k) * 0.4;
    oval(ctx, 160 + seeded(n * 7 + i) * 400, 80 + seeded(n * 3 + i * 5) * 500, 8 + k * 40, 5 + k * 25, null, 2.4, 0, '#ffffff');
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    const x = 360 + Math.sin(time * 0.32 + i * 1.7) * 190;
    const y = 330 + i * 60 + Math.cos(time * 0.5 + i) * 26;
    const dir = Math.cos(time * 0.32 + i * 1.7) > 0 ? 1 : -1;
    ctx.fillStyle = i % 2 ? 'rgba(255, 150, 90, 0.4)' : 'rgba(20, 96, 110, 0.24)';
    ctx.beginPath(); ctx.ellipse(x, y, 11, 5, 0, 0, Math.PI * 2);
    ctx.moveTo(x - dir * 9, y); ctx.lineTo(x - dir * 18, y - 6 + Math.sin(time * 9 + i) * 3); ctx.lineTo(x - dir * 18, y + 6 + Math.sin(time * 9 + i) * 3);
    ctx.fill();
  }
}
function drawBubble(ctx: Ctx, b: Bubble, time: number): void {
  ctx.save();
  ctx.translate(b.x + Math.sin(time * 50) * b.shake * 3, b.y);
  const k = (0.3 + b.born * 0.7) * (1 + Math.sin(time * 2.4 + b.col * 1.7) * 0.025);
  ctx.scale(k, k);
  oval(ctx, 3, 7, 22, 20, 'rgba(10, 70, 90, 0.16)');
  if (b.kind === 'bulle') {
    const [light, deep] = TINTS[b.hue];
    oval(ctx, 0, 0, 22.5, 22.5, deep, 2.4, 0, '#ffffff');
    oval(ctx, -1.5, -2, 18, 17.5, light);
    oval(ctx, 5, 8, 9, 5, 'rgba(255,255,255,0.35)', 0, -0.5);
    oval(ctx, -8, -9, 6.4, 4.4, '#ffffff', 0, -0.7);
    if (b.gift) { ctx.scale(0.76, 0.76); drawGiftIcon(ctx, b.gift); }
  } else if (b.kind === 'nenuphar') {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 23, 0.5, Math.PI * 2 - 0.1); ctx.closePath(); paint(ctx, '#58b05a', 2.8, '#23603a');
    ctx.beginPath();
    for (let a = 1.2; a < 6; a += 1) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); }
    paint(ctx, null, 1.8, '#8fd57f');
    // bouton fermé, puis fleur ouverte : encore un coup
    const open = b.hp < 2;
    for (let i = 0; i < (open ? 7 : 3); i++) {
      const a = open ? (i / 7) * Math.PI * 2 : -Math.PI / 2 + (i - 1) * 0.5;
      const r = open ? 9 : 4;
      oval(ctx, Math.cos(a) * r, Math.sin(a) * r, 8.4, 4.6, i % 2 ? '#ffc4dc' : '#ff9ec4', 2, a);
    }
    if (open) oval(ctx, 0, 0, 5, 5, '#ffd45c', 1.8);
  } else {
    oval(ctx, 0, 0, 22, 20, '#a9b2bd', 3);
    oval(ctx, -6, -7, 8, 4.6, '#d5dbe2', 0, -0.4);
    oval(ctx, 8, 7, 5, 3, '#8b95a3');
    oval(ctx, 10, -10, 8, 5, '#78bd55', 1.8, 0.5, '#2f6b35');
  }
  ctx.restore();
}
function drawGiftIcon(ctx: Ctx, kind: Gift): void {
  if (kind === 'coeur') shape(ctx, 'M0,11C-16,1 -12,-12 -5,-11C-2,-11 0,-8 0,-6C0,-8 2,-11 5,-11C12,-12 16,1 0,11Z', '#ff6f86', 2.4);
  else if (kind === 'multi') for (const [x, y] of [[-6, 4], [6, 4], [0, -6]]) drawMelon(ctx, x, y, 0, false, 0.52);
  else if (kind === 'large') {
    oval(ctx, 0, 0, 12, 7, '#c3aecb', 2.4);
    oval(ctx, -3.6, -1, 1.6, 2, '#5e4a6e'); oval(ctx, 3.6, -1, 1.6, 2, '#5e4a6e');
    shape(ctx, 'M-16,0L-11,-5L-11,5ZM16,0L11,-5L11,5Z', '#ffffff', 1.8);
  } else {
    // escargot
    oval(ctx, 2, 6, 11, 4, '#ffd9a8', 2.2);
    oval(ctx, 1, -1, 8, 8, '#f3a95a', 2.4);
    ctx.beginPath(); ctx.arc(1, -1, 3.6, 0, 4.6); paint(ctx, null, 2);
    ctx.beginPath(); ctx.moveTo(-9, 4); ctx.lineTo(-12, -4); paint(ctx, null, 2.2);
  }
}
function drawGift(ctx: Ctx, g: Pt & { kind: Gift }, time: number): void {
  ctx.save();
  ctx.translate(g.x, g.y);
  ctx.rotate(Math.sin(time * 4 + g.x) * 0.14);
  oval(ctx, 0, 0, 25, 25, `${GIFTS[g.kind].color}55`);
  oval(ctx, 0, 0, 20, 20, '#fffdf4', 3.4, 0, GIFTS[g.kind].color);
  drawGiftIcon(ctx, g.kind);
  ctx.restore();
}
function drawMelon(ctx: Ctx, x: number, y: number, spin: number, power: boolean, k = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  if (power) oval(ctx, 0, 0, 23, 23, 'rgba(255, 226, 92, 0.55)');
  ctx.rotate(spin);
  oval(ctx, 0, 0, R, R, '#5cbf4e', 2.8);
  for (const m of [-9, -3, 3, 9]) { ctx.beginPath(); ctx.moveTo(m * 0.7, -12 + Math.abs(m) * 0.35); ctx.quadraticCurveTo(m * 1.5, 0, m * 0.7, 12 - Math.abs(m) * 0.35); paint(ctx, null, 2.6, '#2f7d3c'); }
  ctx.rotate(-spin);
  oval(ctx, -5, -6.4, 4.4, 2.8, 'rgba(255,255,255,0.65)', 0, -0.6);
  ctx.restore();
}
/** L'hippo de face, à moitié dans l'eau : la pastèque rebondit sur le dessus du museau, entre ses yeux. */
function drawHippo(ctx: Ctx, s: HippoState, level: number): void {
  const k = half(s, level) / 60;
  const lift = Math.sin((s.hop / HOP) * Math.PI) * 24;
  const lean = clamp(s.vx / 350, -1, 1);
  const muddy = s.muddy > 0;
  const body = muddy ? '#94806f' : '#a792b8';
  const snout = muddy ? '#ab9680' : '#c3aecb';
  const hit = s.bump > 0 ? Math.sin((s.bump / 0.25) * Math.PI) : 0;
  ctx.save();
  ctx.translate(s.x, SNOUT);
  // gros corps rond, pattes qui battent l'eau
  const paddle = Math.sin(s.time * (4 + Math.abs(lean) * 9)) * 5;
  for (const m of [-1, 1]) oval(ctx, m * 50 - lean * 6, 74 + paddle * m, 14, 10, body, 3, m * 0.5);
  oval(ctx, -lean * 7, 62 - lift * 0.4, 50, 38, body, 3.4);
  oval(ctx, -lean * 7, 74 - lift * 0.4, 29, 22, 'rgba(255, 226, 232, 0.55)');
  // surface de l'eau autour de lui
  const wave = () => { ctx.beginPath(); ctx.moveTo(-72, 84); for (let i = 0; i < 5; i++) ctx.quadraticCurveTo(-58 + i * 29, 74 + Math.sin(s.time * 4 + i) * 3, -43 + i * 29, 84); };
  wave();
  ctx.quadraticCurveTo(66, 118, 0, 118); ctx.quadraticCurveTo(-66, 118, -72, 84);
  paint(ctx, level >= 6 ? 'rgba(46, 80, 132, 0.9)' : 'rgba(86, 198, 198, 0.9)');
  wave();
  paint(ctx, null, 3.4, 'rgba(255, 255, 255, 0.9)');

  ctx.translate(lean * 3, -lift + hit * 3);
  ctx.rotate(lean * 0.05);
  for (const m of [-1, 1]) {
    const twitch = Math.sin(s.time * 2.3 + m) > 0.95 ? 0.35 : 0;
    oval(ctx, m * 33, -33, 9, 12, body, 3, m * (0.55 + twitch));
    oval(ctx, m * 33, -32, 4.2, 7, '#f0b6c4', 0, m * (0.55 + twitch));
  }
  oval(ctx, 0, 0, 42, 38, body, 3.2);
  oval(ctx, -13, -29, 12, 4.6, 'rgba(255, 255, 255, 0.3)', 0, -0.25);
  // il suit la pastèque des yeux, et les ferme quand elle rebondit
  const ball = [...s.balls].sort((a, b) => b.y - a.y)[0];
  const look = ball ? clamp((ball.x - s.x) / 160, -1, 1) * 2 : 0;
  for (const m of [-1, 1]) {
    if (hit > 0 || s.time % 3.7 < 0.13) { ctx.beginPath(); ctx.moveTo(m * 24 - 6, -10); ctx.quadraticCurveTo(m * 24, -18, m * 24 + 6, -10); paint(ctx, null, 3); continue; }
    oval(ctx, m * 24 + look, -13, 6, 7.6, '#2b1810');
    oval(ctx, m * 24 + look - 2, -16, 2.5, 2.5, '#ffffff');
    oval(ctx, m * 24 + look + 2, -9.6, 1.2, 1.2, '#ffffff');
  }
  // museau énorme : c'est lui la raquette
  ctx.save();
  ctx.scale(k * (1 + hit * 0.08), 1 - hit * 0.12);
  shape(ctx, 'M-59,24C-62,5 -47,0 -28,1C-12,2 12,2 28,1C47,0 62,5 59,24C57,43 36,50 0,50C-36,50 -57,43 -59,24Z', snout, 3.2);
  oval(ctx, -29, 7.4, 16, 3.4, 'rgba(255, 255, 255, 0.45)', 0, -0.06);
  ctx.restore();
  for (const m of [-1, 1]) {
    oval(ctx, m * 15 * k, 15, 5, 6.2, '#5e4a6e', 0, m * -0.25);
    oval(ctx, m * 44 * k, 25, 8.6, 5.6, 'rgba(255, 120, 145, 0.55)');
    ctx.beginPath(); ctx.roundRect(m * 14 * k - 4.6, 32, 9.2, 10.5, 3.6); paint(ctx, '#fffdf2', 2.2);
  }
  ctx.beginPath(); ctx.moveTo(-28 * k, 28); ctx.quadraticCurveTo(0, 39, 28 * k, 28); paint(ctx, null, 3);
  ctx.restore();
}
function drawBird(ctx: Ctx, b: NonNullable<HippoState['bird']>, time: number): void {
  ctx.save();
  ctx.translate(b.x, b.y);
  const fly = b.save > 0;
  if (b.wait > 0 && !fly) ctx.globalAlpha = 0.75;
  for (const m of [-1, 1]) oval(ctx, m * (fly ? 15 : 8), fly ? Math.sin(time * 30) * 5 : 3, fly ? 12 : 7, 6, '#8a5f3c', 2.4, m * (fly ? -0.3 : 1.1));
  oval(ctx, 0, 4, 10, 11, '#b98552', 2.4);
  oval(ctx, 0, 7, 6, 6.4, '#ffe3b0');
  oval(ctx, 0, -8, 9, 8.4, '#b98552', 2.4);
  shape(ctx, 'M-4,-6L4,-6L0,2Z', '#ff5f4c', 1.8);
  if (b.wait > 0 && !fly) { ctx.beginPath(); ctx.moveTo(-6, -9); ctx.lineTo(-2, -9); ctx.moveTo(2, -9); ctx.lineTo(6, -9); paint(ctx, null, 2); }
  else for (const m of [-1, 1]) { oval(ctx, m * 4, -10, 3, 3.2, '#ffe66d', 1.2); oval(ctx, m * 4, -10, 1.5, 1.8, '#2b1810'); }
  ctx.restore();
}
function drawThief(ctx: Ctx, t: Thief, time: number): void {
  const flap = Math.sin(time * 11);
  oval(ctx, t.x + 8, t.y + 40, 30, 10, 'rgba(10, 60, 80, 0.2)');
  ctx.save();
  ctx.translate(t.x, t.y + Math.sin(time * 4) * 4);
  ctx.scale(t.v > 0 ? 1 : -1, 1);
  if (t.ball) drawMelon(ctx, 4, 27, 0, false);
  for (const m of [-1, 1]) shape(ctx, m < 0 ? `M-4,-4Q${-20},${-30 * flap - 10} -44,${-24 * flap}Q-24,${-8 * flap + 6} -2,8Z` : `M2,-4Q${8},${-34 * flap - 12} 30,${-28 * flap - 4}Q18,${-8 * flap + 6} 10,8Z`, '#dfe7f0', 2.8);
  oval(ctx, 0, 2, 20, 12, '#ffffff', 2.8);
  shape(ctx, 'M-17,0L-32,-6L-30,8Z', '#c9d4e0', 2.4);
  oval(ctx, 18, -7, 11, 10, '#ffffff', 2.8);
  shape(ctx, 'M27,-9L40,-4L27,-1Z', '#ffb02e', 2.2);
  oval(ctx, 21, -9, 2.6, 3.2, '#2b1810');
  oval(ctx, 20, -10.4, 1, 1, '#ffffff');
  ctx.beginPath(); ctx.moveTo(-2, 13); ctx.lineTo(0, 19); ctx.moveTo(6, 13); ctx.lineTo(8, 19); paint(ctx, null, 3, '#f08c1c');
  ctx.restore();
}
function drawToad(ctx: Ctx, b: Toad, time: number): void {
  const puff = b.spitIn < 0.9 ? 1 - b.spitIn / 0.9 : 0;
  const ouch = b.invuln > 0 && b.t > 1;
  const bow = b.hp <= 0 ? Math.sin(Math.min(1, b.t) * Math.PI) * 10 : 0;
  ctx.save();
  ctx.translate(b.x + (ouch ? Math.sin(time * 45) * 4 : 0), b.y);
  // grande feuille-trône
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.ellipse(0, 12, 64, 38, 0, 1.0, Math.PI * 2 + 0.5); ctx.closePath(); paint(ctx, '#4fa65a', 3.2, '#23603a');
  for (const m of [-1, 1]) { oval(ctx, m * 40, 22, 16, 10, '#7fae3e', 3, m * 0.4); oval(ctx, m * 24, 34, 12, 7, '#93c24b', 2.8); }
  ctx.translate(0, bow);
  oval(ctx, 0, 6, 43, 35, '#93c24b', 3.4);
  oval(ctx, 0, 17, 30 + puff * 8, 22 + puff * 5, '#f0efb0', 2.2, 0, '#7a9a3a');
  oval(ctx, -20, -9, 6, 4, '#7fae3e'); oval(ctx, 25, -4, 4.6, 3.4, '#7fae3e'); oval(ctx, -30, 6, 4, 3, '#7fae3e');
  for (const m of [-1, 1]) {
    oval(ctx, m * 20, -23, 12.6, 12, '#93c24b', 3);
    oval(ctx, m * 20, -24, 8.4, 8.4, '#fff4a8', 1.8);
    if (ouch) { ctx.beginPath(); ctx.moveTo(m * 20 - 4, -28); ctx.lineTo(m * 20 + 4, -20); ctx.moveTo(m * 20 + 4, -28); ctx.lineTo(m * 20 - 4, -20); paint(ctx, null, 2.6); }
    else if (b.hp <= 0) { ctx.beginPath(); ctx.arc(m * 20, -22, 5, Math.PI * 1.1, Math.PI * 1.9); paint(ctx, null, 2.6); }
    else oval(ctx, m * 20, -23, 5.4, 3.6, '#2b1810');
    oval(ctx, m * (31 + puff * 5), 3, 7 + puff * 6, 5 + puff * 6, puff > 0 ? '#b7dc6c' : 'rgba(255, 130, 130, 0.5)', puff > 0 ? 2.4 : 0);
  }
  ctx.beginPath(); ctx.moveTo(-19, 3); ctx.quadraticCurveTo(0, ouch ? -2 : 14, 19, 3); paint(ctx, null, 3);
  shape(ctx, 'M-15,-31L-18,-49L-8,-40L0,-53L8,-40L18,-49L15,-31Q0,-36 -15,-31Z', '#f6c344', 2.8);
  oval(ctx, 0, -40, 3, 3.4, '#f05a6e', 1.4);
  ctx.restore();
}
function drawDragonfly(ctx: Ctx, time: number): void {
  const x = 360 + Math.sin(time * 0.43) * 270;
  const y = 330 + Math.sin(time * 0.71 + 1) * 210;
  const dir = Math.atan2(Math.cos(time * 0.71 + 1) * 149, Math.cos(time * 0.43) * 116);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(dir);
  ctx.globalAlpha = 0.85;
  const f = Math.sin(time * 40) * 0.25;
  for (const m of [-1, 1]) for (const o of [0, 1]) oval(ctx, 2 - o * 6, m * 9, 3.6, 10, 'rgba(255, 255, 255, 0.65)', 1.2, m * (o ? 0.35 : -0.3) + f * m, 'rgba(60, 110, 140, 0.7)');
  oval(ctx, -8, 0, 13, 2.4, '#ff6f91', 1.4);
  oval(ctx, 7, 0, 4.4, 4, '#ff6f91', 1.4);
  ctx.restore();
}

export const hippopotame: AnimalGame = {
  meta: {
    id: 'hippopotame',
    animalName: 'Hippopotame',
    title: 'Ballon-Mare',
    genre: 'Casse-bulles',
    category: 'action',
    tagline: 'Renvoie la pastèque avec ton gros museau et éclate toutes les bulles de la mare.',
    controlsHint: 'Gauche/Droite Glisser · Espace Hop !',
    accentColor: '#c3aecb',
    cardBg: '#2b2440',
    badgeText: 'Casse-bulles',
  },
  engine,
  levels: {
    hints: [
      'Renvoie la pastèque pour éclater les bulles.',
      'Un oiseau t’aide. Les nénuphars : deux coups !',
      'Des bulles-cadeaux ! Attrape ce qui tombe.',
      'Les bulles se balancent, et le Roi Crapaud arrive.',
      'Des galets, et une mouette vole la pastèque !',
      'Le grand bain de nuit, avec le Roi Crapaud.',
    ],
    goal: counted('🫧', 30, 5),
  },
  framing: { area: [124, 50, 596, 600] },
  stars: { oneStar: 500, twoStars: 1300, threeStars: 2400 },
  // valse pataude : la basse fait « poum », la mélodie « tchac-tchac »
  music: {
    tempoMs: 285,
    melody: [349.23, 0, 440, 523.25, 0, 440, 466.16, 0, 392, 0, 466.16, 587.33, 523.25, 0, 440, 0],
    harmony: [0, 261.63, 261.63, 0, 261.63, 261.63, 0, 233.08, 0, 233.08, 233.08, 0, 0, 261.63, 261.63, 0],
    bass: [87.31, 0, 0, 87.31, 0, 0, 116.54, 0, 98, 0, 0, 98, 130.81, 0, 87.31, 0],
    wave: 'sine',
  },
  cry: [
    { f: 130, to: 96, dur: 0.2, gain: 0.12, type: 'triangle' },
    { f: 150, to: 104, dur: 0.16, at: 0.26, gain: 0.12, type: 'triangle' },
    { f: 140, to: 90, dur: 0.26, at: 0.46, gain: 0.11, type: 'triangle' },
  ],
  icon: (
    <>
      <ellipse cx="12" cy="10" rx="4.4" ry="4.8" fill="#a792b8" stroke="#3f3050" strokeWidth="2.2" />
      <ellipse cx="36" cy="10" rx="4.4" ry="4.8" fill="#a792b8" stroke="#3f3050" strokeWidth="2.2" />
      <circle cx="12.4" cy="10.4" r="2" fill="#f0b6c4" />
      <circle cx="35.6" cy="10.4" r="2" fill="#f0b6c4" />
      <path d="M10 20C10 11 16 7 24 7C32 7 38 11 38 20C38 28 10 28 10 20Z" fill="#a792b8" stroke="#3f3050" strokeWidth="2.4" />
      <ellipse cx="24" cy="31" rx="18.5" ry="11.5" fill="#c3aecb" stroke="#3f3050" strokeWidth="2.4" />
      <ellipse cx="18" cy="16.4" rx="2.6" ry="3.2" fill="#2b1810" />
      <ellipse cx="30" cy="16.4" rx="2.6" ry="3.2" fill="#2b1810" />
      <circle cx="17.2" cy="15.2" r="1" fill="#fff" />
      <circle cx="29.2" cy="15.2" r="1" fill="#fff" />
      <ellipse cx="19" cy="26.4" rx="1.8" ry="2.3" fill="#5e4a6e" />
      <ellipse cx="29" cy="26.4" rx="1.8" ry="2.3" fill="#5e4a6e" />
      <ellipse cx="10.6" cy="31" rx="3" ry="2" fill="#ff8fa0" />
      <ellipse cx="37.4" cy="31" rx="3" ry="2" fill="#ff8fa0" />
      <path d="M17.4 34.4H21V37.4C21 38.8 17.4 38.8 17.4 37.4ZM27 34.4H30.6V37.4C30.6 38.8 27 38.8 27 37.4Z" fill="#fff" stroke="#3f3050" strokeWidth="1.3" />
      <path d="M14.6 33.4C19 36.2 29 36.2 33.4 33.4" stroke="#3f3050" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
};
