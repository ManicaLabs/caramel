/* ============ COMPRENDRE UN TEXTE LU — axe 'fr.comp_ecrit' · jeu « Le Détective du ranch » (v2.19, CDC v2 §6, jeu 4) ============
   L'enfant LIT un texte, puis répond à ses 4 questions, le texte toujours sous les yeux. Module pur ; les textes, tous originaux,
   sont dans textes-1.js (CE1, CE2), textes-2.js (CM1, CM2) et textes-3.js (les documents, v2.26), qui décrivent leur format.

   ---------- SOURCES (lues le 24/12/2026) ----------
   Français, cycle 2 (BO n°41 du 31/10/2024, annexe 3) et cycle 3 (BO n°16 du 17/04/2025, annexe 1), « Comprendre un texte » : l'ANNÉE est
   fixée, pas la période (src 'annee'). CP : retrouver les informations, qui est « il » (« le lion, il, le fauve »), inférences simples,
   chronologie, mot inconnu, justifier par un retour au texte. CE1 : donner un titre, recette et règle du jeu. CE2 : ce que ressentent les
   personnages, texte qui raconte, qui renseigne ou qui dit comment faire, sous-titres. CM1 : informations implicites, nature et source
   d'un document, théâtre, poème, documents composites. CM2 : restituer l'essentiel, nommer les genres, rapprocher deux documents.
   Évaluations nationales 2026 de début de CE2 et de CM2 (fiches Éduscol) : 4 réponses au choix, sur les mêmes types de questions.

   ---------- TIRAGE ----------
   gen(A, rng, { text, avoid, kind, notion, locked }) → item, déterministe, pour tout A ∈ [0 ; 5,6] :
     sans text : un texte proche de A, pas encore lu (d'après avoid), et sa première question ;
     avec text (id du texte en cours) : sa question suivante, sinon un nouveau texte. Le jeu relit data.text à chaque item.
   Le plancher est la rentrée de CE1 : en dessous, les 4 textes très faciles (25 à 40 mots) d'abord, d'autant plus que A est bas.
   Clé : 'fr.comp_ecrit:<texte>:<numéro de la question>'. Un texte à éviter en entier : 'fr.comp_ecrit:<texte>:lu' dans avoid.

   ---------- ITEM : { …contrat commun, data } ----------
   info, infere, reprise, mot, idee, genre, partie, croise → ui 'choix' (4 réponses) ; ordre → ui 'tuiles' (3 événements ; data.tuiles, answer = tableau) ;
   preuve → ui 'geste' (toucher la phrase ; answer = son rang, en texte ; data.preuves = tous les rangs acceptés).
   data = { text: id, title, genre, lignes: [{ t, b, n? }], indices: [rang, …], mot?: { rang, debut, fin }, tuiles?, preuves? }
     b, la place de la ligne : '' (suite du paragraphe), 'para', 'dit' (réplique), 'theatre' (« NOM. – … »), 'scene' (indication), 'titre'
       (petit titre : la réponse de « partie », jamais une phrase à toucher), 'puce', 'etape' (numéro n), 'centre', 'droite', 'vers',
       'strophe' (son premier vers) ;
     indices, dès 0 : les lignes qui prouvent la réponse ; la première est celle que la feuille vient montrer ;
     mot : le mot repris ou à comprendre, à encadrer dans la ligne rang (questions reprise et mot).
   À FAIRE RELIRE PAR UN ADULTE : chaque texte et ses questions (une seule réponse défendable). */

import { frTypo } from '../../core/util.js';
import { A_MAX } from '../../core/levels.js';
import { atLevel } from '../calendar.js';
import { TEXTES_1 } from './textes-1.js';
import { TEXTES_2 } from './textes-2.js';
import { TEXTES_3 } from './textes-3.js';

export const axis = 'fr.comp_ecrit';

