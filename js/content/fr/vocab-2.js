/* ============ VOCABULAIRE, LA SUITE — jeu « Le Jardin des mots » (axe 'fr.vocab', v2.26) ============
   Quatre types de questions ajoutés à vocab.js, qui les range dans sa banque (complete) et décrit l'item :
     alphabet    quel mot vient en premier, ou en dernier, dans le dictionnaire (CP : la 1re lettre … CM2 : la 5e)
     dico        sous quel mot chercher « chevaux » (CE2 : singulier, infinitif, masculin)
     niveau      dire un mot familier à l'école, un mot soutenu comme d'habitude, reconnaître le mot familier (CE1 à CM1) ou soutenu (CM2)
     degre       le mot le plus fort, ou le plus faible (CE2 : « il perçoit une gradation » ; cycle 3 : relations de gradation)
     definition  le mot précis des sciences, de l'histoire et de la géographie (CM1 : corpus de toutes les disciplines ; CM2 : vocabulaire précis)
   Années : programmes du cycle 2 (BO n°41 du 31/10/2024, annexe 3) et du cycle 3 (BO n°16 du 17/04/2025, annexe 1), relus le 25/12/2026.
   À FAIRE RELIRE PAR UN ADULTE : chaque ligne (une seule bonne réponse). */
import { capFirst, frList, slug } from '../../core/util.js';
import { atLevel } from '../calendar.js';

/* quatre mots rangés, qui ne diffèrent qu'à partir de la même lettre (vérifié par les tests) */
const ALPHABET = `
@CP-P4
ballon, fleur, maison, tortue
chat, lune, pomme, vache
arbre, dauphin, neige, soleil
bateau, girafe, lapin, robot
avion, cerise, mouton, tigre
gomme, jardin, poisson, sapin
citron, hibou, nuage, train
dragon, kiwi, pirate, radis
@CE1-P2
balle, biche, bougie, brebis
canard, cerise, cochon, cube
farine, ferme, fille, fourmi
lapin, livre, loup, lune
mardi, merle, miel, mouton
panda, peluche, pirate, poule
salade, serpent, singe, soupe
table, tigre, tomate, train
danse, dent, dindon, dragon
oiseau, olive, orange, ours
@CE2-P1
bague, balai, banane, bateau
cabane, canard, carotte, castor
chat, cheval, chien, chou
macaron, magie, maison, marmotte
pain, palais, panier, papillon
sable, salade, sapin, sauterelle
tambour, tapis, tarte, tasse
train, treize, triangle, trompette
plage, pleurer, pliage, plume
@CE2-P5
barbe, baril, baron, barque
carafe, caresse, carnet, carotte
marbre, marche, marin, marmite
monde, monnaie, monstre, montagne
parade, parc, parent, parfum
soldat, soleil, solide, solution
tracteur, train, tranche, travail
chaise, chaleur, chambre, chapeau
coude, couleur, coupe, courage
@CM1-P4
chambre, chameau, chamois, champion
courage, courbe, courgette, courir
portail, porte, portion, portrait
cartable, carte, cartilage, carton
montagne, monter, montre, monture
partage, partenaire, partie, partout
chance, chandelle, changer, chanson
compas, compote, comprendre, compter`;

