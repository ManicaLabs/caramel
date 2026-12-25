# CDC — Caramel 2 · Accompagnement scolaire CP → CM2

> Spec de référence de la refonte « v2 » (produit). Rédigée le 02/10/2026.
> Remplace `docs/CDC-v11.md` comme source de vérité (à archiver dans `docs/archive/`).
> Code de départ : `main` @ `c5bd8d1` (v11.3). Versions suivantes : `v2.0`, `v2.1`… (un commit = une version).
> **État au 05/10/2026 : v2.2.1 en production, v2.2.2 prête** (la voix du compagnon : voix d'enfant enregistrée, voix fluide calculée sur l'appareil, lecture à voix haute pour tous, invitation à installer, état de l'appareil ; périmètre et écarts : §18). Ensuite : essais sur les téléphones des filles, puis 2.3 (§15).

## 0. Vision

Transformer « La course de Caramel » (fluence seule) en **compagnon d'accompagnement scolaire CP→CM2** qui :
- couvre **tous les axes des évaluations nationales Repères** en français et en mathématiques ;
- s'adapte **en douceur** à chaque enfant : classe choisie + évaluation nationale importée (photo de la fiche) + réussites au fil des jours ;
- reste un **jeu** : séances courtes, mini-jeux variés, compagnon à faire grandir, motion design soigné ;
- ne fait **jamais sortir une donnée de l'appareil**.

## 1. Utilisatrices & principes non négociables

- Cible primaire : les deux filles de Cédric (CM2 en 2026-27). Leurs profils Repères de septembre 2026 existent en fichiers locaux (§8.4) — **jamais dans le repo**. Priorités observées : lecture à voix haute (commune), ligne graduée, calcul rapide, tables, accord du verbe, compréhension écrite → elles justifient la sélection de la phase 2.0.
- Cible secondaire : toute famille CP→CM2 (lien public).

1. **Bienveillant, jamais hardcore** : aucune vie perdue, aucun chrono imposé par défaut, toute erreur → indice + nouvelle chance, zone de réussite visée ≈ 80 %.
2. **Local-first / RGPD** : voix, photos, résultats restent sur l'appareil ; pas de backend ; échanges uniquement par export/import manuels.
3. **Hors ligne** après la première visite (PWA).
4. **Séance courte** : 10-20 min/jour, 3-5 jours/semaine, alternance langage / rythme, bilan du jour (format inspiré de Poppins) — **sans prétention thérapeutique ni diagnostique**.
5. **Alignement officiel** : contenus calés sur les programmes 2024-2025 et sur les **formats d'exercices des Repères** (transfert maximal vers l'école).
6. **Aucune donnée nominative d'enfant** dans le repo public (prénoms, résultats, photos).
7. **Simple, étape par étape** (consigne du parent, 03/10/2026) : c'est pour des enfants — ne pas surcharger l'écran. Côté enfant : **une seule action principale par écran**, une question ou un choix à la fois (divulgation progressive, pastilles d'étapes), une phrase courte plutôt qu'un paragraphe, icônes et voix plutôt que lecture ; on retire avant d'ajouter. L'espace parents peut être plus dense, mais chaque section reste claire.

## 2. Point de départ (v11.3 en prod)

- `index.html` monofichier (1 607 lignes), `sw.js` (cache `caramel-shell-v1`, periodic sync `caramel-daily`), `models/fr.tar.gz` (Vosk small-fr-pguyot-0.3, 44 Mo).
- Sauvegarde `caramel-save-v2` = `{stars{storyId:best}, apples, streak{count,last}, hero{name,g}, mount{type,name,owned[]}, equip{owned[],worn[]}, pet{faim,forme,joie,last,brushLast,walkDay}}` ; legacy `caramel-progress-v1` = `{stars}` ; préférence `caramel-notifs`.
- 27 histoires (ids `ce1-carotte…ce1-cadeau`, `pomme…reve`, `cm1-orage…cm1-aurore`), 8 montures (`pony horse cat capy dolphin lion unicorn dragon`), 8 accessoires, 3 aliments, `FEEDBACK_URL` = post LinkedIn.
- Moteur vocal = CDC v11 §4 → **conservé verbatim**, simplement déplacé dans un module.
- `docs/CDC-v11.md` n'a pas été mis à jour après la v11 (état resté « en cours ») → archiver.

## 3. Sources officielles

| Sujet | Référence | Conséquence |
|---|---|---|
| Programmes cycle 2 (CP-CE1-CE2), français + maths | BO n°41 du 31/10/2024 (annexes `ensel135_*`, maths C2 = annexe 4), en vigueur rentrée 2025 | attendus par année ; fractions dès le CE1 ; priorité numération, calcul mental, problèmes |
| Programmes cycle 3 (CM1-CM2-6e), français + maths | BO n°16 du 17/04/2025 (MENE2504620A) ; CM1/6e rentrée 2025, **CM2 rentrée 2026** | les filles sont la 1re promo de CM2 sur ce programme ; schéma en barres ; plus-que-parfait, accord du participe avec COD antéposé, phrase complexe en CM2 |
| Évaluations Repères CP, mi-CP, CE1, CE2, CM1, CM2 | Guides DEPP 2026 sur eduscol (`26cpp`, `26ce1p`, `26ce2p`, `26cm1p`, `26cm2p`…), fiches parents `education.gouv.fr/evaluations-fiches` | liste des compétences évaluées et formats d'exercices → §4 et §6 |
| Fluence (MCLM attendus en fin d'année) | Programmes C2/C3 (confirmé le 02/10/2026) | CP 30 sans préparation (50 après) · CE1 70 · CE2 90 · CM1 110 · CM2 120 · 6e 130 ; seuils Repères de rentrée = attendu de fin de l'année précédente (début CM2 : ≤ 89 à besoins, 90-109 fragile, ≥ 110 satisfaisant) |
| Inspiration | Poppins (jeu sérieux pour enfants dys de 7-11 ans : mini-jeux de langage écrit + jeux rythmiques, ≈ 20 min/jour, 3-5×/semaine, bilan quotidien) | structure de séance, jeux rythmiques, bilan du jour |

**Droits** : ne jamais reproduire les textes des cahiers d'évaluation ni des manuels. S'inspirer uniquement des formats. Tous les textes Caramel sont originaux.

**Vérification des textes officiels (02/10/2026)** — les points « (à confirmer) » ont été vérifiés dans les BO n°41/2024 et n°16/2025 et les guides Repères 2026 ; le BO fait foi. Corrections principales intégrées aux §4-§6 :
- division posée au CM2 : diviseur à **1 chiffre** (division décimale arrêtée au plus tard au centième, reste nul) — le diviseur à 2 chiffres est au programme de **6e** ;
- nombres entiers : CM1 ≤ 999 999, CM2 ≤ 999 999 999 (**pas de milliard** avant la 6e) ; décimaux : centièmes au CM1, millièmes au CM2 ;
- soustraction posée : « par cassage » **ou** « par compensation », un seul algorithme par école du CE1 au CM2 → réglage parent ;
- multiplication posée : le 0 est écrit (« règle des 0 ») plutôt que de « décaler » ; dès le CE2 (2-3 chiffres × 1-2 chiffres) ;
- conjugaison : pas de 2e groupe avant le CM1, passé simple et plus-que-parfait **au CM2** seulement, impératif et conditionnel en 6e ;
- fluence de fin de CP : 30 mots/min sans préparation ;
- formats Repères : QCM à 4 choix en français (sauf dictées et conjugaison écrite), 6 choix pour les problèmes et les fractions de la ligne graduée, tables en 1 min (25 calculs), procédures en 3 min (30 calculs).

## 4. Référentiel interne de compétences

### 4.1 Axes (ids stables, utilisés partout : moteur, radar, import, rapports)

**Français**

| id | Axe | Compétences Repères couvertes | Niveaux |
|---|---|---|---|
| `fr.phono` | Phonologie | Manipuler des syllabes / des phonèmes | CP-CE1 |
| `fr.lettres` | Lettres & sons | Connaître le nom / le son des lettres | CP |
| `fr.decodage` | Lire des mots | Lire à voix haute des mots | mi-CP-CE1 |
| `fr.fluence` | Lire à voix haute un texte | Lire à voix haute un texte (MCLM) | mi-CP→CM2 |
| `fr.comp_ecrit` | Comprendre un texte lu | Comprendre des phrases lues / un texte lu | CP→CM2 |
| `fr.comp_oral` | Comprendre un texte entendu | Comprendre des mots / phrases / un texte entendus | CP→CM2 |
| `fr.ecrire_syll` | Écrire des syllabes | Écrire des syllabes dictées | CP-CE1 |
| `fr.ortho` | Écrire des mots | Écrire des mots dictés | mi-CP→CM2 |
| `fr.vocab` | Synonymes & familles | Trouver des synonymes ; trouver des mots de la même famille | CE1→CM2 |
| `fr.constituants` | Sujet, verbe, compléments | Identifier les principaux constituants de la phrase ; la relation sujet-verbe | CE1→CM2 |
| `fr.classes` | Nature des mots | Différencier les principales classes de mots | CE1→CM2 |
| `fr.accord_gn` | Accords dans le GN | Accorder au sein du groupe nominal | CE1→CM2 |
| `fr.conjug` | Conjugaison & accord S-V | Mémoriser des temps de conjugaison ; accorder le sujet et le verbe | CE1→CM2 |

**Mathématiques**

| id | Axe | Compétences Repères couvertes | Niveaux |
|---|---|---|---|
| `ma.denombrer` | Dénombrer | Dénombrer des collections | CP |
| `ma.nombres` | Lire & écrire des nombres | Lire / écrire des nombres entiers (dictée) | CP→CM2 |
| `ma.repres` | Représentations | Décomposition additive, comparer, lire fractions et décimaux, interpréter/représenter des fractions, comparer à l'unité | CP→CM2 |
| `ma.ligne` | Ligne graduée | Placer un nombre sur une ligne graduée | CP→CM2 |
| `ma.faits` | Faits numériques | Mémoriser des faits numériques (tables) | CP→CM2 |
| `ma.procedures` | Calcul rapide | Mémoriser des procédures (calcul mental réfléchi) | CE1→CM2 |
| `ma.operations` | Poser et calculer | Poser et effectuer des opérations | CE1→CM2 |
| `ma.problemes` | Résoudre des problèmes | Problèmes (+ en CM2 : algébriques, géométrie plane, données, proportionnalité) | CP→CM2 |
| `ma.temps` | L’heure et les durées | absent des fiches : hors radar (v2.19), mais une ligne dans le détail de l’espace parents et une médaille | CP→CM2 |
| `ma.mesures` | Les mesures | idem : longueurs, masses, contenances, conversions, périmètres et aires | CP→CM2 |
| `ma.monnaie` | La monnaie | idem (v2.20) : payer, rendre, comparer et écrire des prix | CP→CM2 |
| `ma.geo` | Les figures | idem (v2.20) : figures, angles, symétrie, chemins, solides | CP→CM2 |
| `ma.donnees` | Tableaux et graphiques | idem (v2.22) : lire et compléter un tableau, un graphique en barres, une courbe, un diagramme en rond ; probabilités (CM) | CP→CM2 |

### 4.2 Échelle de maîtrise (identique aux fiches officielles)

`θ ∈ [0 ; 3]` : sous 1 = à consolider, 1 = ⊕, 2 = ⊕⊕, 3 = ⊕⊕⊕, `null` = absence / non positionné.
Rendu radial calqué sur le papier : `r(θ) = R·θ/2` si θ ≤ 1, sinon `R·(0,5 + 0,25·(θ−1))` → les cercles ⊕ / ⊕⊕ / ⊕⊕⊕ tombent à 0,5R / 0,75R / R.

### 4.3 Gabarits radar officiels

**CM2** (relevés sur des fiches réelles de septembre 2026). Angles en degrés, sens horaire depuis le haut.

Français, 9 axes, pas de 40° :
20° `fr.comp_oral` « Comprendre un texte » [ORAL] · 60° `fr.vocab` « Reconnaître des synonymes et des mots de la même famille » [VOCABULAIRE] · 100° `fr.ortho` « Écrire des mots » [VOCABULAIRE] · 140° `fr.constituants` « Repérer le sujet, le verbe et le complément » [GRAMMAIRE ET ORTHOGRAPHE] · 180° `fr.classes` « Identifier la nature des mots » · 220° `fr.accord_gn` « Accorder le nom et l'adjectif » · 260° `fr.conjug` « Maîtriser l'accord du verbe conjugué » · 300° `fr.fluence` « Lire à voix haute un texte » [LECTURE] · 340° `fr.comp_ecrit` « Comprendre un texte lu » [LECTURE].

Maths, 7 axes, pas de 360/7 :
25,7° `ma.repres` « Utiliser différentes représentations des nombres » [NOMBRES] · 77,1° `ma.faits` « Connaître les tables de multiplication » [CALCUL MENTAL] · 128,6° `ma.procedures` « Calculer rapidement » · 180° `ma.operations` « Poser et calculer » [OPÉRATIONS] · 231,4° `ma.problemes` « Résoudre des problèmes » [RÉSOLUTION DE PROBLÈMES] · 282,9° `ma.nombres` « Écrire des nombres » [NOMBRES] · 334,3° `ma.ligne` « Placer un nombre sur une ligne graduée » [NOMBRES].

Couleurs : français gris-vert (trait `#7f9c97`, aplat `#e3ebe9`) ; maths orange (trait `#e8945a`, aplat `#fbe1cc`). Repères visuels : cartable au centre, pastilles blanches cerclées aux sommets.

**CP, CE1, CE2, CM1** : axes des fiches 2026 relevés dans les guides et maquettes DEPP (CM1 : 11 + 7 axes ; CE2 : 11 + 9 ; CE1 : 8 + 7 ; CP : 7 + 6), codés dans `js/core/axes.js` (`ficheTemplate`). Plusieurs axes officiels peuvent correspondre au même axe interne (ex. CM1 « synonymes » + « mots de la même famille » → `fr.vocab`) : l'import en fait la moyenne. Angles relevés sur des fiches réelles au CM2 ; du CP au CM1, axes répartis régulièrement, le haut entre deux axes (1er axe de la liste à −pas/2), ordre lu sur les maquettes DEPP 2026 et les mini-radars des fiches descriptives pour les parents (ARCHITECTURE §8.7, `tests/fiches.test.mjs`). Le radar « Mes progrès » utilise les axes internes de la classe (`CLASS_AXES`).
Sur la fiche, l'échelle est notée « + / ++ / +++ » (trois groupes : à besoins, fragile, satisfaisant) ; absence = « Pas de positionnement », point au centre. Couleurs des PDF officiels : français turquoise ≈ `#92D1D7`, maths orange pêche ≈ `#F8B886` (les teintes photographiées diffèrent : la détection se fait par la teinte).

## 5. Progression des contenus par niveau

Paramètres des générateurs (`js/content/**`), vérifiés dans les programmes (BO n°41/2024 cycle 2, BO n°16/2025 cycle 3) le 02/10/2026. Les générateurs travaillent sur une échelle absolue A (0 = rentrée de CP … 5 = fin de CM2, cf. `docs/ARCHITECTURE.md` §5.4).

### 5.1 Mathématiques

| Axe | CP | CE1 | CE2 | CM1 | CM2 |
|---|---|---|---|---|---|
| Nombres (dictée, lettres↔chiffres) | ≤ 100 (lettres ≤ 50) | ≤ 1 000 ; pairs et impairs (v2.26) | ≤ 10 000 ; multiples (v2.26) | ≤ 999 999 ; multiples de 2, 5, 10, diviseurs (v2.26) | ≤ 999 999 999 (pas de milliard) ; diviseurs et multiples communs (v2.26) |
| Ligne graduée | pas de 1, jusqu'à 20 puis 100 | pas de 1, 10, 100 jusqu'à 1 000 ; déduire le pas | pas de 1, 10, 100, 1 000 jusqu'à 10 000 ; fractions d'unité ≤ 1 (quarts, dixièmes…) | entiers jusqu'à 999 999 ; fractions (dén. ≤ 20, > 1) ; décimaux au centième (zoom) | décimaux au millième (zoom) ; fractions > 1 ; grands nombres |
| Représentations | dizaines/unités, comparer | fractions ≤ 1 (dén. 2, 3, 4, 5, 6, 8, 10) | fractions ≤ 1 (dén. ≤ 12), égalités | fractions décimales ↔ virgule, centièmes, arrondi à l'unité ; additionner et comparer des fractions, dès le CE1 (v2.26) | millièmes, encadrer au dixième/centième ; un nombre fois une fraction, écriture à virgule de 1/4, 3/4… (v2.26) |
| Faits numériques | tables d'addition 0-10 dans les deux sens, compléments à 10, doubles/moitiés | tables d'addition ; tables de multiplication sur l'année (1-6 et 10, puis 7, 8, toutes) | toutes les tables, deux sens | + quotients associés, 25 × 1 à 4, décompositions de 60, × 10/100/1 000 | + moitiés des impairs ≤ 15, décimal × et ÷ 10/100/1 000 |
| Calcul rapide | ±1, ±2, ±10, complément à la dizaine, + 9 = + 10 − 1 | ± dizaines/centaines, × 10, + 9/19/29, − 9, 11-19 × n | × 10, × 100, ± 8…39, × 4, × 8, 11-99 × n, complément à 100 | × 5 = × 10 puis moitié, 9 × 400, distributivité, dixièmes/centièmes sans retenue, décimal × ou ÷ 10 | décimaux (8,6 + 7,8), ± 98/99, 900 × 700, double/moitié d'un décimal, ÷ 4, ÷ 8, décimal × 5 et × 50, ordres de grandeur |
| Opérations posées | addition (fin d'année) | addition ; soustraction (cassage **ou** compensation, choix de l'école) | jusqu'à 10 000, montants à virgule ; multiplication 2-3 × 1-2 chiffres (règle des 0) | multiplication d'entiers (876 × 208), décimal × entier < 10, décimaux en colonnes, division euclidienne par 1 chiffre | décimal × entier, division décimale par 1 chiffre (au centième, reste nul) — 2 chiffres en 6e |
| Problèmes | parties-tout 1 étape, additifs 2 étapes, partage | + comparaison, multiplicatifs, mixtes 2 étapes, schéma en barres introduit | mixtes 2-3 étapes, comparaison multiplicative, produit cartésien | multi-étapes, fractions unitaires d'une quantité, données | proportionnalité (linéarité), durées (h, min, s), données, « algébriques » au schéma en barres |

| Données et hasard (`ma.donnees`) | barres, tableau à double entrée | axe gradué, totaux | échelles, tableau à compléter | courbes, « peu probable »… ; proportionnel ou pas (v2.26) | diagrammes en rond, « 3 chances sur 8 » ; deux étapes (v2.26) |

### 5.2 Français

| Axe | CP | CE1 | CE2 | CM1 | CM2 |
|---|---|---|---|---|---|
| Phonologie, lettres | syllabes, phonèmes, nom et son des lettres | (remédiation) | — | — | — |
| Fluence (cible fin d'année) | 30 sans préparation (50 après) | 70 | 90 | 110 | 120, ponctuation, liaisons, unités de sens |
| Compréhension écrite et orale | phrases et textes courts lus par l'adulte (TTS) | textes courts lus seul, explicite | inférences simples, personnages | inférences, chronologie, documentaires, consignes | textes longs, implicite, point de vue, documentaires ; genre d’un texte, bonne partie d’un document, deux documents à croiser, dès le CE2 (v2.26) |
| Écrire des mots | syllabes, mots simples | mots fréquents, invariables | irréguliers fréquents, morphologie | radical/préfixe/suffixe, mots qui se disent pareil : mer, mère, maire (v2.26) | lettres muettes, doubles consonnes, invariables, adverbes en -ment (v2.26) |
| Vocabulaire | catégories, contraires ; ordre alphabétique (v2.26) | synonymes/antonymes simples ; mots familiers (v2.26) | synonymes, familles de mots ; dictionnaire, mots soutenus, force des mots (v2.26) | polysémie, préfixes/suffixes ; mots des sciences, de l’histoire et de la géographie (v2.26) | champs lexicaux, sens propre/figuré |
| Classes de mots | — | nom, verbe, déterminant ; nom propre ou nom commun (v2.26) | + adjectif, pronom personnel sujet | + adverbe, préposition, sortes de déterminants (v2.25) | + conjonctions de coordination et de subordination (v2.25) |
| Constituants | — | sujet, verbe ; types de phrases, négation (v2.25) ; point final, « d’abord, ensuite, enfin » (v2.26) | groupe sujet, verbe, compléments ; formes de phrases (v2.25) ; paroles entre guillemets, « mais, parce que, donc », transformer une phrase (v2.26) | compléments du verbe / de phrase, COD et COI, négation au passé composé (v2.25) ; nom noyau, pronom qui remplace, nature d’un groupe (v2.26) | + attribut ; phrase complexe, épithète et complément du nom (v2.25) ; compléments de temps, de lieu, de cause (v2.26) |
| Accords GN | — | -s, -e | -x, -aux, réguliers | GN étendu | GN étendu, participe passé |
| Conjugaison | (être, avoir : observation) | présent → imparfait → futur → passé composé (être, avoir, 1er groupe) | les 4 temps + faire, aller, dire, venir, pouvoir, voir, vouloir, prendre | + 2e groupe, variations du radical (-cer, -ger, -yer, -eler, -eter), participe passé avec être, sujet éloigné ou multiple ; infinitif, auxiliaire, marques du temps et de la personne (v2.26) | + passé simple et plus-que-parfait, sujet inversé, participe passé avec avoir + COD placé avant |

## 6. Catalogue de jeux

Règles communes :
- 1 manche = 8 à 12 items (≈ 3 min).
- Formats calqués sur les Repères : QCM à 4 choix, 6 choix pour les problèmes, ligne graduée, dictées de mots et de nombres, intrus, synonyme en contexte, mot souligné, temps du verbe, sprints optionnels.
- Feedback « juicy » et aucune punition.
- Réponse par toucher ou clavier, plus la voix (Vosk) dans les jeux de lecture et de tables.

| # | Jeu | Axes | Mécanique | Motion / son |
|---|---|---|---|---|
| 1 | **La course de Caramel** (existant) | fr.fluence, fr.decodage (CP : syllabes/mots), bonus fr.comp_ecrit | karaoké contre Zip. **Zip adaptatif** : vitesse = médiane MCLM récente × 1,05, bornée par la cible de la classe. Question de compréhension en fin de course. +10 textes CM2 longs (≥ 150 mots, sans apostrophes) | existant + nouvelles anims |
| 2-3 | **Le Train des sons** (✅ v2.15 ; prévu comme deux jeux, « Les Syllabes qui dansent » et « L'Atelier des lettres ») | fr.phono, fr.lettres (CP) ; fr.decodage, fr.ecrire_syll (CE1) | chaque wagon porte un morceau de mot : compter, situer, recoller des syllabes ; le nom et le son des lettres ; écrire une syllabe ; lire un mot, le retrouver, le remettre dans l'ordre | le train arrive, se remplit et repart |
| 4 | **Le Détective du ranch** (✅ v2.19) | fr.comp_ecrit | un texte à lire en entier (25 à 250 mots, 58 textes), puis 4 questions : information, inférence, reprise (« il », « leur »), mot en contexte, ordre, idée principale ; genre du texte, bonne partie, deux documents à croiser (v2.26) ; deux gestes : toucher la phrase qui prouve la réponse, ranger trois événements ; après une erreur, la feuille va d’elle-même au passage | loupe et casquette, une patte s’allume à chaque réussite |
| 5 | **Radio Ferme** (✅ v2.16) | fr.comp_oral | le poste lit une histoire entière, que l’enfant peut réécouter, puis pose quatre questions (qui, où, quoi, quand, pourquoi, une consigne à suivre) ; après une erreur, il redit la phrase où se cache la réponse ; aucune voix possible → l’histoire se lit, sans mesurer l’écoute | le compagnon danse devant le poste |
| 6 | **Les Lettres envolées** | fr.ortho | dictée TTS répétée 2 fois ; on tape (CM) ou on attrape les lettres-ballons dans l'ordre (CP-CE1) ; Leitner sur les mots ratés | ballons → confettis de lettres |
| 7 | **Le Jardin des mots** (✅ v2.16) | fr.vocab | contraires, catégories, intrus (CP) ; synonymes (CE1) ; familles de mots (CE2) ; préfixes, suffixes, plusieurs sens (CM1) ; expressions (CM2) ; alphabet, dictionnaire, niveaux de langue, force des mots, mots des matières (v2.26) | une fleur s’ouvre à chaque réussite ; relier trois paires d’un fil (v2.17) |
| 8 | **Le Marché aux mots** (✅ v2.16) | fr.classes | le mot en valeur dans la phrase va dans le bon panier ; toucher le mot demandé, ou tous les noms (v2.17) ; l’intrus parmi quatre mots ; les sortes de déterminants (v2.25) ; nom propre, nom commun ou pas un nom (v2.26) | le mot saute dans son panier |
| 9 | **La Rivière des phrases** (✅ v2.16 ; prévu comme « Le Train de la phrase ») | fr.constituants | chaque pierre porte un morceau de la phrase : toucher le verbe, le sujet, un complément ; le pronom qui remplace, la fonction, le groupe qui se déplace ; remettre la phrase dans l’ordre, toucher tous les compléments (v2.17) ; types et formes de phrases, négation, COD et COI, phrase complexe, épithète et complément du nom (v2.25) ; relier deux phrases, transformer une phrase, nom noyau, pronom qui remplace, point final, paroles (v2.26) | le compagnon saute sur la bonne pierre |
| 10 | **Le Caméléon des accords** (✅ v2.16) | fr.accord_gn | genre et nombre d’un groupe, déterminant, pluriel, féminin, bonne forme de l’adjectif, groupe bien écrit parmi 4 ; accorder tout le groupe (v2.17) ; attribut du sujet au CM2 : « les nuits du mois d’avril restent fraîches » (v2.23) | une fois la réponse trouvée, il prend la couleur de l’accord : turquoise au masculin, violet au féminin, à pois au pluriel |
| 11 | **Le Chef d'orchestre** | fr.conjug | conjuguer en rythme (sujet sur le temps fort → terminaison) ; identifier le temps parmi 4 ; tempo progressif ; infinitif, auxiliaire, morceau qui montre le temps ou la personne (v2.26) | musiciens animés |
| 12 | **La Boîte aux nombres** (✅ v2.16) | ma.nombres, ma.denombrer | dictée de nombres, lettres ↔ chiffres, décompositions, chiffre d’un rang ; compter des colis par paquets de 10, 100 et 1 000, comparer deux collections (CP-CE2) ; préparer un colis, cartes-chiffres (v2.17) ; pairs, multiples, diviseurs (v2.26) | la lettre part dans la boîte, le drapeau se lève |
| 13 | **Le Chemin de la clôture** | ma.ligne | Caramel saute de piquet en piquet sur une clôture graduée : lire le nombre pointé ou placer un nombre ; zoom pour les décimaux ; tolérance progressive | saut en arc, zoom caméra |
| 14 | **Les Formes du nombre** (✅ v2.16) | ma.repres | comparer avec le crocodile < > ; fractions d’une tarte ou d’une barre (CE1), fractions égales (CE2) ; écriture à virgule, encadrer, arrondir à l’entier (CM1) ; millièmes (CM2) ; colorier une fraction (v2.17) ; additionner et comparer des fractions, ranger quatre nombres (v2.26) | l’ardoise se remplit, le crocodile ouvre la gueule |
| 15 | **Le Galop des tables** | ma.faits | runner rythmique : répondre avant l'obstacle ; Leitner par fait (7×8…) ; réponse au clavier **ou à la voix** (grammaire Vosk réduite aux nombres) ; mode zen sans chrono | galop, combo |
| 16 | **Pommes express** | ma.procedures | série calme de 10 ou sprint de 60 s (opt-in) ; après une erreur, la stratégie est montrée (+9 = +10−1) ; égalités à trou, suites, somme, différence, produit (v2.26) | compteur de pommes |
| 17 | **L'Atelier des opérations** | ma.operations | grille de calcul posé interactive, colonne par colonne, retenues guidées | retenues qui s'envolent |
| 18 | **Les Missions du ranch** | ma.problemes | énoncé lu (TTS) et affiché → **construire le schéma en barres** → réponse (6 choix ou clavier) ; contextes tirés de la vie du ranch ; diagrammes en barres en CM ; programme de calcul à suivre (v2.26) | barres qui se dessinent |
| 19 | **L’Horloge du village** (✅ v2.19) | ma.temps | lire l’heure, régler l’horloge en tournant les aiguilles, matin et après-midi, durées, heures de début et de fin, unités de temps, jours, mois, dates | la cloche sonne, le ciel prend la couleur de l’heure |
| 20 | **La Grange aux mesures** (✅ v2.19) | ma.mesures | comparer, lire une règle, un cadran, un verre gradué ; équilibrer une balance, verser, tirer un ruban, étirer un enclos ; choisir l’unité, convertir ; périmètres (CE2) et aires (CM1) | la balance penche, l’instrument s’approche à l’indice |
| 21 | **Les Lettres envolées** (✅ v2.20) | fr.ortho | regarder un mot, puis remettre ses lettres emportées par le vent (la copie différée du programme) ; écrire un mot entendu ; compléter un trou (« m » devant m, b, p, lettre muette…) ; choisir entre deux petits mots (a / à, son / sont) ; mots qui se disent pareil et n’ont pas le même sens (v2.26) | les lettres reviennent sur la corde à linge |
| 22 | **L’Atelier des cerfs-volants** (✅ v2.20) | ma.geo | reconnaître et construire des figures sur une planche à clous, angles, droites, symétrie, chemins, solides, patrons | chaque réussite devient un cerf-volant dans le ciel |
| 23 | **La Petite Épicerie** (✅ v2.20) | ma.monnaie | compter l’argent, payer, avec le moins de pièces possible, rendre la monnaie, comparer et écrire des prix, estimer, proportionnalité (CM) | le tiroir de la caisse s’ouvre, le client repart avec son panier |
| 24 | **Le Carnet du ranch** (✅ v2.22) | ma.donnees | compter et monter une barre, lire et comparer un graphique, compléter un tableau (à deux entrées, avec totaux), courbes (lire, placer un point, quand cela monte ou descend), diagrammes en rond et fractions, chances à la roue et au sac de billes, lancers qui ne se souviennent pas des précédents ; deux étapes dans un tableau, proportionnel ou pas (v2.26) | la page du carnet se remplit, la roue tourne, le compagnon sautille |
| — | **Le Grand check-up** | tous | positionnement adaptatif ≈ 10 min, 2-3 items par axe, aucun score affiché à l'enfant | — |

## 7. Moteur adaptatif « doux »

### 7.1 Modèle
- Par profil et par axe : `{t:θ, n:nb d'observations, last, trend}`.
- Chaque item a une difficulté `b ∈ [0;3]` sur la même échelle, relative à la classe : 2 = attendu de la classe, < 1 ≈ classe inférieure, > 2,5 = avancé.
- `p = 1/(1+e^(−1,7(θ−b)))`.
- Après une réponse `r` (1 = juste, 0,6 = juste après indice, 0 = faux) : `θ ← clamp(θ + K(r−p), 0, 3)`, avec `K = max(0,08 ; 0,4/√(n+1))`.
- Axes à composante vitesse (faits, procédures) : r = 1 seulement sous le temps « automatisé » (≈ 3 s par fait), sinon 0,8. Fluence : θ est dérivé du MCLM rapporté à la cible de la classe.

### 7.2 Initialisation
Ordre de priorité :
1. évaluation importée (θ = valeur, n = 4) ;
2. Grand check-up (n = 3) ;
3. défaut θ = 1,5 (on démarre légèrement sous l'attendu pour la confiance).

### 7.3 Choix des items et filet de sécurité
- Cible p ≈ 0,8, soit `b ≈ θ − 0,8`.
- 2 erreurs de suite → item plus facile (b − 0,5) + indice visuel.
- 4 réussites de suite → b + 0,3.
- Jamais 3 erreurs d'affilée sans aide.
- v2.26 — **le programme du moment** : deux questions par partie au plus (une dans une partie courte) portent sur une notion de l'année que l'enfant n'atteindrait pas encore, là où il a environ une chance sur deux. Sans elles, viser 80 % de réussite ne laissait presque aucune question de l'année à un enfant au niveau attendu (simulation de 20 parties de suite par compétence, à Noël, au CM2) :

| Enfant de CM2, à Noël | Questions sur le programme de CM2 | Réussite | Parties avec 4 erreurs ou plus sur 10 |
|---|---|---|---|
| au niveau attendu (θ = 2) | 9 % → 22 % | 82 % → 80 % | 6 % → 8 % |
| un peu en retard (θ = 1,5) | 1 % → 11 % | 81 % → 79 % | 7 % → 13 % |
| en avance (θ = 2,5) | 35 % → 37 % | 84 % → 83 % | 5 % → 4 % |

  Jamais en tête ni en dernier, ni juste après une erreur, ni après deux réponses ratées dans la partie ; rien en échauffement, dans un défi ou un sprint, ni pour un enfant en difficulté (θ < 1,9 à la rentrée, 1,5 à Noël, 0,9 en juin). À la première rencontre, « Regarde l'exemple » montre d'abord une question résolue.

- v2.4 — **au rythme de la classe** : le niveau demandé (jamais θ) est plafonné à ce qui est vu en classe à la date, selon le calendrier des notions (`js/content/calendar.js`) et le rythme choisi par le parent ; « 🌱 Pas encore appris » repousse une notion au mois suivant (journal v2.4, ARCHITECTURE §5.7 ter).

### 7.4 « Ma balade du jour » (≈ 15 min, réglable 10/15/20)
Quatre blocs :
1. échauffement facile sur un point fort ;
2. priorité 1 ;
3. révision espacée ou priorité 2 ;
4. récompense (course de Caramel ou jeu libre).

Poids d'un axe = `(3 − θ)^1,5 × importance × fraîcheur`. Importance par défaut ×1,3 pour fluence et faits numériques (leviers transverses). Fraîcheur : 0,5 le jour même, puis 1 + jours/7, jusqu’à 3 au bout de deux semaines ou si l’axe n’a jamais été joué (v2.22 ; plafond de 2 à une semaine avant). Jamais deux fois le même jeu de suite. Chaque axe actif est vu au moins une fois par semaine (jusqu’à la 2.15 ; v2.16 : avec un jeu par compétence, trois étapes par jour ne suffisent plus à toutes les revoir chaque semaine : au plus tard tous les 6 jours au CP, 9 au CE1, 11 au CM2, mesuré sur 28 jours ; v2.19 : 17 compétences au CM2 et 20 au CE1, soit environ deux semaines au CM2 et deux et demie au CE1 pour les points forts ; les plus fragiles reviennent plus souvent ; v2.22 : 21 compétences au CM2 et 24 au CE1, chacune revue au plus tard au bout de 10 à 13 jours selon la classe, mesuré sur 56 jours ; les deux plus fragiles restent les plus fréquentes, tous les 4 jours environ).
Règles affinées en v2.0 (revue pédagogique, simulations sur 10-30 jours) : l'échauffement **tourne** parmi les 3 meilleurs θ (de préférence ≥ 2) sans reprendre celui des 2 jours précédents ; un axe faible pris en échauffement peut revenir en révision à son vrai niveau ; la révision ne reprend pas l'axe révisé la veille ; la règle hebdomadaire porte sur une pratique **au niveau** (hors échauffement) ; un bloc de lecture en priorité ou révision compte **2 histoires** (3 pour 20 min), 1 en échauffement ou récompense.

### 7.5 Répétition espacée
Leitner à 5 boîtes (1, 2, 4, 8, 16 jours) pour : faits des tables, mots de dictée, formes verbales irrégulières, mots ratés en fluence (ex-lot 3 v11). Une clé ne monte que si sa révision était due et pas déjà faite le jour même (pas de bachotage) ; une erreur la ramène en boîte 1 ; la part d'items dus dans une manche grandit avec l'arriéré (0,4 + dues/50, plafond 0,8).

### 7.6 Remédiation invisible
Si θ < 1, le générateur puise dans le niveau inférieur, présenté comme « échauffement ». L'enfant voit des mondes et des étapes, **jamais** « CE2 » ni une note.

### 7.7 Anti-hardcore
- Aucune perte de 🍎 ni de ⭐.
- Chrono opt-in (réglage parent), affiché comme une jauge douce.
- 2 jokers-indices gratuits par manche.
- 1 gel de série offert par semaine.
- Messages d'encouragement contextualisés.

## 8. Import de l'évaluation nationale

### 8.1 Parcours
Onboarding ou espace parents → « J'ai ma fiche Repères » → choix classe + matière (détection automatique par la teinte : gris-vert = français, orange = maths) → photo via `<input type=file accept="image/*" capture="environment">` → saisie.

### 8.2 v2.0 — saisie guidée sur la photo
1. La photo s'affiche en fond semi-transparent.
2. Le gabarit officiel (§4.3) est superposé ; l'utilisateur l'aligne en 2 touches (centre = cartable, haut du cercle ⊕⊕⊕).
3. Il fait glisser chaque sommet sur la photo (aimanté à 0,1). Bouton « absent » par axe.
4. Les valeurs sont calculées par l'inverse de r(θ).

Sans photo : même gabarit, réglage axe par axe.

### 8.3 v2.1 — détection automatique (avancée de la 2.4, demandée après l'essai de la 2.0)
Dès que la photo est choisie, la fiche est lue **automatiquement, sur l'appareil** (Web Worker) : les trois cercles ⊕ / ⊕⊕ / ⊕⊕⊕ donnent le centre, l'échelle et la perspective (photo de biais, papier ondulé) ; le nombre d'axes distingue le français des mathématiques ; chaque axe est lu par la pastille blanche cerclée, le contour du polygone et la teinte ; la mention « Pas de positionnement : absence » rend l'axe absent. Les points arrivent pré-placés et le parent valide le récapitulatif. **Plan B toujours disponible** : corriger un point ou réaligner le gabarit à la main (saisie guidée v2.0) ; échec ou confiance faible → message clair, conseil de prise de vue (« reculez un peu », « posez la fiche bien à plat »…), « 📷 Reprendre la photo » et saisie guidée. La photo n'est jamais conservée.

### 8.4 Import par fichier
Format `caramel-eval` (annexe A). Les profils réels lus sur les fiches de septembre 2026 sont les fichiers `profil-*.json` locaux de Cédric, **jamais committés**.

### 8.5 Effets de l'import
- Fixe le θ initial des axes.
- Les axes « absent » sont proposés au Grand check-up.
- L'évaluation est conservée comme référence (polygone pointillé, §9).

## 9. Vue radar & progression

- **« Mes progrès »** (enfant) : deux radars (français, maths) au gabarit de sa classe. Polygone actuel plein, évaluation officielle en pointillés, étoiles qui scintillent sur les axes en progrès, libellés enfant (« Lire à voix haute 🎤 »).
- **Espace parents** (porte des adultes : code à 4 chiffres facultatif choisi par le parent, haché sur l'appareil ; sinon une racine carrée hors de portée d'un enfant ; « Code oublié ? » ; elle se referme dès qu'on revient côté enfant) — en tête, **« En bref »** (la semaine, ce qui progresse, ce qui est à travailler par rapport à l'attendu de la classe ⊕⊕, « À revoir ensemble ») ; détail par compétence replié par défaut :
  - mêmes radars avec curseur temporel (snapshots hebdomadaires) et morphing animé ;
  - détail par axe : θ, tendance, items, temps ;
  - courbe MCLM vs attendu de la classe ;
  - faits et mots à revoir.
- Snapshot automatique chaque semaine dans `snapshots[]` (plafond 104).

## 10. Profils, économie, compagnon v2

### 10.1 Multi-profils
- Sélecteur au lancement (avatars = compagnons) + bouton « Ajouter un enfant ».
- Chaque profil : prénom, genre (accords), classe, compagnon, progression.
- Bouton « Je passe en … ! » pendant l'été et à la rentrée.
- v2.2 : accueil « un seul gros bouton » (§1 principe 7) — en-tête avatar · « Bonjour {P} ! » · 🎨 (thème) · 🔒 (espace parents) ; le compagnon en grand, ses soins en icônes-jauges et UN « Jouer ▶ » qui lance l'étape du jour.
- v2.1 : l'avatar de l'accueil ouvre « Qui joue ? » : changer d'enfant en un geste (sans rien perdre : chacun sa progression, son compagnon, son thème), ajouter un enfant, aller « En famille » (§10.4).

### 10.2 Économie
- ⭐ (courses Caramel, inchangé) et 🍎.
- Gains en 🍎 : 1 par bonne réponse, +10 par séance terminée, bonus de streak v11.
- Badges de compétence par axe : bronze θ ≥ 1,5, argent ≥ 2,25, or ≥ 2,75.

### 10.3 Compagnon — direction artistique
- **Style « kawaii flat » unifié** pour les 8 espèces : tête ≈ 45 % de la hauteur, contours ronds de 3 px brun chaud `#4a2c1a`, aplats + une ombre + un reflet, grands yeux à 2 reflets, joues rosées.
- **Rig SVG commun** : groupes `body head earL earR eyes mouth tail legs[]/fins`, ancres nommées `headTop face neck back tail`. Tous les accessoires s'adaptent ainsi à toutes les espèces. `transform-box: fill-box` partout (leçon v11.2).
- **Expressions** (échange des calques yeux/bouche) : neutre, content, ravi, fier, surpris, endormi, petit creux, concentré (pendant les jeux).
- **Idle** : respiration 3,5 s, clignement aléatoire toutes les 3-6 s, oreilles et queue en follow-through (décalage 120 ms), regard qui suit le doigt.
- **Réactions** : manger (mâche + miettes), brossage (paillettes), promenade (cycle de marche), célébration (saut + vrille), câlin sur appui long.
- **Vie** (v2.1, `js/ui/companion-life.js`) : actions spontanées propres à chaque espèce toutes les 8-20 s (le chat joue avec un papillon, le dauphin saute hors du lac, le dragon bat des ailes…), regard qui suit le doigt, humeur liée aux jauges (petit creux, bâillements), sommeil de 22 h à 7 h, réactions aux soins (la nourriture vole jusqu'à sa bouche, la brosse passe sur son dos, il sort se promener et revient), câlin sur appui long ; vie légère sur tous les avatars ; tout s'arrête hors de l'écran et en mouvement réduit.
- **Scène héros** (v2.2) : sur l'accueil, le compagnon en grand ; soins en icônes dont l'anneau est la jauge ; bulle de pensée 🍎 quand il a faim ; ✓ quand un soin est déjà fait ; boutique en deux rayons avec **cabine d'essayage** (essayer avant d'acheter, pour tous les objets — choix du parent) ; « Il te manque N 🍎 » ; l'aliment à 10 🍎 s'appelle « Poire » 🍐 (une « pomme » à 10 pommes prêtait à confusion).
- **Diorama** : ciel selon l'heure réelle (lever et coucher du soleil en France, aube, crépuscule, nuit étoilée), saisons (feuilles, flocons, pétales, lucioles) ; météo et décor achetable : 2.4.
- **Évolution en 3 stades** (petit → junior → champion, à 60 puis 300 min) selon les minutes d'apprentissage cumulées, pas selon le score ; chaque évolution est fêtée une seule fois.
- **Validation** : planche contact (`tests/harness/companion.html` en Chrome headless : espèces × expressions × humeurs × stades, rangée de silhouettes noires) relue avant chaque push ; chaque espèce doit être reconnaissable en silhouette.

- v2.5 (demande du parent du 07/10/2026 : « des animaux que les enfants aiment ») : l'**ours**, le **koala** et le **chien** (un chiot) rejoignent les compagnons, dans le même style « kawaii flat ». L'ours est un **ourson en peluche debout sur ses deux pattes** (v2.5.1, à la demande du parent) : gros ventre clair, petits bras, il se dandine en marchant, lève les bras de joie, tient son repas contre lui et s'endort assis. Chacun se reconnaît au premier coup d'œil, même en avatar de 48 px : l'ours à ses oreilles rondes et à son museau clair, le koala à ses grandes oreilles duveteuses et à son gros nez noir, le chien à ses oreilles tombantes et à sa truffe au bout du museau. Le chien remue la queue (plus vite quand il est content ou qu'il mange) et tire la langue quand il est heureux. Leurs repas, du petit au régal : ours — cerises, poisson, miel ; koala — rien que de l'eucalyptus (une pousse, des feuilles, une branche) ; chien — croquettes, saucisse, os. Leurs petites actions : l'ourson renifle, tente d'attraper un papillon, savoure, pousse un petit « grrr » ; le koala bâille et savoure ; le chien renifle, gratte la terre, se trémousse.
- **Baleine** (v2.5, demande du parent du 07/10/2026) : 🐳 bleue à grosse tête ronde, gorge claire à rainures, petite nageoire, caudale à deux lobes ; elle nage dans le lac comme le dauphin et souffle un **jet d'eau** quand elle est joyeuse (action spontanée « souffle » : elle inspire puis fait jaillir une gerbe de gouttes) ; elle saute hors de l'eau et fait des bulles. Elle mange une crevette, des petits poissons 🐠, un calamar. Foulard et écharpe noués sous le menton, chapeau et couronne sur l'avant de la tête, jet d'eau derrière.
- **Oiseaux (v2.5, demande du parent du 07/10/2026 : « fais les 4 »)** : une chouette (ronde, aigrettes, disque facial clair, très grands yeux, bec crochu, ventre à chevrons), un perroquet (tête rouge, joues blanches, gros bec crochu, corps vert, ailes bleues, longue queue), un pingouin (dos bleu nuit, masque et ventre blancs, bec et pieds orange, il se dandine et ne s'envole pas) et un poussin (boule jaune duveteuse, houppette, petits ailerons). Mêmes règles que les autres compagnons (8 expressions : le bec s'ouvre pour sourire, 3 stades, portrait, 8 accessoires) ; ils sautillent en marchant (le pingouin se dandine), battent des ailes de joie, dorment la tête dans les plumes. Repas : chouette 🐛 chenille, 🦗 grillon, 🍢 brochette de grillons (jamais de souris) ; perroquet 🌻 graines, 🍌 banane, 🥭 mangue ; pingouin 🦐 crevette, 🐟 poisson, 🍣 sushis ; poussin 🌾 blé, 🌽 maïs, 🍉 pastèque. Actions : la chouette penche la tête et bâille, le perroquet chante, le poussin picore, le pingouin s'ébroue.

### 10.4 En famille (v2.1, demande du parent)
Un seul téléphone ou une seule tablette pour plusieurs enfants : chacun garde sa progression, et la famille joue ensemble.
- **Classements de la semaine** (remis à zéro le lundi) : ⏱️ minutes d'entraînement, 🍎 pommes gagnées, 🔥 série en cours, ⭐ étoiles de lecture, 🏅 défis gagnés. On ne classe **que l'effort**, **jamais le niveau** ; podiums et « Bravo à tous ! », ex aequo partout, jamais de « dernier ».
- **Concours de compagnons** : trois juges notent la croissance (stade et minutes d'apprentissage), les soins (jauges) et l'élégance (accessoires, montures) ; chaque compagnon reçoit un ruban ; le gagnant de la semaine reçoit un trophée.
- **Défi en famille** (2 à 4 joueurs, 3 ou 5 manches, à tour de rôle sur le même appareil) : tables, calcul éclair, conjugaison ou mélange ; chacun reçoit des questions **à son niveau** (tout le monde peut gagner) ; + 100 par bonne réponse, bonus de rapidité relatif au seuil de la question et de série, jamais de points retirés ; 5 🍎 de participation, + 10 🍎 et un trophée pour le gagnant ; revanche (un autre enfant commence) ; chaque réponse fait progresser l'enfant comme dans ses jeux.
- **Avec un copain** (v2.3, décision du parent du 07/10/2026, palier 1 de l'étude multijoueur) : 2 à 4 enfants, chacun sur SON téléphone, sans réseau ni Bluetooth (le Bluetooth web ne peut pas faire se trouver deux téléphones). L'hôte choisit le défi et donne un code à 4 chiffres (défi, nombre de questions, numéro de partie, chiffre de contrôle), dit par le compagnon ; les autres le tapent ; chacun reçoit ses questions à son niveau (barème du Défi en famille : les points se comparent) ; à la fin, on compare en montrant son écran. 🍎 des bonnes réponses + 5 de participation, pas de trophée. Plus tard : QR du résultat (échange du podium), sifflement (ggwave), partie en direct sur un même Wi-Fi ; appli native seulement si les stores le justifient.

### 10.5 Thèmes visuels (v2.1, demande du parent)
8 univers au choix : Caramel (l'original), Licorne, Princesse, Super-héros (générique, aucune marque), Dinosaures, Bolides, Espace, Océan. Présélection à la création du profil (Dinosaures pour un garçon, Caramel pour une fille), modifiable par l'enfant (« 🎨 Mon thème » sur l'accueil) et dans l'espace parents ; un thème par profil, appliqué dès l'ouverture. Les couleurs de réussite (vert), d'erreur douce (orange), des radars officiels et des décors naturels des jeux ne changent pas ; contrastes de texte ≥ 4,5:1 dans tous les thèmes ; v2.2 : l'habillage d'un thème reste loin de l'orange de l'erreur et n'est jamais rouge (Dinosaures ocre, Océan bleu, Bolides gris), anneau de focus ≥ 4,5:1.

## 11. Motion design & sound design

- **`js/core/motion.js`** (Web Animations API, zéro dépendance) :
  - `pop`, `squash`, `flyTo` (arc vers le portefeuille), `burst` (particules canvas), `countUp`, `shake` doux (6 px, jamais de rouge vif), `morphPolygon` (radar) ;
  - transitions d'écran à élément partagé (la carte de jeu s'agrandit en écran de jeu).
- **Courbes et durées** : overshoot `cubic-bezier(.34,1.56,.64,1)`, entrée `cubic-bezier(.22,1,.36,1)` ; durées 150 / 300 / 600 ms.
- **Moments chorégraphiés** :
  - bonne réponse : pop + paillettes + note qui monte avec la série ;
  - fin de manche : étoiles qui volent dans la jauge ;
  - badge : révélation rotative + halo ;
  - déblocage : porte de l'enclos qui s'ouvre ;
  - séance du jour finie : le compagnon danse.
- **Accessibilité** : `prefers-reduced-motion` → fondus seulement ; réglage « animations douces ».
- **Son** (synthèse WebAudio, aucun fichier) : pentatonique pour les réussites, bois doux pour les erreurs, métronome pour les jeux rythmiques, nappe d'ambiance par monde, muet mémorisé.
- **TTS** : `speechSynthesis` fr-FR, avec texte affiché en secours si aucune voix n'est disponible.
- **Voix du compagnon** (v2.2.2, `docs/ARCHITECTURE.md` §8.8) : la lecture à voix haute vaut pour tous les enfants (réglage des parents : Oui par défaut, ou Non) ; le texte reste toujours affiché. Trois voix :
  - la **voix enregistrée** : clips MP3 de Piper « siwis medium » (voix neuronale libre choisie par le parent), pour toute phrase qu'un clip couvre (consignes, encouragements, bilans fixes) : instantanée ;
  - la **voix fluide** : la même voix, calculée sur l'appareil (≈ 45 Mo téléchargés à part), pour les phrases composées (calculs, nombres, astuces, explications) et le prénom de l'enfant ;
  - sinon la **voix du téléphone** (`speechSynthesis`) ; sans elle, les clips composés en dernier recours.
- **Voix d'enfant** (v2.2.2, décision du parent du 05/10/2026, après écoute : degré 4) : Siwis rajeunie d'un facteur 1,33 (+5 demi-tons ; hauteur et timbre montés, débit de Siwis à ≈ 5 % près : Piper arrondit ses durées, comme dans l'échantillon validé), pour les clips comme pour la voix fluide ; la voix du téléphone est réglée plus aiguë.

## 12. Sauvegardes & rapports

- **Export** : fichier `caramel-<prenom>-<AAAA-MM-JJ>.json` (un profil ou tous), via Blob + `a[download]`.
- **Import** : validation de schéma, puis choix « remplacer » ou « ajouter comme nouveau profil ».
- **Rapport** : page imprimable A4 (`@media print`) → « Enregistrer en PDF ». Contenu : radars officiel vs actuel, tableau par axe, courbe MCLM, temps passé, jeux joués, faits et mots maîtrisés, 3 conseils templatés bienveillants.
- **Carte PNG** (canvas) partageable via Web Share.
- **Bilan hebdo** : carte dans l'espace parents chaque lundi.
- **Tout effacer** (v2.3, préparation des stores) : espace parents › Profils › « Effacer toutes les données de cet appareil » : double confirmation (avec « Télécharger d'abord une sauvegarde »), jamais hors connexion ; efface, pour Caramel seulement, les clés `caramel-…`, les caches (caramel-*, vosk-*, piper-tts-*), la base IndexedDB « /vosk » et le service worker, puis l'appli repart à la création d'un enfant (`docs/ARCHITECTURE.md` §8.13).

## 13. Données & migration v11 → v2

### 13.1 Schéma `caramel-v3`
```json
{ "schema": 3, "active": "p1", "migratedFrom": "v11",
  "profiles": { "p1": {
    "id": "p1", "name": "Léa", "g": "f", "classe": "CM2", "created": "2026-10-02",
    "companion": { "type": "pony", "name": "Caramel", "owned": ["pony"],
                   "equip": { "owned": [], "worn": [] },
                   "pet": { "faim": 80, "forme": 80, "joie": 80, "last": 0, "brushLast": 0, "walkDay": "" },
                   "stage": 1 },
    "wallet": { "apples": 0, "stars": { "pomme": 3 } },
    "streak": { "count": 0, "last": "", "freezes": 1 },
    "skills": { "fr.fluence": { "t": 1.5, "n": 0, "last": "" } },
    "evals": [ { "src": "reperes", "date": "2026-09", "classe": "CM2", "fr": {}, "ma": {} } ],
    "snapshots": [], "leitner": {}, "history": [], "mclm": [],
    "settings": { "sessionMin": 15, "timers": false, "sound": true, "motion": "full" } } } }
```
`history[]` est plafonné à 500 entrées. `radio` (v2.16, facultatif) : les 8 dernières histoires entendues à Radio Ferme, évitées les fois suivantes. `seen.ex` (v2.17, facultatif) : les notions dont l'exemple résolu a été montré. `companion.names` (v2.18, facultatif) : `{ espèce: nom }` des animaux qui ne sont pas l'actif. `leitner` accepte depuis la v2.18 l'identifiant d'une notion comme clé.

### 13.2 Algorithme (au boot, si `caramel-v3` est absent)
1. Lire `caramel-save-v2` (v11), sinon `caramel-progress-v1` (v1-v10).
2. Copier le brut dans `caramel-backup-v11` ; cette clé n'est jamais réécrite ensuite.
3. Créer `p1` :
   - name/g ← hero ;
   - companion ← mount + equip + pet ;
   - wallet ← apples + stars (ids d'histoires inchangés) ;
   - streak ← streak (+1 gel offert) ;
   - cas v1 seul : apples = Σ⭐ × 10 (règle v11).
4. `skills["fr.fluence"]` est estimé depuis les étoiles (faute d'historique MCLM) ; les autres axes restent non initialisés.
5. `classe = null` → écran « Bienvenue dans Caramel 2 ! Tes X 🍎 et Y ⭐ sont bien là. Tu es en quelle classe ? » + célébration.
6. Écrire `caramel-v3`. Ne supprimer aucune ancienne clé en v2.0 (nettoyage à partir de v2.4).

Contraintes : idempotent, try/catch partout. JSON corrompu → profil vierge, backup conservé.

### 13.3 Tests obligatoires
Fixtures : vide · v1 seul · v11 seul · v1 + v11 · v11 corrompu · v11 avec licorne équipée et streak de 12 jours.
Assertions : pommes, étoiles, monture, accessoires portés, jauges, streak.

### 13.4 Faire réellement arriver la mise à jour
- Service worker : cache versionné `caramel-2.x`, `skipWaiting`, bandeau « Nouvelle version — touche pour mettre à jour ».
- v2.20 (demande du parent du 24/12/2026) : l'écran de chargement installe la nouvelle version tout seul à l'ouverture, avec une barre ; seuls les fichiers changés sont téléchargés ; sans réseau, l'appli s'ouvre comme avant (ARCHITECTURE §8.4).
- Garder l'exclusion de `/models/` (modèles Vosk et, v2.2.2, Piper : la page les range dans leur propre cache).
- Caches gardés à chaque mise à jour : `vosk-model-v1`, `vosk-lib-v1` et (v2.2.2) `caramel-voix-v1` (clips de la voix) ; `piper-tts-v1` (voix fluide) ne commence pas par « caramel- » : jamais purgé.

## 14. Architecture technique

Toujours un site statique GitHub Pages, sans build, en **ES modules natifs** (le monofichier atteint sa limite).

```
index.html                 coquille + router (#/home #/play/<jeu> #/progres #/parents)
css/{base,components,motion}.css
js/main.js                 boot, migration, router
js/core/{store,profiles,migrate,adaptive,leitner,session,radar-model}.js
js/core/{speech,tts,audio,motion,rng}.js     speech = moteur Vosk v11 verbatim
js/ui/{home,companion,radar,report,import-eval,parents,onboarding}.js
js/games/<id>.js           un fichier par jeu, interface commune
js/content/{fr,maths}/<axe>.js    générateurs + banques par niveau
js/content/stories/*.js    histoires Caramel templatées (sans apostrophes ni traits d'union)
sw.js  manifest.webmanifest  icons  models/fr.tar.gz
tests/*.mjs                node : générateurs, migration, adaptatif, templating
package.json               { "type": "module" } (vérifs locales uniquement)
docs/CDC-v2.md
```

- **Interface jeu** : `export default { id, title, axes, levels, mount(root, ctx), unmount() }`, avec `ctx = { profile, nextItem(axis), report(item, r, ms), motion, audio, tts, speech, end(summary) }`.
- **Générateur** : `gen(axis, classe, b, rng) → { prompt, answer, choices?, b, meta }`, déterministe sur un `rng` seedé (tests reproductibles). Cible : ≥ 200 items distincts par axe × niveau (procédural en maths ; banques + gabarits combinatoires en français).
- **Contenu français** : banques originales par niveau (phrases à trous, GN, verbes du programme, familles de mots, textes de 80 à 300 mots + questions). La règle « pas d'apostrophes ni de traits d'union » ne vaut que pour les textes lus à voix haute (reco vocale).
- **Validation avant push** :
  - `node --check` sur chaque module ;
  - `node tests/run.mjs` ;
  - planche contact SVG ;
  - templating vérifié sur toutes les combinaisons (genre du héros × 8 montures) ;
  - migration vérifiée sur les fixtures du §13.3.
- **Perf** : précache des modules (v2.1 : ≈ 2,1 Mo non minifié, ≈ 0,75 Mo compressé, hors modèle ; alerte de `tools/precache.mjs` au-delà de 3 Mo depuis la 2.2.2, de 20 Mo depuis la 2.20 : accord du parent, et une mise à jour ne télécharge plus que les fichiers changés), chargement paresseux par jeu. v2.2.2 : 118 fichiers, 2 560 Ko le 05/10/2026 (alerte relevée de 2,5 à 3 Mo) ; hors précache : les clips de la voix (≈ 1,8 Mo, budget de 1,9 Mo vérifié par `node tools/voix.mjs --check`, téléchargés à la première écoute ou en tâche de fond) et la voix fluide (≈ 45 Mo, téléchargée à part).
- **Dépendances externes** (jsDelivr, versions figées, jamais copiées dans le dépôt) : `vosk-browser` (reconnaissance) ; v2.2.2, pour la voix fluide seulement : `onnxruntime-web` 1.22.0 (repli 1.18.0 sans mémoire partagée) et `@diffusionstudio/piper-wasm` 1.0.0 (piper-phonemize et espeak-ng, sous GPL : seul son sous-ensemble français est gardé sur l'appareil). Licences de la voix : Piper (MIT), données SIWIS (CC BY 4.0 : crédit dans À propos et dans le README), poids du modèle convertis en float16 (`tools/piper-modele.py`, `models/piper/LISEZMOI.txt`).

## 15. Plan de livraison

| Version | Contenu | Acceptation |
|---|---|---|
| **2.0 — Socle + priorités CM2** ✅ livrée le 03/10/2026 (§18) | store v3, migration, multi-profils, onboarding (classe), référentiel + gabarits CM2, saisie guidée + import JSON, moteur adaptatif + balade du jour, vue radar, export/import de sauvegarde, `motion.js` ; jeux : Caramel (Zip adaptatif + 10 textes CM2), Chemin de la clôture, Galop des tables, Pommes express, Chef d'orchestre, Atelier des opérations | les profils s'importent ; une balade de 15 min ciblée fonctionne ; les données v11 sont intactes |
| **2.1 — Compagnon vivant, radar automatique, thèmes, En famille** ✅ livrée le 04/10/2026 (§18) (priorités du parent après l'essai de la 2.0) | refonte des 8 espèces (kawaii, rig commun, expressions, accessoires vectoriels, stades), moteur de vie (attente, regard, sommeil la nuit, réactions aux soins), diorama jour/nuit ; détection automatique du radar photographié (plan B : réglage manuel) ; 8 thèmes visuels au choix (présélection à la création du profil) ; En famille (Qui joue ?, classements, concours, défi) ; audit design et espace parents revu | chaque espèce reconnaissable en silhouette ; une photo de fiche se lit sans réglage dans la plupart des cas ; aucun thème illisible ; plusieurs enfants sur un appareil sans rien perdre |
| **2.2 — Simple, étape par étape** ✅ livrée le 04/10/2026 (§18), suivie de la 2.2.1 (retours du terrain, 04/10/2026), de la 2.2.2 (la voix du compagnon, 05/10/2026) de la 2.2.3 (micro fiable, mode diagnostic, préchargement, 07/10/2026) et de la 2.2.4 (modèle de reconnaissance libre, 07/10/2026) (consigne du parent, §1 principe 7 ; proposition validée par le parent le 04/10/2026 : jury de 3 pistes, synthèse « un seul gros bouton » + voix ; voix automatique en CP-CE1, liens LinkedIn dans l'espace parents, essayage avant achat pour tous les objets de la boutique) | accueil « un seul gros bouton » (compagnon en grand, soins en icônes-jauges, « Jouer ▶ » qui lance l'étape du jour), balade enchaînée depuis le bilan, en-tête de jeu sur une ligne, bilans et Mes progrès allégés ; lecture à voix haute en CP-CE1 (consignes, indices, bilans) ; balade jamais bloquée (sans micro : autre jeu) ; pavé en paysage ; constats d'audit restants (`docs/AUDIT-DESIGN.md`) | un CP sait quoi toucher sans lire ; l'accueil tient dans un écran de téléphone ; aucune fonctionnalité perdue |
| **2.3 — Avec un copain** (décision du parent du 07/10/2026, après la 2.2.3 et la 2.2.4) | « 👫 Avec un copain » (palier 1 : code à 4 chiffres, chacun son téléphone, sans réseau) ; « Effacer toutes les données de cet appareil » ; icônes maskable et monochrome ; préparation de Google Play (pages publiques, fiche, TWA, visuels : publiés quand les mentions légales et l'adresse définitive du site seront prêtes) ; appli Android sans secours Google | deux téléphones jouent le même défi avec un code ; effacement complet vérifié |
| 2.4 — Tout le cycle 3 | Détective, Radio Ferme, Lettres envolées, Jardin des mots, Marché aux mots, Train de la phrase, Caméléon, Boîte aux nombres, Formes du nombre, Missions du ranch ; Grand check-up ; rapports PDF/PNG ; bilan hebdo ; snapshots + morphing | 9 axes français + 7 axes maths du CM2 jouables, ≥ 200 items par axe |
| 2.5 — Cycle 2 | contenus CP→CE2 pour tous les jeux ; Syllabes qui dansent, Atelier des lettres ; Caramel CP (syllabes/mots) | un profil CP jouable de bout en bout |
| **2.15 et 2.16 — Jeux pour apprendre** (demande du parent du 23/12/2026 : « 9 jeux pour apprendre contre 29 pour s’amuser ») | le Train des sons (2.15), puis Boîte aux nombres, Formes du nombre, Marché aux mots, Rivière des phrases, Caméléon, Jardin des mots, Radio Ferme (2.16) | chaque compétence des fiches, du CP au CM2, a au moins un jeu ✅ |
| 2.6 — Polish | badges, carte des mondes, décor achetable du diorama, accessibilité (police aérée, contrastes), nettoyage des anciennes clés | — |

**La suite (05/10/2026)** : publier la 2.2.2 avec l'accord du parent ; l'essayer sur les téléphones des filles, une tablette et un iPhone (voix d'enfant, voix fluide — téléchargement réel, étalonnage, délai des questions —, invitation à installer : §18, Limites) ; trancher les choix ouverts de la 2.2.2 (§18) ; puis la 2.3, avec les constats restants de `docs/AUDIT-DESIGN.md`.

## 16. Pièges & conventions

- Reprendre le CDC v11 §4 (moteur vocal, ne pas régresser) et §8 (pièges).
- Aucune donnée nominative d'enfant dans le repo ; aucun texte copié des évaluations ou des manuels.
- L'enfant ne voit jamais un niveau inférieur, une note ou un classement de niveau. Les classements « En famille » (v2.1, §10.4) ne portent que sur l'effort et l'engagement, et le défi pose à chacun des questions à son niveau.
- TTS Android : certaines voix demandent le réseau → toujours afficher le texte en secours.
- Une version = un commit `v2.x : …` ; ce CDC est mis à jour à chaque déploiement.
- Avant tout push : `node tools/precache.mjs` (liste ASSETS + version de sw.js) puis `node tools/check.mjs` (syntaxe + tests). Changer `version` dans package.json pour chaque version publiée (le nom du cache du service worker en dépend).
- Textes lus à voix haute : chaque mot doit exister dans le lexique Vosk (`tests/lexicon.mjs`) ; aucune élision possible devant un prénom (« de Inès ») ; accords du duo héros + compagnon par jetons (`{ils}`, `{tousD}`…, cf. `tplMap`).
- Expressions régulières : jamais de regard arrière (`(?<=…)`, `(?<!…)`) dans le code servi. Safari ne les lit que depuis iOS 16.4 ; avant, tout le fichier devient illisible, et les écrans qui l'importent ne s'ouvrent plus (v2.24.1, `tests/sw.test.mjs`).
- `append()` du navigateur écrit « null » à l'écran quand on lui donne une valeur vide (`h()`, lui, la saute) : `''` ou `.filter(Boolean)`.
- Caractères invisibles (espace fine U+202F, insécable U+00A0, accents combinants) : toujours en séquence d'échappement dans le code (`\u202f`), jamais en littéral.
- Polices : les fichiers Fredoka ont été modifiés (ajout d'un glyphe U+202F de 0,2 em, absent à l'origine) ; ne pas les remplacer par une version téléchargée sans refaire cet ajout.
- Bancs d'essai : `tests/harness/game.html?id=<jeu>&classe=…&theta=…` monte un jeu avec le vrai ctx et une sauvegarde en mémoire ; `window.__caramelDebug = {}` expose l'item en cours dans l'app réelle (tests automatisés). Tests vocaux : voix de synthèse Piper en faux micro (`--use-file-for-fake-audio-capture`), outil de développement hors dépôt.
- Voix du compagnon (v2.2.2) : tout texte dit a son clip quand c'est possible. Un texte de l'inventaire (`js/content/voice-lines.js`) changé → régénérer les clips (`node tools/voix.mjs`, avec Piper et ffmpeg : variables `PIPER`, `PIPER_MODEL`, `FFMPEG`), puis `node tools/voix.mjs --check` (budget 9 Mo) ; un mot que Piper lit mal se corrige dans `MAL_LUS` (`js/content/voice-lines.js`), jamais dans le texte affiché ; un réglage de voix changé (dont la voix d'enfant `YOUTH`) refait tous les clips.
- espeak-ng, embarqué par piper-phonemize, est sous GPL : jamais dans le dépôt (téléchargé depuis jsDelivr par l'appareil, seul le sous-ensemble français est gardé). Modèle Piper (MIT) et données SIWIS (CC BY 4.0) : crédit obligatoire (À propos, README, `models/piper/LISEZMOI.txt`).
- Une synthèse de la voix fluide ne s'interrompt pas : ne préparer à l'avance que ce qui sera dit (question suivante, bilan, visite guidée), jamais ce qui retarderait la phrase suivante (astuces, explications). Le découpage des phrases longues aux virgules a été essayé puis écarté : il crée des sauts de hauteur, le défaut reproché aux clips assemblés.
- Tests de la voix en Chrome headless : le service worker sert l'ancien code tant que `sw.js` ne change pas (régénérer le précache ou partir d'un profil neuf), et un ancien serveur resté lancé sur le même port sert un autre code (l'arrêter avant de relancer) ; le ralentissement du processeur de DevTools ne s'applique pas aux workers (mesurer la voix fluide sur le fil principal : `?piper=main`) ; une page gelée par CDP (`Page.setWebLifecycleState frozen`) reste cachée après `active` (simuler le retour avec `Emulation.setFocusEmulationEnabled`) ; `pkill -f` tue aussi le shell qui le lance.

## 17. Checklist de démarrage (nouvelle session)

1. `git log` (attendu : un commit `v2.2.2 : …` en tête), lire ce CDC (§1 principe 7 et §18 surtout), `docs/ARCHITECTURE.md`, `docs/JEUX.md` et `docs/AUDIT-DESIGN.md`.
2. `node tools/check.mjs` doit être vert ; ouvrir `tests/harness/game.html` pour voir un jeu isolé.
3. Recueillir le retour du terrain (téléphones des filles), corriger si besoin (`v2.2.x`).
4. Essayer la 2.2.2 sur les téléphones des filles, une tablette et un iPhone (voix d'enfant ; voix fluide : téléchargement réel, étalonnage, délai des questions ; voix du téléphone ; micro des tables pendant que la voix parle ; invitation à installer ; retour Android avec une feuille ouverte ; zone du pouce ; « État de cet appareil » donne l'essentiel en une capture), puis avec des enfants (protocole : 4 enfants sur 5 lancent la balade seuls en 1 toucher, aucun achat par erreur) ; ensuite la 2.3 (§15) et les constats restants de `docs/AUDIT-DESIGN.md`.
5. Avant le push : précache, check, `node tools/voix.mjs --check`, version, mise à jour de ce CDC (§18).

## 18. Journal de livraison

### v2.26.0 (25/12/2026) — le programme de chaque classe, complété

Les programmes de 2024 (cycle 2) et de 2025 (cycle 3) ont été relus ligne à ligne en face de ce que l'appli demande vraiment. Quarante-trois notions de plus (371 → 414), chacune à sa période de l'année, toutes dans des jeux déjà connus : aucun écran de plus.

- **Le programme du moment** : dans chaque partie, une ou deux questions portent sur une notion de l'année que l'enfant n'atteindrait pas encore toute seule (§7.3). Avant, un enfant de CM2 au niveau attendu ne voyait presque pas le programme du CM2.
- **La Rivière des phrases** : le point final (. ? !) au CE1 ; les paroles entre guillemets et « Qui parle ? » au CE2 ; relier deux phrases (« d'abord, ensuite, enfin » au CE1, « mais, parce que, donc » au CE2, « pourtant, c'est pourquoi » au CM1, « cependant, par conséquent » au CM2) ; transformer une phrase ; le nom noyau, le pronom qui remplace un complément, la nature d'un groupe au CM1 ; les compléments de temps, de lieu et de cause au CM2.
- **Le Marché aux mots** : nom propre, nom commun ou pas un nom, au CE1 ; la majuscule du premier mot est le piège. Trois paniers se rangent côte à côte : sur un petit téléphone, l'aide ne cache plus la phrase.
- **Le Chef d'orchestre** : l'infinitif du verbe, l'auxiliaire et le participe passé, le morceau du verbe qui montre le temps ou la personne. 83 explications de l'imparfait corrigées.
- **Le Détective du ranch** : 13 documents de plus (dossiers à deux documents, article, dépliant, panneau, conte, poème, fable). Reconnaître le genre d'un texte, trouver la bonne partie, croiser deux documents.
- **Le Jardin des mots** : ordre alphabétique (CP, CE1), mot à chercher dans le dictionnaire, mots familiers et soutenus, force des mots, mots précis des sciences, de l'histoire et de la géographie.
- **Les Lettres envolées** : 41 familles de mots qui se disent pareil (mer, mère, maire ; cane, canne ; plutôt, plus tôt), 13 mots invariables et 8 adverbes en -ment de plus.
- **Les Formes du nombre** : additionner, soustraire et comparer des fractions, multiplier une fraction par un entier, ranger quatre nombres. **La Boîte aux nombres** : pairs et impairs, multiples, diviseurs. **Pommes express** : égalités à trou, suites, « somme », « différence », « produit ». **Les Missions** : un programme de calcul à suivre étape par étape.
- **Le Carnet du ranch** : deux étapes au hasard (deux lancers, une pièce puis une roue), tous les résultats dans un tableau ; « Proportionnel, ou pas ? », avec des histoires pièges (40 musiciens ne jouent pas plus longtemps que 20). Des phrases, jamais un tableau de proportionnalité : le programme du cours moyen le demande.
- Restent du relevé, pour plus tard : comparer des angles, le rang et les suites qui se répètent (CP, CE1), trouver toutes les solutions d'un problème.

### v2.25.0 (25/12/2026) — la grammaire du programme, au complet

Ce que les programmes de 2025 demandent en grammaire et que l'appli ne travaillait pas encore. Aucun jeu ni écran de plus : les nouvelles questions arrivent dans deux jeux déjà connus, chacune à sa période de l'année.

- **La Rivière des phrases** : ce que fait une phrase au CE1 (donner une information, poser une question, donner un ordre), puis le nom de son type au CM1 (déclarative, interrogative, impérative) ; la phrase négative à remettre dans l'ordre (« ne… pas » au CE1, « plus » et « jamais » au CE2, passé composé au CM1, plus-que-parfait au CM2) ; la forme négative ou exclamative au CE2 ; le complément d'objet direct ou indirect au CM1 ; phrase simple ou complexe, épithète, complément du nom et attribut au CM2.
- **Le Marché aux mots** : quatre sortes de déterminants au CM1 (articles défini et indéfini, possessif, démonstratif) ; les conjonctions de subordination au CM2.
- 37 phrases de plus dans la banque (218), toutes annotées à la main. Quand une question a peu de réponses possibles, chacune sort aussi souvent que les autres : la plus fréquente ne se devine plus.
- **Téléphones courts** (iPhone 8 dans un onglet de Safari, 375 × 553 ; 360 × 560 ; 320 × 568) : quand l'aide s'affiche, tout ce qu'il faut lire reste visible. L'ardoise de l'Épicerie garde ses deux lignes, la Boîte aux nombres montre le nombre et la réponse entiers, une phrase de quatre lignes tient en entier au Marché aux mots. Sous 580 px de haut, la bulle d'aide est plus serrée et « Pas encore appris » garde seulement son dessin 🌱, dans le coin de la scène, au lieu de couvrir une phrase ou une réponse (Rivière, Marché, Jardin, Caméléon, Détective, Boîte, Atelier des formes, Horloge) ; son texte reste pour les lecteurs d'écran. À l'Épicerie, les prix se serrent à côté d'elle ; à l'Horloge, la bande de temps de l'aide passe au-dessus.
- **Anciens iPhone et iPad (avant iOS 16.2)** : ces appareils ignorent `color-mix`. Le décor de Tables et les feuilles de Pommes express y étaient noirs, l'étiquette du compagnon illisible le soir : `css/base.css` leur donne des couleurs simples.
- **Petites corrections** : deux nombres écrits pareil à comparer (« 1,1 … 1,1 ») ; « w » proposé pour le premier son de « vélo » ; « la première gare » et « la deuxième gare » l'une sur l'autre sous la frise du temps ; « COD » lu « code » par la voix fluide ; dans le problème des rencontres, « 3 de plus » devient « contre 3 nouvelles » ; au CP, plus d'étape « 10 − 0 = 10 » ; au Carnet, plus deux chances égales parmi les choix (« 1 sur 3 », « 2 sur 6 ») ni de journée qui passe de 2 °C à 28 °C ; dans les Missions, plus de « … » après un dessin déjà complet.

### v2.24.1 (25/12/2026) — les versions de la nuit relues à neuf

Trois regards neufs (moteur et jeux, maths, français) sur tout ce qui a changé depuis la 2.20.1, avant de publier. Corrigé :

- **iPhone et iPad d'avant iOS 16.4** : Safari n'y lit pas les expressions à regard arrière (`(?<=…)`). L'une d'elles, écrite pour la voix (v2.22, jamais publiée), rendait `voice-lines.js` illisible : plus aucun écran ne s'ouvrait. Réécrite à l'identique, comme quatre autres, plus anciennes, qui empêchaient déjà les Missions, les Tables, Pommes express, le Chef d'orchestre ou Lettres envolées de s'ouvrir sur ces appareils. `tests/sw.test.mjs` les refuse dans tout le code servi.
- **Le Carnet du ranch** : « 41 + 57,0 = 98 » dans l'explication d'un tableau ; une température que la courbe retraversait entre deux points ; l'aide du diagramme en rond, qui ne montrait plus la part après une question à barres ; « 838 poneys noirs » (les grands nombres comptent des visiteurs) ; sur un téléphone court, « Pas encore appris » qui cachait le haut du tableau.
- **Les Missions du ranch** : un seau de 12 litres d'eau qui pesait 3 kg ; « 1 dixièmes » ; la donnée inutile ne se glisse plus entre un pronom et ce qu'il remplace (« une selle coûte 130 €. Combien de tours a-t-elle vendus ? ») ; sur le dessin, les prix au centime s'écrivent « 5,90 € », et « … » dit qu'il y a d'autres groupes quand on en cherche le nombre ; le nom de l'animal n'y est plus coupé (« Caram… »). « Bien ! 10, 30 sachets, c'est… » se lisait comme un nombre à virgule ; « on partage en 5 pour trouver un seul cheval » (c'est le foin pour un cheval). Une sorte de problème ratée revient maintenant à coup sûr.
- **Le Caméléon des accords** : « « bocal » finit en -aux » devient « « bocal » devient « bocaux » ».
- **Conjugaison** (Chef d'orchestre, Clôture) : l'indicateur de temps ne contredit plus la phrase (« Chaque matin, tu dis bonne nuit », « Le dimanche, vous allez à l'école », « Hier, le chiot a aimé les promenades »).
- **Les Lettres envolées** : l'aide générale menait à la mauvaise réponse pour les exceptions (« bonbon », « portefeuille », « montée », « sonore ») ; elle prévient maintenant que le mot est un piège.
- **Le Train des sons** : on n'y dit plus que « tambour » fait entendre « a » ; la syllabe en trop ne s'entend plus comme la bonne (« to » pour « bateau »).
- **La Grange aux mesures, les opérations posées** : « 1 carreaux entiers », « pas de unité à casser ».
- **La chouette blanche** (histoire) : quand le compagnon est lui-même une chouette, on ne savait plus laquelle vole (« la chouette avance, la chouette vole »).
- **La bulle d'une réussite** ne s'arrête plus au « ? » d'une question citée (« À « qui est-ce qui ? »… »).
- **« null »** ne s'affiche plus au village (soin dont l'animal n'a pas besoin) ni dans le programme du CM2 de l'espace parents.

### v2.24.0 (25/12/2026) — les temps d'avant reviennent au CM2

- **Le Chef d'orchestre** : au CM2, une question sur quatre revient au présent, à l'imparfait, au futur ou au passé composé, dans les phrases du CM2 (sujet après le verbe, sujet éloigné) ; avant, le passé simple et le plus-que-parfait prenaient neuf questions sur dix.
- Conjugaison : plus aucune aide de plus de 110 signes ni explication de plus de 160, même quand le sujet est long (« les musiciens de la fanfare ») ; plusieurs centaines de phrases étaient concernées.

### v2.23.0 (25/12/2026) — l'accord de l'attribut, des questions de CM2 mieux réparties

- **Le Caméléon des accords** : accord de l'attribut avec le sujet (programme du CM2 : « appliquer la chaîne d'accords sujet/verbe, sujet/attribut du sujet »), 36 phrases avec être, sembler, paraître, rester, devenir ; d'abord un nom et son complément, puis deux noms.
- **Tirage des questions** (Caméléon, Marché aux mots, Rivière des phrases, Jardin des mots) : aucune notion ne prend plus la moitié des questions (au CM2, un tiers environ au plus) ; tout le CM2 reste au premier plan jusqu'à la fin de l'année ; en fin de CM2, les révisions du Caméléon et du Jardin ne reviennent plus aux questions du CP et du CE1.

### v2.22.0 (25/12/2026) — le carnet du ranch, vingt problèmes de plus, une voix qui dit mieux
Un jeu de plus : 23 pour apprendre.

- **Le Carnet du ranch** (CP → CM2, ma.donnees) : tableaux et graphiques, une partie entière du programme que l'appli ne travaillait pas. Au CP, on compte et on monte une barre ; au CM, on lit une courbe, on relie un diagramme en rond à des fractions, on compare des chances. 17 sortes de questions, au doigt, au clavier ou avec − et +. Au CP, tout ce qui s'affiche s'écoute.
- **Vingt sortes de problèmes de plus au CM1 et au CM2** (Les Missions du ranch : 26 → 46), prises des exemples officiels de 2025 : trajets à virgule, fraction du reste, prix d'un seul, écarts entre lots, motifs qui se suivent… Le dessin d'une mission ne coupe plus ses nombres (« 7… ») : le texte rapetisse un peu, ou ne s'écrit qu'une fois quand les parts sont pareilles.
- **Balade du jour** : une compétence qui attend pèse de plus en plus lourd, jusqu'à deux semaines (avant : une seule). Avec 21 compétences au CM2 et 24 au CE1, les deux plus fragiles prenaient toute la place. Mesuré sur 56 jours : chacune revient au plus tard au bout de 10 à 13 jours.
- **Aides et explications relues par un second regard** (1 660 questions lues en entier, français, calcul, mesures, géométrie) : aucune bonne réponse fausse. Une centaine de textes corrigés : règles dites sans leurs exceptions (« beaucoup de noms en -teur… mais on dit : une chanteuse »), raisons incomplètes (« c'est un carré : 4 côtés égaux » sans les angles droits), aides qui donnaient la réponse ou ne disaient rien. « Ours » et « nounours » ne sont plus proposés ensemble.
- **La voix du compagnon** : elle lisait à l'anglaise « ranch », « dos », « bruns », « viking », et mal « les roues », « ils jouent », « contient-elle », « sort-il ». Les 8 000 mots du contenu ont été contrôlés phonème par phonème ; une table (`MAL_LUS`) les réécrit pour la voix enregistrée et la voix fluide. 260 phrases de plus : les énoncés des missions, le Carnet.
- **Un toucher ne se perd plus** : après un glisser du doigt, le bouton touché dans les 300 ms n'était pas toujours pris (Grange aux mesures, Horloge, Formes du nombre, Jardin des mots). Corrigé (`sansElan`, js/games/exercice.js).

### v2.21.0 (24/12/2026) — des questions qui ne se devinent plus, des aides plus claires
Relecture à l'aveugle (un relecteur qui ne voit pas les réponses) des banques jamais relues : 37 histoires, le Train des sons, sept jeux de calcul ; 548 questions. Aucun calcul faux, aucune question à deux bonnes réponses. Trois sortes de défauts, corrigés :

- **Réponses devinables** : dans plusieurs jeux à choix (écritures d'un nombre, fractions, heures, durées), chaque mauvaise réponse n'avait qu'un morceau de faux ; « celle qui ressemble le plus aux autres » était la bonne jusqu'à 9 fois sur 10. Dans les histoires, la bonne réponse était la plus longue 22 fois sur 37 (4 maintenant). Les erreurs sont croisées, et `tests/devine.test.mjs` joue ces stratégies pour empêcher le retour du défaut.
- **Aides du calcul** : un indice de division faux quand le dividende a une virgule ; des aides qui donnaient la réponse, ou parlaient de retenues quand il n'y en a pas ; l'explication refait maintenant le chemin (« 13 = 10 + 3 : à partir de 10, il faut avancer de 3 petits piquets »).
- **Clavier et aide sur petit téléphone** : l'aide affichée poussait le ✓ jusqu'à 99 px sous l'écran (clôture, tables), cachait la case de réponse (missions, Pommes express) ou passait derrière les touches (missions, téléphone couché). Le clavier de ces quatre jeux tient sur quatre rangées (`.kit-4r`, ✓ à droite) et l'aide a sa vraie place. Téléphone couché, la clôture met la réponse à droite (avant, son clavier était sous l'écran) et l'aide de Pommes express ne sort plus par le haut. Mesuré dans Chrome de 360 × 640 à 412 × 915 et en 740 × 360 : après une erreur, l'aide ne couvre ni la case, ni le calcul, ni les touches, ni les boutons du haut. L'explication après deux erreurs tient elle aussi, même la plus longue : elle prend toute la colonne de droite sur téléphone couché, et les quatre étapes des missions défilent dans leur cadre (ombre s'il en reste), alors que les premières sortaient de l'écran. Pommes express et les opérations posées ne coupent plus un nombre en fin de ligne (« 600 / 000 », `longMath`). Le jeu des tables ne propose plus le micro quand le clavier n'en a pas.
- **Textes plus courts dans deux jeux** : au Chef d'orchestre, trois aides sur quatre dépassaient 110 signes (jusqu'à 250) et des explications allaient jusqu'à 384 ; elles suivent maintenant la même mesure que les autres jeux (aide 110, explication 160) : la tournure la plus complète qui tient (`firstFit`, js/core/util.js). Même règle à la clôture ; seules des explications de très grands nombres, au CM2, restent plus longues. La consigne « Mets la phrase au pluriel : choisis la bonne forme du verbe. » devient « Mets la phrase au pluriel. ».
- **Chef d'orchestre sur téléphone** : couché, la portée et l'aide à gauche, la phrase et les réponses à droite ; debout sur petit écran, l'aide prend la place de la scène au lieu de pousser les réponses hors de l'écran. Mesuré de 360 × 640 à 1024 × 768 et en 667 × 375, 740 × 360, 915 × 412 : tout tient sans défiler (à 360 × 640, l'aide la plus longue fait glisser de 25 px le haut de la portée, rien d'autre). Dans Safari sur un petit iPhone (375 × 553), l'aide la plus longue fait défiler de 56 px au plus.
- **Relecture par un second regard** (textes du Chef d'orchestre et de la clôture) : une terminaison propre à un verbe n'est plus dite comme une règle (« avec « tu », « vouloir » se termine par -x »), le CP récite le verbe entier au lieu de lire « 2e personne du pluriel », un temps composé explique aussi son participe passé (« pris », avec le s de « prise »), et « tu choisis » n'est plus demandé au passé simple. À la clôture, l'aide ne donne plus la réponse quand elle vaut un seul pas (1/6), un grand piquet franchi se compte aussi, et un partage trop dur se fait en deux temps (0,4 ÷ 4 = 0,1, puis 0,1 ÷ 4 = 0,025).
- **Missions sur téléphone** : « Dessin » reste là après une étape juste (« Bien ! 9, c'est le prix d'une brosse. Et maintenant ? »), au moment où il sert ; téléphone couché, « Pas encore appris » a sa place en haut de la carte au lieu de cacher un nombre de l'énoncé.
- **La clôture à voix haute** : 34 morceaux enregistrés. Sans voix sur l'appareil, l'aide et l'explication sont dites en entier au CP (89 % et 82 % avant), et 97 fois sur 100 au CE1 (66 et 49 avant).
- **Histoires et Train** : onze phrases plus claires ou plus prudentes (dans le brouillard, on reste sur place) ; « flocon » remplacé par crabe, cloche, glaçon et flamant ; un mot n'est demandé à l'écrit que si sa première syllabe se dit comme elle s'écrit ; « gi » redit.

### v2.20.1 (24/12/2026) — ton animal t'attend
- L'écran de chargement montre l'animal de l'enfant, avec sa tenue (accord du parent). À la première ouverture, ou si l'image est illisible : l'icône de Caramel.

### v2.20.0 (24/12/2026) — les mises à jour toutes seules, écrire, tracer et payer
Contient aussi la 2.19.0 ci-dessous (jamais publiée seule). Trois jeux de plus : 22 pour apprendre.

**Les Lettres envolées** (CP → CM2, fr.ortho) : l'enfant regarde un mot aussi longtemps qu'il veut, le vent emporte ses lettres, il les remet dans l'ordre. Après une erreur, il retourne au modèle et ne refait que les lettres manquées. Un mot mal écrit n'est jamais montré. La dictée de la semaine garde ses mots et son jeu ; c'est ce jeu-ci qui mesure la compétence.

**L'Atelier des cerfs-volants** (CP → CM2, ma.geo) : figures à reconnaître, à construire sur une planche à clous, à compléter par symétrie ; angles, droites, chemins, solides et patrons. Les figures sont tournées et de tailles variées, pour reconnaître par les propriétés et non par l'allure.

**La Petite Épicerie** (CP → CM2, ma.monnaie) : pièces et billets à poser, toute combinaison exacte est acceptée ; rendre la monnaie en complétant (3,68 → 4 → 5) ; 2,05 € et 2,50 € à ne pas confondre.

Quand deux jeux servent une même compétence, la balade prend le moins récemment joué.

- **Écran de chargement** (demande du parent : « une page de chargement qui nous permet aussi d'installer les nouvelles versions en automatique ») : Caramel, une barre, une phrase. Il cherche une nouvelle version, l'installe et relance l'appli ; sans réseau ou si le réseau n'avance plus, l'appli s'ouvre dans la version présente (ARCHITECTURE §8.4). Essayé dans Chrome : depuis la 2.18.0, deux versions de suite, hors ligne, réseau muet, coupure au milieu (reprise), `sw.js` qui change à chaque demande (une seule relance), jeu en cours, appli en arrière-plan.
- **Mises à jour légères** : une version ne télécharge que les fichiers changés (depuis la 2.18.0 : 49 sur 238) ; limite de poids portée à 20 Mo (accord du parent).

### v2.19.0 (24/12/2026) — lire comme un détective, l'heure et les mesures
**Demande du parent** : « on va devoir travailler de nouveaux jeux pour apprendre et des exercices », après la 2.18. Trois jeux que ce document prévoyait et qui n'existaient pas : 19 jeux pour apprendre au lieu de 16.

**Le Détective du ranch** (CE1 → CM2, fr.comp_ecrit)
- 45 textes écrits pour le jeu : récits, documentaires, lettres, recettes, règles du jeu, affiches, articles, dialogues, théâtre, carnets. L'enfant lit seul ; la voix ne lit que les questions, sinon on mesurerait l'écoute.
- Quatre questions par texte, la feuille toujours sous les yeux. Après une erreur, elle va d'elle-même au passage à relire ; à la deuxième, la phrase exacte est surlignée.
- Les 8 derniers textes lus ne reviennent pas (`profile.detective`).

**L'Horloge du village** (CP → CM2, ma.temps)
- L'enfant tourne les aiguilles du doigt ; elles s'aimantent sur l'heure, le quart, les 5 minutes ou la minute selon la classe.
- Lire l'heure, matin et après-midi, durées avec une bande de temps, unités, calendrier.

**La Grange aux mesures** (CP → CM2, ma.mesures)
- Poser des masses pour équilibrer la balance, verser l'eau jusqu'au trait, tirer un ruban, étirer un enclos : toute combinaison juste est acceptée.
- Lire une règle, une balance, un verre gradué ; choisir l'unité ; convertir (l'indice montre 1 m = 100 cm, jamais un tableau : le programme l'écarte) ; périmètres dès le CE2, aires dès le CM1.

**Heure et mesures ne sont pas sur les fiches Repères** : pas de branche sur le radar, mais une ligne dans « Détail par compétence » de l'espace parents, une médaille possible, et une place dans la balade.

**Relecture à l'aveugle des jeux déjà en ligne** : 710 questions (grammaire, vocabulaire, problèmes, accords) données sans leur réponse à quatre relecteurs. Aucune n'avait de mauvaise réponse attendue, mais :
- **Conjugaison** : le Chef d'orchestre proposait encore des formes qui n'existent pas (« venira », « ils voulent », « plongait »). Toutes retirées, remplacées par d'autres personnes ou d'autres temps du même verbe ; un test l'interdit désormais. Phrases bancales reprises (« Soudain, vous gagnâtes le match »).
- **Pluriels du Caméléon** : on choisit la règle (« avec un -x », « en -aux », « sans rien changer ») au lieu d'une fin de mot (« -eaus »).
- **Problèmes** : au CP et au CE1, la bonne réponse était pile au milieu de ses deux voisines dans 84 % des cas ; 4 % maintenant, et elle tombe à toutes les places. Cinq énoncés peu réalistes réécrits (une poule qui pondait 30 œufs par semaine), blé et lait en alternance, donnée inutile plus variée, « somme et différence » demande aussi la plus grande part.
- **Grammaire** : « Qui fait l'action ? » n'est plus demandé pour une chose ni pour être et avoir ; jamais la « fonction » d'un verbe au cycle 3. **Vocabulaire** : l'intrus se cherche parmi des mots sans article (un seul « un » le trahissait).
- **Tous les jeux à choix** : une réponse de plus de 18 lettres s'écrivait seule en plus petit, et c'était souvent la bonne ; toute la grille prend maintenant la même taille.

### v2.18.0 (24/12/2026) — l'erreur qu'on rattrape, un nom pour chaque animal
**Demandes du parent** : « continue d'améliorer ces jeux » ; « on doit pouvoir donner un nom différent à nos animaux depuis le village » ; « dans la boutique je vois tous les animaux avec les effets de mon animal principal, c'est faux ».

**L'erreur qu'on rattrape** (jeux pour apprendre, sauf Radio Ferme, les tables et la conjugaison qui ont déjà leur révision)
- Une notion manquée revient deux questions plus loin, avec une autre question. Réussie du premier coup : « Cette fois, tu l'as ! » ; le bilan compte les erreurs rattrapées. Deux retours par partie au plus, jamais en défi.
- Elle revient ensuite 1, 2, 4, 8 puis 16 jours après, tant qu'elle n'est pas acquise. La balade du jour lui garde une place.
- Espace parents, « À revoir » : un groupe « Notions » les nomme.

**Un nom pour chaque animal** : au village, toucher un animal puis « ✏️ Son nom ». Son nom s'affiche sous lui, dans sa bulle, à la boutique, et à l'accueil quand il suit l'enfant. Un animal jamais nommé porte le nom de son espèce ; celui qui suivait l'enfant garde le sien.

**Boutique** : chaque animal y porte sa propre tenue ; un animal qu'on essaie arrive sans les habits du principal.

**Corrections** : au Jardin des mots, les fleurs ne se rouvrent plus toutes à chaque réponse ; au Marché aux mots, le mot reste visible jusque dans son panier.

### v2.17.0 (24/12/2026) — faire, et pas seulement choisir
**Demande du parent** : « continue d'améliorer ces jeux », après la 2.16. Radio Ferme n'a pas bougé : la famille la relit.

**Un exercice à manipuler dans six jeux**
- **Formes du nombre** : colorier 3/4 d'une tarte, 7/4 de barre ou 0,8, part par part ou en glissant le doigt (CE1 → CM2).
- **Boîte aux nombres** : préparer un colis de 58 pommes avec des sachets et des pommes seules, parfois sans les sachets de 100 (CP → CE2) ; former le plus grand ou le plus petit nombre avec des cartes (CE2 → CM2).
- **Marché aux mots** : toucher tous les noms, tous les verbes, tous les adjectifs… de la phrase.
- **Rivière des phrases** : remettre la phrase dans l'ordre (dès le CE1), puis le compagnon la traverse ; toucher tous les compléments (CE2 → CM2). Onze phrases de plus.
- **Caméléon des accords** : accorder tout un groupe en touchant ses mots (dès la fin du CE1, quand l'adjectif est vu en classe) ; 343 groupes.
- **Jardin des mots** : relier trois contraires, trois mots de même sens ou trois mots de la même famille, en touchant ou en tirant un fil.

**« Un exemple d'abord »** : la première fois qu'une notion arrive (année en cours ou précédente), une question se résout sous les yeux de l'enfant, puis « À moi ! ». Une fois par notion, deux par partie au plus.

**Jamais de mot inventé** (demande du parent du 24/12) : tous les mots montrés existent, même dans les mauvaises réponses ; `tests/accord-gn.test.mjs` le vérifie pour le Caméléon, le seul jeu qui fabriquait des formes.

**Téléphone couché** : la scène prend plus de largeur quand tout s'y passe ; mesuré à onze tailles d'écran.

### v2.16.0 (24/12/2026) — sept jeux de plus pour apprendre
**Demande du parent** : « on va devoir travailler de nouveaux jeux pour apprendre et des exercices, car on a 9 jeux pour apprendre contre 29 pour s'amuser ». Après le Train des sons (2.15), sept jeux d'un coup : seize en tout, et plus aucune compétence des fiches, du CP au CM2, sans son jeu.

**Maths**
- **La Boîte aux nombres** 📮 (CP → CM2) : le courrier arrive avec des nombres. Les écrire sous la dictée, les lire en lettres, les décomposer, trouver le chiffre des centaines ; au CP, au CE1 et au CE2, compter des colis par paquets de 10, de 100 et de 1 000. Du nombre 20 en début de CP aux millions au CM2.
- **Les Formes du nombre** 🥧 (CP → CM2) : un stand de tartes. Comparer des nombres avec le crocodile, reconnaître une fraction sur une tarte ou une barre, trouver deux fractions égales, passer à l'écriture à virgule, encadrer, arrondir à l'entier.

**Français**
- **Le Marché aux mots** 🧺 (CE1 → CM2) : la nature des mots. Ranger le mot en valeur dans le bon panier, toucher le mot demandé dans la phrase, trouver l'intrus.
- **La Rivière des phrases** 🏞️ (CE1 → CM2) : chaque pierre porte un morceau de la phrase. Toucher le verbe, le sujet, un complément ; le compagnon saute sur la bonne pierre.
- **Le Caméléon des accords** 🦎 (CE1 → CM2) : accorder le déterminant, le nom et l'adjectif. Une fois la réponse trouvée, il prend la couleur de l'accord (turquoise au masculin, violet au féminin, à pois au pluriel).
- **Le Jardin des mots** 🌻 (CP → CM2) : contraires, synonymes, familles, préfixes, sens d'un mot selon la phrase, expressions ; 903 questions. Une fleur s'ouvre à chaque réussite.
- **Radio Ferme** 📻 (CP → CM2) : 44 histoires inventées pour Caramel. On écoute, encore une fois si l'on veut, puis quatre questions ; après une erreur, la radio redit la phrase où se cache la réponse. Sans voix possible, l'histoire se lit à l'écran.

**Au programme, au bon moment** : chaque notion entre à la période où elle se travaille en classe (programmes de 2024 et 2025, fiches Repères ; tableaux en tête de `js/content/**`), au rythme choisi par le parent, et « 🌱 Pas encore appris » la repousse. Exemples : l'adjectif en fin de CE1, l'adverbe au CM1, la préposition au CM2 ; l'arrondi au dixième attend la 6e, donc jamais ici.

**Un seul déroulé** : une erreur donne un indice, la deuxième montre la réponse et l'explique. Les sortes de questions varient : jamais trois fois de suite la même quand une autre est possible.

**Dans la balade** : les nouvelles compétences y entrent. Un CM2 en travaille maintenant 14 (7 avant) : elles tournent sur une dizaine de jours, les plus fragiles plus souvent. Le radar « Mes progrès » se remplit en entier, la mention « bientôt » disparaît.

**À l'écran** : tout tient sans défiler, téléphone debout ou couché et tablette ; quand la place manque, c'est le décor qui rétrécit, jamais la phrase (vérifié à onze tailles d'écran). **Aucun mot qui n'existe pas** (demande du parent, 24/12) : une mauvaise réponse est toujours un vrai mot ; pour un pluriel particulier, l'enfant choisit seulement la fin (« un cheval, des chev… » : -al, -als ou -aux). `tests/accord-gn.test.mjs` le vérifie pour les accords.
**Corrigé au passage** : dans le Train, le dernier wagon des longs mots (« té-lévision ») était coupé ; dans tous les jeux, la voix ne parle plus quand le téléphone est verrouillé, et retoucher ✓ sur le même nombre faux ne compte plus une deuxième erreur.

### v2.15.0 (23/12/2026) — le Train des sons
**Demande du parent** : « on va devoir travailler de nouveaux jeux pour apprendre et des exercices, car on a 9 jeux pour apprendre contre 29 pour s'amuser ». Sur 21 compétences du radar, 12 n'avaient aucun jeu ; les plus démunis étaient les CP et les CE1, sans rien pour les sons, les lettres et les syllabes. Premier d'une série.

**Le jeu** : le compagnon conduit une locomotive, chaque wagon porte un morceau de mot. Le panneau de la gare montre ou fait entendre le mot (le toucher = réécouter) ; quand c'est juste, les wagons se remplissent, le mot est redit et le train repart.
- **CP, à l'oreille** : compter les syllabes, dire dans quel wagon on en entend une, trouver ce qui commence ou finit pareil, le même premier son, recoller des morceaux. **CP, les lettres** : leur nom, la petite et la grande, la première lettre d'un mot, la lettre ou le son qui manque (« ch », « ou », « eau »).
- **CE1** : écrire le début d'un mot avec des lettres, lire un mot et toucher son image, trouver le bon mot, remettre les syllabes dans l'ordre.
- 139 mots en images, 370 enregistrements de la voix du compagnon : mots, lettres et syllabes isolées, prononciation vérifiée phonème par phonème (« dan », « to » et « é » seuls étaient mal lus).
- La découpe des silences mangeait la consonne finale des mots courts (« coq » devenait « co », « porte » « por ») : une consonne faible au bord compte maintenant comme de la voix (`shape`, tools/voix.mjs). Les clips d'avant ne changent pas (« sept » et « huit » avaient bien leur « t »).
- Sons coupés : seules restent les questions qui se comprennent sans rien entendre, et le mot s'écrit sous l'image.

**Dans la balade** : les quatre compétences y entrent (échauffement, priorité, révision) ; un CP qui ne lit pas encore a enfin un jeu de français. En partie libre, les deux compétences de la classe alternent. Le jeu disparaît à partir du CE2.

**Un second cheatcode** (demande du parent : « ajoute un cheat code POMME1000, il ajoute 1000 pommes au compte ») : dans l'espace parents, au même endroit que FAMILLE, POMME1000 ajoute 1 000 pommes à l'enfant affiché, à chaque fois qu'on le tape. C'est un cadeau : il ne compte pas dans les pommes gagnées de la semaine (classements « En famille »).

### v2.14.0 (23/12/2026) — un village en sept milieux, de vrais bâtiments, un menu qui se lit
**Demande du parent** : « améliore l'espace village pour avoir des zones plus marquées selon les animaux (aquatique, forêt, savane, banquise…), améliore les bâtiments, que ce soit animé, et améliore le menu des exercices et des jeux ».

**Le village** : le chemin traverse sept milieux, chacun avec son sol, son panneau, sa grande construction et ses décors : la ferme (moulin), la forêt (arbre-cabane), la banquise (igloo, trou d'eau), le pays magique (château), la savane (baobab), la jungle (cascade), le lagon (phare, mer). Les 28 animaux ont chacun le leur : la baleine à la banquise, le lion dans la savane, le dauphin au lagon. Ils y vivent, y dorment (devant la cabane-dodo pour les plus proches) et y rentrent après un soin. L'animal actif, lui, rejoint l'enfant quand il se déplace, en suivant les cases du chemin comme un pion.
- **Animé** : ailes du moulin, cascade, vagues, neige, papillons, feuilles, oiseaux, voilier ; fumées, linge, balançoire et bulles des bâtiments. Le soir, un voile bleu, des fenêtres qui s'allument, des lucioles, le faisceau du phare et les guirlandes. Seul ce qui est à l'écran bouge ; rien ne bouge en mouvement réduit.
- **Bâtiments** : les treize et les terrains redessinés pour qu'on devine leur rôle sans lire (bonnet de nuit, baignoire au canard, toque de chef, montgolfière). Chaque niveau garde ses fanions, puis ses lumières, ses pots de fleurs et son étoile.

**Le menu « Choisis ton jeu »** (accueil, village) : une seule longue liste devient deux onglets. **✏️ Exercices** : les huit exercices rangés en Français et Maths, chacun avec un vrai dessin qui dit ce qu'on y fait, puis « Avec un copain ». **🎪 Jeux** : trois tuiles par rangée (cinq sur grand écran), l'animal dans son milieu, avec sa tenue et ses ⭐ déjà gagnées, dans l'ordre du village ; l'ombre du prochain animal à adopter 🔒. Le 💛 de l'accueil et le chapiteau du village ouvrent les Jeux, le reste ouvre les Exercices ; l'école et la récompense gardent une simple grille d'exercices.

**Corrigé au passage** : au repos ou la nuit, avec plus de huit animaux, seul l'actif dormait ; le titre du village était coupé à 320 px.

### v2.13.0 (23/12/2026) — une vraie garde-robe
**Demande du parent** : « ajoute plus de décorations pour les animaux, actuellement il en existe moins d'une dizaine, c'est trop peu ». **Livré** : 43 accessoires au lieu de 8 (de 30 à 200 🍎), qui vont aux 28 animaux, éveillés ou endormis :
- **Tête (12)** : casquette, bonnet à pompon, béret, chapeau de paille, chapeau de fête, couronne de fleurs, bonnet de Noël, toque de chef, chapeau de pirate, chapeau de magicien, casque de viking, couronne ;
- **Yeux (6)** : lunettes rondes, de soleil, en cœur, en étoile, masque de héros, masque de plongée ;
- **Cou (6)** : foulard, clochette, nœud papillon, collier de fleurs, écharpe, collier de perles ;
- **Dos (10)** : sac à dos, couverture étoilée, selle dorée, cape de héros, carapace de tortue, fusée ; ailes de papillon, de fée, d'ange, de dragon ;
- **Queue (4)** : nœud, grande fleur, rubans arc-en-ciel, ballon ;
- **Magie (5, nouvel emplacement)** : bulles de savon, petits cœurs, flocons de neige, papillons, poussière d'étoiles, qui flottent autour de lui.

La boutique range les habits par partie du corps, une seule montrée à la fois ; l'accessoire dessiné remplace l'emoji (boutique, bouton « Acheter », feuille de tenue du village, rangée de la même façon au-delà de neuf habits). Chaque accessoire a sa réplique enregistrée. Élégance du concours familial plafonnée à 600 points (autant que la croissance) : la garde-robe ne décide pas seule du gagnant. Corrigé au passage : pendant le préchargement ou « Encore 5 minutes », la scène cachait le haut de la boutique. Le code FAMILLE (v2.12.1), retapé, ajoute les nouveaux accessoires.

### v2.12.1 (23/12/2026) — un cheatcode pour les parents
**Demande du parent** : un champ « Cheatcode » dans l'espace parents (Réglages de l'enfant). Le code FAMILLE débloque pour cet enfant tous les animaux, les accessoires et les décors du village au niveau 3 (`unlockAll`, js/core/village.js). Pommes, progrès et temps d'apprentissage inchangés ; niveaux des mini-jeux non débloqués. Sept bâtiments pour six terrains : le parc reste dehors si l'enfant ne l'avait pas construit.

### v2.12.0 (23/12/2026) — douze animaux de plus, chacun son jeu
**Demande du parent** (22/12/2026) : panda, crocodile, panda roux, flamant rose, hippopotame, serpent, loup, tigre, lapin, cochon d’Inde, kangourou et girafe, « pour chacun son univers, son jeu, ses sons ». 28 compagnons, 28 mini-jeux. Chaque nouveau : dessin animé (3 stades, humeurs, accessoires), menu de trois aliments (six nouveaux aliments), gestes, cri quand on le caresse (`js/content/cries.js`), phrases dites par la voix du compagnon. Et son mini-jeu de 6 niveaux avec une fin : La Forêt de Bambous (panda), Les Lanternes du Temple (panda roux), Croco-Taxi, Ballon-Mare (hippopotame), Le Long Serpent, La Boule qui Roule (cochon d’Inde), La Meute sous la Lune (loup), De Liane en Liane (tigre), Le Ballet du Lagon (flamant rose, un seul ordre à la fois), Le Long Cou (girafe), Le Grand Potager (lapin), Le Grand Bond (kangourou) ; décor, musique et cri à lui, joystick et un bouton. Réglage : un robot maladroit gagne le niveau 1 à tous les coups et le niveau 6 plus d’une fois sur deux. **Village** : 16 animaux affichés au plus, l’actif toujours, les autres chacun leur tour selon le jour (`villageTypes`). Budget hors ligne : 4 Mo. Reste à faire par le parent : essai sur un vrai téléphone, écoute des musiques.

**Passe de qualité** (demande du parent du 23/12/2026 : « une passe d’amélioration sur les dessins pour que les personnages, les jeux, les animations soient quali ») :
- **Dessin** : les 16 anciens jeux et le koala redessinés dans le style des compagnons (décors à plusieurs plans, saisons ou moments du jour selon le niveau, personnages, boss et objets animés), les 12 nouveaux retouchés. Bandeau clair, pages de titre, pause, victoire et fin aux couleurs de l’appli, avec le vrai compagnon de l’enfant et sa tenue. Bords d’écran en halo doux.
- **Fluidité** : décors peints une fois à l’échelle de l’écran, puis recopiés. Jusqu’ici les jeux se mettaient en pause dès 3 ms de calcul par image et tournaient à 30 images par seconde sur beaucoup de téléphones ; la pause ne vient plus qu’au-delà de 14 ms.
- **Lecture** : textes du jeu une fois et demie plus grands, qui ne se chevauchent plus ; mots entiers et tutoiement partout (fini « Vit+1 », « RENARD KO », « MégaRugi ») ; un mot par bouton ; barre du boss avec un cran par coup.
- **Jouer sans stress** : la partie attend le premier geste de l’enfant, les commandes appellent son pouce. La licorne retombe sur un ruban d’arc-en-ciel, le poney pardonne deux notes sur trois aux niveaux 1 et 2 (une sur deux ensuite), plusieurs hyènes n’effraient plus les lionceaux plus vite qu’une. Un test le garantit : sans rien toucher, aucun jeu ne se perd en moins de 6 secondes, à aucun niveau.

Tests : 82 pour les mini-jeux (dont étiquettes, messages, décors, coupures de ligne, temps de réaction), 72 fichiers pour l’appli.

### v2.11.0 (22/12/2026) — le dragon à 20 niveaux, l'ours plus simple
**Demandes du parent.** **Dragon** (« très bien comme ça », mais beaucoup plus de niveaux, de boss et de monstres mieux défendus) : niveaux 1 à 6 inchangés, 14 niveaux de plus. Trois nouveaux boss : Reine de Glace (bulle à casser, qui revient), Golem de Pierre (un tir, même fort, compte pour un), Dragon d'Ombre (disparaît et change de place) ; jusqu'à 4 boss à la suite (`DRAGON_BOSSES`, levels.ts). À partir du niveau 7 une rafale compte pour un coup contre les boss ; casques sur les chauves-souris (niveau 8) et les diablotins (niveau 11), dorés dès le niveau 15. Réglé par simulation : 4 à 12 s par boss. **Ours** (trop compliqué) : 3 rochers au lieu de 5 ; les saumons montent plus haut et retombent doucement (plus de 2 s à portée, contre 1,5 s de saut en tout) ; pas de crabe au niveau 1, puis moins souvent, jamais sur le rocher d'un saumon ; but de 10 à 20 saumons. Tests : games.test.ts.
**Joystick** (demande du parent : remplacer le clavier virtuel, intégrer les commandes à l'écran) : joystick et bouton rond transparents posés sur le jeu, dans 13 des jeux à moteur commun ; même habillage pour le koala, qui avait déjà le sien. La caméra ne réserve plus de bande aux touches (`UNDER_CONTROLS`, view.ts) : terrain plus grand debout, entier en largeur couché. Directions dans `stick.ts` (zone morte, diagonales, une seule direction à la fois au labyrinthe) ; ours et cheval : gauche-droite seulement, un cran de plus toutes les 0,45 s si on maintient. Poney et perroquet gardent leurs touches de couleur, une par note.

### v2.10.0 (22/12/2026) — des niveaux, une victoire, et la joie du compagnon
**Demandes du parent** : trop de lignes de boutons à l'accueil, la boutique n'est pas un soin ; des mini-jeux à niveaux, avec une fin et une page Victoire animée ; un indicateur de joie que les jeux font monter. (1) **Accueil** : trois lignes sous la scène au lieu de cinq. 🏡 Village et 🛍️ Boutique sont posés dans les coins bas de la scène ; la rangée des soins devient 🥕 🧽 🚶 💛 ; 📈 est à côté des pierres ; « 📝 Devoirs » n'apparaît qu'une fois le temps de jeu fini. (2) **💛 Joie** : l'anneau montre la jauge `joie`, le toucher ouvre la feuille des jeux. Mini-jeu gagné : +20, perdu : +8, partie d'apprentissage finie : +8 (`PET.LEARN`, `cheer` dans js/core/care.js). La page des jeux note ses points dans `caramel-mini-joie:<profil>`, versés au retour par js/core/mini-time.js. (3) **Niveaux** : 6 par jeu (`minijeux/koala/src/games/levels.ts` : phrase, but, niveau de départ), ouverts un par un, tous ouverts au paddock ; boss à mi-chemin aux niveaux pairs, à vaincre pour gagner ; 1 à 3 étoiles selon les vies gardées. Koala : 4 niveaux (jours 3, 5, 7, 9) avec la même famille. (4) **Victoire** : confettis, étoiles une par une, l'animal saute (rien ne bouge si l'appareil demande moins d'animations), puis « Niveau suivant ». Une défaite dit « Presque ! ». Deux phrases de la visite guidée réenregistrées. Tests : games.test.ts, simulation.test.ts, tests/playtime.test.mjs.

### v2.9.5 (22/12/2026) — trois pistes au paddock, le dragon bien en main
**Demandes du parent.** **Paddock en Rythme** : 3 pistes au lieu de 4 (mélodies réparties sur 3 pistes, une hauteur = une piste) ; avant de jouer, on choisit sa musique (8) et son niveau : Facile (sans ronces ni accords), Moyen, Difficile (jusqu'à 3 notes) ; la difficulté reste dans son niveau quand les mélodies s'enchaînent ; « Changer de musique » dans la pause et à la fin ; couché, la touche du milieu est sous les deux pouces ; plusieurs doigts posés sur les pistes comptent tous. **Dragon** : le doigt déplace le dragon d'autant qu'il glisse (`fingerDrag`), la vue peut bouger sans le faire partir, et doigt posé = tir continu ; cumul des pouvoirs réduit (`DRAGON_CAP`) ; geysers de lave retirés ; le Roi Magma prévient (cible jaune) puis fonce toutes les 5 à 7 secondes. **Tous les jeux** : un 2e doigt levé ne coupe plus le premier ; un doigt posé entre deux touches prend la plus proche.

### v2.9.4 (22/12/2026) — les mini-jeux en grand, et le téléphone couché
**Demandes du parent** : la vue des mini-jeux est un tout petit encart sur mobile ; puis, dans la passe d'améliorations, les trois premiers points. (1) **Plein écran** : le terrain garde ses 720 × 640 unités, une caméra (`minijeux/koala/src/games/view.ts`) le cadre sur tout l'écran et suit l'animal ; elle recule pour montrer le boss. Le poney joue sur des pistes plus écartées. (2) **Temps de jeu** : les mini-jeux comptent dans la limite du jour. La page des jeux note son temps dans `caramel-mini-temps:<profil>`, `js/core/mini-time.js` le range dans `profile.miniPlay` au retour ; le temps restant est passé dans l'adresse (`&left=`, minutes). Limite atteinte : plus de nouvelle partie ; la partie en cours se finit, 5 minutes au plus. Ce temps n'entre pas dans les minutes d'apprentissage. (3) **Hors ligne** : `sw.js` garde les mini-jeux (environ 1 Mo) en arrière-plan à l'ouverture de l'appli, hors `ASSETS`. (4) **Téléphone couché** (hauteur ≤ 500 px) : accueil, balade et missions en deux colonnes, « Jouer » toujours visible.

### v2.9.3 (16/12/2026) — le paddock à deux doigts
**Demande du parent** : le jeu de musique du cheval (poney, « Paddock en Rythme ») est trop difficile ; sur téléphone on joue à deux doigts au plus, 3 notes ensemble seulement aux niveaux avancés. Avant le niveau 6 (`PONEY_THREE_NOTES_LEVEL`), jamais plus de 2 notes ensemble, ronces comprises (elles se voient comme des notes) ; les accords à 2 notes restent dès le niveau 4 ; une ronce ne tombe plus sur une note à taper. Test : minijeux/koala/src/games/games.test.ts.

### v2.9.2 (16/12/2026) — les jeux des animaux au doigt
**Demande du parent** : adapter les jeux au téléphone et améliorer le multi-touche, qui gênait parfois le jeu. Jeux d'arcade : chaque doigt est suivi par son groupe de touches (croix, action, pistes du rythme) et peut glisser d'une touche à l'autre sans se relever ; zoom, défilement, menu d'appui long et surlignage bloqués (un 2e doigt faisait annuler les touches tenues) ; touches plus grandes ; en paysage, le jeu prend toute la hauteur et les touches passent sur les côtés. Koala : plus de touches de clavier affichées sur écran tactile ; en paysage, interface allégée et joystick plus petit.

### v2.9.1 (16/12/2026) — un jeu pour chaque animal
**Demande du parent** : intégrer sa nouvelle version des mini-jeux (AI Studio) : un menu et 16 jeux, un par animal. Une seule page `jeux/koala/index.html?game=<jeu>&p=<profil>` (sources `minijeux/koala/`) ; `MINI_GAMES` (js/games/index.js) relie chaque animal de Caramel à son jeu. La feuille « Choisis ton jeu », à l'accueil (🎲) comme au village (🎪), montre le jeu de chaque animal adopté et une seule tuile 🔒 « D'autres jeux d'animaux » (« Adopte un nouvel animal à la boutique : il apporte son jeu ! »). Depuis Caramel, le jeu s'ouvre directement (pas de menu des animaux) et ses boutons de sortie disent « Retour au village » ; scores, niveaux et partie du koala propres à chaque enfant (`minijeux/koala/src/games/caramel.ts`). Mêmes limites qu'en 2.9.0 (hors temps de jeu du jour, hors précache).

### v2.9.0 (13/12/2026) — les vrais mini-jeux des animaux : la Canopée des Koalas
**Demande du parent** : de vrais mini-jeux dans la section jeux ; adopter un animal débloque son jeu. Premier jeu : « La Canopée des Koalas » (fait avec AI Studio ; React + Vite, sources `minijeux/koala/`, compilé par `npm run build` vers `jeux/koala/`, page à part). Au village, 🎪 Les jeux montre la tuile du mini-jeu de chaque animal possédé (`MINI_GAMES`, js/games/index.js) ; le jeu reçoit `?p=<profil>` (une partie par enfant) et son bouton « Retour au village » ramène à `#/village`. Retiré du jeu d'origine : le « Monde 3D » (Genie 4, serveur et clé Gemini payante) ; polices de Caramel au lieu de Google Fonts. Limites : le temps passé dans le mini-jeu n'entre pas dans le temps de jeu du jour (la tuile est grisée une fois la limite atteinte) ; hors précache, en ligne au premier lancement.

### v2.8.1 (13/12/2026) — chaque animal a sa tenue
**Demande du parent** : « décorer les animaux indépendamment des autres ». `companion.equip.looks = { espèce: [ids] }` garde la tenue des animaux non actifs (`equip.worn` reste celle de l'actif) ; changer d'animal (`switchActive`, js/core/profiles.js) range la tenue de l'un et reprend celle de l'autre ; au village, chaque animal porte sa tenue et « 🎀 Habiller » ouvre sa feuille. Un objet acheté une fois habille autant d'animaux qu'on veut.

### v2.8.0 (13/12/2026) — bâtir son village, 30 dictées et 20 poésies par classe
**Demande du parent** : une trentaine de dictées et une vingtaine de poésies par classe ; au village, « créer son univers » en achetant des bâtiments avec les pommes. Bibliothèque : 150 dictées et 100 poésies du domaine public (sources tools/library/*.txt, générateur tools/library/build.mjs : ids stables, ajouter à la fin ; textes à faire relire). Village : 6 terrains à bâtir 🚧 le long du chemin, ouverts au fil du temps d'apprentissage (0, 0, 30, 90, 180, 300 min) ; bâtiments de soins à construire (cabane-dodo, bain moussant, cantine, aire de jeux, parc ; 80 à 200 🍎) et décors (fontaine, jardin) ; « ⬆️ Améliorer » 3 niveaux (niveau 2 : +1 usage gratuit par jour ; niveau 3 : gains ×1,5) ; le plateau grandit et défile ; nouvelles sortes de soins `sleep` et `play` (js/core/care.js) ; données `profile.village` (js/content/village-data.js, js/core/village.js).

### v2.7.0 (13/12/2026) — la bibliothèque et le village
**Retours de familles** : plusieurs dictées et poésies, une bibliothèque, des textes déjà prêts ; un « univers » autour des compagnons. Choix du parent : bibliothèque commune à la famille (`data.library`, js/core/library.js), chaque enfant reçoit une copie de ce qu'il travaille (`src`) ; 30 dictées prêtes (6 par classe) et 20 poésies du domaine public (js/content/library-fr.js, à faire relire) ; « 🏡 Mon village » (#/village, écran à part, js/ui/village.js) : tous les animaux possédés y vivent, les bâtiments mènent aux jeux, à la maison (soins), à la boutique, à la balade, à l'école (devoirs) et à la place (en famille) ; jauges communes, « ⭐ Il me suit » change l'animal actif.

### v2.6.3 (10/10/2026) — les pages publiques
Mentions légales complètes (Manica Labs, SAS au capital de 1 000 €, 999 397 490 R.C.S. Grenoble, TVA FR82 999 397 490, siège 11 avenue Paul Verlaine 38100 Grenoble, contact hello@manica.fr et téléphone, directeur de la publication Cédric Delalande) : les pages publiques (confidentialité, mentions légales, aide, licences) sont publiées sur caramel.manica.fr et liées depuis l'espace parents › À propos (`PAGES_READY`). La préparation Google Play (store/ : fiche, appli Android `fr.manica.caramel`, visuels, captures) entre dans le dépôt ; restent pour Play : compte Play, clé de signature, empreintes de assetlinks.

### v2.6.2 (08/10/2026) — le décor aussi sur téléphone
**Retour du parent** : « sur le PC je vois le fond, mais pas sur mobile ». Choix du parent : un décor vertical par univers — sur téléphone et tablette debout, le décor de l'univers apparaît derrière l'accueil (ciel en haut, personnages dans les coins du bas), adouci.

### v2.6.1 (08/10/2026) — des illustrations
**Demande du parent** : une image d'accueil générée avec Gemini ; choix du parent : la verticale pour le premier écran, l'horizontale en décor de l'accueil sur grand écran, celle du pique-nique pour la fiche Google Play. Le premier écran montre le pré, le poney et ses amis au-dessus de « Bonjour ! Comment tu t'appelles ? » ; sur ordinateur, l'accueil n'a plus de grands côtés vides, avec un décor par univers (château de la licorne, vallée des dinosaures, planètes de l'espace, fond marin de l'océan…) pour que tout reste raccord avec le thème choisi par l'enfant (ARCHITECTURE §8.6 quater).

### v2.6 (07/10/2026) — la dictée de la semaine, mes poésies
**Demandes du parent** : un jeu autour de la dictée (« dicte à haute voix lentement ») ; « charger un texte libre pour renseigner leur poésie à apprendre ». Décisions : mots et poésies TAPÉS par l'adulte (pas d'OCR, souvent écrits à la main), dictée par la voix de Caramel, l'enfant compare et coche ; poésies dans la course, mode « par cœur » par paliers, sans Zip ni étoiles. Espace parents : rubrique « Devoirs de la semaine ». **Devoirs à part** (décision du 08/10/2026) : la dictée et les poésies ne comptent pas dans le temps de jeu du jour et restent possibles quand il est atteint (« 📝 Devoirs » sur l'accueil ; dans la course, les poésies seules).
**La dictée** :
- **§6, nouvelle ligne** (ou complément du jeu 6) : 6 bis, **La dictée de {N}** (v2.6), axe `fr.ortho` (sans mesure de θ).
  - La liste de la semaine est tapée par l'adulte dans l'espace parents : 1 à 20 mots, phrase facultative.
  - Dictée lente au rythme de la classe (« mot… phrase… mot »), voix fluide calculée d'avance.
  - L'enfant écrit sur papier puis compare avec le mot juste : « ✓ Juste » ou « ✗ À revoir » puis recopie.
  - Leitner ; les mots à revoir passent en tête la fois suivante. Dans la balade seulement si une liste existe.
  - Motion : oreille qui ondule, ✍️, tampon ✓.
  - Pas de photo ni de lecture de l'écriture (décisions du 07/10/2026).
- **Journal, v2.6.** « La dictée de la semaine », demandée par le parent. Décisions du 07/10/2026 :
  - mots tapés par l'adulte, sans OCR ;
  - voix de Caramel (voix fluide, repli voix du téléphone), lente, « mot… phrase… mot » ;
  - correction par l'enfant, mot par mot (✓ / à revoir puis recopie) ;
  - écrans d'une action.
  - La liste ne bouge pas θ de `fr.ortho` (déjà travaillée en classe, auto-correction).
  - 🍎 aussi pour la recopie : l'honnêteté n'est jamais punie.
  - Étude : rapport dictee-problemes §A.
**Les poésies** (§6, la course : … + **« Mes poésies »** (v2.6) : la poésie de l'école tapée par l'adulte, lue puis apprise par cœur en 5 étapes (texte qui
s'efface : mots, premières lettres, débuts de vers, rien), micro qui suit la récitation, sans Zip ni étoiles.) :
**Demande du parent** (07/10/2026) : « charger un texte libre pour renseigner leur poésie à apprendre ; on leur ferait lire et ça
les aide à l'apprendre ». **Livré** : dans l'espace parents, « 📜 Mes poésies » (par enfant, 12 au plus) : l'adulte tape ou colle
le texte en vers ; Caramel lui dit aussitôt quels mots le micro ne connaît pas (lexique lu dans le modèle déjà sur l'appareil) —
l'enfant peut les dire, ils sont acceptés comme un prénom. Dans la course, la poésie vient en tête : l'enfant la lit (le micro
suit, le compagnon avance), puis l'apprend par cœur en 5 étapes où le texte s'efface ; « Montre-moi » montre le vers oublié.
Ni Zip, ni chrono, ni étoiles : un entraînement ; 🍎 d'effort, minutes du compagnon, série. La grammaire du micro garde les
apostrophes et traits d'union (« l'herbe », « dit-elle ») : beaucoup moins de mots impossibles à entendre. La photo de la
poésie (OCR) est écartée.

### v2.5.2 (07/10/2026) — Caramel déménage
**Accord du parent** (« gère l'invitation à migrer sur l'ancienne URL ») : sur l'ancienne adresse, l'écran « Caramel déménage ! 🏡 » invite à partir sur **caramel.manica.fr** ; un toucher emporte les progrès (profils, compagnons, pommes, code parent), rien n'est effacé ; un nouveau visiteur sans progrès y part directement. Sur iPhone avec Caramel sur l'écran d'accueil : passer par une sauvegarde (espace parents).

### Domaine (07/10/2026) — caramel.manica.fr
Le dépôt est passé chez **ManicaLabs** (github.com/ManicaLabs/caramel) ; l'adresse de Caramel devient **https://caramel.manica.fr/** (fichier `CNAME`, DNS du parent). L'ancienne adresse (cdelalande38.github.io/caramel) reste en ligne grâce à un dépôt recréé à l'ancien nom : les progrès des enfants y vivent, et c'est là que s'allumera le déménagement (ARCHITECTURE §8.16) une fois le nouveau domaine vérifié en HTTPS.

### v2.5.1 (07/10/2026) — l'ours debout, « une pomme »
**Retours du parent** : « l'ours est à 4 pattes, il serait mieux debout sur ses deux pattes » ; « 1 pomme = une pomme et pas un pomme ; fais aussi attention aux liaisons ». **Corrigé** : l'ours se tient debout, façon ourson en peluche (bras qui balancent, dandinement, il grignote en ramenant sa patte, s'endort assis) ; avant la voix du téléphone et la voix fluide, « 1 » s'accorde avec le nom qui suit (« une pomme », « une heure », « quarante-et-une chèvres ») et fait sa liaison (« un‿œuf », « un‿euro »), « neuf ans » se dit « neuv‿ans » (`agree`, ARCHITECTURE §8.8) ; un test oblige à classer tout nouveau nom qui suit un nombre dans les exercices.

### v2.5 (07/10/2026) — seize compagnons
**Demande du parent** : « l'ours, le chien, un oiseau, la baleine et le koala, des animaux que les enfants aiment » ; pour l'oiseau : « fais les 4 ». **Livré** (§10.3, ARCHITECTURE §8.6) : l'ours, le koala, le chien, la baleine (elle nage dans le lac et souffle son jet d'eau), la chouette, le perroquet, le pingouin et le poussin rejoignent la boutique (de 70 à 140 🍎), dans le style des autres, avec leurs expressions, leurs stades, les accessoires, leurs trois aliments (miel de l'ours, os du chien, eucalyptus du koala, graines du perroquet…) et leurs petites actions ; brossage des oiseaux : « quelles belles plumes ! » ; course de lecture : « l'ours » élidé. 25 phrases enregistrées de plus.

### v2.4.1 (07/10/2026) — les milliers dits en entier
**Retour du parent** (tablette d'une de ses filles) : « Lorsqu'il y a 1 000, il dit 1 zéro zéro zéro au lieu de mille. » Les nombres s'écrivent avec une espace fine entre les tranches ; la voix du téléphone les coupait en deux (« un… zéro zéro zéro », « cinquante-quatre… zéro quatorze »). **Corrigé** : avant la voix du téléphone et la voix fluide, les tranches sont recollées et tout entier à partir de 1 000 est écrit en lettres (« mille quatre cent soixante-quatorze », « deux cent cinquante mille », « deux millions trois cent mille ») — `bigNumbers`, ARCHITECTURE §8.8 ; la voix enregistrée composait déjà « mille » et les centaines.

### v2.4 (07/10/2026) — un temps de jeu raisonnable, des soins qui ont du sens, au rythme de la classe
**Retours du parent et d'autres familles** (07/10/2026) : un enfant a joué 3 heures d'affilée ; on pouvait nourrir le compagnon à l'infini ; tous les animaux mangeaient la même chose ; en octobre, le programme de toute l'année tombait déjà ; pas de moyen rapide de couper le son ; sur un grand écran d'ordinateur, la scène et « Jouer » étaient décalés.
**Livré** :
- **temps de jeu du jour** (`docs/ARCHITECTURE.md` §5.7 bis) : 1 h par défaut, réglable par enfant (30 min à 2 h, ou sans limite) avec « Encore 15 minutes aujourd'hui » ; passé la limite, les jeux sont grisés, le gros bouton dit « À demain ! 💤 » et le compagnon fait la sieste (la nuit le soir) ; jamais punitif : une partie commencée se finit, les soins restent possibles ;
- **au fil de l'année** (ARCHITECTURE §5.7 ter) : Caramel ne propose une notion qu'environ deux semaines après le début de la période où elle est vue en classe (calendrier des programmes 2024-2025 : passé simple en novembre au CM2, table de 8 en mars au CE1…) ; la rentrée commence par deux semaines de révisions, rien de la classe suivante n'arrive pendant l'été. Le parent choisit, par enfant, « Au rythme de la classe » (défaut), « Un peu en avance » ou « Selon ses réussites » (comportement d'avant), et peut indiquer pour chaque notion de l'année « Déjà vu en classe » ou « Pas encore vu ». Après une première erreur, l'enfant (CE1 → CM2) peut dire « 🌱 Pas encore appris » : la notion revient le mois suivant — une fois par partie, trois notions en attente au plus, deux reports de suite au plus, jamais en défi ni avec un copain, sans effet sur ses progrès ; le parent voit ces reports et peut les remettre. Les plus à l'aise peuvent trouver les questions un peu plus faciles qu'avant : « Un peu en avance » ou « Selon ses réussites » rendent l'ancien comportement ;
- poids : précache ≈ 3,25 Mo non minifié (≈ 1,2 Mo compressé ; alerte relevée à 3,5 Mo) ; voix enregistrée 4,2 Mo, jamais téléchargée d'avance pour les nouvelles phrases (chacune la première fois qu'elle est dite) ;
- **déménagement préparé (éteint)** vers caramel.manica.fr (ARCHITECTURE §8.16) : sur l'ancienne adresse, « Caramel déménage ! 🏡 » et UN bouton qui emporte les progrès (dans l'adresse, jamais envoyés à un serveur ; rien n'est effacé) ; la nouvelle adresse les range. Allumé quand le domaine sera en place et vérifié ;
- **🔊 / 🔇 toujours à portée** (ARCHITECTURE §8.6 ter) : en haut de l'accueil et de chaque jeu, un toucher coupe ou remet le son (le réglage « Sons » de l'enfant) ; « Écouter encore » devient 🔁 et le joker 💡 un rond ; accueil réaligné sur les grands écrans d'ordinateur ;
- **soins** (§5.2 bis) : on ne nourrit plus un compagnon rassasié (ni avec un aliment beaucoup trop gros) ; brossage et promenade : le premier du jour gratuit, les suivants 5 et 10 🍎 ; trois aliments par espèce (le dragon mange du piment, du pop-corn et de la pizza, le chat des croquettes, du poisson et des sushis…).

### v2.3.1 (07/10/2026) — le micro dans tous les jeux
**Retour du parent** (07/10/2026, journal du mode diagnostic joint : 10 réponses sur 10 aux tables, moteur sans retard) : « le micro ça va mieux. Par contre il faudrait pouvoir utiliser le micro sur les autres jeux, pas seulement les tables ».
**Livré** : le 🎤 des tables, généralisé (`js/ui/voice-answer.js`, `docs/ARCHITECTURE.md` §8.15) et branché dans Pommes express, le Chemin de la clôture, le Chef d'orchestre, l'Atelier des opérations, le Défi en famille et Avec un copain ; la voix tape la réponse (mêmes retours qu'au doigt) ; le micro allumé reste allumé d'un jeu à l'autre pendant la séance ; une question qui ne se dit pas sans risque (homophones, mots inconnus du modèle, « placer » sur la clôture) se fait au doigt (« 👆 Ici, réponds avec le doigt »).
**Vérifié** : banc « enfant simulé » (voix Piper rajeunie dans un faux micro, vrai moteur Vosk) : Pommes 10/10 ; opérations 106 chiffres sur 108 sans faux injuste ; orchestre 39/44 (1 faux injuste) ; clôture décimaux 29/29, fractions 13/14 ; défi 38/44 ; mise en page identique micro allumé ou non (400 et 360 px).
**Limites** : voix d'enfant simulées seulement ; la musique du Chef d'orchestre dans le vrai micro (annulation d'écho) n'est vérifiable que sur un vrai téléphone ; liaisons (« vous avez‿un ») à surveiller.

### v2.3 (07/10/2026) — Avec un copain
**Décisions du parent** (07/10/2026, après les études « multijoueur » et « stores ») : faire le palier 1 du multijoueur ; préparer Google Play en parallèle (nom « Caramel : lire et compter », éditeur la société Manica Labs, contact hello@manica.fr, secours Google coupé dans l'appli Android, adresse définitive du site sur un domaine à lui AVANT Play).
**Livré** :
- **« 👫 Avec un copain »** (§10.4, `docs/ARCHITECTURE.md` §5.9 bis) : tuile au bas de la feuille « 🎲 Jeux » de l'accueil et bouton dans « En famille » ; « Je lance » (choix du défi, code à 4 chiffres en très grand, dit chiffre par chiffre) / « Je rejoins » (code tapé au pavé, faute de frappe refusée en douceur) ; partie au moteur du Défi en famille, à son niveau ; bilan à montrer (compagnon, points en très gros, jamais le prénom) ;
- **« Effacer toutes les données de cet appareil »** (§12) ;
- **icônes** maskable et monochrome séparées dans le manifeste (icône Android correcte) ;
- **appli Android** : `?app=android` → jamais de secours de reconnaissance Google, pas d'invitation à installer.
**Préparé, pas encore publié** : pages publiques (`pages/` : confidentialité, mentions légales, aide, licences), fiche Play, configuration Bubblewrap, visuels et captures (`store/`). Restent : mentions légales de Manica Labs (forme, SIREN, siège, directeur de la publication), adresse définitive du site (domaine) et transfert des progrès des familles, compte Play d'organisation (D-U-N-S).
**Vérifié** : 571 tests Node (code de partie : 800 codes, fautes de frappe et inversions ; règle ; comparaison ; effacement ; appli Android sans Google) ; deux Chrome jouant le même défi avec un code (CM1 et CE1 : même code, mêmes types de questions, bilans sans prénom, rechargement sans double gain) ; effacement de bout en bout.

### v2.2.4 (07/10/2026) — un modèle de reconnaissance libre, meilleur avec les voix d'enfant
**Décision du parent** (07/10/2026, après les mesures de la 2.2.3) : « basculer directement » sur `vosk-model-small-fr-0.22` (Alpha Cephei, **licence Apache 2.0**), à la place du modèle de la v11 `vosk-model-small-fr-pguyot-0.3` (CC BY-NC-SA 4.0 : usage commercial interdit, incompatible avec la publication sur les stores).
**Mesuré** (banc « enfant simulé », vrai moteur) : voix d'enfant simulée aux tables 13 réponses sur 14 (9 sur 14 avec l'ancien modèle) ; voix adulte 10 sur 10 ; 8 voix × 50 nombres : 320/400 (311) ; hésitations prises pour un nombre : 12/192 (27) ; course « La carotte du matin » 100 %, 3 ⭐ ; fil principal occupé à 90 % : 8 sur 8 (en 2,9 s : le modèle calcule 66 % plus longtemps). Lexique plus riche : tous les nombres, tous les mots d'appoint, et 7 mots des histoires de plus.
**Migration** : nouveau fichier `models/fr-small-0.22.tar.gz` (42 Mo) ; sur les appareils déjà équipés, le nouveau modèle se télécharge (préchargement de la 2.2.3), puis l'ancien quitte le cache et le stockage (≈ 92 Mo au total, mesuré). Tailles annoncées : moteur du micro ≈ 48 Mo, tout ≈ 93 Mo.
**Limite** : voix d'enfant SIMULÉES seulement (voix de synthèse rajeunies) : à confirmer sur de vraies voix, avec le mode diagnostic.

### v2.2.3 (07/10/2026) — un micro fiable, un mode diagnostic, tout prêt dès la première ouverture
**Retours du terrain** (parent et autres utilisateurs, 06/10/2026) : « Parfois il est affiché que le micro écoute, l'enfant parle et il se passe rien. Passé 3-4 étapes d'un exercice, il a beaucoup de mal » ; « pendant les exercices, la première fois, on est invité à cliquer pour charger les modèles de voix : il faudrait que tous les chargements se fassent à la première ouverture » ; « prévois un mode débug : si je l'active, ça enregistre ce qu'il se passe et je peux exporter des logs ».

**Causes trouvées** (banc « enfant simulé » : voix Piper jouée dans un faux micro, vrai jeu des tables, vrai moteur Vosk ; `docs/ARCHITECTURE.md` §8.1) :
- le modèle Vosk était **réextrait à chaque ouverture** dans le stockage du navigateur (≈ 54 Mo de plus à chaque fois, 3 ouvertures = 206 Mo mesurés), et **toutes** les copies étaient rechargées en mémoire au démarrage du micro : un téléphone beaucoup essayé finissait saturé ;
- le moteur traite chaque morceau de son dans l'ordre sans jamais en sauter : sur un appareil lent, son **retard** grandissait sans fin (processeur bridé : 28 s, **0 réponse comprise sur 10**), et chaque relance du micro (veille des tables, ou l'enfant qui touche 🎤 plusieurs fois) attendait derrière ;
- le son du micro passait par le fil principal de la page : quand le jeu l'occupe, le navigateur **perd des morceaux de son** (fil principal occupé à 90 % : 1 réponse sur 8 comprise, son haché) ;
- une réponse dite **sans pause** après la précédente était ignorée (oubli de toute la phrase en cours, 2.2.1) ;
- si le chargement du modèle échouait, « Préparation du micro… » restait affiché pour toujours.

**Corrigé** : modèle extrait une seule fois sous une adresse fixe (copies anciennes supprimées : 206 → 99 Mo ; démarrage du micro 2 s au lieu de 3,8 s) ; capture du micro sur le fil audio (AudioWorklet ; secours : la capture de la v11) ; quand le moteur prend du retard, les blancs ne lui sont plus envoyés, et au-delà de 4 s de retard les tables rattrapent (la course, elle, garde toujours la voix lue) ; micro muet → rouvert tout seul ; réponse enchaînée sans pause → entendue ; chargement borné dans le temps.

**Ajouté** :
- **🎤 barré** quand le micro n'entend plus rien ou que le téléphone est trop lent (tables et course), avec une phrase pour l'enfant ; toucher le 🎤 barré relance l'écoute (tables) ; l'oreille 👂 bat quand une voix arrive ;
- **mode diagnostic** (espace parents › À propos › État de cet appareil) : activer, refaire la partie qui pose problème, **exporter le journal** (fichier texte partagé ou téléchargé ; en tête, l'état de l'appareil ; aucun son, prénoms masqués), effacer, désactiver ; en partie, l'état du micro s'affiche en petit sous l'oreille ;
- **préchargement à la première ouverture** : le moteur du micro (≈ 52 Mo) puis la voix fluide (≈ 45 Mo) se téléchargent en arrière-plan dès la création du premier profil (et, sur les appareils déjà configurés, à l'ouverture suivante), sous **une** barre discrète (« Je prépare ma voix et mes oreilles… 42 % », puis « Voix et micro prêts ✓ ») ; rien ne l'attend ; en données mobiles, un seul bouton pour l'adulte (« Télécharger maintenant (≈ 97 Mo) ») ; les jeux n'invitent plus à télécharger.

**Vérifié** : 546 tests Node ; préchargement en Chrome (création du profil : barre de 0 à 98 % puis « prêts », étapes fluides ; profil existant ; tout déjà prêt : aucune barre ; données mobiles : bouton seul ; course lancée pendant le téléchargement) ; banc « enfant simulé » sur PC (12 réponses sur 12, 0,5 s après la fin de la phrase), fil principal occupé à 90 % (8 sur 8, contre 1 sur 8 avec la capture de la v11), modèle abîmé (réinstallé à l'ouverture suivante) ; non-régression de la course : « La carotte du matin » 38/38 mots, précision 100 %, 3 ⭐ ; tests Node du moteur (faux Vosk : oubli par mots, retard, micro muet, voix gardée pour la course), du journal, de l'état de l'appareil.

**Limites** :
- **voix d'enfant** : une voix de synthèse rajeunie (substitut imparfait d'un enfant) est moins bien reconnue par le modèle actuel (« treize » → 20, « seize » → 50 : 9 sur 14 justes, contre 14 sur 14 pour la voix adulte). Le modèle Vosk `small-fr-0.22` (Apache 2.0, aussi utile pour les stores) fait un peu mieux sur les voix d'enfant simulées (+7 %), mais calcule 66 % plus lentement : à essayer sur de vraies voix d'enfant avant de choisir ;
- le comportement exact des téléphones (fil audio, mise en veille, autre appli qui prend le micro) n'est vérifiable que sur de vrais appareils : c'est le rôle du mode diagnostic.

### v2.2.2 (05/10/2026) — la voix du compagnon
**Livré** (décisions du parent des 04 et 05/10/2026, après écoute) :
- **voix enregistrée** : ≈ 360 phrases et morceaux (consignes, encouragements, bilans, visite guidée, invitation à installer, nombres de 0 à 100, morceaux de calcul) enregistrés une fois pour toutes avec Piper « siwis medium », voix neuronale libre (`tools/voix.mjs`, `audio/voix/`, ≈ 1,8 Mo hors précache) ; jouée sans trou par Web Audio, phrases courantes préchargées ;
- **voix fluide** : la même voix calculée sur l'appareil (Piper dans un worker ; modèle de 32 Mo en float16 hébergé dans `models/piper/`) : calculs, astuces, explications et prénom de l'enfant dits d'un seul tenant (« 7 × 8 = ? » en 1,0 s sans pause, contre 1,7 s et 2 pauses en clips assemblés). ≈ 45 Mo téléchargés une fois : jamais au premier lancement ni pendant un jeu ; tout seuls après une séance en Wi-Fi (Android) ou sur un ordinateur ; sinon proposés aux parents (« Sur cet appareil › Voix fluide »). Étalonnage une fois par version (« trop lente » → voix du téléphone ; « Refaire l'essai de vitesse ») ; question suivante, bilan et visite guidée préparés à l'avance ; hors ligne une fois téléchargée ;
- **aiguillage entre trois voix** : un clip pour ce qu'un clip couvre, la voix fluide pour le reste quand elle est prête, sinon la voix du téléphone, sinon les clips composés ;
- **voix d'enfant** (degré 4) : Siwis rajeunie de 5 demi-tons (facteur 1,33 : hauteur et timbre montés, débit de Siwis à ≈ 5 % près), clips régénérés et voix fluide rééchantillonnée ; voix du téléphone plus aiguë ;
- **lecture à voix haute pour tous** : « Lire les consignes à voix haute » Oui (défaut) / Non ; l'ancien « Automatique » devient Oui ; 🔊 partout où un texte est dit, même sons coupés ; visite guidée des CM1-CM2 enregistrée ;
- **invitation à installer** (« 📲 Mets Caramel sur l'écran d'accueil ») : feuille à la fin de la création d'un enfant, bannière discrète de l'accueil, ligne de l'espace parents ; vrai bouton « Installer » sur Android et ordinateur, marche à suivre illustrée et dite sur iPhone et iPad ;
- **État de cet appareil** (espace parents › À propos) : ce que l'appareil sait faire (son, trois voix, micro, reconnaissance, stockage…), ✓ / ✗, « Copier le texte » ;
- crédits et licences : Piper (MIT), SIWIS (CC BY 4.0), onnxruntime-web et piper-phonemize (MIT), espeak-ng (GPL, téléchargé depuis jsDelivr, jamais hébergé).

**Vérifié** : ≈ 520 tests Node (voix enregistrée, voix fluide sur faux cache et faux moteur, installation, état de l'appareil) ; `node tools/voix.mjs --check` ; une vérification indépendante par chantier en Chrome headless : 21 constats (5 sur la voix enregistrée, 9 sur la lecture pour tous, l'installation et l'état de l'appareil, 7 sur la voix fluide), tous corrigés, preuves avant / après. Parcours simulés : CP sur Android (53 phrases sur 53 en clips, aucun chevauchement entre voix ni avec le micro), CM2 sur iPhone ; dictée des tables 8/8 et course 3 ⭐ au faux micro Piper. Voix fluide : la question part ≈ 0,3 s après la demande aux tables (≈ 50 ms avant la voix d'enfant), ≈ 0,45 s à Pommes express en CP (médianes sur PC) ; Wi-Fi, données mobiles, hors ligne, mise à jour depuis la 2.2.1, appareil lent (processeur ×4 et ×6 : « trop lente »), micro sur 4 Go, page gelée pendant l'étalonnage ; Vosk reconnaît les phrases calculées ; 0 erreur console.

**Écarts** : lecture à voix haute étendue à tous les enfants (2.2 : automatique en CP-CE1) ; voix neuronale enregistrée et calculée sur l'appareil au lieu de la seule synthèse du téléphone (§11) ; deux dépendances jsDelivr de plus, pour la voix fluide seulement (§14) ; précache à 2 560 Ko, alerte relevée de 2,5 à 3 Mo (§14) ; coupure MP3 des clips relevée de 7 à 9,3 kHz (7 kHz × 1,33 : les « s » montés de la voix d'enfant étaient rognés ; sur 123 nombres, Vosk en reconnaît 76 à 7 kHz et 115 à 9,3 kHz, voix ramenée à la hauteur de Siwis) et budget des clips porté de 1,7 à 1,9 Mo (≈ +12 %).

**À trancher par le parent** : une phrase à prénom qu'un clip couvre garde ce clip, sans le prénom, tant que la voix fluide n'est pas prête (sinon : la voix du téléphone, qui dit le prénom) ; après « Arrêter » par un parent, les règles ordinaires reprennent (en Wi-Fi sur Android, le téléchargement repart après une séance) ; sur un appareil de 4 Go ou moins, la voix fluide reste en pause après le micro jusqu'à la prochaine ouverture ; feuille d'installation avant la création du premier enfant sur iPhone et iPad (pas faite).

**Limites** (il faut un vrai téléphone) :
- vitesse de la voix fluide sur les téléphones des filles : l'émulation ×4 la juge « trop lente » ; iPhone 8 ou X et Android de milieu de gamme incertains (chauffe, petits cœurs) : l'étalonnage tranche sur l'appareil ;
- iPhone : mémoire partagée d'onnxruntime 1.22 (repli 1.18 vérifié seulement en simulant le refus dans Chrome), SIMD (iOS 16.4 et plus), workers modules, mémoire (+280 Mo) ; Safari efface le cache après 7 jours sans visite si Caramel n'est pas installé ; marche à suivre de l'installation ;
- `navigator.connection` réel (Android en Wi-Fi, ordinateur) ; téléchargement réel (≈ 44 Mo, ≈ 18 s à 20 Mbit/s ; un jeu qui l'interrompt fait repartir de zéro le fichier en cours) ;
- délai de la question préparée, à mesurer sur les téléphones des filles : sur PC, avec la voix d'enfant (34 % de calcul en plus), ≈ 0,3 s aux tables et ≈ 0,45 s à Pommes express en CP (médianes ; à Pommes, 0,3 à 1,2 s avant la voix d'enfant, tous niveaux) ; sur un téléphone deux fois plus lent, ≈ 1,1 s aux tables (estimation) ; batterie (un cœur occupé pendant chaque calcul) ; au-delà de 4 Go, Vosk et la voix fluide restent tous deux en mémoire ;
- voix d'enfant à écouter sur le haut-parleur d'un téléphone ; sans voix fluide prête, quelques phrases partent encore à la voix du téléphone (euros, nombres de 26 à 98 finissant par 6 ou 8 et suivis d'un nom, liaisons devant voyelle).

### v2.2.1 (04/10/2026) — retours du terrain (voix et dictée)
**Corrigé** (essais du parent sur deux téléphones Android) : la **dictée des réponses** des tables se déréglait après la 1re réponse (la grammaire ne connaissait que des nombres : « euh » → 16, « je sais pas » → 7, comptés faux ; phrase coupée entre deux calculs ; micro rendu sourd par Android) ; le **🔊** restait muet (aucune phrase à relire hors tables et clôture, ou téléphone sans voix française — cas d'une ROM chinoise sans services Google) ; l'appareil photo de l'import ne s'ouvrait pas sans le dire (autorisation Android de Chrome) : message et contournement par « Choisir une image ».
**Ajouté** : **visite guidée parlée** de l'accueil au premier passage (une fois par enfant, profils existants compris) ; présentation de chaque jeu en une phrase à la 1re partie ; « ▶ Tester la voix » et « Revoir la visite guidée » dans l'espace parents.
**Vérifié** : dictée de 8 à 10 calculs d'affilée avec hésitations, en CP et en CM2, avec le vrai moteur Vosk et une voix Piper en faux micro (0 faux essai, micro jamais relancé ; Android simulé : AudioContext suspendu, piste coupée) ; non-régression de la course (38/38 mots, 6/6 pauses, 3 ⭐) ; ≈ 480 tests.
**Limites** : la voix de synthèse du téléphone reste plate (phrases enregistrées avec une voix neuronale libre — Siwis, choisie par le parent — en 2.2.2) ; « bah » dit seul est encore entendu « vingt » ; le comportement exact d'Android (focus audio) n'est vérifiable que sur un vrai téléphone.

### v2.2 (04/10/2026) — simple, étape par étape
**Livré** :
- **accueil « un seul gros bouton »** (proposition arbitrée par un jury de 3 pistes — un seul bouton, le compagnon guide, une zone = une chose — et validée par le parent) : il tient sur un écran (58 → 6 mots pour un CP, 1 700 → 844 px), un seul bouton principal par écran enfant ;
- **balade enchaînée** depuis le bilan (« Étape suivante ▶ ») et **jamais bloquée** : sans micro, « Changer de jeu ➜ » ; en CP, la mission n'est plus une lecture de 44 mots ;
- **voix des petits lecteurs** (automatique en CP-CE1, réglable par les parents) : question, consigne au premier calcul, mot doux et astuce, explication, bilan ; elle se tait quand le micro écoute ou quand le son est coupé ; 🔊 pour réécouter ;
- **en-tête de jeu sur une ligne**, mot doux (« Presque ! ») puis l'astuce seule, bilans à un seul nombre, Mes progrès un radar à la fois ;
- **compagnon** : soins en icônes-jauges, bulle 🍎 quand il a faim, cabine d'essayage dans la boutique ;
- **audit design traité** : pavé de réponse atteignable en paysage et avec une grande police, retour Android qui ferme les feuilles (et confirme avant de quitter une partie), contrastes et focus (anneau Caramel #78350f, interrupteurs, champs, choix « coché »), thèmes qui ne détournent plus l'orange de l'erreur, bulles en Andika, annonces aux lecteurs d'écran sans doublon, titres d'onglet et focus à chaque écran, textes (« Une question pour tes parents » à l'arrivée, vocabulaire), jetons du design system (tailles, espacements, rayons, couleurs du pré).
**Vérifié** : ≈ 460 tests Node ; 3 correcteurs par fichiers puis 2 vérificateurs indépendants (parcours de bout en bout dont la balade sans micro, le paysage, la mise à jour v2.1 → v2.2 ; 8 thèmes × écrans, contrastes mesurés, mouvement réduit, clavier) : 13 problèmes trouvés et corrigés, revérifiés.
**Écarts** : orientation de l'appli non forcée en portrait (les tablettes en paysage restent possibles : le pavé défile si l'écran est court) ; « Mes progrès » apparaît sur l'accueil après la première partie d'un nouvel enfant.
**Limites connues** : pas encore d'essai sur un vrai téléphone ni avec des enfants ; écran de résultats de la course encore chargé (fidèle à la v11, à alléger avec le parent) ; quelques emojis récents des histoires peuvent manquer sur de vieux Android ; à 1280 px, la colonne de droite de l'accueil est vide quand un panneau du compagnon est ouvert ; restes du design system (composants communs) dans `docs/AUDIT-DESIGN.md`.

### v2.1 (04/10/2026) — compagnon vivant, radar automatique, thèmes, En famille, audit design
**Livré** :
- **compagnon redessiné** : 8 espèces sur un rig commun, expressions, humeurs et 3 stades ; dauphin, dragon et capybara refaits après une critique indépendante ;
- **compagnon vivant** : attente, regard qui suit le doigt, sommeil la nuit, réactions aux soins, câlin, diorama jour/nuit/saisons ; il est intégré partout, avec le bon stade, ses accessoires et une seule ombre, et la carotte arrive à la bouche dans la clôture ;
- **détection automatique du radar photographié**, calibrée sur 4 vraies photos de fiches CM2 (32 axes sur 32 lus sans réglage) ; plan B manuel avec conseil de prise de vue et « Reprendre la photo » ;
- **gabarits des fiches CP→CM1 corrigés** : convention d'angle, ordre du CP maths et du CE1 français — une fiche CP→CM1 importée en v2.0 a pu être rangée sous la compétence voisine, il faut la réimporter ;
- **8 thèmes visuels**, présélectionnés à la création du profil ;
- **En famille** : « Qui joue ? » depuis l'avatar, classements de la semaine (effort seulement), concours de compagnons, défi à tour de rôle ;
- **espace parents revu** (audit design) : porte des adultes avec code à 4 chiffres facultatif, synthèse « En bref », repères ⊕ avec l'attendu de la classe, confidentialité exacte sur la voix, sauvegardes datées ; Mes progrès : nouvelles médailles seulement sur les compétences jouées, et une médaille déjà montrée n'est jamais retirée (un profil d'avant la 2.1 garde celles de la v2.0), or fixe, compagnon dessiné.
**Vérifié** : tests Node (≈ 430 : thèmes et contrastes, rig du compagnon, moteur de vie, famille, détection du radar sur fiches synthétiques et perturbées, gabarits des fiches, espace parents) ; audit design en 4 volets avec les skills design (ergonomie enfant, accessibilité WCAG AA, rendu visuel et design system, textes), chaque constat contre-vérifié (106 retenus) ; vérification de chaque chantier par un agent indépendant ; parcours en Chrome headless (390 × 844, 360 × 740, 1280 × 800, 8 thèmes, mouvement réduit) ; vérification de mise en production (parcours de bout en bout, rendu, régressions v2.0 → v2.1), constats corrigés avant publication : « À revoir » des parents limité aux éléments réellement manqués (un fait juste du premier coup y figurait), podium des ex aequo de « En famille » (valeurs superposées sur téléphone), bouton « C'est parti ! » de nouveau visible sans défiler sur les Android 360 × 740 (D1-05, compagnon et scène réduits ensemble), réglage de lecture des consignes masqué (voir Limites connues).
**Écarts au CDC initial** : détection du radar avancée de la 2.4 à la 2.1 ; classements « En famille » (effort seulement, §16 amendé) ; précache au-delà de 2 Mo (≈ 2,1 Mo non minifié, ≈ 0,75 Mo compressé).
**Limites connues** : la simplification « étape par étape » des écrans enfant (consigne du parent, §1 principe 7) est prototypée et arbitrée (jury de 3) mais pas encore intégrée : 2.2 ; restent aussi la lecture à voix haute dans les jeux (le réglage parent « Lire les consignes à voix haute » est prêt dans le code mais masqué tant qu'aucun jeu ne lit : il promettait une lecture qui n'existe pas), la balade bloquée sans micro et le pavé en paysage (constats d'audit `docs/AUDIT-DESIGN.md`) ; pas d'essai sur un vrai téléphone avant publication.

### v2.0 (03/10/2026)

**Livré** : sauvegarde `caramel-v3` multi-profils avec migration v1/v11 (copie brute `caramel-backup-v11`, anciennes clés intactes, idempotente) ; accueil, profils, nouvel enfant, bienvenue après migration ; « Ma balade du jour » (4 blocs, rotation) ; moteur adaptatif θ/b (CDC §7) avec filet de sécurité, jokers et Leitner ; **6 jeux** : la course (moteur vocal v11 porté à l'identique — test vocal de non-régression : mêmes résultats que la v11 —, Zip adaptatif, question de compréhension, 10 histoires CM2 inédites), le Chemin de la clôture, le Galop des tables (réponse au clavier ou à la voix), Pommes express (sprint si chrono autorisé), le Chef d'orchestre, l'Atelier des opérations (compensation ou cassage) ; Mes progrès (radars au gabarit officiel, médailles) ; espace parents (porte, détail par axe, courbe de lecture, à revoir, réglages, sauvegardes, profils, rappels) ; import de la fiche Repères (fichier `caramel-eval`, saisie manuelle, photo guidée avec alignement et rotation) ; export/import des sauvegardes ; service worker versionné avec bandeau de mise à jour et hors-ligne ; polices Fredoka/Andika auto-hébergées.
**Vérifié** : ≈ 340 tests Node (migration sur fixtures réelles, générateurs sur toute l'échelle A avec réponses recalculées, 17 832 formes de conjugaison contre une table de référence, 4 500 opérations posées rejouées, histoires contre le lexique Vosk) ; parcours en Chrome headless (390 × 844 et 1280 × 800) ; aucune requête réseau hors de l'origine et du CDN Vosk.
**Écarts au CDC initial** : division posée du CM2 par un diviseur à 1 chiffre (le BO place les 2 chiffres en 6e) ; ligne graduée et faits calés sur les pas et listes du BO ; QCM à 6 choix pour la ligne en CP/CE1 et les fractions (format Repères) ; accords du duo fille + licorne corrigés dans 19 phrases v11 (nouveaux jetons) ; 3 élisions v11 reformulées ; précache ≈ 1,6 Mo non minifié (≈ 0,45 Mo compressé).
**Limites connues** : comprendre l'oral, vocabulaire, écriture, classes, constituants, accords du GN, représentations, problèmes = « bientôt » (2.1) ; Grand check-up et rapports PDF : 2.1 ; compagnon redessiné : 2.2 ; contenus CP dédiés : 2.3 ; détection automatique du radar photographié : 2.4. La voix reste à confirmer sur téléphone réel (Chrome Android).

## Annexe A — Format d'import `caramel-eval` (v1)

```json
{ "format": "caramel-eval", "v": 1,
  "profil": { "prenom": "…", "g": "f", "classe": "CM2" },
  "evaluation": { "source": "Repères", "date": "2026-09", "classe": "CM2",
    "fr": { "fr.comp_oral": 2.4, "fr.vocab": null },
    "ma": { "ma.ligne": 1.8 },
    "precision": "lecture photo ±0,3" } }
```

Règles :
- valeurs dans [0 ; 3] ou `null` (absence) ; clés inconnues ignorées ;
- si aucun profil ne porte ce prénom, l'import en crée un ;
- sinon l'évaluation est ajoutée au profil choisi et devient la référence du radar.
