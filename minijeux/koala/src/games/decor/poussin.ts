// Labyrinthe Basse-Cour : une cour de ferme vue d'en haut, murets de pierre, bottes de paille et Maman Poule au poulailler.
import type { PoussinState } from '../engines/waterMazeGames';
import { vertical } from '../more/panda';
import { blinks, cheeks, cloud, dizzy, drawBete, drift, eyes, facing, foliage, halo, hash, INK, limb, mouth, oval, shade, shape, stamp, star, TAU, tube, twitch, type Ctx, type Look, type Mood } from './betes';
import { backdrop } from './pinceaux';

const TILE = 54;
const cx = (x: number) => 90 + x * TILE;
const cy = (y: number) => 116 + y * TILE;

interface Season {
  sky: string[]; field: string; floor: string[]; speck: string; hedge: string[]; stone: string; roof: string; coop: string; air?: string;
  lamp?: boolean; snow?: boolean; night?: boolean;
}
const SEASONS: Season[] = [
  { sky: ['#9bd3f3', '#dff3f2'], field: '#93cd70', floor: ['#c4e6a2', '#b7dc93'], speck: '#8fc06d', hedge: ['#6fbb62', '#4f9c54', '#a2dc86'], stone: '#c3c0cf', roof: '#a85560', coop: '#4aa39c' },
  { sky: ['#8fcdf4', '#fdeed6'], field: '#a3cf72', floor: ['#f3ddc6', '#ead0b5'], speck: '#d3b08c', hedge: ['#7dbd5e', '#5a9c4e', '#b1df84'], stone: '#b9bccd', roof: '#8d5f86', coop: '#5a9bc4' },
  { sky: ['#a9c3e8', '#ffe2bd'], field: '#d8b965', floor: ['#e6dba0', '#dacd8e'], speck: '#bda961', hedge: ['#ec9a4c', '#cf733b', '#fbc173'], stone: '#c4b8b6', roof: '#7f5a6e', coop: '#5f9f8a', air: '#ee8f4b' },
  { sky: ['#6f70bd', '#f9bfa9'], field: '#a98bab', floor: ['#e8c5bd', '#dcb5b0'], speck: '#b98f94', hedge: ['#a96f9c', '#865583', '#cf98bd'], stone: '#aba2c4', roof: '#6d4a78', coop: '#5d7fb8', lamp: true },
  { sky: ['#8ea9da', '#eef4fd'], field: '#dfe9f6', floor: ['#edf3fb', '#dfe8f5'], speck: '#bccbe2', hedge: ['#dbe6f4', '#a9bfdc', '#ffffff'], stone: '#a9b1cb', roof: '#a8576a', coop: '#5a93b8', lamp: true, snow: true, air: '#ffffff' },
  { sky: ['#1e2559', '#5f62ad'], field: '#4a6796', floor: ['#7f98c6', '#738cbb'], speck: '#5c74a6', hedge: ['#4f7f8c', '#3a6276', '#76a6a4'], stone: '#8389b4', roof: '#54406f', coop: '#3f6d93', lamp: true, night: true, air: '#fff3ae' },
];
const seasonOf = (level: number) => SEASONS[Math.min(6, Math.max(1, level)) - 1];

function barnWindow(ctx: Ctx, x: number, y: number, on?: boolean) {
  if (on) halo(ctx, x + 13, y + 11, 34, 'rgba(255,214,120,0.6)', 'rgba(255,214,120,0)');
  ctx.fillStyle = on ? '#ffe08e' : '#7fa9c9';
  ctx.strokeStyle = '#fff6ea';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.roundRect(x, y, 26, 22, 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 13, y); ctx.lineTo(x + 13, y + 22); ctx.moveTo(x, y + 11); ctx.lineTo(x + 26, y + 11); ctx.lineWidth = 2.2; ctx.stroke();
}

function tiles(ctx: Ctx, d: string, y0: number, y1: number, c: string, snow?: boolean) {
  shape(ctx, d, c);
  ctx.save();
  ctx.clip(new Path2D(d));
  ctx.strokeStyle = shade(c, 0.76);
  ctx.lineWidth = 1.7;
  for (let y = y0 + 10, r = 0; y < y1; y += 10, r++) {
    ctx.beginPath();
    for (let x = (r % 2) * 8; x < 720; x += 16) { ctx.moveTo(x, y - 6); ctx.quadraticCurveTo(x + 1, y, x + 8, y); ctx.quadraticCurveTo(x + 15, y, x + 16, y - 6); }
    ctx.stroke();
  }
  if (snow) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, y0 + 13); for (let x = 0; x < 720; x += 34) ctx.quadraticCurveTo(x + 17, y0 + 30 - (x % 5) * 2, x + 34, y0 + 14); ctx.lineTo(720, y0 - 9); ctx.lineTo(0, y0 - 9); ctx.fill(); }
  else { ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(0, y0, 720, 5); }
  ctx.restore();
  shape(ctx, d, null, 2.6);
}

