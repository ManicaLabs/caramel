/* ============ LES SONS, LES LETTRES ET LES SYLLABES (v2.15) · jeu « Le train des sons » (CDC v2 §6, jeux 2 et 3) ============
   Module pur (aucun DOM). Une banque de mots imagés et quatre générateurs, un par compétence (js/content/index.js) :
     PHONO        fr.phono        à l'oreille : compter les syllabes, situer une syllabe, ce qui commence ou finit pareil, recoller
     LETTRES      fr.lettres      le nom des lettres, la petite et la grande, la première lettre d'un mot, les lettres qui manquent
     ECRIRE_SYLL  fr.ecrire_syll  écrire la première syllabe d'un mot avec des lettres-wagons
     DECODAGE     fr.decodage     lire un mot (→ image), le retrouver (image → mot), remettre ses syllabes dans l'ordre

   ---------- LA BANQUE (MOTS) ----------
   Une ligne = image, syllabes écrites, syllabes entendues (« = » : pareil), difficulté de lecture :
     1 = une lettre, un son (vélo) · 2 = ou, on, an, in, oi, ch, lettre muette (mouton) · 3 = eau, au, ai, deux consonnes de
     suite, s qui fait « z », c qui fait « s » (chapeau) · 4 = long, ou graphie rare (éléphant).
   Syllabes entendues, écrites comme elles se disent : é è a i o u ou an on in eu, e = le « e » de « le », k g (dur) j ch gn y w.
   Dernière syllabe entendue en « e » (lu-ne, to-ma-te) : une syllabe à l'écrit, aucune à l'oreille selon les régions ; ces mots
   ne servent donc jamais à compter, situer, recoller ni faire rimer (m.muet).
   Images : emoji 12 ou avant (téléphones anciens), un seul nom d'enfant possible ; la voix nomme toujours l'image.
   Pas de mot dont une syllabe, seule sur une tuile ou dite à part, est un gros mot (flocon, balcon).

   ---------- ITEM ----------
   Contrat commun (axis, kind, key, A, prompt, answer, choices, hint, explain, leitner: false, notion). En plus :
     ui    'choix' (toucher une réponse) | 'wagon' (toucher un wagon, answer = son rang) | 'tuiles' (remplir les wagons dans
           l'ordre : data.tuiles mélangées, answer = tableau)
     say, hintSay, explainSay, rightSay : suite de phrases à dire, chacune dans l'inventaire de la voix (js/content/voice-lines.js) ;
           { t, c: true } = le CONTENU de l'exercice (dit même si la lecture des consignes est sur Non), chaîne = une consigne
     data  { mot (de la banque), look: 'image' | 'mot' | 'lettre' | 'texte', … }
     choices[].mot : la réponse est une image (le mot de la banque) ; sinon label est du texte
   opts.muet (aucune voix possible) : seulement les questions qui se comprennent sans rien entendre.
   Périodes : programme de cycle 2 (BO n°41 du 31/10/2024) — conscience phonologique et correspondances graphème-phonème au CP,
   « l'essentiel des graphèmes enseigné avant la fin du CP » ; révision et graphies rares au CE1. */

import { frList, frTypo } from '../../core/util.js';

