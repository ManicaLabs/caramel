/* ============ COMPRÉHENSION ORALE — axe 'fr.comp_oral' · jeu « Radio Ferme » (CDC v2 §6, jeu 8) ============
   L'enfant écoute un petit texte lu par une voix, puis répond à 4 questions. Module pur.
   SOURCES (lues le 23/12/2026) : programmes de français du cycle 2 (BO n°41 du 31/10/2024, annexe 3) et du cycle 3 (BO n°16
   du 17/04/2025, annexe 1), « Écouter pour comprendre » : seule l'année est donnée (src 'annee'). Guide Repères CM2 2026,
   exercice 23 : texte lu DEUX fois, une réponse à choisir parmi 4. Tous les textes sont originaux, écrits pour ce jeu.

   gen(A, rng, { text, avoid, kind, locked }) → item, déterministe, pour tout A ∈ [0 ; 5,6] (core/levels.js) :
     sans text : un texte proche de A, pas encore entendu (d'après avoid), et sa première question ;
     avec text (id du texte en cours) : sa question suivante, sinon un nouveau texte. Le jeu relit data.text à chaque item :
     un id qui change = un nouveau texte à faire écouter.
   Clé : 'fr.comp_oral:<texte>:<numéro de la question>'.
   data = { text: id, title, sentences: ['…', …], clue: n } : clue = indice (dès 0) de la phrase à faire réécouter ; pour une
   inférence, la phrase qui aide le plus. prompt = la question (90 caractères au plus) ; 3 choix au CP, 4 ensuite.
   L'ÉCRAN DOIT : lire les phrases (jamais les afficher avant la réponse), lire aussi la question et les choix aux petits.
   Longueurs : CP 30 à 45 mots, CE1 45 à 65, CE2 65 à 90, CM1 90 à 120, CM2 110 à 150 (vérifié par les tests).
   À FAIRE RELIRE PAR UN ADULTE : chaque texte et ses questions (une seule réponse défendable). */

import { frTypo, clamp, capFirst } from '../../core/util.js';
import { A_MAX } from '../../core/levels.js';
import { atLevel } from '../calendar.js';

export const axis = 'fr.comp_oral';

/* ================= CALENDRIER DES NOTIONS ================= */
const N = (at, fam, note) => ({ at, fam: 'fr.comp_oral:' + fam, src: 'annee', note });
export const NOTIONS = Object.freeze({
  'fr.comp_oral:explicite': N('CP-P1', 'ecouter', 'CP : comprendre un message entendu, mémoriser des informations'),
  'fr.comp_oral:pourquoi':  N('CP-P1', 'ecouter', 'CP : relier deux informations données par le texte'),
  'fr.comp_oral:consigne':  N('CP-P1', 'consignes', 'CP : consigne, recette, notice, règle du jeu'),
  'fr.comp_oral:ordre':     N('CE1-P1', 'ordre', 'CE1 : ordonner les informations importantes'),
  'fr.comp_oral:inference': N('CE2-P1', 'deviner', 'CE2 : relier plusieurs informations ; CM : ce qui n’est pas dit')
});
/* child complète « Tu n’as pas encore appris … en classe ? » */
export const FAMILIES = Object.freeze({
  'fr.comp_oral:ecouter':   { child: 'à répondre à des questions sur un texte entendu', adult: 'Retrouver une information entendue', icon: '👂' },
  'fr.comp_oral:consignes': { child: 'à suivre une consigne entendue', adult: 'Consignes, recettes, règles de jeu', icon: '📋' },
  'fr.comp_oral:ordre':     { child: 'à remettre une histoire dans l’ordre', adult: 'Ordre des événements', icon: '🔢' },
  'fr.comp_oral:deviner':   { child: 'à deviner ce qu’un texte ne dit pas', adult: 'Inférences (ce qui se devine)', icon: '🔎' }
});
export const CALENDAR = Object.freeze({ notions: NOTIONS, families: FAMILIES });
/* type de question → notion */
const NOTION_OF = { qui: 'explicite', ou: 'explicite', quand: 'explicite', quoi: 'explicite', pourquoi: 'pourquoi', ordre: 'ordre', consigne: 'consigne', inference: 'inference' };
export const KINDS = Object.freeze(Object.keys(NOTION_OF));

/* ================= TEXTES =================
   Un texte par paragraphe : « id palier Titre », une phrase par ligne, puis ses questions dans l'ordre du texte :
   ? type numéro-de-phrase : question > bonne réponse | mauvaises # indice (quoi réécouter) [# explication]
   Sans explication écrite, elle est fabriquée : la réponse, puis la phrase du texte. ' devient ’. */
