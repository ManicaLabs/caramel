/* ============ COMPAGNON : DONNÉES (v11, couleurs redessinées en v2.1) ============
   Module pur (aucun accès au DOM). Ids, prix et champs identiques à la v11 : les sauvegardes migrées y font
   référence (monture possédée, accessoires portés). Seule l'apparence a changé en v2.1 (compagnon redessiné,
   js/ui/mount-svg.js : couleurs, emoji du capybara) : elle n'est jamais enregistrée dans les sauvegardes.
   MOUNTS[type] : em = emoji (le capybara n'a pas d'emoji : 🐹, rongeur rond et petites oreilles, plutôt que le castor
                  🦫, absent des Android antérieurs à 11) · label = nom affiché · noun = nom commun (templating {leM}…)
                  g = genre grammatical de la monture (licorne = féminin) · kind = squelette SVG
                  horn = corne (licorne) · price = prix en 🍎 · body/mane/belly = robe, crins, ventre et museau
                  look = couleurs de détail du dessin : inner (creux des oreilles), hoof (sabots), sock (bas des
                  jambes), blaze (liste), shade (pattes du fond), mane2/mane3 (bandes de crinière), paw (pieds),
                  nose (truffe), wave (vague), spike (piques), wing (ailes), horn (cornes), muzzle (museau du
                  capybara), fin (nageoires du dauphin), frill (collerettes du dragon) ; v2.5 : beak (bec), feet (pattes des
                  oiseaux), et ce que chaque nouvelle espèce documente
   FOODS : faim / joie = gain de jauge · say = l'aliment avec son article : le compagnon dit « Miam, une carotte ! » en
           le croquant (foodLine ; clips enregistrés : js/content/voice-lines.js) · DIET[type] = les 3 aliments de l'espèce (v2.4)
   SHOP : slot = emplacement (un seul objet porté par slot : head face neck back wings tail magic) */

