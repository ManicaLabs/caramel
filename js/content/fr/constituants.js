/* ============ SUJET, VERBE ET COMPLÉMENTS — axe 'fr.constituants' · jeu de la phrase (CDC v2 §6, jeu 9) ============
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe, pour tout A de 0 à 5,6 (js/core/levels.js).
   Les phrases viennent de la banque annotée phrases.js (seulement celles qui ont un verbe conjugué et un sujet).
   L'accord du verbe est travaillé dans conjug.js (« Le Chef d'orchestre ») : ici on repère les groupes, on n'accorde pas.

   ---------- SOURCES (lues le 23/12/2026) ET PALIERS ----------
   Cycle 2 (BO n°41 du 31/10/2024), CE1 et CE2 : reconnaître « le groupe sujet, le verbe et les compléments sans distinguer
   ces derniers entre eux », avec des « exemples de substitution, de déplacement, de suppression » dès le CE1 ; CE2 : « Il
   substitue à un groupe nominal sujet un pronom personnel sujet et inversement. »
   Cycle 3 (BO n°16 du 17/04/2025), CM1 : « Identifier les différents types de sujets (pronoms personnels, groupes nominaux,
   plusieurs noms) », « Distinguer le complément d'objet du complément circonstanciel », « Comprendre et utiliser les
   manipulations syntaxiques : déplacement, suppression, substitution… » ; CM2 : « Identifier le sujet inversé dans des cas
   simples », « Différencier attribut du sujet et complément d'objet », « Différencier les compléments circonstanciels de
   temps, de lieu, de cause ». Mêmes mots dans les évaluations Repères (« Trouver le complément d'objet de chaque phrase »).
   Types et formes (relu le 25/12/2026) : CE1 « Reconnaitre et utiliser les trois types de phrases, en lien avec la
   ponctuation », « les formes négatives et exclamatives et savoir effectuer des transformations » ; CM1 « Identifier les
   trois types de phrases (déclaratif, interrogatif, impératif ou injonctif) », « Effectuer la transformation à la forme
   négative d'un verbe au passé composé » (CM2 : aux temps composés) ; CM1 « différencier complément d'objet direct et
   complément d'objet indirect dans des phrases prototypiques » ; CM2 « Distinguer phrase simple et phrase complexe à partir
   du repérage des verbes conjugués », « Aborder la notion de complément du nom », « Différencier épithète et attribut ».
   | Notion (fr.constituants:…) | arrivée | source                                              |
   |----------------------------|---------|-----------------------------------------------------|
   | phrase                     | CE1-P1  | annee (« identifier la phrase » ; groupes dans l'ordre) |
   | verbe                      | CE1-P1  | annee                                               |
   | sujet                      | CE1-P2  | annee                                               |
   | pronom                     | CE1-P5  | annee (en même temps que le mot « pronom »)         |
   | complement                 | CE2-P1  | annee (au programme dès le CE1)                     |
   | complement.sens            | CE2-P3  | caramel (« qui dit où, quand, comment », sans terme)|
   | sujet.plusieurs            | CM1-P1  | annee (« Le coq et la poule »)                      |
   | deplacement                | CM1-P2  | annee                                               |
   | objet                      | CM1-P3  | annee (complément d'objet ou circonstanciel)        |
   | sujet.inverse              | CM2-P1  | annee                                               |
   | attribut                   | CM2-P2  | annee                                               |
   | cause                      | CM2-P3  | annee (« qui dit pourquoi »)                        |
   | type                       | CE1-P3  | annee (ce que fait la phrase ; le nom du type après)|
   | negation                   | CE1-P4  | annee (ne… pas, plus, jamais autour du verbe)       |
   | forme                      | CE2-P1  | annee (négative, exclamative)                       |
   | type.nom                   | CM1-P1  | annee (déclarative, interrogative, impérative)      |
   | negation.compose           | CM1-P4  | annee (passé composé ; plus-que-parfait au CM2)     |
   | objet.direct               | CM1-P5  | annee (COD ou COI)                                  |
   | complexe                   | CM2-P3  | annee (compter les verbes conjugués)                |
   | nom                        | CM2-P4  | annee (épithète, complément du nom, attribut)       |
   | lien.temps                 | CE1-P5  | annee (d'abord, ensuite, enfin)                     |
   | lien                       | CE2-P3  | annee (mais, parce que, donc)                       |
   | lien.logique               | CM1-P2  | annee (pourtant, c'est pourquoi, en effet, par exemple) |
   | lien.texte                 | CM2-P2  | annee (cependant, par conséquent, de plus)          |
   | transforme                 | CE2-P4  | annee (d'un type ou d'une forme à l'autre)          |
   | noyau                      | CM1-P2  | annee (« nommer le nom noyau »)                     |
   | pronom.objet               | CM1-P4  | annee (complément d'objet → le, la, l', les)        |
   | pronom.coi                 | CM1-P5  | annee (→ lui, leur)                                 |
   | nature                     | CM1-P5  | annee (« distinguer les notions de nature et de fonction ») |
   | circ                       | CM2-P1  | annee (compléments circonstanciels de temps, de lieu ; de cause avec « cause ») |
   | point                      | CE1-P3  | annee (les types de phrases « en lien avec la ponctuation ») |
   | paroles                    | CE2-P2  | annee (« reconnaitre les marques du discours rapporté ») |
   Relier (relu le 25/12/2026) : CE1 « Insérer des connecteurs pour rendre cohérent l'enchainement de plusieurs phrases » ; CM
   « Appliquer les principes de la cohérence textuelle », « les liens logiques ». CM1 « Transformer […] des phrases d'un type à un
   autre, d'une forme à une autre », « Remplacer un groupe nominal objet par un pronom personnel objet ».

   ---------- TYPES DE QUESTIONS ET data ----------
   data.tokens = les GROUPES de la phrase, dans l'ordre : [{ t: 'Le poney', p?: ',', on? }] (pose : joindre() de phrases.js).
   verbe, sujet, complement, deplace (ui 'phrase') : toucher un groupe ; answer = son rang ;
     data = { tokens, cherche } ; cherche : 'verbe' | 'sujet' | 'complement' | 'ou' | 'quand' | 'comment' | 'pourquoi' |
     'objet' | 'cod' | 'coi' | 'circonstanciel' | 'attribut' | 'debut' | 'fin' (le groupe qu'on peut déplacer au début, à la fin).
   fonction (ui 'choix') : un groupe en valeur (on: true) → sa fonction ; 3 choix au CE2 (sujet, verbe, complément) et au CM
     (sujet, complément d'objet, complément circonstanciel), 4 à partir du CM2-P2 (attribut du sujet).
   pronom (ui 'choix') : le sujet en valeur → il, elle, ils, elles.
   ordre (ui 'tuiles') : remettre les groupes dans l'ordre ; data = { tokens, tuiles } ; answer = les groupes, ponctuation
     comprise. La majuscule et le point fixent le début et la fin : un seul ordre possible.
   tous (ui 'geste') : « Touche tous les compléments. » (circonstanciels au CM) ; answer = leurs rangs (« 0,3 ») ;
     data = { tokens, cherche: 'complement' | 'circonstanciel', dit: { rang: 'où' } } (le petit mot écrit sur chaque pierre trouvée).
   type, forme, complexe (ui 'choix') : la phrase entière sur une seule pierre ; data = { tokens, dit: { 0: 'phrase impérative' } }.
   negation (ui 'tuiles') : les morceaux d'une phrase négative à remettre dans l'ordre ; un seul ordre possible.
   direct (ui 'choix') : COD, COI ou complément circonstanciel ; nom (ui 'choix') : les mots en valeur, sortis de leur groupe
     (« du phare », « blanche »), sont épithète, complément du nom ou attribut du sujet ; dit = l'étiquette.
   v2.26, ui 'choix', data.apres = les pierres une fois la réponse trouvée ([{ t, p? }], dit = étiquettes de ces pierres-là) :
   remplace : le complément d'objet en valeur → le, la, l', les, lui, leur ; apres = le pronom devant le verbe.
   lien : la pierre en valeur commence par « … » → le mot qui relie deux idées ; apres = la phrase complète.
   transforme : une phrase → la même, négative, interrogative, impérative ou exclamative.
   nature : deux natures et deux fonctions au choix ; on demande l'une ou l'autre. circ : le lieu, le temps ou la cause.
   noyau (ui 'phrase') : le groupe à deux noms, mot par mot ; toucher celui qui commande.
   point : la phrase sans son point final → point, point d'interrogation, point d'exclamation.
   paroles (ui 'phrase') : un petit texte sans guillemets, toucher les paroles ; quiparle : un texte avec ses guillemets (paroles.js). */

import { EXPLAIN_MAX, capFirst, firstFit, frList, frTypo, slug } from '../../core/util.js';
import { hashSeed } from '../../core/rng.js';
import { PAROLES, QUI_PARLE } from './paroles.js';
import { PHRASES, FONCTIONS, QUESTIONS, TROIS_TEMPS, IL_CHANGE, auTemps, cite, joindre, nu, sansMajuscule, niveau, registre, item, tirer } from './phrases.js';

export const axis = 'fr.constituants';
const ID = nom => axis + ':' + nom;

