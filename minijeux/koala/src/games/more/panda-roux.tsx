// Les Lanternes du Temple : le panda roux rebondit tout seul de toit en toit, dans la nuit, et allume les lanternes.
import {
  drawBossHealthBar, drawFloatingPopups, drawParticles, spawnParticles, stepFloatingPopups, stepParticles,
  type AnimParticle, type FloatingPopup,
} from '../bonusVisuals';
import { drawCompanionTag, drawCrowMonsterSprite, drawFireflyCompanionSprite } from '../levelElements';
import type { ArcadeGameEngine } from '../types';
import { counted, type AnimalGame, type ArcadeInput, type ArcadeRuntime, type AudioFxBridge } from './kit';
import { INK, hash, limb, oval, shape, vertical } from './panda';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ---------- règles ----------
const LEFT = 130;
const RIGHT = 590;
const GRAVITY = 760;
const BOUNCE = 560;
const DRUM = 830;
/** Hauteur d'un rebond simple : les rangées sont toujours plus serrées que cela. */
export const REACH = (BOUNCE * BOUNCE) / (2 * GRAVITY);
const SPEED = 275;
const GLIDE = 95;
/** L'écran monte avec lui dès qu'il dépasse cette ligne ; sous FALL, il est tombé. */
const RISE_LINE = 330;
const FALL = 610;

type Kind = 'roof' | 'branch' | 'cloud' | 'old' | 'drum';
/** wy = hauteur dans la montagne (plus petit = plus haut) ; à l'écran : wy - cam. */
export interface Platform { x: number; wy: number; w: number; kind: Kind; home: number; phase: number; broken: number; hit: number }
interface Lamp { x: number; wy: number; lit: number }
interface Boss { x: number; y: number; hp: number; maxHp: number; mode: 'roam' | 'inhale' | 'blow' | 'tired'; t: number; dir: number }
export interface RedPandaState {
  time: number; x: number; y: number; wy: number; cam: number; vx: number; vy: number; dir: number;
  glide: boolean; squash: number; invuln: number; safe: Platform; base: number;
  plats: Platform[]; lamps: Lamp[]; nextRow: number; lastX: number; rows: number;
  fly: { x: number; wy: number; t: number; goal: Lamp | null } | null;
  crow: { x: number; y: number; dir: number; warn: number } | null; crowT: number;
  boss: Boss | null; bossDone: boolean; wind: number; light: number;
  popups: FloatingPopup[]; particles: AnimParticle[];
}
type Rt = ArcadeRuntime<RedPandaState>;

const plat = (x: number, wy: number, w: number, kind: Kind): Platform => ({ x, wy, w, kind, home: x, phase: Math.random() * TAU, broken: 0, hit: 0 });

function build(s: RedPandaState, level: number) {
  while (s.nextRow > s.cam - 120) {
    s.rows += 1;
    const wy = s.nextRow;
    const step = 70 + Math.random() * (60 + Math.min(level, 4) * 14);
    let x = s.lastX + (Math.random() < 0.5 ? -step : step);
    if (x < LEFT + 60 || x > RIGHT - 60) x = clamp(2 * s.lastX - x, LEFT + 60, RIGHT - 60);
    const w = 150 - Math.min(level, 4) * 7;
    let kind: Kind = s.rows % 3 === 2 ? 'branch' : 'roof';
    if (level >= 2 && s.rows % 7 === 4) kind = 'drum';
    else if (level >= 3 && s.rows % 4 === 1) kind = 'cloud';
    else if (level >= 3 && s.rows % 4 === 3) kind = 'old';
    s.plats.push(plat(x, wy, kind === 'drum' ? 96 : w, kind));
    // une deuxième place par rangée, souvent au début, plus rare ensuite
    if (Math.random() < 0.85 - level * 0.12) {
      const other = x < 360 ? x + 190 + Math.random() * 60 : x - 190 - Math.random() * 60;
      if (other > LEFT + 40 && other < RIGHT - 40) s.plats.push(plat(other, wy + 14, w * 0.85, 'branch'));
    }
    // assez basse pour être touchée en rebondissant, jamais collée au bord
    s.lamps.push({ x: clamp(x + (Math.random() - 0.5) * (40 + level * 26), LEFT + 24, RIGHT - 24), wy: wy - 92 - Math.random() * 26, lit: 0 });
    s.lastX = x;
    s.nextRow -= 102 + Math.min(level, 4) * 5;
  }
  s.plats = s.plats.filter((p) => p.wy - s.cam < 760 && p.broken < 0.5);
  s.lamps = s.lamps.filter((l) => l.wy - s.cam < 700);
}

const CHIME = [{ f: 1046.5, dur: 0.22, gain: 0.07 }, { f: 1568, dur: 0.4, at: 0.06, gain: 0.05 }];
const TAIKO = [{ f: 130, to: 62, dur: 0.32, gain: 0.2 }, { f: 420, dur: 0.05, gain: 0.08, noise: true }, { f: 392, to: 784, dur: 0.24, at: 0.06, gain: 0.06, type: 'triangle' as const }];
const TILES = [{ f: 1500, dur: 0.05, gain: 0.1, noise: true }, { f: 900, dur: 0.07, at: 0.08, gain: 0.09, noise: true }, { f: 600, dur: 0.1, at: 0.18, gain: 0.07, noise: true }];
const PUFF = [{ f: 300, dur: 0.7, gain: 0.09, noise: true }, { f: 520, dur: 1, at: 0.4, gain: 0.07, noise: true }];
const INHALE = [{ f: 240, to: 620, dur: 0.8, gain: 0.05, type: 'triangle' as const }];

function light(rt: Rt, l: Lamp, fx: AudioFxBridge) {
  const s = rt.state;
  l.lit = 0.01;
  rt.count = (rt.count ?? 0) + 1;
  rt.score += 40;
  spawnParticles(s.particles, l.x, l.wy - s.cam, 9, { color: '#ffd76a', speed: 80 });
  s.popups.push({ x: l.x, y: l.wy - s.cam - 30, text: 'Allumée !', color: '#fde68a', life: 0.8 });
  fx.play(CHIME);
}

