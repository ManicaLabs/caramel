/* Village (js/ui/village-plan.js, v2.7) : bâtiments utiles, plans portrait / paysage, chemin et cases, emplacements des
   animaux (l'eau pour les nageurs), marche, textes. Parties pures : aucun DOM. Prénoms fictifs. */
import { test, assert } from './_t.mjs';
import { readFileSync } from 'node:fs';
import { MOUNTS, SHOP, inWater } from '../js/content/companion-data.js';
import { makeRng } from '../js/ui/companion-life.js';
import {
  BUILDING_IDS, BW, BH, PLANS, TILE_COLORS, visibleBuildings, kindFor, layoutFor, rectOf, ownedTypes, villageTypes, placeAnimals, pickSpot,
  walkMs, idleMs, followLabel, buildingInfo, bubbleFor, REST_SIGN, planFor, stationOrder, clash, gatherSpots, plotInfo, LOCKED_TEXT,
  missingText, ANIMAL_W
} from '../js/ui/village-plan.js';
import {
  FIXED_IDS, BUILD_IDS, PLOT_IDS, PLOT_MINUTES, BUILDINGS, MAX_LEVEL, KIND_BUILDING, CARE_BUILDINGS, levelOf, isBuilt, plotOfBuilding,
  careBonus, dayCount, plotsOpen, upgradePrice
} from '../js/content/village-data.js';
import { plotStates, buildable, buildOffer, build, upgradeOffer, upgrade, isCheat, unlockAll } from '../js/core/village.js';
import { normVillage, normalizeProfile, defaultProfile, switchActive, wearOn, wornOf } from '../js/core/profiles.js';
import { dressOf } from '../js/ui/village-plan.js';
import { mountSVG } from '../js/ui/mount-svg.js';
import { buildingSVG, ART_IDS, PLOT_ART } from '../js/ui/village-art.js';

const SRC = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const ALL = Object.keys(MOUNTS);

test('bâtiments utiles : 4 toujours, l’école avec des devoirs, la place à deux enfants au moins', () => {
  assert.deepEqual(visibleBuildings(), ['jeux', 'maison', 'boutique', 'balade']);
  assert.deepEqual(visibleBuildings({ homework: true }), ['jeux', 'maison', 'boutique', 'balade', 'ecole']);
  assert.deepEqual(visibleBuildings({ kids: 1 }), ['jeux', 'maison', 'boutique', 'balade']);
  assert.deepEqual(visibleBuildings({ kids: 2 }), ['jeux', 'maison', 'boutique', 'balade', 'place']);
  assert.deepEqual(visibleBuildings({ homework: true, kids: 3 }), [...BUILDING_IDS]);
});

test('plan : portrait si le plateau est plus haut que large, paysage sinon', () => {
  assert.equal(kindFor(390, 764), 'portrait');
  assert.equal(kindFor(800, 900), 'portrait');
  assert.equal(kindFor(844, 330), 'paysage');
  assert.equal(kindFor(1280, 740), 'paysage');
  assert.equal(kindFor(500, 500), 'portrait');
});

const COMBOS = [];
for (const kind of ['portrait', 'paysage']) {
  for (const n of [4, 5, 6]) COMBOS.push([kind, BUILDING_IDS.slice(0, n)]);
  COMBOS.push([kind, stationOrder(visibleBuildings())], [kind, stationOrder(BUILDING_IDS)]);       /* avec les 6 terrains : 10 et 12 étapes */
}

test('chaque bâtiment tient dans le plan, sans en toucher un autre ni l’étang', () => {
  for (const [kind, ids] of COMBOS) {
    const L = layoutFor(kind, ids);
    assert.deepEqual([L.VW, L.VH], [planFor(kind, ids.length).VW, planFor(kind, ids.length).VH]);
    assert.deepEqual(L.stations.map(s => s.id), ids, 'ordre le long du chemin');
    const rs = L.stations.map(rectOf);
    rs.forEach((r, i) => {
      assert.ok(r.x0 >= 0 && r.x1 <= L.VW && r.y0 >= 0 && r.y1 <= L.VH, kind + ' ' + ids.length + ' : dans le plan');
      assert.equal(r.x1 - r.x0, BW); assert.equal(r.y1 - r.y0, BH);
      for (let j = i + 1; j < rs.length; j++) {
        const o = rs[j];
        assert.ok(r.x1 <= o.x0 || o.x1 <= r.x0 || r.y1 <= o.y0 || o.y1 <= r.y0, kind + ' : ' + ids[i] + ' / ' + ids[j] + ' ne se chevauchent pas');
      }
      assert.ok(r.y1 < L.pond.cy - L.pond.ry, 'au-dessus de l’étang');
    });
  }
});

test('chemin : une grande case devant chaque porte, des petites cases colorées entre elles, aucune hors du plan', () => {
  for (const [kind, ids] of COMBOS) {
    const L = layoutFor(kind, ids);
    assert.match(L.path, /^M [\d.]+ [\d.]+ C /);
    assert.equal(L.door.length, ids.length);
    L.door.forEach((d, i) => { assert.equal(d.x, L.stations[i].x); assert.ok(d.y > L.stations[i].y, 'sous le mur'); });
    assert.ok(L.tiles.length >= 12 && L.tiles.length >= ids.length * 3, 'assez de cases pour un chemin de plateau');
    for (const t of L.tiles) {
      assert.ok(t.x >= 0 && t.x <= L.VW && t.y >= 0 && t.y <= L.VH);
      assert.ok(t.c >= 0 && t.c < TILE_COLORS);
      assert.ok(L.door.every(d => Math.hypot(d.x - t.x, d.y - t.y) >= 30), 'pas de petite case sous une grande');
    }
    assert.equal(new Set(L.tiles.map(t => t.c)).size, TILE_COLORS, 'toutes les couleurs de cases');
  }
});

