/* ============ REGISTRE DES JEUX (v2.0 : 6 jeux ; v2.5 : 7 avec les Missions du ranch ; v2.6 : 8 avec la dictée ; v2.15 : 9 avec le train ;
   v2.16 : 16, un jeu pour chaque compétence du radar) ============
   Module pur (aucun import de jeu au chargement : chaque jeu est chargé à la demande).
   title peut contenir des jetons de template ({N} = nom du compagnon) → fillTemplate.
   Icônes : emoji d'Emoji 12 ou avant (Android anciens : pas de carré vide), d'où 📏 pour la clôture (D3-17). */

import { gradeIndex } from '../core/levels.js';
import { hasList as hasDictee, toWork as dicteeDue } from '../core/dictee.js';
import { zoneIndex } from '../content/village-data.js';

export const GAMES = [
  { id: 'course', title: 'La course de {N}', short: 'La course', icon: '🏁',
    blurb: 'Lis une histoire à voix haute et bats Zip !', axes: ['fr.fluence', 'fr.comp_ecrit'],
    primary: 'fr.fluence', minGrade: 0, tint: '#fce7f3', manche: { 10: 1, 15: 1, 20: 1 } },
  { id: 'cloture', title: 'Le Chemin de la clôture', short: 'La clôture', icon: '📏',
    blurb: 'Saute de piquet en piquet sur la ligne des nombres.', axes: ['ma.ligne'],
    primary: 'ma.ligne', minGrade: 0, tint: '#fef3c7', manche: { 10: 6, 15: 8, 20: 10 } },
  { id: 'tables', title: 'Le Galop des tables', short: 'Les tables', icon: '🏇',
    blurb: 'Trouve le résultat et saute les obstacles !', axes: ['ma.faits'],
    primary: 'ma.faits', minGrade: 0, tint: '#dcfce7', manche: { 10: 8, 15: 10, 20: 12 } },
  { id: 'pommes', title: 'Pommes express', short: 'Pommes express', icon: '🍎',
    blurb: 'Calcule de tête et remplis le panier.', axes: ['ma.procedures'],
    primary: 'ma.procedures', minGrade: 0, tint: '#fee2e2', manche: { 10: 8, 15: 10, 20: 12 } },
  { id: 'orchestre', title: 'Le Chef d’orchestre', short: 'L’orchestre', icon: '🎻',
    blurb: 'Conjugue en rythme avec les musiciens.', axes: ['fr.conjug'],
    primary: 'fr.conjug', minGrade: 1, tint: '#ede9fe', manche: { 10: 8, 15: 10, 20: 12 } },
  { id: 'operations', title: 'L’Atelier des opérations', short: 'Les opérations', icon: '🧮',
    blurb: 'Pose et calcule, colonne par colonne.', axes: ['ma.operations'],
    primary: 'ma.operations', minGrade: 1, tint: '#e0f2fe', manche: { 10: 2, 15: 3, 20: 4 } },
  /* v2.5 : un problème ≈ 40 à 90 s → manche courte (CDC §6 jeu 18, étude « problèmes » du 07/10/2026) */
  { id: 'missions', title: 'Les Missions du ranch', short: 'Les missions', icon: '🧭',
    blurb: 'Lis le problème du ranch et trouve la réponse.', axes: ['ma.problemes'],
    primary: 'ma.problemes', minGrade: 0, tint: '#fef9c3', manche: { 10: 4, 15: 5, 20: 6 } },
  /* v2.6 : la dictée de la semaine (liste tapée par un adulte, js/core/dictee.js). ready(profil) : le jeu n'a de sens
     qu'avec une liste — sans elle, il n'entre pas dans la balade (js/core/session.js) et sa tuile de « 🎲 Jeux » dit
     qu'un adulte doit la taper (js/ui/balade.js). manche = plafond : le jeu fixe lui-même le nombre de mots (balade :
     6, 8 ou 10 selon la séance ; partie libre : toute la liste, 20 au plus) ; due(profil, jour) : mots à travailler,
     comptés comme des clés Leitner dues pour le bloc de révision de la balade ; measure: false : le jeu ne mesure pas son
     axe (θ de fr.ortho inchangé, item.measure === false), il n'a donc pas besoin de figurer sur le radar de chaque classe
     (CP : « Écrire des mots » n'est pas sur la fiche) */
  { id: 'dictee', title: 'La dictée de {N}', short: 'La dictée', icon: '📝',
    blurb: 'Écoute le mot, écris-le sur ta feuille, puis compare.', axes: ['fr.ortho'],
    primary: 'fr.ortho', minGrade: 0, tint: '#e0e7ff', manche: { 10: 20, 15: 20, 20: 20 }, ready: hasDictee, due: dicteeDue, measure: false },
  /* v2.15 : la lecture et ses débuts (CP-CE1). byClass : les compétences que le jeu travaille dans CHAQUE classe (axesOf) ;
     la balade peut en choisir une, une partie libre les fait alterner. maxGrade : dernière classe où le jeu est proposé */
  { id: 'train', title: 'Le Train des sons', short: 'Le train', icon: '🚂',
    blurb: 'Écoute les mots et remplis les bons wagons.', axes: ['fr.phono', 'fr.lettres', 'fr.decodage', 'fr.ecrire_syll'],
    primary: 'fr.phono', byClass: { CP: ['fr.phono', 'fr.lettres'], CE1: ['fr.decodage', 'fr.ecrire_syll'] },
    minGrade: 0, maxGrade: 1, tint: '#e0f2fe', manche: { 10: 8, 15: 10, 20: 12 } },
  /* v2.16 : sept jeux de plus pour apprendre (demande du parent du 23/12/2026), un par compétence qui n'en avait pas */
  { id: 'boite', title: 'La Boîte aux nombres', short: 'Les nombres', icon: '📮',
    blurb: 'Lis, écoute et écris les nombres du courrier.', axes: ['ma.nombres', 'ma.denombrer'],
    primary: 'ma.nombres', byClass: { CP: ['ma.denombrer', 'ma.nombres'], CE1: ['ma.nombres', 'ma.denombrer'], CE2: ['ma.nombres', 'ma.denombrer'],
      CM1: ['ma.nombres'], CM2: ['ma.nombres'] }, minGrade: 0, tint: '#dbeafe', manche: { 10: 8, 15: 10, 20: 12 } },
  { id: 'formes', title: 'Les Formes du nombre', short: 'Les tartes', icon: '🥧',
    blurb: 'Compare les nombres et trouve la bonne part de tarte.', axes: ['ma.repres'],
    primary: 'ma.repres', minGrade: 0, tint: '#ffedd5', manche: { 10: 8, 15: 10, 20: 12 } },
  { id: 'marche', title: 'Le Marché aux mots', short: 'Le marché', icon: '🧺',
    blurb: 'Range chaque mot dans le bon panier.', axes: ['fr.classes'],
    primary: 'fr.classes', minGrade: 1, tint: '#fef3c7', manche: { 10: 8, 15: 10, 20: 12 } },
  { id: 'riviere', title: 'La Rivière des phrases', short: 'La rivière', icon: '🏞️',
    blurb: 'Trouve le verbe, le sujet, le complément, et traverse la rivière.', axes: ['fr.constituants'],
    primary: 'fr.constituants', minGrade: 1, tint: '#cffafe', manche: { 10: 8, 15: 10, 20: 12 } },
  { id: 'cameleon', title: 'Le Caméléon des accords', short: 'Le caméléon', icon: '🦎',
    blurb: 'Accorde les mots, et le caméléon change de couleur.', axes: ['fr.accord_gn'],
    primary: 'fr.accord_gn', minGrade: 1, tint: '#dcfce7', manche: { 10: 8, 15: 10, 20: 12 } },
  { id: 'jardin', title: 'Le Jardin des mots', short: 'Le jardin', icon: '🌻',
    blurb: 'Contraires, familles de mots : fais fleurir ton jardin.', axes: ['fr.vocab'],
    primary: 'fr.vocab', minGrade: 0, tint: '#fce7f3', manche: { 10: 8, 15: 10, 20: 12 } },
  /* lot : une histoire = 4 questions (js/content/fr/comp-oral.js), une manche en compte une ou deux, entières */
  { id: 'radio', title: 'Radio Ferme', short: 'La radio', icon: '📻',
    blurb: 'Écoute l’histoire, puis réponds aux questions.', axes: ['fr.comp_oral'],
    primary: 'fr.comp_oral', minGrade: 0, tint: '#ede9fe', manche: { 10: 4, 15: 8, 20: 8 }, lot: 4 },
  /* v2.19 : le Détective et les grandeurs et mesures du CDC §4.1 et §6 */
  { id: 'detective', title: 'Le Détective du ranch', short: 'Le détective', icon: '🔎',
    blurb: 'Lis le texte et cherche les indices.', axes: ['fr.comp_ecrit'],
    primary: 'fr.comp_ecrit', minGrade: 1, tint: '#fef3c7', manche: { 10: 4, 15: 8, 20: 8 }, lot: 4 },
  { id: 'horloge', title: 'L’Horloge du village', short: 'L’horloge', icon: '⏰',
    blurb: 'Lis l’heure, tourne les aiguilles et calcule des durées.', axes: ['ma.temps'],
    primary: 'ma.temps', minGrade: 0, tint: '#e0f2fe', manche: { 10: 8, 15: 10, 20: 12 } },
  { id: 'mesures', title: 'La Grange aux mesures', short: 'Les mesures', icon: '⚖️',
    blurb: 'Mesure, pèse et convertis comme un vrai fermier.', axes: ['ma.mesures'],
    primary: 'ma.mesures', minGrade: 0, tint: '#ffedd5', manche: { 10: 8, 15: 10, 20: 12 } },
  /* v2.20 : écrire des mots (le jeu qui MESURE fr.ortho : la dictée n'est qu'un entraînement), les figures, la monnaie */
  { id: 'envolees', title: 'Les Lettres envolées', short: 'Les lettres', icon: '🎈',
    blurb: 'Regarde bien le mot : le vent emporte ses lettres, remets-les !', axes: ['fr.ortho'],
    primary: 'fr.ortho', minGrade: 0, tint: '#fef3c7', manche: { 10: 8, 15: 10, 20: 12 } },
  { id: 'cerfs', title: 'L’Atelier des cerfs-volants', short: 'Les cerfs-volants', icon: '📐',
    blurb: 'Reconnais les figures, construis-les, et fais voler ton cerf-volant.', axes: ['ma.geo'],
    primary: 'ma.geo', minGrade: 0, tint: '#dbeafe', manche: { 10: 8, 15: 10, 20: 12 } },
  { id: 'epicerie', title: 'La Petite Épicerie', short: 'L’épicerie', icon: '🛒',
    blurb: 'Compte les pièces, paie le juste prix et rends la monnaie.', axes: ['ma.monnaie'],
    primary: 'ma.monnaie', minGrade: 0, tint: '#dcfce7', manche: { 10: 8, 15: 10, 20: 12 } },
  /* v2.22 : organiser et lire des données, du premier diagramme du CP aux « 3 chances sur 8 » du CM2 */
  { id: 'carnet', title: 'Le Carnet du ranch', short: 'Le carnet', icon: '📊',
    blurb: 'Lis des tableaux, monte des barres et suis des courbes.', axes: ['ma.donnees'],
    primary: 'ma.donnees', minGrade: 0, tint: '#e0e7ff', manche: { 10: 8, 15: 10, 20: 12 } }
];
/* compétences travaillées par un jeu dans une classe, la principale d'abord ; sans classe : toutes */
export function axesOf(g, classe) {
  if (!g.byClass) return [g.primary];
  return classe ? g.byClass[classe] || [g.primary] : [...new Set(Object.values(g.byClass).flat())];
}

