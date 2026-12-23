import test from 'node:test';
import assert from 'node:assert/strict';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, AudioFxBridge } from '../types';
import { girafe, HOME, thornsOf, type GirafeState } from './girafe';

const { engine } = girafe;
const fx = new Proxy({}, { get: () => () => {} }) as AudioFxBridge;
const NONE: ArcadeInput = {
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
};

/** Un enfant simulé : il ne décide que toutes les `slow` secondes, et tient parfois une mauvaise direction. */
function play(level: number, slow: number, clumsy: number, idle = false) {
  const rt = startLevel<GirafeState>(engine, level);
  const s = rt.state;
  const why: Record<string, number> = {};
  let input = NONE;
  let wait = 0;
  let t = 0;
  let press = 0;
  for (; t < 300 && rt.status === 'playing' && !levelDone(engine, rt, level); t += 1 / 60) {
    let action = false;
    if (!idle && (wait -= 1 / 60) <= 0) {
      wait = slow;
      const wrong = Math.random() < clumsy;
      let goal: [number, number] | null = null;
      const f = [...s.foods].sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
      if (f) goal = [f.x, f.y];
      const b = s.boss;
      if (b?.mode === 'tired') goal = [b.x + (b.x < 360 ? 90 : -90), b.y];
      if (b?.mode === 'aim' && b.t < 0.9) goal = [360, s.y < 250 ? 400 : 120];
      if (s.bees) goal = [s.bees.x < s.x ? 600 : 120, s.bees.y < 260 ? 420 : 100];
      // il fait le tour par le milieu quand une branche piquante le sépare de son but
      if (goal && thornsOf(level).some(([edge, tip, y]) => (s.y - y) * (goal![1] - y) < 0 && [s.x, goal![0]].some((x) => (edge === 0 ? x < tip + 50 : x > tip - 50)))) {
        const out = Math.abs(s.x - 360) > 90;
        goal = [360, out ? s.y : goal[1]];
      }
      if (goal && !wrong) {
        const [dx, dy] = [goal[0] - s.x, goal[1] - s.y];
        input = { ...NONE, left: dx < -16, right: dx > 16, up: dy < -16, down: dy > 16 };
      } else if (wrong) input = { ...NONE, left: Math.random() < 0.3, right: Math.random() < 0.3, up: Math.random() < 0.3 };
      const reach = b?.mode === 'tired' ? Math.hypot(b.x - s.x, b.y - s.y) < 125 : f && Math.hypot(f.x - s.x, f.y - s.y) < 105;
      action = Boolean(reach) && Math.random() < 0.6 && t - press > 0.7;
      if (action) press = t;
    }
    const lives = rt.lives;
    engine.step(rt, { ...input, justAction: action }, 1 / 60, fx);
    if (rt.lives < lives && rt.banner) why[rt.banner.slice(0, 5)] = (why[rt.banner.slice(0, 5)] ?? 0) + 1;
  }
  return { won: rt.status === 'playing' && levelDone(engine, rt, level), t, lives: rt.lives, why };
}

test('girafe : les 6 niveaux se gagnent, et ne rien faire ne gagne pas', () => {
  const N = 40;
  for (let level = 1; level <= 6; level++) {
    const run = (slow: number, clumsy: number) => {
      const runs = Array.from({ length: N }, () => play(level, slow, clumsy));
      const won = runs.filter((r) => r.won);
      const mean = (f: (r: (typeof runs)[0]) => number) => won.reduce((a, r) => a + f(r), 0) / Math.max(1, won.length);
      const why: Record<string, number> = {};
      for (const r of runs) for (const k in r.why) why[k] = (why[k] ?? 0) + r.why[k] / N;
      return { rate: won.length / N, t: mean((r) => r.t), lives: mean((r) => r.lives), why };
    };
    const good = run(0.1, 0);
    const child = run(0.4, 0.25);
    console.log(`niveau ${level} : agile ${Math.round(good.rate * 100)} % en ${good.t.toFixed(0)} s (${good.lives.toFixed(1)} vies) ; maladroit ${Math.round(child.rate * 100)} % en ${child.t.toFixed(0)} s (${child.lives.toFixed(1)} vies) ; vies perdues par partie ${JSON.stringify(child.why)}`);
    assert.ok(good.rate >= 0.9 && good.t > 20 && child.t < 125, `niveau ${level} : gagnable, bonne durée`);
    assert.ok(child.rate >= (level === 1 ? 1 : 0.5), `niveau ${level} : à la portée d'un enfant`);
    assert.equal(play(level, 1, 0, true).won, false, `niveau ${level} : ne rien faire ne gagne pas`);
  }
});

test('girafe : la tête vient sous le doigt, et le cou reste d’un seul tenant', () => {
  const rt = startLevel<GirafeState>(engine, 1);
  const s = rt.state;
  for (let i = 0; i < 600; i++) {
    const goal = i % 120 < 60 ? [90, 120] : [640, 420];
    engine.step(rt, { ...NONE, pointerDown: true, pointerX: goal[0], pointerY: goal[1] }, i % 7 ? 1 / 60 : 0.05, fx);
    s.neck.forEach((p, j) => j && assert.ok(Math.hypot(p.x - s.neck[j - 1].x, p.y - s.neck[j - 1].y) < 150, 'cou déchiré'));
  }
  for (let i = 0; i < 180; i++) engine.step(rt, { ...NONE, pointerDown: true, pointerX: HOME[0], pointerY: HOME[1] }, 1 / 60, fx);
  assert.ok(Math.hypot(s.x - HOME[0], s.y - HOME[1]) < 12);
});
