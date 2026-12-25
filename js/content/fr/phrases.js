/* ============ BANQUE DE PHRASES ANNOTÉES (axes fr.classes et fr.constituants) ============
   Module pur (aucun DOM). Chaque mot a sa nature, chaque groupe sa fonction, chaque phrase son niveau A
   (js/core/levels.js : 1 = rentrée de CE1 … 5 = fin de CM2).

   ---------- NOTATION (une phrase par ligne) ----------
     10 S.ms[Le/d poney/n] V[mange/v:manger] O[une/d pomme/n].
     niveau × 10, puis les groupes : fonction[mot/nature …], virgule éventuelle, et le point final.
   Fonctions : S sujet (.ms .fs .mp .fp : genre et nombre du groupe ; .xs .xp : genre impossible à savoir, « les élèves »)
     V verbe conjugué · O complément d'objet · A attribut du sujet
     L lieu, T temps, M manière ou moyen, W cause ou but : compléments circonstanciels, déplaçables et supprimables
     E complément de lieu demandé par le verbe (« va à l'étang ») : jamais proposé comme complément circonstanciel
     - mot qui relie deux propositions
   Natures : n nom commun · p nom propre · v verbe conjugué (:infinitif) · i infinitif · d déterminant · a adjectif
     s pronom personnel sujet · o pronom personnel complément ou réfléchi · b adverbe · r préposition
     c conjonction de coordination · u conjonction de subordination · k article contracté (au, du = de + le : ni déterminant ni préposition à demander)
     x locution (grâce au) : jamais demandée
   Un « _ » réunit deux mots en un seul jeton (« a_préparé »). Un jeton qui finit par ’ ou - se colle au suivant.

   ---------- LECTURE ----------
   PHRASES : [{ id, A, texte, mots: [{ t, n, inf?, p?, g }], groupes: [{ t, f, gn?, p?, mots }] }]
     id = empreinte du texte (stable si on ajoute des phrases) ; p = ponctuation collée après ; g = rang du groupe.
   joindre(jetons) : la phrase écrite (l'écran doit poser les espaces de la même façon).
   registre(…), item(…), tirer(…) : communs aux trois jeux de grammaire (fr.classes, fr.constituants, fr.accord_gn). */

import { clamp, frTypo } from '../../core/util.js';
import { hashSeed } from '../../core/rng.js';
import { A_MAX } from '../../core/levels.js';
import { atLevel } from '../calendar.js';

export const NATURES = Object.freeze({ n: 'nom', p: 'nom', v: 'verbe', d: 'déterminant', a: 'adjectif', s: 'pronom', o: 'pronom',
  b: 'adverbe', r: 'préposition', c: 'conjonction de coordination', u: 'conjonction de subordination' });
/* mots du programme 2025 (« complément d'objet », « complément circonstanciel »), les mêmes qu'aux évaluations Repères */
export const FONCTIONS = Object.freeze({ S: 'sujet', V: 'verbe', O: 'complément d’objet', A: 'attribut du sujet',
  L: 'complément circonstanciel', T: 'complément circonstanciel', M: 'complément circonstanciel', W: 'complément circonstanciel' });
export const QUESTIONS = Object.freeze({ L: 'où', E: 'où', T: 'quand', M: 'comment', W: 'pourquoi' });

