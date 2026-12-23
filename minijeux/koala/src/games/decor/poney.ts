// Paddock en Rythme : fête du soir au manège, pistes sombres et calmes pour que les notes se voient d'un coup d'œil.
import { drawEquine, FOAL, PONY } from './ecurie';
import { at, glow, hash, INK, mod, oval, shape, shine, TAU, wash, type Ctx, type Mood } from './encre';
import { backdrop } from './pinceaux';

interface Eve { sky: string[]; hill: [string, string]; grass: [string, string, string]; track: [string, string]; stars: boolean }
const EVES: Eve[] = [
  { sky: ['#8fb8ec', '#f5c4d8', '#ffe1b0'], hill: ['#b9a5d6', '#8fb48a'], grass: ['#8cc873', '#5f9f62', '#3f7550'], track: ['#4a2f66', '#33204c'], stars: false },
  { sky: ['#7a6cc4', '#e58fb5', '#ffc08e'], hill: ['#a07cbc', '#7a8a86'], grass: ['#7fae6c', '#547f5e', '#38594e'], track: ['#46285c', '#2d1a44'], stars: false },
  { sky: ['#28306e', '#5a4c9c', '#b87fb8'], hill: ['#5d5596', '#4a6a80'], grass: ['#5c9272', '#3f6d63', '#2a4a50'], track: ['#352a5e', '#221a42'], stars: true },
];
const BULBS = ['#ffd84a', '#ff8fb8', '#7fd3ff', '#a8e67a'];
const bulb = (i: number): [number, number] => { const u = mod(i, 6) / 6; return [i * 40 - 20, 14 + Math.sin(u * Math.PI) * 20]; };

function daisy(ctx: Ctx, x: number, y: number, k: number, c: string) {
  at(ctx, x, y, k, k, hash(x) * 3, () => {
    for (let i = 0; i < 6; i++) at(ctx, 0, 0, 1, 1, (i * TAU) / 6, () => oval(ctx, 0, -5, 2.8, 4, c));
    oval(ctx, 0, 0, 2.8, 2.8, '#ffd84a');
  });
}

