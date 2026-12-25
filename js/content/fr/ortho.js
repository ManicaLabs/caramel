/* ============ ÉCRIRE DES MOTS — axe 'fr.ortho' · jeu « Les Lettres envolées » (js/games/envolees.js) ============
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe pour (A, graine), pour tout A ∈ [0 ; 5,6] (core/levels.js).
   La dictée de la semaine garde son générateur : opts.word ou opts.words → dictee.js, à l'identique.

   SOURCES (relues le 24/12/2026). Cycle 2 (BO n°41 du 31/10/2024, annexe 3, « Mémoriser l'orthographe ») et cycle 3 (BO n°16 du
   17/04/2025, annexe 1) : mots réguliers puis irréguliers fréquents, accents, valeurs de s, c et g, « m » devant m, b, p, lettre muette
   retrouvée par la famille (chat, chaton ; blanc, blanche ; sang, sanguin), mots invariables (tôt, aussitôt, plutôt), « copie différée »
   (CE2), régularités et formation des mots (CM). Seule l'année est donnée (src 'annee') : les périodes sont les nôtres, sauf au CP.
   Attendus et repères 2019 (Éduscol) : mots invariables dès le CP, « -gn, -euil, -oin » au CE1, « chronologie, chronomètre » au CM1,
   « ce/se ; c'est/s'est » au CM2. Aucun texte ne date les autres homophones : src 'courant' (progressions habituelles des classes).

   TYPES (clé 'fr.ortho:<kind>:<mot>:<groupe>' ; les notions portent un point : jamais une clé de la dictée, 'fr.ortho:<mot>')
     envol, dicte (tuiles) : data { mot, tuiles, fort, phrase, img } ; fort = rangs des lettres où l'on hésite, à montrer pendant le regard
                     puis à la fin. dicte : le mot n'est pas montré, il est dit ; écarté sans voix (opts.muet), où il devient un envol.
     trou (choix) : data { mot, trou: [début, fin[, phrase, img } ; les choix sont des lettres, jamais un mot.
     homophone (choix) : data { phrase } ; toutes les formes proposées existent. Petits mots (pareil.*) ou mots de sens différent (sens.*).
     phrase = { before, after }, le mot manque entre les deux ('' et '' : pas de phrase, il y a un dessin) ; img = dessin, CP et CE1.
   opts : avoid, kind, notion, locked, muet (voir moteur, maths/nombres.js). */

import { capFirst, frTypo, slug } from '../../core/util.js';
import { moteur, qcm } from '../maths/nombres.js';
import * as dictee from './dictee.js';
import { MOTS } from './mots-1.js';
import { PAREILS, TROUS } from './mots-2.js';
import { JUMEAUX } from './mots-3.js';
import { MOT } from './sons.js';

export const axis = 'fr.ortho';
export const KINDS = Object.freeze(['envol', 'dicte', 'trou', 'homophone']);

