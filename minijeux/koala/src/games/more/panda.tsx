// La Forêt de Bambous : le panda grimpe sur 4 tiges, saute de l'une à l'autre et croque les touffes de feuilles.
import {
  drawBossHealthBar, drawFloatingPopups, drawParticles, spawnParticles, stepFloatingPopups, stepParticles,
  type AnimParticle, type FloatingPopup,
} from '../bonusVisuals';
import { drawCompanionTag } from '../levelElements';
import type { ArcadeGameEngine } from '../types';
import { counted, type AnimalGame, type ArcadeInput, type ArcadeRuntime, type AudioFxBridge } from './kit';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ---------- pinceaux (servent aussi au panda roux) ----------
export const INK = '#4a2c1a';
const paths = new Map<string, Path2D>();
/** Un tracé SVG, gardé en mémoire : les animaux reprennent les courbes de leur compagnon. */
export function shape(ctx: Ctx, d: string, fill: string | CanvasGradient | null, w = 0, stroke = INK) {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(p); }
}
export function oval(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, w = 0, rot = 0, stroke = INK) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
}
/** Membre : trait épais à bout rond, cerné. */
export function limb(ctx: Ctx, pts: number[], w: number, color: string) {
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [lw, c] of [[w + 4, INK], [w, color]] as const) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    if (pts.length > 4) ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    else ctx.lineTo(pts[2], pts[3]);
    ctx.lineWidth = lw;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
}
/** Hasard fixe, pour un décor qui ne saute pas d'une image à l'autre. */
export const hash = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const vertical = (ctx: Ctx, y0: number, y1: number, stops: string[]) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
};

// ---------- règles ----------
const STEMS = [165, 295, 425, 555];
const START = 400;
const EYE_LINE = 380;
const GAP = 128;
const JUMP = 0.32;
/** Une pomme de pin s'annonce de 1 s (niveau 1) à 0,75 s (niveau 6) avant de tomber. */
const warnOf = (level: number) => 1.05 - level * 0.05;
const CRACK_WARN = 1.7;
const GONE = 2.6;
const GUST_WARN = 1.2;
const GUST = 3.4;

/** wy = hauteur dans la forêt (plus petit = plus haut) ; à l'écran : wy - cam. */
interface Tuft { stem: number; wy: number; side: number; gold: boolean; bites: number }
interface Cone { stem: number; y: number; warn: number; rot: number }
interface Boss { x: number; y: number; hp: number; maxHp: number; stem: number; mode: 'throw' | 'tired' | 'flee'; t: number; shots: number }
export interface PandaState {
  time: number; x: number; y: number; wy: number; cam: number;
  stem: number; from: number; jump: number; rest: number; munch: number; invuln: number; climb: number; dir: number;
  tufts: Tuft[]; nextRow: number; lastStem: number; rows: number;
  cones: Cone[]; coneT: number;
  crack: { stem: number; t: number } | null; crackT: number;
  gust: { dir: number; t: number } | null; gustT: number; wind: number;
  baby: { x: number; wy: number; t: number; goal: Tuft | null; munch: number } | null;
  boss: Boss | null; bossDone: boolean;
  popups: FloatingPopup[]; particles: AnimParticle[];
}
type Rt = ArcadeRuntime<PandaState>;

const gone = (s: PandaState, stem: number) => s.crack?.stem === stem && s.crack.t > CRACK_WARN;
const standing = (s: PandaState, stem: number) => stem >= 0 && stem < 4 && !gone(s, stem);
/** Les tiges se balancent, et penchent dans le vent : plus fort en haut. */
export const stemX = (s: PandaState, stem: number, y: number) =>
  STEMS[stem] + ((620 - y) / 620) * (s.wind * 48 + Math.sin(s.time * 0.8 + stem * 1.7) * 4);
const near = (s: PandaState, t: Tuft) => t.stem === s.stem && Math.abs(t.wy - s.wy) < 40;

function grow(s: PandaState, level: number) {
  while (s.nextRow > s.cam - 80) {
    s.rows += 1;
    const far = level >= 4 && Math.random() < 0.3 ? 2 : 1;
    const options = [s.lastStem - far, s.lastStem + far].filter((i) => i >= 0 && i < 4);
    s.lastStem = options[Math.floor(Math.random() * options.length)];
    const gold = level >= 3 && s.rows % 6 === 0;
    s.tufts.push({ stem: s.lastStem, wy: s.nextRow, side: Math.random() < 0.5 ? -1 : 1, gold, bites: gold ? 3 : 1 });
    s.nextRow -= GAP;
  }
  s.tufts = s.tufts.filter((t) => t.bites > 0 && t.wy - s.cam < 720);
}

const CRUNCH = [{ f: 2100, dur: 0.05, gain: 0.12, noise: true }, { f: 1500, dur: 0.06, at: 0.09, gain: 0.1, noise: true }, { f: 520, to: 700, dur: 0.09, at: 0.05, gain: 0.05 }];
const CREAK = [{ f: 170, to: 120, dur: 0.22, gain: 0.06, type: 'sawtooth' as const }, { f: 200, to: 110, dur: 0.3, at: 0.26, gain: 0.06, type: 'sawtooth' as const }];
const WIND = [{ f: 420, dur: 1.1, gain: 0.07, noise: true }, { f: 700, dur: 1.4, at: 0.7, gain: 0.05, noise: true }];
const GIGGLE = [{ f: 620, to: 780, dur: 0.08, gain: 0.08 }, { f: 680, to: 860, dur: 0.08, at: 0.11, gain: 0.08 }, { f: 740, to: 980, dur: 0.12, at: 0.22, gain: 0.08 }];

