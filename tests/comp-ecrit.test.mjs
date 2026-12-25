/* Comprendre un texte lu (axe fr.comp_ecrit, « Le Détective du ranch ») — js/content/fr/comp-ecrit.js, textes-1.js à textes-3.js.
   Tous les textes et toutes les questions sont relus : contrat, longueurs par classe, indices justes, typographie et français, réponse
   qu'on ne devine pas sans lire ; puis le tirage : déterminisme, dates, un texte suivi de ses 4 questions, notion demandée, textes déjà lus. */
import { test, assert } from './_t.mjs';
import { statSync } from 'node:fs';
import { makeRng } from '../js/core/rng.js';
import { frTypo } from '../js/core/util.js';
import { atLevel, declare } from '../js/content/calendar.js';
import { axis, gen, toItem, BANK, TEXTS, KINDS, NOTIONS, FAMILIES, CALENDAR } from '../js/content/fr/comp-ecrit.js';

const ITEMS = BANK.map((e, i) => toItem(e, makeRng('d' + i)));
/* mots : minimum, maximum, par phrase, textes au moins ; CP : les petits textes très faciles servis au CE1 */
const LIM = { CP: [25, 40, 8, 4], CE1: [45, 70, 8, 9], CE2: [80, 120, 12, 9], CM1: [130, 180, 16, 9], CM2: [180, 250, 16, 9] };
const classeDe = t => t.at.split('-')[0];
const sansTypo = s => s.replace(/[«»\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
const nbMots = s => sansTypo(s).split(' ').filter(w => /[\p{L}\d]/u.test(w)).length;
const mots = s => ' ' + sansTypo(s).toLowerCase().replace(/[.,!?:;…’–-]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
const dedans = (s, a) => mots(s).includes(mots(a));
/* la réponse sans son petit mot de tête : « dans un chapeau » → « chapeau » */
const nu = a => a.replace(/^((à |dans |sous |sur |avec |pour |de |des |au bord )?(une?|le|la|les|des|du|de la|ses?|sa|son)|l’|d’une?|de l’|à l’|à|au) /i, '');
const racines = s => sansTypo(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-zœ]+/).filter(w => w.length >= 3).map(w => w.slice(0, 4));
const id = it => it.key.split(':').slice(1).join(':');

test('contrat de l’item, clés uniques, poids des modules', () => {
  assert.equal(axis, 'fr.comp_ecrit');
  assert.equal(new Set(BANK.map(e => e.key)).size, BANK.length);
  for (const it of ITEMS) {
    assert.deepEqual([it.axis, it.leitner, it.notions], ['fr.comp_ecrit', false, ['fr.comp_ecrit:' + it.kind]], it.key);
    assert.equal(it.ui, { preuve: 'geste', ordre: 'tuiles' }[it.kind] || 'choix', it.key);
    assert.match(it.key, /^fr\.comp_ecrit:[a-z]+:[1-4]$/);
    assert.ok(it.A >= atLevel(NOTIONS[it.notion].at) && it.A <= 5.6, it.key);
    for (const f of ['prompt', 'hint', 'explain']) assert.ok(typeof it[f] === 'string' && it[f], it.key + ' : ' + f);
    const { text, title, genre, lignes, indices } = it.data;
    assert.ok(text === it.key.split(':')[1] && title && genre && lignes.length >= 6, it.key);
    assert.ok(indices.length && indices.every(i => Number.isInteger(i) && lignes[i]), it.key + ' : ' + indices);
    assert.ok(indices.every(i => lignes[i].b !== 'titre') || it.kind === 'idee' || it.kind === 'partie' || id(it) === 'carnet:1', it.key + ' : un petit titre ne prouve rien');
    assert.ok(lignes[indices[0]].b !== 'titre', it.key + ' : la feuille montre une phrase');
  }
  for (const k of KINDS) assert.ok(ITEMS.some(it => it.kind === k), 'type jamais servi : ' + k);
  for (const f of ['comp-ecrit', 'textes-1', 'textes-2', 'textes-3']) {
    const poids = statSync(new URL(`../js/content/fr/${f}.js`, import.meta.url)).size;
    assert.ok(poids <= 60000, `${f} trop lourd : ${poids}`);
  }
});

test('textes : neuf par classe au moins, longueur du texte et des phrases, genres variés, 4 questions', () => {
  const soucis = [];
  for (const [c, [min, max, parPhrase, nb]] of Object.entries(LIM)) {
    const ts = TEXTS.filter(t => classeDe(t) === c);
    if (ts.length < nb) soucis.push(`${c} : ${ts.length} textes`);
    if (c !== 'CP' && new Set(ts.map(t => t.genre)).size < 6) soucis.push(c + ' : genres peu variés');
    for (const t of ts) {
      const n = t.lignes.reduce((s, l) => s + nbMots(l.t), 0), kinds = t.questions.map(q => q.kind);
      if (n < min || n > max) soucis.push(`${t.id} : ${n} mots`);
      for (const l of t.lignes) if (nbMots(l.t) > parPhrase) soucis.push(`${t.id} : ${nbMots(l.t)} mots « ${l.t} »`);
      if (kinds.length !== 4) soucis.push(`${t.id} : ${kinds.length} questions`);
      if (!kinds.includes('infere')) soucis.push(t.id + ' : pas d’inférence');
      if (!kinds.some(k => /^(info|preuve|partie)$/.test(k))) soucis.push(t.id + ' : rien à retrouver dans le texte');
      if (new Set(kinds).size < 3) soucis.push(t.id + ' : questions peu variées ' + kinds);
    }
  }
  assert.deepEqual(soucis, []);
  assert.equal(new Set(TEXTS.map(t => t.title)).size, TEXTS.length, 'titres tous différents');
});

test('mot encadré : là où la question le cherche', () => {
  for (const it of ITEMS) {
    const { mot, lignes, indices } = it.data;
    assert.equal(!!mot, it.kind === 'reprise' || (it.kind === 'mot' && !!mot), it.key);
    if (it.kind === 'reprise') assert.ok(mot, it.key + ' : [mot] oublié dans le texte');
    if (!mot) continue;
    const m = lignes[mot.rang].t.slice(mot.debut, mot.fin);
    assert.ok(m && !/[[\]{}]/.test(m) && !/^\s|\s$/.test(m), `${it.key} : « ${m} »`);
    assert.ok(indices.includes(mot.rang), `${it.key} : « ${m} » n'est pas dans le passage montré`);
    /* reprise : le mot tel quel dans la question ; mot : au moins sa racine (« pétris » → « pétrir ») */
    if (it.kind === 'reprise') assert.ok(dedans(it.prompt, m), `${it.key} : « ${m} » absent de « ${it.prompt} »`);
    else assert.ok(racines(m).some(r => racines(it.prompt).some(x => x.slice(0, 3) === r.slice(0, 3))), `${it.key} : « ${m} » / « ${it.prompt} »`);
  }
  for (const t of TEXTS) for (const l of t.lignes) assert.ok(!/[[\]{}]/.test(l.t), t.id + ' : ' + l.t);
});

test('réponses : 4 choix différents et une seule bonne ; preuves et tuiles justes', () => {
  for (const it of ITEMS) {
    if (it.ui === 'choix') {
      const v = it.choices.map(c => c.value);
      assert.equal(v.length, 4, it.key);
      assert.equal(new Set(v.map(x => x.toLowerCase())).size, 4, it.key + ' : ' + v);
      assert.equal(v.filter(x => x === it.answer).length, 1, it.key);
      for (const x of v) assert.ok(x.length <= 34, `${it.key} : « ${x} » (${x.length})`);
      /* majuscule : partout (titres, paroles), ou seulement aux noms propres du texte */
      const maj = v.filter(x => /^[«\u202f]*\p{Lu}/u.test(x));
      assert.ok(maj.length === 4 || maj.every(x => it.data.lignes.some(l => dedans(l.t, x.split(' ')[0]))), it.key + ' : majuscules ' + v);
    } else if (it.ui === 'tuiles') {
      const max = it.A < 2 ? 28 : 34;
      assert.equal(it.answer.length, 3, it.key);
      assert.deepEqual([...it.data.tuiles].sort(), [...it.answer].sort(), it.key);
      assert.notDeepEqual(it.data.tuiles, it.answer, it.key + ' : déjà dans l’ordre');
      for (const t of it.answer) assert.ok(t.length <= max && /^\p{Lu}/u.test(t) && !/[.!?]$/.test(t), `${it.key} : « ${t} » (${t.length})`);
    } else {
      assert.equal(it.answer, String(it.data.preuves[0]), it.key);
      assert.match(it.prompt, /Touche la (phrase|ligne) /, it.key);
    }
  }
});

test('documents : la bonne partie est celle de la phrase montrée ; rapprocher demande les deux documents ; un poème est tout en vers', () => {
  for (const it of ITEMS) {
    const { lignes, indices, genre } = it.data, titres = lignes.map((l, i) => (l.b === 'titre' ? i : -1)).filter(i => i >= 0);
    const partie = i => titres.filter(t => t < i).pop();
    if (it.kind === 'partie') {
      assert.ok(it.choices.every(c => titres.some(t => lignes[t].t === c.value)), it.key + ' : les réponses sont les petits titres');
      assert.equal(lignes[partie(indices[0])].t, it.answer, it.key);
      assert.ok(!dedans(it.prompt, nu(it.answer)), it.key + ' : le titre est dans la question');
    }
    if (it.kind === 'croise') assert.ok(genre === 'dossier' && new Set(indices.map(partie)).size > 1, it.key + ' : un seul document suffit');
  }
  for (const t of TEXTS) {
    if (t.genre === 'dossier') assert.ok(t.lignes[0].b === 'titre' && t.lignes.filter(l => l.b === 'titre').length >= 2, t.id);
    const vers = t.lignes.filter(l => l.b === 'vers' || l.b === 'strophe').length;
    assert.equal(vers, /^(poeme|fable)$/.test(t.genre) ? t.lignes.length : 0, t.id + ' : vers');
  }
});

test('la bonne réponse ne se repère pas à sa longueur', () => {
  let longue = 0, courte = 0, n = 0;
  const loin = [];
  for (const it of ITEMS) {
    if (it.ui !== 'choix') continue;
    const autres = it.choices.map(c => c.value).filter(v => v !== it.answer).map(v => v.length), l = it.answer.length;
    n++;
    if (l > Math.max(...autres)) longue++;
    if (l < Math.min(...autres)) courte++;
    if (l > 1.35 * Math.max(...autres) && l - Math.max(...autres) > 4) loin.push(`${it.key} : ${it.choices.map(c => c.value)}`);
  }
  assert.deepEqual(loin, [], 'bien plus longue que les autres');
  assert.ok(longue / n <= 0.27, `la plus longue : ${longue} fois sur ${n}`);          /* au hasard : une fois sur quatre */
  assert.ok(courte / n <= 0.4, `la plus courte : ${courte} fois sur ${n}`);
});

test('longueurs : question 60, indice 110, explication 160 en trois phrases au plus', () => {
  const loin = [];
  for (const it of ITEMS) {
    if (it.prompt.length > 60 || !/([?.]|…)$/.test(it.prompt)) loin.push(`question ${it.prompt.length} : ${it.prompt}`);
    if (it.hint.length > 110 || !it.hint.startsWith('Relis ce passage. ')) loin.push(`indice ${it.hint.length} : ${it.hint}`);
    if (it.explain.length > 160 || (it.explain.match(/[.!?](\s|$)/g) || []).length > 3) loin.push(`explication ${it.explain.length} : ${it.explain}`);
  }
  assert.deepEqual(loin, []);
});

test('typographie et français : espaces, apostrophes, élisions, guillemets, rien d’illisible par la voix', () => {
  const V = 'aeiouyàâéèêëîïôöùûœh', soucis = [];
  const elision = new RegExp(`(^|[ ’])(le|la|de|ne|que|se|me|te|je|ce|jusque|lorsque|puisque) [${V}]`, 'i');
  const aspire = /(le|la|de|ce|que) (hibou|haut|haute|hamster|héros|huit|hêtre|hache|harpe|halle|hérisson|héron|hutte|onze|oui|yoyo|yaourt)/gi;
  const verifie = (cle, t, voix) => {
    const s = sansTypo(t), dis = [];
    if (/ {2}|^\s|\s$/.test(t)) dis.push('espace');
    if (/['"]/.test(t)) dis.push('apostrophe droite');
    if (/[^\u202f][?!:;»]|«[^\u202f]/.test(t)) dis.push('espace fine');
    if (/ [,.]|\.\.\./.test(t)) dis.push('point ou virgule');
    if (/(^| )((de|à) les?(?! \p{L}+(er|ir|re)(\P{L}|$))|si il) /iu.test(s)) dis.push('contraction');
    if (elision.test(s.replace(aspire, ''))) dis.push('élision');
    if (/(?<!\p{L})(\p{L}+) \1(?!\p{L})/iu.test(s) && !/toc|floc|nous nous|vous vous/i.test(s)) dis.push('mot répété');
    if (/[/()[\]*~#|=>]/.test(t)) dis.push('signe');
    if (/\b(faux|fausse|erreur|raté)\b/i.test(s)) dis.push('ton');
    if (voix && /\d/.test(t)) dis.push('chiffre lu par la voix');
    if (voix && (t.match(/«/g) || []).length !== (t.match(/»/g) || []).length) dis.push('guillemets');
    if (dis.length) soucis.push(dis + ' : ' + cle + ' « ' + t + ' »');
  };
  for (const it of ITEMS) {
    for (const t of [it.prompt, it.hint, it.explain]) verifie(it.key, t, true);
    for (const c of it.choices || []) verifie(it.key, c.label, true);
    if (it.kind === 'ordre') it.answer.forEach(t => verifie(it.key, t, true));
  }
  for (const t of TEXTS) {
    verifie(t.id, frTypo(t.title), true);
    for (const l of t.lignes) {
      verifie(t.id, l.t, false);
      const libre = ['titre', 'puce', 'centre', 'droite', 'vers', 'strophe'].includes(l.b) || /,$/.test(l.t) && /^(lettre|dossier)$/.test(t.genre);
      if (!/^(– )?[«\u202f ]*[\p{Lu}\d]/u.test(l.t) && l.b !== 'puce') soucis.push(t.id + ' : majuscule « ' + l.t + ' »');
      if (!libre && !/([.!?…]|»)$/.test(l.t)) soucis.push(t.id + ' : point final « ' + l.t + ' »');
    }
    /* guillemets : ouverts puis fermés, parfois plusieurs phrases plus loin */
    let ouvert = 0;
    for (const x of t.lignes.map(l => l.t).join(' ').match(/[«»]/g) || []) { ouvert += x === '«' ? 1 : -1; if (ouvert < 0 || ouvert > 1) soucis.push(t.id + ' : guillemets'); }
    if (ouvert) soucis.push(t.id + ' : guillemet jamais fermé');
  }
  assert.deepEqual([...new Set(soucis)], []);
});

test('rien ne souffle la réponse : ni le titre, ni la question, ni l’indice, ni une question d’avant', () => {
  const soucis = [];
  for (const it of ITEMS) {
    if (it.ui !== 'choix') continue;
    for (const f of ['prompt', 'hint']) if (dedans(it[f], nu(it.answer))) soucis.push(`${f} : ${it.key} « ${it[f]} » → ${it.answer}`);
    if (it.kind !== 'idee' && dedans(it.data.title, nu(it.answer))) soucis.push(`titre : ${it.key} « ${it.data.title} » → ${it.answer}`);
  }
  for (const t of TEXTS) t.questions.forEach((q, i) => {
    if (q.kind !== 'infere' && q.kind !== 'mot' && q.kind !== 'idee') return;
    for (const avant of t.questions.slice(0, i)) for (const x of [avant.prompt, avant.explain, avant.hint]) if (dedans(x, nu(q.choix[0]))) soucis.push(`${avant.key} donne ${q.key} : « ${x} » → ${q.choix[0]}`);
  });
  assert.deepEqual(soucis, []);
});

test('informations : la réponse est bien dans le passage montré (sinon : redite avec d’autres mots, liste à relire)', () => {
  const REFORMULE = ['balade:2', 'pull:1'], soucis = [];
  const outils = new Set(['dans', 'sous', 'pour', 'elle', 'une', 'les', 'des', 'avec', 'tout', 'son', 'ses', 'que', 'qui', 'plus']);
  for (const it of ITEMS) {
    if (it.kind !== 'info') continue;
    const ph = new Set(it.data.indices.flatMap(i => racines(it.data.lignes[i].t))), ok = racines(it.answer).filter(w => !outils.has(w)).some(w => ph.has(w));
    if (ok === REFORMULE.includes(id(it))) soucis.push(`${id(it)} : ${it.answer} / ${it.data.indices.map(i => it.data.lignes[i].t).join(' ')}`);
  }
  assert.deepEqual(soucis, []);
});

test('calendrier : notions et familles déclarées, tirage déterministe, jamais avant la date', () => {
  for (const [n, d] of Object.entries(NOTIONS)) assert.ok(FAMILIES[d.fam] && atLevel(d.at) >= 0 && BANK.some(e => e.notion === n), n);
  assert.equal(declare(CALENDAR), Object.keys(NOTIONS).length);
  for (let i = 0; i <= 56; i++) for (let k = 0; k < 40; k++) {
    const A = i / 10, it = gen(A, makeRng('t' + i + '-' + k));
    assert.ok(it.A <= Math.max(A, 1) + 1e-9, `${it.key} (${it.A}) servi à A = ${A}`);
    assert.match(it.key, /:1$/, 'un nouveau texte commence par sa première question');
    if (k < 3) assert.deepEqual(gen(A, makeRng('t' + i + '-' + k)), it);
  }
  for (const A of [-1, 9, NaN, undefined]) assert.ok(gen(A, makeRng(1)).answer);
  const locked = new Set(['fr.comp_ecrit:infere', 'fr.comp_ecrit:idee']);
  for (let k = 0; k < 200; k++) assert.ok(!locked.has(gen(k % 6, makeRng('l' + k), { locked, text: TEXTS[k % TEXTS.length].id }).notion));
  assert.ok(gen(3, makeRng(1), { locked: new Set(Object.keys(NOTIONS)) }).answer, 'tout verrouillé : une question quand même');
});

test('une manche : chaque texte suivi de ses 4 questions dans l’ordre, 40 questions sans jamais revenir', () => {
  for (let i = 0; i <= 11; i++) for (let g = 0; g < 8; g++) {
    const A = i / 2, rng = makeRng(`d${i}-${g}`), avoid = new Set(), cles = [];
    let text;
    for (let k = 0; k < 40; k++) { const it = gen(A, rng, { avoid, text }); avoid.add(it.key); cles.push(it.key); text = it.data.text; }
    assert.equal(avoid.size, 40, `A = ${A} : 40 questions différentes`);
    cles.forEach((c, k) => assert.equal(Number(c.split(':')[2]), (k % 4) + 1, c));
    assert.equal(new Set(cles.map(c => c.split(':')[1])).size, 10, 'dix textes différents');
  }
});

test('textes déjà lus : jamais resservis tant qu’il en reste d’autres, et jamais deux fois de suite', () => {
  for (let i = 0; i <= 11; i++) for (let k = 0; k < 40; k++) {
    const lus = TEXTS.filter(t => t.A <= Math.max(i / 2, 1)).slice(-8).map(t => t.id);
    assert.ok(!lus.includes(gen(i / 2, makeRng(`m${i}-${k}`), { avoid: lus.map(t => `fr.comp_ecrit:${t}:lu`) }).data.text));
  }
  const tout = new Set(BANK.map(e => e.key));
  for (let k = 0; k < 50; k++) assert.notEqual(gen(5, makeRng(k), { avoid: tout, text: 'velo' }).data.text, 'velo');
  assert.ok(gen(2, makeRng(1), { text: 'inconnu' }).answer, 'texte inconnu (ancienne version de la banque) : un nouveau texte');
});

test('notion ou type demandés : trois questions différentes au moins, à tous les niveaux', () => {
  for (const notion of Object.keys(NOTIONS)) for (let i = 0; i <= 11; i++) {
    const rng = makeRng(notion + i), avoid = new Set();
    for (let k = 0; k < 3; k++) {
      const it = gen(i / 2, rng, { notion, avoid });
      assert.equal(it.notions[0], notion);
      assert.ok(!avoid.has(it.key), `${it.key} revient à A = ${i / 2}`);
      avoid.add(it.key);
    }
  }
  for (const kind of KINDS) for (const A of [0, 2.5, 5.6]) assert.equal(gen(A, makeRng(kind), { kind }).kind, kind);
});

test('niveau : les textes très faciles pour qui en a besoin, puis surtout ceux de l’année', () => {
  const part = (A, f) => { const rng = makeRng('n' + A); let n = 0; for (let k = 0; k < 600; k++) if (f(gen(A, rng))) n++; return n / 600; };
  assert.ok(part(0, it => it.A < 1) > 0.65, 'A = 0 : surtout les textes très faciles');
  assert.ok(part(0.9, it => it.A < 1) < 0.65, 'A = 0,9 : la moitié environ');
  for (const A of [2.8, 3.8, 4.8]) {
    const vieux = part(A, it => it.A <= A - 1 + 1e-9);
    assert.ok(vieux > 0.17 && vieux < 0.33, `révisions à A = ${A} : ${vieux}`);
  }
});