const TEXTES = `
bain CP-P1 Le grand bain
Biscuit le chien rentre du jardin.
Il a de la boue partout.
La fermière remplit la grande bassine.
Elle le frotte avec une éponge jaune.
Biscuit se secoue très fort.
Maintenant, c'est la fermière qui est mouillée !
? qui 1 : Qui rentre du jardin ? > un chien | un chat | un canard # Réécoute la toute première phrase.
? pourquoi 2 : Pourquoi faut-il laver Biscuit ? > il a de la boue partout | il a de la peinture partout | il sent le poisson # Réécoute ce que Biscuit a sur lui. # Il a de la boue partout. Le chien s'est sali au jardin.
? ou 3 : Où la fermière lave-t-elle Biscuit ? > dans une bassine | dans la rivière | dans la baignoire # Réécoute ce que la fermière remplit.
? quoi 4 : Avec quoi la fermière frotte-t-elle Biscuit ? > une éponge | une brosse | un chiffon # Réécoute comment la fermière le frotte.

oeuf CP-P1 Où est l'œuf ?
Ce matin, le nid de Praline est vide.
Où est l'œuf de la poule ?
Le fermier cherche d'abord dans la grange.
Puis il regarde sous la brouette.
Enfin, il soulève son vieux chapeau.
L'œuf est là, bien au chaud !
? quand 1 : Quand le nid est-il vide ? > ce matin | ce soir | à midi # Réécoute la première phrase.
? qui 3 : Qui cherche l'œuf ? > le fermier | la fermière | le facteur # Réécoute qui se met à chercher.
? ou 3 : Où cherche-t-il en premier ? > dans la grange | sous la brouette | dans la cuisine # Réécoute la phrase qui contient « d'abord ».
? ou 5 : Où était caché l'œuf ? > sous un chapeau | dans la paille | sous la brouette # Réécoute la fin de l'histoire.

piscine CP-P1 Le message du maître
Demain, nous allons à la piscine.
Prenez un maillot et une serviette.
Mettez aussi un bonnet dans le sac.
Le car part à neuf heures.
Après le bain, nous mangerons une pomme.
N'oubliez pas vos lunettes !
? ou 1 : Où va la classe ? > à la piscine | à la plage | au stade # Réécoute le début du message.
? quand 1 : Quand la classe y va-t-elle ? > demain | aujourd'hui | samedi # Réécoute le tout premier mot.
? consigne 3 : Que faut-il mettre aussi dans le sac ? > un bonnet | un ballon | un peigne # Réécoute ce qui va avec le maillot et la serviette.
? quoi 5 : Que mangera la classe ? > une pomme | une crêpe | un gâteau # Réécoute ce qui se passe après le bain.

soupe CP-P1 La soupe du jour
Pour faire cette soupe, lave trois carottes.
Coupe aussi un gros poireau.
Verse de l'eau dans la casserole.
Un adulte allume le feu.
Quand c'est cuit, l'adulte mixe tout.
Ajoute enfin un peu de crème.
? quoi 1 : Combien de carottes faut-il laver ? > trois | deux | dix # Réécoute le début de la recette.
? consigne 2 : Quel légume faut-il couper ? > un poireau | un navet | un chou # Réécoute la deuxième phrase.
? consigne 3 : Que faut-il verser dans la casserole ? > de l'eau | du lait | de l'huile # Réécoute ce qui vient juste avant le feu.
? consigne 6 : Que faut-il ajouter à la fin ? > de la crème | du sel | du fromage # Réécoute la dernière phrase.

herisson CP-P1 Un voisin qui pique
Un hérisson habite au fond du ranch.
Chaque nuit, il passe sous la barrière.
Il va manger des limaces au potager.
Le jour, il dort sous des bûches.
Ne le touche pas, il pique !
On lui laisse un bol d'eau.
? ou 1 : Où habite le hérisson ? > au fond du ranch | dans la forêt | près de l'école # Réécoute la première phrase.
? quoi 3 : Que mange-t-il au potager ? > des limaces | des salades | des fraises # Réécoute ce qu'il fait la nuit.
? ou 4 : Où dort-il pendant la journée ? > sous des bûches | sous des feuilles | dans un trou # Réécoute la phrase qui commence par « le jour ».
? quoi 6 : Que laisse-t-on au hérisson ? > un bol d'eau | un bol de lait | une pomme # Réécoute la toute dernière phrase.

carton CP-P1 Le voyage de Filou
Il pleut, Filou ne peut pas sortir.
Le chaton tourne dans la cuisine.
Il voit un grand carton vide.
Hop ! Il saute dedans.
Le carton devient un bateau.
Filou s'endort dans son bateau.
? pourquoi 1 : Pourquoi Filou ne sort-il pas ? > il pleut | il fait nuit | il est malade # Réécoute le début de l'histoire.
? ou 2 : Dans quelle pièce est Filou ? > la cuisine | la chambre | le salon # Réécoute où tourne le chaton.
? quoi 3 : Que trouve Filou ? > un carton | un panier | un tapis # Réécoute ce qu'il voit.
? quoi 5 : Que devient le carton ? > un bateau | une voiture | une maison # Réécoute la fin de l'histoire.

paquet CP-P1 Le paquet
La factrice arrive à vélo.
Elle apporte un paquet pour l'écurie.
Dedans, il y a une couverture verte.
Elle est pour Cannelle, la vieille jument.
Cannelle a froid depuis l'automne.
Ce soir, elle dormira bien au chaud.
? quoi 1 : Comment arrive la factrice ? > à vélo | à pied | en voiture # Réécoute la première phrase.
? quoi 3 : Qu'y a-t-il dans le paquet ? > une couverture | une selle | une brosse # Réécoute la phrase qui commence par « dedans ».
? qui 4 : Pour qui est le paquet ? > une jument | un poney | un chien # Réécoute qui est Cannelle.
? pourquoi 5 : Pourquoi Cannelle a-t-elle besoin d'une couverture ? > elle a froid | elle a faim | elle s'ennuie # Réécoute ce qui ne va pas depuis l'automne.

recreation CP-P1 Un jeu pour la récréation
Un joueur est le renard.
Les autres sont les poules.
Le renard compte jusqu'à dix.
Les poules courent vers le banc.
Le renard attrape une poule.
Elle devient le renard à son tour !
? qui 2 : Qui sont les autres joueurs ? > les poules | les lapins | les chiens # Réécoute le début de la règle.
? consigne 3 : Jusqu'à combien compte le renard ? > dix | trois | vingt # Réécoute ce que fait d'abord le renard.
? ou 4 : Vers quoi courent les poules ? > le banc | le mur | un arbre # Réécoute où vont les poules.
? consigne 6 : Que devient la poule attrapée ? > le renard | un arbre | une statue # Réécoute la dernière phrase.

annonce CP-P1 L'annonce du marché
Votre attention, s'il vous plaît !
Un petit chien blanc s'est perdu.
Il porte un collier rouge.
Il attend près de la fontaine.
Un marchand lui donne à boire.
Son maître peut venir le chercher.
? qui 2 : Qui s'est perdu ? > un chien | un chat | un poney # Réécoute le début de l'annonce.
? quoi 3 : De quelle couleur est son collier ? > rouge | bleu | blanc # Réécoute ce qu'il porte.
? ou 4 : Où attend le petit animal ? > près de la fontaine | devant l'école | sous un banc # Réécoute où il attend.
? qui 5 : Qui lui donne à boire ? > un marchand | un policier | son maître # Réécoute ce qui se passe pendant qu'il attend.

anniversaire CP-P1 Une belle fête
C'est l'anniversaire de Pistache, la tortue.
Elle a cinquante ans !
Le lapin apporte des fraises.
Le canard joue de la trompette.
La vache prépare un gâteau à la salade.
Pistache souffle ses bougies, tout doucement.
? qui 1 : Qui fête son anniversaire ? > la tortue | le lapin | la vache # Réécoute qui est Pistache.
? quoi 3 : Qu'apporte le lapin ? > des fraises | des carottes | des fleurs # Réécoute ce que fait le lapin.
? qui 4 : Qui joue de la trompette ? > le canard | le coq | la vache # Réécoute le moment de la musique.
? quoi 5 : À quoi est le gâteau ? > à la salade | au chocolat | à la fraise # Réécoute ce que prépare la vache.

course CP-P3 La course
Le poney Galopin fait une course.
Au départ, il est le premier.
Il voit alors une belle fleur jaune.
Il s'arrête pour sentir cette fleur.
Tous les autres le dépassent !
Galopin arrive dernier, mais très content.
? quoi 2 : Au départ, à quelle place est Galopin ? > premier | deuxième | dernier # Réécoute le début de la course.
? pourquoi 4 : Pourquoi Galopin s'arrête-t-il ? > pour sentir une fleur | pour boire | pour se reposer # Réécoute ce qu'il voit en chemin.
? qui 5 : Qui dépasse Galopin ? > tous les autres | un seul poney | un lapin # Réécoute ce qui arrive pendant qu'il s'arrête.
? quoi 6 : Comment est Galopin à la fin ? > content | en colère | fatigué # Réécoute la dernière phrase.

fauteuil CP-P3 Dans le grand fauteuil
Bonjour, je suis la dentiste.
Assieds-toi dans ce grand fauteuil bleu.
Ouvre la bouche, je compte tes dents.
Il y en a vingt, bravo !
Matin et soir, brosse-les pendant deux minutes.
Voilà, tu peux choisir un autocollant.
? qui 1 : Qui parle ? > la dentiste | la maîtresse | la coiffeuse # Réécoute les premiers mots.
? quoi 4 : Combien de dents compte-t-elle ? > vingt | dix | douze # Réécoute ce qu'elle dit après avoir compté.
? consigne 5 : Combien de temps faut-il se brosser les dents ? > deux minutes | une minute | cinq minutes # Réécoute ce qu'il faut faire matin et soir.
? quoi 6 : Que peut-on choisir à la fin ? > un autocollant | un bonbon | un crayon # Réécoute la dernière phrase.

reveil CE1-P1 Debout, Pompon !
Il est sept heures à la ferme.
Le coq chante, mais Pompon dort encore.
La fermière ouvre d'abord le poulailler.
Ensuite, elle donne du foin aux vaches.
Enfin, elle arrive devant la niche.
Elle secoue le bol de croquettes.
Pompon ouvre un œil, puis deux.
En trois bonds, le chien est debout !
? quand 1 : À quelle heure commence l'histoire ? > à sept heures | à six heures | à midi | à neuf heures # Réécoute la première phrase.
? ordre 3 : Que fait la fermière en premier ? > elle ouvre le poulailler | elle nourrit les vaches | elle va devant la niche | elle ramasse les œufs # Réécoute la phrase qui contient « d'abord ».
? quoi 6 : Que secoue la fermière ? > un bol de croquettes | une cloche | un sac de grains | un tapis # Réécoute ce qu'elle fait devant la niche.
? qui 8 : Qui est Pompon ? > un chien | un coq | un chat | un veau # Réécoute la dernière phrase.

crepes CE1-P1 La pâte à crêpes
Casse trois œufs dans un saladier.
Ajoute la farine, puis le lait.
Mélange bien avec un fouet.
Laisse reposer la pâte pendant une heure.
Pendant ce temps, mets la table.
Un adulte fait cuire les crêpes.
Toi, tu les garnis de confiture.
Garde la dernière pour ton voisin !
? consigne 1 : Combien d'œufs faut-il casser ? > trois | deux | quatre | six # Réécoute le début de la recette.
? ordre 2 : Que faut-il ajouter juste après la farine ? > le lait | le sucre | le beurre | l'eau # Réécoute la phrase où l'on parle de farine.
? consigne 5 : Que fais-tu pendant que la pâte repose ? > tu mets la table | tu laves la vaisselle | tu fais cuire les crêpes | tu ouvres la confiture # Réécoute la phrase qui commence par « pendant ce temps ».
? qui 8 : Pour qui est la dernière crêpe ? > ton voisin | ta maîtresse | ton chien | ta grand-mère # Réécoute la toute fin de la recette.

pie CE1-P2 Des objets disparaissent
Depuis lundi, des objets disparaissent au ranch.
La vétérinaire ne trouve plus sa clé.
Le fermier a perdu une cuillère.
Le chat Filou regarde en haut du chêne.
Il miaule pour appeler tout le monde.
Dans le nid de la pie, ça brille !
Le fermier grimpe avec une échelle.
Il laisse un bouton doré à la pie.
? quand 1 : Depuis quand des objets disparaissent-ils ? > depuis lundi | depuis hier | depuis samedi | depuis un mois # Réécoute la première phrase.
? quoi 2 : Qu'a perdu la vétérinaire ? > une clé | une cuillère | un bouton | une montre # Réécoute ce qui manque à la vétérinaire.
? ou 6 : Où sont les objets disparus ? > dans un nid | dans la grange | sous une échelle | au fond du puits # Réécoute l'endroit où ça brille.
? quoi 8 : Que laisse le fermier à la pie ? > un bouton doré | une cuillère | des graines | une clé # Réécoute la dernière phrase.

fete CE1-P2 Un message pour les familles
Chères familles, la fête aura lieu samedi.
Elle commence à dix heures, dans la cour.
Les élèves chanteront d'abord trois chansons.
Ensuite, il y aura la pêche aux canards.
Chaque famille apporte un plat salé.
Les boissons sont offertes par l'école.
S'il pleut, nous irons dans le gymnase.
Venez nombreux, et avec un chapeau !
? quand 1 : Quel jour est la fête ? > samedi | vendredi | dimanche | mercredi # Réécoute le début du message.
? ordre 3 : Que se passe-t-il au début de la fête ? > les élèves chantent | on pêche des canards | on mange ensemble | on danse dans la cour # Réécoute la phrase qui contient « d'abord ».
? consigne 5 : Que doit apporter chaque famille ? > un plat salé | un gâteau | des boissons | un jeu # Réécoute ce qu'on demande aux familles.
? ou 7 : Où ira-t-on s'il pleut ? > dans le gymnase | dans une classe | à la cantine | dans le couloir # Réécoute la phrase qui parle de la pluie.

loutre CE1-P3 Une drôle de nageuse
Une loutre vit près du vieux moulin.
On l'appelle Noisette, car elle est brune.
Le matin, elle se cache sous des racines.
Elle pêche quand le soleil se couche.
Sous l'eau, elle ferme son nez.
Après la pêche, elle joue avec un caillou.
Elle le lance et le rattrape !
? ou 1 : Où vit la loutre ? > près d'un moulin | près d'un pont | dans un étang | au bord de la mer # Réécoute la première phrase.
? pourquoi 2 : Pourquoi l'appelle-t-on Noisette ? > elle est brune | elle est petite | elle mange des noisettes | elle vit sous un noisetier # Réécoute le mot « car » et ce qui le suit.
? quand 4 : Quand va-t-elle pêcher ? > au coucher du soleil | le matin | à midi | au milieu de la nuit # Réécoute la phrase qui parle de pêche pour la première fois.
? quoi 6 : Avec quoi joue-t-elle ? > un caillou | une plume | un poisson | un bout de bois # Réécoute ce qu'elle fait après la pêche.

miroir CE1-P3 Le jeu du miroir
Ce jeu se joue à deux.
Mettez-vous debout, face à face.
Le plus jeune commence.
Il bouge les bras très lentement.
L'autre copie ses gestes, comme un miroir.
Au bout d'une minute, on change de rôle.
Celui qui rit perd un point.
À trois points perdus, la partie est finie.
? qui 3 : Qui commence ? > le plus jeune | le plus grand | le plus âgé | le plus rapide # Réécoute la troisième phrase.
? consigne 4 : Comment faut-il bouger les bras ? > très lentement | très vite | en sautant | sans regarder l'autre # Réécoute ce que fait celui qui commence.
? quand 6 : Quand change-t-on de rôle ? > après une minute | après trois points | quand on rit | après dix gestes # Réécoute la phrase qui parle de rôle.
? consigne 7 : Quand perd-on un point ? > quand on rit | quand on parle | quand on tombe | quand on ferme les yeux # Réécoute ce qu'il ne faut pas faire.

neige CE1-P4 La surprise de Galopin
Galopin le poney voit tomber la neige.
C'est la première fois de sa vie.
Il croit que ce sont des plumes.
Il cherche les oiseaux dans le ciel.
Cannelle, la jument, rit doucement.
Elle pose son nez dans la neige.
« Goûte, c'est de l'eau très froide ! »
Galopin éternue, puis il galope partout.
? quoi 3 : Que croit voir Galopin ? > des plumes | des fleurs | du coton | des papillons # Réécoute ce qu'il croit au début.
? ou 4 : Où cherche-t-il les oiseaux ? > dans le ciel | dans un arbre | sur le toit | derrière la grange # Réécoute où il regarde.
? qui 5 : Qui rit doucement ? > une jument | un oiseau | la fermière | un chien # Réécoute qui est Cannelle.
? ordre 8 : Que fait Galopin après avoir éternué ? > il galope | il goûte la neige | il se couche | il rentre à l'écurie # Réécoute la dernière phrase.

bibliotheque CE1-P5 Un message au téléphone
Bonjour, ici le bibliothécaire du village.
Votre livre sur les volcans est arrivé.
Vous pouvez venir le chercher jeudi.
La bibliothèque ferme à six heures.
Attention, la grande porte est en travaux.
Passez par le petit jardin.
Pensez à rapporter les deux bandes dessinées.
À bientôt, et bonne lecture !
? qui 1 : Qui parle dans ce message ? > le bibliothécaire | le facteur | le maître | le libraire # Réécoute les premiers mots.
? quoi 2 : De quoi parle le livre arrivé ? > des volcans | des dinosaures | des planètes | des chevaux # Réécoute la deuxième phrase.
? pourquoi 5 : Pourquoi faut-il passer par le jardin ? > la porte est en travaux | c'est plus court | la clé est perdue | le jardin est joli # Réécoute ce qui vient après « attention ».
? consigne 7 : Que faut-il rapporter ? > deux bandes dessinées | un livre sur les volcans | une carte | un dictionnaire # Réécoute la fin du message.

citrouille CE2-P1 Le concours du village
Chaque automne, le village organise un concours de citrouilles.
Cette année, le maraîcher a préparé la sienne en secret.
Il l'a arrosée chaque soir avec de l'eau de pluie.
Le matin du concours, il tire sa remorque vers la place.
Mais la citrouille est si lourde qu'une roue se casse !
La boulangère et le postier arrivent aussitôt pour pousser.
La citrouille gagne le deuxième prix.
Le soir, le maraîcher prépare une énorme soupe.
Il en porte un bol à chaque habitant de la rue.
? quand 3 : Quand arrose-t-il sa citrouille ? > chaque soir | chaque matin | une fois par semaine | quand il pleut # Réécoute comment il prépare sa citrouille.
? pourquoi 5 : Pourquoi la roue se casse-t-elle ? > la citrouille est trop lourde | la route est mauvaise | la remorque est vieille | il roule trop vite # Réécoute ce qui arrive en chemin.
? qui 6 : Qui aide le maraîcher à pousser ? > la boulangère et le postier | la maire et le postier | deux voisines | personne # Réécoute qui arrive aussitôt.
? inference 9 : Quel est le caractère du maraîcher ? > il est généreux | il est timide | il est jaloux | il est paresseux # Réécoute ce qu'il fait le soir. # Il est généreux. Il porte de la soupe à toute la rue, alors que rien ne l'y oblige.

castors CE2-P1 Une maison sur le lac
Au bord du lac, un tas de branches dépasse de l'eau.
C'est la hutte d'une famille de castors.
Sa porte se trouve sous l'eau, il faut plonger pour entrer.
À l'intérieur, une petite chambre reste toujours sèche.
L'été, les castors mangent des feuilles et des herbes.
L'hiver, ils rongent l'écorce des branches mises en réserve.
Quand un danger approche, l'un d'eux frappe l'eau avec sa queue.
À ce bruit, toute la famille disparaît sous la surface.
? ou 3 : Où est la porte de la hutte ? > sous l'eau | tout en haut | sous un arbre | au bord du chemin # Réécoute comment on entre dans la hutte.
? quoi 6 : Que mangent les castors en hiver ? > de l'écorce | des feuilles | des herbes | des poissons # Réécoute la phrase qui commence par « l'hiver ».
? quoi 7 : Comment un castor prévient-il sa famille ? > il frappe l'eau | il crie très fort | il tape sur une branche | il court vers la hutte # Réécoute ce qu'il fait avec sa queue.
? inference 7 : Pourquoi toute la famille plonge-t-elle ? > pour se mettre à l'abri | pour chercher à manger | pour jouer | pour réparer la hutte # Réécoute ce qui se passe juste avant. # Un danger approche, et le bruit prévient la famille. Elle plonge pour se mettre à l'abri.

foret CE2-P2 Avant d'entrer dans la forêt
Bonjour à tous, je suis la garde de cette forêt.
Nous allons suivre le sentier marqué par des points jaunes.
Marchez derrière moi, et parlez à voix basse.
Les biches ont eu leurs petits la semaine dernière.
Si vous voyez un faon couché, ne le touchez pas.
Sa mère n'est jamais loin, elle revient le nourrir.
Vous pouvez ramasser des feuilles, mais ne cassez aucune branche.
À midi, nous mangerons au bord de l'étang.
? quoi 2 : De quelle couleur sont les points du sentier ? > jaunes | rouges | verts | bleus # Réécoute quel sentier il faut suivre.
? quand 4 : Quand les petits des biches sont-ils nés ? > la semaine dernière | hier | au début de l'hiver | ce matin # Réécoute la phrase qui parle des biches.
? consigne 7 : Que peut-on ramasser ? > des feuilles | des branches | des champignons | des fleurs # Réécoute ce qui est permis.
? inference 4 : Pourquoi faut-il parler à voix basse ? > pour ne pas effrayer les biches | pour écouter le vent | parce que la garde est malade | parce que des campeurs dorment # Réécoute ce qui est arrivé la semaine dernière. # C'est pour ne pas effrayer les biches. Elles viennent d'avoir leurs petits, et le bruit les ferait fuir.

phare CE2-P2 Une lettre de loin
Cher cousin, je t'écris depuis le phare de la pointe.
Ici, je n'ai ni voiture, ni voisin.
Le vent souffle si fort que je dors avec un bonnet.
Hier, un phoque s'est reposé sur les rochers.
Je l'ai appelé Nougat, car il est blanc et beige.
Un bateau m'apporte du pain frais le mardi.
Les autres jours, je mange des biscuits avec ma soupe.
Quand tu viendras cet été, apporte-moi un gros fromage !
? ou 1 : D'où vient cette lettre ? > d'un phare | d'un bateau | d'une montagne | d'un hôtel # Réécoute le début de la lettre.
? pourquoi 5 : Pourquoi le phoque s'appelle-t-il Nougat ? > à cause de ses couleurs | parce qu'il est gourmand | parce qu'il est tout mou | parce qu'il est petit # Réécoute le mot « car » et ce qui le suit.
? quand 6 : Quand le bateau apporte-t-il du pain ? > le mardi | le samedi | tous les jours | en été # Réécoute la phrase qui parle du bateau.
? inference 2 : Comment vit la personne qui écrit ? > elle vit seule | elle vit avec son cousin | elle vit dans un village | elle vit en famille # Réécoute ce qu'il n'y a pas autour d'elle. # Elle vit seule. Elle n'a aucun voisin, et son cousin ne viendra que cet été.

tarte CE2-P3 Qui a mangé la tarte ?
Le cuisinier a posé sa tarte à la myrtille sur la fenêtre.
Quand il revient, il ne reste que des miettes.
Praline la poule a de la farine sur le bec.
« Ce n'est pas moi, dit-elle, j'ai mangé du pain. »
Biscuit le chien dort à l'ombre du tilleul.
Biscuit a des taches violettes sur les moustaches.
Le cuisinier le regarde, puis il sourit.
Demain, il posera sa tarte beaucoup plus haut.
? ou 1 : Où le cuisinier a-t-il posé sa tarte ? > sur la fenêtre | sur la table | dans le four | sur un banc # Réécoute la première phrase.
? quoi 3 : Qu'a Praline sur le bec ? > de la farine | de la confiture | du beurre | des miettes # Réécoute ce que l'on voit sur la poule.
? ou 5 : Où dort Biscuit ? > sous un arbre | dans sa niche | dans la cuisine | sous la fenêtre # Réécoute où est le chien.
? inference 6 : Qui a mangé la tarte ? > le chien | la poule | le cuisinier | un renard # Réécoute les taches et leur couleur. # C'est le chien. La myrtille tache en violet, et il a les moustaches violettes !

moulin CE2-P4 Le petit moulin de papier
Pour ce moulin à vent, prends une feuille carrée.
Plie-la deux fois, d'un coin à l'autre.
Rouvre la feuille : les plis forment une croix.
Coupe le long des plis, sans aller jusqu'au centre.
Ramène ensuite une pointe sur deux vers le milieu.
Un adulte plante une punaise au centre, dans une baguette.
Attention, si la punaise serre trop, les ailes restent bloquées.
Cours face au vent, et ton moulin tournera !
? consigne 1 : Quelle forme doit avoir la feuille ? > un carré | un rond | une étoile | un triangle # Réécoute ce qu'il faut prendre au début.
? ordre 4 : Que fais-tu après avoir rouvert la feuille ? > tu coupes le long des plis | tu plies encore une fois | tu ramènes les pointes | tu plantes la punaise # Réécoute ce qui vient juste après la croix.
? ou 6 : Où faut-il planter la punaise ? > au centre | dans un coin | sur un pli | tout en haut # Réécoute ce que fait l'adulte.
? inference 7 : Ton moulin ne tourne pas. Que faut-il faire ? > desserrer la punaise | changer de feuille | plier les ailes | raccourcir la baguette # Réécoute la phrase qui commence par « attention ». # Il faut desserrer la punaise. Quand elle serre trop, les ailes restent bloquées.

souris CE2-P4 La souris voyageuse
Une souris grise vit dans la gare de la montagne.
Un soir d'hiver, elle saute dans le dernier train.
Elle se glisse dans la poche d'un manteau rouge.
C'est celui du contrôleur, qui ne remarque rien.
Toute la nuit, le train roule vers le sud.
Au matin, l'air a une drôle d'odeur de sel.
La souris sort le museau : devant elle, tout est bleu.
Le contrôleur éclate de rire et lui tend du fromage.
« Bienvenue au terminus, petite voyageuse ! »
? ou 1 : Où vit la souris au début ? > dans une gare | dans un train | dans une ferme | dans un grenier # Réécoute la première phrase.
? ou 3 : Où se cache-t-elle pendant le voyage ? > dans une poche | sous un siège | dans une valise | dans un chapeau # Réécoute où elle se glisse.
? qui 4 : À qui est le manteau rouge ? > au contrôleur | au conducteur | à une voyageuse | au chef de gare # Réécoute ce qu'on dit du manteau.
? inference 6 : Où arrive la souris ? > à la mer | à la montagne | dans une grande ville | dans le désert # Réécoute quelle odeur a l'air, au matin. # Elle arrive à la mer. L'air sent le sel, et tout est bleu devant elle.

ruches CE2-P5 Les ruches de la ville
Sur le toit de la mairie, il y a six ruches.
Une apicultrice vient les voir tous les quinze jours.
Elle porte une combinaison blanche et souffle un peu de fumée.
La fumée calme les abeilles pendant la visite.
En ville, elles trouvent des fleurs sur les balcons.
Elles aiment aussi les tilleuls du grand boulevard.
En juillet, l'apicultrice récolte la moitié du miel, jamais plus.
Le reste nourrira les abeilles pendant l'hiver.
? ou 1 : Où sont installées les ruches ? > sur un toit | dans un parc | sur un balcon | au bord d'un champ # Réécoute la première phrase.
? pourquoi 4 : À quoi sert la fumée ? > à calmer les abeilles | à les faire sortir | à chauffer les ruches | à chasser les guêpes # Réécoute ce qui se passe pendant la visite.
? quand 7 : Quand récolte-t-on le miel ? > en juillet | en hiver | au printemps | tous les quinze jours # Réécoute la phrase qui parle de récolte.
? inference 8 : Que se passerait-il si l'on prenait tout le miel ? > les abeilles auraient faim | il y aurait plus de fleurs | les abeilles dormiraient mieux | le miel serait meilleur # Réécoute à quoi sert le reste du miel. # Les abeilles auraient faim. Le reste du miel les nourrit pendant l'hiver.

refuge CM1-P1 La tempête
Au refuge du col, la tempête dure depuis deux jours.
« Nous n'avons presque plus de bois », dit la gardienne.
Le vieux guide regarde la réserve et se gratte la barbe.
« Il reste assez de bois pour ce soir, si nous dormons tous dans la cuisine. »
Les randonneurs descendent donc leurs matelas du premier étage.
Une musicienne sort un harmonica de sa poche et joue un air joyeux.
Peu à peu, chacun chante ou raconte une histoire.
Vers minuit, le vent se tait enfin.
Le lendemain, le soleil brille sur la montagne toute blanche.
« Dommage, dit la plus jeune, j'aurais bien aimé une deuxième soirée comme celle-là ! »
? quand 1 : Depuis combien de temps dure la tempête ? > deux jours | une nuit | une semaine | deux heures # Réécoute la première phrase.
? pourquoi 4 : Pourquoi tout le monde dort-il dans la cuisine ? > pour économiser le bois | parce que le toit fuit | pour écouter la musique | parce qu'il manque des matelas # Réécoute l'idée du vieux guide. # C'est pour économiser le bois. Il n'en reste presque plus, alors on chauffe une seule pièce.
? quoi 6 : Que fait la musicienne ? > elle joue de l'harmonica | elle chante une berceuse | elle joue de la guitare | elle raconte une légende # Réécoute ce qui sort de sa poche.
? inference 10 : Qu'a pensé la plus jeune de cette soirée ? > elle l'a beaucoup aimée | elle a eu très peur | elle s'est ennuyée | elle l'a trouvée trop longue # Réécoute ce qu'elle dit à la fin. # Elle l'a beaucoup aimée. Elle aurait voulu une deuxième soirée comme celle-là.

plongeuse CM1-P1 L'invitée du matin
Ce matin, notre radio reçoit une plongeuse qui répare des bateaux.
« Où travaillez-vous ? » demande le journaliste.
« Dans le port, sous les navires, à dix mètres de profondeur. »
« Qu'est-ce qui est le plus difficile ? »
« Pas le froid, j'ai une bonne combinaison, mais l'eau trouble. »
« Certains jours, je ne vois même pas mes mains, alors je travaille au toucher. »
« Avez-vous déjà rencontré des animaux ? »
« Oui, une petite pieuvre s'était installée dans ma boîte à outils ! »
« J'ai attendu que la pieuvre parte, et j'ai fini avec une heure de retard. »
Le journaliste la remercie, et lui souhaite une bonne plongée.
? quoi 1 : Quel est le travail de cette plongeuse ? > elle répare des bateaux | elle filme des poissons | elle cherche des trésors | elle nettoie les plages # Réécoute comment la radio la présente.
? quoi 5 : Qu'est-ce qui est le plus difficile pour elle ? > l'eau trouble | le froid | le bruit | la profondeur # Réécoute sa réponse jusqu'au bout.
? pourquoi 9 : Pourquoi a-t-elle fini en retard ? > elle a attendu le départ d'une pieuvre | elle a perdu ses outils | sa combinaison était trouée | le bateau était déjà parti # Réécoute l'histoire de la boîte à outils.
? inference 6 : Comment travaille-t-elle quand elle ne voit rien ? > elle se guide avec ses mains | elle allume une grosse lampe | elle appelle un collègue | elle attend un autre jour # Réécoute la phrase où elle parle de ses mains. # Elle se guide avec ses mains. C'est cela, travailler au toucher.

anguille CM1-P2 L'anguille
L'anguille est un poisson long et fin, qui ressemble à un serpent.
Elle naît très loin d'ici, dans la mer des Sargasses.
Cette mer est une partie de l'océan Atlantique, du côté de l'Amérique.
À la naissance, la petite anguille est plate comme une feuille, et transparente.
Les courants la poussent vers l'Europe pendant environ deux ans.
Elle entre alors dans une rivière et y vit de longues années.
La nuit, elle chasse des vers, des insectes et de petits poissons.
Par temps humide, elle peut même traverser une prairie en rampant.
Puis, un automne, elle reprend le chemin de la mer.
Elle retourne pondre là où elle est née.
? ou 2 : Où naît l'anguille ? > dans une mer lointaine | dans une rivière | dans un lac de montagne | près d'une plage d'Europe # Réécoute la deuxième phrase.
? quoi 4 : À quoi ressemble l'anguille à sa naissance ? > à une feuille transparente | à un serpent | à un ver de terre | à un têtard # Réécoute ce qu'on dit de la petite anguille.
? quand 7 : Quand l'anguille chasse-t-elle ? > la nuit | le matin | quand il pleut | en automne # Réécoute la phrase qui parle de sa nourriture.
? inference 10 : Combien de grands voyages l'anguille fait-elle dans sa vie ? > deux | un seul | un chaque année | aucun # Réécoute d'où elle vient, puis où elle va à la fin. # Elle fait deux grands voyages. Elle vient d'une mer lointaine, et elle y retourne pour pondre.

drapeaux CM1-P2 Le jeu des drapeaux
Pour jouer, formez deux équipes de six joueurs.
Chaque équipe plante trois drapeaux au fond de son camp.
Au coup de sifflet, chacun essaie de prendre les drapeaux adverses.
Un joueur touché dans le camp adverse doit s'asseoir.
Il repart seulement si un coéquipier vient lui taper dans la main.
On ne peut transporter qu'un drapeau à la fois.
Il est interdit de rester devant ses propres drapeaux.
Il faut se tenir au moins à cinq pas.
La première équipe qui possède quatre drapeaux gagne la manche.
Après trois manches, les équipes changent de camp.
? quoi 2 : Combien de drapeaux chaque équipe plante-t-elle ? > trois | quatre | cinq | six # Réécoute la deuxième phrase.
? consigne 4 : Que doit faire un joueur touché ? > s'asseoir | retourner dans son camp | quitter la partie | rendre son drapeau # Réécoute la phrase qui commence par « un joueur touché ».
? consigne 8 : À quelle distance de ses drapeaux faut-il rester ? > au moins cinq pas | au moins trois pas | au moins dix pas | tout près # Réécoute ce qui est interdit, et la suite.
? inference 9 : Au début, combien de drapeaux manque-t-il à une équipe pour gagner ? > un seul | deux | trois | quatre # Réécoute combien il en faut pour gagner, puis enlève ceux du début. # Il en manque un seul. Chaque équipe a trois drapeaux, et il en faut quatre pour gagner.

jument CM1-P3 Une jument craintive
Depuis son arrivée au ranch, Cannelle ne quitte pas le fond du pré.
La jument recule dès qu'une main approche.
Le palefrenier pourrait se fâcher, mais il choisit une autre méthode.
Chaque après-midi, il s'assoit dans l'herbe et lit son journal à voix haute.
Le premier jour, la jument l'observe de loin, les oreilles en arrière.
Le troisième jour, elle broute à quelques mètres de lui.
Le cinquième jour, un souffle chaud fait tourner les pages.
Le palefrenier ne bouge pas et continue sa lecture.
Alors, Cannelle pose doucement la tête sur son épaule.
? ou 1 : Où Cannelle reste-t-elle depuis son arrivée ? > au fond du pré | dans son box | près de la barrière | derrière la grange # Réécoute la première phrase.
? quoi 4 : Que fait le palefrenier chaque après-midi ? > il lit à voix haute | il brosse la jument | il chante doucement | il répare la barrière # Réécoute quelle est sa méthode.
? ordre 6 : Que fait Cannelle le troisième jour ? > elle broute près de lui | elle l'observe de loin | elle pose la tête sur lui | elle mange le journal # Réécoute ce qui se passe jour après jour.
? inference 8 : Quelle qualité a permis au palefrenier de réussir ? > la patience | la force | la vitesse | la sévérité # Réécoute ce qu'il fait, du premier au cinquième jour. # C'est la patience. Il revient chaque jour, il ne bouge pas et il ne se fâche pas.

ane CM1-P3 Au téléphone
« Allô, docteure ? Mon âne refuse de manger depuis hier soir. »
« Est-ce qu'il boit ? » demande la vétérinaire.
« Oui, un peu, mais il reste couché près de la porte. »
« A-t-il avalé quelque chose de spécial ? »
Le fermier réfléchit un instant.
« Hier, la barrière du verger était ouverte, et il manque beaucoup de pommes. »
« Je comprends mieux, votre gourmand a mal au ventre ! »
« Faites-le marcher doucement en m'attendant, et donnez-lui seulement de l'eau. »
« J'arrive dans une heure, juste après ma visite au poney-club. »
Le fermier raccroche, rassuré : ce soir, il réparera la barrière.
? quand 1 : Depuis quand l'âne ne mange-t-il plus ? > depuis hier soir | depuis ce matin | depuis deux jours | depuis une semaine # Réécoute le début de l'appel.
? consigne 8 : Que doit faire le fermier en attendant la vétérinaire ? > faire marcher l'âne | lui donner une pomme | le laisser couché | brosser l'âne # Réécoute les conseils de la vétérinaire.
? quand 9 : Quand la vétérinaire viendra-t-elle ? > dans une heure | ce soir | demain matin | demain soir # Réécoute ce qu'elle promet avant la fin de l'appel.
? inference 6 : Pourquoi l'âne a-t-il mal au ventre ? > il a mangé trop de pommes | il a bu trop d'eau | il a dormi dehors | il a mangé du vieux foin # Réécoute ce qui s'est passé dans le verger. # Il a mangé trop de pommes. La barrière était ouverte, et il en manque beaucoup.

fromage CM1-P4 Le fromage de là-haut
En été, les vaches montent dans les prairies, tout près des sommets.
Elles y mangent une herbe pleine de fleurs, qui parfume leur lait.
La fromagère verse ce lait dans un grand chaudron de cuivre.
Elle ajoute de la présure, et le lait devient épais comme un flan.
Elle le découpe alors en tout petits grains.
Ces grains sont pressés dans un moule rond pendant une nuit.
Puis commence une longue attente, dans une cave fraîche.
Chaque semaine, on retourne les fromages et on les frotte avec du sel.
Au bout de six mois, la croûte est dorée et le goût est parfait.
Un seul fromage a demandé quatre cents litres de lait !
? ou 3 : Où la fromagère verse-t-elle le lait ? > dans un chaudron | dans un seau en bois | dans un moule rond | dans une cuve en verre # Réécoute ce qu'elle fait en premier.
? ordre 6 : Que fait-on des petits grains, juste après la découpe ? > on les presse dans un moule | on les frotte avec du sel | on les mélange à du lait | on les descend à la cave # Réécoute ce qui arrive aux petits grains.
? quand 9 : Combien de temps faut-il attendre avant de goûter ce fromage ? > six mois | une nuit | une semaine | un an # Réécoute quand le goût est parfait.
? inference 10 : Pourquoi ce fromage est-il si précieux ? > il demande beaucoup de lait et de temps | il vient de l'autre bout du monde | il est fait par des machines | on le vend seulement en hiver # Réécoute la dernière phrase, et pense aux six mois d'attente. # Il demande beaucoup de lait et de temps : quatre cents litres et six mois d'attente !

capitaine CM1-P5 La capitaine vous parle
Mesdames et messieurs, ici votre capitaine.
Nous quitterons le port dans dix minutes, avec un léger retard.
Un camion de légumes a mis du temps à monter à bord.
La traversée durera deux heures.
La mer est calme près des côtes, mais très agitée au large.
Nous vous conseillons de rester assis au milieu du voyage.
Le restaurant se trouve au troisième étage, à côté de la boutique.
Les plus jeunes peuvent visiter le poste de pilotage à onze heures.
Pour cela, inscrivez-vous auprès du marin en pull rayé.
Et si vous ouvrez l'œil, vous verrez peut-être des dauphins.
? pourquoi 3 : Pourquoi le bateau part-il en retard ? > un camion a été long à monter | la mer est trop agitée | la capitaine est arrivée tard | le moteur est en panne # Réécoute ce qui vient après le mot « retard ».
? ou 7 : Où se trouve le restaurant ? > à côté de la boutique | près du poste de pilotage | au premier étage | à l'avant du bateau # Réécoute la phrase qui parle du restaurant.
? consigne 9 : Que faut-il faire pour visiter le poste de pilotage ? > s'inscrire auprès d'un marin | acheter un billet | attendre à la boutique | mettre un pull rayé # Réécoute ce qui suit l'heure de la visite.
? inference 5 : Pourquoi faut-il rester assis au milieu du voyage ? > le bateau va beaucoup bouger | le repas sera servi | des dauphins vont passer | le bateau entrera au port # Réécoute comment sera la mer. # Le bateau va beaucoup bouger. Au large, la mer est très agitée.

boite CM2-P1 La boîte dans le mur
En rénovant la vieille école, une maçonne a trouvé une boîte en fer dans un mur.
Elle contenait une bille en verre et une lettre pliée en quatre.
Un élève l'avait écrite presque cent ans plus tôt.
Il y racontait son plus grand secret : il apprenait à lire à sa grand-mère.
Chaque soir, après la soupe, ils ouvraient ensemble le même livre de contes.
La maçonne a porté la boîte au directeur.
Un vendredi, dans la cour, il a lu la lettre à toute l'école.
Pendant un long moment, personne n'a parlé.
Puis une élève a proposé d'écrire une réponse.
Aujourd'hui, une nouvelle boîte dort dans le mur, avec vingt-cinq lettres à l'intérieur.
On ne l'ouvrira pas avant cent ans.
? qui 1 : Qui a trouvé la boîte ? > une maçonne | le directeur | une élève | une grand-mère # Réécoute la première phrase.
? quoi 4 : Quel était le secret de l'élève ? > il apprenait à lire à sa grand-mère | sa grand-mère lui apprenait à lire | il ne savait pas lire | il cachait ses billes dans un mur # Réécoute bien qui apprend, et à qui.
? ordre 8 : Que s'est-il passé juste après la lecture de la lettre ? > tout le monde s'est tu | les élèves ont applaudi | une élève a posé une question | on a refermé le mur # Réécoute ce qui arrive ce vendredi, dans la cour.
? inference 11 : Qui lira les vingt-cinq nouvelles lettres ? > des enfants du futur | les parents des élèves | la maçonne | l'élève d'autrefois # Réécoute quand on ouvrira la nouvelle boîte. # Des enfants du futur. On n'ouvrira pas la nouvelle boîte avant cent ans.

sauveteur CM2-P1 Un sauveteur à quatre pattes
Sur cette plage, un des sauveteurs a quatre pattes et une épaisse fourrure noire.
Il s'appelle Réglisse, et c'est un terre-neuve de soixante kilos.
Cette race aime l'eau, et ses pattes sont un peu palmées, comme celles d'un canard.
Sa dresseuse l'entraîne trois fois par semaine, même en hiver.
Elle part au large sur une planche, puis elle lève les bras.
Aussitôt, Réglisse se jette dans les vagues et nage jusqu'à elle.
Il tourne autour d'elle pour qu'elle attrape son harnais.
Ensuite, il la ramène tranquillement vers le sable.
« Le plus dur, dit la dresseuse, c'est de lui apprendre à ne pas jouer. »
L'été dernier, Réglisse a aidé deux baigneurs fatigués à regagner le bord.
Depuis, les enfants du village lui apportent des biscuits.
? quoi 3 : Quelle est la particularité des pattes de Réglisse ? > elles sont un peu palmées | elles sont très longues | elles sont blanches | elles n'ont pas de griffes # Réécoute à quel oiseau on le compare.
? ordre 7 : Que fait Réglisse dès qu'il arrive près de la dresseuse ? > il tourne autour d'elle | il la tire par le bras | il aboie très fort | il monte sur la planche # Réécoute ce qui se passe après les vagues.
? quoi 9 : Qu'est-ce qui est le plus difficile à lui apprendre ? > à ne pas jouer | à nager loin | à plonger | à ne pas aboyer # Réécoute ce que dit la dresseuse.
? inference 10 : Pourquoi les enfants lui apportent-ils des biscuits ? > pour le remercier | pour l'entraîner | parce qu'il est trop maigre | pour l'éloigner de l'eau # Réécoute ce qu'il a fait l'été dernier. # C'est pour le remercier. L'été dernier, il a aidé deux baigneurs fatigués.

lampadaires CM2-P2 Le débat du soir
Ce soir, notre émission pose une question : faut-il éteindre les lampadaires la nuit ?
La maire d'un petit village a dit oui, il y a un an.
« Nous avons économisé assez d'argent pour repeindre l'école », explique-t-elle.
« Et surtout, les chouettes et les hérissons sont revenus. »
Un commerçant n'est pas du même avis.
« En hiver, mes clients rentrent chez eux dans le noir, et ils n'aiment pas cela. »
« Certains préfèrent ne plus sortir après six heures. »
Une astronome propose alors une solution.
« On peut installer des lampes qui s'allument seulement quand quelqu'un passe. »
« Ainsi, chacun voit où il marche, et moi, je vois les étoiles ! »
La maire sourit et note l'idée dans son carnet.
? quoi 3 : À quoi a servi l'argent économisé ? > à repeindre l'école | à acheter des lampes | à protéger les chouettes | à aider le commerçant # Réécoute ce que la maire explique en premier.
? pourquoi 6 : Pourquoi le commerçant n'est-il pas d'accord ? > ses clients n'aiment pas le noir | sa facture a augmenté | il a peur des chouettes | son magasin est trop petit # Réécoute ce qu'il dit de ses clients.
? quoi 9 : Que propose l'astronome ? > des lampes qui s'allument au passage | des lampes plus puissantes | d'éteindre seulement en été | de prêter des lampes de poche # Réécoute sa solution.
? inference 11 : Que pense la maire de l'idée de l'astronome ? > elle la trouve intéressante | elle la trouve ridicule | elle la trouve trop chère | elle ne l'a pas écoutée # Réécoute la toute dernière phrase. # Elle la trouve intéressante. Elle sourit et la note dans son carnet.

papier CM2-P2 Fabrique ton papier
Ne jette plus tes vieux journaux, transforme-les en papier neuf !
Déchire-les en petits morceaux, et laisse-les tremper toute une nuit dans l'eau tiède.
Le lendemain, un adulte mixe le mélange avec toi.
Tu obtiens une bouillie grise, que l'on appelle la pâte à papier.
Verse-la dans une grande bassine, puis plonges-y un vieux tamis, bien à plat.
Remonte-le lentement : une fine couche de pâte reste sur le grillage.
Laisse couler l'eau, puis retourne le tamis sur un torchon.
Appuie avec une éponge pour enlever le plus d'eau possible.
Attends deux jours avant de décoller la feuille, sinon elle se déchire.
Pour un papier parfumé, ajoute des fleurs de lavande dans la bassine.
? quand 2 : Combien de temps les morceaux trempent-ils ? > une nuit | deux jours | une heure | une semaine # Réécoute le début des explications.
? ordre 5 : Que fais-tu juste après avoir versé la pâte dans la bassine ? > tu plonges le tamis | tu appuies avec l'éponge | tu mixes le mélange | tu retournes le tamis # Réécoute la phrase qui parle de la grande bassine.
? consigne 8 : À quoi sert l'éponge ? > à enlever l'eau | à nettoyer la bassine | à parfumer le papier | à décoller la feuille # Réécoute pourquoi il faut appuyer.
? inference 10 : Quand faut-il ajouter la lavande ? > avant de plonger le tamis | après deux jours | quand la feuille est sèche | en déchirant les journaux # Réécoute dans quoi on met les fleurs. # C'est avant de plonger le tamis. Les fleurs vont dans la bassine, avec la pâte.

meuniere CM2-P3 La meunière et le vent
Autrefois, sur une colline, une meunière avait un voisin bien paresseux : le vent.
Il se levait à midi, soufflait deux minutes, puis se recouchait dans les nuages.
Les sacs de blé s'entassaient, et le village n'avait plus de pain.
La meunière essaya de crier, puis de supplier, et enfin de bouder.
Le vent bâillait et se retournait de l'autre côté.
Un jour, elle accrocha une immense flûte sur son toit.
« Quel dommage, dit-elle bien fort, personne ici n'est capable d'en jouer ! »
Vexé, le vent ouvrit un œil et souffla dans la flûte.
Une note si belle en sortit qu'il recommença, encore et encore.
Pendant ce temps, les ailes du moulin tournaient à toute vitesse.
Depuis ce jour, le village a du pain et de la musique.
? pourquoi 2 : Pourquoi le village n'a-t-il plus de pain ? > le vent ne souffle presque plus | la récolte est mauvaise | la meunière est malade | les ailes du moulin sont cassées # Réécoute la journée du vent. # Le vent ne souffle presque plus. Le moulin ne tourne pas, et le blé reste dans les sacs.
? ordre 4 : Que fait la meunière en premier pour réveiller le vent ? > elle crie | elle boude | elle chante | elle supplie # Réécoute ce qu'elle essaie, dans l'ordre.
? quoi 6 : Qu'accroche-t-elle sur son toit ? > une flûte | une cloche | un drapeau | une girouette # Réécoute la phrase qui commence par « un jour ».
? inference 8 : Pourquoi dit-elle que personne ne sait jouer de la flûte ? > pour que le vent essaie | pour trouver un musicien | pour se moquer du village | parce que la flûte est cassée # Réécoute comment réagit le vent. # C'est une ruse pour que le vent essaie. Vexé, il souffle aussitôt dans la flûte.

grues CM2-P3 Le grand V
Chaque automne, des milliers de grues traversent notre ciel.
Elles quittent le nord de l'Europe pour passer l'hiver au soleil.
On les entend avant de les voir, car leur cri porte très loin.
Elles volent en formant un grand V, et ce n'est pas un hasard.
L'oiseau de tête fend l'air et se fatigue plus que les autres.
Derrière lui, chaque grue s'appuie sur l'air soulevé par les ailes de la précédente.
Quand la première est épuisée, elle passe à l'arrière, et une autre la remplace.
La nuit, le groupe dort debout, dans l'eau peu profonde d'un étang.
Si un renard approche, le bruit de l'eau réveille tout le monde.
Au printemps, elles repartent vers le nord pour faire leur nid.
? quand 1 : Quand les grues partent-elles vers le soleil ? > en automne | au printemps | en été | au milieu de l'hiver # Réécoute les premiers mots.
? pourquoi 5 : Pourquoi l'oiseau de tête se fatigue-t-il plus ? > il fend l'air | il crie sans arrêt | il porte les plus jeunes | il est le plus vieux # Réécoute la phrase qui parle de l'oiseau de tête.
? quoi 7 : Que se passe-t-il quand la première est épuisée ? > une autre prend sa place | tout le groupe se pose | elle quitte le groupe | le groupe vole plus bas # Réécoute ce que devient la première.
? inference 9 : Pourquoi les grues dorment-elles dans l'eau ? > pour être prévenues du danger | pour pêcher la nuit | pour avoir moins chaud | pour cacher leur nid # Réécoute ce qui se passe si un renard approche. # C'est pour être prévenues du danger. Un renard fait du bruit en marchant dans l'eau.

cape CM2-P4 La cape du roi
Dix minutes avant le spectacle, la cape du roi a disparu.
« Je l'avais posée sur cette chaise ! » gémit l'acteur.
La costumière inspecte les coulisses, une lampe à la main.
Sous la table, elle trouve une plume blanche et quelques grains de maïs.
« Qui a laissé la porte de la cour ouverte ? » demande-t-elle.
Le pompier du théâtre rougit jusqu'aux oreilles.
« Il faisait si chaud, j'ai voulu faire entrer un peu d'air. »
Soudain, un bruit étrange monte de la malle aux chapeaux, restée ouverte.
La costumière se penche et éclate de rire.
Une oie est installée sur la cape, et regarde la costumière d'un air royal.
« Ce soir, déclare l'acteur, le roi portera un manteau de plumes ! »
? quand 1 : Quand la cape disparaît-elle ? > juste avant le spectacle | pendant le spectacle | la veille au soir | après les applaudissements # Réécoute la première phrase.
? quoi 4 : Que trouve la costumière sous la table ? > une plume et du maïs | un vieux chapeau | la cape du roi | une paire de gants # Réécoute ce que la lampe éclaire.
? pourquoi 7 : Pourquoi le pompier a-t-il ouvert la porte ? > il avait trop chaud | il attendait quelqu'un | il a entendu un bruit | il cherchait la cape # Réécoute ce qu'il explique en rougissant.
? inference 5 : Par où l'oie est-elle entrée ? > par la porte de la cour | par une fenêtre | par la scène | par le toit # Réécoute la question de la costumière. # Par la porte de la cour. Le pompier l'avait laissée ouverte pour avoir un peu d'air.

cabine CM2-P5 La drôle de boîte
« Papi, à quoi servait cette drôle de boîte en verre, au coin de la place ? »
« C'était une cabine téléphonique, et parfois, on y faisait la queue ! »
« Tu n'avais pas de téléphone dans ta poche ? »
« Non, il fallait des pièces, et beaucoup de patience. »
Papi raconte qu'un soir d'orage, il s'y est réfugié avec une inconnue.
Tous les deux attendaient la fin de la pluie, serrés sous la petite lampe.
Ils ont parlé de musique, de voyages et de tarte aux prunes.
« Et après ? » demande sa petite-fille.
« Après, la pluie s'est arrêtée, mais nous avons continué à parler. »
Papi sourit et se tourne vers la fenêtre de la cuisine.
Derrière la vitre, Mamie sort du four une tarte aux prunes.
? ou 1 : Où se trouve la drôle de boîte ? > au coin de la place | devant la gare | dans le jardin de Papi | à côté de l'école # Réécoute la première question.
? quoi 4 : Que fallait-il pour téléphoner ? > des pièces | une clé | un ticket | une carte postale # Réécoute ce qu'il fallait, en plus de la patience.
? pourquoi 5 : Pourquoi Papi est-il entré dans la cabine, ce soir-là ? > pour s'abriter de l'orage | pour appeler un ami | pour attendre le bus | pour réparer la lampe # Réécoute quel temps il faisait.
? inference 11 : Qui était l'inconnue de la cabine ? > Mamie | une voisine | une chanteuse | la factrice # Réécoute la fin, et pense à la tarte. # C'était Mamie ! Dans la cabine, ils parlaient déjà de tarte aux prunes.`;

