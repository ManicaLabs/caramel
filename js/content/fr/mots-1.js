/* ============ BANQUE DES LETTRES ENVOLÉES (1) : les mots à remettre dans l'ordre (axe fr.ortho, voir ortho.js) ============
   Une ligne = mot | phrase, ~ à la place du mot | ce qu'il faut retenir (indice, puis raison) | lettres en trop (CE2 et plus).
   Entre crochets : l'endroit où l'on hésite, montré pendant que l'enfant regarde le mot. Un dessin peut suivre le mot ; sinon,
   celui du Train des sons sert s'il existe. Sans « ce qu'il faut retenir », le mot s'écrit comme il se prononce : on l'épelle.
   Lettres en trop : celles que les enfants mettent par erreur (« f » pour « ph », « o » pour « eau », « a » pour « en »…).
   Jamais de mot à deux orthographes admises (rectifications de 1990 : île, boîte, goût, clé, événement…), ni trait d'union,
   ni apostrophe, ni plus de 10 lettres (une corde de téléphone). À FAIRE RELIRE PAR UN ADULTE : chaque ligne. */

export const MOTS = {
  /* ---------- CP ---------- */
  simples: `
lune | La ~ brille dans la nuit.
vélo | Mon ~ roule très vite.
moto | La ~ fait du bruit.
robe | Ma ~ est toute neuve.
sac | Je range mon ~.
bus | Le ~ arrive.
bébé | Le ~ dort.
koala | Le ~ grimpe à l’arbre.
école | Je vais à l’~.
porte | Ferme la ~ !
taxi | Un ~ jaune passe.
tigre | Le ~ a des rayures.
radio📻 | La ~ chante.
piano🎹 | Mamie joue du ~.
kiwi🥝 | Je mange un ~ vert.
judo🥋 | Je fais du ~.
ski🎿 | Papa fait du ~.
rose | Cette ~ sent bon.
coq | Le ~ chante le matin.
café | Papi boit son ~.`,
  sons: `
m[ou]t[on] | Le ~ a de la laine. | dedans, il y a « ou », puis « on »
lap[in] | Le ~ croque une carotte. | à la fin, le son « in » s’écrit i, n
co[ch]on | Le ~ aime la boue. | il y a « ch », puis « on »
p[ou]le | La ~ a pondu. | le son « ou » s’écrit o, u
[h]ib[ou] | Le ~ vole la nuit. | il commence par un « h » qu’on n’entend pas
f[ou]rmi | La ~ porte une miette. | le son « ou » s’écrit o, u
sap[in] | On décore le ~. | la fin s’écrit i, n, comme « lapin »
sav[on] | Lave tes mains au ~. | la fin s’écrit o, n, comme « mouton »
mel[on] | Ce ~ sent bon. | la fin s’écrit o, n, comme « savon »
cami[on] | Le ~ livre des jouets. | la fin s’écrit i, o, n
avi[on] | L’~ vole dans les nuages. | la fin s’écrit i, o, n, comme « camion »
citr[on] | Le ~ est acide. | la fin s’écrit o, n, comme « melon »
drag[on] | Le ~ crache du feu. | la fin s’écrit o, n, comme « wagon »
ét[oi]le | Une ~ brille dans le ciel. | au milieu, « oi » s’écrit o, i
v[oi]ture | La ~ roule doucement. | juste après le « v », « oi » s’écrit o, i
va[ch]e | La ~ broute. | le son « ch » s’écrit c, h
p[an]da | Le ~ mange du bambou. | le son « an » s’écrit a, n
volc[an] | Le ~ fume. | la fin s’écrit a, n
tomate | La ~ est rouge et ronde.
salade | Papi mélange la ~.
banane | Le singe épluche sa ~.
tortue | La ~ avance lentement. | il finit par un « e » qu’on n’entend pas`,
  petits: `
avec | Viens jouer ~ moi !
dan[s] | Le chat dort ~ son panier. | il finit par un « s » qu’on n’entend pas
sur | L’oiseau chante ~ le toit.
sou[s] | Le chien se cache ~ la table. | il finit par un « s » qu’on n’entend pas
pour | Ce dessin est ~ toi.
che[z] | Je dors ~ mamie. | il finit par un « z » qu’on n’entend pas
san[s] | Je bois ~ paille. | il finit par un « s » qu’on n’entend pas
m[ai]s | Il est petit, ~ rapide. | le son « è » s’écrit a, i, et le « s » se tait
co[mm]e | Je nage ~ un poisson. | il y a deux « m »
tr[è]s | Le lion court ~ vite. | le « e » porte un accent, et le « s » se tait
plu[s] | Je cours ~ vite que toi. | il finit par un « s »
bi[en] | Dors ~, petit chat ! | après le « i », on écrit e, n
e[ll]e | La chatte a faim : ~ miaule. | il y a deux « l »
nou[s] | Maman et moi, ~ chantons. | il finit par un « s » qu’on n’entend pas
vou[s] | Les amis, ~ venez ? | il finit par un « s » qu’on n’entend pas
[qu]i | Devine ~ est là ! | il commence par « q » et « u »
tou[t] | Le chien a ~ mangé. | il finit par un « t » qu’on n’entend pas
deu[x] | Un vélo a ~ roues. | il finit par un « x » qu’on n’entend pas
tr[oi]s | Je compte : un, deux, ~. | il y a « oi », et le « s » se tait
une | J’ai trouvé ~ plume.`,
  muettes: `
cha[t] | Le ~ boit son lait. | un « t » à la fin, comme dans « chaton »
peti[t] | Le ~ ours dort encore. | un « t » à la fin, comme dans « petite »
gran[d] | Un ~ arbre pousse ici. | un « d » à la fin, comme dans « grande »
gro[s] | Un ~ chien aboie. | un « s » à la fin, comme dans « grosse »
li[t] | Mon ~ est tout doux. | il finit par un « t » qu’on n’entend pas
ni[d] | L’oiseau fait son ~. | il finit par un « d » qu’on n’entend pas
lou[p] | Le ~ hurle dans la nuit. | il finit par un « p » qu’on n’entend pas
ri[z] | Je mange du ~. | il finit par un « z » qu’on n’entend pas
ne[z] | Mon ~ me gratte. | il finit par un « z » qu’on n’entend pas
den[t] | J’ai perdu une ~ ! | un « t » à la fin, comme dans « dentiste »
ven[t] | Le ~ emporte mon chapeau. | il finit par un « t » qu’on n’entend pas
blan[c] | Le lapin ~ saute. | un « c » à la fin, comme dans « blanche »
ron[d] | Ce ballon est bien ~. | un « d » à la fin, comme dans « ronde »
ver[t] | Ce lézard est ~. | un « t » à la fin, comme dans « verte »
bra[s] | Lève les ~ ! | il finit par un « s » qu’on n’entend pas
souri[s] | La ~ grignote du fromage. | il finit par un « s » qu’on n’entend pas
tapi[s] | Le chien dort sur le ~. | un « s » à la fin, comme dans « tapisser »
robo[t] | Mon ~ sait danser. | il finit par un « t » qu’on n’entend pas
canar[d] | Le ~ nage sur la mare. | il finit par un « d » qu’on n’entend pas
renar[d] | Le ~ est roux. | il finit par un « d » qu’on n’entend pas
lézar[d] | Un ~ dort au soleil. | il finit par un « d » qu’on n’entend pas
chocola[t] | Je croque un carré de ~. | un « t » à la fin, comme dans « chocolatier »`,

  /* ---------- CE1 ---------- */
  eau: `
bat[eau] | Le ~ quitte le port. | la fin s’écrit e, a, u
g[â]t[eau] | Je souffle les bougies du ~. | un chapeau sur le « a », et la fin s’écrit e, a, u
ois[eau] | Un ~ picore des graines. | la fin s’écrit e, a, u, et un seul « s » fait le son « z »
chap[eau] | Le clown perd son ~. | la fin s’écrit e, a, u
ch[â]t[eau] | La reine vit dans un ~. | un chapeau sur le « a », et la fin s’écrit e, a, u
cad[eau] | J’ouvre mon ~. | la fin s’écrit e, a, u
mant[eau] | Mets ton ~, il fait froid ! | il y a « an », et la fin s’écrit e, a, u
mart[eau] | Papi plante un clou au ~. | la fin s’écrit e, a, u
tabl[eau] | J’accroche ce ~ au mur. | la fin s’écrit e, a, u
cham[eau] | Le ~ a deux bosses. | la fin s’écrit e, a, u
rid[eau] | Le chat grimpe au ~. | la fin s’écrit e, a, u
nouv[eau] | J’ai un ~ cartable. | la fin s’écrit e, a, u, comme dans « beau »
j[au]ne | Le poussin est ~. | le son « o » s’écrit a, u
g[au]che | Lève la main ~ ! | le son « o » s’écrit a, u
[au]tre | Je veux un ~ biscuit. | le son « o » s’écrit a, u
ép[au]le | Le perroquet dort sur mon ~. | le son « o » s’écrit a, u
s[au]t[er] | La grenouille adore ~. | le son « o » s’écrit a, u, et la fin s’écrit e, r`,
  ai: `
m[ai]son | Je dessine une ~. | le son « è » s’écrit a, i, et un seul « s » fait le son « z »
l[ai]t | Je bois un verre de ~. | le son « è » s’écrit a, i, et le « t » se tait
bal[ai] | La sorcière vole sur son ~. | la fin s’écrit a, i
r[ai]sin | Je cueille une grappe de ~. | le début s’écrit r, a, i
fr[ai]se | Une ~ rougit au jardin. | le son « è » s’écrit a, i
ch[ai]se | Pousse ta ~ sous la table. | le son « è » s’écrit a, i
sem[ai]ne | Une ~ a sept jours. | le son « è » s’écrit a, i
n[ei]ge | La ~ tombe en silence. | le son « è » s’écrit e, i
r[ei]ne | La ~ des abeilles pond. | le son « è » s’écrit e, i
bal[ei]ne | La ~ souffle de l’eau. | le son « è » s’écrit e, i
for[ê]t | Le cerf vit dans la ~. | le « e » porte un chapeau, et le « t » se tait
t[ê]te | La girafe baisse la ~. | le premier « e » porte un chapeau
f[ê]te | Demain, c’est la ~ ! | le premier « e » porte un chapeau
r[ê]ve | J’ai fait un drôle de ~. | le premier « e » porte un chapeau
m[è]re | La ~ du poulain le lèche. | le premier « e » porte un accent grave
p[è]re | Mon ~ lit une histoire. | le premier « e » porte un accent grave
fr[è]re | Mon petit ~ rit. | le premier « e » porte un accent grave
rivi[è]re | Le castor nage dans la ~. | après le « i », le « e » porte un accent grave`,
  eur: `
f[eu] | Les pompiers éteignent le ~. | le son « eu » s’écrit e, u
j[eu] | On invente un nouveau ~. | le son « eu » s’écrit e, u
bl[eu] | Le ciel est tout ~. | le son « eu » s’écrit e, u
fl[eu]r | Le papillon butine une ~. | au milieu, il y a e, u
p[eu]r | Le lièvre a ~ du bruit. | au milieu, il y a e, u, et rien après le « r »
[h][eu]re | Le train part dans une ~. | un « h » qu’on n’entend pas, puis e, u
s[œu]r | Ma grande ~ joue au foot. | « o » et « e » sont collés, avec un « u » juste après
c[œu]r | Mon ~ bat vite. | « o » et « e » sont collés, avec un « u » juste après
[œu]f | La poule couve son ~. | « o » et « e » sont collés, avec un « u » juste après
coul[eur] | Quelle ~ préfères-tu ? | la fin s’écrit e, u, r
dans[eur] | Le ~ tourne sur lui-même. | la fin s’écrit e, u, r, comme dans « chanteur »
doct[eur] | Le ~ soigne mon genou. | la fin s’écrit e, u, r
fact[eur] | Le ~ apporte une lettre. | la fin s’écrit e, u, r
j[eu]ne | Ce ~ chien est joueur. | au milieu, il y a e, u
s[eu]l | Je lace mes chaussures tout ~. | au milieu, il y a e, u`,
  invar1: `
l[oin] | La lune est très ~. | la fin s’écrit o, i, n
pr[ès] | Viens tout ~ de moi. | un accent grave, et un « s » qu’on n’entend pas
t[ôt] | Le coq se lève ~. | un chapeau sur le « o », et un « t » qu’on n’entend pas
bient[ôt] | C’est ~ les vacances ! | deux petits mots collés, « bien » et « tôt »
[h]ier | Il a neigé ~. | il commence par un « h » qu’on n’entend pas
dem[ain] | Nous partons ~ matin. | la fin s’écrit a, i, n, comme dans « main »
toujour[s] | Mon chien est ~ content. | il finit par un « s » qu’on n’entend pas
jam[ais] | Cette tortue ne court ~. | la fin s’écrit a, i, s
souv[ent] | Je joue ~ dehors. | la fin s’écrit e, n, t
[en]core | Je veux ~ un câlin ! | le début s’écrit e, n
apr[ès] | On joue ~ les devoirs. | il finit comme « près », avec un accent grave
avan[t] | Lave tes mains ~ le repas. | il finit par un « t » qu’on n’entend pas
alor[s] | Il pleut, ~ on rentre. | il finit par un « s » qu’on n’entend pas
[au][ss]i | Moi ~, je sais nager ! | le début s’écrit a, u, puis il y a deux « s »
a[ss]e[z] | As-tu ~ mangé ? | deux « s », et un « z » qu’on n’entend pas
m[oins] | Cinq, c’est ~ que six. | on écrit o, i, n, et un « s » qui se tait
quan[d] | Je ris ~ tu me chatouilles. | il commence par « qu » et finit par « d »
co[mm]en[t] | Dis-moi ~ tu fais ! | deux « m », et un « t » qu’on n’entend pas
co[m]b[ien] | Devine ~ j’ai de billes ! | un « m » devant le « b », et la fin s’écrit i, e, n
pour[qu]oi | Dis-moi ~ tu ris ! | deux petits mots collés, « pour » et « quoi »
tro[p] | Cette soupe est ~ chaude. | il finit par un « p » qu’on n’entend pas
pui[s] | On goûte, ~ on joue dehors. | il finit par un « s » qu’on n’entend pas
don[c] | Il pleut, ~ je reste ici. | il finit par un « c »
ver[s] | Le chien court ~ moi. | il finit par un « s » qu’on n’entend pas
[en]tre | Le chat dort ~ deux coussins. | le début s’écrit e, n
c[on]tre | Pose l’échelle ~ le mur. | le début s’écrit c, o, n`,
  doubles1: `
ba[ll]e | Le chien rapporte la ~. | il y a deux « l »
be[ll]e | Cette coccinelle est ~. | il y a deux « l »
vi[ll]e | Le bus traverse la ~. | il y a deux « l »
po[mm]e | Un ver habite dans la ~. | il y a deux « m »
[h]o[mm]e | Cet ~ promène son chien. | un « h » qui se tait, puis deux « m »
bo[tt]e | J’ai de l’eau dans ma ~ ! | il y a deux « t »
pa[tt]e | Le héron dort sur une ~. | il y a deux « t »
le[tt]re | J’écris une ~ à papi. | il y a deux « t »
caro[tt]e | Le lapin cache sa ~. | un seul « r », mais deux « t »
a[ss]ie[tt]e | Ma purée fume dans l’~. | deux « s », et deux « t »
poi[ss]on | Le ~ fait des bulles. | entre deux voyelles, il faut deux « s » pour le son « s »
pou[ss]in | Le ~ sort de l’œuf. | entre deux voyelles, il faut deux « s » pour le son « s »
ta[ss]e | La ~ est pleine de lait. | entre deux voyelles, il faut deux « s » pour le son « s »
cla[ss]e | Le hamster de la ~ dort. | entre deux voyelles, il faut deux « s » pour le son « s »
ba[ll]on | Je gonfle un ~. | il y a deux « l »
couro[nn]e | Le roi a perdu sa ~. | un seul « r », mais deux « n »
te[rr]e | Le ver creuse la ~. | il y a deux « r »
beu[rr]e | Je tartine du ~. | il y a deux « r »
lune[tt]es | Papi cherche ses ~. | il y a deux « t », et un « s » à la fin`,

  /* ---------- CE2 ---------- */
  ill: `
sol[eil] | Le lézard se réchauffe au ~. | au masculin, la fin s’écrit e, i, l | y
rév[eil] | Mon ~ sonne à sept heures. | au masculin, la fin s’écrit e, i, l | y
ab[eille] | L’~ fabrique du miel dans la ruche. | au féminin, la fin s’écrit e, i, l, l, e | y
or[eille] | Le lapin dresse une ~. | au féminin, la fin s’écrit e, i, l, l, e | y
bout[eille] | Un message flotte dans une ~. | au féminin, la fin s’écrit e, i, l, l, e | y
f[euille] | La chenille mange une ~ verte. | au féminin, on écrit e, u, i, l, l, e | y
faut[euil] | Le chat griffe le ~ du salon. | au masculin, la fin s’écrit e, u, i, l | o
écur[euil] | L’~ cache des noisettes pour l’hiver. | au masculin, la fin s’écrit e, u, i, l | y
trav[ail] | Les fourmis ont fini leur ~. | au masculin, la fin s’écrit a, i, l | y
port[ail] | Le ~ du jardin grince quand on l’ouvre. | au masculin, la fin s’écrit a, i, l | y
p[aille] | Le poney dort sur la ~. | au féminin, la fin s’écrit a, i, l, l, e | y
méd[aille] | La championne montre sa ~ d’or. | au féminin, la fin s’écrit a, i, l, l, e | y
gren[ouille] | La ~ saute de pierre en pierre. | au féminin, la fin s’écrit o, u, i, l, l, e | y
citr[ouille] | Nous creusons une ~ pour la fête. | au féminin, la fin s’écrit o, u, i, l, l, e | s
fam[ille] | Toute la ~ part en randonnée. | la fin s’écrit i, l, l, e | y
chen[ille] | Cette ~ deviendra un papillon. | la fin s’écrit i, l, l, e | y
papi[ll]on | Un ~ bleu se pose sur mon doigt. | il y a deux « l » après le « i » | y
co[qu]i[ll]e | L’escargot rentre dans sa ~. | le son « k » s’écrit « qu », puis il y a deux « l » | k y`,
  gn: `
monta[gn]e | Le chamois grimpe dans la ~. | on écrit « gn », comme dans « gagner » | i
ch[am]pi[gn]on | Un lutin vit sous ce ~. | un « m » devant le « p », puis « gn » | e
ar[ai][gn]ée | Une ~ tisse sa toile au plafond. | on écrit a, i, puis « gn », et la fin est « ée » | è
c[am]pa[gn]e | On entend les grillons à la ~. | un « m » devant le « p », puis « gn » | n i
li[gn]e | Trace une ~ bien droite avec ta règle. | on écrit « gn », comme dans « signe » | i
si[gn]e | Mon voisin me fait un ~ de la main. | on écrit « gn », comme dans « ligne » | c
p[ei][gn]e | Le lion aurait besoin d’un ~ ! | le son « è » s’écrit e, i, puis il y a « gn » | è
a[gn][eau] | L’~ suit sa mère dans le pré. | il y a « gn », et la fin s’écrit e, a, u | o
ga[gn]er | Notre équipe vient de ~ le match. | on écrit « gn », et la fin s’écrit e, r | i é
c[oin] | Le hérisson dort dans un ~ du jardin. | la fin s’écrit o, i, n | u
p[oint] | N’oublie pas le ~ à la fin de ta phrase. | on écrit o, i, n, et un « t », comme dans « pointu » | u g
be[s]oin | Cette plante a ~ d’eau. | un seul « s » fait le son « z », et la fin s’écrit o, i, n | z
f[oin] | Les vaches mangent du ~ en hiver. | la fin s’écrit o, i, n | u
chi[en] | Mon ~ remue la queue. | la fin s’écrit i, e, n | a
musi[ci]en | Le ~ accorde sa guitare. | il vient de « musique », et le « c » fait le son « s » | z
magi[ci]en | Le ~ sort une colombe de son chapeau. | il vient de « magie », et la fin s’écrit c, i, e, n | s j
gardi[en] | Le ~ du zoo nourrit les loutres. | la fin s’écrit i, e, n | a`,
  irreg: `
f[e][mm]e | Cette ~ pilote un avion. | on entend « a », mais on écrit « e », avec deux « m » | a
m[on]sieu[r] | Bonjour ~, avez-vous vu mon chat ? | on entend « me », mais on écrit « mon », et le « r » se tait | c
[au]to[m]ne | En ~, les feuilles deviennent rousses. | le début s’écrit a, u, et un « m » se tait avant le « n » | o
se[p]t | Cette coccinelle a ~ points noirs. | un « p » se tait avant le « t » | è
t[em][ps] | Nous avons encore le ~ de jouer. | on écrit e, m, et la fin « ps » se tait | a n
cor[ps] | La tête, les pattes, le ~ : mon dessin est fini ! | la fin « ps » ne s’entend pas | t
pa[y]s | La Suisse est un ~ de montagnes. | au milieu, il y a un « y » | i é
doi[gt] | J’ai de la peinture sur chaque ~. | la fin « gt » ne s’entend pas | s
outi[l] | Papi range chaque ~ à sa place. | il finit par un « l » qu’on n’entend pas | s
siro[p] | Je verse du ~ de fraise dans l’eau. | il finit par un « p » qu’on n’entend pas | c t
co[mp]ter | Sais-tu ~ jusqu’à mille ? | un « m », puis un « p » qu’on n’entend pas | n é
se[c]on[d] | C’est mon ~ essai. | on entend « g », mais on écrit « c », et la fin est « d » | g
di[x]ième | Notre tortue fête son ~ anniversaire. | il vient de « dix », et le « x » reste, même si on entend « z » | z
parf[um] | Cette fleur a un ~ très doux. | la fin s’écrit u, m | i n
pr[in]t[emps] | Au ~, les hirondelles reviennent. | la fin s’écrit comme « temps » | a
clo[w]n | Le ~ a un gros nez rouge. | le son « ou » s’écrit o, w | u k
genti[l] | Ce gros chien est très ~. | un « l » à la fin, comme dans « gentille » | a j
fi[l]s | La lionne lèche son ~. | un « l » se tait au milieu | c
tr[an][qu]i[ll]e | Le lac est ~ ce matin. | le son « k » s’écrit « qu », et il y a deux « l » | k e
p[oê]le | Les crêpes sautent dans la ~. | on entend « oi », mais on écrit « o » puis « ê » | i a`,
  invar2: `
de[ss]u[s] | Cette chaise est solide, monte ~ ! | deux « s » au milieu, et un « s » qui se tait | c
de[ss]ou[s] | Soulève la pierre : un crabe se cache ~. | deux « s » au milieu, et un « s » qui se tait | c
[ai][ll]eur[s] | Il y a trop de bruit, allons ~. | le début s’écrit a, i, puis deux « l », et un « s » se tait | y
mieu[x] | Ce matin, le poulain va ~. | il finit par un « x » qui se tait | s
plu[s]ieur[s] | Ma cousine a ~ poissons rouges. | un « s » pour le son « z », et un « s » qui se tait | z
pourt[ant] | Il fait froid, ~ le soleil brille. | la fin s’écrit a, n, t | e m
b[eau]cou[p] | Les fourmis travaillent ~. | deux petits mots collés, « beau » et « coup » | t
m[ain]ten[ant] | Il faut partir ~. | on écrit « main », et la fin s’écrit a, n, t | e d
p[en]d[ant] | Le loir dort ~ tout l’hiver. | le premier son « an » s’écrit e, n, le deuxième a, n, et le « t » se tait | s
longt[emps] | Les tortues vivent très ~. | deux petits mots collés, « long » et « temps » | a
parf[ois] | Il neige ~ au mois d’avril. | la fin s’écrit comme « fois » | t
de[h]or[s] | Le chien veut aller ~. | il y a un « h » au milieu et un « s » à la fin | t
ded[ans] | Ouvre le coffre et regarde ~ ! | la fin s’écrit comme « dans » | t e
[en]suite | Lave-toi, ~ tu choisiras une histoire. | le début s’écrit e, n | a c
[en]f[in] | La pluie s’arrête ~ ! | deux petits mots collés, « en » et « fin » | a
[en]s[em]ble | Les oies voyagent ~ vers le sud. | d’abord e, n, puis e, m devant le « b » | a
surtou[t] | J’aime les fruits, ~ les cerises. | deux petits mots collés, « sur » et « tout » | d
plut[ôt] | Prends ~ le chemin de gauche. | un chapeau sur le « o », et un « t » qu’on n’entend pas | o s
[au][ss]it[ôt] | Je siffle et mon chien arrive ~. | deux petits mots collés, « aussi » et « tôt » | c
[au]tour | La Lune tourne ~ de la Terre. | deux petits mots collés, « au » et « tour » | e
de[rr]i[è]re | Le chat se cache ~ le rideau. | deux « r », et un accent grave | é
dev[ant] | Le berger marche ~ ses moutons. | la fin s’écrit a, n, t | s
depui[s] | Il pleut ~ ce matin. | il finit par un « s » qu’on n’entend pas | t
partou[t] | Le chiot a mis de la boue ~ ! | deux petits mots collés, « par » et « tout » | d
pres[qu]e | J’ai ~ fini mon puzzle. | le son « k » s’écrit « qu » | k c
d[é]j[à] | Les canetons savent ~ nager. | un accent aigu, puis un accent grave | a g`,
  familles: `
b[eau]té | La ~ du coucher de soleil nous étonne. | il vient de « beau », avec « té » à la fin | o
propre[té] | La ~ de la cage est importante. | il vient de « propre », avec « té » à la fin | è
bon[té] | La ~ de cette reine est célèbre. | il vient de « bon », avec « té » à la fin | m è
d[en]tiste | Le ~ soigne le crocodile. | il vient de « dent » | a c
l[ai]tier | Le ~ remplit ses bouteilles. | il vient de « lait » | è é
fermi[er] | Le ~ rentre ses vaches le soir. | il vient de « ferme », et la fin s’écrit i, e, r | é
é[c]oli[er] | Cet ~ a oublié son cartable. | il vient de « école », et la fin s’écrit i, e, r | k
poli[c]ier | Le ~ arrête les voitures devant l’école. | il vient de « police », et le « c » reste | s é
sor[c]i[è]re | La ~ prépare une soupe au potiron. | le son « s » s’écrit d’abord « s », puis « c », et un « e » porte un accent grave | s é
ber[g][è]re | La ~ compte ses moutons. | il vient de « berger », avec un accent grave | j é
lon[gu]eur | Mesure la ~ de la table avec ta règle. | il vient de « long », et un « u » garde le son du « g » | a
[h][au]teur | Cette girafe mesure cinq mètres de ~. | il vient de « haut » | o
lar[g]eur | La ~ du fossé inquiète le poney. | il vient de « large » | j
dou[c]eur | Le pelage du lapin est d’une grande ~. | il vient de « douce » | s x
vite[ss]e | Le guépard court à toute ~. | il vient de « vite », avec deux « s » | c
riche[ss]e | Cette forêt est une ~ pour la planète. | il vient de « riche », avec deux « s » | c
souple[ss]e | La ~ du chat est étonnante. | il vient de « souple », avec deux « s » | c
fi[ll]e[tt]e | La ~ construit une cabane. | il vient de « fille », avec deux « t » | y è
cloche[tt]e | La chèvre porte une ~ au cou. | il vient de « cloche », avec deux « t » | è`,

  /* ---------- CM1 ---------- */
  doubles2: `
a[pp]r[en]dre | Le moniteur va nous ~ à nager. | les verbes en « ap- » ont souvent deux « p » | a
a[pp]orter | Peux-tu ~ ton ballon demain ? | les verbes en « ap- » ont souvent deux « p » | b é
a[pp]rocher | Il ne faut pas ~ du nid. | les verbes en « ap- » ont souvent deux « p » | é
a[rr]iver | Le train va ~ dans deux minutes. | il y a deux « r » | é
a[rr][ê]ter | La policière va ~ les voitures. | deux « r », et un chapeau sur le « e » | è é
a[tt][en]dre | Il faut ~ que la colle sèche. | les verbes en « at- » ont presque tous deux « t » | a
a[tt]ra[p]er | Le chaton essaie d’~ son ombre. | deux « t », mais un seul « p » | p é
a[tt]acher | Pense à ~ ta ceinture. | les verbes en « at- » ont presque tous deux « t » | é
a[cc]rocher | Nous allons ~ nos dessins au mur. | il y a deux « c » avant le « r » | k é
e[ff]a[c]er | La gomme sert à ~. | deux « f », puis un « c » pour le son « s » | s é
e[ff]or[t] | Encore un petit ~, et nous serons au sommet ! | deux « f », et un « t » qu’on n’entend pas | d
a[ff]i[ch]e | Une ~ annonce le spectacle. | il y a deux « f » | é
o[ff]rir | Je veux ~ ce collier de pâtes à mamie. | il y a deux « f » | e
di[ff]i[c]ile | Ce labyrinthe est vraiment ~. | deux « f », puis un « c » pour le son « s » | s
si[ff]ler | Le merle sait ~ très fort. | deux « f », comme dans « souffler » | c é
nou[rr]ir | Les mésanges doivent ~ leurs petits. | il y a deux « r » au milieu | e
cou[rr]ier | La factrice distribue le ~. | il y a deux « r » au milieu | é
i[mm][en]se | La baleine bleue est ~. | deux « m », puis e, n | a c
a[nn]ée | La Terre met une ~ à tourner autour du Soleil. | deux « n », et la fin s’écrit « ée » | è
perso[nn]e | Il n’y a ~ dans la cabane. | il y a deux « n » | s
co[ll]ine | Le moulin est en haut de la ~. | il y a deux « l » | n`,
  invar3: `
d[è]s | Nous partirons ~ que le jour se lève. | un accent grave, et un « s » qui se tait | é e
[c]ep[en]d[ant] | Il fait froid ; ~, le soleil brille. | deux petits mots collés, « ce » et « pendant » | s
lors[que] | Les hiboux sortent ~ la nuit tombe. | deux petits mots collés, « lors » et « que » | k
puis[que] | Restons à l’abri, ~ l’orage approche. | deux petits mots collés, « puis » et « que » | k
malgr[é] | Nous sommes sortis ~ la pluie. | il finit par « gré », comme dans « de bon gré » | è
parmi | Un cygne noir nage ~ les cygnes blancs. | il ne prend jamais de « s » à la fin | s
[au]t[ant] | Il y a ~ de filles que de garçons dans l’équipe. | le début s’écrit a, u, et la fin a, n, t | o e
dav[ant]age | Mon cousin voudrait ~ de purée. | il ressemble à « avantage », avec un « d » devant | e j
[s]inon | Mets un bonnet, ~ tu auras froid. | deux petits mots collés, « si » et « non » | c m
[ain]si | Plie la feuille ~ : le bateau est prêt ! | le début s’écrit a, i, n | e c
t[an]di[s] | Je lis ~ que mon frère dessine. | on écrit a, n, et la fin est un « s » | e
soud[ain] | Tout est calme ; ~, une branche craque. | la fin s’écrit a, i, n | e
volonti[ers] | Je reprendrais ~ du gratin. | la fin s’écrit i, e, r, s | é
[en]viron | À sa naissance, un éléphanteau pèse ~ cent kilos. | le début s’écrit e, n | a
s[au]f | Tous les chats dorment, ~ le mien. | le son « o » s’écrit a, u | o p
[h]éla[s] | Je voulais jouer dehors ; ~, il pleut. | un « h » au début, et un « s » à la fin | c è
dé[s]orm[ais] | Notre chienne a ~ son propre panier. | un seul « s » pour le son « z », et la fin s’écrit a, i, s | z è
[au]tref[ois] | On s’éclairait ~ à la bougie. | il y a « autre » et « fois » dans ce mot, sans « s » au milieu | t
te[ll]em[ent] | Il a ~ ri qu’il en pleure. | deux « l », et la fin s’écrit e, n, t | a`,
  suffixes: `
a[dd]i[tion] | Vérifie ton ~ avec la calculatrice. | deux « d », et la fin s’écrit t, i, o, n | s c
a[tt]en[tion] | Traverse en faisant ~. | deux « t », et la fin s’écrit t, i, o, n | s a
nata[tion] | Les otaries sont des championnes de ~. | la fin s’écrit t, i, o, n | s
inv[en][tion] | La roue est une ~ très ancienne. | on écrit e, n, et la fin s’écrit t, i, o, n | a s
opéra[tion] | La soustraction est une ~. | la fin s’écrit t, i, o, n | s
récréa[tion] | Pendant la ~, on saute à la corde. | la fin s’écrit t, i, o, n | s
émi[ssion] | J’ai vu une ~ sur les pieuvres. | la fin s’écrit s, s, i, o, n, comme dans « mission » | t c
permi[ssion] | Demande la ~ avant de sortir. | la fin s’écrit s, s, i, o, n, comme dans « mission » | t
télévi[sion] | La ~ est éteinte depuis hier. | un seul « s » fait le son « z », comme dans « vision » | z
coura[ge]u[x] | Ce petit hérisson est ~. | il garde le « e » de « courage », et un « x » se tait | j s
[h]eureu[x] | Le chien est ~ de nous retrouver. | un « h » au début et un « x » à la fin, qui se taisent | s
pré[c]ieu[x] | Ce vieux livre est ~. | un « c » pour le son « s », et un « x » qui se tait | s
nua[ge]u[x] | Le ciel reste ~ toute la journée. | il garde le « e » de « nuage », et un « x » se tait | j s
[c]urieu[x] | Le raton laveur est un animal ~. | il finit par un « x », même au singulier | k s
l[en]tem[ent] | Le paresseux grimpe ~ à l’arbre. | il vient de « lente », avec « ment » à la fin | a
g[en]tim[ent] | La vétérinaire parle ~ au chaton. | il vient de « gentil », avec « ment » à la fin | a j
prud[emm]ent | Le renard s’avance ~ vers la route. | on entend « a », mais on écrit « emm », car il vient de « prudent » | a
rarem[ent] | Le panda roux descend ~ de son arbre. | il vient de « rare », avec « ment » à la fin | a
dou[c]em[ent] | La neige tombe ~ sur le village. | il vient de « douce », avec « ment » à la fin | s a
vr[ai]m[ent] | Cette cascade est ~ haute. | il vient de « vrai », avec « ment » à la fin | a è
polim[ent] | Elle demande ~ son chemin. | il vient de « poli », avec « ment » à la fin | a
réc[emm]ent | Un faon est né ~ dans le parc. | on entend « a », mais on écrit « emm », car il vient de « récent » | a
pati[emm]ent | Le héron attend ~ un poisson. | on entend « a », mais on écrit « emm », car il vient de « patient » | a
méch[amm]ent | Le loup du conte ricane ~. | on écrit « amm », car il vient de « méchant » | e
bruy[amm]ent | Les oies crient ~ dans la cour. | on écrit « amm », car il vient de « bruyant » | e i
jardin[age] | Mamie adore le ~. | il vient de « jardin », avec « age » à la fin | j
vo[y]age | Les cigognes partent pour un long ~. | un « y » au milieu, et « age » à la fin | i j
ne[tt]o[y]age | Le grand ~ de la plage a lieu dimanche. | deux « t », un « y », et « age » à la fin | i è`,
  grecs: `
élé[ph]an[t] | L’~ se douche avec sa trompe. | le son « f » s’écrit « ph », et le « t » se tait | f e
d[au][ph]in | Le ~ joue dans les vagues. | on écrit a, u, puis le son « f » s’écrit « ph » | f o
[ph]arma[c]ie | La ~ est ouverte le dimanche. | le son « f » s’écrit « ph », et le son « s » s’écrit « c » | f s
[ph]oto | Souris, je prends une ~ ! | le son « f » s’écrit « ph » | f
[ph]ra[s]e | Une ~ commence par une majuscule. | le son « f » s’écrit « ph », et le « s » fait « z » | f z
[ph]o[qu]e | Un ~ se repose sur la glace. | « ph » pour le son « f », « qu » pour le son « k » | f k
al[ph]abe[t] | Il y a vingt-six lettres dans l’~. | le son « f » s’écrit « ph », et le « t » se tait | f é
télé[ph]one | Le ~ sonne dans le salon. | le son « f » s’écrit « ph » | f
[th][é][â]tre | Nous jouons une pièce de ~. | un « h » après le premier « t », et un chapeau sur le « a » | a
p[an][th][è]re | La ~ noire se cache dans les feuillages. | un « h » après le « t », et un accent grave | e é
r[y][th]me | Tape dans tes mains en suivant le ~. | un « y », puis « th » | i
p[y]ramide | Les Égyptiens ont bâti une immense ~. | le premier son « i » s’écrit « y » | i
g[y]mna[s]e | La classe va au ~ le mardi. | un « y » après le « g », et un seul « s » | i z
bi[c][y]cle[tt]e | Ma tante va au travail à ~. | « cy » comme dans « cycle », et deux « t » | s i
or[ch]estre | Les violons de l’~ s’accordent. | le son « k » s’écrit « ch » | k
[ch]orale | Notre ~ chante pour la fête de l’école. | le son « k » s’écrit « ch » | k
é[ch]o | Crie dans la grotte, et l’~ te répond ! | le son « k » s’écrit « ch » | k
m[y]st[è]re | Cette empreinte reste un ~. | un « y » après le « m », et un accent grave | i é
lab[y]r[in][th]e | La souris a traversé tout le ~. | d’abord « y », puis i, n, et enfin « th » | i
[rh]ino[c]éros | Le ~ se roule dans la boue. | un « h » après le « r », et un « c » pour le son « s » | s
sa[x]o[ph]one | Mon oncle joue du ~. | un « x », puis « ph » pour le son « f » | f k`,

  /* ---------- CM2 ---------- */
  muettes2: `
estoma[c] | Mon ~ gargouille : j’ai faim ! | il finit par un « c » qu’on n’entend pas | k t
persi[l] | J’ajoute un brin de ~ dans la salade. | il finit par un « l » qui se tait souvent | c
sour[c]i[l] | Le clown lève un ~ étonné. | « c » pour le son « s », et un « l » qui se tait | s
respe[ct] | Le ~ des animaux commence par le calme. | la fin « ct » se tait, mais on l’entend dans « respecter » | è k
plom[b] | Le ~ est un métal très lourd. | un « b » à la fin, comme dans « plombier » | n
cham[p] | Des perdrix traversent le ~ de blé. | un « p » à la fin, comme dans « champêtre » | t n
galo[p] | Le poulain part au ~. | un « p » à la fin, comme dans « galoper » | t d
con[c]our[s] | Notre potiron a gagné le ~. | il finit par un « s », même au singulier | t k
velour[s] | Les bois du jeune cerf sont couverts de ~. | il finit par un « s », même au singulier | t
univer[s] | Les étoiles remplissent l’~. | un « s » à la fin, comme dans « universel » | t è
poi[ds] | Quel est le ~ d’un hippopotame ? | la fin « ds » ne s’entend pas | t x
pui[ts] | Le seau remonte du ~. | la fin « ts » ne s’entend pas | x e
foular[d] | Le pirate noue un ~ autour de sa tête. | il finit par un « d » qu’on n’entend pas | t
brou[ill]ar[d] | Le phare guide les bateaux dans le ~. | deux « l » après le « i », et un « d » qui se tait | y t
[h]a[s]ar[d] | Elle a trouvé ce trésor par ~. | un « h », un seul « s », et un « d », comme dans « hasardeux » | z t
regar[d] | Le ~ du hibou est perçant. | un « d » à la fin, comme dans « regarder » | t
progr[ès] | Tu as fait de gros ~ en lecture. | un accent grave et un « s », même au singulier | é t
su[cc][ès] | Le spectacle de marionnettes a un grand ~. | deux « c », un accent grave et un « s » qui se tait | x é
bon[h]eur | Quel ~ de revoir la mer ! | un « h » se cache au milieu, juste après « bon » | e
sou[h]ai[t] | Le génie de la lampe exauce un ~. | un « h » au milieu, et un « t », comme dans « souhaiter » | è d
vé[h]i[c]ule | Ce ~ roule à l’électricité. | un « h » se cache au milieu | k
[h]umide | La truffe du chien est ~. | il commence par un « h », comme dans « humidité » | m`,
  finales: `
ly[cée] | Ma grande sœur entre au ~. | nom masculin, mais la fin s’écrit « ée » | i s
mu[s]ée | Le ~ possède un squelette de mammouth. | nom masculin, mais la fin s’écrit « ée » | z
tro[ph]ée | L’équipe soulève son ~. | on écrit « ph », et la fin s’écrit « ée » | f
scarab[ée] | Un ~ doré grimpe sur l’écorce. | nom masculin, mais la fin s’écrit « ée » | k
journ[ée] | Quelle belle ~ à la plage ! | au féminin, la fin s’écrit « ée » | n
poi[gn][ée] | La ~ de la porte est en cuivre. | au féminin, la fin s’écrit « ée », après « gn » | i è
fu[s][ée] | La ~ décolle dans un grand nuage blanc. | au féminin, la fin s’écrit « ée » | z
clar[té] | La ~ de la lune suffit pour marcher. | les noms en « té » n’ont presque jamais de « e » à la fin | e k
san[té] | Marcher est bon pour la ~. | les noms en « té » n’ont presque jamais de « e » à la fin | e
[qu]ali[té] | La patience est une belle ~. | les noms en « té » n’ont presque jamais de « e » à la fin | k e
ami[tié] | L’~ entre le lion et la souris est célèbre. | les noms en « tié » n’ont pas de « e » à la fin | e
moi[tié] | Garde la ~ de la tarte pour papa. | les noms en « tié » n’ont pas de « e » à la fin | e
vict[oire] | La ~ de la tortue a surpris le lièvre. | au féminin, la fin s’écrit o, i, r, e | k a
mém[oire] | L’éléphant a une excellente ~. | au féminin, la fin s’écrit o, i, r, e | a
te[rr]it[oire] | Le rouge-gorge défend son ~. | deux « r », et il finit par « oire », même au masculin | a
coul[oir] | Les patins à roulettes sont interdits dans le ~. | au masculin, la fin s’écrit o, i, r | e
mir[oir] | La perruche se regarde dans le ~. | au masculin, la fin s’écrit o, i, r | e
ré[s]erv[oir] | Le ~ d’eau du village est plein. | un seul « s » pour le son « z », et la fin s’écrit o, i, r | z e
a[cc][ueil] | Les panneaux mènent à l’~ du parc. | il y a deux « c », puis on écrit u, e, i, l | k y
or[gueil] | Le paon gonfle ses plumes avec ~. | après le « g », on écrit u, e, i, l | y
[cueill]ir | Nous allons ~ des mûres. | après le « c », on écrit u, e, i, l, l | k y`,
  savants: `
a[qu]ari[um] | Le requin tourne dans le grand ~. | « aqua » veut dire « eau », et la fin s’écrit u, m | k o
a[qu]ati[qu]e | La loutre est un animal ~. | « aqua » veut dire « eau », et la fin s’écrit « que » | k c
maxim[um] | Cet ascenseur porte huit personnes au ~. | la fin s’écrit u, m, comme dans « album » | o
gé[o]gra[ph]ie | En ~, nous étudions les fleuves. | « géo » veut dire « terre », et le son « f » s’écrit « ph » | f j
[h]émis[ph]ère | L’Australie est dans l’~ Sud. | « hémi » veut dire « moitié », et le son « f » s’écrit « ph » | f
atmos[ph]ère | L’~ protège la Terre. | il finit comme « sphère », avec « ph » et un accent grave | f
[h][y]giène | Se brosser les dents, c’est une question d’~. | un « h » au début, puis un « y » | i j
s[y]métrie | Les ailes du papillon montrent une ~ parfaite. | « sym » veut dire « ensemble » et s’écrit avec « y » | i c
s[y]non[y]me | « Content » est un ~ de « joyeux ». | il y a deux « y », et aucun « i » | i
[h][y]po[th]èse | Le savant vérifie son ~. | un « h », un « y », puis « th » | i z
ar[ch]ipe[l] | Les tortues géantes peuplent cet ~. | on écrit « ch », et la fin s’écrit e, l | s è
é[qu]at[eur] | Il fait chaud toute l’année près de l’~. | « équ » veut dire « égal », et la fin s’écrit « ateur » | k c
s[qu]ele[tt]e | Le ~ humain compte plus de deux cents os. | on écrit « squ », et il y a deux « t » | k è
[sc]ène | Les comédiens saluent sur la ~. | il commence par « sc » pour le son « s » | é
[sc]i[en]ce | La ~ cherche à comprendre le monde. | il commence par « sc » pour le son « s » | a
de[sc][en]dre | L’ours sait ~ d’un arbre à reculons. | le son « s » s’écrit « sc », puis on écrit e, n | a s
a[sc][en]seur | L’~ s’arrête au troisième étage. | le son « s » s’écrit d’abord « sc », puis « s » | a s
di[sc]ipline | L’escrime est une ~ olympique. | le son « s » s’écrit « sc » | s
pi[sc]ine | Les canards ont envahi la ~ ! | le son « s » s’écrit « sc » | s
mu[sc]le | Le cœur est un ~. | on écrit « sc », et on entend bien les deux lettres | k
astronome | L’~ observe Saturne dans son télescope. | « astro » veut dire « étoile », et il n’y a qu’un « n » | n
[h]e[ct]are | Un carré de cent mètres de côté mesure un ~. | un « h » au début, et « hect » veut dire « cent » | k è`,
  pieges: `
l[an]g[a]ge | Les abeilles ont un ~ dansé. | pas de « u » après le « g », même s’il vient de « langue » | u e
pro[f]e[ss]eur | Le ~ de musique joue du violon. | un seul « f », mais deux « s » | f
déve[l]o[pp]er | La pluie aide la graine à se ~. | un seul « l », mais deux « p » | l
ét[an][g] | Des hérons vivent au bord de l’~. | il finit par un « g » qu’on n’entend pas | e
cou[r]ir | L’autruche peut ~ à soixante-dix kilomètres à l’heure. | un seul « r » au milieu | r e
a[p]er[c]evoir | On peut ~ des chamois avec les jumelles. | un seul « p », et un « c » pour le son « s » | p s
e[x]er[c]i[c]e | Cet ~ de gymnastique étire le dos. | pas de « h » après le « x », et deux fois « c » | s h
maga[z]ine | Ce ~ parle des animaux de la savane. | il prend un « z », alors que « magasin » prend un « s » | s
a[d]re[ss]e | N’oublie pas d’écrire ton ~. | un seul « d », mais deux « s » | d c
o[cc]a[s]ion | J’ai eu l’~ de voir une baleine. | deux « c », mais un seul « s » | z k
bi[z]a[rr]e | Un bruit ~ sort du grenier. | un seul « z », mais deux « r » | s z
[h]ori[z]on | Le soleil se couche à l’~. | un « h » au début, et un « z » au milieu | s
ba[l]ade | Nous faisons une ~ en forêt. | un seul « l », quand c’est une promenade | l
e[x][em]ple | Donne un ~ de mammifère marin. | on écrit e, m devant le « p », et pas de « h » | a h
e[xc]e[ll]ent | Cette soupe au potiron est un ~ repas. | un « c » après le « x », et deux « l » | a s
[h]iron[d]e[ll]e | L’~ revient au printemps. | un « h » au début, et deux « l » à la fin | è
ma[rr][ai]ne | Ma ~ m’a appris à tricoter. | deux « r », puis a, i | è
pa[rr][ain] | Mon ~ est pompier. | deux « r », et la fin s’écrit a, i, n | e
enve[l]o[pp]e | Colle un timbre sur l’~. | un seul « l », mais deux « p » | l a
a[g]r[an]dir | Le castor veut ~ son barrage. | un seul « g » ; il vient de « grand » | g e
ma[mm]i[f]ère | La baleine est un ~. | deux « m », mais un seul « f » | f é
a[g]réable | Une petite brise rend la marche ~. | un seul « g » | g è`
};
