/* ============ VILLAGE : PARTIES PURES (plateau, chemin, bâtiments, déplacements) ============
   Le village (js/ui/village.js) est un plateau 2D dessiné : des bâtiments reliés par un chemin sinueux de cases colorées
   (comme un plateau de jeu) qui traverse sept milieux (v2.14 : ferme, forêt, banquise, pays magique, savane, jungle, lagon ;
   js/content/village-data.js ZONES) où chaque espèce est chez elle. Tout ce qui se calcule est ici, sans DOM (importable par
   Node, testé par tests/village.test.mjs) :
     visibleBuildings({ homework, kids }) → ids des bâtiments utiles (ordre = ordre le long du chemin) ;
     kindFor(largeur, hauteur)            → 'portrait' | 'paysage' (deux plans : le plateau est redessiné, pas étiré) ;
     stationOrder(fixes, terrains)        → l'ordre des étapes le long du chemin (un terrain après chaque bâtiment fixe) ;
     layoutFor(kind, ids)                 → { VW, VH, zones, signs, stations, door, path, tiles, pool, shore, pier, spots, decor }
                                            en UNITÉS DU PLAN (le conteneur les met à l'échelle). Le plateau grandit avec le
                                            nombre d'étapes : portrait 360 de large, il défile en hauteur ; paysage 440 de haut,
                                            il défile en largeur. zones = [{ id, a, b }] le long du chemin (y ou x) ;
     ownedTypes(profil)                   → les animaux du village (l'actif d'abord) ;
     placeAnimals / pickSpot / walkMs     → où se tiennent et où vont les animaux : chacun dans son milieu (l'actif, qui suit
                                            l'enfant, près de l'entrée), l'eau pour les nageurs seulement, jamais sous un bâtiment
                                            ni l'un sur l'autre, étiquette comprise (clash) ; gatherSpots → où ils se
                                            retrouvent devant un bâtiment ;
     buildingInfo / bubbleFor / followLabel → les petits textes (tutoiement, une phrase). */

import { MOUNTS, inWater } from '../content/companion-data.js';
import { frTypo, deNom } from '../core/util.js';
import { BUILDINGS, PLOT_IDS, ZONES, zoneIndex } from '../content/village-data.js';

/* ---------- bâtiments ---------- */
export const BUILDING_IDS = Object.freeze(['jeux', 'maison', 'boutique', 'balade', 'ecole', 'place']);
export const BW = 118, BH = 109;                /* emprise d'un bâtiment : centré sur la station, mur du bas = y de la station */
export const DOOR_DY = 15;                      /* la grande case devant la porte, sous le mur */
const TILE_GAP = 31;                            /* écart entre deux petites cases du chemin (longueur d'arc) */
const TILE_SKIP = 32;                           /* pas de petite case si près d'une grande case */
export const TILE_COLORS = 4;                   /* c0 … c3 : jetons du thème (css/ui/village.css) */

/* bâtiments utiles : les jeux, la maison, la boutique, la balade toujours ; l'école seulement avec des devoirs ;
   la place seulement à plusieurs enfants (jamais un bâtiment qui ne mène à rien) */
export function visibleBuildings({ homework = false, kids = 1 } = {}) {
  const ids = ['jeux', 'maison', 'boutique', 'balade'];
  if (homework) ids.push('ecole');
  if (Number(kids) >= 2) ids.push('place');
  return ids;
}

/* ---------- plans ---------- */
/* portrait si le plateau est plus haut que large (ou presque) ; paysage sinon */
export const kindFor = (w, h) => (Number(w) > Number(h) * 1.15 ? 'paysage' : 'portrait');
export const HORIZON = Object.freeze({ portrait: 76, paysage: 84 });
/* le long du chemin (portrait : y, paysage : x) : première étape, écart entre deux étapes, écart en plus à l'entrée d'un
   milieu (alone : quand il n'a qu'une étape), plage puis mer du lagon */
const AXIS = {
  portrait: { first: 140, step: 140, gap: 70, alone: 120, beach: 200, sea: 160 },
  paysage: { first: 110, step: 150, gap: 70, alone: 150, beach: 190, sea: 250 }
};
/* étapes de chaque milieu (le lagon n'en a pas) : une chacun, puis une de plus aux plus peuplés. Le vrai village a 10 à 12
   étapes (4 à 6 bâtiments fixes, 6 terrains) */