const BANQUE = `
10 S.ms[Le/d poney/n] V[mange/v:manger] O[une/d pomme/n].
10 S.fs[La/d jument/n] V[galope/v:galoper] L[dans/r le/d pré/n].
10 S.ms[Le/d chat/n] V[dort/v:dormir] L[sur/r le/d canapé/n].
10 S.mp[Les/d lapins/n] V[grignotent/v:grignoter] O[des/d carottes/n].
10 S.fs[La/d poule/n] V[picore/v:picorer] O[des/d graines/n].
10 S.ms[Le/d fermier/n] V[ferme/v:fermer] O[la/d barrière/n].
10 S.fs[La/d fermière/n] V[conduit/v:conduire] O[le/d tracteur/n].
10 S.xp[Les/d enfants/n] V[jouent/v:jouer] L[dans/r la/d cour/n].
10 S.ms[Le/d chien/n] V[garde/v:garder] O[la/d maison/n].
10 S[Elle/s] V[brosse/v:brosser] O[son/d cheval/n].
10 S[Il/s] V[range/v:ranger] O[sa/d chambre/n].
10 S[Nous/s] V[chantons/v:chanter] O[une/d chanson/n].
10 S[Vous/s] V[dessinez/v:dessiner] O[un/d bateau/n].
10 S[Je/s] V[caresse/v:caresser] O[le/d lapin/n].
10 S[Tu/s] V[arroses/v:arroser] O[les/d fleurs/n].
10 S[Ils/s] V[ramassent/v:ramasser] O[des/d coquillages/n].
10 S[Elles/s] V[construisent/v:construire] O[une/d cabane/n].
10 S.mp[Les/d canards/n] V[nagent/v:nager] L[sur/r l’/d étang/n].
10 S.ms[Le/d vent/n] V[pousse/v:pousser] O[les/d nuages/n].
10 S.ms[Le/d maître/n] V[lit/v:lire] O[une/d histoire/n].
10 S.fs[La/d factrice/n] V[apporte/v:apporter] O[une/d lettre/n].
10 S.fp[Les/d vaches/n] V[broutent/v:brouter] O[l’/d herbe/n].
10 S.xs[Noisette/p] V[saute/v:sauter] O[la/d barrière/n].
10 S.ms[Un/d oiseau/n] V[chante/v:chanter] L[dans/r le/d jardin/n].
10 S.fs[La/d fille/n] V[répare/v:réparer] O[son/d vélo/n].
10 S.ms[Mon/d frère/n] V[prépare/v:préparer] O[le/d repas/n].
10 S.fp[Les/d abeilles/n] V[fabriquent/v:fabriquer] O[du/d miel/n].
10 S.ms[Le/d coq/n] V[réveille/v:réveiller] O[la/d ferme/n].
10 S.fs[La/d neige/n] V[couvre/v:couvrir] O[le/d toit/n].
10 S[Je/s] V[ferme/v:fermer] O[la/d porte/n].
10 S.ms[Le/d poney/n] V[porte/v:porter] O[une/d selle/n].
10 S.fs[Ma/d montre/n] V[sonne/v:sonner] T[le/d matin/n].
10 S.ms[Le/d bébé/n] V[montre/v:montrer] O[la/d lune/n].
10 S[Nous/s] V[plantons/v:planter] O[un/d arbre/n].
10 S.xs[Biscuit/p] V[creuse/v:creuser] O[un/d trou/n].
10 S.ms[Un/d écureuil/n] V[cache/v:cacher] O[une/d noisette/n].
10 S.ms[Le/d petit/a chat/n] V[boit/v:boire] O[du/d lait/n].
10 S.fs[Une/d souris/n grise/a] V[mange/v:manger] O[le/d fromage/n].
10 S.ms[Le/d renard/n] V[a/v:avoir] O[une/d longue/a queue/n].
10 S.fs[La/d jolie/a barque/n] V[flotte/v:flotter] L[sur/r l’/d eau/n].
10 S.ms[Un/d gros/a nuage/n] V[cache/v:cacher] O[le/d soleil/n].
10 S[Elle/s] V[enfile/v:enfiler] O[ses/d bottes/n vertes/a].
10 S[Tu/s] V[choisis/v:choisir] O[un/d ballon/n rouge/a].
10 S[Nous/s] V[cherchons/v:chercher] O[un/d petit/a hérisson/n].
10 S.fs[La/d grande/a girafe/n] V[mange/v:manger] O[des/d feuilles/n].
10 S.ms[Le/d jeune/a lion/n] V[dort/v:dormir] L[sous/r un/d arbre/n].
20 T[Le/d soir/n], S.fs[la/d chouette/n] V[chasse/v:chasser] L[dans/r le/d verger/n].
20 L[Dans/r la/d forêt/n], S.xp[les/d enfants/n] V[ramassent/v:ramasser] O[des/d champignons/n].
20 S.fs[La/d petite/a fille/n] V[dessine/v:dessiner] O[une/d licorne/n] M[avec/r soin/n].
20 S.fs[La/d vétérinaire/n] V[soigne/v:soigner] M[doucement/b] O[la/d patte/n du/k chien/n].
20 T[Pendant/r la/d récréation/n], S.mp[les/d garçons/n] V[jouent/v:jouer] O[aux/k billes/n].
22 T[Hier/b], S[nous/s] V[avons_visité/v:visiter] O[une/d ferme/n].
22 T[Demain/b], S[vous/s] V[planterez/v:planter] O[des/d tulipes/n].
22 T[Ce/d matin/n], S.ms[le/d boulanger/n] V[a_préparé/v:préparer] O[des/d croissants/n].
20 S.fs[La/d jument/n blanche/a] V[boit/v:boire] O[l’/d eau/n de/r la/d rivière/n].
22 T[En/r hiver/n], S.fs[la/d marmotte/n] V[dort/v:dormir] L[dans/r son/d terrier/n].
20 T[Chaque/d soir/n], S[elle/s] V[raconte/v:raconter] O[une/d histoire/n drôle/a].
22 S.ms[Le/d berger/n] V[appelle/v:appeler] O[son/d chien/n] M[avec/r un/d sifflet/n].
22 S.xp[Les/d élèves/n] V[rangent/v:ranger] O[leur/d classe/n] T[avant/r la/d sortie/n].
20 S.fs[La/d vieille/a tortue/n] V[avance/v:avancer] M[lentement/b].
24 S.ms[Un/d gentil/a dauphin/n] V[suivait/v:suivre] O[notre/d bateau/n].
20 S.fp[Les/d musiciennes/n] V[jouent/v:jouer] O[une/d belle/a mélodie/n].
20 S.fp[Mes/d cousines/n] V[arrivent/v:arriver] T[ce/d soir/n].
22 S.ms[Le/d grand/a cerf/n] V[traverse/v:traverser] O[la/d clairière/n] M[sans/r bruit/n].
22 T[Au/k printemps/n], S.mp[les/d arbres/n] V[retrouvent/v:retrouver] O[leurs/d feuilles/n].
20 S.fs[Ma/d tante/n] V[cueille/v:cueillir] O[des/d tomates/n mûres/a].
20 S.ms[Mon/d grand-père/n] V[tricote/v:tricoter] O[une/d écharpe/n chaude/a].
20 S.mp[Les/d pompiers/n] V[montrent/v:montrer] O[leur/d camion/n rouge/a].
20 L[Sur/r la/d plage/n], S.xp[les/d enfants/n] V[bâtissent/v:bâtir] O[un/d château/n].
20 S.ms[Le/d danseur/n] V[porte/v:porter] O[un/d costume/n léger/a].
22 S.ms[Le/d chiot/n] V[dort/v:dormir] L[contre/r sa/d mère/n].
24 T[Après/r la/d pluie/n], S.ms[un/d escargot/n] V[traverse/v:traverser] O[l’/d allée/n].
24 S[Nous/s] V[mangerons/v:manger] O[des/d crêpes/n] T[dimanche/n].
24 S.fs[La/d capitaine/n] V[observe/v:observer] O[la/d mer/n] M[avec/r une/d longue-vue/n].
24 S[Tu/s] V[prendras/v:prendre] O[ton/d goûter/n] L[sous/r le/d préau/n].
24 S[Vous/s] V[trouverez/v:trouver] O[un/d trésor/n] L[sous/r le/d vieux/a chêne/n].
20 S.xs[Pépin/p] V[rapporte/v:rapporter] O[une/d balle/n bleue/a].
22 T[Ce/d soir/n], S.fs[la/d lune/n] V[éclaire/v:éclairer] O[le/d lac/n].
22 T[Chaque/d matin/n], S.fs[la/d jument/n] V[va/v:aller] E[à/r l’/d étang/n].
22 S[Elle/s] V[cuisine/v:cuisiner] O[un/d gâteau/n] L[dans/r la/d cuisine/n].
22 S[Il/s] V[brosse/v:brosser] O[le/d chien/n] M[avec/r une/d brosse/n].
24 S.ms[Le/d jardinier/n] V[plante/v:planter] O[une/d plante/n rare/a].
24 S.fs[La/d danse/n des/k abeilles/n] V[étonne/v:étonner] O[les/d visiteurs/n].
22 S.fs[La/d marche/n] V[fatigue/v:fatiguer] O[les/d randonneurs/n].
24 S.ms[Mon/d oncle/n] V[pêche/v:pêcher] O[des/d truites/n] T[le/d dimanche/n].
24 S.fs[La/d pêche/n] V[commence/v:commencer] T[à/r l’/d aube/n].
22 S.ms[Le/d garde/n] V[surveille/v:surveiller] O[la/d réserve/n].
22 S.fp[Les/d filles/n] V[construisent/v:construire] O[un/d radeau/n] M[avec/r des/d planches/n].
30 S.mp[Le/d coq/n et/c la/d poule/n] V[picorent/v:picorer] O[des/d graines/n] L[dans/r la/d cour/n].
30 S.mp[Les/d volets/n bleus/a de/r la/d maison/n] V[claquent/v:claquer] T[pendant/r l’/d orage/n].
30 T[La/d nuit/n], S.ms[le/d hérisson/n] V[cherche/v:chercher] O[des/d insectes/n] L[dans/r les/d feuilles/n].
30 T[Souvent/b], S.mp[les/d dauphins/n] V[nagent/v:nager] L[derrière/r les/d bateaux/n].
30 S.mp[La/d fermière/n et/c son/d fils/n] V[réparent/v:réparer] O[la/d clôture/n] M[avec/r des/d planches/n].
30 S.ms[Le/d maître/n] V[parle/v:parler] O[à/r ses/d élèves/n] M[avec/r douceur/n].
30 S.xp[Les/d élèves/n de/r la/d classe/n] V[préparent/v:préparer] O[un/d spectacle/n].
34 S.fs[La/d pomme/n] V[tombe/v:tomber] -[et/c] S.ms[le/d poney/n] O[la/o] V[mange/v:manger].
34 S.ms[Le/d berger/n] O[les/o] V[compte/v:compter] T[chaque/d soir/n].
34 S.fs[La/d maîtresse/n] O[leur/o] V[lit/v:lire] O[une/d histoire/n].
34 S.ms[Le/d soigneur/n] O[lui/o] V[donne/v:donner] O[un/d seau/n d’/r eau/n].
34 S.fs[La/d monitrice/n] O[nous/o] V[montre/v:montrer] O[le/d sentier/n].
30 L[Au/k bord/n de/r l’/d étang/n], S.fs[une/d grenouille/n verte/a] V[attrape/v:attraper] O[une/d mouche/n].
32 T[Depuis/r ce/d matin/n], S.fs[la/d neige/n] V[tombe/v:tomber] M[doucement/b] L[sur/r le/d village/n].
30 S.fs[La/d gardienne/n du/k phare/n] V[allume/v:allumer] O[la/d lampe/n] T[chaque/d soir/n].
30 S.fs[La/d petite/a chèvre/n blanche/a] V[broute/v:brouter] O[des/d fleurs/n] L[entre/r les/d rochers/n].
32 S.ms[Mon/d grand-père/n] V[raconte/v:raconter] T[souvent/b] O[ses/d souvenirs/n].
30 S.mp[Les/d mouettes/n et/c les/d goélands/n] V[suivent/v:suivre] O[le/d bateau/n du/k pêcheur/n].
34 S.fs[La/d pluie/n] V[tombe/v:tomber], -[mais/c] S.xp[les/d enfants/n] V[jouent/v:jouer] L[dehors/b].
34 S[Tu/s] V[choisis/v:choisir] O[une/d pomme/n ou/c une/d poire/n].
32 S.xp[Les/d alpinistes/n] V[avancent/v:avancer] M[lentement/b] L[sur/r le/d glacier/n].
32 S.fs[La/d jeune/a vétérinaire/n] V[examine/v:examiner] M[soigneusement/b] O[l’/d oreille/n du/k cheval/n].
32 T[Pendant/r l’/d averse/n], S.mp[les/d vaches/n et/c les/d veaux/n] V[attendent/v:attendre] L[sous/r les/d arbres/n].
30 L[Dans/r le/d grenier/n], S[nous/s] V[avons_trouvé/v:trouver] O[un/d vieux/a coffre/n].
32 S.xp[Les/d enfants/n] V[obéissent/v:obéir] O[à/r la/d monitrice/n] T[pendant/r la/d promenade/n].
30 S.ms[Le/d chat/n de/r la/d voisine/n] V[dort/v:dormir] L[sur/r notre/d fauteuil/n].
34 S.fs[La/d boulangère/n] V[vend/v:vendre] O[du/d pain/n frais/a et/c des/d brioches/n].
32 S.mp[Les/d castors/n] V[construisent/v:construire] O[un/d barrage/n] M[avec/r des/d branches/n].
32 S.ms[Un/d écureuil/n roux/a] V[a_caché/v:cacher] O[ses/d noisettes/n] L[sous/r la/d mousse/n].
30 S.ms[L’/d équipage/n] V[hisse/v:hisser] O[la/d grande/a voile/n blanche/a].
34 S.fs[Cette/d plante/n] V[pousse/v:pousser] M[vite/b], -[car/c] S[elle/s] V[aime/v:aimer] O[le/d soleil/n].
34 S.fp[Ma/d tante/n et/c ma/d cousine/n] V[chantent/v:chanter] T[après/r le/d repas/n].
36 S.ms[Le/d guide/n] O[leur/o] V[montre/v:montrer] O[la/d grotte/n].
36 S.xp[Les/d enfants/n] V[donnent/v:donner] O[leur/d goûter/n] O[au/k poney/n].
36 S[Je/s] V[cherche/v:chercher] O[mon/d livre/n] -[et/c] S[je/s] O[le/o] V[trouve/v:trouver] L[sous/r mon/d lit/n].
32 L[Derrière/r la/d grange/n], S.mp[les/d poussins/n] V[suivent/v:suivre] O[la/d poule/n noire/a].
32 T[Avant/r le/d départ/n], S.fs[la/d pilote/n] V[vérifie/v:vérifier] O[les/d ailes/n de/r l’/d avion/n].
30 M[Sans/r bruit/n], S.fs[la/d renarde/n] V[traverse/v:traverser] O[le/d champ/n de/r blé/n].
32 S.mp[Les/d skieurs/n] V[descendent/v:descendre] O[la/d piste/n] M[avec/r prudence/n].
34 T[Parfois/b], S[nous/s] V[dormons/v:dormir] L[sous/r la/d tente/n].
40 S.fs[La/d mer/n] V[est/v:être] A[calme/a] T[ce/d matin/n].
40 S.ms[Le/d poulain/n] V[devient/v:devenir] A[un/d cheval/n robuste/a].
40 S.ms[Ce/d vieux/a chêne/n] V[semble/v:sembler] A[très/b solide/a].
40 S.fs[Ma/d cousine/n] V[est/v:être] A[une/d excellente/a nageuse/n].
40 S.ms[Le/d renardeau/n] V[paraît/v:paraître] A[timide/a].
42 S.fp[Les/d rues/n du/k village/n] V[restent/v:rester] A[silencieuses/a] T[pendant/r la/d sieste/n].
44 S.ms[Mon/d oncle/n] V[est/v:être] A[boulanger/n] L[dans/r ce/d village/n].
44 S.fs[La/d voisine/n de/r ma/d tante/n] V[est/v:être] A[pilote/n d’/r avion/n].
40 S.mp[Ces/d champignons/n rouges/a] V[sont/v:être] A[dangereux/a].
42 T[Après/r la/d pluie/n], S.ms[le/d sentier/n] V[devient/v:devenir] A[glissant/a].
44 S.fs[La/d capitaine/n de/r l’/d équipe/n] V[est/v:être] A[très/b fière/a].
40 S[Tu/s] V[es/v:être] A[mon/d meilleur/a ami/n].
42 S.fp[Les/d nuits/n de/r printemps/n] V[sont/v:être] A[fraîches/a] L[dans/r la/d vallée/n].
44 S.fp[Les/d voiles/n du/k navire/n] V[semblaient/v:sembler] A[immenses/a].
40 L[Dans/r le/d ciel/n] V[tournent/v:tourner] S.mp[des/d aigles/n].
40 L[Sur/r la/d branche/n] V[chante/v:chanter] S.ms[un/d rossignol/n].
42 L[Derrière/r la/d colline/n] V[se/o lève/v:lever] S.ms[le/d soleil/n].
42 T[Chaque/d printemps/n] V[reviennent/v:revenir] S.fp[les/d hirondelles/n].
40 L[Dans/r la/d vallée/n] V[coule/v:couler] S.fs[une/d petite/a rivière/n].
42 L[Sous/r le/d pont/n] V[passent/v:passer] S.fp[des/d barques/n colorées/a].
40 V[Connais-/v:connaître] S[tu/s] O[cette/d chanson/n]?
40 V[Aimez-/v:aimer] S[vous/s] O[les/d crêpes/n]?
44 L[Au/k fond/n du/k jardin/n] V[poussent/v:pousser] S.mp[des/d framboisiers/n].
44 S.fp[Les/d feuilles/n rouges/a de/r l’/d érable/n] V[tombent/v:tomber] M[lentement/b] L[dans/r la/d cour/n de/r l’/d école/n].
44 W[Pour/r attraper/i la/d pomme/n], S.ms[le/d poney/n] V[tend/v:tendre] O[le/d cou/n].
44 W[Grâce_au/x phare/n], S.mp[les/d marins/n] V[évitèrent/v:éviter] O[les/d rochers/n].
44 W[À_cause_du/x brouillard/n], S.ms[le/d bateau/n] V[avance/v:avancer] M[prudemment/b].
42 W[Par/r curiosité/n], S.ms[le/d chaton/n] V[ouvre/v:ouvrir] O[la/d boîte/n].
42 S.xp[Les/d enfants/n] V[frissonnent/v:frissonner] W[à_cause_du/x froid/n].
44 S.mp[Les/d spectateurs/n et/c les/d musiciens/n] V[quittèrent/v:quitter] O[la/d salle/n] M[en/r silence/n].
46 S.fs[La/d neige/n] V[avait_recouvert/v:recouvrir] O[le/d sentier/n] T[pendant/r la/d nuit/n].
42 M[Avec/r patience/n], S.mp[le/d grand-père/n et/c sa/d petite-fille/n] V[réparent/v:réparer] O[la/d vieille/a horloge/n].
42 S.mp[Les/d habitants/n de/r l’/d île/n] V[attendent/v:attendre] O[le/d bateau/n] M[avec/r impatience/n].
42 S[Elle/s] O[leur/o] V[montre/v:montrer] O[les/d étoiles/n] M[avec/r un/d télescope/n].
42 S.ms[Le/d loup/n] V[hurle/v:hurler] -[et/c] S.fs[la/d meute/n] O[lui/o] V[répond/v:répondre].
40 S.fs[Ma/d sœur/n] V[joue/v:jouer] O[du/k violon/n] -[et/c] S.ms[mon/d frère/n] V[chante/v:chanter].
44 S.ms[Ce/d livre/n] V[est/v:être] A[long/a], -[mais/c] S[je/s] O[le/o] V[lis/v:lire] M[avec/r plaisir/n].
44 S.fs[La/d louve/n] V[lèche/v:lécher] O[ses/d petits/n] M[avec/r tendresse/n].
40 L[Chez/r ma/d grand-mère/n], S[nous/s] V[cueillons/v:cueillir] O[des/d cerises/n].
46 S.mp[La/d biche/n et/c son/d faon/n] V[disparurent/v:disparaître] L[derrière/r les/d fougères/n].
44 T[Depuis/r des/d siècles/n], S.ms[ce/d phare/n] V[guide/v:guider] O[les/d bateaux/n].
42 S.xp[La/d directrice/n et/c les/d élèves/n] V[ont_planté/v:planter] O[un/d pommier/n] L[devant/r l’/d école/n].
32 T[Chaque/d matin/n], S.ms[le/d boulanger/n] V[prépare/v:préparer] O[ses/d croissants/n] M[avec/r soin/n].
32 L[Dans/r la/d forêt/n], S.mp[les/d renards/n] V[chassent/v:chasser] T[pendant/r la/d nuit/n].
34 T[Le/d dimanche/n], S[nous/s] V[marchons/v:marcher] L[sur/r la/d plage/n].
34 T[Pendant/r l’/d orage/n], S.ms[le/d chien/n] V[tremblait/v:trembler] L[sous/r la/d table/n].
36 T[Ce/d soir/n], S.fp[les/d étoiles/n] V[brilleront/v:briller] L[dans/r le/d ciel/n].
38 T[Avant/r le/d départ/n], S.ms[le/d mécanicien/n] V[vérifie/v:vérifier] O[les/d freins/n] M[avec/r attention/n].
40 T[Après/r la/d tempête/n], S.mp[les/d marins/n] V[réparent/v:réparer] O[leurs/d voiles/n] L[sur/r le/d quai/n].
40 L[Dans/r son/d atelier/n], S.ms[le/d sculpteur/n] V[travaillait/v:travailler] M[en/r silence/n].
42 T[En/r hiver/n], S.mp[les/d hérissons/n] V[dorment/v:dormir] L[sous/r les/d feuilles/n].
44 L[Derrière/r la/d colline/n], S.fs[une/d rivière/n] V[serpente/v:serpenter] M[avec/r lenteur/n].
44 T[Au/k printemps/n], S.fp[les/d hirondelles/n] V[construisent/v:construire] O[leurs/d nids/n] L[sous/r les/d toits/n].
36 S.fs[Ma/d sœur/n] V[parle/v:parler] O[à/r son/d hamster/n].
36 S.xp[Les/d élèves/n] V[pensent/v:penser] O[aux/k vacances/n].
36 S.ms[Mon/d frère/n] V[prête/v:prêter] O[son/d vélo/n] O[à/r sa/d cousine/n].
36 S.ms[Le/d chien/n] V[obéit/v:obéir] O[au/k berger/n].
38 S.ms[Le/d poulain/n] V[ressemble/v:ressembler] O[à/r sa/d mère/n].
38 S.fs[La/d maîtresse/n] V[raconte/v:raconter] O[une/d légende/n] O[aux/k élèves/n].
38 S[Nous/s] V[téléphonons/v:téléphoner] O[à/r nos/d grands-parents/n].
38 S[Tu/s] V[écris/v:écrire] O[une/d lettre/n] O[à/r ton/d cousin/n].
40 S[Nous/s] V[offrons/v:offrir] O[des/d fleurs/n] O[à/r notre/d grand-mère/n].
40 S.fs[La/d vétérinaire/n] V[donne/v:donner] O[un/d médicament/n] O[au/k chiot/n].
40 S.mp[Les/d randonneurs/n] V[parlent/v:parler] O[de/r leur/d voyage/n].
40 S.ms[Le/d guide/n] V[explique/v:expliquer] O[le/d chemin/n] O[aux/k touristes/n].
42 S.ms[Le/d soigneur/n] V[distribue/v:distribuer] O[des/d poissons/n] O[aux/k manchots/n].
42 S[Vous/s] V[profitez/v:profiter] O[de/r la/d neige/n].
42 S.fs[Cette/d histoire/n] V[plaît/v:plaire] O[aux/k enfants/n].
44 T[Chaque/d été/n], S.fs[la/d fermière/n] V[vend/v:vendre] O[ses/d fraises/n] O[aux/k voisins/n].
44 S.fs[La/d monitrice/n] V[répond/v:répondre] O[aux/k questions/n].
44 S.ms[Le/d capitaine/n] V[confie/v:confier] O[la/d barre/n] O[à/r un/d jeune/a marin/n].
44 S.fs[La/d cavalière/n] V[tire/v:tirer] O[les/d rênes/n] W[pour/r ralentir/i].
44 W[Pour/r traverser/i la/d rivière/n], S.mp[les/d randonneurs/n] V[retirent/v:retirer] O[leurs/d chaussures/n].
46 S.ms[Le/d renard/n] V[quitte/v:quitter] O[son/d terrier/n] M[sans/r réveiller/i ses/d petits/n].
46 T[Avant_de/x partir/i], S.fs[la/d pilote/n] V[vérifie/v:vérifier] O[les/d freins/n].
44 S.ms[Le/d chien/n] V[aboie/v:aboyer] -[quand/u] S.ms[le/d facteur/n] V[arrive/v:arriver].
44 S[Nous/s] V[rentrons/v:rentrer] -[parce_que/u] S.fs[la/d nuit/n] V[tombe/v:tomber].
44 S[Je/s] V[crois/v:croire] -[que/u] S.fs[la/d jument/n] V[dort/v:dormir].
44 -[Si/u] S.ms[le/d vent/n] V[souffle/v:souffler], S.mp[les/d marins/n] V[hissent/v:hisser] O[la/d voile/n].
44 S.fs[La/d lune/n] V[brille/v:briller] -[et/c] S.mp[les/d grillons/n] V[chantent/v:chanter].
46 S.fs[La/d gardienne/n] V[sait/v:savoir] -[que/u] S.mp[les/d manchots/n] V[aiment/v:aimer] O[le/d froid/n].
46 -[Lorsque/u] S.fs[la/d marée/n] V[descend/v:descendre], S.xp[les/d enfants/n] V[cherchent/v:chercher] O[des/d crabes/n].
46 -[Comme/u] S.fs[la/d barrière/n] V[est/v:être] A[ouverte/a], S.fp[les/d chèvres/n] V[sortent/v:sortir].
46 S.mp[Les/d oiseaux/n] V[se/o taisent/v:taire] -[quand/u] S.ms[l’/d aigle/n] V[approche/v:approcher].
46 S[Tu/s] V[mettras/v:mettre] O[tes/d bottes/n] -[si/u] S.ms[le/d chemin/n] V[est/v:être] A[boueux/a].
46 S.fs[La/d fermière/n] V[sourit/v:sourire], -[car/c] S.mp[ses/d agneaux/n] V[gambadent/v:gambader].
48 -[Puisque/u] S[vous/s] V[aimez/v:aimer] O[les/d étoiles/n], S[nous/s] V[dormirons/v:dormir] L[dehors/b].
48 S.ms[Le/d chat/n] V[bondit/v:bondir] -[et/c] S.fs[la/d souris/n] V[file/v:filer], -[car/c] S.ms[le/d chien/n] V[aboie/v:aboyer].
48 S.ms[Le/d vent/n] V[se/o lève/v:lever] -[et/c] S.mp[les/d marins/n] V[rentrent/v:rentrer], -[car/c] S.ms[l’/d orage/n] V[approche/v:approcher].
48 -[Quand/u] S.ms[le/d soleil/n] V[se/o couche/v:coucher], S.fp[les/d étoiles/n] V[brillent/v:briller] -[et/c] S.fs[la/d chouette/n] V[chasse/v:chasser].
30 S.fs[La/d lanterne/n des/k bergers/n] V[éclaire/v:éclairer] O[le/d sentier/n].
32 S.fp[Les/d cloches/n de/r l’/d église/n] V[sonnent/v:sonner] T[le/d dimanche/n].
32 S.ms[Le/d toit/n des/k maisons/n] V[brille/v:briller] T[après/r la/d pluie/n].
32 S.fp[Les/d traces/n du/k loup/n] V[traversent/v:traverser] O[la/d clairière/n].
34 S.fs[La/d porte/n des/k écuries/n] V[grince/v:grincer] T[la/d nuit/n].
34 S.mp[Les/d petits/n de/r la/d renarde/n] V[jouent/v:jouer] L[devant/r le/d terrier/n].
34 S.fs[La/d crinière/n des/k poneys/n] V[cache/v:cacher] O[leurs/d yeux/n].
36 S.ms[Le/d bruit/n des/k vagues/n] V[réveille/v:réveiller] O[les/d campeurs/n].
36 S.mp[Les/d marins/n du/k navire/n] V[chantent/v:chanter] L[sur/r le/d pont/n].
36 S.ms[Le/d petit/a chien/n des/k voisins/n] V[aboie/v:aboyer] T[chaque/d matin/n].
42 S.fs[La/d rivière/n] V[déborde/v:déborder] W[à_cause_des/x orages/n].
42 W[À_cause_de/x la/d neige/n], S.mp[les/d trains/n] V[roulent/v:rouler] M[lentement/b].
42 W[Grâce_au/x soleil/n], S.fp[les/d fraises/n] V[mûrissent/v:mûrir] M[vite/b].
42 W[À_cause_du/x bruit/n], S.mp[les/d oiseaux/n] V[quittent/v:quitter] O[le/d jardin/n].
42 S.mp[Les/d joueurs/n] V[sautent/v:sauter] W[de/r joie/n].
42 W[Par/r habitude/n], S.ms[le/d chat/n] V[dort/v:dormir] L[sur/r mon/d lit/n].
44 S.fs[La/d chèvre/n] V[recule/v:reculer] W[à_cause_du/x loup/n].
44 S.fs[La/d voiture/n] V[glisse/v:glisser] W[à_cause_du/x verglas/n].
44 S.mp[Les/d pêcheurs/n] V[rentrent/v:rentrer] W[à_cause_de/x la/d tempête/n].
44 W[Par/r prudence/n], S.mp[les/d grimpeurs/n] V[vérifient/v:vérifier] O[leurs/d cordes/n].
44 W[À_cause_de/x la/d panne/n], S.fs[la/d classe/n] V[travaille/v:travailler] L[dans/r le/d couloir/n].
46 S.ms[Le/d chiot/n] V[hurla/v:hurler] W[de/r peur/n].
46 W[À_cause_de/x la/d sécheresse/n], S.ms[le/d fermier/n] V[arrosa/v:arroser] O[ses/d légumes/n] T[chaque/d soir/n].
`;

