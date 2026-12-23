// Chasse au Clair de Lune : forêt de nuit, chouette, rapaces, luciole, ronces et petites bêtes dans l'herbe.
import { at, blush, clamp, crown, dizzy, eyes, glow, hash, hidden, hinge, INK, mod, oval, scene, shape, shine, TAU, wash, type Ctx } from './encre';
import { backdrop } from './pinceaux';

interface Night { sky: string[]; far: string; hill: string; mid: string; near: string; bark: string; mist: string; floor: [string, string, string]; leaf: string }
const NIGHTS: Night[] = [
  { sky: ['#1a2a62', '#34549a', '#6f9bcb', '#a9c8dd'], far: '#6488ba', hill: '#4c72a6', mid: '#38598c', near: '#264270', bark: '#2f4a7c', mist: '188,214,236', floor: ['#3f7f7c', '#2f6468', '#1f4650'], leaf: '#4f9486' },
  { sky: ['#291d5e', '#5a3f92', '#a673b4', '#e3aebf'], far: '#9469a8', hill: '#76508f', mid: '#583c7a', near: '#3e2b62', bark: '#4a3470', mist: '240,200,224', floor: ['#5b7088', '#445674', '#2d3a58'], leaf: '#6f8a96' },
  { sky: ['#0f2a52', '#1d5a7c', '#479c9c', '#a4d6b8'], far: '#488f94', hill: '#357880', mid: '#265c6a', near: '#194453', bark: '#235264', mist: '190,240,220', floor: ['#4a8f5f', '#35704f', '#21503f'], leaf: '#63a86c' },
];

/** Sapin aux étages arrondis, pied en (x, y). */
function pine(ctx: Ctx, x: number, y: number, h: number, c: string, light = '') {
  const w = h * 0.27;
  let d = `M${x},${y - h}`;
  const side = (s: number, i: number) => {
    const t = (i + 1) / 5;
    const yy = y - h + h * 0.94 * t;
    return `Q${x + s * w * t * 0.45},${yy - h * 0.07} ${x + s * w * t},${yy}Q${x + s * w * t * 0.8},${yy + h * 0.02} ${x + s * w * t * 0.56},${yy - h * 0.004}`;
  };
  for (let i = 0; i < 5; i++) d += side(1, i);
  d += `L${x + w * 0.12},${y}H${x - w * 0.12}`;
  let l = '';
  for (let i = 4; i >= 0; i--) {
    const t = (i + 1) / 5;
    const yy = y - h + h * 0.94 * t;
    l += `L${x - w * t * 0.56},${yy - h * 0.004}Q${x - w * t * 0.8},${yy + h * 0.02} ${x - w * t},${yy}Q${x - w * t * 0.45},${yy - h * 0.07} ${x - (w * i) / 5 * 0.5},${y - h + (h * 0.94 * i) / 5}`;
  }
  shape(ctx, `${d}${l}Z`, c);
  if (light) shape(ctx, `M${x},${y}${l}L${x},${y - h}Z`, light);
}
/** Boule de feuillage festonnée. */
function clump(ctx: Ctx, x: number, y: number, r: number, c: string, n = 9) {
  ctx.fillStyle = c;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const q = r * (0.36 + hash(i + x) * 0.12);
    ctx.moveTo(x + Math.cos(a) * r * 0.74 + q, y + Math.sin(a) * r * 0.56);
    ctx.arc(x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.56, q, 0, TAU);
  }
  ctx.ellipse(x, y, r * 0.84, r * 0.66, 0, 0, TAU);
  ctx.fill();
}
function mist(ctx: Ctx, y0: number, y1: number, rgb: string, a: number) {
  wash(ctx, y0, y1, [`rgba(${rgb},0)`, `rgba(${rgb},${a})`, `rgba(${rgb},0)`]);
}