function bite(rt: Rt, t: Tuft, x: number, fx: AudioFxBridge) {
  const s = rt.state;
  const y = t.wy - s.cam;
  t.bites -= 1;
  rt.count = (rt.count ?? 0) + 1;
  rt.score += t.gold ? 60 : 40;
  s.popups.push({ x, y: y - 40, text: t.gold ? 'Miam doré !' : 'Miam !', color: t.gold ? '#fde047' : '#d9f99d', life: 0.8 });
  spawnParticles(s.particles, x, y, 7, { color: t.gold ? '#facc15' : '#84cc16', kind: 'leaf', size: 5 });
  fx.play(CRUNCH);
}

function hurt(rt: Rt, fx: AudioFxBridge, why: string) {
  const s = rt.state;
  if (s.invuln > 0) return;
  rt.lives -= 1;
  s.invuln = 2;
  rt.banner = why;
  spawnParticles(s.particles, s.x, s.y - 20, 8, { color: '#fde68a' });
  fx.hit();
  if (rt.lives <= 0) {
    rt.status = 'gameover';
    rt.statusText = 'Le panda redescend se reposer. On recommence ?';
  }
}

export const risky = (s: PandaState, stem: number) =>
  !standing(s, stem) || s.crack?.stem === stem || s.cones.some((c) => c.stem === stem && c.y < s.y + 30);
/** Le panda garde toujours une tige sûre : la sienne, ou celle d'à côté. */
const fair = (s: PandaState) => [s.stem, s.stem - 1, s.stem + 1].some((i) => !risky(s, i));

function dropCone(s: PandaState, stem: number, warn: number): boolean {
  if (!standing(s, stem)) return false;
  s.cones.push({ stem, y: -30, warn, rot: 0 });
  if (fair(s)) return true;
  s.cones.pop();
  return false;
}

function stepBoss(rt: Rt, b: Boss, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  b.t -= dt;
  const top = b.mode === 'tired' ? clamp(s.y, 230, 400) : 150;
  b.y += (top - b.y) * Math.min(1, dt * 2.6);
  b.x += (stemX(s, b.stem, b.y) - b.x) * Math.min(1, dt * 5);
  if (b.mode === 'tired') {
    if (Math.hypot(b.x - s.x, b.y - s.y) < 58) {
      b.hp -= 1;
      rt.score += 100;
      s.popups.push({ x: b.x, y: b.y - 50, text: 'Guili-guili !', color: '#fbcfe8', life: 1 });
      spawnParticles(s.particles, b.x, b.y, 12, { color: '#f9a8d4' });
      fx.play(GIGGLE);
      if (b.hp <= 0) {
        s.boss = null;
        s.bossDone = true;
        rt.score += 300;
        rt.banner = 'Le macaque rigole et te laisse les feuilles !';
        fx.bonus();
        return;
      }
      b.mode = 'flee';
      b.t = 1;
      b.stem = (s.stem + 2) % 4;
    } else if (b.t <= 0) {
      b.mode = 'flee';
      b.t = 0.8;
    }
  } else if (b.t <= 0) {
    if (b.mode === 'flee') {
      b.mode = 'throw';
      b.shots = 0;
      b.t = 0.6;
    } else if (b.shots < 3) {
      b.shots += 1;
      b.t = 1.5;
      dropCone(s, s.stem, warnOf(rt.level));
      fx.warn();
    } else {
      b.mode = 'tired';
      b.t = 5;
      b.stem = s.stem < 2 ? s.stem + 1 : s.stem - 1;
      rt.banner = 'Le macaque est fatigué : va le chatouiller !';
    }
  }
}

