/* Nature des mots (axe fr.classes, « Le Marché aux mots ») — js/content/fr/classes.js, et la banque annotée phrases.js.
   Chaque question possible est construite une fois, puis A de 0 à 5,6 × 40 graines : contrat de l'item, une seule bonne
   réponse (nature relue dans la banque), aucune notion avant sa date, diversité, longueurs, typographie et français. */
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { atLevel } from '../js/content/calendar.js';
import { PHRASES, NATURES, FONCTIONS, QUESTIONS, joindre } from '../js/content/fr/phrases.js';
import { hasVerb, conjugate, TENSES } from '../js/content/fr/verbs.js';
import { axis, gen, NOTIONS, FAMILIES, CALENDAR, KINDS, _specs, _item } from '../js/content/fr/classes.js';

const date = id => atLevel(NOTIONS[id].at), DATES = Object.keys(NOTIONS).map(date), PREMIER = Math.min(...DATES);
const seuil = A => Math.min(A, Math.max(...DATES) + 0.5) - 1.5 - 1e-9;         /* en dessous : notion révisée */
const TOUT = _specs.map((s, i) => [5.6, _item(s, 5.6, makeRng('t' + i))]);
const TIRAGES = [];
for (let i = 0; i <= 56; i++) for (let g = 0; g < 40; g++) TIRAGES.push([i / 10, gen(i / 10, makeRng(`c${i}-${g}`))]);
const ITEMS = [...TOUT, ...TIRAGES];
const phraseDe = it => PHRASES.find(p => p.id === it.key.split(':')[2]);
const NOTION_DE = { 'nom': 'nom', 'verbe': 'verbe', 'déterminant': 'determinant', 'adjectif': 'adjectif', 'pronom': 'pronom',
  'adverbe': 'adverbe', 'conjonction de coordination': 'conjonction', 'préposition': 'preposition', 'conjonction de subordination': 'subordination' };

test('classes : contrat de l’item, une seule bonne réponse, aucune notion avant sa date', () => {
  assert.equal(axis, 'fr.classes');
  assert.deepEqual(CALENDAR, { notions: NOTIONS, families: FAMILIES });
  for (const [id, n] of Object.entries(NOTIONS)) {
    assert.match(id, /^fr\.classes:[A-Za-z0-9_.-]{1,40}$/);
    assert.ok(FAMILIES[n.fam] && FAMILIES[n.fam].child && FAMILIES[n.fam].adult && FAMILIES[n.fam].icon, id);
    assert.ok(['bo', 'livret', '2019', 'annee', 'courant', 'caramel'].includes(n.src), id);
  }
  assert.equal(new Set(_specs.map(s => s.key)).size, _specs.length, 'clés uniques');
  for (const [A, it] of ITEMS) {
    const ou = `${it.key} (A = ${A})`;
    assert.equal(it.axis, axis, ou);
    assert.ok(KINDS.includes(it.kind), ou);
    assert.match(it.key, /^fr\.classes:[a-z0-9:._-]+$/, ou);
    assert.ok(it.notions.includes(it.notion) && it.notions.every(n => NOTIONS[n]), ou);
    assert.equal(it.leitner, false, ou);
    assert.ok(it.prompt.length <= 60 && it.hint.length <= 110 && it.explain.length <= 160, `${ou} : ${it.explain.length}`);
    assert.ok(it.A <= Math.max(A, PREMIER) + 1e-9, `${ou} : question de niveau ${it.A}`);
    assert.ok(it.A >= Math.max(...it.notions.map(date)) - 1e-9, `${ou} : avant sa notion`);
    if (it.ui === 'choix') {
      const v = it.choices.map(c => c.value);
      assert.ok(v.length >= 2 && v.length <= 4 && new Set(v).size === v.length, ou);
      assert.ok(it.choices.every(c => c.label === c.value), ou);
      assert.ok(v.includes(it.answer), ou);
    } else if (it.ui === 'geste') assert.ok(it.kind === 'tous' && /^\d+(,\d+)+$/.test(it.answer) && !it.data.tokens.some(t => t.on), ou);
    else {
      assert.equal(it.ui, 'phrase', ou);
      assert.ok(Number.isInteger(it.answer) && it.data.tokens[it.answer], ou);
      assert.ok(!it.data.tokens.some(t => t.on), ou);
    }
  }
});