/* ================= CALENDRIER DES NOTIONS ================= */
/* mots.<groupe de MOTS>, trou.<groupe de TROUS>, pareil.<groupe de PAREILS>, sens.<groupe de JUMEAUX> : arrivée, famille, source, note */
const DATES = {
  'mots.simples':  ['CP-P1', 'courts', 'bo', 'mots réguliers « fréquents et transparents » en fin de période 1'],
  'trou.lettres':  ['CP-P1', 'courts', 'bo', 'une lettre, un son : confusions de lettres et de sons voisins'],
  'mots.sons':     ['CP-P2', 'digraphes', 'bo', 'dictées de mots « à partir de la période 2 »'],
  'trou.sons':     ['CP-P2', 'digraphes', 'bo', 'ou, on, an, in, oi, ch'],
  'mots.petits':   ['CP-P3', 'courts', '2019', 'mots fréquents et premiers mots invariables'],
  'mots.muettes':  ['CP-P3', 'muettes', 'bo', 'lettres muettes apprises « dès la fin de la période 2 »'],
  'trou.muettes':  ['CP-P4', 'muettes', 'annee', 'lettre muette par la famille (chat, chaton)'],
  'trou.mbp':      ['CP-P5', 'mbp', 'annee', '« m » devant m, b, p'],
  'mots.eau':      ['CE1-P1', 'graphies', 'annee', 'o, au, eau'],
  'trou.accents':  ['CE1-P1', 'accents', 'annee', 'tenir compte des accents'],
  'mots.ai':       ['CE1-P1', 'graphies', 'annee', 'è, ê, ai, ei'],
  'mots.eur':      ['CE1-P2', 'graphies', 'annee', 'eu, œu, -eur'],
  'trou.s':        ['CE1-P2', 'esse', 'annee', 's, ss, c, ç'],
  'mots.invar1':   ['CE1-P3', 'invariables', 'annee', 'tôt, bientôt, loin, près, toujours…'],
  'trou.muettes2': ['CE1-P3', 'muettes', 'annee', 'lettre muette par la famille (sang, sanguin)'],
  'mots.doubles1': ['CE1-P4', 'doubles', 'courant', 'consonnes doubles des mots fréquents'],
  'pareil.a':      ['CE1-P4', 'a', 'courant', 'a, à'],
  'pareil.et':     ['CE1-P5', 'et', 'courant', 'et, est'],
  'mots.ill':      ['CE2-P1', 'ill', '2019', '-ail, -eil, -euil, -ouille, -ille'],
  'trou.c':        ['CE2-P1', 'gue', 'annee', 'c, qu, k (valeur de c au programme dès le CE1)'],
  'mots.gn':       ['CE2-P2', 'gn', '2019', 'gn, oin, ien'],
  'trou.g':        ['CE2-P2', 'gue', 'annee', 'g, gu, ge, j (valeur de g au programme dès le CE1)'],
  'pareil.on':     ['CE2-P2', 'on', 'courant', 'on, ont'],
  'mots.irreg':    ['CE2-P3', 'irreguliers', 'annee', 'mots irréguliers fréquents'],
  'trou.il':       ['CE2-P3', 'ill', 'courant', '-ail ou -aille, selon le genre'],
  'pareil.son':    ['CE2-P3', 'son', 'courant', 'son, sont'],
  'mots.invar2':   ['CE2-P4', 'invariables', '2019', 'principaux mots invariables'],
  'pareil.ou':     ['CE2-P4', 'ou', 'courant', 'ou, où'],
  'mots.familles': ['CE2-P5', 'familles', 'annee', 'beau, beauté ; vite, vitesse'],
  'mots.doubles2': ['CM1-P1', 'doubles', 'annee', 'régularités : ap-, at-, ef-, dif-'],
  'pareil.ce':     ['CM1-P1', 'ce', 'courant', 'ce, se (attendu de fin de CM2)'],
  'mots.invar3':   ['CM1-P2', 'invariables', '2019', 'nouveaux mots invariables'],
  'trou.doubles':  ['CM1-P2', 'doubles', 'annee', 'consonne simple ou double'],
  'sens.courants': ['CM1-P2', 'jumeaux', 'annee', 'homonymes (CM) : mer, mère, maire'],
  'pareil.ces':    ['CM1-P2', 'ces', 'courant', 'ces, ses'],
  'mots.suffixes': ['CM1-P3', 'familles', 'annee', 'formation des mots : -tion, -ment, -eux, -age'],
  'trou.tion':     ['CM1-P3', 'tion', 'annee', '-tion, -ssion, -sion'],
  'pareil.la':     ['CM1-P4', 'la', 'courant', 'la, là, l’a'],
  'mots.grecs':    ['CM1-P4', 'grecs', '2019', 'ph, th, ch, y'],
  'pareil.cest':   ['CM1-P5', 'cest', 'courant', 'c’est, s’est (attendu de fin de CM2)'],
  'sens.noms':     ['CM1-P5', 'jumeaux', 'annee', 'cour, cours, court'],
  'mots.muettes2': ['CM2-P1', 'muettes', 'annee', 'consonnes muettes, h muet'],
  'trou.finales':  ['CM2-P1', 'finales', 'annee', 'noms en -é, -ée, -er'],
  'pareil.leur':   ['CM2-P1', 'leur', 'courant', 'leur, leurs'],
  'mots.finales':  ['CM2-P2', 'finales', 'annee', '-ée, -té, -oir, -oire, -ueil'],
  'trou.oir':      ['CM2-P2', 'finales', 'annee', 'noms en -oir, -oire'],
  'pareil.peu':    ['CM2-P2', 'peu', 'courant', 'peu, peut, peux'],
  'sens.fins':     ['CM2-P2', 'jumeaux', 'annee', 'cane, canne ; plutôt, plus tôt'],
  'mots.savants':  ['CM2-P3', 'grecs', '2019', 'étymologie : aqua, hémi, sc, -um'],
  'pareil.sans':   ['CM2-P3', 'sans', 'courant', 'sans, s’en, sent, cent'],
  'mots.pieges':   ['CM2-P4', 'irreguliers', 'annee', 'mots fréquents où l’on hésite'],
  'pareil.quel':   ['CM2-P4', 'quel', 'courant', 'quel, quelle, quels, quelles, qu’elle, qu’elles']
};
const fam = f => `${axis}:f.${f}`;
export const NOTIONS = Object.freeze(Object.fromEntries(Object.entries(DATES).map(([id, [at, f, src, note]]) => [`${axis}:${id}`, { at, fam: fam(f), src, note }])));
/* child complète « Tu n’as pas encore appris … en classe ? » */
const pareils = (...f) => { const l = f.map(x => `« ${x} »`), t = [l.slice(0, -1).join(', '), l.at(-1)].join(' et '); return { child: frTypo(t), adult: frTypo('Homophones : ' + f.join(', ')), icon: '👯' }; };
export const FAMILIES = Object.freeze(Object.fromEntries(Object.entries({
  courts:      { child: 'à écrire des mots courts', adult: 'Mots réguliers, mots fréquents', icon: '✏️' },
  digraphes:   { child: 'les sons de deux lettres, comme « ou » et « on »', adult: 'Sons de deux lettres : ou, on, an, in, oi, ch', icon: '🔤' },
  muettes:     { child: 'les lettres muettes', adult: 'Lettres muettes (chat, chaton)', icon: '🤫' },
  mbp:         { child: 'le « m » devant « b » et « p »', adult: '« m » devant m, b, p', icon: '🥁' },
  accents:     { child: 'les accents', adult: 'Accents sur le « e »', icon: '🎩' },
  graphies:    { child: 'toutes les façons d’écrire « o », « è » et « eu »', adult: 'Un son, plusieurs écritures : eau, ai, eu', icon: '⛵' },
  esse:        { child: 'quand écrire « s », « ss » ou « ç »', adult: 'Valeurs de s et de c : s, ss, c, ç', icon: '🐍' },
  gue:         { child: 'quand écrire « qu », « gu » ou « ge »', adult: 'Valeurs de c et de g : qu, gu, ge', icon: '🎸' },
  ill:         { child: 'les mots en « ail », « eil » et « euil »', adult: 'Mots en -ail, -eil, -euil, -ille', icon: '🐝' },
  gn:          { child: 'les sons « gn », « oin » et « ien »', adult: 'gn, oin, ien', icon: '⛰️' },
  invariables: { child: 'les mots invariables', adult: 'Mots invariables', icon: '🧊' },
  doubles:     { child: 'les lettres doubles', adult: 'Consonnes doubles', icon: '🎈' },
  irreguliers: { child: 'ces mots difficiles', adult: 'Mots irréguliers fréquents', icon: '🧩' },
  familles:    { child: 'à écrire un mot grâce à sa famille', adult: 'Mots d’une même famille, suffixes', icon: '🌳' },
  tion:        { child: 'les mots en « tion » et en « ssion »', adult: 'Mots en -tion, -ssion, -sion', icon: '➕' },
  grecs:       { child: 'les mots venus du grec et du latin', adult: 'Mots venus du grec et du latin : ph, th, ch, y, sc', icon: '🏛️' },
  finales:     { child: 'les fins de mots, comme « ée » et « oir »', adult: 'Fins de mots : -é, -ée, -er, -oir, -oire', icon: '🏁' },
  jumeaux:     { child: 'les mots qui se disent pareil, comme « mer » et « mère »', adult: 'Mots qui se disent pareil : mer, mère, maire', icon: '🌊' },
  a: pareils('a', 'à'), et: pareils('et', 'est'), on: pareils('on', 'ont'), son: pareils('son', 'sont'), ou: pareils('ou', 'où'),
  ce: pareils('ce', 'se'), ces: pareils('ces', 'ses'), cest: pareils('c’est', 's’est'), la: pareils('la', 'là', 'l’a'),
  leur: pareils('leur', 'leurs'), peu: pareils('peu', 'peut', 'peux'), sans: pareils('sans', 's’en', 'sent'), quel: pareils('quelle', 'qu’elle')
}).map(([f, d]) => [fam(f), { ...d, child: frTypo(d.child), adult: frTypo(d.adult) }])));
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });

