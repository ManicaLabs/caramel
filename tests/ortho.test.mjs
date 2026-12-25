/* Écrire des mots (axe fr.ortho, « Les Lettres envolées ») — js/content/fr/ortho.js, mots-1.js, mots-2.js.
   Toute la banque est relue, question par question : contrat, une seule bonne réponse (recalculée autrement), longueurs, typographie,
   dictionnaire (quand la machine en a un) ; la dictée de la semaine rendue à l'identique ; puis le tirage. */
import { test, assert } from './_t.mjs';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { makeRng } from '../js/core/rng.js';
import { keyOf } from '../js/core/dictee.js';
import { firstSentence } from '../js/games/exercice.js';
import { FAM_RE, LAG, atLevel } from '../js/content/calendar.js';
import * as dictee from '../js/content/fr/dictee.js';
import { MOTS } from '../js/content/fr/mots-1.js';
import { PAREILS, TROUS } from '../js/content/fr/mots-2.js';
import { JUMEAUX } from '../js/content/fr/mots-3.js';
import { axis, gen, CALENDAR, FAMILIES, JUMEAUX_LUS, KINDS, MOTS_LUS, NOTIONS, PAREILS_LUS, TROUS_LUS } from '../js/content/fr/ortho.js';

const SRC = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ids = Object.keys(NOTIONS), date = id => atLevel(NOTIONS[id].at);
const DE = { mots: 'envol', trou: 'trou', pareil: 'homophone', sens: 'homophone' };
const LUS = { mots: MOTS_LUS, trou: TROUS_LUS, pareil: PAREILS_LUS, sens: JUMEAUX_LUS };
const banque = id => { const [q, g] = id.split(':')[1].split('.'); return LUS[q][g]; };
/* toutes les questions de la banque : chaque notion tirée jusqu'à épuisement (200 essais au plus) */
const TOUT = ids.flatMap(id => {
  const kind = DE[id.split(':')[1].split('.')[0]], vus = new Map();
  for (let i = 0; i < 200 && vus.size < banque(id).length; i++) {
    const it = gen(5.6, makeRng(id + i), { notion: id, kind, avoid: new Set(vus.keys()) });
    vus.set(it.key, it);
  }
  return [...vus.values()];
});
const plat = s => s.replace(/[\u00a0\u202f]/g, ' ');
const phrase = (it, x) => plat(it.data.phrase.before + x + it.data.phrase.after);
const entier = s => plat(s).toLowerCase().match(/\p{L}+/gu) || [];
const mots = s => plat(s).replace(/«[^»]*»/g, 'mot').split(' ').filter(w => /[\p{L}\d]/u.test(w)).length;

test('contrat, calendrier, poids : chaque ligne de la banque donne une question', () => {
  assert.equal(axis, 'fr.ortho');
  assert.equal(TOUT.length, ids.reduce((n, id) => n + banque(id).length, 0), 'aucune ligne perdue');
  assert.equal(new Set(TOUT.map(it => it.key)).size, TOUT.length, 'clés uniques');
  for (const it of TOUT) {
    assert.deepEqual([it.axis, it.leitner, it.notions[0]], [axis, false, it.notion], it.key);
    assert.equal(it.ui, it.kind === 'trou' || it.kind === 'homophone' ? 'choix' : 'tuiles', it.key);
    assert.match(it.key, /^fr\.ortho:(envol|trou|homophone):[a-z0-9:._-]+$/, it.key);
    for (const f of ['prompt', 'hint', 'explain']) assert.ok(typeof it[f] === 'string' && it[f].length > 3, it.key + ' : ' + f);
    assert.ok(typeof it.data.phrase.before === 'string' && typeof it.data.phrase.after === 'string', it.key);
    assert.ok(it.data.img || (it.data.phrase.before + it.data.phrase.after).length > 5, it.key + ' : un dessin ou une phrase');
  }
  for (const id of ids) {
    assert.match(id, FAM_RE);
    assert.ok(FAMILIES[NOTIONS[id].fam] && FAMILIES[NOTIONS[id].fam].child && NOTIONS[id].note, id);
    assert.ok(['bo', 'livret', '2019', 'annee', 'courant', 'caramel'].includes(NOTIONS[id].src), id);
  }
  assert.equal(new Set(Object.values(NOTIONS).map(n => n.fam)).size, Object.keys(FAMILIES).length, 'aucune famille vide');
  assert.equal(CALENDAR.notions, NOTIONS);
  for (const f of ['ortho', 'mots-1', 'mots-2', 'mots-3']) assert.ok(statSync(new URL(`../js/content/fr/${f}.js`, import.meta.url)).size <= 60000, f);
});

