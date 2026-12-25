/* Vocabulaire (axe fr.vocab, « Le Jardin des mots ») — js/content/fr/vocab.js.
   Toute la banque est relue, question par question : contrat, une seule bonne réponse, longueurs, typographie et français,
   vérités du sujet (catégories, contraires et synonymes, familles, préfixes et suffixes, accords, élisions) ; puis le tirage :
   déterminisme, dates des notions, diversité. */
import { test, assert } from './_t.mjs';
import { statSync } from 'node:fs';
import { makeRng } from '../js/core/rng.js';
import { atLevel, declare } from '../js/content/calendar.js';
import { axis, gen, toItem, BANK, KINDS, NOTIONS, FAMILIES, CALENDAR } from '../js/content/fr/vocab.js';

const ITEMS = BANK.filter(e => e.kind !== 'paires').map((e, i) => toItem(e, makeRng('v' + i)));      /* paires : tests/paires.test.mjs */
const sansTypo = s => s.replace(/[«»\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
/* une expression citée entre guillemets compte pour un mot */
const mots = s => sansTypo(s.replace(/«[^»]*»/g, 'mot')).split(' ').filter(w => /[\p{L}\d]/u.test(w));
const phrases = s => s.split(/(?<=[.!?…])\s+/).filter(x => mots(x).length);
const flat = it => sansTypo([it.data.tokens ? it.data.tokens.map(t => t.t + (t.p || '')).join(' ') : ''].join(' '));
const textes = it => [it.prompt, it.say, it.hint, it.explain, ...it.choices.map(c => c.label)].filter(Boolean);

test('contrat de l’item, clés uniques, poids du module', () => {
  assert.equal(axis, 'fr.vocab');
  assert.equal(new Set(BANK.map(e => e.key)).size, BANK.length, 'clés uniques');
  for (const it of ITEMS) {
    assert.deepEqual([it.axis, it.ui, it.leitner], ['fr.vocab', 'choix', false]);
    assert.ok(KINDS.includes(it.kind), it.kind);
    assert.match(it.key, /^fr\.vocab:[a-z]+:[a-z0-9:._-]+$/, it.key);
    assert.ok(NOTIONS[it.notion] && it.notions[0] === it.notion, it.key);
    assert.ok(it.A >= atLevel(NOTIONS[it.notion].at) && it.A <= 5.6, it.key);
    for (const f of ['prompt', 'answer', 'hint', 'explain']) assert.ok(typeof it[f] === 'string' && it[f], it.key + ' : ' + f);
  }
  for (const k of KINDS) assert.ok(BANK.some(e => e.kind === k), 'type jamais servi : ' + k);
  const poids = statSync(new URL('../js/content/fr/vocab.js', import.meta.url)).size;
  assert.ok(poids <= 62000, 'module trop lourd : ' + poids);
});

test('une seule bonne réponse, présente une fois ; choix tous différents', () => {
  for (const it of ITEMS) {
    const v = it.choices.map(c => c.value);
    assert.ok(v.length >= 3 && v.length <= 4, it.key + ' : ' + v.length + ' choix');
    assert.equal(new Set(v.map(x => x.toLowerCase())).size, v.length, it.key + ' : ' + v);
    assert.equal(v.filter(x => x === it.answer).length, 1, it.key);
  }
});

test('dictionnaire, niveaux de langue et définitions (vocab-2.js) : tout est recalculé', () => {
  const de = k => ITEMS.filter(it => it.kind === k), nu = w => w.replace(/^(une?|les?|la) |^l’/, '').toLowerCase();
  const rang = [0.6, 1.2, 2, 2.8, 3.6];                                       /* CP-P4 : 1re lettre … CM1-P4 : 5e */
  for (const it of de('alphabet')) {
    const m = it.choices.map(c => c.value).sort((a, b) => a.localeCompare(b, 'fr')), n = [...m[0]].findIndex((c, i) => m.some(x => x[i] !== c));
    assert.match(m.join(''), /^[a-z]+$/, it.key + ' : un accent brouillerait l’ordre des lettres');
    assert.equal(new Set(m.map(x => x[n])).size, 4, it.key + ' : quatre lettres différentes au même rang');
    assert.equal(it.answer, /dernier/.test(it.prompt) ? m[3] : m[0], it.key);
    assert.ok(Math.abs(it.A - rang[n]) < 1e-9, `${it.key} : rang ${n + 1} à A = ${it.A}`);
  }
  for (const it of de('dico')) assert.ok(it.answer !== it.data.word && it.choices.some(c => c.value === it.data.word), it.key);
  for (const it of de('definition')) assert.ok(!it.data.def.toLowerCase().includes(nu(it.answer)), it.key + ' : la définition dit le mot');
  /* un mot familier ou soutenu l'est partout : il n'est jamais donné comme le mot de tous les jours */
  const marque = new Set(de('niveau').map(it => it.data.word || it.answer));
  for (const it of de('niveau')) if (it.data.word) assert.ok(!marque.has(it.answer), it.key);
});

test('longueurs : consigne 60, indice 110, explication 160 ; phrases courtes selon la classe', () => {
  const max = A => (A < 2 ? 8 : A < 3 ? 12 : 16), loin = [];
  for (const it of ITEMS) {
    if (it.prompt.length > 60) loin.push(`consigne ${it.prompt.length} : ${it.prompt}`);
    if (it.hint.length > 110) loin.push(`indice ${it.hint.length} : ${it.hint}`);
    if (it.explain.length > 160) loin.push(`explication ${it.explain.length} : ${it.explain}`);
    for (const p of [...phrases(it.hint), ...phrases(it.explain), ...phrases(flat(it))]) {
      const n = mots(p).length, lim = max(it.A) + (/ : /.test(sansTypo(p)) ? 6 : 0);   /* « … : la définition » */
      if (n > lim) loin.push(`${it.key} : ${n} mots (${lim}) « ${p} »`);
    }
  }
  assert.deepEqual([...new Set(loin)], []);
});

test('typographie et français : espaces, apostrophes, élisions, contractions, rien d’illisible par la voix', () => {
  const V = 'aeiouyàâéèêëîïôöùûœh', soucis = [];
  const elision = new RegExp(`(^|[ ’])(le|la|de|ne|que|se|me|te|je|ce) [${V}]`, 'i');
  const aspire = /(le|la|de|ce) (hibou|haut|hamster|héros|huit|hêtre|hache|harpe|halle|onze|oui|yoyo|yaourt|hockey|hurlement|hérisson)/i;
  for (const it of ITEMS) for (const t of textes(it)) {
    const s = sansTypo(t), dis = [];
    if (/ {2}|^\s|\s$/.test(t)) dis.push('espace');
    if (/['"]/.test(t)) dis.push('apostrophe droite');
    if (/[^\u202f][?!:;»]|«[^\u202f]/.test(t)) dis.push('espace fine');
    if (/\b(de le|de les|à le|à les|si il)\b/i.test(s)) dis.push('contraction');
    if (elision.test(s.replace(new RegExp(aspire.source, 'gi'), ''))) dis.push('élision');
    if (/[/()[\]*~#|=>]/.test(t)) dis.push('signe');
    if (/\b(faux|fausse|erreur|raté)\b/i.test(s)) dis.push('ton');
    if (dis.length) soucis.push(dis + ' : ' + it.key + ' « ' + t + ' »');
  }
  assert.deepEqual([...new Set(soucis)], []);
});

test('l’indice ne donne jamais la réponse ; l’explication la donne', () => {
  const nu = s => sansTypo(s).toLowerCase().replace(/^(une?|le|la|les|du|de la) |^(de )?l’/, '');
  const soucis = [];
  for (const it of ITEMS) {
    const a = nu(it.answer), dedans = s => (' ' + sansTypo(s).toLowerCase().replace(/[.,!?…’]/g, ' ') + ' ').includes(' ' + a.replace(/[.,!?…’]/g, ' ').trim() + ' ');
    if (dedans(it.hint)) soucis.push('indice : ' + it.key + ' « ' + it.hint + ' »');
    if (it.data.of !== 'categorie' && !dedans(it.explain)) soucis.push('explication : ' + it.key + ' « ' + it.explain + ' »');
  }
  assert.deepEqual(soucis, []);
});

test('catégories : aucun mot montré n’appartient à une mauvaise réponse ; l’intrus n’est pas de la catégorie', () => {
  const membres = {};
  const nu = w => w.replace(/^(une?|les?|la) /, '');                         /* l'intrus se cherche parmi des mots sans article */
  for (const e of BANK) if (e.kind === 'categorie') (membres[e.answer] ||= new Set()).add(e.data.words[0]);
  for (const e of BANK) {
    if (e.kind === 'categorie') for (const w of e.wrong) for (const m of e.data.words) assert.ok(!(membres[w] && membres[w].has(m)), `${m} : ${w} et ${e.answer}`);
    if (e.kind === 'categorie') assert.equal(new Set(e.data.words).size, 3, e.key);
    if (e.kind === 'intrus' && e.data.of !== 'famille') {
      const nus = k => new Set([...membres[k]].map(nu)), groupe = Object.keys(membres).filter(k => e.wrong.every(w => nus(k).has(w)));
      assert.ok(groupe.length || e.data.of !== 'categorie', e.key);
      if (e.data.of === 'categorie') assert.ok([e.answer, ...e.wrong].every(w => nu(w) === w), e.key);
      for (const k of groupe) assert.ok(!nus(k).has(e.answer), `${e.answer} est aussi dans ${k}`);
    }
  }
});

test('contraires et synonymes : la banque ne se contredit pas', () => {
  const nu = s => s.replace(/^(une?|le|la) /, '');
  const syn = new Set(), con = new Set(), P = (a, b) => [nu(a), nu(b)].sort().join('|');
  for (const e of BANK) if (e.data?.word) {
    if (e.kind === 'synonyme') syn.add(P(e.data.word, e.answer));
    if (e.kind === 'contraire') con.add(P(e.data.word, e.answer));
  }
  for (const e of BANK) {
    if (e.kind === 'synonyme') for (const w of e.wrong) assert.ok(!syn.has(P(e.data.word, w)), e.key + ' : ' + w);
    if (e.kind === 'contraire') for (const w of e.wrong) assert.ok(!con.has(P(e.data.word, w)) && !syn.has(P(e.answer, w)), e.key + ' : ' + w);
  }
});

test('dans une phrase : chaque choix s’accorde et s’écrit bien à la place du mot', () => {
  const soucis = [];
  for (const it of ITEMS) {
    if (!it.data.tokens || it.kind === 'dico') continue;                  /* dico : la réponse ne prend pas la place du mot */
    const i = it.data.tokens.findIndex(t => t.on), mot = it.data.tokens[i].t, avant = i ? it.data.tokens[i - 1].t.split(' ').pop().toLowerCase() : '';
    assert.equal(it.data.tokens.filter(t => t.on).length, 1, it.key);
    if (/’$/.test(avant)) soucis.push('article élidé : ' + it.key);
    if (it.kind === 'sens') continue;
    for (const { label } of it.choices) {
      const w = label.split(' ').pop(), voyelle = /^[aeiouyàâéèêîôùûœh]/i.test(label);
      /* au féminin (« la, une, cette… » en dernier avant l'adjectif), chaque choix finit par e */
      const det = ([...it.data.tokens.slice(0, i).map(t => t.t).join(' ').matchAll(/(?:^| )(le|la|un|une|ce|cette|mon)(?= |$)/gi)].pop() || ['', ''])[1];
      const feminin = it.kind !== 'niveau' && /^(la|une|cette)$/i.test(det) && /^(est|très|vraiment|restée|paraît|surface|une|la|cette)$/.test(avant);
      for (const fin of ['nt', 's', ...(feminin ? ['e'] : [])]) if (mot.endsWith(fin) && !/^(lentement|obéissant|marrant|barbant|las)$/.test(mot)) {
        const ok = fin === 's' ? /[sx]$/.test(w) : w.endsWith(fin);
        if (!ok) soucis.push(`accord : ${it.key} ${mot} → ${label}`);
        break;
      }
      if (voyelle && /^(le|la|de|ne|se|que|ce|je|ma|ta|sa|beau|vieux|nouveau)$/.test(avant)) soucis.push(`élision : ${avant} ${label}`);
      if (!voyelle && /^(cet|bel|vieil|nouvel)$/.test(avant)) soucis.push(`élision : ${avant} ${label}`);
    }
  }
  assert.deepEqual(soucis, []);
});

test('familles : l’intrus n’est jamais un membre ; préfixes et suffixes à leur place', () => {
  const fam = {};
  for (const e of BANK) if (e.kind === 'famille') (fam[e.data.word] ||= new Set([e.data.word])).add(e.answer);
  for (const e of BANK) {
    if (e.kind === 'famille') for (const w of e.wrong) assert.ok(!fam[e.data.word].has(w), e.key + ' : ' + w);
    if (e.kind === 'intrus' && e.data.of === 'famille') assert.ok(!e.wrong.includes(e.answer), e.key);
    const dits = s => sansTypo(s).toLowerCase().split(/[ ’,.…]+/);
    if (e.kind === 'prefixe') {
      assert.ok([...dits(e.prompt), ...dits(e.answer)].some(w => w.startsWith(e.data.affix)), e.key);
      assert.ok(dits(e.hint.split(' : ')[0]).filter(w => w.startsWith(e.data.affix)).length >= 2, e.key);
    }
    if (e.kind === 'suffixe') {
      assert.ok(e.answer.endsWith(e.data.affix), e.key);
      assert.ok(dits(e.hint.split(' : ')[0]).filter(w => w.endsWith(e.data.affix)).length >= 2, e.key);
    }
  }
});

test('mots à plusieurs sens : le mot est dans chaque phrase, tous les sens diffèrent', () => {
  for (const it of ITEMS) if (it.kind === 'sens') {
    if (it.data.mode === 'sens') assert.equal(it.data.tokens.find(t => t.on).t.toLowerCase(), it.data.word, it.key);
    else for (const c of it.choices) assert.ok(sansTypo(c.label).toLowerCase().split(/[ ,.’]+/).includes(it.data.word), it.key + ' : ' + c.label);
  }
});

test('calendrier : notions et familles déclarées, tirage déterministe et jamais avant la date', () => {
  for (const [id, n] of Object.entries(NOTIONS)) assert.ok(FAMILIES[n.fam] && atLevel(n.at) >= 0 && BANK.some(e => e.notion === id), id);
  assert.equal(declare(CALENDAR), Object.keys(NOTIONS).length);
  for (let i = 0; i <= 56; i++) for (let k = 0; k < 40; k++) {
    const A = i / 10, it = gen(A, makeRng('t' + i + '-' + k));
    assert.ok(it.A <= A + 1e-9 && atLevel(NOTIONS[it.notion].at) <= A + 1e-9, `${it.key} servi à A = ${A}`);
    if (k < 3) assert.deepEqual(gen(A, makeRng('t' + i + '-' + k)), it);
  }
  for (const A of [-1, 9, NaN, undefined]) assert.ok(gen(A, makeRng(1)).answer);
  for (const kind of KINDS) for (const A of [0, 2.5, 5.6]) assert.equal(gen(A, makeRng(kind), { kind }).kind, kind);
  const locked = new Set(['fr.vocab:categorie', 'fr.vocab:figure']);
  for (let k = 0; k < 200; k++) assert.ok(!locked.has(gen(k % 6, makeRng('l' + k), { locked }).notion));
  assert.ok(gen(3, makeRng(1), { locked: new Set(Object.keys(NOTIONS)) }).answer, 'tout verrouillé : une question quand même');
});

test('diversité : 12 tirages sans sujet répété, 40 questions par niveau, une révision sur quatre', () => {
  for (let i = 0; i <= 11; i++) for (let g = 0; g < 8; g++) {
    const A = i / 2, rng = makeRng(`d${i}-${g}`), avoid = new Set(), sujets = [];
    for (let k = 0; k < 12; k++) { const it = gen(A, rng, { avoid }); avoid.add(it.key); sujets.push(it.key.split(':')[2]); }
    assert.equal(new Set(sujets).size, 12, `A = ${A} : ${sujets}`);
    for (let k = 12; k < 40; k++) avoid.add(gen(A, rng, { avoid }).key);
    assert.equal(avoid.size, 40, 'A = ' + A);
  }
  for (const A of [2.5, 3.5, 4.5]) {
    const rng = makeRng('r' + A); let vieux = 0;
    for (let k = 0; k < 600; k++) if (gen(A, rng).A <= A - 1 + 1e-9) vieux++;
    assert.ok(vieux > 100 && vieux < 200, `révisions à A = ${A} : ${vieux} sur 600`);
  }
  /* fin de CM2 : tout le CM2 reste au premier plan, sans revenir aux mots du CP */
  const rng = makeRng('fin'), n = {};
  for (let k = 0; k < 800; k++) { const it = gen(5.4, rng); n[it.notion] = (n[it.notion] || 0) + 1; assert.ok(it.A > 1.9, it.key); }
  assert.ok(Math.max(...Object.values(n)) < 160, JSON.stringify(n));
});
