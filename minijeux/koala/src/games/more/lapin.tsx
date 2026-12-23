// Le Grand Potager : le lapin traverse les allées et le ruisseau, cueille des carottes en haut et les rapporte au terrier.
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

// ---------- règles ----------
const CELL = 60;
const X0 = 90;
const X1 = 630;
const HOME = 8;
export const rowY = (row: number) => 62 + row * CELL;
const snap = (x: number) => clamp(X0 + CELL * Math.round((x - X0) / CELL), X0, X1);
/** Tour complet d'une allée : les engins sortent d'une haie et reviennent par l'autre. */
const LOOP = 840;
const RECHARGE = 2.2;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;
export type Dir = keyof typeof DIRS;

type Kind = 'poule' | 'brouette' | 'tondeuse' | 'planche' | 'nenuphar';
const WIDE: Record<Kind, number> = { poule: 78, brouette: 92, tondeuse: 62, planche: 132, nenuphar: 92 };
export interface Lane { row: number; kind: Kind; v: number; n: number; off: number }
interface Plan {
  /** [rangée, engin, vitesse signée, nombre] */
  lanes: Array<[number, Kind, number, number]>;
  sprinkler?: [number, number];
  tunnel?: [[number, number], [number, number]];
  dog?: number;
  sunflowers?: Array<[number, number]>;
}
const PLANS: Plan[] = [
  { lanes: [[2, 'poule', 34, 2], [4, 'brouette', -42, 2], [6, 'poule', -30, 2]] },
  { lanes: [[2, 'planche', 30, 4], [4, 'brouette', -52, 2], [6, 'poule', 38, 3]] },
  { lanes: [[2, 'planche', -34, 4], [4, 'brouette', 54, 2], [6, 'tondeuse', -66, 2]], sprinkler: [6, 5], tunnel: [[1, 7], [8, 3]] },
  { lanes: [[2, 'planche', 32, 4], [3, 'nenuphar', -30, 5], [5, 'brouette', 56, 2], [6, 'tondeuse', -70, 2]] },
  { lanes: [[2, 'nenuphar', -34, 5], [4, 'tondeuse', 74, 2], [6, 'brouette', -56, 3], [7, 'poule', 44, 2]], dog: 3, sunflowers: [[1, 3], [4, 3], [6, 3]] },
  { lanes: [[2, 'planche', 38, 4], [3, 'nenuphar', -34, 5], [5, 'tondeuse', -80, 2], [6, 'brouette', 60, 3]], tunnel: [[1, 7], [8, 1]], dog: 4, sunflowers: [[2, 4], [5, 4]] },
];
const planOf = (level: number) => PLANS[clamp(level, 1, 6) - 1];
const GOALS = [6, 9, 9, 9, 9, 9];

interface Hop { fx: number; fr: number; tx: number; tr: number; t: number; dur: number; high: number; tumble?: boolean }
interface Dog { x: number; row: number; mode: 'sleep' | 'wake' | 'walk'; t: number; dir: number; alert: number }
interface Boss { x: number; y: number; row: number; hp: number; maxHp: number; mode: 'dig' | 'up' | 'away'; t: number; shots: number }
export interface LapinState {
  time: number; laid: number; x: number; y: number; row: number; dir: Dir; hop: Hop | null; next: Dir | null; hold: number;
  charge: number; invuln: number; carry: number; safe: [number, number]; tunnelT: number; tunnelTo: [number, number] | null;
  lanes: Lane[]; carrots: number[]; spin: number;
  dog: Dog | null; baby: { x: number; y: number; carry: number } | null;
  boss: Boss | null; bossDone: boolean; mud: Array<{ x: number; row: number; fx: number; fy: number; t: number }>;
  popups: FloatingPopup[]; particles: AnimParticle[];
}
type Rt = ArcadeRuntime<LapinState>;

export const itemX = (l: Lane, i: number, ahead = 0) => mod(l.off + l.v * ahead + (i * LOOP) / l.n, LOOP) - 60;
const floats = (l?: Lane) => l?.kind === 'planche' || l?.kind === 'nenuphar';
export const laneAt = (s: LapinState, row: number) => s.lanes.find((l) => l.row === row);
/** Ce qui flotte sous (x, rangée), dans `ahead` secondes. */
export function floaterAt(l: Lane, x: number, ahead = 0, slack = 0): number | null {
  for (let i = 0; i < l.n; i++) {
    const px = itemX(l, i, ahead);
    if (Math.abs(px - x) < WIDE[l.kind] / 2 + slack) return px;
  }
  return null;
}
/** Un engin passe-t-il en x, dans `ahead` secondes ? */
export const busy = (l: Lane, x: number, ahead = 0, slack = 12) => !floats(l) && floaterAt(l, x, ahead, slack) !== null;
/** Le jet de l'arroseur ne mouille que sa rangée, quand il passe à l'horizontale. */
export const wet = (s: LapinState, level: number, x: number, row: number, ahead = 0) => {
  const at = planOf(level).sprinkler;
  if (!at || at[1] !== row) return false;
  const a = s.spin + ahead * 0.9;
  const dx = x - (X0 + at[0] * CELL);
  return Math.abs(dx) < 132 && Math.abs(Math.sin(a)) < 0.3 && Math.sign(Math.cos(a)) === Math.sign(dx);
};
export const hidden = (s: LapinState, level: number) =>
  !!planOf(level).sunflowers?.some(([c, r]) => r === s.row && Math.abs(X0 + c * CELL - s.x) < 20);

const BOING = [{ f: 220, to: 620, dur: 0.16, gain: 0.09, type: 'triangle' as const }];
const PLUCK = [{ f: 300, to: 900, dur: 0.09, gain: 0.1, type: 'triangle' as const }, { f: 1400, dur: 0.05, at: 0.08, gain: 0.06, noise: true }];
const WOOF = [{ f: 300, to: 170, dur: 0.1, gain: 0.1, type: 'square' as const }, { f: 320, to: 170, dur: 0.12, at: 0.17, gain: 0.1, type: 'square' as const }];
const DIG = [{ f: 260, dur: 0.12, gain: 0.1, noise: true }, { f: 200, dur: 0.12, at: 0.16, gain: 0.1, noise: true }, { f: 280, dur: 0.12, at: 0.32, gain: 0.1, noise: true }];
const CHUCKLE = [{ f: 340, to: 280, dur: 0.09, gain: 0.08, type: 'square' as const }, { f: 360, to: 290, dur: 0.09, at: 0.13, gain: 0.08, type: 'square' as const }, { f: 400, to: 300, dur: 0.12, at: 0.26, gain: 0.08, type: 'square' as const }];

function lay(s: LapinState, level: number) {
  const p = planOf(level);
  s.laid = level;
  s.lanes = p.lanes.map(([row, kind, v, n], i) => ({ row, kind, v, n, off: i * 131 + 40 }));
  s.dog = p.dog ? { x: X1, row: p.dog, mode: 'sleep', t: 5, dir: -1, alert: 0 } : null;
  s.baby = level >= 2 ? { x: s.x - 30, y: s.y, carry: 0 } : null;
}

function hurt(rt: Rt, fx: AudioFxBridge, why: string, splash = false) {
  const s = rt.state;
  if (s.invuln > 0) return;
  rt.lives -= 1;
  s.invuln = 2;
  rt.banner = why;
  spawnParticles(s.particles, s.x, s.y, 12, splash ? { color: '#bfe9ff', kind: 'bubble', size: 6, speed: 130 } : { color: '#fde68a' });
  if (splash) fx.splash(); else fx.hit();
  s.next = null;
  s.hop = { fx: s.x, fr: s.row, tx: s.safe[0], tr: s.safe[1], t: 0, dur: 0.65, high: 70, tumble: true };
  s.row = s.safe[1];
  if (rt.lives <= 0) {
    rt.status = 'gameover';
    rt.statusText = 'Le lapin rentre se reposer. On recommence ?';
  }
}

function leap(rt: Rt, dir: Dir, far: boolean, fx: AudioFxBridge) {
  const s = rt.state;
  const [dx, dy] = DIRS[dir];
  const n = far ? 2 : 1;
  s.dir = dir;
  const tr = clamp(s.row + dy * n, 0, HOME);
  let tx = clamp(s.x + dx * CELL * n, X0, X1);
  const lane = laneAt(s, tr);
  const dur = far ? 0.32 : 0.19;
  if (floats(lane)) {
    // petit coup de pouce : on vise le bord de la planche la plus proche
    const px = floaterAt(lane!, tx, dur, 22);
    if (px !== null) tx = clamp(tx, px - WIDE[lane!.kind] / 2 + 18, px + WIDE[lane!.kind] / 2 - 18);
  } else tx = snap(tx);
  const spr = planOf(rt.level).sprinkler;
  if (spr && spr[1] === tr && tx === X0 + spr[0] * CELL) return;
  if (tr === s.row && Math.abs(tx - s.x) < 4) return;
  if (far) { s.charge = RECHARGE; fx.play(BOING); } else fx.jump();
  spawnParticles(s.particles, s.x, s.y + 16, far ? 7 : 3, { color: '#e8d9a8', kind: 'dust', speed: 50, size: 4 });
  s.hop = { fx: s.x, fr: s.row, tx, tr, t: 0, dur, high: far ? 46 : 20 };
  s.row = tr;
}