/** Perd une vie ; vrai s'il en reste. */
function hurt(rt: Rt, fx: AudioFxBridge, why: string): boolean {
  rt.lives -= 1;
  rt.state.invuln = 1.8;
  rt.banner = why;
  fx.hit();
  if (rt.lives > 0) return true;
  rt.status = 'gameover';
  rt.statusText = 'Le panda roux va faire une petite sieste. On recommence ?';
  return false;
}

function stepBoss(rt: Rt, b: Boss, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  b.t -= dt;
  const tired = b.mode === 'tired';
  const [tx, ty] = tired ? [b.dir, 470] : [360 + Math.sin(s.time * 0.9) * 150, 175];
  b.x += (tx - b.x) * Math.min(1, dt * 1.8);
  b.y += (ty - b.y) * Math.min(1, dt * 1.8);
  if (b.t > 0) return;
  if (b.mode === 'roam') {
    b.mode = 'inhale';
    b.t = 1.2;
    b.dir = b.x > s.x ? -1 : 1;
    rt.banner = b.dir > 0 ? 'Il gonfle ses joues : ça va souffler à droite !' : 'Il gonfle ses joues : ça va souffler à gauche !';
    fx.play(INHALE);
  } else if (b.mode === 'inhale') {
    b.mode = 'blow';
    b.t = 2;
    fx.play(PUFF);
  } else if (b.mode === 'blow') {
    b.mode = 'tired';
    b.t = 6;
    // il se pose sous le panda : son côté reste libre s'il préfère un toit
    b.dir = clamp(s.x, LEFT + 80, RIGHT - 80);
    rt.banner = 'Il n’a plus de souffle : rebondis sur sa tête !';
  } else {
    b.mode = 'roam';
    b.t = 1.4;
  }
}