export const MOUNTS = {
  pony:    { em:'🐴', label:'Poney',    noun:'poney',    g:'m', kind:'horse',   price:0,   body:'#c8863f', mane:'#7a4a24', belly:'#f0d2a2',
             look:{ inner:'#e8a98a', hoof:'#5e3a22' } },
  horse:   { em:'🐎', label:'Cheval',   noun:'cheval',   g:'m', kind:'horse',   price:60,  body:'#9a5530', mane:'#2e1c14', belly:'#d6a679',
             look:{ inner:'#c98a6a', hoof:'#2a1a12', sock:'#2e1c14', blaze:'#fffaf0' } },
  cat:     { em:'🐱', label:'Chat',     noun:'chat',     g:'m', kind:'cat',     price:80,  body:'#f59e3b', mane:'#c8641c', belly:'#fff1d6',
             look:{ inner:'#ffb3c1', paw:'#fff1d6' } },
  capy:    { em:'🐹', label:'Capybara', noun:'capybara', g:'m', kind:'capy',    price:100, body:'#b07a4c', mane:'#7f5232', belly:'#dcb48a',
             look:{ paw:'#5e3d26', inner:'#6e4630', nose:'#2e1d14', muzzle:'#c99467' } },
  dolphin: { em:'🐬', label:'Dauphin',  noun:'dauphin',  g:'m', kind:'dolphin', price:120, body:'#9cc4e4', mane:'#7aa6cc', belly:'#f7fbff',
             look:{ fin:'#86b1d6', wave:'#c9ecff' }, coat:'peau', water:true },
  lion:    { em:'🦁', label:'Lion',     noun:'lion',     g:'m', kind:'lion',    price:130, body:'#eaa63c', mane:'#a8521e', belly:'#fde7b0',
             look:{ inner:'#a8521e', nose:'#7a4528' } },
  unicorn: { em:'🦄', label:'Licorne',  noun:'licorne',  g:'f', kind:'horse',   horn:1, price:150, body:'#fdf8ff', mane:'#f9a8d4', belly:'#ffe9f4',
             look:{ inner:'#ffc4dd', hoof:'#f6c344', shade:'#e6dcf6', mane2:'#c4b5fd', mane3:'#93c5fd' } },
  dragon:  { em:'🐉', label:'Dragon',   noun:'dragon',   g:'m', kind:'dragon',  price:150, body:'#3db6a2', mane:'#23806f', belly:'#fdf0c4',
             look:{ spike:'#f59e45', wing:'#ffcf8c', horn:'#fff3d6', frill:'#ffc27a' }, coat:'ecailles' },
  /* v2.5 (demande du parent du 07/10/2026 : « l'ours, le chien, un oiseau, la baleine et le koala, des animaux que les
     enfants aiment » ; pour l'oiseau : « fais les 4 » — chouette, perroquet, pingouin, poussin). coat = ce que le
     brossage complimente (poil par défaut, peau, ecailles, plumes) ; water = vit dans l'eau (scène du lac, pas d'ombre
     au sol, « faire un petit tour » au lieu de « se dégourdir les pattes ») */
  /* -- terre (ours, koala, chien) : look.muzzle = museau clair de l'ours, look.paw = pieds gris foncé du koala et
     chaussettes du chien, look.blaze (repli blanc) = bout de la queue du chien ; liste et museau du chien = belly -- */
  bear:    { em:'🐻', label:'Ours',      noun:'ours',      g:'m', kind:'bear',   price:110, body:'#a8703f', mane:'#7a4a24', belly:'#e8c79a',
             look:{ inner:'#e8c79a', nose:'#2e1d14', muzzle:'#e8c79a' } },
  koala:   { em:'🐨', label:'Koala',     noun:'koala',     g:'m', kind:'koala',  price:90,  body:'#a9a9b8', mane:'#7c7c8c', belly:'#f2f0f5',
             look:{ inner:'#f4f2f7', nose:'#3a3340', paw:'#77748a' } },
  dog:     { em:'🐶', label:'Chien',     noun:'chien',     g:'m', kind:'dog',    price:70,  body:'#d9a066', mane:'#8a5a32', belly:'#fff1dc',
             look:{ inner:'#8a5a32', nose:'#2e1d14', paw:'#fff1dc' } },
  /* -- eau (baleine) -- */
  whale:   { em:'🐳', label:'Baleine',   noun:'baleine',   g:'f', kind:'whale',  price:140, body:'#6f9fd8', mane:'#5585c0', belly:'#eaf4ff',
             look:{ fin:'#5d8fcc', wave:'#c9ecff' }, coat:'peau', water:true },
  /* -- oiseaux (chouette, perroquet, pingouin, poussin) -- */
  owl:     { em:'🦉', label:'Chouette',  noun:'chouette',  g:'f', kind:'bird',   price:120, body:'#b98a5a', mane:'#8a6038', belly:'#f3dfc0',
             look:{ beak:'#f0a830', beak2:'#c98320', feet:'#f2b33d', wing:'#9a6a3e', disk:'#fbefd9' }, coat:'plumes' },
  parrot:  { em:'🦜', label:'Perroquet', noun:'perroquet', g:'m', kind:'bird',   price:130, body:'#4cc26a', mane:'#e8453c', belly:'#ffe066',
             look:{ head:'#e8453c', face:'#fffaf0', beak:'#f4ead6', beak2:'#4a3a34', wing:'#3a8de0', tail2:'#ffd23f', feet:'#8a8a9a' }, coat:'plumes' },
  penguin: { em:'🐧', label:'Pingouin',  noun:'pingouin',  g:'m', kind:'bird',   price:110, body:'#3d4a63', mane:'#2a3346', belly:'#fbfbff',
             look:{ beak:'#ffb02e', beak2:'#f08c1c', feet:'#ffb02e' }, coat:'plumes' },
  chick:   { em:'🐥', label:'Poussin',   noun:'poussin',   g:'m', kind:'bird',   price:70,  body:'#ffd84a', mane:'#f6b92b', belly:'#fff3b0',
             look:{ beak:'#ff9a3c', beak2:'#f07a22', feet:'#ff9a3c', wing:'#ffcd38' }, coat:'plumes' },
  /* -- v2.12 (demande du parent du 22/12/2026) : douze de plus, un dessin par fichier (js/ui/species/<type>.js) -- */
  panda:   { em:'🐼', label:'Panda',         noun:'panda',         g:'m', kind:'panda',   price:120, body:'#fbf8f2', mane:'#3a3338', belly:'#fffdf8',
             look:{ inner:'#5a5058', nose:'#2e2529', paw:'#3a3338' } },
  redpanda:{ em:'🦝', label:'Panda roux',    noun:'panda roux',    g:'m', kind:'redpanda',price:110, body:'#d9682f', mane:'#6b3320', belly:'#5a2c1e',
             look:{ inner:'#fff3e2', nose:'#2e1d14', muzzle:'#fff3e2', paw:'#4a251a' } },
  croc:    { em:'🐊', label:'Crocodile',     noun:'crocodile',     g:'m', kind:'croc',    price:140, body:'#6fae4e', mane:'#47803a', belly:'#f1ecb8',
             look:{ spike:'#4f8a3e', nose:'#33591f' }, coat:'ecailles' },
  hippo:   { em:'🦛', label:'Hippopotame',   noun:'hippopotame',   g:'m', kind:'hippo',   price:130, body:'#a792b8', mane:'#7f6a92', belly:'#e9cfd8',
             look:{ inner:'#f0b6c4', muzzle:'#c3aecb', nose:'#5e4a6e' }, coat:'peau' },
  snake:   { em:'🐍', label:'Serpent',       noun:'serpent',       g:'m', kind:'snake',   price:90,  body:'#7cc552', mane:'#4c9640', belly:'#fbf0a8',
             look:{ spike:'#f6b83c', nose:'#3c7030' }, coat:'ecailles' },
  guinea:  { em:'🐹', label:'Cochon d’Inde', noun:'cochon d’Inde', g:'m', kind:'guinea',  price:60,  body:'#c9793c', mane:'#5d3a26', belly:'#fff6e8',
             look:{ inner:'#f0a9a0', nose:'#e58b8b', paw:'#f3b9a8', blaze:'#fff6e8' } },
  wolf:    { em:'🐺', label:'Loup',          noun:'loup',          g:'m', kind:'wolf',    price:130, body:'#8b95a6', mane:'#566074', belly:'#f1f3f7',
             look:{ inner:'#d9a9a9', nose:'#2b2f3a' } },
  tiger:   { em:'🐯', label:'Tigre',         noun:'tigre',         g:'m', kind:'tiger',   price:140, body:'#f39a34', mane:'#3b2a22', belly:'#fff6e4',
             look:{ inner:'#fff0dc', nose:'#e07a7a', paw:'#fff6e4' } },
  flamingo:{ em:'🦩', label:'Flamant rose',  noun:'flamant rose',  g:'m', kind:'flamingo',price:120, body:'#ff9dbb', mane:'#f26d97', belly:'#ffd3e0',
             look:{ beak:'#ffe9dc', beak2:'#3a2c33', feet:'#f07c9c', wing:'#f97fa6' }, coat:'plumes' },
  giraffe: { em:'🦒', label:'Girafe',        noun:'girafe',        g:'f', kind:'giraffe', price:150, body:'#f6c65b', mane:'#a9622c', belly:'#fff1cf',
             look:{ inner:'#f0b3a0', hoof:'#6b3f22', horn:'#a9622c', nose:'#8a5a34', muzzle:'#fbe3a6' } },
  rabbit:  { em:'🐰', label:'Lapin',         noun:'lapin',         g:'m', kind:'rabbit',  price:70,  body:'#dfbf98', mane:'#b08a62', belly:'#fffaf2',
             look:{ inner:'#f7b7bf', nose:'#e5828f', paw:'#fffaf2' } },
  kangaroo:{ em:'🦘', label:'Kangourou',     noun:'kangourou',     g:'m', kind:'kangaroo',price:130, body:'#c98250', mane:'#8f5430', belly:'#f3d5b0',
             look:{ inner:'#efb09a', nose:'#3a251a', paw:'#8f5430' } }
};
/* ce que le brossage complimente, et l'eau */
export const coatOf = type => (MOUNTS[type] && MOUNTS[type].coat) || 'poil';
export const inWater = type => !!(MOUNTS[type] && MOUNTS[type].water);

