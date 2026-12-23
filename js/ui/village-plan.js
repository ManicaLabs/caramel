/* ============ VILLAGE : PARTIES PURES (plateau, chemin, bâtiments, déplacements) ============
   Le village (js/ui/village.js) est un plateau 2D dessiné : des bâtiments reliés par un chemin sinueux de cases colorées
   (comme un plateau de jeu), un étang pour les nageurs, de l'herbe où les animaux se promènent. Tout ce qui se calcule
   est ici, sans DOM (importable par Node, testé par tests/village.test.mjs) :
     visibleBuildings({ homework, kids }) → ids des bâtiments utiles (ordre = ordre le long du chemin) ;
     kindFor(largeur, hauteur)            → 'portrait' | 'paysage' (deux plans : le plateau est redessiné, pas étiré) ;
     stationOrder(fixes, terrains)        → l'ordre des étapes le long du chemin (un terrain après chaque bâtiment fixe) ;
     layoutFor(kind, ids)                 → { VW, VH, stations, door, path, tiles, pond, spots, decor } en UNITÉS DU PLAN
                                            (le conteneur les met à l'échelle). v2.8 : le plateau GRANDIT avec le nombre d'étapes
                                            (planFor : portrait 360 × (700 et plus), il défile en hauteur ; paysage (840 et plus)
                                            × 440, il défile en largeur ; le chemin continue) ;
     ownedTypes(profil)                   → les animaux du village (l'actif d'abord) ;
     placeAnimals / pickSpot / walkMs     → où se tiennent et où vont les animaux (l'eau pour les nageurs, jamais sous un
                                            bâtiment ni sur l'étang pour les autres ; v2.8 : jamais l'un sur l'autre, étiquette
                                            comprise : clash) ; gatherSpots → où ils se retrouvent devant un bâtiment ;
     buildingInfo / bubbleFor / followLabel → les petits textes (tutoiement, une phrase). */

import { MOUNTS, inWater } from '../content/companion-data.js';
import { frTypo, deNom } from '../core/util.js';
import { BUILDINGS, PLOT_IDS } from '../content/village-data.js';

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
export const PLANS = Object.freeze({ portrait: { VW: 360, VH: 700 }, paysage: { VW: 840, VH: 440 } });   /* tailles de base (4 étapes) */
/* portrait si le plateau est plus haut que large (ou presque) ; paysage sinon */
export const kindFor = (w, h) => (Number(w) > Number(h) * 1.15 ? 'paysage' : 'portrait');
const STEP_P = 140;                                   /* portrait : écart vertical entre deux étapes */
const STEP_L = 150;                                   /* paysage : écart horizontal minimal (les étapes alternent haut / bas) */
/* taille du plan pour n étapes : le plateau s'allonge (portrait) ou s'élargit (paysage) */
export function planFor(kind, n) {
  const k = kind === 'paysage' ? 'paysage' : 'portrait';
  const c = Math.max(1, Number(n) || 1);
  if (k === 'portrait') return { VW: 360, VH: Math.max(700, 140 + (c - 1) * STEP_P + 224) };
  const step = stepL(c);
  return { VW: Math.max(840, Math.round(2 * 110 + (c - 1) * step)), VH: 440 };
}
const stepL = n => (n > 1 ? Math.max(STEP_L, Math.min(190, 670 / (n - 1))) : 0);

/* l'ordre des étapes : un terrain à bâtir derrière chaque bâtiment fixe, les terrains restants à la suite */
export function stationOrder(fixed, plots = PLOT_IDS) {
  const out = [];
  const rest = [...plots];
  for (const f of fixed) { out.push(f); if (rest.length) out.push(rest.shift()); }
  return out.concat(rest);
}

const pondFor = (kind, VW, VH) => (kind === 'paysage'
  ? { cx: Math.round(VW / 2), cy: 414, rx: 200, ry: 26 }
  : { cx: 180, cy: VH - 44, rx: 124, ry: 36 });

function stationsFor(kind, ids) {
  const n = ids.length;
  if (kind === 'paysage') {
    const step = stepL(n);
    const x0 = (planFor(kind, n).VW - (n - 1) * step) / 2;
    return ids.map((id, i) => ({ id, x: Math.round(x0 + i * step), y: i % 2 ? 296 : 180 }));
  }
  return ids.map((id, i) => ({ id, x: i % 2 ? 262 : 98, y: 140 + i * STEP_P }));
}