function paint(ctx: Ctx, e: Eve, lanes: readonly number[], colors: readonly string[]) {
  wash(ctx, 0, 118, e.sky);
  if (e.stars) for (let i = 0; i < 60; i++) oval(ctx, hash(i) * 720, hash(i + 30) * 80, 0.6 + hash(i + 7), 0.6 + hash(i + 7), 'rgba(255,250,220,0.85)');
  glow(ctx, 505, 84, 150, '255,240,190', 0.8);
  if (!e.stars) oval(ctx, 505, 78, 22, 22, '#fff3c8');
  else { oval(ctx, 505, 54, 15, 15, '#fff6d6'); oval(ctx, 511, 50, 12.4, 12.4, e.sky[1]); }
  for (const [x, y, k] of [[150, 40, 1], [262, 58, 0.7], [600, 48, 0.9], [30, 62, 0.9]]) for (const [a, b, r] of [[-16, 3, 9], [0, 0, 13], [15, 3, 10]]) oval(ctx, x + a * k, y + b * k, r * k * 1.4, r * k * 0.8, 'rgba(255,255,255,0.4)');
  shape(ctx, 'M0,92Q80,58 170,82T340,76T520,86T720,70V130H0Z', e.hill[0]);
  shape(ctx, 'M0,104Q120,82 250,98T480,94T720,98V130H0Z', e.hill[1]);
  for (let i = 0; i < 9; i++) { const x = hash(i + 2) * 720; oval(ctx, x, 96, 10, 13, e.hill[1]); }
  // grange rouge et pommier
  at(ctx, 196, 112, 0.78, 0.78, 0, () => {
    shape(ctx, 'M-46,0V-38L0,-66L46,-38V0Z', '#d8604e', 2.8);
    shape(ctx, 'M20,-54L46,-38V0H30V-40Z', 'rgba(80,20,30,0.22)');
    shape(ctx, 'M-54,-34L0,-68L54,-34', null, 9); shape(ctx, 'M-54,-34L0,-68L54,-34', null, 4.6, '#fff1dc');
    shape(ctx, 'M-15,0V-30H15V0Z', '#a8443c', 2.6); shape(ctx, 'M-15,0L15,-30M15,0L-15,-30', null, 2.6, '#fff1dc');
    oval(ctx, 0, -44, 6.6, 6.6, '#ffe6a0', 2.4);
  });
  at(ctx, 566, 114, 0.8, 0.8, 0, () => {
    shape(ctx, 'M-6,0Q-3,-20 -5,-34H5Q3,-20 7,0Z', '#8a5a38', 2.6);
    shape(ctx, 'M-32,-40Q-36,-56 -20,-60Q-14,-78 4,-72Q22,-76 26,-58Q40,-50 32,-36Q24,-26 10,-30Q-4,-22 -14,-30Q-28,-28 -32,-40Z', e.grass[0], 2.6);
    shape(ctx, 'M-28,-38Q-14,-32 -6,-36Q8,-32 20,-38Q28,-38 32,-44Q34,-28 14,-29Q-4,-22 -14,-30Q-26,-28 -28,-38Z', e.grass[1]);
    for (const [x, y] of [[-16, -48], [4, -58], [18, -46], [0, -40]]) oval(ctx, x, y, 4, 4, '#f0605a', 1.6);
  });
  // barrière blanche, puis pré
  shape(ctx, 'M-10,98H730M-10,108H730', null, 6.4); shape(ctx, 'M-10,98H730M-10,108H730', null, 3, '#fff8ec');
  for (let x = 8; x < 720; x += 44) shape(ctx, `M${x - 4},118V92L${x},88L${x + 4},92V118Z`, '#fff8ec', 2);
  const g = ctx.createLinearGradient(0, 108, 0, 640);
  e.grass.forEach((c, i) => g.addColorStop(i / 2, c));
  shape(ctx, 'M0,114Q180,109 360,112T720,113V640H0Z', g);
  shape(ctx, 'M150,120Q360,108 570,120Q360,130 150,120Z', '#e9c793');
  for (let i = 0; i < 120; i++) {
    const x = hash(i + 41) * 720;
    const y = 134 + hash(i + 77) * 500;
    at(ctx, x, y, 0.7, 0.7, 0, () => shape(ctx, 'M-8,0Q-9,-7 -13,-11Q-5,-8 -3,-2Q-4,-11 0,-16Q4,-9 3,-2Q6,-8 12,-10Q8,-5 8,0Z', i % 2 ? e.grass[0] : e.grass[2]));
  }
  for (let i = 0; i < 46; i++) daisy(ctx, hash(i + 300) * 720, Math.abs(hash(i + 300) * 720 - 360) < 250 ? 540 + hash(i + 9) * 94 : 140 + hash(i + 9) * 480, 0.7 + hash(i) * 0.5, ['#fff', '#ffc4da', '#ffe48f'][i % 3]);
  // obstacles et bottes de foin au bord du manège
  for (const [x, y, k] of [[64, 250, 1], [656, 330, 1], [360, 604, 1]] as const) at(ctx, x, y, k, k, 0, () => {
    oval(ctx, 0, 6, 54, 8, 'rgba(30,20,50,0.25)');
    for (const [q, c] of [[-8, '#ff8fb8'], [-24, '#7fd3ff']] as const) { shape(ctx, `M-38,${q}H38`, null, 11); shape(ctx, `M-38,${q}H38`, null, 6.6, '#fff8ec'); for (const a of [-28, 0, 28]) shape(ctx, `M${a - 6},${q}h12`, null, 6.6, c); }
    for (const a of [-42, 42]) { shape(ctx, `M${a - 6},6V-38Q${a},-46 ${a + 6},-38V6Z`, '#fff8ec', 2.5); daisy(ctx, a, -40, 1.1, '#ffc4da'); }
  });
  for (const [x, y] of [[58, 440], [664, 184], [662, 540]]) at(ctx, x, y, 1, 1, 0, () => {
    oval(ctx, 0, 20, 36, 7, 'rgba(30,20,50,0.25)');
    ctx.beginPath(); ctx.roundRect(-30, -20, 60, 40, 9); ctx.fillStyle = '#f0c65c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    shape(ctx, 'M-22,-10l14,3M4,-12l16,2M-20,4l12,-2M6,2l14,3M-12,13l14,-2', null, 2, '#cf9a34');
    shape(ctx, 'M-14,-20V20M14,-20V20', null, 3, '#c25b4c');
  });
  // trois pistes de velours, bordées de blanc
  lanes.forEach((x, i) => {
    ctx.beginPath(); ctx.roundRect(x - 73, 130, 146, 396, 18); ctx.fillStyle = 'rgba(25,12,40,0.28)'; ctx.fill();
    ctx.beginPath(); ctx.roundRect(x - 73, 124, 146, 396, 18);
    const t = ctx.createLinearGradient(0, 124, 0, 520);
    e.track.forEach((c, k) => t.addColorStop(k, c));
    ctx.fillStyle = t; ctx.fill();
    ctx.globalAlpha = i === 1 ? 0.07 : 0.13; ctx.fillStyle = colors[i]; ctx.fill();
    ctx.globalAlpha = 0.1;
    for (let y = 164; y < 420; y += 42) shape(ctx, `M${x - 20},${y}L${x},${y + 14}L${x + 20},${y}`, null, 7, colors[i]);
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.roundRect(x - 71, 126, 142, 392, 16); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#fff4e4'; ctx.lineWidth = 3.2; ctx.stroke();
  });
  // guirlande d'ampoules
  let d = 'M-20,14';
  for (let i = 0; i < 4; i++) d += `Q${100 + i * 240},54 ${220 + i * 240},14`;
  shape(ctx, d, null, 2.4);
  for (let i = 0; i < 20; i++) { const [x, y] = bulb(i); shape(ctx, `M${x - 2.4},${y}h4.8v4h-4.8z`, INK); oval(ctx, x, y + 9, 5, 6, BULBS[i % 4], 2); }
}