function step(rt: Rt, input: ArcadeInput, dt: number, fx: AudioFxBridge) {
  const s = rt.state;
  const lv = rt.level;
  s.time += dt;
  s.invuln = Math.max(0, s.invuln - dt);
  s.squash = Math.max(0, s.squash - dt * 4);
  stepFloatingPopups(s.popups, dt);
  stepParticles(s.particles, dt);
  if (rt.goal && Number.isFinite(rt.goal)) s.light += (Math.min(1, (rt.count ?? 0) / rt.goal) - s.light) * Math.min(1, dt * 2);

  // ----- commandes -----
  let side = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let glide = input.action;
  if (input.pointerDown && input.pointerX !== null && input.pointerY !== null) {
    // doigt posé : il va vers lui, et plane si le doigt est au-dessus de sa tête
    if (!side) side = clamp((input.pointerX - s.x) / 40, -1, 1);
    glide ||= input.pointerY < s.y - 70;
  }
  const blow = s.boss?.mode === 'blow' ? s.boss.dir * 125 : 0;
  s.wind += (blow - s.wind) * Math.min(1, dt * 3);
  s.vx += (side * SPEED - s.vx) * Math.min(1, dt * 8);
  if (Math.abs(s.vx) > 30) s.dir = Math.sign(s.vx);
  s.x = clamp(s.x + (s.vx + s.wind) * dt, LEFT, RIGHT);

  // ----- vol et rebonds -----
  const was = s.wy;
  s.vy += GRAVITY * dt;
  s.glide = glide && s.vy > 0;
  if (s.glide) s.vy = Math.min(s.vy, GLIDE);
  s.wy += s.vy * dt;

  for (const p of s.plats) {
    if (p.kind === 'cloud') p.x = p.home + Math.sin(s.time * (0.7 + lv * 0.06) + p.phase) * 62;
    p.hit = Math.max(0, p.hit - dt * 3);
    if (p.broken) { p.broken += dt; continue; }
    if (s.vy > 0 && was <= p.wy + 2 && s.wy >= p.wy && Math.abs(s.x - p.x) < p.w / 2 + 14) {
      s.wy = p.wy;
      s.vy = p.kind === 'drum' ? -DRUM : -BOUNCE;
      s.squash = 1;
      p.hit = 1;
      if (p.kind === 'old') {
        p.broken = 0.01;
        spawnParticles(s.particles, p.x, p.wy - s.cam, 10, { color: '#9aa4b8', kind: 'dust', size: 6 });
        fx.play(TILES);
      } else {
        s.safe = p;
        if (p.kind === 'drum') { fx.play(TAIKO); rt.score += 10; }
        else fx.jump();
      }
      spawnParticles(s.particles, s.x, p.wy - s.cam, 4, { color: '#e2e8f0', kind: 'dust', size: 3.5, speed: 50 });
      break;
    }
  }
  s.cam = Math.min(s.cam, s.wy - RISE_LINE);
  s.y = s.wy - s.cam;
  build(s, lv);

  // ----- lanternes -----
  for (const l of s.lamps) {
    if (l.lit) l.lit = Math.min(1, l.lit + dt * 3);
    else if (Math.abs(l.x - s.x) < 40 && Math.abs(l.wy - (s.wy - 32)) < 46) light(rt, l, fx);
  }

  // ----- luciole : elle allume une lanterne oubliée (à partir du niveau 2) -----
  if (lv >= 2) {
    s.fly ??= { x: s.x, wy: s.wy - 80, t: 5, goal: null };
    const f = s.fly;
    if (f.goal?.lit) f.goal = null;
    if ((f.t -= dt) <= 0 && !f.goal) f.goal = s.lamps.find((l) => !l.lit && l.wy > s.wy - 20 && l.wy - s.cam < 520) ?? null;
    const tx = f.goal ? f.goal.x : s.x - s.dir * 52;
    const ty = f.goal ? f.goal.wy : s.wy - 74 + Math.sin(s.time * 3) * 8;
    const d = Math.hypot(tx - f.x, ty - f.wy);
    const go = Math.min(d, (f.goal ? 300 : 420) * dt);
    if (d > 0.5) { f.x += ((tx - f.x) / d) * go; f.wy += ((ty - f.wy) / d) * go; }
    if (f.goal && d < 12) { light(rt, f.goal, fx); f.goal = null; f.t = 7; }
  }

  // ----- corbeau (niveaux 5 et 6) : il s'annonce au bord, on peut rebondir dessus -----
  if (s.crow) {
    const c = s.crow;
    c.warn -= dt;
    if (c.warn <= 0) {
      c.x += c.dir * 165 * dt;
      const dx = Math.abs(c.x - s.x);
      const dy = c.y - s.y;
      if (dx < 40 && s.vy > 0 && dy > -4 && dy < 26) {
        s.vy = -BOUNCE;
        s.squash = 1;
        rt.score += 60;
        s.popups.push({ x: c.x, y: c.y - 30, text: 'Hop, sur le corbeau !', color: '#c7d2fe', life: 1 });
        spawnParticles(s.particles, c.x, c.y, 8, { color: '#475569', kind: 'feather' });
        fx.bonus();
        s.crow = null;
      } else if (dx < 32 && dy > -62 && dy <= -4 && s.invuln <= 0) {
        hurt(rt, fx, 'Oups, le corbeau ! Passe dessous, ou rebondis dessus.');
      }
      if (s.crow && (c.x < 40 || c.x > 680)) s.crow = null;
    }
  } else if (lv >= 5 && !s.boss && (s.crowT -= dt) <= 0) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    s.crow = { x: dir > 0 ? 60 : 660, y: 250 + Math.random() * 130, dir, warn: 1.2 };
    s.crowT = 7;
    fx.play([{ f: 520, to: 380, dur: 0.14, gain: 0.07, type: 'sawtooth' }, { f: 500, to: 360, dur: 0.16, at: 0.2, gain: 0.07, type: 'sawtooth' }]);
  }

  // ----- le Nuage Grognon (niveaux 4 et 6), à mi-chemin -----
  if (!s.boss && !s.bossDone && (lv === 4 || lv === 6) && rt.goal && (rt.count ?? 0) >= rt.goal / 2) {
    s.boss = { x: 360, y: -80, hp: 3, maxHp: 3, mode: 'roam', t: 2.2, dir: 1 };
    s.crow = null;
    rt.banner = 'Le Nuage Grognon veut souffler les lanternes !';
    fx.roar();
  }
  if (s.boss) {
    const b = s.boss;
    stepBoss(rt, b, dt, fx);
    if (b.mode === 'tired' && s.vy > 0 && Math.abs(b.x - s.x) < 72 && s.y > b.y - 44 && s.y < b.y + 6) {
      b.hp -= 1;
      b.mode = 'roam';
      b.t = 1.6;
      s.vy = -BOUNCE * 1.12;
      s.squash = 1;
      rt.score += 100;
      s.popups.push({ x: b.x, y: b.y - 60, text: 'Boïng !', color: '#fbcfe8', life: 1 });
      spawnParticles(s.particles, b.x, b.y - 20, 14, { color: '#e0e7ff', kind: 'dust', size: 7 });
      fx.play([{ f: 220, to: 660, dur: 0.22, gain: 0.12, type: 'triangle' }]);
      if (b.hp <= 0) {
        s.boss = null;
        s.bossDone = true;
        rt.score += 300;
        rt.banner = 'Le nuage retrouve le sourire et s’envole !';
        fx.bonus();
      }
    }
  }

  // ----- tombé : retour tout doux au-dessus de la dernière place sûre -----
  if (s.y > FALL && hurt(rt, fx, 'Hop, on remonte ! Garde « Planer » appuyé pour viser.')) {
    const ok = (p: Platform) => !p.broken && p.kind !== 'cloud' && p.kind !== 'old' && p.wy - s.cam < 540 && p.wy - s.cam > 250;
    let back = ok(s.safe) ? s.safe : s.plats.find(ok);
    if (!back) s.plats.push((back = plat(360, s.cam + 480, 170, 'roof')));
    s.x = back.x;
    s.wy = back.wy - 120;
    s.vx = s.vy = 0;
    s.y = s.wy - s.cam;
    spawnParticles(s.particles, s.x, s.y, 12, { color: '#fef3c7' });
  }

  rt.metrics = [{ label: 'Hauteur', value: `${Math.max(0, Math.round((s.base - s.wy) / 40))} m` }];
}

// ---------- décor ----------
const NIGHTS = [
  ['#1c2350', '#4a3f7d', '#b0688a'], ['#142048', '#37427f', '#7a6fae'], ['#1a1d45', '#50407c', '#c77a7d'],
  ['#131b3b', '#2f4272', '#5f7fa8'], ['#241a45', '#5c3a76', '#d08a72'], ['#0f1533', '#2f2f66', '#7d5a9a'],
];

function pagoda(ctx: Ctx, x: number, y: number, k: number, wall: string, roof: string, glow: number, seed: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  for (let f = 0; f < 4; f++) {
    const w = 78 - f * 13;
    const top = -52 - f * 46;
    ctx.fillStyle = wall;
    ctx.fillRect(-w * 0.62, top, w * 1.24, 54);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(-w * 1.15, top + 4);
    ctx.quadraticCurveTo(-w * 0.75, top - 2, -w * 0.5, top - 18);
    ctx.lineTo(w * 0.5, top - 18);
    ctx.quadraticCurveTo(w * 0.75, top - 2, w * 1.15, top + 4);
    ctx.quadraticCurveTo(0, top + 14, -w * 1.15, top + 4);
    ctx.fill();
    for (let i = -1; i <= 1; i++) {
      // les fenêtres s'allument une à une avec les lanternes
      const on = glow > hash(seed + f * 7 + i) * 0.95;
      ctx.fillStyle = on ? 'rgba(255,205,105,0.95)' : 'rgba(10,14,38,0.4)';
      ctx.fillRect(i * w * 0.38 - 5, top + 18, 10, 16);
    }
  }
  ctx.fillStyle = roof;
  ctx.fillRect(-2.5, -236, 5, 34);
  ctx.restore();
}

