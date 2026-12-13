/* ============ BIBLIOTHÈQUE : génère js/content/library-fr.js depuis tools/library/dictees.txt et poemes.txt ============
   Format des sources (une ligne vide n'a de sens que dans une poésie, entre deux strophes) :
     ## CE1 | Le son [on]                    ← dictée : classe | titre, puis un mot par ligne, « mot | phrase » facultatif
     le pont | Le pont traverse la rivière.
     ## CM1 | Les Colombes | Théophile Gautier   ← poésie : classe | titre | auteur, puis les vers
   Le nettoyage de l'appli (apostrophe ’, espaces fines, majuscule et point des phrases) est appliqué ici.
   Les ids ('bd-ce1-07', 'bp-cm2-03') suivent l'ordre d'apparition PAR CLASSE : ajouter à la fin, ne jamais retirer ni
   déplacer un bloc (un id déjà donné à un enfant doit rester le même).
     node tools/library/build.mjs                 écrit js/content/library-fr.js
     node tools/library/build.mjs --check f.txt…  vérifie des brouillons (blocs, doublons, textes changés par le nettoyage) */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanWord, cleanPhrase, MAX_WORDS } from '../../js/core/dictee.js';
import { cleanPoemText, cleanLabel, TEXT_MAX, LINES_MAX, WORDS_MAX } from '../../js/content/poems.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const CLASSES = ['CP', 'CE1', 'CE2', 'CM1', 'CM2'];
const q = s => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/ /g, '\\u202F').replace(/ /g, '\\u00A0') + "'";
const blocks = text => text.split(/^## /m).slice(1).map(b => {
  const [h, ...rest] = b.replace(/\n+$/, '').split('\n');
  return { head: h.split(' | ').map(s => s.trim()), rest };
});
const isPoem = b => b.head.length >= 3;