function land(rt: Rt, fx: AudioFxBridge) {
  const s = rt.state;
  const from = s.hop!;
  s.hop = null;
  s.x = from.tx;
  const b = s.boss;
  if (b && b.mode !== 'away' && b.row === s.row && Math.abs(b.x - s.x) < 34) {
    b.hp -= 1;
    b.mode = 'away';
    b.t = 1.3;
    rt.score += 100;
    s.popups.push({ x: b.x, y: rowY(b.row) - 54, text: 'Boing !', color: '#fde047', life: 1 });
    spawnParticles(s.particles, b.x, rowY(b.row), 12, { color: '#a9794c', kind: 'dust', size: 6 });
    fx.play(BOING);
    fx.bossHit?.();
    s.hop = { fx: s.x, fr: s.row, tx: from.fx, tr: from.fr, t: 0, dur: 0.4, high: 60 };
    s.row = from.fr;
    if (b.hp <= 0) {
      s.boss = null;
      s.bossDone = true;
      s.mud = [];
      rt.score += 300;
      rt.banner = 'La Taupe farceuse a bien ri. Elle te laisse passer !';
      fx.bonus();
    }
    return;
  }
  const lane = laneAt(s, s.row);
  if (floats(lane) && floaterAt(lane!, s.x, 0, 8) === null) return hurt(rt, fx, 'Plouf ! Saute sur ce qui flotte.', true);
  const p = planOf(rt.level);
  if (!lane && p.dog !== s.row && p.sprinkler?.[1] !== s.row) s.safe = [s.x, s.row];
  const hole = p.tunnel?.findIndex(([c, r]) => r === s.row && X0 + c * CELL === s.x) ?? -1;
  if (hole >= 0 && !from.tumble) {
    s.tunnelTo = p.tunnel![1 - hole];
    s.tunnelT = 0.7;
    fx.play(DIG);
    return;
  }
  if (s.row === 0) pick(rt, fx);
  if (s.row === HOME) deliver(rt, fx);
}

const room = (s: LapinState) => 2 - s.carry;
function pick(rt: Rt, fx: AudioFxBridge) {
  const s = rt.state;
  const c = Math.round((s.x - X0) / CELL);
  if (s.carrots[c] > 0) return;
  if (room(s) <= 0) { rt.banner = 'Tes pattes sont pleines : file au terrier !'; return; }
  s.carry += 1;
  s.carrots[c] = 5;
  rt.score += 20;
  fx.play(PLUCK);
  spawnParticles(s.particles, s.x, s.y + 10, 8, { color: '#8a5a34', kind: 'dust', size: 5 });
  s.popups.push({ x: s.x, y: s.y - 56, text: s.carry === 2 ? 'Au terrier !' : 'Encore une ?', color: '#fed7aa', life: 1 });
  if (s.baby && !s.baby.carry) {
    // le lapereau en prend une aussi
    const other = [c - 1, c + 1, c - 2, c + 2].find((i) => i >= 0 && i < 10 && s.carrots[i] <= 0);
    if (other !== undefined) { s.baby.carry = 1; s.carrots[other] = 5; }
  }
}

function deliver(rt: Rt, fx: AudioFxBridge) {
  const s = rt.state;
  const n = s.carry + (s.carry ? s.baby?.carry ?? 0 : 0);
  if (!n) return;
  s.carry = 0;
  if (s.baby) s.baby.carry = 0;
  rt.count = (rt.count ?? 0) + n;
  rt.score += 60 * n;
  s.popups.push({ x: s.x, y: s.y - 56, text: `+${n} carotte${n > 1 ? 's' : ''} !`, color: '#fdba74', life: 1.2 });
  spawnParticles(s.particles, 360, 590, 12, { color: '#fb923c' });
  fx.bonus();
}

function stepDog(rt: Rt, d: Dog, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  d.t -= dt;
  if (d.mode === 'sleep') {
    if (d.t <= 0) { d.mode = 'wake'; d.t = 1.3; rt.banner = 'Le chien se réveille !'; fx.play(WOOF); }
    return;
  }
  if (d.mode === 'wake') {
    if (d.t <= 0) { d.mode = 'walk'; d.t = 11; d.dir = -1; }
    return;
  }
  const sees = !s.hop && !s.tunnelTo && s.row === d.row && !hidden(s, rt.level) && s.invuln <= 0;
  // il s'arrête, surpris, avant de courir
  if (sees) {
    if (d.alert === 0) fx.play(WOOF);
    d.alert += dt;
    d.dir = Math.sign(s.x - d.x) || d.dir;
  } else d.alert = 0;
  const home = d.t <= 0;
  if (home && !sees) d.dir = 1;
  d.x += d.dir * (sees ? (d.alert < 0.8 ? 0 : 105) : 62) * dt;
  if (d.x < X0) d.dir = 1;
  if (d.x > X1) { d.x = X1; d.dir = -1; if (home) { d.mode = 'sleep'; d.t = 7; } }
  if (sees && Math.abs(d.x - s.x) < 40) hurt(rt, fx, 'Le chien te fait un gros câlin ! Cache-toi dans les tournesols.');
}

function stepBoss(rt: Rt, b: Boss, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  b.t -= dt;
  if (b.mode === 'dig' && b.t <= 0) {
    b.mode = 'up';
    b.t = 5.2;
    b.shots = 0;
    fx.play(CHUCKLE);
  } else if (b.mode === 'up') {
    // de la boue, seulement vers une rangée d'herbe : jamais au milieu des engins
    if (b.t < 4 - b.shots * 2.1 && b.shots < 2) {
      b.shots += 1;
      if (!laneAt(s, s.row) && !s.tunnelTo && s.row !== HOME) {
        s.mud.push({ x: s.hop?.tx ?? s.x, row: s.row, fx: b.x, fy: rowY(b.row) - 30, t: 0 });
        fx.warn();
      }
    }
    if (b.t <= 0) { b.mode = 'away'; b.t = 0.8; }
  } else if (b.mode === 'away' && b.t <= 0) {
    const p = planOf(rt.level);
    const rows = [1, 4, 7, 3, 6].filter((r) => !laneAt(s, r) && r !== p.dog && r !== p.sprinkler?.[1])
      .sort((a, c) => Math.abs(a - s.row) - Math.abs(c - s.row));
    const holes = (p.tunnel ?? []).map(([c, r]) => `${c},${r}`);
    const here = Math.round((s.x - X0) / CELL);
    const cols = [here - 3, here - 2, here + 2, here + 3].filter((c) => c >= 0 && c < 10 && !holes.includes(`${c},${rows[0]}`));
    b.row = rows[0];
    b.x = X0 + CELL * cols[Math.floor(Math.random() * cols.length)];
    b.y = rowY(b.row);
    b.mode = 'dig';
    b.t = 1.1;
    fx.play(DIG);
  }
}

