/* Accords dans le groupe nominal (axe fr.accord_gn, « Le Caméléon des accords ») — js/content/fr/accord-gn.js.
   Chaque question possible est construite une fois, puis A de 0 à 5,6 × 40 graines. L'accord est RECALCULÉ ici : chaque
   mot a ses traits (masculin ou féminin, singulier ou pluriel) ; un groupe est bien écrit si tous ses mots en partagent un.
   La bonne réponse passe, chaque autre choix échoue : une seule bonne réponse, prouvée question par question. */
import { test, assert } from './_t.mjs';
import { makeRng } from '../js/core/rng.js';
import { atLevel } from '../js/content/calendar.js';
import { axis, gen, NOTIONS, FAMILIES, CALENDAR, KINDS, _specs, _item, _tables } from '../js/content/fr/accord-gn.js';

const { ADJ, NOMS, PAIRES, ETENDUS, PARTICIPES, ATTRIBUTS } = _tables;
const date = id => atLevel(NOTIONS[id].at), DATES = Object.keys(NOTIONS).map(date), PREMIER = Math.min(...DATES);
const seuil = A => Math.min(A, Math.max(...DATES) + 0.5) - 1.5 - 1e-9;         /* en dessous : notion révisée */
const TOUT = _specs.map((s, i) => [5.6, _item(s, 5.6, makeRng('t' + i))]);
const TIRAGES = [];
for (let i = 0; i <= 56; i++) for (let g = 0; g < 40; g++) TIRAGES.push([i / 10, gen(i / 10, makeRng(`a${i}-${g}`))]);
const TOUS = [...TOUT, ...TIRAGES], ITEMS = TOUS.filter(([, it]) => it.kind !== 'accorde');

/* ---------- l'accord recalculé ---------- */
/* pluriels et féminins particuliers, écrits à la main ici (le module les calcule autrement) */
const PLURIELS = Object.fromEntries(('cheval:chevaux animal:animaux bocal:bocaux journal:journaux travail:travaux vitrail:vitraux hibou:hiboux '
  + 'caillou:cailloux chou:choux bijou:bijoux jeu:jeux cheveu:cheveux bateau:bateaux gâteau:gâteaux château:châteaux chapeau:chapeaux '
  + 'manteau:manteaux oiseau:oiseaux agneau:agneaux jumeau:jumeaux chameau:chameaux beau:beaux nouveau:nouveaux royal:royaux amical:amicaux '
  + 'original:originaux').split(' ').map(x => x.split(':')));
const plur = m => PLURIELS[m] || (/[sx]$/.test(m) ? m : m + 's');
const FEMININS = Object.fromEntries(('blanc:blanche gros:grosse long:longue léger:légère joyeux:joyeuse curieux:curieuse délicieux:délicieuse neuf:neuve '
  + 'gentil:gentille bon:bonne beau:belle nouveau:nouvelle vieux:vieille ancien:ancienne roux:rousse doux:douce frais:fraîche sec:sèche '
  + 'épais:épaisse').split(' ').map(x => x.split(':')));
