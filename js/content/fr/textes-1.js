/* ============ TEXTES À LIRE, CE1 ET CE2 — jeu « Le Détective du ranch » (axe 'fr.comp_ecrit') ============
   Tous les textes sont originaux, écrits pour ce jeu. La lecture du format, le tirage et les notions : comp-ecrit.js.
   Longueurs vérifiées par les tests : très facile 25 à 40 mots (CP-P5), CE1 45 à 70, CE2 80 à 120.

   Un texte par paragraphe. Première ligne : « id palier genre Titre ». Puis une phrase par ligne ; le début de la ligne dit où elle va :
     (rien) suite du paragraphe · + nouveau paragraphe · – réplique · = petit titre · - liste · 1. étape · ^ ligne centrée
     > signature, à droite · _ indication de scène (théâtre).
   [mot] : le mot repris, pour la question « reprise ». {mot} : le mot à comprendre, pour la question « mot ».
   Questions, dans l'ordre où elles sont posées ; les numéros de ligne comptent TOUTES les lignes sous le titre, petits titres compris,
   et le premier est celui que la feuille vient montrer :
     ? type n[,n…] : question > bonne réponse | mauvaise | mauvaise | mauvaise # piste # explication
     ? preuve n[,n…] : consigne # piste # explication            (toucher la phrase n ; plusieurs numéros = toutes acceptées)
     ? ordre n,n,n : consigne > premier | deuxième | troisième # piste # explication

   Sources des documentaires (relues le 24/12/2026) : ver luisant (Lampyris noctiluca) et paon-du-jour, Wikipédia ; rouge-gorge, fiches
   Faune-France et Natagora ; escargot, son bouchon de bave séchée (épiphragme) tient de quelques semaines à quelques mois.
   Le carnet « Sous les orties » suit les durées réelles du paon-du-jour : œufs 2 à 3 semaines, chenille 4 semaines, chrysalide 2 semaines. */