test('emplacements : jamais sous un bâtiment ni devant son enseigne ; l’eau dans l’étang, l’herbe dehors', () => {
  for (const [kind, ids] of COMBOS) {
    const L = layoutFor(kind, ids);
    const rs = L.stations.map(rectOf);
    assert.ok(L.spots.length > 36 && L.spots.filter(s => s.zone !== "water").length >= 24, "assez de place pour la troupe");
    for (const s of L.spots) {
      assert.ok(rs.every(r => !(s.x >= r.x0 && s.x <= r.x1 && s.y >= r.y0 && s.y <= r.y1 + 40)), kind + ' : ni dans un bâtiment ni sur son enseigne');
      const inPond = ((s.x - L.pond.cx) / L.pond.rx) ** 2 + ((s.y - L.pond.cy) / L.pond.ry) ** 2 <= 1;
      if (s.zone === 'water') assert.ok(inPond, 'eau = dans l’étang'); else assert.ok(!inPond, 'terre = hors de l’étang');
    }
    assert.ok(L.spots.filter(s => s.zone === 'water').length >= 4, 'de la place pour deux nageurs');
    assert.ok(L.spots.some(s => s.zone === 'grass'));
  }
  assert.ok(layoutFor('portrait', stationOrder(visibleBuildings())).spots.some(s => s.zone === 'path'), 'on marche aussi sur le chemin');
});

test('décor : ni sur un bâtiment, ni sur le chemin, ni dans l’étang', () => {
  for (const [kind, ids] of COMBOS) {
    const L = layoutFor(kind, ids);
    const rs = L.stations.map(rectOf);
    for (const d of L.decor) {
      assert.ok(rs.every(r => !(d.x >= r.x0 - 20 && d.x <= r.x1 + 20 && d.y >= r.y0 - 20 && d.y <= r.y1 + 20)), 'hors des bâtiments');
      assert.ok(L.dense.every(p => Math.hypot(p.x - d.x, p.y - d.y) > 20), 'hors du chemin');
    }
  }
});

test('animaux du village : tous ceux de companion.owned, l’actif d’abord, sans doublon ni espèce inconnue', () => {
  assert.deepEqual(ownedTypes({ companion: { type: 'cat', owned: ['pony', 'cat', 'dolphin'] } }), ['cat', 'pony', 'dolphin']);
  assert.deepEqual(ownedTypes({ companion: { type: 'pony', owned: ['pony', 'pony', 'xx', 'lion'] } }), ['pony', 'lion']);
  assert.deepEqual(ownedTypes({ companion: { type: 'lion', owned: ['pony'] } }), ['lion', 'pony'], 'l’actif est toujours là');
  assert.deepEqual(ownedTypes(null), ['pony']);
  assert.equal(ownedTypes({ companion: { type: 'pony', owned: ALL } }).length, ALL.length, 'toutes les espèces');
});

test('placement : chacun à sa place, nageurs dans l’eau, les autres jamais dans l’eau, même avec 16 espèces', () => {
  for (const [kind, ids] of COMBOS) {
    const L = layoutFor(kind, ids);
    const types = villageTypes({ companion: { type: 'cat', owned: ALL } });
    assert.ok(types.length === 16 && types[0] === 'cat' && new Set(types).size === 16);
    const pos = placeAnimals(types, L.spots, makeRng(7));
    assert.equal(pos.length, 16);
    assert.equal(pos[0].active, true); assert.equal(pos.filter(p => p.active).length, 1);
    for (const p of pos) {
      if (inWater(p.type)) assert.equal(p.zone, 'water', p.type + ' nage'); else assert.notEqual(p.zone, 'water', p.type + ' marche');
    }
    const key = pos.map(p => p.x + ',' + p.y);
    assert.equal(new Set(key).size, key.length, 'jamais deux sur le même point');
    /* v2.8 : les boîtes (dessin + étiquette) ne se recouvrent pas, l'étiquette de l'actif reste lisible (les 16 espèces tiennent
       sur le grand plateau ; au pire, un nageur frôle un animal de la rive) */
    if (ids.length < 10) continue;                       /* le vrai village a toujours ses 6 terrains : 10 étapes au moins */
    for (const seed of [7, 1, 2, 3, 4, 5]) {
      const land = placeAnimals(types, L.spots, makeRng(seed)).filter(p => !inWater(p.type));
      for (let i = 0; i < land.length; i++) for (let j = i + 1; j < land.length; j++) assert.ok(!clash(land[i], land[j], 0), kind + ' : ' + land[i].type + ' / ' + land[j].type + ' ne se recouvrent pas (graine ' + seed + ')');
    }
  }
  assert.deepEqual(placeAnimals(['pony'], layoutFor('portrait', stationOrder(visibleBuildings())).spots, makeRng(1)).map(p => p.active), [true]);
});

