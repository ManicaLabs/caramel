/* ============ VOCABULAIRE — axe 'fr.vocab' · jeu « Le Jardin des mots » (CDC v2 §6, jeu 7) ============
   Module pur. gen(A, rng, opts) → item, déterministe, pour tout A ∈ [0 ; 5,6] (core/levels.js).
   SOURCES (lues le 23/12/2026) : programmes de français du cycle 2 (BO n°41 du 31/10/2024, annexe 3) et du cycle 3 (BO n°16
   du 17/04/2025, annexe 1), « Établir des relations entre les mots » : seule l'année est donnée (src 'annee') ;
   progression : CDC §5.2.

   CE QUE L'ÉCRAN REÇOIT (ui 'choix', sauf paires : voir paires.js ; clé 'fr.vocab:<kind>:<sujet>[:<variante>]') : data =
     categorie  { words: ['une pomme', 'une poire', 'une fraise'] } (champ lexical, au CM2 : mots sans article)
     contraire, synonyme  { word } ; dès le CE2 { word, tokens } : la phrase, le mot en valeur porte on: true
     famille    { word }          intrus  { of: 'categorie' | 'famille' | 'champ' } (les quatre mots sont les choix)
     prefixe, suffixe  { affix } (la question entière est dans prompt)          figure  { expr }
     alphabet  { alphabet }   definition  { def }   dico, niveau  { word, tokens }   niveau, degre  {} (v2.26 : vocab-2.js)
     sens       { word, tokens, mode: 'sens' } : choisir le sens ; { word, sense, mode: 'phrase' } : choisir la phrase
   tokens : [{ t, on?, p? }], une espace entre deux morceaux (jamais d'article élidé avant le mot en valeur).
   opts : avoid (un sujet déjà vu, fruits ou dent, ne revient sous aucune forme tant qu'il reste autre chose), kind, notion
   (imposés), locked (notions à éviter ; ignoré si tout est verrouillé).
   À FAIRE RELIRE PAR UN ADULTE : chaque ligne des banques (une seule bonne réponse). */

import { frTypo, clamp, slug, capFirst, frList, firstFit, EXPLAIN_MAX } from '../../core/util.js';
import { A_MAX } from '../../core/levels.js';
import { atLevel } from '../calendar.js';
import { relie, trios } from './paires.js';
import { complete } from './vocab-2.js';

export const axis = 'fr.vocab';
export const KINDS = Object.freeze(['categorie', 'contraire', 'synonyme', 'famille', 'intrus', 'prefixe', 'suffixe', 'sens', 'figure', 'paires', 'alphabet', 'dico', 'niveau', 'degre', 'definition']);