/* Aliments (v2.4, retour du parent du 07/10/2026 : « adapter la nourriture selon l'animal ») : chaque espèce a SES trois
   aliments, sur le modèle v11 — un petit (5 🍎, +15 faim), un moyen (10 🍎, +30 faim, +5 joie), un régal (25 🍎, +70 faim,
   +12 joie). Ids stables (sauvegardes, clips de voix) ; carotte, pomme (la Poire) et tarte : ids v11 gardés pour la
   famille du cheval. Un même aliment peut nourrir deux espèces (poisson : chat et dauphin ; poire : poney, cheval et
   licorne) : mêmes prix et gains partout. Emoji d'Emoji 12 au plus (Android anciens) ; un emoji = un seul aliment
   (miettes de js/ui/companion-life.js, CRUMBS). */
export const FOODS = [
  /* poney, cheval (et licorne pour la poire) */
  { id:'carotte',    e:'🥕', name:'Carotte',    price:5,  faim:15, joie:0,  say:'une carotte' },
  { id:'pomme',      e:'🍐', name:'Poire',      price:10, faim:30, joie:5,  say:'une poire' },   /* id gardé (sauvegardes) ; une « pomme » à 10 🍎 prêtait à confusion (D4-24) */
  { id:'tarte',      e:'🥧', name:'Tarte',      price:25, faim:70, joie:12, say:'une tarte' },
  /* licorne */
  { id:'fraise',     e:'🍓', name:'Fraise',     price:5,  faim:15, joie:0,  say:'une fraise' },
  { id:'gateau',     e:'🍰', name:'Gâteau',     price:25, faim:70, joie:12, say:'du gâteau' },
  /* chat (le poisson aussi pour le dauphin) */
  { id:'croquettes', e:'🥣', name:'Croquettes', price:5,  faim:15, joie:0,  say:'des croquettes' },
  { id:'poisson',    e:'🐟', name:'Poisson',    price:10, faim:30, joie:5,  say:'du poisson' },
  { id:'sushi',      e:'🍣', name:'Sushi',      price:25, faim:70, joie:12, say:'des sushis' },
  /* dauphin */
  { id:'crevette',   e:'🦐', name:'Crevette',   price:5,  faim:15, joie:0,  say:'une crevette' },
  { id:'calamar',    e:'🦑', name:'Calamar',    price:25, faim:70, joie:12, say:'un calamar' },
  /* capybara (la mandarine : il en pose déjà une sur sa tête) */
  { id:'mandarine',  e:'🍊', name:'Mandarine',  price:5,  faim:15, joie:0,  say:'une mandarine' },
  { id:'salade',     e:'🥬', name:'Salade',     price:10, faim:30, joie:5,  say:'de la salade' },
  { id:'pasteque',   e:'🍉', name:'Pastèque',   price:25, faim:70, joie:12, say:'de la pastèque' },
  /* lion */
  { id:'poulet',     e:'🍗', name:'Poulet',     price:5,  faim:15, joie:0,  say:'du poulet' },
  { id:'steak',      e:'🥩', name:'Steak',      price:10, faim:30, joie:5,  say:'un steak' },
  { id:'burger',     e:'🍔', name:'Hamburger',  price:25, faim:70, joie:12, say:'un hamburger' },
  /* dragon (le maïs éclate en pop-corn, la pizza cuit à son feu) */
  { id:'piment',     e:'🌶\uFE0F', name:'Piment', price:5, faim:15, joie:0,  say:'un piment' },
  { id:'popcorn',    e:'🍿', name:'Pop-corn',   price:10, faim:30, joie:5,  say:'du pop-corn' },
  { id:'pizza',      e:'🍕', name:'Pizza',      price:25, faim:70, joie:12, say:'de la pizza' }
  /* v2.5 — terre (ours, koala, chien) : aliments ajoutés ici */
  /* ours : cerises, poisson (celui du chat), miel ; koala : rien que de l'eucalyptus (pousse, feuilles, branche) ; chien :
     croquettes (celles du chat), saucisse, os. Chaque entrée commence par sa virgule (la ligne de la pizza n'en a pas) */
  , { id:'cerises',    e:'🍒', name:'Cerises',    price:5,  faim:15, joie:0,  say:'des cerises' }
  , { id:'miel',       e:'🍯', name:'Miel',       price:25, faim:70, joie:12, say:'du miel' }
  , { id:'pousse',     e:'🌱', name:'Pousse',     price:5,  faim:15, joie:0,  say:'une pousse' }
  , { id:'feuilles',   e:'🍃', name:'Feuilles',   price:10, faim:30, joie:5,  say:'des feuilles' }
  , { id:'eucalyptus', e:'🌿', name:'Eucalyptus', price:25, faim:70, joie:12, say:'une branche d’eucalyptus' }
  , { id:'saucisse',   e:'🌭', name:'Saucisse',   price:10, faim:30, joie:5,  say:'une saucisse' }
  , { id:'os',         e:'🦴', name:'Os',         price:25, faim:70, joie:12, say:'un os' }
  /* v2.5 — eau (baleine) : aliments ajoutés ici */
  /* baleine : crevette et calamar (ceux du dauphin), petits poissons (en banc, comme le krill) entre les deux */
  , { id:'petitspoissons', e:'🐠', name:'Petits poissons', price:10, faim:30, joie:5, say:'des petits poissons' }
  /* v2.5 — oiseaux (chouette, perroquet, pingouin, poussin) : aliments ajoutés ici */
  /* chouette : des insectes, du plus petit au régal (jamais de souris) ; perroquet : graines de tournesol, fruits ;
     pingouin : crevette et poisson (ceux du dauphin), sushis en régal (ceux du chat : un menu à lui) ; poussin : blé,
     maïs, et la pastèque du capybara (les poules en raffolent) */
  , { id:'chenille',   e:'🐛', name:'Chenille',   price:5,  faim:15, joie:0,  say:'une chenille' }
  , { id:'grillon',    e:'🦗', name:'Grillon',    price:10, faim:30, joie:5,  say:'un grillon' }
  , { id:'brochette',  e:'🍢', name:'Brochette',  price:25, faim:70, joie:12, say:'une brochette de grillons' }
  , { id:'graines',    e:'🌻', name:'Graines',    price:5,  faim:15, joie:0,  say:'des graines' }
  , { id:'banane',     e:'🍌', name:'Banane',     price:10, faim:30, joie:5,  say:'une banane' }
  , { id:'mangue',     e:'🥭', name:'Mangue',     price:25, faim:70, joie:12, say:'une mangue' }
  , { id:'ble',        e:'🌾', name:'Blé',        price:5,  faim:15, joie:0,  say:'du blé' }
  , { id:'mais',       e:'🌽', name:'Maïs',       price:10, faim:30, joie:5,  say:'du maïs' }
  /* v2.12 : le reste de leurs menus vient des aliments d'au-dessus */
  , { id:'bambou',     e:'🎋', name:'Bambou',     price:25, faim:70, joie:12, say:'du bambou' }
  , { id:'raisin',     e:'🍇', name:'Raisin',     price:25, faim:70, joie:12, say:'du raisin' }
  , { id:'beignet',    e:'🍤', name:'Beignet',    price:25, faim:70, joie:12, say:'un beignet de crevette' }
  , { id:'oeuf',       e:'🥚', name:'Œuf',        price:5,  faim:15, joie:0,  say:'un œuf' }
  , { id:'concombre',  e:'🥒', name:'Concombre',  price:25, faim:70, joie:12, say:'un concombre' }
  , { id:'acacia',     e:'🌳', name:'Acacia',     price:25, faim:70, joie:12, say:'une branche d’acacia' }
];
export const FOOD_BY_ID = Object.freeze(Object.fromEntries(FOODS.map(f => [f.id, f])));
/* les trois aliments de chaque espèce, du petit au régal */
export const DIET = Object.freeze({
  pony:    ['carotte', 'pomme', 'tarte'],
  horse:   ['carotte', 'pomme', 'tarte'],
  unicorn: ['fraise', 'pomme', 'gateau'],
  cat:     ['croquettes', 'poisson', 'sushi'],
  dolphin: ['crevette', 'poisson', 'calamar'],
  capy:    ['mandarine', 'salade', 'pasteque'],
  lion:    ['poulet', 'steak', 'burger'],
  dragon:  ['piment', 'popcorn', 'pizza'],
  /* v2.5 : régimes provisoires (aliments existants), chaque agent remplace la ligne de ses espèces */
  bear:    ['cerises', 'poisson', 'miel'],
  koala:   ['pousse', 'feuilles', 'eucalyptus'],
  dog:     ['croquettes', 'saucisse', 'os'],
  whale:   ['crevette', 'petitspoissons', 'calamar'],
  owl:     ['chenille', 'grillon', 'brochette'],
  parrot:  ['graines', 'banane', 'mangue'],
  penguin: ['crevette', 'poisson', 'sushi'],
  chick:   ['ble', 'mais', 'pasteque'],
  panda:   ['pousse', 'pomme', 'bambou'],
  redpanda:['cerises', 'feuilles', 'raisin'],
  croc:    ['poulet', 'poisson', 'burger'],
  hippo:   ['carotte', 'salade', 'pasteque'],
  snake:   ['oeuf', 'grillon', 'brochette'],
  guinea:  ['fraise', 'salade', 'concombre'],
  wolf:    ['poulet', 'steak', 'os'],
  tiger:   ['poulet', 'poisson', 'sushi'],
  flamingo:['crevette', 'petitspoissons', 'beignet'],
  giraffe: ['pousse', 'feuilles', 'acacia'],
  rabbit:  ['carotte', 'salade', 'gateau'],
  kangaroo:['ble', 'pomme', 'mangue']
});
/* aliments du garde-manger d'une espèce (espèce inconnue → ceux du poney) */
export const foodsOf = type => (DIET[type] || DIET.pony).map(id => FOOD_BY_ID[id]);
/* ce que dit le compagnon en croquant un aliment (affiché et dit : « Miam, une carotte ! ») */
export const foodLine = f => 'Miam, ' + f.say + ' !';