test('quantité : 60 mots, 40 trous et 40 phrases au moins par classe', () => {
  const n = {};
  for (const id of ids) { const k = NOTIONS[id].at.split('-')[0] + ' ' + id.split(':')[1].split('.')[0]; n[k] = (n[k] || 0) + banque(id).length; }
  for (const c of ['CP', 'CE1', 'CE2', 'CM1', 'CM2']) {
    assert.ok(n[c + ' mots'] >= 60 && n[c + ' trou'] >= 40, c + ' : ' + JSON.stringify(n));
    if (c !== 'CP') assert.ok(n[c + ' pareil'] >= 40, c + ' : ' + n[c + ' pareil']);
  }
});

test('la dictée de la semaine passe à l’identique, et ses clés ne se confondent jamais avec les nôtres', () => {
  const words = [{ w: 'maison', s: 'je rentre à la maison' }, { w: 'Chat' }, { w: 'c’est' }, { w: '  ' }];
  for (const A of [0, 1.2, 5.6, NaN, undefined]) for (const o of [{ word: words[0] }, { word: { w: 'Forêt', s: 'le loup vit dans la forêt' } }, { word: { w: '' } }, { words },
    { words: [] }, { words, avoid: new Set(['fr.ortho:maison']) }, { words, avoid: new Set(words.map(x => keyOf(x.w))) }]) {
    assert.deepEqual(gen(A, null, o), dictee.gen(A, null, o), JSON.stringify(o));
  }
  assert.equal(gen(0, null, { word: { w: 'forêt' } }).key, 'fr.ortho:forêt');
  for (const it of TOUT) assert.ok(it.key.split(':').length > keyOf(it.key).split(':').length, it.key);
  for (const id of ids) { assert.match(id, /\./); assert.notEqual(keyOf(id.split(':')[1]), id); }
  /* une liste rangée dans le profil n'est pas une demande : on joue */
  assert.ok(KINDS.includes(gen(1, makeRng('p'), { profile: { dictee: { words } } }).kind));
});

test('mots : les tuiles suffisent, aucune n’est déjà en ordre, lettres en trop à partir du CE2 seulement', () => {
  for (const [g, texte] of Object.entries(MOTS)) texte.trim().split('\n').forEach((l, i) => {
    const m = MOTS_LUS[g][i], ecrit = l.split('|')[0].replace(/[^\p{L}]/gu, '');
    assert.equal(m.mot, ecrit);
    assert.match(m.mot, /^[a-zàâçéèêëïôùûœ]+$/);
    assert.ok(m.mot.length >= 3 && m.mot.length <= 10, m.mot);
    assert.doesNotMatch(m.mot, /[îû]|^(événement|oignon|nénuphar|clef|clé|cuillère|cuiller|goût|coût|août|igloo|yaourt|relais|chariot|céleri)$/, 'deux orthographes : ' + m.mot);
    const n = date('fr.ortho:mots.' + g);
    assert.ok(n < 2 ? !m.plus.length : m.plus.length >= 1 && m.plus.length <= 2, m.mot + ' : ' + m.plus);
    assert.ok(m.plus.every(x => /^\p{L}$/u.test(x)), m.mot);
    assert.ok(m.note || n < 2, m.mot + ' : à expliquer');
    assert.equal(m.phrase.split('~').length, 2, m.mot);
    assert.ok(!plat(m.phrase).toLowerCase().includes(m.mot), 'la phrase dit le mot : ' + m.mot);
  });
  for (const it of TOUT) if (it.ui === 'tuiles') for (const kind of ['envol', 'dicte']) for (let i = 0; i < 3; i++) {
    const t = i || kind === 'dicte' ? gen(it.A, makeRng(it.key + i), { notion: it.notion, kind }) : it, reste = t.data.tuiles.slice(), mot = t.data.mot;
    assert.equal(t.answer.join(''), mot);
    for (const x of t.answer) { const k = reste.indexOf(x); assert.ok(k >= 0, mot + ' : il manque ' + x); reste.splice(k, 1); }
    const s = t.data.tuiles.join('');
    for (let k = 0; k + 3 <= mot.length; k++) assert.ok(!s.includes(mot.slice(k, k + 3)), mot + ' déjà écrit dans ' + s);
    assert.ok(!entier(t.hint).includes(mot), mot + ' : ' + t.hint);
    assert.ok(t.data.fort.every(k => k < mot.length));
  }
});