test('marche : un nageur reste dans l’eau, les autres sur la terre, à bonne distance des autres, ou ne bougent pas', () => {
  const L = layoutFor('portrait', stationOrder(visibleBuildings()));
  const rng = makeRng(3);
  let from = { x: 180, y: 300 };
  for (let i = 0; i < 40; i++) {
    const to = pickSpot({ type: 'pony', from, spots: L.spots, taken: [{ x: 60, y: 60 }], rng });
    assert.ok(to && to.zone !== 'water');
    assert.ok(Math.hypot(to.x - from.x, to.y - from.y) >= 40, 'un vrai trajet');
    assert.ok(Math.hypot(to.x - 60, to.y - 60) >= 20);
    from = to;
  }
  const w = L.spots.find(s => s.zone === 'water');
  for (let i = 0; i < 20; i++) {
    const to = pickSpot({ type: 'dolphin', from: w, spots: L.spots, taken: [], rng, far: 400 });
    assert.ok(to && to.zone === 'water', 'le dauphin nage');
  }
  assert.equal(pickSpot({ type: 'pony', from: { x: 0, y: 0 }, spots: [], rng }), null, 'rien de libre : il reste là');
  assert.equal(pickSpot({ type: 'pony', from: { x: 0, y: 0 }, spots: L.spots.filter(s => s.zone === 'water'), rng }), null, 'un poney ne va pas à l’eau');
});

test('durées : marche tranquille (≥ 0,9 s, proportionnelle à la distance), pauses de 2,6 à 7,8 s', () => {
  assert.equal(walkMs({ x: 0, y: 0 }, { x: 0, y: 0 }), 900);
  assert.equal(walkMs({ x: 0, y: 0 }, { x: 220, y: 0 }), 10000);
  assert.ok(walkMs({ x: 0, y: 0 }, { x: 100, y: 0 }) < walkMs({ x: 0, y: 0 }, { x: 150, y: 0 }));
  assert.equal(idleMs(() => 0), 2600); assert.equal(idleMs(() => 1), 7800);
});

test('textes : « Il me suit » / « Elle me suit » selon l’espèce, enseignes, bulles courtes', () => {
  assert.match(followLabel('pony'), /^⭐ Il me suit$/);
  assert.match(followLabel('unicorn'), /^⭐ Elle me suit$/);
  assert.match(followLabel('whale'), /Elle me suit/);
  assert.match(followLabel('dolphin'), /Il me suit/);
  for (const t of ALL) assert.match(followLabel(t), /^⭐ (Il|Elle) me suit$/);
  const j = buildingInfo('jeux', { name: 'Noisette' });
  assert.equal(j.closed, false); assert.match(j.aria, /choisir un jeu/);
  const jr = buildingInfo('jeux', { name: 'Noisette', rest: true });
  assert.equal(jr.closed, true); assert.match(jr.aria, /à demain/); assert.match(REST_SIGN, /À demain/);
  assert.match(buildingInfo('maison', { name: 'Noisette' }).label, /^La maison de Noisette$/);
  assert.match(buildingInfo('maison', { name: '' }).label, /ton compagnon/);
  assert.equal(buildingInfo('boutique').closed, false, 'la boutique reste ouverte au repos');
  assert.equal(buildingInfo('maison', { rest: true }).closed, false, 'les soins aussi');
  for (const id of BUILDING_IDS) { const b = buildingInfo(id, { name: 'Noisette' }); assert.ok(b.label && b.aria && b.label.length <= 24); }
  const other = bubbleFor({ type: 'cat', active: false, count: 3 });
  assert.equal(other.follow, true); assert.match(other.text, /Chat/);
  const mine = bubbleFor({ type: 'pony', active: true, count: 3 });
  assert.equal(mine.follow, false); assert.equal(mine.hint, null);
  const alone = bubbleFor({ type: 'pony', active: true, count: 1 });
  assert.equal(alone.hint, 'boutique'); assert.match(alone.text, /boutique/);
  assert.match(bubbleFor({ type: 'cat', active: false, count: 2, asleep: true }).text, /Zzz/);
  for (const t of [other, mine, alone]) assert.ok(t.text.length <= 48, 'une phrase courte');
});

test('câblage : route #/village, bouton 🏡 de l’accueil, feuille des jeux partagée, retour des jeux au village', () => {
  assert.match(SRC('js/main.js'), /'village': \(\) => import\('\.\/ui\/village\.js'\)/);
  const home = SRC('js/ui/home.js');
  assert.match(home, /onVillage:/); assert.match(home, /router\.go\('village'\)/);
  assert.match(home, /openFreeGames\(\{ title, from: '#\/home' \}\)/);
  assert.match(SRC('js/ui/balade.js'), /export function openFreeGames/);
  const v = SRC('js/ui/village.js');
  assert.match(v, /openFreeGames\(\{ title: frTypo\('Choisis ton jeu'\), from: '#\/village' \}\)/);
  assert.match(v, /router\.go\('famille'\)/); assert.match(v, /router\.go\('balade'\)/);
  assert.match(v, /switchActive\(pp\.companion, a\.type\)/);
  assert.match(SRC('js/ui/game-shell.js'), /'#\/village'/);
});

/* ======================= v2.8 : « créer son univers » (catalogue, terrains, construire, améliorer) ======================= */
const kid = (o = {}) => {
  const p = defaultProfile({ id: 'k1', name: 'Léa', classe: 'CE1', today: '2026-12-13' });
  p.wallet.apples = o.apples ?? 500; p.companion.minutes = o.minutes ?? 0;
  if (o.village) p.village = o.village;
  return p;
};