const MORE = ['ferme', 'jungle', 'foret', 'ferme', 'savane', 'banquise'];
export const zoneShares = n => ZONES.slice(0, -1).map(z => 1 + MORE.slice(0, Math.max(0, n - 6)).filter(id => id === z.id).length);
/* position des n étapes et bornes [a, b] des milieux le long du chemin */
function routeFor(kind, n) {
  const K = AXIS[kind], at = [], zones = [];
  let v = K.first - K.step;
  zoneShares(n).forEach((count, i) => {
    const gap = i ? (count > 1 ? K.gap : K.alone) : 0;
    zones.push({ id: ZONES[i].id, first: at.length, a: i ? (kind === 'portrait' ? v + 50 : v + (K.step + gap) / 2) : (kind === 'portrait' ? HORIZON.portrait : 0) });
    v += gap;
    for (let j = 0; j < count; j++) at.push(v += K.step);
  });
  const a = v + (kind === 'portrait' ? 50 : 80);
  zones.push({ id: 'lagon', first: -1, a });
  zones.forEach((z, i) => { z.b = i + 1 < zones.length ? zones[i + 1].a : a + K.beach + K.sea; });
  return { at, zones, shore: a + K.beach };
}
/* taille du plan pour n étapes */
export function planFor(kind, n) {
  const end = routeFor(kind, n).zones[ZONES.length - 1].b;
  return kind === 'paysage' ? { VW: end, VH: 440 } : { VW: 360, VH: end };
}

/* l'ordre des étapes : un terrain à bâtir derrière chaque bâtiment fixe, les terrains restants à la suite */
export function stationOrder(fixed, plots = PLOT_IDS) {
  const out = [];
  const rest = [...plots];
  for (const f of fixed) { out.push(f); if (rest.length) out.push(rest.shift()); }
  return out.concat(rest);
}

const stationsFor = (kind, ids, at) => ids.map((id, i) => (kind === 'paysage' ? { id, x: at[i], y: i % 2 ? 296 : 180 } : { id, x: i % 2 ? 262 : 98, y: at[i] }));

/* ---------- chemin : Béziers à tangentes horizontales aux cases des portes (S d'un bâtiment à l'autre) ---------- */
const bez = (a, b, c, d, t) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};
function segmentsOf(pts, kind) {
  const segs = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    const tail = kind === 'portrait' && i + 2 === pts.length;
    const k = (b.x - a.x) * 0.55;
    segs.push(tail
      ? [a, { x: a.x + k, y: a.y }, { x: b.x, y: b.y - 64 }, b]
      : [a, { x: a.x + k, y: a.y }, { x: b.x - k, y: b.y }, b]);
  }
  return segs;
}
/* points denses du chemin (longueur d'arc cumulée) */
function densify(segs, per = 36) {
  const out = [];
  let len = 0;
  segs.forEach(([a, b, c, d], si) => {
    for (let j = si === 0 ? 0 : 1; j <= per; j++) {
      const t = j / per;
      const p = { x: bez(a.x, b.x, c.x, d.x, t), y: bez(a.y, b.y, c.y, d.y, t) };
      if (out.length) len += Math.hypot(p.x - out[out.length - 1].x, p.y - out[out.length - 1].y);
      p.s = len;
      out.push(p);
    }
  });
  return out;
}
const r1 = v => Math.round(v * 10) / 10;
const pathD = segs => segs.map(([a, b, c, d], i) => (i ? '' : 'M ' + r1(a.x) + ' ' + r1(a.y) + ' ')
  + 'C ' + r1(b.x) + ' ' + r1(b.y) + ', ' + r1(c.x) + ' ' + r1(c.y) + ', ' + r1(d.x) + ' ' + r1(d.y)).join(' ');