/** Manège, puis piste éclairée là où l'enfant appuie ; fever : arc-en-ciel et lampions qui dansent. */
export function drawPaddock(ctx: Ctx, level: number, time: number, fever: boolean, lanes: readonly number[], colors: readonly string[], flash: readonly number[], strikeY: number, labels: readonly string[]) {
  const i = Math.floor((level - 1) / 2) % 3;
  backdrop(ctx, `poney${i}`, (c) => paint(c, EVES[i], lanes, colors));
  if (fever) ['#ff7a7a', '#ffb35c', '#ffe45c', '#7fdc8a', '#6fc4ff', '#b894ff'].forEach((c, k) => { ctx.beginPath(); ctx.arc(360, 128, 200 - k * 8, Math.PI * 1.04, Math.PI * 1.96); ctx.strokeStyle = c; ctx.globalAlpha = 0.75; ctx.lineWidth = 8; ctx.stroke(); ctx.globalAlpha = 1; });
  for (let k = 0; k < 20; k++) if (mod(Math.floor(time * (fever ? 1.2 : 0.35)) + k, 4) === 0) { const [x, y] = bulb(k); oval(ctx, x, y + 9, 14, 14, 'rgba(255,240,170,0.4)'); oval(ctx, x, y + 9, 3, 3.6, '#fff'); }

  lanes.forEach((x, k) => {
    if (flash[k] > 0) {
      ctx.save();
      ctx.beginPath(); ctx.roundRect(x - 69, 128, 138, 388, 14); ctx.clip();
      ctx.globalAlpha = Math.min(1, flash[k]) * 0.34; ctx.fillStyle = colors[k]; ctx.fill();
      ctx.restore();
    }
  });
  // ruban d'arrivée
  const bar = `M${lanes[0] - 78},${strikeY}H${lanes[2] + 78}`;
  shape(ctx, bar, null, 6);
  shape(ctx, bar, null, 2.6, fever ? '#ffe45c' : '#fff4e4');
  lanes.forEach((x, k) => {
    const on = flash[k] > 0;
    oval(ctx, x, strikeY, 32, 32, on ? '#6b4a88' : '#2a1a40', 9);
    oval(ctx, x, strikeY, 32, 32, null, 4.6, 0, colors[k]);
    if (on) oval(ctx, x, strikeY, 38, 38, null, 3, 0, `rgba(255,255,255,${Math.min(1, flash[k]) * 0.7})`);
    ctx.globalAlpha = 0.4; arrow(ctx, x, strikeY, k, colors[k], 0); ctx.globalAlpha = 1;
    ctx.font = '700 16px Andika, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round'; ctx.lineWidth = 3.4; ctx.strokeStyle = '#1f1230'; ctx.strokeText(labels[k], x, 508);
    ctx.fillStyle = colors[k]; ctx.fillText(labels[k], x, 508);
  });
}
/** Flèche de la piste : gauche, haut, droite. */
function arrow(ctx: Ctx, x: number, y: number, lane: number, c: string, w: number) {
  at(ctx, x, y, 1, 1, (lane - 1) * (Math.PI / 2), () => shape(ctx, 'M0,-13L12,1H5.4V11H-5.4V1H-12Z', c, w));
}