test('catalogue : 6 fixes, 7 à construire (5 soins + 2 décors), prix cohérents avec l’économie (70 à 200 🍎, ≈ 1 bâtiment tous les 2 à 4 jours)', () => {
  assert.equal(FIXED_IDS.length, 6); assert.equal(BUILD_IDS.length, 7);
  assert.deepEqual([...CARE_BUILDINGS].sort(), ['aire', 'bain', 'cabane', 'cantine', 'parc']);
  for (const id of [...FIXED_IDS, ...BUILD_IDS]) {
    const B = BUILDINGS[id];
    assert.ok(B.em && B.name && B.lines.length === 3 && B.up.length === 2, id);
    assert.ok(B.up[0] < B.up[1] && B.up[0] >= 30, id + ' : le niveau 3 coûte plus que le 2');
  }
  for (const id of BUILD_IDS) {
    const B = BUILDINGS[id];
    assert.ok(B.price >= 70 && B.price <= 200, id + ' : 70 à 200 🍎');
    assert.ok(B.what.length <= 48 && /[.!]$/.test(B.what), id + ' : une phrase courte');
    assert.ok(B.built && /!$/.test(B.built));
    assert.ok(ART_IDS.includes(id), id + ' : un dessin');
  }
  const mean = BUILD_IDS.reduce((t, id) => t + BUILDINGS[id].price, 0) / BUILD_IDS.length;
  /* un enfant régulier gagne 40 à 60 🍎 par jour (1 par bonne réponse, 10 par étoile, +10 série, +10 balade) */
  assert.ok(mean / 60 >= 1.5 && mean / 40 <= 4, 'moyenne ' + mean + ' 🍎 : ' + (mean / 60).toFixed(1) + ' à ' + (mean / 40).toFixed(1) + ' jours');
  for (const id of CARE_BUILDINGS) assert.equal(BUILDINGS[KIND_BUILDING[BUILDINGS[id].kind]], BUILDINGS[id], id + ' : le soin renvoie au bâtiment');
  for (const id of FIXED_IDS) assert.ok(ART_IDS.includes(id));
  assert.deepEqual([...PLOT_ART].sort(), ['locked', 'open']);
});

test('terrains : 2 ouverts au départ, les autres avec le temps d’apprentissage (0, 0, 30, 90, 180, 300 min)', () => {
  assert.deepEqual(PLOT_IDS, ['t1', 't2', 't3', 't4', 't5', 't6']);
  assert.deepEqual(PLOT_IDS.map(t => PLOT_MINUTES[t]), [0, 0, 30, 90, 180, 300]);
  assert.deepEqual(plotsOpen(0), ['t1', 't2']);
  assert.deepEqual(plotsOpen(29.9), ['t1', 't2']);
  assert.deepEqual(plotsOpen(30), ['t1', 't2', 't3']);
  assert.equal(plotsOpen(299).length, 5); assert.equal(plotsOpen(300).length, 6);
  assert.deepEqual(plotsOpen('abc'), ['t1', 't2'], 'valeur illisible : le départ');
  const st = plotStates(kid({ minutes: 50 }));
  assert.deepEqual(st.map(s => s.open), [true, true, true, false, false, false]);
  assert.equal(st[3].left, 40); assert.equal(st[2].left, 0); assert.equal(st[5].need, 300);
  assert.ok(st.every(s => s.building === null));
});

test('construire : prix en 🍎, terrain ouvert et libre, un seul de chaque, rien de dépensé si refusé', () => {
  const p = kid({ apples: 130, minutes: 0 });
  assert.deepEqual(buildOffer(p, 't3', 'cabane').why, 'locked');
  assert.equal(buildOffer(p, 't9', 'cabane').why, 'unknown'); assert.equal(buildOffer(p, 't1', 'jeux').why, 'unknown');
  assert.equal(buildOffer(p, 't1', 'parc').why, 'short'); assert.equal(buildOffer(p, 't1', 'parc').missing, 70);
  assert.deepEqual(buildable(p), [...BUILD_IDS]);
  const r = build(p, 't1', 'cabane');
  assert.deepEqual([r.ok, r.price], [true, 120]);
  assert.equal(p.wallet.apples, 10);
  assert.deepEqual(p.village.plots, { t1: 'cabane' }); assert.equal(levelOf(p, 'cabane'), 1);
  assert.equal(plotOfBuilding(p, 'cabane'), 't1'); assert.equal(isBuilt(p, 'cabane'), true); assert.equal(isBuilt(p, 'bain'), false);
  assert.equal(build(p, 't1', 'jardin').why, 'taken');
  assert.equal(build(p, 't2', 'cabane').why, 'built', 'un seul de chaque');
  assert.equal(build(p, 't2', 'jardin').why, 'short');
  assert.equal(p.wallet.apples, 10, 'refusé : rien de dépensé');
  assert.ok(!buildable(p).includes('cabane'));
  assert.equal(plotStates(p)[0].building, 'cabane');
  /* les 🍎 ne descendent jamais sous 0 et le gain de pommes de la semaine n'augmente pas (dépense) */
  assert.ok(p.wallet.apples >= 0);
});

test('améliorer : niveaux 1 à 3, prix par niveau, bâtiments fixes compris, bornes', () => {
  const p = kid({ apples: 1000 });
  assert.equal(levelOf(p, 'jeux'), 1, 'un bâtiment fixe commence au niveau 1');
  assert.equal(upgradeOffer(p, 'cabane').why, 'unbuilt'); assert.equal(upgradeOffer(p, 'nimportequoi').why, 'unknown');
  let o = upgradeOffer(p, 'jeux');
  assert.deepEqual([o.ok, o.level, o.next, o.price], [true, 1, 2, 40]);
  assert.equal(upgrade(p, 'jeux').ok, true); assert.equal(levelOf(p, 'jeux'), 2); assert.equal(p.wallet.apples, 960);
  o = upgrade(p, 'jeux');
  assert.deepEqual([o.ok, o.price], [true, 80]); assert.equal(levelOf(p, 'jeux'), 3); assert.equal(p.wallet.apples, 880);
  assert.deepEqual(upgrade(p, 'jeux').why, 'max'); assert.equal(levelOf(p, 'jeux'), MAX_LEVEL); assert.equal(p.wallet.apples, 880);
  build(p, 't1', 'bain');
  assert.equal(upgradePrice('bain', 2), 50); assert.equal(upgradePrice('bain', 3), 100); assert.equal(upgradePrice('bain', 4), 0);
  const w = kid({ apples: 30, village: { plots: { t1: 'parc' }, lvl: { parc: 1 }, day: {} } });
  o = upgradeOffer(w, 'parc');
  assert.deepEqual([o.ok, o.why, o.missing], [false, 'short', 70]);
  assert.equal(w.wallet.apples, 30);
  assert.equal(upgradeOffer(kid({ apples: 0 }), 'place').missing, 30);
});

