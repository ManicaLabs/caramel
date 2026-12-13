/* Village (js/ui/village-plan.js, v2.7) : bâtiments utiles, plans portrait / paysage, chemin et cases, emplacements des
   animaux (l'eau pour les nageurs), marche, textes. Parties pures : aucun DOM. Prénoms fictifs. */
import { test, assert } from './_t.mjs';
import { readFileSync } from 'node:fs';
import { MOUNTS, inWater } from '../js/content/companion-data.js';
import { makeRng } from '../js/ui/companion-life.js';
import {
  BUILDING_IDS, BW, BH, PLANS, TILE_COLORS, visibleBuildings, kindFor, layoutFor, rectOf, ownedTypes, placeAnimals, pickSpot,
  walkMs, idleMs, followLabel, buildingInfo, bubbleFor, REST_SIGN
} from '../js/ui/village-plan.js';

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
for (const kind of ['portrait', 'paysage']) for (const n of [4, 5, 6]) COMBOS.push([kind, BUILDING_IDS.slice(0, n)]);

test('chaque bâtiment tient dans le plan, sans en toucher un autre ni l’étang', () => {
  for (const [kind, ids] of COMBOS) {
    const L = layoutFor(kind, ids);
    assert.equal(L.VW, PLANS[kind].VW); assert.equal(L.VH, PLANS[kind].VH);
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
    assert.ok(L.tiles.length >= 12, 'assez de cases pour un chemin de plateau');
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
  assert.ok(layoutFor('portrait', visibleBuildings()).spots.some(s => s.zone === 'path'), 'on marche aussi sur le chemin');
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
  assert.equal(ownedTypes({ companion: { type: 'pony', owned: ALL } }).length, ALL.length, '16 espèces');
});

test('placement : chacun à sa place, nageurs dans l’eau, les autres jamais dans l’eau, même avec les 16 espèces', () => {
  for (const [kind, ids] of COMBOS) {
    const L = layoutFor(kind, ids);
    const types = ['cat', ...ALL.filter(t => t !== 'cat')];
    const pos = placeAnimals(types, L.spots, makeRng(7));
    assert.equal(pos.length, 16);
    assert.equal(pos[0].active, true); assert.equal(pos.filter(p => p.active).length, 1);
    for (const p of pos) {
      if (inWater(p.type)) assert.equal(p.zone, 'water', p.type + ' nage'); else assert.notEqual(p.zone, 'water', p.type + ' marche');
    }
    const key = pos.map(p => p.x + ',' + p.y);
    assert.equal(new Set(key).size, key.length, 'jamais deux sur le même point');
  }
  assert.deepEqual(placeAnimals(['pony'], layoutFor('portrait', visibleBuildings()).spots, makeRng(1)).map(p => p.active), [true]);
});

test('marche : un nageur reste dans l’eau, les autres sur la terre, à bonne distance des autres, ou ne bougent pas', () => {
  const L = layoutFor('portrait', visibleBuildings());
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
  assert.match(home, /hm-village-btn/); assert.match(home, /router\.go\('village'\)/);
  assert.match(home, /openFreeGames\(\{ title, from: '#\/home' \}\)/);
  assert.match(SRC('js/ui/balade.js'), /export function openFreeGames/);
  const v = SRC('js/ui/village.js');
  assert.match(v, /openFreeGames\(\{ title: frTypo\('Choisis ton jeu'\), from: '#\/village' \}\)/);
  assert.match(v, /router\.go\('famille'\)/); assert.match(v, /router\.go\('balade'\)/);
  assert.match(v, /pp\.companion\.type = a\.type/);
  assert.match(SRC('js/ui/game-shell.js'), /'#\/village'/);
});
