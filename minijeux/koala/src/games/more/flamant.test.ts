import test from 'node:test';
import assert from 'node:assert/strict';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, ArcadeRuntime, AudioFxBridge } from '../types';
import { due, flamant, windowOf, type FlamantState, type Wave } from './flamant';

const { engine } = flamant;
const fx = new Proxy({}, { get: () => () => {} }) as AudioFxBridge;
const NONE: ArcadeInput = {
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
};
const JUST = { left: 'justLeft', right: 'justRight', up: 'justUp', down: 'justDown' } as const;
type Dir = keyof typeof JUST;
const DIRS = Object.keys(JUST) as Dir[];

/** Un enfant simulé : décalage au hasard (± late s), une vague sur `slips` oubliée ou dansée de travers, piège parfois touché. */
function play(level: number, late: number, slips: number, idle = false) {
  const rt = startLevel<FlamantState>(engine, level);
  const plan = new Map<Wave, { t: number; act: Dir | 'star' | null }>();
  let hold: { dir: Dir; left: number } | null = null;
  let t = 0;
  let minGap = 9;
  for (; t < 300 && rt.status === 'playing' && !levelDone(engine, rt, level); t += 1 / 60) {
    const input: ArcadeInput = { ...NONE };
    const open = rt.state.waves.filter((w) => !w.done);
    open.forEach((w, i) => { if (i) minGap = Math.min(minGap, due(rt, w) - due(rt, open[i - 1])); });
    if (!idle) for (const w of open) {
      if (!plan.has(w)) {
        const slip = Math.random() < slips;
        const act = w.kind === 'trap' ? (slip ? 'left' : null) : !slip ? w.kind : Math.random() < 0.5 || w.kind === 'star' ? null : DIRS[Math.floor(Math.random() * 4)];
        plan.set(w, { t: (Math.random() + Math.random() - 1) * late, act });
      }
      const p = plan.get(w)!;
      if (p.act && due(rt, w) <= p.t) {
        if (p.act === 'star') input.justAction = true;
        else { input[JUST[p.act]] = true; hold = { dir: p.act, left: w.hold ? 1.5 * (Math.random() < slips ? 0.3 : 1) : 0.2 }; }
        p.act = null;
      }
    }
    if (hold) { input[hold.dir] = true; if ((hold.left -= 1 / 60) <= 0) hold = null; }
    engine.step(rt, input, 1 / 60, fx);
  }
  return { won: rt.status === 'playing' && levelDone(engine, rt, level), t, lives: rt.lives, minGap };
}

test('flamant : les 6 niveaux se gagnent, un seul ordre à la fois, et ne rien faire ne gagne pas', () => {
  const N = 40;
  for (let level = 1; level <= 6; level++) {
    const run = (late: number, slips: number) => {
      const runs = Array.from({ length: N }, () => play(level, late, slips));
      const won = runs.filter((r) => r.won);
      const mean = (f: (r: (typeof runs)[0]) => number) => won.reduce((a, r) => a + f(r), 0) / Math.max(1, won.length);
      return { rate: won.length / N, t: mean((r) => r.t), lives: mean((r) => r.lives), gap: Math.min(...runs.map((r) => r.minGap)) };
    };
    const good = run(0.1, 0);
    const child = run(0.4, 0.22);
    console.log(`niveau ${level} : agile ${Math.round(good.rate * 100)} % en ${good.t.toFixed(0)} s (${good.lives.toFixed(1)} vies) ; maladroit ${Math.round(child.rate * 100)} % en ${child.t.toFixed(0)} s (${child.lives.toFixed(1)} vies) ; écart mini ${good.gap.toFixed(2)} s`);
    assert.ok(good.rate >= 0.95 && good.t > 25 && child.t < 125, `niveau ${level} : gagnable, bonne durée`);
    assert.ok(child.rate >= 0.6, `niveau ${level} : à la portée d'un enfant`);
    assert.ok(good.gap > 2 * windowOf(level) && (level > 3 || good.gap > 1.2), `niveau ${level} : jamais deux vagues à danser ensemble`);
    const idle = play(level, 0, 0, true);
    assert.ok(!idle.won && idle.t > 15 && idle.t < 120, `niveau ${level} : ne rien faire ne gagne pas`);
  }
});

test('flamant : un pouce qui part de travers se corrige, le doigt glisse sur le lagon, et trois ratés coûtent une vie', () => {
  const next = (rt: ArcadeRuntime<FlamantState>) => {
    for (let i = 0; i < 1200; i++) {
      const w = rt.state.waves.find((it) => !it.done);
      if (w && due(rt, w) < 0.1) return w;
      engine.step(rt, NONE, 1 / 60, fx);
    }
    throw new Error('aucune vague');
  };
  const rt = startLevel<FlamantState>(engine, 1);
  const w = next(rt);
  const other = w.kind === 'left' ? 'right' : 'left';
  engine.step(rt, { ...NONE, [JUST[other]]: true }, 1 / 60, fx);
  for (let i = 0; i < 6; i++) engine.step(rt, NONE, 1 / 60, fx);
  engine.step(rt, { ...NONE, swipeDir: w.kind as Dir, pointerDown: true }, 1 / 60, fx);
  assert.equal(rt.count, 1);
  for (let i = 0; i < 3; i++) { const m = next(rt); while (!m.done) engine.step(rt, NONE, 1 / 60, fx); assert.equal(rt.lives, i === 2 ? 4 : 5); }
});