/* petites cases à intervalles réguliers le long du chemin (couleur c0…c3 en alternance, rot = tangente) */
function tilesOf(dense, doors) {
  const tiles = [];
  if (dense.length < 2) return tiles;
  let next = TILE_GAP / 2, k = 0;
  for (let i = 1; i < dense.length; i++) {
    const a = dense[i - 1], b = dense[i];
    while (next <= b.s && b.s > a.s) {
      const f = (next - a.s) / (b.s - a.s);
      const x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
      if (!doors.some(d => Math.hypot(d.x - x, d.y - y) < TILE_SKIP)) {
        tiles.push({ x: r1(x), y: r1(y), rot: r1(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI), c: k % TILE_COLORS });
        k++;
      }
      next += TILE_GAP;
    }
  }
  return tiles;
}
const distToPoly = (x, y, dense) => {
  let m = Infinity;
  for (const p of dense) { const d = Math.hypot(p.x - x, p.y - y); if (d < m) m = d; }
  return m;
};

/* ---------- emprises ---------- */
export const rectOf = s => ({ x0: s.x - BW / 2, x1: s.x + BW / 2, y0: s.y - BH, y1: s.y });
const box = (x, y, w, h) => ({ x0: x - w / 2, x1: x + w / 2, y0: y - h, y1: y });          /* posé en (x, y) : milieu du bas */
const hit = (a, b, pad = 0) => a.x0 < b.x1 + pad && b.x0 < a.x1 + pad && a.y0 < b.y1 + pad && b.y0 < a.y1 + pad;
/* un animal (dessin et étiquette) posé en (x, y) : ni derrière un bâtiment, ni devant son enseigne (sous le mur, deux lignes) */
const petBox = (x, y) => ({ x0: x - 40, x1: x + 40, y0: y - 67, y1: y + 26 });
const inHouse = (x, y, r) => x >= r.x0 - 34 && x <= r.x1 + 34 && y >= r.y0 - 26 && y <= r.y1 + SIGN_H;     /* 34 : une demi-étiquette, un bâtiment la couperait */
const inSign = (x, y, r) => x >= r.x0 - 40 && x <= r.x1 + 40 && y >= r.y1 - 10 && y <= r.y1 + SIGN_H + 62;
const SIGN_H = 38;                              /* l'enseigne d'un bâtiment, sous son mur (deux lignes au plus) */
const inEllipse = (x, y, e, dx = 0, dy = 0) => {
  const rx = e.rx + dx, ry = e.ry + dy;
  return rx > 0 && ry > 0 && ((x - e.cx) / rx) ** 2 + ((y - e.cy) / ry) ** 2 <= 1;
};

/* ---------- le plan complet ---------- */
const SPOT_STEP = 24;
export const SIGN = Object.freeze({ w: 104, h: 36 });                /* panneau d'un milieu (centré sur son point) */
/* décor de chaque milieu (dessins : js/ui/village-land.js) : mark = la grande construction, tall = arbres et rochers, small =
   au ras du sol */
export const FLORA = Object.freeze({
  ferme: { mark: 'moulin', tall: ['pommier', 'foin', 'tournesol', 'pommier', 'tournesol'], small: ['fleur', 'touffe', 'fleur', 'fleur'] },
  foret: { mark: 'arbrecabane', tall: ['sapin', 'sapin', 'souche', 'chene'], small: ['champi', 'fougere', 'touffe', 'champi'] },
  banquise: { mark: 'igloo', tall: ['sapinneige', 'glacon', 'bonhomme', 'sapinneige'], small: ['neige', 'eclat', 'neige'] },
  magie: { mark: 'chateau', tall: ['champimagic', 'cristal', 'bonbon'], small: ['etoile', 'fleur', 'etoile'] },
  savane: { mark: 'baobab', tall: ['acacia', 'herbes', 'rocher', 'termitiere', 'herbes'], small: ['paille', 'caillou', 'paille'] },
  jungle: { mark: 'cascade', tall: ['bambou', 'palme', 'bambou', 'palme'], small: ['hibiscus', 'fougere', 'touffe'] },
  lagon: { mark: 'phare', tall: ['palmier', 'parasol', 'palmier', 'chateausable'], small: ['coquillage', 'asterie', 'coquillage'] }
});
/* hasard reproductible (le décor ne change pas d'une ouverture à l'autre) */
const dice = seed => { let a = seed * 7919 + 17; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };

