import test from 'node:test';
import assert from 'node:assert/strict';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, AudioFxBridge } from '../types';
import { aim, tigre, type TigreState } from './tigre';

const { engine } = tigre;
const fx = new Proxy({}, { get: () => () => {} }) as AudioFxBridge;
const NONE: ArcadeInput = {
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
};

/** Un enfant simulé : il regarde `settle` secondes à chaque liane, n'appuie que `late` secondes après le bon moment,
    et une fois sur 1/`clumsy` saute sans rien viser. */
function play(level: number, late: number, settle: number, clumsy: number) {
  const rt = startLevel(engine, level);
  const s: TigreState = rt.state;
  engine.step(rt, NONE, 1 / 60, fx);
  let wait = -1;
  let look = settle;
  let blind = false;
  let input = NONE;
  let t = 0;
  for (; t < 300 && rt.status === 'playing' && !levelDone(engine, rt, level); t += 1 / 60) {
    input = { ...input, justAction: false };
    if (wait >= 0) { wait -= 1 / 60; if (wait < 0) input = { ...input, justAction: true }; }
    if (s.mode !== 'vine') { look = settle; blind = Math.random() < clumsy; wait = -1; }
    else if (wait < 0 && (look -= 1 / 60) <= 0) {
      look = 0.1;
      const v = s.vines.find((it) => it.id === s.on)!;
      const a = aim(s, level);
      // il se balance d'abord, et vise une mangue : à sa hauteur
      const m = s.mangoes.filter((it) => it.x > v.x + 60).sort((p, q) => p.x - q.x)[0];
      const want = m ? m.y - 22 : 300;
      input = { ...NONE, right: v.w > 0, left: v.w < 0, up: s.y > want + 30, down: s.y < want - 30 };
      if (blind) wait = Math.random();
      else if (((a.vine ?? -1) > s.on || a.leaf) && v.a > 0.15) wait = late * (0.5 + Math.random());
    }
    engine.step(rt, input, 1 / 60, fx);
  }
  return { won: rt.status === 'playing' && levelDone(engine, rt, level), t, lives: rt.lives };
}

test('tigre : les 6 niveaux se gagnent, et ne rien faire ne gagne pas', () => {
  const N = 40;
  for (let level = 1; level <= 6; level++) {
    const run = (late: number, settle: number, clumsy: number) => {
      const runs = Array.from({ length: N }, () => play(level, late, settle, clumsy));
      const won = runs.filter((r) => r.won);
      const mean = (f: (r: (typeof runs)[0]) => number) => won.reduce((a, r) => a + f(r), 0) / Math.max(1, won.length);
      return { rate: won.length / N, t: mean((r) => r.t), lives: mean((r) => r.lives) };
    };
    const good = run(0.05, 0.3, 0);
    const child = run(0.35, 1, 0.3);
    console.log(`niveau ${level} : agile ${Math.round(good.rate * 100)} % en ${good.t.toFixed(0)} s (${good.lives.toFixed(1)} vies) ; maladroit ${Math.round(child.rate * 100)} % en ${child.t.toFixed(0)} s (${child.lives.toFixed(1)} vies)`);
    if (process.env.REGLAGE) continue;
    assert.ok(good.rate >= 0.9, `niveau ${level} : gagnable`);
    assert.ok(good.t > 12 && child.t < 125, `niveau ${level} : durée`);
    assert.ok(child.rate >= (level === 1 ? 0.95 : 0.6), `niveau ${level} : à la portée d'un enfant`);
    const idle = startLevel(engine, level);
    for (let i = 0; i < 60 * 200 && idle.status === 'playing'; i++) engine.step(idle, NONE, 1 / 60, fx);
    assert.equal(levelDone(engine, idle, level), false, `niveau ${level} : ne rien faire ne gagne pas`);
  }
});

test('tigre : la chute coûte une vie et ramène à la dernière liane ; le toucan rattrape la première', () => {
  for (const [level, lives] of [[1, 4], [2, 5]] as const) {
    const rt = startLevel(engine, level);
    engine.step(rt, NONE, 1 / 60, fx);
    Object.assign(rt.state, { mode: 'air', wx: 100, y: 480, vx: 0, vy: 300 });
    rt.state.leaves = [];
    for (let i = 0; i < 180; i++) engine.step(rt, NONE, 1 / 60, fx);
    assert.equal(rt.lives, lives);
    assert.equal(rt.state.mode, 'vine');
    assert.equal(rt.state.on, 0);
  }
});