/* say = l'accessoire avec son article (« J'essaie le béret ! ») ; g / pl = accords (« portées ») ; dessins : js/ui/mount-svg.js
   et js/ui/accessories.js. Rangés par emplacement, du moins cher au plus cher : l'ordre de la boutique. */
export const SHOP = [
  { id:'casquette', name:'Casquette',             say:'la casquette',            g:'f',       price:40,  slot:'head' },
  { id:'bonnet',    name:'Bonnet à pompon',       say:'le bonnet à pompon',                   price:40,  slot:'head' },
  { id:'beret',     name:'Béret',                 say:'le béret',                             price:40,  slot:'head' },
  { id:'chapeau',   name:'Chapeau de paille',     say:'le chapeau de paille',                 price:50,  slot:'head' },
  { id:'fete',      name:'Chapeau de fête',       say:'le chapeau de fête',                   price:50,  slot:'head' },
  { id:'fleurs',    name:'Couronne de fleurs',    say:'la couronne de fleurs',   g:'f',       price:60,  slot:'head' },
  { id:'noel',      name:'Bonnet de Noël',        say:'le bonnet de Noël',                    price:60,  slot:'head' },
  { id:'toque',     name:'Toque de chef',         say:'la toque de chef',        g:'f',       price:70,  slot:'head' },
  { id:'pirate',    name:'Chapeau de pirate',     say:'le chapeau de pirate',                 price:90,  slot:'head' },
  { id:'magicien',  name:'Chapeau de magicien',   say:'le chapeau de magicien',               price:100, slot:'head' },
  { id:'viking',    name:'Casque de viking',      say:'le casque de viking',                  price:110, slot:'head' },
  { id:'couronne',  name:'Couronne',              say:'la couronne',             g:'f',       price:120, slot:'head' },
  { id:'lunettes',  name:'Lunettes rondes',       say:'les lunettes rondes',     g:'f', pl:1, price:50,  slot:'face' },
  { id:'soleil',    name:'Lunettes de soleil',    say:'les lunettes de soleil',  g:'f', pl:1, price:50,  slot:'face' },
  { id:'coeurs',    name:'Lunettes en cœur',      say:'les lunettes en cœur',    g:'f', pl:1, price:70,  slot:'face' },
  { id:'etoiles',   name:'Lunettes en étoile',    say:'les lunettes en étoile',  g:'f', pl:1, price:70,  slot:'face' },
  { id:'masque',    name:'Masque de héros',       say:'le masque de héros',                   price:80,  slot:'face' },
  { id:'plongee',   name:'Masque de plongée',     say:'le masque de plongée',                 price:90,  slot:'face' },
  { id:'foulard',   name:'Foulard',               say:'le foulard',                           price:30,  slot:'neck' },
  { id:'clochette', name:'Clochette',             say:'la clochette',            g:'f',       price:40,  slot:'neck' },
  { id:'papillon',  name:'Nœud papillon',         say:'le nœud papillon',                     price:50,  slot:'neck' },
  { id:'collier',   name:'Collier de fleurs',     say:'le collier de fleurs',                 price:60,  slot:'neck' },
  { id:'echarpe',   name:'Écharpe',               say:'l’écharpe',               g:'f',       price:80,  slot:'neck' },
  { id:'perles',    name:'Collier de perles',     say:'le collier de perles',                 price:90,  slot:'neck' },
  { id:'sac',       name:'Sac à dos',             say:'le sac à dos',                         price:60,  slot:'back' },
  { id:'couverture', name:'Couverture étoilée',   say:'la couverture étoilée',   g:'f',       price:70,  slot:'back' },
  { id:'selle',     name:'Selle dorée',           say:'la selle dorée',          g:'f',       price:80,  slot:'back' },
  { id:'heros',     name:'Cape de héros',         say:'la cape de héros',        g:'f',       price:100, slot:'back' },
  { id:'carapace',  name:'Carapace de tortue',    say:'la carapace de tortue',   g:'f',       price:120, slot:'back' },
  { id:'fusee',     name:'Fusée',                 say:'la fusée',                g:'f',       price:180, slot:'back' },
  { id:'ailespapillon', name:'Ailes de papillon', say:'les ailes de papillon',   g:'f', pl:1, price:130, slot:'wings' },
  { id:'ailes',     name:'Ailes de fée',          say:'les ailes de fée',        g:'f', pl:1, price:150, slot:'wings' },
  { id:'ailesange', name:'Ailes d’ange',          say:'les ailes d’ange',        g:'f', pl:1, price:160, slot:'wings' },
  { id:'ailesdragon', name:'Ailes de dragon',     say:'les ailes de dragon',     g:'f', pl:1, price:200, slot:'wings' },
  { id:'noeud',     name:'Nœud',                  say:'le nœud',                              price:30,  slot:'tail' },
  { id:'fleur',     name:'Grande fleur',          say:'la grande fleur',         g:'f',       price:40,  slot:'tail' },
  { id:'rubans',    name:'Rubans arc-en-ciel',    say:'les rubans arc-en-ciel',         pl:1, price:60,  slot:'tail' },
  { id:'ballon',    name:'Ballon',                say:'le ballon',                            price:80,  slot:'tail' },
  { id:'bulles',    name:'Bulles de savon',       say:'les bulles de savon',     g:'f', pl:1, price:100, slot:'magic' },
  { id:'amour',     name:'Petits cœurs',          say:'les petits cœurs',               pl:1, price:100, slot:'magic' },
  { id:'flocons',   name:'Flocons de neige',      say:'les flocons de neige',           pl:1, price:120, slot:'magic' },
  { id:'papillons', name:'Papillons',             say:'les papillons',                  pl:1, price:140, slot:'magic' },
  { id:'poussiere', name:'Poussière d’étoiles',   say:'la poussière d’étoiles',  g:'f',       price:160, slot:'magic' }
];
/* rayons des habits, un seul montré à la fois : [clé, mot, emplacements, accessoire dessiné sur le bouton] */
export const SHOP_PARTS = [['tete', 'Tête', ['head'], 'couronne'], ['yeux', 'Yeux', ['face'], 'soleil'], ['cou', 'Cou', ['neck'], 'foulard'],
  ['dos', 'Dos', ['back', 'wings'], 'sac'], ['queue', 'Queue', ['tail'], 'noeud'], ['magie', 'Magie', ['magic'], 'poussiere']];