function drawNight(ctx: Ctx, s: RedPandaState, level: number) {
  const rise = s.base - RISE_LINE - s.cam;
  const [top, mid, low] = NIGHTS[clamp(level, 1, 6) - 1];
  ctx.fillStyle = vertical(ctx, 0, 640, [top, mid, low]);
  ctx.fillRect(0, 0, 720, 640);
  for (let i = 0; i < 60; i++) {
    const y = (hash(i + 7) * 640 + rise * 0.03) % 640;
    ctx.globalAlpha = (0.35 + 0.6 * Math.abs(Math.sin(s.time * (0.6 + hash(i)) + i))) * (1 - y / 760);
    ctx.fillStyle = '#fff';
    ctx.fillRect(hash(i) * 720, y, 2 + hash(i + 30) * 1.6, 2 + hash(i + 30) * 1.6);
  }
  ctx.globalAlpha = 1;
  // lune
  const moon = ctx.createRadialGradient(480, 170, 30, 480, 170, 210);
  moon.addColorStop(0, 'rgba(255,246,214,0.55)');
  moon.addColorStop(1, 'rgba(255,246,214,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(270, 0, 450, 380);
  oval(ctx, 480, 170, 56, 56, '#fff4d2');
  for (const [x, y, r] of [[462, 152, 11], [500, 180, 15], [474, 196, 7]]) oval(ctx, x, y, r, r * 0.9, '#f3e2b4');
  // montagnes et temples, de plus en plus près ; ils se répètent en montant
  for (const [depth, c] of [[0.06, 'rgba(58,56,112,0.75)'], [0.12, 'rgba(40,40,88,0.85)']] as const) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, 640);
    const base = 380 + depth * 900 + Math.min(150, rise * depth);
    for (let x = 0; x <= 720; x += 30) ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.0085 + depth * 30)) * 120 - Math.sin(x * 0.05) * 7);
    ctx.lineTo(720, 640);
    ctx.fill();
  }
  for (const [depth, k, wall, roof] of [[0.2, 0.75, '#3b3768', '#262550'], [0.38, 1.15, '#4a3a63', '#2b2349']] as const) {
    const span = 620;
    for (let i = -1; i < 3; i++) {
      const row = i - Math.floor((rise * depth) / span);
      const y = 640 + ((rise * depth) % span) - (i + 0.4) * span + depth * 200;
      if (y < -20 || y > 1000) continue;
      const x = depth < 0.3 ? 150 + hash(row + 3) * 420 : hash(row) < 0.5 ? 90 : 630;
      const halo = ctx.createRadialGradient(x, y - 100 * k, 10, x, y - 100 * k, 190 * k);
      halo.addColorStop(0, `rgba(255,190,90,${0.34 * s.light})`);
      halo.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x - 200 * k, y - 300 * k, 400 * k, 400 * k);
      pagoda(ctx, x, y, k, wall, roof, s.light, row * 31 + depth * 100);
      // le temple repose sur une nappe de brume
      const hill = vertical(ctx, y - 14, y + 150, ['rgba(150,140,205,0.5)', 'rgba(150,140,205,0)']);
      oval(ctx, x, y + 70, 210 * k, 84, hill);
    }
  }
  // brume
  for (let i = 0; i < 4; i++) {
    const x = ((hash(i) * 1000 + s.time * (8 + i * 3) + s.wind * i) % 1100) - 190;
    const y = 120 + i * 150;
    ctx.save();
    ctx.scale(1, 0.2);
    const g = ctx.createRadialGradient(x, y * 5, 10, x, y * 5, 240);
    g.addColorStop(0, 'rgba(205,205,255,0.2)');
    g.addColorStop(1, 'rgba(205,205,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 240, y * 5 - 240, 480, 480);
    ctx.restore();
  }
  // la nuit se réchauffe à chaque lanterne
  ctx.fillStyle = `rgba(255,170,80,${0.13 * s.light})`;
  ctx.fillRect(0, 0, 720, 640);
}