test('deux lettres identiques se remplacent l’une l’autre : le moteur compare les lettres, pas les tuiles', () => {
  assert.match(SRC('js/games/exercice.js'), /c\.placed\.every\(\(j, s\) => tuiles\[j\] === c\.item\.answer\[s\]\)/);
  const it = TOUT.find(x => x.data.mot === 'balle'), rangs = it.data.tuiles.flatMap((t, i) => (t === 'l' ? [i] : []));
  assert.equal(rangs.length, 2);
  for (const [a, b] of [rangs, [...rangs].reverse()]) {
    const pose = it.answer.map((x, s) => (s === 2 ? a : s === 3 ? b : it.data.tuiles.indexOf(x)));
    assert.ok(pose.every((j, s) => it.data.tuiles[j] === it.answer[s]));
  }
});

test('trous : le mot se reforme avec la réponse, avec elle seule ; les choix sont des lettres', () => {
  const lignes = Object.values(TROUS).flatMap(t => t.trim().split('\n').map(l => l.split('|')[0].replace(/[^\p{L}]/gu, '')));
  for (const it of TOUT) {
    if (it.kind !== 'trou') continue;
    const { mot, trou: [a, b] } = it.data, avec = x => mot.slice(0, a) + x + mot.slice(b), v = it.choices.map(c => c.value);
    assert.ok(lignes.includes(mot), mot);
    assert.deepEqual(v.filter(x => avec(x) === mot), [it.answer], it.key);
    assert.equal(new Set(v).size, v.length, it.key);
    assert.ok(v.length === 3 || (v.length === 2 && it.notion.endsWith('doubles')), it.key + ' : ' + v);
    assert.ok(v.every(x => /^\p{L}{1,6}$/u.test(x)) && it.choices.every(c => c.label === c.value), it.key);
    assert.ok(mot.length - (b - a) + 1 <= 10, mot + ' : trop de linges');
  }
});