/* ================= CALENDRIER DES NOTIONS ================= */
const N = (at, fam, note) => ({ at, fam: axis + ':' + fam, src: 'annee', note });
export const NOTIONS = Object.freeze({
  'fr.comp_ecrit:info':    N('CP-P5', 'retrouver', 'CP : repérer les informations d’un texte simple'),
  'fr.comp_ecrit:preuve':  N('CP-P5', 'retrouver', 'CP : justifier ses réponses par un retour au texte'),
  'fr.comp_ecrit:infere':  N('CP-P5', 'deviner', 'CP et CE1 : inférences simples ; CE2 : à partir d’indices ; CM : l’implicite'),
  'fr.comp_ecrit:reprise': N('CP-P5', 'reprises', 'CP : « le lion, il, le fauve » ; CE1 : lever les ambiguïtés'),
  'fr.comp_ecrit:mot':     N('CP-P5', 'mots', 'CP : s’appuyer sur le contexte ; CM : contexte et formation du mot'),
  'fr.comp_ecrit:ordre':   N('CP-P5', 'ordre', 'CP : construire la chronologie du récit'),
  'fr.comp_ecrit:idee':    N('CE1-P1', 'idee', 'CE1 : sens global, donner un titre ; CM2 : restituer l’essentiel'),
  'fr.comp_ecrit:genre':   N('CE2-P2', 'genres', 'CE2 : raconter, renseigner, dire comment faire ; CM1 : nature et source ; CM2 : nommer les genres'),
  'fr.comp_ecrit:partie':  N('CE2-P3', 'documents', 'CE2 : se servir des sous-titres ; CM1 : documents composites'),
  'fr.comp_ecrit:croise':  N('CM2-P2', 'documents', 'CM2 : rapprocher deux documents de genres différents')
});
/* child complète « Tu n’as pas encore appris … en classe ? » */
export const FAMILIES = Object.freeze({
  'fr.comp_ecrit:retrouver': { child: 'à retrouver une information dans un texte', adult: 'Retrouver une information, prouver sa réponse', icon: '🔎' },
  'fr.comp_ecrit:deviner':   { child: 'à deviner ce qu’un texte ne dit pas', adult: 'Inférences (ce qui se devine)', icon: '🧩' },
  'fr.comp_ecrit:reprises':  { child: 'à trouver qui est « il » ou « elle » dans un texte', adult: 'Reprises (il, elle, lui, les siens)', icon: '🔗' },
  'fr.comp_ecrit:mots':      { child: 'à comprendre un mot grâce au texte', adult: 'Sens d’un mot dans son contexte', icon: '💬' },
  'fr.comp_ecrit:ordre':     { child: 'à remettre un texte lu dans l’ordre', adult: 'Ordre des événements', icon: '🔢' },
  'fr.comp_ecrit:idee':      { child: 'à dire de quoi parle un texte', adult: 'Idée principale, titre, but du texte', icon: '🏷️' },
  'fr.comp_ecrit:genres':    { child: 'à reconnaître le genre d’un texte', adult: 'Genre et source d’un texte (conte, lettre, article, fable…)', icon: '📚' },
  'fr.comp_ecrit:documents': { child: 'à lire un document', adult: 'Lire un document : ses parties, deux documents à rapprocher', icon: '🗂️' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });
export const KINDS = Object.freeze(Object.keys(NOTIONS).map(id => id.split(':')[1]));

/* ================= DÉPLIAGE : TEXTS (les textes) et BANK (une entrée = une question) ================= */
const PLACES = { '+': 'para', '–': 'dit', '=': 'titre', '-': 'puce', '^': 'centre', '>': 'droite', _: 'scene', '/': 'vers', '*': 'strophe' };
/* une ligne de texte → { t, b, n? } ; [mot] et {mot} sont relevés dans marques, puis retirés */
function deplie(l, rang, marques) {
  const etape = /^(\d)\./.exec(l), b = etape ? 'etape' : PLACES[l[0]] || (/^\p{Lu}{2}.* – /u.test(l) ? 'theatre' : '');
  let t = frTypo(etape ? l.slice(2) : b && b !== 'dit' && b !== 'theatre' ? l.slice(1) : l);
  for (let m; (m = /([[{])(.+?)[\]}]/.exec(t));) {
    marques[m[1] === '[' ? 'reprise' : 'mot'] = { rang, debut: m.index, fin: m.index + m[2].length };
    t = t.slice(0, m.index) + m[2] + t.slice(m.index + m[0].length);
  }
  return Object.freeze({ t, b, ...(etape && { n: +etape[1] }) });
}
export const BANK = [];
export const TEXTS = Object.freeze([TEXTES_1, TEXTES_2, TEXTES_3].map(t => t.trim()).join('\n\n').replace(/'/g, '’').split('\n\n').map(bloc => {
  const [tete, ...lignes] = bloc.split('\n'), [, id, at, genre, title] = /^(\S+) (\S+) (\S+) (.+)$/.exec(tete), marques = {}, A = atLevel(at);
  const texte = { id, at, genre, title, A, lignes: Object.freeze(lignes.filter(l => l[0] !== '?').map((l, i) => deplie(l, i, marques))) };
  texte.questions = lignes.filter(l => l[0] === '?').map((l, i) => {
    const [, kind, rangs, prompt, choix, hint, explain] = /^\? (\w+) ([\d,]+) : (.+?)(?: > (.+?))? # (.+?) # (.+)$/.exec(l), notion = axis + ':' + kind;
    return { texte, kind, notion, A: Math.max(A, atLevel(NOTIONS[notion].at)), key: `${axis}:${id}:${i + 1}`, prompt, choix: choix ? choix.split(' | ') : [],
      indices: [...new Set(rangs.split(',').map(n => n - 1))], mot: marques[kind], hint, explain };
  });
  BANK.push(...texte.questions);
  return Object.freeze(texte);
}));
Object.freeze(BANK);