export type NoteKind = 'normal' | 'thorn' | 'golden' | 'heart' | 'shield';
/** Ruban à tenir, de topY à bottomY. */
export function drawRibbon(ctx: Ctx, x: number, topY: number, bottomY: number, color: string, holding: boolean, time: number) {
  const h = bottomY - topY;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x - 13, topY, 26, h, 13);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = holding ? '#fff3a6' : color; ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  ctx.clip();
  shape(ctx, `M${x - 7},${topY + 8}V${bottomY}`, null, 3.4, 'rgba(255,255,255,0.5)');
  if (holding) for (let k = 0; k < 5; k++) { const y = bottomY - mod(time * 26 + k * 31, Math.max(1, h)); oval(ctx, x + Math.sin(k * 2 + time) * 7, y, 2.4, 2.4, '#ffb02e'); }
  ctx.restore();
  if (h >= 84) at(ctx, x, (topY + bottomY) / 2, 1, 1, -Math.PI / 2, () => {
    ctx.fillStyle = INK; ctx.font = '700 13px Andika, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(holding ? 'Tiens bon ♪' : 'Garde le doigt', 0, 0);
  });
}
/** Note : grosse pastille bombée, flèche blanche ; ronce rouge à piquants à laisser passer. */
export function drawNote(ctx: Ctx, x: number, y: number, lane: number, kind: NoteKind, color: string, missed: boolean, time: number) {
  const r = kind === 'normal' ? 25 : 27;
  if (kind === 'thorn' && !missed) at(ctx, x, y, 1, 1, Math.sin(time * 2) * 0.12, () => {
    let d = '';
    for (let i = 0; i < 12; i++) { const p = (q: number, e: number) => `${(Math.cos((i / 12) * TAU + e) * q).toFixed(1)},${(Math.sin((i / 12) * TAU + e) * q).toFixed(1)}`; d += `${i ? 'L' : 'M'}${p(22, -0.17)}L${p(32, 0)}L${p(22, 0.17)}`; }
    shape(ctx, `${d}Z`, '#b52338', 3);
  });
  oval(ctx, x, y, r - (kind === 'thorn' ? 5 : 0), r - (kind === 'thorn' ? 5 : 0), color, 3.4);
  if (kind === 'golden' && !missed) oval(ctx, x, y, r + 3.4, r + 3.4, null, 2.4, 0, '#fff');
  if (kind !== 'thorn') { ctx.beginPath(); ctx.arc(x, y, r - 5, 0.35, 2.3); ctx.strokeStyle = 'rgba(60,20,50,0.2)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke(); }
  if (kind === 'normal' || missed) arrow(ctx, x, y, lane, '#fff', 3);
  else if (kind === 'thorn') { shape(ctx, `M${x - 8},${y - 8}l16,16m0,-16l-16,16`, null, 9.4); shape(ctx, `M${x - 8},${y - 8}l16,16m0,-16l-16,16`, null, 5, '#fff'); }
  else {
    const p = 1.75 + Math.sin(time * 5) * 0.1;
    at(ctx, x, y, p, p, 0, () => shape(ctx, kind === 'heart' ? 'M0,7C-9,1 -8,-6 -4,-6Q-1,-6 0,-3Q1,-6 4,-6C8,-6 9,1 0,7Z' : kind === 'shield' ? 'M0,-7.5Q4,-5 7,-5Q7,4 0,8Q-7,4 -7,-5Q-4,-5 0,-7.5Z' : 'M0,-8L2.3,-2.8L8,-2.3L3.7,1.5L5,7L0,4L-5,7L-3.7,1.5L-8,-2.3L-2.3,-2.8Z', '#fff', 1.9));
  }
  if (kind !== 'thorn') shine(ctx, x - r * 0.42, y - r * 0.56, 6.4, 3.4, -35, 0.7);
}

export function drawPony(ctx: Ctx, x: number, y: number, bob: number, mood: Mood) {
  oval(ctx, x - 2, y + 34, 32, 4.4, 'rgba(60,30,40,0.25)');
  at(ctx, x, y + 34 - Math.abs(Math.sin(bob)) * 4, 1.02, 1.02 + Math.sin(bob * 2) * 0.015, Math.sin(bob) * 0.02, () => { ctx.translate(-47, -74); drawEquine(ctx, PONY, { phase: bob, run: 0.9, mood, time: bob / 7 }); });
}
export function drawFoal(ctx: Ctx, x: number, y: number, bob: number, face: number, mood: Mood) {
  oval(ctx, x, y + 28, 20, 3.2, 'rgba(60,30,40,0.25)');
  at(ctx, x, y + 28 - Math.abs(Math.sin(bob * 1.3)) * 4, face * 0.66, 0.66, 0, () => { ctx.translate(-47, -74); drawEquine(ctx, FOAL, { phase: bob * 1.3, run: 1, mood, time: bob / 7 + 1 }); });
}
