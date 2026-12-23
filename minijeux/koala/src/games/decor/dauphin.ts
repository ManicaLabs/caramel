// Vagues & Anneaux : l'archipel, le récif sous la surface, et le dauphin.
import { coral, drawBubbles, school, starfish } from './eau';
import {
  INK, TAU, at, blinking, blush, clamp, crown, eye, glow, halo, hash, laugh, layer, mod, oval, ribbon, shape, shine, stamp, turn, vertical, type Ctx, type Mood,
} from './pinceaux';

interface Look { sky: string[]; sun: string; glow: string; cloud: string; isle: [string, string, string]; wave: [string, string]; sea: string[]; reef: [string, string]; coral: string[] }
const LOOKS: Look[] = [
  { sky: ['#6cc6f5', '#a9e1fa', '#e4f8f6'], sun: '#fffbe0', glow: '255,250,205', cloud: '#ffffff', isle: ['#7fc6b4', '#a5dcc0', '#f3e3b8'], wave: ['#7fdcea', '#35b4d6'], sea: ['#35b4d6', '#2089c0', '#1c62a0'], reef: ['#2a7fb4', '#20659c'], coral: ['#c0688a', '#e39ab0', '#8468b4', '#b196da', '#d08a5a', '#ecb688'] },
  { sky: ['#f58f8a', '#fdbb8e', '#ffe6b0'], sun: '#fff3c4', glow: '255,232,160', cloud: '#ffe9dc', isle: ['#b3748c', '#d0929a', '#f0c79a'], wave: ['#f0a9b4', '#8a78c4'], sea: ['#7f76c6', '#5661b0', '#3e478e'], reef: ['#5a5caa', '#484c94'], coral: ['#c0688a', '#e39ab0', '#5a86c4', '#8db4e4', '#d08a5a', '#ecb688'] },
  { sky: ['#3b4f9c', '#7a7cc8', '#d3b0dc'], sun: '#fdf8e0', glow: '240,238,255', cloud: '#c9c6ec', isle: ['#4f5a9c', '#6872b4', '#a9a0cc'], wave: ['#8fb4e8', '#4a78c4'], sea: ['#4674c0', '#36569e', '#2c3c7a'], reef: ['#3d5a9e', '#324a88'], coral: ['#a5609c', '#cf90c4', '#4f8ab4', '#84b8d8', '#b0705c', '#d8a084'] },
];
const WATER = 365;