/* v2.9 : les vrais mini-jeux, un par animal (demande du parent du 13/12/2026) : adopter l'animal ouvre son jeu, dans
   la feuille des jeux (accueil 🎲 et village 🎪). v2.9.1 : les 16 jeux sont dans une seule page, compilée depuis
   minijeux/koala/ (npm run build) vers jeux/koala/ ; elle reçoit ?game=<id du jeu>&p=<id du profil> (une partie par
   enfant), et son bouton « Retour au village » revient ici. pet = clé de MOUNTS, game = id du jeu dans la page. */
export const MINI_GAMES_URL = 'jeux/koala/index.html';
export const MINI_GAMES = [
  { pet: 'koala',   game: 'koala',     title: 'La Canopée des Koalas' },
  { pet: 'pony',    game: 'poney',     title: 'Paddock en Rythme' },
  { pet: 'horse',   game: 'cheval',    title: 'Grand Galop de la Prairie' },
  { pet: 'cat',     game: 'chat',      title: 'Chat sur les Toits' },
  { pet: 'capy',    game: 'capybara',  title: 'Source Chaude Zen' },
  { pet: 'dolphin', game: 'dauphin',   title: 'Vagues & Anneaux' },
  { pet: 'lion',    game: 'lion',      title: 'Roi de la Savane' },
  { pet: 'unicorn', game: 'licorne',   title: 'Tisseuse d’Arc-en-Ciel' },
  { pet: 'dragon',  game: 'dragon',    title: 'Gardien des Cavernes' },
  { pet: 'bear',    game: 'ours',      title: 'Torrent des Saumons' },
  { pet: 'dog',     game: 'chien',     title: 'Le Jardin du Toutou' },
  { pet: 'whale',   game: 'baleine',   title: 'Chant des Abysses' },
  { pet: 'owl',     game: 'chouette',  title: 'Chasse au Clair de Lune' },
  { pet: 'parrot',  game: 'perroquet', title: 'Écho de la Jungle' },
  { pet: 'penguin', game: 'pingouin',  title: 'Glissade sur Banquise' },
  { pet: 'chick',   game: 'poussin',   title: 'Labyrinthe Basse-Cour' },
  { pet: 'panda',    game: 'panda',       title: 'La Forêt de Bambous' },
  { pet: 'redpanda', game: 'panda-roux',  title: 'Les Lanternes du Temple' },
  { pet: 'croc',     game: 'crocodile',   title: 'Croco-Taxi' },
  { pet: 'hippo',    game: 'hippopotame', title: 'Ballon-Mare' },
  { pet: 'snake',    game: 'serpent',     title: 'Le Long Serpent' },
  { pet: 'guinea',   game: 'cochon-inde', title: 'La Boule qui Roule' },
  { pet: 'wolf',     game: 'loup',        title: 'La Meute sous la Lune' },
  { pet: 'tiger',    game: 'tigre',       title: 'De Liane en Liane' },
  { pet: 'flamingo', game: 'flamant',     title: 'Le Ballet du Lagon' },
  { pet: 'giraffe',  game: 'girafe',      title: 'Le Long Cou' },
  { pet: 'rabbit',   game: 'lapin',       title: 'Le Grand Potager' },
  { pet: 'kangaroo', game: 'kangourou',   title: 'Le Grand Bond' }
];
/* les mini-jeux de ces animaux-là (défaut : tous), rangés comme le village : ferme, forêt, banquise… */
export const miniGamesOf = (pets = MINI_GAMES.map(m => m.pet)) =>
  MINI_GAMES.filter(m => pets.includes(m.pet)).sort((a, b) => zoneIndex(a.pet) - zoneIndex(b.pet));

