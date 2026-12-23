import assert from 'node:assert/strict';
import test from 'node:test';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, ArcadeRuntime, AudioFxBridge } from '../types';
import { cochonInde, planOf, WAGONS, wagonAt, type BouleState } from './cochon-inde';

const { engine } = cochonInde;
type Rt = ArcadeRuntime<BouleState>;
const fx = new Proxy({}, { get: () => () => {} }) as AudioFxBridge;
const idle = (): ArcadeInput => ({
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
});

/** Où pousser : vers le légume (ou l'aspirateur fatigué), en s'écartant des dangers. */
function steer(rt: Rt): { x: number; y: number; turbo: boolean } {
  const s = rt.state;
  const plan = planOf(rt.level);
  const b = s.boss;
  const hunt = b && (b.phase === 'tired' || b.phase === 'roam') && s.cool <= 0.2;
  const to = hunt ? b : [...s.veg].sort((p, q) => Math.hypot(p.x - s.x, p.y - s.y) - Math.hypot(q.x - s.x, q.y - s.y))[0];
  const d = Math.hypot(to.x - s.x, to.y - s.y) || 1;
  let x = (to.x - s.x) / d;
  let y = (to.y - s.y) / d;
  const away = (px: number, py: number, reach: number, k: number) => {
    const g = Math.hypot(s.x + s.vx * 0.3 - px, s.y + s.vy * 0.3 - py) || 1;
    if (g > reach) return;
    const f = (k * (reach - g)) / reach;
    const [nx, ny] = [(s.x - px) / g, (s.y - py) / g];
    // contourne plutôt que de reculer
    const side = Math.sign(nx * y - ny * x) || 1;
    x += nx * f - ny * f * side * 0.8;
    y += ny * f + nx * f * side * 0.8;
  };
  plan.holes.forEach((h) => away(h.x, h.y, 110, 2.4));
  plan.blocks.forEach((q) => away(q.x + q.w / 2, q.y + q.h / 2, 85, 1.1));
  if (plan.train) for (let i = -1; i < WAGONS; i++) away(wagonAt(plan.train, s.train, i).x, wagonAt(plan.train, s.train, i).y, 95, 2.6);
  if (b && !hunt) away(b.x, b.y, 150, 2.4);
  if (plan.table) {
    const [x0, y0, x1, y1] = plan.area;
    const [px, py] = [s.x + s.vx * 0.35, s.y + s.vy * 0.35];
    if (px < x0 + 22) x = 1;
    if (px > x1 - 22) x = -1;
    if (py < y0 + 22) y = 1;
    if (py > y1 - 22) y = -1;
  }
  return { x, y, turbo: !!hunt && d < 150 };
}

function play(level: number, late: number, slip: number, most = 200) {
  const rt = startLevel(engine, level) as Rt;
  let t = 0;
  let next = 0;
  let hold = idle();
  while (rt.status === 'playing' && t < most && !levelDone(engine, rt, level)) {
    hold.justAction = false;
    if (t >= next) {
      next = t + late;
      hold = idle();
      const v = steer(rt);
      if (Math.random() < slip) [v.x, v.y] = [Math.random() - 0.5, Math.random() - 0.5];
      const m = Math.hypot(v.x, v.y) || 1;
      hold.left = v.x / m < -0.38;
      hold.right = v.x / m > 0.38;
      hold.up = v.y / m < -0.38;
      hold.down = v.y / m > 0.38;
      hold.justAction = v.turbo;
    }
    engine.step(rt, hold, 1 / 60, fx);
    t += 1 / 60;
  }
  return { won: levelDone(engine, rt, level), t, lives: rt.lives };
}

test('cochon d’Inde : un joueur attentif gagne les 6 niveaux, en 25 à 120 s', () => {
  for (let level = 1; level <= 6; level++) {
    const runs = Array.from({ length: 12 }, () => play(level, 0.1, 0.04));
    const won = runs.filter((r) => r.won);
    const mean = won.reduce((m, r) => m + r.t, 0) / won.length;
    const slow = Array.from({ length: 40 }, () => play(level, 0.35, 0.25));
    const ok = slow.filter((r) => r.won);
    const avg = (a: { t: number; lives: number }[], k: 't' | 'lives') => (a.reduce((m, r) => m + r[k], 0) / (a.length || 1)).toFixed(1);
    console.log(`niveau ${level} : attentif ${won.length}/12, ${mean.toFixed(0)} s, ${avg(runs, 'lives')} vies ; maladroit ${ok.length}/40, ${avg(ok, 't')} s, ${avg(slow, 'lives')} vies`);
    assert.ok(won.length >= 9, `niveau ${level} : ${won.length}/12`);
    assert.ok(mean >= 25 && mean <= 120, `niveau ${level} : ${mean} s`);
    if (level === 1) assert.equal(ok.length, 40, 'le niveau 1 se gagne même en se trompant');
  }
});

test('cochon d’Inde : ne rien faire ne gagne pas', () => {
  for (const level of [1, 2, 4, 6]) {
    const rt = startLevel(engine, level) as Rt;
    for (let i = 0; i < 60 * 180 && rt.status === 'playing'; i++) engine.step(rt, idle(), 1 / 60, fx);
    assert.equal(levelDone(engine, rt, level), false);
    assert.ok((rt.count ?? 0) < 3, `${rt.count}`);
  }
});

test('cochon d’Inde : un trou coûte une vie et rend la boule au dernier endroit sûr ; le turbo le survole', () => {
  for (const turbo of [false, true]) {
    const rt = startLevel(engine, 2) as Rt;
    const s = rt.state;
    s.veg = [];
    Object.assign(s, { x: 360, y: 310 });
    for (let i = 0; i < 150; i++) {
      engine.step(rt, { ...idle(), up: true, justAction: turbo && i === 5 }, 1 / 60, fx);
      if (turbo ? i === 5 + 24 : s.fall) break;
    }
    assert.equal(rt.lives, turbo ? 5 : 4);
    if (turbo) continue;
    for (let i = 0; i < 60; i++) engine.step(rt, idle(), 1 / 60, fx);
    assert.equal(s.fall, null);
    assert.ok(Math.hypot(s.x - 360, s.y - 220) > 70, 'loin du trou');
  }
});