function paintYard(ctx: Ctx, s: PoussinState, level: number) {
  const h = seasonOf(level);
  ctx.fillStyle = vertical(ctx, 0, 90, h.sky);
  ctx.fillRect(0, 0, 720, 120);
  if (h.night) for (let i = 0; i < 26; i++) oval(ctx, (i + hash(i)) * 28, 4 + hash(i + 40) * 46, 1.1, 1.1, 'rgba(255,252,235,0.8)');
  if (h.night) { halo(ctx, 392, 24, 70, 'rgba(255,246,210,0.5)', 'rgba(255,246,210,0)'); oval(ctx, 392, 22, 14, 14, '#fff6d2'); }
  // champs au loin
  shape(ctx, 'M-10,120V66C90,44 210,50 330,66C450,46 600,44 730,62V120Z', shade(h.field, h.night ? 0.8 : 1.08));
  shape(ctx, 'M330,66C380,57 430,52 480,50L520,120H300ZM560,47C600,46 660,52 730,62V84Z', shade(h.field, 0.93));
  ctx.fillStyle = vertical(ctx, 70, 640, [h.field, shade(h.field, 0.88)]);
  ctx.fillRect(0, 84, 720, 556);
  for (let i = 0; i < 90; i++) {
    const x = hash(i) * 720;
    const y = i % 2 ? 612 + hash(i + 50) * 14 : 96 + hash(i + 50) * 480;
    ctx.save(); ctx.translate(x, y); shape(ctx, 'M-4,0Q-4,-5 -6,-7M0,0V-9M4,0Q4,-5 6,-7', null, 2, shade(h.field, 0.8)); ctx.restore();
  }

  // sol de la cour : cases à peine marquées, pour compter ses pas
  ctx.fillStyle = h.floor[0];
  ctx.fillRect(110, 136, 500, 392);
  for (let y = 1; y < 8; y++) for (let x = 1; x < 10; x++) {
    if ((x + y) % 2) { ctx.fillStyle = h.floor[1]; ctx.beginPath(); ctx.roundRect(cx(x) - 26, cy(y) - 26, 52, 52, 9); ctx.fill(); }
    const n = x * 13 + y * 7;
    for (let i = 0; i < 3; i++) {
      const px = cx(x) - 20 + hash(n + i) * 40;
      const py = cy(y) - 18 + hash(n + i + 60) * 38;
      if (hash(n + i + 5) > 0.62) shape(ctx, `M${px.toFixed(0)},${py.toFixed(0)}l-2,-5m2,5l1,-7m-1,7l5,-4`, null, 1.7, h.speck);
      else if (h.snow) oval(ctx, px, py, 3.4, 1.4, '#ffffff');
      else shape(ctx, `M${px.toFixed(0)},${py.toFixed(0)}l${(hash(n + i) * 8 - 4).toFixed(0)},${(2 + hash(i + n) * 3).toFixed(0)}`, null, 1.8, i ? h.speck : '#e3b95c');
    }
  }
  // l'ombre des bâtiments et des haies sur la cour
  ctx.fillStyle = vertical(ctx, 140, 158, ['rgba(60,40,70,0.32)', 'rgba(60,40,70,0)']);
  ctx.fillRect(112, 140, 496, 18);

  // le nid du départ
  const nest = (x: number, y: number, k: number) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    oval(ctx, 0, 3, 25, 11, 'rgba(60,40,60,0.2)');
    oval(ctx, 0, 0, 24, 11, '#dba64a', 2.2);
    oval(ctx, 0, -1.6, 16, 6, '#b57f38');
    for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU; const q = 0.82 + hash(i) * 0.3; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.3) * 20 * q, Math.sin(a - 0.3) * 9 * q); ctx.lineTo(Math.cos(a + 0.24) * 25 * q, Math.sin(a + 0.24) * 11.5 * q); ctx.strokeStyle = i % 2 ? '#f6cf77' : '#c98f3c'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(); }
    ctx.restore();
  };
  nest(cx(1), cy(7) + 12, 0.94);

  // haies tout autour, fermées par les bâtiments
  const hedge: number[][] = [];
  const add = (x: number, y: number) => { for (const [dx, dy] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) hedge.push([cx(x) + dx, cy(y) + dy, 17]); };
  oval(ctx, 414, 100, 60, 14, 'rgba(60,40,70,0.18)');
  shape(ctx, 'M410,104C412,90 408,80 404,70M412,84C418,76 424,72 430,68', null, 13, shade('#8a5f45', h.night ? 0.6 : 0.8));
  foliage(ctx, [[392, 52, 24], [418, 38, 26], [444, 54, 23], [416, 62, 22]], h.hedge, 11);
  if (!h.snow) for (const [x, y] of [[388, 48], [408, 34], [430, 50], [446, 60], [414, 62]]) { oval(ctx, x, y, 5, 5, '#ee5b52', 1.6); oval(ctx, x - 1.4, y - 1.6, 1.4, 1, '#ffd9cf'); }
  for (let y = 1; y < 9; y++) { add(0, y); add(10, y); }
  for (let x = 1; x < 10; x++) add(x, 8);
  for (let x = 5; x < 8; x++) add(x, 0);
  ctx.fillStyle = 'rgba(60,40,70,0.2)';
  ctx.fillRect(66, 566, 588, 18);
  foliage(ctx, hedge, h.hedge, 40);
  for (let i = 0; i < 30; i++) {
    const [x, y] = hedge[Math.floor(hash(i + 90) * hedge.length)];
    if (h.snow) { if (i % 2) oval(ctx, x, y, 3.4, 3.4, '#e5484d', 1.2); continue; }
    const c = i % 3 ? (level === 3 ? '#fff0c9' : '#ffffff') : '#ffc0d6';
    for (let n = 0; n < 5; n++) oval(ctx, x + Math.cos(n * 1.257) * 3.2, y + Math.sin(n * 1.257) * 3.2, 2.3, 2.3, h.night ? shade(c, 0.86) : c);
    oval(ctx, x, y, 1.9, 1.9, '#ffc83d');
  }

  // grange rouge
  const red = h.night ? '#8a4260' : '#cd5f55';
  oval(ctx, 195, 143, 142, 8, 'rgba(60,40,70,0.24)');
  ctx.fillStyle = red;
  ctx.fillRect(59, 82, 272, 60);
  ctx.strokeStyle = shade(red, 0.8);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = 71; x < 330; x += 13) { ctx.moveTo(x, 88); ctx.lineTo(x, 142); }
  ctx.stroke();
  ctx.fillStyle = 'rgba(50,20,50,0.24)';
  ctx.fillRect(59, 86, 272, 9);
  shape(ctx, 'M59,82H331V142H59Z', null, 2.6);
  for (const x of [84, 122, 242, 280]) barnWindow(ctx, x, 102, h.lamp && x !== 122);
  shape(ctx, 'M166,142V96H224V142Z', shade(red, 0.8), 6.4);
  shape(ctx, 'M166,142V96H224V142M195,96V142M166,97L195,141M195,97L166,141M224,97L195,141M195,97L224,141', null, 3.2, '#fff6ea');
  tiles(ctx, 'M46,88L76,34H314L344,88Z', 34, 88, h.roof, h.snow);
  shape(ctx, 'M158,88L195,38L232,88Z', red, 2.6);
  shape(ctx, 'M151,90L195,31L239,90', null, 9.6);
  shape(ctx, 'M151,90L195,31L239,90', null, 5.4, h.snow ? '#ffffff' : '#fff6ea');
  oval(ctx, 195, 71, 11, 11, h.lamp ? '#ffe08e' : '#6d3b46', 2.6, 0, '#fff6ea');
  shape(ctx, 'M185,75C188,71 191,74 194,71C198,74 202,71 205,75C204,80 200,82 195,82C190,82 186,80 185,75Z', '#f2c04c', 1.4);

  // poulailler, porte ouverte derrière Maman Poule
  const wood = h.night ? '#8a6f92' : '#e0aa6c';
  oval(ctx, 576, 143, 84, 8, 'rgba(60,40,70,0.24)');
  ctx.fillStyle = wood;
  ctx.fillRect(503, 88, 146, 54);
  ctx.strokeStyle = shade(wood, 0.8);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let y = 100; y < 142; y += 11) { ctx.moveTo(503, y); ctx.lineTo(649, y); }
  ctx.stroke();
  ctx.fillStyle = 'rgba(50,20,50,0.24)';
  ctx.fillRect(503, 90, 146, 8);
  shape(ctx, 'M503,88H649V142H503Z', null, 2.6);
  for (const x of [530, 622]) shape(ctx, `M${x},124C${x - 12},116 ${x - 12},106 ${x - 5.6},105C${x - 2},105 ${x},107 ${x},110C${x},107 ${x + 2},105 ${x + 5.6},105C${x + 12},106 ${x + 12},116 ${x},124Z`, h.lamp ? '#ffe08e' : '#6d4634', 2.6, '#fff6ea');
  if (h.lamp) halo(ctx, 576, 126, 54, 'rgba(255,214,120,0.75)', 'rgba(255,214,120,0)');
  shape(ctx, 'M557,142V118C557,99 595,99 595,118V142Z', h.lamp ? '#ffd77c' : '#5b3a34', 7);
  shape(ctx, 'M557,142V118C557,99 595,99 595,118V142', null, 3.6, '#fff6ea');
  tiles(ctx, 'M490,94L516,48H636L662,94Z', 48, 94, h.coop, h.snow);
  shape(ctx, 'M561,64H591V86H561Z', '#fff6ea', 2.4);
  shape(ctx, 'M576,67.4C581,67.4 583.4,73 583.4,77C583.4,81 580,83.4 576,83.4C572,83.4 568.6,81 568.6,77C568.6,73 571,67.4 576,67.4Z', '#ffd27a', 1.8);
  shape(ctx, 'M558,143H594L600,160H552Z', shade(wood, 1.06), 2.4);
  shape(ctx, 'M557,149H595M555,155H598', null, 2, shade(wood, 0.72));
  nest(cx(9), cy(1) + 16, 1.12);

  // murets de pierre : tout ce qui se touche ne fait qu'un
  const inner = [...s.walls].map((k) => k.split(',').map(Number)).filter(([x, y]) => x > 0 && y > 0 && x < 10 && y < 8);
  const has = (x: number, y: number) => inner.some(([a, b]) => a === x && b === y);
  const box = (x: number, y: number, grow: number, cut: number, dx = 0, dy = 0) => {
    const l = has(x - 1, y) ? -0.7 : 4 - grow;
    const r = has(x + 1, y) ? -0.7 : 4 - grow;
    const u = has(x, y - 1) ? -0.7 : 4 - grow;
    const low = has(x, y + 1);
    const d = low ? -0.7 : 5 - grow + cut;
    const q = 11 + grow;
    const at = (a: boolean, b: boolean) => (a && b ? q : 0);
    ctx.beginPath();
    ctx.roundRect(cx(x) - 27 + l + dx, cy(y) - 27 + u + dy, 54 - l - r, 54 - u - d, [at(!has(x - 1, y), !has(x, y - 1)), at(!has(x + 1, y), !has(x, y - 1)), at(!has(x + 1, y), !low), at(!has(x - 1, y), !low)]);
    ctx.fill();
  };
  ctx.fillStyle = 'rgba(60,40,70,0.22)';
  for (const [x, y] of inner) box(x, y, 0, 0, 4, 8);
  ctx.fillStyle = shade(h.stone, 0.44);
  for (const [x, y] of inner) box(x, y, 2.4, 0);
  ctx.fillStyle = shade(h.stone, 0.7);
  for (const [x, y] of inner) box(x, y, 0, 0);
  for (const [x, y] of inner) if (!has(x, y + 1)) { // pierres de la face
    for (let i = 0; i < 3; i++) { ctx.fillStyle = shade(h.stone, 0.76 + hash(x * 5 + y + i) * 0.1); ctx.beginPath(); ctx.roundRect(cx(x) - 21 + i * 14.6, cy(y) + 9.6, 12.4, 9.6, 3); ctx.fill(); }
  }
  ctx.fillStyle = shade(h.stone, 0.84);
  for (const [x, y] of inner) box(x, y, 0, 14);
  for (const [x, y] of inner) {
    const n = x * 7 + y * 3;
    const bottom = has(x, y + 1) ? 27 : 7;
    for (const [i, [px, py, w, k]] of [[-21, -21, 23, 15], [4, -21, 17, 13], [-21, -4, 16, bottom + 2], [-3, -6, 24, bottom + 4]].entries()) {
      ctx.fillStyle = shade(h.stone, 1 + hash(n + i) * 0.1);
      ctx.beginPath(); ctx.roundRect(cx(x) + px, cy(y) + py, w, k, 5.5); ctx.fill();
      oval(ctx, cx(x) + px + w * 0.36, cy(y) + py + 3.4, w * 0.22, 1.3, 'rgba(255,255,255,0.6)');
    }
    if (h.snow) shape(ctx, `M${cx(x) - 21},${cy(y) - 14}c2,-9 12,-8 20,-8c10,-1 20,0 21,8c-4,5 -9,1 -14,3c-6,3 -10,-1 -15,1c-5,2 -9,1 -12,-4Z`, '#ffffff');
    else if (n % 3 === 0) { oval(ctx, cx(x) - 15, cy(y) + 1, 8, 4.4, h.hedge[0]); oval(ctx, cx(x) - 9, cy(y) + 4, 6, 3.4, h.hedge[2]); }
    else if (n % 3 === 1) for (const [dx, c] of [[8, '#ffffff'], [15, '#ffd0e0']] as const) { shape(ctx, `M${cx(x) + dx},${cy(y) - 14}v7`, null, 1.8, h.hedge[1]); oval(ctx, cx(x) + dx, cy(y) - 17, 3.6, 3.4, c); oval(ctx, cx(x) + dx, cy(y) - 17, 1.4, 1.4, '#ffc83d'); }
  }

  // devant : barrière blanche
  const white = h.night ? '#aeb6dc' : h.lamp && !h.snow ? '#f0dfe6' : '#ffffff';
  for (const y of [583, 594]) { ctx.fillStyle = shade(white, 0.86); ctx.fillRect(-6, y, 732, 5); }
  for (let x = -4; x < 724; x += 20) shape(ctx, `M${x},606V578L${x + 5.5},572L${x + 11},578V606Z`, white, 1.9, shade(white, 0.58));
}