function step(rt: Rt, input: ArcadeInput, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  const lv = rt.level;
  s.time += dt;
  s.invuln = Math.max(0, s.invuln - dt);
  s.munch = Math.max(0, s.munch - dt);
  s.rest = Math.max(0, s.rest - dt);
  stepFloatingPopups(s.popups, dt);
  stepParticles(s.particles, dt);

  // ----- vent (niveaux 5 et 6) -----
  if (lv >= 5) {
    if (s.gust) {
      s.gust.t += dt;
      if (s.gust.t > GUST_WARN + GUST) { s.gust = null; s.gustT = 6; }
    } else if ((s.gustT -= dt) <= 0) {
      s.gust = { dir: Math.random() < 0.5 ? -1 : 1, t: 0 };
      rt.banner = s.gust.dir > 0 ? 'Le vent souffle vers la droite !' : 'Le vent souffle vers la gauche !';
      fx.play(WIND);
    }
  }
  const blow = s.gust && s.gust.t > GUST_WARN ? s.gust.dir : 0;
  s.wind += (blow - s.wind) * Math.min(1, dt * 2.2);

  // ----- le panda -----
  let climb = (input.up ? 1 : 0) - (input.down ? 1 : 0);
  let side = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let chomp = input.action || input.justAction;
  if (input.pointerDown && input.pointerX !== null && input.pointerY !== null && !climb && !side) {
    // doigt posé : le panda va vers lui et croque tout seul
    const wanted = STEMS.reduce((best, _, i) => (Math.abs(stemX(s, i, s.y) - input.pointerX!) < Math.abs(stemX(s, best, s.y) - input.pointerX!) ? i : best), 0);
    side = Math.sign(wanted - s.stem);
    const dy = input.pointerY - s.y;
    if (Math.abs(dy) > 16) climb = dy < 0 ? 1 : -1;
    chomp = true;
  }
  if (input.justLeft) side = -1;
  if (input.justRight) side = 1;

  if (s.jump >= 1) {
    if (side && s.rest <= 0 && s.munch < 0.16) {
      // le vent dans le dos : on saute deux tiges d'un coup
      const long = blow === side && standing(s, s.stem + side * 2) ? 2 : 1;
      if (standing(s, s.stem + side * long)) {
        s.from = s.stem;
        s.stem += side * long;
        s.jump = 0;
        s.dir = side;
        fx.jump();
      }
    }
  } else {
    s.jump = Math.min(1, s.jump + dt / JUMP);
    if (s.jump >= 1) { s.rest = 0.12; fx.step(); }
  }
  if (s.munch <= 0) {
    const speed = climb > 0 ? 135 : climb < 0 ? 175 : 0;
    s.wy -= climb * speed * dt;
    s.climb += Math.abs(climb) * dt * 9;
  }
  s.wy = Math.min(s.wy, START);
  if (s.boss) s.wy = clamp(s.wy, s.cam + 190, s.cam + 520);
  else {
    const want = Math.min(START - EYE_LINE, s.wy - EYE_LINE);
    s.cam += (want - s.cam) * Math.min(1, dt * 7);
  }
  s.y = s.wy - s.cam;
  const k = s.jump * s.jump * (3 - 2 * s.jump);
  s.x = stemX(s, s.from, s.y) * (1 - k) + stemX(s, s.stem, s.y) * k;
  if (s.jump >= 1) s.from = s.stem;

  grow(s, lv);
  if (chomp && s.munch <= 0 && s.jump >= 1) {
    const t = s.tufts.find((it) => near(s, it));
    if (t) {
      s.munch = 0.3;
      bite(rt, t, s.x, fx);
    }
  }

  // ----- pommes de pin (à partir du niveau 2) -----
  if (lv >= 2 && !s.boss && (s.coneT -= dt) <= 0) {
    const falls = dropCone(s, Math.random() < 0.7 ? s.stem : Math.floor(Math.random() * 4), warnOf(lv));
    s.coneT = falls ? 4.3 - Math.min(lv, 4) * 0.42 + Math.random() : 0.4;
    if (falls) fx.warn();
  }
  for (const c of s.cones) {
    if ((c.warn -= dt) > 0) continue;
    c.y += (200 + Math.min(lv, 5) * 26) * dt;
    c.rot += dt * 5;
    if (Math.abs(c.y - (s.y - 8)) < 34 && Math.abs(stemX(s, c.stem, c.y) - s.x) < 32 && s.invuln <= 0) {
      hurt(rt, fx, 'Aïe, une pomme de pin ! Change de tige quand elle tombe.');
      c.y = 999;
    }
  }
  s.cones = s.cones.filter((c) => c.y < 700);

  // ----- tige qui craque (à partir du niveau 3) -----
  if (s.crack) {
    const before = s.crack.t;
    s.crack.t += dt;
    if (before < 0.8 && s.crack.t >= 0.8) fx.play(CREAK);
    if (before <= CRACK_WARN && s.crack.t > CRACK_WARN) {
      const { stem } = s.crack;
      fx.play([{ f: 900, dur: 0.12, gain: 0.14, noise: true }, { f: 140, to: 60, dur: 0.3, at: 0.05, gain: 0.1 }]);
      spawnParticles(s.particles, STEMS[stem], s.y, 14, { color: '#c6a15b', kind: 'dust', size: 7 });
      if (s.stem === stem) {
        hurt(rt, fx, 'La tige est tombée ! Saute dès qu’elle tremble.');
        s.stem += standing(s, stem + 1) ? 1 : -1;
        s.jump = 0;
      }
    }
    if (s.crack.t > CRACK_WARN + GONE) s.crack = null;
  } else if (lv >= 3 && !s.boss && (s.crackT -= dt) <= 0) {
    s.crack = { stem: s.stem, t: 0 };
    s.crackT = 7.5 - Math.min(lv, 4) * 0.6;
    if (fair(s)) fx.play(CREAK);
    else { s.crack = null; s.crackT = 0.4; }
  }

  // ----- bébé panda : il croque une touffe de temps en temps -----
  if (lv >= 2) {
    s.baby ??= { x: s.x + 60, wy: s.wy + 60, t: 5, goal: null, munch: 0 };
    const b = s.baby;
    b.munch = Math.max(0, b.munch - dt);
    b.t -= dt;
    if (b.t <= 0 && !b.goal) {
      b.goal = s.tufts.filter((t) => !t.gold && !near(s, t) && t.wy - s.cam > 60 && t.wy - s.cam < 560).pop() ?? null;
      if (!b.goal) b.t = 1;
    }
    if (b.goal && b.goal.bites <= 0) b.goal = null;
    const home = s.stem === 0 ? 1 : s.stem - 1;
    const wy = b.goal ? b.goal.wy : s.wy + 74;
    const x = stemX(s, b.goal ? b.goal.stem : home, wy - s.cam);
    const d = Math.hypot(x - b.x, wy - b.wy);
    const go = Math.min(d, 190 * dt);
    if (d > 0.5) { b.x += ((x - b.x) / d) * go; b.wy += ((wy - b.wy) / d) * go; }
    if (b.goal && d < 14) {
      bite(rt, b.goal, b.x, fx);
      b.goal = null;
      b.munch = 0.5;
      b.t = 9;
    }
  }

  // ----- le Macaque Farceur (niveaux 4 et 6), à mi-chemin -----
  if (!s.boss && !s.bossDone && (lv === 4 || lv === 6) && rt.goal && (rt.count ?? 0) >= rt.goal / 2) {
    s.boss = { x: 360, y: -60, hp: 3, maxHp: 3, stem: (s.stem + 2) % 4, mode: 'throw', t: 1.8, shots: 0 };
    s.cones = [];
    s.crack = null;
    rt.banner = 'Le Macaque Farceur lance des pommes de pin !';
    fx.roar();
  }
  if (s.boss) stepBoss(rt, s.boss, dt, fx);

  rt.metrics = [{ label: 'Hauteur', value: `${Math.round((START - s.wy) / 40)} m` }];
}