const TRAITS = new Map();                                                    /* mot → Set de 'ms' 'fs' 'mp' 'fp' */
const poser = (mot, ...t) => TRAITS.set(mot, new Set([...(TRAITS.get(mot) || []), ...t]));
for (const x of [...NOMS, ...ETENDUS]) { poser(x.nom, x.g + 's'); poser(plur(x.nom), x.g + 'p'); }
for (const p of PAIRES) { poser(p.m, 'ms'); poser(plur(p.m), 'mp'); poser(p.f, 'fs'); poser(p.f + 's', 'fp'); }
const adjectif = (ms, fs) => { poser(ms, 'ms'); poser(plur(ms), 'mp'); poser(fs, 'fs'); poser(fs + 's', 'fp'); };
for (const { ms } of Object.values(ADJ)) adjectif(ms, FEMININS[ms] || (ms.endsWith('e') ? ms : ms + 'e'));
for (const { pp } of PARTICIPES) adjectif(pp, pp + 'e');
/* noms des sujets de participes et d'attributs : genre écrit à la main */
for (const [g, noms] of [['m', 'volet vélo pain bateau seau rideau chemin gâteau sac outil mur sentier geste fruit chiot costume clocher lac manteau renard coussin poulain château pantalon'],
  ['f', 'fenêtre barrière pomme table lampe tarte tente cabane pelle rue voile carte lettre clairière porte tulipe jument vache nuit laine branche idée queue valise veste eau'
    + ' chanson journée soupe parole robe barque pouliche couverture tour flûte trompette chemise louve renarde']]) {
  for (const m of noms.split(' ')) { poser(m, g + 's'); poser(/eau$/.test(m) ? m + 'x' : m + 's', g + 'p'); }
}
const VERBE = /^(?:est|sont|semblent|reste|restent|devient|deviennent|paraît|paraissent)$/, FINI = /^(.+) (\S+) $/;
for (const [mots, t] of [['un le mon ce cet', 'ms'], ['une la ma cette', 'fs']]) for (const m of mots.split(' ')) poser(m, t);
for (const m of ['des', 'les', 'mes', 'ces']) poser(m, 'mp', 'fp');

const VOYELLE = /^(?:[aeiouyâéèêîôœ]|histoire)/;
/* traits communs à tous les mots du groupe (Set vide : mal écrit) ; déterminant devant une voyelle compris */
function traits(groupe) {
  const mots = groupe.trim().split(/\s+/), [det, suite] = mots;
  let commun = new Set(['ms', 'fs', 'mp', 'fp']);
  mots.forEach((m, i) => {
    let t = TRAITS.get(m);
    if (!t) { commun = new Set(); return; }                                  /* « chevals », « lecteuse » : pas un mot */
    if (i === 0 && suite && m === 'mon' && VOYELLE.test(suite)) t = new Set(['ms', 'fs']);
    commun = new Set([...commun].filter(x => t.has(x)));
  });
  if (suite && ((['ce', 'le', 'la', 'ma'].includes(det) && VOYELLE.test(suite)) || (det === 'cet' && !VOYELLE.test(suite)))) return new Set();
  return commun;
}
const COMPL = / (de la|de l’|du|des|de mon|de ma|de mes) ?.+$/;
/* ce que donnerait la règle choisie : « cheval » avec un -s, en -aux… (écrit ici, jamais montré à l'enfant) */
const regle = (m, r) => (r === 'avec un -s' ? m + 's' : r === 'avec un -x' ? m + 'x' : r === 'en -aux' ? m.replace(/ai?l$/, 'aux') : m);
/* groupe (déterminant, noms, adjectifs) obtenu en mettant ce choix à la place du trou */
function avec(it, choix) {
  const { before, after } = it.data.sentence || { before: '', after: '' };
  if (it.data.fini) choix = regle(before.split(', ')[0].split(' ')[1], choix);
  let t = (before + choix + after).replace(/\u202F/g, ' ');
  if (it.kind === 'pluriel' || it.kind === 'feminin') t = t.split(', ')[1];  /* « un cheval, des … » */
  return t.replace(COMPL, '');
}