export function drawYard(ctx: Ctx, s: PoussinState, level: number) {
  const h = seasonOf(level);
  backdrop(ctx, `poussin${level}`, (g) => paintYard(g, s, level));
  for (const i of [0, 1]) cloud(ctx, ((s.time * (5 + i * 3) + i * 420) % 860) - 70, 22 + i * 12, 58 - i * 14, h.night ? 'rgba(170,176,228,0.45)' : 'rgba(255,255,255,0.85)');
  if (h.air) drift(ctx, h.night ? 'firefly' : h.snow ? 'snow' : 'leaf', h.air, s.time, 12);
  else for (let i = 0; i < 3; i++) { // papillons au-dessus des haies
    const t = s.time * 0.5 + i * 9;
    const x = 360 + Math.cos(t * (0.7 + i * 0.13)) * (250 + i * 16);
    const y = [548, 116, 330][i] + Math.sin(t * 2.3 + i) * 16;
    const w = Math.abs(Math.sin(s.time * 9 + i)) * 0.8 + 0.2;
    for (const d of [-1, 1]) oval(ctx, x + d * 3.4 * w, y - 1, 4 * w, 4.6, ['#fff3a0', '#ffc0dc', '#bfe4ff'][i], 1.2, d * 0.5);
    oval(ctx, x, y, 1.2, 3.6, INK);
  }
}