/* phrase avec *mot* > mot du dictionnaire | autres mots # n (nom au singulier), v (verbe à l'infinitif), a (adjectif au masculin) */
const DICO = `
@CE2-P1
Les *chevaux* galopent. > cheval | chevaux, chevalier, cheveu # n
Il a deux *bateaux* rouges. > bateau | bateaux, battre, bâton # n
Des *animaux* dorment dans la grange. > animal | animaux, animer, amical # n
Nous *finissons* le puzzle. > finir | finissons, fin, finalement # v
Tu *chantes* très bien. > chanter | chantes, chant, chanson # v
Elle a mis sa robe *blanche*. > blanc | blanche, blancheur, banc # a
Cette histoire est trop *longue*. > long | longue, longueur, allonger # a
Les *choux* poussent au potager. > chou | choux, choisir, chouette # n
@CE2-P4
Nous *faisons* un gâteau. > faire | faisons, faisan, façon # v
Tu *viendras* demain. > venir | viendras, vendre, vent # v
Mes *yeux* piquent. > œil | yeux, vue, lunettes # n
Les *journaux* sont arrivés. > journal | journaux, journée, jour # n
Cette chatte est *rousse*. > roux | rousse, rougir, roue # a
Elle est très *heureuse*. > heureux | heureuse, heure, bonheur # a
Ils *prennent* le train. > prendre | prennent, prénom, apprendre # v
La nuit est *fraîche*. > frais | fraîche, fraise, fraîcheur # a
@CM1-P2
Elles *iront* à la piscine. > aller | iront, venir, ironie # v
On *veut* du soleil. > vouloir | veut, vœu, voir # v
Vous *êtes* en avance. > être | êtes, été, avoir # v
Ils *peuvent* entrer. > pouvoir | peuvent, peuple, peur # v
Je *sais* nager. > savoir | sais, saison, saisir # v
Les *travaux* avancent bien. > travail | travaux, travailler, traverser # n
Le ciel est couvert, la lumière est *grise*. > gris | grise, griser, grille # a
Tu *vois* un arc-en-ciel. > voir | vois, voix, voie # v`;

/* le mot entre *…* est familier, puis soutenu > le mot de tous les jours | autres mots */
const FAMILIER = `
@CE1-P4
Mon *pote* arrive demain. > ami | voisin, cousin, chien
On va *bouffer* des crêpes. > manger | vendre, préparer, jeter
Mets tes *godasses* ! > chaussures | lunettes, moufles, bretelles
Ce film est *marrant*. > drôle | triste, long, bruyant
Les *gosses* jouent dehors. > enfants | chats, voisins, parents
Il a une nouvelle *bagnole*. > voiture | maison, moto, raquette
@CE2-P2
J'ai fini mon *bouquin* hier soir. > livre | cahier, bouquet, dessin
Range tes *fringues* ! > vêtements | crayons, assiettes, bandes dessinées
Quel *boucan* dans l'escalier ! > bruit | froid, désordre, courant d'air
Quelle *trouille* j'ai eue ! > peur | faim, joie, chance
Elle *pige* très vite. > comprend | court, parle, grandit
J'en ai *marre* d'attendre. > assez | envie, besoin, peur
J'ai mal au *bide*. > ventre | genou, pied, bras
Ne fais pas la *tronche*. > tête | vaisselle, sieste, course
Ne sois pas si *froussard* ! > peureux | paresseux, bavard, gourmand
Ce livre est *barbant*. > ennuyeux | drôle, lourd, neuf`;
const SOUTENU = `
@CE2-P5
Son *époux* est boulanger. > mari | frère, voisin, père
Elle enfile ses *souliers*. > chaussures | gants, bagues, collants
Cette *demeure* a deux cents ans. > maison | statue, forêt, route
Il *réside* à Nantes. > habite | travaille, étudie, voyage
Nous allons *débuter* la séance. > commencer | terminer, quitter, retarder
@CM1-P3
Elle possède un *ouvrage* très rare. > livre | bijou, tableau, meuble
Un renard *dérobe* le fromage. > vole | mange, cache, renifle
Il est *las* de marcher. > fatigué | content, fier, capable
Le comte *songe* à partir. > pense | renonce, hésite, tarde
Voici vos *breuvages*. > boissons | desserts, cadeaux, lettres
Elle *converse* avec sa voisine. > parle | joue, travaille, danse
Le roi *ôte* son manteau. > enlève | cherche, déchire, montre`;
/* le mot à trouver | trois mots de même sens */
const LEFAMILIER = `
@CE2-P3
bouquin | livre, ouvrage, roman
bagnole | voiture, automobile, véhicule
marrant | drôle, amusant, comique
pote | ami, camarade, compagnon
fringues | vêtements, habits, tenue
boulot | travail, métier, emploi
@CM1-P1
tronche | visage, figure, face
fric | argent, monnaie, somme
trouille | peur, crainte, frayeur
piger | comprendre, saisir, deviner
baraque | maison, logement, habitation
bouffer | manger, déjeuner, dîner`;
const LESOUTENU = `
@CM2-P1
automobile | voiture, bagnole, caisse
demeure | maison, baraque, logement
souliers | chaussures, baskets, godasses
époux | mari, copain, amoureux
labeur | travail, boulot, métier
effroi | peur, trouille, frousse
solliciter | demander, réclamer, vouloir
fastidieux | ennuyeux, barbant, rasoir
las | fatigué, crevé, claqué
choir | tomber, dégringoler, glisser`;

