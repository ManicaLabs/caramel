/* ============ ACCORDS DANS LE GROUPE NOMINAL — axe 'fr.accord_gn' · jeu « Le Caméléon des accords » (CDC v2 §6, jeu 10) ============
   Module pur (aucun DOM). gen(A, rng, opts) → item, déterministe, pour tout A de 0 à 5,6 (js/core/levels.js).
   Aucune forme inventée : les noms (genre) et les féminins sont écrits dans les tables, les pluriels sont calculés par la
   règle et ses exceptions, le participe passé par agree() de verbs.js. Chaque nom n'a que des adjectifs qui lui vont.
   Le participe passé des verbes conjugués (« elles sont parties ») est travaillé dans conjug.js ; ici, « sont ouvertes ».

   ---------- SOURCES (lues le 23/12/2026) ET PALIERS ----------
   Cycle 2 (BO n°41 du 31/10/2024), CE1 : « pluriel en -s, féminin en -e » pour le nom et l'adjectif ; CE2 : + « marques
   d'accord de pluriels irréguliers pour les noms (-x, -al/-aux), des marques du féminin quand elles s'entendent dans les
   noms (lecteur/lectrice) et dans les adjectifs (joyeux/joyeuse) ».
   Cycle 3 (BO n°16 du 17/04/2025), CM1 : « Dét. + Nom + Adj. ; Dét. + Adj. + Nom », « Repérer le donneur d'accord du groupe
   nominal : le nom noyau », « les formes irrégulières sont introduites et stabilisées au cours du cycle » ; CM2 : « notion
   d'expansion du nom : adjectif et/ou groupe nominal prépositionnel », « Accorder le participe passé avec le sujet dans le
   cas de l'auxiliaire être » (CM1 et CM2).
   | Notion (fr.accord_gn:…) | arrivée | source                                                         |
   |-------------------------|---------|----------------------------------------------------------------|
   | genre                   | CE1-P1  | annee (masculin, féminin, singulier, pluriel : dès le CP)       |
   | determinant             | CE1-P1  | annee                                                          |
   | pluriel.s               | CE1-P2  | annee                                                          |
   | feminin.e               | CE1-P3  | annee                                                          |
   | adjectif                | CE1-P4  | annee (-e et -s)                                               |
   | determinant.voyelle     | CE2-P1  | caramel (cet arbre, mon école)                                 |
   | pluriel.x               | CE2-P2  | annee (-eau, -eu, -al)                                         |
   | feminin.autres          | CE2-P3  | annee (fermière, lectrice, joyeuse, blanche)                   |
   | etendu                  | CM1-P1  | annee (deux adjectifs autour du nom)                           |
   | irregulier              | CM1-P3  | annee (hiboux, vitraux, festivals, louve, fraîche, royaux)     |
   | etendu.complement       | CM2-P1  | annee (« les volets bleus de la maison »)                      |
   | participe               | CM2-P1  | annee (avec « être »)                                          |
   | attribut                | CM2-P2  | annee (« sujet/attribut du sujet » : les nuits restent fraîches) |

   ---------- TYPES DE QUESTIONS (tous ui 'choix') ET data ----------
   data.genre 'm' | 'f' et data.nombre 's' | 'p' : la couleur du caméléon, à ne montrer qu'APRÈS la réponse.
   data.sentence = { before, after } : le groupe ou la phrase, avec le trou entre les deux (comme conjug.js).
   genre        data.gn (« les petites maisons ») → masculin ou féminin, singulier ou pluriel (4 choix)
   determinant  « … petite maison » → le déterminant qui va avec le groupe (4 choix)
   forme        « des chevaux … » → la bonne forme de l'adjectif ou du participe (3 ou 4 choix) ; data.mot = 'blanc'
   pluriel      « un voisin, des … » (4 choix) ; pluriel particulier : la règle (« un cheval, des … » : avec un -s, en -aux, sans rien
                changer), pour ne jamais montrer un mot qui n'existe pas ; data.fini = 'chevaux' ; feminin « un voisin, une … » (4 choix)
   gn           (CM) le groupe bien écrit parmi quatre ; pas de data.sentence */

import { capFirst, frTypo, slug } from '../../core/util.js';
import { agree } from './verbs.js';
import { cite, registre, item, tirer } from './phrases.js';

export const axis = 'fr.accord_gn';
const ID = nom => axis + ':' + nom;

