/* ============ NATURE DES MOTS — axe 'fr.classes' · jeu « Le Marché aux mots » (CDC v2 §6, jeu 8) ============
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe, pour tout A de 0 à 5,6 (js/core/levels.js).
   Les phrases viennent de la banque annotée phrases.js : la nature de chaque mot y est écrite, rien n'est deviné.

   ---------- SOURCES (lues le 23/12/2026) ET PALIERS ----------
   Cycle 2 (BO n°41 du 31/10/2024), CE1 : « Différencier et nommer les principales classes de mots : le déterminant,
   le nom commun, le nom propre, l'adjectif, le verbe, le pronom personnel sujet » ; CE2 : + l'adverbe (découverte).
   Cycle 3 (BO n°16 du 17/04/2025), CM1 : « Identifier et nommer les conjonctions de coordination », « les adverbes les
   plus fréquents », « Distinguer les pronoms personnels sujets des pronoms personnels compléments » ; CM2 : « Identifier
   et nommer les prépositions ». Même répartition dans les fiches Repères de début de CM2 (2026).
   Relu le 25/12/2026 : CM1 « Identifier et nommer les déterminants suivants : articles définis, indéfinis, déterminants
   possessifs et démonstratifs » ; CM2 « Identifier et nommer les conjonctions de subordination (en lien avec
   l'introduction des phrases complexes) ».
   | Notion (fr.classes:…) | arrivée | source                                          |
   |-----------------------|---------|-------------------------------------------------|
   | nom, verbe            | CE1-P1  | annee (corpus triés dès le CP)                  |
   | determinant           | CE1-P2  | annee                                           |
   | adjectif              | CE1-P4  | annee                                           |
   | pronom                | CE1-P5  | annee (pronom personnel sujet)                  |
   | adverbe               | CM1-P1  | annee (nommé au CM1, observé au CE2)            |
   | conjonction           | CM1-P3  | annee                                           |
   | pronom.complement     | CM1-P4  | annee (« la » ou « leur » devant un verbe)      |
   | preposition           | CM2-P1  | annee                                           |
   | determinant.sorte     | CM1-P2  | annee (article, possessif, démonstratif)        |
   | subordination         | CM2-P3  | annee (quand, parce que, si, que…)              |
   | nom.propre            | CE1-P3  | annee (« le nom commun, le nom propre »)        |

   ---------- TYPES DE QUESTIONS ET data ----------
   panier (ui 'choix') : un mot en valeur dans une phrase → sa nature. Choix : 2 à 4 natures déjà vues, la bonne et ses
     confusions les plus fréquentes (déterminant et pronom, nom et verbe, adjectif et nom : fiches Repères).
     data = { tokens: [{ t, p?, on? }] } : les mots de la phrase (p = ponctuation collée, on = le mot en valeur).
   sorte (ui 'choix') : un déterminant en valeur → article défini ou indéfini, possessif, démonstratif ; data comme panier.
   trouve (ui 'phrase') : « Touche le verbe. » ; un seul mot de cette nature dans la phrase ; answer = rang du mot.
     data = { tokens: [{ t, p? }], nature: 'verbe' }.
   intrus (ui 'choix') : quatre mots, trois de même nature ; seulement des mots qui n'ont qu'une nature hors contexte.
     data = { nature: 'nom' } (celle des trois autres mots : à ne montrer qu'après la réponse).
   tous (ui 'geste') : « Touche tous les noms. » ; 2 à 4 mots de cette nature ; answer = leurs rangs (« 1,4,6 »).
     data = { tokens: [{ t, p? }], nature: 'nom', nb: 3 }.
   propre (ui 'choix') : un mot en valeur → nom propre, nom commun ou pas un nom ; data comme panier, phrases d'ici (PROPRES).
   Pose des jetons : joindre() de phrases.js (rien après une apostrophe ou un trait d'union). */

import { capFirst, frList, frTypo, slug } from '../../core/util.js';
import { hashSeed } from '../../core/rng.js';
import { PHRASES, NATURES, TROIS_TEMPS, IL_CHANGE, auTemps, cite, joindre, nu, sansMajuscule, homographe, niveau, registre, item, tirer } from './phrases.js';

export const axis = 'fr.classes';
const ID = nom => axis + ':' + nom;

