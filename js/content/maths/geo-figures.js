/* ============ FIGURES, SOLIDES ET PATRONS EN COORDONNÉES (v2.20) — pour ma.geo (geo.js) et son écran (js/games/cerfs.js) ============
   Module pur. Rien n'est dessiné « à l'œil » : l'écran trace ces points, et la réponse se recalcule à partir d'eux (tests/geo.test.mjs
   le refait d'une autre façon).
   Plan : un polygone = [[x, y], …] dans un cadre de 100 sur 100, y vers le bas ; un disque n'a pas de points (null).
   Espace : x vers la droite, y vers le fond, z vers le haut ; perspective cavalière (FUITE). */

const RAD = Math.PI / 180, r2 = v => Math.round(v * 100) / 100 || 0;
const jusqua = (tire, ok) => { for (;;) { const x = tire(); if (ok(x)) return x; } };

/* ================= MESURER UNE FIGURE ================= */
export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const cotes = pts => pts.map((p, i) => distance(p, pts[(i + 1) % pts.length]));
const angle = (p, s, q) => { const d = Math.abs(Math.atan2(p[1] - s[1], p[0] - s[0]) - Math.atan2(q[1] - s[1], q[0] - s[0])) / RAD; return d > 180 ? 360 - d : d; };
export const angles = pts => pts.map((s, i) => angle(pts.at(i - 1), s, pts[(i + 1) % pts.length]));
const convexe = pts => { const v = pts.map((s, i) => { const p = pts.at(i - 1), q = pts[(i + 1) % pts.length]; return (s[0] - p[0]) * (q[1] - s[1]) - (s[1] - p[1]) * (q[0] - s[0]); }); return v.every(x => x > 0) || v.every(x => x < 0); };
/* angle entre deux côtés, vus comme des droites : 0 = parallèles, 90 = perpendiculaires */
export const ecart = (a, b, c, d) => { const x = Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(d[1] - c[1], d[0] - c[0])) / RAD % 180; return Math.min(x, 180 - x); };
/* un angle d'une figure ne se confond jamais avec un angle droit, plat ou nul */
const NET = a => a >= 27 && a <= 153 && (a <= 72 || a >= 104);

