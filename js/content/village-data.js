/* ============ VILLAGE : CATALOGUE, PRIX, TERRAINS, BONUS (v2.8) ============
   Module pur (aucun accès au navigateur), testé par tests/village.test.mjs. Demande du parent du 13/12/2026 : « créer son
   univers en achetant des bâtiments avec les pommes pour s'occuper des animaux ; des zones en attente où ajouter, au fur et
   à mesure de l'aventure, de nouveaux bâtiments (dormir, laver, nourrir, jouer avec les copains…) ».
   Données de l'enfant : profile.village = { plots: { <terrain>: <bâtiment> }, lvl: { <bâtiment>: 1-3 }, day: { d, sleep,
   play, feed } } (normalisé par js/core/profiles.js : normVillage ; les jauges, elles, restent communes à tous les animaux).

   Économie (mesurée sur js/core/manche.js et economy.js) : 1 🍎 par bonne réponse, 10 🍎 par étoile de course, +10 🍎 de
   série du jour, +10 🍎 de balade finie : un enfant régulier (≈ 20 min par jour) gagne de 40 à 60 🍎 par jour. Prix réglés
   pour « un nouveau bâtiment tous les 2 à 4 jours » : de 70 à 200 🍎 (moyenne 117 ≈ 2,6 jours) ; une amélioration coûte
   la moitié (niveau 2) puis le prix entier (niveau 3) du bâtiment de soins, 30 à 40 🍎 puis le double pour un bâtiment
   fixe (surtout décoratif).
   Terrains (6) : companion.minutes = le temps d'apprentissage cumulé (jamais le score). 2 ouverts au départ ; les autres
   suivent le rythme de l'aventure : 30 min (≈ 2 jours de jeu), 90 min (≈ 1 semaine), 180 min (≈ 2 semaines), 300 min (≈ 1
   mois : c'est aussi le stade « champion » du compagnon, js/ui/companion-life.js STAGE_MINUTES). Les terrains arrivent donc
   un peu après les pommes pour les derniers : on a toujours un terrain libre pour son prochain achat sans que tout soit
   offert d'un coup.
   Bonus (bâtiments de soins) : niveau 1 = le soin de base ; niveau 2 = +1 usage gratuit par jour (la cantine : 1 repas
   gratuit) ; niveau 3 = en plus, les gains sont ×1,5 (la règle « ça sert » de care.js, elle, ne change pas). */

export const FIXED_IDS = Object.freeze(['jeux', 'maison', 'boutique', 'balade', 'ecole', 'place']);
export const BUILD_IDS = Object.freeze(['cabane', 'bain', 'cantine', 'aire', 'parc', 'fontaine', 'jardin']);
export const PLOT_IDS = Object.freeze(['t1', 't2', 't3', 't4', 't5', 't6']);
export const PLOT_MINUTES = Object.freeze({ t1: 0, t2: 0, t3: 30, t4: 90, t5: 180, t6: 300 });
export const MAX_LEVEL = 3;
export const GAIN_MULT = 1.5;                 /* niveau 3 */
export const isPlotId = id => typeof id === 'string' && PLOT_IDS.includes(id);
export const isFixedId = id => typeof id === 'string' && FIXED_IDS.includes(id);
export const isBuildId = id => typeof id === 'string' && BUILD_IDS.includes(id);

/* ---------- les milieux du plateau (v2.14) ----------
   Demande du parent du 23/12/2026 : « des zones plus marquées selon les animaux ». Dans l'ordre du chemin ; pets = les
   espèces qui y vivent (chacune une seule fois, tests/village.test.mjs) ; le lagon est au bout du chemin, sans bâtiment. */