function drawPlatform(ctx: Ctx, s: RedPandaState, p: Platform) {
  const y = p.wy - s.cam;
  if (y < -60 || y > 700) return;
  const w = p.w / 2 + 8;
  ctx.save();
  ctx.translate(p.x, y + Math.sin(p.hit * Math.PI) * 6);
  if (p.broken) {
    ctx.globalAlpha = Math.max(0, 1 - p.broken * 2);
    ctx.translate(0, p.broken * 90);
    ctx.rotate(p.broken * 0.5);
  }
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  if (p.kind === 'cloud') {
    oval(ctx, 0, 12, w, 12, '#aebbe6', 2.6);
    for (const [x, r] of [[-0.52, 15], [0.5, 16], [0, 21]]) oval(ctx, x * w, 9, r * 1.35, r * 0.72, '#dfe6ff', 2.6);
    oval(ctx, 0, 11, w * 0.86, 8.5, '#dfe6ff');
    ctx.strokeStyle = '#93a3da';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const x of [-0.45, 0.12]) { ctx.moveTo(x * w + 15, 13); ctx.arc(x * w + 6, 11, 8, 0.2, Math.PI * 1.6); }
    ctx.stroke();
  } else if (p.kind === 'drum') {
    const h = 34;
    ctx.fillStyle = vertical(ctx, 0, h, ['#e0483e', '#9c2430']);
    ctx.beginPath();
    ctx.moveTo(-w * 0.86, 4); ctx.quadraticCurveTo(-w * 1.06, h / 2, -w * 0.82, h); ctx.lineTo(w * 0.82, h); ctx.quadraticCurveTo(w * 1.06, h / 2, w * 0.86, 4);
    ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    for (let i = -3; i <= 3; i++) oval(ctx, i * w * 0.25, 11, 2.6, 2.6, '#f6c344', 1);
    oval(ctx, 0, 3, w * 0.9, 7.5, '#f7e3b8', 3);
    oval(ctx, 0, 3, w * 0.42, 3.4, '#e9c98d');
    // flèche dorée : il lance très haut
    ctx.fillStyle = '#f6c344';
    const up = Math.sin(s.time * 6) * 2;
    ctx.beginPath(); ctx.moveTo(0, 15 + up); ctx.lineTo(9, 25 + up); ctx.lineTo(-9, 25 + up); ctx.closePath(); ctx.fill();
  } else if (p.kind === 'branch') {
    ctx.fillStyle = '#7a5236';
    ctx.beginPath();
    ctx.moveTo(-w, 7); ctx.quadraticCurveTo(-w * 0.2, 0, w, 3); ctx.quadraticCurveTo(w * 0.2, 17, -w, 14);
    ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.6; ctx.stroke();
    // bouquets d'aiguilles de pin et fleurs de cerisier
    for (const [i, x] of [-0.72, -0.1, 0.62].entries()) {
      const pink = (Math.round(p.phase * 10) + i) % 3 === 0;
      const [a, b] = pink ? ['#f7a8c4', '#ffd3e2'] : ['#3f8f6b', '#6cbd8b'];
      const puffs = [[-15, 10, 11], [15, 10, 11], [0, 5, 13]];
      for (const [dx, dy, r] of puffs) oval(ctx, x * w + dx, dy, r + 2.4, r * 0.8 + 2.4, INK);
      for (const [dx, dy, r] of puffs) oval(ctx, x * w + dx, dy, r, r * 0.8, a);
      for (const [dx, dy, r] of puffs) oval(ctx, x * w + dx - 2, dy - 3, r * 0.55, r * 0.35, b);
    }
  } else {
    const old = p.kind === 'old';
    const [a, b, c] = old ? ['#97a0b3', '#6a7287', '#c3cad6'] : ['#e0604a', '#a5333a', '#f6c344'];
    // poutre et avant-toit, puis tuiles aux coins relevés
    ctx.fillStyle = old ? '#5b5566' : '#7a4630';
    ctx.beginPath(); ctx.roundRect(-w * 0.62, 14, w * 1.24, 15, 3); ctx.fill(); ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = vertical(ctx, 0, 22, [a, b]);
    ctx.beginPath();
    ctx.moveTo(-w - 9, 7); ctx.quadraticCurveTo(-w * 0.86, 13, -w * 0.72, 0); ctx.lineTo(w * 0.72, 0);
    ctx.quadraticCurveTo(w * 0.86, 13, w + 9, 7); ctx.quadraticCurveTo(w * 0.9, 24, w * 0.66, 21); ctx.lineTo(-w * 0.66, 21);
    ctx.quadraticCurveTo(-w * 0.9, 24, -w - 9, 7);
    ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = old ? '#565d70' : '#7f2230';
    ctx.beginPath();
    for (let x = -w * 0.6; x <= w * 0.62; x += w * 0.2) { ctx.moveTo(x, 4); ctx.lineTo(x * 1.08, 19); }
    ctx.stroke();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.roundRect(-w * 0.76, -3, w * 1.52, 7, 3.5); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    if (old) { ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(-6, 7); ctx.lineTo(-12, 13); ctx.lineTo(-3, 21); ctx.moveTo(24, 0); ctx.lineTo(19, 9); ctx.lineTo(27, 19); ctx.stroke(); }
  }
  ctx.restore();
}

function drawLamp(ctx: Ctx, s: RedPandaState, l: Lamp) {
  const y = l.wy - s.cam;
  if (y < -60 || y > 690) return;
  ctx.save();
  ctx.translate(l.x, y);
  if (l.lit) {
    const r = l.lit * (74 + Math.sin(s.time * 5 + l.x) * 4);
    const g = ctx.createRadialGradient(0, 0, 6, 0, 0, Math.max(8, r));
    g.addColorStop(0, 'rgba(255,214,110,0.75)');
    g.addColorStop(1, 'rgba(255,170,70,0)');
    oval(ctx, 0, 0, r, r, g);
  } else {
    // éteinte : un halo pâle dit qu'elle attend
    oval(ctx, 0, 0, 27 + Math.sin(s.time * 4 + l.x) * 2.5, 30, 'rgba(214,224,255,0.22)');
  }
  ctx.rotate(Math.sin(s.time * 1.8 + l.x) * 0.09 + s.wind * 0.003);
  ctx.strokeStyle = l.lit ? '#ffe3a0' : '#a8a5c8';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(0, -20); ctx.stroke();
  const paper = l.lit ? vertical(ctx, -18, 18, ['#ff8f3d', '#ffe27a', '#ff8f3d']) : vertical(ctx, -18, 18, ['#7d5f80', '#a5839a', '#6b4f73']);
  oval(ctx, 0, 0, 20, 18, paper, 2.6);
  ctx.strokeStyle = l.lit ? '#e0652a' : '#5d4567';
  ctx.lineWidth = 1.6;
  for (const rx of [6.5, 13.5]) { ctx.beginPath(); ctx.ellipse(0, 0, rx, 17, 0, 0, TAU); ctx.stroke(); }
  for (const yy of [-20, 15]) { ctx.beginPath(); ctx.roundRect(-9, yy, 18, 5.5, 2); ctx.fillStyle = l.lit ? '#d9433c' : '#4d3f63'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke(); }
  ctx.strokeStyle = l.lit ? '#ffcf5c' : '#8580a5';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); for (const x of [-4, 0, 4]) { ctx.moveTo(x, 22); ctx.lineTo(x * 1.2, 32); } ctx.stroke();
  ctx.restore();
}