function paint(ctx: Ctx, n: Night) {
  wash(ctx, 0, 580, n.sky);
  // voie lactée
  at(ctx, 470, 120, 1, 1, -0.42, () => { for (let i = 0; i < 26; i++) glow(ctx, (i - 13) * 34, Math.sin(i) * 14, 60 + hash(i) * 40, n.mist, 0.13); });
  for (let i = 0; i < 150; i++) {
    const r = 0.5 + hash(i + 7) ** 3 * 1.7;
    oval(ctx, hash(i) * 720, hash(i + 200) * 330, r, r, `rgba(255,250,225,${0.35 + hash(i + 90) * 0.55})`);
  }
  glow(ctx, 110, 90, 320, '255,246,205', 0.55);
  // montagnes, puis lisières qui s'éclaircissent avec la brume
  shape(ctx, 'M0,420Q60,330 120,318Q170,300 220,350Q270,300 340,268Q390,250 450,322Q520,280 590,300Q660,318 720,380V640H0Z', n.far);
  shape(ctx, 'M340,268Q390,250 450,322Q420,316 404,330Q380,306 362,318Q336,300 318,320Q300,300 290,294Q315,280 340,268ZM120,318Q170,300 220,350Q196,340 180,350Q160,330 142,342Q120,330 98,330Q110,322 120,318Z', `rgba(${n.mist},0.4)`);
  mist(ctx, 300, 470, n.mist, 0.4);
  for (let i = 0; i < 30; i++) pine(ctx, i * 25 + hash(i) * 14, 470 + hash(i + 4) * 16, 70 + hash(i + 40) * 60, n.hill);
  shape(ctx, 'M0,462Q180,440 360,462T720,456V640H0Z', n.hill);
  mist(ctx, 400, 540, n.mist, 0.42);
  for (const [x, h] of [[36, 236], [96, 180], [176, 262], [236, 190], [318, 214], [384, 168], [452, 248], [520, 190], [588, 268], [650, 196], [704, 238]]) pine(ctx, x, 520, h, n.mid, `rgba(${n.mist},0.22)`);
  shape(ctx, 'M0,492Q120,478 260,494T520,488T720,494V640H0Z', n.mid);
  mist(ctx, 460, 580, n.mist, 0.3);
  // sous-bois arrondi au pied des sapins
  for (let i = 0; i < 26; i++) clump(ctx, i * 29 + hash(i + 70) * 12, 540 + hash(i + 8) * 10, 26 + hash(i + 14) * 14, n.near, 8);
  for (let i = 0; i < 26; i++) clump(ctx, i * 29 - 3 + hash(i + 70) * 12, 533 + hash(i + 8) * 10, 15 + hash(i + 14) * 9, n.mid, 7);
  mist(ctx, 490, 580, n.mist, 0.26);
  // deux grands chênes encadrent la clairière
  for (const [x, s] of [[-6, 1], [726, -1]] as const) at(ctx, x, 0, s, 1, 0, () => {
    shape(ctx, 'M-20,-10H50Q44,120 48,250Q52,420 84,560Q96,586 120,596H-20Z', n.near);
    // celui de gauche laisse la place à la lune
    if (s > 0) shape(ctx, 'M42,372Q92,346 118,292Q122,284 128,290Q118,356 54,420Z', n.near);
    else shape(ctx, 'M40,214Q90,196 122,152Q126,146 132,150Q112,206 46,252ZM44,96Q96,92 140,58Q146,56 146,62Q116,112 46,128Z', n.near);
    shape(ctx, 'M14,30Q6,130 16,236M32,150Q28,250 36,300M8,400Q12,480 26,556M40,410Q44,500 66,560', null, 3.5, n.mid);
    // creux où dort quelqu'un
    if (s > 0) { oval(ctx, 24, 330, 17, 22, '#16233f', 4, 0, n.mid); oval(ctx, 19, 330, 3.4, 4, '#ffe9a0'); oval(ctx, 30, 330, 3.4, 4, '#ffe9a0'); oval(ctx, 19.6, 330.6, 1.6, 2.4, '#16233f'); oval(ctx, 30.6, 330.6, 1.6, 2.4, '#16233f'); }
    const tufts = s > 0 ? [[-4, -10, 58], [70, -26, 48], [128, -34, 40], [122, 282, 26], [146, 296, 18], [102, 300, 18]] : [[10, -4, 60], [86, -10, 52], [148, -16, 44], [204, -22, 34], [142, 50, 28], [168, 62, 18], [124, 144, 25], [148, 156, 16], [102, 160, 17]];
    for (const [a, b, r] of tufts) clump(ctx, a, b, r, n.near, 11);
    for (const [a, b, r] of tufts) clump(ctx, a - r * 0.1, b - r * 0.2, r * 0.66, n.mid, 8);
    for (const [a, b, r] of tufts) for (let q = 0; q < 5; q++) shape(ctx, `M${a - r * 0.4 + q * r * 0.2},${b - r * 0.2 + (q % 2) * r * 0.2}q${r * 0.08},${r * 0.1} ${r * 0.16},0`, null, 2, n.hill);
  });
  // clairière
  const g = ctx.createLinearGradient(0, 540, 0, 640);
  n.floor.forEach((c, i) => g.addColorStop(i / 2, c));
  shape(ctx, 'M0,560Q90,540 190,552T400,548T600,554T720,546V640H0Z', g);
  for (let i = 0; i < 7; i++) oval(ctx, 40 + i * 106, 572 + hash(i + 3) * 40, 60, 7, 'rgba(255,255,230,0.07)');
  for (let i = 0; i < 90; i++) {
    const x = hash(i + 60) * 720;
    const y = 556 + hash(i + 170) * 78;
    const k = 0.5 + (y - 550) / 110;
    at(ctx, x, y, k, k, 0, () => shape(ctx, 'M-9,0Q-10,-8 -14,-12Q-5,-9 -3,-2Q-4,-12 0,-18Q4,-10 3,-2Q6,-9 13,-11Q8,-5 8,0Z', i % 3 ? n.floor[1] : n.leaf));
  }
  // champignons, fougères et fleurs de nuit
  for (const [x, y, k, c] of [[92, 590, 1, '#ff9f8a'], [116, 598, 0.7, '#ff9f8a'], [318, 604, 1.1, '#a9b8ff'], [342, 612, 0.7, '#a9b8ff'], [636, 592, 1, '#ffb7d2'], [612, 602, 0.7, '#ffb7d2'], [468, 616, 0.9, '#ff9f8a']] as const) at(ctx, x, y, k, k, 0, () => {
    glow(ctx, 0, -14, 40, '255,235,200', 0.35);
    shape(ctx, 'M-5,0Q-3,-8 -4,-14H4Q3,-8 5,0Q0,3 -5,0Z', '#fbeed8', 2.4);
    shape(ctx, 'M-15,-12Q-14,-28 0,-28Q14,-28 15,-12Q0,-6 -15,-12Z', c, 2.4);
    for (const [a, b, r] of [[-6, -18, 2.4], [2, -23, 2], [8, -16, 2.2]]) oval(ctx, a, b, r, r * 0.8, '#fff7e6');
  });
  for (const [x, y, s] of [[40, 612, 1], [214, 616, 0.9], [560, 616, 1.05], [690, 606, 1]]) at(ctx, x, y, s, s, 0, () => {
    for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) at(ctx, 0, 0, 1, 1, a, () => {
      shape(ctx, 'M0,0Q-2,-20 0,-42', null, 2, n.leaf);
      for (let j = 1; j < 7; j++) for (const q of [-1, 1]) shape(ctx, `M0,${-j * 6}q${q * (8 - j)},-1 ${q * (12 - j * 1.4)},-6q${-q * 6},-1 ${-q * (12 - j * 1.4)},3Z`, n.leaf);
    });
  });
}