/* ================= DÉPLIAGE : TEXTS (les textes) et BANK (une entrée = une question) ================= */
const cite = s => (s.includes('«') ? s : `« ${s} »`);
export const BANK = [];
export const TEXTS = Object.freeze(TEXTES.trim().replace(/'/g, '’').split('\n\n').map(bloc => {
  const [tete, ...lignes] = bloc.split('\n'), [, id, at, title] = /^(\S+) (\S+) (.+)$/.exec(tete);
  const sentences = lignes.filter(l => l[0] !== '?'), A = atLevel(at);
  const questions = lignes.filter(l => l[0] === '?').map((l, i) => {
    const [, kind, no, prompt, choix, hint, texte] = /^\? (\w+) (\d+) : (.+?) > (.+?) # (.+?)(?: # (.+))?$/.exec(l);
    const [answer, ...wrong] = choix.split(' | '), clue = no - 1, notion = axis + ':' + NOTION_OF[kind];
    const explain = texte || `${capFirst(answer)}. Le texte dit : ${cite(sentences[clue])}`;
    return { text: id, title, sentences, clue, kind, notion, A: Math.max(A, atLevel(NOTIONS[notion].at)), key: `${axis}:${id}:${i + 1}`, prompt, answer, wrong, hint, explain };
  });
  BANK.push(...questions);
  return Object.freeze({ id, title, classe: at.split('-')[0], A, sentences, questions });
}));
Object.freeze(BANK);

