// Chat sur les Toits : une nuit douce sur les toits de zinc, fenêtres allumées et cheminées de brique.
import { drawSpeedStreaks } from '../bonusVisuals';
import type { ChatState } from '../engines/stealthParkGames';
import { vertical } from '../more/panda';
import { blinks, cheeks, dizzy, drawBete, eyes, ghost, halo, hash, INK, limb, mouth, oval, shape, stamp, star, tube, twitch, type Ctx, type Look, type Mood } from './betes';
import { backdrop } from './pinceaux';

const LINE = '#2b2148';
/** Ciel (haut, milieu, bas), lointain, milieu, façades (fond, devant), zinc (ombre, corps, lumière). */
const NIGHTS = [
  ['#1b2358', '#3f4c94', '#8d86c4', '#4a5196', '#3a4082', '#3d4384', '#5a5f9e', '#6473a6', '#8c9ccb', '#dbe6ff'],
  ['#2a1e5a', '#5f4796', '#c088bf', '#5f4d97', '#4b3d84', '#4a3f82', '#6d5a9c', '#7469a8', '#a194cc', '#efe2ff'],
  ['#12304f', '#2d6480', '#7fb3b0', '#356a86', '#28556f', '#2c5672', '#477892', '#4f8097', '#80adbd', '#dcf6f4'],
  ['#3a2458', '#8c4d86', '#f0a08c', '#7d4a83', '#613a72', '#603c72', '#87557f', '#8a6590', '#b993b3', '#ffe6e0'],
  ['#131a48', '#2f3c86', '#6a7cc8', '#38458c', '#2b3676', '#2f3a78', '#4a5794', '#55679f', '#7f93c6', '#d6e4ff'],
  ['#1a1748', '#4a3a8c', '#a58ad4', '#4d428c', '#3d3478', '#40387a', '#625594', '#6d649f', '#9d93c9', '#f1eaff'],
];

function windowAt(ctx: Ctx, x: number, y: number, w: number, h: number, on: boolean, dim: number, n: number) {
  ctx.fillStyle = 'rgba(30,24,70,0.4)';
  ctx.beginPath(); ctx.roundRect(x - 2.5, y - 2.5, w + 5, h + 5, [w * 0.4, w * 0.4, 2, 2]); ctx.fill();
  ctx.fillStyle = on ? vertical(ctx, y, y + h, ['#ffe9ae', '#ffbf6b']) : '#252a5c';
  ctx.globalAlpha = on ? dim : 0.75;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, [w * 0.38, w * 0.38, 1, 1]); ctx.fill();
  if (on && n % 3 === 0) { // rideaux
    ctx.fillStyle = 'rgba(225,110,96,0.6)';
    ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.quadraticCurveTo(x + w * 0.4, y + h * 0.4, x, y + h * 0.8); ctx.moveTo(x + w, y + 2); ctx.quadraticCurveTo(x + w * 0.6, y + h * 0.4, x + w, y + h * 0.8); ctx.fill();
  }
  ctx.strokeStyle = on ? 'rgba(120,66,60,0.75)' : 'rgba(130,140,200,0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h * 0.45); ctx.lineTo(x + w, y + h * 0.45); ctx.stroke();
  ctx.globalAlpha = 1;
}

function facade(ctx: Ctx, x: number, y: number, w: number, h: number, c: string, seed: number, dim: number, front = false) {
  ctx.fillStyle = vertical(ctx, y, y + h, [c, c, front ? '#3c3a72' : c]);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(20,16,60,0.28)';
  ctx.fillRect(x, y, w, 12);
  ctx.fillRect(x + w - 9, y, 9, h);
  const ww = front ? 19 : 15;
  const wh = front ? 32 : 25;
  const n = Math.floor(w / (front ? 42 : 40));
  const step = w / n;
  for (let row = 0; row * (wh + 24) + 20 < h; row++) for (let i = 0; i < n; i++) {
    const wx = x + step * (i + 0.5) - ww / 2;
    const wy = y + 22 + row * (wh + 24);
    const k = hash(seed + i * 3.7 + row * 11);
    windowAt(ctx, wx, wy, ww, wh, k > 0.52, dim, Math.floor(k * 100));
    if (front || k > 0.8) { // balcon et jardinière
      ctx.strokeStyle = 'rgba(28,22,66,0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wx - 5, wy + wh - 8); ctx.lineTo(wx + ww + 5, wy + wh - 8);
      for (let b = -4; b <= ww + 5; b += 4.6) { ctx.moveTo(wx + b, wy + wh - 8); ctx.lineTo(wx + b, wy + wh + 2); }
      ctx.stroke();
      ctx.fillStyle = 'rgba(24,20,60,0.6)';
      ctx.fillRect(wx - 6, wy + wh + 1, ww + 12, 3);
      if (k > 0.86) for (let b = 0; b < 4; b++) oval(ctx, wx + b * 5.4, wy + wh - 9, 3.4, 3, b % 2 ? '#5f9a7d' : '#4d8570');
    }
  }
}