export const NOTIONS = Object.freeze({
  'fr.classes:nom':               { at: 'CE1-P1', fam: 'fr.classes:nom', src: 'annee', note: 'nom commun et nom propre' },
  'fr.classes:verbe':             { at: 'CE1-P1', fam: 'fr.classes:verbe', src: 'annee' },
  'fr.classes:determinant':       { at: 'CE1-P2', fam: 'fr.classes:determinant', src: 'annee' },
  'fr.classes:adjectif':          { at: 'CE1-P4', fam: 'fr.classes:adjectif', src: 'annee' },
  'fr.classes:pronom':            { at: 'CE1-P5', fam: 'fr.classes:pronom', src: 'annee', note: 'pronom personnel sujet' },
  'fr.classes:adverbe':           { at: 'CM1-P1', fam: 'fr.classes:adverbe', src: 'annee', note: 'observé au CE2, nommé au CM1' },
  'fr.classes:conjonction':       { at: 'CM1-P3', fam: 'fr.classes:conjonction', src: 'annee' },
  'fr.classes:pronom.complement': { at: 'CM1-P4', fam: 'fr.classes:pronom', src: 'annee', note: 'le, la, les, lui, leur devant un verbe' },
  'fr.classes:preposition':       { at: 'CM2-P1', fam: 'fr.classes:preposition', src: 'annee' },
  'fr.classes:determinant.sorte': { at: 'CM1-P2', fam: 'fr.classes:determinant.sorte', src: 'annee', note: 'article défini, indéfini, possessif, démonstratif' },
  'fr.classes:subordination':     { at: 'CM2-P3', fam: 'fr.classes:subordination', src: 'annee', note: 'quand, parce que, si, que, lorsque, puisque, comme' },
  'fr.classes:nom.propre':        { at: 'CE1-P3', fam: 'fr.classes:nom.propre', src: 'annee', note: 'la majuscule du début de phrase ne suffit pas' }
});
export const FAMILIES = Object.freeze({
  'fr.classes:nom':         { child: 'à reconnaître un nom', adult: 'Reconnaître le nom', icon: '🧺' },
  'fr.classes:verbe':       { child: 'à reconnaître un verbe', adult: 'Reconnaître le verbe', icon: '🧺' },
  'fr.classes:determinant': { child: 'à reconnaître un déterminant', adult: 'Reconnaître le déterminant', icon: '🧺' },
  'fr.classes:adjectif':    { child: 'à reconnaître un adjectif', adult: 'Reconnaître l’adjectif', icon: '🧺' },
  'fr.classes:pronom':      { child: 'à reconnaître un pronom', adult: 'Reconnaître le pronom personnel (sujet, puis complément)', icon: '🧺' },
  'fr.classes:adverbe':     { child: 'à reconnaître un adverbe', adult: 'Reconnaître l’adverbe', icon: '🧺' },
  'fr.classes:conjonction': { child: 'les conjonctions de coordination', adult: 'Reconnaître la conjonction de coordination', icon: '🧺' },
  'fr.classes:preposition': { child: 'à reconnaître une préposition', adult: 'Reconnaître la préposition', icon: '🧺' },
  'fr.classes:determinant.sorte': { child: 'les sortes de déterminants', adult: 'Articles, déterminants possessifs et démonstratifs', icon: '🧺' },
  'fr.classes:subordination': { child: 'les conjonctions de subordination', adult: 'Reconnaître la conjonction de subordination', icon: '🧺' },
  'fr.classes:nom.propre': { child: 'le nom propre et le nom commun', adult: 'Nom propre, nom commun', icon: '🧺' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });
export const KINDS = ['panier', 'trouve', 'tous', 'intrus', 'sorte', 'propre'];
const POIDS = { panier: 4, trouve: 2, tous: 4, intrus: 2, sorte: 4, propre: 3 };
const { specs, ajoute, at } = registre(axis, NOTIONS);

/* ---------- les natures : codes de la banque, confusions fréquentes, indices (une manipulation, jamais la réponse) ----------
   panier : le texte, ou une fonction du mot quand l'indice proposerait ce mot à sa propre place (« petit » pour « petit ») */
const NAT = {
  nom: { codes: 'np', touche: 'le nom', confus: ['verbe', 'adjectif'],
    panier: (t, n) => (n === 'p' ? 'Essaie de dire « Léa » ou « Médor » à la place de ce mot : la phrase reste-t-elle correcte ?' : 'Essaie de dire « un », « une » ou « des » juste devant ce mot.'),
    trouve: 'Cherche ce qui nomme une personne, un animal, un lieu, une chose, un moment ou une idée.' },
  verbe: { codes: 'v', touche: 'le verbe', confus: ['nom', 'adjectif'],
    panier: TROIS_TEMPS + ' : ce mot change-t-il ?' },      /* trouve : auTemps() */
  determinant: { codes: 'd', touche: 'le déterminant', confus: ['pronom', 'nom'],
    panier: t => `Regarde ce qui suit ce mot. Peux-tu dire ${/^(une?|des|mes)$/i.test(t) ? '« ton », « ta » ou « tes »' : '« un », « une », « des » ou « mes »'} à sa place ?`,
    trouve: 'Trouve d’abord le nom, puis le petit mot qui commence son groupe.' },
  adjectif: { codes: 'a', touche: 'l’adjectif', confus: ['nom', 'verbe'],
    panier: t => `Essaie de dire ${/^(petit|grand|joli)/i.test(t) ? '« rouge », « belle » ou « gentils »' : '« petit », « grande » ou « jolis »'} à la place de ce mot.`,
    trouve: 'Quel mot dit comment est la personne, l’animal ou la chose ?' },
  pronom: { codes: 'so', touche: 'le pronom', confus: ['determinant', 'nom'],
    /* « leur montre », « les compte », « le lis » : le mot d'après est aussi un nom */
    panier: (t, n) => (t === 'leur' ? 'Essaie de dire « lui » à la place de ce mot : la phrase reste-t-elle correcte ?'
      : n === 'o' ? 'Regarde le mot juste après : est-ce un nom, ou un verbe qui dit ce que fait quelqu’un ?' : 'Ce mot va-t-il avec un nom ou avec un verbe ?'),
    trouve: 'Cherche un petit mot tout près du verbe : il dit de qui ou de quoi on parle.' },
  adverbe: { codes: 'b', touche: 'l’adverbe', confus: ['adjectif', 'preposition'],
    panier: 'Mets la phrase au singulier ou au pluriel : ce mot change-t-il ? Dit-il comment, quand, où, à quel point ?',
    trouve: 'Cherche un mot qui ne change jamais : il dit comment, quand, où ou à quel point.' },
  conjonction: { codes: 'c', touche: 'la conjonction de coordination', confus: ['subordination', 'preposition', 'adverbe'],
    panier: 'Regarde ce qui est écrit avant et après ce mot : à quoi sert-il entre les deux ?',
    trouve: 'Cherche un petit mot qui relie deux mots ou deux morceaux de la phrase.' },
  preposition: { codes: 'r', touche: 'la préposition', confus: ['determinant', 'adverbe'],
    panier: 'Ce mot commence-t-il un groupe ? Et si tu mets la phrase au pluriel, change-t-il ?',
    trouve: 'Cherche un petit mot qui ne change jamais et qui commence un groupe.' },
  subordination: { codes: 'u', touche: 'la conjonction de subordination', confus: ['conjonction', 'preposition'],
    panier: 'Garde seulement ce mot et la partie qui le suit : est-ce une phrase qui peut exister toute seule ?',
    trouve: 'Une partie de la phrase a un verbe, mais ne peut pas exister toute seule. Quel mot la commence ?' }
};
const NATS = Object.keys(NAT);
const natDe = code => NATS.find(id => NAT[id].codes.includes(code));
const notionsDe = m => [ID(natDe(m.n)), ...(m.n === 'o' ? [ID('pronom.complement')] : [])];
const nomDe = id => NATURES[NAT[id].codes[0]];                               /* 'determinant' → 'déterminant' */
const unDe = id => (/^(pré|conj)/.test(nomDe(id)) ? 'une ' : 'un ') + nomDe(id);

/* ---------- pourquoi ce mot a cette nature (explication, tirée de l'annotation) ---------- */
function pourquoi(ph, m) {
  const i = ph.mots.indexOf(m), gr = ph.groupes[m.g], j = gr.mots.indexOf(m), id = natDe(m.n);
  const mot = cite(i ? m.t : sansMajuscule(m.t, m.n));
  const debut = (homographe(nu(m.t)) || m.n === 'o' ? 'Ici, ' : '') + mot + ' est ' + unDe(id);
  if (m.n === 'p') return debut + ' propre, comme « Léa » ou « Médor ». Il garde sa majuscule, même au milieu d’une phrase.';
  if (id === 'nom') { const d = determinantDe(gr, j); return debut + (d ? ' : il va avec le déterminant ' + cite(sansMajuscule(d.t)) : '') + '.'; }
  if (id === 'verbe') return debut + ' : c’est le verbe ' + cite((i && ph.mots[i - 1].t === 'se' ? 'se ' : '') + m.inf) + '. ' + IL_CHANGE;
  if (id === 'determinant') return debut + ' : il va avec le nom ' + cite(gr.mots.slice(j).find(x => x.n === 'n').t) + '.';
  if (id === 'adjectif') {
    const nom = nomPrecise(ph, m), sujet = ph.groupes.slice(0, m.g).filter(g => g.f === 'S').pop();   /* celui de sa proposition */
    return debut + (nom ? '. Il précise le nom ' + cite(nom.t) + '.' : ` : il dit comment ${sujet.gn[1] === 'p' ? 'sont' : 'est'} ` + cite(sansMajuscule(sujet.t)) + '.');
  }
  if (m.n === 's' || m.n === 'o') {
    const v = ph.mots.slice(i).find(x => x.n === 'v') || ph.mots.find(x => x.n === 'v');
    return debut + (m.n === 's' ? ' personnel : c’est le sujet du verbe ' + cite(sansMajuscule(v.t)) + '.'
      : ' : il est devant le verbe ' + cite(v.t) + ', pas devant un nom.');
  }
  if (id === 'adverbe') return debut + '. C’est un mot invariable : il ne change jamais.';
  if (id === 'preposition') return debut + '. C’est un mot invariable : il commence le groupe '
    + cite(sansMajuscule(gr.mots.slice(j).map(x => x.t).join(' ').replaceAll('’ ', '’'))) + '.';
  if (id === 'subordination') {                                              /* « quand le facteur arrive » : jusqu'à la virgule, ou jusqu'au bout */
    const suite = ph.groupes.slice(m.g), fin = suite.findIndex((g, k) => k && g.p);
    return debut + ' : ' + cite(joindre(suite.slice(0, fin + 1).map((g, k) => ({ t: k ? g.t : sansMajuscule(g.t) })))) + ' ne peut pas exister sans le reste de la phrase.';
  }
  return debut + ' : elle relie deux mots ou deux morceaux de la phrase. Il y en a sept : mais, ou, et, donc, or, ni, car.';
}
/* nom précisé par un adjectif : celui qui suit, sinon le dernier avant lui dans son groupe ; aucun pour un attribut (« calme ») */
function nomPrecise(ph, m) {
  const l = ph.groupes[m.g].mots, j = l.indexOf(m);
  return l[j + 1] && l[j + 1].n === 'n' ? l[j + 1] : l.slice(0, j).findLast(x => x.n === 'n');
}
/* « Touche tous les… » : après le compte, pourquoi ces mots-là */
function pourquoiTous(ph, id, l) {
  const dit = m => cite(ph.mots.indexOf(m) ? m.t : sansMajuscule(m.t, m.n)), liste = frList(l.map(dit)), propre = l.find(m => m.n === 'p');
  if (id === 'determinant') return '. ' + frList(l.map((m, k) => { const g = ph.groupes[m.g].mots; return `${k ? dit(m) : cite(capFirst(m.t))} ${k ? '' : 'va '}avec ${cite(g.slice(g.indexOf(m)).find(x => x.n === 'n').t)}`; })) + '.';
  if (id === 'adjectif') {
    const noms = [...new Set(l.map(m => nomPrecise(ph, m)))];
    if (noms.every(Boolean)) return ' : ' + frList(noms.map(n => { const a = l.filter(m => nomPrecise(ph, m) === n); return `${frList(a.map(dit))} ${a.length > 1 ? 'précisent' : 'précise'} ${cite(n.t)}`; })) + '.';
  }
  if (id === 'pronom') { const o = l.find(m => m.n === 'o'); if (o) return ` : ${liste}. Ici, ${pourquoi(ph, o).split(' : ')[1].replace(/^il/, dit(o))}`; }
  return ` : ${liste}. ` + { nom: propre ? `${dit(propre)} est un nom propre.` : 'On peut dire « un », « une » ou « des » devant chacun.', verbe: IL_CHANGE.replace('Il change', 'Ils changent'),
    adjectif: 'Ils disent comment est une personne, un animal ou une chose.', pronom: 'Chacun est tout près d’un verbe.', adverbe: 'Ils ne changent jamais.',
    conjonction: 'Chacune relie deux mots ou deux morceaux de la phrase.', preposition: 'Chacune commence un groupe et ne change jamais.' }[id];
}
/* déterminant d'un nom : le « d » placé devant lui dans son groupe, sans autre nom entre les deux */
function determinantDe(gr, j) {
  for (let k = j - 1; k >= 0 && gr.mots[k].n !== 'n'; k--) if (gr.mots[k].n === 'd') return gr.mots[k];
  return null;
}

/* ---------- toutes les questions possibles ---------- */
/* mot demandé au panier : sa nature se lit dans la phrase et l'indice fonctionne (nom avec son déterminant, pronom devant
   le verbe) ; mots élidés à partir du CE2 (« l’ ») */
function pourPanier(ph, m) {
  const gr = ph.groupes[m.g];
  if (m.n === 'u') return true;                                              /* « parce que » : un seul mot pour la grammaire */
  if (!natDe(m.n) || m.t.includes(' ')) return false;                        /* « a préparé » : deux mots */
  if (m.n === 'n') return !!determinantDe(gr, gr.mots.indexOf(m));
  if (m.n === 's') return ph.A < 3 && !ph.mots.some(x => x.t.endsWith('-'));   /* « je » est du CE1 : au CM, les pronoms compléments */
  if (m.n === 'o') return m.t !== 'se';
  return !m.t.endsWith('’') || (m.n === 'd' && ph.A >= 2);
}
/* mots qui rendraient « Touche… » discutable : article contracté, infinitif, locution */
const GENE = { nom: 'x', verbe: 'i', determinant: 'kx', preposition: 'kx' };
function pourTrouve(ph, id) {
  const l = ph.mots.filter(m => NAT[id].codes.includes(m.n));
  if (l.length !== 1 || ph.mots.some(m => (GENE[id] || '').includes(m.n))) return null;
  const m = l[0];
  if (m.t === 'se' || (m.t.endsWith('’') && (id !== 'determinant' || ph.A < 2))) return null;
  return m;
}

/* « Touche tous les noms. » : 2 à 4 mots, aucun mot discutable dans la phrase */
function pourTous(ph, id) {
  const l = ph.mots.filter(m => NAT[id].codes.includes(m.n));
  if (id === 'determinant' && ph.A < 3 && l.some(m => m.t.toLowerCase() === 'du')) return null;   /* « du miel » : pas encore un déterminant pour un CE1 */
  if (l.length < 2 || l.length > 4 || ph.mots.some(m => (GENE[id] || '').includes(m.n))) return null;
  return l.some(m => m.t === 'se' || (m.t.endsWith('’') && (id !== 'determinant' || ph.A < 2))) ? null : l;
}
const CHAQUE = {
  nom: 'ce qui nomme une personne, un animal, un lieu, une chose, un moment ou une idée',
  verbe: 'chaque mot qui change si on dit « hier », « maintenant » ou « demain »',
  determinant: 'chaque petit mot qui commence le groupe d’un nom',
  adjectif: 'chaque mot qui dit comment est une personne, un animal ou une chose',
  pronom: 'chaque petit mot tout près d’un verbe qui dit de qui ou de quoi on parle',
  adverbe: 'chaque mot qui ne change jamais et dit comment, quand, où ou à quel point',
  conjonction: 'chaque petit mot qui relie deux mots ou deux morceaux de la phrase',
  preposition: 'chaque petit mot qui ne change jamais et qui commence un groupe'
};

/* intrus : mots d'une seule nature hors contexte, par trios (« chat » oui ; « ferme », « leur », « rire » non) */
const MOTS = {
  nom: 'cheval jardin agneau maison lapin nuage école bateau fleur forêt chapeau papillon montagne cahier tortue soleil fromage poisson rivière ballon abeille château girafe crayon océan coquelicot chaussure village escargot histoire',
  verbe: 'mangent dormons écoutez galopent jouons regardez sautent finissons parlez écrivent marchons rangez dansent courons ouvrez nagent cherchons choisit boivent prenons répond viennent grandit attendez',
  determinant: 'ma des cette mes ta notre ces sa votre tes mon nos cet ses vos',
  adjectif: 'joli énorme pointue immense fragile joyeux étroit agréable légère magnifique dangereux difficile délicieux épaisse confortable',
  pronom: 'je nous elles tu il vous',
  adverbe: 'souvent lentement hier toujours doucement ensuite parfois rapidement partout jamais gentiment bientôt',
  conjonction: 'et ou mais',
  preposition: 'dans chez sans avec parmi malgré'
};
const INDICE_INTRUS = {
  nom: 'Essaie de dire « un » ou « une » devant chaque mot.',
  verbe: 'Trois de ces mots changent quand on passe de maintenant à demain.',
  determinant: 'Essaie chaque mot au début : « … ami arrive », « … fleur pousse » ou « … amis jouent ».',
  adjectif: 'Trois de ces mots disent comment est une chose ou une personne.',
  pronom: 'Essaie chaque mot devant « chante », « chantes », « chantons », « chantez » ou « chantent ».',
  adverbe: 'Trois de ces mots disent comment, quand ou où.',
  conjonction: 'Essaie de dire chaque mot entre « fatigué » et « content ».',
  preposition: 'Trois de ces mots ne changent jamais et commencent un groupe de mots.'
};

/* les sortes de déterminants ; « du », « chaque » : pas demandés */
const SORTES = {
  'article défini': { l: 'le la l’ les', dit: 'on sait de qui ou de quoi on parle' },
  'article indéfini': { l: 'un une des', dit: 'on ne dit pas lequel' },
  'déterminant possessif': { l: 'mon ton son ma ta sa mes tes ses notre votre leur nos vos leurs', dit: 'il répond à la question « de qui ? »' },
  'déterminant démonstratif': { l: 'ce cet cette ces', dit: 'il montre ce dont on parle' }
};
const sorteDe = m => m.n === 'd' && Object.keys(SORTES).find(k => SORTES[k].l.split(' ').includes(m.t.toLowerCase()));

/* ---------- NOM PROPRE, NOM COMMUN OU PAS UN NOM (v2.26) : niveau × 10, P, C ou N, la phrase, puis de quoi c'est le nom (P), ce qu'il
   peut désigner (C ; « = » : l'explication entière) ou pourquoi ce n'est pas un nom (N). La majuscule du début de phrase est le piège.
   Pas de nom d'habitant (« les Français ») : les grammaires ne s'accordent pas. À FAIRE RELIRE PAR UN ADULTE : chaque ligne. */
const PROPRES = `
14 P Ce matin, *Pépin* saute la barrière. | d’un poney
14 P Ma cousine *Zoé* adore les poneys. | d’une fille
14 P Nous partons à *Paris* en train. | d’une ville
14 P Le chien de *Hugo* dort. | d’un garçon
14 P Mamie habite à *Marseille*. | d’une ville
14 P *Médor* creuse un trou. | d’un chien
14 P Ce bateau part pour la *Corse*. | d’une île
14 P *Lila* range ses billes. | d’une fille
14 C Nous traversons une grande *ville*. | toutes les villes
14 C Le *poney* saute la barrière. | tous les poneys
14 C Ma *cousine* joue dehors. | toutes les cousines
14 C Le *boulanger* ouvre tôt. | tous les boulangers
14 C Il neige sur la *montagne*. | toutes les montagnes
14 C *Renards* et loups vivent dans la forêt. | tous les renards
14 C Nous partons en *janvier*. | =Les jours et les mois sont des noms communs : pas de majuscule.
14 C Je vois un *chien* sur la plage. | tous les chiens
14 N *Demain*, Zoé part en voyage. | il dit quand
14 N *Il* joue avec Médor. | c’est un pronom
14 N *Cette* tortue marche lentement. | c’est un déterminant
14 N *Où* est passé Pépin ? | il sert à demander un lieu
14 N *Regarde* la lune ! | c’est un verbe
14 N Hugo *mange* une pomme. | c’est un verbe
14 N Zoé a une *petite* tortue. | il dit comment est la tortue
14 N *Nous* aimons Marseille. | c’est un pronom
22 P Le navire entre dans le port de *Brest*. | d’une ville
22 P La *Loire* traverse plusieurs villes. | d’un fleuve
22 P Mon livre parle du roi *Arthur*. | d’un roi
22 P Les *Alpes* sont couvertes de neige. | de montagnes
22 P Notre tortue s’appelle *Caroline*. | d’une tortue
22 P Nous avons visité l’*Italie* l’été dernier. | d’un pays
22 P La planète *Mars* est toute rouge. | d’une planète
22 C Un *fleuve* traverse la ville. | tous les fleuves
22 C Le *roi* habite un immense château. | tous les rois
22 C *Girafes* et zèbres boivent au même étang. | toutes les girafes
22 C Le marché a lieu chaque *samedi*. | =Les jours et les mois sont des noms communs : pas de majuscule.
22 C Cette *planète* a de beaux anneaux. | toutes les planètes
22 C Les jonquilles fleurissent en *mars*. | =Les jours et les mois sont des noms communs : pas de majuscule.
22 C Paris est la *capitale* de la France. | toutes les capitales
22 N *Bientôt*, nous irons à Lyon. | il dit quand
22 N *Quand* arrive le train de Nantes ? | il sert à demander un moment
22 N *Notre* chatte s’appelle Minette. | c’est un déterminant
22 N *Doucement*, Lila ouvre la cage. | il dit comment
22 N *Prends* ton manteau, Hugo ! | c’est un verbe
22 N *Elles* viennent de Belgique. | c’est un pronom
22 N *Sous* le pont de Rouen passe une péniche. | il ne nomme rien, il aide à dire où
32 P Victor *Hugo* a écrit de très longs romans. | d’un écrivain
32 P Le soir, *Vénus* brille juste au-dessus du toit. | d’une planète
32 P Notre péniche descend lentement la *Garonne*. | d’un fleuve
32 P *Bruxelles* attire des visiteurs toute l’année. | d’une ville
32 P Le guide raconte la vie de *Cléopâtre*. | d’une reine
32 C Elle apprend l’*espagnol* avec son cousin. | =Les noms de langues sont des noms communs : pas de majuscule.
32 C La reine reçoit un *président* au palais. | tous les présidents
32 C Le facteur connaît chaque *rue* de Bordeaux. | toutes les rues
32 C *Musiciens* et danseurs saluent la foule. | tous les musiciens
32 C La nuit de *décembre* tombe très vite. | =Les jours et les mois sont des noms communs : pas de majuscule.
32 N Ce fromage *italien* sent très fort. | c’est un adjectif, il n’a pas de majuscule
32 N *Autrefois*, Paris s’appelait Lutèce. | il dit quand
32 N *Chaque* matin, Bordeaux se réveille au bord du fleuve. | c’est un déterminant
32 N Mes voisins *belges* rentrent à Bruxelles. | c’est un adjectif, il n’a pas de majuscule
32 N *Heureux* de partir, Hugo chante sous la pluie. | c’est un adjectif
`;
const PANIERS = { P: 'nom propre', C: 'nom commun', N: 'pas un nom' };
/* « l’*Italie* l’été dernier. » → les mots de la phrase, le mot entre étoiles en valeur */
function jetons(texte) {
  const l = [];
  for (const x of texte.replace(/’/g, '’ ').split(' ')) {
    if (/^[?!]$/.test(x)) { l.at(-1).p = frTypo(' ' + x); continue; }
    const [, on, t, p] = /^(\*?)(.+?)\*?([.,]?)$/.exec(x);
    l.push({ t, ...(p ? { p } : {}), ...(on ? { on: true } : {}) });
  }
  return l;
}

for (const ph of PHRASES) {
  ph.mots.forEach((m, i) => {
    if (pourPanier(ph, m)) ajoute('panier', ph.id + ':' + i, notionsDe(m), ph.A, { ph, m });
    if (ph.A >= 2 && sorteDe(m)) ajoute('sorte', ph.id + ':' + i, [ID('determinant.sorte')], ph.A, { ph, m, r: sorteDe(m) });
  });
  for (const id of NATS) {
    const m = pourTrouve(ph, id);
    if (m) ajoute('trouve', ph.id + ':' + slug(id), notionsDe(m), ph.A, { ph, m });
    const l = pourTous(ph, id);
    if (l) ajoute('tous', ph.id + ':' + slug(id), l.flatMap(notionsDe), ph.A, { ph, id, l });
  }
}
const HORS_CONTEXTE = Object.keys(MOTS);                                     /* « si », « que », « comme » : plusieurs natures, pas d'intrus */
for (const id of HORS_CONTEXTE) {
  const l = MOTS[id].split(' ');
  for (let t = 0; t < l.length; t += 3) for (const autre of HORS_CONTEXTE) if (autre !== id) {
    const trio = l.slice(t, t + 3), autres = MOTS[autre].split(' ');
    for (let k = 0; k < 2; k++) {
      const intrus = autres[(t + k * 7) % autres.length];
      if (k && intrus === autres[t % autres.length]) continue;
      ajoute('intrus', trio.map(slug).join('-') + ':' + slug(intrus), [ID(id), ID(autre)], 0, { id, autre, trio, intrus });
    }
  }
}

for (const l of PROPRES.trim().split('\n')) {
  const [, A, r, texte, dit] = /^(\d+) ([PCN]) (.+?) \| (.+)$/.exec(l);
  ajoute('propre', 'p' + hashSeed(texte).toString(36), [ID('nom.propre')], A / 10, { tokens: jetons(texte), dit, r });
}

/* ---------- construction de l'item ---------- */
const enValeur = (ph, m) => ph.mots.map(x => ({ t: x.t, ...(x.p ? { p: x.p } : {}), ...(x === m ? { on: true } : {}) }));
const FAIRE = {
  sorte(s, a, rng) {
    const { ph, m, r } = s, mot = cite(m.t.toLowerCase()), { l, dit } = SORTES[r], autres = l.split(' ').filter(x => x !== m.t.toLowerCase()).slice(0, 2);
    return item(s, {
      ui: 'choix', prompt: frTypo('Quelle sorte de déterminant est-ce ?'), say: frTypo(`Quelle sorte de déterminant est ${mot} ? ${ph.texte}`),
      answer: r, choices: rng.shuffle(Object.keys(SORTES)).map(x => ({ label: x, value: x })),
      hint: frTypo(/^art/.test(r) ? 'C’est un article. Annonce-t-il une chose précise, ou une chose parmi d’autres ?' : 'Ce mot montre-t-il quelque chose du doigt, ou répond-il à la question « de qui ? » ?'),
      explain: frTypo(`${capFirst(mot)} est un ${r}, comme ${frList(autres.map(cite))} : ${dit}.`), data: { tokens: enValeur(ph, m) }
    });
  },
  propre(s, a, rng) {
    const { tokens, r, dit } = s, { t } = tokens.find(x => x.on), premier = !!tokens[0].on, mot = cite(premier && r !== 'P' ? t.toLowerCase() : t);
    return item(s, {
      ui: 'choix', prompt: frTypo('Dans quel panier va ce mot ?'), say: frTypo(`Dans quel panier va le mot ${mot} ? ${joindre(tokens)}`), answer: PANIERS[r], choices: rng.shuffle(Object.values(PANIERS)).map(x => ({ label: x, value: x })),
      hint: frTypo(premier ? 'Ce mot commence la phrase : sa majuscule ne suffit pas. Nomme-t-il quelqu’un ou quelque chose ?' : 'Nomme-t-il quelqu’un ou quelque chose ? Un seul en particulier, ou tous ceux qui se ressemblent ?'),
      explain: frTypo((r === 'P' ? `${mot} est le nom ${dit} : c’est un nom propre. Il prend toujours une majuscule.` : dit[0] === '=' ? dit.slice(1) : r === 'C' ? `${mot} peut désigner ${dit} : c’est un nom commun.` : `${mot} n’est pas un nom : ${dit}.`)
        + (premier && r !== 'P' ? ' Sa majuscule montre le début de la phrase.' : '')),
      data: { tokens }
    });
  },
  panier(s, a, rng, locked) {
    const { ph, m } = s, id = natDe(m.n);
    /* natures déjà vues à ce niveau ; les deux confusions fréquentes d'abord, puis une autre au hasard */
    const vues = rng.shuffle(NATS.filter(x => x !== id && at(ID(x)) <= a + 1e-9 && !locked.has(ID(x))));
    const rang = x => (NAT[id].confus.includes(x) ? 0 : 1);
    const autres = vues.sort((x, y) => rang(x) - rang(y)).slice(0, 3);
    return item(s, {
      ui: 'choix', A: Math.max(s.L, ...autres.map(x => at(ID(x)))),
      prompt: frTypo('Dans quel panier va ce mot ?'),
      say: frTypo(`Dans quel panier va le mot ${cite(m.t)} ? ${ph.texte}`),
      answer: nomDe(id),
      choices: rng.shuffle([id, ...autres]).map(x => ({ label: nomDe(x), value: nomDe(x) })),
      hint: frTypo(typeof NAT[id].panier === 'function' ? NAT[id].panier(m.t, m.n) : NAT[id].panier), explain: frTypo(pourquoi(ph, m)),
      data: { tokens: enValeur(ph, m) }
    });
  },
  trouve(s) {
    const { ph, m } = s, id = natDe(m.n), prompt = `Touche ${NAT[id].touche}.`;
    return item(s, {
      ui: 'phrase', prompt, say: prompt + ' ' + ph.texte, answer: ph.mots.indexOf(m),
      hint: frTypo(NAT[id].trouve || auTemps(ph, 'mot')), explain: frTypo(pourquoi(ph, m)),
      data: { tokens: ph.mots.map(x => ({ t: x.t, ...(x.p ? { p: x.p } : {}) })), nature: nomDe(id) }
    });
  },
  tous(s) {
    const { ph, id, l } = s, noms = pluriel(nomDe(id)), prompt = `Touche ${/^une/.test(unDe(id)) ? 'toutes' : 'tous'} les ${noms}.`;
    return item(s, {
      ui: 'geste', prompt, say: prompt + ' ' + ph.texte, answer: l.map(m => ph.mots.indexOf(m)).join(),
      hint: frTypo(`Il y en a ${l.length}. Cherche ${CHAQUE[id]}.`), explain: frTypo(`Il y a ${l.length} ${noms}${pourquoiTous(ph, id, l)}`),
      data: { tokens: ph.mots.map(x => ({ t: x.t, ...(x.p ? { p: x.p } : {}) })), nature: nomDe(id), nb: l.length }
    });
  },
  intrus(s, a, rng) {
    const mots = rng.shuffle([...s.trio, s.intrus]);
    return item(s, {
      ui: 'choix', prompt: frTypo('Quel mot est l’intrus ?'), say: frTypo(`Quel mot est l’intrus ? ${mots.join(', ')}.`),
      answer: s.intrus, choices: mots.map(x => ({ label: x, value: x })),
      hint: frTypo(INDICE_INTRUS[s.id]),
      explain: frTypo(`${cite(s.intrus)} est ${unDe(s.autre)}. Les trois autres mots sont des ${pluriel(nomDe(s.id))}.`),
      data: { nature: nomDe(s.id) }
    });
  }
};
const pluriel = nom => nom.replace(/^\S+/, x => x + 's');                    /* conjonctions de coordination */

/* pour les tests : toutes les questions du jeu, et l'item d'une question au niveau A */
export const _specs = specs;
export const _item = (s, A, rng, locked = new Set()) => FAIRE[s.kind](s, Math.max(niveau(A), s.L), rng, locked);
export function gen(A, rng, opts = {}) {
  return _item(tirer(specs, A, rng, opts, POIDS), A, rng, new Set((opts && opts.locked) || []));
}
