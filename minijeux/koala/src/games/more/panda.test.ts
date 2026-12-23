import test from 'node:test';
import assert from 'node:assert/strict';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, AudioFxBridge } from '../types';
import { panda, risky, type PandaState } from './panda';

const { engine } = panda;
const fx = new Proxy({}, { get: () => () => {} }) as AudioFxBridge;
const NONE: ArcadeInput = {
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
};

/** Un enfant simulé : il décide toutes les `slow` secondes, et se trompe parfois. */
function play(level: number, slow: number, clumsy: number, brain: (s: PandaState) => Partial<ArcadeInput>) {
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

/** late : ne voit la pomme de pin que lorsqu'elle tombe, et la tige que lorsqu'elle tremble depuis 1 s. */
const brain = (late: boolean) => (s: PandaState): Partial<ArcadeInput> => {
  if (late) s = { ...s, cones: s.cones.filter((c) => c.y > 60), crack: s.crack && s.crack.t > 1 ? s.crack : null };
  const go = (stem: number, wy: number): Partial<ArcadeInput> => ({
    left: stem < s.stem, right: stem > s.stem, up: stem === s.stem && wy < s.wy - 20, down: stem === s.stem && wy > s.wy + 20,
  });
  if (risky(s, s.stem)) {
    const out = [s.stem - 1, s.stem + 1].find((i) => !risky(s, i));
    if (out !== undefined) return go(out, s.wy);
  }
  if (s.boss?.mode === 'tired' && !risky(s, s.stem + Math.sign(s.boss.stem - s.stem))) return go(s.boss.stem, s.boss.y + s.cam);
  const t = s.tufts.filter((it) => it.wy < s.wy + 120 && !risky(s, it.stem) && !risky(s, s.stem + Math.sign(it.stem - s.stem)) && (!s.boss || it.wy - s.cam > 190))
    .sort((a, b) => Math.abs(a.wy - s.wy) + Math.abs(a.stem - s.stem) * 60 - Math.abs(b.wy - s.wy) - Math.abs(b.stem - s.stem) * 60)[0];
  if (!t) return {};
  return Math.abs(t.wy - s.wy) < 34 && t.stem === s.stem ? { action: true } : go(t.stem, t.wy);
};

test('panda : les 6 niveaux se gagnent, et ne rien faire ne gagne pas', () => {
  const N = 40;
  for (let level = 1; level <= 6; level++) {
    const run = (slow: number, clumsy: number) => {
      const runs = Array.from({ length: N }, () => play(level, slow, clumsy, brain(slow > 0.2)));
      const won = runs.filter((r) => r.won);
      const mean = (f: (r: (typeof runs)[0]) => number) => won.reduce((a, r) => a + f(r), 0) / Math.max(1, won.length);
      return { rate: won.length / N, t: mean((r) => r.t), lives: mean((r) => r.lives) };
    };
    const good = run(0.1, 0);
    const child = run(0.42, 0.25);
    console.log(`niveau ${level} : agile ${Math.round(good.rate * 100)} % en ${good.t.toFixed(0)} s (${good.lives.toFixed(1)} vies) ; maladroit ${Math.round(child.rate * 100)} % en ${child.t.toFixed(0)} s (${child.lives.toFixed(1)} vies)`);
    assert.ok(good.rate >= 0.9, `niveau ${level} : gagnable`);
    assert.ok(good.t > 1 && child.t < 125, `niveau ${level} : durée`);
    assert.ok(child.rate >= (level === 1 ? 1 : 0.25), `niveau ${level} : à la portée d'un enfant`);
    assert.equal(play(level, 1, 0, () => ({})).won, false, `niveau ${level} : ne rien faire ne gagne pas`);
  }
});

test('panda : on croque au doigt, et le vent fait sauter deux tiges', () => {
  const rt = startLevel(engine, 1);
  const s = rt.state;
  s.tufts[0].stem = 3;
  for (let i = 0; i < 240; i++) engine.step(rt, { ...NONE, pointerDown: true, pointerX: 555, pointerY: 300 }, 1 / 60, fx);
  assert.equal(s.stem, 3);
  assert.ok((rt.count ?? 0) >= 1);
  const wind = startLevel(engine, 5);
  wind.state.gust = { dir: 1, t: 2 };
  engine.step(wind, { ...NONE, justRight: true }, 1 / 60, fx);
  assert.equal(wind.state.stem, 3);
});