/* ---------- chemin : Béziers à tangentes horizontales aux cases des portes (S d'un bâtiment à l'autre) ---------- */
const bez = (a, b, c, d, t) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};
function routeOf(kind, stations, vh) {
  const pts = stations.map(s => ({ x: s.x, y: s.y + DOOR_DY }));
  if (kind === 'portrait' && pts.length) pts.push({ x: 180, y: vh - 116 });   /* le chemin descend jusqu'à l'étang */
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
const inHouse = (x, y, r) => x >= r.x0 - 8 && x <= r.x1 + 8 && y >= r.y0 - 36 && y <= r.y1 + 12;
/* devant l'enseigne d'un bâtiment, personne ne se tient (le corps d'un animal cacherait le nom) */
const inSign = (x, y, r) => x >= r.x0 - SIGN_PAD && x <= r.x1 + SIGN_PAD && y >= r.y1 - 36 && y <= r.y1 + 80;
const SIGN_PAD = 62;
const inEllipse = (x, y, e, dx = 0, dy = 0) => {
  const rx = e.rx + dx, ry = e.ry + dy;
  return rx > 0 && ry > 0 && ((x - e.cx) / rx) ** 2 + ((y - e.cy) / ry) ** 2 <= 1;
};

/* ---------- le plan complet ---------- */
const SPOT_STEP = 24;
/* décor : des candidats répartis sur tout le plateau (déterministes, sans hasard), écartés là où ils gêneraient */
function decorCandidates(kind, VW, VH) {
  const out = [];
  if (kind === 'portrait') {
    for (let k = 0, y = 100; y < VH - 30; k++, y += 92) {
      out.push(['tree', k % 2 ? 332 : 30, y + (k % 3) * 14, 0.95 + (k % 3) * 0.05]);
      out.push([k % 3 === 0 ? 'bush' : 'flower', [168, 182, 150, 214][k % 4], y + 20, 1]);
      out.push(['flower', [76, 300, 120, 240][k % 4], y + 52, 1]);
      if (k % 2) out.push(['bush', [22, 340][k % 4 > 1 ? 1 : 0], y + 40, 1]);
    }
  } else {
    for (let k = 0, x = 36; x < VW - 20; k++, x += 70) {
      out.push([['flower', 'bush', 'flower', 'tree', 'flower'][k % 5], x, [360, 80, 250, 400, 120, 300][k % 6], k % 5 === 3 ? 1.05 : 1]);
    }
  }
  return out;
}

export function layoutFor(kind, ids) {
  const k = kind === 'paysage' ? 'paysage' : 'portrait';
  const { VW, VH } = planFor(k, ids.length);
  const stations = stationsFor(k, ids);
  const rects = stations.map(rectOf);
  const door = stations.map(s => ({ id: s.id, x: s.x, y: s.y + DOOR_DY }));
  const pts = routeOf(k, stations, VH);
  const segs = segmentsOf(pts, k);
  const dense = densify(segs);
  const tiles = tilesOf(dense, door);
  const pond = pondFor(k, VW, VH);
  /* positions où un animal peut se tenir : une grille, sans les bâtiments ni la rive */
  const spots = [];
  for (let y = 66; y <= VH - 22; y += SPOT_STEP) {
    for (let x = 54; x <= VW - 54; x += SPOT_STEP) {      /* 54 : la moitié de l'actif + une marge, l'étiquette ne sort pas de l'écran */
      if (rects.some(r => inHouse(x, y, r) || inSign(x, y, r))) continue;
      if (inEllipse(x, y, pond, -16, -8)) { spots.push({ x, y, zone: 'water' }); continue; }
      if (inEllipse(x, y, pond, 14, 12)) continue;                                  /* la rive : ni l'un ni l'autre */
      spots.push({ x, y, zone: distToPoly(x, y, dense) <= 16 ? 'path' : 'grass' });
    }
  }
  /* décor : seulement où il ne gêne ni un bâtiment, ni le chemin, ni l'étang */
  const decor = decorCandidates(k, VW, VH)
    .filter(([, x, y]) => !rects.some(r => inRect(x, y, r, 26)) && distToPoly(x, y, dense) > 24 && !inEllipse(x, y, pond, 24, 20))
    .map(([t, x, y, sc]) => ({ t, x, y, s: sc }));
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
/* le plateau montre 16 animaux au plus : au-delà, l'actif et 15 autres, qui changent chaque jour (les autres se promènent) */
export const VILLAGE_MAX = 16;
export function villageTypes(profile, day = '') {
  const [active, ...rest] = ownedTypes(profile);
  if (rest.length < VILLAGE_MAX) return [active, ...rest];
  const from = [...String(day)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % rest.length;
  return [active, ...rest.slice(from), ...rest.slice(0, from)].slice(0, VILLAGE_MAX);
}
export const ANIMAL_W = Object.freeze({ active: 112, other: 80 });          /* largeur en unités du plan */
const LABEL_H = 26;                                                         /* l'étiquette sous les pieds */
const HEIGHT_K = 0.84;                                                      /* hauteur du dessin = 0,84 × largeur */

const allowed = (type, spot) => (inWater(type) ? spot.zone === 'water' : spot.zone !== 'water');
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
   sur le bon terrain ; rien de libre → on desserre la marge, puis on renonce (null : il reste là) */
export function pickSpot({ type, from, spots, taken = [], rng = Math.random, lo = 40, far = 200, active = false } = {}) {
  const f = from || { x: 0, y: 0 };
  for (const pad of PADS) {
    const c = spots.filter(s => allowed(type, s)
      && Math.hypot(s.x - f.x, s.y - f.y) >= lo && Math.hypot(s.x - f.x, s.y - f.y) <= far && away(s, taken, pad, active));
    if (c.length) return c[Math.min(c.length - 1, Math.floor(rng() * c.length))];
  }
  return null;
}
/* positions de départ : chaque animal sur un emplacement à lui (nageurs dans l'étang) ; actif en premier. near = { axis: 'x' | 'y',
   base, per } : sur un grand plateau qui défile, le n-ième animal apparaît dans les (base + per × n) premières unités, pour que
   l'actif et ses amis soient là dès l'ouverture (sans place, n'importe où) */
export function placeAnimals(types, spots, rng = Math.random, near = null) {
  const taken = [];
  return types.map((type, i) => {
    const active = i === 0;
    let pick = null;
    const pools = near ? [spots.filter(s => s[near.axis] <= near.base + near.per * i), spots] : [spots];
    for (const pad of PADS) {
      for (const pool of pools) {
        const c = pool.filter(s => allowed(type, s) && away(s, taken, pad, active));
        if (c.length) { pick = c[Math.min(c.length - 1, Math.floor(rng() * c.length))]; break; }
      }
      if (pick) break;
    }
    if (!pick) pick = spots.find(s => allowed(type, s)) || spots[0] || { x: 0, y: 0, zone: 'grass' };
    taken.push({ x: pick.x, y: pick.y, active });
    return { type, x: pick.x, y: pick.y, zone: pick.zone, active };
  });
}
/* où les animaux se retrouvent devant un bâtiment : les emplacements libres les plus proches de `target`, sans se
   recouvrir ; un nageur ne vient pas (null) ; l'actif d'abord, donc le plus près */
export function gatherSpots(types, target, spots) {
  /* au-dessous du point visé : le corps des animaux ne cache pas l'enseigne */
  const near = spots.filter(s => s.zone !== 'water' && s.y >= target.y - 14).sort((a, b) => Math.hypot(a.x - target.x, a.y - target.y) - Math.hypot(b.x - target.x, b.y - target.y));
  const taken = [];
  return types.map((type, i) => {
    if (inWater(type)) return null;
    for (const pad of PADS) {
      const s = near.find(c => away(c, taken, pad, i === 0));
      if (s) { taken.push({ x: s.x, y: s.y, active: i === 0 }); return { x: s.x, y: s.y }; }
    }
    return null;
  });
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
export function bubbleFor({ type, active = false, count = 1, asleep = false } = {}) {
  const m = MOUNTS[type] || MOUNTS.pony;
  if (active) {
    if (count <= 1) return { text: frTypo('Adopte d’autres amis à la boutique ! 🛍️'), follow: false, hint: 'boutique' };
    return { text: frTypo(asleep ? 'Zzz… 💤' : 'Je te suis partout ! ⭐'), follow: false, hint: null };
  }
  return { text: frTypo(asleep ? 'Zzz… ' + m.em + ' 💤' : 'Salut ! Moi, c’est ' + m.label + ' ' + m.em), follow: true, hint: null };
}