/* ================= LES FIGURES ================= */
const triangle = (a, b) => { const k = Math.sin(b * RAD) / Math.sin((a + b) * RAD); return [[0, 0], [1, 0], [k * Math.cos(a * RAD), -k * Math.sin(a * RAD)]]; };
const polaire = (n, rayon = () => 1, jeu = () => 0) => Array.from({ length: n }, (_, i) => { const a = (360 * i / n + jeu() - 90) * RAD, k = rayon(); return [k * Math.cos(a), k * Math.sin(a)]; });
const irregulier = (n, a, b, jeu) => rng => jusqua(() => polaire(n, () => rng.float(a, b), () => rng.float(-jeu, jeu)), p => {
  const c = cotes(p);
  return convexe(p) && angles(p).every(NET) && Math.min(...c) > 0.45 * Math.max(...c);
});
/* forme → un tirage de ses points (taille et orientation : pose) ; les côtés inégaux ont un rapport de 1,3 au moins */
export const FORMES = {
  disque: () => null,
  carre: () => [[0, 0], [1, 0], [1, 1], [0, 1]],
  rectangle: rng => { const l = rng.float(1.5, 2.5); return [[0, 0], [l, 0], [l, 1], [0, 1]]; },
  losange: rng => { const a = rng.float(48, 64) / 2 * RAD; return [[Math.cos(a), 0], [0, Math.sin(a)], [-Math.cos(a), 0], [0, -Math.sin(a)]]; },
  parallelogramme: rng => { const a = rng.float(50, 64) * RAD, l = rng.float(1.5, 2); return [[0, 0], [l, 0], [l + Math.cos(a), Math.sin(a)], [Math.cos(a), Math.sin(a)]]; },
  cerfvolant: rng => { const h = rng.float(0.7, 0.76), b = rng.float(2.7, 3); return [[0, -h], [1, 0], [0, b], [-1, 0]]; },
  trapeze: rng => { const h = rng.float(0.85, 1.1), d = rng.float(0.4, 0.5); return [[0, 0], [2, 0], [2 - d, -h], [d, -h]]; },
  trapezeq: rng => { const h = rng.float(0.9, 1.1); return [[0, 0], [2.1, 0], [2.1 - rng.float(0.65, 0.8), -h], [rng.float(0.37, 0.43), -h]]; },
  trapezeRect: rng => { const h = rng.float(0.9, 1.1), b = rng.float(0.9, 1.1); return [[0, 0], [b + h * rng.float(0.75, 1.1), 0], [b, -h], [0, -h]]; },
  quadri: rng => jusqua(() => { const a = rng.chance(0.5) ? rng.float(50, 72) : rng.float(104, 125), b = rng.float(50, 72), s = rng.float(0.6, 1.3), t = rng.float(0.6, 1.3);
    return [[0, 0], [1, 0], [1 - s * Math.cos(b * RAD), -s * Math.sin(b * RAD)], [t * Math.cos(a * RAD), -t * Math.sin(a * RAD)]]; }, p => {
    const c = cotes(p).sort((x, y) => x - y);
    return convexe(p) && angles(p).every(NET) && c[0] > 0.35 && c[3] > 1.3 * c[0] && ecart(p[0], p[1], p[2], p[3]) > 15 && ecart(p[1], p[2], p[3], p[0]) > 15;
  }),
  trirect: rng => [[0, 0], [rng.float(1.35, 1.85), 0], [0, -1]],
  /* à côté d'un triangle isocèle : ses trois côtés franchement différents */
  trirecq: rng => [[0, 0], [rng.float(1.33, 1.5), 0], [0, -1]],
  triiso: rng => { const s = rng.chance(0.6) ? rng.float(36, 43) : rng.float(104, 122); return triangle((180 - s) / 2, (180 - s) / 2); },
  triequi: () => triangle(60, 60),
  triscal: rng => triangle(...jusqua(() => [rng.float(28, 110), rng.float(28, 110)], ([a, b]) => { const s = [a, b, 180 - a - b].map(x => Math.sin(x * RAD)).sort((x, y) => x - y); return [a, b, 180 - a - b].every(NET) && s[1] > 1.25 * s[0] && s[2] > 1.25 * s[1]; })),
  pentagone: rng => (rng.chance(0.4) ? polaire(5) : irregulier(5, 0.8, 1.15, 15)(rng)),
  hexagone: rng => (rng.chance(0.4) ? polaire(6) : irregulier(6, 0.8, 1.15, 13)(rng)),
  hexareg: () => polaire(6), pentareg: () => polaire(5), octogone: () => polaire(8),
  /* à compter seulement : une maison, un coude, une flèche */
  maison: rng => { const m = rng.float(0.7, 1); return [[0, 0], [1.2, 0], [1.2, -m], [0.6, -m - 0.42], [0, -m]]; },
  coude: rng => { const a = rng.float(0.5, 0.8), b = rng.float(0.5, 0.8); return [[0, 0], [1.6, 0], [1.6, b], [a, b], [a, 1.5], [0, 1.5]]; },
  fleche: () => [[0, 0.36], [1, 0.36], [1, 0], [1.8, 0.65], [1, 1.3], [1, 0.94], [0, 0.94]]
};
/* tournée de deg, puis à l'échelle du cadre (taille 1 : elle le remplit, marge m) */
export function pose(pts, deg = 0, taille = 1, m = 7) {
  if (!pts) return null;
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), q = pts.map(([x, y]) => [x * c - y * s, x * s + y * c]);
  const borne = k => [Math.min(...q.map(p => p[k])), Math.max(...q.map(p => p[k]))], [x0, x1] = borne(0), [y0, y1] = borne(1), e = taille * (100 - 2 * m) / Math.max(x1 - x0, y1 - y0);
  return q.map(([x, y]) => [r2(50 + (x - (x0 + x1) / 2) * e), r2(50 + (y - (y0 + y1) / 2) * e)]);
}

/* ================= SYMÉTRIE ================= */
/* image de p par rapport à la droite qui passe par c et fait l'angle deg avec l'horizontale */
export const reflet = ([x, y], [cx, cy], deg) => { const c = Math.cos(2 * deg * RAD), s = Math.sin(2 * deg * RAD), u = x - cx, v = y - cy; return [cx + u * c + v * s, cy + u * s - v * c]; };
export const enTraits = pts => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);
/* centre d'un dessin fait de traits : toute symétrie le garde */
export function centre(traits) {
  let L = 0, x = 0, y = 0;
  for (const [p, q] of traits) { const l = distance(p, q); L += l; x += l * (p[0] + q[0]) / 2; y += l * (p[1] + q[1]) / 2; }
  return [x / L, y / L];
}
export const symetrique = (traits, c, deg) => { const pres = (a, b) => distance(a, b) < 0.8; return traits.every(([p, q]) => { const a = reflet(p, c, deg), b = reflet(q, c, deg); return traits.some(([u, v]) => (pres(a, u) && pres(b, v)) || (pres(a, v) && pres(b, u))); }); };
/* les axes de symétrie (angles de 0 à 180°) : un axe est la bissectrice de deux bouts, vus du centre */
export function axes(traits) {
  const c = centre(traits), bouts = traits.flat().filter(p => distance(p, c) > 1).map(p => Math.atan2(p[1] - c[1], p[0] - c[0]) / RAD), out = [];
  for (const a of bouts) for (const b of bouts) for (const d of [(a + b) / 2, (a + b) / 2 + 90]) {
    const t = ((d % 180) + 180) % 180;
    if (!out.some(o => Math.abs(o - t) < 1 || Math.abs(o - t) > 179) && symetrique(traits, c, t)) out.push(t);
  }
  return out.sort((x, y) => x - y);
}
const L = (...p) => p.slice(1).map((q, i) => [p[i], q]);
/* des lettres majuscules, en traits */
export const LETTRES = {
  A: [...L([20, 94], [50, 6], [80, 94]), [[31, 62], [69, 62]]], E: [...L([76, 6], [26, 6], [26, 94], [76, 94]), [[26, 50], [68, 50]]], F: [...L([76, 6], [26, 6], [26, 94]), [[26, 48], [66, 48]]],
  H: [[[22, 6], [22, 94]], [[78, 6], [78, 94]], [[22, 50], [78, 50]]], I: [[[50, 6], [50, 94]], [[32, 6], [68, 6]], [[32, 94], [68, 94]]], K: [[[26, 6], [26, 94]], ...L([76, 6], [26, 50], [76, 94])],
  L: L([28, 6], [28, 94], [76, 94]), M: L([16, 94], [16, 6], [50, 62], [84, 6], [84, 94]), N: L([20, 94], [20, 6], [80, 94], [80, 6]), T: [[[16, 6], [84, 6]], [[50, 6], [50, 94]]],
  V: L([18, 6], [50, 94], [82, 6]), X: [[[20, 6], [80, 94]], [[80, 6], [20, 94]]], Y: [...L([18, 6], [50, 48], [82, 6]), [[50, 48], [50, 94]]], Z: L([20, 6], [80, 6], [20, 94], [80, 94])
};

