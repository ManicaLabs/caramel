/* ============ L'HEURE ET LES DURÉES — axe 'ma.temps' · jeu « L'Horloge du village » (v2.19, CDC v2 §4.1)
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe pour (A, graine), A ∈ [0 ; 5,6] ; tirage et opts : `moteur` (nombres.js).

   ---- SOURCES (relues le 24/12/2026)
   Mathématiques, cycle 2 (BO n°41 du 31/10/2024, annexe 4) et cycle 3 (BO n°16 du 17/04/2025, annexe 2), « Le repérage dans le temps
   et les durées » : l'ANNÉE est fixée, pas la période (src 'annee' ; le détail est dans NOTIONS ; 15 h 45 → 16 h 15 au CE1,
   15 h 40 → 16 h 05 au CE2). Jours, mois, saisons : Éduscol, « Identifier les rythmes cycliques du temps » (CP et CE1, src 'courant').

   ---- ITEM : { …contrat commun, data } ; un instant = des minutes depuis minuit ; sur un cadran, 12 h = 0 (modulo 720)
   lire       (choix) : { forme: 'cadran', t, s?, legende } → le cadran (s : la trotteuse) ; choix = heures (value : minutes modulo 720).
      { forme: 'horloges', texte, t } → texte à montrer ; chaque choix est un cadran (choices[].t ; label = où sont les
      aiguilles, pour le lecteur d'écran seulement).
   regler     (geste) : { forme: 'mettre', but, depart, pas } → le cadran part de depart, answer = but ; pas : graduations utiles en minutes
      (60 : seule la petite aiguille bouge). { forme: 'avancer', …, sens, texte } → idem, texte = l'heure de départ.
   jour       (choix) : { forme: 'moment' | 'quand', t } ; { forme: 'aussi', t, texte, cadran? } ; { forme: 'affichage', t, quand } → cadran
      (t sur 24 heures : à ne montrer en clair, ciel compris, qu'une fois la réponse trouvée).
   duree      (pave, choix) : { forme: 'duree' | 'fin' | 'debut' | 'etapes' | 'somme', de, a, dure, bonds, unite?, sec?, etapes? } ; bonds : instants de la
      bande de temps ; sec : tout est en secondes ; de ou a est à trouver pour 'debut', 'fin' et 'etapes'.
   unites     (pave, choix) : { gauche, droite } → « gauche = ? droite » ; { phrase } → phrase à trou ; { ordre } → durées rangées (après).
   calendrier (choix, tuiles) : { forme: 'suite', liste, de, a } (rangs dans LISTES[liste]) ; { forme: 'saison', a } ; { forme: 'ranger', liste, tuiles } ;
      { forme: 'page', mois, premier, de, a, fete? } → la page du mois (premier : rang du jour de la semaine du 1er) ;
      { forme: 'mois', mois } ; { forme: 'siecle', an }.
   Textes : heures en chiffres sur les boutons, en toutes lettres dans say, hint et explain (« quatre heures moins le quart »).
   Clé : 'ma.temps:<kind>:<sujet>[:<variante>]'. */

import { capFirst, fmtNum } from '../../core/util.js';
import { spell } from '../../core/numbers-fr.js';
import { duo60, moteur, nb, qcm } from './nombres.js';

export const axis = 'ma.temps';
export const KINDS = Object.freeze(['lire', 'regler', 'jour', 'duree', 'unites', 'calendrier']);

