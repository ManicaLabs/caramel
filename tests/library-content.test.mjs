/* Bibliothèque : dictées et poésies toutes prêtes (js/content/library-fr.js) — ids, classes, effectifs, forme stable
   sous les fonctions de nettoyage (ce que l'espace parents enregistrerait), limites, objets gelés. */
import { test, assert } from './_t.mjs';
import { BUILTIN_DICTEES, BUILTIN_POEMS, CLASSES } from '../js/content/library-fr.js';
import { cleanWord, cleanPhrase, MAX_WORDS, MAX_WORD_LEN, MAX_PHRASE_LEN } from '../js/core/dictee.js';
import { cleanPoemText, cleanLabel, TITLE_MAX, AUTHOR_MAX, TEXT_MAX, LINES_MAX, WORDS_MAX } from '../js/content/poems.js';

const perClass = list => Object.fromEntries(CLASSES.map(c => [c, list.filter(x => x.classe === c)]));
const wordCount = t => t.split(/\s+/).filter(Boolean).length;

test('bibliothèque : 5 classes, ids uniques, stables et au bon format', () => {
  assert.deepEqual([...CLASSES], ['CP', 'CE1', 'CE2', 'CM1', 'CM2']);
  for (const [list, p] of [[BUILTIN_DICTEES, 'bd'], [BUILTIN_POEMS, 'bp']]) {
    assert.equal(new Set(list.map(x => x.id)).size, list.length, 'ids uniques');
    for (const c of CLASSES) {
      list.filter(x => x.classe === c).forEach((x, i) =>
        assert.equal(x.id, `${p}-${c.toLowerCase()}-${String(i + 1).padStart(2, '0')}`, 'id numéroté dans l’ordre'));
    }
    for (const x of list) assert.ok(CLASSES.includes(x.classe), x.id);
  }
});

test('bibliothèque : 6 dictées par classe, 3 ou 4 poésies par classe', () => {
  assert.equal(BUILTIN_DICTEES.length, 30);
  for (const [c, l] of Object.entries(perClass(BUILTIN_DICTEES))) assert.equal(l.length, 6, c);
  for (const [c, l] of Object.entries(perClass(BUILTIN_POEMS))) assert.ok(l.length >= 3 && l.length <= 4, c);
  assert.ok(BUILTIN_POEMS.length >= 15 && BUILTIN_POEMS.length <= 20);
});

test('dictées : 8 à 12 mots, sans doublon, inchangées par cleanWord / cleanPhrase, limites respectées', () => {
  for (const d of BUILTIN_DICTEES) {
    assert.equal(d.title, cleanLabel(d.title), d.id + ' titre');
    assert.ok(d.title && d.title.length <= TITLE_MAX, d.id);
    assert.ok(d.words.length >= 8 && d.words.length <= 12 && d.words.length <= MAX_WORDS, d.id + ' nombre de mots');
    const seen = new Set();
    for (const x of d.words) {
      assert.equal(x.w, cleanWord(x.w), `${d.id} « ${x.w} »`);
      assert.ok(x.w && x.w.length <= MAX_WORD_LEN, d.id);
      const k = x.w.toLocaleLowerCase('fr');
      assert.ok(!seen.has(k), `${d.id} doublon « ${x.w} »`);
      seen.add(k);
      if ('s' in x) {
        assert.equal(x.s, cleanPhrase(x.s), `${d.id} « ${x.s} »`);
        assert.ok(x.s.length <= MAX_PHRASE_LEN, d.id);
      }
      assert.deepEqual(Object.keys(x).filter(k2 => k2 !== 'w' && k2 !== 's'), []);
    }
    const withS = d.words.filter(x => x.s).length;
    assert.ok(withS >= 2 && withS <= d.words.length * 0.7, `${d.id} : ${withS} phrases`);
  }
});

test('poésies : texte, titre et auteur inchangés par le nettoyage, limites respectées', () => {
  for (const p of BUILTIN_POEMS) {
    assert.equal(p.text, cleanPoemText(p.text), p.id + ' texte');
    assert.equal(p.title, cleanLabel(p.title), p.id + ' titre');
    assert.equal(p.author, cleanLabel(p.author, AUTHOR_MAX), p.id + ' auteur');
    assert.ok(p.title && p.title.length <= TITLE_MAX && p.author && p.author.length <= AUTHOR_MAX, p.id);
    const lines = p.text.split('\n');
    assert.ok(p.text.length <= TEXT_MAX && lines.length <= LINES_MAX && wordCount(p.text) <= WORDS_MAX, p.id + ' limites');
    assert.ok(!/\n\n\n/.test(p.text) && lines[0] && lines.at(-1), p.id + ' strophes');
    const verses = lines.filter(Boolean).length;
    assert.ok(verses >= 4 && verses <= 24, `${p.id} : ${verses} vers`);
    if (p.classe === 'CP') assert.ok(verses <= 8, p.id + ' CP ≤ 8 vers');
  }
});

test('poésies : aucun poète du XXᵉ siècle encore protégé', () => {
  const PROTEGES = /Pr[ée]vert|Car[êe]me|Desnos|Paul Fort|Apollinaire|Claude Roy|Aragon|Éluard|Eluard|Brassens/;
  for (const p of BUILTIN_POEMS) assert.ok(!PROTEGES.test(p.author), p.id);
});

test('bibliothèque : tout est gelé', () => {
  assert.ok(Object.isFrozen(BUILTIN_DICTEES) && Object.isFrozen(BUILTIN_POEMS));
  for (const d of BUILTIN_DICTEES) {
    assert.ok(Object.isFrozen(d) && Object.isFrozen(d.words), d.id);
    for (const x of d.words) assert.ok(Object.isFrozen(x), d.id);
  }
  for (const p of BUILTIN_POEMS) assert.ok(Object.isFrozen(p), p.id);
});