function cloud(ctx: Ctx, x: number, y: number, k: number, c: string) {
  for (const [dx, dy, r] of [[-46, 4, 22], [-18, -10, 30], [18, -14, 34], [48, 2, 24], [0, 8, 38]]) oval(ctx, x + dx * k, y + dy * k, r * k * 1.25, r * k * 0.8, c);
}
function palm(ctx: Ctx, x: number, y: number, k: number, p: Look) {
  at(ctx, x, y, k, k, 0, () => {
    shape(ctx, 'M0,0Q-4,-34 14,-58', null, 7, p.isle[0]);
    for (const [a, l] of [[-0.3, 34], [0.5, 32], [2.5, 34], [3.4, 34], [-1.2, 26]]) at(ctx, 14, -58, l / 34, l / 34, a, () => shape(ctx, 'M0,0Q18,-16 35,2Q17,-4 0,4Z', p.isle[1]));
  });
}
function paintIsles(ctx: Ctx, p: Look) {
  for (const [x, w, h] of [[140, 240, 92], [560, 330, 128], [880, 170, 64]]) {
    ctx.fillStyle = p.isle[0];
    ctx.beginPath(); ctx.moveTo(x - w / 2, 170); ctx.bezierCurveTo(x - w * 0.3, 168 - h * 0.7, x - w * 0.16, 168 - h, x, 168 - h); ctx.bezierCurveTo(x + w * 0.14, 168 - h * 0.96, x + w * 0.2, 168 - h * 0.4, x + w / 2, 170); ctx.fill();
    ctx.fillStyle = p.isle[1];
    ctx.beginPath(); ctx.moveTo(x - w * 0.3, 170); ctx.bezierCurveTo(x - w * 0.12, 168 - h * 0.6, x + w * 0.02, 168 - h * 0.86, x + w * 0.06, 170 - h * 0.8); ctx.bezierCurveTo(x + w * 0.1, 168 - h * 0.4, x + w * 0.2, 160, x + w * 0.4, 170); ctx.fill();
    oval(ctx, x + w * 0.05, 171, w * 0.56, 8, p.isle[2]);
    palm(ctx, x - w * 0.32, 168, 0.8, p); palm(ctx, x + w * 0.36, 169, 0.66, p);
  }
  // un phare et un petit voilier
  shape(ctx, 'M700,150L704,96H718L722,150Z', '#fff');
  shape(ctx, 'M702,132L703.4,114H718.8L720.4,132Z', p.coral[0]);
  shape(ctx, 'M700,96Q711,78 722,96Z', p.coral[0]);
  oval(ctx, 711, 153, 26, 9, p.isle[0]);
  at(ctx, 340, 164, 1, 1, 0.04, () => { shape(ctx, 'M-24,-4H26L18,9H-14Z', p.coral[4]); shape(ctx, 'M2,-8V-54L28,-8Z', '#fff'); shape(ctx, 'M-2,-8V-44L-20,-8Z', p.cloud); });
}
function paintReef(ctx: Ctx, p: Look, near: boolean) {
  const W = 960;
  ctx.fillStyle = p.reef[near ? 1 : 0];
  ctx.beginPath(); ctx.moveTo(0, 200);
  const f = (x: number) => Math.sin((x / W) * TAU * 3 + (near ? 2 : 0)) * (near ? 7 : 22) + Math.sin((x / W) * TAU * 8) * (near ? 3 : 9);
  for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, (near ? 172 : 96) + f(x));
  ctx.lineTo(W + 12, 200); ctx.fill();
  if (!near) {
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 9; i++) { const x = 50 + i * 104; coral(ctx, i % 4, x, 100 + f(x) + 6, 0.8 + hash(i) * 0.4, p.reef[1], p.reef[0]); }
    return;
  }
  for (let i = 0; i < 12; i++) {
    const x = 44 + i * 78 + hash(i + 2) * 14;
    const j = Math.floor(hash(i + 31) * 3) * 2;
    coral(ctx, i % 4, x, 178 + f(x), 0.6 + hash(i + 5) * 0.4, p.coral[j], p.coral[j + 1]);
  }
  ctx.globalAlpha = 0.35; ctx.fillStyle = p.reef[1]; ctx.fillRect(0, 150, W, 50); ctx.globalAlpha = 1;
  for (const x of [120, 430, 760]) starfish(ctx, x, 188, 0.8, p.coral[1]);
}

