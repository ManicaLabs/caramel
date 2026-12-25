/* Accords et liaisons des nombres dits à voix haute (v2.5.1, retour du parent du 07/10/2026 : « 1 pomme = une pomme et pas
   un pomme ; fais aussi attention aux liaisons »). agree() (js/content/voice-lines.js) sert la voix du téléphone et la voix
   fluide ; la voix enregistrée choisit ses clips « une » avec la même liste FEM_WORDS. Prénoms fictifs uniquement. */
import { test, assert } from './_t.mjs';
import { readFileSync } from 'node:fs';
import { agree, bienLu, bigNumbers, fluidText, speakable, synthText, FEM_WORDS, LINES, MASC_VOWEL } from '../js/content/voice-lines.js';
import { frTypo } from '../js/core/util.js';
import { makeRng } from '../js/core/rng.js';

const SRC = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const phone = s => bigNumbers(agree(speakable(frTypo(s))));

test('« une pomme », « un‿œuf », « neuf‿ans » : accords et liaisons pour la voix du téléphone et la voix fluide', () => {
  const cases = [
    ['Il te manque 1 🍎', 'Il te manque une pomme'],
    ['Il te manque 21 🍎', 'Il te manque vingt-et-une pommes'],
    ['Il a 1 botte de foin.', 'Il a une botte de foin.'],
    ['Il reste 1 heure.', 'Il reste une heure.'],
    ['Il y a 41 chèvres.', 'Il y a quarante-et-une chèvres.'],
    ['Tu as trouvé 1 réponse du premier coup !', 'Tu as trouvé une réponse du premier coup!'],
    ['Il a 1 œuf.', 'Il a un œuf.'],
    ['Il a 1 euro.', 'Il a un euro.'],
    ['Elle a 1 face.', 'Elle a une face.'], ['Il a 1 angle droit.', 'Il a un angle droit.'], ['Il reste 1 centime.', 'Il reste 1 centime.'],
    ['Il y a 31 arbres.', 'Il y a trente-et-un arbres.'],
    ['Il a 9 ans.', 'Il a neuf ans.'],
    ['Il est 19 heures.', 'Il est dix-neuf heures.'],
    /* ce qui ne change pas : les voix le lisent bien en chiffres */
    ['Il a 2 œufs.', 'Il a 2 œufs.'], ['Il a 10 euros.', 'Il a 10 euros.'], ['Il a 1 chat.', 'Il a 1 chat.'],
    ['1 × 7 = ?', '1 fois 7 =?'], ['1 et 2', '1 et 2'], ['Il a 9 œufs.', 'Il a 9 œufs.'],
    ['Il pèse 2,1 kg.', 'Il pèse 2,1 kg.'], ['Il y a 21 000 pommes.', 'Il y a vingt-et-un mille pommes.'],
    ['Il y a 1 000 abeilles.', 'Il y a mille abeilles.']
  ];
  for (const [s, want] of cases) assert.equal(phone(s), want, s);
  assert.equal(fluidText(frTypo('Il te manque 1 🍎')), 'Il te manque une pomme');
  assert.equal(fluidText(frTypo('Il a 1 œuf.')), 'Il a un œuf.');
  assert.equal(fluidText(frTypo('Combien font 1 + 1 ?')), 'Combien font 1 | plusse 1?', 'calcul intact');
  assert.ok(!MASC_VOWEL.has('hibou') && !MASC_VOWEL.has('haricot') && !MASC_VOWEL.has('hamburger'), 'h aspiré : pas de liaison');
});

test('mots que Piper lit mal : réécrits pour la voix fluide et les clips, jamais pour la voix du téléphone', () => {
  const cas = [['Au ranch, il a mal au dos.', 'Au ranche, il a mal au dau.'], ['Les quatre roues et les joues rouges', 'Les quatre roue et les joue rouges'], ['Ils jouent dehors.', 'Ils joue dehors.'],
    ['Où sort-il ? Que contient-elle ? Répond-on ?', 'Où sor-t-il ? Que contien-t-elle ? Répon-t-on ?'], ['Vend-il ? Fait-elle ? A-t-il ?', 'Vend-il ? Fait-elle ? A-t-il ?'], ['Mets-y la main.', 'Met-zi la main.'],
    ['la marche avec son fils', 'la marche avec son fisse'], ['les fils de laine, son petit-fils', 'les fils de laine, son petit-fisse'], ['Les rues, la roue, un dossier, des bottes', 'Les rues, la roue, un dossier, des bottes'],
    ['Assieds-toi : le Viking arrive.', 'assié-toi : le vikinng arrive.'], ['Où est le COD ?', 'Où est le cé o dé ?']];
  for (const [t, veut] of cas) { assert.equal(bienLu(t), veut); assert.ok(phone(t) === bigNumbers(agree(speakable(frTypo(t)))), t); }
  assert.equal(fluidText('Il y a 1 000 poneys au ranch.'), 'Il y a mille poneys au ranche.');
  for (const e of LINES) assert.doesNotMatch(synthText(e), /(?<![\p{L}-])(ranch|dos|bruns|viking)(?!\p{L})|\p{L}ou(es|ent)(?!\p{L})/iu, e.id);
});