/* question > réponse | autres # indice # explication */
const DEGRE = `
@CE2-P4
Quel mot dit la plus grande chaleur ? > brûlant | tiède, chaud, doux # Range-les : d'abord celui de l'eau du bain de bébé. # Du plus faible au plus fort : tiède, chaud, brûlant.
Quel mot dit le plus grand froid ? > glacial | frais, froid, tiède # Un seul ressemble au mot « glace ». # Du plus faible au plus fort : frais, froid, glacial.
Quel mot dit la plus petite taille ? > minuscule | petit, court, moyen # Il faudrait presque une loupe ! # « Minuscule » veut dire « très, très petit », comme une fourmi.
Quel mot dit la plus grande taille ? > gigantesque | grand, haut, moyen # Un seul fait penser aux géants. # « Gigantesque » veut dire « très, très grand », comme un géant.
Quel bruit est le plus fort ? > un vacarme | un murmure, un froissement, un soupir # Lequel te réveillerait en pleine nuit ? # Un murmure s'entend à peine. Un vacarme casse les oreilles !
Quel bruit est le plus faible ? > un murmure | un cri, un hurlement, un vacarme # Lequel ne réveille personne ? # Un murmure s'entend à peine. Le cri, le hurlement et le vacarme sont bien plus forts.
Quel verbe dit l'allure la plus rapide ? > foncer | marcher, trottiner, se promener # Lequel ferais-tu pour attraper ton bus ? # Du plus lent au plus rapide : se promener, trottiner, foncer.
Quel mot dit la plus grande beauté ? > magnifique | joli, mignon, plaisant # Lequel dirais-tu devant un feu d'artifice ? # « Magnifique » est plus fort que « joli » et que « mignon ».
@CM1-P2
Quel mot dit la peur la plus forte ? > l'épouvante | l'inquiétude, la crainte, le souci # Laquelle fait crier ? # L'inquiétude et la crainte sont de petites peurs. L'épouvante, elle, fait crier.
Quel mot dit la plus grande colère ? > la fureur | l'agacement, l'impatience, la mauvaise humeur # Un seul est de la famille du mot « furieux ». # Du plus faible au plus fort : l'agacement, la colère, la fureur.
Quel mot dit la plus grande tristesse ? > le désespoir | la déception, le regret, l'ennui # Lequel veut dire qu'on ne croit plus à rien de bon ? # Une déception passe vite. Dans le désespoir, on a perdu tout espoir.
Quelle pluie est la plus forte ? > un déluge | une bruine, une averse, une ondée # Laquelle ferait déborder les rivières ? # Du plus faible au plus fort : la bruine, l'averse, le déluge.
Quel vent est le plus fort ? > un ouragan | une brise, un courant d'air, un souffle # Lequel arrache les toits ? # La brise rafraîchit, l'ouragan arrache les toits.
Quel verbe dit l'allure la plus lente ? > flâner | courir, galoper, trotter # Lequel va bien avec une promenade sans but ? # Flâner, c'est se promener sans se presser. Trotter et galoper sont bien plus rapides.
Quel mot dit la plus grande fatigue ? > épuisé | fatigué, reposé, endormi # Lequel veut dire qu'on n'a plus du tout de force ? # « Épuisé » est plus fort que « fatigué » : il ne reste plus aucune force.
Quel mot dit la plus grande quantité ? > une multitude | une poignée, une dizaine, une paire # Laquelle ne pourrait-on pas compter ? # Une paire, une poignée, une dizaine, puis une multitude, trop grande pour être comptée.
@CM2-P1
Quel mot dit la plus grande surprise ? > stupéfait | étonné, curieux, attentif # Lequel laisse bouche bée ? # Du plus faible au plus fort : étonné, surpris, stupéfait.
Quel mot dit la plus grande joie ? > l'euphorie | la satisfaction, le plaisir, le contentement # Laquelle fait sauter partout ? # Le contentement est une joie calme. L'euphorie est une joie si forte qu'elle déborde.
Quel verbe dit le sentiment le plus fort ? > vénérer | apprécier, estimer, aimer bien # Lequel conviendrait pour un dieu ou une idole ? # Du plus faible au plus fort : apprécier, admirer, vénérer.
Quel mot dit la plus grande saleté ? > crasseux | taché, poussiéreux, terne # Un seul est de la famille du mot « crasse ». # Du plus faible au plus fort : taché, sale, crasseux.
Quel mot dit la plus grande richesse ? > richissime | aisé, économe, généreux # Dans quel mot retrouves-tu « riche » ? # La fin « -issime » veut dire « très, très » : une personne richissime est très, très riche.
Quel mot dit le plus grand danger ? > mortel | risqué, imprudent, délicat # Lequel fait penser à la mort ? # Du plus faible au plus fort : délicat, risqué, mortel.`;