/* ================= SOLIDES ================= */
/* sommets et faces (rangs des sommets, dans l'ordre du tour) d'un solide à faces planes ; dims : largeur, profondeur, hauteur */
export function volume(s, [a, b, c]) {
  if (s === 'cube' || s === 'pave') return { sommets: [0, c].flatMap(z => [0, b].flatMap(y => [0, a].map(x => [x, y, z]))), faces: [[0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5], [0, 1, 3, 2], [4, 5, 7, 6]] };
  if (s === 'pyramide') return { sommets: [[0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0], [a / 2, b / 2, c]], faces: [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]] };
  if (s === 'pyramide3') return { sommets: [[0, 0.45 * b, 0], [0.6 * a, 0, 0], [a, 0.9 * b, 0], [0.53 * a, 0.45 * b, c]], faces: [[0, 1, 2], [0, 1, 3], [1, 2, 3], [2, 0, 3]] };
  /* prisme droit à base triangulaire : couché, le triangle devant (tente) ou sur le côté (barre) ; ou debout */
  const base = s === 'tente' ? [[0, 0, 0], [a, 0, 0], [a / 2, 0, c]] : s === 'barre' ? [[0, 0, 0], [0, b, 0], [0, b / 2, c]] : [[0, 0.4 * b, 0], [0.62 * a, 0, 0], [a, b, 0]];
  const va = s === 'tente' ? [0, b, 0] : s === 'barre' ? [a, 0, 0] : [0, 0, c];
  return { sommets: [...base, ...base.map(p => p.map((v, i) => v + va[i]))], faces: [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]] };
}
const FUITE = [0.45, 0.32], OEIL = [FUITE[0], -1, FUITE[1]];
export const projette = ([x, y, z]) => [r2(x + FUITE[0] * y), r2(-z - FUITE[1] * y)];
const moins = (p, q) => p.map((v, i) => v - q[i]), scal = (p, q) => p.reduce((t, v, i) => t + v * q[i], 0);
const vect = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
/* ce que l'on voit d'un solide convexe : ses points sur la feuille, chaque face et chaque arête, vue ou cachée */
export function regarde({ sommets, faces }) {
  const milieu = sommets[0].map((_, k) => sommets.reduce((t, p) => t + p[k], 0) / sommets.length);
  const F = faces.map(f => { const [p, q, r] = f.map(i => sommets[i]), n = vect(moins(q, p), moins(r, p)); return { f, vue: scal(n, OEIL) * scal(n, moins(p, milieu)) > 0 }; });
  const A = new Map();
  for (const { f, vue } of F) f.forEach((i, k) => { const j = f[(k + 1) % f.length], c = Math.min(i, j) + '-' + Math.max(i, j); A.set(c, A.get(c) || vue); });
  const aretes = [...A].map(([c, vue]) => ({ bouts: c.split('-').map(Number), vue }));
  return { pts: sommets.map(projette), faces: F, aretes, vus: sommets.map((_, i) => aretes.some(x => x.vue && x.bouts.includes(i))) };
}
/* assemblage de cubes : h[y][x] = hauteur de la pile (y = 0 devant) ; ce qu'on voit : dessus, devant, côté droit */
export function cubes(h) {
  const plein = (x, y, z) => z >= 0 && (h[y] || [])[x] > z, out = [];
  h.forEach((r, y) => r.forEach((n, x) => { for (let z = 0; z < n; z++) out.push({ x, y, z, dessus: !plein(x, y, z + 1), devant: !plein(x, y - 1, z), cote: !plein(x + 1, y, z) }); }));
  return out;
}