// ---------- le panda roux (courbes du compagnon ; pattes au sol en 0, 0) ----------
const BODY = 'M29.4,49.6C33,45 42,44.2 49.6,44.6C56.6,45 62.6,47 64,52.4C65.2,58 62.4,62.6 56.4,63.8C49,65 37,65 31.6,63.8C25.8,62.4 25.4,54 29.4,49.6Z';
const BELLY = 'M29.6,62.8C36,59.4 47,58.8 54.4,57C59.4,55.6 62.4,52.6 62.6,49.6C64.6,52 65,56 63.6,59C62.4,61.8 60,63.2 56.4,63.8C49,65 36,65 29.6,62.8Z';
const HEAD = 'M45.6,33.6C45,23.6 53,17 64,17C75,17 82.8,23.4 82.4,33C82,42.2 74.6,46.6 64.2,46.6C53.6,46.6 46.2,42.6 45.6,33.6Z';
const MASK = 'M46,36C47.6,33.6 51.4,33.6 54,36.4C56,38.6 57.4,38 59.4,36C61.4,34 64,33 67.2,33C70.4,33 72.2,34.4 73.6,36.2C75,37.8 76,37.8 77.4,36C79,34 81,33.4 82.2,34.4C81.4,42.6 74.2,46.6 64.2,46.6C54,46.6 46.8,43.2 46,36Z';
const EARS = [
  ['M48.6,29C44.6,22.6 43.4,14.8 45.8,11.6C50.4,10.4 56.8,14.2 60.2,19.8Z', 'M50.4,25.4C47.8,21 47,16.6 48.2,14.6C51.2,14.4 54.8,17 57,20.2Z'],
  ['M69.2,19.4C72.2,13.6 78,9.8 82.4,10.8C84.8,14 83.8,21.6 80,27.8Z', 'M72.2,19.8C74.2,16.4 77.6,13.8 80.4,13.8C81.6,15.8 81,20.2 78.6,24.4Z'],
];
const RED = '#d9682f', DARK = '#5a2c1e', CREAM = '#fff3e2', RING = '#f4b06a';

function ringedTail(ctx: Ctx, p: number[], w: number) {
  ctx.save();
  ctx.lineCap = 'round';
  const line = (lw: number, c: string) => {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]);
    ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke();
  };
  line(w + 4.6, INK);
  line(w, RED);
  ctx.lineCap = 'butt';
  ctx.setLineDash([3.6, 5]);
  line(w, RING);
  ctx.setLineDash([]);
  oval(ctx, p[6], p[7], w / 2, w / 2, '#6b3320');
  ctx.restore();
}

function drawRedPanda(ctx: Ctx, s: RedPandaState) {
  const rising = s.vy < 0;
  const q = s.squash;
  const flap = Math.sin(s.time * 16) * 2;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(s.dir * 1.08 * (1 + q * 0.14), 1.08 * (1 - q * 0.16));
  ctx.translate(0, -28);
  ctx.rotate(clamp(s.vy / 2600, -0.2, 0.14));
  ctx.translate(-50, -45);
  // la queue : parachute au-dessus de lui quand il plane, traîne sinon
  if (s.glide) {
    ringedTail(ctx, [32, 56, 8, 48, 4 + flap, 8, 34, -2 + flap], 17);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const x of [14, 50, 86]) { ctx.moveTo(x, 78 + flap); ctx.lineTo(x, 92 + flap); }
    ctx.stroke();
  } else {
    const drop = clamp(s.vy / 40, -12, 12);
    ringedTail(ctx, [31, 57, 20, 60, 8, 56 - drop * 0.6, 7, 40 - drop * 2.4], 13);
  }
  // pattes : tendues en montant, écartées en planant, prêtes à se poser en descendant
  const legs = s.glide ? [[33, -8, 5], [39, -5, 8], [55, 5, 8], [60, 9, 5]] : rising ? [[32, -7, 8], [37, -6, 10], [56, 7, 3], [60, 9, 1]] : [[33, -2, 9], [38, 0, 10], [54, 2, 10], [59, 4, 9]];
  for (const [x, dx, dy] of legs) limb(ctx, [x, 59, x + dx, 61 + dy], 6, x === legs[0][0] || x === legs[3][0] ? '#45211a' : DARK);
  shape(ctx, BODY, RED, 2.4);
  shape(ctx, BELLY, DARK);
  shape(ctx, BODY, null, 2.4);
  for (const [out, inn] of EARS) { shape(ctx, out, CREAM, 2.4); shape(ctx, inn, '#6b3320'); }
  shape(ctx, HEAD, RED);
  shape(ctx, MASK, CREAM);
  oval(ctx, 55, 23.8, 3.5, 2.2, CREAM, 0, -0.42);
  oval(ctx, 73, 23.2, 3, 2, CREAM, 0, 0.42);
  shape(ctx, 'M56.4,36C56.4,39.6 57.6,42 59.4,43.8M75.4,35.6C75.6,38.6 75,41 74,42.8', null, 2.6, '#c05a2a');
  shape(ctx, HEAD, null, 2.4);
  oval(ctx, 51.4, 38.8, 2.8, 1.7, '#ffb0a8');
  oval(ctx, 78.4, 38.2, 2.2, 1.4, '#ffb0a8');
  const ouch = s.invuln > 1.1;
  const blink = s.time % 3.1 < 0.12;
  for (const [x, r] of [[56.8, 3.1], [73, 2.8]]) {
    if (ouch) shape(ctx, x < 60 ? 'M54.4,29.4L59.2,33.6M59.2,29.4L54.4,33.6' : 'M70.8,29L75.2,33M75.2,29L70.8,33', null, 1.8);
    else if (blink || s.glide) shape(ctx, x < 60 ? 'M53.8,32.4Q56.8,27.6 59.8,32.4' : 'M70.2,32Q73,27.4 75.8,32', null, 1.8);
    else { oval(ctx, x, 31.2, r, r * 1.25, '#2b1810'); oval(ctx, x - 0.9, 29.8, 1.2, 1.2, '#fff'); oval(ctx, x + 1, 32.6, 0.6, 0.6, '#fff'); }
  }
  oval(ctx, 66.9, 36.4, 3, 2.1, '#2e1d14');
  if (rising && !ouch) { oval(ctx, 66.9, 41, 2.6, 2.6, '#8c3b30', 1.3); oval(ctx, 66.9, 42.2, 1.4, 1, '#ff8fa3'); }
  else shape(ctx, 'M64,39.6Q65.5,41.8 66.9,39.8Q68.4,41.8 69.8,39.6', null, 1.6);
  ctx.restore();
}