/** Fond de nuit ; bright : le bonus Clair de Lune dore la lune. */
export function drawForest(ctx: Ctx, level: number, time: number, bright: boolean) {
  const i = Math.floor((level - 1) / 2) % 3;
  const n = NIGHTS[i];
  backdrop(ctx, `chouette${i}`, (c) => paint(c, n));
  for (let k = 0; k < 10; k++) {
    const a = Math.sin(time * (1 + hash(k)) + k * 2);
    if (a > 0.2) { const x = 200 + hash(k + 11) * 500; const y = 18 + hash(k + 30) * 230; at(ctx, x, y, a, a, 0, () => shape(ctx, 'M0,-5Q.6,-.6 5,0Q.6,.6 0,5Q-.6,.6 -5,0Q-.6,-.6 0,-5Z', '#fffbe0')); }
  }
  // lune
  const r = bright ? 47 : 42;
  if (bright) glow(ctx, 110, 90, 150 + Math.sin(time * 3) * 8, '255,225,110', 0.7);
  scene(ctx, `lune${bright}`, (c) => {
    oval(c, 50, 50, r, r, bright ? '#ffe36b' : '#fff8dc');
    c.beginPath(); c.arc(50, 50, r, -0.6, 2.2); c.arc(38, 40, r * 0.98, 1.9, -0.32, true); c.fillStyle = bright ? 'rgba(240,170,40,0.4)' : 'rgba(214,196,150,0.4)'; c.fill();
    for (const [x, y, q] of [[-14, -14, 8], [12, 4, 6], [-8, 16, 5], [16, -18, 4]]) oval(c, 50 + x, 50 + y, q, q * 0.86, bright ? 'rgba(236,160,40,0.35)' : 'rgba(208,188,140,0.42)');
  }, 60, 40, 100, 100);
  for (let k = 0; k < 4; k++) {
    const x = mod(k * 240 + time * (5 + k), 1000) - 140;
    const y = 88 + hash(k + 5) * 120;
    const c = `rgba(${n.mist},0.3)`;
    ctx.fillStyle = c;
    ctx.beginPath();
    for (const [a, b, rx, ry] of [[0, 0, 62, 8], [24, -7, 34, 9], [-22, -5, 26, 7]]) { ctx.moveTo(x + a + rx, y + b); ctx.ellipse(x + a, y + b, rx, ry, 0, 0, TAU); }
    ctx.fill();
  }
  // lucioles lointaines
  for (let k = 0; k < 6; k++) {
    const a = 0.5 + Math.sin(time * 2 + k * 1.7) * 0.5;
    const x = 60 + hash(k + 21) * 600 + Math.sin(time * 0.6 + k) * 22;
    const y = 400 + hash(k + 33) * 130 + Math.cos(time * 0.8 + k * 2) * 14;
    oval(ctx, x, y, 6, 6, `rgba(255,236,130,${a * 0.22})`);
    oval(ctx, x, y, 2, 2, `rgba(255,246,180,${a})`);
  }
}