/* ---------- banque ---------- */
export const MOTS = Object.freeze(`
🐱 chat cha 2
🐺 loup lou 2
🐻 ours = 3
🍚 riz ri 2
👃 nez né 2
🍞 pain pin 3
✋ main min 3
🦷 dent dan 3
🛏️ lit li 2
🚌 bus = 2
🐓 coq kok 3
🔥 feu = 2
🚂 train trin 3
🎒 sac sak 1
🌸 fleur = 3
🔑 clé klé 2
🥛 lait lè 3
🍯 miel myèl 3
🥬 chou = 2
💪 bras bra 3
🎩 cha-peau cha-po 3
⛵ ba-teau ba-to 3
🎂 gâ-teau ga-to 3
🎁 ca-deau ka-do 3
🏰 châ-teau cha-to 3
🔨 mar-teau mar-to 3
🧥 man-teau man-to 3
🐫 cha-meau cha-mo 3
🚩 dra-peau dra-po 3
🐦 oi-seau wa-zo 3
🖌️ pin-ceau pin-so 3
🖼️ ta-bleau ta-blo 3
✂️ ci-seaux si-zo 4
🐂 tau-reau to-ro 3
🐰 la-pin = 2
🌲 sa-pin = 2
🐤 pous-sin pou-sin 3
🐑 mou-ton = 2
🐷 co-chon ko-chon 2
🍬 bon-bon = 2
🎈 bal-lon ba-lon 2
🍈 me-lon = 2
🍋 ci-tron si-tron 3
🐉 dra-gon = 3
🐟 pois-son pwa-son 3
🐭 sou-ris sou-ri 2
🦆 ca-nard ka-nar 2
🦊 re-nard re-nar 2
🦉 hi-bou i-bou 2
🚲 vé-lo = 1
🏍️ mo-to = 1
🤖 ro-bot ro-bo 2
🐼 pan-da = 2
👶 bé-bé = 1
☕ ca-fé ka-fé 1
🏠 mai-son mè-zon 3
☀️ so-leil so-lèy 4
✏️ cra-yon krè-yon 4
🐍 ser-pent sèr-pan 3
🚚 ca-mion ka-myon 3
✈️ a-vion a-vyon 3
🍇 rai-sin rè-zin 3
🧹 ba-lai ba-lè 3
🧺 pa-nier pa-nyé 3
🥁 tam-bour tan-bour 3
🐬 dau-phin do-fin 4
🦈 re-quin re-kin 4
🐧 pin-gouin pin-gwin 4
🥐 crois-sant krwa-san 4
🧼 sa-von = 2
🚃 wa-gon va-gon 3
🚀 fu-sée fu-zé 3
🕯️ bou-gie bou-ji 3
🧸 nou-nours = 2
🚜 trac-teur trak-teur 3
🐜 four-mi = 2
🐢 tor-tue tor-tu 2
🌵 cac-tus kak-tus 2
🌋 vol-can vol-kan 2
🦀 cra-be kra-be 3
🔔 clo-che klo-che 3
🧊 gla-çon gla-son 3
🦩 fla-mant fla-man 3
⏰ ré-veil ré-vèy 4
🚕 ta-xi tak-si 3
🦎 lé-zard lé-zar 2
👖 pan-ta-lon = 2
🦋 pa-pi-llon pa-pi-yon 3
🐘 é-lé-phant é-lé-fan 4
🦔 hé-ris-son é-ri-son 3
🍄 cham-pi-gnon chan-pi-gnon 4
🐌 es-car-got ès-kar-go 3
🦘 kan-gou-rou = 2
🐨 ko-a-la = 1
🍫 cho-co-lat cho-ko-la 2
🍍 a-na-nas a-na-na 2
☂️ pa-ra-pluie pa-ra-plui 4
⛱️ pa-ra-sol = 1
🕷️ a-rai-gnée a-rè-gné 4
🐿️ é-cu-reuil é-ku-reuy 4
🦜 per-ro-quet pè-ro-kè 4
🥑 a-vo-cat a-vo-ka 2
🥦 bro-co-li bro-ko-li 3
👘 ki-mo-no = 2
🚰 ro-bi-net ro-bi-nè 2
📺 té-lé-vi-sion té-lé-vi-zyon 4
🦏 rhi-no-cé-ros ri-no-sé-ros 4
💻 or-di-na-teur = 4
🌙 lu-ne = 1
🍅 to-ma-te = 1
🍌 ba-na-ne = 1
🥗 sa-la-de = 1
👗 ro-be = 1
🏫 é-co-le é-ko-le 1
🌹 ro-se ro-ze 2
🍎 pom-me po-me 2
🥕 ca-rot-te ka-ro-te 2
🦒 gi-ra-fe ji-ra-fe 2
🧳 va-li-se va-li-ze 2
🎸 gui-ta-re gi-ta-re 3
🍒 ce-ri-se se-ri-ze 3
🐯 ti-gre = 3
🦓 zè-bre = 3
🐐 chè-vre = 3
🐮 va-che = 2
🐔 pou-le = 2
🦄 li-cor-ne li-kor-ne 3
🐳 ba-lei-ne ba-lè-ne 3
⭐ é-toi-le é-twa-le 2
🚗 voi-tu-re vwa-tu-re 2
🚪 por-te = 2
🏭 u-si-ne u-zi-ne 2
🧀 fro-ma-ge fro-ma-je 3
👑 cou-ron-ne kou-ro-ne 3
🐊 cro-co-di-le kro-ko-di-le 3
🦛 hip-po-po-ta-me i-po-po-ta-me 4
☎️ té-lé-pho-ne té-lé-fo-ne 4
👻 fan-tô-me fan-to-me 3
🍓 frai-se frè-ze 3
🍐 poi-re pwa-re 2
🏔️ mon-ta-gne = 3
👟 chaus-su-re cho-su-re 3
`.trim().split('\n').map(line => {
  const [img, ecrit, dit, n] = line.split(' ');
  const syl = ecrit.split('-'), son = (dit === '=' ? ecrit : dit).split('-');
  return Object.freeze({ img, w: syl.join(''), syl: Object.freeze(syl), son: Object.freeze(son), n: Number(n), muet: syl.length > 1 && /e$/.test(son[son.length - 1]) });
}));
export const MOT = Object.freeze(Object.fromEntries(MOTS.map(m => [m.w, m])));

/* sons d'une syllabe entendue : « cha » → ['ch', 'a'] ; et lettres d'une syllabe écrite : « mou » → ['m', 'ou'] */
const SONS = /ch|gn|ou|an|on|in|eu|[a-zéè]/g;
const GRAPHIES = /eau|ch|gn|ph|ou|on|an|in|oi|au|ai|eu|[a-zàâéèêëîïôûüç]/g;
export const sonsDe = s => s.match(SONS) || [];
export const graphiesDe = s => s.match(GRAPHIES) || [];
const debutDe = m => sonsDe(m.son[0])[0];               /* premier son du mot */
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const coupe = m => m.syl.join('\u00A0·\u00A0');            /* « me · lon », jamais coupé en bout de ligne */

