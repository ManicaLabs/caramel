// Source Chaude Zen : un bain de montagne en plein air, six moments du jour et de l'année.
import { drawSpeedStreaks } from '../bonusVisuals';
import type { CapybaraState } from '../engines/cozyRhythmGames';
import { vertical } from '../more/panda';
import { cheeks, eyes, facing, halo, hash, INK, limb, mouth, oval, scenery, shade, shape, star, TAU, type Ctx, type Mood } from './betes';

interface Hour {
  sky: string[]; sun: string; far: string; hill: string; near: string; tree: string[]; cane: string; wood: string; stone: string; water: string[];
  /** Ce qui vole dans l'air ; lanternes allumées ; neige ; nuit. */
  air: string; lamp?: boolean; snow?: boolean; night?: boolean;
}
const HOURS: Hour[] = [
  { sky: ['#a4d6ea', '#cfecef', '#fff4df'], sun: '#fffbe8', far: '#a7c6e0', hill: '#a3cfb8', near: '#7cb698', tree: ['#a5d17c', '#7fb863', '#c9e8a0'], cane: '#d6c48e', wood: '#b98458', stone: '#b4bcc6', water: ['#9ce4e2', '#46abc0'], air: '#c4e393' },
  { sky: ['#9dcdf0', '#cde6fa', '#ffeef3'], sun: '#fffdf2', far: '#adc3e8', hill: '#abd3bb', near: '#86bb9d', tree: ['#fbb6cf', '#f097b8', '#ffdbe7'], cane: '#d8c493', wood: '#b57f5c', stone: '#bab8ca', water: ['#98e0ec', '#48a6cb'], air: '#ffc4d8' },
  { sky: ['#9dbbe9', '#f8dccd', '#ffe3ae'], sun: '#fff3cf', far: '#a7aedb', hill: '#eac384', near: '#d6a45e', tree: ['#f59a55', '#e07a43', '#fcc27a'], cane: '#cfae74', wood: '#a86d48', stone: '#b9b0ab', water: ['#9bdcd6', '#469cab'], air: '#f28d49' },
  { sky: ['#6c69b8', '#bb90ca', '#fdc6b4'], sun: '#ffe9cf', far: '#8f83c4', hill: '#8c79b3', near: '#6f629e', tree: ['#e28fb4', '#c26f9f', '#f6b6cc'], cane: '#a488a8', wood: '#8a5f76', stone: '#9d95b8', water: ['#9cc8e6', '#5180bd'], air: '#ffbdd4', lamp: true },
  { sky: ['#7f9bd0', '#b7cbe9', '#f1f6fd'], sun: '#ffffff', far: '#a5b9e0', hill: '#d3e0f2', near: '#b4c8e3', tree: ['#e6eefa', '#bccde8', '#ffffff'], cane: '#a8b2cc', wood: '#7f6d86', stone: '#a9b4cc', water: ['#9ddceb', '#4599c0'], air: '#ffffff', lamp: true, snow: true },
  { sky: ['#1f255c', '#3d4894', '#8683c6'], sun: '#fff6d2', far: '#525ba0', hill: '#434d8c', near: '#364179', tree: ['#8877cb', '#6a5db1', '#aa99e0'], cane: '#5f689f', wood: '#5d4f80', stone: '#7a82ae', water: ['#68b2d4', '#3066a6'], air: '#fff3ae', lamp: true, night: true },
];
const hourOf = (level: number) => HOURS[Math.min(6, Math.max(1, level)) - 1];

function boulder(ctx: Ctx, x: number, y: number, w: number, h: number, c: string, cap?: string) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.bezierCurveTo(x - w * 0.58, y - h * 0.9, x - w * 0.24, y - h * 1.12, x + w * 0.06, y - h);
  ctx.bezierCurveTo(x + w * 0.42, y - h * 0.96, x + w * 0.58, y - h * 0.4, x + w / 2, y);
  ctx.closePath();
  ctx.fillStyle = vertical(ctx, y - h, y, [shade(c, 1.1), shade(c, 0.78)]);
  ctx.fill();
  if (cap) { // mousse ou neige
    ctx.save();
    ctx.clip();
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.6, y - h * 1.3);
    ctx.lineTo(x - w * 0.56, y - h * 0.62);
    ctx.quadraticCurveTo(x - w * 0.36, y - h * 0.44, x - w * 0.2, y - h * 0.68);
    ctx.quadraticCurveTo(x, y - h * 0.5, x + w * 0.16, y - h * 0.74);
    ctx.quadraticCurveTo(x + w * 0.34, y - h * 0.5, x + w * 0.6, y - h * 0.7);
    ctx.lineTo(x + w * 0.6, y - h * 1.3);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.bezierCurveTo(x - w * 0.58, y - h * 0.9, x - w * 0.24, y - h * 1.12, x + w * 0.06, y - h);
    ctx.bezierCurveTo(x + w * 0.42, y - h * 0.96, x + w * 0.58, y - h * 0.4, x + w / 2, y);
  }
  ctx.strokeStyle = shade(c, 0.58);
  ctx.lineWidth = 2.2;
  ctx.stroke();
  oval(ctx, x - w * 0.16, y - h * 0.8, w * 0.14, h * 0.07, 'rgba(255,255,255,0.55)', 0, -0.15);
}