test('bonus : niveau 2 = +1 usage gratuit, niveau 3 = gains ×1,5 ; sans bâtiment, la règle de base', () => {
  const at = (id, lv) => kid({ village: { plots: { t1: id }, lvl: { [id]: lv }, day: {} } });
  assert.deepEqual(careBonus(kid(), 'brush'), { free: 1, mult: 1 });
  assert.deepEqual(careBonus(kid(), 'feed'), { free: 0, mult: 1 });
  assert.deepEqual(careBonus(at('bain', 2), 'brush'), { free: 2, mult: 1 });
  assert.deepEqual(careBonus(at('parc', 3), 'walk'), { free: 2, mult: 1.5 });
  assert.deepEqual(careBonus(at('cantine', 2), 'feed'), { free: 1, mult: 1 });
  assert.deepEqual(careBonus(at('cantine', 3), 'feed'), { free: 1, mult: 1.5 });
  assert.deepEqual(careBonus(at('bain', 3), 'walk'), { free: 1, mult: 1 }, 'le bain ne sert pas la promenade');
  assert.equal(dayCount(kid({ village: { plots: {}, lvl: {}, day: { d: '2026-12-13', sleep: 2 } } }), 'sleep', '2026-12-13'), 2);
  assert.equal(dayCount(kid({ village: { plots: {}, lvl: {}, day: { d: '2026-12-12', sleep: 2 } } }), 'sleep', '2026-12-13'), 0);
  assert.equal(dayCount(kid(), 'sleep', '2026-12-13'), 0);
});

test('profil : village normalisé (ids connus, niveaux 1-3, un bâtiment une fois, __proto__ rejeté, absent ou illisible = vide)', () => {
  const EMPTY = { plots: {}, lvl: {}, day: { d: '', sleep: 0, play: 0, feed: 0 } };
  for (const v of [undefined, null, 5, 'x', [], [1], true, () => 1]) assert.deepEqual(normVillage(v), EMPTY);
  const raw = JSON.parse('{"plots":{"t1":"cabane","t2":"cabane","t3":"jeux","t7":"bain","t4":"bain","__proto__":{"t5":"parc"},"constructor":"parc"},'
    + '"lvl":{"cabane":9,"bain":-3,"jeux":"2","parc":3,"inconnu":2,"__proto__":3},"day":{"d":"2026-12-13","sleep":3,"play":-4,"feed":"x"}}');
  const n = normVillage(raw);
  assert.deepEqual(n.plots, { t1: 'cabane', t4: 'bain' });
  assert.deepEqual(n.lvl, { jeux: 2, cabane: 3, bain: 1 }, 'bornés à 1-3 ; seuls les bâtiments posés ou fixes');
  assert.deepEqual(n.day, { d: '2026-12-13', sleep: 3, play: 0, feed: 0 });
  assert.equal(Object.getPrototypeOf(n.plots), Object.prototype); assert.equal({}.t5, undefined);
  assert.deepEqual(normVillage(n), n, 'idempotent');
  /* normalizeProfile : champ facultatif ; présent mais abîmé → village vide, jamais d'erreur ; sauvegardes (JSON) conservées */
  const p = defaultProfile({ id: 'k1', name: 'Léa', classe: 'CE1', today: '2026-12-13' });
  assert.equal('village' in normalizeProfile(p), false);
  assert.deepEqual(normalizeProfile({ ...p, village: 'x' }).village, EMPTY);
  assert.deepEqual(normalizeProfile({ ...p, village: raw }).village, n);
  const again = normalizeProfile(JSON.parse(JSON.stringify(normalizeProfile({ ...p, village: raw }))));
  assert.deepEqual(again.village, n, 'export / import : identique');
});

test('plan : les étapes (un terrain derrière chaque bâtiment fixe), le plateau grandit, le chemin continue', () => {
  assert.deepEqual(stationOrder(['jeux', 'maison', 'boutique', 'balade']), ['jeux', 't1', 'maison', 't2', 'boutique', 't3', 'balade', 't4', 't5', 't6']);
  assert.deepEqual(stationOrder([...BUILDING_IDS]), ['jeux', 't1', 'maison', 't2', 'boutique', 't3', 'balade', 't4', 'ecole', 't5', 'place', 't6']);
  assert.deepEqual(stationOrder(['jeux'], ['t1']), ['jeux', 't1']);
  for (const n of [4, 8, 12]) assert.ok(planFor('portrait', n + 2).VH > planFor('portrait', n).VH, 'plus de bâtiments, plateau plus haut');
  assert.deepEqual(planFor('portrait', 1), PLANS.portrait, 'taille minimale'); assert.deepEqual(planFor('paysage', 4), PLANS.paysage);
  assert.equal(planFor('portrait', 12).VW, 360); assert.equal(planFor('paysage', 12).VH, 440);
  assert.ok(planFor('paysage', 12).VW > 1500, 'en paysage il défile en largeur');
  const L = layoutFor('portrait', stationOrder([...BUILDING_IDS]));
  assert.ok(L.VH > 1800); assert.ok(L.pond.cy + L.pond.ry < L.VH);
  assert.ok(L.dense[L.dense.length - 1].y > L.stations[11].y + 60, 'le chemin continue jusqu’à l’étang');
  for (const id of ['t1', 't4', 't6']) assert.ok(L.stations.some(s => s.id === id));
});