/* la bonne forme, retrouvée d'après les mots voisins (et non d'après la banque) */
const PARTICIPE = /^(fait|enterrée|emporté|construite|caché|accroché|endormi|cachée|levé|roulé|posée|trompé|couché|lavé)$/;
const NOMS = { quel: 'animal livre temps métier', quelle: 'surprise heure poche glace', quels: 'fruits animaux amis', quelles: 'fleurs couleurs histoires' };
const RESOUT = {
  a: (av, ap) => (/^(L[ea] \p{L}+|L’\p{L}+|M[ao]n? \p{L}+|Elle|Papa|Mamie|Il|Il y)$/u.test(av) && ap !== 'voiles' ? 'a' : 'à'),
  et: (av, ap) => (/^(L[ea] \p{L}+|L’\p{L}+|Ce \p{L}+|Mon \p{L}+|Il|Elle|Où)$/u.test(av) && ap !== 'le' ? 'est' : 'et'),
  on: av => (/,$/.test(av) ? 'on' : 'ont'),
  son: av => (/^(Les|Mes|Ces|Où)/.test(av) ? 'sont' : 'son'),
  ou: (av, ap) => (/^(le|la|de|une|à|mardi|inventée)$/.test(ap) && !/^Sais/.test(av) ? 'ou' : 'où'),
  ce: (av, ap) => (/^(dessin|parapluie|papillon|fruit|village|château|chemin|conte|bonnet|bruit)$/.test(ap) ? 'ce' : 'se'),
  ces: (av, ap, tout) => (/-là|là-bas|^À qui/.test(tout) ? 'ces' : 'ses'),
  cest: (av, ap) => (PARTICIPE.test(ap) ? 's’est' : 'c’est'),
  la: (av, ap, tout) => (/~[,.?!]|~ [?!]/.test(tout) ? 'là' : PARTICIPE.test(ap) ? 'l’a' : 'la'),
  leur: (av, ap) => (/(?<!e)s$|es$/.test(ap) && !/je$/.test(av) ? 'leurs' : 'leur'),
  peu: (av, ap) => (/(er|ir|re)$|^(m’aider|me|te)$/.test(ap) && !/^d’/.test(ap) ? (/(^| )([Jj]e|tu)$/.test(av) ? 'peux' : 'peut') : 'peu'),
  sans: (av, ap) => (/^(va|vont|souvient|occupe|moque|sert)$/.test(ap) ? 's’en' : /^(bon|une|venir|prête)$/.test(ap) ? 'sent' : /(dure|a|de|font)$/.test(av) ? 'cent' : 'sans'),
  quel: (av, ap) => Object.keys(NOMS).find(f => NOMS[f].split(' ').includes(ap)) || (/nt$/.test(ap) ? 'qu’elles' : 'qu’elle')
};
test('petits mots pareils : une seule forme convient, retrouvée par les mots voisins ; toutes les formes existent', () => {
  for (const it of TOUT) {
    if (!/:pareil\./.test(it.notion)) continue;
    const g = it.notion.split('.').at(-1), av = plat(it.data.phrase.before).trim(), ap = (/^[-,?!. ]*([\p{L}’]+)/u.exec(plat(it.data.phrase.after)) || [])[1] || '';
    assert.equal(RESOUT[g](av, ap, phrase(it, '~')), it.answer, phrase(it, '~'));
    const v = it.choices.map(c => c.value), formes = Object.values(PAREILS).flatMap(Object.keys);
    assert.ok(v.length >= 2 && v.length <= 4 && new Set(v).size === v.length && v.includes(it.answer), it.key);
    assert.ok(v.every(x => formes.includes(x)), it.key);
    assert.ok(it.data.phrase.before, 'jamais en début de phrase (majuscule) : ' + it.key);
  }
});

test('mots de sens différent : deux phrases par mot au moins, aucune ne contient un autre mot de la famille ; l’aide dit le sens, pas le mot', () => {
  const vus = new Set();
  for (const [g, t] of Object.entries(JUMEAUX)) for (const bloc of t.trim().split('\n\n')) {
    const mots = bloc.split('\n').map(l => l.split('|').map(x => x.trim())), formes = mots.map(m => m[0]);
    assert.ok(formes.length >= 2 && formes.length <= 4 && new Set(formes).size === formes.length, g + ' : ' + formes);
    for (const [f, sens, ...phrases] of mots) {
      assert.ok(!vus.has(f) && sens.length > 5 && phrases.length >= 2, f); vus.add(f);
      for (const p of phrases) { assert.equal(p.split('~').length, 2, p); assert.ok(!formes.some(x => entier(p).includes(x)), p); }
      assert.ok(!entier(sens).includes(f), `${f} : ${sens}`);
    }
  }
  for (const it of TOUT) if (/:sens\./.test(it.notion)) {
    assert.ok(it.choices.length >= 2 && it.choices.length <= 4 && it.choices.some(c => c.value === it.answer), it.key);
    assert.ok(it.data.phrase.before, 'jamais en début de phrase (majuscule) : ' + it.key);
  }
});

