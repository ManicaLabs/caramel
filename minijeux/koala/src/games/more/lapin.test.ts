import test from 'node:test';
import assert from 'node:assert/strict';
import { levelDone, startLevel } from '../levels';
import type { ArcadeInput, AudioFxBridge } from '../types';
import { busy, floaterAt, itemX, lapin, laneAt, wet, type Dir, type LapinState } from './lapin';

const { engine } = lapin;
const fx = new Proxy({}, { get: () => () => {} }) as AudioFxBridge;
const NONE: ArcadeInput = {
  left: false, right: false, up: false, down: false, action: false,
  justLeft: false, justRight: false, justUp: false, justDown: false, justAction: false,
  pointerX: null, pointerY: null, pointerDown: false, justTap: false, tapX: null, tapY: null, swipeDir: null,
};
const JUST = { up: 'justUp', down: 'justDown', left: 'justLeft', right: 'justRight' } as const;

/** La case (x, rangée) est-elle praticable en arrivant dans 0,2 s et pendant `stay` secondes ? */
function ok(s: LapinState, level: number, x: number, row: number, stay: number, from = 0): boolean {
  if (x < 80 || x > 640) return false;
  if (level === 3 && row === 5 && Math.abs(x - 450) < 20) return false; // l'arroseur
  const l = laneAt(s, row);
  if (l && (l.kind === 'planche' || l.kind === 'nenuphar')) return floaterAt(l, x, from + 0.2, 8) !== null;
  for (let t = from + 0.15; t <= from + 0.2 + stay; t += 0.1) if ((l && busy(l, x, t, 20)) || wet(s, level, x, row, t)) return false;
  if (s.mud.some((m) => m.row === row && Math.abs(m.x - x) < 34)) return false;
  return !(s.dog && s.dog.mode !== 'sleep' && s.dog.row === row && Math.abs(s.dog.x - x) < 190);
}

const WIDE_AWAKE = new Set(['poule', 'brouette', 'tondeuse']);
/** Un enfant : il vise les carottes, puis le terrier ; `stay` = marge de sûreté qu'il prend. */
function think(s: LapinState, level: number, stay: number): Dir | null {
  if (s.hop || s.tunnelTo) return null;
  const b = s.boss;
  if (b?.mode === 'up' && b.row === s.row) return b.x < s.x ? 'left' : 'right';
  const goal = b?.mode === 'up' ? Math.sign(b.row - s.row) : s.carry === 2 ? 1 : -1;
  if (!b && s.row === 0 && s.carry < 2) return s.x > 360 ? 'left' : 'right';
  const go: Dir = goal > 0 ? 'down' : 'up';
  // deux allées de suite : il regarde les deux avant d'entrer
  const next = laneAt(s, s.row + goal);
  const twice = next && WIDE_AWAKE.has(next.kind) && laneAt(s, s.row + 2 * goal) && WIDE_AWAKE.has(laneAt(s, s.row + 2 * goal)!.kind);
  if (s.row + goal >= 0 && s.row + goal <= 8 && ok(s, level, s.x, s.row + goal, stay)
    && (!twice || ok(s, level, s.x, s.row + 2 * goal, stay, stay * 0.7))) return go;
  // la voie est prise : rester si on est bien, sinon s'écarter ; sur l'eau, revenir vers le milieu
  const here = laneAt(s, s.row);
  const side: Dir = s.x > 360 ? 'left' : 'right';
  if (here && here.v && (here.kind === 'planche' || here.kind === 'nenuphar')) {
    if ((s.x < 110 && here.v < 0) || (s.x > 610 && here.v > 0)) return ok(s, level, s.x, s.row - goal, 0) ? (goal > 0 ? 'up' : 'down') : null;
    return null;
  }
  if (!ok(s, level, s.x, s.row, 0.3)) {
    if (s.row - goal >= 0 && s.row - goal <= 8 && ok(s, level, s.x, s.row - goal, 0.3)) return goal > 0 ? 'up' : 'down';
    return side;
  }
  // l'arroseur ou une bête barrent la colonne : on change de colonne
  return Math.random() < 0.12 ? side : null;
}