function foliage(ctx: Ctx, blobs: number[][], [base, dark, light]: string[], seed: number) {
  const puff = (grow: number, dx: number, dy: number, k: number, c: string) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (const [x, y, r] of blobs) for (let i = 0; i < 9; i++) {
      const a = (i / 8) * TAU + x;
      const d = i < 8 ? r * k * 0.66 : 0;
      const q = (i < 8 ? r * 0.4 : r * 0.74) * k + grow;
      const px = x + dx * r + Math.cos(a) * d;
      const py = y + dy * r + Math.sin(a) * d * 0.9;
      ctx.moveTo(px + q, py);
      ctx.arc(px, py, q, 0, TAU);
    }
    ctx.fill();
  };
  puff(2.4, 0, 0.03, 1, shade(dark, 0.84));
  puff(0, 0, 0, 1, dark);
  puff(0, -0.05, -0.12, 0.86, base);
  blobs.forEach(([x, y, r], i) => {
    for (let n = 0; n < 9; n++) {
      const a = hash(seed + i * 5 + n) * TAU;
      const d = r * (0.2 + hash(seed + n * 3 + i) * 0.62);
      const k = 2 + hash(n + i) * 2.6;
      oval(ctx, x - r * 0.12 + Math.cos(a) * d, y - r * 0.2 + Math.sin(a) * d * 0.8, k, k * 0.8, n % 3 ? light : dark);
    }
  });
}

/** Nuage à fond plat. */
function cloud(ctx: Ctx, x: number, y: number, w: number, c: string) {
  ctx.fillStyle = c;
  ctx.beginPath();
  for (const [dx, dy, r] of [[-0.34, -0.06, 0.13], [-0.16, -0.14, 0.19], [0.08, -0.17, 0.23], [0.29, -0.08, 0.16]]) { ctx.moveTo(x + (dx + r) * w, y + dy * w); ctx.arc(x + dx * w, y + dy * w, r * w, 0, TAU); }
  ctx.roundRect(x - w / 2, y - w * 0.1, w, w * 0.17, w * 0.08);
  ctx.fill();
}

