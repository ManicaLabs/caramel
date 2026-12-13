/* ============ VILLAGE : PARTIES PURES (plateau, chemin, bâtiments, déplacements) ============
   Le village (js/ui/village.js) est un plateau 2D dessiné : des bâtiments reliés par un chemin sinueux de cases colorées
   (comme un plateau de jeu), un étang pour les nageurs, de l'herbe où les animaux se promènent. Tout ce qui se calcule
   est ici, sans DOM (importable par Node, testé par tests/village.test.mjs) :
     visibleBuildings({ homework, kids }) → ids des bâtiments utiles (ordre = ordre le long du chemin) ;
     kindFor(largeur, hauteur)            → 'portrait' | 'paysage' (deux plans : le plateau est redessiné, pas étiré) ;
     layoutFor(kind, ids)                 → { VW, VH, stations, door, path, tiles, pond, spots, decor } en UNITÉS DU PLAN
                                            (le conteneur les met à l'échelle : 360 × 700 en portrait, 840 × 440 en paysage) ;
     ownedTypes(profil)                   → les animaux du village (l'actif d'abord) ;
     placeAnimals / pickSpot / walkMs     → où se tiennent et où vont les animaux (l'eau pour les nageurs, jamais sous un
                                            bâtiment ni sur l'étang pour les autres) ;
     buildingInfo / bubbleFor / followLabel → les petits textes (tutoiement, une phrase). */

import { MOUNTS, inWater } from '../content/companion-data.js';
import { frTypo } from '../core/util.js';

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
export const PLANS = Object.freeze({ portrait: { VW: 360, VH: 700 }, paysage: { VW: 840, VH: 440 } });
/* portrait si le plateau est plus haut que large (ou presque) ; paysage sinon */
export const kindFor = (w, h) => (Number(w) > Number(h) * 1.15 ? 'paysage' : 'portrait');

const POND = Object.freeze({
  portrait: { cx: 180, cy: 656, rx: 124, ry: 36 },
  paysage: { cx: 420, cy: 410, rx: 200, ry: 26 }
});

function stationsFor(kind, ids) {
  const n = ids.length;
  if (kind === 'paysage') {
    const step = n > 1 ? Math.min(190, 670 / (n - 1)) : 0;
    const x0 = (840 - (n - 1) * step) / 2;
    return ids.map((id, i) => ({ id, x: Math.round(x0 + i * step), y: i % 2 ? 322 : 192 }));
  }
  const y0 = 140, yEnd = 560;
  const step = n > 1 ? Math.min(112, (yEnd - y0) / (n - 1)) : 0;
  return ids.map((id, i) => ({ id, x: i % 2 ? 262 : 98, y: Math.round(y0 + i * step) }));
}

/* ---------- chemin : Béziers à tangentes horizontales aux cases des portes (S d'un bâtiment à l'autre) ---------- */
const bez = (a, b, c, d, t) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};
function routeOf(kind, stations) {
  const pts = stations.map(s => ({ x: s.x, y: s.y + DOOR_DY }));
  if (kind === 'portrait' && pts.length) pts.push({ x: 180, y: 584 });        /* le chemin descend jusqu'à l'étang */
  return pts;
}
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
const inRect = (x, y, r, pad = 0) => x >= r.x0 - pad && x <= r.x1 + pad && y >= r.y0 - pad && y <= r.y1 + pad;
/* le bâtiment et sa marge (au-dessus : l'écusson d'emoji et le nom de l'animal qui se tiendrait derrière) */
const inHouse = (x, y, r) => x >= r.x0 - 18 && x <= r.x1 + 18 && y >= r.y0 - 40 && y <= r.y1 + 12;
/* devant l'enseigne d'un bâtiment, personne ne se tient (le corps d'un animal cacherait le nom) */
const inSign = (x, y, r) => x >= r.x0 - SIGN_PAD && x <= r.x1 + SIGN_PAD && y >= r.y1 - 36 && y <= r.y1 + 50;
const SIGN_PAD = 28;
const inEllipse = (x, y, e, dx = 0, dy = 0) => {
  const rx = e.rx + dx, ry = e.ry + dy;
  return rx > 0 && ry > 0 && ((x - e.cx) / rx) ** 2 + ((y - e.cy) / ry) ** 2 <= 1;
};