test('classes : déterminisme, options kind, locked et avoid, tout A accepté', () => {
  for (const A of [0, 0.7, 1.5, 2.6, 3.8, 5.6]) assert.deepEqual(gen(A, makeRng('d' + A)), gen(A, makeRng('d' + A)));
  for (const A of [-1, NaN, undefined, 9]) assert.ok(gen(A, makeRng('x')).key);
  for (const kind of KINDS) for (let A = 0; A <= 5.6; A += 0.4) assert.equal(gen(A, makeRng(kind + A), { kind }).kind, kind);
  const locked = new Set(['fr.classes:adverbe', 'fr.classes:preposition', 'fr.classes:pronom']);
  for (let g = 0; g < 200; g++) {
    const it = gen(5, makeRng('l' + g), { locked });
    assert.ok(!it.notions.some(n => locked.has(n)), it.key);
    if (it.kind === 'panier') for (const c of it.choices) assert.ok(!locked.has('fr.classes:' + NOTION_DE[c.value]), it.key + ' ' + c.value);
  }
  assert.ok(gen(1, makeRng('tout'), { avoid: new Set(_specs.map(s => s.key)), locked: new Set(Object.keys(NOTIONS)) }).key);
});

test('classes : 12 tirages sans répétition, 40 questions à chaque demi-niveau, un quart de révision', () => {
  for (let A = 0; A <= 5.6; A += 0.5) {
    const recentes = _specs.filter(s => s.L <= Math.max(A, PREMIER) + 1e-9 && s.N >= seuil(A));
    assert.ok(recentes.length >= 40, `A = ${A} : ${recentes.length}`);
    for (let g = 0; g < 8; g++) {
      const rng = makeRng(`v${A}-${g}`), avoid = new Set(), supports = new Set();
      for (let i = 0; i < 12; i++) { const it = gen(A, rng, { avoid }); avoid.add(it.key); supports.add(it.key.split(':')[2]); }
      assert.equal(avoid.size, 12, 'A = ' + A);
      assert.equal(supports.size, 12, 'jamais deux fois la même phrase, A = ' + A);
    }
  }
  const hauts = TIRAGES.filter(([A]) => A >= 3.5), revus = hauts.filter(([A, it]) => date(it.notion) < seuil(A));
  assert.ok(Math.abs(revus.length / hauts.length - 0.25) < 0.06, `révision : ${revus.length / hauts.length}`);
});

test('classes, panier : la nature vient de la banque, les autres natures sont déjà vues', () => {
  for (const [A, it] of ITEMS.filter(([, it]) => it.kind === 'panier')) {
    const ph = phraseDe(it), rang = it.data.tokens.findIndex(t => t.on);
    assert.equal(it.data.tokens.filter(t => t.on).length, 1, it.key);
    assert.equal(joindre(it.data.tokens), ph.texte, it.key);
    assert.equal(it.answer, NATURES[ph.mots[rang].n], it.key);
    assert.ok(!it.data.tokens[rang].t.includes(' ') || ph.mots[rang].n === 'u', it.key);   /* « parce que » : une seule conjonction */
    for (const c of it.choices) assert.ok(date('fr.classes:' + NOTION_DE[c.value]) <= Math.max(A, PREMIER) + 1e-9, `${it.key} ${c.value} à ${A}`);
    if (A >= 1.8) assert.ok(it.choices.length >= 3, `${it.key} : ${it.choices.length} choix à ${A}`);
  }
});

/* la sorte de chaque déterminant, écrite à la main, sans regarder le générateur */
const SORTE = { le: 'article défini', la: 'article défini', 'l’': 'article défini', les: 'article défini', un: 'article indéfini', une: 'article indéfini', des: 'article indéfini',
  ...Object.fromEntries('mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs'.split(' ').map(x => [x, 'déterminant possessif'])),
  ce: 'déterminant démonstratif', cet: 'déterminant démonstratif', cette: 'déterminant démonstratif', ces: 'déterminant démonstratif' };