/* définition > mot | autres mots de la même matière # indice # explication */
const DEFINITION = `
@CM1-P2
Passage de l'eau liquide à l'état de vapeur. > l'évaporation | la fusion, la solidification, la condensation # Pense à une flaque d'eau au soleil. # « Évaporation » est de la famille du mot « vapeur ». Au soleil, la flaque sèche par évaporation.
Passage d'un solide à l'état liquide, à la chaleur. > la fusion | l'évaporation, la solidification, la condensation # Pense à un glaçon oublié sur la table. # Pendant la fusion, le solide fond, comme un glaçon ou du chocolat au soleil.
Passage d'un liquide à l'état solide. > la solidification | la fusion, l'évaporation, la condensation # Pense à l'eau mise au congélateur. # Dans « solidification », on retrouve « solide ». Au congélateur, l'eau devient de la glace.
Animal qui chasse d'autres animaux pour les manger. > un prédateur | une proie, un herbivore, un parasite # Le renard en est un pour la poule. # Un prédateur chasse, une proie est chassée. Le renard chasse la poule.
Animal qui se nourrit de plantes. > un herbivore | un carnivore, un prédateur, un omnivore # La vache et le lapin en sont. # Dans « herbivore », on entend « herbe ». La vache, le lapin et la girafe en sont.
Animal qui mange des plantes et d'autres animaux. > un omnivore | un herbivore, un carnivore, un parasite # L'ours et le cochon en sont. # Un omnivore mange de tout, comme l'ours, le cochon ou l'être humain.
Moment où une graine commence à pousser. > la germination | la pollinisation, la floraison, la récolte # Une petite racine sort la première. # On dit que la graine germe : c'est la germination. Une racine sort, puis une tige.
Transport du pollen d'une fleur à une autre. > la pollinisation | la germination, la floraison, la digestion # L'abeille et le vent s'en chargent. # Dans « pollinisation », on entend « pollen ». L'abeille le transporte en butinant.
Tremblement de la surface de la Terre. > un séisme | une éruption, un cyclone, une avalanche # Les murs bougent et les verres tintent. # « Séisme » est le mot des scientifiques pour dire « tremblement de terre ».
Bande de terre qui longe la mer. > le littoral | le relief, la frontière, le plateau # On y trouve des plages, des ports et des falaises. # Le littoral, c'est le bord de mer, avec ses plages, ses ports et ses falaises.
Cours d'eau qui se jette dans la mer. > un fleuve | un affluent, un canal, un étang # La Loire et la Seine en sont. # Un fleuve va jusqu'à la mer, comme la Loire, la Seine ou le Rhône.
Forme du terrain, avec ses plaines et ses montagnes. > le relief | le climat, le littoral, la frontière # Sur une carte, on le montre avec du vert, du jaune et du brun. # Montagnes, collines, plaines et plateaux forment le relief d'un pays.
Ligne qui sépare deux pays. > une frontière | une région, un continent, un littoral # On la traverse pour aller en Espagne. # Pour entrer dans un autre pays, on passe la frontière.
Tour principale d'un château fort. > le donjon | le rempart, le pont-levis, le créneau # Le seigneur s'y réfugiait en cas d'attaque. # Le donjon est la plus haute tour du château : le seigneur s'y réfugiait.
Fossés remplis d'eau autour d'un château. > les douves | les remparts, les créneaux, les oubliettes # On les traversait par le pont-levis. # Les douves empêchaient les ennemis d'approcher des murs du château.
Construction romaine qui apporte l'eau à une ville. > un aqueduc | un amphithéâtre, un temple, une arène # Le pont du Gard en fait partie. # En latin, « aqua » veut dire « eau ». L'aqueduc apporte l'eau jusqu'à la ville.
@CM1-P5
Période d'avant l'invention de l'écriture. > la Préhistoire | l'Antiquité, le Moyen Âge, la Renaissance # On peignait alors sur les murs des grottes. # La Préhistoire vient avant l'Histoire, qui commence avec l'écriture.
Pays gouverné par un roi ou une reine. > une monarchie | une république, une province, une commune # La France en était une avant la Révolution. # Dans une monarchie règne un roi ou une reine. Dans une république, on élit un président.
Pays sans roi, où les dirigeants sont élus. > une république | une monarchie, un royaume, une colonie # C'est le cas de la France d'aujourd'hui. # La France est une république : les citoyens votent pour choisir leurs dirigeants.
Suite de rois d'une même famille. > une dynastie | une armée, une croisade, une république # Celle des Capétiens a duré plusieurs siècles. # De père en fils, les Capétiens ont régné longtemps : c'était une dynastie.
Personne qui fouille le sol pour étudier le passé. > archéologue | géographe, astronome, architecte # Son outil préféré est une petite brosse. # Un ou une archéologue fouille le sol et retrouve les traces du passé.
Technique pour copier un livre en très grand nombre. > l'imprimerie | la gravure, l'écriture, la photographie # Gutenberg l'a rendue célèbre. # Avec l'imprimerie de Gutenberg, on n'a plus recopié les livres à la main.
Transformation des aliments dans notre corps. > la digestion | la respiration, la circulation, la transpiration # L'estomac et l'intestin y travaillent. # Pendant la digestion, l'estomac et l'intestin transforment ce que l'on mange.
Roche fondue, sous un volcan. > le magma | le granit, le charbon, la cendre # Une fois sortie du volcan, on l'appelle la lave. # Sous la terre, la roche fondue s'appelle le magma. Dehors, c'est la lave.
Temps qu'il fait d'habitude dans une région. > le climat | le relief, le paysage, la saison # Il est doux en Bretagne et chaud dans le désert. # Le climat dit le temps habituel d'un lieu : doux, sec, chaud ou froid.
Cours d'eau qui en rejoint un autre. > un affluent | un estuaire, un océan, un canal # La Marne en est un pour la Seine. # La Marne se jette dans la Seine : elle est son affluent.
@CM2-P1
Chemin d'une planète autour de son étoile. > l'orbite | l'éclipse, l'équateur, l'atmosphère # La Terre la parcourt en un an. # L'orbite de la Terre, c'est son chemin autour du Soleil. Elle le parcourt en un an.
Moment où la Lune cache le Soleil. > une éclipse | une marée, une comète, une orbite # Il fait alors sombre en pleine journée. # Pendant une éclipse, la Lune passe devant le Soleil : il fait sombre en plein jour.
Suite d'êtres vivants où chacun mange le précédent. > une chaîne alimentaire | une espèce, un troupeau, une migration # Par exemple : la salade, la limace, le hérisson. # La limace mange la salade, le hérisson mange la limace : c'est une chaîne alimentaire.
Qui ne s'épuise pas, comme l'énergie du vent. > renouvelable | fossile, polluant, électrique # Le soleil et l'eau donnent aussi une énergie de ce genre. # Le vent, l'eau et le soleil donnent une énergie renouvelable. Le pétrole, lui, s'épuise.
Disparition complète d'une espèce. > l'extinction | la migration, l'adaptation, la reproduction # Le dodo en a été victime. # Le dodo n'existe plus nulle part : son espèce a connu l'extinction.
Grand voyage que font des animaux chaque année. > la migration | l'hibernation, l'extinction, l'exploration # Les hirondelles partent en automne et reviennent au printemps. # La migration mène les hirondelles en Afrique pour l'hiver.
Large embouchure d'un fleuve, où remonte la marée. > un estuaire | un affluent, une source, un barrage # La Gironde en est un. # Dans un estuaire, l'eau douce du fleuve rencontre l'eau salée de la mer.
Très grande ville, avec ses banlieues. > une métropole | un village, une commune, un quartier # Lyon, Lille et Marseille en sont. # Une métropole attire beaucoup d'habitants et d'entreprises, comme Lyon ou Lille.
Nombre d'habitants par kilomètre carré. > la densité | la superficie, l'altitude, la frontière # Elle est forte en ville et faible à la montagne. # Quand beaucoup de gens vivent sur peu de place, la densité est forte.
Hauteur d'un lieu au-dessus du niveau de la mer. > l'altitude | la densité, la profondeur, la superficie # Celle du mont Blanc est la plus grande des Alpes. # L'altitude se mesure depuis le niveau de la mer. Plus elle est grande, plus il fait froid.
Accord qui arrête les combats d'une guerre. > un armistice | une bataille, une tranchée, une invasion # On fête celui du 11 novembre. # L'armistice du 11 novembre 1918 a arrêté les combats de la Première Guerre mondiale.
Long fossé où s'abritaient les soldats. > une tranchée | une caserne, un rempart, un donjon # On y vivait dans la boue, pendant la Première Guerre mondiale. # Les soldats creusaient des tranchées pour s'abriter des tirs. Dans une tranchée, on vivait dans la boue.
Droit de vote donné à tous les adultes d'un pays. > le suffrage universel | la monarchie absolue, le service militaire, le couronnement # En France, les femmes ont ce droit depuis 1944. # Avec le suffrage universel, tous les citoyens adultes peuvent voter, femmes et hommes.
Texte qui fixe les grandes règles d'un État. > une constitution | une ordonnance, une encyclopédie, une biographie # Celle de la France date de 1958. # Une constitution dit comment un pays est gouverné. Celle de la France date de 1958.
Invention qui a fait rouler les premiers trains. > la machine à vapeur | le moteur électrique, l'éolienne, la boussole # On lui donnait de l'eau et du charbon. # Le charbon chauffait l'eau, et la vapeur faisait avancer le train : c'est la machine à vapeur.
Personnes qui luttaient en secret contre l'occupant. > les résistants | les chevaliers, les députés, les explorateurs # Jean Moulin et Lucie Aubrac en étaient. # Pendant la Seconde Guerre mondiale, les résistants luttaient en secret, comme Jean Moulin.`;