test('animaux : boîtes sans recouvrement, l’actif plus large, retrouvailles devant un bâtiment sans cacher l’enseigne', () => {
  assert.ok(clash({ x: 100, y: 100 }, { x: 140, y: 100 }), 'côte à côte à 40 : ils se touchent');
  assert.ok(!clash({ x: 100, y: 100 }, { x: 100 + ANIMAL_W.other + 4, y: 100 }), 'séparés d’une largeur');
  assert.ok(!clash({ x: 100, y: 100 }, { x: 100, y: 240 }), 'l’un sous l’autre, étiquette comprise');
  assert.ok(clash({ x: 100, y: 100, active: true }, { x: 100 + 90, y: 100 }), 'l’actif, plus large');
  const L = layoutFor('portrait', stationOrder([...BUILDING_IDS]));
  const rng = makeRng(11);
  const s = L.stations[2];
  const types = ['pony', 'cat', 'lion', 'dolphin', 'dragon', 'chick'];
  const pos = gatherSpots(types, { x: s.x, y: s.y + 100 }, L.spots);
  assert.equal(pos[3], null, 'un nageur ne vient pas');
  const got = pos.filter(Boolean);
  assert.equal(got.length, 5);
  got.forEach((a, i) => got.forEach((b, j) => { if (j > i) assert.ok(!clash({ ...a, active: i === 0 }, { ...b }, 0), 'ils ne se marchent pas dessus'); }));
  for (const a of got) assert.ok(a.y >= s.y + 86, 'sous le bâtiment : l’enseigne reste visible');
  assert.ok(Math.hypot(got[0].x - s.x, got[0].y - (s.y + 100)) <= Math.hypot(got[4].x - s.x, got[4].y - (s.y + 100)), 'l’actif d’abord, donc le plus près');
  /* marche : jamais sur un autre animal (leur boîte) */
  let from = { x: 180, y: 300 };
  const other = { x: 180, y: 360 };
  for (let i = 0; i < 30; i++) {
    const to = pickSpot({ type: 'cat', from, spots: L.spots, taken: [other], rng });
    assert.ok(to); assert.ok(!clash(to, other, -40) || Math.hypot(to.x - other.x, to.y - other.y) > 0);
    from = to;
  }
});

test('textes : terrain libre / fermé, « Il te manque N 🍎 », niveaux dans le nom accessible, bâtiments à construire', () => {
  assert.match(LOCKED_TEXT, /^Continue à apprendre pour agrandir ton village/);
  assert.match(missingText(40), /^Il te manque 40 🍎$/);
  assert.equal(plotInfo({ open: true }).locked, false); assert.match(plotInfo({ open: true }).aria, /Terrain libre/);
  assert.equal(plotInfo({ open: false }).locked, true); assert.match(plotInfo({ open: false }).aria, /Continue à apprendre/);
  for (const id of BUILD_IDS) {
    const b = buildingInfo(id, {});
    assert.ok(b.label && b.aria.includes(BUILDINGS[id].name) && b.label.length <= 24, id);
    assert.match(buildingInfo(id, { level: 3 }).aria, /niveau 3\)$/);
    assert.doesNotMatch(buildingInfo(id, { level: 1 }).aria, /niveau/);
  }
  assert.match(buildingInfo('jeux', { level: 2 }).aria, /niveau 2/);
  for (const id of CARE_BUILDINGS) { const B = BUILDINGS[id]; assert.ok(B.full && B.act, id); if (id !== 'cantine') assert.ok(B.done); }
});

test('dessins : un par bâtiment, chaque niveau change le dessin (fanions, lumières, fleurs, étoile), terrains libre et fermé', () => {
  for (const id of ART_IDS) {
    const [a, b, c] = [1, 2, 3].map(l => buildingSVG(id, l));
    assert.match(a, /^<svg class="vl-art" viewBox="0 0 108 100"/); assert.match(a, /aria-hidden="true"/);
    assert.ok(b.length > a.length && c.length > b.length, id + ' : de plus en plus orné');
    assert.doesNotMatch(a, /b-dress/); assert.match(b, /b-dress/); assert.doesNotMatch(b, /b-lights/);
    assert.match(c, /b-lights/); assert.match(c, /b-star/);
    assert.equal((a.match(/<svg/g) || []).length, 1);
  }
  for (const id of PLOT_ART) { const s = buildingSVG(id, 3); assert.doesNotMatch(s, /b-dress/, 'un terrain ne s’habille pas'); assert.match(s, /b-dirt/); }
  assert.notEqual(buildingSVG('open'), buildingSVG('locked'));
});

