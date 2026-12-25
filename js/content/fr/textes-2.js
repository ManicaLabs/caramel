/* ============ TEXTES À LIRE, CM1 ET CM2 — jeu « Le Détective du ranch » (axe 'fr.comp_ecrit') ============
   Même format que textes-1.js (décrit là-bas), même lecture (comp-ecrit.js). Tous les textes sont originaux, écrits pour ce jeu.
   Longueurs vérifiées par les tests : CM1 130 à 180 mots, CM2 180 à 250 ; 16 mots au plus par phrase.

   Sources des documentaires (relues le 24/12/2026) :
   poulpe : trois cœurs, pas d'os, un bec dur, des bras qui goûtent ; évasion d'un poulpe de l'aquarium national de Nouvelle-Zélande en 2016
     (National Geographic, NPR) ; œuf dans le vinaigre : espace-sciences.org, « Un œuf tout nu » ;
   martinet noir : étude de l'université de Lund (Current Biology, 2016), Futura, fiches de la LPO ; station spatiale : nasa.gov (seize levers
     de soleil par jour, deux heures de sport) ; écoles flottantes du Bangladesh, ouvertes en 2002 par Mohammed Rezwan : Global Voices, NPR ;
   la flûte de la grotte est inventée, sur le modèle de celle d'Isturitz (os de vautour, quatre trous, copies jouées par des archéologues). */