/* ================= CALENDRIER DES NOTIONS ================= */
const N = (at, fam, src, note) => ({ at, fam: 'fr.vocab:' + fam, src, note });
export const NOTIONS = Object.freeze({
  'fr.vocab:categorie':        N('CP-P1', 'categories', 'annee', 'CP : ranger des mots (véhicules, meubles, fruits)'),
  'fr.vocab:contraire':        N('CP-P1', 'contraires', 'annee', 'CP : trouver des antonymes (lourd, léger)'),
  'fr.vocab:intrus':           N('CP-P3', 'categories', 'annee', 'CP : justifier un rangement'),
  'fr.vocab:categorie.fine':   N('CE1-P1', 'categories', 'annee', 'CE1 : termes génériques plus précis'),
  'fr.vocab:synonyme':         N('CE1-P1', 'synonymes', 'annee', 'programme : dès le CP'),
  'fr.vocab:contraire.ce1':    N('CE1-P2', 'contraires', 'annee', 'mots moins fréquents'),
  'fr.vocab:synonyme.phrase':  N('CE2-P1', 'synonymes', 'annee', 'remplacer un mot dans une phrase'),
  'fr.vocab:famille':          N('CE2-P1', 'familles', 'annee', 'CE2 : partie commune (port, portuaire, aéroport)'),
  'fr.vocab:contraire.phrase': N('CE2-P2', 'contraires', 'annee', 'dans une phrase, avec le bon accord'),
  'fr.vocab:intrus.famille':   N('CE2-P3', 'familles', 'caramel', 'format Repères (CM2, exercice 29)'),
  'fr.vocab:prefixe':          N('CM1-P1', 'prefixes', 'annee', 'CM1 : relations morphologiques'),
  'fr.vocab:suffixe':          N('CM1-P2', 'suffixes', 'annee', 'CM1 : relations morphologiques'),
  'fr.vocab:sens':             N('CM1-P3', 'sens', 'annee', 'CM1 : mots polysémiques en contexte'),
  'fr.vocab:figure':           N('CM2-P1', 'figure', 'annee', 'expressions rencontrées dès le cycle 2'),
  'fr.vocab:sens.phrase':      N('CM2-P2', 'sens', 'caramel', 'format Repères (CM2, exercice 28)'),
  'fr.vocab:champ':            N('CM2-P3', 'champs', 'annee', 'CM2 : différents univers'),
  'fr.vocab:alphabet':         N('CP-P4', 'dictionnaire', 'annee', 'CP'),
  'fr.vocab:alphabet.suite':   N('CE1-P2', 'dictionnaire', 'annee', 'CE1 : la 2e lettre'),
  'fr.vocab:dico':             N('CE2-P1', 'dictionnaire', 'annee', 'CE2'),
  'fr.vocab:niveau':           N('CE1-P4', 'niveaux', 'annee', 'CE1'),
  'fr.vocab:niveau.soutenu':   N('CE2-P5', 'niveaux', 'annee', 'CE2'),
  'fr.vocab:degre':            N('CE2-P4', 'degres', 'annee', 'CE2, cycle 3'),
  'fr.vocab:matieres':         N('CM1-P2', 'matieres', 'annee', 'toutes les disciplines')
});
/* child complète « Tu n’as pas encore appris … en classe ? » */
export const FAMILIES = Object.freeze({
  'fr.vocab:categories': { child: 'à ranger les mots', adult: 'Catégories de mots (mots génériques)', icon: '🧺' },
  'fr.vocab:contraires': { child: 'les contraires', adult: 'Contraires (antonymes)', icon: '🌗' },
  'fr.vocab:synonymes':  { child: 'les mots de même sens', adult: 'Synonymes', icon: '👯' },
  'fr.vocab:familles':   { child: 'les familles de mots', adult: 'Familles de mots', icon: '🌳' },
  'fr.vocab:prefixes':   { child: 'les préfixes', adult: 'Préfixes', icon: '🌱' },
  'fr.vocab:suffixes':   { child: 'les suffixes', adult: 'Suffixes', icon: '🍃' },
  'fr.vocab:sens':       { child: 'les mots qui ont plusieurs sens', adult: 'Mots à plusieurs sens (polysémie)', icon: '🔀' },
  'fr.vocab:figure':     { child: 'les expressions imagées', adult: 'Sens propre et sens figuré', icon: '🎭' },
  'fr.vocab:champs':     { child: 'les champs lexicaux', adult: 'Champs lexicaux', icon: '🌾' },
  'fr.vocab:dictionnaire': { child: 'à chercher un mot dans le dictionnaire', adult: 'Ordre alphabétique et dictionnaire', icon: '📖' },
  'fr.vocab:niveaux':    { child: 'les mots familiers et les mots soutenus', adult: 'Niveaux de langue', icon: '🎩' },
  'fr.vocab:degres':     { child: 'à trouver le mot le plus fort', adult: 'Du mot le plus faible au plus fort', icon: '🌡️' },
  'fr.vocab:matieres':   { child: 'les mots des sciences et de l’histoire', adult: 'Mots précis : sciences, histoire, géographie', icon: '🔬' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });

/* ================= BANQUES =================
   @palier vaut pour les lignes qui suivent ; ' devient ’ ; * entoure le mot en valeur ; > annonce la bonne réponse,
   | les mauvaises, # ce qui sert à l'indice et à l'explication. */

/* pluriel : membres | mauvaises réponses # ce qu'ils ont en commun (indice, sans le mot de la catégorie) */
const CATEGORIES = `
@CP-P1
fruits : une pomme, une poire, une banane, une cerise, une fraise, un abricot, un kiwi, un melon | légumes, fleurs, gâteaux # Ils ont souvent un noyau ou des pépins.
légumes : une carotte, un poireau, un navet, un radis, un chou, une betterave | fruits, fleurs, champignons # On les fait pousser au potager.
animaux : un chat, un cheval, une vache, un lapin, une poule, un mouton, une souris | plantes, jouets, véhicules # Ils mangent, ils bougent et ils dorment.
couleurs : le rouge, le bleu, le vert, le jaune, le rose, le noir, le gris, le violet | formes, nombres, crayons # On les mélange avec un pinceau.
vêtements : un pull, une robe, un pantalon, une jupe, un manteau, une chemise, un short | meubles, jouets, bijoux # On les enfile le matin pour s'habiller.
jouets : une poupée, une toupie, une peluche, un yoyo, un hochet, un cerf-volant | outils, meubles, animaux # On les sort quand on veut s'amuser.
meubles : une table, une chaise, un lit, une armoire, un fauteuil, une commode, un canapé | vêtements, outils, jouets # On s'en sert pour s'asseoir, dormir ou ranger.
véhicules : une voiture, un camion, un bus, une moto, un tracteur, un taxi, une ambulance | maisons, animaux, outils # Ils ont des roues et un moteur.
fleurs : une rose, une tulipe, une marguerite, un coquelicot, une violette, une jonquille | arbres, fruits, légumes # On en fait de jolis bouquets.
outils : un marteau, une scie, un tournevis, une pince, une pelle, un râteau, une hache | meubles, jouets, véhicules # On s'en sert pour bricoler ou jardiner.
jours : lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche | mois, saisons, heures # Il y en a sept dans la semaine.
nombres : trois, sept, dix, cinq, huit, deux, quatre | lettres, couleurs, jours # On s'en sert pour compter.
oiseaux : un moineau, un pigeon, un canard, une poule, un merle, un aigle, un hibou | poissons, insectes, fleurs # Ils ont des plumes et un bec.
boissons : de l'eau, du lait, du thé, du café, du sirop, de la limonade | gâteaux, fruits, légumes # On les avale quand on a soif.
@CP-P3
mois : janvier, mars, avril, mai, juin, juillet, août, octobre | jours, saisons, fêtes # Il y en a douze dans l'année.
poissons : une truite, un saumon, une sardine, un requin, un thon, une carpe | oiseaux, insectes, coquillages # Ils nagent et ils ont des nageoires.
insectes : une abeille, un papillon, une mouche, une coccinelle, une fourmi, un moustique | oiseaux, poissons, serpents # Ils sont petits et ils ont six pattes.
saisons : le printemps, l'été, l'automne, l'hiver | mois, jours, fêtes # Il y en a quatre dans l'année.
sports : le judo, le tennis, le football, le rugby, la natation, l'escrime | métiers, outils, jouets # On s'entraîne pour progresser.
instruments de musique : une flûte, un piano, une guitare, un violon, un tambour, une harpe | outils, chansons, danses # On en joue pour faire de la musique.
@CE1-P1
métiers : boulanger, dentiste, maçon, vétérinaire, journaliste, coiffeuse, infirmière, agricultrice | sports, jeux, loisirs # On les apprend pour travailler.
arbres : un chêne, un sapin, un bouleau, un pommier, un platane, un érable | fleurs, champignons, fruits # Ils ont un tronc et des branches.
@CE1-P3
bijoux : une bague, un collier, un bracelet, une broche, un pendentif | vêtements, outils, jouets # Ils brillent et ils sont souvent en or.
pays : la France, l'Italie, le Maroc, le Japon, le Canada, la Grèce, le Sénégal | villes, continents, montagnes # Chacun a son drapeau.
émotions : la joie, la peur, la colère, la tristesse, la surprise | maladies, métiers, jeux # On les ressent dans son cœur.
@CE1-P5
agrumes : une orange, un citron, une mandarine, un pamplemousse, une clémentine | fruits rouges, légumes, céréales # Ils ont des quartiers et un jus acide.
@CE2-P1
mammifères : un chien, une vache, un ours, un dauphin, une souris, une baleine | poissons, oiseaux, reptiles # Leurs petits boivent le lait de leur mère.
habitations : une maison, un immeuble, un chalet, un igloo, une cabane, un château | véhicules, quartiers, meubles # On y vit à l'abri.
@CE2-P3
reptiles : un lézard, une vipère, un iguane, un crocodile, une tortue | poissons, insectes, mammifères # Ils ont des écailles et ils se chauffent au soleil.
rapaces : un aigle, un faucon, un vautour, un hibou, une chouette | rongeurs, reptiles, insectes # Ils ont un bec crochu et des serres.
rongeurs : une souris, un hamster, un écureuil, un castor, une marmotte | rapaces, reptiles, insectes # Leurs dents de devant poussent toute leur vie.
@CE2-P5
céréales : le blé, le riz, le maïs, l'orge, l'avoine | légumes, fruits, épices # On récolte leurs grains, souvent pour en faire de la farine.
métaux : le fer, le cuivre, l'or, l'argent, l'aluminium | tissus, pierres, plastiques # Ils brillent, et on peut les faire fondre.`;

/* catégorie (membres plus haut) : intrus = ce qu'il est ; … */
const INTRUS = `
@CP-P3
fruits : une carotte = un légume ; une rose = une fleur
légumes : une banane = un fruit ; une tulipe = une fleur
animaux : un camion = un véhicule ; un sapin = un arbre
vêtements : un lit = un meuble ; une poupée = un jouet
meubles : un marteau = un outil ; un manteau = un vêtement
outils : une chaise = un meuble ; une toupie = un jouet
jours : juin = un mois ; hiver = une saison
nombres : rouge = une couleur ; lundi = un jour
couleurs : le carré = une forme ; le lundi = un jour
oiseaux : un papillon = un insecte ; une truite = un poisson
véhicules : un cheval = un animal ; un lit = un meuble
fleurs : un chêne = un arbre ; une poire = un fruit
@CE1-P1
mois : samedi = un jour ; automne = une saison
poissons : un canard = un oiseau ; un crabe = un crustacé
instruments de musique : un marteau = un outil ; une toupie = un jouet
arbres : une jonquille = une fleur ; un cèpe = un champignon
métiers : judo = un sport ; piano = un instrument
@CE2-P1
insectes : une araignée = un animal à huit pattes ; un moineau = un oiseau
agrumes : une cerise = un fruit rouge ; une carotte = un légume
mammifères : un requin = un poisson ; une sardine = un poisson
@CE2-P4
reptiles : une grenouille = un amphibien ; un scarabée = un insecte
rapaces : un canard = un oiseau d'eau ; une chauve-souris = un mammifère`;

/* mot > contraire | mauvaises réponses (un mot de même sens, des mots voisins) # phrase : l'indice s'arrête à ~ */
const CONTRAIRES = `
@CP-P1
grand > petit | gros, long, fort # Un géant est grand, une fourmi est ~petite.
chaud > froid | doux, sec, sucré # Le feu est chaud, la glace est ~froide.
jour > nuit | soleil, matin, midi # Le soleil brille le jour. La lune brille la ~nuit.
ouvert > fermé | cassé, rangé, grand # Le matin, le portail est ouvert. Le soir, il est ~fermé.
monter > descendre | grimper, sauter, marcher # On monte en haut du toboggan. Puis on ~descend.
propre > sale | beau, neuf, lavé # Après le bain, on est propre. Dans la boue, on est ~sale.
content > triste | joyeux, drôle, sage # Il rit, il est content. Il pleure, il est ~triste.
rapide > lent | pressé, léger, fort # Le lièvre est rapide, l'escargot est ~lent.
plein > vide | rempli, lourd, rond # Avec de l'eau, le seau est plein. Sans eau, il est ~vide.
haut > bas | grand, loin, droit # Le toit est haut, le tapis est ~bas.
noir > blanc | gris, foncé, sombre # Le charbon est noir, le lait est ~blanc.
dedans > dehors | dessus, devant, derrière # Il pleut, on joue dedans. Il fait beau, on joue ~dehors.
devant > derrière | dessus, dedans, loin # Le cheval est devant, la charrette est ~derrière.
avant > après | pendant, hier, bientôt # On se lave les mains avant le repas. Et les dents, c'est ~après.
fort > faible | costaud, grand, rapide # L'ours est fort, le poussin est ~faible.
entrer > sortir | venir, rentrer, passer # Le soir, les vaches entrent dans l'étable. Le matin, elles en ~sortent.
dernier > premier | deuxième, seul, suivant # L'escargot arrive dernier, le lapin arrive ~premier.
beaucoup > peu | trop, assez, très # Un éléphant mange beaucoup, une souris mange ~peu.
matin > soir | midi, demain, jour # On se lève le matin. On se couche le ~soir.
été > hiver | soleil, automne, printemps # On se baigne en été. On skie en ~hiver.
@CP-P3
facile > difficile | simple, rapide, court # Compter jusqu'à dix, c'est facile. Jusqu'à mille, c'est ~difficile.
lourd > léger | gros, solide, épais # Un rocher est lourd, une plume est ~légère.
mouillé > sec | trempé, froid, propre # Sous la pluie, on est mouillé. Au soleil, on est vite ~sec.
vieux > jeune | âgé, petit, grand # Un grand-père est vieux, un bébé est ~jeune.
gentil > méchant | calme, doux, poli # Le mouton est gentil. Le loup des contes est ~méchant.
commencer > finir | continuer, essayer, jouer # On commence un livre à la première page. À la dernière, on le ~finit.
allumer > éteindre | éclairer, brûler, chauffer # On allume la lampe pour lire. Pour dormir, il faut ~éteindre.
rire > pleurer | sourire, chanter, jouer # Un clown fait rire, un oignon fait ~pleurer.
debout > assis | droit, levé, réveillé # Dans la cour, on est debout. Sur une chaise, on est ~assis.
perdre > gagner | jouer, tomber, oublier # Le dernier a perdu, le premier a ~gagné.
arriver > partir | venir, entrer, avancer # Les hirondelles arrivent au printemps. En automne, elles ~partent.
loin > près | haut, dehors, là-bas # La lune est loin. Mes pieds sont tout ~près.
jamais > toujours | demain, hier, bientôt # Un poisson ne marche jamais, il nage ~toujours.
long > court | large, grand, fin # Le cou de la girafe est long. Celui du cochon est ~court.
dur > mou | solide, fort, froid # Un caillou est dur, un oreiller est ~mou.
@CE1-P2
épais > mince | gros, large, lourd # Un dictionnaire est épais, une feuille est ~mince.
courageux > peureux | fort, sage, prudent # Le courageux avance dans le noir. Qui se cache ? Le ~peureux.
calme > agité | tranquille, silencieux, lent # Sans vent, le lac est calme. Avec la tempête, il est ~agité.
large > étroit | épais, grand, profond # Un fleuve est large. Un petit sentier est ~étroit.
bruyant > silencieux | sonore, agité, rapide # Un tracteur est bruyant. Un hibou qui vole est ~silencieux.
accepter > refuser | vouloir, prendre, donner # Dire oui, c'est accepter. Dire non, c'est ~refuser.
@CE1-P4
construire > détruire | bâtir, réparer, monter # On construit un château de sable. La mer vient le ~détruire.
s'endormir > se réveiller | se coucher, rêver, bâiller # La marmotte s'endort en automne. Au printemps, elle ~se réveille.
avancer > reculer | marcher, courir, pousser # Le tracteur avance. Devant le mur, il doit ~reculer.
remplir > vider | verser, boire, laver # On remplit la baignoire. Après le bain, on doit la ~vider.
début > fin | milieu, départ, moitié # Il était une fois, c'est le début. Et ils furent heureux, c'est la ~fin.
absent > présent | parti, malade, seul # Qui n'est pas là est absent. Qui est là est ~présent.
rarement > souvent | parfois, bientôt, hier # À la mer, il neige rarement. En haut des montagnes, il neige ~souvent.`;

/* mot > synonyme | mauvaises réponses (un contraire, des mots voisins) # phrase : l'indice s'arrête à ~ */
const SYNONYMES = `
@CE1-P1
content > joyeux | fâché, sage, malin # Le chien saute partout, il est content. Il est ~joyeux !
beau > joli | propre, neuf, gentil # Quel beau papillon ! Comme il est ~joli !
drôle > amusant | triste, sérieux, gentil # Le clown est drôle. Son grand nez rouge est ~amusant.
crier > hurler | chanter, parler, chuchoter # Le loup crie très fort dans la nuit. On l'entend ~hurler.
finir > terminer | commencer, continuer, essayer # Encore une page et j'ai fini. Voilà, j'ai ~terminé !
un copain > un ami | un voisin, un frère, un ennemi # Je joue toujours avec mon copain. C'est mon meilleur ~ami.
un bateau > un navire | un port, une voile, une vague # Le grand bateau part en mer. Bon voyage au ~navire !
le docteur > le médecin | le malade, le dentiste, le pharmacien # J'ai mal au ventre, j'appelle le docteur. Il arrive, le ~médecin !
s'amuser > jouer | s'ennuyer, travailler, dormir # À la récréation, on s'amuse, on peut ~jouer.
@CE1-P3
regarder > observer | écouter, chercher, toucher # Avec des jumelles, on regarde les oiseaux. On peut bien les ~observer.
parler > discuter | écouter, crier, se taire # Les deux amies parlent longtemps. Elles aiment ~discuter.
se dépêcher > se presser | se reposer, s'arrêter, se cacher # Le bus arrive, il faut se dépêcher. Vite, il faut ~se presser !
aimer > adorer | détester, oublier, vouloir # Aimer très fort les crêpes, c'est les ~adorer.
énorme > gigantesque | rond, lourd, minuscule # La baleine est énorme. Comme un géant, elle est ~gigantesque.
casser > briser | réparer, coller, tomber # Attention, ce verre peut se casser. Il peut se ~briser.
une voiture > une automobile | une route, un camion, un vélo # Cette voiture a cent ans. Quelle belle ~automobile !
sauter > bondir | marcher, ramper, glisser # La grenouille saute loin. Regarde-la ~bondir !
@CE1-P5
bizarre > étrange | normal, joli, connu # Une vache qui miaule, c'est bizarre, c'est ~étrange.
malin > rusé | timide, gentil, lent # Le renard est malin. Dans les fables, il est très ~rusé.
courageux > brave | peureux, sage, rapide # La pompière n'a pas peur du feu. Elle est courageuse, elle est ~brave.
jeter > lancer | attraper, ramasser, garder # Elle veut jeter le ballon vers le panier. Elle va le ~lancer.
mince > fin | épais, petit, léger # Ce long fil de fer est mince. Il est ~fin.
une forêt > un bois | un champ, une prairie, une branche # Une toute petite forêt, c'est un ~bois.
trembler > frissonner | transpirer, sauter, rire # Sans manteau, on tremble de froid. Brr ! On se met à ~frissonner.
tranquille > calme | agité, seul, lent # Sans vent, le lac est tranquille. Il est très ~calme.
fatigué > épuisé | reposé, réveillé, pressé # Après la course, le poney est fatigué. Il est même ~épuisé.`;

/* phrase avec *mot* > remplaçant bien accordé | mauvaises réponses, accordées aussi # sens du mot */
const SYNONYMES_PHRASE = `
@CE2-P1
Le chaton *observe* la mouche. > regarde | attrape, écoute, mange # suivre des yeux
Le vent *casse* une branche du pommier. > brise | plie, secoue, ramasse # mettre en morceaux
Cette histoire est vraiment *amusante*. > drôle | longue, triste, connue # qui fait rire
Le fermier *bâtit* une cabane pour les lapins. > construit | démolit, nettoie, peint # monter des murs et un toit
Une *énorme* citrouille pousse au potager. > gigantesque | minuscule, vieille, jolie # très, très grosse
La bergère *rassemble* ses moutons. > réunit | compte, nourrit, perd # mettre ensemble, en un seul groupe
@CE2-P3
Ce gâteau est *délicieux*. > excellent | brûlé, léger, énorme # très bon à manger
Le *chemin* traverse la forêt. > sentier | ruisseau, pont, train # une petite route pour marcher
Après l'averse, la cour est *mouillée*. > trempée | propre, sèche, vide # couverte d'eau
Nous avons *bavardé* pendant la promenade. > discuté | couru, chanté, joué # parler ensemble
La louve *protège* ses petits. > défend | nourrit, réveille, lave # garder loin du danger
@CE2-P5
Le ciel est *sombre* ce soir. > obscur | clair, bleu, étoilé # presque sans lumière
Les enfants sont *ravis* de leur sortie. > enchantés | déçus, fatigués, surpris # très contents
Un *auteur* écrit des contes. > écrivain | dessinateur, lecteur, libraire # une personne qui fait des livres
@CM1-P1
Après dix kilomètres, les randonneurs sont *épuisés*. > exténués | enchantés, perdus, affamés # à bout de forces
Le garde forestier *dissimule* un appareil photo dans les branches. > cache | répare, installe, oublie # mettre là où personne ne voit
Ce vieux pont de pierre est *solide*. > résistant | étroit, fragile, haut # qui ne casse pas
Quel *vacarme* dans la basse-cour ! > tapage | spectacle, parfum, silence # un très grand bruit
@CM1-P3
Les élèves *rédigent* un article sur les abeilles. > écrivent | lisent, découpent, illustrent # mettre un texte sur le papier
La guide nous *indique* le refuge. > montre | cache, raconte, ouvre # faire voir où c'est
Ce chien de berger est très *obéissant*. > docile | joueur, têtu, bavard # qui fait ce qu'on lui demande
Les chercheuses *examinent* la roche trouvée dans la grotte. > étudient | cassent, dessinent, emportent # regarder de très près
La directrice nous *félicite* pour notre spectacle. > complimente | remercie, gronde, interroge # dire bravo
@CM1-P5
La joueuse *s'empare* du ballon. > se saisit | se sépare, se moque, se sert # prendre d'un coup, pour soi
*Soudain*, la lampe s'est éteinte. > brusquement | doucement, parfois, lentement # d'un seul coup
Le sentier devient *abrupt* près du sommet. > raide | plat, étroit, boueux # qui monte très fort
@CM2-P1
Son récit nous a *captivés*. > passionnés | ennuyés, endormis, inquiétés # donner très envie d'écouter
La commune a *rénové* la vieille halle. > restauré | démoli, loué, fermé # remettre à neuf
Un épais brouillard *enveloppe* la vallée. > entoure | traverse, quitte, éclaire # couvrir de tous les côtés
@CM2-P3
La réponse paraît *évidente*. > claire | compliquée, secrète, amusante # qu'on comprend tout de suite`;

/* phrase avec *mot* > contraire bien accordé | mauvaises réponses # sens de la bonne réponse */
const CONTRAIRES_PHRASE = `
@CE2-P2
La valise est *lourde*. > légère | énorme, solide, pleine # qui pèse peu
Cette corde est *solide*. > fragile | épaisse, longue, neuve # qui casse facilement
Le fermier *vend* des œufs au marché. > achète | range, compte, casse # payer pour avoir quelque chose
Les canards *adorent* la pluie. > détestent | attendent, regardent, écoutent # ne pas aimer du tout
La jument marche *lentement*. > rapidement | doucement, souvent, longtemps # à toute vitesse
@CE2-P4
Mon frère est *bavard*. > silencieux | curieux, sérieux, bruyant # qui ne dit presque rien
Je préfère les crêpes *salées*. > sucrées | chaudes, épaisses, froides # avec de la confiture ou du miel
Le renard *s'approche* du poulailler. > s'éloigne | se méfie, se moque, s'occupe # partir plus loin
Cette route est *dangereuse*. > sûre | longue, étroite, sombre # où l'on ne risque rien
Cette chanson est *triste*. > gaie | longue, belle, connue # qui donne envie de sourire
Nous arrivons en *avance*. > retard | silence, voiture, forme # après l'heure prévue
@CM1-P2
La réponse de la guide est *précise*. > vague | courte, polie, claire # qui n'explique pas bien
Ce galet a une surface *lisse*. > rugueuse | brillante, humide, froide # qui gratte sous les doigts
Le niveau de la rivière *monte*. > baisse | déborde, change, gèle # devenir plus bas
Ce champignon est *rare* dans la région. > commun | énorme, précieux, utile # qu'on trouve partout
Notre voisine est *généreuse*. > avare | sérieuse, riche, joyeuse # qui n'aime pas partager
La maçonne *démolit* le vieux mur. > construit | peint, mesure, nettoie # monter pierre par pierre
Cette peintre aime les couleurs *vives*. > ternes | chaudes, nombreuses, gaies # sans éclat
@CM2-P1
Ici, la terre est *fertile*. > stérile | humide, plate, immense # où rien ne pousse
Cette solution est *provisoire*. > définitive | pratique, coûteuse, récente # qui est faite pour durer
La cycliste a *ralenti* avant le virage. > accéléré | tourné, freiné, reculé # aller plus vite
Cette tige de métal est *souple*. > rigide | brillante, précieuse, lourde # qu'on ne peut pas plier
La capitaine a fait un discours *bref*. > long | drôle, clair, sérieux # qui dure beaucoup de temps
@CM2-P4
C'est une décision *collective*. > individuelle | rapide, importante, secrète # prise par une seule personne
La championne est restée *modeste*. > orgueilleuse | généreuse, célèbre, sérieuse # qui se croit meilleure que les autres
Les phoques sont *nombreux* sur cette côte. > rares | curieux, paresseux, bruyants # qu'on ne voit presque jamais`;

/* mot : membres (= sens, pour ceux que l'on fait trouver) | intrus qui se ressemblent / intrus de sens voisin
   Origines vérifiées : aucun intrus ne vient du mot (dentelle, panier, salade, sauterelle… sont écartés). */
const FAMILLES = `
@CE2-P1
dent : dentiste = la personne qui soigne les dents ; dentifrice = la pâte pour brosser les dents ; édenté | accident, prudent / bouche, langue
fleur : fleuriste = la personne qui vend des fleurs ; fleurir = se couvrir de fleurs ; fleuri | fleuve, flèche / rose, bouquet
neige : déneiger = enlever la neige ; enneigé = couvert de neige ; neiger | nager, neveu / hiver, flocon
terre : terrier = un abri creusé dans la terre ; enterrer = mettre dans la terre ; déterrer | terrible, terminer / planète, jardin
grand : grandir = devenir plus grand ; agrandir = rendre plus grand ; grandeur | grange, gratter / géant, énorme
chant : chanteur = la personne qui chante ; chanter = faire entendre un chant ; chanson | chantier, champ / piano, guitare
@CE2-P3
poisson : poissonnier = la personne qui vend du poisson ; poissonnerie = le magasin où l'on vend du poisson | poison, boisson / truite, rivière
école : écolier = l'enfant qui va à l'école ; scolaire | écologie, récolte / cahier, cartable
peur : peureux = qui a peur d'un rien ; apeuré = qui a très peur | vapeur, trompeur / danger, monstre
ami : amitié = le lien entre deux amis ; amical = gentil, comme avec un ami | amiral, camion / camarade, voisin
soleil : ensoleillé = plein de soleil ; parasol = un abri contre le soleil ; solaire | solide, soldat / été, chaleur
coudre : couture = le travail de la personne qui coud ; découdre = défaire ce qui est cousu ; couturière | coude, couteau / bouton, tissu
colle : décoller = séparer deux papiers collés ; coller = fixer avec de la colle ; autocollant | collier, colline / feutre, ciseaux
chat : chaton = le petit du chat ; chatière = la petite porte pour le chat | château, châtaigne / souris, moustache
nom : prénom = le mot qui va devant le nom de famille ; surnom = un nom familier à la place du vrai ; nommer | nombre, nomade / adresse, lettre
@CE2-P5
long : allonger = rendre plus long ; longueur = ce qu'on mesure pour savoir si c'est long ; rallonge | plonger, losange / grand, court
lent : ralentir = devenir plus lent ; lenteur = le fait d'être lent ; lentement | lentille, talent / tortue, escargot
mer : marin = la personne qui travaille en mer ; marée = la mer qui monte et qui descend ; sous-marin | merci, merle / plage, vague
vent : ventilateur = l'appareil qui fait du vent ; paravent = ce qui protège du vent ; venteux | ventre, aventure / tempête, nuage
@CM1-P1
cheval : chevalier = un combattant d'autrefois, sur son cheval ; chevaucher = avancer à cheval | cheveu, cheville / poney, selle
sel : salière = le petit pot qui contient le sel ; saler = ajouter du sel | selle, salir / poivre, sucre
jour : journée = le temps que dure un jour ; journal = les nouvelles du jour, imprimées ; bonjour | jouer, joue / soleil, semaine
pluie : pluvieux = où la pluie tombe souvent ; parapluie = un abri contre la pluie ; pleuvoir | plume, plusieurs / nuage, orage
signe : signer = écrire son nom, un signe bien à soi ; signal = un signe pour prévenir ; signature | cygne, singe / flèche, panneau
@CM1-P3
écrire : écrivain = la personne qui écrit des livres ; écriteau = une pancarte où l'on écrit ; écriture | écran, crier / stylo, cahier
livre : libraire = la personne qui vend des livres ; livret = un tout petit livre | libre, livrer / page, lecture
fort : fortifier = rendre plus fort ; renfort = une aide pour être plus fort ; forteresse | forêt, fortune / muscle, courage
@CM2-P1
main : manuel = qui se fait avec les mains ; manier = tenir et bouger avec la main | demain, humain / doigt, gant
pied : piéton = la personne qui va à pied ; piétiner = remuer les pieds sur place ; trépied | pièce, pie / chaussure, orteil
air : aérer = faire entrer de l'air ; aérien = qui se passe dans l'air ; aéroport | éclair, chair / vent, souffle
goût : goûter = essayer un plat pour sentir son goût ; dégoûter = ôter le goût de manger | goutte, égout / bouche, sucre
@CM2-P3
bond : bondir = faire un bond ; rebondir = faire un nouveau bond, comme une balle | vagabond, abondant / saut, ballon
cuire : cuisson = l'action de faire cuire un plat ; cuisinier = la personne qui fait cuire les repas | cuir, cuisse / four, casserole
art : artiste = la personne qui crée des œuvres d'art ; artisan = la personne qui a l'art de fabriquer à la main ; artistique | artichaut, artère / peinture, musée`;

/* préfixe : son sens : deux mots pour comparer (jamais la réponse d'une question) */
const PREFIXES = `
re : encore une fois : relire, redire
dé : le contraire : défaire, démonter
dés : le contraire : désaccord, désavantage
in : le contraire : injuste, inutile
im : le contraire : impoli, imprudent
il : le contraire : illogique, illégal
ir : le contraire : irresponsable, irremplaçable
mal : le contraire : maladroit, malpoli
pré : avant : prévenir, préhistoire
sur : au-dessus : surélever, survêtement
trop.sur : trop : surchauffer, surpeuplé
anti : contre : antigel, antibruit
para : qui protège : parapluie, parachute
tri : trois : triangle, tripler
bi : deux : bicyclette, bimoteur
multi : plusieurs : multiprise, multiplier
télé : loin : téléphone, télévision
auto : soi-même : autocollant, automobile
sous : en dessous : sous-titre, sous-bois
inter : entre : interligne, interplanétaire`;

/* préfixe : mot dont on cherche le contraire, ou question entière > réponse | mauvaises réponses (toujours de vrais mots) */
const PREFIXE = `
@CM1-P1
im : possible > impossible | probable, possibilité, passable
in : visible > invisible | visibilité, prévisible, visiblement
mal : heureux > malheureux | bonheur, bienheureux, heureusement
dé : brancher > débrancher | rebrancher, branchement, branchage
dé : coller > décoller | recoller, autocollant, colleur
dés : ordre > désordre | ordinaire, ordonner, ordinateur
re : Refaire un dessin, c'est le faire… > encore une fois | trop vite, à moitié, avec un ami
re : Coudre une deuxième fois, c'est… > recoudre | découdre, couture, résoudre
para : Un parasol protège… > du soleil | de la pluie, du vent, du bruit
tri : Un trimestre dure… > trois mois | deux mois, quatre mois, six mois
anti : Un antivol, c'est fait… > contre les voleurs | pour voler, avant le vol, pour les oiseaux
sous : Un sous-marin avance… > sous l'eau | sur l'eau, sous la terre, dans le ciel
@CM1-P3
im : patient > impatient | patiemment, patienter, patience
il : lisible > illisible | lisibilité, lisiblement, relire
ir : régulier > irrégulier | réglage, régularité, régulièrement
dés : obéir > désobéir | obéissance, obéissant, obtenir
dés : habiller > déshabiller | rhabiller, habilleuse, habillage
dé : Faire fondre la glace, c'est… > dégeler | congeler, geler, surgeler
re : Partir encore une fois, c'est… > repartir | répartir, partir, départ
pré : Prédire, c'est dire… > à l'avance | encore une fois, tout bas, le contraire
bi : Un drapeau bicolore a… > deux couleurs | trois couleurs, une seule couleur, des couleurs pâles
multi : Un tissu multicolore a… > plusieurs couleurs | une seule couleur, aucune couleur, des couleurs pâles
télé : Une télécommande sert à commander… > de loin | de tout près, sous l'eau, avec la voix
@CM2-P1
im : mobile > immobile | automobile, mobilier, mobilité
in : connu > inconnu | reconnu, connaissance, connaisseur
ir : réel > irréel | réellement, réalité, réaliste
in : Ce qui n'a pas de fin est… > infini | final, définitif, fini
in : Ce qu'on ne peut pas croire est… > incroyable | croyable, croyant, crédule
trop.sur : Un camion trop chargé est… > surchargé | rechargé, déchargé, changé
sur : Survoler la mer, c'est voler… > au-dessus | tout autour, en dessous, très loin
auto : Un autoportrait, c'est le portrait… > de soi-même | d'une voiture, d'un ami, d'un animal
inter : Un match international se joue entre… > deux pays | deux écoles, deux villages, deux amis
sous : L'étage sous le sol, c'est… > le sous-sol | le parasol, l'entresol, le tournesol`;

const SUFFIXES = `
ier : montre souvent un métier : fermier, pâtissier
iste : montre souvent un métier : dentiste, journaliste
euse : montre celle qui fait l'action : chanteuse, nageuse
arbre.ier : montre souvent un arbre : cerisier, abricotier
pot.ier : montre un récipient : beurrier, saladier
ette : veut dire « petit » : camionnette, affichette
on : veut dire « petit » : chaton, aiglon
eau : veut dire « petit » : renardeau, éléphanteau
erie : montre souvent un magasin : épicerie, boucherie
age : montre une action : jardinage, coloriage
ment : montre une action : changement, lancement
tion : montre une action : invitation, décoration
façon.ment : veut dire « d'une façon » : calmement, lentement
able : veut dire « qu'on peut » : réparable, utilisable
ible : veut dire « qu'on peut » : divisible, visible
eux : veut dire « plein de » : joyeux, peureux
ant : montre ce que ça fait : glissant, brillant
ateur : montre souvent un appareil : ventilateur, congélateur
oire : montre un lieu ou un objet : baignoire, balançoire
esse : montre une qualité : politesse, sagesse
té : montre une qualité : bonté, fierté
qualité.eur : montre une qualité : douceur, grandeur
ois : montre d'où l'on vient : danois, niçois
ir : veut dire « devenir » : grandir, rougir`;

/* suffixe : question > réponse | mots de la même racine, ou qui y ressemblent */
const SUFFIXE = `
@CM1-P2
ier : La personne qui jardine, c'est… > le jardinier | le jardinage, la jardinerie, le jardin
iste : La personne qui vend des fleurs, c'est… > la fleuriste | la fleurette, la floraison, la fleur
euse : La personne qui danse, c'est… > la danseuse | la danse, danser, dansant
arbre.ier : L'arbre qui donne des pommes, c'est… > le pommier | la pommade, la pommeraie, le pommeau
arbre.ier : L'arbre qui donne des poires, c'est… > le poirier | le poireau, la poire, le poivrier
ette : Une petite fille, c'est… > une fillette | une filleule, une filière, un filet
ette : Une petite cloche, c'est… > une clochette | un clocher, une cloison, une brochette
on : Le petit de l'ours, c'est… > l'ourson | l'oursin, l'ourse, le poussin
erie : Le magasin où l'on vend du pain, c'est… > la boulangerie | le boulanger, la boulangère, la boulette
erie : Le magasin où l'on vend des bijoux, c'est… > la bijouterie | le bijoutier, la bijoutière, le bijou
age : L'action de laver, c'est… > le lavage | le lavabo, le lavoir, la laveuse
able : Un pull qu'on peut laver est… > lavable | lavé, délavé, laveur
façon.ment : Parler d'une façon douce, c'est parler… > doucement | adouci, douceur, doucereux
@CM1-P4
ette : Une petite maison, c'est… > une maisonnette | une maisonnée, une moisson, un maçon
eau : Le petit du lion, c'est… > le lionceau | la lionne, le louveteau, le souriceau
age : L'action de coller, c'est… > le collage | le collier, le colleur, la colline
ment : L'action de déménager, c'est… > le déménagement | le déménageur, le ménage, la ménagerie
tion : L'action de réparer, c'est… > la réparation | la préparation, le réparateur, réparable
ible : Une écriture qu'on peut lire est… > lisible | lue, lectrice, liseuse
façon.ment : Répondre d'une façon polie, c'est répondre… > poliment | politesse, impoli, polisson
eux : Un enfant plein de courage est… > courageux | encourageant, découragé, courage
ateur : L'appareil qui aspire la poussière, c'est… > l'aspirateur | l'aspiration, l'inspiration, l'inspecteur
oire : L'endroit où l'on patine, c'est… > la patinoire | le patinage, la patineuse, le patin
@CM2-P1
pot.ier : L'objet où l'on met le sucre, c'est… > le sucrier | la sucrerie, la sucette, le sucre
esse : La qualité d'une personne gentille, c'est… > la gentillesse | gentiment, le gentilhomme, gentil
té : La qualité d'une personne honnête, c'est… > l'honnêteté | honnêtement, l'honneur, honnête
qualité.eur : Ce qui est blanc a une belle… > blancheur | blanchisserie, blanquette, blanchir
ant : Un bois qui casse facilement est… > cassant | cassé, casseur, concassé
ois : L'habitant d'un village, c'est… > le villageois | la ville, la villa, le voyageur
ir : Devenir noir, c'est… > noircir | noirceur, noirâtre, noirci`;

/* mot : phrase = sens du mot dans cette phrase ; … (les autres sens, tous vrais, sont les mauvaises réponses) */
const SENS = `
@CM1-P3
glace : Il choisit une *glace* à la vanille. = un dessert froid ; La *glace* recouvre l'étang tout l'hiver. = de l'eau gelée ; Elle se coiffe devant la *glace*. = un miroir ; En voiture, il baisse la *glace*. = une vitre
pièce : La cuisine est la plus grande *pièce* de la maison. = une salle ; Il manque une *pièce* à ce puzzle. = un morceau ; Elle trouve une *pièce* de deux euros. = de l'argent en métal ; La troupe joue une *pièce* drôle. = un spectacle de théâtre
carte : Elle pose une *carte*, le roi de cœur. = un carton pour jouer ; Sur la *carte*, la rivière est un trait bleu. = le dessin d'un lieu vu d'en haut ; Ma tante m'écrit une *carte* pour ma fête. = un petit courrier ; Au restaurant, il lit la *carte*. = la liste des plats
bouton : Il manque un *bouton* à ma veste. = ce qui ferme un vêtement ; Appuie sur le *bouton* de la lampe. = ce qui allume un appareil ; Ce *bouton* de rose va bientôt s'ouvrir. = une fleur encore fermée ; Un moustique m'a laissé un *bouton*. = une bosse sur la peau
souris : La *souris* grignote un grain de blé. = un petit rongeur ; Clique avec la *souris*. = un objet de l'ordinateur ; *Souris*, je prends la photo ! = fais un sourire
feuille : La *feuille* du chêne devient rousse. = une partie de l'arbre ; Écris ton prénom en haut de la *feuille*. = un morceau de papier ; L'artisane pose une *feuille* d'or sur le cadre. = une plaque très fine
tableau : Le maître écrit la date au *tableau*. = un panneau pour écrire ; Ce *tableau* représente un port. = une peinture ; Range les nombres dans les cases du *tableau*. = une grille
temps : Quel *temps* fait-il à la montagne ? = la météo ; Je n'ai pas le *temps* de jouer. = des minutes libres ; À quel *temps* est ce verbe ? = le présent, le passé ou le futur
baguette : Achète une *baguette* bien cuite. = un pain long et fin ; La fée agite sa *baguette*. = un bâton magique ; La cheffe d'orchestre lève sa *baguette*. = un bâton pour diriger la musique
@CM1-P5
aiguille : Elle passe le fil dans une *aiguille*. = un outil pour coudre ; La petite *aiguille* montre l'heure. = une partie de la montre ; Une *aiguille* de sapin est tombée sur le tapis. = une feuille très fine ; Les alpinistes grimpent sur une *aiguille* de granit. = un sommet pointu
pile : La *pile* de ma lampe est vide. = une réserve d'électricité ; Une *pile* d'assiettes attend dans l'évier. = un tas ; La pièce est tombée sur *pile*. = un côté de la pièce
chaîne : La *chaîne* de mon vélo a sauté. = des anneaux de métal ; Change de *chaîne*, le film commence ! = un canal de télévision ; Les Alpes sont une *chaîne* de montagnes. = une suite
banc : Assieds-toi sur le *banc*. = un siège ; Un *banc* de sardines passe sous le bateau. = un groupe de poissons ; Le bateau s'est posé sur un *banc* de sable. = une bosse sous l'eau
note : La pianiste joue la dernière *note*. = un son ; Il a laissé une *note* sur la porte. = un petit message ; Au restaurant, on paie la *note*. = le prix à payer ; Elle a eu une bonne *note* en dictée. = un nombre de points
tire : Le cheval *tire* la charrette. = faire avancer derrière soi ; Elle *tire* les rideaux. = fermer ; La joueuse *tire* au but. = envoyer le ballon ; Il *tire* un numéro au hasard. = prendre sans choisir
doux : Ce pull est *doux*. = agréable à toucher ; Il fait *doux* aujourd'hui. = ni chaud ni froid ; Ce piment est *doux*. = qui ne brûle pas la bouche
@CM2-P1
monte : Elle *monte* la tente avant la nuit. = assembler ; Le prix du blé *monte*. = augmenter ; Le chat *monte* sur le toit. = grimper ; Il *monte* une jument blanche. = être à cheval
numéro : La trapéziste répète son *numéro*. = une partie du spectacle ; Quel est le *numéro* de ta maison ? = un nombre dans une adresse ; Le dernier *numéro* du magazine parle des loups. = un exemplaire
bouchon : Remets le *bouchon* sur la bouteille. = ce qui ferme une bouteille ; Un *bouchon* bloque la route des vacances. = une file de voitures ; Le *bouchon* du pêcheur s'enfonce dans l'eau. = un flotteur
volume : Baisse le *volume* de la radio. = la force du son ; Calcule le *volume* de ce cube. = la place prise par un objet ; Le deuxième *volume* de ce roman vient de sortir. = un livre
coquille : L'escargot rentre dans sa *coquille*. = un abri porté sur le dos ; Le poussin casse sa *coquille*. = l'enveloppe de l'œuf ; Il y a une *coquille* dans ce journal. = une faute dans un texte imprimé`;

/* expression > ce qu'elle veut dire | mauvaises réponses (souvent le sens « mot à mot ») # situation (indice) */
const FIGURE = `
@CM2-P1
avoir un chat dans la gorge > avoir la voix enrouée | avoir avalé des poils, avoir très soif, aimer miauler # Il a chanté toute la soirée. Ce matin, il a un chat dans la gorge.
donner sa langue au chat > ne plus chercher la réponse | nourrir un chat, se taire longtemps, raconter un secret # Ta devinette est trop dure, je donne ma langue au chat.
être dans la lune > ne pas faire attention | voyager en fusée, dormir dehors, être en colère # Elle a mis son pull à l'envers, elle est dans la lune.
poser un lapin > ne pas venir au rendez-vous | offrir un animal, faire une surprise, arriver en avance # Nous l'avons attendu une heure, il nous a posé un lapin.
avoir une faim de loup > avoir très faim | avoir peur du loup, manger très lentement, aimer la viande crue # Après la randonnée, j'ai une faim de loup !
raconter des salades > dire des mensonges | réciter une recette, garder un secret, parler du potager # Un dragon a mangé ton goûter ? Tu racontes des salades !
avoir la main verte > savoir soigner les plantes | avoir de la peinture sur les doigts, être malade, aimer les légumes # Chez ma grand-mère, tout pousse, elle a la main verte.
coûter les yeux de la tête > coûter très cher | faire mal aux yeux, se voir de loin, être très laid # Ce vélo coûte les yeux de la tête, il faudra économiser.
pleuvoir des cordes > pleuvoir très fort | faire du vent, pleuvoir un peu, neiger # Prends tes bottes, il pleut des cordes !
prendre ses jambes à son cou > s'enfuir en courant | faire de la gymnastique, tomber par terre, marcher doucement # En voyant le chien, le renard a pris ses jambes à son cou.
avoir la chair de poule > avoir des frissons | avoir des plumes, manger du poulet, courir partout # Brr ! Avec ce vent glacé, j'ai la chair de poule.
@CM2-P3
mettre la main à la pâte > participer au travail | préparer une tarte, se salir les mains, donner des ordres # Pour finir la cabane, chacun met la main à la pâte.
avoir les yeux plus gros que le ventre > se servir plus qu'on ne peut manger | avoir de grands yeux, être très curieux, avoir mal au ventre # Il ne finit pas ses crêpes, il a eu les yeux plus gros que le ventre.
jeter l'éponge > abandonner | faire la vaisselle, se mettre en colère, gagner un match # Le puzzle était trop dur. Nous avons jeté l'éponge et rangé les pièces.
se lever du pied gauche > être de mauvaise humeur | être gaucher, se lever très tôt, marcher de travers # Ne lui parle pas ce matin, il s'est levé du pied gauche.
tomber dans les pommes > s'évanouir | glisser au verger, manger trop de fruits, s'endormir très vite # Il faisait si chaud qu'elle est tombée dans les pommes.
avoir une mémoire d'éléphant > se souvenir de tout | oublier très vite, avoir une grosse tête, aimer les animaux # Elle se rappelle toutes les dates, elle a une mémoire d'éléphant.
dormir à poings fermés > dormir profondément | faire un cauchemar, se battre en rêvant, dormir très peu # Ne fais pas de bruit, le bébé dort à poings fermés.
être sur son trente et un > porter ses plus beaux habits | fêter son anniversaire, être à la fin du mois, avoir trente et un ans # Pour le mariage, toute la famille est sur son trente et un.
être comme un poisson dans l'eau > se sentir très à l'aise | être tout mouillé, savoir nager, ne pas parler # Sur scène, elle est comme un poisson dans l'eau.
garder son sang-froid > rester calme | avoir froid, tomber malade, refuser de parler # La barque tangue, mais la capitaine garde son sang-froid.
avoir le cœur sur la main > être généreux | être amoureux, avoir mal au cœur, dessiner un cœur # Il partage toujours son goûter, il a le cœur sur la main.
@CM2-P5
vendre la mèche > révéler un secret | se couper les cheveux, éteindre une bougie, faire du commerce # La fête était une surprise, mais mon cousin a vendu la mèche.
marcher sur des œufs > agir avec prudence | préparer une omelette, marcher très vite, faire une farce # Il se fâche facilement. Avec lui, on marche sur des œufs.
voir la vie en rose > être optimiste | porter des lunettes, aimer les fleurs, confondre les couleurs # Elle trouve du bon partout, elle voit la vie en rose.
couper la poire en deux > trouver un accord | partager un fruit, se disputer, faire une compote # Tu veux jouer, je veux lire. Coupons la poire en deux !
en faire tout un fromage > exagérer un petit problème | cuisiner longtemps, aimer le lait, partager son repas # Ton crayon est cassé ? N'en fais pas tout un fromage !`;

/* thème : mots | mauvaises réponses | intrus */
const CHAMPS = `
@CM2-P3
la navigation : voile, ancre, mât, voilier, gouvernail | la natation, le camping, la météo | guidon, trottoir
la cuisine : casserole, éplucher, recette, mijoter, louche | le jardinage, le ménage, la couture | marteau, semer
le jardinage : semer, arroser, bêche, terreau, graine | la cuisine, le bricolage, la randonnée | tournevis, casserole
la musique : orchestre, mélodie, refrain, partition, chorale | la peinture, le sport, la lecture | pinceau, virage
la montagne : sommet, glacier, alpiniste, versant, altitude | la mer, la forêt, le désert | phare, marée
la météo : averse, nuageux, température, éclaircie, brouillard | l'astronomie, la plongée, le voyage | télescope, barrage
le théâtre : scène, acteur, rideau, coulisses, décor | la lecture, le sport, la peinture | stade, robinet
@CM2-P4
la lecture : chapitre, page, roman, bibliothèque, auteur | la musique, le dessin, le voyage | guidon, refrain
le sommeil : rêve, oreiller, bâiller, couette, ronfler | la maladie, les vacances, la gourmandise | fourchette, valise
la santé : infirmier, pansement, ordonnance, hôpital, guérir | l'école, le sport, la cuisine | ardoise, menu
la justice : juge, tribunal, loi, avocate, procès | l'école, la santé, le commerce | vitrine, récolte
l'espace : fusée, planète, astronaute, étoile, orbite | l'océan, la météo, le désert | parapluie, navire
la peur : trembler, effrayant, frisson, sursauter, angoisse | la joie, la fatigue, la faim | sourire, colorier`;

/* ================= DÉPLIAGE : une entrée de BANK = une question entière ================= */
const g = s => '« ' + s + ' »', G = s => g(capFirst(s));
const list = s => (s || '').split(', ').map(x => x.trim()).filter(Boolean);
const pairs = s => s.split(' ; ').map(x => x.split(' = '));
/* « une carotte » → Une carotte ; « samedi », sans article → « Samedi » */
const nom = w => (/^(une?|le|la|du|de) |^l’/.test(w) ? capFirst(w) : G(w));
const à = s => (s.startsWith('le ') ? 'au ' + s.slice(3) : 'à ' + s);

/* chaque ligne d'une banque, coupée aux séparateurs « : > | # », avec le niveau A de son palier */
function each(bank, fn) {
  let A = 0;
  for (const l of bank.trim().replace(/'/g, '’').split('\n')) {
    if (l[0] === '@') A = atLevel(l.slice(1));
    else fn(l.split(/ [:>|#] /), A);
  }
}
/* « La valise est *lourde*. » → { word, texte, tokens } */
function phrase(s) {
  const [avant, mot, apres] = s.split('*'), texte = s.replace(/\*/g, '');
  const p = (/^ ?[.,!?]/.exec(apres) || [''])[0], suite = apres.slice(p.length).trim();
  const fin = (/ ?[.!?]$/.exec(suite) || [''])[0];
  const tok = (t, ponct, on) => ({ t, ...(on ? { on } : {}), ...(ponct ? { p: frTypo(ponct) } : {}) });
  const tokens = [avant && tok(avant.trim()), tok(mot, p, true), suite && tok(suite.slice(0, suite.length - fin.length), fin)].filter(Boolean);
  return { word: avant ? mot : mot.toLowerCase(), texte, tokens };
}

/* { kind, notion, A, key, sujet, prompt, say?, answer, wrong, hint, explain, data } ; say peut dépendre de l'ordre des choix */
export const BANK = [];
function add(kind, notion, A, id, q) {
  notion = axis + ':' + notion;
  BANK.push({ kind, notion, A: Math.max(A, atLevel(NOTIONS[notion].at)), key: axis + ':' + kind + ':' + id, sujet: id.split(':')[0], ...q });
}
const LEQUEL = 'Un mot ne va pas avec les autres. Lequel ?', SUJET = 'Quel mot ne parle pas du même sujet que les autres ?';
const dire = prompt => mots => capFirst(frList(mots)) + '. ' + prompt;
/* trois mots de la liste à partir du rang i (la liste fait un tour) */
const trois = (mots, i, pas = [0, 1, 2]) => pas.map(k => mots[(i + k) % mots.length]);

const MEMBRES = {}, COMMUN = {};
each(CATEGORIES, ([pl, membres, faux, commun], A) => {
  const m = MEMBRES[pl] = list(membres);
  COMMUN[pl] = commun;
  m.forEach((mot, i) => {
    const [a, b, c] = trois(m, i, [0, 2, 3]);
    add('categorie', A < 1 ? 'categorie' : 'categorie.fine', A, slug(pl) + ':' + slug(mot), {
      prompt: `${capFirst(a)}, ${b} et ${c}, ce sont des…`, answer: pl, wrong: list(faux),
      hint: commun, explain: `Ce sont des ${pl}. ${commun}`, data: { words: [a, b, c] }
    });
  });
});
/* sans article : un « un » parmi trois « une » se voit */
const nu = w => w.replace(/^(une?|le) /, '');
each(INTRUS, ([pl, intrus], A) => pairs(intrus).forEach(([mot, est], i) => add('intrus', 'intrus', A, slug(pl) + ':' + slug(mot), {
  prompt: LEQUEL, say: dire(LEQUEL), answer: nu(mot), wrong: trois(MEMBRES[pl], i).map(nu),
  hint: `Trois mots sont des ${pl}. ${COMMUN[pl]} Cherche l’autre.`, explain: `${nom(mot)} est ${est}. Les autres sont des ${pl}. ${COMMUN[pl]}`,
  data: { of: 'categorie' }
})));

/* contraires et synonymes ; mots seuls : l'indice est la phrase coupée à ~, l'explication la phrase entière */
for (const [kind, seuls, phrases, demande, paire] of [
  ['contraire', CONTRAIRES, CONTRAIRES_PHRASE, m => `Quel est le contraire du mot ${g(m)} ?`, (m, r) => `Le contraire du mot ${g(m)}, c’est ${g(r)}`],
  ['synonyme', SYNONYMES, SYNONYMES_PHRASE, m => `${G(m)} : quel mot veut dire la même chose ?`, (m, r) => `${G(r)} et ${g(m)} ont presque le même sens`]
]) {
  const syn = kind === 'synonyme';
  each(seuls, ([word, answer, faux, ph], A) => add(kind, syn || A < 1 ? kind : 'contraire.ce1', A, slug(word), {
    prompt: demande(word), answer, wrong: list(faux),
    hint: ph.split('~')[0].trim() + '…', explain: `${paire(word, answer)}. ${ph.replace('~', '')}`, data: { word }
  }));
  each(phrases, ([ph, answer, faux, sens], A) => {
    const { word, texte, tokens } = phrase(ph), prompt = demande(word);
    add(kind, kind + '.phrase', A, slug(word) + ':phrase', {
      prompt, say: texte + ' ' + prompt, answer, wrong: list(faux),
      hint: `${syn ? `Ici, ${g(word)} veut dire` : 'Cherche un mot qui veut dire'} : ${sens}.`, explain: `${paire(word, answer)} : ${sens}.`,
      data: { word, tokens }
    });
  });
}

/* familles : trouver un membre, puis trouver l'intrus */
each(FAMILLES, ([mot, membres, intrus], A) => {
  const m = pairs(membres), [proches, voisins] = intrus.replace(/^\//, ' /').split(' /').map(list), id = slug(mot);
  for (const [answer, sens] of m) if (sens) add('famille', 'famille', A, id + ':' + slug(answer), {
    prompt: `Quel mot est de la famille du mot ${g(mot)} ?`, answer, wrong: [...proches, ...voisins],
    hint: `Cherche un mot qui ressemble à ${g(mot)}. Son sens doit être proche aussi.`,
    explain: firstFit(EXPLAIN_MAX, ...[`${G(proches[0])} et ${g(proches[1])} lui ressemblent, mais parlent d’autre chose.`, `${G(proches[0])} lui ressemble, mais parle d’autre chose.`]
      .map(t => `${G(answer)} est de la famille du mot ${g(mot)} : ${sens}. ${t}`)), data: { word: mot }
  });
  const prompt = 'Quel mot n’est pas de la même famille que les autres ?', tous = [mot, ...m.map(x => x[0])];
  [...proches, ...voisins].forEach((answer, i) => add('intrus', 'intrus.famille', A, id + ':' + slug(answer), {
    prompt, say: dire(prompt), answer, wrong: trois(tous, i),
    hint: `Trois mots sont de la famille du mot ${g(mot)}. Un seul n’en est pas.`,
    explain: i < proches.length ? `${G(answer)} ressemble au mot ${g(mot)}, mais il parle d’autre chose. Les trois autres sont de la même famille.`
      : `${G(answer)} fait penser au mot ${g(mot)}. Mais ce n’est pas un mot de sa famille.`,
    data: { of: 'famille' }
  }));
});

/* préfixes et suffixes : l'indice compare avec deux autres mots */
function affixes(kind, table, bank, même) {
  const T = {};
  each(table, ([id, sens, ex]) => { T[id] = { sens, ex: list(ex) }; });
  each(bank, ([id, question, answer, faux], A) => {
    const affix = id.split('.').pop(), { sens, ex } = T[id];
    add(kind, kind, A, slug(question), {
      prompt: question.endsWith('…') ? question : `Quel est le contraire du mot ${g(question)} ?`, answer, wrong: list(faux),
      hint: `Compare avec ${g(ex[0])} et ${g(ex[1])} : ${même}, la même idée.`,
      /* « comme dans… » : ni « regarder » ni « table » ne suivent la règle, elle ne vaut pas pour tous les mots */
      explain: `C’est ${g(answer)}. Comme dans ${g(ex[0])} et ${g(ex[1])}, ${g(affix)} ${kind === 'prefixe' ? 'veut dire ' + g(sens) : sens.replace(' souvent', '')}.`, data: { affix }
    });
  });
}
affixes('prefixe', PREFIXES, PREFIXE, 'le même début');
affixes('suffixe', SUFFIXES, SUFFIXE, 'la même fin');

/* mots à plusieurs sens : trouver le sens, ou (format Repères) la phrase où le mot a ce sens */
each(SENS, ([mot, emplois], A) => {
  const E = pairs(emplois).map(([ph, sens]) => ({ ...phrase(ph), sens }));
  E.forEach((e, i) => {
    const autres = E.filter(x => x !== e), id = slug(mot) + ':' + slug(e.sens), prompt = `Que veut dire ${g(mot)} dans cette phrase ?`;
    add('sens', 'sens', A, id, {
      prompt, say: e.texte + ' ' + prompt, answer: e.sens, wrong: autres.map(x => x.sens),
      hint: 'Lis toute la phrase. De quoi parle-t-elle ?',
      explain: `Ici, ${g(mot)} veut dire ${g(e.sens)}. Ailleurs, il peut vouloir dire ${g(autres[i % autres.length].sens)}.`,
      data: { word: mot, tokens: e.tokens, mode: 'sens' }
    });
    const où = `Où ${g(mot)} veut-il dire ${g(e.sens)} ?`;
    if (où.length <= 60) add('sens', 'sens.phrase', A, id + '.phrase', {
      prompt: où, answer: e.texte, wrong: autres.map(x => x.texte),
      hint: `De quoi parle chaque phrase ? Essaie ${g(e.sens)} à la place du mot.`,
      explain: `${g(e.texte)} Ici, c’est ${g(e.sens)}. Ailleurs, le mot a un autre sens.`, data: { word: mot, sense: e.sens, mode: 'phrase' }
    });
  });
});
each(FIGURE, ([expr, answer, faux, situation], A) => add('figure', 'figure', A, slug(expr), {
  prompt: [`L’expression ${g(expr)} veut dire…`, `Que veut dire ${g(expr)} ?`].find(p => p.length <= 60), answer, wrong: list(faux), hint: situation,
  explain: `${G(expr)}, c’est ${answer}. C’est une image, un sens figuré.`, data: { expr }
}));
/* champs lexicaux : le thème de trois mots, puis l'intrus */
each(CHAMPS, ([theme, mots, faux, intrus], A) => {
  const m = list(mots), id = slug(theme), prompt = 'À quoi font penser tous ces mots ?';
  m.forEach((mot, i) => {
    const vus = trois(m, i, [0, 1, 3]), [x, y] = m.filter(w => !vus.includes(w));
    add('categorie', 'champ', A, id + ':' + slug(mot), {
      prompt, say: dire(prompt)(vus), answer: theme, wrong: list(faux), hint: `On peut ajouter ${g(x)} et ${g(y)} à cette liste.`,
      explain: `Ces mots font penser ${à(theme)} : ils forment un champ lexical, avec ${g(x)} et ${g(y)}.`, data: { words: vus }
    });
  });
  list(intrus).forEach((answer, i) => add('intrus', 'champ', A, id + ':' + slug(answer), {
    prompt: SUJET, say: dire(SUJET), answer, wrong: trois(m, i), hint: `Trois mots font penser ${à(theme)}.`,
    explain: `${G(answer)} ne va pas avec les autres : ils font penser ${à(theme)}.`, data: { of: 'champ' }
  }));
});
BANK.push(...trios(BANK));
complete({ add, phrase, list, g, G });
Object.freeze(BANK);

/* ================= TIRAGE ================= */
const EPS = 1e-9;
export function gen(A, rng, opts = {}) {
  const { kind, notion, avoid = [], locked = [] } = opts || {}, vues = new Set(avoid), fermees = new Set(locked);
  const garde = (l, f) => { const r = l.filter(f); return r.length ? r : l; };      /* un filtre qui ne laisse rien est ignoré */
  let pool = garde(garde(garde(BANK, e => e.kind === kind), e => e.notion === notion), e => !fermees.has(e.notion));
  /* type demandé avant son arrivée : servi à son arrivée */
  const top = Math.max(clamp(Number(A) || 0, 0, A_MAX), Math.min(...pool.map(e => e.A)));
  pool = pool.filter(e => e.A <= top + EPS);
  /* une question et un sujet nouveaux, sinon une question nouvelle, sinon n'importe laquelle */
  const sujets = new Set([...vues].map(k => String(k).split(':')[2]));
  const nouvelles = pool.filter(e => !vues.has(e.key)), neuves = nouvelles.filter(e => !sujets.has(e.sujet));
  pool = neuves.length ? neuves : nouvelles.length ? nouvelles : pool;
  /* trois fois sur quatre l'année en cours (tout le CM2 jusqu'au bout), sinon une révision, de trois ans et demi au plus */
  const debut = Math.min(top - 1 + EPS, 4 - EPS), annee = pool.filter(e => e.A > debut), avant = pool.filter(e => e.A <= debut);
  pool = !avant.length || (annee.length && rng.chance(0.75)) ? annee : garde(avant, e => e.A > top - 3.5);
  /* la notion, puis le sujet, puis la question : une liste longue ne prend pas toute la place */
  const un = champ => { const v = rng.pick([...new Set(pool.map(e => e[champ]))]); pool = pool.filter(e => e[champ] === v); };
  un('notion'); un('sujet');
  return toItem(rng.pick(pool), rng);
}
/* entrée de BANK → item (choix mélangés, typographie) */
export function toItem(e, rng) {
  if (e.trio) return relie(e, rng);
  const mots = rng.shuffle([e.answer, ...rng.sample(e.wrong, 3)]), say = typeof e.say === 'function' ? e.say(mots) : e.say;
  return {
    axis, kind: e.kind, ui: 'choix', notion: e.notion, notions: [e.notion], key: e.key, A: e.A,
    prompt: frTypo(e.prompt), ...(say ? { say: frTypo(say) } : {}),
    answer: frTypo(e.answer), choices: mots.map(m => ({ label: frTypo(m), value: frTypo(m) })),
    hint: frTypo(e.hint), explain: frTypo(e.explain), leitner: false, data: e.data
  };
}