/* jetons { t, p? } → phrase : une espace entre deux jetons, sauf après une apostrophe ou un trait d'union */
export const joindre = jetons => jetons.map((j, i) =>
  j.t + (j.p || '') + (i === jetons.length - 1 || /[’-]$/.test(j.t) ? '' : ' ')).join('');

function lire(ligne) {
  const [, niveau, corps, fin] = /^(\d\d) (.+?)([.?!])$/.exec(ligne);
  const groupes = [...corps.matchAll(/([A-Z-])(?:\.([mfx][sp]))?\[([^\]]+)\](,?)/g)].map(([, f, gn, mots, p], g) => ({
    f, ...(gn ? { gn } : {}), ...(p ? { p } : {}),
    mots: mots.split(' ').map(m => {
      const [t, n, inf] = m.split(/[/:]/);
      return { t: t.replaceAll('_', ' '), n, g, ...(inf ? { inf } : {}) };
    })
  }));
  for (const g of groupes) { g.t = joindre(g.mots); if (g.p) g.mots.at(-1).p = g.p; }
  groupes.at(-1).p = groupes.at(-1).mots.at(-1).p = frTypo(fin);
  const mots = groupes.flatMap(g => g.mots), texte = joindre(mots);
  return { id: 'p' + hashSeed(texte).toString(36), A: niveau / 10, texte, mots, groupes };
}
export const PHRASES = Object.freeze(BANQUE.trim().split('\n').map(lire));