// ---------- décor ----------
const SKIES = [
  ['#f7e8c4', '#cfe6bd', '#8fbf95'], ['#e3f3da', '#b9ddb4', '#74ab86'], ['#fbe3b0', '#dcd79a', '#8fae6b'],
  ['#d9ecdf', '#a4cdb8', '#5d9583'], ['#cfe6e4', '#9cc6c0', '#578a8a'], ['#c9d3ec', '#a3b6d4', '#5f7a9c'],
];

function bamboo(ctx: Ctx, x0: number, x1: number, w: number, scroll: number, colors: [string, string, string], nodes: number) {
  // x0 = en haut, x1 = en bas ; les nœuds défilent avec la hauteur
  const at = (y: number) => x0 + ((x1 - x0) * y) / 640;
  const from = -((scroll % nodes) + nodes) % nodes - nodes;
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, colors[1]);
  g.addColorStop(0.35, colors[0]);
  g.addColorStop(1, colors[2]);
  ctx.save();
  ctx.transform(1, 0, (x1 - x0) / 640, 1, x0, 0);
  ctx.fillStyle = g;
  for (let y = from; y < 660; y += nodes) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, y + 3);
    ctx.quadraticCurveTo(-w * 0.42, y + nodes / 2, -w * 0.5, y + nodes - 1);
    ctx.lineTo(w * 0.5, y + nodes - 1);
    ctx.quadraticCurveTo(w * 0.42, y + nodes / 2, w * 0.5, y + 3);
    ctx.fill();
  }
  ctx.restore();
  return { from, at };
}

function leaf(ctx: Ctx, x: number, y: number, len: number, rot: number, fill: string, w = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(len / 40, len / 40);
  shape(ctx, 'M0,0C8,-8 26,-9 40,0C26,7 8,7 0,0Z', fill, w);
  ctx.restore();
}

const TILE = 720;
const curtains = new Map<number, HTMLCanvasElement>();
/** Rideau de bambous lointains, peint une seule fois et répété en hauteur : les petits téléphones suivent. */
function curtain(depth: number, n: number, w: number): HTMLCanvasElement {
  let c = curtains.get(depth);
  if (c) return c;
  curtains.set(depth, (c = document.createElement('canvas')));
  c.width = 800;
  c.height = TILE;
  const ctx = c.getContext('2d')!;
  for (let i = 0; i < n; i++) {
    const x = 40 + ((i + 0.2 + hash(i + depth * 40) * 0.6) / n) * 720;
    ctx.save();
    bamboo(ctx, x, x, w, 0, ['#8dbb8b', '#6d9f78', '#4d8068'], 90);
    ctx.translate(0, 630);
    bamboo(ctx, x, x, w, 0, ['#8dbb8b', '#6d9f78', '#4d8068'], 90);
    ctx.restore();
    for (let j = -1; j <= 8; j++) {
      if (hash(((j + 8) % 8) * 7 + i * 13) > 0.6) for (const r of [0.4, 0.9, 2.3]) leaf(ctx, x, j * 90, 34 + depth * 20, r, '#5f9470');
    }
  }
  return c;
}

function drawForest(ctx: Ctx, s: PandaState, level: number) {
  const [top, mid, low] = SKIES[clamp(level, 1, 6) - 1];
  ctx.fillStyle = vertical(ctx, 0, 640, [top, mid, low]);
  ctx.fillRect(0, 0, 720, 640);
  // soleil (ou lune) dans la brume
  const sun = ctx.createRadialGradient(520, 130, 10, 520, 130, 210);
  sun.addColorStop(0, 'rgba(255,255,240,0.95)');
  sun.addColorStop(0.24, 'rgba(255,250,215,0.6)');
  sun.addColorStop(1, 'rgba(255,250,215,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(290, 0, 430, 360);
  // montagnes, à peine plus basses quand on monte
  const sink = Math.min(120, (START - s.wy) * 0.02);
  for (const [i, c] of ['rgba(95,140,130,0.28)', 'rgba(80,128,112,0.34)'].entries()) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, 640);
    for (let x = 0; x <= 720; x += 40) ctx.lineTo(x, 330 + i * 70 + sink - Math.sin(x * 0.011 + i * 2.1) * 70 - Math.sin(x * 0.03 + i) * 16);
    ctx.lineTo(720, 640);
    ctx.fill();
  }
  // deux rideaux de bambous lointains
  for (const [depth, n, w, alpha] of [[0.25, 13, 9, 0.3], [0.5, 9, 15, 0.45]] as const) {
    const img = curtain(depth, n, w);
    const y = -((((s.cam * depth) % TILE) + TILE) % TILE);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.transform(1, 0, (-s.wind * 60 * depth) / 640, 1, s.wind * 60 * depth - 40, 0);
    ctx.drawImage(img, 0, y);
    ctx.drawImage(img, 0, y + TILE);
    ctx.restore();
    // brume entre les plans
    for (let i = 0; i < 2; i++) {
      const y = 190 + i * 250 + depth * 90;
      const mx = ((hash(i + depth) * 900 + s.time * (9 + depth * 14) * (1 + Math.abs(s.wind) * 4)) % 1100) - 200;
      const g = ctx.createRadialGradient(mx, y * 4, 10, mx, y * 4, 260);
      g.addColorStop(0, 'rgba(255,255,250,0.5)');
      g.addColorStop(1, 'rgba(255,255,250,0)');
      ctx.save();
      ctx.scale(1, 0.25);
      ctx.fillStyle = g;
      ctx.fillRect(mx - 260, y * 4 - 260, 520, 520);
      ctx.restore();
    }
  }
  // rayons de lumière
  ctx.save();
  ctx.globalAlpha = 0.13 + Math.sin(s.time * 0.5) * 0.03;
  ctx.fillStyle = '#fffbe0';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(470 + i * 45, -10);
    ctx.lineTo(500 + i * 45, -10);
    ctx.lineTo(180 + i * 130, 650);
    ctx.lineTo(90 + i * 130, 650);
    ctx.fill();
  }
  ctx.restore();
}