/* ---------- ce que la voix dit (chaque phrase est un clip : js/content/voice-lines.js) ---------- */
const mot = m => ({ t: cap(m.w) + '.', c: true });
const syl = s => ({ t: cap(s) + '.', c: true });          /* majuscule : après « … », une nouvelle phrase */
const lettre = l => ({ t: 'La lettre ' + l + '.', c: true });
const morceaux = m => m.son.map(syl);
/* consignes, indices et conclusions dits par le jeu */
export const PHRASES = Object.freeze({
  compte: 'Combien de syllabes entends-tu ?', compteAide: 'Dis le mot en frappant dans tes mains.',
  n1: 'Une syllabe !', n2: 'Deux syllabes !', n3: 'Trois syllabes !', n4: 'Quatre syllabes !',
  place: 'Touche le wagon où tu entends…', placeAide: 'Écoute chaque morceau du mot.',
  debut: 'Quel mot commence pareil ?', debutAide: 'Dis le mot, et écoute bien le tout début.', debutOui: 'Ils commencent pareil !',
  fin: 'Quel mot finit pareil ?', finAide: 'Écoute la fin du mot.', finOui: 'Ils finissent pareil !',
  son: 'Quel mot commence par le même son ?', sonAide: 'Dis le début de chaque mot : ta bouche fait-elle pareil ?', sonOui: 'Ils commencent par le même son !',
  fusion: 'Recolle les morceaux : quel est le mot ?', fusionAide: 'Dis les morceaux sans t’arrêter.',
  nom: 'Touche la lettre que tu entends.', nomAide: 'Écoute encore le nom de la lettre.', forme: 'Regarde bien sa forme.',
  casse: 'Touche la même lettre, en petit.', casseAide: 'Dis son nom : quelle petite lettre a le même nom ?',
  initiale: 'Par quelle lettre commence ce mot ?',
  trou: 'Quelles lettres manquent ?', trouUne: 'Quelle lettre manque ?', trouAide: 'Dis le mot tout doucement, et écoute chaque son.', lettres: 'Regarde bien les lettres.',
  syllabe: 'Écris le début du mot.', syllabeAide: 'Dis le début du mot, et écoute chaque son.',
  lire: 'Lis le mot, puis touche son image.', lireAide: 'Lis chaque syllabe, puis recolle-les.', lireAideUne: 'Lis les sons un par un, puis dis-les d’un seul coup.',
  trouver: 'Touche le bon mot.', trouverAide: 'Regarde bien le début et la fin du mot.',
  ordre: 'Remets les syllabes dans l’ordre.', ordreAide: 'Dis le mot : quelle syllabe vient en premier ?'
});
const P = PHRASES;
export const SYLLABES = Object.freeze([...new Set(MOTS.flatMap(m => m.son))].sort());
export const LETTRES_DITES = Object.freeze([...'abcdefghijklmnopqrstuvwxyz']);

/* ---------- outils ---------- */
const clampA = A => Math.min(5.6, Math.max(0, Number(A) || 0));
const toSet = v => (v instanceof Set ? v : new Set(Array.isArray(v) ? v : []));
const T = s => frTypo(s);
const NIV = [0, 0.2, 0.45, 0.8, 1.2];                    /* difficulté de lecture → niveau A */
/* ce qu'on sait lire à ce niveau, le plus récent d'abord */
const lisibles = (A, filtre) => {
  const ok = MOTS.filter(m => filtre(m) && NIV[m.n] <= Math.max(A, NIV[1]) + 1e-9);
  const top = Math.max(...ok.map(m => m.n));
  return { ok, neufs: ok.filter(m => m.n >= top - 1) };
};
const base = (axis, kind, notion, A, key, o) => ({ axis, kind, notion: axis + ':' + notion, notions: [axis + ':' + notion], key: axis + ':' + kind + ':' + key, A: Math.round(A * 100) / 100, leitner: false, ...o });
const images = (rng, list) => rng.shuffle(list).map(m => ({ label: m.w, value: m.w, mot: m }));
/* un nounours est aussi un ours, et l'image du chou ressemble à une salade : jamais ensemble deux images que le même mot peut nommer */
const AUSSI = { ours: 'nounours panda', oiseau: 'canard hibou perroquet poule coq poussin flamant pingouin', poule: 'coq', vache: 'taureau', salade: 'chou', poisson: 'requin', fleur: 'rose', voiture: 'taxi', train: 'wagon', montagne: 'volcan', robe: 'kimono' };
const memeNom = (a, b) => a === b || [[a, b], [b, a]].some(([x, y]) => (AUSSI[x.w] || '').split(' ').includes(y.w));
/* k mots tirés dans la liste, tous différents et d'accord entre eux deux à deux */
function autres(rng, list, k, ok, pris = []) {
  const out = [];
  for (const m of rng.shuffle(list)) {
    if (out.length === k) break;
    if (![...pris, ...out].some(x => memeNom(x, m)) && ok(m, out)) out.push(m);
  }
  return out;
}
/* gen d'une compétence : un type de question tiré selon son poids au niveau A, puis une question pas encore servie */
function generateur(axis, KINDS, faire) {
  return function gen(A, rng, opts = {}) {
    const a = clampA(A), avoid = toSet(opts.avoid), locked = toSet(opts.locked);
    const dispo = (muet, verrou) => Object.keys(KINDS).filter(k => KINDS[k].lo <= a + 1e-9 && (!muet || KINDS[k].muet) && (!verrou || !locked.has(axis + ':' + KINDS[k].notion)));
    const kinds = opts.kind && KINDS[opts.kind] ? [opts.kind] : [dispo(opts.muet, true), dispo(opts.muet, false)].find(l => l.length) || [Object.keys(KINDS)[0]];
    let it = null;
    for (let i = 0; i < 40; i++) {
      const kind = rng.weighted(kinds, kinds.map(k => KINDS[k].poids));
      const x = faire[kind](Math.max(a, KINDS[kind].lo), rng);
      if (!x) continue;
      it = x;
      if (!avoid.has(x.key)) break;
    }
    return it;
  };
}