/** Bord de toit : le dessus, clair, est exactement la ligne où l'on marche. */
function roof(ctx: Ctx, p: { x: number; y: number; w: number; h: number }, zinc: string[]) {
  const [dark, body, light] = zinc;
  const big = p.h > 40;
  const x0 = Math.max(-8, p.x - 7);
  const x1 = Math.min(728, p.x + p.w + 7);
  const h = big ? 21 : 14;
  ctx.fillStyle = 'rgba(20,16,60,0.3)';
  ctx.fillRect(x0 + 8, p.y + h, x1 - x0 - 16, 12);
  // tuiles en écailles, sous le zinc
  ctx.beginPath();
  for (let x = x0 + 9; x < x1 - 8; x += 13) { ctx.moveTo(x - 6.5, p.y + h - 4); ctx.lineTo(x - 6.5, p.y + h + 3); ctx.arc(x, p.y + h + 3, 6.5, Math.PI, 0, true); ctx.lineTo(x + 6.5, p.y + h - 4); }
  ctx.fillStyle = '#b0604f';
  ctx.fill();
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = vertical(ctx, p.y, p.y + h, [body, dark]);
  ctx.beginPath(); ctx.roundRect(x0, p.y, x1 - x0, h, 5); ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(43,33,72,0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = Math.ceil(x0 / 26) * 26 + 9; x < x1 - 6; x += 26) { ctx.moveTo(x, p.y + 5); ctx.lineTo(x, p.y + h - 2); }
  ctx.stroke();
  ctx.fillStyle = light;
  ctx.beginPath(); ctx.roundRect(x0 + 2.4, p.y + 1.4, x1 - x0 - 4.8, 4, 2); ctx.fill();
}