const look = (level: number) => (Math.max(1, level) - 1) % LOOKS.length;
export function drawSky(ctx: Ctx, level: number, time: number, cam: number) {
  const n = look(level);
  const p = LOOKS[n];
  layer(ctx, `ciel${n}`, 721, 392, 0, 0, (c) => {
    c.fillStyle = vertical(c, 0, 380, p.sky);
    c.fillRect(0, 0, 726, 398);
    glow(c, 530, 92, 210, p.glow, 0.9);
    oval(c, 530, 92, 40, 40, p.sun);
    if (n === 2) for (let i = 0; i < 40; i++) oval(c, hash(i) * 720, hash(i + 50) * 210, 1 + hash(i + 9), 1 + hash(i + 9), 'rgba(255,255,255,0.8)');
  }, false);
  ctx.globalAlpha = 0.85;
  for (let i = 0; i < 3; i++) layer(ctx, `nuage${n}${i % 2}`, 190, 90, mod(i * 330 + 60 - time * 7 - cam * 0.03, 920) - 200, 52 + hash(i + 3) * 96, (c) => cloud(c, 95, 48, 0.8 + (i % 2) * 0.35, p.cloud));
  ctx.globalAlpha = 1;
  const x = -mod(cam * 0.07, 960);
  for (const o of [0, 960]) if (x + o < 720) layer(ctx, `iles${n}`, 960, 182, x + o, WATER - 176, (c) => paintIsles(c, p));
  // mouettes au loin
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const gx = mod(i * 47 + 200 + time * 12, 860) - 60, gy = 150 + (i % 3) * 13, w = Math.sin(time * 5 + i) * 4;
    ctx.moveTo(gx - 9, gy - 3 - w); ctx.quadraticCurveTo(gx - 4, gy - 6, gx, gy); ctx.quadraticCurveTo(gx + 4, gy - 6, gx + 9, gy - 3 - w);
  }
  ctx.stroke();
}
/** Surface : la même vague que dans les règles, sin(phase + x × 0,025) × 10. */
export function drawOcean(ctx: Ctx, level: number, phase: number, cam: number) {
  const n = look(level);
  const p = LOOKS[n];
  const time = phase / 3;
  const crest = (c: string, dy: number, k: number, speed: number, off: number) => {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(0, 392);
    for (let x = 0; x <= 732; x += 12) ctx.lineTo(x, WATER + dy + Math.sin(phase * speed + x * k + off) * 10);
    ctx.lineTo(732, 392); ctx.fill();
  };
  crest(p.wave[0], -9, 0.019, 0.7, 1.4);
  crest(p.wave[1], 0, 0.025, 1, 0);
  const tile = (key: string, y: number, h: number, speed: number, paint: (c: Ctx) => void, alpha: boolean) => {
    const x = -mod(cam * speed, 960);
    for (const o of [0, 960]) if (x + o < 720) layer(ctx, key + n, 961, h, x + o, y, paint, alpha);
  };
  tile('fond', 387, 254, 0.35, (c) => {
    c.fillStyle = vertical(c, 0, 254, p.sea);
    c.fillRect(0, 0, 966, 260);
    c.fillStyle = vertical(c, 0, 230, ['rgba(255,255,255,0)', 'rgba(255,255,255,0.13)', 'rgba(255,255,255,0.07)', 'rgba(255,255,255,0)']);
    for (let i = 0; i < 7; i++) { const x = 90 + i * 128; const w = 26 + hash(i) * 30; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w - 50, 230); c.lineTo(x - 70, 230); c.fill(); }
    c.translate(0, 54); paintReef(c, p, false);
  }, false);
  school(ctx, mod(500 - cam * 0.2, 1000) - 120, 440, 1, time, 'rgba(230,248,255,0.22)');
  tile('corail', 525, 116, 0.75, (c) => { c.translate(0, -84); paintReef(c, p, true); }, true);
  drawBubbles(ctx, time, 390, 10, cam * 0.75);
  // écume et reflets
  ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 0; x <= 732; x += 12) ctx.lineTo(x, WATER + 1 + Math.sin(phase + x * 0.025) * 10);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 7; i++) { const x = mod(i * 113 - cam * 0.85, 800) - 40; const y = WATER + 17 + (i % 3) * 6 + Math.sin(phase + x * 0.025) * 8; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 13, y - 5, x + 28, y); }
  ctx.stroke();
}

/** Anneau : la moitié du fond avant le dauphin, celle de devant après lui. */
export function drawHoop(ctx: Ctx, h: { x: number; y: number; passed: boolean }, time: number, front: boolean) {
  if (h.x < -40 || h.x > 760) return;
  const bob = Math.sin(time * 2 + h.y) * 1.5;
  if (!front) oval(ctx, h.x, h.y + bob, 28, 49, h.passed ? 'rgba(170,255,205,0.35)' : 'rgba(255,244,180,0.38)');
  ctx.save();
  ctx.translate(h.x, h.y + bob);
  const from = front ? -Math.PI / 2 : Math.PI / 2;
  ctx.lineCap = 'butt';
  for (const [w, col] of [[14, INK], [9.4, h.passed ? '#7fe0a0' : '#ffb52e']] as const) {
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 37, 0, from, from + Math.PI); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke();
  }
  ctx.strokeStyle = h.passed ? '#e2ffe9' : '#fff3d0';
  ctx.lineWidth = 9.4;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 17, 37, 0, from + 0.28 + i * 1.02, from + 0.68 + i * 1.02); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(-1, -1, 19, 39.6, 0, from + 0.2, from + 2.9); ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
  if (front) for (let i = 0; i < 2; i++) { const a = time * 2 + i * Math.PI; const k = 0.6 + Math.abs(Math.sin(time * 4 + i)) * 0.6; at(ctx, Math.cos(a) * 26, Math.sin(a) * 46, k, k, 0, () => shape(ctx, 'M0,-6L1.6,-1.6L6,0L1.6,1.6L0,6L-1.6,1.6L-6,0L-1.6,-1.6Z', '#fff')); }
  ctx.restore();
}

export function drawPearl(ctx: Ctx, x: number, y: number, time: number) {
  const b = Math.sin(time * 4 + x * 0.02);
  oval(ctx, x, y, 15 + b * 1.4, 15 + b * 1.4, 'rgba(255,244,190,0.42)');
  stamp(ctx, 'perle', 14, x, y + b * 1.5, 0, 1, 1, (c) => {
    oval(c, 0, 0, 9, 9, '#fff6e0', 2.2);
    shape(c, 'M-7.4,3A8,8 0 0 0 7.8,1.6Q2,7 -7.4,3Z', '#f5c9b8');
    oval(c, -2.8, -3, 2.8, 2.2, '#fff');
    shape(c, 'M8,-12l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3z', '#fff');
  });
}