/* ---------- textes ---------- */
export const nu = t => t.replace(/-$/, '');                               /* « Connais- » → « Connais » */
export const cite = t => '« ' + nu(t) + ' »';
/* manipulation du verbe : les trois temps, car une phrase déjà à demain ne change pas « à demain » ; dans « Hier, nous… », le mot « Hier » change aussi */
export const TROIS_TEMPS = 'Dis la phrase avec « hier », puis « maintenant », puis « demain »';
export const IL_CHANGE = 'Il change si on dit « hier », « maintenant » ou « demain ».';
export const auTemps = (ph, quoi) => {
  const h = ph.mots[0].t;
  return /^(Hier|Demain)$/.test(h) ? `Remplace ${cite(h)} par ${cite(h === 'Hier' ? 'Demain' : 'Hier')} : quel autre ${quoi} change ?`
    : `${TROIS_TEMPS} : quel ${quoi} change ?`;
};
/* mot ou groupe pris en début de phrase, écrit au milieu d'une autre : « Le poney » → « le poney », « Noisette » inchangé */
export const sansMajuscule = (t, nature) => (nature === 'p' ? t : t.charAt(0).toLowerCase() + t.slice(1));
/* mêmes lettres, deux natures dans la banque (« ferme », « la », « leur ») : « Ici, … » dans l'explication */
const VUES = new Map();
for (const m of PHRASES.flatMap(p => p.mots)) {
  const t = m.t.toLowerCase();
  VUES.set(t, (VUES.get(t) || new Set()).add(NATURES[m.n]));
}
export const homographe = t => (VUES.get(t.toLowerCase()) || new Set()).size > 1;

