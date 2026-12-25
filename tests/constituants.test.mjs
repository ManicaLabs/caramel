/* Sujet, verbe et compléments (axe fr.constituants, jeu de la phrase) — js/content/fr/constituants.js.
   Chaque question possible est construite une fois, puis A de 0 à 5,6 × 40 graines : contrat de l'item, un seul groupe
   possible (fonction relue dans la banque), aucune notion avant sa date, diversité, phrases déplacées, typographie. */
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { frTypo } from '../js/core/util.js';
import { atLevel } from '../js/content/calendar.js';
import { PHRASES, joindre } from '../js/content/fr/phrases.js';
import { axis, gen, NOTIONS, FAMILIES, CALENDAR, KINDS, _specs, _item } from '../js/content/fr/constituants.js';

const date = id => atLevel(NOTIONS[id].at), DATES = Object.keys(NOTIONS).map(date), PREMIER = Math.min(...DATES);
const seuil = A => Math.min(A, Math.max(...DATES) + 0.5) - 1.5 - 1e-9;         /* en dessous : notion révisée */
const TOUT = _specs.map((s, i) => [5.6, _item(s, 5.6, makeRng('t' + i))]);
const TIRAGES = [];
for (let i = 0; i <= 56; i++) for (let g = 0; g < 40; g++) TIRAGES.push([i / 10, gen(i / 10, makeRng(`k${i}-${g}`))]);
const ITEMS = [...TOUT, ...TIRAGES];
/* types, formes et négations : phrases du jeu, hors de la banque annotée */
const PROPRES = new Map(_specs.filter(s => !s.ph).map(s => [s.support, { texte: frTypo(s.texte || joindre(s.tuiles.map(t => ({ t })))), groupes: [] }]));
const phraseDe = it => PHRASES.find(p => p.id === it.key.split(':')[2]) || PROPRES.get(it.key.split(':')[2]);
const de = kind => ITEMS.filter(([, it]) => it.kind === kind);
const bas = t => t.charAt(0).toLowerCase() + t.slice(1);
const mots = t => t.toLowerCase().replace(/[.,?«»\u202F]/g, ' ').trim().split(/\s+/).sort().join(' ');

test('constituants : contrat de l’item, aucune notion avant sa date', () => {
  assert.equal(axis, 'fr.constituants');
  assert.deepEqual(CALENDAR, { notions: NOTIONS, families: FAMILIES });
  for (const [id, n] of Object.entries(NOTIONS)) {
    assert.match(id, /^fr\.constituants:[A-Za-z0-9_.-]{1,40}$/);
    assert.ok(FAMILIES[n.fam] && FAMILIES[n.fam].child && FAMILIES[n.fam].adult && FAMILIES[n.fam].icon, id);
    assert.ok(['bo', 'livret', '2019', 'annee', 'courant', 'caramel'].includes(n.src), id);
  }
  assert.equal(new Set(_specs.map(s => s.key)).size, _specs.length, 'clés uniques');
  for (const [A, it] of ITEMS) {
    const ou = `${it.key} (A = ${A})`;
    assert.equal(it.axis, axis, ou);
    assert.ok(KINDS.includes(it.kind), ou);
    assert.match(it.key, /^fr\.constituants:[a-z0-9:._-]+$/, ou);
    assert.ok(it.notions.includes(it.notion) && it.notions.every(n => NOTIONS[n]), ou);
    assert.equal(it.leitner, false, ou);
    assert.ok(it.prompt.length <= 60 && it.hint.length <= 110 && it.explain.length <= 160, `${ou} : ${it.explain} ${it.explain.length}`);
    assert.ok(it.A <= Math.max(A, PREMIER) + 1e-9, `${ou} : question de niveau ${it.A}`);
    assert.ok(it.A >= Math.max(...it.notions.map(date)) - 1e-9, `${ou} : avant sa notion`);
    assert.equal(joindre(it.data.tokens), phraseDe(it).texte, ou);
    if (it.ui === 'choix') {
      const v = it.choices.map(c => c.value);
      assert.ok(v.length >= 3 && v.length <= 4 && new Set(v).size === v.length, ou);
      assert.ok(it.choices.every(c => c.label === c.value) && v.includes(it.answer), ou);
      assert.equal(it.data.tokens.filter(t => t.on).length, 1, ou);
    } else if (it.ui === 'geste') assert.ok(it.kind === 'tous' && /^\d(,\d)+$/.test(it.answer) && !it.data.tokens.some(t => t.on), ou);
    else if (it.ui === 'tuiles') assert.ok(it.kind === 'ordre' ? it.answer.length >= 3 && it.answer.length <= 4 : it.kind === 'negation' && it.answer.length >= 4 && it.answer.length <= 5, ou);
    else {
      assert.equal(it.ui, 'phrase', ou);
      assert.ok(Number.isInteger(it.answer) && it.data.tokens[it.answer] && it.data.tokens.length > 1, ou);
      assert.ok(!it.data.tokens.some(t => t.on), ou);
    }
  }
});

