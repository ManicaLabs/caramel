import assert from 'node:assert/strict';
import test from 'node:test';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, AudioFxBridge } from '../types';
import { crocodile, HIPPO_WARN, type CrocState } from './crocodile';

const { engine } = crocodile;
const no = () => {};
export const fx = new Proxy({}, { get: () => no }) as AudioFxBridge;
export const idle = (): ArcadeInput => ({
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
});
const DOCKS = [[180, 104], [540, 536], [540, 104], [180, 536]];
const SPOTS = [[220, 320], [500, 320], [360, 84], [66, 86], [654, 86], [360, 556], [66, 554], [654, 554]];

/** Un joueur : va au plus simple, une décision toutes les `lag` s ; plonge (pas toujours) près d'un danger. */
function play(level: number, lag: number, care: number) {
  const rt = startLevel(engine, level);
  const s = rt.state as CrocState;
  let input = idle();
  let think = 0;
  let t = 0;
  for (; t < 240 && rt.status === 'playing' && !levelDone(engine, rt, level); t += 1 / 60) {
    think -= 1 / 60;
    if (think <= 0) {
      think = lag;
      input = idle();
      const far = (x: number, y: number) => Math.hypot(x - s.x, y - s.y);
      let to = s.riders.length ? DOCKS[s.riders[0].dock] : s.waiting.map((w) => SPOTS[w.spot]).sort((a, b) => far(a[0], a[1]) - far(b[0], b[1]))[0] ?? [360, 400];
      if (s.boss) to = [s.boss.x, s.boss.y];
      // contourner un îlot
      for (const x of [220, 500]) if (far(x, 320) < 90 && Math.abs(to[1] - 320) > 60) to = [s.x + (to[0] - s.x) * 0.3 + (s.x < x ? -60 : 60), to[1]];
      // s'écarter de ce qu'il voit venir
      let [dx, dy] = [to[0] - s.x, to[1] - s.y];
      const len = Math.hypot(dx, dy) || 1;
      [dx, dy] = [dx / len, dy / len];
      const shy = (x: number, y: number, r: number) => {
        const d = far(x, y) || 1;
        if (d < r && Math.random() < care + 0.2) { dx += ((s.x - x) / d) * 1.3; dy += ((s.y - y) / d) * 1.3; }
      };
      s.whirls.forEach((w) => shy(w.x, w.y, 110));
      s.logs.forEach((l) => shy(l.x + 20, l.y, 100));
      s.hippos.forEach((h) => shy(h.x, h.y, 95));
      s.nuts.forEach((n) => shy(n.x, n.y, 65));
      input.left = dx < -0.25; input.right = dx > 0.25;
      input.up = dy < -0.25; input.down = dy > 0.25;
      const risk = s.logs.some((l) => far(l.x, l.y) < 95) || s.whirls.some((w) => far(w.x, w.y) < 75)
        || s.hippos.some((h) => h.t > HIPPO_WARN - 0.6 && far(h.x, h.y) < 90) || s.nuts.some((n) => n.t > 0.6 && far(n.x, n.y) < 50)
        || (s.boss !== null && far(s.boss.x, s.boss.y) < 75);
      input.justAction = risk && Math.random() < care;
    }
    engine.step(rt, input, 1 / 60, fx);
    input.justAction = false;
  }
  return { won: rt.status === 'playing' && levelDone(engine, rt, level), t, lives: rt.lives };
}

test('Croco-Taxi : les 6 niveaux se gagnent, en 25 à 120 s', () => {
  for (let level = 1; level <= 6; level++) {
    const show = (runs: ReturnType<typeof play>[]) => {
      const wins = runs.filter((r) => r.won);
      return { rate: wins.length / runs.length, t: wins.reduce((a, r) => a + r.t, 0) / wins.length, lives: wins.reduce((a, r) => a + r.lives, 0) / wins.length };
    };
    const good = show(Array.from({ length: 30 }, () => play(level, 0.15, 0.9)));
    const clumsy = show(Array.from({ length: 30 }, () => play(level, 0.45, 0.35)));
    console.log(`niveau ${level} : adroit ${JSON.stringify(good)} maladroit ${JSON.stringify(clumsy)}`);
    assert.ok(good.rate >= 0.8, `niveau ${level} : ${good.rate}`);
    assert.ok(good.t >= 25 && good.t <= 120, `niveau ${level} : ${good.t} s`);
    if (level === 1) assert.equal(clumsy.rate, 1, 'le niveau 1 se gagne du premier coup');
  }
});

test('Croco-Taxi : ne rien faire ne gagne pas, et les phrases sont courtes', () => {
  for (let level = 1; level <= 6; level++) {
    const rt = startLevel(engine, level);
    for (let i = 0; i < 60 * 90 && rt.status === 'playing'; i++) engine.step(rt, idle(), 1 / 60, fx);
    assert.equal(levelDone(engine, rt, level), false);
  }
  for (const h of crocodile.levels.hints) assert.ok(h.length <= 60, h);
});

test('Croco-Taxi : plonger protège, et on ne dépose qu’à la bonne couleur', () => {
  const rt = startLevel(engine, 3);
  const s = rt.state as CrocState;
  Object.assign(s, { x: 360, y: 205, waiting: [], logs: [{ x: 360, y: 205, v: 0, hit: false }] });
  engine.step(rt, { ...idle(), justAction: true }, 1 / 60, fx);
  for (let i = 0; i < 60; i++) engine.step(rt, idle(), 1 / 60, fx);
  assert.equal(rt.lives, rt.maxLives);
  for (let i = 0; i < 60; i++) engine.step(rt, idle(), 1 / 60, fx);
  assert.equal(rt.lives, rt.maxLives - 1);
  const drop = (dock: number) => {
    const r = startLevel(engine, 1);
    Object.assign(r.state, { x: 180, y: 150, waiting: [], riders: [{ kind: 'singe', dock, x: 180, y: 140, hop: 0 }] });
    engine.step(r, idle(), 1 / 60, fx);
    return r.count;
  };
  assert.deepEqual([drop(0), drop(1)], [1, 0]);
});
