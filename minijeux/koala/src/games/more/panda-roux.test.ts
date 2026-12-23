import test from 'node:test';
import assert from 'node:assert/strict';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, AudioFxBridge } from '../types';
import { pandaRoux, REACH, type RedPandaState } from './panda-roux';

const { engine } = pandaRoux;
const fx = new Proxy({}, { get: () => () => {} }) as AudioFxBridge;
const NONE: ArcadeInput = {
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
};

/** Un enfant simulé : il décide toutes les `slow` secondes, et ne fait rien une part `clumsy` du temps. */
function play(level: number, slow: number, clumsy: number, brain: (s: RedPandaState) => Partial<ArcadeInput>) {
  const rt = startLevel(engine, level);
  let input = NONE;
  let wait = 0;
  let t = 0;
  for (; t < 300 && rt.status === 'playing' && !levelDone(engine, rt, level); t += 1 / 60) {
    if ((wait -= 1 / 60) <= 0) {
      wait = slow;
      input = { ...NONE, ...(Math.random() < clumsy ? {} : brain(rt.state)) };
    }
    engine.step(rt, input, 1 / 60, fx);
  }
  return { won: rt.status === 'playing' && levelDone(engine, rt, level), t, lives: rt.lives };
}

function brain(s: RedPandaState): Partial<ArcadeInput> {
  const steer = (x: number, glide = false): Partial<ArcadeInput> => ({ left: x < s.x - 12, right: x > s.x + 12, action: glide });
  if (s.boss?.mode === 'tired' && s.y < s.boss.y - 20) return steer(s.boss.x, s.vy > 0);
  // en montant : la lanterne la plus proche ; ensuite, la plus haute place encore sous lui
  const top = s.vy < 0 ? s.wy - (s.vy * s.vy) / 1520 : s.wy;
  const lamp = s.vy < -150 ? s.lamps.find((l) => !l.lit && l.wy > top - 60 && l.wy < s.wy - 30 && Math.abs(l.x - s.x) < 150) : undefined;
  if (lamp) return steer(lamp.x);
  const spot = s.plats.filter((p) => !p.broken && p.wy > top + 12 && p.wy - s.cam < 590).sort((a, b) => a.wy - b.wy || Math.abs(a.x - s.x) - Math.abs(b.x - s.x))
    .find((p) => Math.abs(p.x - s.x) < 90 + (p.wy - top) * 2.2);
  return spot ? steer(spot.x, s.vy > 0 && Math.abs(spot.x - s.x) > 60) : {};
}

test('panda roux : les 6 niveaux se gagnent, et ne rien faire ne gagne pas', () => {
  const N = 40;
  for (let level = 1; level <= 6; level++) {
    const run = (slow: number, clumsy: number) => {
      const runs = Array.from({ length: N }, () => play(level, slow, clumsy, brain));
      const won = runs.filter((r) => r.won);
      const mean = (f: (r: (typeof runs)[0]) => number) => won.reduce((a, r) => a + f(r), 0) / Math.max(1, won.length);
      return { rate: won.length / N, t: mean((r) => r.t), lives: mean((r) => r.lives) };
    };
    const good = run(0.08, 0);
    const child = run(0.3, 0.25);
    console.log(`niveau ${level} : agile ${Math.round(good.rate * 100)} % en ${good.t.toFixed(0)} s (${good.lives.toFixed(1)} vies) ; maladroit ${Math.round(child.rate * 100)} % en ${child.t.toFixed(0)} s (${child.lives.toFixed(1)} vies)`);
    assert.ok(good.rate >= 0.9, `niveau ${level} : gagnable`);
    assert.ok(child.t < 125, `niveau ${level} : durée`);
    assert.ok(child.rate >= (level === 1 ? 0.95 : 0.25), `niveau ${level} : à la portée d'un enfant`);
    assert.equal(play(level, 1, 0, () => ({})).won, false, `niveau ${level} : ne rien faire ne gagne pas`);
  }
});

test('panda roux : chaque rangée est à portée d’un rebond, et une chute ramène sur une place sûre', () => {
  for (let level = 1; level <= 6; level++) {
    const rt = startLevel(engine, level);
    const rows = (rt.state as RedPandaState).plats.map((p) => p.wy).sort((a, b) => b - a);
    for (let i = 1; i < rows.length; i++) assert.ok(rows[i - 1] - rows[i] < REACH - 40, `niveau ${level}`);
    rt.state.wy = rt.state.cam + 700;
    engine.step(rt, NONE, 1 / 60, fx);
    assert.equal(rt.lives, 4);
    for (let i = 0; i < 180; i++) engine.step(rt, NONE, 1 / 60, fx);
    assert.equal(rt.lives, 4, `niveau ${level} : il rebondit de nouveau`);
  }
});

test('panda roux : « Planer » ralentit la chute', () => {
  const fall = (action: boolean) => {
    const rt = startLevel(engine, 1);
    rt.state.plats = [];
    for (let i = 0; i < 25; i++) engine.step(rt, { ...NONE, action }, 1 / 60, fx);
    return rt.state.vy;
  };
  assert.ok(fall(true) < fall(false) / 2);
});
