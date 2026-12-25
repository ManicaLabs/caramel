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
     (« du phare », « blanche »), sont épithète, complément du nom ou attribut du sujet ; dit = l'étiquette. */

import { EXPLAIN_MAX, capFirst, firstFit, frList, frTypo, slug } from '../../core/util.js';
import { hashSeed } from '../../core/rng.js';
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
  'fr.constituants:nom':             { at: 'CM2-P4', fam: 'fr.constituants:nom', src: 'annee', note: 'épithète, complément du nom, attribut' }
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
  'fr.constituants:nom':         { child: 'l’épithète et le complément du nom', adult: 'Épithète, complément du nom et attribut', icon: '🚃' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });
export const KINDS = ['ordre', 'verbe', 'sujet', 'complement', 'tous', 'fonction', 'pronom', 'deplace', 'type', 'forme', 'negation', 'direct', 'complexe', 'nom'];
const POIDS = { ordre: 2, verbe: 2, sujet: 3, complement: 3, tous: 3, fonction: 3, pronom: 2, deplace: 2, type: 3, forme: 3, negation: 3, direct: 3, complexe: 3, nom: 3 };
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
  if (type === 'E' || mot || bonne) ajoute('forme', cle('t', texte), [ID('forme')], A, { ...p, r: type === 'E' ? 'exclamative' : mot ? 'négative' : AUCUNE });
}
for (const [A, l] of lignes(NEGATIONS)) {
  const t = l.split('|'), compose = !/^(ne|n’)$/.test(t[1]);
  ajoute('negation', cle('n', l), [ID(compose ? 'negation.compose' : 'negation')], A, { tuiles: t, compose, ne: t[1].slice(0, 2), verbe: compose ? t[1].replace(/^(ne |n’)/, '') : t[2],
    mot: t[compose ? 2 : 3].replace('.', ''), participe: compose ? t[3].replace('.', '') : '' });
}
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
  if (!S || !V || ph.A < 3) continue;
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
