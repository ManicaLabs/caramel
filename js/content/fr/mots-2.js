/* ============ BANQUE DES LETTRES ENVOLÉES (2) : les mots à trou et les petits mots pareils (axe fr.ortho, voir ortho.js) ============
   À FAIRE RELIRE PAR UN ADULTE : chaque ligne (une seule bonne réponse, vérifiable au dictionnaire).

   TROUS : mot, [ce qui manque] entre crochets | les autres choix | phrase, ~ à la place du mot | raison (ou mot de la famille).
   Les autres choix sont des lettres seules, jamais un mot : la confusion que font les enfants. Lettres qui se ressemblent (b, d, p, q ;
   m, n, u) ou sons voisins (f, v ; t, d ; s, z) au CP ; « an » pour « am » ; un seul « s » pour deux ; « g » pour « gu » ; « ail » pour
   « aille » ; « ée » pour « é »… Sans phrase, le mot a un dessin (celui du Train des sons, ou celui qui suit le mot). */
export const TROUS = {
  lettres: `
lu[n]e | m u
ro[b]e | d p
mo[t]o | d f
vé[l]o | r d
ti[g]re | c j
[b]ébé | d p
ra[d]io📻 | b p
pia[n]o🎹 | m u
[j]udo🥋 | g z
[p]orte | b q
to[m]ate | n u
sa[l]ade | r t
ba[n]ane | m u
[p]arasol | b d
[f]usée | v s
ta[x]i | s z
[s]ac | z v
ro[b]ot | d p
[p]anda | d q
[r]ose | v n
[t]ulipe🌷 | d p
[z]èbre | s v`,
  sons: `
p[ou]le | on an
m[ou]ton | on oi
lap[in] | an ou
sap[in] | on ou
coch[on] | an ou
sav[on] | an ou
mel[on] | an ou
drag[on] | an ou
citr[on] | an ou
cami[on] | an ou
ét[oi]le | ou ai
v[oi]ture | ou ai
p[oi]re | ou on
hib[ou] | on oi
f[ou]rmi | on oi
va[ch]e | j g
[ch]at | j s
volc[an] | on in
pantal[on] | an in
b[ou]gie | on oi
s[ou]ris | on oi
c[ou]ronne | on oi`,
  muettes: `
gran[d] | t s | Mon ~ frère joue au ballon. | grande
peti[t] | d s | Un ~ oiseau chante. | petite
gro[s] | t d | Un ~ nuage passe. | grosse
blan[c] | t d | Le mouton est tout ~. | blanche
ver[t] | d c | Le crocodile est ~. | verte
ron[d] | t s | Le ventre du panda est ~. | ronde
cha[t] | d p | Le ~ ronronne. | chaton
den[t] | d p | Ma ~ bouge ! | dentiste
froi[d] | t s | En hiver, il fait ~. | froide
lon[g] | t d | Le serpent est très ~. | longue
toi[t] | d p | Le pigeon marche sur le ~. | toiture
sau[t] | d p | Le kangourou fait un grand ~. | sauter
chan[t] | d s | J’aime le ~ du rossignol. | chanter
bavar[d] | t s | Ce perroquet est ~. | bavarde
gri[s] | t d | L’éléphant est ~. | grise
hau[t] | d p | Ce nid est très ~. | haute
débu[t] | d s | J’aime le ~ du film. | débuter
lai[t] | p c | Le chaton lape du ~. | laitier`,
  accents: `
z[è]bre | é ê | Le ~ a des rayures noires.
ch[è]vre | é ê | La ~ broute des ronces.
fr[è]re | é ê | Mon ~ dort encore.
m[è]re | é ê | La ~ des chatons arrive.
r[è]gle | é ê | Trace un trait avec ta ~.
rivi[è]re | é ê | Une truite saute dans la ~.
lumi[è]re | é ê | Éteins la ~ !
sir[è]ne | é ê | La ~ chante sous l’eau.
f[ê]te | é è | On danse à la ~.
t[ê]te | é è | Le hibou tourne la ~.
for[ê]t | é è | Un cerf traverse la ~.
fen[ê]tre | é è | Un merle tape à la ~.
r[ê]ve | é è | Quel drôle de ~ !
cr[ê]pe | é è | Ma ~ est trop chaude.
[é]cole | è ê | Je vais à l’~ à pied.
[é]toile | è ê | Une ~ file dans le ciel.
l[é]gume | è ê | La carotte est un ~.
m[é]tal | è ê | Ce robot est en ~.
poup[é]e | è ê | Ma ~ a deux tresses.
ch[e]val | é è | Le ~ galope.
r[e]nard | é è | Un ~ passe sans bruit.`,
  mbp: `
t[am]bour | an om | Tape sur ton ~ !
j[am]be | an om | Le flamant dort sur une ~.
ch[am]bre | an om | Range ta ~ !
l[am]pe | an im | Allume la ~ !
ch[am]pion | an om | Le ~ lève les bras.
n[om]bre | on am | Choisis un ~ pair.
p[om]pier | on am | Le ~ sauve un chaton.
[om]bre | on im | Le chat dort à l’~.
c[om]pote | on am | Cette ~ sent la cannelle.
tr[om]pette | on am | Je souffle dans ma ~.
t[im]bre | in am | Colle un ~ sur la lettre.
s[im]ple | in om | Ce jeu est très ~.
gr[im]per | in am | L’ours aime ~ aux arbres.
[im]possible | in am | Voler sans ailes, c’est ~ !
t[em]pête | en im | La ~ secoue le bateau.
déc[em]bre | en im | Noël est en ~.
r[em]plir | en om | Viens ~ l’arrosoir !
b[on]bon | om an | Choisis un ~ ! | c’est une exception, il garde son « n » devant le « b »`,
  s: `
cou[s]in | ss z | Mon ~ habite près de la mer.
cou[ss]in | s z | Le chat griffe le ~ en plumes.
poi[ss]on | s c | Le ~ nage dans l’aquarium.
de[ss]ert | s c | Comme ~, il y a une glace.
va[s]e | ss z | Mets les fleurs dans le ~.
chai[s]e | ss z | Monte sur la ~.
ro[s]e | ss z | Cette ~ a des épines.
vali[s]e | ss z | Ma ~ est trop lourde.
u[s]ine | ss z | Cette ~ fabrique des vélos.
mu[s]ique | ss z | J’écoute de la ~.
tre[ss]e | s c | Ma ~ est longue.
bro[ss]e | s ç | Où est ma ~ à dents ?
chau[ss]ette | s c | Il me manque une ~ !
gar[ç]on | c ss | Ce ~ court très vite.
le[ç]on | c ss | Je sais ma ~ par cœur.
fa[ç]ade | c ss | La ~ de l’école est bleue.
gla[ç]on | c s | Un ~ fond dans mon verre.
balan[ç]oire | c s | Pousse la ~ !
[c]erise | s ç | Une ~ tombe de l’arbre.
[c]inéma | s ç | On va au ~.
pou[c]e | s ç | Montre-moi ton ~ !
pla[c]e | ss ç | Garde-moi une ~ !`,
  muettes2: `
san[g] | t d | Le moustique boit du ~. | sanguin
cam[p] | t d | Les scouts montent le ~. | camper
bor[d] | t s | Reste au ~ de l’eau. | bordure
trico[t] | d s | Mamie finit son ~. | tricoter
bon[d] | t p | La puce fait un ~. | bondir
retar[d] | t s | Le lapin blanc est en ~ ! | retarder
surpri[s] | t d | Le chat est ~ par la neige. | surprise
assi[s] | d x | Le chien reste ~. | assise
tar[d] | t s | Il est ~, au lit ! | tarder
gourman[d] | t s | Cet ours est ~. | gourmande
marchan[d] | t s | Le ~ vend des pêches. | marchande
brui[t] | d s | Ce tambour fait du ~. | bruitage
réci[t] | d s | J’écoute un ~ de pirates. | réciter
boi[s] | d x | Le pic creuse le ~. | boisé
épai[s] | t d | Le miel est ~. | épaisse
parfai[t] | d x | Ton dessin est ~ ! | parfaite`,
  c: `
[qu]atre | c k | Un chien a ~ pattes. | il commence comme « quinze » et « quarante »
[qu]estion | c k | J’ai une ~ sur les baleines.
é[qu]ipe | c k | Notre ~ porte des maillots verts.
bou[qu]et | c k | J’ai cueilli un ~ pour maman.
pa[qu]et | c k | Le facteur dépose un ~ devant la porte.
ra[qu]ette | c k | Ma ~ de tennis est toute neuve.
cas[qu]ette | c k | Le vent fait voler ma ~.
mousti[qu]e | c k | Un ~ me tourne autour.
perro[qu]et | c k | Le ~ répète tout ce qu’on dit.
mar[qu]er | c k | Qui va ~ le prochain but ?
[k]angourou | c qu | Le ~ porte son petit dans sa poche. | c’est un des rares mots en « k », comme « koala »
[k]ilo | c qu | Ce chiot pèse un ~. | c’est un des rares mots en « k », comme « kiwi »
[k]ayak | c qu | Nous descendons la rivière en ~. | il y a un « k » au début et un autre à la fin
[c]adenas | k qu | Un ~ ferme le coffre du pirate.
dé[c]or | k qu | Nous peignons le ~ du spectacle.
a[c]robate | k qu | L’~ marche sur un fil.
es[c]argot | k qu | Un ~ traverse le chemin mouillé.
é[c]orce | k qu | Le pivert tape sur l’~ du chêne.
ra[c]onter | k qu | Viens me ~ ta journée.`,
  g: `
[gu]itare | g ge | Ma sœur joue de la ~.
[gu]êpe | g ge | Une ~ se pose sur la confiture.
[gu]ide | g ge | Le ~ nous montre les grottes.
va[gu]e | g ge | Une ~ renverse le château de sable.
ba[gu]e | g ge | Le pirate porte une ~ en or.
lan[gu]e | g ge | La ~ du caméléon est très longue.
pi[ge]on | g gu | Un ~ picore des miettes.
plon[ge]on | g gu | Quel beau ~ dans le lac !
bour[ge]on | g gu | Au printemps, le ~ devient une fleur.
na[ge]oire | g gu | Le requin montre sa ~.
oran[ge]ade | g gu | Qui veut un verre d’~ ?
[g]orille | gu ge | Le ~ se frappe la poitrine.
[g]alette | gu ge | Je mange une ~ au beurre.
fi[g]ure | gu ge | Le clown se lave la ~.
[g]irafe | j gu | La ~ mange les feuilles des arbres. | devant « i », le son « j » s’écrit presque toujours « g »
[g]endarme | j gu | Le ~ règle la circulation. | ce mot vient de « gens d’armes »
ma[g]ie | j gu | Mon oncle fait des tours de ~. | devant « i », le son « j » s’écrit presque toujours « g »
[j]ardin | g ge | Le hérisson traverse le ~.
[j]ouet | g ge | Ce ~ roule tout seul.`,
  il: `
ort[eil] | eille ail | J’ai mal au gros ~.
appar[eil] | eille ail | Cet ~ prend des photos sous l’eau.
cons[eil] | eille ail | Voici un bon ~ : ferme bien ton cartable.
somm[eil] | eille ail | Le loir a le ~ très profond.
corb[eille] | eil aille | Le chiot dort dans une ~.
gros[eille] | eil aille | Cette ~ est encore trop acide.
merv[eille] | eil aille | Ce coquillage est une ~.
évent[ail] | aille eil | Elle agite son ~ en papier.
épouvant[ail] | aille eil | Cet ~ fait fuir les corbeaux.
gouvern[ail] | aille eil | Le capitaine tient le ~.
vitr[ail] | aille eil | Ce ~ colore la lumière.
éc[aille] | ail eille | Une ~ brille sur le dos du poisson.
bat[aille] | ail eille | On fait une ~ de boules de neige.
mur[aille] | ail eille | La ~ du château est épaisse.
t[aille] | ail euille | Quelle est la ~ d’une girafe ?
chevr[euil] | euille eil | Un ~ traverse le chemin.
s[euil] | euille ail | Le chat attend sur le ~ de la porte.
portef[euille] | euil eille | Papa a oublié son ~ dans la voiture. | nom masculin, mais il vient de « feuille »`,
  doubles: `
a[pp]laudir | p | Nous allons ~ les acrobates. | les verbes en « ap- » ont souvent deux « p »
a[pp]étit | p | Le loup de l’histoire a bon ~. | il commence comme « apporter » et « apprendre »
a[tt]irer | t th | Le miel va ~ les guêpes. | les verbes en « at- » ont presque tous deux « t »
a[tt]eindre | t th | Les grimpeurs veulent ~ le sommet. | les verbes en « at- » ont presque tous deux « t »
a[t]elier | tt th | Le potier travaille dans son ~. | un seul « t », ce n’est pas un verbe comme « attendre »
a[cc]order | c qu | Il faut ~ la guitare avant de jouer. | il commence comme « accrocher » et « accompagner »
o[cc]uper | c qu | Qui veut s’~ du hamster pendant les vacances ? | il a deux « c », comme « occasion »
e[ff]rayer | f ph | Un simple éternuement peut ~ la biche. | les mots en « ef- » ont deux « f », comme « effort »
e[ff]et | f ph | Cette lampe fait beaucoup d’~. | les mots en « ef- » ont deux « f », comme « effort »
a[ff]amé | f ph | L’ours ~ sort de sa grotte. | il commence comme « affiche » et « affaire »
chi[ff]re | f ph | Le ~ trois ressemble à une oreille. | il a deux « f », comme « coffre »
co[ff]re | f ph | Le ~ du pirate est vide. | il a deux « f », comme « chiffre »
cara[f]e | ff ph | La ~ d’eau est sur la table. | un seul « f », comme dans « girafe »
gau[f]re | ff ph | Une ~ au sucre refroidit dans l’assiette. | un seul « f », alors que « chauffer » en prend deux
ra[f]ale | ff ph | Une ~ a retourné mon parapluie. | un seul « f », comme dans « carafe »
flo[tt]er | t th | Un bouchon peut ~ sur l’eau. | il a deux « t », comme « flotte »
ca[r]avane | rr | La ~ s’arrête au bord du lac. | un seul « r », comme dans « carotte »
ba[rr]age | r | Le castor construit un ~. | il vient de « barre »
pe[rr]uque | r | Le clown porte une ~ orange. | il a deux « r », comme « perroquet »
co[l]ère | ll | Le petit hibou se met en ~. | un seul « l », alors que « colline » en prend deux
ba[ll]erine | l | La ~ tourne sur la pointe des pieds. | il a deux « l », comme « ballet »
do[mm]age | m | Quel ~, il pleut ! | il a deux « m », comme « homme » et « pomme »
co[mm]encer | m | Le film va ~. | il a deux « m », comme « comment »
a[nn]oncer | n | Le coq va ~ le jour. | il a deux « n », comme « année »
so[nn]ette | n | Appuie sur la ~ du vélo. | il vient de « sonner »
so[n]ore | nn | Ce carillon est très ~. | un seul « n », alors que « sonner » en prend deux
na[t]ure | tt th | On respire mieux en pleine ~. | un seul « t », comme dans « naturel »`,
  tion: `
solu[t]ion | ss s | J’ai trouvé la ~ de l’énigme.
posi[t]ion | ss s | Le flamant garde la même ~ toute la nuit.
na[t]ion | ss s | Chaque ~ a son drapeau.
créa[t]ion | ss s | Cette sculpture est une ~ de la classe.
émo[t]ion | ss s | La joie est une ~.
réac[t]ion | ss s | La ~ du chat nous a surpris.
tradi[t]ion | ss s | La galette de janvier est une ~.
collec[t]ion | ss s | Ma ~ de cailloux grandit chaque été.
direc[t]ion | ss s | La boussole indique la ~ du nord.
pa[ss]ion | t s | Les chevaux sont sa ~. | il finit comme « émission » et « permission »
mi[ss]ion | t s | La ~ du chien guide est très importante. | il finit comme « émission » et « permission »
discu[ss]ion | t s | Leur ~ dure depuis une heure. | il finit comme « percussion »
expre[ss]ion | t s | Regarde l’~ du clown ! | il finit comme « pression »
impre[ss]ion | t s | J’ai l’~ que le hibou me regarde. | il finit comme « pression »
explo[s]ion | z ss | Une ~ de couleurs éclaire le ciel.
déci[s]ion | z ss | La ~ est prise : nous adoptons un chaton !
inva[s]ion | z ss | Quelle ~ de coccinelles dans le jardin !
divi[s]ion | z ss | La ~ sert à partager en parts égales.
excur[s]ion | t ss | Nous partons en ~ sur le lac. | un seul « s » après le « r », comme dans « version »
ver[s]ion | t ss | Je préfère l’ancienne ~ de ce conte. | un seul « s » après le « r », comme dans « verser »`,
  finales: `
libert[é] | ée er | L’oiseau retrouve sa ~.
curiosit[é] | ée er | La ~ du chaton est sans limite.
activit[é] | ée er | La poterie est mon ~ préférée.
obscurit[é] | ée er | Les chouettes chassent dans l’~.
rapidit[é] | ée er | La ~ du faucon est incroyable.
quantit[é] | ée er | Quelle ~ de farine faut-il pour ce gâteau ?
piti[é] | ée er | Le lion a eu ~ de la souris.
dict[ée] | é er | La ~ de demain parle d’un hérisson. | c’est une exception aux noms en « té », comme « montée »
mont[ée] | é er | La ~ jusqu’au refuge dure une heure. | c’est une exception aux noms en « té », comme « dictée »
pât[ée] | é er | Le chien a terminé sa ~. | c’est une exception aux noms en « té », comme « dictée »
soir[ée] | é er | Quelle belle ~ autour du feu !
matin[ée] | é er | Nous avons passé la ~ à ramasser des coquillages.
all[ée] | é er | Un tapis de feuilles couvre toute l’~.
vall[ée] | é er | Le village est au fond de la ~.
chemin[ée] | é er | Une cigogne niche sur la ~.
gel[ée] | é er | La ~ de groseilles refroidit.
march[é] | ée er | Le ~ sent bon le melon. | nom masculin, sans « e » à la fin, comme « café »
canap[é] | ée er | Notre chien rêve de dormir sur le ~. | nom masculin, sans « e » à la fin, comme « café »
th[é] | ée er | Le ~ infuse depuis cinq minutes. | nom masculin, sans « e » à la fin, comme « café »
pani[er] | é ée | Le chat s’est couché dans le ~ à linge. | presque tous les noms masculins en « ier » prennent un « r »
escali[er] | é ée | Une souris habite sous l’~. | presque tous les noms masculins en « ier » prennent un « r »
roch[er] | é ée | Un phoque se chauffe sur le ~. | il finit comme « clocher » et « plancher »
dang[er] | é ée | La marmotte siffle quand il y a un ~. | on entend le « r » dans « dangereux »
boulang[er] | é ée | Le ~ prépare la pâte pendant la nuit. | on entend le « r » dans « boulangerie »`,
  oir: `
mouch[oir] | oire ouar | Prête-moi un ~ : j’ai le nez qui coule.
trott[oir] | oire ouar | Marche bien sur le ~.
arros[oir] | oire ouar | Remplis cet ~ pour les tomates.
tir[oir] | oire ouar | Une souris s’est cachée dans le ~ !
esp[oir] | oire ouar | Nous gardons un petit ~ de revoir la comète.
dev[oir] | oire ouar | Mon ~ de calcul est terminé.
pouv[oir] | oire ouar | Cette sorcière a le ~ de voler.
compt[oir] | oire ouar | La boulangère pose le pain sur le ~.
perch[oir] | oire ouar | Le perroquet dort sur son ~.
plonge[oir] | oire ouar | Elle saute du ~ sans hésiter.
patin[oire] | oir ouar | La ~ ouvre à dix heures.
mâch[oire] | oir ouar | Le crocodile a une ~ puissante.
f[oire] | oir ouar | On vend des chevaux à la ~ du village.
hist[oire] | oir ouar | Raconte-nous une ~ drôle !
arm[oire] | oir ouar | Mon pull d’hiver est au fond de cette ~.
gl[oire] | oir ouar | Ce chien sauveteur a connu la ~.
laborat[oire] | oir ouar | La chercheuse range son ~. | ce nom masculin fait exception, comme « territoire »
access[oire] | oir ouar | Ce chapeau est un ~ du spectacle. | ce nom masculin fait exception, comme « territoire »
iv[oire] | oir ouar | Les défenses des éléphants sont en ~. | ce nom masculin fait exception, comme « territoire »
répert[oire] | oir ouar | Note ce mot dans ton ~. | ce nom masculin fait exception, comme « territoire »`
};