export function layoutFor(kind, ids) {
  const k = kind === 'paysage' ? 'paysage' : 'portrait', wide = k === 'paysage';
  const { at, zones, shore } = routeFor(k, ids.length);
  const { VW, VH } = planFor(k, ids.length);
  const stations = stationsFor(k, ids, at);
  const rects = stations.map(rectOf);
  const door = stations.map(s => ({ id: s.id, x: s.x, y: s.y + DOOR_DY }));
  /* le chemin finit sur le ponton du lagon */
  const pier = wide ? { x: shore - 4, y: 262 } : { x: 180, y: shore - 4 };
  const segs = segmentsOf([...door, pier], k);
  const dense = densify(segs);
  const tiles = tilesOf(dense, door);
  const zoneAt = (x, y) => zones.find(z => (wide ? x : y) < z.b) || zones[zones.length - 1];
  /* en portrait, le côté libre à l'entrée d'un milieu est celui du bâtiment qu'on vient de quitter */
  const signs = [], marks = [];
  let pool = null;
  zones.forEach((z, i) => {
    const f = z.first < 0 ? stations.length : z.first;
    const add = (list, o) => list.push({ zone: z.id, ...o });
    if (wide) {
      const high = z.first >= 0 && f % 2 === 0;                     /* première étape en haut : le panneau se met en bas */
      add(signs, { name: ZONES[i].name, x: z.a + 60, y: high ? 398 : 122 });
      const low = stations.find((s, j) => zoneAt(s.x, 0) === z && j % 2);
      /* au-dessus d'une étape basse ; à défaut, au loin, plus haut que le toit du bâtiment */
      add(marks, { t: FLORA[z.id].mark, ...(z.id === 'lagon' ? { x: shore + 150, y: 150, s: 1 } : low ? { x: low.x + (low === stations[f] ? 34 : 0), y: 164, s: 1 } : { x: z.a + 48, y: 124, s: 0.76 }) });
      if (z.id === 'banquise') pool = { cx: stations[f].x, cy: 396, rx: 88, ry: 30 };
    } else {
      const left = f % 2 === 1;                                     /* côté libre à gauche */
      const side = v => (left ? v : VW - v);
      if (!i) { add(signs, { name: ZONES[i].name, x: 300, y: 143 }); add(marks, { t: FLORA[z.id].mark, x: 326, y: 112, s: 0.8 }); return; }
      add(signs, { name: ZONES[i].name, x: side(56), y: z.a + 10 });
      if (z.id === 'banquise') pool = { cx: side(88), cy: z.a + 114, rx: 80, ry: 32 };
      add(marks, z.id === 'lagon' ? { t: FLORA[z.id].mark, x: side(310), y: shore + 74, s: 0.9 }
        : { t: FLORA[z.id].mark, x: side(48), y: z.a + (pool && z.id === 'banquise' ? 228 : 138), s: 1 });
    }
  });
  const signBox = o => ({ x0: o.x - SIGN.w / 2, x1: o.x + SIGN.w / 2, y0: o.y - SIGN.h / 2, y1: o.y + SIGN.h / 2 });
  const markBox = o => box(o.x, o.y, 84 * o.s, 100 * o.s);
  /* de la terre à l'eau : distance à la rive (négative : sur la plage) */
  const deep = (x, y) => (wide ? x : y) - shore;
  /* positions où un animal peut se tenir : une grille, sans les bâtiments, les panneaux ni les rives ; tout entier dans son
     milieu. ground : 'water' (nageurs), 'path', 'grass' */
  const spots = [];
  for (let y = HORIZON[k] + (wide ? 56 : 14); y <= VH - (wide ? 36 : 24); y += SPOT_STEP) {
    for (let x = 54; x <= VW - 54; x += SPOT_STEP) {                /* 54 : la moitié de l'actif + une marge, l'étiquette ne sort pas de l'écran */
      const z = zoneAt(x, y), v = wide ? x : y, d = deep(x, y);
      if (z.a > HORIZON.portrait && v - z.a < (wide ? 36 : 44)) continue;
      if (wide && z.id !== 'lagon' && z.b - v < 36) continue;
      if (rects.some(r => inHouse(x, y, r) || inSign(x, y, r)) || signs.some(o => hit(petBox(x, y), signBox(o), 2))) continue;
      if (marks.some(o => { const b = markBox(o); return x > b.x0 && x < b.x1 && y > b.y0 + 10 && y < b.y1 + 26; })) continue;
      const lake = z.id === 'banquise' ? pool : null;
      const wet = z.id === 'lagon' ? d >= 46 && (!wide || y >= 150) : !!lake && inEllipse(x, y, lake, -40, -8);
      if (!wet && (z.id === 'lagon' ? d > -8 : !!lake && inEllipse(x, y, lake, 14, 12))) continue;   /* la rive : ni l'un ni l'autre */
      spots.push({ x, y, zone: z.id, ground: wet ? 'water' : distToPoly(x, y, dense) <= 16 ? 'path' : 'grass' });
    }
  }
  /* décor : seulement où il ne gêne ni un bâtiment et son enseigne, ni un panneau, ni le chemin, ni l'eau */
  const solid = [...rects.map(r => ({ ...r, y1: r.y1 + SIGN_H })), ...signs.map(signBox), ...marks.map(markBox)];
  const free = (b, gap) => !solid.some(r => hit(b, r, 4)) && !dense.some(p => p.x > b.x0 - gap && p.x < b.x1 + gap && p.y > b.y1 - 26 - gap && p.y < b.y1 + gap)
    && !(pool && hit(b, { x0: pool.cx - pool.rx, x1: pool.cx + pool.rx, y0: pool.cy - pool.ry, y1: pool.cy + pool.ry }, 8));
  const decor = [];
  zones.forEach((z, i) => {
    const F = FLORA[z.id], r = dice(i + 1), end = z.id === 'lagon' ? shore - 8 : z.b;
    let n = 0, m = 0;
    const tall = (x, y, sc) => {
      const b = box(x, y, 44 * sc, 66 * sc);
      if ((wide ? x + 22 > end : y > end) || !free(b, 12) || decor.some(d => d.tall && hit(b, box(d.x, d.y, 44, 60), -6))) return false;
      decor.push({ t: F.tall[n++ % F.tall.length], x: Math.round(x), y: Math.round(y), s: r1(sc), zone: z.id, tall: true });
      return true;
    };
    if (wide) {
      for (let x = z.a + 26; x < end - 14; x += 40) tall(x + r() * 12, 112 + r() * 26, 0.85 + r() * 0.2);
      for (let x = z.a + 30; x < end - 14; x += 78) tall(x + r() * 26, 428 + r() * 12, 0.95 + r() * 0.2);
    } else {
      /* le long des bords ; du côté d'un bâtiment, à demi hors de l'écran */
      for (let y = z.a + 62 + r() * 10; y < end; y += 56) {
        for (const flip of [false, true]) {
          const X = v => (flip ? VW - v : v), yy = y + r() * 22;
          if (!tall(X(24 + r() * 10), yy, 0.9 + r() * 0.2)) tall(X(2), yy, 1);
        }
      }
    }
    for (let j = 0; j < 60 && m < (wide ? 12 : 14); j++) {
      const x = wide ? z.a + 14 + r() * (end - z.a - 28) : 14 + r() * (VW - 28), y = wide ? 104 + r() * 328 : z.a + 24 + r() * (end - z.a - 34);
      const b = box(x, y + 6, 24, 20);
      if (!free(b, 14) || decor.some(d => (d.tall ? hit(b, box(d.x, d.y, 44, 60)) : Math.hypot(d.x - x, d.y - y) < 34))) continue;
      decor.push({ t: F.small[m++ % F.small.length], x: Math.round(x), y: Math.round(y), s: 1, zone: z.id, tall: false });
    }
  });
  return { kind: k, VW, VH, zones, signs, marks, stations, rects, door, path: pathD(segs), dense, tiles, pool, shore, pier, spots, decor };
}

