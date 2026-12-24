/* Compréhension orale (axe fr.comp_oral, « Radio Ferme ») — js/content/fr/comp-oral.js.
   Tous les textes et toutes les questions sont relus : contrat, longueurs par classe, typographie et français, une seule bonne
   réponse, phrase à réécouter juste ; puis le tirage : déterminisme, dates des notions, un texte suivi de ses questions. */
import { test, assert } from './_t.mjs';
import { statSync } from 'node:fs';
import { makeRng } from '../js/core/rng.js';
import { atLevel, declare } from '../js/content/calendar.js';
import { axis, gen, toItem, BANK, TEXTS, KINDS, NOTIONS, FAMILIES, CALENDAR } from '../js/content/fr/comp-oral.js';

const ITEMS = BANK.map((e, i) => toItem(e, makeRng('o' + i)));
const LIM = { CP: [30, 45, 8], CE1: [45, 65, 8], CE2: [65, 90, 12], CM1: [90, 120, 16], CM2: [110, 150, 16] };   /* mots : min, max, par phrase */
const sansTypo = s => s.replace(/[«»\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
const nbMots = s => sansTypo(s).split(' ').filter(w => /[\p{L}\d]/u.test(w)).length;
const dedans = (s, a) => (' ' + sansTypo(s).toLowerCase().replace(/[.,!?:…’]/g, ' ') + ' ').replace(/\s+/g, ' ').includes(' ' + a.toLowerCase().replace(/[.,!?:…’]/g, ' ').trim() + ' ');
const nu = a => a.replace(/^((à |dans |sous |sur |près |pour )?(une?|le|la|les|des|du|de la|deux)|l’|d’une?|de l’|depuis|à|au) /, '');

test('contrat de l’item, clés uniques, poids du module', () => {
  assert.equal(axis, 'fr.comp_oral');
  assert.equal(new Set(BANK.map(e => e.key)).size, BANK.length);
  for (const it of ITEMS) {
    assert.deepEqual([it.axis, it.ui, it.leitner], ['fr.comp_oral', 'choix', false]);
    assert.ok(KINDS.includes(it.kind), it.kind);
    assert.match(it.key, /^fr\.comp_oral:[a-z]+:[1-4]$/, it.key);
    assert.ok(NOTIONS[it.notion] && it.notions[0] === it.notion, it.key);
    assert.ok(it.A >= atLevel(NOTIONS[it.notion].at) && it.A <= 5.6, it.key);
    for (const f of ['prompt', 'answer', 'hint', 'explain']) assert.ok(typeof it[f] === 'string' && it[f], it.key + ' : ' + f);
    const { text, title, sentences, clue } = it.data;
    assert.ok(text === it.key.split(':')[1] && title && sentences.length >= 6, it.key);
    assert.ok(Number.isInteger(clue) && clue >= 0 && clue < sentences.length, it.key + ' : phrase ' + clue);
  }
  for (const k of KINDS) assert.ok(ITEMS.some(it => it.kind === k), 'type jamais servi : ' + k);
  const poids = statSync(new URL('../js/content/fr/comp-oral.js', import.meta.url)).size;
  assert.ok(poids <= 90000, 'module trop lourd : ' + poids);
});

test('textes : 7 par classe au moins, longueur du texte et des phrases, 4 questions dans l’ordre', () => {
  for (const c of Object.keys(LIM)) assert.ok(TEXTS.filter(t => t.classe === c).length >= 7, c);
  const soucis = [];
  for (const t of TEXTS) {
    const [min, max, parPhrase] = LIM[t.classe], n = t.sentences.reduce((s, p) => s + nbMots(p), 0);
    if (n < min || n > max) soucis.push(`${t.id} : ${n} mots`);
    for (const s of t.sentences) if (nbMots(s) > parPhrase) soucis.push(`${t.id} : ${nbMots(s)} mots « ${s} »`);
    if (t.questions.length !== 4) soucis.push(t.id + ' : ' + t.questions.length + ' questions');
    const kinds = t.questions.map(q => q.kind), rangs = t.questions.filter(q => q.kind !== 'inference').map(q => q.clue);
    if (rangs.some((r, i) => i && r < rangs[i - 1])) soucis.push(t.id + ' : questions dans le désordre ' + rangs);
    if (kinds.includes('inference') && kinds.indexOf('inference') !== 3) soucis.push(t.id + ' : l’inférence vient en dernier');
    if (/^(CP|CE1)$/.test(t.classe) && kinds.includes('inference')) soucis.push(t.id + ' : inférence trop tôt');
    if (t.classe === 'CP' && kinds.includes('ordre')) soucis.push(t.id + ' : ordre trop tôt');
    if (/^CM/.test(t.classe) && !kinds.includes('inference')) soucis.push(t.id + ' : pas d’inférence');
  }
  assert.deepEqual(soucis, []);
});

test('choix : 3 au CP, 4 ensuite, tous différents, une seule bonne réponse', () => {
  for (const it of ITEMS) {
    const v = it.choices.map(c => c.value);
    assert.equal(v.length, it.A < 1 ? 3 : 4, it.key);
    assert.equal(new Set(v.map(x => x.toLowerCase())).size, v.length, it.key + ' : ' + v);
    assert.equal(v.filter(x => x === it.answer).length, 1, it.key);
    /* choix courts, et la bonne réponse n'est pas repérable à sa longueur */
    for (const x of v) assert.ok(x.length <= 42, `${it.key} : « ${x} »`);
  }
});

test('longueurs : question 90, indice 110, explication 160', () => {
  const loin = [];
  for (const it of ITEMS) {
    if (it.prompt.length > 90 || !/\u202f\?$/.test(it.prompt)) loin.push(`question : ${it.prompt}`);
    if (it.hint.length > 110) loin.push(`indice ${it.hint.length} : ${it.hint}`);
    if (it.explain.length > 160) loin.push(`explication ${it.explain.length} : ${it.explain}`);
  }
  assert.deepEqual(loin, []);
});

test('typographie et français : espaces, apostrophes, élisions, contractions, rien d’illisible par la voix', () => {
  const V = 'aeiouyàâéèêëîïôöùûœh', soucis = [];
  const elision = new RegExp(`(^|[ ’])(le|la|de|ne|que|se|me|te|je|ce|jusque|lorsque|puisque) [${V}]`, 'i');
  const aspire = /(le|la|de|ce) (hibou|haut|hamster|héros|huit|hêtre|hache|harpe|halle|hérisson|hutte|onze|oui|yoyo|yaourt)/gi;
  for (const it of ITEMS) for (const t of [it.prompt, it.hint, it.explain, it.data.title, ...it.data.sentences, ...it.choices.map(c => c.label)]) {
    const s = sansTypo(t), dis = [];
    if (/ {2}|^\s|\s$/.test(t)) dis.push('espace');
    if (/['"]/.test(t)) dis.push('apostrophe droite');
    if (/[^\u202f][?!:;»]|«[^\u202f]/.test(t)) dis.push('espace fine');
    if ((t.match(/«/g) || []).length !== (t.match(/»/g) || []).length) dis.push('guillemets');
    if (/(^| )((de|à) les?(?! \p{L}+(er|ir|re)(\P{L}|$))|si il) /iu.test(s)) dis.push('contraction');   /* « avant de les voir » est juste */
    if (elision.test(s.replace(aspire, ''))) dis.push('élision');
    if (/[/()[\]*~#|=>\d]/.test(t)) dis.push('signe ou chiffre');
    if (/\b(faux|fausse|erreur|raté)\b/i.test(s)) dis.push('ton');
    if (dis.length) soucis.push(dis + ' : ' + it.key + ' « ' + t + ' »');
  }
  for (const t of TEXTS) for (const s of t.sentences) if (!/^[«\p{Lu}]/u.test(s) || !/([.!?]|»)$/.test(s)) soucis.push(t.id + ' : ' + s);
  assert.deepEqual([...new Set(soucis)], []);
});

test('rien ne souffle la réponse : ni le titre, ni la question, ni l’indice', () => {
  const soucis = [];
  for (const it of ITEMS) for (const f of ['prompt', 'hint']) if (dedans(it[f], nu(it.answer))) soucis.push(`${f} : ${it.key} « ${it[f]} »`);
  for (const it of ITEMS) if (dedans(it.data.title, nu(it.answer))) soucis.push('titre : ' + it.key + ' « ' + it.data.title + ' »');
  assert.deepEqual(soucis, []);
});

test('la phrase à réécouter contient bien la réponse (hors réponses reformulées)', () => {
  /* réponse dite avec d'autres mots : c'est voulu, la liste est à relire à la main */
  const REFORMULE = ['phare:2', 'tarte:3', 'boite:3'];
  const racines = s => sansTypo(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-zœ]+/).filter(w => w.length >= 3).map(w => w.slice(0, 4));
  const outils = new Set(['dans', 'sous', 'pres', 'pour', 'elle', 'une', 'les', 'des', 'tres', 'avec', 'parc', 'juste', 'apre', 'depu', 'tout', 'son', 'ses', 'que']);
  const soucis = [];
  for (const e of BANK) {
    if (e.kind === 'inference') continue;
    const id = e.key.split(':').slice(1).join(':'), ph = new Set(racines(e.sentences[e.clue]));
    const ok = racines(e.answer).filter(w => !outils.has(w)).some(w => ph.has(w));
    if (ok === REFORMULE.includes(id)) soucis.push(`${id} ${ok ? 'à retirer de la liste' : ''} : ${e.answer} / ${e.sentences[e.clue]}`);
    if (!e.explain.includes(e.sentences[e.clue]) && !['bain:2', 'refuge:2', 'meuniere:1'].includes(id)) soucis.push('explication : ' + id);
  }
  assert.deepEqual(soucis, []);
});

test('calendrier : notions et familles déclarées, tirage déterministe et jamais avant la date', () => {
  for (const [id, n] of Object.entries(NOTIONS)) assert.ok(FAMILIES[n.fam] && atLevel(n.at) >= 0 && BANK.some(e => e.notion === id), id);
  assert.equal(declare(CALENDAR), Object.keys(NOTIONS).length);
  for (let i = 0; i <= 56; i++) for (let k = 0; k < 40; k++) {
    const A = i / 10, it = gen(A, makeRng('t' + i + '-' + k));
    assert.ok(it.A <= A + 1e-9 && atLevel(NOTIONS[it.notion].at) <= A + 1e-9, `${it.key} servi à A = ${A}`);
    assert.match(it.key, /:1$/, 'un nouveau texte commence par sa première question');
    if (k < 3) assert.deepEqual(gen(A, makeRng('t' + i + '-' + k)), it);
  }
  for (const A of [-1, 9, NaN, undefined]) assert.ok(gen(A, makeRng(1)).answer);
  for (const kind of KINDS) for (const A of [0, 2.5, 5.6]) assert.equal(gen(A, makeRng(kind), { kind }).kind, kind);
  const locked = new Set(['fr.comp_oral:inference', 'fr.comp_oral:ordre']);
  for (let k = 0; k < 200; k++) assert.ok(!locked.has(gen(k % 6, makeRng('l' + k), { locked, text: TEXTS[k % TEXTS.length].id }).notion));
  assert.ok(gen(3, makeRng(1), { locked: new Set(Object.keys(NOTIONS)) }).answer, 'tout verrouillé : une question quand même');
});

test('une manche : chaque texte est suivi de ses 4 questions dans l’ordre, sans jamais revenir', () => {
  for (let i = 0; i <= 11; i++) for (let g = 0; g < 8; g++) {
    const A = i / 2, rng = makeRng(`d${i}-${g}`), avoid = new Set(), cles = [];
    let text;
    for (let k = 0; k < 40; k++) { const it = gen(A, rng, { avoid, text }); avoid.add(it.key); cles.push(it.key); text = it.data.text; }
    assert.equal(avoid.size, 40, `A = ${A} : 40 questions différentes`);
    cles.forEach((c, k) => assert.equal(Number(c.split(':')[2]), (k % 4) + 1, c));
    assert.equal(new Set(cles.map(c => c.split(':')[1])).size, 10, 'dix textes différents');
  }
  /* tout a été entendu : un autre texte que celui qui vient de finir */
  const tout = new Set(BANK.map(e => e.key));
  for (let k = 0; k < 50; k++) assert.notEqual(gen(5, makeRng(k), { avoid: tout, text: 'cabine' }).data.text, 'cabine');
  /* texte inconnu (ancienne version de la banque) : un nouveau texte */
  assert.ok(gen(2, makeRng(1), { text: 'inconnu' }).answer);
});

test('niveau : surtout des textes de l’année, une révision sur quatre', () => {
  for (const A of [1.8, 2.8, 3.8, 4.8]) {
    const rng = makeRng('r' + A); let vieux = 0;
    for (let k = 0; k < 600; k++) if (gen(A, rng).A <= A - 1 + 1e-9) vieux++;
    assert.ok(vieux > 100 && vieux < 200, `révisions à A = ${A} : ${vieux} sur 600`);
  }
});