/* ================= fr.phono : à l'oreille ================= */
const ORAL = MOTS.filter(m => !m.muet);
/* une image différente de celles déjà prises par le début ET par la fin : une seule bonne réponse, quoi qu'on compare */
const finDe = m => { const s = sonsDe(m.son[m.son.length - 1]); return s[s.length - 1]; };
const PHONO_KINDS = {
  compte: { lo: 0, poids: 3, notion: 'compter', muet: true },
  fusion: { lo: 0, poids: 2, notion: 'recoller' },
  debut: { lo: 0, poids: 3, notion: 'syllabe', muet: true },
  place: { lo: 0.1, poids: 2, notion: 'situer' },
  fin: { lo: 0.2, poids: 2, notion: 'rime' },
  son: { lo: 0.25, poids: 2, notion: 'son' }
};
/* bout : ce qu'on entend pareil, tel qu'on l'écrit ; dits : les syllabes où on l'entend (une consonne ne se dit pas seule) */
const comparer = (kind, ref, bon, faux, rng, A, bout, ...dits) => base('fr.phono', kind, PHONO_KINDS[kind].notion, A, ref.w + '-' + bon.w, {
  ui: 'choix', prompt: P[kind], say: [mot(ref), P[kind]], answer: bon.w, choices: images(rng, [bon, ...faux]), nommer: true,
  hint: P[kind + 'Aide'], hintSay: [P[kind + 'Aide'], kind === 'son' ? mot(ref) : dits[0]],
  explain: T(cap(ref.w) + ', ' + bon.w + ' : on entend « ' + bout + ' » ' + (kind === 'fin' ? 'à la fin' : 'au début') + ' des deux.'), explainSay: [mot(ref), mot(bon), P[kind + 'Oui'], ...dits],
  rightSay: [mot(ref), mot(bon)], data: { mot: ref, look: 'image' }
});
const PHONO_GEN = {
  compte(A, rng) {
    const max = A < 0.3 ? 3 : 4;
    const n = rng.weighted([1, 2, 3, 4].slice(0, max), [1, 3, 3, 2].slice(0, max));
    const m = rng.pick(ORAL.filter(x => x.syl.length === n));
    return base('fr.phono', 'compte', 'compter', [0, 0.1, 0, 0.15, 0.35][n], m.w, {
      ui: 'choix', prompt: 'Combien de syllabes ?', say: [mot(m), P.compte], answer: n,
      choices: [1, 2, 3, 4].slice(0, max).map(v => ({ label: String(v), value: v })),
      hint: P.compteAide, hintSay: [P.compteAide, ...morceaux(m)],
      explain: T(cap(m.w) + ' : ' + coupe(m) + '. ' + P['n' + n]), explainSay: [...morceaux(m), P['n' + n]], rightSay: [...morceaux(m), P['n' + n]],
      data: { mot: m, look: 'image' } });
  },
  fusion(A, rng) {
    const m = rng.pick(ORAL.filter(x => x.syl.length === (A < 0.3 || rng.chance(0.5) ? 2 : 3)));
    const pres = autres(rng, ORAL.filter(x => x.son[0] === m.son[0] || finDe(x) === finDe(m)), 1, () => true, [m]);
    const faux = [...pres, ...autres(rng, ORAL.filter(x => x.syl.length > 1), 2, () => true, [m, ...pres])];
    return base('fr.phono', 'fusion', 'recoller', m.syl.length === 2 ? 0.05 : 0.25, m.w, {
      ui: 'choix', prompt: 'Quel mot as-tu entendu ?', say: [P.fusion, ...morceaux(m)], answer: m.w, choices: images(rng, [m, ...faux].slice(0, 3)),
      hint: P.fusionAide, hintSay: [P.fusionAide, ...morceaux(m)],
      explain: T(coupe(m) + ' : ' + m.w + ' !'), explainSay: [...morceaux(m), mot(m)], rightSay: [mot(m)], data: { mot: m, look: 'oreille' } });
  },
  debut(A, rng) {
    const ref = rng.pick(MOTS.filter(m => m.syl.length > 1 && MOTS.some(x => x !== m && x.syl.length > 1 && x.son[0] === m.son[0])));
    const bon = rng.pick(MOTS.filter(x => x !== ref && x.syl.length > 1 && x.son[0] === ref.son[0]));
    const faux = autres(rng, MOTS, 2, x => debutDe(x) !== debutDe(ref) && finDe(x) !== finDe(ref), [ref, bon]);
    /* cadeau, canard : « ca » ; poisson, poire : « poi » ; cochon, koala : « ko » */
    return comparer('debut', ref, bon, faux, rng, 0.1, ref.syl[0] === bon.syl[0] ? ref.syl[0] : ref.son[0].replace('wa', 'oi'), syl(ref.son[0]));
  },
  place(A, rng) {
    /* une syllabe qu'on n'entend que là : pas le « a » de a-vo-cat, qu'on entend aussi dans « ca » */
    const rangs = x => x.son.map((s, i) => i).filter(i => !x.son.some((t, j) => j !== i && t.includes(x.son[i])));
    const m = rng.pick(ORAL.filter(x => (x.syl.length === 2 || (x.syl.length === 3 && A >= 0.2)) && rangs(x).length > 1));
    const i = rng.pick(rangs(m));
    return base('fr.phono', 'place', 'situer', m.syl.length === 2 ? 0.1 : 0.3, m.w + '-' + i, {
      ui: 'wagon', prompt: 'Où entends-tu cette syllabe ?', say: [mot(m), P.place, syl(m.son[i])], answer: i,
      hint: P.placeAide, hintSay: [P.placeAide, ...morceaux(m)],
      explain: T(coupe(m) + ' : c’est le wagon ' + (i + 1) + '.'), explainSay: morceaux(m), rightSay: [...morceaux(m), mot(m)],
      data: { mot: m, look: 'image', rang: i } });
  },
  fin(A, rng) {
    const long = ORAL.filter(m => m.syl.length > 1), last = m => m.son[m.son.length - 1];
    const ref = rng.pick(long.filter(m => long.some(x => x !== m && last(x) === last(m))));
    const bon = rng.pick(long.filter(x => x !== ref && last(x) === last(ref)));
    const faux = autres(rng, ORAL, 2, x => finDe(x) !== finDe(ref), [ref, bon]);
    return comparer('fin', ref, bon, faux, rng, 0.25, last(ref), syl(last(ref)));
  },
  son(A, rng) {
    /* même premier son, mais pas la même syllabe : chat et chou */
    const pair = (x, m) => x !== m && debutDe(x) === debutDe(m) && x.son[0] !== m.son[0];
    const ref = rng.pick(MOTS.filter(m => /^(ch|[bdfgjklmnprstvz])/.test(m.son[0]) && MOTS.some(x => pair(x, m))));
    const bon = rng.pick(MOTS.filter(x => pair(x, ref)));
    const faux = autres(rng, MOTS, 2, x => debutDe(x) !== debutDe(ref) && finDe(x) !== finDe(ref), [ref, bon]);
    return comparer('son', ref, bon, faux, rng, 0.35, debutDe(ref), syl(ref.son[0]), syl(bon.son[0]));
  }
};