function paperLamp(ctx: Ctx, x: number, y: number, on?: boolean) {
  if (on) halo(ctx, x, y + 18, 74, 'rgba(255,214,130,0.6)', 'rgba(255,200,110,0)');
  shape(ctx, `M${x},${y - 12}V${y}`, null, 2.4);
  ctx.fillStyle = on ? vertical(ctx, y, y + 36, ['#ffb35c', '#fff0b0', '#ff9a55']) : vertical(ctx, y, y + 36, ['#ee7a5c', '#fba27c', '#e0664e']);
  ctx.beginPath(); ctx.ellipse(x, y + 18, 15, 17, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(140,50,40,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (const d of [-10, -5, 0, 5, 10]) { const w = 15 * Math.sqrt(1 - (d / 17) ** 2); ctx.moveTo(x - w, y + 18 + d); ctx.quadraticCurveTo(x, y + 21 + d, x + w, y + 18 + d); }
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(x, y + 18, 15, 17, 0, 0, TAU); ctx.stroke();
  for (const d of [0, 33]) { ctx.fillStyle = '#5b3a34'; ctx.beginPath(); ctx.roundRect(x - 8, y + d, 16, 4.6, 2); ctx.fill(); ctx.stroke(); }
  shape(ctx, `M${x},${y + 38}V${y + 46}`, null, 2.6, '#e8b04a');
}

function paintBath(ctx: Ctx, level: number) {
  const h = hourOf(level);
  ctx.fillStyle = vertical(ctx, 0, 460, h.sky);
  ctx.fillRect(0, 0, 720, 640);
  if (h.night) for (let i = 0; i < 80; i++) {
    const r = 0.7 + hash(i + 9) * 1.1;
    oval(ctx, ((i % 10) + 0.1 + hash(i) * 0.75) * 72, (Math.floor(i / 10) + 0.1 + hash(i + 90) * 0.75) * 40, r, r, `rgba(255,252,235,${0.3 + hash(i + 3) * 0.6})`);
  }
  halo(ctx, 512, 206, 220, h.night ? 'rgba(255,246,210,0.4)' : 'rgba(255,252,232,0.85)', 'rgba(255,252,232,0)');
  oval(ctx, 512, 206, 45, 45, h.sun);
  if (h.night) for (const [x, y, r] of [[498, 192, 7], [526, 214, 9], [504, 226, 5]]) oval(ctx, x, y, r, r * 0.9, 'rgba(226,208,164,0.6)');
  // la grande montagne au chapeau de neige
  shape(ctx, 'M-60,458C90,440 206,334 256,232C266,222 280,229 292,224C304,229 320,222 330,232C382,334 504,436 680,458Z', vertical(ctx, 300, 446, [h.far, h.sky[2]]));
  shape(ctx, 'M312,227C324,223 327,227 330,232C382,334 504,436 680,458H470C408,410 336,330 312,227Z', vertical(ctx, 240, 436, ['rgba(50,50,120,0.16)', 'rgba(50,50,120,0)']));
  shape(ctx, 'M256,232C266,222 280,229 292,224C304,229 320,222 330,232C340,252 350,270 361,288C351,282 345,292 337,298C329,286 323,284 315,296C307,306 301,292 293,286C285,296 279,306 269,298C259,286 253,292 245,298C237,292 233,286 224,290C236,270 247,252 256,232Z', h.night ? '#c3c8ee' : '#ffffff');
  for (const [x, y, w] of [[214, 372, 130], [446, 356, 104], [80, 392, 150]]) cloud(ctx, x, y, w, h.night ? 'rgba(170,176,228,0.4)' : 'rgba(255,255,255,0.75)');
  // collines, sapins, pagode
  const pine = (x: number, y: number, k: number, c: string) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    shape(ctx, 'M0,-34C4,-28 8,-24 11,-22C8,-21 7,-21 6,-21C10,-15 13,-12 17,-10C13,-8 10,-8 8,-8C12,-3 15,-1 19,1H-19C-15,-1 -12,-3 -8,-8C-10,-8 -13,-8 -17,-10C-13,-12 -10,-15 -6,-21C-7,-21 -8,-21 -11,-22C-8,-24 -4,-28 0,-34Z', c);
    if (h.snow) shape(ctx, 'M0,-34C4,-28 8,-24 11,-22C5,-22 2,-26 -2,-22C-5,-21 -8,-21 -11,-22C-8,-24 -4,-28 0,-34Z', '#fff');
    ctx.restore();
  };
  shape(ctx, 'M-10,480V406C60,376 130,388 190,412C250,396 330,400 400,420C470,396 560,384 610,396C660,388 700,396 730,408V480Z', h.hill);
  for (const [x, y, k] of [[26, 398, 0.9], [58, 390, 1.1], [92, 388, 0.8], [168, 404, 0.7], [470, 402, 0.7], [512, 396, 0.95], [672, 394, 1], [704, 400, 0.8]]) pine(x, y, k, shade(h.hill, 0.84));
  const roofs = shade(h.hill, 0.66);
  for (const [y, w] of [[392, 30], [368, 25], [346, 20]]) {
    ctx.fillStyle = shade(h.hill, 0.88);
    ctx.fillRect(600 - w * 0.55, y - 16, w * 1.1, 18);
    if (h.lamp) { ctx.fillStyle = '#ffd98a'; for (const d of [-6, 2]) ctx.fillRect(600 + d, y - 11, 4.4, 8); }
    shape(ctx, `M${600 - w - 6},${y - 13}C${600 - w * 0.6},${y - 16} ${600 - w * 0.4},${y - 22} ${600 - w * 0.3},${y - 25}H${600 + w * 0.3}C${600 + w * 0.4},${y - 22} ${600 + w * 0.6},${y - 16} ${600 + w + 6},${y - 13}Z`, roofs);
  }
  shape(ctx, 'M600,322V302', null, 2.6, roofs);
  shape(ctx, 'M-10,490V444C80,422 170,432 250,450C340,436 440,440 520,452C600,434 680,432 730,440V490Z', h.near);
  for (const [x, y, k] of [[262, 456, 0.8], [292, 454, 1], [452, 452, 0.9]]) pine(x, y, k, shade(h.near, 0.86));
  // palissade de bambou, ouverte au milieu sur la montagne
  for (const [a, b] of [[34, 226], [500, 690]]) {
    for (let x = a, i = 0; x < b; x += 10.5, i++) {
      const top = 424 - hash(i + a) * 7;
      ctx.fillStyle = i % 2 ? h.cane : shade(h.cane, 0.92);
      ctx.fillRect(x, top, 9.4, 74);
      ctx.fillStyle = 'rgba(255,255,255,0.24)';
      ctx.fillRect(x + 1.6, top, 2, 74);
      oval(ctx, x + 4.7, top, 4.7, 2, shade(h.cane, h.snow ? 1.4 : 1.12));
      ctx.fillStyle = shade(h.cane, 0.76);
      ctx.fillRect(x, top + 18 + hash(i + a + 4) * 30, 9.4, 1.8);
    }
    for (const y of [438, 466]) { ctx.fillStyle = shade(h.cane, 0.7); ctx.beginPath(); ctx.roundRect(a - 5, y, b - a + 9, 6, 3); ctx.fill(); }
  }
  // l'arbre de la saison
  for (const w of [1, 0]) {
    const c = w ? shade(h.wood, 0.5) : shade(h.wood, 0.78);
    const o = w * 4.6;
    shape(ctx, 'M56,500C70,430 40,360 66,292C76,262 84,246 92,226', null, 17 + o, c);
    shape(ctx, 'M62,312C44,282 26,262 8,250M74,274C104,246 142,236 182,226', null, 9 + o, c);
    shape(ctx, 'M138,238C152,222 164,212 176,200M92,226C94,206 90,190 84,172', null, 6 + o, c);
  }
  foliage(ctx, [[-6, 236, 38], [26, 190, 36], [70, 160, 40], [116, 176, 34], [52, 214, 30], [98, 212, 28], [156, 194, 28], [192, 206, 24], [186, 232, 18], [16, 262, 22]], h.tree, 20);
  foliage(ctx, [[726, 150, 30], [700, 176, 26], [724, 200, 26]], h.tree, 60);
  // portique : le singe se promène sur la poutre
  const post = shade(h.wood, 0.94);
  for (const x of [6, 690]) {
    ctx.fillStyle = post;
    ctx.strokeStyle = shade(h.wood, 0.5);
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(x, 70, 24, 424, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(x + 4, 96, 4, 390);
  }
  ctx.fillStyle = vertical(ctx, 74, 96, [shade(h.wood, 1.14), h.wood, shade(h.wood, 0.8)]);
  ctx.beginPath(); ctx.roundRect(-12, 74, 744, 21, 4); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = shade(h.wood, 0.72);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) { const x = 20 + i * 60 + hash(i) * 20; ctx.moveTo(x, 82 + (i % 3) * 4); ctx.quadraticCurveTo(x + 14, 80 + (i % 3) * 4, x + 30, 82 + (i % 3) * 4); }
  ctx.stroke();
  if (h.snow) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-4, 78); for (let i = 0; i < 15; i++) ctx.quadraticCurveTo(26 + i * 50, 88 + (i % 2) * 4, 46 + i * 50, 78); ctx.lineTo(728, 70); ctx.lineTo(-4, 70); ctx.fill(); }
  for (const x of [148, 360, 572]) paperLamp(ctx, x, 106, h.lamp);
  // lanterne de pierre
  const g = shade(h.stone, 0.96);
  const gi = shade(h.stone, 0.55);
  if (h.lamp) halo(ctx, 652, 424, 66, 'rgba(255,214,130,0.65)', 'rgba(255,214,130,0)');
  shape(ctx, 'M640,482L644,444H660L664,482Z', g, 2.2, gi);
  shape(ctx, 'M632,446H672L668,436H636Z', g, 2.2, gi);
  shape(ctx, 'M637,436V414H667V436Z', g, 2.2, gi);
  shape(ctx, 'M645,433V421C645,416 659,416 659,421V433Z', h.lamp ? '#ffe39a' : shade(h.stone, 0.6), 1.8, gi);
  shape(ctx, 'M622,416C634,412 642,404 646,396H658C662,404 670,412 682,416C684,419 682,421 678,421H626C622,421 620,419 622,416Z', h.snow ? '#ffffff' : shade(h.stone, 1.08), 2.2, gi);
  shape(ctx, 'M652,386C657,390 657,394 655,397H649C647,394 647,390 652,386Z', g, 2.2, gi);
  // bain : rochers du bord, eau, rochers de devant
  const cap = h.snow ? '#ffffff' : h.night ? '#557f95' : h.lamp ? '#a3a68e' : '#96c487';
  for (let i = 0; i < 17; i++) boulder(ctx, -10 + i * 46 + hash(i + 30) * 12, 500, 54 + hash(i + 50) * 22, 26 + hash(i + 70) * 17, h.stone, i % 3 ? undefined : cap);
  ctx.fillStyle = vertical(ctx, 486, 640, h.water);
  ctx.beginPath();
  ctx.moveTo(-4, 490);
  for (let x = -4; x < 724; x += 26) ctx.quadraticCurveTo(x + 13, 484 + (x % 4), x + 26, 489);
  ctx.lineTo(724, 644); ctx.lineTo(-4, 644);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-4, 490);
  for (let x = -4; x < 724; x += 26) ctx.quadraticCurveTo(x + 13, 484 + (x % 4), x + 26, 489);
  ctx.stroke();
  halo(ctx, 360, 506, 340, 'rgba(255,255,255,0.4)', 'rgba(255,255,255,0)', 0.08);
  if (h.lamp) for (const x of [148, 360, 572, 652]) halo(ctx, x, 556, 86, 'rgba(255,205,125,0.4)', 'rgba(255,205,125,0)', 0.7);
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 34; i++) { const x = hash(i + 200) * 720; const y = 508 + hash(i + 240) * 122; const w = 7 + hash(i + 9) * 9; ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - 4, x + w, y); }
  ctx.stroke();
  for (const [x, y, w, k] of [[-6, 660, 120, 58], [84, 656, 74, 34], [736, 662, 128, 66], [646, 656, 70, 32]]) boulder(ctx, x, y, w, k, shade(h.stone, 0.92), cap);
  // seau de bois et serviette, au bord
  shape(ctx, 'M664,600L668,630C676,634 694,634 702,630L706,600Z', shade(h.wood, 1.12), 2.4);
  shape(ctx, 'M665.4,611C678,616 692,616 704.6,611M667,623C678,628 692,628 703,623', null, 2.2, shade(h.wood, 0.62));
  oval(ctx, 685, 600, 21, 5.4, shade(h.wood, 0.72), 2.4);
  shape(ctx, 'M671,599C671,590 677,586 685,586C693,586 699,590 699,599C690,603 680,603 671,599Z', '#fffaf2', 2.2);
  shape(ctx, 'M679,588C676,592 676,597 678,601M684,586.4C682,591 682,597 684,602', null, 2, '#8cc6e8');
}