test('explication : la première phrase donne la réponse et la raison ; longueurs ; phrases courtes selon la classe', () => {
  const loin = [];
  for (const it of TOUT) {
    const un = plat(firstSentence(it.explain)), lim = date(it.notion) < 2 ? 8 : date(it.notion) < 3 ? 12 : 16;
    assert.ok(it.ui === 'tuiles' ? un.toLowerCase().startsWith(it.data.mot + ' : ') : un.includes(`« ${it.answer} »`), un);
    if (it.kind === 'trou') assert.ok(un.toLowerCase().startsWith(it.data.mot + ' '), un);
    /* « montée », « bonbon », « sonore » : l'indice du groupe mènerait à la mauvaise réponse */
    if (it.kind === 'trou' && /exception|alors que|n’est pas un verbe|mais il vient/.test(it.explain)) assert.ok(/piège|exceptions/.test(it.hint), `${it.data.mot} : ${it.hint}`);
    assert.ok(un.split(' ').length >= 4, un);
    if (it.prompt.length > 60) loin.push('consigne ' + it.prompt);
    if (it.hint.length > 110) loin.push(`indice ${it.hint.length} : ${it.hint}`);
    if (it.explain.length > 160) loin.push(`explication ${it.explain.length} : ${it.explain}`);
    const p = phrase(it, 'x');
    if (mots(p) > lim) loin.push(`${mots(p)} mots (${lim}) : ${p}`);
  }
  assert.deepEqual([...new Set(loin)], []);
  const ph = TOUT.map(it => phrase(it, it.data.mot || it.answer)).filter(p => / /.test(p));
  assert.deepEqual(ph.filter((p, i) => ph.indexOf(p) !== i), [], 'phrases toutes différentes');
});