export const ZONES = Object.freeze([
  { id: 'ferme', name: 'La ferme', pets: ['pony', 'horse', 'cat', 'dog', 'chick', 'rabbit', 'guinea'] },
  { id: 'foret', name: 'La forêt', pets: ['bear', 'owl', 'wolf', 'redpanda', 'koala'] },
  { id: 'banquise', name: 'La banquise', pets: ['penguin', 'whale'] },
  { id: 'magie', name: 'Le pays magique', pets: ['unicorn', 'dragon'] },
  { id: 'savane', name: 'La savane', pets: ['lion', 'giraffe', 'kangaroo'] },
  { id: 'jungle', name: 'La jungle', pets: ['tiger', 'parrot', 'snake', 'panda'] },
  { id: 'lagon', name: 'Le lagon', pets: ['dolphin', 'flamingo', 'hippo', 'croc', 'capy'] }
]);
/* rang du milieu d'une espèce le long du chemin (inconnue : la ferme) */
export const zoneIndex = type => Math.max(0, ZONES.findIndex(z => z.pets.includes(type)));
export const zoneOf = type => ZONES[zoneIndex(type)].id;

/* name = enseigne ; what = une phrase ; lines = ce que fait le bâtiment à chaque niveau (1, 2, 3) ; up = prix des
   niveaux 2 et 3 ; price = prix de construction ; kind = soin de care.js ; act = verbe du gros bouton ;
   done / full = ce que dit le compagnon (sans accord : plusieurs animaux) */
const FANION = ['', 'Des fanions de fête 🎏', 'Des fanions, des fleurs et des lumières ✨'];
export const BUILDINGS = Object.freeze({
  jeux: { em: '🎪', name: 'Les jeux', fixed: true, up: [40, 80], lines: FANION },
  maison: { em: '🏡', name: 'La maison', fixed: true, up: [40, 80], lines: FANION },
  boutique: { em: '🛍️', name: 'La boutique', fixed: true, up: [40, 80], lines: FANION },
  balade: { em: '🗺️', name: 'La balade', fixed: true, up: [30, 60], lines: FANION },
  ecole: { em: '📚', name: 'L’école', fixed: true, up: [30, 60], lines: FANION },
  place: { em: '🏆', name: 'La place', fixed: true, up: [30, 60], lines: FANION },
  cabane: {
    em: '🛏️', name: 'La cabane-dodo', price: 120, up: [60, 120], kind: 'sleep', act: 'Faire dodo',
    what: 'Pour faire dodo et retrouver la forme.', built: 'La cabane-dodo est construite !',
    lines: ['1 dodo gratuit par jour', '2 dodos gratuits par jour', '2 dodos gratuits, et encore plus de forme !'],
    done: 'Zzz… Quel bon dodo ! 💤', full: 'Pas sommeil pour l’instant ! Reviens plus tard 😊'
  },
  bain: {
    em: '🛁', name: 'Le bain moussant', price: 100, up: [50, 100], kind: 'brush', act: 'Laver',
    what: 'Pour se laver et rire dans la mousse.', built: 'Le bain moussant est construit !',
    lines: ['1 bain gratuit par jour', '2 bains gratuits par jour', '2 bains gratuits, et encore plus de joie !'],
    done: 'Splich, splach ! Quel bain moussant ! 🫧', full: 'C’est déjà tout propre ! Reviens plus tard ✨'
  },
  cantine: {
    em: '🥕', name: 'La cantine', price: 80, up: [50, 100], kind: 'feed', act: 'Donner à manger',
    what: 'Pour donner à manger.', built: 'La cantine est construite !',
    lines: ['Tu choisis ce qu’ils mangent', '1 repas gratuit par jour', '1 repas gratuit, et qui rassasie encore plus !'],
    done: '', full: 'Plus faim pour l’instant ! 😊'
  },
  aire: {
    em: '🎠', name: 'L’aire de jeux', price: 160, up: [80, 160], kind: 'play', act: 'Jouer',
    what: 'Pour jouer ensemble avec les copains.', built: 'L’aire de jeux est construite !',
    lines: ['1 jeu gratuit par jour', '2 jeux gratuits par jour', '2 jeux gratuits, et encore plus de joie !'],
    done: 'Youpi ! Quelle belle partie avec les copains ! 🎠', full: 'Tout le monde a déjà bien rigolé ! Reviens plus tard 😊'
  },
  parc: {
    em: '🌳', name: 'Le parc', price: 200, up: [100, 200], kind: 'walk', act: 'Se promener',
    what: 'Pour se promener au grand air.', built: 'Le parc est construit !',
    lines: ['1 promenade gratuite par jour', '2 promenades gratuites par jour', '2 promenades gratuites, et encore plus de forme !'],
    done: 'Quelle belle promenade ! 🌳', full: 'Pas besoin de se promener pour l’instant 😊'
  },
  fontaine: {
    em: '⛲', name: 'La fontaine', price: 90, up: [40, 80],
    what: 'Elle fait de jolies gouttes dans ton village.', built: 'La fontaine est construite !', lines: FANION
  },
  jardin: {
    em: '🌸', name: 'Le jardin fleuri', price: 70, up: [30, 60],
    what: 'Des fleurs partout, c’est joli !', built: 'Le jardin fleuri est construit !', lines: FANION
  }
});
/* bâtiment que sert chaque soin (brush et walk existent aussi à l'accueil : sans bâtiment, la règle de base) */
export const KIND_BUILDING = Object.freeze({ brush: 'bain', walk: 'parc', sleep: 'cabane', play: 'aire', feed: 'cantine' });
export const CARE_BUILDINGS = Object.freeze(['cabane', 'bain', 'cantine', 'aire', 'parc']);