/* ================= TIRAGE ================= */
const EPS = 1e-9, PLANCHER = atLevel('CE1-P1');
export function gen(A, rng, opts = {}) {
  const { text, kind, notion, avoid = [], locked = [] } = opts || {}, vues = new Set(avoid), fermees = new Set(locked);
  const voulu = f => { const p = BANK.filter(f); return p.length ? p : BANK; };                /* type ou notion inconnus : tout */
  const demandees = notion ? voulu(e => e.notion === notion) : kind ? voulu(e => e.kind === kind) : BANK;
  let pool = demandees.filter(e => !fermees.has(e.notion));
  if (!pool.length) pool = demandees;                                  /* tout est verrouillé : on ignore le verrou */
  /* le texte en cours : sa question suivante */
  const suite = pool.find(e => e.texte.id === text && !vues.has(e.key));
  if (suite) return toItem(suite, rng);
  /* un nouveau texte : jamais lu, sinon avec une question nouvelle, sinon un autre que celui qui vient de finir */
  const vise = Math.min(A_MAX, Math.max(0, Number(A) || 0)), top = Math.max(vise, PLANCHER);
  const proches = pool.filter(e => e.A <= top + EPS), lus = new Set([...vues].map(k => String(k).split(':')[1]));
  if (proches.length) pool = proches;
  const essais = [e => !lus.has(e.texte.id), e => !vues.has(e.key), e => e.texte.id !== text];
  pool = essais.map(f => pool.filter(f)).find(p => p.length) || pool;
  /* trois fois sur quatre un texte de l'année, sinon une révision ; les plus proches de A d'abord */
  const annee = pool.filter(e => e.A > top - 1 + EPS), avant = pool.filter(e => e.A <= top - 1 + EPS);
  pool = !avant.length || (annee.length && rng.chance(0.75)) ? annee : avant;
  const premieres = pool.filter((e, i) => pool.findIndex(x => x.texte === e.texte) === i);
  const poids = e => (vise < PLANCHER ? (e.texte.A < PLANCHER ? 5 - 4 * vise : 1) : 1 / (0.25 + top - e.A));
  return toItem(rng.weighted(premieres, premieres.map(poids)), rng);
}

/* entrée de BANK → item (réponses mélangées, typographie) */
export function toItem(e, rng) {
  const { id, title, genre, lignes } = e.texte, choix = e.choix.map(frTypo);
  const item = {
    axis, kind: e.kind, ui: 'choix', notion: e.notion, notions: [e.notion], key: e.key, A: e.A,
    prompt: frTypo(e.prompt), answer: choix[0], hint: frTypo('Relis ce passage. ' + e.hint), explain: frTypo(e.explain), leitner: false,
    data: { text: id, title: frTypo(title), genre, lignes, indices: e.indices, ...(e.mot && { mot: e.mot }) }
  };
  if (e.kind === 'preuve') {
    Object.assign(item, { ui: 'geste', answer: String(e.indices[0]) });
    item.data.preuves = e.indices;
  } else if (e.kind === 'ordre') {
    Object.assign(item, { ui: 'tuiles', answer: choix });
    do item.data.tuiles = rng.shuffle(choix); while (choix.every((t, i) => t === item.data.tuiles[i]));       /* jamais déjà rangées */
  } else item.choices = rng.shuffle(choix).map(t => ({ label: t, value: t }));
  return item;
}
