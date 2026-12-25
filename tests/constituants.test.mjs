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
const PROPRES = new Map(_specs.filter(s => !s.ph).map(s => [s.key, { texte: frTypo(s.texte || joindre(s.tuiles.map(t => ({ t })))), groupes: [] }]));
const phraseDe = it => PHRASES.find(p => p.id === it.key.split(':')[2]) || PROPRES.get(it.key);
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
    assert.equal(joindre(it.kind === 'point' ? it.data.apres : it.data.tokens), phraseDe(it).texte, ou);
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
  for (const [, it] of ITEMS.filter(([, it]) => it.ui === 'phrase' && !/^(deplace|noyau|paroles)$/.test(it.kind))) {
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

test('constituants, point et paroles : le signe est celui de la banque, les guillemets entourent la bonne pierre', () => {
  const NOM = { '.': 'point', '?': 'point d’interrogation', '!': 'point d’exclamation' }, signes = new Set();
  for (const [, it] of de('point')) {
    const texte = phraseDe(it).texte, fin = texte.at(-1);
    signes.add(fin);
    assert.equal(it.answer, `${NOM[fin]}\u202f${fin}`, texte);
    assert.ok(!/[.?!]/.test(joindre(it.data.tokens)) && joindre(it.data.tokens).endsWith(' …'), 'le signe est caché : ' + texte);
    assert.ok(it.say.endsWith('.') && !/^(Tu|Vous) /.test(texte), 'dite sans question ni émotion : ' + texte);
    if (fin !== '.') assert.match(texte, fin === '!' ? /^(Quel|Comme|Que)/ : /^(Où|Qui|Quand|Combien|Pourquoi|Comment|Quel|À quel|De quel|Sur quel|Est-ce)|-(tu|vous|il) /, texte);
  }
  assert.equal(signes.size, 3);
  for (const [, it] of de('paroles')) {
    const { tokens, apres, dit } = it.data, dite = tokens[it.answer];
    assert.ok(tokens.length >= 2 && tokens.length <= 3, it.key);
    assert.doesNotMatch(joindre(tokens), /[«»]/, it.key);
    assert.equal(apres[it.answer].t, `«\u202f${joindre([dite])}\u202f»`, it.key);
    assert.deepEqual(apres.filter((_, i) => i !== it.answer), tokens.filter((_, i) => i !== it.answer), it.key);
    assert.deepEqual(Object.keys(dit), [String(it.answer)], it.key);
    const avant = it.answer && joindre([tokens[it.answer - 1]]), suite = it.answer + 1 < tokens.length ? joindre([tokens[it.answer + 1]]) : '';
    assert.ok(/:$/.test(avant || '') || /^[a-zé]/.test(suite), 'deux points avant, ou « dit-il » après : ' + it.key);
    if (/^[a-zé]/.test(suite)) assert.match(dite.p, /[!?]$/, 'pas de point avant « dit-il » : ' + it.key);
  }
  for (const [, it] of de('quiparle')) {
    const t = joindre(it.data.tokens);
    assert.ok(it.choices.every(c => c.value === 'les deux' || t.toLowerCase().includes(c.value.replace(/^(le|la|les|sa) |^l’/, ''))), it.key);
    assert.equal(it.choices.at(-1).value, 'les deux', it.key);
    assert.match(t, /^[^«»]*«\u202f[^«»]+\u202f»[^«»]*$/, it.key);
  }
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

/* ---------- v2.26 ---------- */
const texteDe = l => joindre(l).replace(/\s+/g, ' ');
test('constituants, remplacer un complément : genre et nombre relus, le pronom juste devant le verbe', () => {
  const GENRE = { le: 'm', la: 'f', ma: 'f', ta: 'f', sa: 'f', cette: 'f', ce: 'm', mon: 'm', ton: 'm', son: 'm', un: 'm', au: 'm' };
  const NOMS = { classe: 'f', allée: 'f', eau: 'f', herbe: 'f', oreille: 'f', bateau: 'm', camion: 'm', goûter: 'm', 'grand-mère': 'f' }, vus = {};
  for (const [, it] of de('remplace')) {
    const ph = phraseDe(it), i = it.data.tokens.findIndex(t => t.on), g = ph.groupes[i], V = ph.groupes.find(x => x.f === 'V'), j = it.data.apres.findIndex(t => t.t === it.answer);
    vus[it.answer] = (vus[it.answer] || 0) + 1;
    assert.equal(g.f, 'O', ph.texte);
    const coi = /^(à|au|aux)$/.test(g.mots[0].t), det = g.mots.find(m => 'dk'.includes(m.n)).t, pluriel = /s$|^aux$/.test(det), nom = g.mots.find(m => m.n === 'n').t;
    const genre = pluriel ? '' : GENRE[det] || NOMS[nom];
    assert.ok(pluriel || genre, 'genre inconnu : ' + ph.texte);
    assert.equal(it.answer, coi ? (pluriel ? 'leur' : 'lui') : pluriel ? 'les' : /^[aeéou]/.test(V.t) ? 'l’' : genre === 'f' ? 'la' : 'le', ph.texte);
    assert.ok(coi || !/^(un|une|des|du|de|d’)$/.test(det), 'complément indéfini : « en », pas « le » : ' + ph.texte);
    assert.equal(it.data.apres[j + 1].t, V.t, texteDe(it.data.apres));
    assert.deepEqual(it.data.apres.filter((_, k) => k !== j).map(t => t.t), ph.groupes.filter(x => x !== g).map(x => x.t), ph.texte);
    assert.ok(/[^.]\.$/.test(texteDe(it.data.apres)) && it.explain.includes(texteDe(it.data.apres)), it.explain);
    assert.equal(it.data.dit[j], 'pronom');
    const v = it.choices.map(c => c.value);
    assert.ok(!(v.includes('l’') && (v.includes('le') || v.includes('la'))), v.join());
  }
  assert.ok(Object.keys(vus).length === 6 && Math.min(...Object.values(vus)) >= 8, JSON.stringify(vus));
});

test('constituants, relier : la phrase complète est écrite, l’élision tient avec chaque choix, trois réponses qui se distinguent', () => {
  for (const [, it] of de('lien')) {
    const v = it.choices.map(c => c.value), apres = texteDe(it.data.apres), i = it.data.tokens.findIndex(t => t.on), suite = it.data.tokens[i].t.slice(2);
    assert.equal(v.length, 3, it.key);
    if (v.includes('parce que')) assert.ok(!/^[aeiouyàéêh]/i.test(suite), 'parce qu’ : ' + suite);
    assert.ok(!(v.includes('En effet') && v.includes('Par exemple')), 'l’un peut valoir l’autre : ' + it.key);
    assert.ok(apres.includes(it.answer) && !apres.includes('…') && /^[A-ZŒÉÀ].+[^.]\.$/.test(apres), apres);
    assert.ok(!/, (parce que|c’est pourquoi)|(\S[^,.]) (mais|donc) |C’est pourquoi,/.test(apres), 'virgule : ' + apres);
    assert.ok(it.hint && !v.some(x => it.hint.toLowerCase().includes(x.toLowerCase())), it.hint);
    assert.ok(it.explain.toLowerCase().includes(it.answer.toLowerCase()), it.explain);
  }
  for (const [notion, nb] of [['lien.temps', 3], ['lien', 3], ['lien.logique', 4], ['lien.texte', 3]]) {
    const id = axis + ':' + notion, rng = makeRng(id), n = {};
    for (let i = 0; i < 400; i++) { const it = gen(date(id) + 0.3, rng, { notion: id }); assert.equal(it.notion, id); n[it.answer] = (n[it.answer] || 0) + 1; }
    assert.ok(Object.keys(n).length === nb && Object.values(n).every(x => x / 400 > 0.7 / nb), notion + ' : ' + JSON.stringify(n));
  }
});

test('constituants, transformer : la phrase demandée, et elle seule, a la forme ou le type voulu', () => {
  const NEG = /(^|\s)n(e |’)\S+( \S+)? pas\b/i, forme = t => (NEG.test(t) ? 'négative' : /\?$/.test(t) ? 'interrogative' : /!$/.test(t) ? 'exclamative' : 'impérative');
  for (const [, it] of de('transforme')) {
    const vise = it.key.split(':').at(-1), v = it.choices.map(c => c.value), base = texteDe(it.data.tokens);
    assert.deepEqual(v.filter(t => forme(t).normalize('NFD').replace(/\p{M}/gu, '') === vise), [it.answer], it.key);
    assert.ok(/\.$/.test(base) && !v.includes(base), base);
    assert.equal(texteDe(it.data.apres), it.answer.replace(/\s+/g, ' '));
    if (vise === 'imperative') assert.ok(!/^(Tu|Vous|Nous) /.test(it.answer) && /^(Tu|Vous|Nous) /.test(base), it.answer);
  }
});

test('constituants, nom noyau, nature et compléments circonstanciels : relus dans la banque', () => {
  const NATURE = { s: 'pronom', b: 'adverbe', a: 'adjectif' };
  for (const [, it] of [...de('noyau'), ...de('nature'), ...de('circ')]) {
    const ph = phraseDe(it);
    if (it.kind === 'noyau') {
      const t = it.data.tokens, suite = t.slice(it.answer + 1).findIndex(x => /^(de|d’|du|des)$/.test(x.t));
      assert.ok(suite >= 0 && suite <= 1 && it.explain.includes(`«\u202F${t[it.answer].t}\u202F»`), it.explain);
      const f = /sujet/.test(it.prompt) ? 'S' : 'O', gs = ph.groupes.filter(g => g.f === f && g.mots.some(m => m.t === t[it.answer].t && m.n === 'n'));
      assert.equal(gs.length, 1, ph.texte);
      continue;
    }
    const g = ph.groupes[it.data.tokens.findIndex(t => t.on)];
    if (it.kind === 'circ') {
      assert.equal(it.answer, { L: 'le lieu', T: 'le temps', W: 'la cause' }[g.f], ph.texte);
      assert.ok(!/^pour /i.test(g.t), 'un but, pas une cause : ' + ph.texte);
      continue;
    }
    const n = g.mots.length === 1 ? NATURE[g.mots[0].n] : 'groupe nominal', f = { S: 'sujet', O: 'complément d’objet', A: 'attribut du sujet' }[g.f] || 'complément circonstanciel', v = it.choices.map(c => c.value);
    assert.equal(it.answer, /nature/.test(it.prompt) ? n : f, `${it.prompt} ${ph.texte}`);
    assert.ok(v.includes(n) && v.includes(f) && v.filter(x => /^(groupe nominal|pronom|adverbe|adjectif)$/.test(x)).length === 2, v.join());
  }
});

test('constituants : au CM2, chaque réponse d’un même type sort aussi souvent (rien à deviner)', () => {
  for (const [kind, A, min] of [['type', 1.8, 0.22], ['type', 3.8, 0.22], ['forme', 3, 0.22], ['direct', 4.4, 0.22], ['nom', 5, 0.22], ['complexe', 5, 0.1], ['remplace', 4.4, 0.06], ['circ', 5, 0.2], ['nature', 4.4, 0.05]]) {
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