/* PAREILS : { groupe: { forme: phrases, ~ à la place de la forme } }. Toutes les formes proposées existent ; dans chaque phrase, une
   seule convient. « leur* » : devant un verbe (et non devant un nom). Après quel, quelle…, le mot qui suit est le nom qui commande. */
export const PAREILS = {
  a: { a: `
Le lion ~ une belle crinière.
Mon chien ~ soif.
Elle ~ deux poissons rouges.
Le hérisson ~ des piquants.
Papa ~ fait des crêpes.
Le chaton ~ trouvé une pelote.
Il y ~ un nid dans l’arbre.
Ma sœur ~ sept ans.
La vache ~ un petit veau.
Il ~ perdu une dent.
Mamie ~ lu une histoire.
L’escargot ~ mangé la salade.`, à: `
Je vais ~ la piscine.
Nous jouons ~ la balle.
Ce vélo est ~ moi.
Le train arrive ~ midi.
Papi habite ~ la campagne.
Elle apprend ~ nager.
Le singe grimpe ~ l’arbre.
Je mange une glace ~ la vanille.
L’école commence ~ huit heures.
Donne une carotte ~ l’âne.
Merci, et ~ demain !
Le bateau ~ voiles avance.` },
  et: { est: `
Le ciel ~ bleu.
La tortue ~ lente.
Ce gâteau ~ délicieux.
Mon chat ~ sur le lit.
Où ~ mon bonnet ?
La souris ~ partie.
Il ~ huit heures.
Mon frère ~ dans sa chambre.
L’eau ~ trop froide.
Elle ~ montée sur le poney.
Ce livre ~ à mon cousin.
L’ours ~ très gourmand.`, et: `
J’ai un chien ~ un chat.
Papa ~ maman dansent.
Un zèbre, c’est noir ~ blanc.
Mets ton bonnet ~ tes gants.
Il saute ~ il rit.
Je bois du lait ~ de l’eau.
Le loup ~ le renard sont amis.
Lave tes mains ~ viens !
Elle a une poule ~ trois poussins.
Ferme les yeux ~ compte.
La pluie tombe ~ le vent souffle.
Un ~ un font deux.` },
  on: { ont: `
Les girafes ~ un très long cou.
Mes cousins ~ un nouveau chiot.
Les pirates ~ caché le trésor.
Les enfants ~ construit une cabane.
Ces chats ~ les yeux verts.
Les arbres ~ perdu leurs feuilles.
Elles ~ gagné la course.
Les pompiers ~ sauvé un écureuil.
Mes voisins ~ trois poules.
Les abeilles ~ fabriqué du miel.`, on: `
Ce soir, ~ dort sous la tente.
Quand il pleut, ~ joue aux cartes.
Si tu veux, ~ fera des crêpes.
Demain, ~ ira voir les otaries.
Avec un bâton, ~ dessine dans le sable.
La nuit, ~ entend le hibou.
Ici, ~ parle doucement.
Dans ce livre, ~ découvre les volcans.
Au zoo, ~ peut nourrir les chèvres.
À la ferme, ~ ramasse les œufs.` },
  son: { sont: `
Les oursons ~ dans la grotte.
Mes bottes ~ pleines de boue.
Les étoiles ~ très loin.
Les canards ~ partis vers le sud.
Ces fraises ~ bien sucrées.
Les élèves ~ assis sur le tapis.
Mes cousines ~ en voyage.
Où ~ passées mes chaussettes ?
Les lionceaux ~ nés cette nuit.
Les flamants roses ~ sur une patte.`, son: `
Le chien enterre ~ os.
La princesse cherche ~ dragon.
Il range ~ cartable avant de dormir.
Le castor répare ~ barrage.
Elle prête ~ vélo à sa cousine.
Le perroquet répète ~ nom.
Mon frère a perdu ~ bonnet.
Le koala dort dans ~ arbre.
La sorcière remue ~ chaudron.
Le rossignol lance ~ joli chant.` },
  ou: { ou: `
Tu préfères la mer ~ la montagne ?
Veux-tu du miel ~ de la confiture ?
Est-ce un crapaud ~ une grenouille ?
Tu peux dessiner au crayon ~ à la craie.
Il viendra lundi ~ mardi.
Tu choisis le rouge ~ le bleu ?
Est-ce une histoire vraie ~ inventée ?
On va au parc à pied ~ à vélo.`, où: `
Sais-tu ~ le chat se cache ?
Voici la rivière ~ vivent les loutres.
Dis-moi ~ tu habites.
D’~ vient ce drôle de bruit ?
Je connais un endroit ~ il y a des mûres.
C’est l’arbre ~ dort le hibou.
Montre-moi ~ tu as mal.
La grotte ~ dort l’ours est sombre.` },
  ce: { se: `
Le chat ~ lèche la patte.
Les marmottes ~ réveillent au printemps.
Mon frère ~ cache derrière le canapé.
Le soleil ~ lève derrière la colline.
Les loutres ~ tiennent par la patte pour dormir.
La porte ~ ferme toute seule.
Le caméléon ~ confond avec la feuille.
Les deux équipes ~ serrent la main.
Un hérisson ~ roule en boule quand il a peur.
Elle ~ demande où vont les nuages.`, ce: `
J’aime beaucoup ~ dessin.
À qui appartient ~ parapluie ?
Regarde ~ papillon sur la fenêtre !
Je ne connais pas ~ fruit.
Dans ~ village, il y a un vieux moulin.
Qui a construit ~ château de sable ?
Prends ~ chemin, il mène au lac.
Nous lirons ~ conte avant de dormir.
Mamie a tricoté ~ bonnet pour moi.
As-tu entendu ~ bruit bizarre ?` },
  ces: { ses: `
Le chat sort ~ griffes.
L’araignée replie ~ huit pattes.
Le hérisson dresse ~ piquants.
Le crabe agite ~ pinces.
Le cerf perd ~ bois chaque hiver.
Le hibou ouvre ~ grands yeux.
Mon frère fête ~ sept ans.
Le bébé montre ~ deux premières dents.
Le paon déploie ~ plumes.`, ces: `
Je voudrais ~ cerises-là.
À qui sont ~ bottes pleines de boue ?
Attention, ~ marches-là glissent !
Vois-tu ~ lumières, là-bas, dans les bois ?
Ne touche pas à ~ champignons-là.
Comment s’appellent ~ fleurs-là ?
Qui habite dans ~ maisons-là ?
À qui appartiennent ~ traces de pattes ?
Regarde ~ nuages-là : on dirait des moutons.` },
  cest: { 's’est': `
Le loir ~ endormi dans la grange.
Elle ~ cachée sous la table.
Le vent ~ levé pendant la nuit.
Mon chien ~ roulé dans la boue.
La chouette ~ posée sur le toit.
Il ~ trompé de chemin.
Le soleil ~ couché derrière les dunes.
Elle ~ lavé les mains avant le repas.`, 'c’est': `
Chut, ~ un secret !
Je crois que ~ un nid de mésange.
Regarde, ~ un arc-en-ciel !
Demain, ~ le jour du marché.
Prends-en, ~ délicieux !
Attention, ~ encore très chaud !
Ne crie pas, ~ l’heure de la sieste.
Viens voir, ~ magnifique !` },
  la: { la: `
J’ai vu ~ baleine plonger.
Qui a mangé ~ dernière fraise ?
Cette poire est mûre : je ~ cueille.
Nous suivons ~ rivière jusqu’au moulin.
Ma tortue dort, ne ~ réveille pas.
Passe-moi ~ colle bleue.`, là: `
Pose ton sac ~, sur le banc.
Reste ~, je reviens tout de suite.
Viens ~, près du feu.
Qui est ~ ? C’est le facteur !
Par ~, le sentier descend vers la plage.
Le chat était ~, caché sous le lit.`, 'l’a': `
Ce gâteau, papa ~ fait ce matin.
Ma balle ? Le chien ~ enterrée !
Son chapeau, le vent ~ emporté.
Cette cabane, c’est mon oncle qui ~ construite.
Le bijou ? Une pie ~ caché dans son nid.
Mon dessin, mamie ~ accroché au mur.` },
  leur: { leurs: `
Les lionnes surveillent ~ petits.
Les arbres perdent ~ feuilles en automne.
Mes cousins ont oublié ~ bottes.
Les hirondelles retrouvent ~ nids chaque printemps.
Les joueuses saluent ~ adversaires.
Les abeilles agitent ~ ailes très vite.
Les chevaliers rangent ~ armures.`, leur: `
Les castors réparent ~ barrage.
Les manchots protègent ~ œuf du froid.
Les pirates hissent ~ drapeau.
Mes voisins repeignent ~ maison en bleu.
Les alpinistes plantent ~ tente avant la nuit.
Les fourmis défendent ~ reine.`, 'leur*': `
Les poneys ont soif : je ~ apporte de l’eau.
Mes cousines m’écrivent et je ~ réponds.
Les poussins ont froid : la poule ~ fait une place.
Tes amis arrivent : montre-~ ta cabane !
Les promeneurs sont perdus ; le berger ~ indique le chemin.
Elles ont faim, je ~ prépare une tarte.` },
  peu: { peut: `
Un escargot ~ dormir pendant des mois.
La pieuvre ~ changer de couleur.
On ~ voir les étoiles sans lunettes.
Il ~ neiger en montagne au mois de mai.
Ce robot ~ porter dix kilos.
Qui ~ m’aider à porter ce sac ?`, peux: `
Je ~ retenir ma respiration trente secondes.
Est-ce que tu ~ me prêter ta gomme ?
Ce soir, tu ~ dormir à la maison.
Je ~ te montrer un tour de magie.
Est-ce que je ~ caresser ton chien ?`, peu: `
Il reste ~ de neige sur les sommets.
Ajoute un ~ de sel dans la soupe.
Le koala boit très ~.
Nous avons vu ~ d’oiseaux aujourd’hui.
Attends un ~, j’arrive !
Il y a ~ de vent ce matin : le voilier n’avance pas.` },
  sans: { sans: `
Le canard traverse la mare ~ se presser.
Un ciel ~ nuage annonce une belle journée.
Elle atteint la branche ~ échelle.
On ne part pas en mer ~ gilet.
Il a terminé le puzzle ~ aide.
Le chat avance ~ faire de bruit.`, 's’en': `
Le renard ~ va avant l’aube.
Elle ~ souvient très bien.
Mon frère a un hamster et il ~ occupe chaque jour.
Les nuages ~ vont, le soleil revient.
Il pleut, mais la grenouille ~ moque.
Cette vieille scie est utile : papi ~ sert encore.`, sent: `
Cette soupe ~ bon le basilic.
Le chien ~ une piste dans les feuilles.
Le renard ~ venir l’orage.
Elle se ~ prête à plonger.
La lavande ~ bon tout l’été.`, cent: `
Un siècle dure ~ ans.
Il y a ~ centimètres dans un mètre.
Le guépard court à plus de ~ kilomètres à l’heure.
Quatre fois vingt-cinq font ~.
Ce chêne a plus de ~ ans.` },
  quel: { quel: `
Sais-tu ~ animal dort debout ?
Dis-moi ~ livre tu préfères.
Je me demande ~ temps il fera demain.
Devine ~ métier fait ma tante !`, quelle: `
Devine ~ surprise nous attend !
À ~ heure ouvre la ludothèque ?
Je ne sais plus dans ~ poche est ma bille.
Dis-moi ~ glace tu choisis.`, quels: `
Dis-moi ~ fruits tu aimes.
Sais-tu ~ animaux dorment tout l’hiver ?
Avec ~ amis pars-tu en vacances ?`, quelles: `
Je me demande ~ fleurs attirent les papillons.
Avec ~ couleurs vas-tu peindre le dragon ?
Dis-moi ~ histoires te font rire.`, 'qu’elle': `
Je crois ~ dort déjà.
Il faut ~ mette son casque avant de partir.
Je sais ~ viendra demain.
Dis-lui ~ peut entrer.`, 'qu’elles': `
J’espère ~ viendront à la fête.
Je pense ~ ont gagné le match.
Il faut ~ prennent le train de midi.` }
};