function drawGrumpyCloud(ctx: Ctx, b: Boss, time: number) {
  const tired = b.mode === 'tired';
  const puff = b.mode === 'inhale' ? 1 + (1.2 - b.t) * 0.16 : b.mode === 'blow' ? 1.02 + Math.sin(time * 30) * 0.02 : 1 + Math.sin(time * 2.4) * 0.03;
  const side = b.mode === 'inhale' || b.mode === 'blow' ? b.dir : 1;
  ctx.save();
  ctx.translate(b.x, b.y);
  if (b.mode === 'blow') {
    ctx.strokeStyle = 'rgba(235,242,255,0.8)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const x = side * (80 + ((time * 420 + i * 57) % 240));
      const y = 16 + (i - 2) * 24;
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x + side * 24, y - 9, x + side * 48, y);
    }
    ctx.stroke();
  }
  ctx.scale(side * puff, puff * (tired ? 0.92 : 1));
  const [a, c] = tired ? ['#c9d2f0', '#eef2ff'] : ['#7f8bbd', '#aab6e2'];
  const lobes = [[-50, 6, 27], [48, 6, 27], [-27, -19, 28], [24, -21, 30], [0, 10, 40]];
  for (const [x, y, r] of lobes) oval(ctx, x, y, r + 3, r * 0.86 + 3, INK);
  for (const [x, y, r] of lobes) oval(ctx, x, y, r, r * 0.86, a);
  for (const [x, y, r] of lobes) oval(ctx, x - 4, y - 6, r * 0.76, r * 0.58, c);
  oval(ctx, -32, 12, 8, 5, '#ffb0c0');
  oval(ctx, 36, 12, 8, 5, '#ffb0c0');
  if (tired) {
    shape(ctx, 'M-22,-4L-10,4M-10,-4L-22,4M14,-4L26,4M26,-4L14,4', null, 3.4);
    oval(ctx, 2, 18, 6, 5, '#8c3b30', 2);
  } else {
    for (const x of [-15, 19]) { oval(ctx, x, 0, 7, 8.4, '#fff', 2); oval(ctx, x + 2, 1.5, 3.8, 5, '#2b1810'); }
    shape(ctx, 'M-26,-14L-7,-7M30,-14L11,-7', null, 4);
    if (b.mode === 'roam') shape(ctx, 'M-7,20Q2,12 11,20', null, 3.4);
    else oval(ctx, b.mode === 'inhale' ? 3 : 22, 17, b.mode === 'inhale' ? 5 : 9, b.mode === 'inhale' ? 5 : 8, '#6d4b72', 2.4);
  }
  ctx.restore();
  if (tired) drawCompanionTag(ctx, b.x, b.y - 56, 'Rebondis dessus !', '#fbcfe8');
}

function draw(ctx: Ctx, rt: Rt) {
  const s = rt.state;
  drawNight(ctx, s, rt.level);
  // cordes de fanions entre les bords, pour tenir le regard au centre
  for (const x of [LEFT - 34, RIGHT + 34]) {
    ctx.fillStyle = x < 360 ? vertical(ctx, 0, 640, ['#5b2f3d', '#7d3b41']) : vertical(ctx, 0, 640, ['#6a3440', '#4d2838']);
    ctx.fillRect(x - 11, 0, 22, 640);
    ctx.fillStyle = 'rgba(255,220,150,0.16)';
    ctx.fillRect(x - 7, 0, 5, 640);
    for (let y = -((s.cam % 160) + 160) % 160; y < 640; y += 160) {
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(x - 13, y, 26, 7);
    }
  }
  for (const p of s.plats) drawPlatform(ctx, s, p);
  for (const l of s.lamps) drawLamp(ctx, s, l);
  if (s.boss) drawGrumpyCloud(ctx, s.boss, s.time);
  if (s.crow) {
    const c = s.crow;
    if (c.warn > 0) {
      const k = 1 + Math.sin(s.time * 14) * 0.12;
      ctx.save();
      // au bord de ce que l'on voit : la caméra suit le panda
      ctx.translate(clamp(c.dir > 0 ? s.x - 175 : s.x + 175, LEFT + 10, RIGHT - 10), c.y - 20);
      ctx.scale(k * c.dir, k);
      shape(ctx, 'M-20,-20L22,0L-20,20Q-12,0 -20,-20Z', '#ffcf3f', 3);
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.roundRect(-9, -9, 5, 12, 2); ctx.fill();
      oval(ctx, -6.5, 8, 2.8, 2.8, INK);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(c.x, c.y - 4);
      ctx.scale(1.7, 1.7);
      // liseré de lune : un corbeau noir se perdrait dans la nuit
      ctx.shadowColor = '#e6ecff';
      ctx.shadowBlur = 14;
      oval(ctx, 0, 0, 14, 9, 'rgba(230,236,255,0.9)');
      drawCrowMonsterSprite(ctx, 0, 0, c.dir, s.time);
      ctx.restore();
    }
  }
  if (s.fly) {
    drawFireflyCompanionSprite(ctx, s.fly.x, s.fly.wy - s.cam, s.time);
  }
  if (s.invuln <= 0 || Math.floor(s.time * 10) % 2 === 0) drawRedPanda(ctx, s);
  // pétales de cerisier
  for (let i = 0; i < 16; i++) {
    const y = (((hash(i + 20) * 700 + s.time * (24 + hash(i) * 26) - s.cam * 0.7) % 700) + 700) % 700 - 30;
    const x = (((hash(i + 60) * 760 + Math.sin(s.time * 0.8 + i) * 30 + s.time * 12 + s.wind * 1.4) % 760) + 760) % 760 - 20;
    oval(ctx, x, y, 5, 2.8, i % 3 ? 'rgba(255,190,214,0.85)' : 'rgba(255,226,236,0.85)', 0, s.time * (1 + hash(i)) + i);
  }
  drawParticles(ctx, s.particles);
  drawFloatingPopups(ctx, s.popups);
  if (s.boss) drawBossHealthBar(ctx, 'Nuage Grognon', s.boss.hp, s.boss.maxHp, '#a5b4fc');
}