// ---------- la chouette ----------
const FUR = '#b98a5a';
const FUR2 = '#8a6038';
const WING = '#9a6a3e';
const CREAM = '#f3dfc0';
const BODY = 'M29.6,55C29.6,43 37,34.6 46.4,34.6C55.8,34.6 62.8,43 62.8,54.4C62.8,65 55.6,71.6 46.2,71.6C36.8,71.6 29.6,65.4 29.6,55Z';
const HEAD = 'M37.6,30C37.4,21 45,15.6 54.6,15.6C64.2,15.6 71.6,21 71.6,29.6C71.6,37.8 64.4,42.6 54.6,42.6C44.8,42.6 37.8,38 37.6,30Z';

/** Aile en deux morceaux, épaule en (0, 0), tendue vers la droite ; a : battement (-1 en bas, 1 en haut). */
function wing(ctx: Ctx, a: number, lag: number, c: string, c2: string, bars: string) {
  at(ctx, 0, 0, 1, 1, -a * 0.75, () => {
    at(ctx, 19, -3, 1, 1, -lag * 0.6, () => {
      shape(ctx, 'M-4,-6C6,-9 17,-7 27,1C24,1.4 23,3 23.4,6C20.4,4.6 18.4,5.6 18,9C15,7.4 12.6,8.4 11.6,12C8,10 2,10.6 -4,11Z', c2, 2.5);
      shape(ctx, 'M2,1L15,2M2,5L10,7', null, 1.4, bars);
    });
    shape(ctx, 'M-3,-5C5,-10 15,-11 24,-9C25,-3 23,5 19,11C15.6,9.6 12.6,11 11,14C7,12.4 2,12 -3,9Z', c, 2.5);
    shape(ctx, 'M1,-2.4C8,-6 15,-6.6 21,-5.6M3,3C8,1 14,1 19,2', null, 1.6, bars);
  });
}