const N = (at, fam, src, note) => ({ at, fam: axis + ':' + fam, src, note });
export const NOTIONS = Object.freeze({
  'ma.temps:heure': N('CP-P1', 'heures', 'annee', 'heures entières, 12 au plus : lire et régler'),
  'ma.temps:heure.plus': N('CP-P4', 'heures', 'caramel', 'une heure plus tard, une heure plus tôt'),
  'ma.temps:demie': N('CE1-P2', 'quarts', 'annee', 'et demie'),
  'ma.temps:quart': N('CE1-P3', 'quarts', 'annee', 'et quart'),
  'ma.temps:moins': N('CE1-P4', 'quarts', 'annee', 'moins le quart'),
  'ma.temps:cinq': N('CE2-P1', 'minutes', 'annee', 'de 5 en 5 minutes, « quatre heures moins vingt »'),
  'ma.temps:minute': N('CE2-P3', 'minutes', 'annee', 'à la minute'),
  'ma.temps:trotteuse': N('CM2-P1', 'secondes', 'annee', 'heures, minutes et secondes sur un cadran'),
  'ma.temps:moment': N('CP-P2', 'journee', 'annee', 'associer une heure à un moment de la journée'),
  'ma.temps:h24': N('CE1-P1', 'journee', 'annee', 'heures au-delà de 12, matin et après-midi'),
  'ma.temps:duree.h': N('CE1-P2', 'durees', 'annee', 'durées en heures entières'),
  'ma.temps:duree.quart': N('CE1-P4', 'durees', 'annee', 'durées en demi-heures et quarts d’heure'),
  'ma.temps:duree.min': N('CE2-P2', 'durees.min', 'annee', 'durées en minutes, sans changer d’heure'),
  'ma.temps:duree.passe': N('CE2-P3', 'durees.min', 'annee', 'durées en minutes, en passant l’heure'),
  'ma.temps:duree.fin': N('CE2-P4', 'durees.min', 'annee', 'heure de fin, heure de début'),
  'ma.temps:duree.longue': N('CM1-P1', 'durees.long', 'annee', 'durées en heures et minutes'),
  'ma.temps:duree.etapes': N('CM1-P3', 'durees.long', 'annee', 'durées, deux étapes'),
  'ma.temps:duree.precise': N('CM2-P1', 'durees.long', 'annee', 'durées en heures et minutes, à la minute'),
  'ma.temps:duree.s': N('CM2-P2', 'secondes', 'annee', 'durées en minutes et secondes'),
  'ma.temps:unites.cal': N('CP-P5', 'annee', 'courant', '7 jours, 12 mois, 4 saisons'),
  'ma.temps:unites.h': N('CE1-P3', 'unites', 'annee', '1 heure = 60 minutes, demi-heure, quart d’heure'),
  'ma.temps:convertir': N('CE2-P2', 'unites', 'annee', '2 h 20 = 140 minutes'),
  'ma.temps:siecle': N('CM1-P1', 'grandes', 'courant', 'trimestre, année, siècle, millénaire'),
  'ma.temps:secondes': N('CM2-P1', 'secondes', 'annee', '1 minute = 60 secondes'),
  'ma.temps:jours': N('CP-P1', 'semaine', 'courant', 'ordre des jours de la semaine'),
  'ma.temps:jours.saut': N('CE1-P1', 'semaine', 'courant', 'dans 3 jours, il y a 2 jours'),
  'ma.temps:saisons': N('CP-P3', 'annee', 'courant', 'les quatre saisons'),
  'ma.temps:mois': N('CP-P4', 'annee', 'courant', 'ordre des mois de l’année'),
  'ma.temps:mois.jours': N('CE2-P2', 'annee', 'courant', 'mois de 30 et de 31 jours'),
  'ma.temps:dates': N('CE2-P1', 'dates', 'courant', 'jours entre deux dates du même mois'),
  'ma.temps:dates.jour': N('CM1-P2', 'dates', 'caramel', 'le même jour revient tous les 7 jours'),
  'ma.temps:siecles': N('CM1-P2', 'grandes', 'courant', 'le siècle d’une année')
});
export const FAMILIES = Object.freeze({
  'ma.temps:heures': { child: 'à lire l’heure sur une horloge', adult: 'Lire et régler les heures justes', icon: '🕒' },
  'ma.temps:quarts': { child: 'la demie et le quart d’heure', adult: 'Et demie, et quart, moins le quart', icon: '🕞' },
  'ma.temps:minutes': { child: 'à lire les minutes sur une horloge', adult: 'Lire et régler l’heure à la minute', icon: '🕓' },
  'ma.temps:journee': { child: 'les heures de l’après-midi, comme 15 heures', adult: 'Moments de la journée, heures jusqu’à 24', icon: '🌤️' },
  'ma.temps:durees': { child: 'à compter les heures qui passent', adult: 'Durées en heures, demi-heures et quarts d’heure', icon: '⏳' },
  'ma.temps:durees.min': { child: 'à calculer une durée en minutes', adult: 'Durées en minutes, heure de début et de fin', icon: '⏱️' },
  'ma.temps:durees.long': { child: 'à calculer une durée en heures et en minutes', adult: 'Durées en heures et minutes, deux étapes', icon: '⏱️' },
  'ma.temps:unites': { child: 'à changer des heures en minutes', adult: 'Heures et minutes : unités et conversions', icon: '🔁' },
  'ma.temps:secondes': { child: 'les secondes', adult: 'Secondes : lire, convertir, calculer', icon: '⏱️' },
  'ma.temps:semaine': { child: 'les jours de la semaine', adult: 'Jours de la semaine', icon: '📅' },
  'ma.temps:annee': { child: 'les mois et les saisons', adult: 'Mois et saisons', icon: '🍂' },
  'ma.temps:dates': { child: 'à compter les jours sur un calendrier', adult: 'Compter les jours sur un calendrier', icon: '🗓️' },
  'ma.temps:grandes': { child: 'les trimestres et les siècles', adult: 'Trimestre, année, siècle, millénaire', icon: '🏛️' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });

/* ===== DIRE L'HEURE ===== */
const NB = '\u00A0', de_ = x => (/^[aeého]/.test(x) ? 'd’' : 'de ') + x;      /* d'années, de jours */
const fem = n => spell(n).replace(/un$/, 'une');      /* une heure, vingt-et-une heures, trois heures une */
const H = t => Math.floor(t / 60), M = t => t % 60, deux = n => String(n).padStart(2, '0');
const h12 = h => (h + 11) % 12 + 1;      /* 13 → 1, 0 → 12 */
const cad = (h, m) => h12(h) * 60 + (m + 60) % 60;      /* un instant du cadran : de 1 h (60) à 12 h 59 (779) */
const surCadran = t => (t + 660) % 720 + 60;      /* 15 h 20 → 3 h 20 */
export const chiffres = t => `${H(t)}${NB}h${M(t) ? NB + deux(M(t)) : ''}`;      /* 3 h 05 */
export const affiche = t => `${deux(H(t))}:${deux(M(t))}`;      /* 15:40 */
/* « trois heures », « 3 heures », « midi » ; n : fem (en lettres) ou String (en chiffres) */
const nomH = (h, n = fem) => (h % 24 === 0 ? 'minuit' : h === 12 ? 'midi' : `${n(h)}${n === fem ? ' ' : NB}heure${h > 1 ? 's' : ''}`);
/* comme on la lit : trois heures quinze, midi vingt, quinze heures quarante */
export const lue = t => nomH(H(t)) + (M(t) ? ' ' + fem(M(t)) : '');
/* comme on la dit, sur le cadran : trois heures et quart, midi et demi, quatre heures moins vingt */
export function familier(t, n = fem) {
  const x = surCadran(t), m = M(x), h = h12(H(x) + (m > 30 ? 1 : 0)), nom = nomH(h, n);
  if (!m) return nom;
  if (m === 30) return nom + (h === 12 ? ' et demi' : ' et demie');
  if (m % 15 === 0) return nom + (m === 15 ? ' et quart' : ' moins le quart');
  return m < 30 || m % 5 ? `${nomH(H(x), n)} ${fem(m)}` : `${nom} moins ${fem(60 - m)}`;
}
/* sur 24 heures : « trois heures et demie de l'après-midi », sans « moins », qui change l'heure à lire */
const duJour = t => `${M(t) > 30 ? lue(surCadran(t)) : familier(t)} ${quand(t)}`;
const quand = t => (H(t) < 12 ? 'du matin' : H(t) < 18 ? 'de l’après-midi' : 'du soir');
/* où sont les aiguilles : l'image dite, sans dire l'heure */
export const ouPetite = t => (M(t) ? `entre le ${h12(H(t))} et le ${h12(H(t) + 1)}` : `sur le ${h12(H(t))}`);
export const ouGrande = m => (m % 5 ? `${nb(m % 5, 'petit trait', 'petits traits')} après le ${Math.floor(m / 5) || 12}` : `sur le ${m / 5 || 12}`);
export const positions = t => `petite aiguille ${ouPetite(t)}, grande aiguille ${ouGrande(M(t))}`;
const cle = t => `${H(t)}.${deux(M(t))}`;

/* ===== LIRE ET RÉGLER ===== */
const MINUTES = { heure: [0], demie: [30], quart: [15], moins: [45], cinq: [5, 10, 20, 25, 35, 40, 50, 55] };
const PAS = { heure: 60, demie: 15, quart: 15, moins: 15, cinq: 5, minute: 1 };
const tire = (rng, p) => 60 * rng.int(1, 12) + (p === 'minute' ? 5 * rng.int(0, 11) + rng.int(1, 4) : rng.pick(MINUTES[p]));
const tireSoir = (rng, p) => surCadran(tire(rng, p) % 660 + 60);      /* jamais midi ni minuit */
/* heures que l'on confond avec t, les vraies erreurs d'abord : grande aiguille lue pour les heures, aiguilles échangées, heure
   suivante, « et » pour « moins », 3 h 15 lue 3 h 03 ; puis des voisines */
function confondues(rng, t, p, mots) {
  const h = H(t), m = M(t), g = Math.round(m / 5) || 12, avant = cad(h - 1, m), apres = cad(h + 1, m), echange = cad(g, h * 5 + Math.floor(m / 12));
  switch (p) {
    case 'heure': return [cad(12, 0), ...(h === 6 || h === 9 ? [cad(15 - h, 0)] : []), ...rng.shuffle([apres, avant, cad(h + 6, 0), cad(h + 2, 0)])];
    case 'demie': return [apres, ...rng.shuffle([cad(h, 0), cad(6, 0), avant]), cad(h + 2, 30), cad(h + 1, 0)];
    case 'quart': return [apres, ...rng.shuffle([cad(h - 1, 45), cad(h, 30), cad(h, 45)]), cad(3, 30), cad(h - 1, 15)];
    case 'moins': return [avant, ...rng.shuffle([cad(h + 1, 15), cad(h, 15), apres]), cad(9, 15), cad(h, 30)];
    case 'cinq': return mots ? [cad(m > 30 ? h + 1 : h - 1, 60 - m), ...rng.shuffle([avant, apres]), cad(h, m > 30 ? m - 5 : m + 5), cad(h, m + 10)]
      : [apres, ...rng.shuffle([cad(h, g % 12), cad(g, h * 5 % 60), cad(h, 60 - m)]), cad(h, m + 5), avant];
    default: return [apres, ...rng.shuffle([cad(h, m + (m % 5 < 3 ? 5 : -5)), cad(h, m % 5 < 3 ? m - 2 * (m % 5) : m + 2 * (5 - m % 5)), echange]), cad(h, m + 10), avant];
  }
}
const PASSE = 'L’heure, c’est le nombre que la petite aiguille vient de passer. ', CINQ = 'Pour la grande aiguille : 5 minutes d’un nombre au suivant';
const PISTES = {
  heure: 'La petite aiguille montre les heures. Quel nombre montre-t-elle ?',
  demie: PASSE + 'La grande a fait la moitié du tour.',
  quart: PASSE + 'La grande a fait un quart du tour.',
  moins: 'L’heure, c’est le nombre où la petite aiguille arrive bientôt. Il manque un quart de tour à la grande.',
  cinq: PASSE + 'Pour la grande, compte de 5 en 5.',
  cinqMoins: 'La petite aiguille va vers l’heure suivante. Compte de 5 en 5 ce qui manque à la grande pour arriver au 12.',
  minute: 'Lis d’abord les heures. Puis compte de 5 en 5 depuis le 12, et ajoute les petits traits.'
};
/* lire un cadran ou choisir une horloge ; 6 h 45, en chiffres, se lit sans « moins » : on garde le 6 */
const pisteLire = (t, p, mots) => PISTES[!mots && p === 'moins' ? 'cinq' : mots && p === 'cinq' && M(t) > 30 ? 'cinqMoins' : p];
function pourquoiLire(t, mots) {
  const h = H(t), m = M(t), dit = familier(t), apres = h12(h + 1), tard = m > 30;
  if (!m) return h === 12 ? 'Il est midi : les deux aiguilles sont sur le 12.' : `Il est ${dit} : la petite aiguille est sur le ${h}, la grande sur le 12.`;
  return `Il est ${dit === lue(t) || (tard && !mots) ? '' : dit + ', ou '}${lue(t)} : la petite aiguille ${tard && mots ? `va vers le ${apres}, et il manque ${minutes(60 - m)} à la grande pour arriver au 12`
    : `a passé le ${h}${tard ? `, mais pas encore le ${apres}` : ''}, et la grande est ${ouGrande(m)}, donc ${minutes(m)}`}.`;
}
/* « 3 heures et demie » ou « 3 h 30 », selon le tirage ; jamais « 11 heures vingt-cinq » : « 11 h 25 » ou tout en lettres */
const EN_MOTS = { heure: 1, demie: 0.65, quart: 0.65, moins: 0.7, cinq: 0.3, minute: 0 };
const ecriture = (rng, p) => { const mots = rng.chance(EN_MOTS[p]); return { mots, ecrit: t => (mots ? familier(t, p === 'cinq' ? fem : String) : chiffres(t)), oral: t => (mots ? familier(t) : lue(t)) }; };
const choixH = (ecrit, t) => ({ label: ecrit(t), value: t % 720 });
/* quatre réponses écrites par `ecrit` ; une chaîne parmi les mauvaises = une écriture impossible (1 h 75) */
const enChoix = ecrit => x => (typeof x === 'string' ? { label: x, value: x } : { label: ecrit(x), value: x });
const parmi = (rng, ecrit, bon, faux, duo) => { const c = enChoix(ecrit); return qcm(rng, c(bon), faux.map(c), 4, x => x.label, duo); };
const parmi60 = (rng, ecrit, bon, faux) => parmi(rng, ecrit, bon, faux, duo60(enChoix(ecrit)));

const lire = p => ({ A, rng }) => {
  const t = tire(rng, p), { mots, ecrit } = ecriture(rng, p);
  return { id: `${cle(t)}:${mots ? 'm' : 'c'}`, prompt: 'Quelle heure est-il ?', answer: t % 720,
    choices: qcm(rng, choixH(ecrit, t), confondues(rng, t, p, mots).map(x => choixH(ecrit, x)), 4, c => c.value, duo60(x => choixH(ecrit, surCadran(x)))),
    hint: pisteLire(t, p, mots), explain: pourquoiLire(t, mots), data: { forme: 'cadran', t, legende: A < 2.2 } };
};
/* l'inverse : quatre petits cadrans (trois au CP) */
const cadrans = (rng, t, faux, n) => { const c = x => ({ label: positions(x), value: x % 720, t: x, mot: true }); return qcm(rng, c(t), faux.map(c), n, x => x.value, duo60(x => c(surCadran(x)))); };
const horloges = p => ({ rng }) => {
  const t = tire(rng, p), { mots, ecrit, oral } = ecriture(rng, p);
  return { id: `${cle(t)}:h${mots ? 'm' : 'c'}`, prompt: `Quelle horloge montre ${ecrit(t)} ?`, say: `Quelle horloge montre ${oral(t)} ?`,
    answer: t % 720, choices: cadrans(rng, t, confondues(rng, t, p, mots), p === 'heure' ? 3 : 4),
    hint: pisteLire(t, p, mots), explain: pourquoiLire(t, mots), data: { forme: 'horloges', texte: ecrit(t), t } };
};

const PISTES_REGLER = {
  heure: 'La grande aiguille est sur le 12. La petite aiguille montre les heures.',
  demie: 'Et demie : la grande aiguille fait la moitié du tour.',
  quart: 'Et quart : en partant du 12, la grande aiguille fait un quart du tour.',
  moins: 'Moins le quart : il manque un quart de tour à la grande aiguille pour arriver au 12.',
  cinq: CINQ + '.',
  cinqMoins: 'Moins : pars du 12 et compte de 5 en 5, à l’envers.',
  minute: CINQ + ', 1 minute d’un petit trait au suivant.'
};
const pisteRegler = (t, p, mots) => (mots || M(t) % 15 || !M(t) ? PISTES_REGLER[p === 'cinq' && mots && M(t) > 30 ? 'cinqMoins' : p] : `Un tour de la grande aiguille, c’est 60 minutes. Où est-elle après ${M(t)} minutes ?`);
const pourquoiRegler = (t, dit) => (t % 720 === 0 ? 'À midi, les deux aiguilles sont sur le 12.'
  : `${capFirst(dit)} : la petite aiguille est ${ouPetite(t)}, la grande est ${ouGrande(M(t))}.`);
/* angle entre les deux aiguilles : au départ, elles sont bien séparées, faciles à attraper */
const ecart = t => { const a = Math.abs((t % 720) / 2 - M(t) * 6) % 360; return Math.min(a, 360 - a); };
function depart(rng, t, pas) {
  let d;
  do d = cad(rng.int(1, 12), pas * rng.int(0, 60 / pas - 1)); while (H(d) === h12(H(t)) || (pas < 60 && M(d) === M(t)) || ecart(d) < 60);
  return d % 720;
}
const regler = p => ({ rng }) => {
  const t = tire(rng, p), pas = PAS[p], { mots, ecrit, oral } = ecriture(rng, p);
  return { id: cle(t) + (mots ? ':m' : ':c'), ui: 'geste', prompt: `Mets l’horloge à ${ecrit(t)}.`, say: `Mets l’horloge à ${oral(t)}.`, answer: t % 720,
    hint: pisteRegler(t, p, mots), explain: pourquoiRegler(t, oral(t)), data: { forme: 'mettre', but: t % 720, depart: depart(rng, t, pas), pas } };
};
/* sur 24 heures : 15 h 30 se règle sur 3 h 30 */
const regler24 = p => ({ rng }) => {
  const t = tireSoir(rng, p), t24 = t + 720, pas = PAS[p], ex = H(t) === 2 ? 3 : 2;
  return { id: cle(t24), ui: 'geste', prompt: `Mets l’horloge à ${M(t) ? chiffres(t24) : nomH(H(t24), String)}.`, say: `Mets l’horloge à ${lue(t24)}.`, answer: t % 720,
    hint: `Le cadran s’arrête à 12. Après midi, enlève 12 : ${ex + 12} heures, c’est ${ex} heures.`,
    explain: `${capFirst(lue(t24))}, c’est ${duJour(t24)} : la petite aiguille est ${ouPetite(t)}${M(t) ? `, la grande ${ouGrande(M(t))}` : ''}.`,
    data: { forme: 'mettre', but: t % 720, depart: depart(rng, t, pas), pas, t24 } };
};
/* avancer ou reculer l'horloge d'une durée : [départ, durée] tirés par `tirage` */
const pile = t => Math.ceil((t + 1) / 60) * 60;      /* l'heure juste qui suit */
const minutes = n => nb(n, 'minute');
const enHeures = d => (d < 60 ? `de ${minutes(d)}` : `${H(d) === 1 ? 'd’une heure' : `de ${nb(H(d), 'heure')}`}${M(d) ? ` et ${minutes(M(d))}` : ''}`);
/* en une phrase : après une bonne réponse, on ne lit que la première */
const enDeux = (sens, d1, relais, d2, fin) => { const q = sens > 0 ? 'plus tard' : 'plus tôt'; return `${capFirst(d1)} ${q}, il est ${lue(relais)}, et encore ${minutes(d2)} ${q}, il est ${lue(fin)}.`; };
/* les minutes seules ; d'une heure juste, on recule depuis 60 */
const memeHeure = (sens, t0, d, fin) => { const m = M(t0) || 60, r = m + sens * d; return `Il est ${lue(fin)} : ${m} ${sens > 0 ? 'plus' : 'moins'} ${d}, cela fait ${r}, ${r === 60 ? 'un tour entier' : m === 60 ? 'et on passe à l’heure d’avant' : 'et l’heure ne change pas'}.`; };
const deplacer = (sens, pas, tirage) => ({ rng }) => {
  let t0, d;
  do [t0, d] = tirage(rng); while (ecart(t0) < 40);
  const x = surCadran(t0), t = surCadran(x + sens * d + 1440), ordre = `${sens > 0 ? 'Avance' : 'Recule'} l’horloge ${enHeures(d)}.`;
  const h = H(d), heures = h === 1 ? 'une heure' : nb(h, 'heure'), relais = surCadran(x + sens * 60 * h + 1440), coupe = sens > 0 ? pile(x) - x : M(x);
  return { id: `${cle(x)}:${sens > 0 ? 'plus' : 'moins'}-${d}`, ui: 'geste', prompt: ordre, say: `Il est ${lue(x)}. ${ordre}`, answer: t % 720,
    hint: h && M(d) ? `D’abord la petite aiguille, pour ${h > 1 ? 'les heures' : 'l’heure'}. Puis la grande.` : h ? 'La petite aiguille change de nombre à chaque heure.'
      : `D’un nombre à l’autre : 5 minutes.${pas < 5 ? ' D’un petit trait à l’autre : 1 minute.' : ''}${H(t) === H(x) ? '' : ` ${sens > 0 ? 'Après' : 'Avant'} le 12, l’heure change.`}`,
    explain: h && M(d) ? enDeux(sens, heures, relais, M(d), t) : h ? `${capFirst(heures)} ${sens > 0 ? 'plus tard' : 'plus tôt'}, il est ${lue(t)}.`
      : coupe && coupe < d ? enDeux(sens, minutes(coupe), surCadran(x + sens * coupe), d - coupe, t) : memeHeure(sens, x, d, t),
    data: { forme: 'avancer', but: t % 720, depart: x % 720, pas, sens, texte: chiffres(x) } };
};
const uneHeure = rng => [cad(rng.int(1, 12), 0), 60], desHeures = rng => [cad(rng.int(1, 12), 0), 60 * rng.int(2, 5)];
const passeH = rng => { const m = 5 * rng.int(6, 11); return [cad(rng.int(1, 12), m), 5 * rng.int(Math.ceil((65 - m) / 5), 10)]; };      /* passe l'heure : 2 h 40 + 25 min */
const repasseH = rng => { const m = 5 * rng.int(1, 6); return [cad(rng.int(1, 12), m), 5 * rng.int(m / 5 + 1, 10)]; };
const longues = rng => [cad(rng.int(1, 12), 5 * rng.int(0, 11)), 60 * rng.int(1, 2) + 5 * rng.int(1, 10)];
const precises = rng => [cad(rng.int(1, 12), rng.int(1, 59)), 60 * rng.int(0, 2) + rng.int(12, 58)];

/* la trotteuse : 10 h 08 min 25 s */
const hms = (t, s) => `${H(t)}${NB}h${NB}${deux(M(t))}${NB}min ${deux(s)}${NB}s`;
const trotteuse = ({ rng }) => {
  const t = 60 * rng.int(1, 12) + rng.int(1, 58), s = 5 * rng.int(1, 11), g = M(t), c = (x, y) => ({ label: hms(x, y), value: (x % 720) * 60 + y });
  const faux = rng.shuffle([c(t, s / 5), c(cad(H(t), s), g % 60), c(cad(H(t) + 1, g), s)]);
  return { id: `${cle(t)}.${s}`, prompt: 'Quelle heure est-il, à la seconde près ?', answer: (t % 720) * 60 + s,
    choices: qcm(rng, c(t, s), [...faux, c(t, (s + 5) % 60), c(cad(H(t), g + 1), s)], 4, x => x.value, duo60(v => c(surCadran(H(v)), M(v)))),
    hint: 'L’aiguille fine montre les secondes. Pars du 12 et compte de 5 en 5, d’un nombre au suivant.',
    explain: `Il est ${lue(t)} et ${s} secondes : l’aiguille fine est sur le ${s / 5}, et 5 fois ${s / 5} font ${s}.`, data: { forme: 'cadran', t, s, legende: true } };
};

/* ===== LA JOURNÉE ===== */
/* [heure, ce que l'on fait, « Quand… » ] : des moments éloignés d'au moins quatre heures, jamais discutables */
const JOURNEE = [
  [7, 'Je me réveille.', 'te réveilles-tu pour aller à l’école', 'on se réveille'], [8, 'Je pars à l’école.', 'pars-tu à l’école', 'on part à l’école'],
  [12, 'Je mange à la cantine.', 'manges-tu à la cantine', 'on mange à la cantine'], [16, 'Je prends mon goûter.', 'prends-tu ton goûter', 'on prend son goûter'],
  [21, 'Je vais au lit.', 'vas-tu au lit', 'on va au lit'], [3, 'Je dors.', '', 'il fait encore nuit : on dort']
];
const heureDuJour = (h, n) => (h === 12 ? 'midi' : `${nomH(h12(h), n)} ${quand(h * 60)}`);
const loin = (rng, h) => rng.shuffle(JOURNEE.filter(([x]) => x !== 3 && Math.abs(x - h) >= 4 && !(h === 3 && (x === 7 || x === 21))));      /* « Je dors » n'est jamais une mauvaise réponse */
const moment = ({ rng }) => {
  const [h, , , on] = rng.pick(JOURNEE);
  return { id: String(h), prompt: `Il est ${heureDuJour(h, String)}. Que fais-tu ?`, say: `Il est ${heureDuJour(h, fem)}. Que fais-tu ?`, answer: h,
    choices: parmi(rng, x => JOURNEE.find(j => j[0] === x)[1], h, loin(rng, h).map(j => j[0])),
    hint: h === 3 ? 'Le soleil n’est pas encore levé. Que fait-on à ce moment-là ?' : 'Pense à ta journée d’école : le matin, midi, l’après-midi, le soir, puis la nuit.', explain: `À ${heureDuJour(h, fem)}, ${on}.`, data: { forme: 'moment', t: h * 60 } };
};
const aQuelleHeure = ({ rng }) => {
  const [h, , question, on] = rng.pick(JOURNEE.filter(([x]) => x !== 3));
  return { id: h + ':quand', prompt: `À quelle heure ${question} ?`, answer: h, choices: parmi(rng, x => heureDuJour(x, String), h, loin(rng, h).map(j => j[0])),
    hint: 'Est-ce le matin, à midi, l’après-midi ou le soir ? Lis bien la fin de chaque réponse.', explain: `À ${heureDuJour(h, fem)}, ${on}.`, data: { forme: 'quand', t: h * 60 } };
};
/* 15 heures, c'est aussi 3 heures de l'après-midi, et l'inverse ; 15 → 5 et 3 → 13 : les vraies erreurs */
const de15a3 = ({ rng }) => {
  const h = rng.int(13, 23);
  return { id: h + ':d', prompt: `${h} heures, c’est aussi…`, say: `${capFirst(lue(h * 60))}, c’est aussi quelle heure ?`, answer: h,
    choices: parmi(rng, x => heureDuJour(x, String), h, [h + 2, h - 12, ...rng.shuffle([h - 1, h + 1]), h - 2, h - 3].filter(x => x !== 12 && x < 24)),
    hint: 'Après midi, on continue de compter : 13, 14, 15… Pour revenir au cadran, enlève 12.',
    explain: `${capFirst(lue(h * 60))}, c’est ${heureDuJour(h, fem)} : ${h} moins 12, c’est ${h - 12}.`, data: { forme: 'aussi', t: h * 60, texte: `${h}:00` } };
};
const de3a15 = ({ rng }) => {
  const h = rng.int(13, 23);
  return { id: h + ':q', prompt: `${capFirst(heureDuJour(h, String))}, c’est aussi…`, say: `${capFirst(heureDuJour(h, fem))}, c’est aussi quelle heure ?`, answer: h,
    choices: parmi(rng, x => nomH(x, String), h, [h - 2, ...rng.shuffle([h - 1, h + 1]), h - 3, h - 4].filter(x => x !== 12 && x !== h - 12 && x < 24)),
    hint: 'Midi, c’est 12 heures. Après midi, on ajoute donc 12.',
    explain: `${capFirst(heureDuJour(h, fem))}, c’est ${lue(h * 60)} : 12 plus ${h - 12}, c’est ${h}.`, data: { forme: 'aussi', t: h * 60, texte: heureDuJour(h, String), cadran: true } };
};
const PARTIES = [['matin', 'le matin', [7, 8, 9, 10, 11]], ['apresmidi', 'l’après-midi', [13, 14, 15, 16]], ['soir', 'le soir', [19, 20, 21, 22]]];
const partie = ({ rng }) => {
  const [v, nom, heures] = rng.pick(PARTIES), h = rng.pick(heures);
  return { id: h + ':p', prompt: `${h} heures, c’est à quel moment ?`, say: `${capFirst(lue(h * 60))}, c’est à quel moment de la journée ?`, answer: v,
    choices: PARTIES.map(([value, label]) => ({ label, value })), hint: 'Midi, c’est 12 heures. Est-ce avant midi, juste après, ou quand la nuit arrive ?',
    explain: `${capFirst(lue(h * 60))}, c’est ${nom} : ${v === 'matin' ? 'c’est avant midi' : heureDuJour(h, fem)}.`, data: { forme: 'aussi', t: h * 60, texte: `${deux(h)}:00` } };
};
/* le cadran et « c'est l'après-midi » → 15:40 ; jamais 3 h 40 parmi les réponses : elle serait juste aussi */
const affichage = p => ({ rng }) => {
  const t = tireSoir(rng, p) + 720, soir = H(t) >= 18, ecrit = p === 'heure' ? x => nomH(H(x), String) : affiche;
  const pm = x => (x >= 720 ? x : x + 720);
  return { id: `${cle(t)}:a`, prompt: `C’est ${soir ? 'le soir' : 'l’après-midi'}. Quelle heure est-il ?`, answer: t,
    choices: p === 'heure' ? parmi(rng, ecrit, t, [t - 120, t + 120, t + 60, t - 60, t - 180, t + 180].filter(x => x > 720 && x < 1440)) : parmi60(rng, ecrit, t, confondues(rng, t - 720, p).map(pm)),
    hint: 'Lis d’abord l’heure sur le cadran. Après midi, on ajoute 12.', explain: `C’est ${duJour(t)}, donc ${lue(t)} : ${H(t) - 12} plus 12, c’est ${H(t)}.`,
    data: { forme: 'affichage', t, quand: soir ? 'le soir' : 'l’après-midi' } };
};
const horloges24 = p => ({ rng }) => {
  const t = tireSoir(rng, p) + 720, faux = p === 'heure' ? [t + 120, ...rng.shuffle([t + 60, t - 60, cad(H(t) - 10, 0)])] : confondues(rng, t - 720, p);
  return { id: `${cle(t)}:g`, prompt: 'Quelle horloge montre la même heure ?', say: `Il est ${lue(t)}. Quelle horloge montre la même heure ?`, answer: t % 720,
    choices: cadrans(rng, surCadran(t), faux.map(surCadran), 4), hint: 'Après midi, enlève 12 pour trouver le nombre que montre la petite aiguille.',
    explain: `${capFirst(lue(t))}, c’est ${duJour(t)} : ${H(t)} moins 12, c’est ${H(t) - 12}.`, data: { forme: 'horloges', texte: affiche(t), t, ecran: true } };
};

/* ===== LES DURÉES ===== */
/* [nom, féminin ?] : longues (heures), courtes (minutes) */
const LONGUES = [['la randonnée', 1], ['la sortie', 1], ['la fête du village', 1], ['le voyage', 0], ['la visite de la ferme', 1], ['le tournoi', 0]];
const COURTES = [['la balade', 1], ['le trajet', 0], ['le cours de musique', 0], ['le jeu', 0], ['le dessin animé', 0], ['la séance de lecture', 1], ['le spectacle', 0], ['l’atelier de cuisine', 0]];
const il = f => (f ? 'elle' : 'il');
export const court = d => (d < 60 ? `${d}${NB}min` : `${H(d)}${NB}h${M(d) ? NB + deux(M(d)) : ''}`);      /* 35 min, 1 h 35 */
const long = d => [H(d) ? nb(H(d), 'heure') : '', M(d) ? minutes(M(d)) : ''].filter(Boolean).join(' et ');      /* 1 heure et 35 minutes */
/* instants de la bande de temps : d'heure en heure, de dix en dix, ou par l'heure juste */
function bondsDe(de, a, pas) {
  const l = [de];
  if (pas) for (let x = de + pas; x < a; x += pas) l.push(x); else for (let x = pile(de); x < a; x += 60) l.push(x);
  return [...l, a];
}
const oralD = (nom, f, de, a, q, dit = lue) => `${capFirst(nom)} commence à ${dit(de)} et finit à ${dit(a)}. ${q} dure-t-${il(f)} ?`;
const dureeHeures = ({ rng }) => {
  const [nom, f] = rng.pick(LONGUES), d = rng.int(2, 8), h = rng.int(8, Math.min(14, 21 - d)), de = h * 60, a = de + d * 60;
  return { id: `${h}-${h + d}`, ui: 'pave', prompt: `Combien d’heures dure ${nom} ?`, say: oralD(nom, f, de, a, 'Combien d’heures'), answer: d,
    hint: `Compte les heures une par une, de ${lue(de)} à ${lue(a)}.`, explain: `De ${lue(de)} à ${lue(a)}, il y a ${d} heures.`,
    data: { forme: 'duree', de, a, dure: d * 60, bonds: bondsDe(de, a, 60), unite: 'heures' } };
};
/* heure de fin ou de début ; faux(t) : les vraies erreurs */
function bout(rng, nom, f, { de, a, dure, bonds, sens, faux, hint, explain, id }) {
  const t = sens > 0 ? a : de;
  return { id, prompt: `À quelle heure ${sens > 0 ? 'finit' : 'commence'} ${nom} ?`,
    say: sens > 0 ? `${capFirst(nom)} commence à ${lue(de)} et dure ${long(dure)}. À quelle heure finit-${il(f)} ?` : `${capFirst(nom)} dure ${long(dure)} et finit à ${lue(a)}. À quelle heure commence-t-${il(f)} ?`,
    answer: t, choices: parmi60(rng, chiffres, t, faux.filter(x => x > 0 && x < 1440)), hint, explain, data: { forme: sens > 0 ? 'fin' : 'debut', de, a, dure, bonds } };
}
const boutHeures = ({ rng }) => {
  const [nom, f] = rng.pick(LONGUES), d = rng.int(2, 6), h = rng.int(8, 14), de = h * 60, a = de + d * 60, sens = rng.chance(0.65) ? 1 : -1, [t0, t] = sens > 0 ? [de, a] : [a, de];
  return bout(rng, nom, f, { de, a, dure: d * 60, bonds: bondsDe(de, a, 60), sens, id: `${h}-${d}:${sens > 0 ? 'fin' : 'debut'}`,
    faux: [t + sens * 60, t - sens * 60, t0 - sens * d * 60, t + sens * 120, t - 120],
    hint: `Pars de ${lue(t0)} et ${sens > 0 ? 'avance' : 'recule'} de ${nb(d, 'heure')}, une par une.`, explain: `${nb(d, 'heure')} ${sens > 0 ? 'après' : 'avant'} ${lue(t0)}, il est ${lue(t)}.` });
};
const QUARTS = [[15, 'un quart d’heure'], [30, 'une demi-heure'], [45, 'trois quarts d’heure'], [60, 'une heure']];
const dureeQuarts = ({ rng }) => {
  const [nom, f] = rng.pick(COURTES), [d, texte] = rng.pick(QUARTS), de = 60 * rng.int(8, 17) + 15 * rng.int(0, 3), a = de + d;
  return { id: `${cle(de)}-${d}`, prompt: `Combien de temps dure ${nom} ?`, say: oralD(nom, f, de, a, 'Combien de temps', familier), answer: d,
    choices: rng.shuffle(QUARTS).map(([value, label]) => ({ label, value })), hint: 'Regarde les deux grandes aiguilles : quelle partie du tour a passé ?',
    explain: `De ${familier(de)} à ${familier(a)}, il y a ${texte}.`.replace('De une', 'D’une'), data: { forme: 'duree', de, a, dure: d, bonds: bondsDe(de, a, 15) } };
};
const dureeMinutes = passe => ({ rng }) => {
  const [nom, f] = rng.pick(COURTES), h = rng.int(8, 17), m = 5 * (passe ? rng.int(6, 11) : rng.int(0, 8));
  const d = 5 * (passe ? rng.int(Math.ceil((65 - m) / 5), 11) : rng.int(3, Math.min(10, (60 - m) / 5 - 1))), de = h * 60 + m, a = de + d, p = pile(de);
  return { id: `${cle(de)}-${d}`, ui: 'pave', prompt: `Combien de minutes dure ${nom} ?`, say: oralD(nom, f, de, a, 'Combien de minutes'), answer: d,
    hint: passe ? `Va d’abord jusqu’à ${lue(p)}, puis continue.` : `Pars de ${lue(de)}, puis avance de 10 en 10 ou de 5 en 5.`,
    explain: passe ? `${minutes(p - de)} jusqu’à ${lue(p)}, puis ${minutes(a - p)} : cela fait ${minutes(d)}.` : `De ${lue(de)} à ${lue(a)}, il y a ${minutes(d)}${m ? ` : ${m + d} moins ${m}` : ''}.`,
    data: { forme: 'duree', de, a, dure: d, bonds: bondsDe(de, a, passe ? 0 : d % 10 ? 5 * Math.ceil(d / 25) : 10), unite: 'minutes' } };
};
/* 14 h 45 + 30 min : 14 h 15 (l'heure n'a pas changé) ; jamais 14 h 75, qui serait le bon compte mal écrit */
const boutMinutes = ({ rng }) => {
  const [nom, f] = rng.pick(COURTES), sens = rng.chance(0.55) ? 1 : -1, d = 5 * rng.int(3, 10), de = 60 * rng.int(8, 17) + 5 * rng.int(1, 11), a = de + d, passe = H(a) > H(de) && M(a) > 0, p = passe ? H(a) * 60 : 0;
  const [t0, t] = sens > 0 ? [de, a] : [a, de], ajoute = sens > 0 ? 'ajoute' : 'enlève', faux = sens > 0 ? [passe ? t - 60 : t + 60, t + 10, t - 10, t + 5, de - d] : [...(passe ? [t + 60, H(a) * 60 + d - M(a)] : [t - 60]), a + d, t - 10, t + 10, t + 5];
  return bout(rng, nom, f, { de, a, dure: d, bonds: passe ? [de, p, a] : [de, a], sens, faux, id: `${cle(de)}-${d}:${sens > 0 ? 'fin' : 'debut'}`,
    hint: passe ? `${sens > 0 ? 'Avance' : 'Recule'} d’abord jusqu’à ${lue(p)}, puis ${ajoute} ce qui reste.` : `Pars de ${lue(t0)} et ${ajoute} les minutes : l’heure change-t-elle ?`,
    explain: passe ? enDeux(sens, minutes(sens * (p - t0)), p, sens * (t - p), t) : memeHeure(sens, t0, d, t) });
};
/* 9 h 40 → 11 h 15 : 1 h 75 (calcul comme avec une virgule), 2 h 35 (11 moins 9) ; exact : à la minute près (CM2) */
const dureeLongue = exact => ({ rng }) => {
  const [nom, f] = rng.pick(LONGUES);
  let de, d;
  do { de = 60 * rng.int(8, 15) + (exact ? rng.int(1, 59) : 5 * rng.int(1, 11)); d = exact ? rng.int(75, 290) : 5 * rng.int(14, 40); } while (M(d) < 5 || M(de) + M(d) <= 60);
  const a = de + d, p = pile(de), h = H(d), faux = [d + 60, `${h}${NB}h${NB}${100 - M(de) + M(a)}`, 60 * (h + 1) + M(de) - M(a), d + 10, d - 10, d - 60];
  return { id: `${cle(de)}-${d}`, prompt: `Combien de temps dure ${nom} ?`, say: oralD(nom, f, de, a, 'Combien de temps'), answer: d,
    choices: parmi60(rng, court, d, faux.filter(x => typeof x === 'string' || x > 0)), hint: `Va d’abord jusqu’à ${lue(p)}. Compte ensuite les heures, puis les minutes.`,
    explain: `${minutes(p - de)} jusqu’à ${lue(p)}, ${H(a - p) ? `${nb(H(a - p), 'heure')} jusqu’à ${lue(H(a) * 60)}, ` : ''}puis ${minutes(M(a))} : cela fait ${long(d)}.`,
    data: { forme: 'duree', de, a, dure: d, bonds: bondsDe(de, a, 0) } };
};
const TRANSPORTS = [['le train', 'il', 'la première gare', 'la deuxième gare'], ['le car', 'il', 'la rivière', 'la montagne'], ['la péniche', 'elle', 'l’écluse', 'le port'], ['le bateau', 'il', 'la première île', 'la deuxième île']];
const etapes = ({ rng }) => {
  const [nom, pr, un, der] = rng.pick(TRANSPORTS);
  let de, x, y;
  do { de = 60 * rng.int(7, 15) + 5 * rng.int(1, 11); x = 5 * rng.int(9, 26); y = 5 * rng.int(4, 11); } while (M(de) + M(x) + y < 60 || M(x) === 0 || M(de + x + y) === 0);
  const relais = de + x, a = relais + y;
  return { id: `${cle(de)}-${x}-${y}`, prompt: `À quelle heure ${nom} arrive-t-${pr} ?`, answer: a,
    say: `${capFirst(nom)} part à ${lue(de)}. En ${long(x)}, ${pr} arrive à ${un}. ${minutes(y)} plus tard, ${pr} arrive à ${der}. À quelle heure ?`.replace(/à le /, 'au '),
    choices: parmi60(rng, chiffres, a, [relais, a - 60, ...rng.shuffle([a + 60, a + 10])]),
    hint: 'Une étape à la fois : ajoute la première durée, puis la deuxième.', explain: `Après la première étape, il est ${lue(relais)}, et ${minutes(y)} plus tard, il est ${lue(a)}.`,
    data: { forme: 'etapes', de, a, dure: x + y, etapes: [x, y], lieux: [un, der], bonds: [de, relais, a] } };
};
/* des secondes : 1 min 70 s, l'erreur de la virgule */
export const minS = s => [Math.floor(s / 60) ? `${Math.floor(s / 60)}${NB}min` : '', s % 60 ? `${s % 60}${NB}s` : ''].filter(Boolean).join(NB);
const longS = s => [Math.floor(s / 60) ? minutes(Math.floor(s / 60)) : '', s % 60 ? nb(s % 60, 'seconde') : ''].filter(Boolean).join(' et ');
const EXTRAITS = [['la chanson', 1], ['la course', 1], ['l’histoire', 1], ['la danse', 1]];
const dureeSecondes = ({ rng }) => {
  const [nom, f] = rng.pick(EXTRAITS);
  let de, d;
  do { de = 60 * rng.int(1, 9) + 5 * rng.int(4, 11); d = 5 * rng.int(13, 45); } while (d % 60 < 5 || de % 60 + d % 60 <= 60);
  const a = de + d, p = Math.ceil(de / 60) * 60, m = Math.floor(d / 60);
  return { id: `${de}-${d}:s`, prompt: `Combien de temps dure ${nom} ?`, say: 'Dans la vidéo, ' + oralD(nom, f, de, a, 'Combien de temps', longS).replace(/^./, x => x.toLowerCase()), answer: d,
    choices: parmi60(rng, minS, d, [`${m}${NB}min${NB}${100 - de % 60 + a % 60}${NB}s`, d + 60, 60 * (m + 1) + de % 60 - a % 60, d + 10, d - 10]),
    hint: `Va d’abord jusqu’à ${longS(p)} tout rond, puis continue.`, explain: `${longS(p - de)} jusqu’à ${longS(p)}, puis ${longS(a - p)} : cela fait ${longS(d)}.`,
    data: { forme: 'duree', sec: true, de, a, dure: d, bonds: [de, p, a] } };
};
const sommeSecondes = ({ rng }) => {
  let x, y;
  do { x = 5 * rng.int(13, 40); y = 5 * rng.int(13, 40); } while (x % 60 + y % 60 <= 60 || x % 60 + y % 60 > 95 || x === y);
  const d = x + y, s = x % 60 + y % 60;
  return { id: `${x}-${y}:somme`, prompt: 'Combien de temps pour les deux tours ?', say: `Premier tour : ${longS(x)}. Deuxième tour : ${longS(y)}. Combien de temps pour les deux tours ?`, answer: d,
    choices: parmi60(rng, minS, d, [d - 60, ...rng.shuffle([d + 10, d + 60, d - 10])]), hint: 'Ajoute les secondes entre elles. Dès qu’il y en a 60, cela fait une minute de plus.',
    explain: `${x % 60} et ${y % 60} font ${s} secondes, soit ${longS(s)} : avec les autres minutes, cela fait ${longS(d)}.`, data: { forme: 'somme', sec: true, etapes: [x, y], dure: d } };
};

/* ===== LES UNITÉS ===== */
/* [id, gauche, droite, réponse, indice, fin de l'explication, mauvaises réponses (choix)] */
const arc = (d, n) => `En ${d}, la grande aiguille va du 12 au ${n}. Combien de fois pour faire tout le tour ?`;
const fait = (liste, choix) => ({ rng }) => {
  const [id, gauche, droite, r, hint, fin, faux] = rng.pick(liste);
  return { id, ui: choix ? 'choix' : 'pave', prompt: `Combien ${de_(droite)} dans ${gauche} ?`, answer: r,
    ...(choix ? { choices: parmi(rng, String, r, faux) } : {}), hint, explain: `Dans ${gauche}, il y a ${fmtNum(r)} ${droite}${fin}`, data: { gauche: capFirst(gauche), droite } };
};
const CAL = [
  ['semaine', 'une semaine', 'jours', 7, 'Récite les jours, de lundi à dimanche, et compte sur tes doigts.', ', de lundi à dimanche.', [5, 6, 10]],
  ['annee', 'une année', 'mois', 12, 'Récite les mois, de janvier à décembre, et compte-les.', ', de janvier à décembre.', [10, 7, 4]],
  ['saisons', 'une année', 'saisons', 4, 'Récite-les : le printemps, puis la suite… et compte sur tes doigts.', ' : le printemps, l’été, l’automne et l’hiver.', [2, 3, 12]],
  ['weekend', 'un week-end', 'jours', 2, 'Compte les jours sans école, à la fin de la semaine.', ' : samedi et dimanche.', [1, 3, 5]],
  ['saison', 'une saison', 'mois', 3, 'Dans une année, il y a 12 mois et 4 saisons.', ' : 3 et 3 et 3 et 3, c’est 12.', [1, 4, 6]]
];
const HEURES = [
  ['heure', 'une heure', 'minutes', 60, 'En une heure, la grande aiguille fait tout le tour. Compte de 5 en 5.', ' : c’est un tour entier de la grande aiguille.'],
  ['demie', 'une demi-heure', 'minutes', 30, 'Une demi-heure, c’est la moitié d’une heure de 60 minutes.', ' : c’est la moitié de 60.'],
  ['quart', 'un quart d’heure', 'minutes', 15, 'Une heure de 60 minutes se partage en 4 quarts d’heure.', ' : 4 fois 15, c’est 60.'],
  ['troisquarts', 'trois quarts d’heure', 'minutes', 45, 'Un quart d’heure, c’est 15 minutes. Il y en a trois.', ' : 15 plus 15 plus 15.'],
  ['quarts', 'une heure', 'quarts d’heure', 4, arc('un quart d’heure', 3), ' : du 12 au 3, puis au 6, au 9 et au 12.'],
  ['demies', 'une heure', 'demi-heures', 2, arc('une demi-heure', 6), ' : du 12 au 6, puis du 6 au 12.'],
  ['quartsdemie', 'une demi-heure', 'quarts d’heure', 2, 'Une demi-heure, c’est 30 minutes. Un quart d’heure, c’est 15 minutes.', ' : 15 et 15, c’est 30.'],
  ['jour', 'un jour entier', 'heures', 24, 'La petite aiguille fait deux fois le tour du cadran en un jour.', ' : deux tours de 12 heures.'],
  ['demijour', 'une demi-journée', 'heures', 12, 'Un jour entier, c’est 24 heures. Prends la moitié.', ' : c’est la moitié de 24.']
];
const GRANDES = [
  ['trimestre', 'un trimestre', 'mois', 3, 'Une année de 12 mois se partage en 4 trimestres.', ' : 4 fois 3, c’est 12.'],
  ['trimestres', 'une année', 'trimestres', 4, 'Un trimestre, c’est 3 mois. Une année, c’est 12 mois.', ' : 4 fois 3 mois, c’est 12 mois.'],
  ['semestre', 'un semestre', 'mois', 6, 'Un semestre, c’est la moitié d’une année.', ' : c’est la moitié de 12.'],
  ['jours', 'une année ordinaire', 'jours', 365, 'Un peu plus de 360 : c’est 52 semaines et 1 jour.', ' : 52 semaines et 1 jour.'],
  ['bissextile', 'une année bissextile', 'jours', 366, 'Une année ordinaire a 365 jours. L’année bissextile a un 29 février en plus.', ' : le 29 février en plus.'],
  ['siecle', 'un siècle', 'années', 100, 'Un siècle, c’est 10 fois 10 années.', ' : 10 fois 10.'],
  ['millenaire', 'un millénaire', 'années', 1000, 'C’est 10 siècles de suite, et un siècle dure 100 ans.', ' : 10 fois 100.'],
  ['siecles', 'un millénaire', 'siècles', 10, 'Un millénaire, c’est 1\u202F000 ans. Un siècle, c’est 100 ans.', ' : 10 fois 100, c’est 1\u202F000.']
];
/* minutes, heures ou jours ? : la seule unité qui va avec ce nombre */
const BONNE_UNITE = [
  ['dents', 'Je me brosse les dents pendant 2', 'minutes'], ['recre', 'La récréation dure 15', 'minutes'], ['oeuf', 'Un œuf cuit dans l’eau pendant 9', 'minutes'], ['dejeuner', 'Je prends mon petit déjeuner en 20', 'minutes'],
  ['histoire', 'L’histoire du soir dure 10', 'minutes'], ['nuit', 'Cette nuit, j’ai dormi pendant 10', 'heures'], ['film', 'Un grand film au cinéma dure 2', 'heures'], ['ecole', 'Aujourd’hui, je reste à l’école pendant 6', 'heures'],
  ['route', 'La voiture traverse la France en 9', 'heures'], ['noel', 'Les vacances de Noël durent 15', 'jours'], ['mois', 'Le mois de juin dure 30', 'jours'], ['colonie', 'Je pars en colonie de vacances pour 12', 'jours']
];
const bonneUnite = ({ rng }) => {
  const [id, phrase, r] = rng.pick(BONNE_UNITE);
  return { id: 'u-' + id, prompt: 'Quelle unité va dans cette phrase ?', say: `${phrase}… minutes, heures ou jours ?`, answer: r,
    choices: ['minutes', 'heures', 'jours'].map(v => ({ label: v, value: v })), hint: 'En une minute, on compte jusqu’à 60. En une heure, on joue un bon moment. En un jour, on dort une fois.',
    explain: `${phrase} ${r}.`, data: { phrase } };
};
/* ce qui dure le plus longtemps ; tirage → [[écrit, valeur dans la petite unité]] ; le plus grand nombre écrit n'est le bon que 3 fois
   sur 10 : c'est l'unité qu'il faut regarder */
const plusLong = (tirage, unite) => ({ rng }) => {
  const piege = rng.chance(0.7), petit = v => nb(v, unite), dit = x => x.label + (x.label === petit(x.value) ? '' : `, soit ${petit(x.value)}`);
  let tri;
  do tri = tirage(rng).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value); while (/^\d\d/.test(tri[0].label) === piege);
  return { id: 'long-' + tri.map(c => c.value).join('-'), prompt: 'Qu’est-ce qui dure le plus longtemps ?', answer: tri[0].value, choices: rng.shuffle(tri),
    hint: unite === 'seconde' ? 'Mets tout en secondes : une minute, c’est 60 secondes.' : 'Mets tout en minutes : une heure, c’est 60 minutes.',
    explain: `Le plus long, c’est ${dit(tri[0])}. Ensuite, il y a ${dit(tri[1])}.`, data: { ordre: tri.map(c => c.label) } };
};
const longCE1 = rng => [...rng.sample([[nb(1, 'heure'), 60], ['une demi-heure', 30], ['un quart d’heure', 15], ['trois quarts d’heure', 45]], 2), ...rng.sample([10, 20, 25, 35, 40, 50, 70, 80], 2).map(v => [minutes(v), v])];
/* autour d'un nombre rond d'heures (de minutes) */
const autour = (dire, unite) => rng => {
  const h = rng.int(2, 3), [a, b, c] = rng.sample([-25, -20, -15, -10, 10, 15, 20, 25, 30, 40], 3).map(o => 60 * h + o);
  return [[dire(60 * h), 60 * h], [nb(a, unite), a], [nb(b, unite), b], [dire(c), c]];
};
/* 2 h 20 = 140 minutes ; 3 min 20 = 200 secondes */
const enPetit = (ecrit, dire, grande, petite) => ({ rng }) => {
  const n = rng.int(1, 3), r = 5 * rng.int(n === 1 ? 1 : 0, 11), d = 60 * n + r, G1 = capFirst(n === 1 ? 'une ' + grande : nb(n, grande));
  return { id: 'petit-' + d, ui: 'pave', prompt: `Combien de ${petite}s dans ${ecrit(d)} ?`, say: `Combien de ${petite}s dans ${dire(d)} ?`, answer: d,
    hint: `Une ${grande}, c’est 60 ${petite}s.${n > 1 ? ` Il y en a ${n}.` : ''}${r ? ' Ajoute ensuite ce qui reste.' : ''}`,
    explain: `${G1}, c’est ${60 * n} ${petite}s${r ? `, et avec ${r} de plus, cela fait ${d} ${petite}s` : ''}.`, data: { gauche: ecrit(d), droite: petite + 's' } };
};
/* 130 minutes = 2 h 10 ; 1 h 30, l'erreur de ceux qui lisent les chiffres sans changer d'unité */
const enGrand = (ecrit, dire, grande, petite) => ({ rng }) => {
  let d;
  do d = 5 * rng.int(13, 42); while (d % 60 === 0);
  const n = Math.floor(d / 60);
  return { id: 'grand-' + d, prompt: `${d} ${petite}s, c’est combien de temps ?`, answer: d,
    choices: parmi60(rng, ecrit, d, [...(d > 100 && d % 100 < 60 && d % 100 ? [60 * Math.floor(d / 100) + d % 100] : []), ...rng.shuffle([d + 60, d % 60 < 50 ? d + 10 : d - 10, d + 20]), d > 120 ? d - 60 : d + 120]),
    hint: `Une ${grande}, c’est 60 ${petite}s. Combien de fois 60 dans ${d} ?`, explain: `${n > 1 ? `${n} fois 60, c’est ${60 * n}` : 'Une fois 60'}, et il reste ${d % 60} : ${d} ${petite}s, c’est ${dire(d)}.`,
    data: { gauche: `${d} ${petite}s`, droite: '' } };
};
const FOIS = [['semaines', 7, 'jours', 'Une semaine, c’est 7 jours.', 5], ['jours', 24, 'heures', 'Un jour entier, c’est 24 heures.', 3], ['années', 12, 'mois', 'Une année, c’est 12 mois.', 4]];
const fois = liste => ({ rng }) => {
  const [g, k, p, hint, max] = rng.pick(liste), n = rng.int(2, max);
  return { id: `fois-${k}-${n}`, ui: 'pave', prompt: `Combien ${de_(p)} dans ${n} ${g} ?`, answer: n * k, hint, explain: `Dans ${n} ${g}, il y a ${n * k} ${p} : ${n} fois ${k}.`, data: { gauche: `${n} ${g}`, droite: p } };
};
const SECONDES = [
  ['minute', 'une minute', 'secondes', 60, 'En une minute, l’aiguille la plus fine fait tout le tour. Compte de 5 en 5.', ' : un tour entier de l’aiguille fine.'],
  ['demiminute', 'une demi-minute', 'secondes', 30, 'Une minute, c’est 60 secondes. Prends la moitié.', ' : c’est la moitié de 60.'],
  ['heure', 'une heure', 'secondes', 3600, 'Une heure, c’est 60 minutes de 60 secondes.', ' : 60 fois 60.'],
  ['dix', 'dix minutes', 'secondes', 600, 'Une minute, c’est 60 secondes. Il y en a dix.', ' : 10 fois 60.']
];