/* ---------- les animaux du village ---------- */
/* tous les animaux possédés, l'actif d'abord (un type inconnu est ignoré ; l'actif est toujours présent) */
export function ownedTypes(profile) {
  const c = (profile && profile.companion) || {};
  const seen = new Set();
  const out = [];
  const add = t => { if (typeof t === 'string' && Object.prototype.hasOwnProperty.call(MOUNTS, t) && !seen.has(t)) { seen.add(t); out.push(t); } };
  add(c.type);
  for (const t of Array.isArray(c.owned) ? c.owned : []) add(t);
  if (!out.length) add('pony');
  return out;
}
/* le plateau montre 16 animaux au plus : au-delà, l'actif et 15 autres, qui changent chaque jour (les autres se promènent) */
export const VILLAGE_MAX = 16;
export function villageTypes(profile, day = '') {
  const all = ownedTypes(profile), active = all[0];
  if (all.length <= VILLAGE_MAX) return all;
  /* tour à tour dans chaque milieu (aucun ne reste vide), en commençant chaque jour par un autre animal ; la même liste quel que
     soit l'actif : s'il n'en est pas, il prend la place du dernier (changer d'ami ne fait pas disparaître les autres) */
  const from = [...String(day)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
  const homes = ZONES.map(z => z.pets.filter(t => all.includes(t))).map(l => l.map((_, j) => l[(j + from) % l.length]));
  const out = [];
  for (let j = 0; out.length < VILLAGE_MAX; j++) for (const l of homes) if (l[j] && out.length < VILLAGE_MAX) out.push(l[j]);
  return [active, ...out.filter(t => t !== active)].slice(0, VILLAGE_MAX);
}
export const ANIMAL_W = Object.freeze({ active: 112, other: 80 });          /* largeur en unités du plan */
const LABEL_H = 26;                                                         /* l'étiquette sous les pieds */
const HEIGHT_K = 0.84;                                                      /* hauteur du dessin = 0,84 × largeur */

const allowed = (type, spot) => (inWater(type) ? spot.ground === 'water' : spot.ground !== 'water');
/* la boîte d'un animal : le dessin et son étiquette ; deux animaux se « chevauchent » si leurs boîtes se touchent (pad :
   marge, négative = on tolère un peu de recouvrement quand il n'y a plus de place) */
const wOf = o => (o && o.active ? ANIMAL_W.active : ANIMAL_W.other);
export function clash(a, b, pad = 0) {
  const wa = wOf(a), wb = wOf(b);
  return Math.abs(a.x - b.x) < (wa + wb) / 2 + pad
    && a.y - HEIGHT_K * wa < b.y + LABEL_H + pad && b.y - HEIGHT_K * wb < a.y + LABEL_H + pad;
}
const away = (spot, taken, pad, active = false) => !taken.some(t => clash({ x: spot.x, y: spot.y, active }, t, pad));
const PADS = [10, 0, -10, -22, -40];

/* prochaine destination d'un animal : près de lui (entre lo et far), loin des autres (leurs boîtes ne se touchent pas),
   sur le bon terrain et dans son milieu (en visite ailleurs, il y reste ou il rentre) ; l'actif va où il veut ; rien de
   libre → on desserre la marge, puis on renonce (null : il reste là) */
export function pickSpot({ type, from, spots, taken = [], rng = Math.random, lo = 40, far = 200, active = false } = {}) {
  const f = from || { x: 0, y: 0 }, home = ZONES[zoneIndex(type)].id;
  for (const pad of PADS) {
    const c = spots.filter(s => allowed(type, s) && (active || !f.zone || s.zone === home || s.zone === f.zone)
      && Math.hypot(s.x - f.x, s.y - f.y) >= lo && Math.hypot(s.x - f.x, s.y - f.y) <= far && away(s, taken, pad, active));
    if (c.length) return c[Math.min(c.length - 1, Math.floor(rng() * c.length))];
  }
  return null;
}
/* positions de départ : chaque animal chez lui (à défaut de place, dans le milieu le plus proche ; nageurs dans l'eau).
   `active` (le premier, sauf indication) : l'animal qui suit l'enfant ; near(emplacement) dit où il attend, près de l'entrée ;
   taken = les animaux déjà posés */
export function placeAnimals(types, spots, rng = Math.random, opts = {}) {
  /* au hasard, quelques essais : on garde le premier où personne ne se gêne ni ne dort chez un voisin, sinon le meilleur */
  let best = null;
  for (let i = 0; i < 12 && !(best && !best.cost); i++) { const t = tryPlace(types, spots, rng, opts); if (!best || t.cost < best.cost) best = t; }
  return best.pos;
}
function tryPlace(types, spots, rng, { near = null, taken = [], active = types[0] }) {
  const put = [...taken], out = new Map();
  let cost = 0;
  /* les nageurs juste après l'actif : ils ont peu de place, un animal de la rive ne doit pas la leur prendre */
  const rank = t => (t === active ? 0 : inWater(t) ? 1 : 2);
  for (const type of [...types].sort((a, b) => rank(a) - rank(b))) {
    const mine = type === active, ok = spots.filter(s => allowed(type, s));
    const pools = mine && near && ok.some(near) ? [ok.filter(near)]
      : ZONES.map((_, d) => ok.filter(s => Math.abs(ZONES.findIndex(z => z.id === s.zone) - zoneIndex(type)) === d)).filter(l => l.length);
    let pick = null;
    /* d'abord sans se gêner, chez lui puis chez les voisins ; sinon en se serrant un peu */
    for (const pads of [PADS.slice(0, 3), PADS.slice(3)]) {
      for (const pool of pools) {
        for (const pad of pads) {
          const c = pick ? [] : pool.filter(s => away(s, put, pad, mine));
          if (c.length) { pick = c[Math.min(c.length - 1, Math.floor(rng() * c.length))]; cost += (pad < 0 ? 1 - pad / 10 : 0) + (pool === pools[0] ? 0 : 3); }
        }
      }
    }
    if (!pick) pick = ok[0] || spots[0] || { x: 0, y: 0, zone: ZONES[0].id, ground: 'grass' };
    put.push({ x: pick.x, y: pick.y, active: mine });
    out.set(type, { type, x: pick.x, y: pick.y, zone: pick.zone, ground: pick.ground, active: mine });
  }
  return { pos: types.map(t => out.get(t)), cost };
}
/* où les animaux ({ type, x, y }, l'actif d'abord) se retrouvent devant un bâtiment : les emplacements libres les plus proches
   de `target`, sans se recouvrir ; déjà aussi près, il garde sa place. null = il ne vient pas : un nageur, ou celui qui n'a pas
   trouvé de place tout près */
export function gatherSpots(pets, target, spots, far = 260) {
  const dist = s => Math.hypot(s.x - target.x, s.y - target.y);
  /* au-dessous du point visé : le corps des animaux ne cache pas l'enseigne */
  const near = spots.filter(s => s.ground !== 'water' && s.y >= target.y - 14 && dist(s) <= far).sort((a, b) => dist(a) - dist(b));
  const taken = [];
  return pets.map(({ type, x, y, zone }, i) => {
    const me = { x, y, zone, active: i === 0 };
    const free = inWater(type) ? null : near.find(c => away(c, taken, 0, me.active));
    const to = free && !(!me.active && dist(me) <= dist(free) && away(me, taken, 0)) ? free : me;
    taken.push({ x: to.x, y: to.y, active: me.active });
    return free && { x: to.x, y: to.y, zone: to.zone };
  });
}
/* le chemin de `from` jusqu'à `to` : les points du chemin entre les deux, puis `to`. from = { x, y } (un animal), ou le bord de
   l'écran : { min } (il arrive du début du chemin) ou { max } (il arrive de la fin) */
export function roadBetween(L, from, to) {
  const v = p => (L.kind === 'paysage' ? p.x : p.y), D = L.dense;
  const closest = o => D.reduce((m, p, i) => (Math.hypot(p.x - o.x, p.y - o.y) < Math.hypot(D[m].x - o.x, D[m].y - o.y) ? i : m), 0);
  const last = D.length - 1, on = Number.isFinite(from.x);
  const i = on ? closest(from) : from.min !== undefined ? Math.max(0, D.findIndex(p => v(p) >= from.min)) : last - Math.max(0, [...D].reverse().findIndex(p => v(p) <= from.max));
  const j = closest(to);
  return [...(on ? [{ x: from.x, y: from.y }] : []), ...(i <= j ? D.slice(i, j + 1) : D.slice(j, i + 1).reverse()), to];
}
/* durée d'une marche (ms) à vitesse tranquille (unités par seconde) */
export const walkMs = (a, b, speed = 22) => Math.max(900, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / speed * 1000));
/* pause entre deux marches (ms) */
export const idleMs = (rng = Math.random) => Math.round(2600 + rng() * 5200);