function step(rt: Rt, input: ArcadeInput, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  const lv = rt.level;
  if (s.laid !== lv) lay(s, lv);
  s.time += dt;
  s.spin += dt * 0.9;
  s.invuln = Math.max(0, s.invuln - dt);
  s.charge = Math.max(0, s.charge - dt);
  stepFloatingPopups(s.popups, dt);
  stepParticles(s.particles, dt);
  for (const l of s.lanes) l.off += l.v * dt;
  for (let i = 0; i < s.carrots.length; i++) s.carrots[i] = Math.max(0, s.carrots[i] - dt);

  // ----- ce que veut l'enfant : une poussée = un bond ; tenu, il se répète doucement -----
  let held: Dir | null = input.up ? 'up' : input.down ? 'down' : input.left ? 'left' : input.right ? 'right' : null;
  let fresh: Dir | null = input.justUp ? 'up' : input.justDown ? 'down' : input.justLeft ? 'left' : input.justRight ? 'right' : null;
  if (!held && input.pointerX !== null && input.pointerY !== null && (input.pointerDown || input.justTap)) {
    const dx = (input.justTap ? input.tapX ?? input.pointerX : input.pointerX) - s.x;
    const dy = (input.justTap ? input.tapY ?? input.pointerY : input.pointerY) - s.y;
    // doigt tenu : le lapin s'arrête quand il est dessous
    if (input.justTap || Math.max(Math.abs(dx), Math.abs(dy)) > 34) {
      held = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy > 0 ? 'down' : 'up';
      if (input.justTap) fresh = held;
    }
  }
  if (fresh) s.next = fresh;
  s.hold = held && !s.hop ? s.hold + dt : 0;

  if (s.tunnelTo) {
    if ((s.tunnelT -= dt) <= 0) {
      const [c, r] = s.tunnelTo;
      s.tunnelTo = null;
      s.x = X0 + c * CELL;
      s.row = r;
      s.y = rowY(r);
      const p = planOf(lv);
      if (p.dog !== r && p.sprinkler?.[1] !== r) s.safe = [s.x, r];
      s.invuln = Math.max(s.invuln, 0.8);
      s.next = null;
      spawnParticles(s.particles, s.x, s.y + 8, 12, { color: '#a9794c', kind: 'dust', size: 6 });
      fx.play(BOING);
    }
  } else if (s.hop) {
    const h = s.hop;
    h.t = Math.min(1, h.t + dt / h.dur);
    s.x = h.fx + (h.tx - h.fx) * h.t;
    if (h.t >= 1) land(rt, fx);
  } else {
    if (input.justAction && s.charge <= 0) leap(rt, fresh ?? held ?? s.dir, true, fx);
    else if (s.next || (held && s.hold > 0.24)) leap(rt, s.next ?? held!, false, fx);
    s.next = null;
  }
  const h = s.hop;
  s.y = h ? rowY(h.fr) + (rowY(h.tr) - rowY(h.fr)) * h.t : rowY(s.row);

  if (!s.hop && !s.tunnelTo) {
    const lane = laneAt(s, s.row);
    if (lane && floats(lane)) {
      s.x += lane.v * dt;
      if (s.x < X0 - 24 || s.x > X1 + 24) hurt(rt, fx, 'La planche file sous la haie : saute avant !', true);
    } else if (lane && busy(lane, s.x)) {
      hurt(rt, fx, lane.kind === 'poule' ? 'Cot cot ! Laisse passer les poules.' : lane.kind === 'brouette' ? 'Pardon ! La brouette était pressée.' : 'Oups, la tondeuse ! Attends qu’elle passe.');
    } else if (wet(s, lv, s.x, s.row)) hurt(rt, fx, 'Splatch ! Passe quand le jet est parti.', true);
  }

  if (s.dog) stepDog(rt, s.dog, dt, fx);

  for (const m of s.mud) {
    m.t += dt / 1.15;
    if (m.t >= 1) {
      spawnParticles(s.particles, m.x, rowY(m.row) + 10, 9, { color: '#7a5230', kind: 'dust', size: 6 });
      if (!s.hop && !s.tunnelTo && s.row === m.row && Math.abs(s.x - m.x) < 30) hurt(rt, fx, 'De la boue ! Bouge quand l’ombre arrive.');
    }
  }
  s.mud = s.mud.filter((m) => m.t < 1);

  // ----- la Taupe farceuse (niveaux 4 et 6), à mi-chemin -----
  if (!s.boss && !s.bossDone && (lv === 4 || lv === 6) && rt.goal && (rt.count ?? 0) >= rt.goal / 3) {
    s.boss = { x: 360, y: rowY(7), row: 7, hp: 3, maxHp: 3, mode: 'away', t: 0.8, shots: 0 };
    rt.banner = 'La Taupe farceuse ! Bondis sur elle quand elle sort.';
    fx.roar();
  }
  if (s.boss) stepBoss(rt, s.boss, dt, fx);

  if (s.baby) {
    const k = 1 - Math.exp(-dt * 9);
    s.baby.x += (s.x + (s.x > 360 ? -30 : 30) - s.baby.x) * k;
    s.baby.y += (s.y + 5 - s.baby.y) * k;
  }
  rt.metrics = [{ label: 'Pattes', value: `${s.carry + (s.baby?.carry ?? 0)}/${s.baby ? 3 : 2}`, tone: room(s) ? 'normal' : 'good' }];
}

// ---------- pinceaux ----------
const paths = new Map<string, Path2D>();
function shape(ctx: Ctx, d: string, fill: string | null, w = 0, stroke = INK) {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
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
function box(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string, lw = 0) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); }
}
function at(ctx: Ctx, x: number, y: number, sx: number, sy: number, paint: () => void, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.scale(sx, sy);
  paint();
  ctx.restore();
}
const shadow = (ctx: Ctx, x: number, y: number, rx: number, k = 1) => oval(ctx, x, y, rx * k, rx * 0.3 * k, 'rgba(40,50,20,0.22)');
const eye = (ctx: Ctx, x: number, y: number, r: number) => {
  oval(ctx, x, y, r, r * 1.25, '#2b1810');
  oval(ctx, x - r * 0.3, y - r * 0.45, r * 0.42, r * 0.42, '#fff');
};

function carrot(ctx: Ctx, x: number, y: number, k: number, rot: number) {
  at(ctx, x, y, k, k, () => {
    shape(ctx, 'M-2,-9Q-12,-16 -10,-22Q-4,-20 -1,-13Q-3,-22 1,-27Q5,-21 2,-13Q6,-20 11,-20Q11,-13 3,-9Z', '#58b04a', 2.2);
    shape(ctx, 'M-8,-7Q-9,-11 0,-11Q9,-11 8,-7Q6,8 0,17Q-6,8 -8,-7Z', '#ff8f3a', 2.4);
    shape(ctx, 'M-6.6,-3H-1M6,1H1.6M-4,6H0', null, 1.6, '#d9661c');
    oval(ctx, -3, -7, 1.5, 2.4, 'rgba(255,255,255,0.55)');
  }, rot);
}

// ---------- le lapin (courbes du compagnon) ----------
const FUR = '#dfbf98';
const FUR2 = '#c39d74';
const CREAM = '#fffaf2';
const PINK = '#f7b7bf';
const HEAD = 'M48.2,37.8C47.8,28 55.2,21.8 64.8,21.8C74.6,21.8 81.4,27.8 81.4,37C81.6,45.4 74.6,49.6 64.8,49.6C55,49.6 48.4,45.8 48.2,37.8Z';
const EAR_L = 'M54,28.6C49.4,20.4 47,8.6 50.4,2.4C51.8,0 55,0 56.8,2C61.4,7.6 63.2,17.4 62,26Z';
const EAR_R = 'M66.4,25.4C65.8,17 68.2,8.8 72.4,5C75.6,2.6 80.4,4.8 80.2,9.6C80,16.2 77.6,23 74.2,28Z';
const FOLD = 'M71,6.4C74.6,2 82,2.4 86,7.6C88.6,11 89,15.6 86.8,17.6C85.2,18.8 83.2,17.8 81.6,16C78.6,12.8 74.6,11.6 70.4,12.4C68.8,11.4 69.4,8.4 71,6.4Z';
const BODY = 'M27.4,55.6C27,47.4 33.4,42.8 41.4,42.8C49.6,42.8 58.4,45 62.6,50C65.6,54.2 64.6,61 59.2,63.4C52,66 36.4,66 31,64.2C28,62.8 27.6,59.6 27.4,55.6Z';
const PUFF = 'M31.4,53.4A3.3,3.3 0 0 1 29.6,57.6A3.3,3.3 0 0 1 25.4,59.4A3.3,3.3 0 0 1 21.2,57.6A3.3,3.3 0 0 1 19.4,53.4A3.3,3.3 0 0 1 21.2,49.2A3.3,3.3 0 0 1 25.4,47.4A3.3,3.3 0 0 1 29.6,49.2A3.3,3.3 0 0 1 31.4,53.4Z';

type Mood = 'open' | 'happy' | 'ouch';
/** Tête du compagnon, centrée en (0, 0) ; `back` : vue de dos. */
function rabbitHead(ctx: Ctx, mood: Mood, time: number, back: boolean, flap: number) {
  ctx.save();
  ctx.translate(-64.8, -35.7);
  for (const [d, inner, px, sd] of [
    [EAR_L, 'M55.4,24.4C52,17 50.8,8.8 52.4,4.8C53.2,3.4 54.6,3.6 55.4,4.8C58.6,9.6 60,17 59.2,23.4Z', 58, -1],
    [EAR_R, 'M68.8,22.8C68.8,17 70.4,11.6 73,8.8L78,11.6C77.4,16.4 75.4,21 73,24.6Z', 71, 1],
  ] as const) {
    ctx.save();
    ctx.translate(px, 26);
    ctx.rotate(sd * flap + Math.sin(time * 1.6 + sd) * 0.03);
    ctx.translate(-px, -26);
    shape(ctx, d, FUR, 2.6);
    if (!back) shape(ctx, inner, PINK);
    if (sd > 0) shape(ctx, FOLD, FUR, 2.6);
    ctx.restore();
  }
  shape(ctx, HEAD, FUR, 2.6);
  if (back) {
    oval(ctx, 58, 27, 4, 1.5, 'rgba(255,255,255,0.4)', 0, -0.5);
    ctx.restore();
    return;
  }
  shape(ctx, 'M50.2,43.6C51,39.6 55.4,38.2 59,39.4C61.4,37.4 63,36 64.8,36C66.6,36 69.4,37.4 72,39C75,38 79,39 79.8,41.6C78.2,47.2 73,48.6 64.8,48.6C57.4,48.6 52,47.4 50.2,43.6Z', CREAM);
  shape(ctx, 'M62.6,23C62,26 63,29.6 64.8,31.8C66.6,29.6 67.6,26 67,23Z', CREAM);
  for (const x of [52.6, 77]) oval(ctx, x, 41.4, 2.8, 1.8, '#ffb0b8');
  for (const x of [57, 72.6]) {
    if (mood === 'open' && time % 3.7 > 0.12) eye(ctx, x, 34.4, 3.1);
    else if (mood === 'ouch') shape(ctx, `M${x - 2.6},32L${x + 2.6},36.4M${x + 2.6},32L${x - 2.6},36.4`, null, 2);
    else shape(ctx, `M${x - 3},35.6Q${x},30.6 ${x + 3},35.6`, null, 2);
  }
  shape(ctx, 'M62,38C62,36.7 67.6,36.7 67.6,38C67.6,39.6 65.8,40.8 64.8,40.8C63.8,40.8 62,39.6 62,38Z', '#e5828f', 1.1);
  if (mood === 'happy') oval(ctx, 64.8, 44.2, 2.4, 2.6, '#8c3b30', 1.3);
  else shape(ctx, 'M61.4,42Q63.2,44.4 64.8,42.2Q66.4,44.4 68.2,42', null, 1.5);
  ctx.restore();
}