/* ================= fr.lettres : lettres et sons ================= */
/* lettres qu'on confond : par la forme (b d p q), par le nom (g j) ou par le son (f v) */
const PROCHES = { a: 'eoc', b: 'dpq', c: 'oea', d: 'bpq', e: 'aco', f: 'tlv', g: 'jqp', h: 'nkb', i: 'jlt', j: 'gil', k: 'hxr', l: 'itf', m: 'nuw', n: 'mur', o: 'aec', p: 'qbd', q: 'pgd', r: 'nvt', s: 'zxc', t: 'fdl', u: 'nvm', v: 'uwy', w: 'vmu', x: 'ksz', y: 'vgx', z: 'sxn' };
const RARES = 'kwxyzqh';
/* graphies par paliers ; deux graphies du même son ne sont jamais proposées ensemble */
const GRAPHS = [['a', 'i', 'o', 'u', 'é'], ['ou', 'on', 'an', 'in', 'oi', 'ch'], ['eau', 'au', 'ai', 'eu', 'gn', 'ph']];
const SON_DE = { oi: 'wa', eau: 'o', au: 'o', ai: 'è', ph: 'f' };
const LETTRES_KINDS = {
  nom: { lo: 0, poids: 3, notion: 'nom' },
  casse: { lo: 0, poids: 2, notion: 'casse', muet: true },
  initiale: { lo: 0, poids: 3, notion: 'initiale', muet: true },
  trou: { lo: 0.2, poids: 3, notion: 'graphies', muet: true }
};
const quatre = (rng, l, exclure = '') => rng.shuffle([l, ...rng.shuffle([...PROCHES[l]].filter(x => !exclure.includes(x))), ...rng.shuffle([...'mstlrpv'].filter(x => !exclure.includes(x)))]
  .filter((x, i, t) => t.indexOf(x) === i).slice(0, 4)).map(x => ({ label: x, value: x }));