const GREEN: [string, string, string] = ['#b7dc7c', '#79ad4b', '#4f7f36'];
const OLD: [string, string, string] = ['#e5cf86', '#b99648', '#8d6a2c'];

function drawStem(ctx: Ctx, s: PandaState, i: number) {
  const c = s.crack?.stem === i ? s.crack : null;
  const old = c && c.t <= CRACK_WARN;
  ctx.save();
  if (c && c.t > CRACK_WARN) {
    const t = c.t - CRACK_WARN;
    if (t < 0.9) {
      // elle bascule sur le côté et disparaît
      ctx.globalAlpha = 1 - t / 0.9;
      ctx.translate(STEMS[i], 640);
      ctx.rotate((i < 2 ? -1 : 1) * t * t * 0.7);
      ctx.translate(-STEMS[i], -640 + t * 160);
    } else {
      // une jeune tige repousse
      ctx.beginPath();
      ctx.rect(0, 640 * (1 - clamp((t - (GONE - 0.8)) / 0.8, 0, 1)), 720, 640);
      ctx.clip();
    }
  }
  const shake = old ? Math.sin(s.time * 60) * (1.5 + c.t * 2) : 0;
  const x0 = stemX(s, i, 0) + shake;
  const x1 = stemX(s, i, 640) + shake;
  ctx.fillStyle = 'rgba(38,66,40,0.55)';
  ctx.beginPath();
  ctx.moveTo(x0 - 15, 0); ctx.lineTo(x0 + 15, 0); ctx.lineTo(x1 + 15, 640); ctx.lineTo(x1 - 15, 640);
  ctx.fill();
  const { from, at } = bamboo(ctx, x0, x1, 26, s.cam, old ? OLD : GREEN, 80);
  for (let y = from, j = Math.floor(s.cam / 80); y < 660; y += 80, j++) {
    const x = at(y);
    ctx.fillStyle = old ? '#8d6a2c' : '#47753a';
    ctx.beginPath();
    ctx.roundRect(x - 16, y - 2, 32, 6, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,235,0.5)';
    ctx.fillRect(x - 7, y + 14, 3.5, 40);
    const h = hash(j * 5 + i * 17);
    if (h > 0.72) {
      const sd = h > 0.86 ? 1 : -1;
      for (const r of [-0.5, 0.15]) leaf(ctx, x + sd * 14, y, 30, (sd > 0 ? r : Math.PI - r) + Math.sin(s.time * 1.4 + j) * 0.08, old ? '#b8a04e' : '#5c9440', 1.5);
    }
  }
  if (old) {
    ctx.strokeStyle = '#4a2c1a';
    ctx.lineWidth = 2.5;
    for (const dy of [-90, 10, 100]) {
      const y = s.y + dy;
      const x = stemX(s, i, y) + shake;
      ctx.beginPath();
      ctx.moveTo(x - 12, y); ctx.lineTo(x - 3, y + 8); ctx.lineTo(x + 2, y - 4); ctx.lineTo(x + 12, y + 7);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawTuft(ctx: Ctx, s: PandaState, t: Tuft) {
  const y = t.wy - s.cam;
  if (y < -50 || y > 690 || gone(s, t.stem)) return;
  const x = stemX(s, t.stem, y) + t.side * 12;
  const ready = near(s, t) && s.jump >= 1;
  const sway = Math.sin(s.time * 2.2 + t.wy) * 0.07 + s.wind * 0.2;
  const size = (t.gold ? 42 + t.bites * 4 : 46) * (ready ? 1.1 + Math.sin(s.time * 10) * 0.05 : 1);
  const [a, b] = t.gold ? ['#ffd94a', '#f0ac1c'] : ['#a4e254', '#6fbd35'];
  oval(ctx, x + t.side * 18, y, 34, 30, t.gold ? 'rgba(255,240,150,0.55)' : 'rgba(240,255,190,0.5)');
  const base = t.side > 0 ? 0 : Math.PI;
  for (const [i, r] of [-0.95, 0.75, -0.45, 0.3, -0.08].entries()) leaf(ctx, x, y, size * (i === 4 ? 1.1 : 0.92), base + t.side * r + sway, i % 2 ? a : b, 2);
}

function drawCone(ctx: Ctx, s: PandaState, c: Cone) {
  if (c.warn > 0) {
    // annonce : juste au-dessus du panda, là où l'on regarde
    const y = Math.max(70, s.y - 185);
    const x = stemX(s, c.stem, y);
    const k = 1 + Math.sin(s.time * 14) * 0.1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    shape(ctx, 'M0,24L-22,-14Q-22,-20 -15,-20H15Q22,-20 22,-14Z', '#ffcf3f', 3);
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.roundRect(-3, -14, 6, 16, 3); ctx.fill();
    oval(ctx, 0, 9, 3.4, 3.4, INK);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(stemX(s, c.stem, c.y), c.y);
  ctx.rotate(Math.sin(c.rot) * 0.4);
  oval(ctx, 0, 0, 15, 19, '#a86a3a', 3);
  ctx.strokeStyle = '#6d3f20';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const y of [-9, -1, 7]) { ctx.moveTo(-13, y); ctx.quadraticCurveTo(-6, y + 8, 0, y + 1); ctx.quadraticCurveTo(6, y + 8, 13, y); }
  ctx.stroke();
  leaf(ctx, 0, -18, 16, -0.6, '#6fae4e', 2);
  ctx.restore();
}

// ---------- personnages ----------
export const PANDA_HEAD = 'M33.4,27.6C32.8,17.4 41,10.6 52.6,10.6C64.2,10.6 72.4,17.2 72,27.2C71.6,36.8 64,42 52.8,42C41.6,42 34,37 33.4,27.6Z';
const BLACK = '#3a3338';

/** Tête du compagnon, centrée en (0, 0) ; mood : yeux ouverts, contents (croque) ou « aïe ». */
function pandaHead(ctx: Ctx, mood: 'open' | 'munch' | 'ouch', time: number, look = 0) {
  ctx.save();
  ctx.translate(-52.6, -26.4);
  for (const x of [37.6, 67.4]) { oval(ctx, x, 13.6, 6.2, 6.2, BLACK, 2.3); oval(ctx, x, 14.4, 3, 3, '#6b5f68'); }
  shape(ctx, PANDA_HEAD, '#fbf8f2', 2.4);
  ctx.translate(look * 1.6, 0);
  oval(ctx, 44.6, 27.4, 5.4, 6.8, BLACK, 0, 0.5);
  oval(ctx, 60.8, 27.4, 5.4, 6.8, BLACK, 0, -0.5);
  oval(ctx, 39.4, 34.6, 3.2, 1.9, '#ffb0b8');
  oval(ctx, 66, 34.6, 3.2, 1.9, '#ffb0b8');
  const blink = time % 3.4 < 0.12;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  for (const x of [45.6, 59.8]) {
    if (mood === 'open' && !blink) {
      oval(ctx, x, 26.6, 2.9, 3.6, '#2b1810', 0.9, 0, '#fff');
      oval(ctx, x - 0.9, 25.2, 1.2, 1.2, '#fff');
    } else {
      ctx.beginPath();
      if (mood === 'ouch') { ctx.moveTo(x - 2.4, 24.6); ctx.lineTo(x + 2.4, 28.8); ctx.moveTo(x + 2.4, 24.6); ctx.lineTo(x - 2.4, 28.8); }
      else { ctx.moveTo(x - 2.7, 27.8); ctx.quadraticCurveTo(x, 23, x + 2.7, 27.8); }
      ctx.stroke();
    }
  }
  oval(ctx, 52.7, 31.6, 3, 2.1, '#2e2529');
  if (mood === 'munch') {
    const o = 1.6 + Math.abs(Math.sin(time * 22)) * 2;
    oval(ctx, 52.7, 36.6, 3, o, '#8c3b30', 1.3);
    leaf(ctx, 55, 37, 13, 0.35, '#8fd04a', 1.2);
  } else shape(ctx, 'M49.6,35.2Q51.2,37.4 52.7,35.4Q54.2,37.4 55.8,35.2', null, 1.5);
  ctx.restore();
}

/** Panda agrippé à sa tige (centre du corps en x, y) ; jump entre 0 et 1 = en l'air. */
export function drawPanda(ctx: Ctx, x: number, y: number, o: { k?: number; climb: number; jump: number; dir: number; mood: 'open' | 'munch' | 'ouch'; time: number; old?: boolean }) {
  const air = o.jump < 1 ? Math.sin(o.jump * Math.PI) : 0;
  const k = (o.k ?? 1) * 1.42;
  ctx.save();
  ctx.translate(x, y - air * 26);
  ctx.scale(k, k);
  ctx.rotate(o.dir * air * 0.28);
  const a = Math.sin(o.climb) * 3.5;
  if (air) for (const sd of [-1, 1]) limb(ctx, [sd * 9, 14, sd * 17, 22], 9, BLACK);
  oval(ctx, 0, 9, 17.5, 17, '#fbf8f2', 2.4);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 9, 16.4, 15.9, 0, 0, TAU);
  ctx.clip();
  oval(ctx, 0, -4, 20, 11, BLACK);
  oval(ctx, 0, 24, 13, 6, '#eadfd6');
  ctx.restore();
  if (!air) {
    // agrippé : la tige passe devant le ventre, les pattes se referment dessus
    const w = 26 / k;
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    for (const [i, c] of (o.old ? OLD : GREEN).entries()) g.addColorStop([0.35, 0, 1][i], c);
    ctx.fillStyle = 'rgba(38,66,40,0.6)';
    ctx.fillRect(-w / 2 - 1.4, -8, w + 2.8, 36);
    ctx.fillStyle = g;
    ctx.fillRect(-w / 2, -8, w, 36);
  }
  for (const sd of [-1, 1]) {
    if (air) limb(ctx, [sd * 13, 0, sd * 22, -4, sd * 26, -12], 8, BLACK);
    else {
      limb(ctx, [sd * 14, 16, sd * 21, 23, sd * 6, 23 - sd * a], 8.5, BLACK);
      limb(ctx, [sd * 14, 1, sd * 24, 10, sd * 5, 8 + sd * a], 8, BLACK);
    }
    if (air) { oval(ctx, sd * 18, 24, 6.2, 5.4, BLACK, 2.2); oval(ctx, sd * 18, 25, 3, 2.2, '#e8a3a8'); }
  }
  ctx.translate(0, -13);
  ctx.rotate(o.mood === 'munch' ? Math.sin(o.time * 22) * 0.05 : Math.sin(o.time * 1.7) * 0.04);
  pandaHead(ctx, o.mood, o.time, air ? o.dir : 0);
  ctx.restore();
}

function drawMacaque(ctx: Ctx, b: Boss, time: number) {
  const tired = b.mode === 'tired';
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(1.5, 1.5);
  const fur = '#b98d63', dark = '#8f6843', skin = '#f3a58e';
  limb(ctx, [6, 22, 34, 34, 28, 8], 4, dark);
  for (const sd of [-1, 1]) {
    limb(ctx, [sd * 8, 18, sd * 18, 26, sd * 5, 30], 6, dark);
    if (tired) limb(ctx, [sd * 13, 2, sd * 24, 12, sd * 20, 20], 6, dark);
    else limb(ctx, [sd * 13, 2, sd * 28, -10, sd * 22, -26 + Math.sin(time * 9 + sd) * 4], 6, dark);
  }
  oval(ctx, 0, 11, 16, 16, fur, 2.4);
  oval(ctx, 0, 14, 10, 10, '#f0d9b8');
  for (const sd of [-1, 1]) { oval(ctx, sd * 19, -14, 5.4, 6, skin, 2.2); oval(ctx, sd * 19, -14, 2.6, 3, '#d97f6c'); }
  shape(ctx, 'M-19,-12C-20,-26 -12,-32 -7,-31L-4,-36L0,-31L5,-35L7,-31C13,-31 20,-25 19,-12C18,-2 10,3 0,3C-10,3 -18,-2 -19,-12Z', fur, 2.4);
  shape(ctx, 'M-13,-12C-14,-21 -5,-23 0,-18C5,-23 14,-21 13,-12C12,-3 7,0 0,0C-7,0 -12,-3 -13,-12Z', skin);
  for (const sd of [-1, 1]) {
    if (tired) shape(ctx, sd < 0 ? 'M-9,-16L-3,-11M-3,-16L-9,-11' : 'M9,-16L3,-11M3,-16L9,-11', null, 2);
    else { oval(ctx, sd * 5.6, -13, 3, 3.6, '#fff', 1.4); oval(ctx, sd * 5.6 + 0.6, -12.4, 1.7, 2.2, '#2b1810'); }
  }
  oval(ctx, 0, -8, 2, 1.3, '#8c3b30');
  if (tired) oval(ctx, 0, -3.6, 2.6, 2, '#8c3b30', 1.2);
  else shape(ctx, 'M-6,-5.6Q0,1.4 6,-5.6Q0,-3.6 -6,-5.6Z', '#fff', 1.4);
  // couronne de feuilles
  for (let i = -2; i <= 2; i++) leaf(ctx, i * 6, -28 + Math.abs(i) * 1.5, 13, -Math.PI / 2 + i * 0.35, i % 2 ? '#8fd04a' : '#5c9440', 1.4);
  if (tired) for (let i = 0; i < 3; i++) {
    const a = time * 3 + (i * TAU) / 3;
    ctx.fillStyle = '#fde047';
    ctx.font = '800 11px Andika, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', Math.cos(a) * 22, -36 + Math.sin(a) * 6);
  }
  ctx.restore();
  if (tired) drawCompanionTag(ctx, b.x, b.y + 66, 'Chatouille-le !', '#fbcfe8');
}

function draw(ctx: Ctx, rt: Rt) {
  const s = rt.state;
  drawForest(ctx, s, rt.level);
  // sol du départ
  const ground = 470 - s.cam;
  for (let i = 0; i < 4; i++) drawStem(ctx, s, i);
  if (ground < 660) {
    ctx.fillStyle = vertical(ctx, ground, ground + 170, ['#7fae57', '#4c7a3f']);
    ctx.beginPath();
    ctx.moveTo(0, 700);
    for (let x = 0; x <= 720; x += 24) ctx.lineTo(x, ground + 8 + Math.sin(x * 0.02) * 8);
    ctx.lineTo(720, 700);
    ctx.fill();
    for (let i = 0; i < 26; i++) leaf(ctx, hash(i) * 720, ground + 14 + hash(i + 50) * 70, 20 + hash(i + 9) * 14, -Math.PI / 2 + (hash(i + 3) - 0.5) * 1.4, i % 2 ? '#8cc35c' : '#5f9a45');
  }
  for (const t of s.tufts) drawTuft(ctx, s, t);
  if (s.baby) {
    drawPanda(ctx, s.baby.x, s.baby.wy - s.cam, { k: 0.58, climb: s.time * 8, jump: 1, dir: 1, mood: s.baby.munch > 0 ? 'munch' : 'open', time: s.time + 1 });
    drawCompanionTag(ctx, s.baby.x, s.baby.wy - s.cam + 40, 'Bébé panda', '#d9f99d');
  }
  if (s.boss) drawMacaque(ctx, s.boss, s.time);
  if (s.invuln <= 0 || Math.floor(s.time * 10) % 2 === 0) {
    drawPanda(ctx, s.x, s.y, { climb: s.climb, jump: s.jump, dir: s.dir, mood: s.invuln > 1.2 ? 'ouch' : s.munch > 0 ? 'munch' : 'open', time: s.time, old: s.crack?.stem === s.stem });
  }
  for (const c of s.cones) drawCone(ctx, s, c);
  // feuilles (ou flocons, au niveau 6) portées par l'air ; une rafale s'annonce par leur course
  const rush = s.gust ? s.gust.dir * (s.gust.t < GUST_WARN ? 240 : 420) : 0;
  const windy = Math.abs(rush) > 0 || Math.abs(s.wind) > 0.2;
  for (let i = 0; i < (windy ? 26 : 13); i++) {
    const sp = 22 + hash(i) * 26;
    const y = (((hash(i + 20) * 700 + s.time * sp - s.cam * 0.8) % 700) + 700) % 700 - 30;
    const x = (((hash(i + 60) * 760 + Math.sin(s.time * 0.9 + i) * 26 + rush * (s.gust?.t ?? 0) * (0.7 + hash(i + 5))) % 760) + 760) % 760 - 20;
    if (rt.level === 6 && i % 2) oval(ctx, x, y, 3.4, 3.4, 'rgba(255,255,255,0.9)');
    else leaf(ctx, x, y, 15, s.time * (1 + hash(i)) + i, i % 3 ? 'rgba(150,200,90,0.85)' : 'rgba(230,200,110,0.85)');
  }
  drawParticles(ctx, s.particles);
  drawFloatingPopups(ctx, s.popups);
  if (s.boss) drawBossHealthBar(ctx, 'Macaque Farceur', s.boss.hp, s.boss.maxHp, '#f59e0b');
}

const engine: ArcadeGameEngine<PandaState> = {
  id: 'panda',
  controlScheme: 'dpad-action',
  actionLabel: 'Croquer',
  backdropColors: ['#cfe6bd', '#4f7f5c'],
  instructions: 'Grimpe et descends sur les tiges, saute à gauche ou à droite, et croque les feuilles tendres.',
  createInitial: () => {
    const s: PandaState = {
      time: 0, x: STEMS[1], y: EYE_LINE, wy: START, cam: START - EYE_LINE,
      stem: 1, from: 1, jump: 1, rest: 0, munch: 0, invuln: 0, climb: 0, dir: 1,
      tufts: [], nextRow: START - 110, lastStem: 1, rows: 0,
      cones: [], coneT: 5, crack: null, crackT: 6, gust: null, gustT: 5, wind: 0,
      baby: null, boss: null, bossDone: false, popups: [], particles: [],
    };
    grow(s, 1);
    return {
      state: s, score: 0, lives: 5, maxLives: 5, level: 1, count: 0, status: 'playing', statusText: '',
      banner: null, metrics: [{ label: 'Hauteur', value: '0 m' }],
    };
  },
  step,
  draw,
};

export const panda: AnimalGame = {
  meta: {
    id: 'panda',
    animalName: 'Panda',
    title: 'La Forêt de Bambous',
    genre: 'Grimpe dans les bambous',
    category: 'action',
    tagline: 'Grimpe de tige en tige dans la forêt brumeuse et croque les feuilles les plus tendres.',
    controlsHint: 'Flèches Grimper & Sauter · Espace Croquer',
    accentColor: '#a3e635',
    cardBg: '#1d3324',
    badgeText: 'Escalade',
  },
  engine,
  levels: {
    hints: [
      'Grimpe, saute de tige en tige et croque les feuilles.',
      'Des pommes de pin tombent ! Un bébé panda t’aide.',
      'Une tige tremble ? Saute vite, elle va tomber !',
      'Le Macaque Farceur arrive : chatouille-le !',
      'Le vent penche les tiges : tu sautes plus loin avec lui.',
      'La forêt enneigée : le vent, et le Macaque Farceur.',
    ],
    goal: counted('🎋', 18, 2),
  },
  framing: { area: [84, 0, 636, 640], see: [440, 430], focus: (x, y) => [x, y - 50] },
  stars: { oneStar: 400, twoStars: 900, threeStars: 1600 },
  music: {
    tempoMs: 370,
    melody: [659.25, 0, 783.99, 880, 783.99, 0, 659.25, 587.33, 523.25, 0, 587.33, 659.25, 783.99, 659.25, 587.33, 0],
    harmony: [392, 0, 523.25, 0, 440, 0, 523.25, 0, 329.63, 0, 392, 0, 440, 0, 392, 0],
    bass: [261.63, 0, 0, 0, 220, 0, 0, 0, 174.61, 0, 0, 0, 196, 0, 0, 0],
    wave: 'sine',
  },
  cry: [
    { f: 420, to: 360, dur: 0.12, gain: 0.09, type: 'triangle' },
    { f: 400, to: 340, dur: 0.12, at: 0.14, gain: 0.09, type: 'triangle' },
    { f: 380, to: 300, dur: 0.2, at: 0.28, gain: 0.08, type: 'triangle' },
  ],
  icon: (
    <g transform="translate(-28.6 -2.6) scale(1)" strokeLinejoin="round">
      <g fill={BLACK} stroke={INK} strokeWidth="2">
        <circle cx="38" cy="14" r="6" />
        <circle cx="67" cy="14" r="6" />
      </g>
      <path d={PANDA_HEAD} fill="#fbf8f2" stroke={INK} strokeWidth="2" />
      <ellipse cx="44.6" cy="27.4" rx="5.4" ry="6.8" fill={BLACK} transform="rotate(28 44.6 27.4)" />
      <ellipse cx="60.8" cy="27.4" rx="5.4" ry="6.8" fill={BLACK} transform="rotate(-28 60.8 27.4)" />
      <circle cx="45.4" cy="26" r="1.8" fill="#fff" />
      <circle cx="60" cy="26" r="1.8" fill="#fff" />
      <ellipse cx="52.7" cy="32" rx="3" ry="2.1" fill="#2e2529" />
      <path d="M49.6,35.4Q51.2,37.6 52.7,35.6Q54.2,37.6 55.8,35.4" fill="none" stroke={INK} strokeWidth="1.5" />
    </g>
  ),
};