interface Pose { dir: Dir; air: number; fall: boolean; mood: Mood; time: number; k?: number; carry: number }
/** Le lapin, pattes en (x, y). */
function drawRabbit(ctx: Ctx, x: number, y: number, o: Pose) {
  const k = (o.k ?? 1) * 0.86;
  const flap = o.air > 0 ? (o.fall ? 0.05 : 0.34) * o.air : 0;
  at(ctx, x, y, k, k, () => {
    if (o.dir === 'left' || o.dir === 'right') {
      if (o.dir === 'left') ctx.scale(-1, 1);
      ctx.rotate(o.air * (o.fall ? 0.2 : -0.26));
      ctx.translate(-46, -72.5);
      shape(ctx, PUFF, CREAM, 2.4);
      const back = o.air * 11;
      const front = o.air * 7;
      for (const [far, dx] of [[true, -5], [false, 0]] as const) {
        const c = far ? FUR2 : FUR;
        shape(ctx, 'M53.6,58V69.4Q53.6,71.7 56,71.7H60.4Q63.2,71.7 63,69Q62.8,67 60,67V58Z', null);
        at(ctx, dx + front, -o.air * 5, 1, 1, () => shape(ctx, 'M54.6,57V69.4Q54.6,71.7 57,71.7H61Q63.6,71.7 63.6,69.6Q63.4,67.6 61,67.4V57Z', c, 2.4));
        at(ctx, dx - back, -o.air * 3, 1, 1, () => shape(ctx, 'M34.8,59V69Q34.8,71.7 37.4,71.7H49.8Q52.8,71.7 52.8,69.3Q52.8,66.6 49.4,66.4L43.8,66V59Z', c, 2.4));
      }
      shape(ctx, BODY, FUR, 2.6);
      shape(ctx, 'M62.6,50C65.6,54.2 64.6,61 59.2,63.4C55.4,64.8 49.4,65.4 43.6,65.5C49,61.6 54.6,55.4 55.4,46.4C58.4,47.2 61,48.2 62.6,50Z', CREAM);
      shape(ctx, 'M31.6,58C32.2,53.8 35.6,51 40.4,51C46.6,51 50,56 48.4,61.4', null, 2);
      for (let i = 0; i < o.carry; i++) carrot(ctx, 37 + i * 8, 40 - i * 2, 0.8, -1.9 + i * 0.35);
      ctx.translate(64.8, 35.7);
      rabbitHead(ctx, o.mood, o.time, false, flap);
      return;
    }
    const back = o.dir === 'up';
    const st = 1 + o.air * 0.1;
    ctx.scale(1 / st, st);
    for (const sd of [-1, 1]) oval(ctx, sd * 10, -3 + (back ? o.air * 6 : 0), 7.4, back ? 5 + o.air * 3 : 5, back ? FUR2 : CREAM, 2.4);
    oval(ctx, 0, -18, 17, 16.6, FUR, 2.6);
    if (back) {
      for (const sd of [-1, 1]) shape(ctx, `M${sd * 14.6},-14Q${sd * 13},-24 ${sd * 7},-25`, null, 1.9);
      at(ctx, -25.4, -64.6, 1, 1, () => shape(ctx, PUFF, CREAM, 2.4));
      for (let i = 0; i < o.carry; i++) carrot(ctx, 0, -22 - i * 5, 0.8, (i ? -1 : 1) * 2.1);
    } else {
      oval(ctx, 0, -15.4, 10.6, 11.4, CREAM);
      for (const sd of [-1, 1]) oval(ctx, sd * 6.4, -21 - o.air * 4, 4.6, 5.6, FUR, 2.2);
      for (let i = 0; i < o.carry; i++) carrot(ctx, i * 7 - 3, -17, 0.8, 1.2 + i * 0.5);
    }
    at(ctx, 0, -42, 1, 1, () => rabbitHead(ctx, o.mood, o.time, back, flap));
  });
}

// ---------- engins et bêtes (tournés vers la droite, posés en (0, 0)) ----------
function gnomeBarrow(ctx: Ctx, t: number, i: number) {
  const step1 = Math.sin(t * 9 + i) * 4;
  shadow(ctx, 0, 1, 48);
  // jardinier
  box(ctx, -40 + step1, -7, 11, 7, 3, '#6b3f22', 2);
  box(ctx, -34 - step1, -7, 11, 7, 3, '#7d4b2a', 2);
  shape(ctx, 'M-43,-8Q-45,-30 -32,-31Q-20,-30 -21,-8Z', '#3f7fc4', 2.4);
  oval(ctx, -31, -36, 9.6, 9, '#ffd9b8', 2.2);
  shape(ctx, 'M-41,-34Q-40,-18 -29,-20Q-21,-22 -21,-34Q-30,-28 -41,-34Z', '#fff', 2);
  shape(ctx, 'M-43,-39Q-31,-46 -20,-39Q-24,-56 -37,-66Q-42,-54 -43,-39Z', '#e2483d', 2.4);
  oval(ctx, -26, -37.4, 1.7, 2.1, '#2b1810');
  oval(ctx, -20.6, -34, 3, 2.6, '#ffb59a', 1.6);
  // brouette
  shape(ctx, 'M-28,-22L0,-16', null, 7);
  shape(ctx, 'M-28,-22L0,-16', null, 3.4, '#c98a4b');
  shape(ctx, 'M4,-3L8,-14', null, 4, '#6b4a30');
  for (const [px, py, r, c] of [[8, -31, 9, '#f28c28'], [24, -33, 10, '#f6a63a'], [36, -30, 7, '#7dbb4c']] as const) {
    oval(ctx, px, py, r, r * 0.86, c, 2.2);
    shape(ctx, `M${px},${py - r * 0.8}Q${px - 5},${py} ${px},${py + r * 0.8}M${px},${py - r * 0.8}Q${px + 5},${py} ${px},${py + r * 0.8}`, null, 1.3, 'rgba(74,44,26,0.45)');
  }
  shape(ctx, 'M-8,-30H46L36,-10H4Z', '#3fa38a', 2.6);
  shape(ctx, 'M-4,-26H42', null, 2.4, '#7fd0b8');
  at(ctx, 37, -8, 1, 1, () => {
    oval(ctx, 0, 0, 9, 9, '#5b4636', 2.4);
    oval(ctx, 0, 0, 4, 4, '#d9c3a2');
    shape(ctx, 'M-7,0H7M0,-7V7', null, 1.4, '#d9c3a2');
  }, t * 6);
}

function mower(ctx: Ctx, t: number, i: number) {
  const j = Math.sin(t * 40 + i) * 0.8;
  shadow(ctx, 0, 1, 34);
  for (let n = 0; n < 5; n++) {
    const a = mod(t * 2.4 + n * 0.2, 1);
    oval(ctx, -32 - a * 26, -10 - Math.sin(a * 3) * 16 + n, 3.4 * (1 - a) + 1, 2, n % 2 ? '#9bd65c' : '#6fb33c', 0, a * 6);
  }
  ctx.translate(0, j);
  for (const wx of [-20, 18]) { oval(ctx, wx, -7, 8, 8, '#4b3a30', 2.4); oval(ctx, wx, -7, 3.4, 3.4, '#d8d3c4'); }
  shape(ctx, 'M-32,-10Q-33,-30 -14,-34H10Q30,-32 32,-10Z', '#f4b92f', 2.6);
  shape(ctx, 'M-18,-34Q-16,-44 -4,-44H4Q12,-43 13,-34Z', '#d9483b', 2.4);
  shape(ctx, 'M-26,-24Q-22,-29 -14,-30', null, 3, 'rgba(255,255,255,0.65)');
  for (const ex of [13, 23]) { oval(ctx, ex, -23, 4.6, 5.4, '#fff', 1.8); oval(ctx, ex + 1.4, -22.4, 2.2, 2.8, '#2b1810'); }
  shape(ctx, 'M14,-14Q20,-10 26,-14', null, 2);
}