/* ================= LECTURE DES BANQUES ================= */
const lignes = t => t.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
/* « m[ai]son » → le mot, les rangs entre crochets, son dessin */
function motDe(txt) {
  const [, corps, img] = /^([\p{L}[\]]+)(.*)$/u.exec(txt), fort = [];
  let mot = '', dedans = false;
  for (const x of corps) {
    if (x === '[' || x === ']') { dedans = x === '['; continue; }
    if (dedans) fort.push(mot.length);
    mot += x;
  }
  return { mot, fort, img: img || (MOT[mot] && MOT[mot].img) || '' };
}
const phraseDe = (p = '') => { const [before, after = ''] = frTypo(p).split('~'); return { before, after }; };
const complete = (p, x) => p.replace('~', x);
const cle = mot => slug(mot.replace('œ', 'oe'));
const dit = t => ({ t, c: true });
const petits = id => ['CP', 'CE1'].includes(DATES[id][0].split('-')[0]);      /* un dessin pour les petits, une phrase ensuite */

/* ================= ENVOL ET DICTÉE D'UN MOT ================= */
export const MOTS_LUS = Object.fromEntries(Object.entries(MOTS).map(([g, t]) => [g, lignes(t).map(([m, phrase, note, plus]) => (
  { ...motDe(m), phrase, note, plus: plus ? plus.split(' ') : [], ...(petits('mots.' + g) ? {} : { img: '' }) }))]));