/* ================= PATRONS ================= */
/* rectangles [x, y, l, h] posés bord à bord, pliés à angle droit autour de leurs bords communs → repères dans l'espace, ou null (pas d'un seul tenant) */
function plie(R) {
  const F = R.map(() => null), file = [0], va = (p, ...m) => m.reduce((q, [k, u]) => q.map((v, i) => v + k * u[i]), p), non = u => u.map(v => -v);
  F[0] = { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0] };
  for (const i of file) R.forEach(([x, y, l, h], j) => {
    if (F[j]) return;
    const [X, Y, W, H] = R[i], { o, u, v } = F[i], n = vect(u, v), cote = Math.min(y + h, Y + H) > Math.max(y, Y), haut = Math.min(x + l, X + W) > Math.max(x, X);
    if (cote && x === X + W) F[j] = { o: va(o, [W, u], [y - Y, v]), u: n, v };
    else if (cote && x + l === X) F[j] = { o: va(o, [l, n], [y - Y, v]), u: non(n), v };
    else if (haut && y === Y + H) F[j] = { o: va(o, [x - X, u], [H, v]), u, v: n };
    else if (haut && y + h === Y) F[j] = { o: va(o, [x - X, u], [h, n]), u, v: non(n) };
    if (F[j]) file.push(j);
  });
  return F.every(Boolean) ? F : null;
}
/* six faces toutes différentes, huit coins, trois faces à chaque coin : c'est une boîte fermée */
export function sePlie(R) {
  const F = R.length === 6 && plie(R);
  if (!F) return false;
  const faces = F.map(({ o, u, v }, i) => { const [, , l, h] = R[i]; return [[0, 0], [l, 0], [0, h], [l, h]].map(([a, b]) => o.map((c, k) => c + a * u[k] + b * v[k]).join()).sort(); }), n = {};
  for (const c of faces.flat()) n[c] = (n[c] || 0) + 1;
  return new Set(faces.map(f => f.join('|'))).size === 6 && Object.keys(n).length === 8 && Object.values(n).every(x => x === 3);
}
/* « 0100/1111/0100 » → les carrés pleins, rangée par rangée */
export const carres = plan => plan.split('/').flatMap((r, y) => [...r].flatMap((c, x) => (c === '1' ? [[x, y]] : [])));
export const unite = c => c.map(([x, y]) => [x, y, 1, 1]);
/* les 11 patrons du cube, et des assemblages de 6 carrés qui n'en sont pas (deux faces se recouvrent), les plus trompeurs d'abord */
export const PATRONS = Object.freeze({
  cube: '0100/1111/0100 1000/1111/1000 1000/1111/0100 1000/1111/0010 1000/1111/0001 0100/1111/0010 1000/1110/0011 1100/0111/0100 1100/0111/0010 1100/0110/0011 11100/00111'.split(' '),
  faux: '1111/0110 1111/1001 1111/1010 1111/1100 1111/0100/0100 1111/1000/1000 11111/00100 11111/01000 11111/10000 11000/01111 1110/0011/0010 1100/0100/0111 1000/1100/0111 1110/0111 110/111/010 101/111/010 101/111/100 110/110/011 111/110/100 110/111/100 111/100/110'.split(' ')
});
/* le même patron, pour un pavé : chaque carré prend la taille de sa face ; null si deux faces se recouvrent sur la feuille */
export function patronPave(c, dims) {
  const R = unite(c), F = plie(R), T = F.map(f => [f.u, f.v].map(u => dims[u.findIndex(Boolean)])), P = [[0, 0, ...T[0]]], file = [0];
  for (const i of file) R.forEach(([x, y], j) => {
    if (P[j]) return;
    const [dx, dy] = [x - R[i][0], y - R[i][1]], [X, Y, W, H] = P[i], [l, h] = T[j];
    if (Math.abs(dx) + Math.abs(dy) === 1) { P[j] = [dx ? (dx > 0 ? X + W : X - l) : X, dy ? (dy > 0 ? Y + H : Y - h) : Y, l, h]; file.push(j); }
  });
  return libre(P) && sePlie(P) ? P : null;
}
export const libre = P => P.every(([x, y, l, h], i) => P.every(([X, Y, W, H], j) => i === j || Math.min(x + l, X + W) <= Math.max(x, X) || Math.min(y + h, Y + H) <= Math.max(y, Y)));