export const TEXTES_1 = `
sieste CP-P5 recit Chut, Pépin dort
Pépin le chat dort sur la chaise.
La fermière veut s'asseoir.
[Elle] attend un peu.
Pépin ouvre un œil.
Il bâille, puis il se rendort.
+La fermière s'assoit par terre.
? info 1 : Où dort Pépin ? > sur la chaise | sur le lit | sous la table | par terre # C'est la toute première phrase. # Pépin dort sur la chaise. C'est écrit au tout début.
? reprise 3,2 : Qui est « elle » ? > la fermière | la chaise | la voisine | la poule # Qui voulait s'asseoir, juste avant ? # « Elle », c'est la fermière. Elle veut s'asseoir, alors elle attend.
? ordre 4,5,6 : Remets l'histoire dans l'ordre. > Pépin ouvre un œil | Pépin se rendort | La fermière s'assoit # Voilà ce qui arrive en premier. # Pépin ouvre un œil, puis il se rendort. Alors, la fermière s'assoit par terre.
? infere 6,5 : Pourquoi la fermière s'assoit-elle par terre ? > la chaise est prise | la chaise est cassée | la chaise est mouillée | la chaise est trop haute # Que fait Pépin, juste avant ? # Pépin dort toujours sur la chaise. Il n'y a plus de place pour elle !

papa CP-P5 lettre Un mot sur la table
Coucou !
Ton goûter est sous le torchon.
Il sort du four : attends un peu !
Mange une part, pas deux.
L'autre est pour ta sœur.
Je reviens à cinq heures.
>Bisous de Papa
? info 5 : Pour qui est l'autre part ? > pour la sœur | pour Papa | pour le chien | pour Mamie # Cherche le mot « autre ». # L'autre part est pour la sœur. Il faut lui en laisser !
? preuve 6 : Touche la phrase qui dit quand Papa revient. # Cherche une heure. # « Je reviens à cinq heures » : voilà quand Papa revient.
? infere 3,4 : Qu'a sûrement préparé Papa ? > un gâteau | une glace | une soupe | une salade # Il a cuit au four, et on le coupe en parts. # Il sort du four, et on en mange une part. C'est un gâteau !
? infere 3,2 : Quand pourras-tu manger ton goûter ? > quand il sera moins chaud | quand Papa sera revenu | quand ta sœur sera là | quand tu auras fini tes devoirs # Il sort du four. Que faut-il faire ? # Il sort du four : il est trop chaud. Attends un peu, et régale-toi !

escargot CP-P5 docu Une maison sur le dos
L'escargot porte sa maison sur son dos.
Quand il pleut, il sort.
Quand il fait sec, il rentre.
Il ferme {sa porte} avec de la bave.
La bave sèche et durcit.
Il peut rester caché des mois !
? info 6 : Combien de temps l'escargot peut-il se cacher ? > des mois | une nuit | une heure | quelques jours # Cherche un mot qui parle du temps qui passe. # Il peut rester caché des mois. C'est très long !
? mot 4,1 : Qu'est-ce que « sa porte », en vrai ? > le trou de sa coquille | la porte du jardin | la porte de la ferme | la bouche de l'escargot # Où est la maison de l'escargot ? # Sa maison, c'est sa coquille. Sa porte, c'est le trou de la coquille.
? preuve 2 : Touche la phrase qui dit quand l'escargot sort. # Cherche le mot « sort ». # « Quand il pleut, il sort » : l'escargot aime l'eau.
? infere 3,4 : Il fait sec depuis dix jours. Que fait l'escargot ? > il reste enfermé | il cherche de l'eau | il creuse un trou | il mange de l'herbe # Sort-il quand il fait sec ? # Quand il fait sec, il rentre et ferme sa porte. Il attend la pluie.

toc CP-P5 dialogue Toc, toc, toc !
– Toc, toc, toc !
– Qui est là ? demande le canard.
– C'est moi, ton voisin !
– Entre, mais essuie tes pattes.
– Mais [je] n'ai pas de pattes !
+Le canard éclate de rire.
? info 4 : Que faut-il faire avant d'entrer ? > essuyer ses pattes | enlever ses bottes | sonner à la porte | baisser la tête # Que dit le canard à son voisin ? # Le canard demande d'essuyer ses pattes avant d'entrer.
? reprise 5,3 : Qui dit « je » ? > le voisin | le canard | la fermière | le facteur # Qui répond au canard ? # C'est le voisin qui parle. Il répond au canard.
? ordre 1,3,6 : Remets l'histoire dans l'ordre. > On frappe à la porte | Le voisin répond | Le canard rit # Voilà ce qui arrive en premier. # On frappe, puis le voisin répond. À la fin, le canard rit.
? infere 5 : Qui est sûrement le voisin ? > un serpent | un lapin | un hérisson | un écureuil # Que n'a-t-il pas ? # Il n'a pas de pattes. Le serpent n'en a pas : c'est lui !

traces CE1-P1 recit Mystère dans la cour
Ce matin, la cour est toute blanche.
Praline la chienne voit des traces.
On dirait de petites étoiles.
Qui est passé par là ?
Praline [les] suit, le nez au sol.
Elles vont jusqu'à sa gamelle.
La gamelle est vide !
+Sur le toit, un moineau tout rond digère.
? info 3 : À quoi ressemblent les traces ? > à des étoiles | à des cœurs | à des ronds | à des fleurs # Cherche les mots « on dirait ». # Elles ressemblent à de petites étoiles. « On dirait » sert à comparer.
? reprise 5,2 : Que remplace « les » ? > les traces | les gamelles | les moineaux | les fleurs # Que voit Praline dans la cour ? # Praline suit les traces. Le mot « les » évite de répéter.
? infere 1,2 : Dans quoi les traces sont-elles faites ? > dans la neige | dans la boue | dans le sable | dans l'herbe # De quelle couleur est la cour, ce matin ? # La cour est toute blanche ce matin : il a neigé ! Les pattes marquent la neige.
? infere 8,7 : Qui a sûrement vidé la gamelle ? > le moineau | la chienne | le chat | la fermière # Qui a le ventre bien rempli ? # Le moineau est tout rond et il digère. C'est lui, le gourmand !

sel CE1-P1 recette La pâte à sel
=Il te faut :
-deux verres de farine
-un verre de sel
-un verre d'eau tiède
=À toi de jouer !
1.Mélange la farine et le sel.
2.Ajoute l'eau petit à petit.
3.{Pétris} la pâte avec tes mains.
4.Fabrique une étoile ou un animal.
+Laisse sécher deux jours avant de peindre.
Attention : c'est joli, mais très salé !
? info 2,3,4 : De quoi faut-il le plus ? > de la farine | du sel | de l'eau | de la peinture # Compare le nombre de verres. # Il faut deux verres de farine. Pour le sel et l'eau, un seul verre suffit.
? mot 8 : Que veut dire « pétrir » ? > presser et plier | couper au couteau | cuire au four | mettre au frais # Que fait-on à une pâte avec les mains ? # Pétrir, c'est presser et plier la pâte. Elle devient toute lisse.
? ordre 9,10,10 : Remets les étapes dans l'ordre. > Fabriquer une étoile | Laisser sécher | Peindre # Voilà la première des trois étapes. # On fabrique l'étoile et on la laisse sécher. On peint à la fin.
? infere 11 : Pourquoi le texte dit-il « Attention » ? > il ne faut pas y goûter | la pâte brûle les doigts | la peinture fait des taches | l'étoile se casse vite # Relis bien le dernier mot. # La pâte est très salée. On la regarde, mais on ne la mange pas !

perdu CE1-P1 affiche Avis de recherche
^As-tu vu Réglisse ?
C'est un petit chat noir.
Une seule de ses pattes est blanche.
Son collier a une clochette.
Lundi, il est parti se promener.
Depuis, il ne retrouve plus sa maison.
Il adore le thon.
Il a très peur du bruit.
Si tu le vois, parle tout bas.
Puis sonne chez la boulangère, rue du Puits.
^Merci !
? info 3,2 : Comment est Réglisse ? > noir, avec une patte blanche | noir, avec quatre pattes blanches | blanc, avec une patte noire | tout noir, sans une tache # Combien de pattes blanches a-t-il ? # Il est noir, et une seule de ses pattes est blanche.
? preuve 10 : Touche la phrase qui dit où il faut sonner. # Cherche un nom de rue. # « Sonne chez la boulangère, rue du Puits » : voilà où aller.
? infere 7,8 : Comment faire approcher Réglisse ? > avec un peu de thon | avec un bol de lait | en criant son nom | avec une pelote de laine # Que préfère-t-il ? # Il adore le thon, alors il viendra. Si tu cries, il aura peur et il se sauvera !
? idee 6,5 : Quel autre titre irait bien ? > Réglisse a disparu | Réglisse cherche un ami | Réglisse est à donner | Réglisse a eu des petits # Est-il rentré de sa promenade ? # Il est parti lundi, et il n'est pas revenu. L'affiche aide à le retrouver.

pull CE1-P1 lettre Une lettre pour Papy
Cher Papy,
+Merci pour ton colis !
Le pull me va très bien.
Il est juste un peu long.
Je peux y cacher mes deux mains !
+Mon chat l'aime beaucoup aussi.
Il a dormi dessus toute la nuit.
Maintenant, mon pull a des poils roux.
Avec du vert, c'est très joli !
>Gros bisous,
>Ton petit-fils
? info 7,6 : Où le chat a-t-il dormi ? > sur le pull | sur le lit | dans le colis | dans son panier # Cherche le mot « dormi ». # « Il a dormi dessus » : dessus, c'est sur le pull. Il y a même laissé des poils !
? infere 5,4 : Pourquoi le pull cache-t-il ses mains ? > les manches sont longues | il a deux grandes poches | il fait très froid dehors | des gants y sont cousus # Le pull est-il bien à sa taille ? # Le pull est un peu long : ses mains disparaissent dans les manches.
? infere 8,7 : De quelle couleur est le chat ? > roux | vert | noir | blanc # Qu'est-ce que le chat a laissé sur le pull ? # Le chat a laissé des poils roux. Le vert, c'est la couleur du pull.
? idee 6,3 : Quel autre titre irait bien ? > Un pull pour deux | Un pull pour Papy | Un pull trop petit | Un pull perdu # Qui profite du pull, dans cette lettre ? # Le garçon porte le pull, et son chat dort dessus. Papy, lui, l'a envoyé.

dragon CE1-P1 regle Le trésor du dragon
Un enfant joue le dragon.
Il s'assoit, les yeux bandés.
Devant lui, on pose des clés : son trésor !
Les autres s'assoient en rond.
+Un voleur s'approche sur la pointe des pieds.
Le dragon {tend l'oreille}.
S'il l'entend, il le montre du doigt.
Le voleur retourne alors à sa place.
+Si le voleur prend les clés, il gagne !
Il devient le nouveau dragon.
? info 3 : Quel est le trésor du dragon ? > des clés | des pièces | une couronne | un coffre # Que pose-t-on devant lui ? # On pose des clés devant le dragon. Ce sont elles, le trésor.
? mot 6,7 : Que veut dire « tendre l'oreille » ? > bien écouter | se gratter l'oreille | parler très fort | dormir un peu # Le dragon ne voit rien. Comment fait-il ? # Tendre l'oreille, c'est bien écouter. Le dragon ne voit rien, il doit entendre.
? ordre 3,5,9 : Remets le jeu dans l'ordre. > On pose les clés | Le voleur s'approche | Le voleur prend les clés # Voilà ce qu'on fait en premier. # On pose les clés, puis quelqu'un s'approche sans bruit. À la fin, il les prend !
? infere 10,2 : Les clés sont volées ! Qui aura les yeux bandés ? > le voleur | l'ancien dragon | tout le monde | personne # Que devient celui qui gagne ? # Le voleur devient le dragon. Et le dragon a toujours les yeux bandés.

carnet CE1-P1 carnet Mon carnet de la grange
=Lundi
L'œuf ne bouge pas.
=Mardi
J'entends un petit bruit dedans.
=Mercredi
La coquille a une fente.
=Jeudi
Un bec sort du trou !
Le petit est tout mouillé.
=Vendredi
Il est sec, tout jaune et tout doux.
=Samedi
Il me suit jusque dans la cuisine.
Il me prend pour sa mère !
? info 8,7 : Quel jour voit-on le bec ? > jeudi | mardi | mercredi | vendredi # Trouve le mot « bec », puis remonte jusqu'au jour. # Le bec sort jeudi. Le jour est écrit juste au-dessus de la phrase.
? ordre 4,6,8 : Remets le carnet dans l'ordre. > On entend un bruit | La coquille se fend | Le bec sort # Voilà ce qui arrive en premier. # Il y a d'abord un bruit, puis une fente. Enfin, le bec sort.
? infere 13,11,9 : Qui suit l'enfant dans la cuisine ? > un poussin | un chaton | une tortue | un lapin # Il est tout jaune, et il a un bec. # Il est sorti d'un œuf, il a un bec et il est jaune. C'est un poussin !
? idee 8,13 : Quel autre titre irait bien ? > Un ami est né | La poule et son petit | Un œuf pour midi | Le voleur de la grange # À la fin, avec qui est le petit ? # Le petit sort de l'œuf, puis il suit l'enfant partout. Il n'y a pas de poule dans ce carnet !

chut CE1-P2 dialogue Chut !
Ce matin, deux cousins entrent dans l'écurie.
– Chut ! Il dort.
– Qui ça ?
– Le petit de Cannelle.
Il est né cette nuit.
– Je peux le caresser ?
– Oui, mais enlève d'abord tes bottes.
[Elles] font floc, floc !
– D'accord, je marche en chaussettes.
– Oh, regarde, il ouvre un œil !
? info 5 : Quand le petit est-il né ? > cette nuit | ce matin | hier à midi | lundi dernier # Cherche le mot « né ». # Il est né cette nuit. Ce matin, les cousins viennent le voir.
? reprise 8,7 : Que remplace « elles » ? > les bottes | les chaussettes | les cousines | les juments # Qu'est-ce qui fait floc, floc ? # Ce sont les bottes qui font floc, floc. Il faut donc les enlever.
? preuve 10 : Touche la phrase où le petit se réveille. # Que fait-on en premier, quand on se réveille ? # « Il ouvre un œil » : le petit se réveille.
? infere 4,1 : Qui est sûrement Cannelle ? > une jument | une cousine | une poule | une fermière # Où dort son petit ? # Son petit dort dans l'écurie, la maison des chevaux. Cannelle est une jument.

rougegorge CE1-P2 docu Un oiseau de caractère
Le rouge-gorge est un petit oiseau.
En réalité, sa gorge est orange !
Il vit souvent seul.
Il {chasse} les autres rouges-gorges de son jardin.
Il chante fort, même en hiver.
+Quand le jardinier bêche, l'oiseau s'approche.
Il attend tout près, sans bouger.
La terre retournée est pleine de vers !
? info 2 : De quelle couleur est sa gorge ? > orange | rouge | jaune | rose # Cherche les mots « en réalité ». # Sa gorge est orange, malgré son nom. Le texte le dit au début.
? mot 4,3 : Que veut dire « chasser », ici ? > faire partir | attraper pour manger | inviter chez soi | imiter en chantant # Aime-t-il partager son jardin ? # Ici, chasser, c'est faire partir. Il veut garder le jardin pour lui seul.
? infere 8,6,7 : Pourquoi s'approche-t-il du jardinier ? > pour manger des vers | pour manger des graines | pour défendre son jardin | pour mieux chanter # Que trouve-t-on dans la terre retournée ? # La terre retournée est pleine de vers. L'oiseau vient se régaler !
? idee 1,3,5 : De quoi parle surtout ce texte ? > de la vie d'un oiseau | du travail au jardin | des vers de terre | des oiseaux en hiver # De qui parlent presque toutes les phrases ? # Presque toutes les phrases parlent du rouge-gorge. Le jardinier ne fait que passer.

visiteur CE1-P3 article Un drôle de visiteur
Mardi, un visiteur est entré dans l'école.
Il a traversé la marelle sans jouer.
Il a goûté les salades du potager.
Les élèves riaient aux éclats.
Le directeur l'a {attiré} avec du pain.
+À midi, une fermière est venue le chercher.
Elle avait oublié de fermer la barrière.
Le visiteur nous a laissé un souvenir.
Il y a de la laine au portail !
>La classe de CE1
? info 3 : Où le visiteur a-t-il mangé ? > dans le potager | dans la cantine | dans la classe | dans la rue # Cherche ce qu'il a goûté. # Il a goûté les salades du potager. C'est écrit au début de l'article.
? mot 5 : Que veut dire « attirer », ici ? > faire venir | faire partir | faire tomber | faire dormir # À quoi sert le pain, à ton avis ? # Attirer, c'est faire venir. Le visiteur suit le pain, car il est gourmand !
? preuve 4 : Touche la phrase où les élèves s'amusent. # On peut s'amuser sans jouer. # « Riaient aux éclats » : les élèves s'amusent beaucoup.
? infere 9,3 : Qui est sûrement ce visiteur ? > un mouton | une poule | un cheval | un cochon # Quel souvenir a-t-il laissé ? # Il a laissé de la laine au portail. C'est un mouton !

train CE1-P4 recit Des arbres pressés
Biscuit regarde par la fenêtre.
Dehors, les arbres courent à toute vitesse !
Des vaches filent, puis un clocher.
« Comme ils sont pressés ! » pense Biscuit.
Son panier tremble un peu.
+Un monsieur passe et demande les billets.
[Il] sourit au petit chien.
+Puis les arbres ralentissent et s'arrêtent.
« Ils sont enfin fatigués », se dit Biscuit.
? info 5 : Que fait le panier de Biscuit ? > il tremble | il tombe | il roule | il grince # Cherche le mot « panier ». # Son panier tremble un peu. C'est écrit juste avant l'arrivée du monsieur.
? reprise 7,6 : « Il sourit au petit chien. » Qui est « il » ? > le monsieur | Biscuit | un enfant | un voisin # Qui vient de passer ? # « Il », c'est le monsieur qui demande les billets. Il sourit à Biscuit.
? infere 6,2 : Où est Biscuit ? > dans un train | dans une voiture | dans une maison | dans un jardin # Dehors, tout file. Et que demande le monsieur ? # Dehors, tout défile, et un monsieur demande les billets. Biscuit voyage en train !
? infere 2,8 : Pourquoi voit-il les arbres courir ? > c'est lui qui avance | il fait un drôle de rêve | le vent souffle très fort | il a la tête qui tourne # Un arbre peut-il courir ? Qu'est-ce qui bouge ? # Les arbres n'ont jamais couru. C'est le train qui roule, avec Biscuit dedans !

noix CE1-P5 recit Où sont les noix ?
Noisette l'écureuil a caché des noix.
Mais où ? Il ne sait plus !
Il creuse au pied du chêne.
Rien !
Il creuse sous le vieux banc.
Toujours rien !
+L'hiver passe, puis la neige fond.
Derrière la grange, une {pousse} sort de terre.
Puis une autre, et encore une autre !
Noisette éclate de rire.
« Voilà où elles étaient ! »
? info 5,3 : Où cherche-t-il en deuxième ? > sous le banc | au pied du chêne | derrière la grange | dans la neige # Il creuse deux fois. Lis la deuxième. # Il creuse d'abord au pied du chêne. Ensuite, il creuse sous le banc.
? mot 8 : Qu'est-ce qu'une « pousse », ici ? > une petite plante | un petit coup | un ver de terre | un gros caillou # Qu'est-ce qui sort de terre au printemps ? # Une pousse, c'est une plante qui commence à grandir.
? infere 8,11 : Où les noix étaient-elles cachées ? > derrière la grange | au pied du chêne | sous le vieux banc | dans un trou de l'arbre # D'où sortent les petites plantes ? # Des plantes sortent de terre derrière la grange. Ce sont ses noix qui ont germé !
? idee 2,11 : Quel autre titre irait bien ? > Les noix oubliées | Les noix volées | Les noix du voisin | Les noix gelées # Pourquoi Noisette creuse-t-il partout ? # Noisette ne sait plus où sont ses noix. Personne ne les a prises : il a oublié !

chaussettes CE2-P1 recit Dix chaussettes au soleil
Au ranch, des chaussettes disparaissent chaque lundi.
La fermière en étend dix, mais elle n'en ramasse que sept.
« C'est sûrement le vent », dit-elle en haussant les épaules.
+Ce matin, Pistache la chèvre boude son foin.
Son ventre est rond comme un ballon.
Inquiète, la fermière appelle le vétérinaire.
Il examine la chèvre, puis il regarde sa bouche de plus près.
Un bout de laine rouge dépasse, juste au coin.
« Rassurez-vous, dit-il en riant.
[Votre malade] n'a besoin d'aucun médicament.
Achetez plutôt une corde à linge beaucoup plus haute ! »
+Depuis ce jour, la fermière retrouve toujours ses dix chaussettes.
Et Pistache regarde sécher le linge en soupirant.
? info 3 : Que croit d'abord la fermière ? > que le vent les emporte | que le chien les enterre | qu'un voisin les vole | qu'elle ne sait plus compter # Qui accuse-t-elle au début ? # Elle dit : « C'est sûrement le vent. » Elle n'a pas encore deviné.
? reprise 10,7 : Qui est « votre malade » ? > la chèvre | la fermière | le chien du ranch | le mari de la fermière # Qui le vétérinaire vient-il d'examiner ? # « Votre malade », c'est Pistache. Le vétérinaire vient de l'examiner.
? infere 8,5 : Pourquoi la chèvre a-t-elle un ventre si rond ? > elle a avalé les chaussettes | elle attend un chevreau | elle a mangé trop de foin | elle a bu trop d'eau # Qu'est-ce qui dépasse de sa bouche ? # Un bout de laine dépasse de sa bouche. Pistache a mangé les chaussettes, pas son foin !
? infere 11,13 : Pourquoi faut-il une corde plus haute ? > Pistache ne l'atteindra plus | le linge traînait par terre | le vent l'a fait tomber | le linge séchera plus vite # Qui soupire devant le linge, à la fin ? # Avec une corde plus haute, Pistache n'attrape plus le linge. Voilà pourquoi elle soupire !

luisant CE2-P1 docu Une lumière dans l'herbe
Par une nuit d'été, une petite lumière verte brille dans l'herbe.
C'est un ver luisant !
=Un drôle de ver
Malgré son nom, le ver luisant est un insecte.
La femelle n'a pas d'ailes et ne peut pas voler.
=Pourquoi brille-t-elle ?
Le bout de son ventre s'allume pour appeler un mâle.
Lui a des ailes : il la voit de loin et la rejoint.
=L'ami du jardinier
Le jeune ver luisant mange des escargots et des limaces.
Les salades du potager lui disent merci !
=Comment l'aider ?
La nuit, éteins les lampes du jardin.
Avec trop de lumière, les mâles ne trouvent plus les femelles.
? info 10 : Que mange le jeune ver luisant ? > des escargots | des salades | de l'herbe | des fleurs # Cherche dans la partie sur le jardinier. # Il mange des escargots et des limaces. Les salades, elles, sont sauvées !
? infere 5,8 : Tu vois voler un ver luisant. Qui est-ce ? > un mâle | une femelle | un tout petit | on ne peut pas savoir # Qui a des ailes, et qui n'en a pas ? # Seul le mâle a des ailes. La femelle, elle, reste dans l'herbe.
? infere 11,10 : Pourquoi est-il l'ami du jardinier ? > il protège les salades | il éclaire le jardin | il mange les mauvaises herbes | il fait fuir les oiseaux # Qui aime grignoter les salades ? # Les escargots et les limaces grignotent les salades. Le ver luisant les en débarrasse.
? preuve 13 : Touche la phrase qui dit comment l'aider. # Cherche un conseil. # « Éteins les lampes » : voilà ce que tu peux faire. Les mâles verront mieux les femelles.

telephone CE2-P1 notice Un téléphone sans pile
=Il te faut :
-deux pots de yaourt vides et propres
-une ficelle longue de dix pas
=Fabrique-le
1.Demande à un adulte de percer le fond des deux pots.
2.Passe un bout de la ficelle dans le trou du premier.
3.Fais un gros nœud à l'intérieur, pour la bloquer.
4.Fais pareil avec le deuxième pot.
=Téléphone !
Éloignez-vous pour que la ficelle soit bien {tendue}.
Elle ne doit toucher ni un mur, ni une branche.
L'un parle dans son pot, l'autre colle le sien à son oreille.
La voix fait trembler la ficelle et voyage jusqu'à l'autre pot.
+Tu n'entends rien ?
Recule encore d'un pas ou deux !
? info 3 : Quelle longueur de ficelle faut-il ? > dix pas | deux pas | trois pas | cent pas # Cherche dans la liste du début. # Il faut une ficelle longue de dix pas. C'est écrit dans la liste.
? mot 10 : Que veut dire « tendue », ici ? > bien droite | toute molle | très longue | bien rangée # Pourquoi faut-il s'éloigner l'un de l'autre ? # Une ficelle tendue est bien droite, parce qu'on tire des deux côtés.
? ordre 5,7,10 : Remets les étapes dans l'ordre. > Percer les pots | Faire un nœud | Tendre la ficelle # Voilà la première étape. # On perce les pots, puis on bloque la ficelle avec un nœud. À la fin, on la tend.
? infere 15,10 : Tu n'entends rien. Que s'est-il sûrement passé ? > la ficelle est trop molle | la ficelle est trop courte | ton ami parle trop bas | les pots sont trop petits # Que faut-il faire alors, d'après la notice ? # Il faut reculer, pour bien tendre la ficelle. Trop molle, elle ne porte pas la voix.

coq CE2-P2 lettre Une lettre pour le voisin
Cher voisin,
+Je dois vous parler de votre coq.
Chaque matin, il chante à cinq heures sous ma fenêtre.
Au début, j'étais furieuse !
J'ai même dormi avec un coussin sur la tête.
+Mais grâce à [lui], je vois maintenant le soleil se lever.
J'ai le temps de boire mon café au jardin.
Je n'arrive plus jamais en retard au travail.
Mes clients ont du pain chaud dès sept heures !
+Alors, voici un sac de graines pour ce grand chanteur.
Surtout, qu'il continue !
>Votre voisine
? info 3 : À quelle heure chante le coq ? > à cinq heures | à sept heures | à midi | à minuit # Cherche ce qu'il fait chaque matin. # Il chante à cinq heures. À sept heures, c'est le pain qui est chaud.
? reprise 6,3 : Qui est « lui » ? > le coq | le voisin | le soleil | le café # Qui réveille la voisine si tôt ? # « Grâce à lui », c'est grâce au coq. C'est lui qui la réveille.
? infere 9 : Quel est le métier de la voisine ? > boulangère | fermière | chanteuse | jardinière # Que vend-elle à ses clients ? # Ses clients ont du pain chaud dès sept heures. Elle est boulangère.
? idee 10,11,6 : Pourquoi écrit-elle, finalement ? > pour remercier | pour se plaindre | pour s'excuser | pour inviter # Que donne-t-elle avec sa lettre ? # Elle offre des graines et veut que le coq continue. Elle est contente de lui !

docteur CE2-P2 dialogue Chez le docteur
– Bonjour, docteur, j'ai très mal à la gorge.
– Entrez, et baissez la tête pour passer la porte.
– Aïe ! Trop tard.
– Ouvrez la bouche, je monte sur mon échelle.
– Aaaah…
– Oh, c'est tout rouge, vous avez pris froid !
– Pourtant, je porte toujours une écharpe.
– Une seule ? Pour vous, il en faudrait [huit] !
– Et pour manger, docteur ?
– Pas de feuilles piquantes pendant une semaine.
Buvez plutôt de la tisane bien chaude.
– Merci ! Où est la sortie ?
– Par ici, et cette fois, baissez…
– Aïe !
? info 1 : Où le malade a-t-il mal, en arrivant ? > à la gorge | à la tête | au ventre | à la patte # C'est la première chose qu'il dit. # En arrivant, il a mal à la gorge. La tête, c'est après, à cause de la porte !
? reprise 8,7 : « Il en faudrait huit » : huit quoi ? > huit écharpes | huit docteurs | huit échelles | huit tisanes # De quoi parle-t-on juste avant ? # Huit écharpes ! Le petit mot « en » évite de répéter « écharpes ».
? infere 8,4,2 : Quel animal est sûrement malade ? > une girafe | un éléphant | un cheval | un ours # Il faut une échelle pour voir sa gorge. # Une échelle, huit écharpes, une porte trop basse : ce cou est très long. C'est une girafe !
? infere 14,13 : Pourquoi crie-t-il « Aïe ! » à la fin ? > il s'est encore cogné | sa gorge lui fait mal | la tisane est trop chaude | le docteur l'a piqué # Le docteur n'a pas eu le temps de finir sa phrase. # Le docteur voulait dire « baissez la tête ». Trop tard : la porte était trop basse !

balade CE2-P3 affiche Balade sous les étoiles
^Samedi 14 février, à 18 heures
^Départ devant le moulin
Viens écouter la chouette et regarder la lune !
La balade dure deux heures, et on marche sans bruit.
=À apporter
-des bottes et un bonnet
-une lampe de poche
-un goûter pour la pause
=Bon à savoir
La balade est gratuite pour les enfants.
Les adultes paient deux euros.
Les chiens restent à la maison : ils font fuir les animaux.
S'il pleut, la sortie est {remise} au samedi suivant.
Préviens la mairie avant jeudi si tu viens.
? infere 4,1 : À quelle heure la balade finit-elle ? > à vingt heures | à dix-huit heures | à vingt-deux heures | à minuit # Cherche l'heure du départ, puis la durée. # On part à dix-huit heures, et la balade dure deux heures. Elle finit donc à vingt heures.
? info 10,11 : Combien paie un enfant ? > rien du tout | un euro | deux euros | quatre euros # Le prix n'est pas le même pour tous. # C'est gratuit pour les enfants. Seuls les adultes paient deux euros.
? mot 13 : Que veut dire « remise », ici ? > changée de jour | supprimée | rendue | bien rangée # Que se passe-t-il le samedi d'après ? # « Remise au samedi suivant » : la balade aura lieu une semaine plus tard.
? preuve 14 : Tu veux venir. Touche la phrase qui dit qui prévenir. # Il faut le faire avant jeudi. # « Préviens la mairie » : voilà à qui il faut le dire.

dortoir CE2-P3 recit Compter les moutons
C'est ma première nuit loin de la maison.
Le dortoir sent le bois et la cire.
Au mur, une ombre ressemble à un loup.
J'ai la gorge serrée, mais je ne dis rien.
Dans le lit d'à côté, ma voisine renifle.
Ses yeux brillent dans le noir.
Alors, je sors le gâteau de Mamie, caché sous mon oreiller.
Je [lui] en tends un gros morceau.
« Merci, chuchote-t-elle, la bouche pleine.
On compte les moutons ensemble ? »
Un mouton, deux moutons, trois moutons…
+Le lendemain, elle me demande jusqu'à combien j'ai compté.
« Vingt-sept, je crois.
Après, il faisait jour ! »
? info 7 : Qu'y a-t-il sous l'oreiller ? > un gâteau | une lampe | un doudou | un livre # Cherche le mot « oreiller ». # C'est le gâteau de Mamie. Il était caché sous l'oreiller.
? reprise 8,9,5 : Qui est « lui » ? > la voisine | Mamie | le loup | un mouton # Qui dit merci, juste après ? # « Lui », c'est la voisine : on lui tend le gâteau, et elle dit merci.
? infere 6,5 : Pourquoi les yeux de la voisine brillent-ils ? > elle a pleuré | elle a trop mangé | elle s'amuse bien | elle tient une lampe # Quel bruit fait-elle ? # Elle renifle et ses yeux brillent : elle a pleuré. Elle aussi est loin de sa maison.
? infere 3,4 : Au début, que ressent l'enfant qui raconte ? > un peu de peur | un mal de gorge | de la colère | une grande faim # Que voit-il sur le mur ? # Une ombre ressemble à un loup, et sa gorge se serre. Il a peur, mais il ne le dit pas.

cantine CE2-P4 article Du nouveau à la cantine
Depuis la rentrée, la cantine a une nouvelle cheffe.
Avant, elle cuisinait sur un grand bateau.
« En mer, les assiettes glissaient, raconte-t-elle.
Ici, ce sont les enfants ! »
+Avec elle, tout a changé.
La purée devient une île, et les petits pois, des tortues.
Chaque jeudi, les élèves de CE2 l'aident à éplucher les légumes.
Maintenant, on jette deux fois moins de nourriture.
+« Goûtez avant de dire non », répète la cheffe.
Nous avons donc goûté les épinards.
Presque tout le monde en a redemandé !
Notre maître, lui, a donné [les siens] au chat de l'école.
>Les reporters du CE2
? info 2 : Où cuisinait-elle avant ? > sur un bateau | dans un restaurant | dans un château | chez le maître # Cherche le mot « avant ». # Elle cuisinait sur un grand bateau. Les assiettes y glissaient !
? preuve 8 : Touche la phrase qui montre qu'on gaspille moins. # Gaspiller, c'est jeter ce qui est encore bon. # On jette deux fois moins de nourriture : on gaspille donc moins.
? reprise 12,10 : Que remplace « les siens » ? > ses épinards | ses élèves | ses petits pois | ses cahiers # Qu'est-ce que toute la classe vient de goûter ? # « Les siens », ce sont ses épinards. Toute la classe en avait dans son assiette.
? infere 12,11 : Qui n'a sûrement pas aimé les épinards ? > le maître | la cheffe | les petits | toute la classe # Qui a donné sa part à quelqu'un d'autre ? # La classe en redemande, mais le maître donne les siens au chat. C'est lui qui n'aime pas ça !

bouteille CE2-P4 recit Message dans une bouteille
Lundi, j'ai lancé une bouteille dans la mare.
Dedans, j'avais mis un message : « Qui es-tu ? »
Je rêvais d'une réponse venue d'Afrique ou d'Amérique.
Mardi, rien.
+Mercredi, la bouteille flottait de nouveau près de la berge.
À l'intérieur, l'écriture avait changé !
« J'ai huit ans, un seau et une épuisette.
Je t'ai vue lundi.
Regarde en face ! »
J'ai levé la tête.
De l'autre côté de l'eau, quelqu'un agitait une épuisette.
+Depuis, nous n'envoyons plus de bouteilles.
Nous avons trouvé plus rapide : nous crions !
? info 1 : Où la bouteille a-t-elle été lancée ? > dans la mare | dans la mer | dans la rivière | dans un puits # C'est la toute première phrase. # C'est la mare, pas la mer. L'Amérique était bien loin !
? infere 11,7,9 : Qui a répondu au message ? > un enfant, en face | un marin d'Amérique | le gardien du phare | un poisson savant # Qui a une épuisette ? # Il a huit ans et une épuisette : c'est l'enfant d'en face. La bouteille n'a traversé que la mare !
? infere 13 : Pourquoi n'envoient-ils plus de bouteilles ? > crier va plus vite | elles coulent toutes | ils se sont fâchés | la mare est à sec # Comment se parlent-ils maintenant ? # Ils habitent juste en face l'un de l'autre. En criant, ils se répondent tout de suite.
? ordre 1,5,11 : Remets l'histoire dans l'ordre. > La bouteille part | La bouteille revient | Quelqu'un agite une épuisette # Voilà ce qui arrive en premier. # Elle part lundi et revient mercredi. Ensuite, la fillette lève la tête et voit l'épuisette.

chenilles CE2-P5 carnet Sous les orties
=2 mai
Sous une feuille d'ortie, je découvre un tas de petits œufs.
=20 mai
Les œufs sont vides !
Des dizaines de bêtes noires dévorent les feuilles.
Elles ont des épines sur le dos.
=17 juin
Elles ont beaucoup grossi.
L'une d'elles s'est accrochée sous une tige, la tête en bas.
=19 juin
Elle ne bouge plus.
Sa peau est devenue dure, comme une petite boîte.
=3 juillet
[La boîte] s'est ouverte !
Quelqu'un en est sorti, tout mouillé, et se sèche au soleil.
Sur ses ailes rouges, quatre gros yeux me regardent.
+Une heure après, il n'y avait plus personne.
? info 6,5 : Qu'ont les bêtes noires sur le dos ? > des épines | des poils | des ailes | des points rouges # Cherche le mot « dos ». # Elles ont des épines sur le dos. C'est écrit le vingt mai.
? reprise 14,12 : Qu'est-ce que « la boîte », en vrai ? > une peau devenue dure | une feuille enroulée | une coquille d'œuf | une boîte à trésors # Qu'est-ce qui ressemble à une boîte ? # C'est la peau de la bête : elle est devenue dure comme une boîte.
? infere 16,17,15 : Quel animal est sorti de la boîte ? > un papillon | une libellule | une abeille | une sauterelle # Les yeux sont dessinés sur ses ailes. # De grandes ailes rouges, avec des yeux dessinés : c'est un papillon ! Les bêtes noires étaient des chenilles.
? ordre 5,11,14 : Remets le carnet dans l'ordre. > Des bêtes mangent les feuilles | Une bête ne bouge plus | La boîte s'ouvre # Voilà ce qui arrive en premier. # Les bêtes mangent, puis l'une d'elles ne bouge plus. Deux semaines plus tard, la boîte s'ouvre.
`;
