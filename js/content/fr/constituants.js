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

   ---------- TYPES DE QUESTIONS ET data ----------
   data.tokens = les GROUPES de la phrase, dans l'ordre : [{ t: 'Le poney', p?: ',', on? }] (pose : joindre() de phrases.js).
   verbe, sujet, complement, deplace (ui 'phrase') : toucher un groupe ; answer = son rang ;
     data = { tokens, cherche } ; cherche : 'verbe' | 'sujet' | 'complement' | 'ou' | 'quand' | 'comment' | 'pourquoi' |
     'objet' | 'circonstanciel' | 'attribut' | 'debut' | 'fin' (le groupe qu'on peut déplacer au début, à la fin).
   fonction (ui 'choix') : un groupe en valeur (on: true) → sa fonction ; 3 choix au CE2 (sujet, verbe, complément) et au CM
     (sujet, complément d'objet, complément circonstanciel), 4 à partir du CM2-P2 (attribut du sujet).
   pronom (ui 'choix') : le sujet en valeur → il, elle, ils, elles.
   ordre (ui 'tuiles') : remettre les groupes dans l'ordre ; data = { tokens, tuiles } ; answer = les groupes, ponctuation
     comprise. La majuscule et le point fixent le début et la fin : un seul ordre possible.
   tous (ui 'geste') : « Touche tous les compléments. » (circonstanciels au CM) ; answer = leurs rangs (« 0,3 ») ;
     data = { tokens, cherche: 'complement' | 'circonstanciel', dit: { rang: 'où' } } (le petit mot écrit sur chaque pierre trouvée). */

import { EXPLAIN_MAX, capFirst, firstFit, frList, frTypo, slug } from '../../core/util.js';
import { PHRASES, FONCTIONS, QUESTIONS, TROIS_TEMPS, IL_CHANGE, auTemps, cite, nu, sansMajuscule, niveau, registre, item, tirer } from './phrases.js';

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
  'fr.constituants:cause':           { at: 'CM2-P3', fam: 'fr.constituants:objet', src: 'annee', note: 'complément qui dit pourquoi' }
});
export const FAMILIES = Object.freeze({
  'fr.constituants:phrase':      { child: 'à remettre une phrase dans l’ordre', adult: 'Remettre une phrase dans l’ordre', icon: '🚂' },
  'fr.constituants:verbe':       { child: 'à trouver le verbe', adult: 'Trouver le verbe conjugué', icon: '🚂' },
  'fr.constituants:sujet':       { child: 'à trouver le sujet', adult: 'Trouver le sujet (plusieurs noms, sujet inversé)', icon: '🚂' },
  'fr.constituants:pronom':      { child: 'à remplacer le sujet par un pronom', adult: 'Remplacer le sujet par il, elle, ils, elles', icon: '🚂' },
  'fr.constituants:complement':  { child: 'les compléments', adult: 'Trouver les compléments (où, quand, comment)', icon: '🚃' },
  'fr.constituants:deplacement': { child: 'à déplacer un groupe de la phrase', adult: 'Déplacer un groupe de la phrase', icon: '🚃' },
  'fr.constituants:objet':       { child: 'le complément d’objet et le complément circonstanciel', adult: 'Complément d’objet et complément circonstanciel', icon: '🚃' },
  'fr.constituants:attribut':    { child: 'l’attribut du sujet', adult: 'Attribut du sujet', icon: '🚃' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });
export const KINDS = ['ordre', 'verbe', 'sujet', 'complement', 'tous', 'fonction', 'pronom', 'deplace'];
const POIDS = { ordre: 2, verbe: 2, sujet: 3, complement: 3, tous: 3, fonction: 3, pronom: 2, deplace: 2 };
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
const seul = (ph, codes) => { const l = ph.groupes.filter(g => codes.includes(g.f)); return l.length === 1 ? l[0] : null; };
const infinitif = v => { const m = v.mots.at(-1); return (v.mots.length > 1 ? 'se ' : '') + m.inf; };   /* « se lève » → « se lever » */

const CHERCHE = {
  complement:     { touche: 'le complément', hint: 'Trouve d’abord le verbe et son sujet. Quel groupe reste-t-il ?' },
  ou:             { touche: 'le groupe qui dit où', hint: 'Dis le sujet et le verbe, puis demande : « où ? ».' },
  quand:          { touche: 'le groupe qui dit quand', hint: 'Dis le sujet et le verbe, puis demande : « quand ? ».' },
  comment:        { touche: 'le groupe qui dit comment', hint: 'Dis le sujet et le verbe, puis demande : « comment ? ».' },
  pourquoi:       { touche: 'le groupe qui dit pourquoi', hint: 'Dis le sujet et le verbe, puis demande : « pourquoi ? ».' },
  objet:          { touche: 'le complément d’objet', hint: 'Dis le sujet et le verbe, puis demande : « quoi ? », « qui ? », « à qui ? » ou « à quoi ? ».' },
  circonstanciel: { touche: 'le complément circonstanciel', hint: 'Quel groupe dit où, quand, comment ou pourquoi ?' },
  attribut:       { touche: 'l’attribut du sujet', hint: 'Cherche le groupe qui dit comment est le sujet, ou ce qu’il est.' }
};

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
  if (circ && !essentiel && !inverse.length && (cherche === 'fin' || !ph.groupes.some(indirect))) {
    ajoute('deplace', ph.id, [ID('deplacement')], ph.A, { ...base, g: circ, cherche });
  }
  ph.groupes.forEach((g, i) => {
    if (g.f === 'O' && !nominal(g)) return;                                  /* pronom complément : pas de question ici */
    const sien = g === S ? duSujet : inverse;
    if (!A && ph.A < 3) ajoute('fonction', ph.id + ':' + i + 'c', [ID('complement'), ...sien], ph.A, { ...base, g, cycle2: true });
    if (g.f !== 'E' && g !== V) ajoute('fonction', ph.id + ':' + i, [ID(g.f === 'A' ? 'attribut' : 'objet'), ...sien], ph.A, { ...base, g });
  });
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
  + 'voiles soleil rivière barques framboisiers feuilles bateau phare plante').split(' '));      /* sujets : « qu’est-ce qui ? » */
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
  indirect: 'Dis le sujet et le verbe, puis demande « à qui ? » ou « à quoi ? ». Ce groupe répond-il ?',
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
const FAIRE = {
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

/* pour les tests : toutes les questions du jeu, et l'item d'une question au niveau A */
export const _specs = specs;
export const _item = (s, A, rng, locked = new Set()) => FAIRE[s.kind](s, Math.max(niveau(A), s.L), rng, locked);
export function gen(A, rng, opts = {}) {
  return _item(tirer(specs, A, rng, opts, POIDS), A, rng, new Set((opts && opts.locked) || []));
}