/* jamais trois lettres du mot déjà à la suite, ni un gros mot par hasard */
const GROS = /con|cul|pute|bite|zob|pd|sex/;
function melange(rng, { mot, plus }) {
  let t = [];
  for (let i = 0; i < 40; i++) {
    t = rng.shuffle([...mot, ...plus]);
    const s = t.join('');
    if (!GROS.test(s) && ![...mot.slice(2)].some((_, k) => s.includes(mot.slice(k, k + 3)))) break;
  }
  return t;
}
const serre = t => t.replace(/([^\p{L}])((?:\p{L}, )+)(?=\p{L}(?!\p{L}))/gu, (m, avant, l) => avant + l.replaceAll(', ', ',\u00a0'));      /* « a, i » ne se coupe pas en fin de ligne */
/* une note qui contient tout le mot (« pour » et « quoi », « bon » et « té ») attend l'explication */
const aideMot = ({ mot, note }) => (!note ? `Il commence par « ${mot[0]} » et finit par « ${mot.at(-1)} ».`
  : [...note.matchAll(/« (.+?) »/g)].map(x => x[1]).join('') !== mot ? capFirst(serre(note)) + '.'
    : /^il vient/.test(note) ? 'Il vient d’un mot que tu sais déjà écrire. Lequel entends-tu au début ?' : 'Ce sont deux petits mots collés. Dis-les l’un après l’autre.');