test('classes, sorte : article, possessif ou démonstratif ; chaque réponse sort aussi souvent', () => {
  const nb = {};
  for (const [A, it] of ITEMS.filter(([, it]) => it.kind === 'sorte')) {
    const ph = phraseDe(it), rang = it.data.tokens.findIndex(t => t.on), m = ph.mots[rang];
    assert.equal(m.n, 'd', it.key);                                          /* « leur montre », « des » = de + les : pas des déterminants */
    assert.equal(it.answer, SORTE[m.t.toLowerCase()], it.key);
    assert.deepEqual(it.choices.map(c => c.value).sort(), [...new Set(Object.values(SORTE))].sort(), it.key);
    assert.ok(A >= date('fr.classes:determinant.sorte') - 1e-9, `${it.key} à ${A}`);
  }
  const rng = makeRng('sortes');
  for (let i = 0; i < 400; i++) { const it = gen(3.8, rng, { kind: 'sorte' }); nb[it.answer] = (nb[it.answer] || 0) + 1; }
  assert.ok(Object.keys(nb).length === 4 && Object.values(nb).every(n => n > 60 && n < 140), JSON.stringify(nb));
});

test('classes, nom propre : majuscule au milieu d’une phrase, piège du premier mot, chaque réponse sort aussi souvent', () => {
  const n = { 'nom propre': 0, 'nom commun': 0, 'pas un nom': 0 }, pieges = new Set();
  for (const [, it] of TOUT.filter(([, x]) => x.kind === 'propre')) {
    const { tokens } = it.data, on = tokens.filter(t => t.on), rang = tokens.indexOf(on[0]), grand = /^\p{Lu}/u.test(on[0].t), texte = joindre(tokens);
    assert.equal(on.length, 1, texte);
    assert.match(texte, /^\p{Lu}[^*]*[.?!]$/u, texte);
    assert.equal(grand, it.answer === 'nom propre' || rang === 0, texte);
    if (!rang && it.answer !== 'nom propre') { pieges.add(it.answer); assert.match(it.explain, /début de la phrase\.$/, texte); }
    assert.ok(tokens.length <= (it.A < 2 ? 8 : it.A < 3 ? 12 : 16), texte);
    assert.equal(it.explain.includes(it.answer.replace('pas un nom', 'n’est pas un nom').replace(/^nom commun$/, 'commun')), true, it.explain);
  }
  assert.equal(pieges.size, 2, 'un nom commun et un autre mot en tête de phrase');
  for (let g = 0; g < 600; g++) n[gen(2.4, makeRng('np' + g), { kind: 'propre' }).answer]++;
  for (const [r, k] of Object.entries(n)) assert.ok(k > 150 && k < 250, `${r} : ${k}`);
});

test('classes, subordination : le mot devant une proposition qui ne tient pas seule, « parce que » en un seul panier', () => {
  const vus = new Set();
  for (const s of _specs.filter(s => s.notions[0] === 'fr.classes:subordination')) {
    const it = _item(s, 4.6, makeRng(s.key)), mot = s.m.t.toLowerCase();
    assert.ok(['quand', 'parce que', 'que', 'si', 'lorsque', 'comme', 'puisque'].includes(mot), mot);
    assert.match(it.explain, new RegExp(`«\u202F${mot} [^»]*\u202F» ne peut pas exister`), it.explain);
    if (it.kind === 'panier') assert.ok(it.choices.some(c => c.value === 'conjonction de coordination'), it.key);
    vus.add(mot);
  }
  assert.equal(vus.size, 7);
  for (let i = 0; i < 200; i++) assert.ok(!(gen(4.2, makeRng('av' + i)).choices || []).some(c => /subordination/.test(c.value)), 'pas avant sa période');
});

test('classes, trouve : un seul mot de cette nature dans la phrase', () => {
  for (const [, it] of ITEMS.filter(([, it]) => it.kind === 'trouve')) {
    const ph = phraseDe(it), rangs = ph.mots.map((m, i) => (NATURES[m.n] === it.data.nature ? i : -1)).filter(i => i >= 0);
    assert.deepEqual(rangs, [it.answer], `${it.key} : ${ph.texte}`);
    assert.ok(it.prompt.includes(it.data.nature), it.prompt);
    /* « Touche le verbe. » : pas d'infinitif ; « Touche le déterminant. », « Touche la préposition. » : pas de « du », « au » */
    const codes = ph.mots.map(m => m.n).join('');
    if (it.data.nature === 'verbe') assert.ok(!codes.includes('i'), ph.texte);
    if (/^(dét|prép)/.test(it.data.nature)) assert.ok(!codes.includes('k'), ph.texte);
  }
});