/* ---------- le plan complet ---------- */
const SPOT_STEP = 30;
const DECOR_CANDIDATES = {
  portrait: [['tree', 30, 240, 1], ['tree', 332, 150, 1], ['tree', 36, 520, 1.05], ['tree', 330, 392, 0.95], ['bush', 168, 112, 1], ['bush', 182, 326, 1],
    ['bush', 22, 352, 1], ['bush', 340, 556, 1], ['bush', 40, 612, 1], ['flower', 150, 216, 1], ['flower', 214, 262, 1], ['flower', 140, 420, 1],
    ['flower', 220, 520, 1], ['flower', 76, 300, 1], ['flower', 300, 300, 1], ['flower', 60, 560, 1], ['flower', 300, 620, 1], ['flower', 120, 610, 1]],
  paysage: [['tree', 36, 170, 1.1], ['tree', 804, 330, 1.1], ['tree', 792, 150, 1], ['tree', 44, 330, 1], ['bush', 420, 70, 1], ['bush', 250, 270, 1],
    ['bush', 600, 120, 1], ['bush', 700, 255, 1], ['bush', 150, 360, 1], ['bush', 706, 385, 1], ['flower', 300, 360, 1], ['flower', 520, 350, 1],
    ['flower', 420, 250, 1], ['flower', 90, 250, 1], ['flower', 760, 230, 1], ['flower', 610, 270, 1], ['flower', 220, 90, 1], ['flower', 34, 400, 1],
    ['flower', 820, 410, 1]]
};

export function layoutFor(kind, ids) {
  const k = kind === 'paysage' ? 'paysage' : 'portrait';
  const { VW, VH } = PLANS[k];
  const stations = stationsFor(k, ids);
  const rects = stations.map(rectOf);
  const door = stations.map(s => ({ id: s.id, x: s.x, y: s.y + DOOR_DY }));
  const pts = routeOf(k, stations);
  const segs = segmentsOf(pts, k);
  const dense = densify(segs);
  const tiles = tilesOf(dense, door);
  const pond = POND[k];
  /* positions où un animal peut se tenir : une grille, sans les bâtiments ni la rive */
  const spots = [];
  for (let y = 66; y <= VH - 22; y += SPOT_STEP) {
    for (let x = 30; x <= VW - 30; x += SPOT_STEP) {
      if (rects.some(r => inHouse(x, y, r) || inSign(x, y, r))) continue;
      if (inEllipse(x, y, pond, -16, -8)) { spots.push({ x, y, zone: 'water' }); continue; }
      if (inEllipse(x, y, pond, 14, 12)) continue;                                  /* la rive : ni l'un ni l'autre */
      spots.push({ x, y, zone: distToPoly(x, y, dense) <= 16 ? 'path' : 'grass' });
    }
  }
  /* décor : seulement où il ne gêne ni un bâtiment, ni le chemin, ni l'étang */
  const decor = DECOR_CANDIDATES[k]
    .filter(([, x, y]) => !rects.some(r => inRect(x, y, r, 26)) && distToPoly(x, y, dense) > 24 && !inEllipse(x, y, pond, 24, 20))
    .map(([t, x, y, s]) => ({ t, x, y, s }));
  return { kind: k, VW, VH, stations, rects, door, path: pathD(segs), dense, tiles, pond, spots, decor };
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
export const ANIMAL_W = Object.freeze({ active: 112, other: 80 });          /* largeur en unités du plan */

const allowed = (type, spot) => (inWater(type) ? spot.zone === 'water' : spot.zone !== 'water');
const away = (spot, taken, gap) => !taken.some(t => Math.hypot(t.x - spot.x, t.y - spot.y) < gap);

/* prochaine destination d'un animal : près de lui (entre lo et far), loin des autres (gap), sur le bon terrain ;
   rien de libre → on desserre l'écart, puis on renonce (null : il reste là) */
export function pickSpot({ type, from, spots, taken = [], rng = Math.random, lo = 40, far = 200, gap = 62 } = {}) {
  const f = from || { x: 0, y: 0 };
  for (const g of [gap, gap * 0.7, gap * 0.45]) {
    const c = spots.filter(s => allowed(type, s)
      && Math.hypot(s.x - f.x, s.y - f.y) >= lo && Math.hypot(s.x - f.x, s.y - f.y) <= far && away(s, taken, g));
    if (c.length) return c[Math.min(c.length - 1, Math.floor(rng() * c.length))];
  }
  return null;
}
/* positions de départ : chaque animal sur un emplacement à lui (nageurs dans l'étang) ; actif en premier */
export function placeAnimals(types, spots, rng = Math.random) {
  const taken = [];
  return types.map((type, i) => {
    let pick = null;
    for (const g of [64, 48, 34, 20, 0]) {
      const c = spots.filter(s => allowed(type, s) && away(s, taken, g));
      if (c.length) { pick = c[Math.min(c.length - 1, Math.floor(rng() * c.length))]; break; }
    }
    if (!pick) pick = spots.find(s => allowed(type, s)) || spots[0] || { x: 0, y: 0, zone: 'grass' };
    taken.push(pick);
    return { type, x: pick.x, y: pick.y, zone: pick.zone, active: i === 0 };
  });
}
/* durée d'une marche (ms) à vitesse tranquille (unités par seconde) */
export const walkMs = (a, b, speed = 22) => Math.max(900, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / speed * 1000));
/* pause entre deux marches (ms) */
export const idleMs = (rng = Math.random) => Math.round(2600 + rng() * 5200);