test('constituants : déterminisme, options kind, locked et avoid, tout A accepté', () => {
  for (const A of [0, 0.7, 1.5, 2.6, 3.8, 5.6]) assert.deepEqual(gen(A, makeRng('d' + A)), gen(A, makeRng('d' + A)));
  for (const A of [-1, NaN, undefined, 9]) assert.ok(gen(A, makeRng('x')).key);
  for (const kind of KINDS) for (let A = 0; A <= 5.6; A += 0.4) assert.equal(gen(A, makeRng(kind + A), { kind }).kind, kind);
  const locked = new Set(['fr.constituants:attribut', 'fr.constituants:sujet.inverse', 'fr.constituants:cause']);
  for (let g = 0; g < 200; g++) {
    const it = gen(5, makeRng('l' + g), { locked });
    assert.ok(!it.notions.some(n => locked.has(n)), it.key);
    assert.ok(!(it.choices || []).some(c => c.value === 'attribut du sujet'), it.key);
  }
  assert.ok(gen(1, makeRng('tout'), { avoid: new Set(_specs.map(s => s.key)), locked: new Set(Object.keys(NOTIONS)) }).key);
});

test('constituants : 12 tirages sans répétition, 40 questions à chaque demi-niveau, un quart de révision', () => {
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

/* ce que la consigne cherche → les codes de la banque qui y répondent */
const REPOND = { cod: 'O', coi: 'O', verbe: 'V', sujet: 'S', complement: 'OELTMW', ou: 'LE', quand: 'T', comment: 'M', pourquoi: 'W', objet: 'O', circonstanciel: 'LTMW', attribut: 'A' };
test('constituants, toucher un groupe : un seul groupe répond à la consigne', () => {
  for (const [, it] of ITEMS.filter(([, it]) => it.ui === 'phrase' && it.kind !== 'deplace')) {
    const ph = phraseDe(it), objet = g => (/^(à|au|aux|de|d’)$/i.test(g.mots[0].t) ? 'coi' : 'cod');
    const rangs = ph.groupes.map((g, i) => (REPOND[it.data.cherche].includes(g.f) && (!/^co[di]$/.test(it.data.cherche) || objet(g) === it.data.cherche) ? i : -1)).filter(i => i >= 0);
    assert.deepEqual(rangs, [it.answer], `${it.key} ${it.prompt} ${ph.texte}`);
    const codes = ph.groupes.map(g => g.f).join('');
    if (it.data.cherche === 'complement') assert.ok(!codes.includes('A'), ph.texte);            /* attribut : pas un « complément » au CE2 */
    if (it.data.cherche === 'circonstanciel') assert.ok(!codes.includes('E'), ph.texte);        /* « va à l'étang » : discutable */
    /* « Qui fait l'action ? » : pas pour un verbe d'état */
    if (/fait l’action/.test(it.prompt)) assert.ok(!['être', 'avoir'].includes(ph.mots.find(m => m.n === 'v').inf), ph.texte);
  }
});

test('constituants, ordre et tous : la phrase entière en tuiles mélangées ; tous les compléments, et eux seuls', () => {
  let circ = 0;
  for (const s of _specs.filter(x => x.kind === 'ordre' || x.kind === 'tous')) {
    const it = _item(s, s.L, makeRng(s.key)), fonctions = s.ph.groupes.map(g => g.f);
    if (it.kind === 'ordre') {
      assert.equal(it.answer.join(' '), s.ph.texte, it.key);
      assert.deepEqual([...it.data.tuiles].sort(), [...it.answer].sort(), it.key);
      assert.ok(it.data.tuiles.join() !== it.answer.join() && it.answer.every((t, i, l) => /\.$/.test(t) === (i === l.length - 1)) && !it.say.includes(it.answer[0]), it.key);
      if (it.answer.length === 4) assert.ok(fonctions[0] === 'S' && fonctions[1] === 'V', it.key + ' : deux ordres possibles');
    } else {
      const codes = it.data.cherche === 'circonstanciel' ? 'LTMW' : 'OELTMW', bons = fonctions.flatMap((f, i) => (codes.includes(f) ? [i] : []));
      assert.equal(it.answer, bons.join(), it.key);
      assert.ok(it.hint.startsWith(`Il y en a ${bons.length}.`) && bons.every(i => it.data.dit[i]) && !fonctions.includes('A') | codes.length === 4, it.key);
      if (codes.length === 4) circ++;
    }
  }
  assert.ok(circ >= 18, String(circ));
});

test('constituants, fonction : bonne étiquette, mots du programme seulement quand ils sont appris', () => {
  const NOM = { S: 'sujet', V: 'verbe', O: 'complément d’objet', A: 'attribut du sujet', L: 'complément circonstanciel', T: 'complément circonstanciel', M: 'complément circonstanciel', W: 'complément circonstanciel' };
  for (const [A, it] of de('fonction')) {
    const ph = phraseDe(it), g = ph.groupes[it.data.tokens.findIndex(t => t.on)], v = it.choices.map(c => c.value);
    if (v.includes('complément')) {
      assert.deepEqual([...v].sort(), ['complément', 'sujet', 'verbe'], it.key);
      assert.equal(it.answer, 'SV'.includes(g.f) ? NOM[g.f] : 'complément', it.key);
      assert.ok(!ph.groupes.some(x => x.f === 'A'), ph.texte);
    } else {
      assert.equal(it.answer, NOM[g.f], it.key);
      assert.ok(A >= date('fr.constituants:objet') - 1e-9, `${it.key} à ${A}`);
      if (v.includes('attribut du sujet')) assert.ok(A >= date('fr.constituants:attribut') - 1e-9, `${it.key} à ${A}`);
      if (g.f === 'O' && /^(de |d’)/i.test(g.t) && !/« quoi ?»/u.test(it.hint)) assert.match(it.hint, /de quoi/, 'l’aide oublie la question qui convient : ' + ph.texte);
    }
  }
});

test('constituants, type et forme : le point final, la négation et le début de la phrase disent la réponse', () => {
  const nb = {};
  for (const s of _specs.filter(x => x.kind === 'type' || x.kind === 'forme')) {
    const it = _item(s, 5, makeRng(s.key)), t = s.texte, neg = /(^|\s)(ne |n’)/i.test(t), fin = t.at(-1);
    nb[it.kind + it.answer] = (nb[it.kind + it.answer] || 0) + 1;
    if (it.kind === 'forme') {
      assert.equal(it.answer, neg ? 'négative' : fin === '!' ? 'exclamative' : 'ni l’une ni l’autre', t);
      assert.ok(!(neg && fin === '!'), t);
      if (fin === '!') assert.match(t, /^(Que |Quel(le)?s? |Comme )/, t);
      continue;
    }
    assert.ok(fin !== '!', 'type d’une phrase exclamative : discutable, ' + t);
    const type = { 'donne une information': 'D', déclarative: 'D', 'pose une question': 'Q', interrogative: 'Q', 'donne un ordre': 'I', impérative: 'I' }[it.answer];
    assert.equal(type === 'Q', fin === '?', t);
    /* impératif : la phrase commence par son verbe, ou par « ne », jamais par un sujet */
    const sujet = /^(Le|La|Les|Ma|Mon|Un|Une|Je|Tu|Il|Elle|Nous|Vous|On) /.test(t);
    assert.equal(type === 'D', fin === '.' && sujet, t);
    assert.equal(it.choices.length, 3);
    assert.equal(it.notion === 'fr.constituants:type.nom', /ive$/.test(it.answer), t);
    assert.ok(Object.values(it.data.dit)[0] === 'phrase ' + { D: 'déclarative', Q: 'interrogative', I: 'impérative' }[type] && it.explain.includes({ D: 'déclarative', Q: 'interrogative', I: 'impérative' }[type]), it.explain);
  }
  assert.ok(Object.keys(nb).length === 9 && Object.values(nb).every(n => n >= 7), JSON.stringify(nb));
});

test('constituants, négation : « ne » devant le verbe conjugué, l’autre mot juste après, le participe ensuite', () => {
  for (const s of _specs.filter(x => x.kind === 'negation')) {
    const it = _item(s, s.L, makeRng(s.key)), t = s.tuiles, phrase = joindre(t.map(x => ({ t: x })));
    assert.match(phrase, /^[A-ZÉ][^.]*\.$/, phrase);
    assert.match(phrase, /(\sne |\sn’)(l’|m’|s’)?[\p{L}]+ (pas|plus|jamais|rien)\b/u, phrase);
    assert.ok(!/ne [aeiouyéèh]/i.test(phrase.replace(/ne (hé|ha)/, '')), 'élision : ' + phrase);
    assert.deepEqual([...it.data.tuiles].sort(), [...t].sort(), phrase);
    assert.ok(it.data.tuiles.join() !== t.join() && new Set(t).size === t.length, phrase);
    const compose = it.notion === 'fr.constituants:negation.compose';
    assert.equal(compose, /(ai|as|a|avons|avez|ont|sommes|êtes|sont|est|avais|avait|avaient|étions)$/.test(t[1]) && t.length === 5 || t[1] === 'n’a', phrase);
    assert.ok(it.hint.includes(s.mot) && !it.hint.includes(`«\u202F${s.verbe}\u202F»`) && it.explain.includes(s.verbe), it.hint);
    if (/avai|étions/.test(t[1])) assert.ok(it.A >= 4.2 - 1e-9, 'plus-que-parfait : CM2, ' + phrase);
  }
});

test('constituants, COD et COI, phrase complexe, expansion du nom : réponses relues dans la banque', () => {
  const COD = 'complément d’objet direct (COD)', COI = 'complément d’objet indirect (COI)', vus = {};
  for (const [, it] of ITEMS) {
    const ph = phraseDe(it), i = it.data.tokens.findIndex(t => t.on), t = i >= 0 && it.data.tokens[i].t;
    if (it.kind === 'direct') {
      const g = ph.groupes[i], prep = /^(à|au|aux|de|d’)$/i.test(g.mots[0].t);
      assert.equal(it.answer, g.f !== 'O' ? 'complément circonstanciel' : prep ? COI : COD, `${it.key} ${ph.texte}`);
      assert.ok(!/^du$/i.test(g.mots[0].t) || g.f !== 'O', 'du = partitif ou de + le : ' + ph.texte);
      assert.equal(it.notions[0], 'fr.constituants:objet.direct', 'rangé sous une notion plus récente, le même groupe revient sans cesse : ' + it.key);
    }
    if (it.kind === 'complexe') {
      const n = ph.mots.filter(m => m.n === 'v').length;
      assert.equal(it.answer, ['', '1 verbe conjugué : simple', '2 verbes conjugués : complexe', '3 verbes conjugués : complexe'][n], ph.texte);
      for (const m of ph.mots.filter(m => m.n === 'i')) assert.ok(it.explain.includes('infinitif') && it.explain.includes(m.t.slice(1)), it.explain);
    }
    if (it.kind === 'nom') {
      vus[it.answer] = (vus[it.answer] || 0) + 1;
      if (it.answer === 'attribut du sujet') assert.ok(ph.groupes.some(g => g.f === 'A' && g.t === t), ph.texte);
      else if (it.answer === 'épithète') assert.ok(!t.includes(' ') && ph.mots.some(m => m.t === t && m.n === 'a') && !ph.groupes.some(g => g.f === 'A' && g.t.includes(t)), ph.texte);
      else assert.ok(/^(de|d’|du|des)/.test(t) && !/^(Au|au) (bord|fond)/.test(it.data.tokens[i - 1].t), ph.texte);
      assert.ok(it.explain.includes({ épithète: 'une épithète', 'complément du nom': 'un complément du nom', 'attribut du sujet': 'l’attribut du sujet' }[it.answer]), it.explain);
    }
  }
  assert.ok(Object.keys(vus).length === 3 && Math.min(...Object.values(vus)) >= 15, JSON.stringify(vus));
});

test('constituants : au CM2, chaque réponse d’un même type sort aussi souvent (rien à deviner)', () => {
  for (const [kind, A, min] of [['type', 1.8, 0.22], ['type', 3.8, 0.22], ['forme', 3, 0.22], ['direct', 4.4, 0.22], ['nom', 5, 0.22], ['complexe', 5, 0.1]]) {
    const rng = makeRng(kind + A), nb = {};
    for (let i = 0; i < 400; i++) { const it = gen(A, rng, { kind }); nb[it.answer] = (nb[it.answer] || 0) + 1; }
    const l = Object.entries(nb).filter(([k]) => kind !== 'type' || /ive$/.test(k) === A > 3);
    const total = l.reduce((s, [, n]) => s + n, 0);
    assert.ok(l.every(([, n]) => n / total >= min), `${kind} à ${A} : ${JSON.stringify(nb)}`);
  }
});

test('constituants, pronom : genre et nombre du sujet recalculés', () => {
  const DET = { le: 'il', un: 'il', mon: 'il', ce: 'il', la: 'elle', une: 'elle', ma: 'elle', cette: 'elle' };
  for (const [, it] of de('pronom')) {
    const ph = phraseDe(it), g = ph.groupes[it.data.tokens.findIndex(t => t.on)], noms = g.mots.filter(m => m.n === 'n');
    assert.equal(g.f, 'S', it.key);
    assert.deepEqual(it.choices.map(c => c.value).sort(), ['elle', 'elles', 'il', 'ils'], it.key);
    const tete = DET[g.mots[0].t.toLowerCase()], coord = g.mots.some(m => m.n === 'c');
    const genres = g.mots.filter((m, i) => m.n === 'd' && (i === 0 || g.mots[i - 1].n === 'c')).map(m => DET[m.t.toLowerCase()] || (m.t === 'son' ? 'il' : m.t === 'sa' ? 'elle' : '?'));
    if (coord) {
      assert.ok(noms.length >= 2, ph.texte);
      if (genres.includes('il')) assert.equal(it.answer, 'ils', ph.texte);
      else if (genres.every(x => x === 'elle')) assert.equal(it.answer, 'elles', ph.texte);
      assert.ok(it.answer.endsWith('s') && it.notions.includes('fr.constituants:sujet.plusieurs'), ph.texte);
    } else if (tete) assert.equal(it.answer, tete, ph.texte);
    else assert.ok(it.answer.endsWith('s') || g.mots[0].t.endsWith('’'), ph.texte);
  }
});

test('constituants, deplace : la phrase déplacée garde tous ses mots, le groupe change de place', () => {
  for (const [, it] of de('deplace')) {
    const ph = phraseDe(it), g = ph.groupes[it.answer], dite = /« ?\u202F?(.+?[.])/u.exec(it.explain)[1].trim();
    assert.equal(mots(dite), mots(ph.texte), it.key);
    assert.ok('LTMW'.includes(g.f) && ph.groupes.filter(x => 'LTMWE'.includes(x.f)).length === 1, ph.texte);
    if (it.data.cherche === 'fin') assert.ok(ph.groupes.filter(x => x.f === 'O').length < 2, 'l’autre complément peut aussi passer à la fin : ' + ph.texte);
    if (it.data.cherche === 'debut') { assert.ok(it.answer > 0 && bas(dite).startsWith(bas(g.t) + ', '), dite); assert.match(it.prompt, /au début/); }
    else { assert.ok(it.answer === 0 && dite.endsWith(' ' + bas(g.t) + '.'), dite); assert.match(it.prompt, /à la fin/); }
  }
});

test('constituants : sujet inversé, attribut, plusieurs noms : chaque phrase porte sa notion', () => {
  for (const [, it] of ITEMS) {
    const ph = phraseDe(it), iS = ph.groupes.findIndex(g => g.f === 'S'), iV = ph.groupes.findIndex(g => g.f === 'V');
    assert.equal(it.notions.includes('fr.constituants:sujet.inverse'), iS > iV, it.key);
    if (ph.groupes.some(g => g.f === 'A')) assert.ok(it.A >= 4, it.key);
    if (it.kind === 'sujet' && ph.groupes[iS].mots.some(m => m.n === 'c')) assert.ok(it.notions.includes('fr.constituants:sujet.plusieurs'), it.key);
  }
});

test('constituants : typographie, élisions, ton ; l’indice ne donne pas la réponse', () => {
  for (const [, it] of ITEMS) {
    for (const t of [it.prompt, it.say, it.hint, it.explain]) {
      const ou = `${it.key} : ${t}`;
      assert.ok(t === t.trim() && !/\s\s/.test(t) && /[.?!»]$/.test(t), ou);
      assert.ok(!/['"/()]|\.\.\.|undefined|null/.test(t), ou);
      assert.ok(!/«[^\u202F]|[^\u202F][»?!:;]/.test(t), ou);
      assert.ok(!/(^|[\s’])(de les?|à les?|si ils?)\s/i.test(t), ou);
      assert.ok(!/(^|\s)(le|la|de|je|ne|se|me|te|que) [aeiouyàâéèêîôœ]/i.test(t), ou);
      assert.ok(!/\b(faux|fausse|erreur|raté)/i.test(t), ou);
      assert.ok(!/-\u202F»/.test(t), ou);                                    /* « connais- » */
    }
    const mot = it.ui === 'phrase' ? it.data.tokens[it.answer].t : String(it.answer);
    assert.ok(!it.hint.toLowerCase().includes(`«\u202F${mot.toLowerCase()}\u202F»`), `${it.key} : ${it.hint}`);
    if (it.kind === 'fonction') assert.ok(!new RegExp(`(^|\\s)${it.answer}(\\s|$)`).test(it.hint), `${it.key} : ${it.hint}`);
  }
});
