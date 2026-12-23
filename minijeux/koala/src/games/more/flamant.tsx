// Le Ballet du Lagon : une seule file de vagues lumineuses glisse vers le cercle ; à chaque vague son pas de danse.
// Le temps se compte en temps de musique (s.beat) et c'est le moteur qui joue l'air : la danse reste calée même après une pause.
import { drawBossHealthBar, drawFloatingPopups, drawParticles, spawnParticles, stepFloatingPopups, stepParticles, type AnimParticle, type FloatingPopup } from '../bonusVisuals';
import { drawCompanionTag } from '../levelElements';
import type { ArcadeGameEngine } from '../types';
import { counted, type AnimalGame, type ArcadeInput, type ArcadeRuntime, type AudioFxBridge } from './kit';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const INK = '#4a1f36';
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const at = (list: number[], level: number) => list[clamp(level, 1, 6) - 1];
const hash = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

// ---------- règles ----------
const X = 250;            // le cercle, sous le danseur
const LANE = 482;
const FROM = 600;         // les vagues naissent à droite
const FEET = 436;
/** Secondes par temps de musique, secondes de trajet d'une vague, demi-fenêtre de réussite (s). */
const BEAT = [0.8, 0.76, 0.72, 0.68, 0.66, 0.6];
const TRAVEL = [2.7, 2.6, 2.5, 2.4, 2.3, 2.1];
const WINDOW = [0.36, 0.33, 0.31, 0.29, 0.28, 0.25];
const MISSES = 3;
const DIRS = ['left', 'right', 'up', 'down'] as const;
type Dir = (typeof DIRS)[number];
export type WaveKind = Dir | 'star' | 'trap';

/** b = temps de musique où il faut danser ; hold = durée à tenir, en temps. */
export interface Wave { b: number; kind: WaveKind; hold: number; fades: boolean; wrong: number; done: '' | 'hit' | 'miss' }
type PoseName = 'idle' | Dir | 'star' | 'oops';
interface Pose { hx: number; hy: number; hr: number; by: number; br: number; wing: number; leg: number; lean: number }
export interface FlamantState {
  time: number; beat: number; nextBar: number; bars: number;
  waves: Wave[]; held: Wave | null; slip: number;
  last: { dir: Dir; t: number } | null;
  combo: number; misses: number;
  pose: PoseName; poseT: number; rig: Pose; face: number; spin: number;
  judge: { text: string; color: string; t: number } | null;
  baby: number | null; babyT: number;
  boss: { x: number; y: number; hp: number; maxHp: number; t: number; sing: number } | null; bossDone: boolean; bye: number;
  popups: FloatingPopup[]; particles: AnimParticle[];
}
type Rt = ArcadeRuntime<FlamantState>;

/** Secondes avant que la vague touche le cercle. */
export const due = (rt: Rt, w: Wave) => (w.b - rt.state.beat) * at(BEAT, rt.level);
export const windowOf = (level: number) => at(WINDOW, level);

/** Une phrase de 8 temps : jamais deux vagues sur le même temps. */
function addBar(s: FlamantState, level: number) {
  const calm = s.bars % 3 === 2;
  let beats: number[] = calm ? [0, 2, 4] : [0, 2, 4, 6];
  // les vagues rapprochées (niveaux 5 et 6) vont par deux, dans la même direction
  if (level >= 5 && s.bars % 2 === 1) beats = level === 6 ? [0, 1, 3, 4, 6] : [0, 2, 3, 5];
  const known = level === 1 ? DIRS.slice(0, 2) : DIRS;
  const holdAt = level >= 4 && s.bars % 2 === 0 ? 0 : -1;
  if (holdAt === 0) beats = [0, 4, 6];
  let prev: WaveKind = 'left';
  beats.forEach((o, i) => {
    const close = i > 0 && o - beats[i - 1] === 1;
    let kind: WaveKind = close ? prev : pick(known);
    // au niveau 2, chaque phrase présente sûrement une nouvelle direction
    if (level === 2 && i === 1) kind = pick(['up', 'down'] as const);
    if (level >= 3 && i === beats.length - 1 && !close && s.bars % 4 !== 3) kind = 'star';
    if (s.boss && i === beats.length - 2 && !close) kind = 'trap';
    const hold = i === holdAt && kind !== 'star' && kind !== 'trap' ? 2 : 0;
    s.waves.push({ b: s.nextBar + o, kind, hold, fades: level === 5 || (level === 6 && Math.random() < 0.35), wrong: 0, done: '' });
    prev = kind;
  });
  s.nextBar += 8;
  s.bars += 1;
}

// ---------- musique ----------
const [G3, A3, C4, D4, E4, G4, A4, C5] = [196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25];
const TUNE = [
  E4, G4, A4, G4, E4, D4, C4, 0, D4, E4, G4, E4, D4, 0, G3, 0,
  E4, G4, C5, A4, G4, E4, D4, C4, A3, C4, D4, E4, C4, 0, G3, 0,
];
const CHORDS = [[130.81, 196], [110, 164.81], [98, 146.83], [98, 146.83], [130.81, 196], [110, 164.81], [87.31, 130.81], [130.81, 196]];
const toneAt = (b: number) => TUNE[((b % 32) + 32) % 32] || G4;

function playBeat(b: number, fx: AudioFxBridge, len: number) {
  const i = ((b % 32) + 32) % 32;
  const [low, fifth] = CHORDS[i >> 2];
  const notes = [{ f: i % 2 ? fifth : low, dur: 0.42, gain: i % 4 ? 0.05 : 0.075, type: 'triangle' as const }, { f: 4200, dur: 0.05, at: len / 2, gain: 0.012, noise: true }];
  if (TUNE[i]) notes.push({ f: TUNE[i], dur: 0.4, gain: 0.045, type: 'triangle' as const });
  if (i % 4 === 2) notes.push({ f: fifth * 2, dur: 0.3, gain: 0.02, type: 'triangle' as const });
  fx.play(notes);
}
const CROAK = [{ f: 150, to: 95, dur: 0.16, gain: 0.09, type: 'sawtooth' as const }, { f: 170, to: 100, dur: 0.2, at: 0.2, gain: 0.09, type: 'sawtooth' as const }];

// ---------- réussir, rater ----------
const say = (s: FlamantState, text: string, color: string) => { s.judge = { text, color, t: 0.8 }; };
const strike = (s: FlamantState, pose: PoseName, t = 0.62) => {
  s.pose = pose;
  s.poseT = t;
  if (pose === 'left') s.face = -1;
  else if (pose !== 'oops') s.face = 1;
  if (pose === 'star') s.spin = 1;
};