test('accord : contrat de l’item, une seule bonne réponse, aucune notion avant sa date', () => {
  assert.equal(axis, 'fr.accord_gn');
  assert.deepEqual(CALENDAR, { notions: NOTIONS, families: FAMILIES });
  for (const [id, n] of Object.entries(NOTIONS)) {
    assert.match(id, /^fr\.accord_gn:[A-Za-z0-9_.-]{1,40}$/);
    assert.ok(FAMILIES[n.fam] && FAMILIES[n.fam].child && FAMILIES[n.fam].adult && FAMILIES[n.fam].icon, id);
    assert.ok(['bo', 'livret', '2019', 'annee', 'courant', 'caramel'].includes(n.src), id);
  }
  assert.equal(new Set(_specs.map(s => s.key)).size, _specs.length, 'clés uniques');
  for (const [A, it] of ITEMS) {
    const ou = `${it.key} (A = ${A})`, v = it.choices.map(c => c.value);
    assert.equal(it.axis, axis, ou);
    assert.ok(KINDS.includes(it.kind) && it.ui === 'choix', ou);
    assert.match(it.key, /^fr\.accord_gn:[a-z0-9:._-]+$/, ou);
    assert.ok(it.notions.includes(it.notion) && it.notions.every(n => NOTIONS[n]), ou);
    assert.equal(it.leitner, false, ou);
    assert.ok(it.prompt.length <= 60 && it.hint.length <= 110 && it.explain.length <= 160, `${ou} : ${it.explain} ${it.explain.length}`);
    assert.ok(it.A <= Math.max(A, PREMIER) + 1e-9, `${ou} : question de niveau ${it.A}`);
    assert.ok(it.A >= Math.max(...it.notions.map(date)) - 1e-9, `${ou} : avant sa notion`);
    assert.ok(v.length >= 3 && v.length <= 4 && new Set(v).size === v.length, `${ou} : ${v}`);
    assert.ok(it.choices.every(c => c.label === c.value) && v.includes(it.answer), ou);
    assert.ok('mf'.includes(it.data.genre) && 'sp'.includes(it.data.nombre), ou);
    if (it.data.sentence) assert.deepEqual(Object.keys(it.data.sentence), ['before', 'after'], ou);
  }
});

test('accord : recalculé pour chaque choix, seule la réponse est juste', () => {
  let n = 0;
  for (const [, it] of ITEMS) {
    const trait = it.data.genre + it.data.nombre;
    if (it.kind === 'genre') {
      assert.deepEqual([...traits(it.data.gn)], [trait], it.data.gn);
      assert.equal(it.answer, { m: 'masculin', f: 'féminin' }[it.data.genre] + ' ' + { s: 'singulier', p: 'pluriel' }[it.data.nombre], it.key);
      continue;
    }
    for (const { value } of it.choices) {
      let ok;
      if (/:(participe|attribut)$/.test(it.notion)) {
        /* sujet : le nom principal ; deux noms : pluriel, masculin dès qu'un nom est masculin */
        const [, debut, verbe] = FINI.exec(it.data.sentence.before), sujet = debut.toLowerCase(), noms = sujet.split(' et ').map(x => [...traits(x.replace(COMPL, ''))][0]);
        const attendu = noms.length > 1 ? (noms.some(x => x[0] === 'm') ? 'mp' : 'fp') : noms[0];
        assert.equal(trait, attendu, sujet);
        assert.ok(VERBE.test(verbe), verbe);
        assert.equal(/(sont|[^i]ent)$/.test(verbe), attendu[1] === 'p', sujet);   /* « devient » est au singulier */
        ok = TRAITS.get(value).has(attendu);
      } else ok = traits(avec(it, value)).has(trait);
      assert.equal(ok, value === it.answer, `${it.key} : « ${avec(it, value)} »`);
      n++;
    }
  }
  assert.ok(n > 5000);
});

test('accord, pluriel et feminin : le mot donné et la réponse vont ensemble', () => {
  for (const [, it] of ITEMS.filter(([, it]) => ['pluriel', 'feminin'].includes(it.kind))) {
    const [donne, det] = it.data.sentence.before.split(', ');
    const de = traits(donne), g = it.data.genre;
    if (it.kind === 'pluriel') { assert.ok(de.has(g + 's'), donne); assert.equal(det + (it.data.fini || it.answer), 'des ' + donne.split(' ').slice(1).map(plur).join(' ')); }
    else { assert.equal(det, 'une '); assert.ok(de.has('ms'), donne); assert.ok(PAIRES.some(p => 'un ' + p.m === donne && p.f === it.answer), donne); }
  }
});