export const TEXTES_2 = `
fantome CM1-P1 recit Les pas du grenier
Chaque nuit, des pas résonnaient au-dessus de la chambre des jumeaux.
« C'est un fantôme », affirmait le frère, la couette remontée jusqu'au nez.
+« Les fantômes n'existent pas, répondait sa sœur, et ils ne font pas grincer les planches. »
+Un soir, elle décida d'en avoir le cœur net.
Elle prit un paquet de farine et en {saupoudra} le plancher du grenier.
« Demain, dit-elle, notre visiteur aura signé son nom. »
+Cette nuit-là, les pas recommencèrent, plus rapides que d'habitude.
À l'aube, les jumeaux grimpèrent à l'échelle en retenant leur souffle.
De minuscules traces couraient sur la farine, de la lucarne au vieux coffre.
Derrière le coffre, ils découvrirent un tas de coquilles de noix, toutes rongées.
« Ton fantôme a de bonnes dents », remarqua la sœur.
+Le frère ne répondit rien.
Mais le soir venu, il posa trois noix près de la lucarne.
Puis il s'endormit en souriant, bercé par de petits pas.
? info 10 : Que trouve-t-on derrière le coffre ? > des coquilles de noix | un paquet de farine | une vieille échelle | un grand drap blanc # Suis les traces jusqu'au bout. # Il y a un tas de coquilles de noix derrière le coffre. Elles sont toutes rongées.
? mot 5,6 : Que veut dire « saupoudrer », ici ? > couvrir d'une fine couche | nettoyer à grande eau | fermer à double tour | fouiller de fond en comble # Que peut-on faire avec de la farine sur un plancher ? # Saupoudrer, c'est répandre une poudre en couche fine. Les pas s'y marqueront !
? infere 9,10,11 : Qui marche sûrement au grenier ? > un petit rongeur | une vieille chouette | un chat perdu | un vrai fantôme # Il a des pattes minuscules et de bonnes dents. # Des traces minuscules, des noix rongées : c'est un petit rongeur, comme un loir ou un écureuil.
? infere 13,14 : Pourquoi le frère pose-t-il trois noix ? > pour nourrir le visiteur | pour tendre un piège | pour faire peur à sa sœur | pour les faire sécher # A-t-il encore peur, à la fin ? # Il sourit en entendant les pas : il n'a plus peur. Il offre un repas à son visiteur.

poulpe CM1-P1 docu Le roi de l'évasion
Huit bras, trois cœurs, pas un seul os : voici le poulpe.
=Un corps qui se faufile
La seule partie dure de son corps est son bec, caché entre ses bras.
Là où le bec passe, tout le reste passe aussi !
Un poulpe peut donc se glisser dans un trou très étroit.
=Un nuage pour fuir
Un requin approche ?
Le poulpe crache un nuage d'encre noire.
L'ennemi n'y voit plus rien, et le poulpe {prend le large}.
=Des bras malins
Chaque bras peut toucher, goûter et attraper, presque sans attendre les ordres du cerveau.
C'est un peu comme si tu avais huit petits cerveaux au bout des épaules !
=Une histoire vraie
En 2016, en Nouvelle-Zélande, un poulpe est sorti de son bassin.
Il a rampé sur le sol, puis il s'est glissé dans un tuyau d'évacuation.
Le tuyau menait à la mer.
Au matin, les soigneurs n'ont trouvé qu'un bassin vide.
? info 3 : Quelle est la seule partie dure du poulpe ? > son bec | ses dents | sa tête | ses yeux # Cherche les mots « partie dure ». # C'est son bec. Tout le reste est mou, car le poulpe n'a pas d'os.
? mot 9,7,8 : Que veut dire « prendre le large », ici ? > s'enfuir | grossir | attaquer | tourner en rond # L'ennemi n'y voit plus rien. Que fait le poulpe ? # Prendre le large, c'est s'enfuir. Au départ, c'est un mot de marin : partir vers la pleine mer.
? infere 15,3,4,5 : Comment ce poulpe a-t-il pu passer par le tuyau ? > son corps est mou | il était encore petit | le tuyau était très large | il a percé un trou # Relis aussi la partie qui parle de son corps. # Son corps n'a pas d'os et son bec est petit. Là où le bec passe, tout passe !
? idee 9,11 : De quoi ce texte ne parle-t-il pas ? > de ses petits | de ses ennemis | de ses bras | de son cerveau # Cherche chaque sujet dans le texte : un seul manque. # Le texte parle d'un ennemi, des bras et du cerveau. Il ne dit rien des petits du poulpe.

fontaine CM1-P1 theatre Rendez-vous à la fontaine
_Une place de village, à midi.
_Au milieu, une énorme fontaine.
_Blaireau entre à gauche, un bouquet à la main.
BLAIREAU. – Midi pile ! Renarde n'est pas encore là.
_Il s'assoit au pied de la fontaine, à l'ombre.
_Renarde entre à droite, une tarte sous le bras.
RENARDE. – Midi pile ! Et Blaireau qui est en retard, comme toujours…
_Elle s'assoit au pied de la fontaine, au soleil.
BLAIREAU. – Il fait frais, ici. Allons au soleil.
RENARDE. – Quelle chaleur ! Allons à l'ombre.
_Ils tournent dans le même sens et changent de place.
BLAIREAU. – Toujours personne ! J'offrirai mes fleurs à la boulangère.
RENARDE. – Toujours personne ! Je mangerai ma tarte toute seule.
_Blaireau renifle.
_Renarde aussi.
BLAIREAU. – Tiens, ça sent la tarte…
RENARDE. – Tiens, ça sent la rose…
_Ils se penchent, chacun de son côté, et se retrouvent nez à nez.
BLAIREAU ET RENARDE. – Enfin ! Tu es en retard !
? genre 4,5 : À quoi voit-on que c'est une pièce de théâtre ? > au nom écrit avant chaque parole | aux rimes à la fin des lignes | aux petits titres des parties | à la signature de l'auteur # Comment sait-on qui parle ? # Le nom de celui qui parle est écrit avant ses paroles. Les lignes penchées disent les gestes.
? infere 2,5,8,11 : Pourquoi ne se voient-ils pas ? > la fontaine est entre eux | l'un des deux est en retard | il y a trop de monde | ils se sont trompés de jour # Où s'assoit chacun d'eux ? # Chacun est d'un côté de l'énorme fontaine. Même quand ils tournent, elle reste entre eux.
? preuve 18,19 : Touche la ligne où ils se voient enfin. # Cherche une expression avec le mot « nez ». # « Nez à nez » : ils sont enfin face à face.
? infere 4,7 : Qui était vraiment en retard ? > personne | Renarde | Blaireau | tous les deux # À quelle heure chacun est-il arrivé ? # Tous les deux arrivent à midi pile. Personne n'était en retard !

epouvantail CM1-P2 lettre Une lettre venue du champ
Madame la Fermière,
+Voilà trois étés que je travaille debout au milieu de vos salades.
Je ne me suis jamais assis, et je porte la même veste par tous les temps.
Quand le vent souffle, ma tête perd un peu de paille.
+Je dois vous avouer une chose : les corbeaux n'ont plus peur de moi.
L'un d'eux, Charbon, dort même dans mon chapeau.
Au début, je voulais le faire partir.
Puis il m'a raconté la mer, les montagnes et les toits de la ville.
Moi qui ne vois que des salades, j'en rêve encore !
+Voici donc ma demande : gardez-moi, mais changez mon métier.
Suspendez des graines à mes bras, et je deviendrai une auberge pour oiseaux.
Un corbeau bien nourri ne regarde même pas les salades.
+En attendant votre réponse, je ne bouge pas d'ici.
De toute façon, je n'ai pas le choix !
>Votre fidèle employé
? infere 4,2,3 : Qui a écrit cette lettre ? > un épouvantail | un jardinier | un vieux berger | un grand arbre # De quoi sa tête est-elle remplie ? # Debout dans un champ, avec de la paille dans la tête : c'est un épouvantail !
? info 6 : Où dort Charbon ? > dans un chapeau | dans un arbre | sous une veste | dans la grange # Charbon est l'un des corbeaux. # Charbon dort dans le chapeau. Il n'a plus peur du tout !
? idee 10,11 : Au fond, que demande l'auteur de la lettre ? > de changer de métier | de quitter le champ | de recevoir une veste neuve | de chasser les corbeaux # Lis ce qui suit « Voici donc ma demande ». # Il veut rester, mais accueillir les oiseaux au lieu de leur faire peur. C'est un autre métier.
? infere 14,13 : Pourquoi n'a-t-il « pas le choix » ? > il ne sait pas marcher | la fermière est sévère | il a signé un papier | la barrière est fermée # Depuis trois étés, est-il allé quelque part ? # Il est planté dans le champ, et il ne sait pas marcher. Il est bien obligé de rester !

oeufnu CM1-P2 notice Un œuf dans le vinaigre
=Ce qu'il me faut
-un œuf cru et un grand verre
-du vinaigre blanc
=Ce que je fais
1.Je pose l'œuf dans le verre et je le recouvre de vinaigre.
2.J'attends deux jours sans y toucher.
3.Je le sors avec une cuillère et je le rince sous un filet d'eau.
=Ce que je vois
Au bout de quelques minutes, l'œuf se couvre de petites bulles.
Deux jours plus tard, il n'a plus de coquille !
Il est mou, presque transparent, et plus gros qu'avant.
Si je le lâche de très bas, il rebondit comme une balle.
=Ce que je comprends
La coquille est en calcaire, comme la craie.
Le vinaigre {attaque} le calcaire, et cela fait des bulles de gaz.
Il ne reste que la peau très fine qui se cachait dessous.
=Attention !
Cet œuf n'est plus bon à manger.
Sa peau est fragile : je joue au-dessus de l'évier.
? info 6 : Combien de temps faut-il attendre ? > deux jours | quelques minutes | une nuit | une semaine # C'est la deuxième étape. # Il faut attendre deux jours. Les bulles, elles, arrivent en quelques minutes.
? mot 15,10 : Que veut dire « attaquer », ici ? > ronger peu à peu | sauter dessus | crier très fort | commencer un jeu # Que devient la coquille dans le vinaigre ? # Ici, attaquer, c'est ronger peu à peu. Le vinaigre fait disparaître le calcaire.
? infere 14,15 : Et si l'on trempait une craie dans le vinaigre ? > elle ferait des bulles | elle gonflerait | elle rebondirait | il ne se passerait rien # Quel est le point commun entre la coquille et la craie ? # La craie est en calcaire, comme la coquille. Le vinaigre l'attaquerait, avec des bulles.
? ordre 5,9,7 : Remets l'expérience dans l'ordre. > On verse le vinaigre | Les bulles apparaissent | On rince l'œuf # Voilà ce qui arrive en premier. # On verse le vinaigre, et les bulles arrivent en quelques minutes. Deux jours après, on sort l'œuf et on le rince.

envers CM1-P3 regle La course à l'envers
=Le but
Pour gagner, il faut arriver… le dernier !
=Les joueurs
Il faut au moins trois coureurs et un juge.
=Le terrain
Une simple cour {fera l'affaire}.
Tracez deux lignes sur le sol, à dix pas l'une de l'autre : le départ et l'arrivée.
=Le jeu
Au signal du juge, les coureurs avancent le plus lentement possible.
-Il est interdit de s'arrêter, même une seconde.
-Il est interdit de reculer ou de tourner en rond.
-À chaque pas, le talon touche la pointe de l'autre pied.
Le juge surveille les pieds : un coureur immobile est éliminé.
=La fin
Le dernier à franchir l'arrivée a gagné, et il devient le juge.
=Le conseil de la championne
Ne regarde pas les autres : leur lenteur donne envie de courir.
Imagine plutôt un escargot qui aurait tout son temps.
? infere 4 : Juge compris, combien faut-il être, au moins ? > quatre | trois | cinq | deux # Compte les coureurs, et n'oublie personne. # Trois coureurs et un juge : il faut être quatre, au moins.
? mot 6 : Que veut dire « faire l'affaire », ici ? > convenir très bien | coûter trop cher | se vendre vite | ouvrir un magasin # A-t-on besoin d'un vrai stade pour jouer ? # Une cour toute simple suffit : elle convient très bien. C'est cela, faire l'affaire.
? preuve 12 : Touche la ligne qui dit comment poser les pieds. # Cherche les mots qui nomment une partie du pied. # « Le talon touche la pointe de l'autre pied » : voilà comment avancer.
? infere 13,10 : Un coureur s'arrête juste avant la ligne. Que dit le juge ? > « Tu es éliminé ! » | « Tu as gagné ! » | « Recule d'un pas ! » | « Repose-toi un peu ! » # S'arrêter, est-ce permis ? # Il est interdit de s'arrêter, même une seconde. Ce coureur est éliminé, si près du but !

valise CM1-P3 recit La valise bleue
La vieille dame descendit du train, sa valise bleue à la main.
Arrivée chez elle, elle l'ouvrit pour y prendre ses pantoufles.
À leur place, elle découvrit une cape noire, un jeu de cartes et des foulards noués.
Sous la cape, quelque chose remua.
Un lapin blanc pointa le bout de son nez, l'air vexé.
+Au même moment, à l'autre bout de la ville, un homme saluait son public.
« Et maintenant, annonça-t-il, un tour que vous n'oublierez jamais ! »
Il plongea la main dans la valise bleue.
Il en tira une pantoufle à carreaux, puis l'autre, puis un tricot à moitié fini.
La salle resta muette.
Enfin, un enfant éclata de rire, et tout le monde applaudit.
L'homme salua, {rouge comme une tomate}.
+Le lendemain, il sonna chez la vieille dame, une valise à la main.
Elle lui rendit aussitôt la cape, les cartes et les foulards.
Pour le lapin, il fallut attendre : il dormait sur le canapé.
? info 2 : Que cherche la dame dans sa valise ? > ses pantoufles | son tricot | un jeu de cartes | son lapin blanc # Pourquoi ouvre-t-elle la valise ? # Elle ouvre la valise pour prendre ses pantoufles. Le lapin, lui, n'est pas à elle !
? infere 3,5,7 : Quel est le métier de l'homme ? > magicien | vétérinaire | couturier | contrôleur # À quoi peuvent servir une cape, des cartes et un lapin ? # Une cape, des cartes, un lapin et un public : l'homme est magicien.
? mot 12,9 : « Rouge comme une tomate » : comment est-il ? > très gêné | très malade | bien bronzé | très fatigué # Qu'a-t-il sorti devant tout le monde ? # Il a sorti des pantoufles devant tout son public ! Il rougit parce qu'il est gêné.
? infere 1,8,13 : Que s'est-il passé pendant le voyage ? > les valises ont été échangées | le lapin a sauté dans la valise | la dame a oublié ses pantoufles | l'homme a voulu faire une farce # Combien y a-t-il de valises bleues ? # Les deux valises se ressemblent. Chacun a pris celle de l'autre sans le voir.

rue CM1-P4 article Une rue sans voitures
Depuis septembre, notre rue est fermée aux voitures, le matin et le soir.
À huit heures, une barrière s'abaisse, et les élèves arrivent tranquillement.
Nous avons demandé leur avis aux habitants du quartier.
+La directrice est ravie.
« Avant, je tremblais quand les petits traversaient, dit-elle.
Maintenant, ils viennent en trottinette, et moi, je respire. »
+Le fleuriste, lui, fait la grimace.
« Mes clients se garent trop loin, et certains ne viennent plus.
Je ne suis pas contre, mais il faudrait un parking. »
+Un papa pressé avoue qu'il a râlé les premiers jours.
« Maintenant, nous marchons cinq minutes, et mon fils me raconte ses rêves.
Je n'échangerais [ce moment] pour rien au monde. »
+La mairie décidera au printemps si la barrière reste.
En attendant, une marelle a poussé au milieu de la rue !
>Les journalistes du CM1
? info 9,7 : Qui voudrait un parking ? > le fleuriste | la directrice | le papa | la mairie # Cherche le mot « parking », puis qui parle. # C'est le fleuriste. Ses clients se garent trop loin de son magasin.
? reprise 12,11 : Qu'est-ce que « ce moment » ? > la marche avec son fils | le trajet en voiture | le repas de famille | la sortie du travail # Que font-ils ensemble pendant cinq minutes ? # « Ce moment », c'est leur marche de cinq minutes. C'est là que son fils raconte ses rêves.
? infere 10,12 : Qui a changé d'avis depuis septembre ? > le papa | la directrice | le fleuriste | personne # Qui râlait, au début ? # Le papa râlait les premiers jours. Maintenant, il adore cette marche.
? infere 14 : Comment la marelle est-elle arrivée là ? > des enfants l'ont tracée | une graine a germé | la mairie l'a arrosée | un camion l'a perdue # Une marelle pousse-t-elle comme une fleur ? # « A poussé » est une image : des enfants l'ont dessinée. La rue est devenue leur terrain de jeu.

objets CM1-P4 affiche La bibliothèque des objets
^Ici, on ne vend rien : on prête !
Chez toi, la perceuse et le moule à gaufres servent deux fois par an.
Pourquoi chacun devrait-il acheter les siens ?
Moins d'achats, c'est moins de déchets, et plus de place dans les placards.
=Comment faire ?
1.Inscris-toi avec un adulte : la carte coûte cinq euros par an.
2.Choisis trois objets au plus.
3.Rapporte-les propres et complets avant deux semaines.
=Quand venir ?
-mercredi, de 14 heures à 18 heures
-samedi, de 10 heures à midi
-fermé pendant les vacances d'été
=Bon à savoir
Les gros objets se réservent la veille, par téléphone.
Un objet s'est cassé ?
Dis-le sans honte : notre atelier répare presque tout.
Après un retard, tu ne peux plus rien emprunter pendant une semaine.
=On recherche
-des jeux de société, même anciens
-un télescope
-une personne qui sait coudre
? info 7 : Combien d'objets peut-on emprunter ? > trois au plus | deux au plus | cinq au plus | dix au plus # C'est la deuxième étape. # Trois objets au plus. Cinq euros, c'est le prix de la carte.
? infere 10 : On vient mercredi à onze heures. Que voit-on ? > une porte fermée | une longue file | un atelier de couture | un grand marché # Regarde les heures du mercredi. # Le mercredi, on ouvre à quatorze heures. À onze heures, c'est encore fermé.
? preuve 17 : Touche la phrase qui annonce une punition. # Que se passe-t-il si l'on ne rend pas les objets à temps ? # « Tu ne peux plus rien emprunter pendant une semaine » : c'est la punition après un retard.
? idee 1,3,4 : Quel est le but principal de ce lieu ? > partager pour moins acheter | réparer les objets cassés | exposer des objets anciens | vendre moins cher qu'ailleurs # Relis le début de l'affiche. # On y prête au lieu de vendre. Un seul objet sert ainsi à beaucoup de familles.

canal CM1-P5 carnet Voyage à petite vitesse
=Premier jour
Notre maison de vacances n'a ni roues ni jardin, mais elle avance !
Elle avance même si lentement que les coureurs nous doublent.
=Deuxième jour
Première {écluse} !
On entre dans un bassin, et de lourdes portes se referment derrière nous.
L'eau monte, et nous montons avec elle, comme dans un ascenseur.
Puis les portes de devant s'ouvrent, et nous repartons plus haut.
=Troisième jour
Maman m'a appris à faire des nœuds pour nous attacher au quai.
Le mien a tenu jusqu'à quatre heures du matin.
Nous avons pris le petit déjeuner au beau milieu du canal.
=Quatrième jour
Un héron nous suit depuis l'aube.
Il se pose, nous regarde passer, puis s'envole et recommence plus loin.
Mon frère l'a surnommé « le contrôleur ».
=Cinquième jour
Demain, nous reprendrons la voiture.
J'ai peur que tout aille beaucoup trop vite.
? mot 5,6,7 : À quoi sert une écluse ? > à changer de hauteur | à laver les bateaux | à garer les voitures | à pêcher des poissons # Que fait l'eau, une fois les portes fermées ? # L'eau monte dans le bassin et soulève le bateau. Il peut alors repartir plus haut.
? infere 12,11,10 : Pourquoi la famille mange-t-elle au milieu du canal ? > le nœud s'est défait | le moteur est en panne | le héron les a poussés | l'eau y est plus chaude # Combien de temps le nœud a-t-il tenu ? # Le nœud a lâché à quatre heures du matin. Le bateau est parti tout seul, pendant leur sommeil !
? info 16 : Qui a surnommé le héron ? > le frère | Maman | l'enfant qui écrit | un coureur # Cherche « le contrôleur ». # C'est le frère. Le héron les surveille, comme un contrôleur.
? infere 19,18,3 : Pourquoi l'enfant a-t-il peur de la voiture ? > il a pris goût à la lenteur | il est malade en voiture | il craint un accident | il n'y a plus de place # Que dit sa toute dernière phrase ? # Il a peur que tout aille trop vite. Sur l'eau, il a pris goût au calme et à la lenteur.

livre CM2-P1 recit Mon dos gris
On m'a posé sur cette étagère un matin de septembre, et j'ai attendu.
Autour de moi, les autres faisaient les fiers.
« Je pars tous les samedis », se vantait mon voisin de droite.
Moi, personne ne me regardait : j'avais le dos gris et un titre trop long.
+Un jour de pluie, une petite fille m'a choisi par hasard.
Elle m'a glissé dans son sac, entre une banane et des chaussettes de sport.
Quel voyage !
Le soir, sous sa couverture, elle m'a ouvert à la lumière d'une lampe de poche.
Au chapitre de la tempête, j'ai senti ses doigts trembler.
Vers la fin, une larme est même tombée sur ma page cent douze.
La trace y est encore, et j'en suis plus fier que d'une médaille.
+Trois semaines plus tard, elle m'a rapporté, le cœur gros.
Mais dès le lendemain, un garçon est venu me demander.
Puis ce fut une autre élève, puis un maître, puis une grand-mère.
La petite fille avait parlé de moi à toute la ville !
+Aujourd'hui, mes coins sont usés et mon dos est recollé.
On m'a installé sur une table, tout près de l'entrée.
[Les nouveaux] me demandent souvent comment on devient célèbre.
Je leur réponds toujours la même chose : « Il suffit d'une lectrice. »
? infere 4,8,10 : Qui raconte cette histoire ? > un livre | un libraire | une écolière | un vieux cahier # Qui peut avoir un dos, un titre et des pages ? # Il a un titre, un dos et des pages : c'est un livre ! Il vit dans une bibliothèque.
? info 10,11 : Quelle trace la fillette a-t-elle laissée ? > une larme | une tache de banane | un petit dessin | un pli dans le coin # Cherche la page cent douze. # C'est la trace d'une larme. La fin de l'histoire l'avait beaucoup touchée.
? reprise 18,2 : Qui sont « les nouveaux » ? > d'autres livres | de jeunes lecteurs | des maîtres d'école | des gens de la ville # Qui rêve de sortir de l'étagère aussi souvent que lui ? # Ce sont les livres qui viennent d'arriver. Eux aussi voudraient être choisis.
? idee 19,15 : Que veut-il dire, dans sa dernière phrase ? > une personne a tout changé | il faut savoir être patient | il n'a eu qu'une lectrice | les vieux livres sont meilleurs # Qui a parlé de lui à toute la ville ? # Une seule lectrice l'a aimé, puis elle l'a dit autour d'elle. Cela a suffi à tout changer.

martinet CM2-P1 docu Dix mois dans le ciel
L'été, des cris aigus percent le ciel de nos villes : les martinets noirs sont là.
On les prend parfois pour des hirondelles, mais leur ventre est sombre.
=Une vie en l'air
Des scientifiques suédois ont accroché de minuscules appareils à quelques martinets.
Leur découverte est étonnante : ces oiseaux peuvent voler dix mois sans presque jamais se poser.
En plein vol, ils mangent des insectes, boivent en frôlant l'eau et dorment en planant.
Le soir, ils montent à plus de mille mètres, puis se laissent glisser.
=Presque sans pieds
Leur nom savant, Apus, veut dire « sans pied ».
Leurs pattes sont si courtes qu'elles servent seulement à s'accrocher aux murs.
Sur une branche, un martinet ne tiendrait pas debout.
=Fiche d'identité
-Nourriture : des insectes attrapés en vol
-Nid : sous les toits ou dans les trous des vieux murs
-Hiver : en Afrique
-Retour chez nous : au printemps
=Un locataire à aider
Chaque année, le martinet retrouve le même nid et y élève ses petits.
Mais quand on répare une façade, on bouche souvent les trous.
À son retour, l'oiseau {trouve porte close}.
Heureusement, des habitants installent des nichoirs avant le printemps.
? partie 15,12 : Dans quelle partie lit-on où il passe l'hiver ? > Fiche d'identité | Une vie en l'air | Presque sans pieds | Un locataire à aider # Quel petit titre annonce des renseignements courts ? # La fiche d'identité donne des renseignements courts : sa nourriture, son nid, son hiver en Afrique.
? infere 18,5 : Pourquoi le martinet se pose-t-il deux mois par an ? > pour élever ses petits | pour se reposer du voyage | pour changer de plumes | pour attendre l'été # Que fait-il quand il retrouve son nid ? # Il vole dix mois sur douze. Il ne se pose vraiment que pour son nid et ses petits.
? mot 20,19 : Que veut dire « trouver porte close », ici ? > son trou est bouché | la maison est à vendre | il s'est trompé de ville | il arrive en pleine nuit # Que fait-on quand on répare une façade ? # Le trou du mur a été bouché pendant les travaux. L'oiseau ne peut plus entrer chez lui.
? idee 6,10,7 : De quoi ce texte ne parle-t-il pas ? > du nombre d'œufs | de la nourriture | des pattes | du sommeil # Cherche chaque sujet dans le texte : un seul manque. # On apprend ce que l'oiseau mange, comment il dort et à quoi servent ses pattes. Rien sur ses œufs !

panne CM2-P1 recit Vingt heures, dans le noir
Mardi, à vingt heures, une panne de courant plongea tout l'immeuble dans le noir.
Quand la lumière revint, une heure plus tard, le gâteau de la gardienne avait disparu.
Il refroidissait pourtant sur le rebord de sa fenêtre, au rez-de-chaussée.
Il n'en restait que trois miettes.
+La gardienne, grande lectrice de romans policiers, réunit aussitôt ses trois voisins.
« Que faisiez-vous entre vingt heures et vingt et une heures ? » demanda-t-elle.
+« Je prenais un bain, à la lueur d'une bougie », répondit la dentiste.
+« J'étais dans l'escalier, dit le facteur.
Je cherchais mes clés avec ma lampe de poche. »
+« Moi, je regardais un film à la télévision, affirma le musicien.
Un film sur les pingouins, très drôle ! »
+La gardienne retira lentement ses lunettes.
« Comme c'est intéressant, dit-elle.
Un film, mardi, à vingt heures trente… »
+Le musicien devint rouge, puis éclata de rire.
« D'accord, je me rends !
Il sentait si bon que j'ai perdu la tête. »
+Pour se faire pardonner, il joua de l'accordéon toute la soirée dans la cour.
La dentiste et le facteur dansèrent.
La gardienne apporta un second gâteau.
[Celui-là], ils le partagèrent en quatre.
? info 3 : Où était posé le gâteau ? > au bord d'une fenêtre | sur une marche d'escalier | sur la table du salon | au fond du four # Il fallait bien qu'il refroidisse. # Il refroidissait sur le rebord de la fenêtre, au rez-de-chaussée. Facile à prendre, dans le noir !
? ordre 1,2,2 : Remets les faits dans l'ordre. > La lumière s'éteint | Le gâteau disparaît | La lumière revient # Voilà ce qui arrive en premier. # Quand la lumière revient, le gâteau « avait disparu ». On l'a donc pris pendant la panne.
? infere 10,1,14 : Quel détail trahit le musicien ? > sans courant, pas de film | il a des miettes sur le nez | il n'aime pas les pingouins | il a perdu ses clés # Que se passe-t-il dans l'immeuble à vingt heures ? # Une télévision ne marche pas pendant une panne de courant. Son histoire est impossible !
? reprise 21,20 : Que remplace « celui-là » ? > le second gâteau | le premier gâteau | l'accordéon | le film # Que vient d'apporter la gardienne ? # « Celui-là », c'est le second gâteau. Le premier, le musicien l'avait mangé tout seul !

orbite CM2-P2 lettre Des nouvelles de là-haut
Chers élèves,
+Merci pour vos questions, qui sont montées jusqu'à moi.
Je vous écris la tête en bas, mais cela ne se voit pas.
Vous voulez savoir si je dors bien.
Oui, mais ni debout ni couchée : ici, ces mots ne veulent plus rien dire !
J'attache mon sac de couchage au mur, sinon je me réveille dans la cuisine.
+Ce matin, une goutte de jus d'orange s'est échappée de ma gourde.
Elle est partie se promener, ronde comme une bille.
Je l'ai rattrapée avec la bouche, trois mètres plus loin !
+Vous me demandez aussi si les journées sont longues.
Elles sont surtout bizarres : en vingt-quatre heures, je vois seize levers de soleil.
Chaque jour, je fais deux heures de sport, car mes muscles deviennent {paresseux}.
Ils n'ont plus rien à porter, pas même moi.
+Ce qui me manque ?
Le vent, la pluie et l'odeur de l'herbe coupée.
Par la fenêtre, je ne sens rien, mais quelle vue !
Hier, j'ai caché votre ville tout entière derrière mon pouce.
+Dans un mois, je rentrerai.
On m'a prévenue : les premiers jours, je me sentirai terriblement lourde.
Gardez-moi un banc au soleil !
>Votre correspondante
? infere 11,8,17 : D'où cette lettre vient-elle ? > de l'espace | d'un voilier | du pôle Nord | d'un hôpital # Où peut-on voir tant de levers de soleil en un jour ? # Tout flotte, et le soleil se lève seize fois par jour. Elle tourne autour de la Terre, dans l'espace !
? info 12 : Combien de temps dure son sport, chaque jour ? > deux heures | une heure | seize minutes | trois heures # Cherche le mot « sport ». # Elle fait deux heures de sport chaque jour. Seize, c'est le nombre de levers de soleil.
? mot 12,13 : Que veut dire « paresseux », ici ? > moins forts | plus gros | plus longs | très bavards # Que devient un muscle qui ne travaille plus ? # Ses muscles n'ont plus rien à porter, alors ils perdent leur force. Le sport les fait travailler.
? infere 17,16 : Comment son pouce peut-il cacher une ville ? > elle la voit de très loin | elle la regarde en photo | c'est une ville minuscule | elle a de très grandes mains # Où est-elle quand elle regarde ? # De si haut, une ville entière paraît minuscule. Son pouce suffit pour la cacher !

audition CM2-P2 dialogue Un loup au théâtre
Le théâtre du ranch préparait son grand spectacle, et la file était longue.
– Au suivant ! cria la metteuse en scène, une oie très sérieuse.
Quel rôle voulez-vous ?
– Celui de l'agneau, répondit le loup d'une toute petite voix.
Au premier rang, les moutons se serrèrent les uns contre les autres.
– L'agneau ? Vous avez de bien grandes dents, pour un agneau.
– Je les brosse trois fois par jour, madame.
– Bien. Dites : « Comme l'herbe est tendre ! »
– Comme l'herbe… est… tendre, {articula} le loup, les yeux fixés sur les moutons.
– Vous ne regardez pas l'herbe, remarqua l'oie.
Pourquoi tenez-vous tant à ce rôle ?
– Parce que, dans la pièce, l'agneau dort chaque soir au milieu du troupeau.
+L'oie posa ses lunettes.
Elle regarda le loup, puis les moutons, puis la porte de la bergerie.
– Vous avez beaucoup de talent, dit-elle enfin.
Je vous offre un rôle encore plus important.
– Lequel ? demanda le loup, qui se léchait déjà les babines.
– Le rocher.
Il ne parle pas, ne bouge pas et reste tout au fond de la scène.
– Et… et le troupeau ?
– Il jouera devant, à l'autre bout.
Au suivant !
? mot 9 : Que veut dire « articuler », ici ? > prononcer avec soin | chanter à voix haute | murmurer très vite | avaler tout rond # Comment dit-il sa phrase : vite, ou mot après mot ? # Articuler, c'est prononcer chaque mot avec soin. Le loup s'applique pour avoir le rôle !
? infere 12,9,17 : Pourquoi le loup veut-il jouer l'agneau ? > pour approcher les moutons | pour montrer qu'il est gentil | pour avoir le premier rôle | pour faire plaisir à l'oie # Où dort l'agneau, dans la pièce ? # L'agneau dort au milieu du troupeau. Le loup rêve d'être tout près des moutons !
? info 18 : Quel rôle obtient-il, pour finir ? > le rocher | l'agneau | le berger | le mouton # Lis la réponse de l'oie, après « Lequel ? ». # L'oie lui donne le rôle du rocher. Il ne parle pas et ne bouge pas.
? infere 19,21,14 : Pourquoi l'oie choisit-elle ce rôle pour lui ? > pour l'éloigner des moutons | pour récompenser son talent | parce qu'il joue très mal | parce qu'il est gris et gros # Où est le rocher, et où joue le troupeau ? # L'oie a compris le plan du loup. Le rocher reste au fond, très loin du troupeau.

flottante CM2-P3 article L'école qui vient te chercher
Au Bangladesh, un pays d'Asie, la saison des pluies dure plusieurs mois.
L'eau recouvre alors les champs, les routes et le chemin de l'école.
+Enfant, Mohammed Rezwan avait de la chance : sa famille possédait un bateau.
Beaucoup de ses camarades, eux, restaient à la maison.
Devenu architecte, il n'a jamais oublié leurs places vides.
Puisque les élèves ne pouvaient plus aller à l'école, il a mis l'école sur l'eau.
+La première classe flottante a {vu le jour} en 2002.
Le matin, le bateau s'arrête de village en village, comme un autobus.
Quand tout le monde est monté, on l'attache à la rive, et la leçon commence.
À bord, il y a des bancs, des tables, des livres et même des ordinateurs.
Sur le toit, des panneaux solaires fabriquent l'électricité.
On y apprend à lire, à compter et à protéger la nature.
Après la classe, le bateau raccompagne chacun chez soi.
+Quand l'eau se retire, ces bateaux peuvent servir de bibliothèques aux villages.
L'idée a voyagé, elle aussi : d'autres pays ont imaginé leurs propres classes flottantes.
Une chose est sûre : là-bas, personne ne peut manquer le car !
>Le journal du CM2
? infere 2,4,5 : Pourquoi ces places étaient-elles vides ? > l'eau coupait la route | l'école coûtait trop cher | les enfants aidaient aux champs | la classe n'avait pas de maître # Que recouvre l'eau pendant des mois ? # L'eau recouvrait le chemin de l'école. Sans bateau, beaucoup d'enfants ne pouvaient plus venir.
? info 5 : Quel est le métier de Mohammed Rezwan ? > architecte | maître d'école | marin | conducteur de bus # Que devient-il quand il est grand ? # Il est devenu architecte. Il a imaginé des bateaux qui sont aussi des classes.
? mot 7 : Que veut dire « voir le jour », ici ? > être créée | ouvrir le matin | bronzer au soleil | partir en voyage # C'était la toute première classe flottante. # « Voir le jour », c'est naître, commencer à exister. La première classe flottante a été créée.
? idee 6,9 : Quel autre titre irait bien ? > Une classe à bord | Apprendre à naviguer | Un architecte en voyage | Des vacances au fil de l'eau # Quelle est l'idée de l'architecte ? # Une classe s'est installée sur un bateau. On n'y apprend pas à naviguer, mais à lire et à compter !

cahier CM2-P3 recette Le gâteau du vieux cahier
J'ai retrouvé le cahier de cuisine de mon arrière-grand-mère.
Elle y parle une langue étrange, que j'ai dû traduire.
=Sa recette
1.Fais fondre une noix de beurre pour graisser le moule.
2.Fouette trois œufs avec un verre de sucre, jusqu'à ce que le mélange blanchisse.
3.Verse un verre de farine en pluie, puis un nuage de lait.
4.Ajoute une {pincée} de sel, pas davantage.
5.Enfourne, et patiente jusqu'à ce que la lame ressorte sèche.
=Mes notes
-La noix de beurre : j'ai cherché des noix pendant une heure !
Il fallait juste un petit morceau.
-Blanchir : le mélange devient plus clair, et il gonfle.
-En pluie : pas besoin de parapluie, on verse tout doucement, en éparpillant.
-Le nuage de lait : quelques gouttes, rien de plus.
-La lame : c'est celle du couteau qu'on plante dans le gâteau.
Si elle ressort collante, on referme vite la porte du four.
=Dans la marge, au crayon
Doubler les quantités quand les cousins viennent.
Ne jamais laisser ce gâteau seul avec le chien !
=Mon avis
Le premier était plat comme une crêpe.
Le deuxième a disparu en trois minutes.
Merci, Arrière-grand-mère !
? mot 7 : Qu'est-ce qu'une « pincée » de sel ? > un tout petit peu | un bol bien rempli | une grosse poignée | un paquet entier # La recette ajoute : « pas davantage ». # Une pincée, c'est ce qu'on prend entre deux doigts. C'est vraiment très peu.
? info 10 : Qu'a-t-on cherché pendant une heure ? > des noix | du beurre | le vieux cahier | un parapluie # Regarde la première note. # On a cherché des noix, alors qu'il fallait un petit morceau de beurre !
? infere 16,15,8 : La lame ressort collante. Que fait-on ? > on laisse cuire encore | on lave vite le couteau | on ajoute de la farine | on sort le gâteau du four # Pourquoi refermer la porte du four ? # On referme le four : le gâteau n'est pas encore cuit. S'il était prêt, la lame serait sèche.
? infere 19 : Qu'a sûrement fait le chien, un jour ? > il a mangé le gâteau | il a caché le cahier | il a renversé le lait | il a gardé la cuisine # Pourquoi a-t-on écrit cette phrase dans la marge ? # On n'écrit pas cela sans raison ! Un jour, le chien a dû se régaler tout seul.

fouilles CM2-P4 carnet Carnet de la grotte
=Lundi
Nous dégageons le sol à la brosse, centimètre par centimètre.
Rien pour l'instant, sauf mon dos qui proteste.
=Mardi
Au fond de la grotte, la terre est noire et pleine de charbon.
Des gens ont fait du feu ici, il y a des milliers d'années.
=Mercredi
Près du {foyer}, un os d'oiseau apparaît, creux et très léger.
Je l'ai d'abord pris pour un reste de repas.
Mais il est percé de quatre trous ronds, parfaitement alignés.
Quel animal mordrait avec autant de soin ?
=Jeudi
Au microscope, de fines rayures apparaissent autour de chaque trou.
Elles ont été faites par un outil de pierre.
Quelqu'un a donc passé des heures sur cet os.
On ne soigne pas ainsi un déchet !
=Vendredi
Ma collègue a fabriqué une copie exacte de notre trouvaille.
Elle l'a portée à ses lèvres, puis elle a posé ses doigts sur les trous.
Personne n'osait plus bouger, ni même respirer.
Après un si long silence, la grotte a chanté de nouveau.
=Samedi
On me demande souvent à quoi sert mon métier.
Je crois qu'hier, j'ai trouvé la réponse.
? mot 8,5,6 : Qu'est-ce que « le foyer », ici ? > l'endroit du feu | une petite maison | une famille | une salle de théâtre # Qu'a-t-on trouvé la veille, au fond de la grotte ? # Ici, le foyer, c'est l'endroit où l'on a fait du feu. La terre y est encore noire.
? preuve 14 : Touche la phrase qui dit d'où viennent les rayures. # Cherche le nom d'une matière dure. # « Un outil de pierre » : c'est lui qui les a laissées, en perçant l'os.
? infere 19,10,21 : À quoi servait sûrement cet os ? > à faire de la musique | à coudre des vêtements | à allumer le feu | à manger la soupe # Que fait la collègue avec ses lèvres et ses doigts ? # Un os creux, des trous, un souffle : c'est une flûte ! C'est elle qui fait « chanter » la grotte.
? infere 20,21 : Pourquoi personne n'ose-t-il bouger ? > ils écoutent, très émus | ils craignent un éboulement | ils ont aperçu un animal | leur lampe s'est éteinte # Que vivent-ils ensemble, pour la première fois ? # Ils entendent un son vieux de milliers d'années. L'émotion leur coupe le souffle.

fete CM2-P4 affiche La fête de la rivière
^Dimanche 7 juin, au vieux pont
Toute l'année, notre rivière nous offre sa fraîcheur, ses poissons et ses reflets.
Pendant une journée, c'est nous qui la fêtons !
=Le matin
-9 heures : nettoyage de la berge ; les gants sont prêtés
-11 heures : grande course de canards en plastique
=L'après-midi
-14 heures : descente en canoë, à partir de huit ans, pour les bons nageurs
-15 heures : atelier « Fabrique ton moulin à eau », pour tous
-16 heures : « Qui vit sous les pierres ? », avec la garde de la rivière
=Le soir
-19 heures : repas partagé, où chacun apporte un plat
-21 heures : concert sur l'eau
=Bon à savoir
La descente en canoë dure une heure et demie.
Les places y sont limitées : inscris-toi à la mairie avant le 1er juin.
En cas de pluie, le repas et le concert auront lieu dans la salle des fêtes.
Les autres activités seront annulées.
Les chiens sont les bienvenus, sauf dans les canoës.
Le parking est fermé ce jour-là : viens à pied, à vélo ou en petit train.
Le train part de la gare toutes les vingt minutes.
? infere 8 : À sept ans, que ne peut-on pas faire ? > du canoë | un moulin à eau | la course de canards | le nettoyage # Cherche une activité avec un âge. # Le canoë est réservé aux enfants qui ont au moins huit ans. Tout le reste est ouvert à tous.
? infere 15,8,9 : Tu fais du canoë. À quoi arriveras-tu en retard ? > à l'atelier du moulin | à la course de canards | à la sortie avec la garde | au repas partagé # À quelle heure la descente finit-elle ? # La descente finit à quinze heures trente. L'atelier du moulin, lui, commence à quinze heures.
? preuve 16 : Touche la phrase qui dit comment réserver un canoë. # Cherche où il faut aller, et avant quelle date. # « Inscris-toi à la mairie » : c'est là qu'on réserve sa place.
? info 17,18 : Il pleut. Que peut-on encore faire ? > écouter le concert | fabriquer un moulin | descendre en canoë | suivre la course de canards # Cherche les mots « en cas de pluie ». # Le repas et le concert auront lieu dans la salle des fêtes. Tout le reste est annulé.

velo CM2-P5 recit Ne me lâche pas !
« Tu tiens bien la selle ?
– Je la tiens.
– Ne me lâche surtout pas ! »
+À cette heure-là, la place du marché était déserte, et c'était tant mieux.
Personne ne verrait la chute, s'il y en avait une.
Le vélo zigzagua entre les platanes, hésita, repartit.
Un pigeon s'écarta en râlant.
Derrière, la petite trottait, les joues rouges, une main sur la selle.
« Regarde loin devant, pas tes pieds, répétait-elle.
C'est ce que Papa m'a dit, l'été dernier. »
+Un tour, deux tours, trois tours.
Peu à peu, le guidon cessa de trembler.
Alors la petite ouvrit les doigts, tout doucement, et s'arrêta de courir.
Elle ne dit rien.
Elle regarda s'éloigner le dos bien droit et les cheveux blancs qui dépassaient du casque.
+« Tu vois, quand tu me tiens, c'est facile ! » lança la cycliste.
Pas de réponse.
Elle tourna la tête, aperçut la fillette tout là-bas, et poussa un cri.
Un cri de peur d'abord, puis un immense cri de joie.
+Elle revint s'arrêter près du banc, hors d'haleine, les yeux brillants.
« À soixante-douze ans, souffla-t-elle, il était temps !
– Et demain, Mamie, on s'attaque à la natation ? »
? infere 15,21,22 : Qui apprend à faire du vélo ? > la grand-mère | la petite fille | le papa | la voisine # De quelle couleur sont ses cheveux ? # Des cheveux blancs, soixante-douze ans : c'est Mamie qui pédale ! Sa petite-fille lui apprend.
? preuve 13 : Touche la phrase où la petite lâche la selle. # Que font les doigts quand on lâche quelque chose ? # « Ouvrit les doigts » : elle lâche la selle. Mamie roule déjà toute seule !
? infere 18,19 : Pourquoi la cycliste pousse-t-elle un cri ? > elle voit qu'elle roule seule | elle vient de tomber | un pigeon lui a fait peur | elle roule beaucoup trop vite # Où est la fillette à ce moment-là ? # La petite est tout là-bas : plus personne ne tient la selle ! La peur passe, la joie arrive.
? idee 21,22 : Quel autre titre irait bien ? > Il n'est jamais trop tard | Un vélo tout neuf | La première course | Une chute sans gravité # Que dit la cycliste, à la fin ? # Mamie apprend à soixante-douze ans : il n'est jamais trop tard. Demain, elle essaiera même de nager !
`;