/* ---------- textes (tutoiement, une phrase, l'emoji dit le reste) ---------- */
export const followLabel = type => frTypo(MOUNTS[type] && MOUNTS[type].g === 'f' ? '⭐ Elle me suit' : '⭐ Il me suit');
export const DRESS_LABEL = '🎀 Habiller';
/* « de Caramel » (l'actif, par son prénom) ou « du lion », « de la chouette », « de l’ours » (les autres, par leur espèce) */
export function dressOf(type, name = '') {
  const m = MOUNTS[type] || MOUNTS.pony, n = String(name || '').trim();
  if (n) return frTypo(deNom(n));
  return frTypo(/^[aeiouyéèh]/i.test(m.noun) ? 'de l’' + m.noun : (m.g === 'f' ? 'de la ' : 'du ') + m.noun);
}
export const speciesLabel = type => (MOUNTS[type] || MOUNTS.pony).label;
export const REST_SIGN = '💤 À demain !';

/* bâtiment : libellé court sur l'enseigne, nom accessible (dit ce qu'on y fait), état fermé ; level (2 ou 3) ajouté au nom
   accessible. Bâtiments à construire (v2.8) : leur enseigne et ce qu'ils font. */
export function buildingInfo(id, { name = '', rest = false, level = 1 } = {}) {
  const N = String(name || '').trim() || 'ton compagnon';
  const lv = level >= 2 ? ' (niveau ' + level + ')' : '';
  const mk = (label, aria, closed = false) => ({ label: frTypo(label), aria: frTypo(aria + lv), closed });
  switch (id) {
    case 'jeux': return rest ? mk('Les jeux', 'Les jeux : fermés, à demain !', true) : mk('Les jeux', 'Les jeux : choisir un jeu');
    case 'maison': return mk('La maison de ' + N, 'La maison de ' + N + ' : donner à manger, brosser, promener');
    case 'boutique': return mk('La boutique', 'La boutique : habits et nouveaux animaux');
    case 'balade': return mk('La balade', 'La balade : la carte du pré');
    case 'ecole': return mk('L’école', 'L’école : les devoirs, dictée et poésies');
    case 'place': return mk('La place', 'La place : les classements de la famille');
    default: {
      const B = BUILDINGS[id];
      return B && !B.fixed ? mk(B.name, B.name + ' : ' + B.what.replace(/\.$/, '')) : { label: '', aria: '', closed: false };
    }
  }
}
/* terrain : { id, open, left } d'après village.plotStates */
export function plotInfo(st) {
  return st && st.open
    ? { label: frTypo('À construire'), aria: frTypo('Terrain libre : touche pour choisir un bâtiment à construire'), locked: false }
    : { label: frTypo('Bientôt'), aria: frTypo('Terrain fermé. Continue à apprendre pour agrandir ton village !'), locked: true };
}
export const LOCKED_TEXT = frTypo('Continue à apprendre pour agrandir ton village !');
/* « Il te manque 40 🍎 » (même phrase que la boutique du compagnon) */
export const missingText = n => frTypo('Il te manque ' + n + ' 🍎');
/* bulle d'un animal touché : texte court, bouton « Il me suit » (sauf l'actif), invitation à la boutique s'il est seul */
export function bubbleFor({ type, active = false, count = 1, asleep = false, name = '' } = {}) {
  const m = MOUNTS[type] || MOUNTS.pony;
  if (active) {
    if (count <= 1) return { text: frTypo('Adopte d’autres amis à la boutique ! 🛍️'), follow: false, hint: 'boutique' };
    return { text: frTypo(asleep ? 'Zzz… 💤' : 'Je te suis partout ! ⭐'), follow: false, hint: null };
  }
  return { text: frTypo(asleep ? 'Zzz… ' + m.em + ' 💤' : 'Salut ! Moi, c’est ' + (name || m.label) + ' ' + m.em), follow: true, hint: null };
}