export function drawOwl(ctx: Ctx, x: number, y: number, vx: number, vy: number, diving: boolean, invuln: number, time: number) {
  const dive = diving ? clamp(vy / 300, 0.3, 1) : 0;
  const up = clamp(-vy / 180, 0, 1);
  const beat = Math.sin(time * 13);
  const a = dive ? 1.35 + Math.sin(time * 30) * 0.05 : 0.18 + beat * (0.22 + up * 0.7);
  const lag = dive ? 0.5 : Math.sin(time * 13 - 0.9) * (0.25 + up * 0.7);
  const face = vx < -14 ? -1 : 1;
  if (hidden(invuln, time)) return;
  at(ctx, x, y + (dive ? 0 : -beat * (1.4 + up * 2)), face * 0.86 * (1 - dive * 0.08), 0.86 * (1 + dive * 0.12 + up * 0.04), clamp(vx / 265, -1.4, 1.4) * 0.16, () => {
    ctx.translate(-48, -45);
    // queue en éventail
    hinge(ctx, 44, 64, beat * 0.08, () => shape(ctx, 'M38,63C35,70 34,76 35,82C37.6,81.4 39,80 40,78.4C40.6,81.6 42.4,84 45,85C47.4,84 49.4,81.6 50,78.4C51.2,80 52.8,81.4 55,82C56,76 55,70 52,63Z', FUR2, 2.5));
    at(ctx, 60, 46, 1, 1, dive * 0.2, () => wing(ctx, a, lag, WING, FUR2, CREAM));
    at(ctx, 33, 46, -1, 1, dive * -0.2, () => wing(ctx, a, lag, WING, FUR2, CREAM));
    // serres, tendues vers l'avant pendant le piqué
    for (const [fx, r] of [[40, 0.1], [53, -0.1]]) at(ctx, fx, 69, 1, 1 + dive * 0.5, r + (dive ? 0 : 0.25), () => { shape(ctx, 'M0,-2V5L-3.6,8.6M0,5V9.4M0,5L3.6,8.6', null, 4.8); shape(ctx, 'M0,-2V5L-3.6,8.6M0,5V9.4M0,5L3.6,8.6', null, 2.2, '#f2b33d'); });
    shape(ctx, BODY, FUR);
    shape(ctx, 'M30.4,60.4C32.6,67 38.6,71.4 46.2,71.4C40,69.6 34.6,66 32.4,59Z', '#a5794d');
    oval(ctx, 49, 57, 10.4, 12.6, CREAM);
    shape(ctx, 'M43,50l1.6,1.6l1.6,-1.6M51.4,50l1.6,1.6l1.6,-1.6M47.2,55.4l1.6,1.6l1.6,-1.6M41.6,58l1.6,1.6l1.6,-1.6M53,58l1.6,1.6l1.6,-1.6M47.2,62.6l1.6,1.6l1.6,-1.6', null, 1.3, FUR2);
    shape(ctx, BODY, null, 2.5);
    hinge(ctx, 54.6, 40, dive * 0.12 - up * 0.08 + Math.sin(time * 1.6) * 0.03, () => {
      const ear = dive * 0.5 + Math.sin(time * 2.3) * 0.05;
      hinge(ctx, 44, 23, -ear, () => shape(ctx, 'M41,24.6C39.4,20.6 38,16.6 36.4,12.2C38.6,13 40.2,14.6 41.2,16.2C41.6,14.6 42.4,13.4 43.6,12.6C44.8,16.4 46,19.8 47.6,22.4Z', FUR, 2.4));
      hinge(ctx, 65, 23, ear, () => shape(ctx, 'M62.4,21.4C64.6,17.6 67,14 70.6,10.6C70.6,12.4 70.2,13.8 69.6,15C71,14.4 72.4,14.2 73.6,14.6C72.4,18.4 70.8,21.6 68.6,24.4Z', FUR, 2.4));
      shape(ctx, HEAD, FUR, 2.5);
      for (const [ex, ey, r] of [[49.4, 29.8, 8.6], [62.2, 29.2, 7.8]]) { oval(ctx, ex, ey, r, r, FUR2); }
      for (const [ex, ey, r] of [[49.4, 29.8, 7.6], [62.2, 29.2, 6.8]]) oval(ctx, ex, ey, r, r, '#fbefd9');
      shape(ctx, 'M53.6,21.4L55.6,24.2L57.4,21.2', null, 1.4, FUR2);
      shine(ctx, 43.4, 20.4, 3, 1.3, -30);
      blush(ctx, 45.4, 36.4, 0.95);
      blush(ctx, 66, 35.8, 0.8);
      eyes(ctx, [[49.6, 29.8, 1.6], [62.2, 29.2, 1.42]], invuln > 1.1 ? 'ouch' : 'open', time);
      if (dive) shape(ctx, 'M43.4,24.6L52,26.2M67.6,24L60,25.8', null, 2);
      shape(ctx, 'M54,32.2C54.4,30.4 58.8,30.4 59.2,32.2C59.2,34.2 57.8,35.8 56.6,36.4C55.4,35.8 54,34.2 54,32.2Z', '#f0a830', 1.6);
    });
  });
}