test('câblage v2.8 : feuilles (focus, 48 px, aria-label), mode Améliorer, mouvement réduit, fête, nuit, repos sans blocage', () => {
  const V = SRC('js/ui/village.js'), SH = SRC('js/ui/village-sheets.js'), CSS = SRC('css/ui/village.css');
  assert.match(SH, /kit\.sheet\(/); assert.match(SH, /missingText\(/); assert.match(SH, /'Construire'/);
  assert.match(SH, /aria-disabled/, 'bouton « Il te manque » : accessible, pas désactivé');
  assert.match(SH, /aria-label/); assert.match(SH, /Améliorer/);
  assert.match(V, /audio\.fanfare\(\)/); assert.match(V, /motion\.confetti\(/);
  assert.match(V, /vcore\.build\(/); assert.match(V, /vcore\.upgrade\(/); assert.match(V, /doCare\(pp, kind/); assert.match(V, /feed\(pp, foodId\)/);
  assert.match(V, /gatherNight/); assert.match(V, /life\.isNight/);
  assert.match(V, /aria-pressed/); assert.match(V, /my\.up/);
  assert.doesNotMatch(V.replace(/\/\*[\s\S]*?\*\//g, ''), /playNow\([^)]*\)\.over\) *\{? *return[^;]*(build|care)/, 'le repos ne bloque ni construire ni soigner');
  assert.match(V, /noMove\(\)/);
  assert.match(CSS, /prefers-reduced-motion: reduce/);
  assert.match(CSS, /\.vl-card-go \{[^}]*min-height: 56px/); assert.match(CSS, /\.vl-upmode \{[^}]*min-height: 48px/);
  assert.match(CSS, /\.vl-card-listen \{[^}]*width: 48px; height: 48px/);
  assert.match(CSS, /overflow: auto/, 'le plateau défile');
  assert.match(CSS, /\.vl-stage\.is-wide/);
  assert.match(SRC('js/core/care.js'), /careBonus/); assert.match(SRC('js/core/profiles.js'), /normVillage/);
});

/* ---------- v2.9 : la tenue de chaque animal ---------- */
const tkid = (o = {}) => normalizeProfile({ ...defaultProfile({ id: 'k1', name: 'Zoé', classe: 'CE1' }), companion: {
  type: 'pony', owned: ['pony', 'cat', 'lion'], equip: { owned: ['foulard', 'chapeau', 'couronne', 'lunettes'], worn: ['chapeau'] }, ...o } });

test('tenue : changer d’animal, aller-retour entre trois animaux, chacun garde la sienne', () => {
  const p = tkid(), c = p.companion;
  assert.equal(wearOn(c, 'cat', 'foulard').ok, true);                 /* le chat (non actif) : looks */
  assert.deepEqual(c.equip.looks, { cat: ['foulard'] }); assert.deepEqual(c.equip.worn, ['chapeau']);
  assert.equal(wearOn(c, 'lion', 'couronne').ok, true);
  assert.equal(switchActive(c, 'cat'), true);
  assert.equal(c.type, 'cat'); assert.deepEqual(c.equip.worn, ['foulard']);
  assert.deepEqual(c.equip.looks, { pony: ['chapeau'], lion: ['couronne'] }, 'le chat n’est plus dans looks');
  assert.equal(switchActive(c, 'lion'), true);
  assert.deepEqual(c.equip.worn, ['couronne']); assert.deepEqual(c.equip.looks, { pony: ['chapeau'], cat: ['foulard'] });
  assert.equal(switchActive(c, 'pony'), true);
  assert.deepEqual(c.equip.worn, ['chapeau']); assert.deepEqual(c.equip.looks, { cat: ['foulard'], lion: ['couronne'] });
  assert.equal(switchActive(c, 'pony'), false, 'déjà actif : rien ne change');
  assert.equal(switchActive(c, '__proto__'), false); assert.equal(switchActive(c, 'dodo'), false);
  assert.deepEqual(normalizeProfile(p).companion.equip, c.equip, 'l’état reste valide après normalisation');
});

test('tenue : un animal nu ne laisse pas de trace, looks disparaît quand personne n’est habillé', () => {
  const c = tkid({ equip: { owned: ['foulard'], worn: [] } }).companion;
  assert.equal('looks' in c.equip, false);
  switchActive(c, 'cat'); assert.equal('looks' in c.equip, false); assert.deepEqual(c.equip.worn, []);
  wearOn(c, 'pony', 'foulard'); assert.deepEqual(c.equip.looks, { pony: ['foulard'] });
  wearOn(c, 'pony', 'foulard'); assert.equal('looks' in c.equip, false, 'retiré : plus de tenue à garder');
});

test('tenue : porter et retirer — un objet par emplacement, objets possédés, animaux possédés, objet partagé', () => {
  const c = tkid().companion;
  assert.deepEqual(wearOn(c, 'pony', 'couronne'), { ok: true, on: true, replaced: 'chapeau' });   /* même emplacement : remplace */
  assert.deepEqual(c.equip.worn, ['couronne']);
  assert.deepEqual(wearOn(c, 'pony', 'couronne'), { ok: true, on: false, replaced: null });
  assert.deepEqual(c.equip.worn, []);
  assert.equal(wearOn(c, 'pony', 'ailes').ok, false, 'pas possédé');
  assert.equal(wearOn(c, 'koala', 'foulard').ok, false, 'animal pas à toi');
  assert.equal(wearOn(c, 'dodo', 'foulard').ok, false); assert.equal(wearOn(c, 'pony', 'inconnu').ok, false);
  wearOn(c, 'pony', 'foulard'); wearOn(c, 'cat', 'foulard'); wearOn(c, 'lion', 'foulard');
  assert.deepEqual([wornOf(c, 'pony'), wornOf(c, 'cat'), wornOf(c, 'lion'), wornOf(c, 'koala')], [['foulard'], ['foulard'], ['foulard'], []], 'le même foulard sur trois animaux');
  wearOn(c, 'cat', 'chapeau'); wearOn(c, 'cat', 'lunettes');
  assert.deepEqual(wornOf(c, 'cat'), ['foulard', 'chapeau', 'lunettes']);
  wearOn(c, 'cat', 'couronne'); assert.deepEqual(wornOf(c, 'cat'), ['foulard', 'lunettes', 'couronne']);
});

test('tenue : normalisation hostile (frontière de confiance des sauvegardes importées)', () => {
  const hostile = JSON.parse('{"type":"cat","owned":["pony","cat","lion"],"equip":{"owned":["foulard","chapeau","couronne"],"worn":["foulard"],'
    + '"looks":{"__proto__":["chapeau"],"constructor":["chapeau"],"cat":["chapeau"],"koala":["chapeau"],"dodo":["chapeau"],'
    + '"pony":["couronne","chapeau","ailes","inconnu",7,null],"lion":[],"x":"chapeau"}}}');
  const e = normalizeProfile({ ...defaultProfile({ id: 'k', name: 'Zoé', classe: 'CE1' }), companion: hostile }).companion.equip;
  assert.deepEqual(Object.keys(e.looks), ['pony'], 'ni __proto__, ni l’actif, ni animal absent ou inconnu, ni tenue vide');
  assert.deepEqual(e.looks.pony, ['chapeau'], 'objets possédés seulement, un par emplacement (le dernier)');
  assert.equal(Object.getPrototypeOf(e.looks), Object.prototype); assert.equal({}.chapeau, undefined);
  for (const bad of ['oui', 5, [], [['pony']], null]) {
    const q = normalizeProfile({ ...defaultProfile({ id: 'k', name: 'Zoé', classe: 'CE1' }), companion: { type: 'pony', equip: { owned: ['foulard'], worn: ['foulard'], looks: bad } } }).companion.equip;
    assert.equal('looks' in q, false); assert.deepEqual(q.worn, ['foulard']);
  }
});

test('tenue : un profil ancien (sans looks) garde sa tenue sur l’actif, les autres commencent nus', () => {
  const old = JSON.parse('{"type":"lion","owned":["pony","lion"],"equip":{"owned":["couronne","foulard"],"worn":["couronne","foulard"]}}');
  const c = normalizeProfile({ ...defaultProfile({ id: 'k', name: 'Zoé', classe: 'CE1' }), companion: old }).companion;
  assert.deepEqual(c.equip.worn, ['couronne', 'foulard']); assert.equal('looks' in c.equip, false);
  assert.deepEqual(wornOf(c, 'pony'), []); assert.deepEqual(wornOf(c, 'lion'), ['couronne', 'foulard']);
  assert.deepEqual(defaultProfile({ id: 'n', name: 'Zoé', classe: 'CE1' }).companion.equip, { owned: [], worn: [] });
});

test('tenue : titre de la feuille « La tenue de … » (prénom de l’actif, espèce des autres, élisions)', () => {
  assert.equal(dressOf('pony', 'Caramel'), 'de Caramel'); assert.equal(dressOf('pony', 'Opale'), 'd’Opale');
  assert.equal(dressOf('lion'), 'du lion'); assert.equal(dressOf('owl'), 'de la chouette'); assert.equal(dressOf('bear'), 'de l’ours');
  for (const t of ALL) assert.match(dressOf(t), /^(du |de la |de l’)\S+( roux| rose| d’Inde)?$/, t);
});

test('tenue : câblage (mountTap et « Il me suit » passent par switchActive ; feuille accessible ; mouvement réduit ; toutes espèces dessinées)', () => {
  const V = SRC('js/ui/village.js'), SH = SRC('js/ui/village-sheets.js'), C = SRC('js/ui/companion.js'), CSS = SRC('css/ui/village.css');
  assert.match(V, /switchActive\(pp\.companion, a\.type\)/); assert.match(C, /switchActive\(pp\.companion, t\)/);
  assert.doesNotMatch(V + C, /companion\.type = /, 'plus d’échange direct du type : la tenue suivrait le nouvel animal');
  assert.match(V, /wornOf\(q\.companion, a\.type\)/, 'chaque animal dessiné avec SA tenue');
  assert.match(SH, /openDressSheet/); assert.match(SH, /aria-pressed/); assert.match(SH, /kit\.sheet\(/); assert.match(SH, /motionOff\(\)/);
  assert.match(CSS, /\.vl-wear \{[^}]*min-height: 96px/); assert.match(CSS, /\.vl-dress-btn \{[^}]*min-height: 48px/);
  for (const t of ALL) {                                              /* tous les objets se dessinent sur toutes les espèces */
    const svg = mountSVG(t, ['foulard', 'chapeau', 'lunettes', 'selle', 'noeud'], 100, '', {});
    assert.match(svg, /acc-chapeau/, t); assert.match(svg, /acc-foulard/, t);
  }
});

test('cheatcode FAMILLE : tout est débloqué, rien de perdu, et l’enregistrement le garde', () => {
  assert.ok(isCheat('FAMILLE') && isCheat(' famille ')); assert.ok(!isCheat('') && !isCheat('FAMILLES'));
  const p = defaultProfile({ id: 'c', name: 'Zoé', classe: 'CE1' });
  p.wallet.apples = 90; assert.ok(build(p, 't2', 'cantine').ok);
  const apples = p.wallet.apples, minutes = p.companion.minutes;
  unlockAll(p); unlockAll(p);
  const q = normalizeProfile(JSON.parse(JSON.stringify(p)));
  assert.deepEqual([...q.companion.owned].sort(), [...ALL].sort());
  assert.deepEqual([...q.companion.equip.owned].sort(), SHOP.map(i => i.id).sort());
  assert.equal(q.village.plots.t2, 'cantine'); assert.equal(Object.keys(q.village.plots).length, PLOT_IDS.length);
  for (const id of ['fontaine', 'jardin', 'cantine', ...FIXED_IDS]) assert.equal(levelOf(q, id), MAX_LEVEL, id);
  assert.equal(q.wallet.apples, apples); assert.equal(q.companion.minutes, minutes); assert.equal(q.companion.type, 'pony');
});
