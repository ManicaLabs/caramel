/* v2.15 : le Train des sons — banque de mots, générateurs (js/content/fr/sons.js), wagons (js/games/train.js), registre */
import { test, assert } from './_t.mjs';
import { readFileSync } from 'node:fs';
import { MOTS, MOT, SYLLABES, PHRASES, PHONO, LETTRES, ECRIRE_SYLL, DECODAGE, sonsDe, graphiesDe } from '../js/content/fr/sons.js';
import { carsOf } from '../js/games/train.js';
import { GAME_BY_ID, AXIS_GAME, axesOf, gamesFor } from '../js/games/index.js';
import { loadGenerator } from '../js/content/index.js';
import { useGenerator, notion } from '../js/content/calendar.js';
import { planSpeech, LINE_BY_ID } from '../js/content/voice-lines.js';
import { radarTemplate } from '../js/core/axes.js';
import { makeRng } from '../js/core/rng.js';
import { frTypo } from '../js/core/util.js';

const GENS = [PHONO, LETTRES, ECRIRE_SYLL, DECODAGE];
const LEVELS = [0, 0.15, 0.3, 0.6, 0.9, 1.2, 2, 5.6];
/* n questions par type et par niveau */
function* tirages(n = 60) {
  for (const G of GENS) for (const kind of G.KINDS) for (const A of LEVELS) {
    const rng = makeRng(G.axis + kind + A);
    for (let i = 0; i < n; i++) yield { G, kind, A, it: G.gen(A, rng, { kind }) };
  }
}

test('banque : mots uniques, autant de syllabes écrites qu’entendues, une image par mot', () => {
  assert.ok(MOTS.length >= 130);
  assert.equal(new Set(MOTS.map(m => m.w)).size, MOTS.length);
  assert.equal(new Set(MOTS.map(m => m.img)).size, MOTS.length, 'deux mots pour la même image');
  for (const m of MOTS) {
    assert.equal(m.syl.length, m.son.length, m.w);
    assert.equal(m.syl.join(''), m.w);
    assert.ok(m.n >= 1 && m.n <= 4, m.w);
    assert.equal(m.syl.flatMap(graphiesDe).join(''), m.w, m.w + ' : graphies');
    for (const s of m.son) assert.equal(sonsDe(s).join(''), s, m.w + ' : sons de « ' + s + ' »');
    assert.ok(![...m.syl, ...m.son].some(s => /^(con|kon|cul|pute?|bite?)$/.test(s)), m.w + ' : une syllabe est un gros mot');
    assert.ok(!/[ïâêîôûœç]/.test(m.son.join('')), m.w + ' : une syllabe entendue s’écrit sans accent circonflexe');
  }
});

test('questions : contrat, réponse présente une seule fois, textes courts, déterministes', () => {
  for (const { G, kind, A, it } of tirages()) {
    const id = it && it.key + ' (A=' + A + ')';
    assert.ok(it && it.axis === G.axis && it.kind === kind && it.key.startsWith(G.axis + ':' + kind + ':'), id);
    assert.ok(it.prompt.length <= 42 && it.hint.length <= 60 && it.explain.length <= 70, id + ' : trop long');
    assert.ok(it.leitner === false && it.A >= 0 && it.A <= 1.6, id);
    assert.ok(!/…$/.test(it.hint), id + ' : une aide coupée ne se comprend pas sans la voix');
    if (kind === 'lire') assert.equal(/syllabe/.test(it.hint), it.data.mot.syl.length > 1, id);
    for (const k of ['say', 'hintSay', 'explainSay', 'rightSay']) assert.ok(it[k].length, id + ' ' + k);
    if (it.ui === 'choix') {
      const v = it.choices.map(c => c.value);
      assert.equal(v.filter(x => x === it.answer).length, 1, id);
      assert.equal(new Set(v).size, v.length, id);
      assert.ok(v.length >= 3 && v.length <= 4, id);
    } else if (it.ui === 'wagon') assert.ok(it.answer >= 0 && it.answer < it.data.mot.syl.length, id);
    else {
      const rest = it.data.tuiles.slice();
      for (const t of it.answer) { const i = rest.indexOf(t); assert.ok(i >= 0, id + ' : tuile manquante'); rest.splice(i, 1); }
      assert.ok(it.data.tuiles.length <= 5, id);
    }
  }
  for (const G of GENS) assert.deepEqual(G.gen(0.7, makeRng('x')), G.gen(0.7, makeRng('x')));
});