// ---------- déplacements : le moteur saute de case en case, le dessin glisse ----------
const slides = new Map<string, { x: number; y: number; ox: number; oy: number; at: number }>();
/** Position dessinée d'une pièce, et de 0 à 1 où elle en est de son pas. */
function slide(id: string, x: number, y: number, t: number, span = 0.16) {
  let m = slides.get(id);
  const from = (o: { x: number; y: number; ox: number; oy: number; at: number }) => { const q = Math.min(1, (t - o.at) / span); const e = 1 - (1 - q) ** 2; return [o.ox + (o.x - o.ox) * e, o.oy + (o.y - o.oy) * e, q]; };
  if (!m || t < m.at || Math.hypot(x - m.x, y - m.y) > 1.5) slides.set(id, (m = { x, y, ox: x, oy: y, at: t - 9 }));
  else if (x !== m.x || y !== m.y) { const [ox, oy] = from(m); slides.set(id, (m = { x, y, ox, oy, at: t - 0.03 })); }
  const [vx, vy, q] = from(m);
  return { x: cx(vx), y: cy(vy), q };
}

/** Botte de paille : son carré est la case où elle se pose. */
export function drawBale(ctx: Ctx, i: number, b: { x: number; y: number }, time: number) {
  const m = slide('botte' + i, b.x, b.y, time, 0.13);
  const w = Math.sin(m.q * Math.PI) * 0.07;
  oval(ctx, m.x + 3, m.y + 20, 26, 7, 'rgba(60,40,60,0.26)');
  ctx.save();
  ctx.translate(m.x, m.y + 21);
  ctx.scale(1 + w, 1 - w);
  ctx.translate(0, -21);
  stamp(ctx, 'botte', -28, -27, 56, 51, paintBale);
  ctx.restore();
}
function paintBale(ctx: Ctx) {
  shape(ctx, 'M-21,-11C-21,-19 -19,-21 -12,-21H12C19,-21 21,-19 21,-11V14C21,20 19,21 13,21H-13C-19,21 -21,20 -21,14Z', '#f0b93f', 2.6);
  shape(ctx, 'M-19.6,-10C-19.6,-17.6 -18,-19.6 -12,-19.6H12C18,-19.6 19.6,-17.6 19.6,-10V-1C10,1.4 -10,1.4 -19.6,-1Z', '#ffdc72');
  shape(ctx, 'M-20,-1C-10,1.6 10,1.6 20,-1', null, 2, '#c98a2c');
  shape(ctx, 'M-16,-14L-9,-12M-4,-16L4,-15M9,-12L16,-14M-14,-6L-6,-7M1,-8L9,-6M-3,-4L3,-3.4M-16,6L-9,7M-15,14L-8,13M-3,8L4,7M-2,15L5,16M10,6L17,7M9,13L16,14', null, 1.7, '#d3962f');
  shape(ctx, 'M-10,-20.4V-1L-10,20.4M10,-20.4V-1L10,20.4', null, 5, '#8f4a35');
  shape(ctx, 'M-10,-20V-1L-10,20M10,-20V-1L10,20', null, 2.4, '#e0745a');
  shape(ctx, 'M-21,-4L-25.6,-6M-21,9L-25,11M21,-8L25.4,-10M21,12L25,10M-14,-21L-16,-25M6,-21L8,-24.6', null, 2, '#d3962f');
  shape(ctx, 'M-16,-17.6H-13', null, 1.8, 'rgba(255,255,255,0.8)');
}