/* ---------- commun aux trois jeux ---------- */
export const niveau = A => clamp(Number.isFinite(+A) ? +A : 0, 0, A_MAX);
/* registre d'un jeu : specs = toutes ses questions possibles, { kind, key, support (phrase ou nom : 3e champ de la clé),
   notions (la plus récente d'abord, sauf « principale » imposée), N (arrivée de la première), L (niveau réel : la plus
   récente, ou la phrase), … } ; ajoute(type, fin de la clé, notions, niveau de la phrase, { principale?, … }) */
export function registre(axis, NOTIONS) {
  const specs = [], at = id => atLevel(NOTIONS[id].at);
  const ajoute = (kind, suite, notions, A, { principale, ...reste }) => {
    const n = [...new Set(notions)].sort((x, y) => (y === principale) - (x === principale) || at(y) - at(x));
    specs.push({ axis, kind, key: `${axis}:${kind}:${suite}`, support: suite.split(':')[0], notions: n, N: at(n[0]), L: Math.max(A, ...n.map(at)), ...reste });
  };
  return { specs, ajoute, at };
}
export const item = (s, plus) => ({ axis: s.axis, kind: s.kind, notion: s.notions[0], notions: s.notions, key: s.key, A: s.L,
  leitner: false, ...plus });
/* tirage d'une question :
   - rien au-dessus de A ; sous le premier palier, les plus faciles ;
   - un support déjà servi (opts.avoid) ne revient qu'à défaut ;
   - trois fois sur quatre une notion arrivée depuis moins d'un an et demi, sinon une révision (après la dernière notion du
     jeu, la fenêtre ne recule plus : celles du CM restent au premier plan) ; une révision a trois ans et demi au plus, s'il
     reste au moins trois notions à revoir ;
   - puis la notion (la plus récente surtout, tant qu'elle est neuve ; moins souvent si elle a peu de supports), le type
     (poids), et une question de niveau proche de A ; s.r (facultatif) = sa réponse : chaque réponse sort aussi souvent. */