test('jamais ensemble deux images que le même mot peut nommer : un nounours est aussi un ours', () => {
  const PAIRES = ['ours nounours', 'ours panda', 'poule coq', 'vache taureau', 'salade chou', 'fleur rose', 'voiture taxi', 'poisson requin', 'montagne volcan', 'robe kimono', 'train wagon', ...'canard hibou perroquet poule coq poussin flamant pingouin'.split(' ').map(w => 'oiseau ' + w)].map(p => p.split(' '));
  assert.ok(PAIRES.flat().every(w => MOT[w]));
  for (const { it } of tirages(150)) {
    const vus = new Set([it.data.mot && it.data.mot.w, ...(it.choices || []).map(c => c.value)]);
    for (const [a, b] of PAIRES) assert.ok(!(vus.has(a) && vus.has(b)), it.key + ' : ' + a + ' et ' + b);
  }
});

test('à l’oreille : une seule bonne réponse possible (début, fin, premier son, syllabe à situer)', () => {
  const first = m => sonsDe(m.son[0])[0], lastSyl = m => m.son[m.son.length - 1], lastSon = m => sonsDe(lastSyl(m)).pop();
  for (const { kind, it } of tirages(150)) {
    const m = it.data.mot;
    if (it.axis === 'fr.phono') assert.ok(!m.muet || ['debut', 'son'].includes(kind), it.key + ' : e muet');
    if (!['debut', 'fin', 'son', 'place'].includes(kind)) continue;
    if (kind === 'place') { assert.equal(m.son.filter(s => s.includes(m.son[it.answer])).length, 1, it.key + ' : entendue dans deux wagons'); continue; }
    const bon = MOT[it.answer], faux = it.choices.map(c => c.mot).filter(x => x !== bon);
    if (kind === 'debut') assert.equal(bon.son[0], m.son[0], it.key);
    if (kind === 'fin') assert.equal(lastSyl(bon), lastSyl(m), it.key);
    if (kind === 'son') { assert.equal(first(bon), first(m), it.key); assert.notEqual(bon.son[0], m.son[0], it.key); }
    /* l'explication nomme ce qu'on entend pareil */
    const bout = /«\s*(.+?)\s*»/.exec(it.explain)[1];
    for (const x of [m, bon]) assert.ok(kind === 'debut' ? [x.son[0], x.syl[0]].includes(bout.replace('oi', 'wa')) : bout === (kind === 'fin' ? lastSyl(x) : first(x)), it.explain);
    for (const x of faux) assert.ok(kind === 'fin' ? lastSon(x) !== lastSon(m) : first(x) !== first(m), it.key + ' : ' + x.w + ' irait aussi');
  }
});

test('lettres et syllabes : aucune autre réponse juste parmi les choix', () => {
  const SON = { eau: 'o', au: 'o', ai: 'è', ph: 'f', oi: 'wa' }, son = g => SON[g] || g;
  for (const { kind, it } of tirages(150)) {
    if (kind === 'trou') {
      const [a, g, b] = it.data.trou;
      assert.equal(a + g + b, it.data.mot.w, it.key);
      const v = it.choices.map(c => son(c.value));
      assert.equal(new Set(v).size, v.length, it.key + ' : deux façons d’écrire le même son');
      const { syl, son: dits } = it.data.mot, k = syl.findIndex((s, i) => syl.slice(0, i + 1).join('').length > a.length);
      if (/^[aeiou]$/.test(g)) assert.ok(!dits[k].includes(g + 'n'), `${it.data.mot.w} : on entend « ${g}n », pas « ${g} »`);
    }
    if (kind === 'initiale') {
      assert.equal(it.data.mot.w[0], it.answer);
      const pareil = { k: 'cq', s: 'c', j: 'g', z: 's', v: 'w', w: 'v' }[it.answer] || '';
      for (const c of it.choices) assert.ok(!pareil.includes(c.value), it.key + ' : « ' + c.value + ' » ferait le même son');
    }
    if (kind === 'syllabe') {
      assert.equal(it.answer.join(''), it.data.mot.syl[0], it.key);
      assert.equal(it.answer.join('').replace('oi', 'wa').replace(/c(?!h)/, 'k'), it.data.mot.son[0], it.key + ' : la voix dit autre chose que ce qu’on écrit');
      assert.equal(it.answer.join('') + it.data.reste, it.data.mot.w);
      assert.ok(!it.data.tuiles.some(t => /^(eau|au)$/.test(t)), it.key);
    }
    if (kind === 'casse' && it.answer === 'i') assert.ok(it.choices.every(c => c.value !== 'l'), 'I et l se confondent');
    if (kind === 'ordre') {
      assert.notEqual(it.data.tuiles.join(), it.answer.join(), it.key + ' : déjà dans l’ordre');
      const { syl, son: dits } = it.data.mot, trop = it.data.tuiles.find(t => !syl.includes(t));
      if (trop) assert.ok(MOTS.some(x => x.syl.some((s, i) => s === trop && !dits.includes(x.son[i]))), `${it.data.mot.w} : la syllabe en trop « ${trop} » s’entend comme une bonne`);
      if (trop) assert.ok(!syl.includes(trop + 'x') && !syl.includes(trop + 's'), it.data.mot.w + ' : ' + trop);
    }
  }
});