const LETTRES_GEN = {
  nom(A, rng) {
    const l = rng.pick(LETTRES_DITES.filter(x => A >= 0.3 || !RARES.includes(x)));
    return base('fr.lettres', 'nom', 'nom', RARES.includes(l) ? 0.3 : 0.05, l, {
      ui: 'choix', prompt: P.nom, say: [P.nom, lettre(l)], answer: l, choices: quatre(rng, l),
      hint: P.nomAide, hintSay: [P.nomAide, lettre(l)], explain: T('C’est la lettre « ' + l + ' ».'), explainSay: [lettre(l), P.forme], rightSay: [lettre(l)], data: { look: 'oreille' } });
  },
  casse(A, rng) {
    const l = rng.pick(LETTRES_DITES.filter(x => A >= 0.3 || !RARES.includes(x)));
    return base('fr.lettres', 'casse', 'casse', RARES.includes(l) ? 0.3 : 0.1, l, {
      ui: 'choix', prompt: P.casse, say: [P.casse], answer: l, choices: quatre(rng, l, l === 'i' ? 'l' : ''),      /* « I » et « l » se ressemblent trop */
      hint: P.casseAide, hintSay: [P.casseAide, lettre(l)], explain: T('Grand « ' + l.toUpperCase() + ' », petit « ' + l + ' » : c’est la même lettre, avec le même nom.'), explainSay: [lettre(l), P.forme], rightSay: [lettre(l)],
      data: { look: 'lettre', texte: l.toUpperCase() } });
  },
  initiale(A, rng) {
    /* la première lettre fait son son habituel ; aucune autre lettre proposée ne ferait le même */
    const m = rng.pick(MOTS.filter(x => x.w[0] === debutDe(x) && !/^[éh]/.test(x.w)));
    const l = m.w[0];
    return base('fr.lettres', 'initiale', 'initiale', 0.15, m.w, {
      ui: 'choix', prompt: P.initiale, say: [mot(m), P.initiale], answer: l, choices: quatre(rng, l, { k: 'cq', s: 'c', j: 'g', z: 's', v: 'w', w: 'v' }[l]),
      hint: P.debutAide, hintSay: [P.debutAide, mot(m)], explain: T(cap(m.w) + ' commence par la lettre « ' + l + ' ».'), explainSay: [mot(m), lettre(l)], rightSay: [mot(m)], data: { mot: m, look: 'image' } });
  },
  trou(A, rng) {
    const palier = A >= 0.9 && rng.chance(0.6) ? 2 : A >= 0.4 && rng.chance(0.75) ? 1 : 0;
    const g = rng.pick(GRAPHS[palier]);
    const sonne = SON_DE[g] || g;
    /* la graphie n'est qu'une fois dans le mot, et on l'y entend vraiment */
    const m = rng.pick(MOTS.filter(x => x.syl.some((s, i) => graphiesDe(s).includes(g) && sonsDe(sonne).every(y => sonsDe(x.son[i]).includes(y))) && x.syl.flatMap(graphiesDe).filter(y => y === g).length === 1));
    if (!m) return null;
    const tout = m.syl.flatMap(graphiesDe), i = tout.indexOf(g), vus = new Set([sonne]);
    const faux = rng.shuffle([...GRAPHS[palier], ...(palier === 2 ? GRAPHS[1] : [])]).filter(x => { const s = SON_DE[x] || x; if (vus.has(s)) return false; vus.add(s); return true; }).slice(0, 3);
    const q = g.length > 1 ? P.trou : P.trouUne;
    const lien = SON_DE[g] ? 'ici, ce son s’écrit « ' + g + ' »' : g.length > 1 ? '« ' + g[0] + ' » et « ' + g[1] + ' » ensemble' : 'c’est la lettre « ' + g + ' »';
    return base('fr.lettres', 'trou', palier === 2 ? 'graphies.rares' : 'graphies', [0.25, 0.5, 1][palier], m.w + '-' + g, {
      ui: 'choix', prompt: q, say: [mot(m), q], answer: g, choices: rng.shuffle([g, ...faux]).map(x => ({ label: x, value: x })),
      hint: P.trouAide, hintSay: [P.trouAide, ...morceaux(m)], explain: T('Dans « ' + m.w + ' », on entend « ' + sonne + ' » : ' + lien + '.'),
      explainSay: [mot(m), syl(m.son[m.syl.findIndex(s => graphiesDe(s).includes(g))]), P.lettres], rightSay: [mot(m)],
      data: { mot: m, look: 'image', trou: [tout.slice(0, i).join(''), g, tout.slice(i + 1).join('')] } });
  }
};

/* ================= fr.ecrire_syll : écrire une syllabe ================= */
/* la première syllabe s'écrit comme elle s'entend : pas de c, g ni s qui changent de son, aucune lettre muette ; ni « tak » pour
   « ta-xi », ni « krè » pour « cra-yon », qu'aucune tuile ne permet d'écrire */
const ECRIRE = MOTS.filter(m => m.syl.length > 1 && /^(ch|[bdfjlmnprstv]|[cg](?=[aourl]))[rl]?(ou|on|an|in|oi|[aéiou])$/.test(m.syl[0])
  && m.syl[0].replace('oi', 'wa').replace(/c(?!h)/, 'k') === m.son[0]);