/* ---------- lecture du profil (tolérante : un champ absent ou abîmé = village vide) ---------- */
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const villageOf = p => (isObj(p) && isObj(p.village) ? p.village : {});
export const plotsOf = p => (isObj(villageOf(p).plots) ? villageOf(p).plots : {});
/* terrain où se trouve ce bâtiment de soins ou de décor (null : pas construit) */
export function plotOfBuilding(p, id) {
  const pl = plotsOf(p);
  for (const t of PLOT_IDS) if (own(pl, t) && pl[t] === id) return t;
  return null;
}
export const isBuilt = (p, id) => (isFixedId(id) ? true : plotOfBuilding(p, id) !== null);
/* niveau 0 : pas construit ; sinon 1 à 3 */
export function levelOf(p, id) {
  if (!isBuilt(p, id)) return 0;
  const l = isObj(villageOf(p).lvl) && own(villageOf(p).lvl, id) ? Math.trunc(Number(villageOf(p).lvl[id])) : 1;
  return Math.min(MAX_LEVEL, Math.max(1, Number.isFinite(l) ? l : 1));
}
/* bonus du soin `kind` pour ce profil : usages gratuits par jour et multiplicateur de gain */
export function careBonus(p, kind) {
  const id = KIND_BUILDING[kind];
  const lv = id ? levelOf(p, id) : 0;
  const base = kind === 'feed' ? 0 : 1;                           /* brossage, promenade, dodo, jeu : 1 gratuit ; repas : 0 */
  return { free: base + (lv >= 2 ? 1 : 0), mult: lv >= 3 ? GAIN_MULT : 1 };
}
/* compteur du jour de village.day (sleep, play, feed) */
export function dayCount(p, kind, today) {
  const d = villageOf(p).day;
  if (!isObj(d) || d.d !== today || !['sleep', 'play', 'feed'].includes(kind)) return 0;
  return Math.min(99, Math.max(0, Math.trunc(Number(d[kind])) || 0));
}
/* terrains ouverts avec ce temps d'apprentissage (minutes) */
export const plotsOpen = minutes => PLOT_IDS.filter(t => (Number(minutes) || 0) >= PLOT_MINUTES[t]);
/* prix de l'amélioration vers le niveau `to` (2 ou 3) */
export const upgradePrice = (id, to) => (BUILDINGS[id] && (to === 2 || to === 3) ? BUILDINGS[id].up[to - 2] : 0);