const back = scenery();
export function drawBath(ctx: Ctx, s: CapybaraState, level: number) {
  const h = hourOf(level);
  const t = s.steamPhase / 2.5;
  back(ctx, String(level), (g) => paintBath(g, level));
  if (h.night) for (let i = 0; i < 8; i++) star(ctx, 60 + hash(i + 700) * 600, 100 + hash(i + 740) * 110, 4.4 * Math.max(0, Math.sin(t * 1.7 + i * 2.3)), 'rgba(255,252,225,0.9)');
  // tuyau de bambou d'où coule l'eau chaude
  const flow = 'M53,458C57,462 57,474 56,490';
  shape(ctx, flow, null, 9, h.water[0]);
  ctx.save();
  ctx.setLineDash([7, 9]);
  ctx.lineDashOffset = -t * 74;
  shape(ctx, flow, null, 3.4, '#ffffff');
  ctx.restore();
  for (let i = 0; i < 2; i++) { const q = (t * 0.8 + i / 2) % 1; ring(ctx, 56, 494, 8 + q * 26, 0.8 * (1 - q)); }
  shape(ctx, 'M-6,440L52,454', null, 15.4, shade(h.cane, 0.45));
  shape(ctx, 'M-6,440L52,454', null, 11, h.cane);
  shape(ctx, 'M-6,437L52,451', null, 2.4, 'rgba(255,255,255,0.5)');
  shape(ctx, 'M24,441.6L21.4,452.6', null, 2.4, shade(h.cane, 0.6));
  oval(ctx, 53, 454.4, 3, 5, shade(h.cane, 0.5), 0, 0.24);
  // reflets qui glissent ; courants chauds à partir du niveau 4
  const push = level >= 4 ? Math.sin(s.wavePushPhase ?? 0) : 0;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = (((hash(i + 80) * 720 + t * 9 * (i % 2 ? 1 : -1)) % 760) + 760) % 760 - 20;
    const y = 512 + i * 17;
    ctx.strokeStyle = `rgba(255,255,255,${0.3 + 0.25 * Math.sin(t * 1.6 + i)})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x - 15, y); ctx.quadraticCurveTo(x, y - 6, x + 15, y); ctx.stroke();
  }
  if (push) for (let i = 0; i < 5; i++) {
    const d = Math.sign(push);
    const x = (((i * 152 + t * 118 * d) % 760) + 760) % 760 - 20;
    const y = 514 + (i % 3) * 15;
    ctx.strokeStyle = `rgba(255,255,255,${0.75 * Math.abs(push)})`;
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x - d * 34, y); ctx.bezierCurveTo(x - d * 22, y - 7, x - d * 12, y + 6, x, y); ctx.moveTo(x - d * 7, y - 6); ctx.lineTo(x, y); ctx.lineTo(x - d * 8, y + 5); ctx.stroke();
  }
  // pétales, feuilles, flocons ou lucioles
  for (let i = 0; i < 14; i++) {
    if (h.night) {
      const a = Math.max(0, Math.sin(t * 1.3 + i * 1.9));
      const x = hash(i + 300) * 720 + Math.sin(t * 0.5 + i) * 26;
      const y = 300 + hash(i + 340) * 170 + Math.sin(t * 0.8 + i * 2) * 14;
      if (a > 0.05) { halo(ctx, x, y, 11, `rgba(255,243,160,${0.6 * a})`, 'rgba(255,243,160,0)'); oval(ctx, x, y, 1.8, 1.8, `rgba(255,250,210,${a})`); }
      continue;
    }
    const q = (hash(i + 300) + t * (0.045 + hash(i + 320) * 0.03)) % 1;
    const x = (hash(i + 360) * 760 + Math.sin(t * 0.9 + i * 2) * 18 + q * 60) % 740 - 10;
    ctx.globalAlpha = Math.min(1, (1 - q) * 5) * 0.9;
    if (h.snow) oval(ctx, x, 60 + q * 430, 2.6 + hash(i) * 1.6, 2.6 + hash(i) * 1.6, h.air);
    else oval(ctx, x, 60 + q * 430, 4.4, 2.5, h.air, 0, t * 1.5 + i);
    ctx.globalAlpha = 1;
  }
}

/** Vapeur du bain, en voile léger devant le fond. */
export function drawSteam(ctx: Ctx, s: CapybaraState) {
  const t = s.steamPhase / 2.5;
  for (let i = 0; i < 7; i++) {
    const q = (t * 0.13 + i / 7) % 1;
    halo(ctx, 50 + i * 104 + Math.sin(t * 0.7 + i * 2) * 22, 486 - q * 170, 34 + q * 34, `rgba(255,255,255,${0.42 * Math.sin(q * Math.PI)})`, 'rgba(255,255,255,0)', 0.8);
  }
}

function ring(ctx: Ctx, x: number, y: number, r: number, a: number) {
  if (a <= 0) return;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.24, 0, 0, TAU);
  ctx.strokeStyle = `rgba(255,255,255,${a})`;
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

// ---------- ce qui tombe et s'empile ----------
type Kind = CapybaraState['stack'][number]['kind'];
export function drawItem(ctx: Ctx, x: number, y: number, kind: Kind, time: number, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  if (kind === 'frog') {
    shape(ctx, 'M-8,8C-13,7 -16,10 -13,12H-4M8,8C13,7 16,10 13,12H4', '#6cc25a', 2);
    shape(ctx, 'M-12,5C-13,-3 -8,-8 0,-8C8,-8 13,-3 12,5C10,12 -10,12 -12,5Z', '#83d46c', 2.2);
    shape(ctx, 'M-8,6C-7,1 7,1 8,6C6,10.4 -6,10.4 -8,6Z', '#e4f7be');
    for (const d of [-1, 1]) oval(ctx, d * 6.2, -8.4, 5, 5, '#83d46c', 2.2);
    eyes(ctx, [[-6.2, -8.4, 0.92], [6.2, -8.4, 0.92]], 'open', time, x * 0.03);
    shape(ctx, 'M-5.4,-0.8C-3,2.4 3,2.4 5.4,-0.8', null, 1.8);
    cheeks(ctx, [[-8.6, 0, 0.8], [8.6, 0, 0.8]]);
  } else if (kind === 'lotus') {
    for (const [a, c] of [[-1.15, '#ff9cc4'], [1.15, '#ff9cc4'], [-0.62, '#ffb7d4'], [0.62, '#ffb7d4'], [0, '#ffd3e4']] as const) {
      ctx.save();
      ctx.translate(0, 10);
      ctx.rotate(a);
      shape(ctx, 'M0,2C-8,-4 -7,-15 0,-21C7,-15 8,-4 0,2Z', c, 1.9);
      ctx.restore();
    }
    shape(ctx, 'M-9,11C-9,3 -4,-1 0,-3C4,-1 9,3 9,11C4,14 -4,14 -9,11Z', '#ffe9f2', 1.9);
    oval(ctx, 0, 6, 4, 2.8, '#ffd860');
  } else {
    const [c, d] = kind === 'yuzu' ? ['#ffdd45', '#f2b325'] : ['#ff9f38', '#ea7a1c'];
    shape(ctx, 'M1,-10C2,-18 11,-20 15,-15C11,-10 6,-9 1,-10Z', '#6fc46c', 1.9);
    oval(ctx, 0, 0, 12.4, kind === 'yuzu' ? 12 : 11.4, c, 2.2);
    shape(ctx, 'M-11,2C-6,9 7,9 11,1C10,8 5,11 0,11C-6,11 -10,7 -11,2Z', d);
    oval(ctx, -4.6, -5, 3.6, 2.1, 'rgba(255,255,255,0.7)', 0, -0.5);
    if (kind === 'yuzu') for (const [px, py] of [[4, -2], [-1, 2.4], [7, 2.6]]) oval(ctx, px, py, 0.9, 0.9, d);
    oval(ctx, 0.6, -10, 2, 1.4, '#4f8f4c');
  }
  ctx.restore();
}

/** Un fruit qui tombe ; passé la surface, il s'enfonce doucement. */
export function drawFalling(ctx: Ctx, x: number, y: number, kind: Kind, time: number) {
  const sunk = Math.max(0, (y - 489) / 26);
  if (sunk) ring(ctx, x, 497, 14 + sunk * 24, 0.9 * (1 - sunk));
  ctx.globalAlpha = Math.max(0, 1 - sunk);
  drawItem(ctx, x, y, kind, time, Math.sin(time * 2.2 + x) * 0.22);
  ctx.globalAlpha = 1;
}

export function drawIce(ctx: Ctx, x: number, y: number, time: number) {
  const sunk = Math.max(0, (y - 489) / 31);
  if (sunk) ring(ctx, x, 497, 16 + sunk * 26, 0.9 * (1 - sunk));
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - sunk);
  ctx.translate(x, y);
  shape(ctx, 'M-9,-24V-34M0,-26V-40M9,-24V-32', null, 2.6, 'rgba(255,255,255,0.75)');
  ctx.rotate(Math.sin(time * 3 + x) * 0.14);
  const ink = '#2f6ea6';
  shape(ctx, 'M-14,-8L-9,-15H13L15,-10V9L10,15H-11L-14,11Z', '#aee0f7', 2.6, ink);
  shape(ctx, 'M-13,-8L-9,-14H12.6L9,-8Z', '#f1fbff');
  shape(ctx, 'M9,-8L13.4,-13.4V8.4L9.6,13.6Z', '#7cc0e6');
  shape(ctx, 'M-14,-8H9V15M9,-8L13.6,-14', null, 1.6, ink);
  shape(ctx, 'M-2.5,-3V9M-7.7,0L2.7,6M-7.7,6L2.7,0', null, 2, '#ffffff');
  shape(ctx, 'M-10.4,-4V-1', null, 2.2, '#ffffff');
  star(ctx, 13, -15, 4.6 * Math.abs(Math.sin(time * 4 + x)), '#ffffff');
  ctx.restore();
}

// ---------- amis ----------
export function drawDuckling(ctx: Ctx, x: number, y: number, time: number, ready: boolean) {
  const d = facing('caneton', x, 0.35);
  const bob = Math.sin(time * 3.4) * 1.8;
  if (ready) halo(ctx, x, y - 12, 34, 'rgba(255,236,130,0.75)', 'rgba(255,236,130,0)');
  ring(ctx, x, y + 5, 21 + Math.sin(time * 4) * 2.4, 0.8);
  ctx.save();
  ctx.translate(x, y + bob + 1);
  ctx.scale(d * 1.12, 1.12);
  shape(ctx, 'M-16,-4C-20,-10 -16,-14 -11,-9C-5,-12 4,-12 9,-8C14,-4 13,4 8,6C-2,9 -13,6 -16,-4Z', '#ffd84a', 2.2);
  shape(ctx, 'M-12,2C-4,5 5,4 11,-1C11,4 7,6 3,6.6C-3,7.4 -9,6 -12,2Z', '#ffc42e');
  ctx.save();
  ctx.translate(-5, -5);
  ctx.rotate(-0.15 + Math.max(0, Math.sin(time * 7)) * -0.3);
  shape(ctx, 'M5,-2C1,-6 -7,-5 -9,1C-5,5 3,5 5,-2Z', '#ffc93a', 1.9);
  ctx.restore();
  shape(ctx, 'M5,-25C2,-29 4,-32 7,-30C8,-34 13,-32 10,-26Z', '#ffc42e', 1.9);
  oval(ctx, 7, -17, 10.6, 9.8, '#ffd84a', 2.2);
  oval(ctx, 3, -22, 2.8, 1.4, 'rgba(255,255,255,0.65)', 0, -0.5);
  cheeks(ctx, [[3.4, -13.4, 0.95]]);
  eyes(ctx, [[5, -17.8, 0.98], [12.6, -18, 0.84]], 'open', time, 0.8);
  shape(ctx, 'M11.6,-14.6C15,-17 21,-16 22.6,-13.4C20,-10.8 15,-10.6 11.6,-12.2Z', '#ff9a3c', 1.9);
  shape(ctx, 'M13,-13.4C16,-12.8 19,-13 21,-13.6', null, 1.2);
  ctx.restore();
}

/** Macaque des neiges sur la poutre ; il montre son glaçon avant de le lâcher. */
export function drawMonkey(ctx: Ctx, x: number, dir: number, throwIn: number, time: number) {
  const arm = throwIn < 1.1;
  const run = time * 11;
  const fur = '#cdb79f';
  const skin = '#f3a08e';
  ctx.save();
  ctx.translate(x, 74 - Math.abs(Math.sin(run)) * 2.4);
  ctx.save();
  ctx.scale(dir, 1);
  shape(ctx, 'M-10,-14C-17,-15 -19,-22 -14,-25', null, 8.6);
  shape(ctx, 'M-10,-14C-17,-15 -19,-22 -14,-25', null, 4.6, fur);
  for (const [lx, ph] of [[-5, 0], [5, Math.PI]]) {
    const f = Math.sin(run + ph) * 5;
    limb(ctx, [lx, -9, lx + 1, -5, lx + f, -2.4 - Math.max(0, Math.cos(run + ph)) * 3], 5, fur);
    oval(ctx, lx + f + 1.4, -1.6 - Math.max(0, Math.cos(run + ph)) * 3, 4, 2.4, skin, 1.8);
  }
  shape(ctx, 'M-11,-12C-12,-22 -6,-27 0,-27C7,-27 12,-22 11,-12C9,-5 -9,-5 -11,-12Z', fur, 2.2);
  oval(ctx, 1.4, -13.4, 6, 5.6, '#efe2d0');
  if (!arm) for (const s of [-1, 1]) limb(ctx, [s * 8, -21, s * 13, -16, s * 11 + Math.sin(run) * 4, -11], 4, fur);
  for (const s of [-1, 1]) { oval(ctx, s * 13.6 + 1, -35, 4.2, 4.6, skin, 2); }
  shape(ctx, 'M-13,-33C-15,-44 -7,-50 1,-50C10,-50 17,-44 15,-33C17,-27 9,-23 1,-23C-8,-23 -15,-27 -13,-33Z', fur, 2.3);
  shape(ctx, 'M-6,-52L-2,-48L1,-54L4,-48L8,-52', null, 2);
  shape(ctx, 'M2,-41C6,-46 13,-43 13,-36C13,-29 8,-26 2,-26C-4,-26 -9,-29 -9,-36C-9,-43 -2,-46 2,-41Z', skin);
  eyes(ctx, [[-2.6, -36.4, 0.92], [6.8, -36.4, 0.88]], arm ? 'cross' : 'open', time, 0.4);
  shape(ctx, 'M1.4,-32.4H1.5M3.6,-32.4H3.7', null, 1.5);
  mouth(ctx, 2.4, -30.2, 6, arm ? 'happy' : 'open');
  ctx.restore();
  if (arm) { // le glaçon passe de la tête aux pattes, puis tombe de là
    const q = Math.min(1, Math.max(0, (throwIn - 0.05) / 0.4));
    const y = -4 - 54 * q + (q === 1 ? Math.sin(time * 16) * 1.4 : 0);
    ctx.save();
    ctx.translate(0, y);
    ctx.scale(0.82, 0.82);
    shape(ctx, 'M-14,-8L-9,-15H13L15,-10V9L10,15H-11L-14,11Z', '#aee0f7', 2.6, '#2f6ea6');
    shape(ctx, 'M-13,-8L-9,-14H12.6L9,-8Z', '#f1fbff');
    shape(ctx, 'M-14,-8H9V15M9,-8L13.6,-14', null, 1.6, '#2f6ea6');
    ctx.restore();
    for (const s of [-1, 1]) limb(ctx, [s * 9, -20, s * 19, (y - 20) / 2, s * 12, y + 3], 4, fur);
  }
  ctx.restore();
}

// ---------- capybara ----------
const HEAD = 'M-35,-9C-36,-27 -27,-37 -13,-37.6C-4,-38 4,-38 13,-37.6C27,-37 36,-27 35,-9C34.4,4 23,11 0,11C-23,11 -34.4,4 -35,-9Z';
/** Ce qui reste d'une tour qui glisse : gardé ici pour le dessin seulement. */
const tower = { t: 0, tops: [] as { x: number; y: number; kind: Kind }[], drops: [] as { x: number; y: number; vx: number; vy: number; kind: Kind; at: number }[] };

export function drawCapybara(ctx: Ctx, s: CapybaraState, level: number) {
  const h = hourOf(level);
  const t = s.steamPhase / 2.5;
  const pop = (re: RegExp, life: number) => s.popups.some((p) => p.life > life && re.test(p.text));
  const brrr = pop(/^Brrr/, 0.3);
  const lean = Math.abs(s.tiltAngle);
  const dive = s.dipTimer > 0.9 ? Math.sin(((1.6 - s.dipTimer) / 0.7) * Math.PI) * 13 : 0;
  const dip = dive + s.catchSquash * 22 + Math.sin(t * 2.2) * 1.3;
  const mood: Mood = brrr ? 'ouch' : s.dipTimer > 0 ? 'sleep' : s.catchSquash > 0 || pop(/^\+\d/, 0.45) ? 'happy' : 'open';
  const q = Math.max(-1, Math.min(1, s.vx / 260));
  const x = s.x + (brrr ? Math.sin(t * 60) * 1.6 : 0);
  const y = 488 + dip;

  // sillage et ronds dans l'eau
  if (Math.abs(q) > 0.25) {
    ctx.save();
    ctx.translate(s.x, 497);
    ctx.scale(Math.sign(q), 1);
    drawSpeedStreaks(ctx, -18, 0, s.towelStacks, true, '255, 255, 255');
    ctx.strokeStyle = `rgba(255,255,255,${0.75 * Math.abs(q)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (const [a, b] of [[-3, 6], [8, 20]]) { ctx.moveTo(-40, a); ctx.quadraticCurveTo(-58, a, -78 - Math.sin(t * 14) * 5, b); }
    ctx.stroke();
    ctx.restore();
  }
  if (s.dipTimer > 0.5) { const r = (1.6 - s.dipTimer) / 1.1; ring(ctx, s.x, 499, 46 + r * 74, 0.95 * (1 - r)); ring(ctx, s.x, 499, 40 + r * 44, 0.95 * (1 - r)); }
  ring(ctx, x, 500, 55 + Math.sin(t * 3) * 2, 0.6);
  halo(ctx, x, 514, 60, shade(h.water[1], 0.7) + 'b0', shade(h.water[1], 0.7) + '00', 0.4);

  ctx.save();
  // tout ce qui est sous l'eau disparaît derrière le rond de la surface
  ctx.beginPath();
  ctx.rect(x - 90, 380, 180, 117);
  ctx.ellipse(x, 497, 45, 11, 0, 0, Math.PI);
  ctx.clip();
  ctx.translate(x, y);
  const sq = 1 + s.catchSquash * 0.35;
  ctx.scale(sq, 1 / sq);
  shape(ctx, 'M-43,30V9C-45,-12 -31,-23 0,-23C31,-23 45,-12 43,9V30Z', shade('#b07a4c', 0.86), 2.4);
  for (const d of [-1, 1]) {
    ctx.save();
    ctx.translate(d * 25 - q * 2, -34);
    ctx.rotate(d * (0.1 + Math.max(0, Math.sin(t * 1.9 + d) - 0.93) * 5 + (mood === 'happy' ? 0.2 : 0)));
    oval(ctx, 0, -1, 7.2, 7.4, '#b07a4c', 2.4);
    oval(ctx, 0, 0, 3.7, 4, '#6e4630');
    ctx.restore();
  }
  shape(ctx, HEAD, '#b07a4c');
  // le museau clair suit la nage, comme s'il tournait la tête
  ctx.save();
  ctx.translate(q * 6.5, 0);
  shape(ctx, 'M-19,-7C-19,-21 -12,-27 0,-27C12,-27 19,-21 19,-7C19,4 11,9.6 0,9.6C-11,9.6 -19,4 -19,-7Z', '#cf9b6d');
  ctx.restore();
  shape(ctx, 'M-31,3C-22,11 22,11 31,3C26,9 14,11.4 0,11.4C-14,11.4 -26,9 -31,3Z', 'rgba(94,61,38,0.25)');
  shape(ctx, HEAD, null, 2.6);
  oval(ctx, -16, -33, 7, 2, 'rgba(255,255,255,0.35)', 0, -0.12);
  if (s.towelStacks > 0) { // la serviette du bain, pliée sur la tête
    shape(ctx, 'M-23,-35C-25,-41 -22,-43.4 -18,-43.4H18C22,-43.4 25,-41 23,-35C10,-33 -10,-33 -23,-35Z', '#fffaf2', 2.2);
    shape(ctx, 'M-17.4,-42.4L-18,-35.6M17.4,-42.4L18,-35.6', null, 2.6, '#7cc4ea');
  }
  ctx.translate(q * 5, 0);
  const warm = s.dipTimer > 0 ? 1.45 : 1.15;
  cheeks(ctx, [[-25, -7, warm * 1.3], [25, -7, warm * 1.3]]);
  const list = [[-22.6, -16.4, 1.55], [22.6, -16.4, 1.55]];
  eyes(ctx, list, mood, t);
  if (mood === 'open' && lean < 0.4) for (const [ex, ey, k] of list) { // paupières de grand calme
    ctx.beginPath();
    ctx.ellipse(ex, ey, 3.7 * k, 4.6 * k, 0, Math.PI * 1.16, Math.PI * 1.84);
    ctx.closePath();
    ctx.fillStyle = '#b07a4c';
    ctx.fill();
    ctx.beginPath(); ctx.moveTo(ex - 3.2 * k, ey - 2 * k); ctx.quadraticCurveTo(ex, ey - 3 * k, ex + 3.2 * k, ey - 2 * k);
    ctx.strokeStyle = '#7f5232';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    oval(ctx, ex + 1.3 * k, ey - 0.5 * k, 1.25 * k, 1.3 * k, '#fff');
  }
  ctx.translate(q * 2, 0);
  shape(ctx, 'M-9.6,-18C-9.6,-22 -5,-23.4 0,-23.4C5,-23.4 9.6,-22 9.6,-18C9.6,-13.4 5,-11.6 0,-11.6C-5,-11.6 -9.6,-13.4 -9.6,-18Z', '#2e1d14', 1.4);
  for (const d of [-1, 1]) oval(ctx, d * 3.8, -16.4, 1.5, 1.9, '#120a06');
  oval(ctx, -2.4, -20.4, 3.2, 1.2, 'rgba(255,255,255,0.45)');
  shape(ctx, 'M0,-11.6V-6', null, 1.8);
  mouth(ctx, 0, -5.4, 11, mood === 'sleep' ? 'open' : lean > 0.4 && mood === 'open' ? 'ouch' : mood);
  if (lean > 0.4 && !brrr) { // la tour penche : goutte de sueur du côté d'où elle part
    const d = Math.sign(s.tiltAngle) || 1;
    const f = (t * 1.6) % 1;
    ctx.globalAlpha = 1 - f;
    ctx.translate(d * -31, -30 + f * 14);
    shape(ctx, 'M0,-5C3,-1 4,1 4,3C4,5.4 2,7 0,7C-2,7 -4,5.4 -4,3C-4,1 -3,-1 0,-5Z', '#9fdcf7', 1.6, '#3f7fb0');
  }
  ctx.restore();
  // la surface passe devant le menton
  ctx.globalAlpha = 0.6;
  oval(ctx, x, 505, 45, 9.6, h.water[0]);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.ellipse(x, 497, 45 + Math.sin(t * 3), 11, 0, 0.12, Math.PI - 0.12);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.stroke();

  drawTower(ctx, s, x, y, t);
}

function drawTower(ctx: Ctx, s: CapybaraState, x: number, y: number, t: number) {
  const gap = s.stack.length > 14 ? Math.max(10, 308 / s.stack.length) : 22;
  if (t < tower.t) { tower.tops.length = 0; tower.drops.length = 0; }
  // la moitié du haut vient de glisser : elle plonge dans le bain
  if (s.stack.length < tower.tops.length) for (const [i, o] of tower.tops.slice(s.stack.length).entries()) {
    const d = Math.sign(o.x - s.x) || 1;
    tower.drops.push({ x: o.x, y: o.y, vx: d * (50 + i * 16), vy: -70 - (i % 3) * 30, kind: o.kind, at: t });
  }
  tower.t = t;
  tower.tops = s.stack.map((o, i) => {
    const up = 10 + i * gap;
    return { x: x + Math.cos(s.tiltAngle) * o.offsetX + Math.sin(s.tiltAngle) * up, y: y - 36 + Math.sin(s.tiltAngle) * o.offsetX - Math.cos(s.tiltAngle) * up, kind: o.kind };
  });
  ctx.save();
  ctx.translate(x, y - 36);
  ctx.rotate(s.tiltAngle);
  s.stack.forEach((o, i) => {
    const top = i === s.stack.length - 1 && s.catchSquash > 0 ? s.catchSquash * 30 : 0;
    drawItem(ctx, o.offsetX, -10 - i * gap + top, o.kind, t, o.offsetX * 0.012 + Math.sin(t * 2 + i) * 0.02);
  });
  ctx.restore();
  tower.drops = tower.drops.filter((o) => {
    const a = t - o.at;
    const ox = o.x + o.vx * a;
    const oy = o.y + o.vy * a + 380 * a * a;
    if (oy < 497) { drawItem(ctx, ox, oy, o.kind, t, o.vx * a * 0.06); return true; }
    const q = (oy - 497) / 190;
    ring(ctx, ox, 500, 10 + q * 34, 0.95 * (1 - q));
    return q < 1;
  });
}