function hitBoss(rt: Rt, fx: AudioFxBridge) {
  const s = rt.state;
  if (!s.boss) return;
  s.boss.hp -= 1;
  s.boss.t = 0.4;
  if (s.boss.hp > 0) return;
  s.boss = null;
  s.bossDone = true;
  s.bye = 1.6;
  rt.score += 300;
  rt.banner = 'Bravo ! Le Crapaud Maestro danse avec vous !';
  s.waves = s.waves.filter((w) => w.kind !== 'trap');
  fx.bonus();
}

function success(rt: Rt, w: Wave, off: number, fx: AudioFxBridge) {
  const s = rt.state;
  const perfect = Math.abs(off) < 0.12;
  w.done = 'hit';
  s.combo += 1;
  s.misses = 0;
  rt.count = (rt.count ?? 0) + 1;
  rt.score += (perfect ? 50 : 35) + Math.min(10, s.combo) * 2 + (w.hold ? 30 : 0);
  strike(s, w.kind as PoseName);
  say(s, w.hold ? 'Bien tenu !' : perfect ? 'Parfait !' : 'Joli !', perfect || w.hold ? '#fff3a6' : '#ffffff');
  spawnParticles(s.particles, X, LANE, perfect ? 12 : 7, { color: LOOK[w.kind][0], speed: 130, size: 5 });
  if (w.kind === 'star') spawnParticles(s.particles, X, FEET - 110, 10, { color: '#ffc2dc', kind: 'feather', size: 5 });
  const f = toneAt(w.b);
  fx.play([{ f: f * 2, dur: 0.32, gain: 0.09, type: 'triangle' }, { f: f * 3, dur: 0.24, at: 0.03, gain: 0.03 }]);
  if (w.kind === 'star') fx.magic();
  if (s.combo % 8 === 0) {
    s.popups.push({ x: X + 20, y: FEET - 200, text: `${s.combo} pas d’affilée !`, color: '#fff3a6', life: 1.3 });
    fx.combo?.(s.combo);
  }
  hitBoss(rt, fx);
}

function fail(rt: Rt, w: Wave, why: string, fx: AudioFxBridge) {
  const s = rt.state;
  w.done = 'miss';
  if (s.held === w) s.held = null;
  if (s.baby !== null && s.baby <= 0) {
    s.baby = 13;
    s.babyT = 0.9;
    say(s, 'Bébé t’aide !', '#d7f3ff');
    fx.good();
    return;
  }
  s.combo = 0;
  s.misses += 1;
  strike(s, 'oops', 0.45);
  say(s, why, '#ffd0c2');
  fx.play([{ f: 300, to: 210, dur: 0.18, gain: 0.05, type: 'triangle' }]);
  if (s.misses < MISSES) return;
  s.misses = 0;
  rt.lives -= 1;
  rt.banner = 'Trois vagues ratées : on respire, et on reprend !';
  fx.hit();
  // répit : le lagon se calme, la prochaine vague repart de loin
  s.waves = [];
  s.held = null;
  s.nextBar = Math.ceil(s.beat + at(TRAVEL, rt.level) / at(BEAT, rt.level)) + 1;
  if (rt.lives <= 0) {
    rt.status = 'gameover';
    rt.statusText = 'La troupe fait une petite pause. On recommence ?';
  }
}

// ---------- le jeu ----------
function step(rt: Rt, input: ArcadeInput, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  const lv = rt.level;
  const len = at(BEAT, lv);
  s.time += dt;
  const beat = Math.floor(s.beat);
  s.beat += dt / len;
  if (Math.floor(s.beat) > beat) playBeat(Math.floor(s.beat), fx, len);
  stepFloatingPopups(s.popups, dt);
  stepParticles(s.particles, dt);
  s.babyT = Math.max(0, s.babyT - dt);
  s.bye = Math.max(0, s.bye - dt);
  if (s.judge && (s.judge.t -= dt) <= 0) s.judge = null;
  if (lv >= 2) s.baby = Math.max(0, (s.baby ?? 0) - dt);
  if (s.boss) { s.boss.t = Math.max(0, s.boss.t - dt); s.boss.sing = Math.max(0, s.boss.sing - dt); }

  // ----- le Crapaud Maestro (niveaux 4 et 6), à mi-chemin -----
  if (!s.boss && !s.bossDone && (lv === 4 || lv === 6) && rt.goal && (rt.count ?? 0) >= rt.goal / 2) {
    const hp = lv === 4 ? 6 : 8;
    s.boss = { x: 506, y: 400, hp, maxHp: hp, t: 0, sing: 1.2 };
    rt.banner = 'Le Crapaud Maestro ! Vague verte : ne bouge pas.';
    fx.play(CROAK);
  }
  // la première phrase attend que startLevel ait choisi le niveau
  if (s.time > 0.05 && s.beat + at(TRAVEL, lv) / len + 1 >= s.nextBar) addBar(s, lv);

  // ----- les gestes -----
  const pressed: Dir[] = DIRS.filter((d) => ({ left: input.justLeft, right: input.justRight, up: input.justUp, down: input.justDown })[d] || input.swipeDir === d);
  if (pressed.length) s.last = { dir: pressed[pressed.length - 1], t: 0 };
  else if (s.last) s.last.t += dt;
  const turn = input.justAction || input.justTap;
  const holds = (d: Dir) => input[d] || (input.pointerDown && s.last?.dir === d);

  if (s.held) {
    const w = s.held;
    const left = (s.beat - w.b) / w.hold;
    s.poseT = 0.3;
    if (Math.random() < dt * 22) spawnParticles(s.particles, X, LANE, 1, { color: '#fff3a6', kind: 'note', size: 6 });
    s.slip = holds(w.kind as Dir) ? 0 : s.slip + dt;
    if (left >= 1 || (s.slip > 0 && left >= 0.6)) { s.held = null; success(rt, w, 0, fx); }
    else if (s.slip > 0.3) fail(rt, w, 'Tiens jusqu’au bout !', fx);
  } else {
    const win = at(WINDOW, lv);
    const w = s.waves.find((it) => !it.done && due(rt, it) <= win);
    if (w) {
      const off = due(rt, w);
      if (w.kind === 'trap') {
        if (off < 0.2 && (pressed.length || input.justAction)) { fail(rt, w, 'Coâ ! C’était un piège', fx); s.boss && (s.boss.sing = 0.8); }
        else if (off < -0.2) {
          w.done = 'hit';
          say(s, 'Bien vu !', '#c9f7a6');
          rt.score += 40;
          hitBoss(rt, fx);
        }
      } else {
        const dir = w.kind;
        // poussée un peu trop tôt mais encore tenue : elle compte quand la vague arrive
        const early = dir !== 'star' && off <= 0.05 && s.last?.dir === dir && s.last.t < 0.8 && holds(dir);
        const ok = dir === 'star' ? turn : pressed.includes(dir) || early;
        if (ok) {
          s.last = s.last && { ...s.last, t: early ? 9 : 0 };
          if (w.hold) { s.held = w; s.slip = 0; strike(s, dir as Dir, 0.4); say(s, 'Tiens !', '#fff3a6'); fx.good(); }
          else success(rt, w, off, fx);
          if (s.last) s.last.t = 9;
        } else {
          // un pouce qui part de travers a un quart de seconde pour se corriger
          if (w.wrong > 0) { if ((w.wrong -= dt) <= 0) fail(rt, w, 'Autre direction !', fx); }
          else if (pressed.length && dir !== 'star') w.wrong = 0.25;
          if (!w.done && off < -win) fail(rt, w, dir === 'star' ? 'Tourne sur l’étoile !' : 'Raté !', fx);
        }
      }
    }
  }
  s.waves = s.waves.filter((w) => !w.done || due(rt, w) > -0.5);
  if (lv === 6 && rt.goal && rt.goal - (rt.count ?? 0) === 8 && !s.boss) rt.banner = 'Le grand final : toute la troupe danse !';

  // ----- le corps suit, avec souplesse -----
  if (!s.held && (s.poseT -= dt) <= 0) s.pose = 'idle';
  const target = POSES[s.pose];
  const k = 1 - Math.exp(-dt * 15);
  for (const key of Object.keys(target) as (keyof Pose)[]) s.rig[key] += (target[key] - s.rig[key]) * k;
  s.spin = Math.max(0, s.spin - dt / 0.6);
  rt.metrics = [{ label: 'À la suite', value: String(s.combo), tone: s.combo >= 8 ? 'good' : 'normal' }];
}