/* ---------- textes (tutoiement, une phrase, l'emoji dit le reste) ---------- */
export const followLabel = type => frTypo(MOUNTS[type] && MOUNTS[type].g === 'f' ? '⭐ Elle me suit' : '⭐ Il me suit');
export const speciesLabel = type => (MOUNTS[type] || MOUNTS.pony).label;
export const REST_SIGN = '💤 À demain !';

/* bâtiment : libellé court sur l'enseigne, nom accessible (dit ce qu'on y fait), état fermé */
export function buildingInfo(id, { name = '', rest = false } = {}) {
  const N = String(name || '').trim() || 'ton compagnon';
  switch (id) {
    case 'jeux': return rest
      ? { label: frTypo('Les jeux'), aria: frTypo('Les jeux : fermés, à demain !'), closed: true }
      : { label: frTypo('Les jeux'), aria: frTypo('Les jeux : choisir un jeu'), closed: false };
    case 'maison': return { label: frTypo('La maison de ' + N), aria: frTypo('La maison de ' + N + ' : donner à manger, brosser, promener'), closed: false };
    case 'boutique': return { label: frTypo('La boutique'), aria: frTypo('La boutique : habits et nouveaux animaux'), closed: false };
    case 'balade': return { label: frTypo('La balade'), aria: frTypo('La balade : la carte du pré'), closed: false };
    case 'ecole': return { label: frTypo('L’école'), aria: frTypo('L’école : les devoirs, dictée et poésies'), closed: false };
    case 'place': return { label: frTypo('La place'), aria: frTypo('La place : les classements de la famille'), closed: false };
    default: return { label: '', aria: '', closed: false };
  }
}
/* bulle d'un animal touché : texte court, bouton « Il me suit » (sauf l'actif), invitation à la boutique s'il est seul */
export function bubbleFor({ type, active = false, count = 1, asleep = false } = {}) {
  const m = MOUNTS[type] || MOUNTS.pony;
  if (active) {
    if (count <= 1) return { text: frTypo('Adopte d’autres amis à la boutique ! 🛍️'), follow: false, hint: 'boutique' };
    return { text: frTypo(asleep ? 'Zzz… 💤' : 'Je te suis partout ! ⭐'), follow: false, hint: null };
  }
  return { text: frTypo(asleep ? 'Zzz… ' + m.em + ' 💤' : 'Salut ! Moi, c’est ' + m.label + ' ' + m.em), follow: true, hint: null };
}