/* Jauges du compagnon (bienveillant, jamais punitif) — constantes v11.
   FLOOR = plancher (jamais de « mort ») · DECAY = durée d'une baisse de 100 points (ms),
   décroissance calculée à la volée depuis pet.last (pet.last = 0 → pas encore de référence ; js/core/care.js gaugesAt).
   START = valeur initiale (defaultSave v11).
   Soins (v2.4, retours du parent du 07/10/2026 ; règles dans js/core/care.js) : FULL = jauge « presque pleine » :
   on ne nourrit plus un compagnon rassasié, on ne paie pas un brossage ni une promenade qui ne servirait à rien ;
   brossage (+15 joie) et promenade (+25 forme, +8 joie) : le premier du jour est gratuit, les suivants coûtent
   BRUSH.price / WALK.price 🍎 (le prix du petit et du moyen aliment : des gains du même ordre). Remplace le délai de
   4 h du brossage et la promenade unique de la v11. Caresse : +2 joie, toujours gratuite. */
export const PET = {
  FLOOR: 15,
  MAX: 100,
  START: 80,
  DECAY: { faim: 48 * 3600e3, forme: 72 * 3600e3, joie: 96 * 3600e3 },
  FULL: 90,
  BRUSH: { joie: 15, price: 5 },
  LEARN: { joie: 8 },                       /* v2.10 : une partie d’apprentissage finie */
  WALK: { forme: 25, joie: 8, price: 10 },
  /* v2.8, bâtiments du village (js/content/village-data.js) : la cabane-dodo (+30 forme) et l'aire de jeux (+25 joie) */
  SLEEP: { forme: 30, price: 10 },
  PLAY: { joie: 25, price: 10 },
  TAP: { joie: 2 }
};