export const NOTIONS = Object.freeze({
  'fr.constituants:phrase':          { at: 'CE1-P1', fam: 'fr.constituants:phrase', src: 'annee', note: 'les groupes dans l’ordre, la majuscule et le point' },
  'fr.constituants:verbe':           { at: 'CE1-P1', fam: 'fr.constituants:verbe', src: 'annee' },
  'fr.constituants:sujet':           { at: 'CE1-P2', fam: 'fr.constituants:sujet', src: 'annee' },
  'fr.constituants:pronom':          { at: 'CE1-P5', fam: 'fr.constituants:pronom', src: 'annee', note: 'il, elle, ils, elles' },
  'fr.constituants:complement':      { at: 'CE2-P1', fam: 'fr.constituants:complement', src: 'annee', note: 'au programme dès le CE1' },
  'fr.constituants:complement.sens': { at: 'CE2-P3', fam: 'fr.constituants:complement', src: 'caramel', note: 'où, quand, comment, sans nommer le complément' },
  'fr.constituants:sujet.plusieurs': { at: 'CM1-P1', fam: 'fr.constituants:sujet', src: 'annee', note: 'plusieurs noms' },
  'fr.constituants:deplacement':     { at: 'CM1-P2', fam: 'fr.constituants:deplacement', src: 'annee' },
  'fr.constituants:objet':           { at: 'CM1-P3', fam: 'fr.constituants:objet', src: 'annee' },
  'fr.constituants:sujet.inverse':   { at: 'CM2-P1', fam: 'fr.constituants:sujet', src: 'annee', note: 'sujet après le verbe' },
  'fr.constituants:attribut':        { at: 'CM2-P2', fam: 'fr.constituants:attribut', src: 'annee' },
  'fr.constituants:cause':           { at: 'CM2-P3', fam: 'fr.constituants:objet', src: 'annee', note: 'complément qui dit pourquoi' },
  'fr.constituants:type':            { at: 'CE1-P3', fam: 'fr.constituants:type', src: 'annee', note: 'informer, questionner, donner un ordre' },
  'fr.constituants:negation':        { at: 'CE1-P4', fam: 'fr.constituants:negation', src: 'annee', note: 'ne… pas, ne… plus, ne… jamais autour du verbe' },
  'fr.constituants:forme':           { at: 'CE2-P1', fam: 'fr.constituants:type', src: 'annee', note: 'négative, exclamative ; reconnues dès le CP' },
  'fr.constituants:type.nom':        { at: 'CM1-P1', fam: 'fr.constituants:type', src: 'annee', note: 'déclarative, interrogative, impérative' },
  'fr.constituants:negation.compose': { at: 'CM1-P4', fam: 'fr.constituants:negation', src: 'annee', note: 'au passé composé, puis au plus-que-parfait' },
  'fr.constituants:objet.direct':    { at: 'CM1-P5', fam: 'fr.constituants:objet.direct', src: 'annee', note: 'direct ou indirect' },
  'fr.constituants:complexe':        { at: 'CM2-P3', fam: 'fr.constituants:complexe', src: 'annee', note: 'compter les verbes conjugués' },
  'fr.constituants:nom':             { at: 'CM2-P4', fam: 'fr.constituants:nom', src: 'annee', note: 'épithète, complément du nom, attribut' },
  'fr.constituants:lien.temps':      { at: 'CE1-P5', fam: 'fr.constituants:lien', src: 'annee', note: 'd’abord, ensuite, enfin' },
  'fr.constituants:lien':            { at: 'CE2-P3', fam: 'fr.constituants:lien', src: 'annee', note: 'mais, parce que, donc' },
  'fr.constituants:lien.logique':    { at: 'CM1-P2', fam: 'fr.constituants:lien', src: 'annee', note: 'pourtant, c’est pourquoi, en effet, par exemple' },
  'fr.constituants:lien.texte':      { at: 'CM2-P2', fam: 'fr.constituants:lien', src: 'annee', note: 'cependant, par conséquent, de plus' },
  'fr.constituants:transforme':      { at: 'CE2-P4', fam: 'fr.constituants:type', src: 'annee', note: 'transformer une phrase : négation, question, ordre' },
  'fr.constituants:noyau':           { at: 'CM1-P2', fam: 'fr.constituants:noyau', src: 'annee' },
  'fr.constituants:pronom.objet':    { at: 'CM1-P4', fam: 'fr.constituants:pronom.objet', src: 'annee', note: 'le, la, les' },
  'fr.constituants:pronom.coi':      { at: 'CM1-P5', fam: 'fr.constituants:pronom.objet', src: 'annee', note: 'lui, leur' },
  'fr.constituants:nature':          { at: 'CM1-P5', fam: 'fr.constituants:nature', src: 'annee', note: 'groupe nominal, pronom… ou sujet, complément…' },
  'fr.constituants:circ':            { at: 'CM2-P1', fam: 'fr.constituants:objet', src: 'annee', note: 'de temps, de lieu, de cause' },
  'fr.constituants:point':           { at: 'CE1-P3', fam: 'fr.constituants:ponctuation', src: 'annee', note: 'les trois points de fin de phrase' },
  'fr.constituants:paroles':         { at: 'CE2-P2', fam: 'fr.constituants:ponctuation', src: 'annee', note: 'guillemets, qui parle' }
});
export const FAMILIES = Object.freeze({
  'fr.constituants:phrase':      { child: 'à remettre une phrase dans l’ordre', adult: 'Remettre une phrase dans l’ordre', icon: '🚂' },
  'fr.constituants:verbe':       { child: 'à trouver le verbe', adult: 'Trouver le verbe conjugué', icon: '🚂' },
  'fr.constituants:sujet':       { child: 'à trouver le sujet', adult: 'Trouver le sujet (plusieurs noms, sujet inversé)', icon: '🚂' },
  'fr.constituants:pronom':      { child: 'à remplacer le sujet par un pronom', adult: 'Remplacer le sujet par il, elle, ils, elles', icon: '🚂' },
  'fr.constituants:complement':  { child: 'les compléments', adult: 'Trouver les compléments (où, quand, comment)', icon: '🚃' },
  'fr.constituants:deplacement': { child: 'à déplacer un groupe de la phrase', adult: 'Déplacer un groupe de la phrase', icon: '🚃' },
  'fr.constituants:objet':       { child: 'le complément d’objet et le complément circonstanciel', adult: 'Complément d’objet et complément circonstanciel', icon: '🚃' },
  'fr.constituants:attribut':    { child: 'l’attribut du sujet', adult: 'Attribut du sujet', icon: '🚃' },
  'fr.constituants:type':        { child: 'les types et les formes de phrases', adult: 'Types et formes de phrases (question, ordre, négation, exclamation)', icon: '💬' },
  'fr.constituants:negation':    { child: 'à écrire une phrase négative', adult: 'Écrire une phrase négative (ne… pas, ne… jamais)', icon: '💬' },
  'fr.constituants:objet.direct': { child: 'les compléments d’objet direct et indirect', adult: 'Complément d’objet direct ou indirect', icon: '🚃' },
  'fr.constituants:complexe':    { child: 'la phrase simple et la phrase complexe', adult: 'Phrase simple, phrase complexe', icon: '💬' },
  'fr.constituants:nom':         { child: 'l’épithète et le complément du nom', adult: 'Épithète, complément du nom et attribut', icon: '🚃' },
  'fr.constituants:lien':        { child: 'les mots qui relient deux phrases', adult: 'Relier deux phrases (ensuite, parce que, pourtant…)', icon: '🔗' },
  'fr.constituants:noyau':       { child: 'le nom noyau', adult: 'Nom noyau d’un groupe', icon: '🚃' },
  'fr.constituants:pronom.objet': { child: 'à remplacer un complément par un pronom', adult: 'Remplacer un complément par le, la, les, lui, leur', icon: '🚃' },
  'fr.constituants:nature':      { child: 'la nature et la fonction', adult: 'Distinguer la nature et la fonction', icon: '🚃' },
  'fr.constituants:ponctuation': { child: 'les points et les guillemets', adult: 'Point final, guillemets et paroles', icon: '💬' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });
export const KINDS = ['ordre', 'verbe', 'sujet', 'complement', 'tous', 'fonction', 'pronom', 'deplace', 'type', 'forme', 'negation', 'direct', 'complexe', 'nom', 'lien', 'transforme', 'noyau', 'remplace', 'nature', 'circ', 'point', 'paroles', 'quiparle'];
const POIDS = { ordre: 2, verbe: 2, sujet: 3, complement: 3, tous: 3, fonction: 3, pronom: 2, deplace: 2, type: 3, forme: 3, negation: 3, direct: 3, complexe: 3, nom: 3, lien: 3, transforme: 3, noyau: 2, remplace: 3, nature: 3, circ: 3, point: 3, paroles: 2, quiparle: 2 };
const { specs, ajoute, at } = registre(axis, NOTIONS);

/* ---------- lecture d'une phrase ---------- */
const CIRC = 'LTMW', PRONOM = { ms: 'il', fs: 'elle', mp: 'ils', fp: 'elles' };
/* à « qui est-ce qui caresse ? », on répond « moi », jamais « je » */
const REPONSE = { je: 'moi', tu: 'toi', il: 'lui', ils: 'eux' };
const bas = g => sansMajuscule(nu(g.t), g.mots[0].n);                        /* « Le poney » → « le poney » */
const nominal = g => !'so'.includes(g.mots[0].n);
const plusieurs = g => g.mots.some(m => m.n === 'c');
const indirect = g => g.f === 'O' && 'rk'.includes(g.mots[0].n);            /* « à ses élèves », « aux billes » : on peut parfois le déplacer */
const apresVerbe = ph => ph.groupes.findIndex(g => g.f === 'S') > ph.groupes.findIndex(g => g.f === 'V');   /* « Dans le ciel tournent des aigles » */
const preposition = t => (/^(à|de|d’)$/.test(t) ? 'la préposition ' + cite(t) : `${cite(t)}, qui contient ${/^d/.test(t) ? '« de »' : '« à »'}`);   /* « du », « aux » */
const seul = (ph, codes) => { const l = ph.groupes.filter(g => codes.includes(g.f)); return l.length === 1 ? l[0] : null; };
const infinitif = v => { const m = v.mots.at(-1); return (v.mots.length > 1 ? 'se ' : '') + m.inf; };   /* « se lève » → « se lever » */

const CHERCHE = {
  complement:     { touche: 'le complément', hint: 'Trouve d’abord le verbe et son sujet. Quel groupe reste-t-il ?' },
  ou:             { touche: 'le groupe qui dit où', hint: 'Dis le sujet et le verbe, puis demande : « où ? ».' },
  quand:          { touche: 'le groupe qui dit quand', hint: 'Dis le sujet et le verbe, puis demande : « quand ? ».' },
  comment:        { touche: 'le groupe qui dit comment', hint: 'Dis le sujet et le verbe, puis demande : « comment ? ».' },
  pourquoi:       { touche: 'le groupe qui dit pourquoi', hint: 'Dis le sujet et le verbe, puis demande : « pourquoi ? ».' },
  objet:          { touche: 'le complément d’objet', hint: 'Dis le sujet et le verbe, puis demande : « qui ? », « quoi ? », « à qui ? », « à quoi ? » ou « de quoi ? ».' },
  circonstanciel: { touche: 'le complément circonstanciel', hint: 'Quel groupe dit où, quand, comment ou pourquoi ?' },
  attribut:       { touche: 'l’attribut du sujet', hint: 'Cherche le groupe qui dit comment est le sujet, ou ce qu’il est.' },
  cod:            { touche: 'le complément d’objet direct', hint: 'Demande « qui ? » ou « quoi ? » juste après le verbe. Ce groupe n’a pas de préposition devant.' },
  coi:            { touche: 'le complément d’objet indirect', hint: 'Demande « à qui ? », « à quoi ? » ou « de quoi ? » juste après le verbe.' }
};

/* ---------- TYPES ET FORMES : niveau × 10, type, phrase ; « | » pourquoi, quand un mot de la phrase est un piège ----------
   D déclarative · Q interrogative · I impérative · E forme exclamative : son type n'est jamais demandé (selon les maîtres, elle
   est déclarative ou « exclamative »). « * » : ni négative ni exclamative, bonne à demander quand même (« Quel chemin… ? »). */
const TYPES = `
10 D Le poney dort dans son box.
10 D Les canards nagent sur l’étang.
10 D Nous donnons du foin à la jument.
10 D Il y a un nid dans la haie.
10 D Ma sœur range ses bottes.
10 D Le chat n’a pas faim.
10 D Je ne vois pas le bateau.
20 D Tu brosses la crinière du poulain.
20 D La neige tombe depuis ce matin.
20 D Vous avez fermé la barrière.
20 D Nous ne mangeons jamais ces champignons.
20 D La tortue n’avance plus.
10 Q Où dort le hérisson ?
10 Q Est-ce que tu aimes les carottes ?
10 Q* Qui a ouvert la barrière ?
10 Q As-tu fermé la porte de la grange ?
10 Q Combien de poules vois-tu ?
20 Q* Pourquoi le chien aboie-t-il ?
20 Q Quand arrive la vétérinaire ?
20 Q Aimes-tu nourrir les lapins ?
20 Q Pourquoi ne dors-tu pas ?
10 I Ferme la barrière.
10 I Range ton casque.
10 I* Donnez du foin aux chèvres.
10 I Regarde le merle sur la branche.
10 I Brosse la crinière du poney.
20 I* Mets tes bottes avant de sortir.
20 I Caressez doucement le poulain.
20 I Ne cours pas près des chevaux.
20 I N’ouvrez pas la cage du hibou.
10 E Quel beau poulain !
10 E Comme la mer est belle !
20 E Que tu cours vite !
20 E Quelle drôle de tortue !
20 E Comme il fait froid ce matin !
30 D* Tu fermes toujours la barrière.
30 D Vous donnez du foin aux chèvres.
30 D Le berger ne trouve plus son chien.
30 D* Je me demande où dort le hérisson. | Elle finit par un point : elle raconte ce que je me demande, sans poser de question. Elle est déclarative.
30 Q À quelle heure ouvre le marché ?
30 Q N’as-tu pas oublié ton casque ?
30 Q* Quel chemin mène à la cascade ?
30 Q Savez-vous pourquoi les chats ronronnent ?
30 I N’oublie pas ton casque.
30 I* Attendons la fin de la pluie.
30 I Soyez prudents sur le glacier.
30 I Viens caresser la nouvelle ponette.
30 E Que la nuit est noire !
30 E Quelle jolie crinière !
30 E Comme ces montagnes sont hautes !
40 D La monitrice demande aux enfants d’attendre. | Cette phrase raconte l’ordre de la monitrice, elle ne donne pas d’ordre. Elle est déclarative.
40 D* Le fermier sait qui a ouvert la barrière. | Elle finit par un point : malgré le mot « qui », elle ne pose pas de question. Elle est déclarative.
40 D Nous attendons la fin de la pluie.
40 D Le guide explique comment on traverse la rivière. | Elle finit par un point : malgré le mot « comment », elle ne pose pas de question. Elle est déclarative.
40 Q De quelle couleur sera la nouvelle barrière ?
40 Q* Comment les hirondelles retrouvent-elles leur nid ?
40 Q Le facteur est-il déjà passé ?
40 Q Sur quelle île vivent ces manchots ?
40 Q Ne vois-tu rien derrière ces rochers ?
40 I* Demande au guide où commence le sentier. | Malgré le mot « où », elle ne pose pas de question : elle dit de demander quelque chose. Elle est impérative.
40 I Dis-moi qui a ouvert la barrière. | Malgré le mot « qui », elle finit par un point : elle dit de répondre. Elle est impérative.
40 I Ne laissez jamais la grange ouverte.
40 I Allons voir les phoques ce matin.
40 E Que de neige cette année !
40 E Quel courage ont ces pompiers !
`;
const TYPE = {
  D: { fait: 'donne une information', nom: 'déclarative', dit: 'Elle donne une information et finit par un point' },
  Q: { fait: 'pose une question', nom: 'interrogative', dit: 'Elle pose une question et finit par un point d’interrogation' },
  I: { fait: 'donne un ordre', nom: 'impérative', dit: 'Elle donne un ordre ou un conseil' }
};
const AUCUNE = 'ni l’une ni l’autre';
/* le point final : sans « Tu » ni « Vous » (« Tu viens. » pourrait être une question), et une exclamation qui se voit au premier mot */
const SIGNE = {
  D: { nom: 'point', signe: '.', dit: 'Elle raconte quelque chose', si: /^(?!Tu |Vous )/ },
  Q: { nom: 'point d’interrogation', signe: '?', dit: 'Elle pose une question', si: /./ },
  E: { nom: 'point d’exclamation', signe: '!', dit: 'Elle montre une émotion', si: /^(?!Quel courage)/ }
};

/* ---------- FORME NÉGATIVE : niveau × 10, puis les tuiles dans l'ordre (sujet, négation, verbe…) ---------- */
const NEGATIONS = `
10 La tortue|ne|court|pas|vite.
10 Je|n’|aime|pas|la pluie.
10 Le poney|ne|mange|pas|la selle.
10 Les poules|ne|nagent|pas.
10 Nous|ne|jouons|pas|dans la rue.
10 Tu|ne|portes|pas|ton casque.
20 Il|ne|neige|plus|ce matin.
20 Le loup|n’|entre|jamais|dans le village.
20 Vous|ne|fermez|jamais|la barrière.
20 Le bateau|n’|avance|plus.
20 Ma cousine|ne|mange|jamais|de viande.
20 Les marmottes|ne|sortent|pas|en hiver.
30 Le chat|n’a|pas|bu|son lait.
30 Nous|n’avons|jamais|vu|de baleine.
30 Je|n’ai|rien|entendu|cette nuit.
30 Les enfants|ne sont|pas|sortis|sous l’orage.
30 Elle|n’est|pas|tombée|de cheval.
30 Tu|n’as|pas|fini|ton dessin.
30 Vous|n’avez|pas|oublié|vos bottes.
30 Le hérisson|n’a|plus|bougé.
44 Le loup|n’avait|jamais|hurlé|si fort.
44 Nous|n’étions|pas|arrivés|avant la nuit.
44 La neige|n’avait|pas|fondu|au soleil.
44 Les marins|n’avaient|rien|mangé|depuis la veille.
44 Le berger|ne l’a|pas|retrouvé|dans la forêt.
44 Les hirondelles|ne sont|jamais|revenues|si tôt.
44 La jument|ne s’est|pas|couchée|de la nuit.
`;
/* ---------- RELIER DEUX IDÉES (v2.26) : niveau × 10, lien, puis les morceaux ----------
   T trois étapes · m mais, p parce que, d donc : la suite commence par une consonne, « parce que » tient toujours · o pourtant,
   c c'est pourquoi, e en effet, x par exemple · O cependant, C par conséquent, a de plus.
   Une seule réponse possible : ni « donc » qui devinerait la cause (« le chien aboie, donc le facteur arrive »), ni « mais » qui
   irait aussi (« le pont est cassé, mais nous faisons un détour »). « En effet » et « par exemple » : jamais proposés ensemble. */
const LIENS = `
18 T je verse le lait|j’ajoute un œuf|je mélange
18 T elle brosse le poney|elle pose la selle|elle monte
18 T tu ouvres le livre|tu lis l’histoire|tu éteins la lampe
18 T l’œuf bouge|la coquille craque|le poussin sort
18 T on creuse un trou|on pose la graine|on arrose
18 T il met ses bottes|il ouvre la grange|il nourrit les chèvres
18 T la chenille mange|elle file son cocon|elle devient papillon
18 T tu écris la lettre|tu colles le timbre|tu la postes
18 T je plie la feuille|je découpe un rond|je colle les yeux
18 T le renard écoute|il s’approche|il bondit
18 T nous montons la tente|nous mangeons|nous dormons
18 T elle cueille les pommes|elle les épluche|elle les fait cuire
24 m Les canards nagent bien|les poules ne savent pas nager
24 m Ma sœur adore les araignées|mon frère en a très peur
24 m Ce champignon est joli|son poison est dangereux
24 m Le poney a mangé sa pomme|la jument a laissé la sienne
24 m Le soleil brille sur la plage|la montagne est sous la pluie
24 m Mon cousin a fini son dessin|sa sœur n’a rien commencé
24 m La tortue marche lentement|le lièvre court très vite
24 p Ma sœur boit un grand verre d’eau|la soupe était trop salée
24 p Nous applaudissons|le clown est très drôle
24 p Je choisis le ballon bleu|c’est ma couleur préférée
24 p Je porte des gants|la neige est froide
24 p Nous courons vers la maison|l’orage éclate
24 p J’appelle la vétérinaire|le chiot est malade
24 p J’ai rempli le seau|le poney avait très soif
24 p Nous avons fait demi-tour|la route était bloquée
24 d Ma chaussure est trouée|mon pied est mouillé
24 d La lampe est en panne|la chambre est toute noire
24 d Le réveil n’a pas sonné|tu es en retard
24 d La rivière a gelé|les canards ne peuvent plus nager
24 d Le vent souffle très fort|les feuilles s’envolent
24 d Le lait est resté au soleil|son goût est bizarre
24 d Toute la neige a fondu|la rivière déborde
24 d Personne n’a arrosé la plante|ses feuilles sont toutes sèches
32 o Il pleuvait très fort|le match a continué
32 o Le renard est tout près|la poule continue de picorer
32 o Cette valise est minuscule|elle contient dix livres
32 o J’ai bien mangé à midi|j’ai déjà très faim
32 o La vieille horloge a cent ans|elle donne toujours l’heure exacte
32 o Ce chien est énorme|il a peur des souris
32 o Le chemin est long et raide|les randonneurs chantent
32 o Personne n’habite cette maison|une lumière brille à la fenêtre
32 c Le pont était fermé|nous avons fait un détour
32 c Ma cousine est allergique aux poils|elle n’a pas de chat
32 c Le phare est en panne|les bateaux restent au port
32 c Les pneus de son vélo étaient à plat|elle est venue à pied
32 c Le vent a arraché la tente|les campeurs ont dormi dans la voiture
32 c La mer monte très vite ici|la plage est surveillée
32 c La neige bloquait la route|le car est arrivé en retard
32 c Le gardien avait perdu ses clés|la porte est restée fermée
32 e Le poulain tremble|il a peur de l’orage
32 e Je connais bien ce sentier|je l’ai déjà pris dix fois
32 e Il ne faut pas toucher ce champignon|son poison est très dangereux
32 e Les pêcheurs sont contents|leurs filets sont pleins
32 e Le jardinier sourit|ses tomates sont enfin mûres
32 e Cette tour est très vieille|elle date du Moyen Âge
32 e Le chat ne bouge plus|il guette une souris
32 e Nous avançons à petits pas|le sol est couvert de glace
32 x Certains oiseaux ne volent pas|l’autruche reste toujours au sol
32 x Des animaux dorment tout l’hiver|la marmotte ne sort qu’au printemps
32 x On peut voyager sans polluer|le vélo n’a pas besoin d’essence
32 x Beaucoup de fruits poussent sur des arbres|la cerise vient du cerisier
32 x Certaines plantes mangent des insectes|la dionée attrape des mouches
32 x Des animaux changent de couleur|l’hermine devient blanche en hiver
32 x Certains métiers commencent très tôt|le boulanger se lève à trois heures
32 x Des instruments n’ont pas de cordes|on joue de la flûte en soufflant
42 O Le navigateur était épuisé|il refusa d’abandonner la course
42 O Cette plante semblait morte|une petite feuille verte est apparue
42 O Le château paraissait abandonné|une fumée légère sortait du toit
42 O La vieille carte était déchirée|on pouvait encore lire le chemin
42 O Son exposé était très court|il a passionné toute la classe
42 C Le volcan s’est réveillé cette nuit|le village a été évacué
42 C Il n’a pas plu depuis trois mois|l’arrosage des jardins est interdit
42 C Le capitaine ne voyait plus la côte|il sortit sa boussole
42 C La neige bloque la route|le car scolaire ne passera pas
42 C Les œufs sont restés au froid|aucun poussin n’est né
42 a Ce livre est passionnant|ses dessins sont magnifiques
42 a Le vélo est bon pour la santé|il ne pollue pas
42 a Cette cabane est bien cachée|son toit protège de la pluie
42 a Cette tente est très légère|sa couleur me plaît beaucoup
42 a Le gardien connaît chaque animal|il raconte très bien leur histoire
`;
const ETAPES = ['D’abord', 'Ensuite', 'Enfin'];
/* ce qu'on écrit (« C’est pourquoi » ne prend pas de virgule), l'étiquette, l'explication ; les choix : du même niveau */
const LIEN = {
  m: { mot: 'mais', dit: 'opposition', fait: 'oppose deux idées : ici, ce n’est pas pareil des deux côtés' },
  p: { mot: 'parce que', dit: 'cause', fait: 'annonce la cause : la suite répond à la question « pourquoi ? »' },
  d: { mot: 'donc', dit: 'conséquence', fait: 'annonce la conséquence : la suite arrive à cause du début' },
  o: { mot: 'Pourtant', dit: 'opposition', fait: 'annonce une opposition : après la première phrase, on attendait le contraire' },
  c: { mot: 'C’est pourquoi', dit: 'conséquence', fait: 'annonce la conséquence : la première phrase dit la cause' },
  e: { mot: 'En effet', dit: 'explication', fait: 'annonce une explication : la deuxième phrase dit pourquoi' },
  x: { mot: 'Par exemple', dit: 'exemple', fait: 'annonce un exemple : la deuxième phrase donne un cas précis' },
  O: { mot: 'Cependant', dit: 'opposition', fait: 'annonce une opposition, comme « pourtant » : on attendait le contraire' },
  C: { mot: 'Par conséquent', dit: 'conséquence', fait: 'annonce la conséquence, comme « c’est pourquoi »' },
  a: { mot: 'De plus', dit: 'ajout', fait: 'ajoute une idée qui va dans le même sens que la première phrase' }
};
const CHOIX_LIEN = { mpd: ['m', 'p', 'd'], ocex: ['o', 'c'], OCa: ['O', 'C', 'a'] };

/* ---------- TRANSFORMER : niveau × 10, la phrase, puis négative, interrogative, impérative ou exclamative (« * » : jamais demandée) ---------- */
const TRANSFORMATIONS = `
26 Tu fermes la barrière.|Tu ne fermes pas la barrière.|Fermes-tu la barrière ?|Ferme la barrière.
26 Vous brossez le poney.|Vous ne brossez pas le poney.|Brossez-vous le poney ?|Brossez le poney.
26 Tu regardes les étoiles.|Tu ne regardes pas les étoiles.|Regardes-tu les étoiles ?|Regarde les étoiles.
26 Vous cherchez le trésor.|Vous ne cherchez pas le trésor.|Cherchez-vous le trésor ?|Cherchez le trésor.
26 Tu ranges tes bottes.|Tu ne ranges pas tes bottes.|Ranges-tu tes bottes ?|Range tes bottes.
26 Nous rentrons à la ferme.|Nous ne rentrons pas à la ferme.|Rentrons-nous à la ferme ?|Rentrons à la ferme.
26 Vous suivez le sentier.|Vous ne suivez pas le sentier.|Suivez-vous le sentier ?|Suivez le sentier.
26 Tu finis ton dessin.|Tu ne finis pas ton dessin.|Finis-tu ton dessin ?|Finis ton dessin.
26 Vous ouvrez la cage.|Vous n’ouvrez pas la cage.|Ouvrez-vous la cage ?|Ouvrez la cage.
26 Tu attends le facteur.|Tu n’attends pas le facteur.|Attends-tu le facteur ?|Attends le facteur.
26 Nous aidons le berger.|Nous n’aidons pas le berger.|Aidons-nous le berger ?|Aidons le berger.
26 Tu viens avec nous.|Tu ne viens pas avec nous.|Viens-tu avec nous ?|Viens avec nous.
36 Tu as fini ton goûter.|Tu n’as pas fini ton goûter.|As-tu fini ton goûter ?|*Finis ton goûter.
36 Vous avez suivi le guide.|Vous n’avez pas suivi le guide.|Avez-vous suivi le guide ?|*Suivez le guide.
36 Nous avons fermé la grange.|Nous n’avons pas fermé la grange.|Avons-nous fermé la grange ?|*Fermons la grange.
36 Elle a gagné la course.|Elle n’a pas gagné la course.|A-t-elle gagné la course ?|*Gagne la course.
38 Les hirondelles volent haut.|Les hirondelles ne volent pas haut.|Les hirondelles volent-elles haut ?|Comme les hirondelles volent haut !
38 Ce poulain est rapide.|Ce poulain n’est pas rapide.|Ce poulain est-il rapide ?|Comme ce poulain est rapide !
38 La nuit est noire.|La nuit n’est pas noire.|La nuit est-elle noire ?|Que la nuit est noire !
38 Tes bottes sont sales.|Tes bottes ne sont pas sales.|Tes bottes sont-elles sales ?|Comme tes bottes sont sales !
44 La mer était calme.|La mer n’était pas calme.|La mer était-elle calme ?|Comme la mer était calme !
44 Les marins avaient eu froid.|Les marins n’avaient pas eu froid.|Les marins avaient-ils eu froid ?|Comme les marins avaient eu froid !
44 Vous aviez trouvé la grotte.|Vous n’aviez pas trouvé la grotte.|Aviez-vous trouvé la grotte ?|*Trouvez la grotte.
44 Il y a un nid dans la haie.|Il n’y a pas de nid dans la haie.|Y a-t-il un nid dans la haie ?|*Cherche un nid dans la haie.
`;
const lignes = t => t.trim().split('\n').map(l => [l.slice(0, 2) / 10, l.slice(3)]);

/* ---------- toutes les questions possibles ---------- */
for (const ph of PHRASES) {
  const S = seul(ph, 'S'), V = seul(ph, 'V'), A = seul(ph, 'A');
  if (!S || !V) continue;                                                    /* deux propositions : jeu des natures seulement */
  const inverse = apresVerbe(ph) ? [ID('sujet.inverse')] : [];
  const duSujet = [ID('sujet'), ...(plusieurs(S) ? [ID('sujet.plusieurs')] : []), ...inverse];
  const base = { ph, S, V };
  ajoute('verbe', ph.id, [ID('verbe'), ...inverse], ph.A, { ...base, g: V, cherche: 'verbe' });
  ajoute('sujet', ph.id, duSujet, ph.A, { ...base, g: S, cherche: 'sujet' });
  /* au CM, seulement un sujet à plusieurs noms (« le soigneur et la vétérinaire », « les roues du vélo ») : « le chat » → « il » est du CE1 */
  if (nominal(S) && S.gn[0] !== 'x' && !inverse.length && (ph.A < 3 || S.mots.filter(m => 'np'.includes(m.n)).length > 1)) ajoute('pronom', ph.id, [ID('pronom'), ...duSujet], ph.A, { ...base, g: S });

  /* un seul ordre possible : le début et la fin se voient, et au milieu un seul groupe, ou le verbe juste après le sujet */
  if (ph.texte.endsWith('.') && ph.groupes.every(g => nominal(g) || g === S) && !/[’-]$/.test(S.t) && !inverse.length
    && (ph.groupes.length === 3 || (ph.groupes.length === 4 && ph.groupes[0] === S && ph.groupes[1] === V && ph.groupes[2].mots[0].n !== 'b'))) ajoute('ordre', ph.id, [ID('phrase')], ph.A, base);
  const plus = (cherche, codes, notion) => {
    const l = ph.groupes.filter(g => codes.includes(g.f));
    if (l.length > 1 && l.every(nominal)) ajoute('tous', ph.id + ':' + cherche, [ID(notion), ...inverse], ph.A, { ...base, l, cherche });
  };
  if (!A && ph.A < 3) plus('complement', 'OE' + CIRC, 'complement');
  if (!ph.groupes.some(g => g.f === 'E')) plus('circonstanciel', CIRC, 'objet');

  /* compléments : une question seulement quand un seul groupe convient */
  const chercher = (cherche, g, notion) => { if (g && nominal(g)) ajoute('complement', ph.id + ':' + cherche, [ID(notion), ...inverse], ph.A, { ...base, g, cherche }); };
  if (!A) chercher('complement', seul(ph, 'OE' + CIRC), 'complement');
  for (const code of ['LE', 'T', 'M', 'W']) {
    chercher(slug(QUESTIONS[code[0]]), seul(ph, code), code === 'W' ? 'cause' : 'complement.sens');
  }
  chercher('objet', seul(ph, 'O'), 'objet');
  const circ = seul(ph, CIRC), essentiel = ph.groupes.some(g => g.f === 'E');
  if (!essentiel) chercher('circonstanciel', circ, 'objet');
  chercher('attribut', A, 'attribut');

  const cherche = ph.groupes[0] === circ ? 'fin' : 'debut';
  if (circ && !essentiel && !inverse.length && (cherche === 'fin' ? ph.groupes.filter(g => g.f === 'O').length < 2 : !ph.groupes.some(indirect))) {
    ajoute('deplace', ph.id, [ID('deplacement')], ph.A, { ...base, g: circ, cherche });
  }
  ph.groupes.forEach((g, i) => {
    if (g.f === 'O' && !nominal(g)) return;                                  /* pronom complément : pas de question ici */
    const sien = g === S ? duSujet : inverse;
    if (!A && ph.A < 3) ajoute('fonction', ph.id + ':' + i + 'c', [ID('complement'), ...sien], ph.A, { ...base, g, cycle2: true });
    if (g.f !== 'E' && g !== V) ajoute('fonction', ph.id + ':' + i, [ID(g.f === 'A' ? 'attribut' : 'objet'), ...sien], ph.A, { ...base, g });
  });
}

const cle = (x, t) => x + hashSeed(t).toString(36);                           /* même support : même phrase, comme dans phrases.js */
for (const [A, l] of lignes(TYPES)) {
  const [, type, bonne, texte, pourquoi] = /^([DQIE])(\*?) (.+?)(?: \| (.+))?$/.exec(l), nom = type !== 'E' && (A < 3 ? 'type' : 'type.nom');
  const mot = /(?:^|\s)n(?:e |’).*?\b(pas|plus|jamais|rien)\b/i.exec(texte), p = { texte, type, mot: mot && mot[1], pourquoi };
  if (nom) ajoute('type', cle('t', texte), [ID(nom)], A, { ...p, r: type });
  if (SIGNE[type] && SIGNE[type].si.test(texte)) ajoute('point', cle('t', texte), [ID('point')], A, { ...p, r: type });
  if (type === 'E' || mot || bonne) ajoute('forme', cle('t', texte), [ID('forme')], A, { ...p, r: type === 'E' ? 'exclamative' : mot ? 'négative' : AUCUNE });
}
for (const [A, l] of lignes(NEGATIONS)) {
  const t = l.split('|'), compose = !/^(ne|n’)$/.test(t[1]);
  ajoute('negation', cle('n', l), [ID(compose ? 'negation.compose' : 'negation')], A, { tuiles: t, compose, ne: t[1].slice(0, 2), verbe: compose ? t[1].replace(/^(ne |n’)/, '') : t[2],
    mot: t[compose ? 2 : 3].replace('.', ''), participe: compose ? t[3].replace('.', '') : '' });
}
for (const [A, l] of lignes(LIENS)) {
  const [lien, ...parts] = [l[0], ...l.slice(2).split('|')], notion = ID(A < 2 ? 'lien.temps' : A < 3 ? 'lien' : A < 4 ? 'lien.logique' : 'lien.texte');
  if (lien === 'T') ETAPES.forEach((_, k) => ajoute('lien', cle('l', l) + ':' + k, [notion], A, { lien, parts, k, r: ETAPES[k],
    texte: parts.map((p, i) => `${i === k ? '…' : ETAPES[i] + ','} ${p}.`).join(' ') }));
  else ajoute('lien', cle('l', l), [notion], A, { lien, parts, r: lien, texte: `${parts[0]}${A < 3 ? '' : '.'} … ${parts[1]}.` });
}
for (const [A, l] of lignes(TRANSFORMATIONS)) {
  const [texte, ...formes] = l.split('|'), nues = formes.map(t => t.replace('*', ''));
  formes.forEach((t, i) => { if (t[0] !== '*') { const vise = i === 0 ? 'négative' : i === 1 ? 'interrogative' : t.endsWith('!') ? 'exclamative' : 'impérative'; ajoute('transforme', cle('f', texte) + ':' + slug(vise), [ID('transforme')], A, { texte, formes: nues, vise, t, r: vise }); } });
}

for (const [A, l] of lignes(PAROLES.replace(/'/g, '’'))) {
  const [de, ...parts] = l.split('|'), k = parts.findIndex(x => x[0] === '*');
  ajoute('paroles', cle('d', l), [ID('paroles')], A, { de, k, parts: parts.map(x => frTypo(x.replace('*', ''))), texte: parts.join(' ').replace('*', '') });
}
for (const [A, l] of lignes(QUI_PARLE.replace(/'/g, '’'))) { const [r, autre, texte] = l.split('|'); ajoute('quiparle', cle('d', l), [ID('paroles')], A, { qui: r, autre, texte }); }

/* ---------- remplacer un complément d'objet (v2.26) : le, la, l’, les ; lui, leur pour une personne ou un animal ---------- */
const FEMININS = new Set('classe allée eau herbe oreille'.split(' '));      /* après l’, leur, notre : le déterminant ne dit pas le genre */
const DEFINI = /^(le|la|l’|les|cet?|cette|ces|[mts](on|a|es)|leurs?|[nv](otre|os))$/;
const CHOSE = /^(billes|vacances|questions|froid)$/;                         /* « y » jouer, « y » penser : pas « leur » */
function pronomObjet(ph, g, V) {
  const coi = indirect(g), det = (g.mots.find(m => m.n === 'd') || g.mots[0]).t.toLowerCase(), nom = g.mots.find(m => m.n === 'n');
  if (!nom || (coi ? /^d/i.test(g.mots[0].t) || CHOSE.test(nom.t) : g.mots[0].n !== 'd' || !DEFINI.test(det))) return null;
  const pluriel = /^(les|ces|[mts]es|leurs|[nv]os|aux)$/.test(det), f = /^(la|cette|[mts]a)$/.test(det) || FEMININS.has(nom.t), voyelle = /^[aeéèêiîoôu]/.test(V.t);
  return { coi, pluriel, f, voyelle, r: coi ? (pluriel ? 'leur' : 'lui') : pluriel ? 'les' : voyelle ? 'l’' : f ? 'la' : 'le' };
}

/* nature d'un groupe entier ; rien quand elle se discute (« dans le pré », un nom propre seul) */
const natureDe = g => {
  const m = g.mots, seulMot = m.length === 1 && { s: 'pronom', b: 'adverbe', a: 'adjectif' }[m[0].n];
  return seulMot || (m[0].n === 'd' && !/^du$/i.test(m[0].t) && m.some(x => x.n === 'n') && !m.some(x => x.n === 'c') ? 'groupe nominal' : null);
};
const PRECISE = { L: 'le lieu', T: 'le temps', W: 'la cause' };

/* mots d'un groupe sortis de la phrase pour demander leur fonction : épithète, complément du nom, attribut */
function expansions(ph) {
  const l = [];
  for (const g of ph.groupes) {
    if (g.f === 'A') { l.push({ g, de: 0, a: g.mots.length, r: 'attribut du sujet' }); continue; }
    if (g.f === 'V' || g.f === '-') continue;
    const m = g.mots, j = m.findIndex(x => x.n === 'a'), k = m.findIndex((x, i) => 'rk'.includes(x.n) && m.slice(0, i).some(y => y.n === 'n'));
    if (j >= 0) l.push({ g, de: j, a: j + 1, nom: m[j + 1] && m[j + 1].n === 'n' ? m[j + 1] : m.slice(0, j).findLast(x => x.n === 'n'), r: 'épithète' });
    /* « au bord de », « au fond de » : locutions, discutable */
    if (k >= 0 && !m.some(x => x.n === 'c' || /^(bord|fond)$/.test(x.t))) l.push({ g, de: k, a: m.length, nom: m.slice(0, k).findLast(x => x.n === 'n'), r: 'complément du nom' });
  }
  return l;
}
for (const ph of PHRASES) {
  const S = seul(ph, 'S'), V = seul(ph, 'V'), verbes = ph.groupes.filter(g => g.f === 'V'), n = verbes.length;
  const inverse = S && V && apresVerbe(ph) ? [ID('sujet.inverse')] : [];
  /* une phrase simple peut être longue, avoir deux sujets ou un infinitif : c'est là qu'il faut compter les verbes */
  if (n > 1 || (ph.A >= 4 && (ph.mots.some(m => m.n === 'i') || (S && plusieurs(S)) || ph.mots.length > 11))) ajoute('complexe', ph.id, [ID('complexe'), ...inverse], ph.A, { ph, verbes, r: n > 1 ? 'complexe' : 'simple' });
  for (const x of expansions(ph)) ajoute('nom', ph.id + ':' + slug(x.r) + ph.groupes.indexOf(x.g), [ID('nom'), ID('attribut'), ...inverse], ph.A, { ph, ...x });
  if (!S || !V) continue;
  for (const g of ph.groupes) {
    const rang = ph.groupes.indexOf(g), n = g.f !== 'E' && natureDe(g), fonction = FONCTIONS[g.f];
    if (g.f !== 'V' && n) for (const demande of ['nature', 'fonction']) ajoute('nature', ph.id + ':' + rang + demande[0], [ID('nature'), ...(g.f === 'A' ? [ID('attribut')] : []), ...inverse], ph.A, { principale: ID('nature'), ph, g, nature: n, fonction, demande, r: demande === 'nature' ? n : fonction });
    /* « pour ralentir » dit un but, pas une cause */
    if (PRECISE[g.f] && !/^pour$/i.test(g.mots[0].t)) ajoute('circ', ph.id + ':' + rang, [ID('circ'), ...(g.f === 'W' ? [ID('cause')] : []), ...inverse], ph.A, { ph, g, r: PRECISE[g.f] });
    const m = g.mots, k = m.findIndex((x, i) => 'rk'.includes(x.n) && m.slice(0, i).some(y => y.n === 'n'));
    if ('SO'.includes(g.f) && k > 0 && !'rk'.includes(m[0].n) && !m.some(x => x.n === 'c')) ajoute('noyau', ph.id + ':' + rang, [ID('noyau'), ...(g.f === 'O' ? [ID('objet')] : []), ...inverse], ph.A, { principale: ID('noyau'), ph, g, k, nom: m.findIndex(x => x.n === 'n') });
    /* au présent, au futur, au passé simple : « les a cachées » demanderait un accord ; « il le tend » (le cou) ne se dit guère */
    const po = g.f === 'O' && !inverse.length && ph.texte.endsWith('.') && !/ /.test(V.t) && !ph.mots.some(x => x.n === 'o') && !/ cou$/.test(g.t) && pronomObjet(ph, g, V);
    if (po) ajoute('remplace', ph.id + ':' + rang, [ID(po.coi ? 'pronom.coi' : 'pronom.objet')], ph.A, { ph, g, V, ...po });
  }
  if (ph.A < 3) continue;
  /* « du miel » est un COD sans préposition, mais il en a l'air : pas demandé */
  const objets = ph.groupes.filter(g => g.f === 'O' && nominal(g) && !/^du$/i.test(g.mots[0].t)), cod = objets.filter(g => !indirect(g)), coi = objets.filter(indirect);
  for (const g of [...objets, ...(objets.length ? ph.groupes.filter(x => CIRC.includes(x.f)) : [])]) {
    ajoute('direct', ph.id + ':' + ph.groupes.indexOf(g), [ID('objet.direct'), ...inverse], ph.A, { principale: ID('objet.direct'), ph, S, V, g, r: g.f !== 'O' ? 'circ' : indirect(g) ? 'coi' : 'cod' });
  }
  if (cod.length === 1 && coi.length === 1) for (const [cherche, g] of [['cod', cod[0]], ['coi', coi[0]]]) ajoute('complement', ph.id + ':' + cherche, [ID('objet.direct'), ...inverse], ph.A, { ph, S, V, g, cherche });
}

/* ---------- explications (tirées de l'annotation) ---------- */
/* « C'est le poney qui mange une pomme. » : l'encadrement montre le sujet ; pronom complément et suite du verbe compris */
function expliqueSujet({ ph, S, V }) {
  const iV = ph.groupes.indexOf(V), apres = apresVerbe(ph);
  if (!nominal(S)) return apres ? `${cite(bas(S))} est le sujet du verbe ${cite(bas(V))} : dans cette question, il est après le verbe.`
    : `À « qui est-ce qui ? », on répond ${cite(REPONSE[bas(S)] || bas(S))}${REPONSE[bas(S)] ? ', donc ' + cite(bas(S)) : ''}. Ce pronom est le sujet du verbe ${cite(bas(V))}.`;
  const avant = ph.groupes[iV - 1], suite = ph.groupes.slice(iV + 1).find(g => 'OAE'.includes(g.f));
  const verbe = (avant && avant.f === 'O' ? avant.t + ' ' : '') + bas(V) + (suite ? ' ' + suite.t : '');
  return `On peut dire : « ${S.gn[1] === 'p' ? 'Ce sont' : 'C’est'} ${bas(S)} qui ${verbe}. » Le sujet est ${cite(bas(S))}${apres ? ', après le verbe' : ''}.`;
}
const expliqueVerbe = ({ V }) => `Le verbe est ${cite(bas(V))} : c’est le verbe ${cite(infinitif(V))}. ${IL_CHANGE}`;
function expliqueComplement({ ph, V, g }, terme) {
  const t = cite(bas(g));
  if (terme === 'attribut') return `${t} est l’attribut du sujet : avec le verbe ${cite(bas(V))}, il dit comment est le sujet, ou ce qu’il est.`;
  if (terme === 'cod' || terme === 'coi') {
    const de = /^d/i.test(g.mots[0].t), question = `« ${infinitif(V)} ${terme === 'cod' ? 'qui ou quoi' : de ? 'de qui ou de quoi' : 'à qui ou à quoi'} ? »`;
    return terme === 'cod' ? `À la question ${question}, on répond ${t}. Il n’y a pas de préposition devant : c’est le complément d’objet direct, le COD.`
      : `À la question ${question}, on répond ${t}. Il commence par ${preposition(g.mots[0].t)} : c’est le COI.`;
  }
  if (terme === 'objet') return `${t} est ${ph.groupes.filter(x => x.f === 'O').length > 1 ? 'un' : 'le'} complément d’objet : il complète le verbe ${cite(bas(V))}${indirect(g) ? '' : '. On ne peut pas le mettre au début'}.`;
  if (terme === 'circonstanciel') return `${t} est un complément circonstanciel : il dit ${QUESTIONS[g.f]}${apresVerbe(ph) ? '' : ', et on peut le déplacer'}.`;
  if (QUESTIONS[g.f]) return `${t} est un complément : il répond à la question « ${QUESTIONS[g.f]} ? ».`;
  return `${t} est un complément : il complète le verbe ${cite(bas(V))}.`;
}
/* phrase avec son complément circonstanciel passé au début (ou à la fin) */
function deplacee({ ph, g, cherche }) {
  const autres = ph.groupes.filter(x => x !== g);
  const reste = [cherche === 'debut' ? bas(autres[0]) : autres[0].t, ...autres.slice(1).map(x => x.t)].join(' ');
  return cherche === 'debut' ? `${capFirst(g.t)}, ${reste}.` : `${capFirst(reste)} ${bas(g)}.`;
}

/* ---------- indices : une manipulation, jamais la réponse ---------- */
const CHOSES = new Set(('étoiles vent neige montre barque nuage arbres danse marche pêche lune volets pluie pomme mer chêne rues champignons sentier nuits '
  + 'voiles soleil rivière barques framboisiers feuilles bateau phare plante histoire').split(' '));      /* sujets : « qu’est-ce qui ? » */
function indiceSujet({ ph, S, V }) {
  const nom = S.mots.find(m => m.n === 'n'), qui = nom && CHOSES.has(nom.t) ? 'qu’est-ce qui' : 'qui est-ce qui';
  if (apresVerbe(ph)) return `Le sujet n’est pas toujours devant le verbe. Demande « ${qui} ? » avec le verbe ${cite(bas(V))}.`;
  if (REPONSE[bas(S)]) return `Demande « qui est-ce qui ? » avec le verbe ${cite(bas(V))}. On répond ${cite(REPONSE[bas(S)])} : quel mot veut dire ${cite(REPONSE[bas(S)])} ?`;
  /* « qui est-ce qui est ? » ne se dit pas : « qui est-ce qui est timide ? » */
  const suite = ph.groupes.find(g => 'AE'.includes(g.f) || (g.f === 'O' && infinitif(V) === 'avoir')), verbe = bas(V) + (suite ? ' ' + suite.t : '');
  return nominal(S) && S.gn[1] === 's' && V.mots.length === 1 ? `Pose la question : « ${capFirst(qui)} ${verbe} ? »`
    : `Pose la question « ${qui} ? » avec ${suite ? '' : 'le verbe '}${cite(verbe)}.`;
}
const INDICE_FONCTION = {
  S: 'Essaie de dire « c’est » ou « ce sont » devant ce groupe, et « qui » juste après.',
  sujetPronom: 'Demande « qui est-ce qui ? » avec le verbe. Ce mot répond-il ?',
  V: TROIS_TEMPS + ' : ce groupe change-t-il ?',
  O: 'Essaie de mettre ce groupe tout au début de la phrase. Est-ce possible ?',
  indirect: 'Dis le sujet et le verbe, puis demande « à qui ? », « à quoi ? » ou « de quoi ? ». Ce groupe répond-il ?',
  A: 'Regarde le verbe : dit-il une action, ou comment est quelqu’un ou quelque chose ?',
  circ: 'Essaie de déplacer ce groupe, ou de l’enlever. La phrase est-elle encore correcte ?',
  circApresVerbe: 'Ce groupe dit-il où, quand, comment ou pourquoi ?',
  cycle2: 'À quelle question répond ce groupe : qui est-ce qui, quoi, où, quand ou comment ?'
};

/* ---------- construction de l'item ---------- */
const jetons = (ph, on) => ph.groupes.map(g => ({ t: g.t, ...(g.p ? { p: g.p } : {}), ...(g === on ? { on: true } : {}) }));
const toucher = (s, prompt, hint, explain) => item(s, {
  ui: 'phrase', prompt: frTypo(prompt), say: frTypo(prompt + ' ' + s.ph.texte), answer: s.ph.groupes.indexOf(s.g),
  hint: frTypo(hint), explain: frTypo(explain), data: { tokens: jetons(s.ph), cherche: s.cherche }
});
/* une phrase entière sur sa pierre, et ce que dira son étiquette */
const entiere = (texte, dit) => { const [, t, p] = /^(.*?)(\s?[.?!])$/.exec(frTypo(texte)); return { tokens: [{ t, p, on: true }], dit: { 0: dit } }; };
const auChoix = l => l.map(x => ({ label: x, value: x }));
const COD = 'complément d’objet direct (COD)', COI = 'complément d’objet indirect (COI)';
const NB = ['', '1 verbe conjugué : simple', '2 verbes conjugués : complexe', '3 verbes conjugués : complexe'];
const FAIRE = {
  point(s, a, rng) {
    const prompt = 'Quel signe faut-il à la fin de la phrase ?', S = SIGNE[s.type], { t, p } = entiere(s.texte).tokens[0], choix = x => `${x.nom}\u202f${x.signe}`;
    return item(s, {
      ui: 'choix', prompt: frTypo(prompt), say: frTypo(`${prompt} ${t}.`), answer: choix(S), choices: auChoix(rng.shuffle(Object.values(SIGNE)).map(choix)),
      hint: frTypo('Raconte-t-elle quelque chose, pose-t-elle une question, ou montre-t-elle une émotion ?'), explain: frTypo(`${S.dit} : elle finit par un ${S.nom}.`),
      data: { tokens: [{ t, p: ' …', on: true }], apres: [{ t, p }], dit: { 0: S.nom } }
    });
  },
  paroles(s) {
    const { de, parts, k } = s, prompt = `Touche les paroles ${de}.`, morceau = x => { const [, t, p] = /^(.*?)(\s?[.?!:])$/.exec(x); return { t, p }; };
    return item(s, {
      ui: 'phrase', prompt, say: prompt + ' ' + parts.join(' '), answer: k,
      hint: frTypo('Quels mots sortent de sa bouche ? Les autres mots racontent l’histoire.'), explain: frTypo(`On met ses paroles entre guillemets : ${cite(parts[k])}`),
      data: { tokens: parts.map(morceau), apres: parts.map((x, i) => (i === k ? { t: frTypo(cite(x)) } : morceau(x))), dit: { [k]: 'paroles ' + de } }
    });
  },
  quiparle(s, a, rng) {
    const { qui, autre, texte } = s, prompt = 'Qui parle ?';
    return item(s, {
      ui: 'choix', prompt: frTypo(prompt), say: frTypo(prompt + ' ' + texte), answer: qui, choices: auChoix([...rng.shuffle([qui, autre]), 'les deux']),
      hint: frTypo('Les paroles sont entre guillemets. Qui les dit, qui les écoute ?'), explain: frTypo(`C’est ${qui} qui parle : ses paroles sont entre guillemets.`),
      data: { tokens: [{ t: frTypo(texte), on: true }], dit: { 0: qui + ' parle' } }
    });
  },
  type(s, a, rng) {
    const T = TYPE[s.type], nom = s.notions[0] === ID('type.nom'), prompt = nom ? 'Quel est le type de cette phrase ?' : 'Que fait cette phrase ?';
    return item(s, {
      ui: 'choix', prompt: frTypo(prompt), say: frTypo(prompt + ' ' + s.texte), answer: nom ? T.nom : T.fait,
      choices: auChoix(rng.shuffle(Object.values(TYPE)).map(x => (nom ? x.nom : x.fait))),
      hint: frTypo(nom ? 'Informe-t-elle, pose-t-elle une question, ou dit-elle de faire quelque chose ? Son verbe a-t-il un sujet ?'
        : 'Quand on te dit cette phrase, dois-tu répondre, faire quelque chose, ou seulement écouter ?'),
      explain: frTypo(s.pourquoi || (nom && s.type === 'I' ? `${T.dit}, et son verbe n’a pas de sujet écrit : elle est impérative. On dit aussi « injonctive ».` : `${T.dit} : c’est une phrase ${T.nom}.`)),
      data: entiere(s.texte, 'phrase ' + T.nom)
    });
  },
  forme(s, a, rng) {
    const prompt = 'Quelle est la forme de cette phrase ?';
    return item(s, {
      ui: 'choix', prompt: frTypo(prompt), say: frTypo(prompt + ' ' + s.texte), answer: s.r, choices: auChoix([...rng.shuffle(['négative', 'exclamative']), AUCUNE]),
      hint: frTypo('Y a-t-il deux petits mots autour du verbe, comme « ne… pas » ? Regarde aussi le point de la fin.'),
      explain: frTypo(s.r === 'négative' ? `Il y a ${cite(/(^|\s)ne\s/i.test(s.texte) ? 'ne' : 'n’')} et ${cite(s.mot)} : c’est la forme négative.`
        : s.r === 'exclamative' ? 'Elle montre une émotion et finit par un point d’exclamation : c’est la forme exclamative.'
        : 'Il n’y a ni négation, comme « ne… pas », ni point d’exclamation.'),
      data: entiere(s.texte, s.r === AUCUNE ? 'pas de négation' : 'forme ' + s.r)
    });
  },
  negation(s, a, rng) {
    const { tuiles: answer, compose, ne, mot, verbe, participe } = s, prompt = 'Remets dans l’ordre cette phrase négative.';
    let tuiles;
    do { tuiles = rng.shuffle(answer); } while (tuiles.join() === answer.join());
    return item(s, {
      ui: 'tuiles', prompt, say: prompt, answer,
      hint: frTypo(compose ? `Le verbe est en deux morceaux, l’auxiliaire et le participe passé. ${cite(mot)} se place entre les deux.`
        : `${cite(ne)} se place juste devant le verbe, et ${cite(mot)} juste après.`),
      explain: frTypo(compose ? `${cite(ne)} et ${cite(mot)} entourent ${cite(verbe)}. Le participe passé ${cite(participe)} vient juste après.`
        : `${cite(ne)} et ${cite(mot)} entourent le verbe ${cite(verbe)} : c’est la forme négative.`),
      data: { tokens: answer.map(t => ({ t })), tuiles }
    });
  },
  direct(s, a, rng) {
    const { ph, g, r } = s, prompt = 'Quelle est la fonction de ce groupe ?', bonne = { cod: COD, coi: COI, circ: FONCTIONS.L }[r];
    return item(s, {
      ui: 'choix', prompt: frTypo(prompt), say: frTypo(`Quelle est la fonction du groupe ${cite(bas(g))} ? ${ph.texte}`), answer: bonne, choices: auChoix(rng.shuffle([COD, COI, FONCTIONS.L])),
      hint: frTypo('Après le verbe, demandes-tu « quoi ? », « à qui ? », « de quoi ? », ou bien où, quand, comment, pourquoi ?'),
      explain: frTypo(expliqueComplement(s, r === 'circ' ? 'circonstanciel' : r)),
      data: { tokens: jetons(ph, g), dit: { [ph.groupes.indexOf(g)]: r === 'circ' ? bonne : r.toUpperCase() } }
    });
  },
  complexe(s) {
    const { ph, verbes } = s, n = verbes.length, inf = ph.mots.find(m => m.n === 'i'), prompt = 'Cette phrase est-elle simple ou complexe ?';
    return item(s, {
      ui: 'choix', prompt: frTypo(prompt), say: frTypo(prompt + ' ' + ph.texte), answer: NB[n], choices: auChoix(NB.slice(1)),
      hint: frTypo('Compte les verbes conjugués : ceux qui changent si on dit « hier », « maintenant » ou « demain ».'),
      explain: frTypo(n > 1 ? `Les verbes conjugués sont ${frList(verbes.map(v => cite(bas(v))))} : il y en a ${n === 2 ? 'deux' : 'trois'}, c’est une phrase complexe.`
        : `Il y a un seul verbe conjugué, ${cite(bas(verbes[0]))} : c’est une phrase simple.${inf ? ` ${cite(inf.t)} est à l’infinitif.` : ''}`),
      data: entiere(ph.texte, n > 1 ? 'phrase complexe' : 'phrase simple')
    });
  },
  nom(s, a, rng) {
    const { ph, g, de, a: fin, nom, r } = s, V = ph.groupes.slice(0, ph.groupes.indexOf(g)).findLast(x => x.f === 'V');   /* le verbe de sa proposition */
    const bout = (i, j, on) => (j > i ? [{ t: joindre(g.mots.slice(i, j).map(m => ({ t: m.t }))), ...(on ? { on } : {}) }] : []);
    const tokens = ph.groupes.flatMap(x => { const l = x === g ? [...bout(0, de), ...bout(de, fin, true), ...bout(fin, g.mots.length)] : [{ t: x.t }]; if (x.p) l.at(-1).p = x.p; return l; });
    const i = tokens.findIndex(x => x.on), mots = cite(i ? tokens[i].t : sansMajuscule(tokens[i].t)), un = fin - de === 1;
    const prompt = `Quelle est la fonction de ${un ? 'ce mot' : 'ces mots'} ?`;
    return item(s, {
      ui: 'choix', prompt: frTypo(prompt), say: frTypo(`Quelle est la fonction de ${mots} ? ${ph.texte}`), answer: r, choices: auChoix(rng.shuffle(['épithète', 'complément du nom', FONCTIONS.A])),
      hint: frTypo(`${un ? 'Est-il relié' : 'Sont-ils reliés'} au sujet par un verbe comme « être » ? Sinon, ${un ? 'va-t-il avec un nom, juste à côté' : 'commencent-ils par « de », « du » ou « des »'} ?`),
      explain: frTypo(r === 'épithète' ? `${mots} est un adjectif collé au nom ${cite(nom.t)}, dans le même groupe : c’est une épithète.`
        : r === FONCTIONS.A ? `${mots} est relié au sujet par le verbe ${cite(bas(V))} : c’est l’attribut du sujet.`
        : `${mots} complète le nom ${cite(nom.t)}, avec ${preposition(g.mots[de].t)} : c’est un complément du nom.`),
      data: { tokens, dit: { [i]: r } }
    });
  },
  lien(s, a, rng) {
    const { lien, parts, k } = s;
    if (lien === 'T') {
      const etape = i => `${ETAPES[i]}, ${parts[i]}`, prompt = 'Quel mot manque dans cette histoire ?';
      return item(s, {
        ui: 'choix', prompt: frTypo(prompt), say: frTypo(`${prompt} ${parts.map((p, i) => (i === k ? capFirst(p) : etape(i)) + '.').join(' ')}`), answer: ETAPES[k], choices: auChoix(rng.shuffle(ETAPES)),
        hint: frTypo('Regarde les deux autres étapes : te manque-t-il le début, le milieu ou la fin ?'),
        explain: frTypo(`${cite(ETAPES[k])} annonce ${['la première étape', 'l’étape suivante', 'la dernière étape'][k]}. On raconte dans l’ordre : d’abord, ensuite, enfin.`),
        data: { tokens: parts.map((p, i) => (i === k ? { t: '… ' + p, p: '.', on: true } : { t: etape(i), p: '.' })),
          apres: parts.map((_, i) => ({ t: etape(i), p: '.' })), dit: { [k]: ['début', 'suite', 'fin'][k] } }
      });
    }
    const { mot, dit, fait } = LIEN[lien], [groupe, l] = Object.entries(CHOIX_LIEN).find(([x]) => x.includes(lien)), petits = s.L < 3;
    const lesquels = groupe === 'ocex' ? [...l, 'ex'.includes(lien) ? lien : rng.pick(['e', 'x'])] : l, prompt = petits ? 'Quel mot relie le mieux ces deux idées ?' : 'Comment relier ces deux phrases ?';
    return item(s, {
      ui: 'choix', prompt: frTypo(prompt), say: frTypo(`${prompt} ${parts[0]}. ${capFirst(parts[1])}.`), answer: mot, choices: auChoix(rng.shuffle(lesquels).map(x => LIEN[x].mot)),
      hint: frTypo(petits ? 'La suite dit-elle pourquoi, ce qui arrive ensuite, ou une idée différente ?'
        : groupe === 'OCa' ? 'La deuxième phrase dit-elle la conséquence, une autre qualité, ou le contraire de ce qu’on attend ?'
        : 'La deuxième phrase dit-elle pourquoi, ce qui arrive ensuite, un exemple, ou une surprise ?'),
      explain: frTypo(`${cite(capFirst(mot))} ${fait}.`),
      data: { tokens: [{ t: parts[0] + (petits ? '' : '.') }, { t: '… ' + parts[1], p: '.', on: true }],
        apres: [{ t: parts[0] + (petits ? (lien === 'p' ? '' : ',') : '.') }, { t: `${mot}${petits || lien === 'c' ? '' : ','} ${parts[1]}`, p: '.' }], dit: { 1: dit } }
    });
  },
  transforme(s, a, rng) {
    const { texte, formes, vise, t } = s, cm = s.L >= 3;
    const prompt = /négative|exclamative/.test(vise) ? `Mets cette phrase à la forme ${vise}.` : cm ? `Transforme cette phrase en phrase ${vise}.`
      : vise === 'interrogative' ? 'Transforme cette phrase en question.' : 'Transforme cette phrase pour donner un ordre.';
    const [, ne, verbe] = /\s(ne|n’)\s?([\p{L}]+)/u.exec(formes[0]) || [], [, reprise] = /-(?:t-)?(tu|vous|nous|ils?|elles?)\b/.exec(formes[1]) || [], sujet = new RegExp('^' + reprise + ' ', 'i').test(texte);
    const ordre = formes[2].split(' ')[0], avant = texte.split(' ')[1], aux = /^(as?|av\p{L}+)$/u.test(verbe) && !texte.startsWith('Il y a');      /* « As-tu fini ? » : après l'auxiliaire */
    return item(s, {
      ui: 'choix', prompt: frTypo(prompt), say: frTypo(prompt + ' ' + texte), answer: frTypo(t), choices: auChoix(rng.shuffle(formes).map(x => frTypo(x))),
      hint: frTypo({ négative: 'Cherche les deux petits mots qui entourent le verbe.', interrogative: 'Regarde le point de la fin, et la place du sujet.',
        impérative: 'Pour donner un ordre, on n’écrit pas le sujet du verbe.', exclamative: 'Cherche celle qui montre une émotion : regarde aussi le point de la fin.' }[vise]),
      explain: frTypo(vise === 'négative' ? `${cite(capFirst(ne))} et « pas » entourent ${aux ? 'l’auxiliaire ' : ''}${cite(verbe)} : c’est la forme négative.${/pas de /.test(formes[0]) ? ' « Un » devient « de ».' : ''}`
        : vise === 'interrogative' ? `${sujet ? `Le sujet ${cite(reprise)} passe après ${aux ? 'l’auxiliaire' : 'le verbe'}` : `Le pronom ${cite(reprise)} reprend le sujet après ${aux ? 'l’auxiliaire' : 'le verbe'}`}, avec un trait d’union, et la phrase finit par un point d’interrogation.`
        : vise === 'impérative' ? `Le verbe n’a plus de sujet écrit : la phrase donne un ordre.${capFirst(avant) === ordre + 's' ? ` ${cite(ordre)} perd aussi son -s.` : ''}`
        : `Elle commence par ${cite(formes[2].split(' ')[0])} et finit par un point d’exclamation : c’est la forme exclamative.`),
      data: { ...entiere(texte, 'phrase ' + vise), apres: entiere(t).tokens.map(({ on, ...x }) => x) }
    });
  },
  noyau(s) {
    const { ph, g, k, nom } = s, i = ph.groupes.indexOf(g), mot = g.mots[nom].t, detail = joindre(g.mots.slice(k).map(m => ({ t: m.t })));
    const court = { t: joindre(g.mots.slice(0, k).map(m => ({ t: m.t }))), ...(g.p ? { p: g.p } : {}) }, phrase = joindre(ph.groupes.map(x => (x === g ? court : { t: x.t, p: x.p })));
    const prompt = `Touche le nom noyau du ${g.f === 'S' ? 'groupe sujet' : 'complément d’objet'}.`;
    return item(s, {
      ui: 'phrase', prompt: frTypo(prompt), say: frTypo(prompt + ' ' + ph.texte), answer: i + nom,
      hint: frTypo('Le nom noyau commande le groupe. Enlève les mots qui donnent seulement un détail : quel nom reste ?'),
      explain: firstFit(EXPLAIN_MAX, frTypo(`Le nom noyau est ${cite(mot)} : sans ${cite(detail)}, on dit encore ${cite(phrase)}`), frTypo(`Le nom noyau est ${cite(mot)} : ${cite(detail)} donne seulement un détail.`)),
      data: { tokens: ph.groupes.flatMap(x => (x === g ? x.mots.map(m => ({ t: m.t, ...(m.p ? { p: m.p } : {}) })) : [{ t: x.t, ...(x.p ? { p: x.p } : {}) }])), cherche: 'noyau' }
    });
  },
  remplace(s, a, rng) {
    const { ph, g, V, coi, pluriel, f, voyelle, r } = s, reste = ph.groupes.filter(x => x !== g), j = reste.indexOf(V);
    const apres = [...reste.slice(0, j), { t: r }, ...reste.slice(j)].map((x, i, l) => ({ t: x.t, ...(i === l.length - 1 ? { p: '.' } : x.p ? { p: x.p } : {}) }));
    const phrase = `On dit : ${cite(joindre(apres))}`, groupe = cite(bas(g));
    /* devant une voyelle, « le » et « la » ne se disent pas : jamais proposés */
    const autres = voyelle ? ['l’', 'les', 'lui', 'leur'] : ['le', 'la', 'les', 'lui', 'leur'];
    return item(s, {
      ui: 'choix', prompt: frTypo('Par quel pronom remplacer ces mots ?'), say: frTypo(`Par quel pronom remplacer ${groupe} ? ${ph.texte}`), answer: r,
      choices: auChoix(rng.shuffle([r, ...rng.shuffle(autres.filter(x => x !== r)).slice(0, 3)])),
      hint: frTypo(`${coi ? 'Un seul ou plusieurs ?' : 'Masculin ou féminin ? Un seul ou plusieurs ?'} Dis la phrase avec le pronom juste devant ${cite(V.t)}.`),
      explain: firstFit(EXPLAIN_MAX, frTypo(`${phrase} ${groupe} est au ${coi || pluriel ? '' : f ? 'féminin ' : 'masculin '}${pluriel ? 'pluriel' : 'singulier'}${r === 'leur' ? ' : devant un verbe, « leur » ne prend jamais de -s'
        : r === 'lui' ? ' : « lui » sert au masculin et au féminin' : r === 'l’' ? ` : devant une voyelle, ${cite(f ? 'la' : 'le')} devient « l’ »` : ', et le pronom passe devant le verbe'}.`), frTypo(`${phrase} Le pronom passe devant le verbe.`)),
      data: { tokens: jetons(ph, g), apres, dit: { [j]: 'pronom' } }
    });
  },
  nature(s, a, rng, locked) {
    const { ph, g, nature, fonction, demande, r } = s, un = g.mots.length === 1, mots = cite(bas(g)), attribut = at(ID('attribut')) <= a + 1e-9 && !locked.has(ID('attribut'));
    const autre = (l, x) => rng.pick(l.filter(y => y !== x)), prompt = `Quelle est la ${demande} de ce ${un ? 'mot' : 'groupe'} ?`;
    const choix = [nature, fonction, autre(['groupe nominal', 'pronom', 'adverbe', 'adjectif'], nature), autre([FONCTIONS.S, FONCTIONS.O, FONCTIONS.L, ...(attribut ? [FONCTIONS.A] : [])], fonction)];
    const est = nature === 'groupe nominal' ? `${mots} est un groupe nominal, avec un nom et son déterminant` : `${mots} est un ${nature}`;
    return item(s, {
      ui: 'choix', prompt: frTypo(prompt), say: frTypo(`Quelle est la ${demande} de ${mots} ? ${ph.texte}`), answer: r, choices: auChoix(rng.shuffle(choix)),
      hint: frTypo('La nature dit ce que sont les mots, même sans la phrase. La fonction dit leur rôle dans la phrase.'),
      explain: frTypo(demande === 'nature' ? `${est} : c’est sa nature. Dans la phrase, sa fonction est ${cite(fonction)}.` : `Dans la phrase, ${mots} est ${{ S: 'le ', A: 'l’' }[g.f] || 'un '}${fonction} : c’est sa fonction. Sa nature est ${cite(nature)}.`),
      data: { tokens: jetons(ph, g), dit: { [ph.groupes.indexOf(g)]: r } }
    });
  },
  circ(s, a, rng) {
    const { ph, g, r } = s, prompt = 'Que précise ce complément circonstanciel ?', de = { 'le lieu': 'de lieu', 'le temps': 'de temps', 'la cause': 'de cause' }[r];
    return item(s, {
      ui: 'choix', prompt: frTypo(prompt), say: frTypo(`Que précise ${cite(bas(g))} ? ${ph.texte}`), answer: r, choices: auChoix(rng.shuffle(Object.values(PRECISE))),
      hint: frTypo('À quelle question répond-il : « où ? », « quand ? » ou « pourquoi ? » ?'),
      explain: frTypo(`${cite(bas(g))} répond à la question « ${QUESTIONS[g.f]} ? » : c’est un complément circonstanciel ${de}.`),
      data: { tokens: jetons(ph, g), dit: { [ph.groupes.indexOf(g)]: 'complément ' + de } }
    });
  },
  verbe: s => toucher(s, s.ph.A < 3 ? 'Touche le verbe.' : 'Touche le verbe conjugué.', auTemps(s.ph, 'groupe'), expliqueVerbe(s)),
  sujet: s => toucher(s, s.ph.A >= 3 ? 'Touche le sujet.' : s.ph.A >= 2 || /^(avoir|être)$/.test(infinitif(s.V)) || s.S.mots.some(m => CHOSES.has(m.t)) ? `Touche le sujet du verbe ${cite(s.V.t)}.`
    : 'Qui fait l’action ? Touche le sujet.', indiceSujet(s), expliqueSujet(s)),
  complement: s => toucher(s, `Touche ${CHERCHE[s.cherche].touche}.`, CHERCHE[s.cherche].hint, expliqueComplement(s, s.cherche)),
  ordre(s, a, rng) {
    const { ph } = s, answer = ph.groupes.map(g => g.t + (g.p || '')), prompt = frTypo('Remets la phrase dans l’ordre.');
    let tuiles;
    do { tuiles = rng.shuffle(answer); } while (tuiles.join() === answer.join());
    return item(s, { ui: 'tuiles', prompt, say: prompt, answer, hint: frTypo('La phrase commence par une majuscule. Elle finit par un point.'),
      explain: firstFit(EXPLAIN_MAX, `La majuscule montre le début : ${cite(answer[0])}. ${ph.groupes[1] === s.V ? `Ensuite vient le verbe, ${cite(answer[1])}${answer[3] ? `, puis ${cite(answer[2])}` : ''}.` : `Ensuite vient ${cite(answer[1])}.`} Le point montre la fin : ${cite(answer.at(-1))}`,
        `La majuscule montre le début, le point montre la fin : ${cite(ph.texte)}`), data: { tokens: jetons(ph), tuiles } });
  },
  tous(s) {
    const { ph, l, cherche } = s, circ = cherche === 'circonstanciel', prompt = `Touche tous les compléments${circ ? ' circonstanciels' : ''}.`, rang = g => ph.groupes.indexOf(g);
    return item(s, { ui: 'geste', prompt, say: prompt + ' ' + ph.texte, answer: l.map(rang).join(),
      hint: frTypo(`Il y en a ${l.length}. ${circ ? 'Quels groupes disent où, quand, comment ou pourquoi ?' : 'Trouve d’abord le verbe et son sujet : que reste-t-il ?'}`),
      explain: frTypo(circ ? `${capFirst(frList(l.map(g => `${cite(bas(g))} dit ${QUESTIONS[g.f]}`)))}.` : `Les compléments sont ${frList(l.map(g => cite(bas(g))))}. Ils complètent « ${bas(s.S)} ${bas(s.V)} ».`),
      data: { tokens: jetons(ph), cherche, dit: Object.fromEntries(l.map(g => [rang(g), QUESTIONS[g.f] || 'quoi'])) } });
  },
  deplace: s => toucher(s, `Quel groupe peut passer ${s.cherche === 'fin' ? 'à la fin' : 'au début'} de la phrase ?`,
    `Mets un autre groupe en ${s.cherche === 'fin' ? 'dernier' : 'premier'}. La phrase est-elle encore correcte ?`,
    `On peut dire : « ${deplacee(s)} » C’est le seul groupe qui peut aller ${s.cherche === 'fin' ? 'à la fin' : 'au début'}.`),

  fonction(s, a, rng, locked) {
    const { ph, g, cycle2 } = s, circ = CIRC.includes(g.f);
    const bonne = cycle2 && !'SV'.includes(g.f) ? 'complément' : FONCTIONS[g.f];
    let noms = ['sujet', 'verbe', 'complément'];
    if (!cycle2) {
      /* attribut du sujet : proposé dès qu'il est appris. « Verbe » est une nature, pas une fonction : jamais proposé ici (v2.19) */
      const attribut = at(ID('attribut')) <= a + 1e-9 && !locked.has(ID('attribut'));
      noms = [FONCTIONS.S, FONCTIONS.O, FONCTIONS.L, ...(attribut ? [FONCTIONS.A] : [])];
    }
    const explain = g.f === 'S' ? expliqueSujet(s) : g.f === 'V' ? expliqueVerbe(s)
      : expliqueComplement(s, cycle2 ? 'complement' : circ ? 'circonstanciel' : g.f === 'O' ? 'objet' : 'attribut');
    return item(s, {
      ui: 'choix', A: noms.includes(FONCTIONS.A) ? Math.max(s.L, at(ID('attribut'))) : s.L,
      prompt: frTypo(cycle2 ? 'Est-ce le sujet, le verbe ou un complément ?' : 'Quelle est la fonction de ce groupe ?'),
      say: frTypo(cycle2 ? `${ph.texte} ${capFirst(cite(bas(g)))} : est-ce le sujet, le verbe ou un complément ?` : `Quelle est la fonction du groupe ${cite(bas(g))} ? ${ph.texte}`),
      answer: bonne, choices: rng.shuffle(noms).map(x => ({ label: x, value: x })),
      hint: frTypo(g.f === 'S' && REPONSE[bas(g)] ? `Demande « qui est-ce qui ? » avec le verbe. On répond ${cite(REPONSE[bas(g)])} : ce mot veut-il dire ${cite(REPONSE[bas(g)])} ?`
        : INDICE_FONCTION[cycle2 && !'SV'.includes(g.f) ? 'cycle2' : circ ? (apresVerbe(ph) ? 'circApresVerbe' : 'circ')
        : g.f === 'S' && !nominal(g) ? 'sujetPronom' : indirect(g) ? 'indirect' : g.f]), explain: frTypo(explain),
      data: { tokens: jetons(ph, g) }
    });
  },
  pronom(s, a, rng) {
    const { ph, S } = s, bon = PRONOM[S.gn], multi = plusieurs(S), [principal, autre] = S.mots.filter(m => 'np'.includes(m.n));
    const genre = S.gn[0] === 'f' ? 'féminin' : 'masculin', nombre = S.gn[1] === 'p' ? 'pluriel' : 'singulier';
    return item(s, {
      ui: 'choix', prompt: frTypo('Par quel pronom remplacer ces mots ?'),
      say: frTypo(`Par quel pronom remplacer ${cite(bas(S))} ? ${ph.texte}`),
      answer: bon, choices: rng.shuffle(Object.values(PRONOM)).map(x => ({ label: x, value: x })),
      hint: frTypo(multi ? 'Combien y a-t-il de noms ? Y a-t-il au moins un nom masculin ?' : autre ? 'Il y a deux noms. Lequel est le principal ? Dis « un » ou « une » devant lui, puis : un seul ou plusieurs ?'
        : 'Dis « un » ou « une » devant le nom. Parle-t-on d’un seul ou de plusieurs ?'),
      explain: frTypo(multi ? `Il y a plusieurs noms, ${S.gn[0] === 'f' ? 'tous féminins' : 'dont au moins un masculin'} : on dit ${cite(bon)}.`
        : autre ? `Le nom principal est ${cite(principal.t)}, pas ${cite(autre.t)}. Il est ${genre} ${nombre} : on dit ${cite(bon)}.`
        : `${cite(bas(S))} est au ${genre} ${nombre} : on dit ${cite(bon)}.`),
      data: { tokens: jetons(ph, S) }
    });
  }
};

/* pour les tests : toutes les questions du jeu, l'item d'une question au niveau A, les phrases hors de la banque */
export const _specs = specs;
export const _item = (s, A, rng, locked = new Set()) => FAIRE[s.kind](s, Math.max(niveau(A), s.L), rng, locked);
export function gen(A, rng, opts = {}) {
  return _item(tirer(specs, A, rng, opts, POIDS), A, rng, new Set((opts && opts.locked) || []));
}