test('accord, tout le groupe : de vraies formes, une seule combinaison bien accordée, jamais juste au départ', () => {
  const produit = l => l.reduce((r, f) => r.flatMap(x => f.map(y => [...x, y])), [[]]);
  let n = 0;
  for (const [A, it] of TOUS.filter(([, it]) => it.kind === 'accorde')) {
    const { det, roues, genre, nombre } = it.data, ou = `${it.key} (A = ${A})`;
    assert.ok(it.ui === 'geste' && !it.choices && it.prompt.length <= 60 && it.hint.length <= 110 && it.explain.length <= 160 && it.A >= Math.max(...it.notions.map(date)) - 1e-9, ou);
    assert.ok(roues.length >= 2 && roues.every(l => l.length > 1 && new Set(l).size === l.length && l.every(m => TRAITS.has(m))), ou);
    const justes = produit(roues).filter(l => traits(det + ' ' + l.join(' ')).size);
    assert.ok(justes.some(l => l.join(' ') === it.answer) && traits(det + ' ' + it.answer).has(genre + nombre), ou);
    assert.deepEqual(justes.map(l => l.join(' ')), [it.answer], ou);
    assert.notEqual(roues.map(l => l[0]).join(' '), it.answer, ou);
    assert.ok(it.explain.includes(`${det} ${it.answer}`), it.explain);
    n++;
  }
  assert.ok(n > 400, String(n));
});

/* demande du parent (24/12/2026) : aucun mot qui n'existe pas, même en mauvaise réponse */
test('accord : chaque choix est fait de vrais mots, ou dit la règle du pluriel', () => {
  let regles = 0;
  for (const [, it] of ITEMS.filter(([, it]) => it.kind !== 'genre')) {
    if (it.data.fini) { regles++; for (const { value } of it.choices) assert.match(value, /^(avec un -[sx]|en -aux|sans rien changer)$/, it.key); continue; }
    for (const { value } of it.choices) for (const m of value.replace(COMPL, '').split(' ')) assert.ok(TRAITS.has(m), `${it.key} : ${m}`);
  }
  assert.ok(regles > 40, 'pluriels particuliers : ' + regles);
});

test('accord : euphonie et place des adjectifs (vieil arbre, de petits chats : jamais demandés)', () => {
  const textes = ITEMS.map(([, it]) => it.data.gn || avec(it, it.answer));
  for (const t of textes) {
    assert.ok(!/\b(beau|nouveau|vieux|ce|la|le|ma) (?:[aeiouyâéèêîôœ]|histoire)/.test(t), t);
    assert.ok(!/^des (petit|grand|joli|gros|beau|nouve|vieux|vieil|haut|long|gentil|bon)/.test(t), t);
  }
  /* un complément du nom d'un autre genre ou d'un autre nombre que le nom principal : sinon la question ne sert à rien */
  for (const x of ETENDUS) assert.match(x.compl, /^(du|de la|de l’|des|de mon|de ma) ?\S+$/);
});

test('accord : déterminisme, options kind, locked et avoid, tout A accepté', () => {
  for (const A of [0, 0.7, 1.5, 2.6, 3.8, 5.6]) assert.deepEqual(gen(A, makeRng('d' + A)), gen(A, makeRng('d' + A)));
  for (const A of [-1, NaN, undefined, 9]) assert.ok(gen(A, makeRng('x')).key);
  for (const kind of KINDS) for (let A = 0; A <= 5.6; A += 0.4) assert.equal(gen(A, makeRng(kind + A), { kind }).kind, kind);
  const locked = new Set(['fr.accord_gn:participe', 'fr.accord_gn:irregulier']);
  for (let g = 0; g < 200; g++) assert.ok(!gen(5, makeRng('l' + g), { locked }).notions.some(n => locked.has(n)));
  assert.ok(gen(1, makeRng('tout'), { avoid: new Set(_specs.map(s => s.key)), locked: new Set(Object.keys(NOTIONS)) }).key);
});