function hens(ctx: Ctx, t: number, i: number) {
  const w = Math.sin(t * 10 + i * 2);
  shadow(ctx, 8, 1, 26);
  shape(ctx, `M12,-8L${12 + w * 5},0M20,-8L${20 - w * 5},0`, null, 3, '#e08a2a');
  shape(ctx, 'M-12,-34Q-6,-22 8,-24Q14,-30 18,-40Q24,-48 32,-42Q38,-36 34,-26Q34,-6 14,-6Q-8,-6 -12,-34Z', i % 2 ? '#fff7ea' : '#d98a4a', 2.6);
  shape(ctx, `M0,-20Q8,-${24 + w * 2} 18,-20Q12,-9 0,-20Z`, i % 2 ? '#eadcc6' : '#b96a31', 2);
  shape(ctx, 'M20,-44Q18,-52 23,-49Q25,-56 28,-49Q33,-52 32,-43Z', '#e2483d', 1.9);
  shape(ctx, 'M35,-38L43,-34L34,-31Z', '#f6a623', 1.9);
  oval(ctx, 34, -28, 2.6, 3.8, '#e2483d', 1.4);
  eye(ctx, 29, -38, 2.4);
  for (const [cx, p] of [[-21, 0], [-36, 1.4]] as const) {
    const up = Math.abs(Math.sin(t * 11 + p + i)) * 3;
    shadow(ctx, cx, 1, 9);
    oval(ctx, cx, -9 - up, 8.4, 7.8, '#ffd84a', 2.2);
    shape(ctx, `M${cx + 7},${-11 - up}l5,2l-5,2.4z`, '#f08a24', 1.4);
    oval(ctx, cx + 3.4, -11.4 - up, 1.5, 1.8, '#2b1810');
  }
}

function plank(ctx: Ctx, t: number, i: number) {
  const b = Math.sin(t * 1.8 + i * 2) * 1.6;
  oval(ctx, 0, 14 + b, 72, 13, 'rgba(20,70,110,0.3)');
  ctx.translate(0, b);
  box(ctx, -66, -19, 132, 38, 8, '#8a5a30', 2.6);
  for (const [n, c] of ['#d79d5d', '#c98d4e', '#d79d5d'].entries()) box(ctx, -64, -18 + n * 11.2, 128, 10.4, 4, c);
  shape(ctx, 'M-52,-12H-20M4,-13H40M-30,-1H12M30,0H54M-54,10H-34M-8,10H28', null, 1.6, 'rgba(110,64,28,0.55)');
  for (const px of [-52, 50]) { box(ctx, px - 5, -20, 10, 38, 4, '#a66a38', 1.8); oval(ctx, px, -10, 1.6, 1.6, INK); oval(ctx, px, 9, 1.6, 1.6, INK); }
}

function lily(ctx: Ctx, t: number, i: number) {
  const b = Math.sin(t * 1.6 + i * 2) * 1.6;
  oval(ctx, 0, 8 + b, 50, 18, 'rgba(20,70,110,0.28)');
  ctx.translate(0, b);
  shape(ctx, 'M46,2A46,21 0 1 1 26,-17L4,-1Z', '#3f9a4d', 2.6);
  shape(ctx, 'M41,1A41,18 0 1 1 22,-14L2,-2Z', '#6cc25f');
  shape(ctx, 'M0,-1L-34,-7M0,-1L-28,9M0,-1L-6,14M0,-1L18,12M0,-1L-14,-16', null, 1.6, 'rgba(38,110,56,0.6)');
  if (i % 2) at(ctx, -30, -11, 1, 1, () => {
    for (const a of [-1.2, -0.6, 0, 0.6, 1.2]) at(ctx, 0, 0, 1, 1, () => shape(ctx, 'M0,2Q-6,-7 0,-15Q6,-7 0,2Z', '#ffc4dc', 1.6), a);
    oval(ctx, 0, -2, 3.6, 2.6, '#ffd84a', 1.2);
  });
}
const ITEMS: Record<Kind, (ctx: Ctx, t: number, i: number) => void> = { brouette: gnomeBarrow, tondeuse: mower, poule: hens, planche: plank, nenuphar: lily };

function sunflower(ctx: Ctx, x: number, y: number, t: number, seed: number) {
  const a = Math.sin(t * 1.3 + seed) * 0.05;
  at(ctx, x, y, 1, 1, () => {
    shape(ctx, 'M0,0Q3,-24 0,-46', null, 7);
    shape(ctx, 'M0,0Q3,-24 0,-46', null, 3.6, '#5ba33f');
    shape(ctx, 'M1,-12Q-18,-26 -22,-10Q-12,-4 1,-12ZM2,-18Q18,-32 23,-16Q13,-9 2,-18Z', '#6fba4a', 2);
    ctx.translate(0, -54);
    for (let i = 0; i < 12; i++) at(ctx, 0, 0, 1, 1, () => shape(ctx, 'M-5,-9Q0,-26 5,-9Z', i % 2 ? '#ffc928' : '#ffdb4d', 1.6), (i * TAU) / 12);
    oval(ctx, 0, 0, 10.6, 10.6, '#7a4a26', 2.2);
    oval(ctx, -2.6, -3, 4, 3, 'rgba(255,220,160,0.28)');
  }, a);
}

function drawDog(ctx: Ctx, d: Dog, t: number) {
  const y = rowY(d.row) + 18;
  const asleep = d.mode === 'sleep';
  // panier de paille
  oval(ctx, X1 + 4, y - 4, 38, 13, '#e2bd62', 2.4);
  shape(ctx, `M${X1 - 28},${y - 6}l14,6M${X1 - 6},${y + 4}l12,-5M${X1 + 14},${y + 3}l14,-6`, null, 2, '#b98d38');
  at(ctx, d.x, y, d.dir < 0 ? -1 : 1, 1, () => {
    const run = asleep ? 0 : Math.sin(t * (d.alert > 0.8 ? 18 : 9)) * 7 * (d.mode === 'walk' && !(d.alert > 0 && d.alert < 0.8) ? 1 : 0);
    shadow(ctx, 0, 1, 34);
    const sink = asleep ? 13 : 0;
    if (!asleep) for (const [lx, m, c] of [[-20, -1, '#3b3340'], [14, 1, '#d9cfc4'], [-14, 1, '#4c4352'], [20, -1, '#fff']] as const) shape(ctx, `M${lx - 4},-18L${lx - 5 + run * m},-2Q${lx + run * m},2 ${lx + 5 + run * m},-2L${lx + 4},-18Z`, c, 2.4);
    at(ctx, -30, -26 + sink, 1, 1, () => shape(ctx, 'M0,4Q-20,2 -24,-14Q-14,-12 -10,-8Q-4,-10 4,-6Z', '#4c4352', 2.4), Math.sin(t * (asleep ? 1.4 : 9)) * 0.16);
    shape(ctx, `M-33,${-22 + sink}Q-32,${-40 + sink} -10,${-39 + sink}H12Q30,${-38 + sink} 30,${-22 + sink}Q28,${-11 + sink} 8,-11H-16Q-32,-11 -33,${-22 + sink}Z`, '#4c4352', 2.6);
    shape(ctx, `M10,${-38 + sink}Q31,${-38 + sink} 30,${-22 + sink}Q26,${-12 + sink} 12,-12Q18,${-24 + sink} 10,${-38 + sink}Z`, '#fff');
    ctx.translate(30, (asleep ? -16 : -44) + Math.sin(t * 2) * (asleep ? 0.8 : 1));
    shape(ctx, 'M-14,-12Q-22,-16 -22,0Q-14,2 -10,-4Z', '#3b3340', 2.4);
    oval(ctx, 0, 0, 16, 15, '#4c4352', 2.6);
    shape(ctx, 'M-1,-14.6Q6,-6 4,2Q14,-2 17,5Q17,14 5,14.6Q-6,13 -4,4Q-5,-8 -1,-14.6Z', '#fff');
    shape(ctx, 'M8,-13Q16,-20 18,-8Q16,-4 11,-6Z', '#3b3340', 2.2);
    if (asleep) shape(ctx, 'M-7,-1Q-4,2 -1,-1M8,-1Q10,2 13,-1', null, 2);
    else for (const ex of [-4.4, 9.6]) eye(ctx, ex, -2, 2.8);
    oval(ctx, 13.6, 4.6, 3.6, 2.8, '#2b1810');
    if (!asleep) shape(ctx, 'M3,9Q8,13 13,9Q11,18 7,16Z', '#ff8fa3', 1.6);
  });
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  if (asleep) {
    for (let i = 0; i < 2; i++) {
      const a = mod(t * 0.5 + i * 0.5, 1);
      ctx.globalAlpha = 1 - a;
      ctx.font = `800 ${13 + a * 9}px Andika, sans-serif`;
      ctx.fillText('z', d.x - 20 - a * 14, y - 36 - a * 26);
    }
    ctx.globalAlpha = 1;
  } else if (d.mode === 'wake' || (d.alert > 0 && d.alert < 0.9)) {
    const k = 1 + Math.sin(t * 16) * 0.1;
    at(ctx, d.x, y - 82, k, k, () => { shape(ctx, 'M0,17L-16,-10Q-16,-15 -11,-15H11Q16,-15 16,-10Z', '#ffcf3f', 2.6); box(ctx, -2, -10, 4, 11, 2, INK); oval(ctx, 0, 6, 2.4, 2.4, INK); });
  }
}