// ---------- le dauphin (dessiné à plat, le bec à droite ; il tourne avec sa trajectoire) ----------
const D_BODY = 'M45,3C45,6.4 40,8 35,8.4C27,14.6 11,18 -4,14.6C-15,12 -23,7 -30,-1C-32,-4 -30,-9 -25,-9.4C-16,-10 -8,-14 2,-17.4C9,-20 14,-21.4 20,-21.4C29.6,-21.4 35.6,-15 36.2,-6.4C40,-6 45,-2.6 45,3Z';
const D_BELLY = 'M45,3.6C44.6,6.6 40,8 35,8.4C27,14.6 11,18 -4,14.6C-13,12.4 -20,8.4 -26,3.6C-15,7.4 -5,9 6,7.8C17,6.6 26,5 33,2.4C37,1 42,1.4 45,3.6Z';
const D_STOCK = 'M-20,-9.6C-27,-10 -33,-13 -36.4,-20L-41.4,-18.4C-39,-8 -32,2 -20,8.6Z';
const D_FLUKE = 'M-2.2,8.8C-2.4,6.8 -3.2,5.2 -5,4C-8,3.6 -10.8,1.8 -12.4,-1.2C-9.2,-2.6 -4.8,-2.2 -1.8,0L0,1.4L1.8,0C4.8,-2.2 9.2,-2.6 12.4,-1.2C10.8,1.8 8,3.6 5,4C3.2,5.2 2.4,6.8 2.2,8.6Z';
const SKIN = '#8fc3ea';
const FIN = '#6ea6d6';
export function drawDolphin(ctx: Ctx, x: number, y: number, o: { angle: number; phase: number; air: boolean; vy: number; invuln: number; glad: boolean; spin: boolean }) {
  const time = o.phase / 3;
  const beat = Math.sin(time * 9);
  const ouch = o.invuln > 1.1;
  const glad = o.glad || o.spin;
  const mood: Mood = ouch ? 'ouch' : glad ? 'joy' : blinking(time) ? 'blink' : 'open';
  // en l'air, la queue retombe et le corps s'arque ; dans l'eau, elle bat
  const tail = o.air ? -0.5 + clamp(-o.vy / 900, -0.5, 0.35) : beat * 0.32 - 0.1;
  const stretch = clamp(Math.abs(o.vy) / 6000, 0, 0.1);
  ctx.save();
  if (o.invuln > 0 && Math.floor(o.phase * 4) % 2 === 0) ctx.globalAlpha = 0.55;
  at(ctx, x, y, 0.94 * (1 + stretch), 0.94 * (1 - stretch), o.angle * (o.air ? 1 : 0.85) + (o.air ? 0 : beat * 0.04), () => {
    const back = (fn: () => void) => turn(ctx, -22, -2, tail, fn);
    const fluke = (fill: string | null, w: number) => at(ctx, -38.6, -26, 1.12, 1.12 * (o.air ? 1 : 1 + beat * 0.16), -0.3, () => shape(ctx, D_FLUKE, fill, w));
    shape(ctx, 'M6,-17C1,-25 -7,-30 -15,-31C-12,-25 -12,-19 -13,-11Z', FIN, 2.6);
    // d'abord tous les contours, puis tous les aplats : une seule silhouette
    back(() => { shape(ctx, D_STOCK, null, 5.2); fluke(null, 4.8); });
    shape(ctx, D_BODY, null, 5.2);
    back(() => { fluke(SKIN, 0); shape(ctx, D_STOCK, SKIN); });
    shape(ctx, D_BODY, SKIN);
    shape(ctx, D_BELLY, '#f7fbff');
    shine(ctx, 0, -11.6, 9, 1.9, -0.32); shine(ctx, 23, -17, 4.8, 1.7, 0.16); shine(ctx, 40.4, -2.6, 2.2, 0.8, 0.4);
    shape(ctx, 'M36.2,-6.4C34.6,-5.6 33.8,-4.4 33.6,-3', null, 1.4);
    turn(ctx, 6, 7, (o.air ? 0.5 : 0) + Math.sin(time * 6) * 0.26, () => shape(ctx, 'M11,6C9,13 3,20 -6,23C-9,23.6 -9.4,21.6 -7.6,20C-4,16.6 -2,12 0,6.4Z', FIN, 2.6));
    blush(ctx, 15.6, 0.6, 1.35); blush(ctx, 31.6, -1.6, 0.9);
    eye(ctx, 19.6, -7, 1.3, mood); eye(ctx, 30.6, -8.6, 1.08, mood, -1);
    if (glad || o.air) laugh(ctx, 34.6, 3, 1, 0.75);
    else if (ouch) oval(ctx, 35, 4, 2, 2.4, '#8c3b30', 1.4);
    else shape(ctx, 'M28.6,1.6Q33,6.2 41.4,3.6', null, 1.9);
  });
  ctx.restore();
}