// ---------- pinceaux ----------
const paths = new Map<string, Path2D>();
function shape(ctx: Ctx, d: string, fill: string | CanvasGradient | null, w = 0, stroke = INK) {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(p); }
}
function oval(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string | null, w = 0, stroke = INK, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
}
/** Ligne brisée ou courbe, cernée. */
function tube(ctx: Ctx, w: number, color: string, trace: () => void, rim = 4) {
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [lw, c] of [[w + rim, INK], [w, color]] as const) {
    ctx.beginPath();
    trace();
    ctx.lineWidth = lw;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
}

// ---------- le flamant ----------
/** hx, hy, hr : tête ; by, br : corps ; wing : ailes levées (0 à 1) ; leg : patte libre (0 repliée, 1 tendue) ; lean : bascule. */
const POSES: Record<PoseName, Pose> = {
  idle: { hx: 27, hy: -128, hr: 0, by: 0, br: 0, wing: 0, leg: 0, lean: 0 },
  left: { hx: 46, hy: -118, hr: 0.12, by: 2, br: 0.1, wing: 0.62, leg: 1, lean: 0.12 },
  right: { hx: 46, hy: -118, hr: 0.12, by: 2, br: 0.1, wing: 0.62, leg: 1, lean: 0.12 },
  up: { hx: 17, hy: -156, hr: -0.42, by: -8, br: -0.24, wing: 1, leg: 0.1, lean: 0 },
  down: { hx: 53, hy: -56, hr: 0.5, by: 13, br: 0.3, wing: 0.8, leg: 0.7, lean: 0 },
  star: { hx: 13, hy: -150, hr: -0.15, by: -6, br: -0.1, wing: 0.85, leg: 0.05, lean: 0 },
  oops: { hx: 34, hy: -108, hr: 0.3, by: 6, br: 0.1, wing: 0.2, leg: 0.3, lean: -0.08 },
};
type Coat = [body: string, deep: string, wing: string, leg: string];
const PINK: Coat = ['#ff9dbb', '#f27fa3', '#f97fa6', '#e8668b'];
const GREY: Coat = ['#d8d3dd', '#bcb4c6', '#c4bccd', '#9b91a6'];

const WING = 'M4,3C-2,-10 -16,-19 -36,-20C-32,-15 -34,-12 -40,-10C-34,-7 -34,-4 -39,0C-31,1 -28,3 -31,8C-18,12 0,14 4,3Z';

function wing(ctx: Ctx, x: number, y: number, up: number, coat: Coat, far: boolean) {
  ctx.save();
  ctx.translate(x, y);
  // repliée le long du corps, puis ouverte : l'une vers l'arrière, l'autre de l'autre côté du cou
  ctx.rotate(0.22 + up * (far ? 2.05 : 0.72));
  ctx.scale(0.92 + up * 0.62, 0.8 + up * 0.62);
  shape(ctx, WING, far ? coat[1] : coat[2], 2.8);
  shape(ctx, 'M-6,-2C-13,-9 -20,-12 -29,-14M-5,4C-13,-1 -20,-3 -31,-4', null, 1.8, 'rgba(120,30,70,0.35)');
  ctx.restore();
}