test('classes, tous : tous les mots de cette nature, et eux seuls ; l’indice dit combien', () => {
  const vus = new Set();
  for (const s of _specs.filter(x => x.kind === 'tous')) {
    const it = _item(s, s.L, makeRng(s.key)), l = it.answer.split(',').map(Number), { nature, nb } = it.data;
    assert.deepEqual(l, s.ph.mots.flatMap((m, i) => (NATURES[m.n] === nature ? [i] : [])), it.key);
    assert.ok(l.length === nb && nb >= 2 && nb <= 4 && it.hint.startsWith(`Il y en a ${nb}.`) && it.explain.startsWith(`Il y a ${nb} `), it.key);
    assert.ok(!(nature === 'verbe' && s.ph.mots.some(m => m.n === 'i')) && !(/^(dét|pré)/.test(nature) && s.ph.mots.some(m => 'kx'.includes(m.n))), 'discutable : ' + it.key);
    vus.add(nature);
  }
  assert.ok(vus.size >= 6, [...vus].join(', '));
});

test('classes, intrus : trois mots d’une nature, un d’une autre, jamais un mot à deux natures', () => {
  const nature = new Map();                                                  /* mot → nature annoncée par les questions */
  for (const s of _specs.filter(s => s.kind === 'intrus')) {
    assert.notEqual(s.id, s.autre);
    for (const [mots, id] of [[s.trio, s.id], [[s.intrus], s.autre]]) for (const m of mots) {
      assert.equal(nature.get(m) || id, id, `« ${m} » a deux natures`);
      nature.set(m, id);
    }
  }
  for (const m of PHRASES.flatMap(p => p.mots)) {
    const dit = nature.get(m.t.toLowerCase());
    if (dit && NATURES[m.n]) assert.equal(NOTION_DE[NATURES[m.n]], dit, `« ${m.t} » dans la banque`);
  }
  for (const [, it] of ITEMS.filter(([, it]) => it.kind === 'intrus')) {
    const autres = it.choices.map(c => c.value).filter(v => v !== it.answer).map(v => nature.get(v));
    assert.equal(it.choices.length, 4, it.key);
    assert.ok(autres.every(n => n === autres[0]) && nature.get(it.answer) !== autres[0], it.key);
  }
});