/* ================= LES MOTS ================= */
/* ce qui définit chaque figure et chaque solide, avec les confusions des enfants ; rien n'est tiré ici : c'est geo.js qui pose les questions */
/* classe → un, tous ; oui : les formes qui en sont ; non : celles qui n'en sont pas, la confusion la plus fréquente d'abord */
export const CLASSES = {
  disque: { un: 'le disque', tous: 'les disques', oui: ['disque'], non: ['hexareg', 'carre', 'triscal', 'rectangle'], indice: 'Le disque est rond : il n’a ni côté ni sommet.', car: 'il est rond, sans côté ni sommet', ils: 'ils sont ronds, sans côté' },
  carre: { un: 'le carré', tous: 'les carrés', oui: ['carre'], non: ['rectangle', 'triequi', 'disque', 'triscal'], indice: 'Un carré a 4 côtés de la même longueur, même quand il est penché.', car: 'ses 4 côtés ont la même longueur, et ses 4 coins sont bien droits', ils: 'leurs 4 côtés ont la même longueur, et leurs 4 coins sont bien droits' },
  rectangle: { un: 'le rectangle', tous: 'les rectangles', oui: ['rectangle'], non: ['trapeze', 'triscal', 'disque', 'pentareg'], indice: 'Un rectangle a 4 côtés et 4 coins bien droits, comme une feuille de cahier.', car: 'il a 4 coins bien droits, comme une feuille de cahier', ils: 'leurs 4 coins sont bien droits, comme ceux d’une feuille de cahier' },
  triangle: { un: 'le triangle', tous: 'les triangles', oui: ['triscal', 'trirect', 'triiso', 'triequi'], non: ['carre', 'rectangle', 'disque', 'losange', 'pentareg'], indice: 'Un triangle a 3 côtés, même quand il est penché ou très pointu.', car: 'il a 3 côtés', ils: 'ils ont 3 côtés' },
  /* mêmes figures, à côté de celles qui leur ressemblent : ce sont les angles droits qui tranchent (CE1) */
  carreD: { un: 'le carré', oui: ['carre'], non: ['losange', 'rectangle', 'cerfvolant', 'trirect'], indice: 'Un carré a 4 côtés égaux, et aussi 4 angles droits.', car: '4 côtés égaux et 4 angles droits' },
  rectangleD: { un: 'le rectangle', oui: ['rectangle'], non: ['parallelogramme', 'trapezeRect', 'trirect', 'losange'], indice: 'Un rectangle a 4 angles droits, comme une feuille.', car: 'ses 4 angles sont droits' },
  trirect: { un: 'le triangle rectangle', tous: 'les triangles rectangles', oui: ['trirect'], non: ['triiso', 'rectangle', 'triscal', 'triequi'], indice: 'Un triangle rectangle a un angle droit, comme le coin d’une feuille.', car: 'un de ses angles est droit', ils: 'un de leurs angles est droit' },
  losange: { un: 'le losange', tous: 'les losanges', oui: ['losange'], non: ['parallelogramme', 'cerfvolant', 'rectangle', 'trapeze'], indice: 'Un losange a 4 côtés de la même longueur.', car: 'ses 4 côtés sont égaux', ils: 'leurs 4 côtés sont égaux' },
  quadrilatere: { un: 'le quadrilatère', tous: 'les quadrilatères', oui: ['quadri', 'trapezeq', 'cerfvolant', 'parallelogramme'], non: ['pentagone', 'triscal', 'hexagone', 'trirect'], indice: '« Quadri » veut dire quatre : compte les côtés.', car: 'il a 4 côtés', ils: 'ils ont 4 côtés' },
  pentagone: { un: 'le pentagone', tous: 'les pentagones', oui: ['pentagone'], non: ['hexagone', 'quadri', 'triscal', 'octogone'], indice: '« Penta » veut dire cinq : compte les côtés.', car: 'il a 5 côtés', ils: 'ils ont 5 côtés' },
  hexagone: { un: 'l’hexagone', tous: 'les hexagones', oui: ['hexagone'], non: ['pentagone', 'octogone', 'quadri', 'triscal'], indice: '« Hexa » veut dire six : compte les côtés.', car: 'il a 6 côtés', ils: 'ils ont 6 côtés' },
  triiso: { un: 'le triangle isocèle', tous: 'les triangles isocèles', oui: ['triiso'], non: ['trirecq', 'triscal', 'triscal'], indice: 'Un triangle isocèle a 2 côtés de la même longueur.', car: '2 de ses côtés sont égaux', ils: 'ils ont 2 côtés égaux' },
  triequi: { un: 'le triangle équilatéral', oui: ['triequi'], non: ['triiso', 'trirecq', 'triscal'], indice: 'Un triangle équilatéral a 3 côtés de la même longueur.', car: 'ses 3 côtés sont égaux' },
  trapeze: { un: 'le trapèze', tous: 'les trapèzes', oui: ['trapeze', 'trapezeq', 'trapezeRect'], non: ['quadri', 'cerfvolant', 'triscal', 'pentagone'], indice: 'Un trapèze a 4 côtés, dont 2 sont parallèles.', car: '2 de ses 4 côtés sont parallèles', ils: '2 de leurs 4 côtés sont parallèles' },
  trapezeR: { un: 'le trapèze rectangle', oui: ['trapezeRect'], non: ['trapeze', 'trirect', 'trapezeq', 'quadri'], indice: 'Cherche 2 côtés parallèles, et des angles droits.', car: '2 côtés parallèles et 2 angles droits' },
  /* un carré compte aussi : l'explication commence par là */
  rectangleI: { un: 'le rectangle', tous: 'les rectangles', oui: ['carre', 'rectangle'], non: ['parallelogramme', 'losange', 'trapezeRect', 'quadri'], indice: 'Un rectangle a 4 angles droits. Vérifie chaque figure.', aussi: 'Un carré est aussi un rectangle : il a 4 angles droits.' },
  losangeI: { un: 'le losange', tous: 'les losanges', oui: ['carre', 'losange'], non: ['rectangle', 'parallelogramme', 'cerfvolant', 'trapeze'], indice: 'Un losange a 4 côtés égaux. Vérifie chaque figure.', aussi: 'Un carré est aussi un losange : ses 4 côtés sont égaux.' }
};
export const NOMS = { carre: 'un carré', rectangle: 'un rectangle', losange: 'un losange', trirect: 'un triangle rectangle', triiso: 'un triangle isocèle', triequi: 'un triangle', triscal: 'un triangle' };
/* une autre phrase, pas « : c’est… » : 4 angles droits ne suffisent pas à faire un carré */
const nomme = f => (NOMS[f] ? `. C’est ${NOMS[f]}` : '');
/* par ce qu'elle a : la question, les formes qui l'ont, celles qui ne l'ont pas, l'indice, pourquoi */
export const TRAITS = {
  droits4: ['la figure qui a 4 angles droits', ['carre', 'rectangle'], ['losange', 'parallelogramme', 'trapezeRect', 'trirect', 'hexareg'], 'Un angle droit, c’est comme le coin d’une feuille.', f => 'Elle a 4 angles droits' + nomme(f)],
  droit1: ['la figure qui a un seul angle droit', ['trirect'], ['rectangle', 'triequi', 'trapezeRect', 'losange', 'carre'], 'Un angle droit, c’est comme le coin d’une feuille.', f => 'Elle a un seul angle droit' + nomme(f)],
  droits0: ['la figure qui n’a aucun angle droit', ['losange', 'parallelogramme', 'triequi', 'triscal'], ['carre', 'rectangle', 'trirect', 'trapezeRect'], 'Écarte les figures qui ont un coin comme celui d’une feuille.', () => 'Elle n’a aucun angle droit : les autres en ont'],
  egaux4: ['la figure qui a 4 côtés égaux', ['losange', 'carre'], ['parallelogramme', 'rectangle', 'cerfvolant', 'trapeze'], 'Compare les 4 côtés : ils ont tous la même longueur.', f => 'Ses 4 côtés sont égaux' + nomme(f)],
  egaux2: ['le triangle qui a exactement 2 côtés égaux', ['triiso'], ['triequi', 'trirecq', 'triscal'], 'Compare les 3 côtés : 2 sont égaux, le dernier est différent.', () => 'Il a exactement 2 côtés égaux : c’est un triangle isocèle'],
  para1: ['la figure qui n’a que 2 côtés parallèles', ['trapeze', 'trapezeq', 'trapezeRect'], ['parallelogramme', 'quadri', 'rectangle', 'cerfvolant'], 'Des côtés parallèles gardent toujours le même écart.', () => 'Elle a 4 côtés, et 2 seulement sont parallèles : c’est un trapèze'],
  droits2: ['la figure qui a exactement 2 angles droits', ['trapezeRect'], ['rectangle', 'trirect', 'trapeze', 'parallelogramme'], 'Cherche les angles droits, et compte-les.', () => 'Elle a exactement 2 angles droits, et 2 de ses 4 côtés sont parallèles : c’est un trapèze rectangle']
};
/* [bonne réponse, autres choix, portrait, traits (pour le test), explication (pourquoi pas le voisin), dessin montré à la fin] ; un autre choix ne convient JAMAIS au
   portrait ; les pièges : la figure pour le solide (« carré » pour le cube), une seule des deux conditions lue, le voisin d'un côté */
