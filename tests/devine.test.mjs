/* Une question à choix ne doit pas se trouver sans la lire.
   Relecture à l'aveugle (v2.21) : « je prends la réponse qui ressemble le plus aux autres » réussissait jusqu'à 92 fois sur 100, parce que
   chaque mauvaise réponse n'avait qu'un morceau de faux. Ce test joue les stratégies paresseuses et vérifie qu'elles ne paient pas. */
import assert from 'node:assert/strict';
import { test } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { loadGenerator } from '../js/content/index.js';

const AXES = ['ma.nombres', 'ma.repres', 'ma.ligne', 'ma.temps', 'ma.monnaie', 'ma.mesures', 'ma.geo', 'ma.denombrer', 'ma.procedures', 'ma.donnees'];
const PLAFOND = { 3: 0.62, 4: 0.52, 6: 0.42 };                 /* le hasard donne 0,33, 0,25 et 0,17 */
/* la question elle-même demande un extrême : « Quel est le plus grand nombre ? » (deux fois sur trois, le plus petit sinon) */
const NATUREL = new Set(['ma.repres compare/4 le plus grand']);

const nombre = t => { const m = /^\d+(?:[.,]\d+)?/.exec(t.replace(/[\s\u00A0\u202F]/g, '')); return m ? Number(m[0].replace(',', '.')) : NaN; };
const valeur = t => { const m = /^(\d+)\/(\d+)$/.exec(t); return m ? m[1] / m[2] : nombre(t); };
const paires = t => { const s = '^' + t.toLowerCase() + '$'; return new Set([...s].slice(1).map((c, i) => s[i] + c)); };
const commun = (a, b) => 2 * [...a].filter(x => b.has(x)).length / (a.size + b.size);
/* une note par choix ; null : la stratégie n'a pas de sens ici */
const STRATEGIES = {
  'le plus grand': (l, v) => v,
  'le plus petit': (l, v) => v && v.map(x => -x),
  'au milieu': (l, v) => { if (!v) return null; const tri = [...v].sort((a, b) => a - b); return v.map(x => -Math.abs(tri.indexOf(x) - (v.length - 1) / 2)); },
  'la plus longue': l => l.map(t => t.length),
  'celle qui ressemble aux autres': l => { const p = l.map(paires); return p.map((a, i) => p.reduce((s, b, j) => s + (i === j ? 0 : commun(a, b)), 0)); }
};

test('aucune stratégie paresseuse ne trouve la réponse sans lire la question', async () => {
  const trop = [];
  let vues = 0;
  for (const axe of AXES) {
    const G = await loadGenerator(axe), rng = makeRng('devine|' + axe), par = new Map(), dejaVu = new Set();
    for (let i = 0; i < 4000; i++) {
      const it = G.gen(5.6 * (i % 113) / 112, rng, {});
      if (!it || !it.choices || !PLAFOND[it.choices.length]) continue;
      const labels = it.choices.map(c => String(c.label)), bon = it.choices.findIndex(c => c.value === it.answer), cle = it.key + [...labels].sort();
      if (bon < 0 || dejaVu.has(cle)) continue;
      dejaVu.add(cle); vues++;
      const v = labels.map(valeur), vals = v.every(Number.isFinite) && new Set(v).size === v.length ? v : null;
      const sorte = `${axe} ${it.kind}/${labels.length}`, t = par.get(sorte) || par.set(sorte, { n: 0, s: {} }).get(sorte);
      t.n++;
      for (const [nom, note] of Object.entries(STRATEGIES)) {
        const p = note(labels, vals); if (!p) continue;
        const max = Math.max(...p), o = t.s[nom] ||= { n: 0, ok: 0 };
        o.n++; if (p[bon] === max) o.ok += 1 / p.filter(x => x === max).length;
      }
    }
    /* moins de 100 questions différentes, ou une stratégie jouable moins d'une fois sur deux : le hasard ferait échouer le test */
    for (const [sorte, t] of par) for (const [nom, o] of Object.entries(t.s)) {
      if (o.n < 100 || o.n < t.n / 2 || NATUREL.has(`${sorte} ${nom}`)) continue;
      if (o.ok / o.n > PLAFOND[sorte.at(-1)]) trop.push(`${sorte} : ${nom}, ${Math.round(100 * o.ok / o.n)} % sur ${o.n}`);
    }
  }
  assert.ok(vues > 3000, vues + ' questions à choix seulement');
  assert.deepEqual(trop, []);
});