/** Rapace gris-bleu, tourné vers la droite ; k grossit, king en fait l'Aigle Royal. */
function raptor(ctx: Ctx, time: number, king: boolean, dazed: boolean) {
  const [c, c2, belly] = king ? ['#a8632c', '#7c431c', '#e8b777'] : ['#7288ad', '#50658c', '#e4ebf4'];
  const beat = Math.sin(time * (king ? 8 : 11));
  const a = dazed ? -0.5 : 0.35 + beat * 0.65;
  const lag = Math.sin(time * (king ? 8 : 11) - 0.9) * 0.7;
  at(ctx, 5, -3, 0.96, 0.9, 0.1, () => wing(ctx, a, lag, c2, c2, belly));
  shape(ctx, 'M-15,-1C-22,-4 -30,-5 -36,-3L-32.6,1L-37,5L-31.6,7.6L-33,12C-26,12 -19,9 -14,6Z', c2, 2.5);
  shape(ctx, 'M-19,3C-16,-7 -4,-11 8,-9C18,-7 21,1 17,8C11,15 -14,14 -19,3Z', c, 2.5);
  shape(ctx, 'M-12,9C-4,4 8,3 17.6,6C12,14 -4,14.6 -12,9Z', belly);
  shape(ctx, 'M-4,9.4l2,1.6l2,-1.8M4,8.6l2,1.6l2,-1.8', null, 1.3, c2);
  shape(ctx, 'M-19,3C-16,-7 -4,-11 8,-9C18,-7 21,1 17,8C11,15 -14,14 -19,3Z', null, 2.5);
  shape(ctx, 'M-2,13v4l-3,2M-2,17l3,2M5,13v4l-3,2M5,17l3,2', null, 4.8);
  shape(ctx, 'M-2,13v4l-3,2M-2,17l3,2M5,13v4l-3,2M5,17l3,2', null, 2.2, '#f0a830');
  at(ctx, 17, -8, 1, 1, dazed ? Math.sin(time * 6) * 0.2 : beat * 0.05, () => {
    shape(ctx, 'M-9,-7L-15,-12L-7,-11.6L-9,-17L-1,-11Z', king ? '#fff4dc' : c2, 2.2);
    oval(ctx, 0, 0, 11.6, 10.8, king ? '#fff4dc' : c, 2.5);
    if (!king) shape(ctx, 'M-4,8.6C-2,3 6,1 11,2C10.4,7 4,11.4 -4,8.6Z', belly);
    shape(ctx, 'M8,-2.6C13,-5 19,-2.4 18.6,4.6C16.4,3 13,3.6 9,3.4C7.4,2 7,-1 8,-2.6Z', '#ffc23d', 2.1);
    blush(ctx, -2.6, 4.4, 0.9);
    eyes(ctx, [[2.6, -1.6, 1]], dazed ? 'ouch' : 'open', time + 1.3);
    if (!dazed) shape(ctx, 'M-1.4,-7L6.6,-4.8', null, 2);
    shine(ctx, -4.4, -6.4, 2.8, 1.2, -35);
    if (king) crown(ctx, -2, -10, 0.56, -0.16);
  });
  at(ctx, -3, -4, -1.05, 1, -0.1, () => wing(ctx, a, lag, c, c2, belly));
}