function molehill(ctx: Ctx, x: number, y: number, hole: boolean, shake = 0) {
  at(ctx, x + shake, y, 1, 1, () => {
    oval(ctx, 0, 8, 31, 11, 'rgba(40,50,20,0.2)');
    shape(ctx, 'M-29,8Q-24,-12 -10,-12Q0,-17 11,-12Q25,-11 29,8Q0,17 -29,8Z', '#a9794c', 2.6);
    if (hole) { oval(ctx, 0, -3, 17, 8.4, '#3c2416', 2); oval(ctx, 0, -0.6, 13, 5, '#24140b'); }
    for (const [px, py] of [[-20, 3], [17, 6], [-6, 10], [23, -1]]) oval(ctx, px, py, 3, 2.2, '#8a5d36');
  });
}

function drawMole(ctx: Ctx, b: Boss, t: number) {
  const y = rowY(b.row) + 12;
  if (b.mode === 'away') { if (b.t < 1) molehill(ctx, b.x, y, true); return; }
  molehill(ctx, b.x, y, true, b.mode === 'dig' ? Math.sin(t * 50) * 3 : 0);
  if (b.mode === 'dig') return;
  const rise = Math.min(1, (5.2 - b.t) * 5, b.t * 5);
  ctx.save();
  ctx.beginPath();
  ctx.rect(b.x - 60, y - 120, 120, 121);
  ctx.clip();
  at(ctx, b.x, y + 46 * (1 - rise) + Math.sin(t * 7) * 1.4, 1.06, 1.06, () => {
    const wave = Math.sin(t * 8) * 5;
    shape(ctx, 'M-23,6Q-27,-44 0,-46Q27,-44 23,6Z', '#6d6480', 2.6);
    shape(ctx, 'M-13,6Q-15,-16 0,-17Q15,-16 13,6Z', '#a79dba');
    for (const sd of [-1, 1]) at(ctx, sd * 24, -14 - (sd > 0 ? wave : -wave), sd, 1, () => shape(ctx, 'M-6,4Q-6,-7 3,-8L9,-11L8,-6L13,-6L10,-1L14,2L8,4Q2,9 -6,4Z', '#ffb3a6', 2.2));
    // lunettes de chantier et casque
    for (const sd of [-1, 1]) { oval(ctx, sd * 8.6, -28, 7.6, 7.6, '#d6f1ff', 2.6); oval(ctx, sd * 8.6 + 1, -27.4, 2.6, 3.4, '#2b1810'); oval(ctx, sd * 8.6 - 0.4, -29.6, 1.2, 1.2, '#fff'); }
    oval(ctx, 0, -19, 6.4, 4.6, '#ff7f94', 2);
    shape(ctx, 'M-7,-12Q0,-4 7,-12Z', '#8c3b30', 1.8);
    box(ctx, -3, -12, 6, 4.4, 1, '#fff', 1.2);
    shape(ctx, 'M-21,-38Q-18,-58 0,-58Q18,-58 21,-38Q0,-46 -21,-38Z', '#ffcf3f', 2.6);
    shape(ctx, 'M-25,-37Q0,-47 25,-37', null, 5);
    shape(ctx, 'M-24,-37Q0,-47 24,-37', null, 2.4, '#f0ac1c');
    oval(ctx, 0, -51, 4, 4, '#fffbe0', 1.8);
  });
  ctx.restore();
  drawCompanionTag(ctx, b.x, y - 74, 'Bondis dessus !', '#fde047');
}

function drawSprinkler(ctx: Ctx, x: number, y: number, a: number, t: number) {
  // jet : gouttes en arc, aplaties par la vue inclinée
  const dx = Math.cos(a);
  const dy = Math.sin(a) * 0.5;
  for (let i = 1; i <= 15; i++) {
    const p = (i + mod(t * 9, 1)) / 16;
    const px = x + dx * p * 132;
    const py = y - 16 + dy * p * 132 - Math.sin(p * Math.PI) * 26 + p * 20;
    for (const w of [-1, 0, 1]) oval(ctx, px - dy * w * p * 26, py + dx * w * p * 11, 2.6 + p * 2.6, 2.4 + p * 2.2, w ? 'rgba(190,232,255,0.75)' : 'rgba(120,196,245,0.95)');
  }
  shadow(ctx, x, y + 14, 20);
  shape(ctx, `M${x - 14},${y + 14}L${x},${y - 6}L${x + 14},${y + 14}Z`, '#d9483b', 2.4);
  box(ctx, x - 5, y - 20, 10, 20, 4, '#8e98a8', 2.2);
  at(ctx, x, y - 20, 1, 1, () => { box(ctx, -6 + dx * 6, -5 + dy * 6, 12, 9, 4, '#5f6a7c', 2.2); });
}

// ---------- décor fixe, peint une fois par niveau ----------
const GRASS = [['#a6d86b', '#98cd5f'], ['#9fd670', '#90ca62'], ['#a9d566', '#9aca58'], ['#97cf74', '#89c267'], ['#a8d060', '#99c354'], ['#aed46c', '#a0c85f']];
const BAKE = 1.5;
const baked = new Map<string, HTMLCanvasElement>();
function bake(key: string, paint: (ctx: Ctx) => void): HTMLCanvasElement {
  let c = baked.get(key);
  if (c) return c;
  baked.set(key, (c = document.createElement('canvas')));
  c.width = 720 * BAKE;
  c.height = 640 * BAKE;
  const ctx = c.getContext('2d')!;
  ctx.scale(BAKE, BAKE);
  paint(ctx);
  return c;
}

const blade = (ctx: Ctx, x: number, y: number, c: string, k = 1) => at(ctx, x, y, k, k, () => shape(ctx, 'M-7,0Q-8,-7 -11,-10Q-4,-8 -2,-2Q-2,-10 1,-14Q3,-8 2,-2Q5,-8 10,-9Q6,-5 6,0Z', c));
function flower(ctx: Ctx, x: number, y: number, c: string) {
  for (let i = 0; i < 5; i++) oval(ctx, x + Math.cos((i * TAU) / 5) * 3.4, y + Math.sin((i * TAU) / 5) * 3, 2.5, 2.3, c);
  oval(ctx, x, y, 2, 1.9, '#ffd23f');
}

