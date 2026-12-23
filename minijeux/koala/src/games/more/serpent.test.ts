import assert from 'node:assert/strict';
import test from 'node:test';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, ArcadeRuntime, AudioFxBridge } from '../types';
import { blocked, serpent, type Cell, type SerpentState } from './serpent';

const { engine } = serpent;
type Rt = ArcadeRuntime<SerpentState>;
const fx = new Proxy({}, { get: () => () => {} }) as AudioFxBridge;
const idle = (): ArcadeInput => ({
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
});
const JUST = { left: 'justLeft', right: 'justRight', up: 'justUp', down: 'justDown' } as const;
type Dir = keyof typeof JUST;
const VEC: Record<Dir, [number, number]> = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

/** Premier pas du plus court chemin vers un fruit (doré d'abord). */
function route(s: SerpentState): Dir | null {
  const goals = s.boss ? s.fruits.filter((f) => f.gold) : s.fruits;
  const h = s.body[0];
  const seen = new Set([h.y * 11 + h.x]);
  const todo: { c: Cell; first: Dir | null }[] = [{ c: h, first: null }];
  let any: Dir | null = null;
  while (todo.length) {
    const { c, first } = todo.shift()!;
    if (first && goals.some((f) => f.x === c.x && f.y === c.y)) return first;
    for (const d of Object.keys(VEC) as Dir[]) {
      const n = { x: c.x + VEC[d][0], y: c.y + VEC[d][1] };
      if (seen.has(n.y * 11 + n.x) || blocked(s, n.x, n.y)) continue;
      seen.add(n.y * 11 + n.x);
      any = first ?? d;
      todo.push({ c: n, first: first ?? d });
    }
  }
  return any;
}

/** late : secondes entre deux décisions ; slip : part de décisions au hasard. */
function play(level: number, late: number, slip: number, most = 240) {
  const rt = startLevel(engine, level) as Rt;
  let t = 0;
  let next = 0;
  while (rt.status === 'playing' && t < most && !levelDone(engine, rt, level)) {
    const input = idle();
    if (t >= next && rt.state.queue.length === 0) {
      next = t + late;
      const dirs = Object.keys(JUST) as Dir[];
      const d = Math.random() < slip ? dirs[Math.floor(Math.random() * 4)] : route(rt.state);
      if (d) input[JUST[d]] = true;
    }
    engine.step(rt, input, 1 / 60, fx);
    t += 1 / 60;
  }
  return { won: levelDone(engine, rt, level), t, lives: rt.lives };
}

test('serpent : un joueur attentif gagne les 6 niveaux, en 25 à 120 s', () => {
  for (let level = 1; level <= 6; level++) {
    const runs = Array.from({ length: 12 }, () => play(level, 0.1, 0));
    const won = runs.filter((r) => r.won);
    const mean = won.reduce((m, r) => m + r.t, 0) / won.length;
    const slow = Array.from({ length: 40 }, () => play(level, 0.4, 0.22));
    const ok = slow.filter((r) => r.won);
    console.log(`niveau ${level} : attentif ${won.length}/12, ${mean.toFixed(0)} s ; maladroit ${ok.length}/40, ${(ok.reduce((m, r) => m + r.t, 0) / (ok.length || 1)).toFixed(0)} s, ${(slow.reduce((m, r) => m + r.lives, 0) / 40).toFixed(1)} vies`);
    assert.ok(won.length >= 9, `niveau ${level} : ${won.length}/12`);
    assert.ok(mean >= 25 && mean <= 120, `niveau ${level} : ${mean} s`);
    if (level === 1) assert.ok(ok.length >= 38, `le niveau 1 se gagne même en se trompant (${ok.length}/40)`);
  }
});

test('serpent : ne rien faire ne gagne pas', () => {
  for (const level of [1, 6]) {
    const rt = startLevel(engine, level) as Rt;
    for (let i = 0; i < 60 * 180 && rt.status === 'playing'; i++) {
      engine.step(rt, idle(), 1 / 60, fx);
      assert.equal(levelDone(engine, rt, level), false);
    }
  }
});

test('serpent : deux virages demandés d’avance sont pris, le demi-tour aussi', () => {
  const run = (keys: Dir[], cells: number) => {
    const rt = startLevel(engine, 1) as Rt;
    rt.state.wait = 0;
    rt.state.body = [5, 4, 3, 2].map((x) => ({ x, y: 5 }));
    rt.state.fruits = [];
    for (const k of keys) engine.step(rt, { ...idle(), [JUST[k]]: true }, 0.0001, fx);
    rt.state.fruits = [];
    while (rt.state.body[0].x === 5 && rt.state.body[0].y === 5) engine.step(rt, idle(), 1 / 60, fx);
    for (let i = 0; i < (cells / 2.5) * 60; i++) engine.step(rt, idle(), 1 / 60, fx);
    return rt.state;
  };
  const a = run(['up', 'left'], 2);
  assert.equal(a.dir, 'left');
  assert.equal(run(['left'], 2).dir, 'left', 'demi-tour en deux virages');
});

test('serpent : un choc coûte une vie, raccourcit, et le serpent repart libre', () => {
  const rt = startLevel(engine, 1) as Rt;
  rt.state.len = 8;
  for (let i = 0; i < 60 * 20 && rt.lives === 5; i++) engine.step(rt, idle(), 1 / 60, fx);
  assert.equal(rt.lives, 4);
  assert.ok(rt.state.len <= 8 && rt.state.wait > 1);
  for (let i = 0; i < 60 * 2; i++) engine.step(rt, idle(), 1 / 60, fx);
  assert.equal(rt.lives, 4);
  assert.equal(rt.state.wait <= 0, true);
});