/* ================= TIRAGE ================= */
const EPS = 1e-9;
export function gen(A, rng, opts = {}) {
  const { text, kind, avoid = [], locked = [] } = opts || {}, vues = new Set(avoid), fermees = new Set(locked);
  const demandees = KINDS.includes(kind) ? BANK.filter(e => e.kind === kind) : BANK;
  let pool = demandees.filter(e => !fermees.has(e.notion));
  if (!pool.length) pool = demandees;                                  /* tout est verrouillé : on ignore le verrou */
  /* le texte en cours : sa question suivante */
  const suite = pool.find(e => e.text === text && !vues.has(e.key));
  if (suite) return toItem(suite, rng);
  /* un nouveau texte : jamais entendu, sinon avec une question nouvelle, sinon un autre que celui qui vient de finir */
  const top = clamp(Number(A) || 0, Math.min(...pool.map(e => e.A)), Math.min(A_MAX, Math.max(...pool.map(e => e.A))));
  pool = pool.filter(e => e.A <= top + EPS);
  const entendus = new Set([...vues].map(k => String(k).split(':')[1]));
  const essais = [e => !entendus.has(e.text), e => !vues.has(e.key), e => e.text !== text];
  pool = essais.map(f => pool.filter(f)).find(p => p.length) || pool;
  /* trois fois sur quatre un texte de l'année, sinon une révision ; les plus proches de A d'abord */
  const annee = pool.filter(e => e.A > top - 1 + EPS), avant = pool.filter(e => e.A <= top - 1 + EPS);
  pool = !avant.length || (annee.length && rng.chance(0.75)) ? annee : avant;
  const premieres = pool.filter((e, i) => pool.findIndex(x => x.text === e.text) === i);
  return toItem(rng.weighted(premieres, premieres.map(e => 1 / (0.25 + top - e.A))), rng);
}
/* entrée de BANK → item (choix mélangés, typographie) */
export function toItem(e, rng) {
  return {
    axis, kind: e.kind, ui: 'choix', notion: e.notion, notions: [e.notion], key: e.key, A: e.A,
    prompt: frTypo(e.prompt), answer: frTypo(e.answer),
    choices: rng.shuffle([e.answer, ...e.wrong]).map(m => ({ label: frTypo(m), value: frTypo(m) })),
    hint: frTypo(e.hint), explain: frTypo(e.explain), leitner: false,
    data: { text: e.text, title: frTypo(e.title), sentences: e.sentences.map(frTypo), clue: e.clue }
  };
}