function paintGround(ctx: Ctx, level: number) {
  const [g1, g2] = GRASS[level - 1];
  const plan = planOf(level);
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, 720, 640);
  for (let r = 1; r <= HOME; r++) {
    const top = rowY(r) - 30;
    const kind = plan.lanes.find((l) => l[0] === r)?.[1];
    const seed = r * 40 + level * 7;
    if (!kind) {
      ctx.fillStyle = r % 2 ? g1 : g2;
      ctx.fillRect(0, top, 720, 60);
      for (let i = 0; i < 20; i++) blade(ctx, hash(seed + i) * 720, top + 12 + hash(seed + i + 90) * 44, i % 3 ? '#7fbd4c' : '#c3e88a', 0.8);
      for (let i = 0; i < 7; i++) flower(ctx, 66 + hash(seed + i + 200) * 590, top + 10 + hash(seed + i + 300) * 42, ['#ffffff', '#ffc4dc', '#d9c8ff'][i % 3]);
    } else if (kind === 'planche' || kind === 'nenuphar') {
      const g = ctx.createLinearGradient(0, top, 0, top + 60);
      g.addColorStop(0, '#58b7e6');
      g.addColorStop(1, '#3f9fd6');
      ctx.fillStyle = g;
      ctx.fillRect(0, top, 720, 60);
      const wet2 = (n: number) => { const k = plan.lanes.find((l) => l[0] === n)?.[1]; return k === 'planche' || k === 'nenuphar'; };
      for (const [on, y0, c] of [[!wet2(r - 1), top, '#c9a068'], [!wet2(r + 1), top + 60, '#b98d55']] as const) {
        if (!on) continue;
        // berge
        ctx.beginPath();
        for (let x = 0; x <= 720; x += 12) ctx.lineTo(x, y0 + Math.sin(x * 0.05 + r) * 2 + (y0 === top ? 7 : -5));
        ctx.lineTo(720, y0 + (y0 === top ? -3 : 3));
        ctx.lineTo(0, y0 + (y0 === top ? -3 : 3));
        ctx.fillStyle = c;
        ctx.fill();
        for (let i = 0; i < 16; i++) oval(ctx, hash(seed + i + y0) * 720, y0 + (y0 === top ? 4 : -2), 5 + hash(i) * 5, 3.6, i % 2 ? '#d8d2c2' : '#b9b3a4', 1.4);
        for (let i = 0; i < 5; i++) {
          const x = 70 + hash(seed + i * 3 + y0) * 580;
          shape(ctx, `M${x},${y0 + 2}q-2,-14 -5,-22M${x + 5},${y0 + 2}q1,-16 4,-26`, null, 2.4, '#5a9b45');
          oval(ctx, x + 9, y0 - 26, 2.8, 6, '#8a5a34');
        }
      }
    } else {
      // allée de terre, paille des poules ou bande tondue
      const [a, b, edge] = kind === 'poule' ? ['#efd894', '#e3c878', '#cfae5c'] : kind === 'tondeuse' ? ['#c6ec86', '#b2df70', '#7fbd4c'] : ['#dfb684', '#d3a771', '#b98a55'];
      ctx.fillStyle = a;
      ctx.fillRect(0, top, 720, 60);
      ctx.fillStyle = b;
      if (kind === 'tondeuse') for (let x = 0; x < 720; x += 72) ctx.fillRect(x, top, 36, 60);
      else for (const y of [16, 38]) ctx.fillRect(0, top + y, 720, 8);
      for (let i = 0; i < 26; i++) {
        const x = hash(seed + i) * 720;
        const y = top + 8 + hash(seed + i + 60) * 46;
        if (kind === 'poule') shape(ctx, `M${x},${y}l${8 - hash(i) * 16},${5 - hash(i + 9) * 8}`, null, 2, i % 2 ? '#fff0b8' : '#c9a24c');
        else if (kind === 'brouette') oval(ctx, x, y, 2 + hash(i) * 3, 1.6 + hash(i) * 1.6, i % 2 ? '#c4966a' : '#f0d0a4');
      }
      for (let i = 0; i < 40; i++) blade(ctx, i * 18.5, top + (i % 2 ? 3 : 62), i % 3 ? edge : '#7fbd4c', 0.62);
    }
  }
  // potager : barrière, terre labourée
  const sky = ctx.createLinearGradient(0, 0, 0, 34);
  sky.addColorStop(0, level === 6 ? '#ffc98a' : '#bfe6f5');
  sky.addColorStop(1, level === 6 ? '#ffe2b0' : '#e8f7e4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 720, 34);
  for (let i = 0; i < 15; i++) oval(ctx, i * 52, 24, 38, 16 + hash(i + level) * 10, i % 2 ? '#7fbf72' : '#6bb068');
  for (let x = 6; x < 720; x += 30) shape(ctx, `M${x},38V8L${x + 9},0L${x + 18},8V38Z`, '#fff6e2', 2.2);
  box(ctx, -8, 16, 736, 8, 3, '#f3e2bf', 2);
  ctx.fillStyle = '#8c5a36';
  ctx.fillRect(0, 32, 720, 62);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 ? '#7a4c2c' : '#9b673f';
    ctx.beginPath();
    for (let x = 0; x <= 720; x += 15) ctx.lineTo(x, 42 + i * 20 + (x % 30 ? 4 : 0));
    ctx.lineTo(720, 54 + i * 20);
    ctx.lineTo(0, 54 + i * 20);
    ctx.fill();
  }
  for (let i = 0; i < 30; i++) oval(ctx, hash(i + 500) * 720, 38 + hash(i + 540) * 52, 3, 2, '#6b4124');
  for (let i = 0; i < 40; i++) blade(ctx, i * 18.5, 97, i % 2 ? '#7fbd4c' : '#a6d86b', 0.75);
  // talus et terrier
  ctx.beginPath();
  ctx.moveTo(0, 640);
  for (let x = 0; x <= 720; x += 20) ctx.lineTo(x, 580 - Math.exp(-(((x - 360) / 130) ** 2)) * 12 + Math.sin(x * 0.03) * 3);
  ctx.lineTo(720, 640);
  ctx.fillStyle = '#6fae45';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#5b9438';
  ctx.stroke();
  for (let i = 0; i < 26; i++) { const x = hash(i + 700) * 720; if (Math.abs(x - 360) > 76) blade(ctx, x, 604 + hash(i + 740) * 32, i % 2 ? '#8ccb5a' : '#5b9438', 1.1); }
  shape(ctx, 'M302,630Q296,574 360,573Q424,574 418,630Q360,637 302,630Z', '#b98452', 3);
  shape(ctx, 'M314,629Q312,586 360,585Q408,586 406,629Q360,634 314,629Z', '#3c2416', 2.4);
  for (const [x, y] of [[304, 622], [309, 600], [324, 584], [396, 584], [411, 600], [416, 622]]) oval(ctx, x, y, 9, 8, '#d9cdb8', 2.2);
}

function paintHedges(ctx: Ctx, level: number) {
  for (const sd of [0, 1]) {
    const x = (v: number) => (sd ? 720 - v : v);
    ctx.fillStyle = '#4f9245';
    ctx.fillRect(sd ? 684 : 0, 0, 36, 640);
    for (const [c, edge, r] of [['#3f7d3b', 40, 21], ['#569c4a', 30, 19], ['#74b85c', 18, 14]] as const) {
      for (let i = 0; i < 24; i++) oval(ctx, x(edge - hash(i + level + r) * 8), i * 28 + hash(i + r) * 12, r, r * 0.9, c);
    }
    for (let i = 0; i < 14; i++) flower(ctx, x(10 + hash(i + 33 + sd * 9) * 38), 20 + i * 45 + hash(i) * 20, i % 2 ? '#ffffff' : '#ff9dbb');
  }
}