const palierSyl = s => (/^(ch)?[^aeiouéh]?[rl](?!$)[aéiouo]/.test(s) && /^[bcdfgptv][rl]/.test(s) ? 2 : /ch|ou|on|an|in|oi/.test(s) ? 1 : 0);
const SYLL_KINDS = { syllabe: { lo: 0, poids: 1, notion: 'simple' } };
const SYLL_GEN = {
  syllabe(A, rng) {
    const palier = A >= 0.8 && rng.chance(0.6) ? 2 : A >= 0.4 && rng.chance(0.75) ? 1 : 0;
    const m = rng.pick(ECRIRE.filter(x => palierSyl(x.syl[0]) === palier));
    const s = m.syl[0], bon = graphiesDe(s);
    const voy = bon[bon.length - 1], con = bon.slice(0, -1);
    /* des tuiles qui ne permettent aucune autre écriture juste */
    const faux = [...rng.shuffle(voy.length > 1 ? ['ou', 'on', 'an', 'in', 'oi'] : ['a', 'i', 'o', 'u', 'é']).filter(x => x !== voy).slice(0, A >= 0.6 && bon.length < 3 ? 2 : 1),
      ...rng.shuffle([...(PROCHES[con[0]] || 'smt')].filter(x => /[bdfjlmnprstv]/.test(x) && !bon.includes(x))).slice(0, 1)];
    return base('fr.ecrire_syll', 'syllabe', ['simple', 'sons', 'consonnes'][palier], [0.25, 0.6, 1.05][palier], m.w, {
      ui: 'tuiles', prompt: 'Écris le début du mot.', say: [mot(m), P.syllabe, syl(m.son[0])], answer: bon,
      hint: P.syllabeAide, hintSay: [P.syllabeAide, syl(m.son[0])], explain: T(frList(bon.map(x => '« ' + x + ' »')) + ' font « ' + s + ' », le début de « ' + m.w + ' ».'), explainSay: [syl(m.son[0]), P.lettres], rightSay: [syl(m.son[0]), mot(m)],
      data: { mot: m, look: 'image', tuiles: rng.shuffle([...bon, ...faux]), reste: m.syl.slice(1).join('') } });
  }
};

/* ================= fr.decodage : lire des mots ================= */
/* mots qui se ressemblent (début, fin, longueur) : il faut lire le mot entier */
const commun = (a, b) => { let n = 0; while (n < Math.min(a.length, b.length) && a[n] === b[n]) n++; return n; };
const envers = s => [...s].reverse().join('');
const pareil = (a, b) => commun(a.w, b.w) * 1.2 + commun(envers(a.w), envers(b.w)) + (a.syl.length === b.syl.length ? 1 : 0) - Math.abs(a.w.length - b.w.length) * 0.3;
const voisins = (rng, m, list, k) => {
  const tri = list.filter(x => x !== m).map(x => ({ x, s: pareil(m, x) + rng.next() * 0.8 })).sort((a, b) => b.s - a.s), out = [m];
  for (const { x } of tri) if (out.length <= k && !out.some(y => memeNom(x, y))) out.push(x);
  return out.slice(1);
};
const DECO_KINDS = {
  lire: { lo: 0, poids: 3, notion: 'simple', muet: true },
  trouver: { lo: 0, poids: 3, notion: 'simple', muet: true },
  ordre: { lo: 0, poids: 3, notion: 'simple', muet: true }
};
const NOTION_LIRE = ['simple', 'simple', 'sons', 'complexe', 'rare'];
/* comment se lit le mot, syllabe par syllabe s'il en a plusieurs */
const seLit = m => (m.syl.length > 1 ? { explain: T(coupe(m) + ' : c’est écrit « ' + m.w + ' ».'), explainSay: [...morceaux(m), mot(m)] }
  : { explain: T('C’est écrit « ' + m.w + ' ».'), explainSay: [mot(m), P.lettres] });