/** Trois grains dorés à picorer. */
export function drawSeed(ctx: Ctx, x: number, y: number, time: number) {
  const bob = Math.sin(time * 3.4 + x) * 2;
  oval(ctx, cx(x), cy(y) + 14, 12 - bob * 0.6, 3.6, 'rgba(60,40,60,0.24)');
  halo(ctx, cx(x), cy(y), 23, 'rgba(255,240,150,0.75)', 'rgba(255,240,150,0)');
  ctx.save();
  ctx.translate(cx(x), cy(y) + bob);
  stamp(ctx, 'grains', -18, -13, 36, 26, (g) => {
    for (const a of [-0.72, 0.72, 0]) {
      g.save();
      g.translate(0, 9);
      g.rotate(a);
      shape(g, 'M0,1C-7,-3 -7.4,-12 0,-19C7.4,-12 7,-3 0,1Z', a ? '#f5a92e' : '#ffc23e', 2.2);
      shape(g, 'M-2.6,-6C-3,-9.6 -2,-12 -0.4,-14', null, 2, 'rgba(255,255,255,0.75)');
      g.restore();
    }
  });
  star(ctx, 10, -11, 4.6 * Math.max(0, Math.sin(time * 2.6 + x * 2)), '#ffffff');
  ctx.restore();
}