const RANGS = ['première', 'deuxième', 'troisième', 'quatrième', 'cinquième'];
const REGLES = {
  n: ['Le dictionnaire donne les noms au singulier.', (m, r, g, G) => `${G(m)} est le pluriel du mot ${g(r)}. On cherche un nom au singulier.`],
  v: ['Le dictionnaire donne les verbes à l’infinitif.', (m, r, g, G) => `${G(m)} est une forme du verbe ${g(r)}. On cherche un verbe à l’infinitif.`],
  a: ['Le dictionnaire donne les adjectifs au masculin.', (m, r, g, G) => `${G(m)} est le féminin du mot ${g(r)}. On cherche un adjectif au masculin.`]
};

/* outils : { add, phrase, list, g, G } de vocab.js */
export function complete({ add, phrase, list, g, G }) {
  const each = (bank, fn) => {
    let A = 0;
    for (const l of bank.trim().replace(/'/g, '’').split('\n')) if (l[0] === '@') A = atLevel(l.slice(1)); else fn(l.split(/ [>|#] /), A);
  };
  each(ALPHABET, ([mots], A) => {
    const m = list(mots), n = [...m[0]].findIndex((c, i) => m.some(x => x[i] !== c)), lettres = m.map(x => x[n]), debut = m[0].slice(0, n);
    for (const [ou, i] of [['premier', 0], ['dernier', 3]]) {
      const autres = lettres.filter((_, k) => k !== i).map(g);
      add('alphabet', n ? 'alphabet.suite' : 'alphabet', A, m[0] + '-' + m[3] + ':' + ou, {
        prompt: `Quel mot vient en ${ou} dans le dictionnaire ?`, answer: m[i], wrong: m.filter((_, k) => k !== i),
        hint: n ? `Ils commencent tous par ${g(debut)}. Compare la ${RANGS[n]} lettre.` : 'Regarde la première lettre de chaque mot. Suis l’alphabet.',
        explain: n ? `C’est ${g(m[i])}. ${capFirst(RANGS[n])} lettre : ${g(lettres[i])} vient ${i ? 'après' : 'avant'} ${frList(autres)}.`
          : `C’est ${g(m[i])}. ${g(lettres[i])} vient ${i ? 'après' : 'avant'} ${frList(autres)}.`,
        data: { alphabet: true }
      });
    }
  });
  each(DICO, ([ph, answer, faux, regle], A) => {
    const { word, texte, tokens } = phrase(ph), prompt = `Sous quel mot chercher ${g(word)} dans le dictionnaire ?`, [hint, explain] = REGLES[regle];
    add('dico', 'dico', A, slug(answer), { prompt, say: texte + ' ' + prompt, answer, wrong: list(faux), hint, explain: explain(word, answer, g, G), data: { word, tokens } });
  });
  for (const [bank, notion, demande, dit] of [
    [FAMILIER, 'niveau', m => `${G(m)} est familier. Que dit-on à l’école ?`, 'entre amis'],
    [SOUTENU, 'niveau.soutenu', m => `${G(m)} est soutenu. Que dit-on d’habitude ?`, 'dans un beau livre']
  ]) each(bank, ([ph, answer, faux], A) => {
    const { word, texte, tokens } = phrase(ph), prompt = demande(word);
    add('niveau', notion, A, slug(answer) + ':' + slug(word), {
      prompt, say: texte + ' ' + prompt, answer, wrong: list(faux), hint: 'Dis la phrase avec chaque réponse. Laquelle garde le même sens ?',
      explain: `${G(word)} se dit ${dit}. Le mot de tous les jours, c’est ${g(answer)}.`, data: { word, tokens }
    });
  });
  for (const [bank, notion, nom, hint] of [
    [LEFAMILIER, 'niveau', 'familier', 'Lequel ne dirais-tu pas à ta directrice ou à ton directeur ?'],
    [LESOUTENU, 'niveau.soutenu', 'soutenu', 'Lequel lit-on surtout dans les livres ?']
  ]) each(bank, ([answer, faux], A) => add('niveau', notion, A, slug(list(faux)[0]) + ':' + nom, {
    prompt: nom === 'familier' ? 'Quel mot est familier ?' : 'Quel mot est le plus soutenu ?', answer, wrong: list(faux), hint,
    explain: nom === 'familier' ? `${G(answer)} se dit entre amis. À l’école, on dit plutôt ${g(list(faux)[0])}.` : `${G(answer)} est un mot soutenu. D’habitude, on dit ${g(list(faux)[0])}.`,
    data: {}
  }));
  each(DEGRE, ([prompt, answer, faux, hint, explain], A) => add('degre', 'degre', A, slug(answer) + ':' + slug(prompt.replace(/ ?\?$/, '').split(' ').pop()), {
    prompt, answer, wrong: list(faux), hint, explain, data: {}
  }));
  each(DEFINITION, ([def, answer, faux, hint, explain], A) => add('definition', 'matieres', A, slug(answer.replace(/^(une?|les?|la) |^l’/, '')), {
    prompt: 'Quel mot correspond à cette définition ?', say: def + ' Quel mot correspond à cette définition ?', answer, wrong: list(faux), hint, explain, data: { def }
  }));
}