const DECO_GEN = {
  lire(A, rng) {
    const { ok, neufs } = lisibles(A, () => true);
    const m = rng.pick(rng.chance(0.75) ? neufs : ok), aide = m.syl.length > 1 ? P.lireAide : P.lireAideUne;
    return base('fr.decodage', 'lire', NOTION_LIRE[m.n], NIV[m.n] + 0.05, m.w, {
      ui: 'choix', prompt: P.lire, say: [P.lire], answer: m.w, choices: images(rng, [m, ...voisins(rng, m, MOTS, 3)]),
      hint: aide, hintSay: [aide], ...seLit(m), rightSay: [mot(m)], data: { mot: m, look: 'mot' } });
  },
  trouver(A, rng) {
    const { ok, neufs } = lisibles(A, () => true);
    const m = rng.pick(rng.chance(0.75) ? neufs : ok);
    return base('fr.decodage', 'trouver', NOTION_LIRE[m.n], NIV[m.n] + 0.1, m.w, {
      ui: 'choix', prompt: P.trouver, say: [mot(m), P.trouver], answer: m.w, choices: rng.shuffle([m, ...voisins(rng, m, MOTS, 3)]).map(x => ({ label: x.w, value: x.w })),
      hint: P.trouverAide, hintSay: [P.trouverAide, ...m.son.map(syl)], ...seLit(m), rightSay: [mot(m)], data: { mot: m, look: 'image' } });
  },
  ordre(A, rng) {
    /* pas de consonne double (bal-lon : on ne la coupe pas pareil partout), des syllabes toutes différentes */
    const { ok, neufs } = lisibles(A, m => m.syl.length > 1 && m.syl.length <= (A < 0.6 ? 3 : 4) && !/(.)\1/.test(m.w) && new Set(m.syl).size === m.syl.length);
    const m = rng.pick(rng.chance(0.75) ? neufs : ok);
    const n = m.syl.length;
    /* la syllabe en trop ne s'entend pas comme une bonne (« to » pour « bateau ») et n'en est pas le singulier (« seau » pour « ciseaux ») */
    const nue = s => s.replace(/[xst]$/, ''), prises = m.syl.map(nue);
    const intrus = A >= 0.7 && n < 4 ? rng.sample(ok.flatMap(x => x.syl.filter((s, i) => s.length > 1 && !prises.includes(nue(s)) && !m.son.includes(x.son[i]))), 1) : [];
    let tuiles = rng.shuffle([...m.syl, ...intrus]);
    if (!intrus.length && tuiles.join() === m.syl.join()) tuiles = [...tuiles.slice(1), tuiles[0]];
    return base('fr.decodage', 'ordre', NOTION_LIRE[m.n], NIV[m.n] + (n - 2) * 0.1, m.w, {
      ui: 'tuiles', prompt: P.ordre, say: [mot(m), P.ordre], answer: [...m.syl],
      hint: P.ordreAide, hintSay: [P.ordreAide, syl(m.son[0])], explain: T(coupe(m) + ' : ' + m.w + ' !'), explainSay: [...m.son.map(syl), mot(m)], rightSay: [mot(m)],
      data: { mot: m, look: 'image', tuiles, dits: Object.fromEntries(m.syl.map((s, i) => [s, m.son[i]])) } });
  }
};

/* ================= notions et calendrier (js/content/calendar.js) ================= */
const N = (axis, list) => Object.fromEntries(list.map(([id, at, src, fam]) => [axis + ':' + id, { at, fam: axis + ':' + (fam || id), src }]));
const FAM = (axis, list) => Object.fromEntries(list.map(([id, child, adult, icon]) => [axis + ':' + id, { child, adult, icon }]));
const module = (axis, KINDS, faire, notions, familles) => Object.freeze({
  axis, KINDS: Object.keys(KINDS), gen: generateur(axis, KINDS, faire),
  CALENDAR: Object.freeze({ notions: N(axis, notions), families: FAM(axis, familles) })
});
export const PHONO = module('fr.phono', PHONO_KINDS, PHONO_GEN,
  [['compter', 'CP-P1', 'bo', 'syllabes'], ['recoller', 'CP-P1', 'bo', 'syllabes'], ['syllabe', 'CP-P1', 'bo', 'syllabes'], ['situer', 'CP-P1', 'bo', 'syllabes'], ['rime', 'CP-P1', 'courant', 'syllabes'], ['son', 'CP-P1', 'bo']],
  [['syllabes', 'à jouer avec les syllabes', 'Entendre les syllabes d’un mot', '👂'], ['son', 'à entendre les sons', 'Entendre les sons d’un mot', '🎧']]);
export const LETTRES = module('fr.lettres', LETTRES_KINDS, LETTRES_GEN,
  [['nom', 'CP-P1', 'bo', 'lettres'], ['casse', 'CP-P1', 'bo', 'lettres'], ['initiale', 'CP-P1', 'bo', 'lettres'], ['graphies', 'CP-P2', 'courant'], ['graphies.rares', 'CP-P4', 'courant', 'graphies']],
  [['lettres', 'toutes les lettres', 'Le nom et le son des lettres', '🔤'], ['graphies', 'les sons comme « ou » et « on »', 'Les sons à plusieurs lettres (ou, on, ch, eau…)', '🧩']]);
export const ECRIRE_SYLL = module('fr.ecrire_syll', SYLL_KINDS, SYLL_GEN,
  [['simple', 'CP-P2', 'courant', 'syllabes'], ['sons', 'CP-P3', 'courant', 'syllabes'], ['consonnes', 'CP-P5', 'courant']],
  [['syllabes', 'à écrire les syllabes', 'Écrire des syllabes simples (lu, mou, cha)', '✍️'], ['consonnes', 'à écrire « cra » ou « flo »', 'Écrire des syllabes à deux consonnes (cra, flo)', '✍️']]);
export const DECODAGE = module('fr.decodage', DECO_KINDS, DECO_GEN,
  [['simple', 'CP-P1', 'bo', 'mots'], ['sons', 'CP-P3', 'courant', 'mots'], ['complexe', 'CP-P5', 'courant'], ['rare', 'CE1-P1', 'courant', 'complexe']],
  [['mots', 'à lire ces mots', 'Lire des mots simples', '🧩'], ['complexe', 'à lire les mots avec « eau » ou « ph »', 'Lire des mots à graphies complexes', '🧩']]);