// ---------- volailles ----------
const CHICK_BODY = 'M28.6,55.6C28.6,46.6 36,41 46,41C56,41 63.6,47 63.6,55.8C63.6,64.8 56,70.4 46,70.4C36,70.4 28.6,64.6 28.6,55.6Z';
/** Le poussin de l'appli : il sautille d'une case à l'autre, picore et bat des ailerons. */
const mem = { t: 0, lives: 0, hurt: -9 };
export function drawPlayer(ctx: Ctx, s: PoussinState, lives: number) {
  if (s.time < mem.t) mem.hurt = -9;
  else if (lives < mem.lives) mem.hurt = s.time;
  mem.t = s.time;
  mem.lives = lives;
  const x = cx(s.visX);
  const y = cy(s.visY) + 21;
  const left = Math.min(1, Math.hypot(s.px - s.visX, s.py - s.visY));
  const hop = Math.sin(left * Math.PI) * 9;
  const dir = facing('poussin', s.visX, 0.02);
  const ouch = s.time - mem.hurt < 1;
  const near = Math.hypot(s.px - s.henX, s.py - s.henY) < 2.4;
  const mood: Mood = ouch ? 'ouch' : near || s.popups.some((p) => p.life > 0.5 && p.text.startsWith('+')) ? 'happy' : 'open';
  const hot = s.chiliTimer > 0;
  const k = 0.76;
  oval(ctx, x, y + 1, 14 - hop * 0.3, 4, 'rgba(60,40,60,0.28)');
  if (hot) for (let i = 0; i < 3; i++) { // il file comme une flamme
    const q = (s.time * 2.6 + i / 3) % 1;
    ctx.save(); ctx.translate(x - dir * (10 + q * 15), y - 9 - i * 5); ctx.scale(1 - q, 1 - q);
    shape(ctx, 'M0,8C-7,8 -8,0 -3,-4C-3,-1 0,-2 0,-10C6,-6 8,8 0,8Z', i % 2 ? '#ffc23e' : '#ff7a3c', 1.8);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(x, y - hop);
  const sq = left > 0.05 ? 1.05 : 1 + Math.sin(s.time * 3) * 0.015;
  ctx.scale((dir * k) / sq, k * sq);
  ctx.translate(-46.5, -73);
  for (const lx of [51.6, 42.4]) {
    const up = Math.min(4, hop * 0.5);
    limb(ctx, [lx, 67, lx, 71.6 - up], 2.6, '#ff9a3c');
    tube(ctx, `M${lx - 3},${(73 - up).toFixed(0)}H${lx + 4}`, 2, '#ff9a3c');
  }
  stamp(ctx, 'poussin', 23, 39, 43, 34, (g) => {
    shape(g, 'M31.4,52.2C28,51.4 25.4,48.6 25.2,45.2C27.4,45.8 29.2,47.2 30.2,48.6C29.8,46 30.6,43.4 32.6,41.8C33.6,44.4 33.6,47.4 32.8,50Z', '#f6b92b', 2.4);
    shape(g, CHICK_BODY, '#ffd84a');
    shape(g, 'M29.6,60.4C32,66.6 38.4,70.2 46,70.2C40.2,68.4 34.8,65.2 32,59Z', '#eebd35');
    oval(g, 52, 60.2, 9.4, 7.6, '#fff3b0');
    shape(g, CHICK_BODY, null, 2.6);
    oval(g, 36.6, 46.8, 5, 1.6, 'rgba(255,255,255,0.6)', 0, -0.5);
  });
  ctx.save();
  ctx.translate(38, 52);
  ctx.rotate(-hop * 0.13 - (mood === 'happy' ? Math.abs(Math.sin(s.time * 13)) * 0.8 : 0));
  shape(ctx, 'M3,-3C-3,-5 -11,-2 -13,5C-10,6 -8,5 -7,4.6C-7,7 -4,8 -2,7C3,6 6,1 3,-3Z', '#ffc52e', 2.2);
  ctx.restore();
  ctx.translate(56, 46);
  ctx.rotate(Math.sin(s.time * 2.4) * 0.04 - (mood === 'happy' ? 0.1 : 0));
  ctx.scale(1.16, 1.16);
  ctx.translate(-55, -47);
  const blink = blinks(s.time);
  stamp(ctx, `poussin ${mood}${blink}${hot}`, 40, 8, 35, 44, (g) => paintChickHead(g, mood, blink, hot));
  ctx.restore();
  if (ouch) dizzy(ctx, x + dir * 6, y - 48, 17, s.time);
}
function paintChickHead(ctx: Ctx, mood: Mood, blink: boolean, hot: boolean) {
  const crest = hot ? '#ff7a3c' : '#f6b92b';
  for (const d of ['M53.8,23.4C52,20.8 49.8,19 47.2,18.6C49.6,16.8 53.4,17.4 56,20.4Z', 'M58.6,22.8C59.4,19.8 61.2,17.4 64,16.6C63.8,19.4 62.6,21.8 61,23.4Z', 'M55.2,22.8C54.4,18.6 55.4,14.4 58.4,11.6C59.4,14.6 59.4,18.8 58.6,22.8Z']) shape(ctx, d, crest, 2.2);
  oval(ctx, 57, 34.4, 13.8, 13.6, '#ffd84a', 2.6);
  oval(ctx, 50.6, 26.6, 3.2, 1.5, 'rgba(255,255,255,0.7)', 0, -0.7);
  cheeks(ctx, [[49.8, 38.8, 1.05], [67.8, 37.8, 0.8]]);
  eyes(ctx, [[53.2, 32.4, 1.1], [64.4, 31.8, 1]], mood, blink);
  if (mood !== 'open') shape(ctx, 'M57.8,39C60,40 62.4,40 64.4,39C64,43 62,45 60.6,45C59.2,45 57.6,42.6 57.8,39Z', '#e8662a', 1.6);
  shape(ctx, 'M56.4,39C56.8,36.8 58.8,35.6 60.8,35.6C63,35.6 65.4,37.4 67.2,39.4C64,40.8 59.4,40.6 56.4,39Z', '#ff9a3c', 1.9);
}

interface Fowl { id: string; body: string; shadeOf: string; neck: string; wing: string; tail: string[]; comb: string }
const HEN: Fowl = { id: 'poule', body: '#fffaf2', shadeOf: '#f1dfca', neck: '#fffaf2', wing: '#f8ead6', tail: ['#f1dfca', '#fffaf2', '#f8ead6'], comb: '#ef5a52' };
const COQ: Fowl = { id: 'coq', body: '#d8713a', shadeOf: '#b9562c', neck: '#ffc545', wing: '#b8522f', tail: ['#2f8f8a', '#3c6fb8', '#57b06a'], comb: '#ef4a4a' };
function drawFowl(ctx: Ctx, x: number, y: number, l: Fowl, o: { k: number; dir: number; time: number; mood: Mood; crow?: number; go?: boolean; nest?: boolean }) {
  const { time: t, mood } = o;
  const flap = mood === 'happy' ? Math.abs(Math.sin(t * 11)) : 0;
  oval(ctx, x, y + 1, 24 * o.k * 1.2, 5, 'rgba(60,40,60,0.24)');
  ctx.save();
  ctx.translate(x, y - flap * 3);
  ctx.scale(o.dir * o.k, o.k * (1 + Math.sin(t * 2.6) * 0.012));
  ctx.translate(-45, -74);
  if (!o.nest) for (const [lx, ph] of [[50, Math.PI], [40, 0]]) {
    const f = o.go ? Math.sin(t * 12 + ph) * 4 : 0;
    limb(ctx, [lx, 66, lx + f, 72], 2.8, '#ff9a3c');
    tube(ctx, `M${lx - 4},73.4H${lx + 5}`, 2, '#ff9a3c');
  }
  ctx.save();
  ctx.translate(26, 52);
  ctx.rotate(Math.sin(t * 3) * 0.05 - flap * 0.1);
  for (const [i, a] of [-0.75, 0.1, -0.32].entries()) {
    ctx.save();
    ctx.rotate(a);
    shape(ctx, 'M4,4C-5,2 -17,-5 -17,-19C-17,-27 -8,-29 -5,-22C-3,-15 2,-10 6,-6Z', l.tail[i], 2.3);
    ctx.restore();
  }
  ctx.restore();
  stamp(ctx, l.id, 18, 39, 52, 37, (g) => {
    const body = 'M21,53C22,44 31,41 43,43C55,44 67,46 67,57C67,67 57,73 44,73C31,73 20,65 21,53Z';
    shape(g, body, l.body);
    shape(g, 'M22,58C26,67 36,71 47,71C56,71 63,67 66,61C64,69 55,73 44,73C32,73 23,67 22,58Z', l.shadeOf);
    shape(g, body, null, 2.6);
  });
  ctx.save();
  ctx.translate(47, 53);
  ctx.rotate(flap * 0.7);
  shape(ctx, 'M2,-2C-4,-6 -16,-5 -20,1C-19,4 -17,5 -15,5C-15,8 -11,10 -9,9C-7,12 0,11 3,6C5,3 4,0 2,-2Z', l.wing, 2.3);
  shape(ctx, 'M-14,4C-11,5 -8,4 -6,2M-8,8.4C-5,8.6 -2,7 -1,4.6', null, 1.6, 'rgba(74,44,26,0.45)');
  ctx.restore();
  ctx.translate(56, 52);
  ctx.rotate(Math.sin(t * 2.1) * 0.035 + (o.go ? Math.sin(t * 24) * 0.05 : 0) - (o.crow ?? 0) * 0.42);
  ctx.translate(-56, -52);
  const sing = (o.crow ?? 0) > 0.2;
  const blink = blinks(t + 1.1);
  stamp(ctx, `${l.id} ${mood}${sing}${blink}`, 43, 7, 38, 60, (g) => paintFowlHead(g, l, mood, sing, blink));
  ctx.restore();
}
function paintFowlHead(ctx: Ctx, l: Fowl, mood: Mood, sing: boolean, blink: boolean) {
  shape(ctx, 'M51,24C48,16 53,12 57,16C58,8 65,9 66,16C70,11 76,16 72,24Z', l.comb, 2.3);
  shape(ctx, 'M46,53C46,44 46,38 48,32C50,23 56,19 62,19C70,19 76,25 75,33C74,41 70,46 68,54C64,60 50,60 46,53Z', l.neck);
  if (l === COQ) shape(ctx, 'M47,54C50,52 51,56 54,54C57,53 58,57 61,55C64,53 65,56 68,53C69,62 62,64 56,64C50,64 46,60 47,54Z', l.neck);
  shape(ctx, 'M47,50C46,44 46,38 48,32C50,23 56,19 62,19C70,19 76,25 75,33C74,41 70,46 68.6,51', null, 2.6);
  cheeks(ctx, [[54, 38, 1.15], [70.4, 37, 0.7]]);
  eyes(ctx, [[57.4, 31.4, 1.12], [69, 31, 0.98]], sing ? 'happy' : mood, blink);
  shape(ctx, 'M66,40C71,39.4 72.4,45 70,48.4C66.6,49.4 64,45 66,40Z', l.comb, 1.9);
  if (sing || mood === 'happy') shape(ctx, 'M64,38.4C67,39.6 71,39.6 74,38C74,42 71,43.6 69,43.6C66,43.6 64,41.6 64,38.4Z', '#e8662a', 1.7);
  shape(ctx, 'M62.6,38.4C63.4,35.6 66,34.4 68.8,34.6C72,34.8 75.4,36.8 77.6,39.2C73,40.4 66.6,40.4 62.6,38.4Z', '#ff9a3c', 2);
}

/** Maman Poule dans son nid : elle bat des ailes quand son petit approche. */
export function drawMother(ctx: Ctx, s: PoussinState) {
  const x = cx(s.henX);
  const y = cy(s.henY);
  const near = Math.hypot(s.visX - s.henX, s.visY - s.henY);
  const all = s.seeds.every((d) => d.taken);
  const glow = 0.4 + 0.25 * Math.sin(s.time * 3) + (all ? 0.25 : 0);
  halo(ctx, x, y + 4, 40, `rgba(255,246,170,${glow})`, 'rgba(255,240,150,0)');
  drawFowl(ctx, x, y + 21, HEN, { k: 0.72, dir: s.visX > s.henX ? 1 : -1, time: s.time, mood: near < 2.6 || all ? 'happy' : 'open', nest: true });
  if (near < 3.4 || all) for (let i = 0; i < 2; i++) {
    const q = (s.time * 0.7 + i / 2) % 1;
    ctx.save(); ctx.translate(x - 16 + i * 30, y - 22 - q * 22); ctx.scale(1.1 - q * 0.3, 1.1 - q * 0.3); ctx.globalAlpha = 1 - q;
    shape(ctx, 'M0,6C-9,0 -8,-7 -3.6,-7C-1.4,-7 0,-5 0,-3.4C0,-5 1.4,-7 3.6,-7C8,-7 9,0 0,6Z', '#ff7f9c', 1.8);
    ctx.restore();
  }
}

export function drawRooster(ctx: Ctx, x: number, y: number, s: PoussinState) {
  const since = Math.max(0, 6 - (s.roosterCooldown ?? 0));
  const crow = since < 1 ? Math.sin(since * Math.PI) : 0;
  drawFowl(ctx, x, y + 17, COQ, { k: 0.6, dir: crow ? -1 : facing('coq', x, 0.02), time: s.time, mood: 'open', crow, go: !crow });
  if (crow) for (let i = 0; i < 3; i++) {
    const q = (since * 2 + i / 3) % 1;
    ctx.beginPath();
    ctx.arc(x - 16, y - 16, 10 + q * 30, Math.PI * 0.86, Math.PI * 1.4);
    ctx.strokeStyle = `rgba(255,236,130,${(1 - q) * 0.95})`;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

// ---------- rôdeurs ----------
const brush = (d: string, tip: string) => (ctx: Ctx, l: Look) => { shape(ctx, d, l.coat); shape(ctx, tip, l.light); shape(ctx, d, null, 2.4); };
const FOX_TAIL = brush('M32,53C25,57 11,55 7,44C4,35 9,27 17,25.4C16.6,31 20,36 25,40C30,44 34,48 32,53Z', 'M7,44C4,35 9,27 17,25.4C16.8,28.6 17.8,31.6 19.4,34.4C16,33.6 14.6,37 12.6,37.4C11.4,38 9.6,40 7,44Z');
const foxHead = (pot: boolean) => (ctx: Ctx, l: Look, mood: Mood, blink: boolean, ear: number) => {
  for (const [px, py, d, tip, g] of [
    [56, 25, 'M51.8,28.6L50.6,12.6C50.6,11 52,10.6 53,11.6L63,20.8Z', 'M51.2,19.6L50.6,12.6C50.6,11 52,10.6 53,11.6L57.6,15.8Z', -1],
    [73, 24, 'M67,20.6L76.6,11.4C77.6,10.6 79,11 79,12.4L78.6,28.4Z', 'M72.2,15.6L76.6,11.4C77.6,10.6 79,11 79,12.4L78.8,19.4Z', 1],
  ] as const) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(g * (mood === 'ouch' ? 0.4 : pot ? 0.34 : Math.max(0, ear * g) * 0.1));
    ctx.translate(-px, -py);
    shape(ctx, d, l.coat);
    shape(ctx, tip, l.dark);
    shape(ctx, d, null, 2.4);
    ctx.restore();
  }
  const head = 'M50.4,31C50.2,23 57,18.6 65,18.6C73,18.6 79.8,23.4 79.8,31C79.8,34 79,36 81.4,39C78,43 73.4,44.4 70.8,46.8C69.6,47.8 67.8,47.8 66.6,46.8C63.4,44 55.4,43.6 50.4,39.4C52.4,36.4 50.4,34 50.4,31Z';
  shape(ctx, head, l.coat);
  shape(ctx, 'M50.4,39.4C53.6,35.8 60,35.2 64.4,38C66.4,34.4 71.4,34.4 73.4,37.6C76,35.8 79,36.4 81.4,39C78,43 73.4,44.4 70.8,46.8C69.6,47.8 67.8,47.8 66.6,46.8C63.4,44 55.4,43.6 50.4,39.4Z', l.light);
  shape(ctx, head, null, 2.4);
  cheeks(ctx, [[56.4, 38.8, 1], [76.4, 38.4, 0.8]]);
  eyes(ctx, [[60, 31.6, 1.05], [72.2, 31.2, 0.98]], mood, blink);
  if (mood === 'ouch') mouth(ctx, 69, 42.4, 5, mood);
  else shape(ctx, 'M64.6,42.2C67,44.2 71.4,44 74,41.2', null, 1.6);
  shape(ctx, 'M66.4,38.6C66.4,37 72.2,36.8 72.4,38.4C72.4,40.4 70.6,41.4 69.4,41.4C68.2,41.4 66.4,40.4 66.4,38.6Z', '#3a2018', 1.1);
  if (pot) { // une casserole en guise de casque
    tube(ctx, 'M51,19L37,13.6', 4, '#7d8798');
    shape(ctx, 'M51,25.6C49.6,12 55,6.4 65,6.4C75.4,6.4 80.6,12 79.4,25.4C70,21.8 60,21.8 51,25.6Z', '#a9b4c6', 2.4);
    shape(ctx, 'M56.4,20.6C55.6,14 58,10.4 62,9.4', null, 2.8, 'rgba(255,255,255,0.75)');
    shape(ctx, 'M49,25.4C59,20.6 71.4,20.4 81.6,25.2L81,29C71.6,24.8 59,25 49.6,29.4Z', '#7d8798', 2.2);
    for (const [x, y] of [[56, 25], [65.4, 23.8], [75, 24.8]]) oval(ctx, x, y, 1.2, 1.2, '#e6ecf5');
  }
};
const FOX: Look = {
  id: 'renard',
  body: 'M28,48.6C32,44.6 42,44 50,44.4C56,44.6 62,46.2 63.6,51.4C65,56.6 62.8,61.4 56.8,62.6C49,64 36,64 30.2,62.8C24.6,61.4 23.6,52.8 28,48.6Z',
  coat: '#f28b3e', dark: '#6b3a2c', light: '#fff4e4', paw: '#6b3a2c', leg: 4.8, pivot: [31, 51], wag: 0.14, tail: FOX_TAIL,
  marks: (ctx, l) => { oval(ctx, 45, 60.6, 11, 2.8, l.light); shape(ctx, 'M56,46.4C60,50 60,56 57,60C61.6,59.6 64.4,56 63.6,51.4C62.6,48.6 59.6,47 56,46.4Z', l.light); },
  ear: twitch,
  blink: 0.7,
  head: foxHead(false),
};
const CHIEF: Look = {
  ...FOX, id: 'chef', coat: '#d9663a', leg: 6, ear: undefined, head: foxHead(true),
  marks: (ctx, l) => {
    FOX.marks(ctx, l);
    shape(ctx, 'M31,46.4C37,43.8 47,43.6 54,44.8C56,51 55,57 51.4,60.6C45,61.6 38,61.4 33,60C29.4,56 29,50.6 31,46.4Z', '#a9b4c6', 2);
    shape(ctx, 'M34,49C40,47 46,46.8 51,47.6', null, 2.2, 'rgba(255,255,255,0.75)');
    for (const [x, y] of [[34.4, 56.4], [42.6, 57.6], [50.4, 56.2]]) oval(ctx, x, y, 1.3, 1.3, '#6b7688');
  },
};
const WEASEL: Look = {
  ...FOX, id: 'belette', ear: undefined, blink: 2.1, body: 'M18,51.6C23,47 36,46.6 50,46.8C57,47 62.4,48.6 63.6,52.6C64.6,57.4 62,61.6 56.6,62.4C46,63.8 30,63.8 22.6,62.4C15.4,60.8 14,55.6 18,51.6Z',
  coat: '#bd7a48', dark: '#7a4a2c', light: '#fff1dc', paw: '#7a4a2c', leg: 4.2, pivot: [20, 54], wag: 0.2,
  tail: (ctx, l) => { const d = 'M21,55C12,55 5,49 6,39'; tube(ctx, d, 5, l.coat); shape(ctx, 'M6,44C5.6,42 5.7,40.4 6,39', null, 5, l.dark); },
  marks: (ctx, l) => { oval(ctx, 42, 60.8, 17, 2.4, l.light); shape(ctx, 'M57,47.8C60,51 60,56 57,60C61.6,59.6 64.4,56 63.6,52.6C62.6,49.6 60,48.4 57,47.8Z', l.light); },
  head: (ctx, l, mood, blink) => {
    for (const [x, y] of [[54.6, 24.6], [74.4, 23.6]]) { oval(ctx, x, y, 4.6, 4.8, l.coat, 2.3); oval(ctx, x, y + 0.6, 2.3, 2.5, '#ffb3a8'); }
    const head = 'M51.6,33.6C51.2,26.2 57,21.6 64.6,21.6C72.4,21.6 78.4,26.2 78.4,33.4C78.4,36 78.6,37.6 79.6,39.4C78,43.4 72,46 65.8,46C58.8,46 52.6,43 51,39.4C52,37.4 51.8,35.8 51.6,33.6Z';
    shape(ctx, head, l.coat);
    shape(ctx, 'M51,39.4C55,35.8 61,36.6 64,38.6C66,35.6 72,35.6 74,38.2C76,36.8 78.6,37.4 79.6,39.4C78,43.4 72,46 65.8,46C58.8,46 52.6,43 51,39.4Z', l.light);
    shape(ctx, head, null, 2.4);
    cheeks(ctx, [[56.6, 39.4, 0.95], [76, 39, 0.8]]);
    eyes(ctx, [[60, 32.2, 1.05], [71.8, 31.8, 0.98]], mood, blink);
    shape(ctx, 'M67,37.4C67,36 71.6,36 71.8,37.2C71.8,38.8 70.4,39.6 69.4,39.6C68.4,39.6 67,38.8 67,37.4Z', '#3a2018', 1.1);
    mouth(ctx, 69.4, 40.4, 5.4, mood);
  },
};

type Prowler = { x: number; y: number; dx: number; stepTimer: number; stunTimer: number };
/** Un rôdeur : il prend son élan, bondit d'une case ; étourdi, il s'assoit et voit des étoiles. */
export function drawProwler(ctx: Ctx, who: 'fox' | 'weasel' | 'chief', p: Prowler, time: number) {
  const [look, k] = { fox: [FOX, 0.66], weasel: [WEASEL, 0.6], chief: [CHIEF, 0.82] }[who] as [Look, number];
  const m = slide(who, p.x, p.y, time);
  const out = p.stunTimer > 0;
  const step = m.q < 1;
  const wind = !step && p.stepTimer < 0.16 ? 1 - p.stepTimer / 0.16 : 0;
  const dir = p.dx >= 0 ? 1 : -1;
  if (out) { // sonné : assis, à demi effacé, d'un seul bloc pour que ses contours ne se voient pas au travers
    ctx.save();
    ctx.translate(m.x, m.y + 21);
    ctx.globalAlpha = 0.72;
    stamp(ctx, `sonné ${who}${dir}`, -46, -66, 92, 74, (g) => drawBete(g, 0, 0, look, { dir, time: 1, k, low: 6, mood: 'ouch', nod: 0.2 }));
    ctx.restore();
    dizzy(ctx, m.x + dir * 9, m.y - 25 * k * 1.5, 17, time);
    return;
  }
  drawBete(ctx, m.x - dir * wind * 3, m.y + 21 - (step ? Math.sin(m.q * Math.PI) * 5 : 0), look, {
    dir, time, k, go: step, pace: 22, air: step ? 0.45 : 0, low: wind * 3, stretch: step ? 1.06 : 1 - wind * 0.05,
    mood: who === 'weasel' ? 'open' : 'cross', nod: Math.sin(time * 1.6) * 0.05,
  });
}