test('accord : 12 tirages sans répétition, 40 questions à chaque demi-niveau, un quart de révision', () => {
  for (let A = 0; A <= 5.6; A += 0.5) {
    const recentes = _specs.filter(s => s.L <= Math.max(A, PREMIER) + 1e-9 && s.N >= seuil(A));
    assert.ok(recentes.length >= 40, `A = ${A} : ${recentes.length}`);
    for (let g = 0; g < 8; g++) {
      const rng = makeRng(`v${A}-${g}`), avoid = new Set(), supports = new Set();
      for (let i = 0; i < 12; i++) { const it = gen(A, rng, { avoid }); avoid.add(it.key); supports.add(it.key.split(':')[2]); }
      assert.equal(avoid.size, 12, 'A = ' + A);
      assert.equal(supports.size, 12, 'jamais deux fois le même nom, A = ' + A);
    }
  }
  const hauts = TIRAGES.filter(([A]) => A >= 3.5), revus = hauts.filter(([A, it]) => date(it.notion) < seuil(A));
  assert.ok(Math.abs(revus.length / hauts.length - 0.25) < 0.06, `révision : ${revus.length / hauts.length}`);
});

test('accord : typographie, élisions, ton ; l’indice ne donne pas la réponse', () => {
  for (const [, it] of ITEMS) {
    for (const t of [it.prompt, it.say, it.hint, it.explain]) {
      const ou = `${it.key} : ${t}`;
      assert.ok(t === t.trim() && !/\s\s/.test(t) && /[.?!»…]$/.test(t), ou);
      assert.ok(!/['"/()]|\.\.\.|undefined|null/.test(t), ou);
      assert.ok(!/«[^\u202F]|[^\u202F][»?!:;]/.test(t), ou);
      assert.ok(!/(^|[\s’])(de les?|à les?|si ils?)\s/i.test(t), ou);
      assert.ok(!/(^|\s)(le|la|de|je|ne|se|me|te|que) [aeiouyàâéèêîôœ]/i.test(t), ou);
      assert.ok(!/\b(faux|fausse|erreur|raté)/i.test(t), ou);
    }
    for (const [, mot, fin] of it.explain.matchAll(/«\u202F([\p{L}-]+)\u202F» finit (?:déjà )?(?:en|par un) -(\p{L}+)/gu)) assert.ok(mot.endsWith(fin), it.explain);
    assert.ok(!it.hint.includes(`«\u202F${it.answer}\u202F»`), `${it.key} : ${it.hint}`);
    if (it.kind !== 'determinant') assert.ok(!new RegExp(`(^|\\s)${it.answer}(\\s|$)`).test(it.hint), `${it.key} : ${it.hint}`);   /* « un seul » */
    const s = it.data.sentence;
    if (s) {
      const t = s.before + it.answer + s.after;
      assert.ok(!/\s\s|undefined/.test(t) && t === t.trim(), `${it.key} : ${t}`);
      assert.ok(t.split(/[\s’]+/).length <= (it.A < 2 ? 8 : it.A < 3 ? 12 : 16), t);
    }
  }
});

test('accord : tous les attributs ont leur adjectif ; au CM2, aucune notion ne prend un tiers des questions, plus de groupes du CE1 à la fin', () => {
  assert.ok(ATTRIBUTS.length >= 36 && ATTRIBUTS.every(x => x.a && x.a[x.g + x.n]));
  for (const A of [4.4, 5, 5.6]) {
    const n = {}, rng = makeRng('part' + A);
    for (let i = 0; i < 800; i++) { const { notion } = gen(A, rng); n[notion] = (n[notion] || 0) + 1; }
    assert.ok(Math.max(...Object.values(n)) < 800 / 3 && n['fr.accord_gn:attribut'] > 60, JSON.stringify(n));
    if (A > 5) assert.ok(!n['fr.accord_gn:genre'] && !n['fr.accord_gn:adjectif'], JSON.stringify(n));
  }
});