test('classes : typographie, élisions, ton ; l’indice ne donne pas la réponse', () => {
  for (const [, it] of ITEMS) {
    const phrase = it.data.tokens ? joindre(it.data.tokens) : it.prompt;
    for (const t of [it.prompt, it.say, it.hint, it.explain, phrase]) {
      const ou = `${it.key} : ${t}`;
      assert.ok(t === t.trim() && !/\s\s/.test(t) && /[.?!]$/.test(t), ou);
      assert.ok(!/['"/()]|\.\.\.|undefined|null/.test(t), ou);
      assert.ok(!/«[^\u202F]|[^\u202F][»?!:;]/.test(t), ou);
      assert.ok(!/(^|[\s’])(de les?|à les?|si ils?)\s/i.test(t), ou);
      assert.ok(!/(^|\s)(le|la|de|je|ne|se|me|te|que) [aeiouyàâéèêîôœ]/i.test(t), ou);
      assert.ok(!/\b(faux|fausse|erreur|raté)/i.test(t), ou);
      assert.ok(!/comment est «\u202F(les|ces|mes|des)\s/.test(t), ou);
    }
    const mot = it.ui === 'phrase' ? it.data.tokens[it.answer].t : it.answer;
    assert.ok(!it.hint.includes(`«\u202F${mot}\u202F»`), `${it.key} : ${it.hint}`);
    if (it.kind === 'panier') assert.ok(!new RegExp(`(^|\\s)${it.answer}(\\s|$)`).test(it.hint), `${it.key} : ${it.hint}`);
    /* « dis … à la place de ce mot » : jamais le mot lui-même (« petit » pour « petite ») */
    const nu = t => t.toLowerCase().replace(/e?s?$/, ''), lui = it.kind === 'panier' && it.data.tokens.find(t => t.on).t;
    if (lui && /à (la|sa) place/.test(it.hint)) assert.ok(![...it.hint.matchAll(/«\u202F(.*?)\u202F»/g)].some(m => nu(m[1]) === nu(lui)), `${it.key} : ${it.hint}`);
  }
});

/* ---------- la banque de phrases ---------- */
test('banque : 40 phrases par classe, longueurs, un sujet et un verbe par proposition, codes connus', () => {
  assert.equal(new Set(PHRASES.map(p => p.id)).size, PHRASES.length);
  for (const [bas, mots] of [[1, 8], [2, 12], [3, 16], [4, 16]]) {
    const l = PHRASES.filter(p => Math.floor(p.A) === bas);
    assert.ok(l.length >= 40, `niveau ${bas} : ${l.length} phrases`);
    for (const p of l) assert.ok(p.texte.split(/[\s’]+/).length <= mots + 1, p.texte);   /* « l’eau » : un mot de plus */
  }
  for (const p of PHRASES) {
    assert.match(p.texte, /^[A-ZÀÉ].*[.?]$/, p.texte);
    assert.equal(joindre(p.groupes), p.texte);
    assert.ok(p.mots.every(m => NATURES[m.n] || 'ikx'.includes(m.n)), p.texte);
    assert.ok(p.groupes.every(g => FONCTIONS[g.f] || QUESTIONS[g.f] || g.f === '-'), p.texte);
    const n = f => p.groupes.filter(g => g.f === f).length;
    assert.ok(n('V') >= 1 && n('S') === n('V') && n('V') === n('-') + 1, p.texte);
    assert.equal(p.mots.filter(m => m.n === 'v').length, n('V'), p.texte);
  }
});

test('banque : genre et nombre des sujets, accord du verbe recalculé', () => {
  const DETS = { le: 'ms', un: 'ms', mon: 'ms', ce: 'ms', la: 'fs', une: 'fs', ma: 'fs', cette: 'fs', les: 'p', des: 'p', mes: 'p', ces: 'p' };
  const PERS = { je: '1s', tu: '2s', il: '3s', elle: '3s', nous: '1p', vous: '2p', ils: '3p', elles: '3p' };
  let connus = 0;
  for (const p of PHRASES) for (let i = 0, S = null; i < p.groupes.length; i++) {
    const g = p.groupes[i];
    if (g.f !== 'V') continue;
    /* le sujet de la proposition : le plus proche du verbe, avant (d'abord) ou après, sans franchir la conjonction */
    const debut = p.groupes.findLastIndex((x, k) => k < i && x.f === '-') + 1, fin = p.groupes.findIndex((x, k) => k > i && x.f === '-');
    S = p.groupes.map((x, k) => [Math.abs(k - i) + (k > i ? 0.5 : 0), x, k]).filter(([, x, k]) => x.f === 'S' && k >= debut && (fin < 0 || k < fin)).sort((x, y) => x[0] - y[0])[0][1];
    const tete = S.mots[0].t.toLowerCase(), multi = S.mots.some(m => m.n === 'c');
    if (S.gn && !multi && DETS[tete]) assert.ok(DETS[tete] === S.gn || (DETS[tete] === 'p' && S.gn[1] === 'p'), p.texte + ' ' + S.gn);
    if (multi) assert.equal(S.gn[1], 'p', p.texte);
    const pers = PERS[tete] || (S.gn[1] === 'p' ? '3p' : '3s'), v = g.mots.at(-1), forme = v.t.toLowerCase().replace(/-$/, '');
    if (pers === '3p') assert.match(forme, /nt( \S+)?$/, p.texte);
    else assert.doesNotMatch(forme, /(?<!i)ent$|ont$|aient /, p.texte);                /* « devient » : singulier */
    if (!hasVerb(v.inf)) continue;
    connus++;
    const formes = TENSES.map(t => conjugate(v.inf, t, pers, { g: S.gn && S.gn[0] === 'f' ? 'f' : 'm' })).flat().map(x => String(x && x.form || x));
    assert.ok(formes.some(x => x === forme || x.endsWith(' ' + forme) || x.endsWith('’' + forme)), `${p.texte} : ${forme} / ${formes}`);
  }
  assert.ok(connus >= 40, 'verbes recalculés : ' + connus);
});