function draw(ctx: Ctx, rt: Rt) {
  const s = rt.state;
  const lv = clamp(rt.level, 1, 6);
  const plan = planOf(lv);
  const t = s.time;
  ctx.drawImage(bake(`sol${lv}`, (c) => paintGround(c, lv)), 0, 0, 720, 640);

  // reflets du ruisseau
  for (const l of s.lanes) {
    if (!floats(l)) continue;
    const y = rowY(l.row);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 11; i++) {
      const x = mod(i * 80 + hash(i + l.row) * 40 + t * l.v, 800) - 40;
      const wy = y - 18 + ((i * 17) % 40);
      ctx.moveTo(x, wy);
      ctx.quadraticCurveTo(x + 9, wy - 5, x + 18, wy);
      ctx.quadraticCurveTo(x + 27, wy + 5, x + 36, wy);
    }
    ctx.stroke();
    for (let i = 0; i < l.n; i++) at(ctx, itemX(l, i), y + 4, 1, 1, () => ITEMS[l.kind](ctx, t, i));
  }
  // carottes du potager
  const full = room(s) <= 0;
  for (let i = 0; i < s.carrots.length; i++) {
    const x = X0 + i * CELL;
    const grow = clamp(1 - s.carrots[i] / 1.5, 0, 1);
    oval(ctx, x, 78, 17, 7, '#5f3a20');
    if (grow <= 0) continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 30, 20, 60, 58);
    ctx.clip();
    carrot(ctx, x, 78 - 14 * grow + (full ? 0 : Math.sin(t * 3 + i) * 1.6), 1.15 * grow, Math.sin(t * 1.4 + i) * 0.06);
    ctx.restore();
    oval(ctx, x, 80, 13, 4.4, '#7a4c2c');
  }
  // provisions devant le terrier
  for (let i = 0; i < Math.min(12, rt.count ?? 0); i++) carrot(ctx, 326 + (i % 6) * 13, 606 + Math.floor(i / 6) * 11, 0.7, 2.6 + hash(i) * 0.5);
  // flèche : où aller maintenant
  const goHome = s.carry > 0 && (full || s.row > 0);
  const ay = (goHome ? 556 : 112) + Math.sin(t * 5) * 5;
  if (!s.boss) at(ctx, goHome ? 360 : clamp(s.x, X0, X1), ay, 1, goHome ? 1 : -1, () => shape(ctx, 'M-9,-14H9V-2H18L0,15L-18,-2H-9Z', goHome ? '#ffd23f' : 'rgba(255,210,63,0.75)', 2.8));

  for (const [c, r] of plan.tunnel ?? []) molehill(ctx, X0 + c * CELL, rowY(r) + 8, true);

  const h = s.hop;
  const air = h ? Math.sin(h.t * Math.PI) : 0;
  const pose: Pose = { dir: s.dir, air: Math.min(1, air), fall: !!h && h.t > 0.5, mood: h?.tumble || s.invuln > 1.2 ? 'ouch' : s.carry && s.row === 0 ? 'happy' : 'open', time: t, carry: s.carry };
  const rabbitRow = Math.round((s.y - 62) / CELL);
  const drawHero = () => {
    if (s.baby) {
      const b = s.baby;
      shadow(ctx, b.x, b.y + 18, 13);
      drawRabbit(ctx, b.x, b.y + 18 - air * 14, { ...pose, k: 0.56, mood: b.carry ? 'happy' : 'open', time: t + 1, carry: b.carry });
    }
    if (s.tunnelTo) return;
    shadow(ctx, s.x, s.y + 19, 21, 1 - air * 0.3);
    if (s.charge > 0 && !h) {
      // recharge du grand bond
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 18, 27, 10, 0, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - s.charge / RECHARGE));
      ctx.stroke();
    }
    if (s.invuln > 0 && !h && Math.floor(t * 10) % 2) return;
    at(ctx, s.x, s.y + 19 - air * (h?.high ?? 0), 1, 1, () => drawRabbit(ctx, 0, 0, pose), h?.tumble ? h.t * TAU : 0);
  };
  // du haut vers le bas : ce qui est devant cache ce qui est derrière
  for (let r = 0; r <= HOME; r++) {
    const l = laneAt(s, r);
    if (l && !floats(l)) for (let i = 0; i < l.n; i++) { const x = itemX(l, i); at(ctx, x, rowY(r) + 21, l.v < 0 ? -1 : 1, 1, () => ITEMS[l.kind](ctx, t, i)); }
    if (plan.sprinkler?.[1] === r) drawSprinkler(ctx, X0 + plan.sprinkler[0] * CELL, rowY(r), s.spin, t);
    if (s.boss?.row === r) drawMole(ctx, s.boss, t);
    if (s.dog?.row === r) drawDog(ctx, s.dog, t);
    if (rabbitRow === r) drawHero();
    // le lapin caché se devine derrière les fleurs
    for (const [c, sr] of plan.sunflowers ?? []) if (sr === r) for (const [n, dx] of [-21, 21, 0].entries()) {
      ctx.globalAlpha = r === s.row && Math.abs(s.x - X0 - c * CELL) < 34 ? 0.72 : 1;
      sunflower(ctx, X0 + c * CELL + dx, rowY(r) + (n === 2 ? 30 : 22), t, c + n);
      ctx.globalAlpha = 1;
    }
  }
  for (const m of s.mud) {
    const ty = rowY(m.row) + 14;
    ctx.strokeStyle = '#e2483d';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(m.x, ty, 29, 12, 0, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    oval(ctx, m.x, ty, 24 * m.t, 9 * m.t, 'rgba(74,44,26,0.4)');
    at(ctx, m.fx + (m.x - m.fx) * m.t, m.fy + (ty - m.fy) * m.t - Math.sin(m.t * Math.PI) * 110, 1, 1, () => { oval(ctx, 0, 0, 12, 10.6, '#8a5d36', 2.4); oval(ctx, -3, -3, 3.4, 2.4, '#b98452'); }, m.t * 7);
  }
  ctx.drawImage(bake(`haie${lv}`, (c) => paintHedges(c, lv)), 0, 0, 720, 640);

  // papillons, ou lucioles du soir
  for (let i = 0; i < 5; i++) {
    const x = 120 + hash(i) * 480 + Math.sin(t * 0.5 + i * 2) * 60;
    const y = 120 + hash(i + 9) * 400 + Math.sin(t * 0.9 + i) * 34;
    if (lv === 6) { oval(ctx, x, y, 8, 8, `rgba(255,240,140,${0.22 + Math.sin(t * 3 + i) * 0.12})`); oval(ctx, x, y, 2.4, 2.4, '#fff7b0'); continue; }
    const w = Math.abs(Math.sin(t * 9 + i)) * 6 + 1.5;
    for (const sd of [-1, 1]) oval(ctx, x + sd * w * 0.7, y - 1, w, 5.4, ['#ff9dbb', '#ffd23f', '#a9c8ff'][i % 3], 1.2, sd * 0.4);
    oval(ctx, x, y, 1.5, 5, INK);
  }
  if (lv === 6) {
    const g = ctx.createLinearGradient(0, 0, 0, 640);
    g.addColorStop(0, 'rgba(255,150,70,0.24)');
    g.addColorStop(1, 'rgba(90,60,140,0.14)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 720, 640);
  } else {
    // ombre d'un nuage qui passe
    const cx = mod(t * 14, 1200) - 240;
    oval(ctx, cx, 300, 150, 56, 'rgba(40,80,40,0.07)');
    oval(ctx, cx + 90, 330, 120, 46, 'rgba(40,80,40,0.07)');
  }
  drawParticles(ctx, s.particles);
  drawFloatingPopups(ctx, s.popups);
  if (s.baby && t < 6) drawCompanionTag(ctx, s.baby.x, s.baby.y + 32, 'Lapereau', '#fde68a');
  if (s.boss) drawBossHealthBar(ctx, 'Taupe farceuse', s.boss.hp, s.boss.maxHp, '#f59e0b');
}

const engine: ArcadeGameEngine<LapinState> = {
  id: 'lapin',
  controlScheme: 'dpad-action',
  actionLabel: 'Grand bond',
  backdropColors: ['#a6d86b', '#4f9245'],
  instructions: 'Bondis case par case jusqu’au potager, cueille deux carottes et rapporte-les au terrier. Grand bond : deux cases.',
  createInitial: () => {
    const s: LapinState = {
      time: 0, laid: 0, x: 330, y: rowY(HOME), row: HOME, dir: 'up', hop: null, next: null, hold: 0,
      charge: 0, invuln: 0, carry: 0, safe: [330, HOME], tunnelT: 0, tunnelTo: null,
      lanes: [], carrots: Array(10).fill(0), spin: 1, dog: null, baby: null, boss: null, bossDone: false, mud: [],
      popups: [], particles: [],
    };
    lay(s, 1);
    return {
      state: s, score: 0, lives: 5, maxLives: 5, level: 1, count: 0, status: 'playing', statusText: '',
      banner: null, metrics: [{ label: 'Pattes', value: '0/2' }],
    };
  },
  step,
  draw,
};

export const lapin: AnimalGame = {
  meta: {
    id: 'lapin',
    animalName: 'Lapin',
    title: 'Le Grand Potager',
    genre: 'Traversée du potager',
    category: 'action',
    tagline: 'Bondis entre les brouettes et sur les planches du ruisseau pour rapporter les carottes au terrier.',
    controlsHint: 'Flèches Bondir · Espace Grand bond',
    accentColor: '#fb923c',
    cardBg: '#2c3a1c',
    badgeText: 'Traversée',
  },
  engine,
  levels: {
    hints: [
      'Cueille les carottes et rapporte-les au terrier.',
      'Un ruisseau ! Saute sur les planches. Un lapereau t’aide.',
      'Le trou de taupe est un raccourci. Gare à l’arroseur !',
      'La Taupe farceuse lance de la boue : bondis sur elle !',
      'Un chien se promène : cache-toi dans les tournesols.',
      'Le soir au potager : le chien, et la Taupe farceuse.',
    ],
    goal: { icon: '🥕', value: (rt) => rt.count ?? 0, target: (level) => GOALS[level - 1] },
  },
  framing: { area: [44, 0, 676, 640], see: [440, 420] },
  stars: { oneStar: 300, twoStars: 700, threeStars: 1200 },
  music: {
    tempoMs: 250,
    melody: [523.25, 0, 659.25, 0, 783.99, 659.25, 523.25, 0, 587.33, 0, 698.46, 0, 880, 698.46, 587.33, 0],
    harmony: [0, 329.63, 0, 392, 0, 329.63, 0, 392, 0, 349.23, 0, 440, 0, 349.23, 0, 392],
    bass: [130.81, 0, 0, 0, 196, 0, 0, 0, 146.83, 0, 0, 0, 196, 0, 0, 0],
    wave: 'triangle',
  },
  cry: [
    { f: 170, to: 80, dur: 0.08, gain: 0.14 },
    { f: 170, to: 80, dur: 0.08, at: 0.14, gain: 0.14 },
    { f: 1250, to: 1500, dur: 0.08, at: 0.32, gain: 0.05 },
  ],
  icon: (
    <g transform="translate(-41.6 -1) scale(1)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
      <path d={EAR_L} fill={FUR} />
      <path d={EAR_R} fill={FUR} />
      <path d={FOLD} fill={FUR} />
      <path d={HEAD} fill={FUR} />
      <path d="M50.2,43.6C51,39.6 55.4,38.2 59,39.4C61.4,37.4 63,36 64.8,36C66.6,36 69.4,37.4 72,39C75,38 79,39 79.8,41.6C78.2,47.2 73,48.6 64.8,48.6C57.4,48.6 52,47.4 50.2,43.6Z" fill={CREAM} stroke="none" />
      <g stroke="none">
        <ellipse cx="57" cy="34.4" rx="3" ry="3.7" fill="#2b1810" />
        <ellipse cx="72.6" cy="34.4" rx="3" ry="3.7" fill="#2b1810" />
        <circle cx="56" cy="32.8" r="1.3" fill="#fff" />
        <circle cx="71.6" cy="32.8" r="1.3" fill="#fff" />
        <ellipse cx="64.8" cy="38.6" rx="2.8" ry="2" fill="#e5828f" />
      </g>
      <path d="M61.4,42Q63.2,44.4 64.8,42.2Q66.4,44.4 68.2,42" fill="none" strokeWidth="1.5" />
    </g>
  ),
};