// ---------- habitants ----------
export function drawJelly(ctx: Ctx, x: number, y: number, phase: number) {
  const b = Math.sin(phase * 1.1 + x * 0.01);
  oval(ctx, x, y + 4, 30, 32, 'rgba(255,200,235,0.2)');
  for (let i = -2; i <= 2; i++) {
    const w = Math.sin(phase * 1.2 + i) * 4;
    ribbon(ctx, [[x + i * 5.4, y + 2], [x + i * 6 + w, y + 12], [x + i * 6 - w, y + 20], [x + i * 6.6 + w, y + 28 - Math.abs(i) * 2]], i % 2 ? 3 : 4.4, i % 2 ? '#ffb8dc' : '#ef7fb8', 1.4);
  }
  at(ctx, x, y - 2, 1 + b * 0.07, 1 - b * 0.08, 0, () => {
    shape(ctx, 'M-19,4C-21,-24 21,-24 19,4Q15,9 10,4.6Q5,9.6 0,5Q-5,9.6 -10,4.6Q-15,9 -19,4Z', '#f88cc4', 2.6);
    shape(ctx, 'M-15,-2C-14,-17 4,-18 9,-14C-1,-14 -9,-9 -10,2Q-15,3 -15,-2Z', 'rgba(255,255,255,0.34)');
    for (const [dx, dy, r] of [[8, -11, 2.4], [13, -5, 1.8]]) oval(ctx, dx, dy, r, r, '#ffd3ea');
    blush(ctx, -10, 1.6, 1.1); blush(ctx, 10, 1.6, 1.1);
    eye(ctx, -5, -2.6, 1.05, 'angry', 1); eye(ctx, 5.4, -2.6, 1.05, 'angry', -1);
    shape(ctx, 'M-1.8,2.6Q0.2,1 2.2,2.6', null, 1.5);
  });
}

export function drawPuffer(ctx: Ctx, x: number, y: number, phase: number, time: number) {
  const s = Math.sin(phase);
  const puffed = s > 0.15;
  const r = puffed ? 21 + clamp((s - 0.15) * 12, 0, 3) : 14 + clamp((s + 0.35) * 4, 0, 2);
  const warn = !puffed && Math.cos(phase) > 0 && s > -0.5;
  at(ctx, x + (warn ? Math.sin(time * 50) * 1.2 : 0), y + Math.sin(time * 2.6) * 2, -r / 20, r / 20, 0, () => {
    const f = Math.sin(time * 12);
    turn(ctx, -17, 0, f * 0.3, () => shape(ctx, 'M-16,0Q-28,-13 -31,-7Q-28,0 -31,8Q-27,13 -16,2Z', '#f08c3c', 2.6));
    if (puffed) for (let i = 0; i < 13; i++) at(ctx, 0, 0, 1, 1, (i * TAU) / 13, () => shape(ctx, 'M-3.6,-17L0,-28L3.6,-17Z', '#fff0b8', 2.1));
    oval(ctx, 0, 0, 20, puffed ? 20 : 17, puffed ? '#ff9d4a' : '#ffcf52', 2.7);
    shape(ctx, puffed ? 'M-18,7Q0,14 18,7C14,16 8,18.6 0,18.6C-8,18.6 -14,16 -18,7Z' : 'M-18,5Q0,11 18,5C14,13 8,15.6 0,15.6C-8,15.6 -14,13 -18,5Z', '#fff4d8');
    for (const [dx, dy] of [[-8, -12], [-2, -15], [-13, -6]]) oval(ctx, dx, dy, 2.2, 1.8, puffed ? '#e2742c' : '#eaa52e');
    shine(ctx, 5, -13.4, 4, 1.7, 0.3);
    turn(ctx, -6, 3, f * 0.4, () => shape(ctx, 'M-5,1Q-15,-2 -16,5Q-13,11 -4,7Z', '#f08c3c', 2.2));
    blush(ctx, 1, 4, 1.4); blush(ctx, 17, 3.4, 0.9);
    eye(ctx, 5, -3, 1.5, puffed ? 'angry' : 'open', 1); eye(ctx, 14, -3.6, 1.2, puffed ? 'angry' : 'open', -1);
    if (puffed) oval(ctx, 10.6, 5.6, 2.6, 2.6, '#8c3b30', 1.7);
    else shape(ctx, 'M8,4.6Q10.6,7.4 13.4,4.4', null, 1.8);
  });
}