export function drawHawk(ctx: Ctx, x: number, y: number, vx: number, stun: number, time: number) {
  at(ctx, x, y + (stun > 0 ? Math.sin(time * 3) * 3 : 0), vx >= 0 ? 0.92 : -0.92, 0.92, stun > 0 ? 0.25 : 0, () => raptor(ctx, time, false, stun > 0));
  if (stun > 0) dizzy(ctx, x + (vx >= 0 ? 14 : -14), y - 24, 13, time);
}
export function drawEagle(ctx: Ctx, x: number, y: number, vx: number, invuln: number, time: number) {
  if (!hidden(invuln, time)) at(ctx, x, y, vx >= 0 ? 1.5 : -1.5, 1.5, 0, () => raptor(ctx, time, true, invuln > 0.2));
}

/** Boule de ronces de rayon r, avec ses mûres. */
export function drawBramble(ctx: Ctx, x: number, y: number, r: number, time: number) {
  at(ctx, x, y, r / 22, r / 22, Math.sin(time * 0.9 + x) * 0.12, () => {
    let d = '';
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU;
      const p = (k: number, e: number) => `${(Math.cos(a + e) * k).toFixed(1)},${(Math.sin(a + e) * k).toFixed(1)}`;
      d += `${i ? 'L' : 'M'}${p(17.5, -0.18)}L${p(25.5, 0)}L${p(17.5, 0.18)}`;
    }
    shape(ctx, `${d}Z`, '#6f9a45', 2.6);
    oval(ctx, 2, 4, 15, 13, 'rgba(40,60,40,0.24)');
    shape(ctx, 'M-14,-3C-9,-16 9,-16 14,-4C17,8 5,16 -5,12C-13,8 -10,-4 0,-5C8,-5 9,4 2,6', null, 6.6);
    shape(ctx, 'M-14,-3C-9,-16 9,-16 14,-4C17,8 5,16 -5,12C-13,8 -10,-4 0,-5C8,-5 9,4 2,6', null, 3.4, '#a7c861');
    for (const [bx, by] of [[-9, 8], [10, -9], [9, 10]]) {
      oval(ctx, bx, by, 5, 5, '#c23f7c', 2);
      shine(ctx, bx - 1.6, by - 1.8, 1.7, 1.2, -30, 0.8);
    }
  });
}