const RETIENS = 'Retiens bien le mot, puis remets ses lettres.', ECOUTE = 'Écoute bien, puis écris le mot avec les lettres.';
const ecrire = (g, dicte) => ({
  kind: dicte ? 'dicte' : 'envol', notions: ['mots.' + g], ...(dicte ? { oral: true, w: 0.7 } : {}),
  make({ rng }) {
    const m = rng.pick(MOTS_LUS[g]), M = capFirst(m.mot), prompt = dicte ? ECOUTE : RETIENS;
    return {
      id: `${cle(m.mot)}:${g}`, ui: 'tuiles', prompt, say: [prompt, dit(M + '.'), dit(complete(m.phrase, m.mot))], answer: [...m.mot],
      hint: aideMot(m), explain: serre(`${M} : ${m.note ? m.note + '. On écrit ' : ''}${[...m.mot].join(', ')}.`),
      data: { mot: m.mot, tuiles: melange(rng, m), fort: m.fort, phrase: phraseDe(m.phrase), ...(m.img ? { img: m.img } : {}) }
    };
  }
});

/* ================= MOTS À TROU ================= */
export const TROUS_LUS = Object.fromEntries(Object.entries(TROUS).map(([g, t]) => [g, lignes(t).map(([m, autres, phrase, raison]) => {
  const { mot, fort, img } = motDe(m), a = fort[0], b = fort.at(-1) + 1;
  return { mot, trou: [a, b], bon: mot.slice(a, b), suite: mot[b] || '', autres: autres.split(' '), phrase, raison, img: phrase && !petits('trou.' + g) ? '' : img };
})]));
const ESSE = {
  s: 'entre deux voyelles, un seul « s » fait le son « z »', ss: 'entre deux voyelles, il faut deux « s » pour le son « s »',
  ç: 'devant « a » et « o », la cédille donne à « c » le son « s »', c: 'devant « e » et « i », « c » fait le son « s »'
};
const GENRE = 'Dis « un » ou « une » devant ce mot : est-il masculin ou féminin ?';
const nom = x => (/e$/.test(x.bon) ? 'c’est un nom féminin' : 'c’est un nom masculin');
/* pour chaque groupe : l'indice, puis la raison (après « Maison s’écrit avec « ai » : ») ; une raison écrite dans la banque passe devant */
const REGLES = {
  lettres:  [() => 'Dis le mot tout doucement, et écoute chaque son.', x => [...x.mot].join(', ')],
  sons:     [() => 'Dis le mot tout doucement, et écoute chaque son.', () => 'ces deux lettres font un seul son'],
  muettes:  [x => `Cherche un mot de la même famille : « ${x.raison} ».`, x => `on l’entend dans « ${x.raison} »`],
  accents:  [() => 'Entends-tu « é » comme dans « bébé », ou « è » comme dans « père » ? Certains mots ont un chapeau.', x => ({
    é: 'l’accent aigu fait le son « é »', è: 'l’accent grave fait le son « è »', ê: 'c’est un mot à chapeau, il faut le retenir', e: 'sans accent, comme dans « petit »' })[x.bon]],
  mbp:      [() => 'Regarde la lettre qui suit le trou : est-ce un « b », un « m » ou un « p » ?', x => `devant « ${x.suite} », on écrit « m », pas « n »`],
  s:        [x => (/s/.test(x.bon) ? 'Entre deux voyelles, un seul « s » fait le son « z ».' : 'Regarde la lettre qui suit : devant « a » et « o », « c » fait le son « k ».'), x => ESSE[x.bon]],
  c:        [x => (x.bon === 'k' ? 'Ce mot prend une lettre rare en français.' : x.mot === 'quatre' ? 'Pense aux nombres « quinze » et « quarante ».'
    : x.bon === 'qu' ? 'Devant « e » et « i », la lettre « c » fait le son « s ». Et la lettre « k » est rare en français.'
      : 'Regarde la lettre qui suit le trou. C’est seulement devant « e » et « i » que « c » fait le son « s ».'), x => (x.bon === 'qu' ? `devant « ${x.suite} », « c » ferait le son « s »` : 'le son « k » s’écrit le plus souvent « c »')],
  g:        [x => (x.bon === 'ge' ? 'Devant « a » et « o », « g » tout seul fait le son de « gare ». Que faut-il ajouter pour entendre « j » ?'
    : x.bon === 'j' ? 'Au début d’un mot, devant « a » et « o », quelle lettre fait le son « j » ?'
      : /[eiêé]/.test(x.suite) ? 'Devant « e » et « i », la lettre « g » toute seule fait le son « j ».'
        : 'Regarde la lettre qui suit le trou. C’est seulement devant « e » et « i » que « g » fait le son « j ».'), x => ({
    gu: `devant « ${x.suite} », le « u » garde le son de « gare »`, ge: `devant « ${x.suite} », le « e » donne à « g » le son « j »`,
    g: `devant « ${x.suite} », « g » fait déjà le son de « gare »`, j: 'au début d’un mot, on écrit « j » devant « a » et « o »' })[x.bon]],
  il:       [() => GENRE, nom],
  doubles:  [() => 'Pense à un mot de la même famille, ou qui commence pareil.'],
  tion:     [x => ({ t: 'Le plus souvent, cette fin s’écrit comme dans « addition ».', ss: 'Cette fin s’écrit comme dans « émission ».' })[x.bon]
    || (x.autres.includes('z') ? 'Tu entends le son « z ». Entre deux voyelles, quelle lettre fait très souvent ce son ?' : 'Après le « r », pas de lettre double. Et pense à « verser », ou à « course ».'),
    x => (x.bon === 't' ? 'c’est la façon la plus fréquente d’écrire cette fin' : 'entre deux voyelles, un seul « s » fait le son « z »')],
  finales:  [x => (/ti?$/.test(x.mot.slice(0, x.trou[0])) ? 'La fin « ée » est fréquente au féminin, mais rare après « t » et « ti ».' : GENRE), x => (x.bon === 'é' ? 'presque jamais de « e » après « té » et « tié », même au féminin' : 'c’est un nom féminin, et il ne finit pas par « té »')],
  oir:      [x => (x.raison ? 'Ce nom masculin fait partie des exceptions.' : GENRE), nom]
};
/* l'indice du groupe mènerait à la mauvaise réponse : « bonbon », « portefeuille », « montée », « sonore », « atelier »… */
const EXCEPTION = /exception|alors que|n’est pas un verbe|mais il vient/;
const PIEGE = 'Attention, ce mot est un piège : il ne s’écrit pas comme ceux qui lui ressemblent.';
const trou = g => ({
  kind: 'trou', notions: ['trou.' + g],
  make({ rng }) {
    const x = rng.pick(TROUS_LUS[g]), M = capFirst(x.mot), [piste, regle] = REGLES[g.replace('2', '')], prompt = 'Qu’est-ce qui manque dans ce mot ?';
    const c = v => ({ value: v, label: v }), raison = x.raison && !/^muettes/.test(g) ? x.raison : regle(x);
    return {
      id: `${cle(x.mot)}:${g}`, ui: 'choix', prompt, say: [prompt, dit(M + '.'), ...(x.phrase ? [dit(complete(x.phrase, x.mot))] : [])],
      answer: x.bon, choices: qcm(rng, c(x.bon), x.autres.map(c)), nommer: false, hint: g !== 'oir' && EXCEPTION.test(x.raison) ? PIEGE : piste(x), explain: `${M} s’écrit avec « ${x.bon} » : ${raison}.`,
      data: { mot: x.mot, trou: x.trou, phrase: phraseDe(x.phrase), ...(x.img ? { img: x.img } : {}) }
    };
  }
});

