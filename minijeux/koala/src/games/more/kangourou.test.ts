import test from 'node:test';
import assert from 'node:assert/strict';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, AudioFxBridge } from '../types';
import { kangourou, power, predict, spotX, type KangourouState } from './kangourou';

const { engine } = kangourou;
const fx = new Proxy({}, { get: () => () => {} }) as AudioFxBridge;
const NONE: ArcadeInput = {
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
};
const landing = (s: KangourouState, c: number) => predict(s, 140 + 190 * c, -(400 + 230 * c));

/** Un enfant : il attend un peu, tient le bouton, et lâche quand les pointillés touchent le rocher (avec `late` s de retard). */
function play(level: number, pause: number, late: number, error: number, mode: 'aim' | 'tap' | 'idle' = 'aim') {
  const rt = startLevel(engine, level);
  const s = rt.state;
  let wait = pause;
  let release = 0;
  let held = false;
  let t = 0;
  const why: Record<string, number> = {};
  let lives = rt.lives;
  for (; t < 300 && rt.status === 'playing' && !levelDone(engine, rt, level); t += 1 / 60) {
    const input = { ...NONE };
    if (s.mode === 'stand' && mode !== 'idle') {
      if (!held) {
        // au boomerang : il attend qu'il soit passé, s'il le voit
        if ((wait -= 1 / 60) <= 0 && !(s.boom && Math.random() > error)) { held = true; release = 0; input.justAction = true; input.action = mode === 'aim'; }
      } else if (mode === 'tap') { held = false; wait = pause; }
      else {
        input.action = true;
        const shot = landing(s, power(s.held));
        const good = s.held > 0.2 && shot.spot && shot.spot !== s.on && Math.abs(shot.f.x - spotX(shot.spot, shot.f.t)) < shot.spot.half * 0.6;
        if (good && !release) release = t + late * (0.6 + Math.random() * 0.8) + (Math.random() < error ? 0.18 : 0);
        if ((release && t >= release) || s.held > 6) { input.action = false; held = false; wait = pause * (0.6 + Math.random() * 0.8); }
      }
    }
    engine.step(rt, input, 1 / 60, fx);
    if (rt.lives < lives) { lives = rt.lives; const k = rt.banner!.slice(0, 12); why[k] = (why[k] ?? 0) + 1; }
  }
  return { won: rt.status === 'playing' && levelDone(engine, rt, level), t, lives: rt.lives, why };
}

test('kangourou : les 6 niveaux se gagnent, et ne rien faire ne gagne pas', () => {
  const N = 40;
  for (let level = 1; level <= 6; level++) {
    const run = (pause: number, late: number, error: number, mode: 'aim' | 'tap' = 'aim') => {
      const runs = Array.from({ length: N }, () => play(level, pause, late, error, mode));
      const won = runs.filter((r) => r.won);
      const mean = (f: (r: (typeof runs)[0]) => number) => won.reduce((a, r) => a + f(r), 0) / Math.max(1, won.length);
      const why: Record<string, number> = {};
      for (const r of runs) for (const [k, v] of Object.entries(r.why)) why[k] = (why[k] ?? 0) + v;
      return { rate: won.length / N, t: mean((r) => r.t), lives: mean((r) => r.lives), why };
    };
    const good = run(0.3, 0.02, 0);
    const child = run(1.1, 0.14, 0.25);
    const tap = run(0.8, 0, 0, 'tap');
    const say = (r: typeof good) => `${Math.round(r.rate * 100)} % en ${r.t.toFixed(0)} s (${r.lives.toFixed(1)} vies)`;
    console.log(`niveau ${level} : agile ${say(good)} ; maladroit ${say(child)} ; tapote ${say(tap)}`, process.env.WHY ? JSON.stringify(child.why) : '');
    assert.ok(good.rate >= 0.9, `niveau ${level} : gagnable`);
    assert.ok(good.t > 1 && child.t < 125, `niveau ${level} : durée`);
    assert.ok(child.rate >= (level === 1 ? 0.95 : 0.5), `niveau ${level} : à la portée d'un enfant`);
    if (level >= 3) assert.ok(tap.rate === 0 || tap.t > good.t * 1.2, `niveau ${level} : viser vaut mieux que tapoter`);
    assert.equal(play(level, 1, 0, 0, 'idle').won, false, `niveau ${level} : ne rien faire ne gagne pas`);
  }
});

test('kangourou : une simple tape avance sans tomber, une chute ramène au dernier rocher', () => {
  const rt = startLevel(engine, 1);
  const s = rt.state;
  for (let i = 0; i < 60 * 12; i++) engine.step(rt, { ...NONE, justAction: i % 90 === 0 }, 1 / 60, fx);
  assert.equal(rt.lives, rt.maxLives, 'taper ne fait jamais tomber');
  assert.ok(s.hops >= 5, `il avance (${s.hops} rochers)`);
  const home = s.home;
  Object.assign(s, { mode: 'air', wx: s.wx + 85, y: 560, vx: 0, vy: 300 });
  for (let i = 0; i < 120; i++) engine.step(rt, NONE, 1 / 60, fx);
  assert.equal(rt.lives, rt.maxLives - 1);
  assert.deepEqual([s.mode, s.on], ['stand', home]);
});
