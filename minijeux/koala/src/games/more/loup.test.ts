import test from 'node:test';
import assert from 'node:assert/strict';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, AudioFxBridge } from '../types';
import { DEN, HOLE, line, loup, visible, type LoupState } from './loup';

const { engine } = loup;
const fx = new Proxy({}, { get: () => () => {} }) as AudioFxBridge;
const NONE: ArcadeInput = {
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
};

/** Un enfant simulé : il décide toutes les `slow` secondes, et se trompe parfois. */
function play(level: number, slow: number, clumsy: number, brain: (s: LoupState, level: number) => Partial<ArcadeInput>) {
  const rt = startLevel(engine, level);
  let input = NONE;
  let wait = 0;
  let t = 0;
  let last = { x: 0, y: 0 };
  for (; t < 300 && rt.status === 'playing' && !levelDone(engine, rt, level); t += 1 / 60) {
    if ((wait -= 1 / 60) <= 0) {
      wait = slow;
      input = { ...NONE, ...(Math.random() < clumsy ? {} : brain(rt.state, level)) };
      // bloqué contre un sapin : il essaie un autre côté
      if ((input.left || input.right || input.up || input.down) && Math.hypot(rt.state.x - last.x, rt.state.y - last.y) < 12 * slow) {
        input = { ...NONE, left: Math.random() < 0.5, up: Math.random() < 0.5 };
        input.right = !input.left;
        input.down = !input.up;
        wait = 0.4;
      }
      last = { x: rt.state.x, y: rt.state.y };
    }
    engine.step(rt, input, 1 / 60, fx);
    input = { ...input, justAction: false };
  }
  return { won: rt.status === 'playing' && levelDone(engine, rt, level), t, lives: rt.lives };
}

const head = (s: LoupState, x: number, y: number): Partial<ArcadeInput> => ({ left: x < s.x - 12, right: x > s.x + 12, up: y < s.y - 12, down: y > s.y + 12 });
let roam = 0;
const brain = (batch: number) => (s: LoupState, level: number): Partial<ArcadeInput> => {
  const danger = [...s.falls.filter((f) => f.t < f.warn), ...(s.boss && s.boss.mode !== 'tired' && s.boss.t < 1.4 ? [{ x: s.boss.tx, y: s.boss.ty }] : [])]
    .find((f) => Math.hypot(f.x - s.x, f.y - s.y) < 66);
  if (danger) return head(s, s.x + (s.x >= danger.x === s.x < 620 ? 90 : -90), s.y);
  if (s.howl <= 0) {
    if (s.boss?.mode === 'tired') return Math.hypot(s.boss.x - s.x, s.boss.y - s.y) < 230 ? { justAction: true } : head(s, s.boss.x, s.boss.y);
    if (s.owl && !s.owl.gone && s.owl.t > 0.5) return { justAction: true };
  }
  const n = line(s).length;
  const seen = s.cubs.filter((c) => visible(s, c, level)).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
  if (n >= batch || (n && !seen && s.howl > 0)) return head(s, DEN.x, DEN.y);
  if (!seen && s.howl <= 0) return { justAction: true };
  if (!seen) { roam += 0.02; return head(s, 360 + Math.cos(roam) * 200, 400 + Math.sin(roam) * 130); }
  // il contourne le trou
  if (level >= 3 && Math.hypot(HOLE.x - s.x, HOLE.y - s.y) < 75) return head(s, seen.x, s.y < HOLE.y ? 330 : 510);
  return head(s, seen.x, seen.y);
};

test('loup : les 6 niveaux se gagnent, et ne rien faire ne gagne pas', () => {
  const N = 40;
  for (let level = 1; level <= 6; level++) {
    const run = (slow: number, clumsy: number, batch: number) => {
      const runs = Array.from({ length: N }, () => play(level, slow, clumsy, brain(batch)));
      const won = runs.filter((r) => r.won);
      const mean = (f: (r: (typeof runs)[0]) => number) => won.reduce((a, r) => a + f(r), 0) / Math.max(1, won.length);
      return { rate: won.length / N, t: mean((r) => r.t), lives: mean((r) => r.lives) };
    };
    const good = run(0.1, 0, 3);
    const child = run(0.42, 0.25, 2);
    console.log(`niveau ${level} : agile ${Math.round(good.rate * 100)} % en ${good.t.toFixed(0)} s (${good.lives.toFixed(1)} vies) ; maladroit ${Math.round(child.rate * 100)} % en ${child.t.toFixed(0)} s (${child.lives.toFixed(1)} vies)`);
    if (process.env.REGLAGE) continue;
    assert.ok(good.rate >= 0.9, `niveau ${level} : gagnable`);
    assert.ok(good.t > 20 && child.t < 125, `niveau ${level} : durée`);
    assert.ok(child.rate >= (level === 1 ? 1 : 0.6), `niveau ${level} : à la portée d'un enfant`);
    assert.equal(play(level, 1, 0, () => ({})).won, false, `niveau ${level} : ne rien faire ne gagne pas`);
  }
});

test('loup : un louveteau effrayé se cache plus loin, jamais perdu ; plusieurs d’un coup rapportent plus', () => {
  const rt = startLevel(engine, 4);
  const s = rt.state;
  const n = s.cubs.length;
  for (const c of s.cubs) { c.mode = 'line'; c.spot = -1; c.x = s.x; c.y = s.y; }
  s.falls = [{ x: s.x, y: s.y, t: 1, warn: 1.01 }];
  engine.step(rt, NONE, 1 / 60, fx);
  assert.equal(rt.lives, 4);
  assert.equal(line(s).length, 0);
  for (let i = 0; i < 300; i++) engine.step(rt, NONE, 1 / 60, fx);
  assert.equal(s.cubs.length, n);
  const gain = (k: number) => {
    const r = startLevel(engine, 1);
    engine.step(r, NONE, 1 / 60, fx);
    r.state.cubs.slice(0, k).forEach((c: LoupState['cubs'][0]) => { c.mode = 'line'; });
    Object.assign(r.state, { x: DEN.x, y: DEN.y + 40 });
    engine.step(r, NONE, 1 / 60, fx);
    assert.equal(r.count, k);
    return r.score;
  };
  assert.ok(gain(3) > 3 * gain(1));
});
