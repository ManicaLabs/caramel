/* Relier des paires (type 'paires' de fr.vocab, « Le Jardin des mots ») — js/content/fr/paires.js.
   Chaque question de la banque : trois vraies paires, une seule façon de relier, des textes lisibles par la voix. */
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { frTypo } from '../js/core/util.js';
import { atLevel } from '../js/content/calendar.js';
import { gen, toItem, BANK, NOTIONS } from '../js/content/fr/vocab.js';
import { DOMAINES } from '../js/content/fr/paires.js';

const ENTREES = BANK.filter(e => e.kind === 'paires');
const domaine = (lien, mot) => (DOMAINES[lien] || '').split('\n').findIndex(l => l.split(', ').includes(mot));

test('domaines : chaque mot des banques y est, une seule fois', () => {
  for (const lien of ['contraire', 'synonyme']) {
    const banque = [...new Set(BANK.filter(e => e.kind === lien && !e.data.tokens).map(e => e.data.word))], ranges = DOMAINES[lien].split(/, |\n/);
    assert.deepEqual([...ranges].sort(), [...banque].sort(), lien);
  }
});

test('trois paires justes, une seule façon de relier, dates respectées', () => {
  const vrai = new Set(BANK.filter(e => e.kind !== 'paires' && e.data.word).map(e => `${e.kind} ${frTypo(e.data.word)} ${frTypo(e.answer)}`)), liens = {};
  ENTREES.forEach((e, k) => {
    const it = toItem(e, makeRng('p' + k)), { lien, gauche, droite } = it.data, l = it.answer.split(',').map(Number);
    assert.ok(it.ui === 'geste' && gauche.length === 3 && droite.length === 3 && [...l].sort().join() === '0,1,2' && l.join() !== '0,1,2', it.key);
    l.forEach((d, g) => assert.ok(vrai.has(`${lien} ${gauche[g]} ${droite[d]}`), `${it.key} : ${gauche[g]} et ${droite[d]}`));
    assert.equal(new Set([...gauche, ...droite]).size, 6, it.key + ' : un mot deux fois');
    if (DOMAINES[lien]) assert.equal(new Set(e.trio.map(([m]) => domaine(lien, m))).size, 3, it.key + ' : deux mots du même domaine');
    /* aucune autre paire possible d'après les banques */
    l.forEach((d, g) => droite.forEach((x, j) => { if (j !== d) assert.ok(!vrai.has(`${lien} ${gauche[g]} ${x}`), `${it.key} : ${gauche[g]} et ${x}`); }));
    assert.ok(it.A >= atLevel(NOTIONS[it.notion].at) && e.trio.every(([m]) => BANK.some(b => b.kind === lien && b.data.word === m && b.A <= it.A)), it.key);
    assert.match(it.key, /^fr\.vocab:paires(:[a-z0-9-]+){3}$/);
    for (const t of [it.prompt, it.hint, it.explain]) assert.ok(frTypo(t) === t && !/['"/()]|undefined/.test(t), t);
    assert.ok(it.prompt.length <= 60 && it.hint.length <= 110 && it.explain.length <= 160, it.explain);
    liens[lien] = (liens[lien] || 0) + 1;
  });
  assert.ok(liens.contraire > 40 && liens.synonyme > 20 && liens.famille > 15, JSON.stringify(liens));
  assert.equal(new Set(ENTREES.map(e => e.key)).size, ENTREES.length);
});

test('le tirage en sert dès le CP, sans prendre toute la place', () => {
  for (const A of [0.2, 1.4, 2.4, 3.6]) {
    const rng = makeRng('t' + A);
    let n = 0;
    for (let i = 0; i < 400; i++) if (gen(A, rng).kind === 'paires') n++;
    assert.ok(n > 12 && n < 200, `A = ${A} : ${n} sur 400`);
  }
});
