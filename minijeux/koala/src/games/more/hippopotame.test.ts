import assert from 'node:assert/strict';
import test from 'node:test';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, AudioFxBridge } from '../types';
import { hippopotame, SNOUT, type HippoState } from './hippopotame';

const { engine } = hippopotame;
const no = () => {};
const fx = new Proxy({}, { get: () => no }) as AudioFxBridge;
const idle = (): ArcadeInput => ({
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
});

/** Un joueur : suit la pastèque la plus basse au joystick, décide toutes les `lag` s, vise à `slip` px près, fait « Hop ! » parfois. */
function play(level: number, lag: number, slip: number, hop: number) {
  const rt = startLevel(engine, level);
  const s = rt.state as HippoState;
  let input = idle();
  let think = 0;
  let t = 0;
  let quiet = 0;
  let longest = 0;
  let count = 0;
  let aim = 0;
  for (; t < 240 && rt.status === 'playing' && !levelDone(engine, rt, level); t += 1 / 60) {
    think -= 1 / 60;
    if (think <= 0) {
      think = lag;
      input = idle();
      if (Math.random() < lag) aim = (Math.random() - 0.5) * 2 * slip;
      const b = [...s.balls].filter((q) => q.vy > 0 || s.balls.length === 1).sort((p, q) => q.y - p.y)[0];
      if (b) {
        input.left = b.x + aim < s.x - 12;
        input.right = b.x + aim > s.x + 12;
        input.justAction = b.vy > 0 && (SNOUT - 15 - b.y) / b.vy < 0.2 && Math.random() < hop;
      } else input.justAction = true;
    }
    engine.step(rt, input, 1 / 60, fx);
    input.justAction = false;
    quiet = (rt.count ?? 0) > count || s.boss || !s.balls.length ? 0 : quiet + 1 / 60;
    count = rt.count ?? 0;
    longest = Math.max(longest, quiet);
  }
  return { won: rt.status === 'playing' && levelDone(engine, rt, level), t, lives: rt.lives, longest };
}

test('Ballon-Mare : les 6 niveaux se gagnent, en 25 à 120 s, sans boucle sans fin', () => {
  for (let level = 1; level <= 6; level++) {
    const show = (runs: ReturnType<typeof play>[]) => {
      const wins = runs.filter((r) => r.won);
      const mean = (f: (r: (typeof wins)[number]) => number) => Math.round((wins.reduce((a, r) => a + f(r), 0) / wins.length) * 10) / 10;
      return { rate: Math.round((wins.length / runs.length) * 100) / 100, t: mean((r) => r.t), lives: mean((r) => r.lives), longest: Math.max(...runs.map((r) => r.longest)) };
    };
    const good = show(Array.from({ length: 40 }, () => play(level, 0.1, 30, 0.5)));
    const clumsy = show(Array.from({ length: 40 }, () => play(level, 0.4, 75, 0.1)));
    console.log(`niveau ${level} : adroit ${JSON.stringify(good)} maladroit ${JSON.stringify(clumsy)}`);
    if (process.env.TOUT) continue;
    assert.ok(good.rate >= 0.8, `niveau ${level} : ${good.rate}`);
    assert.ok(good.t >= 25 && good.t <= 120, `niveau ${level} : ${good.t} s`);
    assert.ok(good.longest < 20, `niveau ${level} : ${good.longest} s sans rien éclater`);
    if (level === 1) assert.ok(clumsy.rate >= 0.9, 'le niveau 1 se gagne du premier coup');
  }
});

test('Ballon-Mare : ne rien faire ne gagne pas, et les phrases sont courtes', () => {
  for (let level = 1; level <= 6; level++) {
    for (let run = 0; run < 3; run++) {
      const rt = startLevel(engine, level);
      for (let i = 0; i < 60 * 240 && rt.status === 'playing' && !levelDone(engine, rt, level); i++) engine.step(rt, idle(), 1 / 60, fx);
      assert.equal(levelDone(engine, rt, level), false, `niveau ${level}`);
    }
  }
  for (const h of hippopotame.levels.hints) assert.ok(h.length <= 60, h);
});

test('Ballon-Mare : « Hop ! » au bon moment donne un tir puissant qui traverse', () => {
  const shoot = (hop: boolean) => {
    const rt = startLevel(engine, 1);
    const s = rt.state as HippoState;
    engine.step(rt, idle(), 1 / 60, fx);
    s.balls = [{ x: s.x, y: SNOUT - 40, vx: 0, vy: 200, spin: 0, power: false, trail: [] }];
    for (let i = 0; i < 75; i++) engine.step(rt, { ...idle(), justAction: hop && i === 0 }, 1 / 60, fx);
    return rt.count ?? 0;
  };
  assert.ok(shoot(true) >= 2, 'plusieurs bulles');
  assert.ok(shoot(false) <= 1);
});