test('typographie, ton, et rien d’illisible par la voix', () => {
  for (const it of TOUT) {
    const dits = it.say.map(x => (typeof x === 'string' ? x : x.t)), p = phrase(it, it.data.mot || it.answer);
    for (const t of [it.prompt, it.hint, it.explain, ...dits, ...(it.data.phrase.before + it.data.phrase.after ? [p] : [])]) {
      assert.doesNotMatch(t, /['"]|\.\.\.| {2}|[()/]|~|undefined/, t);
      assert.doesNotMatch(plat(t), /\b(faux|fausse|erreur|raté|faute)\b/i, t);
      assert.doesNotMatch(plat(t), /(^|[ ’])(le|la|de|que|se|me|je|ce|du) [aeéèêiouyœ]/i, t);
      assert.match(plat(t).trim(), /[.!?…]( »)?$/, t);
    }
    for (const t of [it.prompt, it.hint, it.explain]) assert.doesNotMatch(t, /[^\u202f][!?;:»]|«[^\u202f]/, t);
    assert.ok(typeof it.say[0] === 'string' && it.say.slice(1).every(x => x.c === true), it.key);
  }
});

/* un mauvais choix qui forme quand même un mot : relus un par un, le dessin ou la phrase l'écarte (« sa pâtée », jamais « sa pâté ») */
const AUTRES_MOTS = {
  robe: 'rode', rose: 'rosse', tête: 'tète', cousin: 'coussin', coussin: 'cousin', poisson: 'poison', bruit: 'bruis', bord: 'bort', surpris: 'surprit',
  gourmand: 'gourmant', marchand: 'marchant', langue: 'lange', jouet: 'gouet', appareil: 'appareille', conseil: 'conseille', sommeil: 'sommeille',
  dictée: 'dicté dicter', montée: 'monté monter', pâtée: 'pâté pâter', allée: 'allé aller', cheminée: 'cheminé cheminer', gelée: 'gelé geler', marché: 'marcher marchée',
  rocher: 'roché rochée', boulanger: 'boulangé boulangée'
};
test('dictionnaire : mots à écrire, mots des phrases, et mots formés par un mauvais choix (si la machine en a un)', () => {
  const f = '/usr/share/dict/french';
  if (!existsSync(f)) return;
  const D = new Set(readFileSync(f, 'utf8').split('\n')), oe = w => w.replace('œ', 'oe').replace('Œ', 'Oe');
  const connu = w => [w, w.toLowerCase(), w.charAt(0).toUpperCase() + w.slice(1)].some(x => D.has(oe(x)));
  for (const it of TOUT) if (it.kind === 'trou') for (const { value: v } of it.choices) {
    const { mot, trou: [a, b] } = it.data, autre = mot.slice(0, a) + v + mot.slice(b);
    assert.ok(v === it.answer || !D.has(autre) || (AUTRES_MOTS[mot] || '').split(' ').includes(autre), `${mot} : « ${v} » donne « ${autre} »`);
  }
  const PROPRES = new Set(['Australie']), inconnus = new Set();
  for (const it of TOUT) {
    if (it.data.mot && !connu(it.data.mot)) inconnus.add(it.data.mot);
    for (const w of phrase(it, it.data.mot || it.answer).match(/\p{L}{2,}/gu) || []) if (!connu(w) && !PROPRES.has(w)) inconnus.add(w);
  }
  assert.deepEqual([...inconnus].filter(w => !/^(aujourd|hui|jusqu)$/.test(w)), []);
});

test('déterminisme ; jamais d’erreur ni de null, quel que soit le niveau ou les options', () => {
  for (const A of [0, 1.45, 3.2, 5.6]) assert.deepEqual(gen(A, makeRng('d'), {}), gen(A, makeRng('d'), {}));
  for (const A of [-1, 0, 5.6, 12, NaN, undefined, null, '2']) for (const o of [undefined, null, {}, { kind: 'rien' }, { notion: 'fr.ortho:rien' }, { locked: new Set(ids) }, { avoid: new Set(TOUT.map(x => x.key)) }]) {
    const it = gen(A, makeRng('x'), o);
    assert.ok(it && it.key && it.A >= 0 && it.A <= 5.6, `${A} ${JSON.stringify(o)}`);
  }
});

test('calendrier : jamais une notion avant sa date ; notion, type et notions verrouillées respectés ; sans voix, pas de dictée', () => {
  for (let A = 0; A <= 5.6; A += 0.1) for (let i = 0; i < 25; i++) {
    const it = gen(A, makeRng(`${A}:${i}`), {});
    assert.ok(date(it.notion) <= A + LAG, `${it.key} à ${A}`);
    const m = gen(A, makeRng(`${A}:${i}`), { muet: true, kind: i % 2 ? 'dicte' : undefined });
    assert.notEqual(m.kind, 'dicte');
    if (i % 2) assert.equal(m.kind, 'envol');
  }
  for (const id of ids) {
    const k = DE[id.split(':')[1].split('.')[0]];
    assert.equal(gen(5, makeRng(id), { notion: id }).notions[0], id);
    assert.equal(gen(5, makeRng(id), { notion: id, kind: k }).kind, k);
    const ferme = new Set([id]);
    for (let i = 0; i < 20; i++) assert.notEqual(gen(date(id) + 0.05, makeRng(id + i), { locked: ferme }).notion, id);
  }
  assert.ok(gen(0.3, makeRng('d'), { kind: 'dicte' }).kind === 'dicte');
});

test('variété : 3 questions par notion, 40 par niveau, 12 tirages sans répétition, plusieurs types', () => {
  for (const id of ids) {
    const vus = new Set(), sujets = new Set();
    for (let i = 0; i < 3; i++) { const it = gen(5, makeRng(id + i), { notion: id, avoid: vus }); assert.equal(it.notion, id); vus.add(it.key); sujets.add(it.data.mot || it.key); }
    assert.equal(sujets.size, 3, id);
  }
  for (let A = 0; A <= 5.6; A += 0.2) {
    const dispo = new Set();
    for (let i = 0; i < 400; i++) dispo.add(gen(A, makeRng(`n${A}:${i}`), {}).key);
    assert.ok(dispo.size >= 40, `${dispo.size} questions au niveau ${A.toFixed(1)}`);
    for (const muet of [false, true]) for (let s = 0; s < 4; s++) {
      const vus = new Set(), sujets = [], types = new Set();
      for (let i = 0; i < 12; i++) { const it = gen(A, makeRng(`${A}:${s}:${i}`), { avoid: vus, muet }); vus.add(it.key); sujets.push(it.key.split(':')[2]); types.add(it.kind); }
      assert.equal(vus.size, 12);
      assert.equal(new Set(sujets).size, 12, sujets.join(' '));
      assert.ok(types.size >= 2, [...types].join());
    }
  }
});