/** Les pieds sont en (0, 0), il regarde vers la droite ; environ 150 de haut. */
function drawFlamant(ctx: Ctx, p: Pose, o: { coat?: Coat; mood?: 'open' | 'happy' | 'oops'; time: number; bob?: number }) {
  const coat = o.coat ?? PINK;
  const by = -72 + p.by + (o.bob ?? 0);
  // patte libre, derrière
  const hip = [6, by + 14];
  const knee = [hip[0] + 21 - p.leg * 40, hip[1] + 13 - p.leg * 7];
  const foot = [knee[0] - 22 - p.leg * 6, knee[1] + 9 - p.leg * 18];
  tube(ctx, 3.4, coat[3], () => { ctx.moveTo(hip[0], hip[1]); ctx.lineTo(knee[0], knee[1]); ctx.lineTo(foot[0], foot[1]); ctx.lineTo(foot[0] - 7, foot[1] + 4 - p.leg * 5); });
  oval(ctx, knee[0], knee[1], 3.6, 3.6, coat[3], 2);
  // patte d'appui : le genou plie quand le corps descend
  const bend = Math.max(0, p.by) * 0.9;
  tube(ctx, 3.8, coat[3], () => { ctx.moveTo(-3, by + 14); ctx.lineTo(-1 - bend, -33 + bend * 0.3); ctx.lineTo(0, -3); ctx.moveTo(-6, 0); ctx.lineTo(0, -3); ctx.lineTo(13, 0); ctx.moveTo(0, -3); ctx.lineTo(5, 1); });
  oval(ctx, -1 - bend, -33 + bend * 0.3, 4, 4, coat[3], 2);

  ctx.save();
  ctx.translate(0, by);
  ctx.save();
  ctx.rotate(p.br);
  if (p.wing > 0.08) wing(ctx, 16, -8, p.wing, coat, true);
  shape(ctx, 'M-32,-2C-42,1 -52,-3 -58,-11C-52,-11 -49,-13 -47,-16C-51,-18 -53,-21 -54,-26C-43,-26 -34,-20 -27,-12Z', coat[2], 2.8);
  shape(ctx, 'M33,-2C32,-16 18,-22 0,-21C-17,-20 -30,-13 -40,-4C-34,9 -19,17 0,17C20,17 34,11 33,-2Z', coat[0]);
  shape(ctx, 'M-37,1C-30,11 -17,17 0,17C18,17 32,12 33,1C24,10 12,12 0,12C-14,12 -26,8 -37,1Z', coat[1]);
  shape(ctx, 'M33,-2C32,-16 18,-22 0,-21C-17,-20 -30,-13 -40,-4C-34,9 -19,17 0,17C20,17 34,11 33,-2Z', null, 2.8);
  ctx.restore();
  // cou en S : il part vers l'avant, et arrive sous la tête par l'arrière
  const c = Math.cos(p.br), n = Math.sin(p.br);
  const x0 = 20 * c, y0 = -3 * c + 20 * n;
  const hx = p.hx, hy = p.hy + 72 - p.by;
  const reach = clamp((y0 - hy) / 60, 0.25, 1.2);
  const neck = () => { ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + 42, y0 + 4 * reach, hx - 26, hy + 44 * reach, hx - 3, hy + 6); };
  tube(ctx, 10, coat[0], neck, 5.4);
  oval(ctx, x0 - 6, y0 + 1, 10, 9, coat[0]);
  ctx.save();
  ctx.rotate(p.br);
  wing(ctx, 14 - p.wing * 8, -4 - p.wing * 4, p.wing, coat, false);
  ctx.restore();

  // tête du compagnon
  ctx.translate(hx, hy);
  ctx.rotate(p.hr);
  shape(ctx, 'M-8,-13C-15,-15 -20,-21 -20,-27C-15,-26 -11,-23 -9,-20C-9,-26 -7,-30 -3,-33C1,-28 2,-22 1,-15Z', coat[2], 2.6);
  oval(ctx, 0, 0, 20, 18.6, coat[0], 2.8);
  oval(ctx, -9, -11, 5, 2.4, 'rgba(255,255,255,0.5)', 0, INK, -0.7);
  shape(ctx, 'M14,7C20,8 27,10 30,14C32,17 32,20 31,22C23,22 15,17 14,7Z', '#3a2c33', 2);
  shape(ctx, 'M14,-6C23,-11 36,-8 40,1C44,9 44,20 38,27C36,20 33,15 27,12C22,10 17,9 13,7C11,2 12,-3 14,-6Z', '#ffe9dc');
  shape(ctx, 'M42,9C43,15 42,22 38,27C36,20 33,15 27,12C31,7 37,5 42,9Z', '#3a2c33');
  shape(ctx, 'M14,-6C23,-11 36,-8 40,1C44,9 44,20 38,27C36,20 33,15 27,12C22,10 17,9 13,7M24,-1L28,0', null, 2.4);
  oval(ctx, -13, 9, 4.4, 2.6, 'rgba(255,80,125,0.55)');
  const blink = o.mood === 'open' && o.time % 3.1 < 0.12;
  for (const [x, y, k] of [[-9, 0, 1], [6.5, -0.6, 0.9]] as const) {
    if (o.mood === 'oops') shape(ctx, x < 0 ? 'M-13,-4L-6,0L-13,4' : 'M10,-4L3,0L10,4', null, 2.6);
    else if (o.mood === 'happy' || blink) { ctx.beginPath(); ctx.arc(x, y + 2, 4.6 * k, Math.PI * 1.08, Math.PI * 1.92); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); }
    else { oval(ctx, x, y, 4.4 * k, 5.6 * k, '#2b1810'); oval(ctx, x - 1.5, y - 2.1, 1.8 * k, 1.8 * k, '#fff'); oval(ctx, x + 1.5, y + 2, 0.9, 0.9, '#fff'); }
  }
  ctx.restore();
}

/** Une image par pose pour la troupe : neuf flamants ne coûtent que neuf copies. */
const sprites = new Map<string, HTMLCanvasElement>();
const SK = 1.6;
function sprite(pose: PoseName, coat: Coat): HTMLCanvasElement {
  const key = pose + coat[0];
  let c = sprites.get(key);
  if (!c) {
    sprites.set(key, (c = document.createElement('canvas')));
    c.width = 200 * SK;
    c.height = 220 * SK;
    const ctx = c.getContext('2d')!;
    ctx.scale(SK, SK);
    ctx.translate(90, 208);
    drawFlamant(ctx, POSES[pose], { coat, mood: pose === 'idle' ? 'open' : 'happy', time: 1 });
  }
  return c;
}
function extra(ctx: Ctx, x: number, y: number, k: number, face: number, pose: PoseName, coat: Coat, bob: number, spin = 0) {
  oval(ctx, x, y, 26 * k, 6 * k, 'rgba(90,30,80,0.22)');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k * face * (spin ? Math.cos(spin * TAU) : 1), k * (1 + bob * 0.025));
  const img = sprite(pose, coat);
  ctx.drawImage(img, -90, -208, 200, 220);
  ctx.restore();
  // reflet dans l'eau
  ctx.save();
  ctx.globalAlpha *= 0.2;
  ctx.translate(x, y + 3);
  ctx.scale(k * face, -k * 0.42);
  ctx.drawImage(img, -90, -208, 200, 220);
  ctx.restore();
}