/* problèmes d'un ensemble de blocs → liste de messages (vide = bon) */
function problems(list) {
  const out = [], titles = new Set();
  for (const { head: [c, title, author], rest } of list) {
    const where = `« ${title} » (${c})`;
    if (!CLASSES.includes(c)) out.push(`${where} : classe inconnue`);
    if (!cleanLabel(title)) out.push(`${where} : titre vide`);
    const tk = c + '|' + String(title).toLowerCase();
    if (titles.has(tk)) out.push(`${where} : titre en double dans la classe`);
    titles.add(tk);
    if (author !== undefined) {
      if (!cleanLabel(author, 40)) out.push(`${where} : auteur vide`);
      const text = rest.join('\n');
      const clean = cleanPoemText(text);
      if (clean.length > TEXT_MAX || clean.split('\n').length > LINES_MAX || clean.split(/\s+/).length > WORDS_MAX) out.push(`${where} : trop long`);
      if (c === 'CP' && clean.split('\n').filter(Boolean).length > 8) out.push(`${where} : plus de 8 vers au CP`);
    } else {
      const seen = new Set();
      if (rest.length < 8 || rest.length > Math.min(12, MAX_WORDS)) out.push(`${where} : ${rest.length} mots (8 à 12 attendus)`);
      for (const l of rest) {
        const [w, s] = l.split(' | ');
        if (!w || cleanWord(w) !== w.replace(/'/g, '’')) out.push(`${where} : mot « ${w} » changé par le nettoyage`);
        if (s !== undefined && !cleanPhrase(s)) out.push(`${where} : phrase vide`);
        const k = String(w).toLocaleLowerCase('fr');
        if (seen.has(k)) out.push(`${where} : « ${w} » en double`);
        seen.add(k);
      }
    }
  }
  return out;
}
const tally = list => CLASSES.map(c => c + ' ' + list.filter(b => b.head[0] === c).length).join(' · ');

if (process.argv[2] === '--check') {
  let bad = 0;
  for (const f of process.argv.slice(3)) {
    const list = blocks(readFileSync(f, 'utf8'));
    const p = problems(list);
    console.log(`${f} : ${list.filter(b => !isPoem(b)).length} dictées, ${list.filter(isPoem).length} poésies (${tally(list)})`);
    for (const m of p) console.log('  ✗ ' + m);
    bad += p.length;
  }
  process.exit(bad ? 1 : 0);
}

const dl = blocks(readFileSync(join(HERE, 'dictees.txt'), 'utf8'));
const pl = blocks(readFileSync(join(HERE, 'poemes.txt'), 'utf8'));
const p = problems(dl).concat(problems(pl));
if (p.length) { for (const m of p) console.log('✗ ' + m); process.exit(1); }
const count = {};
const id = (pre, c) => `${pre}-${c.toLowerCase()}-${String((count[pre + c] = (count[pre + c] || 0) + 1)).padStart(2, '0')}`;
let dic = '', poe = '';
for (const { head: [c, title], rest } of dl) {
  const ws = rest.map(l => { const [w, s] = l.split(' | '); return '[' + [q(cleanWord(w))].concat(s ? [q(cleanPhrase(s))] : []).join(', ') + ']'; });
  dic += `  dictee(${q(id('bd', c))}, ${q(c)}, ${q(cleanLabel(title))}, [\n    ${ws.join(',\n    ')}\n  ]),\n`;
}
for (const { head: [c, title, author], rest } of pl) {
  poe += `  poeme(${q(id('bp', c))}, ${q(c)}, ${q(cleanLabel(title))}, ${q(cleanLabel(author, 40))}, [\n    ${cleanPoemText(rest.join('\n')).split('\n').map(q).join(',\n    ')}\n  ]),\n`;
}
const out = `/* ============ BIBLIOTHÈQUE : DICTÉES ET POÉSIES TOUTES PRÊTES — contenu pur (aucun accès au DOM ni au stockage) ============
   FICHIER GÉNÉRÉ par tools/library/build.mjs depuis tools/library/dictees.txt et poemes.txt : modifier les sources, pas ce fichier.
   Listes de dictée par classe (CP → CM2 : sons, graphies, mots invariables, accords, homophones…) et poésies courtes, que
   l'adulte ajoute d'un geste dans l'espace parents. Une dictée a la forme de profile.dictee (js/core/dictee.js : { w, s? },
   8 à 12 mots) ; une poésie, celle de profile.poems (js/content/poems.js : title, author, text).
   Les ids sont stables ('bd-ce1-03', 'bp-cm2-01') : ne jamais les renuméroter ni les réutiliser.

   Sources — dictées : thèmes et mots courants de la progression de l'école élémentaire (éduscol), mots fréquents de l'échelle
   Dubois-Buyse. Poésies : textes du patrimoine scolaire, tels qu'ils sont donnés dans les recueils (orthographe modernisée
   pour les textes anciens).
   RÈGLE DU DOMAINE PUBLIC (France) : uniquement des auteurs morts avant 1950 et non « morts pour la France » (pas de
   prorogation de guerre), ou des textes traditionnels sans auteur connu. Jamais de poète du XXᵉ siècle encore protégé
   (Prévert, Carême, Desnos, Fort, Apollinaire, Claude Roy…). Un poème long est donné en « (extrait) », par strophes entières.
   À FAIRE RELIRE PAR UN ADULTE : chaque mot, chaque phrase, chaque vers (tests : tests/library-content.test.mjs). */

const dictee = (id, classe, title, words) => Object.freeze({
  id, classe, title, words: Object.freeze(words.map(([w, s]) => Object.freeze(s ? { w, s } : { w })))
});
const poeme = (id, classe, title, author, lines) => Object.freeze({ id, classe, title, author, text: lines.join('\\n') });

export const CLASSES = Object.freeze(['CP', 'CE1', 'CE2', 'CM1', 'CM2']);

export const BUILTIN_DICTEES = Object.freeze([
${dic}]);

export const BUILTIN_POEMS = Object.freeze([
${poe}]);
`;
writeFileSync(join(ROOT, 'js/content/library-fr.js'), out);
console.log(`✓ js/content/library-fr.js : dictées ${tally(dl)} ; poésies ${tally(pl)}`);