test('sons coupés : seulement des questions qui se comprennent sans rien entendre', () => {
  for (const G of GENS) for (const A of LEVELS) {
    const rng = makeRng('muet' + A);
    for (let i = 0; i < 200; i++) assert.ok(!['fusion', 'place', 'son', 'fin', 'nom'].includes(G.gen(A, rng, { muet: true }).kind));
  }
});

test('voix : chaque phrase dite est un clip à elle, consignes comprises', () => {
  const has = id => !!LINE_BY_ID[id];
  const bad = new Set();
  for (const { it } of tirages(80)) for (const k of ['say', 'hintSay', 'explainSay', 'rightSay']) {
    const t = frTypo(it[k].map(x => x.t || x).join(' ')), pl = planSpeech(t, { has });
    if (!pl.ok || pl.clips.length !== it[k].length) bad.add(k + ' : ' + t);
  }
  assert.deepEqual([...bad].slice(0, 5), []);
  for (const t of Object.values(PHRASES)) assert.ok(planSpeech(frTypo(t), { has }).ok, t);
  assert.ok(SYLLABES.length > 150);
});

test('wagons : vides avant la réponse, remplis après ; les syllabes gardent l’ordre du mot', () => {
  for (const { kind, it } of tirages(20)) {
    const ask = carsOf(it), done = carsOf(it, 'done');
    assert.ok(ask.length >= 1 && ask.length <= 5 && done.length <= 5, it.key);
    if (kind !== 'compte') assert.equal(ask.length, done.length, it.key + ' : le train ne change pas de longueur');
    assert.ok(done.every(w => w.t || w.img), it.key + ' : un wagon reste vide');
    if (kind !== 'fusion') assert.ok(ask.some(w => w.t === ''), it.key + ' : rien à trouver');
    if (it.ui === 'wagon') assert.ok(ask.every(w => w.tap) && done[it.answer].on, it.key);
    if (['compte', 'fusion', 'place', 'syllabe', 'ordre', 'trou', 'initiale', 'trouver'].includes(kind)) assert.equal(done.map(w => w.t).join(''), it.data.mot.w, it.key);
  }
  const it = DECODAGE.gen(0.3, makeRng('f'), { kind: 'ordre' });
  assert.deepEqual(carsOf(it, 'ask', it.answer.map((x, i) => (i ? null : 1)))[0], { t: it.data.tuiles[1], tap: true });
});

test('registre : CP = sons et lettres, CE1 = lire et écrire des syllabes, rien au-delà', async () => {
  const g = GAME_BY_ID.train;
  assert.deepEqual(axesOf(g, 'CP'), ['fr.phono', 'fr.lettres']);
  assert.deepEqual(axesOf(g, 'CE1'), ['fr.decodage', 'fr.ecrire_syll']);
  assert.deepEqual(axesOf(GAME_BY_ID.pommes, 'CE2'), ['ma.procedures']);
  assert.deepEqual(['CP', 'CE1', 'CE2', 'CM2'].map(c => gamesFor(c).some(x => x.id === 'train')), [true, true, false, false]);
  for (const c of ['CP', 'CE1']) for (const ax of axesOf(g, c)) {
    assert.ok(radarTemplate(c, 'fr').axes.some(a => a.id === ax), ax + ' absent du radar ' + c);
    assert.equal(AXIS_GAME[ax], 'train');
  }
  for (const G of GENS) {
    assert.equal(await loadGenerator(G.axis), G);
    useGenerator(G);
    for (const kind of G.KINDS) for (const A of LEVELS) { const n = notion(G.gen(A, makeRng(kind + A), { kind }).notion); assert.ok(n && n.at, kind + ' : notion au calendrier'); }
  }
  assert.match(readFileSync(new URL('../js/ui/game-shell.js', import.meta.url), 'utf8'), /train: 'Je conduis le train des sons/);
});