export const NOTIONS = Object.freeze({
  'fr.accord_gn:genre':               { at: 'CE1-P1', fam: 'fr.accord_gn:genre', src: 'annee' },
  'fr.accord_gn:determinant':         { at: 'CE1-P1', fam: 'fr.accord_gn:determinant', src: 'annee' },
  'fr.accord_gn:pluriel.s':           { at: 'CE1-P2', fam: 'fr.accord_gn:pluriel', src: 'annee', note: 'pluriel en -s' },
  'fr.accord_gn:feminin.e':           { at: 'CE1-P3', fam: 'fr.accord_gn:feminin', src: 'annee', note: 'féminin en -e' },
  'fr.accord_gn:adjectif':            { at: 'CE1-P4', fam: 'fr.accord_gn:adjectif', src: 'annee', note: '-e et -s' },
  'fr.accord_gn:determinant.voyelle': { at: 'CE2-P1', fam: 'fr.accord_gn:determinant', src: 'caramel', note: 'cet arbre, mon école' },
  'fr.accord_gn:pluriel.x':           { at: 'CE2-P2', fam: 'fr.accord_gn:pluriel.x', src: 'annee', note: '-eau, -eu, -al' },
  'fr.accord_gn:feminin.autres':      { at: 'CE2-P3', fam: 'fr.accord_gn:feminin', src: 'annee', note: 'féminins qui s’entendent' },
  'fr.accord_gn:etendu':              { at: 'CM1-P1', fam: 'fr.accord_gn:etendu', src: 'annee', note: 'deux adjectifs' },
  'fr.accord_gn:irregulier':          { at: 'CM1-P3', fam: 'fr.accord_gn:irregulier', src: 'annee', note: '-ou, -ail, exceptions' },
  'fr.accord_gn:etendu.complement':   { at: 'CM2-P1', fam: 'fr.accord_gn:etendu', src: 'annee', note: 'avec un complément du nom' },
  'fr.accord_gn:participe':           { at: 'CM2-P1', fam: 'fr.accord_gn:participe', src: 'annee' },
  'fr.accord_gn:attribut':            { at: 'CM2-P2', fam: 'fr.accord_gn:attribut', src: 'annee', note: 'être, sembler, rester, devenir, paraître' }
});
export const FAMILIES = Object.freeze({
  'fr.accord_gn:genre':       { child: 'le masculin et le féminin, le singulier et le pluriel', adult: 'Genre et nombre du groupe nominal', icon: '🦎' },
  'fr.accord_gn:determinant': { child: 'à choisir le déterminant', adult: 'Choisir le déterminant (cet, mon devant une voyelle)', icon: '🦎' },
  'fr.accord_gn:pluriel':     { child: 'le pluriel des noms', adult: 'Pluriel des noms en -s', icon: '🦎' },
  'fr.accord_gn:pluriel.x':   { child: 'les pluriels en -x et en -aux', adult: 'Pluriels en -x et en -aux', icon: '🦎' },
  'fr.accord_gn:feminin':     { child: 'le féminin des noms et des adjectifs', adult: 'Féminin des noms et des adjectifs', icon: '🦎' },
  'fr.accord_gn:adjectif':    { child: 'à accorder l’adjectif', adult: 'Accord de l’adjectif avec le nom', icon: '🦎' },
  'fr.accord_gn:etendu':      { child: 'les accords dans un long groupe de mots', adult: 'Accords dans un groupe nominal étendu', icon: '🦎' },
  'fr.accord_gn:irregulier':  { child: 'les pluriels et les féminins particuliers', adult: 'Pluriels et féminins irréguliers', icon: '🦎' },
  'fr.accord_gn:participe':   { child: 'l’accord du participe passé avec « être »', adult: 'Accord du participe passé avec être', icon: '🦎' },
  'fr.accord_gn:attribut':    { child: 'à accorder l’adjectif après « sembler » ou « rester »', adult: 'Accord de l’attribut avec le sujet', icon: '🦎' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });
export const KINDS = ['forme', 'pluriel', 'feminin', 'genre', 'determinant', 'gn', 'accorde'];
const POIDS = { forme: 3, pluriel: 2, feminin: 2, genre: 2, determinant: 2, gn: 3, accorde: 4 };
const { specs, ajoute, at } = registre(axis, NOTIONS);

/* ================= TABLES ================= */
/* adjectifs : masculin/féminin, par notion */
const ADJ = {};
for (const [notion, liste] of [
  ['adjectif', 'petit/petite grand/grande joli/jolie noir/noire vert/verte bleu/bleue gris/grise rond/ronde lourd/lourde froid/froide chaud/chaude haut/haute court/courte brun/brune amusant/amusante brillant/brillante étroit/étroite mûr/mûre bruyant/bruyante'],
  ['feminin.autres', 'blanc/blanche gros/grosse long/longue léger/légère joyeux/joyeuse curieux/curieuse délicieux/délicieuse neuf/neuve gentil/gentille bon/bonne beau/belle nouveau/nouvelle vieux/vieille ancien/ancienne'],
  ['irregulier', 'roux/rousse doux/douce frais/fraîche sec/sèche épais/épaisse royal/royale amical/amicale original/originale']
]) for (const p of liste.split(' ')) { const [ms, fs] = p.split('/'); ADJ[ms] = { ms, fs, mp: pluriel(ms), fp: fs + 's', notion }; }
/* placés devant le nom (« une petite maison ») ; les autres se placent après */
const AVANT = new Set('petit grand joli haut gros long gentil bon beau nouveau vieux'.split(' '));

/* noms : nom.genre, puis les adjectifs qui lui vont */
const NOMS = [
  [1, `poney.m petit grand noir brun|jument.f petit grand noir brun|chat.m petit joli noir gris|poule.f petit joli brun noir|vache.f grand brun noir
lapin.m petit joli brun gris|maison.f petit grand joli|jardin.m petit grand joli|fleur.f petit joli bleu|robe.f joli vert bleu court|ballon.m petit rond vert bleu
pomme.f petit joli vert rond|sac.m petit lourd noir vert|porte.f petit grand vert bleu|nuage.m petit joli noir gris|montagne.f petit grand haut|valise.f petit lourd noir bleu
soupe.f chaud froid vert|lac.m petit grand bleu froid|chemise.f joli vert bleu court|pull.m joli chaud vert bleu|plume.f petit joli bleu noir|camion.m grand lourd vert bleu
barque.f petit joli vert bleu|tracteur.m grand lourd bleu vert|panier.m petit joli rond lourd|botte.f petit vert noir bleu|coussin.m petit joli rond bleu
table.f petit grand rond|chemin.m petit joli court`],
  [2, `cheval.m grand beau blanc gris noir|bateau.m petit vieux blanc bleu neuf|gâteau.m gros petit rond délicieux|château.m grand beau vieux blanc
chapeau.m joli beau gris blanc rond|manteau.m long gris chaud neuf léger|oiseau.m petit blanc gris joyeux|agneau.m petit gentil blanc curieux|animal.m petit gros curieux
bocal.m petit gros rond lourd|jeu.m nouveau amusant long|cheveu.m long blanc gris noir|étoile.f petit joli brillant|école.f petit grand nouveau vieux
histoire.f petit long beau amusant|souris.f petit gris blanc curieux|chèvre.f petit gentil blanc curieux|chaussure.f vieux neuf blanc léger|écharpe.f long blanc gris léger
chanson.f beau nouveau joyeux court|veste.f vieux neuf gris léger|corde.f long gros blanc gris|poisson.m petit gros gris délicieux|village.m petit beau vieux
tarte.f gros bon délicieux chaud|nid.m petit léger rond|fête.f grand beau joyeux|journal.m vieux nouveau amusant
arbre.m petit grand ancien|île.f petit grand beau|abeille.f petit curieux|écureuil.m petit gris curieux|éléphant.m gros gris curieux`],
  [3, `renard.m roux curieux petit|travail.m long nouveau|vitrail.m beau ancien|portail.m grand vieux neuf|épouvantail.m grand gentil amusant
hibou.m gros vieux gris|caillou.m petit rond blanc|chou.m gros vert frais|bijou.m beau ancien original|trou.m gros petit rond|clou.m petit long neuf
kangourou.m grand roux curieux|festival.m grand beau nouveau|pneu.m gros vieux neuf|bal.m grand joyeux royal|nuit.f frais long doux|pain.m bon frais sec
laine.f doux épais blanc|forêt.f grand vieux épais|couverture.f doux épais léger|carrosse.m royal beau vieux|couronne.f royal beau vieux|geste.m amical doux
lettre.f amical long|idée.f original bon nouveau|feuille.f sec petit|branche.f sec gros long|pouliche.f roux gentil`]
].flatMap(([niv, txt]) => txt.split(/[|\n]/).map(l => {
  const [tete, ...adj] = l.split(' '), [nom, g] = tete.split('.');
  return { nom, g, niv, adj, pl: pluriel(nom) };
}));

/* noms de personnes et d'animaux : masculin/féminin, par notion */
const PAIRES = [
  ['feminin.e', 'voisin/voisine cousin/cousine ami/amie lapin/lapine débutant/débutante renard/renarde marchand/marchande géant/géante invité/invitée apprenti/apprentie'],
  ['feminin.autres', 'fermier/fermière boulanger/boulangère berger/bergère infirmier/infirmière jardinier/jardinière écolier/écolière cuisinier/cuisinière danseur/danseuse nageur/nageuse coiffeur/coiffeuse plongeur/plongeuse skieur/skieuse chanteur/chanteuse directeur/directrice lecteur/lectrice acteur/actrice aviateur/aviatrice facteur/factrice moniteur/monitrice explorateur/exploratrice chat/chatte chien/chienne lion/lionne musicien/musicienne gardien/gardienne magicien/magicienne champion/championne'],
  ['irregulier', 'loup/louve jumeau/jumelle chameau/chamelle sportif/sportive maître/maîtresse tigre/tigresse âne/ânesse prince/princesse roi/reine']
].flatMap(([notion, l]) => l.split(' ').map(p => { const [m, f] = p.split('/'); return { m, f, mp: pluriel(m), fp: f + 's', notion }; }));

/* groupes étendus : nom.genre, adjectif d'avant, adjectif d'après, complément du nom (d'un autre genre ou d'un autre nombre) */
const ETENDUS = `volet.m petit bleu de la maison|plume.f long blanc du cygne|fenêtre.f grand rond du château|poisson.m petit gris de la rivière
nuage.m gros noir de la tempête|pomme.f beau mûr du verger|écharpe.f long bleu de mon frère|barque.f petit vert des pêcheurs|cheval.m beau noir de la reine
oreille.f long gris de l’âne|tarte.f bon chaud de mon père|tour.f haut gris du château|bateau.m vieux blanc des marins|chanson.f nouveau joyeux du chanteur
sapin.m grand vert de la forêt|chaussure.f nouveau léger du danseur|coussin.m gros rond de la princesse|costume.m beau blanc de la danseuse|route.f petit étroit du village
chemin.m petit étroit de la montagne|pierre.f gros rond du ruisseau|champignon.m gros blanc de la clairière|histoire.f beau amusant de mon oncle
jouet.m vieux bruyant de ma cousine|aile.f grand blanc du moulin|carotte.f gros frais du jardinier|manteau.m long épais de la bergère|vague.f gros froid de l’océan`
  .split(/[|\n]/).map(l => { const [tete, a, b, ...c] = l.split(' '), [nom, g] = tete.split('.'); return { nom, g, pl: pluriel(nom), avant: ADJ[a], apres: ADJ[b], compl: c.join(' ') }; });

/* participe passé avec « être » : sujet (nom principal d'abord), genre et nombre, participe au masculin singulier */
const PARTICIPES = `Les fenêtres de la grange.fp ouvert|La barrière du pré.fs fermé|Les pommes du verger.fp cueilli|Les volets de la chambre.mp peint
La table du salon.fs décoré|Les vélos des filles.mp rangé|Les lampes du couloir.fp allumé|Le pain de mes voisines.ms cuit|Les tartes de mon oncle.fp préparé
Le bateau des navigatrices.ms réparé|La tente et la cabane.fp installé|Le seau et la pelle.mp rangé|Les rues du village.fp décoré|Les rideaux de la scène.mp baissé
La voile du navire.fs hissé|Les cartes du maître.fp accroché|Les lettres du facteur.fp trié|Le chemin et la clairière.mp éclairé|La porte de l’atelier.fs peint
Les tulipes du parc.fp arrosé|Le gâteau de mes cousines.ms décoré|Les sacs de la randonneuse.mp préparé|La jument et la vache.fp brossé|Les outils de la fermière.mp nettoyé`
  .split(/[|\n]/).map(l => { const [, sujet, gn, pp] = /^(.+)\.(\w\w) (.+)$/.exec(l); return { sujet, g: gn[0], n: gn[1], pp }; });

/* attribut du sujet : sujet et verbe, genre et nombre, adjectif ; d'abord un nom et son complément, puis deux noms (v2.23) */
const ATTRIBUTS = `Les nuits du mois d’avril restent.fp frais|La laine des agneaux est.fs doux|Les murs de la tour semblent.mp épais
Les branches du vieux chêne paraissent.fp sec|Le sentier des chèvres devient.ms étroit|Les vitraux de la chapelle sont.mp ancien
Les idées de mon cousin semblent.fp original|Les gestes de la reine restent.mp amical|La queue des écureuils est.fs roux
Les valises de mon père deviennent.fp lourd|Les rues du quartier restent.fp bruyant|Les fruits de la corbeille sont.mp mûr
La veste des skieurs paraît.fs léger|Les eaux du torrent restent.fp froid|Les chiots de la voisine deviennent.mp curieux
Les chansons du spectacle sont.fp nouveau|Le pain des boulangères est.ms frais|Les journées du mois de juin deviennent.fp long
Les pneus de la voiture paraissent.mp neuf|La soupe des enfants reste.fs chaud|Les paroles du berger sont.fp doux
Les animaux de la ferme sont.mp gentil|Le costume des danseuses est.ms brillant|Les clochers de la ville semblent.mp haut
Le lac et la rivière restent.mp froid|La robe et le manteau semblent.mp neuf|La barque et la voile sont.fp blanc
Le renard et la pouliche sont.mp roux|La couverture et le coussin restent.mp doux|La soupe et la tarte sont.fp chaud
La tente et le sac paraissent.mp léger|La jument et le poulain semblent.mp joyeux|Le château et la tour sont.mp haut
La flûte et la trompette sont.fp brillant|La chemise et le pantalon sont.mp vert|La louve et la renarde deviennent.fp curieux`
  .split(/[|\n]/).map(l => { const [, sujet, verbe, gn, ms] = /^(.+) (\S+)\.(\w\w) (.+)$/.exec(l); return { sujet, verbe, g: gn[0], n: gn[1], a: ADJ[ms] }; });

/* ================= RÈGLES ================= */
function pluriel(m) {
  if (/[sxz]$/.test(m)) return m;
  if (/^(bijou|caillou|chou|genou|hibou|joujou|pou)$/.test(m)) return m + 'x';   /* la liste que reglePluriel() récite */
  if (/^(travail|vitrail|corail)$/.test(m)) return m.replace(/ail$/, 'aux');
  if (/al$/.test(m) && !/^(bal|carnaval|festival)$/.test(m)) return m.replace(/al$/, 'aux');
  return m + (/(eau|eu)$/.test(m) && !/^(bleu|pneu)$/.test(m) ? 'x' : 's');
}
/* notion du pluriel d'un nom, et pourquoi il s'écrit ainsi */
function reglePluriel(m) {
  const p = pluriel(m), des = ' : des ' + p + '.', exception = `${cite(m)} est une exception : on écrit « des ${p} ».`;
  if (/ou$/.test(m)) return ['irregulier', 'Sept noms en -ou prennent un -x : bijou, caillou, chou, genou, hibou, joujou et pou. '
    + (p.endsWith('x') ? `On écrit donc « des ${p} ».` : `${cite(m)} n’en fait pas partie${des}`)];
  if (/ail$/.test(m)) return ['irregulier', 'Les noms en -ail prennent presque tous un -s' + (p.endsWith('x') ? ' : des portails. ' + exception : des)];
  if (/^(bal|carnaval|festival)$/.test(m)) return ['irregulier', 'Les noms en -al finissent presque tous en -aux : des chevaux. ' + exception];
  if (m === 'pneu') return ['irregulier', 'Les noms en -eu prennent presque tous un -x : des feux. ' + exception];
  if (/al$/.test(m)) return ['pluriel.x', `Au pluriel, -al devient presque toujours -aux : un ${m}, des ${p}.`];
  if (/x$/.test(p) && p !== m) return ['pluriel.x', `Les noms en ${/eau$/.test(m) ? '-eau' : '-eu'} prennent un -x au pluriel${des}`];
  return ['pluriel.s', `Au pluriel, on ajoute un -s au nom${des}`];
}
/* la règle ou un mot qui fait pareil, jamais la réponse */
function indicePluriel(m) {
  if (/l$/.test(m)) return 'Dis ce mot avec « un », puis avec « des » : la fin change-t-elle ?';
  if (/ou$/.test(m)) return 'Récite la liste des sept noms en -ou qui prennent un -x. Ton mot en fait-il partie ?';
  if (m === 'pneu') return 'Attention, ce mot est une exception : il ne fait pas comme « un feu, des feux ».';
  return `La fin s’entend pareil, mais elle change. Pense à ${/eau$/.test(m) ? '« un seau, des seaux »' : '« un feu, des feux »'}.`;
}
function regleFeminin({ m, f }) {
  const une = ` : une ${f}.`;
  if (f === m + 'e') return 'Au féminin, on ajoute un -e' + une;
  if (/ère$/.test(f)) return 'Au féminin, -er devient -ère' + une;
  if (/trice$/.test(f)) return `Beaucoup de noms en -teur ont un féminin en -trice : un ${m}, une ${f}. Mais on dit : un chanteur, une chanteuse.`;
  if (/euse$/.test(f)) return `Beaucoup de noms en -eur ont un féminin en -euse : un ${m}, une ${f}. Mais on dit : un lecteur, une lectrice.`;
  if (/f$/.test(m)) return 'Au féminin, -f devient -ve' + une;
  if (f === m + m.at(-1) + 'e') return 'Au féminin, on double la dernière lettre et on ajoute un -e' + une;
  return `Le féminin de ${cite(m)} est ${cite(f)} : c’est un mot à retenir.`;
}

/* déterminants : genre et nombre, et ce qui suit (v : seulement devant une voyelle, c : jamais devant une voyelle) */
const DET = { un: 'ms', le: 'msc', mon: 'ms', ce: 'msc', cet: 'msv', une: 'fs', la: 'fsc', ma: 'fsc', cette: 'fs', des: 'p', les: 'p', mes: 'p', ces: 'p' };
const voyelle = mot => /^([aeiouyâéèêîôœ]|histoire)/.test(mot);          /* « hibou », « haut » : h aspiré */
function va(det, g, n, suite) {
  const d = DET[det], v = voyelle(suite);
  if (det === 'mon' && g === 'f' && n === 's') return v;                     /* mon école */
  return (d === 'p' ? n === 'p' : d.startsWith(g + n)) && !(d.endsWith('c') && v) && !(d.endsWith('v') && !v);
}
/* pas de « ma nuit », « mes villages », « mon gros trou » (« mon étoile » et « mon école », cas à apprendre, sont choisis plus bas) */
const PAS_A_MOI = new Set('nuage montagne lac chemin village étoile île nuit forêt festival trou bal vague tour route arbre'.split(' '));
/* un déterminant qui va avec le groupe ; k fait varier d'une question à l'autre ; jamais « des petits chats » (avant),
   ni « ma barque des pêcheurs », ni « un bateau des marins » (compl : true pour un nom qu'on n'a pas à soi, ou le complément) */
function choisirDet(g, n, suite, k, avant, compl) {
  const l = Object.keys(DET).filter(d => va(d, g, n, suite) && !(avant && d === 'des') && !(compl && d.startsWith('m')) && !(compl?.length && d.startsWith('un')));
  return l[k % l.length];
}
const NOMBRE = { s: 'singulier', p: 'pluriel' }, GENRE = { m: 'masculin', f: 'féminin' };
const formeNom = (x, n) => (n === 'p' ? x.pl : x.nom);
const groupe = (...mots) => mots.filter(Boolean).join(' ');

/* ================= TOUTES LES QUESTIONS POSSIBLES ================= */
NOMS.forEach((x, k) => {
  for (const n of 'sp') {
    const nom = formeNom(x, n), cle = slug(x.nom) + ':' + n;
    /* 0 : le nom seul ; 1 : avec un adjectif (le premier de sa liste, puis le dernier au pluriel) */
    for (const avecAdj of [false, true]) {
      const a = avecAdj ? ADJ[n === 's' ? x.adj[0] : x.adj.at(-1)] : null, avant = !!a && AVANT.has(a.ms);
      const suite = !a ? nom : avant ? groupe(a[x.g + n], nom) : groupe(nom, a[x.g + n]);
      /* devant une voyelle, le cas à apprendre : « cet oiseau », « mon école » */
      const det = !a && n === 's' && voyelle(nom) ? (x.g === 'm' ? 'cet' : 'mon') : choisirDet(x.g, n, suite, k + (n === 'p' ? 1 : 0) + (a ? 2 : 0), avant, PAS_A_MOI.has(x.nom));
      const notions = a ? [ID(a.notion)] : [];
      /* « principale » : on travaille le genre ou le déterminant ; l'adjectif ne compte que pour la date */
      const base = { x, n, a, det, suite };
      ajoute('genre', cle + (a ? 'a' : ''), [ID('genre'), ...notions], x.niv, { ...base, principale: ID('genre') });
      /* le groupe sans déterminant doit montrer son nombre (« … souris » : non) */
      const autre = n === 's' ? 'p' : 's';
      const visible = nom !== formeNom(x, autre) || (a && a[x.g + n] !== a[x.g + autre]);
      const principale = ID(voyelle(suite) ? 'determinant.voyelle' : 'determinant');
      if (visible) ajoute('determinant', cle + (a ? 'a' : ''), [ID('determinant'), principale, ...notions], x.niv, { ...base, principale });
    }
    for (const ms of x.adj) {
      const a = ADJ[ms];
      ajoute('forme', cle + ':' + slug(ms), [ID('adjectif'), ID(a.notion)], x.niv, { x, n, a, det: choisirDet(x.g, n, AVANT.has(ms) ? a[x.g + n] : nom, k + (n === 'p' ? 1 : 0), AVANT.has(ms), PAS_A_MOI.has(x.nom)) });
    }
  }
  const [notion] = reglePluriel(x.nom);
  if (notion !== 'pluriel.s') ajoute('pluriel', slug(x.nom), [ID(notion)], x.niv, { un: x.nom, det: 'un', g: x.g, ...regles(x.nom) });
  /* « une pomme verte, des … » : nom et adjectif, chacun avec ou sans sa marque */
  for (const ms of x.adj) {
    const a = ADJ[ms];
    if (AVANT.has(ms) || a[x.g + 's'] === a[x.g + 'p'] || x.pl === x.nom) continue;
    const bon = groupe(x.pl, a[x.g + 'p']);
    ajoute('pluriel', slug(x.nom) + ':' + slug(ms), [ID('adjectif'), ID(a.notion), ID(notion)], x.niv, { un: groupe(x.nom, a[x.g + 's']), det: x.g === 'f' ? 'une' : 'un', g: x.g, bon, a, nom: x.pl,
      choix: [bon, groupe(x.pl, a[x.g + 's']), groupe(x.nom, a[x.g + 'p']), groupe(x.nom, a[x.g + 's'])] });
  }
});
/* accorder tout le groupe : chaque mot part de sa forme du dictionnaire (« des petit maison ») ; le déterminant, lui, est donné */
NOMS.forEach((x, k) => {
  for (const n of 'sp') for (const ms of [x.adj[k % x.adj.length], x.adj[(k + 1) % x.adj.length]]) {
    const a = ADJ[ms], devant = AVANT.has(ms), suite = devant ? a[x.g + n] : formeNom(x, n);
    if (x.nom === x.pl || (n === 's' && (x.g === 'm' || voyelle(suite)))) continue;
    ajoute('accorde', slug(x.nom) + ':' + n + ':' + slug(ms), [ID('adjectif'), ID(a.notion), ...(n === 'p' ? [ID(reglePluriel(x.nom)[0])] : [])], x.niv,
      { x, n, det: choisirDet(x.g, n, suite, k, devant, PAS_A_MOI.has(x.nom)), mots: devant ? [a, x] : [x, a] });
  }
});
/* pluriel particulier : on choisit la règle, jamais entre « chapeaux » et un mot inventé */
function regles(m) {
  const fini = pluriel(m), autre = /l$/.test(m) ? 'en -aux' : 'avec un -x';
  return { fini, choix: ['avec un -s', autre, 'sans rien changer'], bon: fini.endsWith('s') ? 'avec un -s' : autre };
}
for (const p of PAIRES) {
  const formes = [p.m, p.mp, p.f, p.fp], niv = at(ID(p.notion));
  ajoute('feminin', slug(p.m), [ID(p.notion)], 0, { p, choix: formes });
  if (p.mp === p.m + 's') {
    ajoute('pluriel', slug(p.m), [ID('pluriel.s')], niv > 2 ? 2 : 0, { un: p.m, det: 'un', g: 'm', choix: formes, bon: p.mp });
    ajoute('pluriel', slug(p.f), [ID('pluriel.s')], niv > 2 ? 2 : 0, { un: p.f, det: 'une', g: 'f', choix: formes, bon: p.fp });
  }
}
ETENDUS.forEach((x, k) => {
  for (const n of 'sp') for (const compl of ['', x.compl]) {
    const notions = [ID(compl ? 'etendu.complement' : 'etendu'), ID(x.avant.notion), ID(x.apres.notion)];
    const det = choisirDet(x.g, n, x.avant[x.g + n], k + (n === 'p' ? 1 : 0), true, compl || PAS_A_MOI.has(x.nom)), cle = slug(x.nom) + ':' + n + (compl ? 'c' : 'e');
    ajoute('gn', cle, notions, 3, { x, n, det, compl });
    if (x.g + n !== 'ms' && !(n === 's' && voyelle(x.avant[x.g + n]))) ajoute('accorde', cle, notions, 3, { x, n, det, compl, mots: [x.avant, x, x.apres] });
    ajoute('forme', cle + ':' + slug(x.apres.ms), notions, 3, { x, n, det, compl, a: x.apres, avant: x.avant });
  }
});
for (const s of PARTICIPES) ajoute('forme', slug(s.sujet) + ':' + slug(s.pp), [ID('participe')], 4, { s });
for (const s of ATTRIBUTS) ajoute('forme', slug(s.sujet) + ':' + slug(s.a.ms), [ID('attribut'), ID(s.a.notion)], / et /.test(s.sujet) ? 4.6 : 4.2, { s });

/* ================= CONSTRUCTION DE L'ITEM ================= */
const choix = (rng, l) => rng.shuffle([...new Set(l)]).map(x => ({ label: x, value: x }));
const trou = (before, after = '') => ({ before: frTypo(before), after: frTypo(after) });
const nomAccorde = (x, n) => `${cite(formeNom(x, n))} est un nom ${GENRE[x.g]}, ici au ${NOMBRE[n]}`;
const FORMES = ['ms', 'mp', 'fs', 'fp'];
/* « des chats gris » : l'adjectif qui ne bouge pas au pluriel (jamais deux dans un même groupe) */
const figes = (adj, f) => { const a = f === 'mp' && adj.find(b => b.ms === b.mp); return a ? `${cite(a.ms)} finit déjà par un -${a.ms.at(-1)} : il ne change pas.` : ''; };
/* « prend un -s », « prend un -x », « devient « bocaux » » */
const marque = (un, des) => (des === un + 's' ? 'prend un -s' : des === un + 'x' ? 'prend un -x' : 'devient ' + cite(des));

const FAIRE = {
  genre(s) {
    const { x, n, det, suite } = s, seul = x.g === 'f' ? 'une seule' : 'un seul';
    return { prompt: 'Masculin ou féminin ? Singulier ou pluriel ?', say: `${capFirst(det)} ${suite}. Masculin ou féminin ? Singulier ou pluriel ?`,
      answer: GENRE[x.g] + ' ' + NOMBRE[n], choix: ['masculin singulier', 'masculin pluriel', 'féminin singulier', 'féminin pluriel'],
      hint: 'Dis « un » ou « une » devant le nom. Puis demande-toi : y en a-t-il un seul ou plusieurs ?',
      explain: `On dit « ${x.g === 'f' ? 'une' : 'un'} ${x.nom} » : c’est ${GENRE[x.g]}. Il y en a ${n === 's' ? seul : 'plusieurs'} : c’est ${NOMBRE[n]}.`,
      data: { gn: `${det} ${suite}`, genre: x.g, nombre: n } };
  },
  determinant(s, rng) {
    const { x, n, a, det, suite } = s, v = voyelle(suite);
    /* devant une voyelle : ce, cet, cette, ces ou mon, ma, mes ; sinon au moins un déterminant de l'autre genre */
    const serie = [['ce', 'cet', 'cette', 'ces'], ['mon', 'ma', 'mes']].find(l => v && l.includes(det)) || [], ce = serie[0] === 'ce';
    /* « cet » et « cette » se disent pareil : hors de leur série, l'aide « à voix haute » tromperait */
    const faux = rng.shuffle(Object.keys(DET).filter(d => !va(d, x.g, n, suite) && !(v && (['le', 'la'].includes(d) || (!ce && /^cet/.test(d))))));
    const rang = d => (serie.includes(d) || (!v && n === 's' && DET[d] !== 'p' && d !== 'cet') ? 0 : 1);
    const autres = faux.filter(d => v || d !== 'cet').sort((a, b) => rang(a) - rang(b));
    const pris = v || n === 'p' ? autres.slice(0, 3) : [autres[0], ...autres.filter(d => DET[d] === 'p').slice(0, 2)];
    const explain = det === 'cet' ? `« ce » devient « cet » devant une voyelle ou un h muet : on dit « cet ${suite} ».`
      : det === 'mon' && x.g === 'f' ? `${cite(x.nom)} est féminin, mais devant une voyelle ou un h muet, on dit « mon ${suite} ».`
      : `${nomAccorde(x, n)} : on dit « ${det} ${suite} ».`;
    return { prompt: `Quel déterminant va avec ce ${a ? 'groupe' : 'nom'} ?`, say: `Quel déterminant va avec « ${suite} » ?`, answer: det, choix: [det, ...pris],
      hint: ce ? 'À voix haute, lesquels sonnent bien ? Puis demande-toi : « un » ou « une » ? Un seul ou plusieurs ?'
        : v ? 'Dis-le à voix haute avec chaque déterminant. Puis regarde la fin du nom : un seul ou plusieurs ?' : 'Dis le nom avec « petit » ou « petite ». Puis regarde la fin des mots : un seul ou plusieurs ?',
      explain, data: { sentence: trou('', ' ' + suite), genre: x.g, nombre: n } };
  },
  forme(s) {
    if (s.s) {
      const { sujet, g, n, pp, a, verbe = n === 'p' ? 'sont' : 'est' } = s.s, forme = f => (a ? a[f] : agree(pp, f[0], f[1])), bon = forme(g + n);
      const deux = / et /.test(sujet), noyau = sujet.split(' ')[1], prompt = a ? `Choisis la bonne forme de l’adjectif ${cite(a.ms)}.` : 'Choisis le participe passé bien accordé.';
      return { prompt, say: `${prompt} ${sujet} ${verbe}…`, answer: bon, choix: FORMES.map(forme),
        hint: (a ? 'Cet adjectif parle du sujet. ' : 'Avec « être », le participe passé s’accorde avec le sujet. ') + (deux ? 'Y a-t-il au moins un nom masculin ?' : 'Cherche le nom principal du sujet.'),
        explain: (deux ? `Il y a deux noms, ${g === 'f' ? 'tous les deux féminins : c’est féminin pluriel' : 'dont un masculin : c’est masculin pluriel'}.`
          : `Le nom principal est ${cite(noyau)}, ${GENRE[g]} ${NOMBRE[n]}.`) + (a && figes([a], g + n) ? ' ' + capFirst(figes([a], g + n)) : '') + ` On écrit « ${verbe} ${bon} ».`,
        data: { sentence: trou(`${sujet} ${verbe} `, '.'), mot: pp || a.ms, genre: g, nombre: n } };
    }
    const { x, n, a, det, compl, avant } = s, nom = formeNom(x, n), bon = a[x.g + n], devant = !avant && AVANT.has(a.ms);
    const sentence = devant ? trou(det + ' ', ' ' + nom) : trou(groupe(det, avant && avant[x.g + n], nom) + ' ', compl ? ' ' + compl : '');
    return { prompt: `Choisis la bonne forme de l’adjectif ${cite(a.ms)}.`, say: `Choisis la bonne forme de l’adjectif ${cite(a.ms)} : ${sentence.before.trim()}…${sentence.after && sentence.after + '.'}`,
      answer: bon, choix: FORMES.map(f => a[f]),
      hint: avant ? 'Avec quel nom va cet adjectif ? Cherche le nom principal, puis son genre et son nombre.'
        : 'Cherche le nom : dit-on « un » ou « une » ? Puis regarde le déterminant : un seul ou plusieurs ?',
      explain: `${nomAccorde(x, n)}. ${figes([a], x.g + n) || `L’adjectif s’accorde avec lui : on écrit ${cite(bon)}.`}`,
      data: { sentence, mot: a.ms, genre: x.g, nombre: n } };
  },
  pluriel(s) {
    const { un, det, g, bon, a, nom, fini } = s, [mot, adj] = un.split(' ');
    if (fini) {
      return { prompt: 'Comment s’écrit ce mot au pluriel ?', say: `${capFirst(det)} ${un}, des… Comment s’écrit ce mot au pluriel ?`, answer: bon, choix: s.choix,
        hint: indicePluriel(un), explain: reglePluriel(un)[1], data: { sentence: trou(`${det} ${un}, des `), fini, genre: g, nombre: 'p' } };
    }
    return { prompt: 'Choisis le bon pluriel.', say: `Choisis le bon pluriel : ${det} ${un}, des…`, answer: bon, choix: s.choix,
      hint: a ? 'Plusieurs, c’est le pluriel : regarde la fin du nom, puis la fin de l’adjectif.' : 'Dis-le à voix haute avec « des ». Puis regarde bien la dernière lettre de chaque mot.',
      explain: a ? `« des » veut dire plusieurs : ${marque(mot, nom) === marque(adj, a[g + 'p']) ? `le nom ${marque(mot, nom)}, l’adjectif aussi` : `${cite(mot)} ${marque(mot, nom)}, ${cite(adj)} ${marque(adj, a[g + 'p'])}`}. On écrit « des ${nom} ${a[g + 'p']} ».` : reglePluriel(un)[1],
      data: { sentence: trou(`${det} ${un}, des `), genre: g, nombre: 'p' } };
  },
  feminin(s) {
    const { p } = s;
    return { prompt: 'Choisis le bon féminin.', say: `Choisis le bon féminin : un ${p.m}, une…`, answer: p.f, choix: s.choix,
      hint: p.notion === 'feminin.e' ? 'Au féminin, une lettre s’ajoute souvent à la fin. Et « une », c’est une seule ou plusieurs ?'
        : 'Dis « une » devant chaque mot. Lequel as-tu déjà entendu ? Y en a-t-il une seule ou plusieurs ?',
      explain: regleFeminin(p), data: { sentence: trou(`un ${p.m}, une `), genre: 'f', nombre: 's' } };
  },
  accorde(s) {
    const { x, n, det, compl, mots } = s, f = x.g + n, roues = mots.map(m => (m === x ? [x.nom, x.pl] : [...new Set(['ms', 'fs', 'mp', 'fp'].map(k => m[k]))]));
    const bon = mots.map(m => (m === x ? formeNom(x, n) : m[f])).join(' '), adj = mots.filter(m => m !== x);
    return { ui: 'geste', prompt: 'Touche les mots pour les accorder.', answer: bon,
      hint: 'Le mot du début en montre un seul, ou plusieurs ? Dis ensuite « un » ou « une » devant le nom.',
      explain: `${nomAccorde(x, n)}. ${figes(adj, f) || (adj.length > 1 ? 'Les deux adjectifs s’accordent avec lui.' : 'L’adjectif s’accorde avec lui.')} On écrit « ${groupe(det, bon)} ».`,
      data: { det, roues, suite: compl || '', genre: x.g, nombre: n } };
  },
  gn(s, rng) {
    const { x, n, det, compl } = s, ici = x.g + n, m = n === 's' ? 'p' : 's', autreGenre = (x.g === 'm' ? 'f' : 'm') + n;
    const ecrire = (av, nom, ap) => groupe(det, av, nom, ap, compl), nom = formeNom(x, n);
    const bon = ecrire(x.avant[ici], nom, x.apres[ici]);
    /* une seule marque oubliée ou de trop : sur l'adjectif d'après, sur le nom, sur l'adjectif d'avant */
    const faux = [ecrire(x.avant[ici], nom, x.apres[x.g + m]), ecrire(x.avant[ici], nom, x.apres[autreGenre]),
      ecrire(x.avant[ici], formeNom(x, m), x.apres[ici]), ecrire(x.avant[x.g + m], nom, x.apres[ici])].filter(f => f !== bon);
    return { prompt: 'Quel groupe est bien écrit ?', say: 'Quel groupe est bien écrit ? Regarde la fin de chaque mot.', answer: bon,
      choix: [bon, ...rng.sample([...new Set(faux)], 3)],
      hint: 'Cherche le nom principal. Puis vérifie la fin de chaque mot qui va avec lui.',
      explain: `${nomAccorde(x, n)}. Les deux adjectifs s’accordent avec lui : « ${groupe(det, x.avant[ici], nom, x.apres[ici])} ».`,
      data: { genre: x.g, nombre: n } };
  }
};

/* pour les tests : toutes les questions du jeu, l'item d'une question, les tables */
export const _specs = specs;
export const _tables = Object.freeze({ ADJ, NOMS, PAIRES, ETENDUS, PARTICIPES, ATTRIBUTS });
export function _item(s, A, rng) {
  const { choix: l, prompt, say = prompt, hint, explain, ...reste } = FAIRE[s.kind](s, rng);
  return item(s, { ui: 'choix', prompt: frTypo(prompt), say: frTypo(say), hint: frTypo(hint), explain: frTypo(explain), ...(l ? { choices: choix(rng, l) } : {}), ...reste });
}
export const gen = (A, rng, opts = {}) => _item(tirer(specs, A, rng, opts, POIDS), A, rng);