const engine: ArcadeGameEngine<RedPandaState> = {
  id: 'panda-roux',
  controlScheme: 'lr-action',
  actionLabel: 'Planer',
  backdropColors: ['#1c2350', '#7d4f7f'],
  instructions: 'Il rebondit tout seul : va à gauche ou à droite, garde « Planer » appuyé pour descendre doucement.',
  createInitial: () => {
    const ground = 500;
    const start = plat(360, ground, 300, 'roof');
    const s: RedPandaState = {
      time: 0, x: 360, y: ground - 60, wy: ground - 60, cam: 0, vx: 0, vy: 0, dir: 1,
      glide: false, squash: 0, invuln: 0, safe: start, base: ground,
      plats: [start], lamps: [], nextRow: ground - 105, lastX: 360, rows: 0,
      fly: null, crow: null, crowT: 5, boss: null, bossDone: false, wind: 0, light: 0,
      popups: [], particles: [],
    };
    return {
      state: s, score: 0, lives: 5, maxLives: 5, level: 1, count: 0, status: 'playing', statusText: '',
      banner: null, metrics: [{ label: 'Hauteur', value: '0 m' }],
    };
  },
  step,
  draw,
};

export const pandaRoux: AnimalGame = {
  meta: {
    id: 'panda-roux',
    animalName: 'Panda roux',
    title: 'Les Lanternes du Temple',
    genre: 'Rebonds dans la nuit',
    category: 'action',
    tagline: 'Rebondis de toit en toit, plane avec ta grosse queue et rallume les lanternes du temple.',
    controlsHint: '← → Se diriger · Espace Planer',
    accentColor: '#fb923c',
    cardBg: '#2a1d3a',
    badgeText: 'Rebonds',
  },
  engine,
  levels: {
    hints: [
      'Rebondis de toit en toit et touche les lanternes.',
      'Le tambour te lance très haut ! Une luciole t’aide.',
      'Des nuages voyagent, et les tuiles grises se cassent.',
      'Le Nuage Grognon souffle : rebondis sur sa tête !',
      'Un corbeau passe : évite-le, ou rebondis dessus.',
      'La plus haute tour : le corbeau et le Nuage Grognon.',
    ],
    goal: counted('🏮', 24, 5),
  },
  framing: { area: [84, 0, 636, 640], see: [440, 430], focus: (x, y) => [x, y * 0.3 + 260] },
  stars: { oneStar: 400, twoStars: 1000, threeStars: 1700 },
  music: {
    tempoMs: 330,
    melody: [587.33, 0, 698.46, 783.99, 0, 880, 783.99, 0, 698.46, 587.33, 0, 523.25, 587.33, 0, 440, 0],
    harmony: [293.66, 440, 0, 440, 293.66, 0, 440, 0, 261.63, 392, 0, 392, 293.66, 0, 440, 0],
    bass: [146.83, 0, 0, 0, 146.83, 0, 0, 0, 130.81, 0, 0, 0, 146.83, 0, 110, 0],
    wave: 'triangle',
  },
  cry: [
    { f: 880, to: 1180, dur: 0.09, gain: 0.07 },
    { f: 980, to: 1320, dur: 0.09, at: 0.12, gain: 0.07 },
    { f: 1180, to: 820, dur: 0.16, at: 0.24, gain: 0.06 },
  ],
  icon: (
    <g transform="translate(-40.6 -5.4)" strokeLinejoin="round">
      {EARS.map(([out, inn]) => (
        <g key={out}>
          <path d={out} fill={CREAM} stroke={INK} strokeWidth="2" />
          <path d={inn} fill="#6b3320" />
        </g>
      ))}
      <path d={HEAD} fill={RED} />
      <path d={MASK} fill={CREAM} />
      <ellipse cx="55" cy="23.8" rx="3.5" ry="2.2" fill={CREAM} />
      <ellipse cx="73" cy="23.2" rx="3" ry="2" fill={CREAM} />
      <path d={HEAD} fill="none" stroke={INK} strokeWidth="2" />
      <ellipse cx="56.8" cy="31.2" rx="3.1" ry="3.8" fill="#2b1810" />
      <ellipse cx="73" cy="31.2" rx="2.9" ry="3.6" fill="#2b1810" />
      <circle cx="55.9" cy="29.8" r="1.2" fill="#fff" />
      <circle cx="72.1" cy="29.8" r="1.2" fill="#fff" />
      <ellipse cx="66.9" cy="36.4" rx="3" ry="2.1" fill="#2e1d14" />
      <path d="M64,39.6Q65.5,41.8 66.9,39.8Q68.4,41.8 69.8,39.6" fill="none" stroke={INK} strokeWidth="1.6" />
    </g>
  ),
};