/* ================= PETITS MOTS PAREILS ================= */
export const PAREILS_LUS = Object.fromEntries(Object.entries(PAREILS).map(([g, formes]) => [g, Object.entries(formes).flatMap(([f, t]) =>
  lignes(t).map(([phrase]) => ({ forme: f.replace('*', ''), cas: f, phrase, nom: /~ (\p{L}+)/u.exec(phrase)?.[1] })))]));
/* l'indice du groupe, puis pour chaque forme la raison (après « a » …) et, s'il existe, le mot à mettre à la place pour vérifier */
const QUEL = { quel: 'masculin singulier', quelle: 'féminin singulier', quels: 'masculin pluriel', quelles: 'féminin pluriel' };
const accord = f => [x => `s’accorde avec « ${x.nom} », ${QUEL[f]}`];
const TRUCS = {
  a: ['Essaie de dire « avait » à la place.', { a: ['n’a pas d’accent : on peut dire « avait »', 'avait'], à: ['prend un accent : on ne peut pas dire « avait »'] }],
  et: ['Essaie de dire « était » à la place.', { est: ['convient : on peut dire « était »', 'était'], et: ['convient : on peut dire « et puis »', 'et puis'] }],
  on: ['Essaie de dire « avaient » à la place.', { ont: ['convient : on peut dire « avaient »', 'avaient'], on: ['convient : on peut dire « il »', 'il'] }],
  son: ['Essaie de dire « étaient » à la place.', { sont: ['convient : on peut dire « étaient »', 'étaient'], son: ['convient : on peut dire « mon »', 'mon'] }],
  ou: ['Essaie de dire « ou bien » à la place.', { ou: ['n’a pas d’accent : on peut dire « ou bien »', 'ou bien'], où: ['prend un accent : il indique un lieu'] }],
  ce: ['Regarde le mot qui suit : est-ce un nom ou un verbe ?', { se: [x => `est devant un verbe, « ${x.nom} »`], ce: [x => `est devant un nom, « ${x.nom} » : on montre quelque chose`] }],
  ces: ['Demande-toi si on montre quelque chose, ou si on parle des siens.', { ses: ['veut dire « les siens » ou « les siennes »'], ces: ['sert à montrer : « ceux-là », « celles-là »'] }],
  cest: ['Essaie de dire « cela est » à la place.', { 'c’est': ['convient : on peut dire « cela est »'], 's’est': ['convient : avec « je », on dirait « je me suis »'] }],
  la: ['Essaie de dire « ici », puis « l’avait », à la place.', { la: ['n’a pas d’accent : au pluriel, on dirait « les »'], là: ['prend un accent : on peut dire « ici »'], 'l’a': ['convient : on peut dire « l’avait »', 'l’avait'] }],
  leur: ['Ce mot va-t-il avec un verbe, un nom au singulier ou un nom au pluriel ?', {
    leurs: [x => `prend un « s », car « ${x.nom} » est au pluriel`], leur: [x => `n’a pas de « s », car « ${x.nom} » est au singulier`], 'leur*': ['ne prend jamais de « s » avec un verbe : il veut dire « à eux » ou « à elles »'] }],
  peu: ['Essaie de dire « pouvait » ou « pouvais » à la place.', {
    peut: ['convient : on peut dire « pouvait »', 'pouvait'], peux: ['finit par « x » avec « je » et « tu » : on peut dire « pouvais »', 'pouvais'], peu: [x => (/un ~/.test(x.phrase) ? 'convient : « un peu », c’est une petite quantité, ou un petit moment' : 'veut dire « pas beaucoup »')] }],
  sans: ['Cherche le sens : le contraire d’« avec », « sentir », le nombre 100, ou « je m’en » avec « je » ?', {
    sans: ['est le contraire d’« avec »'], 's’en': ['convient : avec « je », on dirait « je m’en »'], sent: ['vient du verbe « sentir » : on peut dire « sentait »', 'sentait'], cent: ['est le nombre 100'] }],
  quel: ['Essaie de dire « qu’il » ou « qu’ils » à la place. Sinon, cherche le nom qui suit.', {
    quel: accord('quel'), quelle: accord('quelle'), quels: accord('quels'), quelles: accord('quelles'),
    'qu’elle': ['convient : on peut dire « qu’il »', 'qu’il'], 'qu’elles': ['convient : on peut dire « qu’ils »', 'qu’ils'] }]
};
/* les autres formes proposées, les plus tentantes d'abord (sans précision : toutes celles du groupe) */
const TENTANTES = {
  ces: ['ses', 'ces', 'c’est', 's’est'], cest: ['c’est', 's’est', 'ces', 'ses'],
  quel: { quel: ['quelle', 'qu’elle', 'quels'], quelle: ['qu’elle', 'quel', 'quelles'], quels: ['quel', 'quelles', 'qu’elles'], quelles: ['quelle', 'qu’elles', 'quels'],
    'qu’elle': ['quelle', 'quel', 'qu’elles'], 'qu’elles': ['quelles', 'qu’elle', 'quelle'] }
};
const pareil = g => ({
  kind: 'homophone', notions: ['pareil.' + g], w: 1.2,
  make({ rng }) {
    const x = rng.pick(PAREILS_LUS[g]), prompt = 'Que faut-il écrire dans la phrase ?', c = v => ({ value: v, label: v });
    const [raison, essai] = TRUCS[g][1][x.cas], autres = (TENTANTES[g] && TENTANTES[g][x.forme]) || TENTANTES[g] || Object.keys(PAREILS[g]).filter(f => !f.endsWith('*'));
    return {
      id: `${g}.${PAREILS_LUS[g].indexOf(x)}`, ui: 'choix', prompt, say: [prompt, dit(complete(x.phrase, x.forme))], answer: x.forme,
      choices: qcm(rng, c(x.forme), autres.map(c)), nommer: false, hint: TRUCS[g][0],
      explain: `« ${x.forme} » ${typeof raison === 'string' ? raison : raison(x)}.` + (essai ? ' ' + complete(x.phrase, essai) : ''),
      data: { phrase: phraseDe(x.phrase) }
    };
  }
});