// ---------- décor ----------
interface Sky { sky: string[]; sun: string; glow: string; water: string[]; hill: [string, string]; night: number }
const SKIES: Sky[] = [
  { sky: ['#ffb36b', '#ffd08a', '#ffe9b8'], sun: '#fff6cf', glow: '255,240,180', water: ['#ffd9a0', '#f6a58c', '#c9718f'], hill: ['#e79a7c', '#c97a7c'], night: 0 },
  { sky: ['#ff9478', '#ffb98a', '#ffe0ae'], sun: '#fff2c2', glow: '255,225,160', water: ['#ffcb9c', '#f0909a', '#a9609a'], hill: ['#dd8478', '#b76580'], night: 0 },
  { sky: ['#e8739a', '#ff9f97', '#ffd2a4'], sun: '#ffeeb8', glow: '255,215,160', water: ['#ffbfa2', '#dd7fa6', '#8455a3'], hill: ['#c86a8a', '#9a5088'], night: 0.1 },
  { sky: ['#9b62b8', '#e67fa8', '#ffc09a'], sun: '#ffe2a8', glow: '255,200,150', water: ['#f7a9a8', '#b56fb4', '#6248a0'], hill: ['#a85a96', '#7b4590'], night: 0.35 },
  { sky: ['#5b4aa0', '#a865b4', '#f59aa8'], sun: '#ffd0a0', glow: '255,180,160', water: ['#d98dbb', '#8a62b8', '#453a8c'], hill: ['#7f4d99', '#573a86'], night: 0.65 },
  { sky: ['#2b2b6e', '#5a4597', '#b0669f'], sun: '#fdf6dc', glow: '230,225,255', water: ['#9a78c4', '#5b4fa6', '#2c2a70'], hill: ['#54408c', '#382f72'], night: 1 },
];
const HORIZON = 268;
const SUN_X = 470;
const vertical = (ctx: Ctx, y0: number, y1: number, stops: string[]) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
};
const scenes = new Map<number, HTMLCanvasElement>();
/** Ciel, îles et eau : peints une fois par niveau. */
function scene(level: number): HTMLCanvasElement {
  let c = scenes.get(level);
  if (c) return c;
  scenes.set(level, (c = document.createElement('canvas')));
  c.width = 1080;
  c.height = 960;
  const ctx = c.getContext('2d')!;
  ctx.scale(1.5, 1.5);
  const p = SKIES[clamp(level, 1, 6) - 1];
  ctx.fillStyle = vertical(ctx, 0, HORIZON, p.sky);
  ctx.fillRect(0, 0, 720, HORIZON);
  ctx.fillStyle = `rgba(255,255,255,${p.night * 0.9})`;
  for (let i = 0; i < 60 * p.night; i++) { ctx.beginPath(); ctx.arc(hash(i) * 720, hash(i + 90) * 190, 0.8 + hash(i + 40) * 1.3, 0, TAU); ctx.fill(); }
  const sy = level === 6 ? 120 : HORIZON - 52 + level * 8;
  const g = ctx.createRadialGradient(SUN_X, sy, 20, SUN_X, sy, 240);
  g.addColorStop(0, `rgba(${p.glow},0.85)`);
  g.addColorStop(1, `rgba(${p.glow},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(200, 0, 520, HORIZON);
  oval(ctx, SUN_X, sy, level === 6 ? 34 : 54, level === 6 ? 34 : 54, p.sun);
  if (level === 6) { oval(ctx, SUN_X - 10, sy - 8, 7, 6, 'rgba(190,180,220,0.45)'); oval(ctx, SUN_X + 12, sy + 10, 5, 4, 'rgba(190,180,220,0.45)'); }
  // nuages étirés, éclairés par dessous
  for (let i = 0; i < 9; i++) {
    const x = hash(i + 7) * 760 - 20, y = 40 + hash(i + 31) * 170, w = 60 + hash(i + 3) * 90;
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.ellipse(x + (j - 1.5) * w * 0.35, y + (j % 2) * 5, w * 0.36, 7 + (j % 2) * 5, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = `rgba(${p.glow},0.35)`;
    ctx.beginPath(); ctx.ellipse(x, y + 10, w * 0.8, 3.5, 0, 0, TAU); ctx.fill();
  }
  // collines et palmiers de l'autre rive
  p.hill.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, HORIZON + 2);
    for (let x = 0; x <= 720; x += 12) ctx.lineTo(x, HORIZON - Math.max(0, (i ? 20 : 40) * Math.sin(x * (i ? 0.017 : 0.009) + i * 2.4 + 0.5) + (i ? 4 : 10)));
    ctx.lineTo(720, HORIZON + 2);
    ctx.fill();
  });
  for (const [x, k] of [[196, 1], [222, 0.75], [322, 0.8], [596, 1.05], [566, 0.7]] as const) {
    ctx.save();
    ctx.translate(x, HORIZON);
    ctx.scale(k, k);
    shape(ctx, 'M0,0C2,-20 4,-34 10,-50', null, 4, p.hill[1]);
    for (const r of [-2.7, -2.1, -1.4, -0.7, -0.1, 0.4]) { ctx.save(); ctx.translate(10, -50); ctx.rotate(r); shape(ctx, 'M0,0C8,-7 20,-6 28,4C18,2 8,3 0,0Z', p.hill[1]); ctx.restore(); }
    ctx.restore();
  }
  ctx.fillStyle = vertical(ctx, HORIZON, 640, p.water);
  ctx.fillRect(0, HORIZON, 720, 640 - HORIZON);
  ctx.fillStyle = `rgba(${p.glow},0.5)`;
  ctx.fillRect(0, HORIZON, 720, 2.5);
  // bancs de sable sous l'eau
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(hash(i + 70) * 720, 350 + i * 60, 130, 14, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill(); }
  return c;
}

function reeds(ctx: Ctx, x: number, y: number, n: number, time: number, color: string, seed: number) {
  for (let i = 0; i < n; i++) {
    const h = 50 + hash(i + seed) * 60;
    const bx = x + (i - n / 2) * 11;
    const tip = bx + Math.sin(time * 1.1 + i * 0.7 + seed) * 6 + (hash(i + seed + 5) - 0.5) * 24;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, y); ctx.quadraticCurveTo(bx, y - h * 0.6, tip, y - h); ctx.stroke();
    if (i % 3 === 1) oval(ctx, tip, y - h - 6, 4.4, 12, '#7a3f35', 1.6, INK, (tip - bx) * 0.01);
  }
}

const LOOK: Record<WaveKind, [color: string, dark: string]> = {
  left: ['#ff8b3d', '#d8611c'], right: ['#2fb4ea', '#1682b8'], up: ['#ffd02e', '#dba100'], down: ['#9a72f2', '#6d45c9'], star: ['#ff6aa9', '#d13d7f'], trap: ['#7fcf4f', '#4f9a2c'],
};
const ARROW = 'M-20,0L-1,-18V-8H18V8H-1V18Z';
const STAR = 'M0,-20L5.8,-7.4L19.4,-6L9.2,3.2L12.2,16.8L0,9.8L-12.2,16.8L-9.2,3.2L-19.4,-6L-5.8,-7.4Z';
const TURN: Record<Dir, number> = { left: 0, up: Math.PI / 2, right: Math.PI, down: -Math.PI / 2 };

function drawWave(ctx: Ctx, rt: Rt, w: Wave) {
  const s = rt.state;
  const d = due(rt, w);
  const travel = at(TRAVEL, rt.level);
  if (d > travel || (w.done === 'hit' && s.held !== w)) return;
  const speed = (FROM - X) / travel;
  const held = s.held === w;
  const x = held ? X : X + d * speed;
  const [col, dark] = LOOK[w.kind];
  ctx.save();
  ctx.globalAlpha = w.done === 'miss' ? clamp(1 + d * 2.4, 0, 0.5) : clamp((travel - d) * 3, 0, 1);
  if (w.hold) {
    const end = X + (w.b + w.hold - s.beat) * at(BEAT, rt.level) * speed;
    ctx.lineCap = 'round';
    for (const [lw, c] of [[34, INK], [28, col], [12, 'rgba(255,255,255,0.65)']] as const) {
      ctx.beginPath();
      for (let px = x; px <= Math.max(x, end); px += 8) ctx.lineTo(px, LANE + Math.sin(px * 0.06 - s.time * 7) * 3);
      ctx.lineWidth = lw;
      ctx.strokeStyle = c;
      ctx.stroke();
    }
  }
  const y = LANE + Math.sin(s.time * 4 + w.b) * 2;
  // l'écume qui la pousse
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x + 10 + i * 13, y + 10, 10, 24 - i * 5, 0, -1.2, 1.2);
    ctx.strokeStyle = `rgba(255,255,255,${0.6 - i * 0.14})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  oval(ctx, x, y, 46, 46, `${col}44`);
  oval(ctx, x, y, 33, 33, dark, 3.4);
  oval(ctx, x, y - 2, 29, 28, col);
  oval(ctx, x - 10, y - 17, 11, 5, 'rgba(255,255,255,0.6)', 0, INK, -0.5);
  // reflet qui s'efface : la flèche se voit bien pendant la première moitié du trajet
  ctx.globalAlpha *= w.fades && !held ? clamp((d - 0.75) / 0.4, 0, 1) : 1;
  ctx.translate(x, y);
  if (w.kind === 'trap') {
    for (const sd of [-1, 1]) { oval(ctx, sd * 10, -12, 8, 8, '#a5e673', 2.4); oval(ctx, sd * 10, -12, 3.4, 4, '#2b1810'); }
    shape(ctx, 'M-14,4Q0,17 14,4', null, 3.4);
  } else if (w.kind === 'star') {
    ctx.rotate(s.time * 1.6);
    shape(ctx, STAR, '#fff', 3.4);
  } else {
    ctx.rotate(TURN[w.kind]);
    shape(ctx, ARROW, '#fff', 3.8);
  }
  ctx.restore();
  if (w.fades && !held && !w.done && d < 0.95) {
    ctx.save();
    ctx.globalAlpha = clamp((0.95 - d) * 3, 0, 0.92);
    oval(ctx, x, y, 31, 31, '#f4ecff', 3.4);
    ctx.font = '800 32px Andika, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7b5aa8';
    ctx.fillText('?', x, y + 1);
    ctx.restore();
  }
}

function drawToad(ctx: Ctx, x: number, y: number, k: number, time: number, sing: boolean, ouch: boolean) {
  ctx.save();
  ctx.translate(x, y);
  oval(ctx, 0, 8, 62 * k, 13 * k, '#4f9a5a', 3);
  oval(ctx, -8, 6, 40 * k, 7 * k, '#6cb870');
  ctx.scale(k, k * (1 + Math.sin(time * 8) * 0.03));
  if (ouch) ctx.rotate(Math.sin(time * 40) * 0.06);
  for (const sd of [-1, 1]) oval(ctx, sd * 30, -6, 16, 11, '#6bb441', 3);
  shape(ctx, 'M-38,-22C-40,-52 -22,-62 0,-62C22,-62 40,-52 38,-22C36,-2 22,4 0,4C-22,4 -36,-2 -38,-22Z', '#86c94f', 3);
  oval(ctx, 0, -14, 25, 15 + (sing ? 5 : 0), '#e8f3b4');
  for (const sd of [-1, 1]) {
    oval(ctx, sd * 19, -62, 13, 13, '#86c94f', 3);
    oval(ctx, sd * 19, -62, 8.4, 8.8, '#fff', 2);
    if (ouch) shape(ctx, sd < 0 ? 'M-24,-66L-14,-58M-14,-66L-24,-58' : 'M24,-66L14,-58M14,-66L24,-58', null, 2.8);
    else oval(ctx, sd * 19 - 2, -61, 4, 5, '#2b1810');
    oval(ctx, sd * 29, -36, 5, 3, 'rgba(255,120,120,0.6)');
  }
  if (sing) oval(ctx, 0, -34, 13, 9, '#a03a48', 3); else shape(ctx, 'M-20,-38Q0,-24 20,-38', null, 3.2);
  // nœud papillon et baguette de chef d'orchestre
  shape(ctx, 'M0,-8L-14,-16V0ZM0,-8L14,-16V0Z', '#e8455f', 2.6);
  const a = Math.sin(time * 5) * 0.5;
  tube(ctx, 6, '#86c94f', () => { ctx.moveTo(-34, -20); ctx.lineTo(-54, -36 + a * 14); });
  tube(ctx, 2.6, '#fff6df', () => { ctx.moveTo(-54, -36 + a * 14); ctx.lineTo(-70, -66 + a * 34); }, 3);
  ctx.restore();
}

/** Places de la troupe, du fond vers l'avant. */
const CREW = [[418, 372, 0.66], [548, 366, 0.62], [482, 352, 0.56], [358, 350, 0.54], [596, 344, 0.5], [178, 356, 0.52], [440, 332, 0.44], [528, 328, 0.42]] as const;
const ORDER = CREW.map((_, i) => i).sort((a, b) => CREW[a][1] - CREW[b][1]);

function draw(ctx: Ctx, rt: Rt) {
  const s = rt.state;
  const lv = clamp(rt.level, 1, 6);
  const p = SKIES[lv - 1];
  const t = s.time;
  const pulse = 1 - (s.beat - Math.floor(s.beat));
  const grand = lv === 6 && Boolean(rt.goal) && rt.goal! - (rt.count ?? 0) <= 8;
  ctx.drawImage(scene(lv), 0, 0, 720, 640);
  // oiseaux au loin
  ctx.strokeStyle = p.hill[1];
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const x = ((t * 14 + i * 34 + (i % 2) * 20) % 900) - 80, y = 150 + (i % 3) * 13, f = Math.sin(t * 6 + i) * 4;
    ctx.beginPath(); ctx.moveTo(x - 9, y - f); ctx.quadraticCurveTo(x - 4, y - 3, x, y); ctx.quadraticCurveTo(x + 4, y - 3, x + 9, y - f); ctx.stroke();
  }
  if (grand) {
    for (let i = 0; i < 3; i++) {
      const c = t * 0.8 + i / 3, k = c % 1, n = Math.floor(c) * 3 + i;
      ctx.fillStyle = ['#ffe07a', '#ff9fc4', '#9fe3ff'][n % 3];
      ctx.globalAlpha = 1 - k;
      for (let j = 0; j < 14; j++) { const a = (j / 14) * TAU; ctx.beginPath(); ctx.arc(190 + hash(n) * 350 + Math.cos(a) * k * 62, 70 + hash(n + 9) * 80 + Math.sin(a) * k * 62 + k * k * 20, 3.4 * (1 - k) + 1, 0, TAU); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  // chemin de lumière du soleil, et rides de l'eau
  ctx.fillStyle = `rgba(${p.glow},0.55)`;
  for (let i = 0; i < 17; i++) {
    const y = HORIZON + 8 + i * i * 1.05, w = (16 + i * 5) * (0.6 + 0.4 * Math.sin(t * 2.2 + i * 1.9));
    ctx.beginPath(); ctx.ellipse(SUN_X + Math.sin(t * 1.3 + i * 2.3) * (3 + i), y, Math.max(3, w), 1.6 + i * 0.16, 0, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const y = HORIZON + 26 + i * 21, x = (hash(i) * 800 + t * (6 + i)) % 800 - 40, w = 18 + i * 2;
    ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - 4, x + w, y); ctx.stroke();
  }
  reeds(ctx, 160, 372, 5, t, '#7d8a4c', 3);
  reeds(ctx, 640, 380, 7, t, '#7d8a4c', 20);

  // ----- la troupe : une place de plus à mesure que l'on réussit -----
  const dancing = s.pose !== 'idle' && s.pose !== 'oops';
  const crew = 1 + ((rt.count ?? 0) / Math.max(1, rt.goal && rt.goal < 999 ? rt.goal : 20)) * 8;
  for (const i of ORDER) {
    const here = clamp(crew - i, 0, 1);
    if (here <= 0) continue;
    const [x, y, k] = CREW[i];
    ctx.globalAlpha = Math.min(1, here * 3);
    // chacun suit avec un petit retard, comme une ola
    const pose = dancing && s.poseT < 0.6 - (i % 4) * 0.05 ? s.pose : 'idle';
    extra(ctx, x + (1 - here) * 90, y, k, pose === 'left' ? -1 : 1, pose, PINK, Math.sin((s.beat + i * 0.12) * Math.PI) * 1.4, pose === 'star' ? s.spin : 0);
  }
  ctx.globalAlpha = 1;
  if (s.baby !== null) {
    const pose = s.babyT > 0 ? 'up' : dancing ? s.pose : 'idle';
    extra(ctx, 340, 424 - Math.sin(clamp(s.babyT / 0.9, 0, 1) * Math.PI) * 24, 0.42, pose === 'left' ? -1 : 1, pose, GREY, Math.sin(s.beat * Math.PI) * 2);
    drawCompanionTag(ctx, 342, 438, s.baby <= 0 ? 'Bébé veille' : 'Bébé', '#e6f4ff');
  }
  if (s.boss) drawToad(ctx, s.boss.x, s.boss.y, 0.95, t, s.boss.sing > 0 || pulse > 0.6, s.boss.t > 0);
  else if (s.bye > 0) drawToad(ctx, 506, 400 - Math.abs(Math.sin(s.bye * 6)) * 26, 0.95, t, true, false);

  // ----- le couloir des vagues et le cercle -----
  const lane = ctx.createLinearGradient(X - 60, 0, FROM + 30, 0);
  lane.addColorStop(0, 'rgba(255,255,255,0)');
  lane.addColorStop(0.16, 'rgba(255,255,255,0.34)');
  lane.addColorStop(0.8, 'rgba(255,255,255,0.22)');
  lane.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = lane;
  ctx.beginPath(); ctx.roundRect(X - 60, LANE - 31, FROM - X + 90, 62, 31); ctx.fill();
  const next = s.waves.find((w) => !w.done);
  const ready = Boolean(s.held) || (next !== undefined && Math.abs(due(rt, next)) <= at(WINDOW, lv));

  // ----- le danseur -----
  oval(ctx, X, FEET + 2, 46, 9, 'rgba(90,30,80,0.25)');
  for (let i = 0; i < 2; i++) { const k = (s.beat / 2 + i / 2) % 1; oval(ctx, X, FEET + 2, 30 + k * 44, 6 + k * 9, null, 2.4, `rgba(255,255,255,${0.55 * (1 - k)})`); }
  ctx.save();
  ctx.translate(X, FEET);
  const turn = s.spin > 0 ? Math.cos((1 - s.spin) * TAU * 2) : 1;
  ctx.scale(1.5 * s.face * (Math.abs(turn) < 0.12 ? 0.12 : turn), 1.5);
  ctx.rotate(s.rig.lean);
  if (s.spin > 0) ctx.translate(0, -Math.sin(s.spin * Math.PI) * 16);
  drawFlamant(ctx, s.rig, { mood: s.pose === 'oops' ? 'oops' : dancing ? 'happy' : 'open', time: t, bob: s.pose === 'idle' ? pulse * 2.6 : 0 });
  ctx.restore();

  oval(ctx, X, LANE, 43, 43, ready ? 'rgba(255,250,190,0.6)' : 'rgba(255,255,255,0.22)', 7, 'rgba(74,31,54,0.55)');
  oval(ctx, X, LANE, 43 + pulse * 3, 43 + pulse * 3, null, 4, ready ? '#fff27a' : '#ffffff');
  for (const w of [...s.waves].reverse()) drawWave(ctx, rt, w);

  // plumes : combien de vagues on peut encore rater avant de perdre une vie
  for (let i = 0; i < MISSES; i++) {
    ctx.save();
    ctx.translate(X - 26 + i * 26, LANE + 60);
    ctx.rotate(-0.5);
    ctx.globalAlpha = i < MISSES - s.misses ? 1 : 0.35;
    shape(ctx, 'M-11,0C-6,-8 6,-8 12,0C6,7 -6,7 -11,0ZM-16,0H6', i < MISSES - s.misses ? '#ff8fb4' : '#cbbfd0', 2);
    ctx.restore();
  }
  reeds(ctx, 128, 640, 8, t, '#4f5f3f', 50);
  reeds(ctx, 604, 650, 9, t, '#4f5f3f', 80);
  // lucioles du soir
  if (p.night > 0.3) for (let i = 0; i < 14; i++) oval(ctx, (hash(i) * 720 + Math.sin(t * 0.7 + i) * 26), 290 + hash(i + 30) * 300 + Math.cos(t * 0.9 + i * 2) * 14, 3, 3, `rgba(255,246,150,${(0.4 + 0.4 * Math.sin(t * 3 + i * 1.7)) * p.night})`);
  drawParticles(ctx, s.particles);
  if (s.judge) {
    ctx.save();
    ctx.globalAlpha = clamp(s.judge.t * 3, 0, 1);
    ctx.font = '800 23px Andika, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = INK;
    const y = LANE + 58 - Math.min(1, (0.8 - s.judge.t) * 6) * 6;
    ctx.strokeText(s.judge.text, X + 58, y);
    ctx.fillStyle = s.judge.color;
    ctx.fillText(s.judge.text, X + 58, y);
    ctx.restore();
  }
  drawFloatingPopups(ctx, s.popups);
  if (s.boss) drawBossHealthBar(ctx, 'Crapaud Maestro', s.boss.hp, s.boss.maxHp, '#7fcf4f');
}

const engine: ArcadeGameEngine<FlamantState> = {
  id: 'flamant',
  controlScheme: 'dpad-action',
  actionLabel: 'Tourner',
  stickLabel: 'Danser',
  backdropColors: ['#ff9f97', '#8455a3'],
  instructions: 'Quand la vague touche le cercle, pousse le joystick dans le sens de sa flèche. Étoile : appuie sur Tourner.',
  createInitial: () => ({
    state: {
      time: 0, beat: 0, nextBar: 4, bars: 0, waves: [], held: null, slip: 0, last: null, combo: 0, misses: 0,
      pose: 'idle', poseT: 0, rig: { ...POSES.idle }, face: 1, spin: 0, judge: null, baby: null, babyT: 0,
      boss: null, bossDone: false, bye: 0, popups: [], particles: [],
    },
    score: 0, lives: 5, maxLives: 5, level: 1, count: 0, status: 'playing', statusText: '',
    banner: null, metrics: [{ label: 'À la suite', value: '0' }],
  }),
  step,
  draw,
};

export const flamant: AnimalGame = {
  meta: {
    id: 'flamant',
    animalName: 'Flamant rose',
    title: 'Le Ballet du Lagon',
    genre: 'Danse au coucher du soleil',
    category: 'rythme',
    tagline: 'Danse sur les vagues de lumière : à chaque flèche son pas, et la troupe grandit.',
    controlsHint: 'Flèches Danser · Espace Tourner',
    accentColor: '#ff9dbb',
    cardBg: '#3d1f3a',
    badgeText: 'Danse',
  },
  engine,
  levels: {
    hints: [
      'Dans le cercle ? Pousse à gauche ou à droite !',
      'Haut et bas aussi ! Un bébé flamant rattrape un raté.',
      'Une étoile ? Appuie sur « Tourner » pour la pirouette.',
      'Longue vague : tiens la direction. Le Crapaud arrive !',
      'Les flèches s’effacent : retiens-les bien.',
      'Le grand ballet : tout à la fois, avec le Crapaud.',
    ],
    goal: counted('💃', 22, 3),
  },
  framing: { area: [150, 150, 570, 562] },
  stars: { oneStar: 500, twoStars: 1200, threeStars: 2000 },
  // nappe très lente : l'air de la danse est joué par le moteur, au temps près
  music: {
    tempoMs: 1400,
    melody: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    harmony: [392, 0, 329.63, 0, 261.63, 0, 392, 0, 329.63, 0, 392, 0, 261.63, 0, 329.63, 0],
    bass: [130.81, 0, 0, 0, 196, 0, 0, 0, 130.81, 0, 0, 0, 196, 0, 0, 0],
    wave: 'sine',
  },
  cry: [
    { f: 460, to: 400, dur: 0.11, gain: 0.08, type: 'sawtooth' },
    { f: 500, to: 420, dur: 0.11, at: 0.16, gain: 0.08, type: 'sawtooth' },
    { f: 440, to: 360, dur: 0.2, at: 0.32, gain: 0.07, type: 'sawtooth' },
  ],
  icon: (
    <g transform="translate(-42.4 6)" strokeLinejoin="round" strokeLinecap="round" stroke="#4a2c1a" strokeWidth="2">
      <path d="M54.2,10.4C50.4,9 47.8,6 47.6,2.6C50.6,3.4 52.6,4.6 54,6.2C54,3.4 55,1 57,-.8C59.2,2 60,5.6 59.4,8.8Z" fill="#f26d97" />
      <path d="M46.8,19.2C46.8,11.4 52.6,6.8 60,6.8C67.4,6.8 72.8,11.6 72.8,18.8C72.8,26.2 67.2,30.6 60,30.6C52.4,30.6 46.8,26.4 46.8,19.2Z" fill="#ff9dbb" />
      <path d="M69.8,23.4C73.4,24.2 77,25.2 79,28C80,29.6 80.2,31.4 79.8,32.6C75,32.6 70.4,29.4 69.8,23.4Z" fill="#3a2c33" />
      <path d="M69.4,15.6C74.6,12.8 82,14.4 85,19.8C87.6,24.6 87.2,31 83.8,35C82.6,31.2 80.6,28.4 77.2,26.6C74.2,25.2 71,25 68.6,23.4C67.6,20.6 67.8,17.4 69.4,15.6Z" fill="#ffe9dc" />
      <path d="M86.4,24.4C87,28.2 86.2,32.2 83.8,35C82.6,31.2 80.6,28.4 77.2,26.6C79.4,23.6 83.2,22.6 86.4,24.4Z" fill="#3a2c33" stroke="none" />
      <g fill="#2b1810" stroke="none">
        <ellipse cx="53.8" cy="18.4" rx="2.9" ry="3.6" />
        <ellipse cx="63.4" cy="18" rx="2.6" ry="3.3" />
      </g>
      <g fill="#fff" stroke="none">
        <circle cx="52.9" cy="17" r="1.2" />
        <circle cx="62.5" cy="16.7" r="1.1" />
      </g>
    </g>
  ),
};