export function drawInk(ctx: Ctx, x: number, y: number, time: number) {
  oval(ctx, x + 17, y + Math.sin(time * 9) * 3, 6, 5, 'rgba(120,70,170,0.5)');
  oval(ctx, x + 27, y - Math.sin(time * 9) * 3, 3.6, 3, 'rgba(120,70,170,0.35)');
  const w = Math.sin(time * 14) * 0.07;
  at(ctx, x, y, 1 + w, 1 - w, 0, () => {
    oval(ctx, 0, 0, 14.6, 14.6, 'rgba(236,214,255,0.7)');
    oval(ctx, 0, 0, 12, 12, '#7a4bb4', 2.2);
    oval(ctx, -4, -5, 3.6, 2.2, '#d9b8f8', 0, -0.6);
    oval(ctx, 4, 5, 2.2, 1.6, '#9a6cd0');
  });
}

export function drawOctopus(ctx: Ctx, x: number, y: number, invuln: number, time: number, ink: number) {
  const hit = invuln > 0;
  const b = Math.sin(time * 3);
  // il gonfle avant de cracher son encre
  const blow = ink < 0.45 ? 1 - ink / 0.45 : 0;
  halo(ctx, x, y, 100, '225,185,255', 0.5);
  at(ctx, x + (hit ? Math.sin(time * 60) * 3 : 0), y, 1.06, 1.06, Math.sin(time * 1.3) * 0.04, () => {
    for (let i = 0; i < 8; i++) {
      const d = i - 3.5;
      const w = Math.sin(time * 3 + i * 0.8) * 7;
      const far = i % 2 === 1;
      const ex = d * 16 + w, ey = 50 - Math.abs(d) * 3 + Math.cos(time * 3 + i) * 3;
      ribbon(ctx, [[d * 6, 14], [d * 11 + w * 0.3, 32], [d * 15 - w * 0.4, 44], [ex, ey], [ex + Math.sign(d) * 10, ey - 7]], far ? 8 : 10, far ? '#8f5cc4' : '#a873dc', 2.3);
      if (!far) for (const u of [0.35, 0.7]) oval(ctx, d * (6 + u * 9) + w * u * 0.4, 14 + u * 30, 2.1, 2.1, '#f3dcff');
    }
    at(ctx, 0, 14, 1 + blow * 0.09 + b * 0.015, 1 + blow * 0.05 - b * 0.02, 0, () => {
      ctx.translate(0, -14);
      shape(ctx, 'M-31,6C-44,-20 -30,-50 0,-50C30,-50 44,-20 31,6C30,22 16,26 0,26C-16,26 -30,22 -31,6Z', '#b483e8', 2.9);
      shape(ctx, 'M-27,4C-37,-18 -26,-42 -4,-46C-18,-34 -22,-12 -14,20Q-25,17 -27,4Z', 'rgba(255,255,255,0.17)');
      shine(ctx, -16, -34, 4, 8.6, 0.7);
      for (const [dx, dy, r] of [[18, -34, 4], [25, -24, 2.8], [10, -42, 2.6]]) oval(ctx, dx, dy, r, r, '#d6b0f8');
      blush(ctx, -21, 8, 2); blush(ctx, 19, 8, 2);
      eye(ctx, -11, -3, 2.1, hit ? 'ouch' : 'angry', 1); eye(ctx, 9, -3, 2.1, hit ? 'ouch' : 'angry', -1);
      if (hit) oval(ctx, -1, 13, 3.6, 4.4, '#8c3b30', 2);
      else if (blow) oval(ctx, -4, 13, 5 + blow * 1.6, 4.4 + blow * 1.6, '#6a3f8c', 2.2);
      else shape(ctx, 'M-6,14Q-1,9.6 4,14', null, 2.4);
    });
    crown(ctx, 0, -53 - blow * 3, 1);
  });
}
