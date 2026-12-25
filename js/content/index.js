/* ============ REGISTRE DES GÉNÉRATEURS DE CONTENU ============
   Chaque module de contenu exporte :
     export const axis = 'ma.ligne';
     export function gen(A, rng, opts) → item          (A = niveau absolu 0…5,6, cf. core/levels.js)
     export function fromKey(key, A, rng) → item|null  (facultatif : rejouer une clé Leitner)
   Chargement paresseux : le shell de jeu attend loadGenerator(axis) avant de monter le jeu. */

const LOADERS = {
  'ma.ligne': () => import('./maths/ligne.js'),
  'ma.faits': () => import('./maths/faits.js'),
  'ma.procedures': () => import('./maths/procedures.js'),
  'ma.operations': () => import('./maths/operations.js'),
  'ma.problemes': () => import('./maths/problemes.js'),
  'fr.conjug': () => import('./fr/conjug.js'),
  'fr.ortho': () => import('./fr/ortho.js'),           /* v2.20 : les mots à savoir écrire ; opts.word ou opts.words : la dictée de la semaine (./fr/dictee.js) */
  'fr.fluence': () => import('./stories/index.js'),
  /* v2.15 : quatre compétences, une seule banque de mots */
  'fr.phono': () => import('./fr/sons.js').then(m => m.PHONO),
  'fr.lettres': () => import('./fr/sons.js').then(m => m.LETTRES),
  'fr.ecrire_syll': () => import('./fr/sons.js').then(m => m.ECRIRE_SYLL),
  'fr.decodage': () => import('./fr/sons.js').then(m => m.DECODAGE),
  /* v2.16 : les huit compétences des sept nouveaux jeux pour apprendre */
  'ma.nombres': () => import('./maths/nombres.js'),
  'ma.denombrer': () => import('./maths/denombrer.js'),
  'ma.repres': () => import('./maths/repres.js'),
  'fr.classes': () => import('./fr/classes.js'),
  'fr.constituants': () => import('./fr/constituants.js'),
  'fr.accord_gn': () => import('./fr/accord-gn.js'),
  'fr.vocab': () => import('./fr/vocab.js'),
  'fr.comp_oral': () => import('./fr/comp-oral.js'),
  /* v2.19 : comprendre un texte lu, l'heure et les durées, les mesures */
  'fr.comp_ecrit': () => import('./fr/comp-ecrit.js'),
  'ma.temps': () => import('./maths/temps.js'),
  'ma.mesures': () => import('./maths/mesures.js'),
  /* v2.20 */
  'ma.monnaie': () => import('./maths/monnaie.js'),
  'ma.donnees': () => import('./maths/donnees.js'),
  'ma.geo': () => import('./maths/geo.js')
};

const cache = new Map();
export function hasGenerator(axis) { return !!LOADERS[axis]; }
export async function loadGenerator(axis) {
  if (!LOADERS[axis]) throw new Error('Pas de générateur pour ' + axis);
  if (!cache.has(axis)) cache.set(axis, await LOADERS[axis]());
  return cache.get(axis);
}
/* accès synchrone après chargement (null si pas encore chargé) */
export function generatorSync(axis) { return cache.get(axis) || null; }