export const PORTRAITS = {
  cotes: [['triangle', ['carré', 'rectangle', 'disque'], 'J’ai 3 côtés et 3 sommets.', { cotes: 3 }, 'C’est le triangle : 3 côtés. Le carré et le rectangle en ont 4, et le disque n’en a pas.', 'triscal'],
    ['disque', ['carré', 'triangle', 'rectangle'], 'Je suis rond. Je n’ai ni côté ni sommet.', { cotes: 0 }, 'C’est le disque : il est tout rond. Les trois autres ont des côtés et des sommets.', 'disque'],
    ['rectangle', ['carré', 'triangle', 'disque'], 'J’ai 4 côtés : 2 grands et 2 petits.', { cotes: 4, deux: 1 }, 'C’est le rectangle. Le carré a aussi 4 côtés, mais ils ont tous la même longueur.', 'rectangle'],
    ['carré', ['cube', 'triangle', 'disque'], 'J’ai 4 côtés, tous de la même longueur.', { cotes: 4, egaux: 4 }, 'C’est le carré. Le cube n’est pas plat : ce sont ses faces qui sont des carrés.', 'carre']],
  faces: [['cube', ['carré', 'boule', 'cylindre'], 'J’ai 6 faces, toutes carrées.', { F: 6, carrees: 6 }, 'C’est le cube. Un carré est tout plat : il en faut 6 pour faire un cube.', 'cube'],
    ['pavé', ['cube', 'rectangle', 'cylindre'], 'J’ai 6 faces, mais elles ne sont pas toutes carrées.', { F: 6, pasCarrees: 1 }, 'C’est le pavé. Le cube a aussi 6 faces, mais elles sont toutes carrées.', 'pave'],
    ['boule', ['cylindre', 'cône', 'cube'], 'Je roule dans tous les sens.', { rond: 1 }, 'C’est la boule : elle est ronde de partout. Le cylindre et le cône ne roulent que couchés.', 'boule'],
    ['cylindre', ['boule', 'cône', 'cube'], 'J’ai un disque en haut et un disque en bas.', { disques: 2 }, 'C’est le cylindre : il a 2 disques pareils. Le cône n’en a qu’un, et la boule n’en a pas.', 'cylindre'],
    ['cône', ['cylindre', 'boule', 'cube'], 'J’ai une pointe et un seul disque.', { disques: 1 }, 'C’est le cône. Le cylindre a 2 disques, et il n’a pas de pointe.', 'cone']],
  pyramide: [['pyramide', ['cône', 'cube', 'cylindre'], 'J’ai une pointe, et un carré en dessous.', { pointe: 1, carrees: 1 }, 'C’est la pyramide. Le cône a aussi une pointe, mais en dessous, c’est un disque.', 'pyramide'],
    ['cône', ['pyramide', 'cylindre', 'boule'], 'J’ai une pointe, et un disque en dessous.', { pointe: 1, disques: 1 }, 'C’est le cône. La pyramide a aussi une pointe, mais sa base n’est pas un disque.', 'cone'],
    ['cylindre', ['cône', 'pyramide', 'pavé'], 'Je roule, et je tiens debout sur un disque. Je n’ai pas de pointe.', { disques: 2 }, 'C’est le cylindre. Le cône aussi roule et tient debout sur un disque, mais il a une pointe.', 'cylindre']],
  trirect: [['triangle rectangle', ['rectangle', 'carré', 'disque'], 'J’ai 3 côtés et un angle droit.', { cotes: 3, droits: 1 }, 'C’est le triangle rectangle. Le rectangle a aussi des angles droits, mais il a 4 côtés.', 'trirect'],
    ['rectangle', ['carré', 'triangle rectangle', 'disque'], 'J’ai 4 angles droits, mais mes 4 côtés ne sont pas tous égaux.', { cotes: 4, droits: 4, pasEgaux: 1 }, 'C’est le rectangle : avec 4 côtés égaux, ce serait un carré.', 'rectangle'],
    ['carré', ['triangle rectangle', 'cube', 'triangle'], 'J’ai 4 angles droits et 4 côtés égaux.', { cotes: 4, droits: 4, egaux: 4 }, 'C’est le carré. Le triangle rectangle n’a qu’un angle droit, et le cube n’est pas plat.', 'carre']],
  aretes: [['cube', ['pyramide', 'cylindre', 'carré'], 'J’ai 8 sommets, et mes 12 arêtes sont égales.', { S: 8, A: 12, memes: 1 }, 'C’est le cube. Le carré a aussi des côtés égaux, mais il n’a que 4 sommets.', 'cube'],
    ['pyramide', ['cube', 'pavé', 'cône'], 'J’ai 5 faces et 5 sommets.', { F: 5, S: 5 }, 'C’est la pyramide : 4 triangles et une base carrée. Le cube et le pavé ont 6 faces.', 'pyramide'],
    ['pavé', ['cube', 'pyramide', 'cylindre'], 'J’ai 12 arêtes, mais elles ne sont pas toutes égales.', { A: 12, S: 8, pasMemes: 1 }, 'C’est le pavé. Le cube a aussi 12 arêtes, mais elles sont toutes égales.', 'pave']],
  losange: [['losange', ['carré', 'rectangle', 'triangle rectangle'], 'J’ai 4 côtés égaux, mais aucun angle droit.', { cotes: 4, egaux: 4, droits: 0 }, 'C’est le losange : avec 4 angles droits, ce serait un carré.', 'losange']],
  polygones: [['pentagone', ['hexagone', 'quadrilatère', 'triangle'], 'J’ai 5 côtés et 5 sommets.', { cotes: 5 }, 'C’est le pentagone : « penta » veut dire cinq. L’hexagone a 6 côtés.', 'pentareg'],
    ['hexagone', ['pentagone', 'quadrilatère', 'losange'], 'J’ai 6 côtés et 6 sommets.', { cotes: 6 }, 'C’est l’hexagone : « hexa » veut dire six. Le pentagone a 5 côtés.', 'hexareg'],
    ['quadrilatère', ['triangle', 'pentagone', 'hexagone'], 'J’ai 4 côtés et 4 sommets.', { cotes: 4 }, 'C’est le quadrilatère : « quadri » veut dire quatre. Le triangle a 3 côtés.', 'quadri']],
  perspective: [['pyramide', ['pavé', 'cube', 'cylindre'], 'Mes faces sont des triangles, sauf ma base, qui est un carré.', { F: 5, triangles: 4, carrees: 1 }, 'C’est la pyramide. Le cube a aussi une base carrée, mais toutes ses faces sont des carrés.', 'pyramide'],
    ['pyramide', ['cube', 'pavé', 'cône'], 'J’ai 4 faces : ce sont toutes des triangles.', { F: 4, triangles: 4 }, 'C’est une pyramide : même sa base est un triangle. Le cube et le pavé ont 6 faces.', 'pyramide3']],
  triangles: [['triangle équilatéral', ['triangle rectangle', 'losange', 'carré'], 'J’ai 3 côtés, tous égaux.', { cotes: 3, egaux: 3 }, 'C’est le triangle équilatéral. Le losange et le carré ont aussi des côtés égaux, mais ils en ont 4.', 'triequi'],
    ['triangle isocèle', ['triangle équilatéral', 'losange', 'rectangle'], 'J’ai 3 côtés, dont 2 seulement sont égaux.', { cotes: 3, egaux: 2 }, 'C’est le triangle isocèle. Le triangle équilatéral a aussi 3 côtés, mais ils sont tous égaux.', 'triiso']],
  prisme: [['prisme droit', ['pyramide', 'pavé', 'cylindre'], 'J’ai 5 faces : 2 triangles et 3 rectangles.', { F: 5, triangles: 2, rectangles: 3 }, 'C’est un prisme droit : ses 2 bases sont des triangles. La pyramide n’a qu’une base.', 'tente'],
    ['prisme droit', ['pyramide', 'cube', 'cône'], 'J’ai 2 bases en forme de triangle, et 6 sommets.', { S: 6, triangles: 2 }, 'C’est un prisme droit. La pyramide n’a qu’une base, et les bases du cube sont des carrés.', 'debout']],
  trapeze: [['trapèze', ['rectangle', 'losange', 'carré'], 'J’ai 4 côtés, dont 2 seulement sont parallèles.', { cotes: 4, paires: 1 }, 'C’est le trapèze. Dans les trois autres figures, les côtés sont parallèles deux à deux.', 'trapeze'],
    ['trapèze rectangle', ['rectangle', 'losange', 'triangle rectangle'], 'J’ai 4 côtés, et exactement 2 angles droits.', { cotes: 4, droits: 2, paires: 1 }, 'C’est le trapèze rectangle. Le rectangle a 4 angles droits, et le triangle rectangle un seul.', 'trapezeRect']]
};
/* ce qui est toujours vrai, et la même phrase à l'envers */
export const VRAI = ['Un carré est toujours un rectangle.', 'Un carré est toujours un losange.', 'Un cube est toujours un pavé.'];
export const FAUX = ['Un rectangle est toujours un carré.', 'Un losange est toujours un carré.', 'Un pavé est toujours un cube.', 'Un rectangle est toujours un losange.', 'Un losange est toujours un rectangle.'];
export const POURQUOI = ['Oui : un carré a 4 angles droits, comme tous les rectangles.', 'Oui : un carré a 4 côtés égaux, comme tous les losanges.', 'Oui : un cube a 6 faces, et un carré est aussi un rectangle.'];
/* objet → [solide, son nom] */
export const OBJETS = { de: ['cube', 'le dé'], cadeau: ['cube', 'le cadeau'], balle: ['boule', 'la balle'], orange: ['boule', 'l’orange'], conserve: ['cylindre', 'la boîte de conserve'], tambour: ['cylindre', 'le tambour'],
  chaussures: ['pave', 'la boîte à chaussures'], livre: ['pave', 'le livre'], chapeau: ['cone', 'le chapeau de fête'], cornet: ['cone', 'le cornet'], egypte: ['pyramide', 'la pyramide d’Égypte'], tente: ['prisme', 'la tente'], chocolat: ['prisme', 'la boîte de chocolat'] };