/* ===== LE CALENDRIER ===== */
export const LISTES = Object.freeze({
  jours: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'],
  mois: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  saisons: ['printemps', 'été', 'automne', 'hiver']
});
const EN_SAISON = ['au printemps', 'en été', 'en automne', 'en hiver'];
const LISTE = {
  jours: { quel: 'Quel jour', hint: 'Récite les jours de la semaine dans ta tête, en partant de lundi.', tour: ['Après la fin de la semaine, une nouvelle semaine commence.', 'Juste avant une semaine, c’est la fin de celle d’avant.'], ordre: 'la semaine' },
  mois: { quel: 'Quel mois', hint: 'Récite les mois de l’année dans ta tête, en partant de janvier.', tour: ['Après la fin de l’année, une nouvelle année commence.', 'Juste avant une année, c’est la fin de celle d’avant.'], ordre: 'l’année' },
  saisons: { quel: 'Quelle saison', dit: x => (x === 'printemps' ? 'le ' : 'l’') + x, hint: 'D’abord les fleurs, puis le grand soleil, puis les feuilles qui tombent, puis la neige.', tour: ['Quand la neige a fondu, tout recommence : qu’est-ce qui pousse en premier ?', 'Juste avant les fleurs, il fait froid et la neige tombe.'] }
};
const modulo = (i, n) => ((i % n) + n) % n;
const choixDe = (rng, L, bon, faux) => parmi(rng, i => L[i], bon, faux.map(i => modulo(i, L.length))).map(({ label }) => ({ label, value: label }));      /* rangs → mots */
const suite = liste => ({ rng }) => {
  const L = LISTES[liste], { quel, dit = x => x, hint, tour } = LISTE[liste], n = L.length, de = rng.int(0, n - 1), sens = rng.chance(0.6) ? 1 : -1, a = modulo(de + sens, n);
  const jour = liste === 'jours' && rng.chance(0.5), bord = de + sens !== a, ou = sens > 0 ? 'après' : 'avant';
  return { id: `${liste}-${de}:${sens > 0 ? 'apres' : 'avant'}${jour ? '-j' : ''}`, answer: L[a],
    prompt: jour ? `Aujourd’hui, c’est ${L[de]}. Et ${sens > 0 ? 'demain' : 'hier'} ?` : `${quel} vient juste ${ou} ${dit(L[de])} ?`,
    choices: choixDe(rng, L, a, [de - sens, ...rng.shuffle([2, 3, 4].map(k => de + sens * k)), de]), hint: bord ? tour[sens > 0 ? 0 : 1] : hint,
    explain: jour ? `${sens > 0 ? 'Demain' : 'Hier'}, c’est le jour juste ${ou} aujourd’hui : ${ou} ${L[de]}, il y a ${L[a]}.`
      : `${capFirst([-1, 0, 1].map(k => dit(L[modulo(de + k, n)])).join(', '))} : juste ${ou} ${dit(L[de])}, c’est ${dit(L[a])}.`, data: { forme: 'suite', liste, de, a } };
};
/* [id, question, saison, réponse] : jamais un mois où la saison change (mars, juin, septembre, décembre) */
const FAITS_SAISON = [
  ['feuilles', 'les feuilles des arbres tombent-elles', 2, 'Les feuilles des arbres tombent'], ['chataignes', 'ramasse-t-on des châtaignes', 2, 'On ramasse des châtaignes'],
  ['neige', 'fait-on un bonhomme de neige', 3, 'On fait un bonhomme de neige'], ['froid', 'fait-il le plus froid', 3, 'Il fait le plus froid'], ['noel', 'fête-t-on Noël', 3, 'On fête Noël'],
  ['chaud', 'fait-il le plus chaud', 1, 'Il fait le plus chaud'], ['plage', 'va-t-on le plus à la plage', 1, 'On va le plus à la plage'],
  ['fleurs', 'les arbres se couvrent-ils de fleurs', 0, 'Les arbres se couvrent de fleurs'], ['hirondelles', 'les hirondelles reviennent-elles', 0, 'Les hirondelles reviennent'],
  ...[[0, 3], [1, 3], [3, 0], [4, 0], [6, 1], [7, 1], [9, 2], [10, 2]].map(([m, s]) => ['mois' + (m + 1), `est le mois ${deMois(m)}`, s, `Le mois ${deMois(m)} est`])
];
function deMois(m) { return de_(LISTES.mois[m]); }
const saison = ({ rng }) => {
  const [id, question, s, phrase] = rng.pick(FAITS_SAISON);
  return { id, prompt: `En quelle saison ${question} ?`, answer: LISTES.saisons[s], choices: rng.shuffle(LISTES.saisons).map(v => ({ label: v, value: v })),
    hint: 'Fait-il chaud ou froid ? Y a-t-il des fleurs, ou des feuilles par terre ?', explain: `${phrase} ${EN_SAISON[s]}.`, data: { forme: 'saison', a: s } };
};
const ranger = (liste, n, ecartes) => ({ rng }) => {
  const L = LISTES[liste], d = rng.int(0, L.length - n), rangs = ecartes ? rng.sample(L.map((_, i) => i), n).sort((a, b) => a - b) : Array.from({ length: n }, (_, i) => d + i), bon = rangs.map(i => L[i]);
  let tuiles;
  do tuiles = rng.shuffle(bon); while (tuiles.join() === bon.join());
  return { id: `ordre-${liste}-${rangs.join('-')}`, ui: 'tuiles', prompt: `Range les ${liste} dans l’ordre de ${LISTE[liste].ordre}.`, answer: bon,
    hint: `Récite ${LISTE[liste].ordre} depuis le début : lequel entends-tu en premier ?`, explain: `Dans l’ordre, c’est ${bon.slice(0, -1).join(', ')}, puis ${bon.at(-1)}.`, data: { forme: 'ranger', liste, tuiles } };
};
const saut = loinDe => ({ rng }) => {
  const L = LISTES.jours, de = rng.int(0, 6), n = loinDe ? rng.int(7, 10) : rng.int(2, 4), sens = loinDe || rng.chance(0.65) ? 1 : -1, a = modulo(de + sens * n, 7);
  const passes = Array.from({ length: n }, (_, i) => L[modulo(de + sens * (i + 1), 7)]);
  return { id: `jours-${de}:${sens > 0 ? 'dans' : 'ilya'}-${n}`, prompt: `Nous sommes ${L[de]}. ${sens > 0 ? `Quel jour sera-t-on dans ${n} jours` : `Quel jour était-ce il y a ${n} jours`} ?`, answer: L[a],
    choices: choixDe(rng, L, a, [a - sens, a + sens, de - sens * n, de + 2, de - 2, de]),
    hint: loinDe ? 'Au bout de 7 jours, on retombe sur le même jour de la semaine.' : `Compte les jours un par un sur tes doigts. ${sens > 0 ? 'Demain' : 'Hier'}, c’est 1.`,
    explain: loinDe ? `Dans 7 jours, ce sera encore ${L[de]}${n > 7 ? `, et avec ${nb(n - 7, 'jour')} de plus, ce sera ${L[a]}` : ''}.` : `Un par un : ${passes.slice(0, -1).join(', ')}, et enfin ${L[a]}.`, data: { forme: 'suite', liste: 'jours', de, a } };
};
export const JOURS_DU_MOIS = Object.freeze([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
const joursDuMois = ({ rng }) => {
  const m = rng.int(0, 11), n = JOURS_DU_MOIS[m];
  return { id: 'mois' + (m + 1), prompt: `Combien de jours a le mois ${deMois(m)} ?`, answer: n, choices: [[28, '28 ou 29'], [30, '30'], [31, '31']].map(([value, label]) => ({ label, value })),
    hint: 'Récite les mois sur ton poing fermé : une bosse, c’est 31 jours, un creux, c’est moins.', explain: m === 1 ? 'Février est le mois le plus court : il a 28 jours, et 29 les années bissextiles.' : `${capFirst(LISTES.mois[m])} tombe sur ${n > 30 ? 'une bosse' : 'un creux'} du poing : il a ${n} jours.`, data: { forme: 'mois', mois: m } };
};
const dansCombien = ({ rng }) => {
  const mois = rng.int(0, 11), d = rng.int(3, 14), de = rng.int(2, JOURS_DU_MOIS[mois] - d), a = de + d, premier = rng.int(0, 6), M1 = LISTES.mois[mois];
  return { id: `${mois + 1}-${de}-${a}`, prompt: `La fête est le ${a} ${M1}. C’est dans combien de jours ?`, say: `Aujourd’hui, c’est le ${de} ${M1}. La fête est le ${a} ${M1}. C’est dans combien de jours ?`, answer: d,
    choices: parmi(rng, v => nb(v, 'jour'), d, [d + 1, a, d - 1, d + 10, d + 2]), hint: `Pars du ${de} et compte les sauts jusqu’au ${a}. Le jour où tu es ne compte pas.`,
    explain: `Du ${de} au ${a}, il y a ${d} jours : ${a} moins ${de}, c’est ${d}.`, data: { forme: 'page', mois, premier, de, a, fete: true } };
};
const quelJourPage = ({ rng }) => {
  const mois = rng.int(0, 11), a = rng.int(2, JOURS_DU_MOIS[mois]), premier = rng.int(0, 6), L = LISTES.jours, j = (premier + a - 1) % 7;
  return { id: `${mois + 1}-${a}-${premier}:page`, prompt: `Quel jour de la semaine est le ${a} ${LISTES.mois[mois]} ?`, answer: L[j], choices: choixDe(rng, L, j, [j + 1, j - 1, j + 2, j + 3]),
    hint: `Cherche le ${a} sur la page. Puis remonte tout en haut de sa colonne.`, explain: `Le ${a} ${LISTES.mois[mois]} est un ${L[j]} : regarde en haut de sa colonne.`, data: { forme: 'page', mois, premier, a } };
};
const memeJour = ({ rng }) => {
  const mois = rng.int(0, 11), k = rng.int(1, 2), r = rng.chance(0.4) ? 0 : rng.int(1, 3), d = 7 * k + r, de = rng.int(2, JOURS_DU_MOIS[mois] - d), a = de + d, j = rng.int(0, 6), L = LISTES.jours, f = (j + r) % 7, fin = L[f];
  return { id: `${mois + 1}-${de}-${a}:${j}`, prompt: `Le ${de} ${LISTES.mois[mois]} est un ${L[j]}. Quel jour est le ${a} ?`, answer: fin, choices: choixDe(rng, L, f, [j, f + 1, f - 1, f + 2]),
    hint: 'Une semaine, c’est 7 jours. Tous les 7 jours, le même jour revient.',
    explain: `${k > 1 ? 'Deux semaines' : 'Une semaine'} plus tard, le ${de + 7 * k} est aussi un ${L[j]}${r ? `, et ${nb(r, 'jour')} après, le ${a} est un ${fin}` : ''}.`, data: { forme: 'page', mois, premier: modulo(j - de + 1, 7), de, a, cache: true } };
};
const romain = n => 'X'.repeat(n / 10) + ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n % 10];
const ordinal = n => spell(n).replace(/f$/, 'v').replace(/e$/, '') + 'ième';
const siecleDe = ({ rng }) => {
  const s = rng.int(9, 21), an = 100 * (s - 1) + rng.int(1, s === 21 ? 26 : 99);
  return { id: 'an-' + an, prompt: `Dans quel siècle est l’année ${an} ?`, answer: s, choices: parmi(rng, n => romain(n) + 'e siècle', s, [s - 1, s + 1, s - 2]),
    hint: 'L’année 101 est déjà dans le deuxième siècle. Regarde les centaines, puis ajoute 1.', explain: `C’est le ${ordinal(s)} siècle : de l’année ${100 * (s - 1) + 1} à l’année ${100 * s}.`, data: { forme: 'siecle', an } };
};

/* ===== QUI ARRIVE QUAND : { type : [notions, poids, gabarit] } ===== */
const PLAN = {
  lire: [...['heure', 'demie', 'quart', 'moins', 'cinq'].flatMap(p => [[p, 1.2, lire(p)], [p, 0.6, horloges(p)]]), ['minute', 1.2, lire('minute')], ['trotteuse', 1.1, trotteuse]],
  regler: [...['heure', 'demie', 'quart', 'moins', 'cinq', 'minute'].map(p => [p, p === 'heure' ? 2.2 : 1.6, regler(p)]), ['h24', 1.6, regler24('heure')], ['heure.plus', 1.1, deplacer(1, 60, uneHeure)], ['heure.plus', 0.8, deplacer(-1, 60, uneHeure)], ['duree.h', 0.7, deplacer(1, 60, desHeures)], ['duree.h', 0.4, deplacer(-1, 60, desHeures)], ['demie h24', 0.6, regler24('demie')], ['cinq h24', 0.7, regler24('cinq')],
    ['duree.passe', 1, deplacer(1, 5, passeH)], ['duree.fin', 0.8, deplacer(-1, 5, repasseH)], ['duree.longue', 1.3, deplacer(1, 5, longues)], ['duree.longue', 0.8, deplacer(-1, 5, longues)],
    ['duree.precise', 1.3, deplacer(1, 1, precises)], ['duree.precise', 0.9, deplacer(-1, 1, precises)]],
  jour: [['moment', 0.6, moment], ['moment', 0.4, aQuelleHeure], ['h24', 0.5, de15a3], ['h24', 0.4, de3a15], ['h24', 0.3, partie], ['h24', 0.6, affichage('heure')], ['h24', 0.4, horloges24('heure')],
    ['demie h24', 0.5, affichage('demie')], ['quart h24', 0.5, affichage('quart')], ['cinq h24', 0.7, affichage('cinq')], ['cinq h24', 0.5, horloges24('cinq')], ['minute h24', 0.5, affichage('minute')]],
  duree: [['duree.h', 0.9, dureeHeures], ['duree.h', 0.6, boutHeures], ['duree.quart', 1, dureeQuarts], ['duree.min', 1, dureeMinutes(false)], ['duree.passe', 1, dureeMinutes(true)], ['duree.fin', 1.1, boutMinutes],
    ['duree.longue', 1.1, dureeLongue(false)], ['duree.etapes', 1.1, etapes], ['duree.precise', 0.8, dureeLongue(true)], ['duree.s', 1, dureeSecondes], ['duree.s', 0.8, sommeSecondes]],
  unites: [['unites.cal', 0.6, fait(CAL, true)], ['unites.h', 0.8, fait(HEURES)], ['unites.h', 0.5, bonneUnite], ['unites.h', 0.6, plusLong(longCE1, 'minute')],
    ['convertir', 0.7, enPetit(court, long, 'heure', 'minute')], ['convertir', 0.5, enGrand(court, long, 'heure', 'minute')], ['convertir', 0.4, fois(FOIS)], ['convertir', 0.5, plusLong(autour(long, 'minute'), 'minute')],
    ['siecle', 0.7, fait(GRANDES)], ['siecle', 0.3, fois([['siècles', 100, 'années', 'Un siècle, c’est 100 années.', 9]])],
    ['secondes', 0.3, fait(SECONDES)], ['secondes', 0.5, enPetit(minS, longS, 'minute', 'seconde')], ['secondes', 0.4, enGrand(minS, longS, 'minute', 'seconde')], ['secondes', 0.3, plusLong(autour(longS, 'seconde'), 'seconde')]],
  calendrier: [['jours', 0.6, suite('jours')], ['jours', 0.35, ranger('jours', 3)], ['jours.saut', 0.45, saut(false)], ['jours.saut', 0.3, ranger('jours', 4, true)], ['saisons', 0.2, suite('saisons')], ['saisons', 0.35, saison],
    ['mois', 0.4, suite('mois')], ['mois', 0.25, ranger('mois', 3)], ['mois.jours', 0.4, joursDuMois], ['dates', 0.6, dansCombien], ['dates', 0.35, quelJourPage], ['dates.jour', 0.4, memeJour], ['dates.jour', 0.25, saut(true)], ['siecles', 0.45, siecleDe]]
};
/* sans précision : une question à choix ; la voix ne lit pas les heures proposées, elle répondrait à la place des yeux */
const GABARITS = Object.entries(PLAN).flatMap(([kind, l]) => l.map(([notions, w, make]) => ({ kind, notions: notions.split(' '), w, make: x => ({ ui: 'choix', ...(kind === 'lire' ? { nommer: false } : {}), ...make(x) }) })));

export const gen = moteur(axis, NOTIONS, GABARITS);