test('branché : voix du téléphone (agree puis bigNumbers) et voix fluide (agree dans fluidText)', () => {
  assert.match(SRC('js/ui/voice.js'), /tts\.speakResult\(bigNumbers\(agree\(t\)\)(?:, opts)?\)/);
  assert.match(SRC('js/content/voice-lines.js'), /t = agree\(t\);/);
});

/* mots relevés après un nombre dans les exercices (07/10/2026) qui ne sont ni féminins ni masculins à voyelle : noms
   masculins à consonne (rien à changer) et mots qui ne sont pas des noms. Un mot NOUVEAU fait échouer le test : le
   ranger dans FEM_WORDS, MASC_VOWEL ou ici. */
const OTHER = new Set(('nouveaux nouvelles verres bonds doigt doigts remplis-tu et petits fois en pour litres kg est le piquets jusqu’à sachets monte à dixièmes devient sous écrit sur ' +
  'chiffres plus chevaux petit rubans sacs au centièmes poneys milliers moutons moins visiteurs aux h seaux cm de vaut gâteaux ' +
  'millier degrés bancs kilos ne chiens chats la fers dixième sont groupes autres font partagé vient paquets lapins puis millièmes apportés ' +
  'pas devant tours mardi mercredi tapis avec centième dans intervalles qui chiffre sachet blancs légumes goûters noirs piquet ' +
  'fruits millième râteliers chapeaux visiteur million faut-il ou millions bouquet bouquets sac pleins pleines par s’écrit ' +
  'carreaux centimètres m mètre mètres centimètre lits kilogrammes kilomètre km grammes g kilogramme gramme décimètre décimètres millimètres litre ' +
  'centilitres dm mm traits millilitres décamètre décamètres millimètre dl décilitres décilitre t centilitre ml l côtés cl milligrammes kilomètres ' +
  'millilitre hl hm mg dam petites ' +
  'sommets coins clous losanges triangles carrés cubes trapèzes disques rayons rectangles pentagones quadrilatères leurs ses grands seulement ' +
  'centime centimes prix tournesols frères citrons cochons canards ballons savons cahiers crayons croissants fromages pots lots fait y nombres ' +
  'repartent il grelots colliers morceaux casques matchs nichoirs licols rangs paniers bidons janvier février mars avril mai juin juillet août septembre octobre novembre décembre jours jour depuis ce ces wagon wagons musiciens tour les mois min s siècles quarts trimestres se manque').split(' '));

test('chaque nom qui suit un nombre dans les exercices est classé (féminin, masculin à voyelle, ou sans enjeu)', async () => {
  const files = { 'ma.ligne': 'maths/ligne.js', 'ma.faits': 'maths/faits.js', 'ma.procedures': 'maths/procedures.js',
    'ma.operations': 'maths/operations.js', 'ma.problemes': 'maths/problemes.js', 'fr.conjug': 'fr/conjug.js',
    'ma.nombres': 'maths/nombres.js', 'ma.denombrer': 'maths/denombrer.js', 'ma.repres': 'maths/repres.js',
    'ma.temps': 'maths/temps.js', 'ma.mesures': 'maths/mesures.js', 'ma.geo': 'maths/geo.js', 'ma.monnaie': 'maths/monnaie.js', 'ma.donnees': 'maths/donnees.js' };
  const seen = new Map();
  const add = (txt, ax) => {
    for (const m of String(txt).matchAll(/(?<![\p{L}\d,])\d+(?:[\s  ]\d{3})*[\s  ]+(?:de |d’)?(\p{L}[\p{L}’'-]*)/gu)) {
      const w = m[1].toLowerCase();
      if (!seen.has(w)) seen.set(w, ax + ' : « ' + m[0] + ' »');
    }
  };
  const walk = (o, ax, d = 0) => { if (d > 5 || o == null) return; if (typeof o === 'string') add(o, ax); else if (Array.isArray(o)) o.forEach(x => walk(x, ax, d + 1)); else if (typeof o === 'object') for (const v of Object.values(o)) walk(v, ax, d + 1); };
  for (const [ax, f] of Object.entries(files)) {
    const G = await import('../js/content/' + f);
    for (let i = 0; i < 1500; i++) { let it; try { it = G.gen((i % 57) / 10, makeRng(ax + i)); } catch (_) { continue; } walk(it, ax); }
  }
  const unknown = [...seen].filter(([w]) => !FEM_WORDS.has(w) && !MASC_VOWEL.has(w) && !OTHER.has(w)).map(([w, ex]) => w + ' (' + ex + ')');
  assert.deepEqual(unknown, [], 'mots à classer');
});