/* un cube est un pavé, un pavé est un prisme droit : jamais côte à côte quand on demande le plus large des deux */
export const SOLIDES = {
  cube: { un: 'le cube', forme: 'de cube', non: ['pave', 'pyramide', 'cylindre', 'boule'], indice: 'Un cube a 6 faces carrées, toutes pareilles.', car: '6 faces carrées, toutes pareilles' },
  boule: { un: 'la boule', forme: 'de boule', non: ['cylindre', 'cone', 'cube', 'pave'], indice: 'Une boule est ronde de partout.', car: 'elle est ronde de partout' },
  cylindre: { un: 'le cylindre', forme: 'de cylindre', non: ['cone', 'boule', 'pave', 'cube'], indice: 'Un cylindre a 2 disques pareils, un à chaque bout.', car: '2 disques pareils, un à chaque bout' },
  pave: { un: 'le pavé', forme: 'de pavé', non: ['cylindre', 'pyramide', 'cone', 'boule'], indice: 'Un pavé a 6 faces, comme une brique.', car: '6 faces, comme une brique' },
  cone: { un: 'le cône', forme: 'de cône', non: ['cylindre', 'pyramide', 'boule', 'cube'], indice: 'Un cône a une pointe et un seul disque.', car: 'une pointe et un seul disque' },
  pyramide: { un: 'la pyramide', forme: 'de pyramide', non: ['cone', 'cube', 'pave', 'cylindre'], indice: 'Une pyramide a des triangles qui montent jusqu’à une pointe.', car: 'des triangles montent jusqu’à la pointe' },
  prisme: { un: 'le prisme droit', forme: 'de prisme droit', non: ['pyramide', 'cylindre', 'cone', 'boule'], indice: 'Un prisme droit a 2 bases pareilles, reliées par des rectangles.', car: '2 bases pareilles, reliées par des rectangles' }
};