export const GAME_BY_ID = Object.fromEntries(GAMES.map(g => [g.id, g]));
/* axe → jeu qui l'entraîne */
export const AXIS_GAME = Object.fromEntries(GAMES.flatMap(g => axesOf(g).map(ax => [ax, g.id])));

/* jeux accessibles pour une classe */
export function gamesFor(classe) {
  const gi = gradeIndex(classe);
  return GAMES.filter(g => gi >= g.minGrade && gi <= (g.maxGrade ?? Infinity));
}
/* nombre d'items d'une manche selon la durée de séance (10/15/20 min) ; jeu libre = 15 */
export function mancheSize(gameId, sessionMin = 15) {
  const g = GAME_BY_ID[gameId];
  if (!g) return 10;
  return g.manche[sessionMin] || g.manche[15];
}

const LOADERS = {
  course: () => import('./course.js'),
  cloture: () => import('./cloture.js'),
  tables: () => import('./tables.js'),
  pommes: () => import('./pommes.js'),
  orchestre: () => import('./orchestre.js'),
  operations: () => import('./operations.js'),
  missions: () => import('./missions.js'),
  dictee: () => import('./dictee.js'),
  train: () => import('./train.js'),
  boite: () => import('./boite.js'),
  formes: () => import('./formes.js'),
  marche: () => import('./marche.js'),
  riviere: () => import('./riviere.js'),
  cameleon: () => import('./cameleon.js'),
  jardin: () => import('./jardin.js'),
  radio: () => import('./radio.js'),
  detective: () => import('./detective.js'),
  horloge: () => import('./horloge.js'),
  mesures: () => import('./mesures.js'),
  envolees: () => import('./envolees.js'),
  cerfs: () => import('./cerfs.js'),
  epicerie: () => import('./epicerie.js'),
  carnet: () => import('./carnet.js')
};
/* charge le module du jeu → son export default { id, title, axes, css?, mount, unmount } */
export async function loadGame(id) {
  const m = await LOADERS[id]();
  return m.default;
}