/** Petite luciole amie. */
export function drawFirefly(ctx: Ctx, x: number, y: number, time: number) {
  const yy = y + Math.sin(time * 5.2) * 3;
  glow(ctx, x, yy + 3, 30 + Math.sin(time * 7) * 4, '255,226,90', 0.75);
  at(ctx, x, yy, 1.05, 1.05, Math.sin(time * 3) * 0.1, () => {
    const f = Math.sin(time * 34) * 0.35;
    for (const s of [-1, 1]) at(ctx, s * 3, -2, s, 1, 0, () => oval(ctx, 6, -3 - f * 4, 7.4, 3.8, 'rgba(232,248,255,0.85)', 1.4, -0.5 + f));
    oval(ctx, 0, 6, 5.4, 6.6, '#ffe45c', 1.9);
    shape(ctx, 'M-4.6,4.6Q0,6.4 4.6,4.6M-4.8,8.4Q0,10.2 4.8,8.4', null, 1.1, '#d99a1e');
    shape(ctx, 'M-2,-10Q-4,-15 -7,-15M2,-10Q4,-15 7,-15', null, 1.6);
    oval(ctx, 0, -4.4, 6.8, 6.2, '#7a5a86', 1.9);
    eyes(ctx, [[-2.4, -4.4, 0.62], [2.8, -4.4, 0.62]], 'open', time + 2);
    blush(ctx, -4.4, -1.8, 0.45);
    blush(ctx, 4.8, -1.8, 0.45);
  });
}

/** Proie : une petite souris qui remue dans l'herbe, ou un ver luisant doré. L'onde au sol garde sa taille. */
export function drawPrey(ctx: Ctx, x: number, phase: number, golden: boolean, time: number) {
  const pulse = (Math.sin(phase) + 1) * 0.5;
  const rgb = golden ? '255,226,90' : '226,240,255';
  if (golden) glow(ctx, x, 556, 58, rgb, 0.6);
  oval(ctx, x, 565, 16 + pulse * 18, 6 + pulse * 5, `rgba(${rgb},0.16)`, 3, 0, `rgba(${rgb},0.95)`);
  oval(ctx, x, 565, 30 + pulse * 18, 11 + pulse * 5, null, 1.8, 0, `rgba(${rgb},${0.55 - pulse * 0.4})`);
  const hop = Math.abs(Math.sin(phase * 0.5)) * 5;
  at(ctx, x, 562 - hop, 1.08, 1.08, Math.sin(phase * 0.5) * 0.12, () => {
    if (golden) {
      const f = Math.sin(time * 30) * 0.3;
      for (const s of [-1, 1]) oval(ctx, s * 8, -13, 8, 4.4, 'rgba(255,255,240,0.85)', 1.6, s * (-0.6 + f));
      oval(ctx, 0, -3, 7.4, 8, '#ffd83d', 2.2);
      shape(ctx, 'M-6.4,-3.4Q0,-1 6.4,-3.4M-6,1Q0,3.4 6,1', null, 1.4, '#d98f1e');
      oval(ctx, 0, -12.6, 7, 6.4, '#ffeb8c', 2.2);
    } else {
      shape(ctx, 'M6,0Q18,2 20,-6', null, 4.4); shape(ctx, 'M6,0Q18,2 20,-6', null, 1.8, '#eab0b8');
      oval(ctx, 0, -2, 9, 6.6, '#a99a96', 2.2);
      for (const s of [-1, 1]) { oval(ctx, s * 7, -14.6, 5, 5, '#a99a96', 2.2); oval(ctx, s * 7, -14.4, 2.6, 2.8, '#f3b6c0'); }
      oval(ctx, 0, -9, 8.4, 7.2, '#b9aaa5', 2.2);
      oval(ctx, 0, -6, 1.5, 1.1, '#e8788c');
    }
    const ey = golden ? -12.8 : -9.8;
    eyes(ctx, [[-3, ey, 0.72], [3.2, ey, 0.72]], 'open', time + x);
    blush(ctx, -5.2, ey + 3.4, 0.5);
    blush(ctx, 5.4, ey + 3.4, 0.5);
  });
  // herbes qui la cachent à moitié
  const sway = Math.sin(phase * 2) * 0.14;
  for (const [dx, k] of [[-13, 0.9], [12, 0.8], [0, 0.62]]) at(ctx, x + dx, 571, k, k, sway, () => shape(ctx, 'M-9,0Q-11,-8 -15,-13Q-5,-10 -3,-2Q-4,-13 0,-19Q4,-11 3,-2Q6,-10 14,-12Q9,-5 9,0Z', golden ? '#a7c94e' : '#5da283', 1.8, INK));
}