function play(level: number, slow: number, clumsy: number, stay: number, idle = false) {
  const rt = startLevel(engine, level);
  let wait = 0;
  let t = 0;
  const why = new Map<string, number>();
  let lives = rt.lives;
  for (; t < 300 && rt.status === 'playing' && !levelDone(engine, rt, level); t += 1 / 60) {
    let input = NONE;
    if (!idle && (wait -= 1 / 60) <= 0) {
      wait = slow * (0.7 + Math.random() * 0.6);
      const d = Math.random() < clumsy ? (Math.random() < 0.3 ? (['up', 'left', 'right'] as const)[Math.floor(Math.random() * 3)] : null) : think(rt.state, level, stay);
      if (d) input = { ...NONE, [JUST[d]]: true };
    }
    engine.step(rt, input, 1 / 60, fx);
    if (rt.lives < lives) { lives = rt.lives; why.set(rt.banner!.slice(0, 14), (why.get(rt.banner!.slice(0, 14)) ?? 0) + 1); }
  }
  return { won: rt.status === 'playing' && levelDone(engine, rt, level), t, lives: rt.lives, why };
}

test('lapin : les 6 niveaux se gagnent, et ne rien faire ne gagne pas', () => {
  const N = 40;
  for (let level = 1; level <= 6; level++) {
    const run = (slow: number, clumsy: number, stay: number) => {
      const runs = Array.from({ length: N }, () => play(level, slow, clumsy, stay));
      const won = runs.filter((r) => r.won);
      const mean = (f: (r: (typeof runs)[0]) => number) => won.reduce((a, r) => a + f(r), 0) / Math.max(1, won.length);
      const why: Record<string, number> = {};
      for (const r of runs) for (const [k, v] of r.why) why[k] = (why[k] ?? 0) + v;
      return { rate: won.length / N, t: mean((r) => r.t), lives: mean((r) => r.lives), why };
    };
    const good = run(0.1, 0, 0.5);
    const child = run(0.5, 0.2, 0.6);
    console.log(`niveau ${level} : agile ${Math.round(good.rate * 100)} % en ${good.t.toFixed(0)} s (${good.lives.toFixed(1)} vies) ; maladroit ${Math.round(child.rate * 100)} % en ${child.t.toFixed(0)} s (${child.lives.toFixed(1)} vies)`, process.env.WHY ? child.why : '');
    assert.ok(good.rate >= 0.9, `niveau ${level} : gagnable`);
    assert.ok(good.t > 1 && child.t < 125, `niveau ${level} : durée`);
    assert.ok(child.rate >= (level === 1 ? 0.95 : 0.5), `niveau ${level} : à la portée d'un enfant`);
    assert.equal(play(level, 1, 0, 1, true).won, false, `niveau ${level} : ne rien faire ne gagne pas`);
  }
});

test('lapin : au doigt, grand bond, planche qui porte, tunnel', () => {
  const rt = startLevel(engine, 1);
  const s = rt.state;
  const run = (n: number, input = NONE) => { for (let i = 0; i < n; i++) engine.step(rt, i ? NONE : input, 1 / 60, fx); };
  run(20, { ...NONE, justTap: true, pointerX: s.x, pointerY: 200, tapX: s.x, tapY: 200 });
  assert.equal(s.row, 7, 'toucher plus haut fait bondir d’une case');
  s.lanes = [];
  run(30, { ...NONE, justAction: true });
  assert.equal(s.row, 5, 'grand bond : deux cases');
  run(30, { ...NONE, justAction: true });
  assert.equal(s.row, 5, 'il se recharge');

  const two = startLevel(engine, 2);
  const w = laneAt(two.state, 2)!;
  two.state.row = 3;
  two.state.x = 330;
  w.off = 330 + 60 - w.v * 0.2;
  engine.step(two, { ...NONE, justUp: true }, 1 / 60, fx);
  for (let i = 0; i < 60; i++) engine.step(two, NONE, 1 / 60, fx);
  assert.equal(two.lives, two.maxLives);
  assert.ok(Math.abs(two.state.x - itemX(w, 0)) < 66 && two.state.x > 340, 'la planche emporte le lapin');

  const three = startLevel(engine, 3);
  three.state.row = 7;
  three.state.x = 210;
  engine.step(three, { ...NONE, justLeft: true }, 1 / 60, fx);
  for (let i = 0; i < 80; i++) engine.step(three, NONE, 1 / 60, fx);
  assert.deepEqual([three.state.row, three.state.x], [3, 570], 'le trou de taupe mène à l’autre');
});