function chimney(ctx: Ctx, c: { x: number; y: number; w: number; h: number }) {
  const { x, y, w, h } = c;
  // l'ombre où se cacher
  const veil = ctx.createRadialGradient(x + w / 2, y + h, 8, x + w / 2, y + h, 46);
  veil.addColorStop(0, 'rgba(16,10,50,0.72)');
  veil.addColorStop(0.6, 'rgba(16,10,50,0.5)');
  veil.addColorStop(1, 'rgba(16,10,50,0)');
  ctx.fillStyle = veil;
  ctx.fillRect(x - 24, y + h - 46, w + 48, 46);
  for (const [px, pw] of [[x + 8, 12], [x + w - 21, 13]]) {
    shape(ctx, `M${px},${y + 3}L${px + 1.5},${y - 11}H${px + pw - 1.5}L${px + pw},${y + 3}Z`, '#d9825c', 2.4, LINE);
    shape(ctx, `M${px - 1},${y - 11}H${px + pw + 1}`, null, 4.6, LINE);
    shape(ctx, `M${px - 0.4},${y - 11}H${px + pw + 0.4}`, null, 1.8, '#f0a87c');
  }
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#c8745a');
  g.addColorStop(0.45, '#b2604e');
  g.addColorStop(1, '#8a4550');
  ctx.fillStyle = g;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(x, y + 8, w, h - 8, 2); ctx.fill(); ctx.stroke();
  // briques
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(70,30,60,0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let r = 0; r < 7; r++) {
    const by = y + 17 + r * 8.6;
    ctx.moveTo(x, by); ctx.lineTo(x + w, by);
    for (let bx = x + (r % 2 ? 7 : 14); bx < x + w; bx += 14) { ctx.moveTo(bx, by); ctx.lineTo(bx, by + 8.6); }
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,220,190,0.24)';
  for (const [bx, r] of [[2, 1], [16, 3], [9, 5]]) ctx.fillRect(x + bx, y + 18.5 + r * 8.6, 11, 5.6);
  ctx.restore();
  ctx.fillStyle = '#c9b8c6';
  ctx.beginPath(); ctx.roundRect(x - 5, y, w + 10, 11, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.roundRect(x - 2, y + 2, w + 2, 2.8, 1.4); ctx.fill();
}

function paintNight(ctx: Ctx, s: ChatState, level: number) {
  const [a, b, c, far, mid, back1, front, ...zinc] = NIGHTS[Math.min(6, Math.max(1, level)) - 1];
  ctx.fillStyle = vertical(ctx, 0, 560, [a, b, c]);
  ctx.fillRect(0, 0, 720, 640);
  for (let i = 0; i < 90; i++) {
    const r = 0.7 + hash(i + 9) * 1.1;
    oval(ctx, ((i % 10) + 0.1 + hash(i) * 0.75) * 72, (Math.floor(i / 10) + 0.1 + hash(i + 90) * 0.75) * 37, r, r, `rgba(255,252,235,${0.35 + hash(i + 3) * 0.55})`);
  }
  // la lune
  halo(ctx, 620, 82, 190, 'rgba(255,246,210,0.55)', 'rgba(255,246,210,0)');
  oval(ctx, 620, 82, 45, 45, '#fff4cd');
  oval(ctx, 612, 76, 38, 39, '#fffbe6');
  for (const [x, y, r] of [[604, 66, 8], [634, 92, 10], [612, 104, 5], [640, 64, 4.5]]) oval(ctx, x, y, r, r * 0.9, 'rgba(232,212,160,0.6)');
  // ville au loin, avec sa grande tour
  const skyline = (y: number, col: string, step: number, seed: number) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-10, 640);
    for (let x = -10, i = 0; x < 730; i++) {
      const w = step * (0.7 + hash(seed + i) * 0.7);
      const h = y - hash(seed + i * 2) * 52;
      ctx.lineTo(x, h + 16); ctx.lineTo(x + 7, h); ctx.lineTo(x + w * 0.32, h); ctx.lineTo(x + w * 0.32, h - 13); ctx.lineTo(x + w * 0.46, h - 13); ctx.lineTo(x + w * 0.46, h); ctx.lineTo(x + w - 7, h); ctx.lineTo(x + w, h + 16);
      x += w;
    }
    ctx.lineTo(740, 640);
    ctx.fill();
  };
  ctx.globalAlpha = 0.75;
  shape(ctx, 'M44,372C72,330 86,262 91,170L95,120L99,170C104,262 118,330 146,372H122C116,346 74,346 68,372Z', far);
  shape(ctx, 'M78,300H112M70,330H120', null, 5, far);
  ctx.globalAlpha = 1;
  halo(ctx, 360, 420, 420, 'rgba(255,190,150,0.28)', 'rgba(255,190,150,0)', 0.5);
  skyline(352, far, 62, 10);
  for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,214,140,${0.25 + hash(i) * 0.35})`; ctx.fillRect(hash(i + 400) * 720, 358 + hash(i + 450) * 90, 3, 4.4); }
  skyline(430, mid, 78, 40);
  for (let i = 0; i < 46; i++) { ctx.fillStyle = `rgba(255,206,128,${0.3 + hash(i) * 0.4})`; ctx.fillRect(hash(i + 500) * 720, 440 + hash(i + 560) * 110, 4, 6); }
  // chaque plateforme est le toit d'un immeuble
  const [p0, p1, p2, p3, p4, p5] = s.platforms;
  for (const [p, down, dim] of [[p5, 420, 0.5], [p4, 450, 0.55], [p3, 540, 0.62], [p2, 560, 0.62]] as const) if (p) facade(ctx, p.x + 12, p.y + 12, p.w - 24, down - p.y - 12, back1, p.x + p.y, dim);
  // la rue, tout en bas : on n'y tombe pas
  ctx.fillStyle = vertical(ctx, 480, 640, ['rgba(20,16,56,0)', 'rgba(20,16,56,0.85)']);
  ctx.fillRect(300, 480, 90, 160);
  halo(ctx, 345, 632, 46, 'rgba(255,214,130,0.75)', 'rgba(255,214,130,0)');
  for (const p of [p0, p1]) if (p) facade(ctx, p.x, p.y + 14, p.w, p.h, front, p.x + 5, 0.85, true);
  for (const p of [...s.platforms].reverse()) roof(ctx, p, zinc);
  // antennes, girouette, lucarnes : petits riens posés sur les toits
  shape(ctx, 'M664,175V138M654,146H674M658,154H670M664,138L657,132M664,138L671,132', null, 2.4, LINE);
  shape(ctx, 'M176,280V246M166,254H186', null, 2.4, LINE);
  shape(ctx, 'M160,254L169,249V259ZM192,254L184,249V259Z', LINE);
  shape(ctx, 'M180,232A8,8 0 1 0 182,246A9,9 0 0 1 180,232Z', '#ffe08a', 2, LINE);
  for (const [x, y] of [[274, 425], [596, 390], [28, 540], [660, 510]]) {
    shape(ctx, `M${x - 8},${y - 12}H${x + 8}L${x + 5},${y}H${x - 5}Z`, '#c9704e', 2.2, LINE);
    for (const d of [-6, 0, 6]) oval(ctx, x + d, y - 15 - (d ? 0 : 4), 5, 5, '#4f8f74', 1.8, 0, LINE);
    for (const d of [-5, 3]) oval(ctx, x + d, y - 18, 2.2, 2.2, '#ff9fb0');
  }
  for (const ch of s.chimneys) chimney(ctx, ch);
  // câble des projecteurs
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-10, 14); ctx.quadraticCurveTo(120, 40, 240, 30); ctx.quadraticCurveTo(400, 18, 560, 30); ctx.quadraticCurveTo(650, 34, 730, 10); ctx.stroke();
}

function drawBeam(ctx: Ctx, sp: ChatState['spotlights'][number], s: ChatState) {
  const angle = Math.PI * 0.5 + Math.sin(s.time * sp.speed + sp.baseAngle) * 0.72;
  const hot = s.suspicion > 40;
  const c = hot ? '255,122,100' : '255,228,120';
  ctx.save();
  ctx.translate(sp.x, 40);
  const g = ctx.createRadialGradient(0, 0, 6, 0, 0, sp.range);
  g.addColorStop(0, `rgba(${c},0.78)`);
  g.addColorStop(0.55, `rgba(${c},0.38)`);
  g.addColorStop(1, `rgba(${c},0.24)`);
  ctx.fillStyle = g;
  for (const q of [1, 0.6]) {
    ctx.globalAlpha = q === 1 ? 0.8 : 0.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, sp.range, angle - sp.width * q, angle + sp.width * q);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = `rgba(${c},0.75)`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, sp.range, angle - sp.width, angle + sp.width); ctx.stroke();
  ctx.globalAlpha = 1;
  // le projecteur
  shape(ctx, 'M0,-12V0', null, 3, LINE);
  ctx.rotate(angle - Math.PI / 2);
  shape(ctx, 'M-8,-9C-8,-16 8,-16 8,-9L13,5H-13Z', '#7b88b8', 2.6, LINE);
  shape(ctx, 'M-5,-10L-8,3', null, 2.6, 'rgba(255,255,255,0.5)');
  oval(ctx, 0, 5.4, 12, 4.4, hot ? '#ff9d86' : '#fff6c4', 2.2, 0, LINE);
  ctx.restore();
}

export function drawRooftops(ctx: Ctx, s: ChatState, level: number) {
  backdrop(ctx, `chat${level}`, (g) => paintNight(g, s, level));
  // étoiles qui scintillent, fumée des cheminées
  for (let i = 0; i < 9; i++) {
    const q = Math.max(0, Math.sin(s.time * 1.7 + i * 2.3));
    star(ctx, 40 + hash(i + 700) * 520, 20 + hash(i + 740) * 200, 4.4 * q, 'rgba(255,252,225,0.9)');
  }
  for (const [n, c] of s.chimneys.entries()) for (let i = 0; i < 3; i++) {
    const q = (s.time * 0.22 + i / 3 + n * 0.21) % 1;
    ctx.globalAlpha = 0.26 * Math.sin(q * Math.PI);
    oval(ctx, c.x + 14 + Math.sin(q * 5 + n) * 8 + q * 14, c.y - 14 - q * 62, 5 + q * 11, 4 + q * 9, '#dfe0ff');
    ctx.globalAlpha = 1;
  }
  for (const sp of s.spotlights) drawBeam(ctx, sp, s);
}

/** Câble électrique : éteint, puis il grésille (attention), puis il lance des éclairs. */
export function drawSpark(ctx: Ctx, x: number, y: number, active: boolean, warning: boolean, time: number) {
  ctx.save();
  ctx.translate(x, y);
  if (active) halo(ctx, 0, -10, 40, 'rgba(255,244,150,0.8)', 'rgba(255,220,90,0)');
  shape(ctx, 'M-15,-5C-8,3 8,-9 15,-5', null, 5.4, LINE);
  shape(ctx, 'M-15,-5C-8,3 8,-9 15,-5', null, 2.4, active ? '#fff3a0' : warning ? '#ffb347' : '#7381b5');
  for (const d of [-1, 1]) {
    shape(ctx, `M${d * 17 - 6},0L${d * 17 - 4},-12H${d * 17 + 4}L${d * 17 + 6},0Z`, active ? '#ff7a5e' : warning ? '#ffbe4d' : '#8c9ccb', 2.3, LINE);
    oval(ctx, d * 17, -14, 4.4, 4, active || (warning && Math.sin(time * 22) > 0) ? '#fffbd0' : '#d8def5', 2, 0, LINE);
  }
  if (active || warning) {
    const beat = Math.floor(time * 16);
    ctx.beginPath();
    ctx.moveTo(-15, -15);
    for (let i = 1; i < 6; i++) ctx.lineTo(-15 + i * 5, -16 + (i % 2 ? -1 : 1) * (active ? 5 + hash(beat + i) * 7 : 1 + hash(beat + i) * 2));
    ctx.lineTo(15, -15);
    ctx.lineJoin = 'round';
    if (active) { ctx.strokeStyle = '#ff9d3c'; ctx.lineWidth = 6; ctx.stroke(); }
    ctx.strokeStyle = active ? '#fffde0' : '#ffd97a';
    ctx.lineWidth = active ? 2.8 : 1.6;
    ctx.stroke();
    if (active) for (let i = 0; i < 3; i++) star(ctx, (hash(beat + i * 7) - 0.5) * 44, -22 - hash(beat + i * 5) * 16, 3.4, '#fff3a0', 1.2);
  }
  ctx.restore();
}

// ---------- chats ----------
const CAT_HEAD = 'M51,33.4C50.4,24.4 57,19 65,19C73,19 79.4,24.8 79.2,33C79.2,35.4 78.6,37.4 77.6,39.2C79.2,40.4 79.2,42 77.8,42.6C76,43.4 73.6,45.8 65.4,45.8C57.6,45.8 54.4,43.8 52.6,42.6C51.2,42 51.2,40.4 52.6,39.4C51.6,37.6 51,35.6 51,33.4Z';
const catHead = (cap: boolean) => (ctx: Ctx, l: Look, mood: Mood, blink: boolean, ear: number) => {
  const back2 = mood === 'ouch' ? 0.32 : 0;
  for (const [px, py, d, i, s] of [
    [57, 24, 'M52.4,28.4L52.6,15.6C52.7,14.2 54,13.6 55,14.4L63.2,21.8Z', 'M54.6,25.4L54.8,18.2L60.4,23Z', -1],
    [72, 23, 'M66.4,20.8L74.2,14.6C75.2,13.8 76.4,14.4 76.4,15.6L76.6,28Z', 'M69,21.8L74.2,17.8L74.4,25.2Z', 1],
  ] as const) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(s * (back2 + Math.max(0, ear * s) * 0.08));
    ctx.translate(-px, -py);
    shape(ctx, d, l.coat, 2.4);
    shape(ctx, i, '#ffb3c1');
    ctx.restore();
  }
  shape(ctx, CAT_HEAD, l.coat);
  shape(ctx, 'M61.2,20.8L62,25.4M65.2,20.2L65.2,25.2M69.2,20.8L68.4,25.4M52.6,33L56,33.4M78.6,33L75.6,33.4', null, 2, l.dark);
  oval(ctx, 69.4, 40, 6.4, 4, l.light);
  shape(ctx, CAT_HEAD, null, 2.4);
  oval(ctx, 57.4, 25.4, 2.6, 1.2, 'rgba(255,255,255,0.45)', 0, -0.7);
  cheeks(ctx, [[56.6, 38, 1], [76, 37.6, 0.8]]);
  eyes(ctx, [[60.2, 32.2, 1.04], [71, 31.8, 0.98]], mood, blink);
  shape(ctx, 'M74.6,38.4L82.4,36.6M75,40.6L82.8,41.2M63.4,38.6L56.8,37.2M63.4,40.6L57,41.2', null, 1, 'rgba(74,44,26,0.75)');
  mouth(ctx, 69.6, 39.6, 5.2, mood);
  shape(ctx, 'M67.4,36.2L71.8,36.2L69.6,38.8Z', '#ff8fa0', 1.2);
  if (cap) { // casquette de veilleur
    shape(ctx, 'M51.6,24.4C52,13.4 59,9.4 66,9.4C73.6,9.4 79.4,14 79.4,23.6C71,20.4 60,20.6 51.6,24.4Z', '#3f5aa8', 2.4);
    shape(ctx, 'M51,25.6C60,20.6 72,20.4 80,24.2L89,27.4C89.4,29 87,30 84,29.2C74,25.8 62,25.6 51.6,28.4Z', '#2b3a78', 2.2);
    star(ctx, 68, 15.6, 4, '#ffd23e', 1.2);
  }
};
const CAT: Look = {
  id: 'chat',
  body: 'M28,48.6C32,44.6 42,44 50,44.4C56,44.6 62,46.2 63.6,51.4C65,56.6 62.8,61.4 56.8,62.6C49,64 36,64 30.2,62.8C24.6,61.4 23.6,52.8 28,48.6Z',
  coat: '#f59e3b', dark: '#c8641c', light: '#fff1d6', paw: '#fff1d6', leg: 5, pivot: [29, 52], wag: 0.14,
  tail: (ctx, l) => {
    const d = 'M29,53C21,53.4 15.4,49 15.8,41.4C16,34.6 19.4,31 23,32.4';
    tube(ctx, d, 5.4, l.coat);
    shape(ctx, 'M22,52L20.6,49M17.4,48L15.8,45.6M15.4,41L17.6,40.4', null, 3, l.dark);
    shape(ctx, 'M19,33.6C20.4,32 21.8,31.8 23,32.4', null, 5.4, l.light);
  },
  marks: (ctx, l) => {
    oval(ctx, 46, 59.8, 10.8, 2.8, l.light);
    shape(ctx, 'M34.6,45.6C36.4,48 36,51 34.4,53M41,44.8C42.8,47.4 42.4,51 40.8,53.2M47.4,44.6C49.2,47.2 48.8,50.6 47.2,52.8', null, 2.6, l.dark);
  },
  ear: twitch,
  head: catHead(false),
};
const KITTEN: Look = { ...CAT, id: 'chaton', coat: '#fbeedd', dark: '#e3b98a', light: '#ffffff', paw: '#ffffff', leg: 5.6 };
const GUARD: Look = { ...CAT, id: 'gardien', coat: '#8f97b4', dark: '#5a6286', light: '#f2f1f8', paw: '#f2f1f8', leg: 6.6, head: catHead(true),
  body: 'M25,48C30,42.6 42,41.6 51,42C59,42.4 65,45.4 66,51.6C67,58.4 64,63.4 57.4,64.6C49,66.2 35,66.2 28.4,64.8C21.4,63 20.4,53 25,48Z' };

export function drawHero(ctx: Ctx, s: ChatState) {
  const go = Math.abs(s.vx) > 20;
  const joy = s.comboTimer > 4.9;
  // réception : la poussière du saut dit depuis combien de temps il a touché le toit
  const landed = s.onGround && s.particles!.some((p) => p.color === '#94a3b8' && p.life > 0.26);
  if (go && s.onGround) {
    ctx.save();
    ctx.translate(s.x, s.y - 12);
    ctx.scale(s.facing, 1);
    drawSpeedStreaks(ctx, 0, 0, s.bootsStacks, true);
    ctx.restore();
  }
  const air = s.onGround ? 0 : Math.max(-1, Math.min(1, -s.vy / 420)) || 0.01;
  ghost(ctx, s.x, s.y, s.hiddenInShadow ? 0.55 : s.invuln > 0 && Math.floor(s.time * 12) % 2 === 0 ? 0.6 : 1, (g) => {
    drawBete(g, s.x, s.y, CAT, {
      dir: s.facing, time: s.time, k: 0.78, go: go && s.onGround, pace: s.crouching ? 8 : 13 + s.bootsStacks, air, low: s.crouching ? 8 : landed ? 4 : 0,
      mood: s.invuln > 1 ? 'ouch' : joy ? 'happy' : 'open', nod: s.crouching ? 0.12 : 0, stretch: landed ? 1.09 : s.onGround ? 1 : 1 + Math.abs(air) * 0.07, shadow: s.onGround,
    });
    if (s.capeTimer <= 0) return;
    // cape d'ombre, nouée au cou
    g.save();
    g.translate(s.x, s.y - 20 + (s.crouching ? 6 : 0));
    g.scale(s.facing, 1);
    g.transform(1, Math.sin(s.time * 9) * -0.12, 0, 1, 0, 0);
    shape(g, 'M6,-7C-4,-10 -15,-8 -22,-1C-25,6 -28,9 -31,13C-19,16 -5,11 5,2Z', '#8b5cd6', 2.2);
    star(g, -12, 3, 3.6, '#ffe27a');
    g.restore();
  });
  if (s.suspicion > 30) {
    ctx.save();
    ctx.translate(s.x, s.y - 71 + Math.sin(s.time * 14) * 2);
    for (const [w, c] of [[7.4, '#fff'], [4, '#e5484d']] as const) shape(ctx, 'M0,0V8M0,14V14.1', null, w, c);
    ctx.restore();
  }
}

export function drawKitten(ctx: Ctx, s: ChatState) {
  const k = s.kitten!;
  const air = Math.abs(k.y - s.y) > 4 || k.dashing;
  drawBete(ctx, k.x, k.y, KITTEN, { dir: k.facing, time: s.time, k: 0.44, big: 1.32, go: Math.abs(s.vx) > 20, pace: 17, air: air ? (k.dashing ? 0.8 : 0.4) : 0, mood: k.cooldown > 3 ? 'happy' : 'open', shadow: !air, phase: 1.4 });
}

/** Souris qui trottine, les pattes sur le toit (14 sous son centre). */
export function drawMouse(ctx: Ctx, m: ChatState['mice'][number], time: number) {
  const [coat, dark] = m.golden ? ['#ffd34a', '#e79c22'] : ['#c9cede', '#9ba3bd'];
  const t = time * 17 + m.minX;
  if (m.golden) halo(ctx, m.x, m.y + 4, 32, 'rgba(255,232,120,0.75)', 'rgba(255,220,90,0)');
  oval(ctx, m.x, m.y + 14, 14, 3, 'rgba(24,16,56,0.35)');
  ctx.save();
  ctx.translate(m.x, m.y + 13 - Math.abs(Math.sin(t)) * 1.6);
  ctx.scale(m.vx >= 0 ? 1.12 : -1.12, 1.12);
  const w = Math.sin(time * 9 + m.minX) * 4;
  const tail = `M-11,-4C-17,${(-10 + w).toFixed(1)} -21,${(1 + w).toFixed(1)} -26,${(-7 - w).toFixed(1)}`;
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  const p = new Path2D(tail);
  ctx.lineWidth = 4.4; ctx.stroke(p);
  ctx.strokeStyle = '#ffb3c1'; ctx.lineWidth = 2; ctx.stroke(p);
  ctx.restore();
  for (const [x, ph] of [[-7, 0], [-1, 2], [5, 4]]) oval(ctx, x + Math.sin(t + ph) * 2.6, -0.6 - Math.max(0, Math.cos(t + ph)) * 1.6, 2.6, 1.8, '#ffb3c1', 1.3);
  const blink = blinks(time + m.minX);
  stamp(ctx, `souris${m.golden}${blink}`, -16, -25, 40, 28, (g) => paintMouse(g, coat, dark, blink));
  if (m.golden) star(ctx, 5, -26 + Math.sin(time * 4), 4.4, '#fff3a8', 1.4, time);
  ctx.restore();
}
function paintMouse(ctx: Ctx, coat: string, dark: string, blink: boolean) {
  shape(ctx, 'M-13,-4C-14,-14 -4,-17 4,-15C11,-14 17,-8 18,-5C18,-2 13,-1 6,-1C-2,-0.6 -12,0.4 -13,-4Z', coat, 2.2);
  shape(ctx, 'M-9,-2C-4,-4.4 6,-4.4 15,-3C11,-1 -4,-0.6 -9,-2Z', '#ffffff');
  oval(ctx, 1.4, -17, 5.4, 5.8, coat, 2.2, -0.2);
  oval(ctx, 1.6, -16.6, 3, 3.4, '#ffb3c1', 0, -0.2);
  oval(ctx, 9, -16, 3.8, 4.4, coat, 2, 0.3);
  shape(ctx, 'M-8,-12C-5,-14.4 -1,-14.4 1,-13.6', null, 2, dark);
  cheeks(ctx, [[7.6, -5.6, 0.8]]);
  eyes(ctx, [[10.6, -9, 0.82]], 'open', blink);
  oval(ctx, 18, -5.6, 1.8, 1.6, '#e5607a', 1);
  shape(ctx, 'M13,-4.6L20,-2.4M13.4,-5.6L21,-6.6', null, 0.9, 'rgba(74,44,26,0.7)');
}

/** Corbeau guetteur, tout rond. */
export function drawCrow(ctx: Ctx, x: number, y: number, vx: number, time: number) {
  const flap = Math.sin(time * 12);
  ctx.save();
  ctx.translate(x, y - flap * 2);
  ctx.scale(vx >= 0 ? 1 : -1, 1);
  const wing = (far: boolean) => {
    ctx.save();
    ctx.translate(far ? 3 : -2, -3);
    ctx.scale(far ? 0.86 : 1, 1);
    ctx.rotate((far ? 0.3 : 0) + flap * 0.5);
    shape(ctx, 'M6,2C3,-8 -5,-17 -15,-19C-20,-20 -22,-15 -18,-13C-24,-14 -26,-8 -20,-7C-25,-6 -24,0 -17,-1C-17,5 -2,9 6,2Z', far ? '#5a5c94' : '#7376b4', 2.3);
    if (!far) shape(ctx, 'M-16,-13C-10,-11 -6,-8 -4,-4M-18,-6.6C-13,-6 -9,-4 -7,-1', null, 1.8, '#a3a6dc');
    ctx.restore();
  };
  wing(true);
  shape(ctx, 'M-10,1C-16,-2 -24,-1 -24,3C-24,5 -22,6 -20,5.6C-22,9 -16,10 -10,8Z', '#5a5c94', 2.2);
  shape(ctx, 'M-14,2C-15,-8 -5,-15 5,-15C14,-15 18,-7 16,1C14,10 -12,13 -14,2Z', '#6467a4', 2.4);
  oval(ctx, 2, 6, 9, 4, '#b9bbe8');
  shape(ctx, 'M4,-15C3,-19 0,-20 -2,-19M7,-15C8,-19 6,-21 4,-22', null, 2.2);
  shape(ctx, 'M14,-6C19,-8 25,-5 26,-1C24,2 18,3 13.6,1.4C12.6,-1 13,-4 14,-6Z', '#ffb347', 2.2);
  shape(ctx, 'M15,-1.8C18,-1 22,-1 25,-1.6', null, 1.4);
  cheeks(ctx, [[6, 0, 0.85]]);
  eyes(ctx, [[3.4, -5.6, 1.05], [11, -5.8, 0.9]], 'open', time);
  wing(false);
  ctx.restore();
}

/** Gros Matou Vigile : casquette, lanterne, et des étoiles quand on lui saute dessus. */
export function drawGuard(ctx: Ctx, b: NonNullable<ChatState['boss']>, time: number) {
  const dir = b.vx >= 0 ? 1 : -1;
  const hit = b.invuln > 0;
  const swing = Math.sin(time * 4.4) * 3;
  const lx = b.x + dir * 37;
  const ly = b.y - 13;
  ctx.save();
  ctx.translate(lx, ly);
  const g = ctx.createRadialGradient(0, 0, 6, 0, 0, 145);
  g.addColorStop(0, 'rgba(255,236,150,0.5)');
  g.addColorStop(1, 'rgba(255,236,150,0.02)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 145, b.sweepAngle - 0.24, b.sweepAngle + 0.24); ctx.fill();
  ctx.restore();
  ctx.save();
  if (hit && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.6;
  drawBete(ctx, b.x, b.y, GUARD, { dir, time, k: 0.98, go: !hit, pace: 8, mood: hit ? 'ouch' : 'cross', low: hit ? 7 : 0, stretch: hit ? 1.1 : 1 });
  // bras tendu et lanterne qui se balance
  limb(ctx, [b.x + dir * 15, b.y - 20, b.x + dir * 24, b.y - 18, b.x + dir * 34, b.y - 29], 5, '#8f97b4');
  oval(ctx, b.x + dir * 35, b.y - 30, 4.4, 4, '#f2f1f8', 2);
  halo(ctx, lx + swing * 0.4, ly, 26, 'rgba(255,232,140,0.85)', 'rgba(255,232,140,0)');
  ctx.translate(b.x + dir * 35, b.y - 27);
  ctx.rotate(-swing * 0.05);
  shape(ctx, 'M-5,8C-5,0 5,0 5,8', null, 2.2);
  shape(ctx, 'M-6,8H6L7,21H-7Z', '#fff0a8', 2.2);
  shape(ctx, 'M-8,7H8M-8,22H8', null, 3.6);
  shape(ctx, 'M0,19C-3,16 0,14 0,11C3,14 3,17 0,19Z', '#ff9d3c');
  ctx.restore();
  if (hit) dizzy(ctx, b.x + dir * 12, b.y - 62, 22, time);
}