/* ================= MOTS DE SENS DIFFÉRENT ================= */
export const JUMEAUX_LUS = Object.fromEntries(Object.entries(JUMEAUX).map(([g, t]) => [g, t.trim().split('\n\n').flatMap(bloc => {
  const famille = lignes(bloc).map(([forme, sens, ...phrases]) => ({ forme, sens, phrases }));
  return famille.flatMap(({ forme, sens, phrases }, k) => phrases.map((phrase, i) => ({ id: `${cle(famille[0].forme)}:${g}${k}${i}`, forme, sens, phrase, famille })));
})]));
const jumeau = g => ({
  kind: 'homophone', notions: ['sens.' + g], w: 1.2,
  make({ rng }) {
    const x = rng.pick(JUMEAUX_LUS[g]), prompt = 'Que faut-il écrire dans la phrase ?', c = v => ({ value: v, label: v }), dire = m => `« ${m.forme} » : ${m.sens}.`;
    const autres = x.famille.filter(m => m.forme !== x.forme);
    return {
      id: x.id, ui: 'choix', prompt, say: [prompt, dit(complete(x.phrase, x.forme))], answer: x.forme, choices: qcm(rng, c(x.forme), autres.map(m => c(m.forme))), nommer: false,
      hint: `Ces mots se disent pareil. Lequel a ce sens : ${x.sens} ?`, explain: autres.map(dire).reduce((t, d) => (t.length + d.length < 158 ? t + ' ' + d : t), dire(x)),
      data: { phrase: phraseDe(x.phrase) }
    };
  }
});

/* ================= TIRAGE ================= */
const tirer = moteur(axis, NOTIONS, [
  ...Object.keys(MOTS).flatMap(g => (g === 'simples' ? [ecrire(g)] : [ecrire(g), ecrire(g, true)])),      /* pas de dictée avant la période 2 du CP */
  ...Object.keys(TROUS).map(trou), ...Object.keys(PAREILS).map(pareil), ...Object.keys(JUMEAUX).map(jumeau)
]);
export function gen(A, rng, opts) {
  const o = opts || {};
  if (o.word || o.words) return dictee.gen(A, rng, o);
  return tirer(A, rng, o.muet && o.kind === 'dicte' ? { ...o, kind: 'envol' } : o);
}