export function tirer(specs, A, rng, opts, poids) {
  const o = opts || {}, a = niveau(A), avoid = new Set(o.avoid || []), locked = new Set(o.locked || []);
  const garde = (liste, test) => { const l = liste.filter(test); return l.length ? l : liste; };
  const vus = new Set([...avoid].map(cle => String(cle).split(':')[2]));
  let l = garde(garde(specs, s => s.kind === o.kind), s => s.notions[0] === o.notion);
  l = garde(l, s => !s.notions.some(n => locked.has(n)));
  const haut = Math.max(a, l.reduce((m, s) => Math.min(m, s.L), Infinity)) + 1e-9;
  l = l.filter(s => s.L <= haut);
  l = garde(l, s => !avoid.has(s.key));
  l = garde(l, s => !vus.has(s.support));
  const seuil = Math.min(a, specs.reduce((m, s) => Math.max(m, s.N), 0) + 0.5) - 1.5 - 1e-9, revision = rng.chance(0.25);
  l = garde(l, s => (s.N < seuil) === revision);
  const proches = l.filter(s => s.N >= a - 3.5);
  if (revision && new Set(proches.map(s => s.notions[0])).size > 2) l = proches;
  const types = liste => [...new Set(liste.map(s => s.kind))];
  /* l'avance de la plus récente s'efface à mesure que le niveau monte ; racine : une notion riche ne prend pas la moitié des questions (v2.23) */
  const neuve = revision ? 1 : 1 / (1 + Math.max(0, a - Math.max(...l.map(s => s.N))));
  const notions = [...new Set(l.map(s => s.notions[0]))], notion = rng.weighted(notions, notions.map(id => {
    const siennes = l.filter(s => s.notions[0] === id);
    return Math.exp(siennes[0].N * neuve) * Math.sqrt(Math.min(24, new Set(siennes.map(s => s.support)).size) * types(siennes).reduce((t, k) => t + poids[k], 0));
  }));
  l = l.filter(s => s.notions[0] === notion);
  const kind = rng.weighted(types(l), types(l).map(k => poids[k]));
  l = l.filter(s => s.kind === kind);
  return rng.weighted(l, l.map(s => Math.exp((s.L - a) / 0.4) / (s.r ? l.filter(x => x.r === s.r).length : 1)));
}
