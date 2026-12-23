// Glissade sur Banquise : la piste de glace, ses crevasses, et la petite troupe polaire.
import {
  INK, TAU, at, blinking, blush, clamp, crown, eye, hash, layer, mod, oval, shape, shine, stamp, turn, vertical, type Ctx, type Mood,
} from './pinceaux';

interface Look { ice: string[]; pool: string; line: string; snow: string; shade: string; light: string; pine: [string, string]; deep: string[] }
const LOOKS: Look[] = [
  { ice: ['#cfeefa', '#bfe5f6', '#cfeefa'], pool: '#b0def1', line: '#ffffff', snow: '#f7fcff', shade: '#cfe4f3', light: '255,255,255', pine: ['#3f8f86', '#64b3a4'], deep: ['#1c5f9b', '#2f86bf'] },
  { ice: ['#e3e2f8', '#d3dcf6', '#e3e2f8'], pool: '#c5d0f1', line: '#ffffff', snow: '#fff6f6', shade: '#e6d3e6', light: '255,214,190', pine: ['#5d7fa6', '#86a4c4'], deep: ['#3b4f9c', '#5f7cc4'] },
  { ice: ['#b9e6e6', '#a9d3e6', '#b9e6e6'], pool: '#99cde0', line: '#efffff', snow: '#eefcff', shade: '#b7d3ea', light: '170,255,214', pine: ['#2f6f80', '#4f97a0'], deep: ['#22437f', '#3b6cae'] },
];
const TILE = 960;

function pine(ctx: Ctx, x: number, y: number, k: number, p: Look) {
  at(ctx, x, y, k, k, 0, () => {
    oval(ctx, 5, 3, 25, 7, 'rgba(70,110,160,0.22)');
    shape(ctx, 'M-4,-6H4V4H-4Z', '#8a5f45', 2.4);
    for (const [yy, w, h] of [[0, 25, 30], [-19, 20, 27], [-37, 14, 25]]) {
      ctx.beginPath();
      ctx.moveTo(0, yy - h); ctx.quadraticCurveTo(w * 0.4, yy - h * 0.4, w, yy - 4); ctx.quadraticCurveTo(0, yy + 6, -w, yy - 4); ctx.quadraticCurveTo(-w * 0.4, yy - h * 0.4, 0, yy - h);
      ctx.fillStyle = p.pine[0]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, yy - h + 1); ctx.quadraticCurveTo(w * 0.34, yy - h * 0.5, w * 0.62, yy - h * 0.3); ctx.quadraticCurveTo(w * 0.3, yy - h * 0.18, w * 0.1, yy - h * 0.34); ctx.quadraticCurveTo(-w * 0.2, yy - h * 0.1, -w * 0.6, yy - h * 0.28); ctx.quadraticCurveTo(-w * 0.3, yy - h * 0.5, 0, yy - h + 1);
      ctx.fillStyle = '#fff'; ctx.fill();
    }
  });
}

function paintIce(ctx: Ctx, p: Look) {
  ctx.fillStyle = vertical(ctx, 0, TILE, p.ice);
  ctx.fillRect(0, 0, 726, TILE + 6);
  // tout ce qui touche le bord haut ou bas est peint deux fois : la piste se raccorde
  const twice = (y: number, fn: (y: number) => void) => { fn(y); if (y < 200) fn(y + TILE); if (y > TILE - 200) fn(y - TILE); };
  // plaques de glace lisse, plus bleues, avec leur reflet et des poissons endormis dessous
  for (let i = 0; i < 7; i++) twice(i * 137 + 40, (y) => {
    const x = 110 + hash(i + 3) * 500;
    const w = 44 + hash(i + 8) * 44;
    oval(ctx, x, y + 3, w, w * 0.42, 'rgba(255,255,255,0.75)');
    oval(ctx, x, y, w - 3, w * 0.42 - 3, p.pool);
    oval(ctx, x + w * 0.1, y + w * 0.05, w * 0.72, w * 0.27, 'rgba(255,255,255,0.14)');
    if (i % 2) for (let j = 0; j < 2; j++) at(ctx, x - 13 + j * 26, y + (j % 2) * 9 - 3, i % 4 > 1 ? 0.9 : -0.9, 0.8, 0, () => shape(ctx, 'M11,0Q0,-7 -9,0L-16,-6L-14,0L-16,6L-9,0Q0,7 11,0Z', 'rgba(70,130,185,0.2)'));
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineCap = 'round'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - w * 0.6, y - w * 0.1); ctx.quadraticCurveTo(x - w * 0.42, y - w * 0.27, x - w * 0.12, y - w * 0.3); ctx.stroke();
  });
  // coussins de neige
  for (let i = 0; i < 11; i++) twice(i * 87 + 20, (y) => {
    const x = 70 + hash(i + 40) * 580;
    const w = 24 + hash(i + 50) * 34;
    oval(ctx, x, y + 5, w, w * 0.3, p.shade);
    oval(ctx, x, y, w, w * 0.3, p.snow);
    oval(ctx, x + w * 0.6, y + 2, w * 0.5, w * 0.2, p.snow);
  });
  // traces de patins et étoiles de givre
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) twice(i * 121 + 70, (y) => {
    const x = 90 + hash(i + 70) * 520;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2.6;
    for (const d of [0, 9]) { ctx.beginPath(); ctx.moveTo(x + d, y); ctx.bezierCurveTo(x + 40 + d, y + 40, x - 40 + d, y + 80, x + 14 + d, y + 130); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.4;
    const fx = 90 + hash(i + 90) * 540;
    ctx.beginPath();
    for (let a = 0; a < 6; a++) {
      const c = Math.cos((a * TAU) / 6), s = Math.sin((a * TAU) / 6);
      ctx.moveTo(fx, y); ctx.lineTo(fx + c * 15, y + s * 15);
      ctx.moveTo(fx + c * 9 - s * 4.5, y + s * 9 + c * 4.5); ctx.lineTo(fx + c * 6, y + s * 6); ctx.lineTo(fx + c * 9 + s * 4.5, y + s * 9 - c * 4.5);
    }
    ctx.stroke();
  });
  // congères des bords : elles laissent libre toute la piste
  for (const side of [0, 1]) {
    for (const [off, c] of [[7, p.shade], [0, p.snow]] as const) {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(side * 720, 0);
      for (let y = 0; y <= TILE + 12; y += 12) { const e = 25 + Math.abs(Math.sin((y / TILE) * Math.PI * 9 + side)) * 11 + off; ctx.lineTo(side ? 720 - e : e, y); }
      ctx.lineTo(side * 720, TILE + 12); ctx.fill();
    }
  }
  for (let i = 0; i < 6; i++) { twice(i * 160 + 110, (y) => pine(ctx, 13, y, 0.8, p)); twice(i * 160 + 40, (y) => pine(ctx, 707, y, 0.8, p)); }
}

export function drawIce(ctx: Ctx, level: number, scroll: number, time: number) {
  const n = (Math.max(1, level) - 1) % LOOKS.length;
  const p = LOOKS[n];
  const y = mod(scroll, TILE);
  const paint = (c: Ctx) => paintIce(c, p);
  layer(ctx, `glace${n}`, 721, TILE + 1, 0, y - TILE, paint, false);
  if (y < 640) layer(ctx, `glace${n}`, 721, TILE + 1, 0, y, paint, false);
  // reflets du ciel qui glissent sur la glace
  ctx.globalAlpha = 0.75 + Math.sin(time * 0.7) * 0.25;
  layer(ctx, `lueur${n}`, 720, 260, 0, 90 + Math.sin(time * 0.4) * 60, (c) => {
    for (let i = 0; i < 3; i++) {
      c.save(); c.translate(120 + i * 250, 130); c.rotate(-0.5); c.scale(1, 0.24);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 190);
      g.addColorStop(0, `rgba(${p.light},0.42)`); g.addColorStop(1, `rgba(${p.light},0)`);
      c.fillStyle = g; c.fillRect(-190, -190, 380, 380); c.restore();
    }
  });
  ctx.globalAlpha = 1;
}
export function drawSnow(ctx: Ctx, scroll: number, time: number) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  for (let i = 0; i < 34; i++) {
    const r = 1.4 + hash(i + 4) * 2.4;
    const x = mod(hash(i) * 740 + Math.sin(time + i) * 14, 740) - 10;
    const y = mod(hash(i + 60) * 660 + time * (26 + r * 9) + scroll * 0.35, 660) - 10;
    ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
  }
  ctx.fill();
}

/** Crevasse : exactement la zone à sauter (x … x + w, y ± 11). */
export function drawCrack(ctx: Ctx, x: number, y: number, w: number, level: number, time: number) {
  const p = LOOKS[(Math.max(1, level) - 1) % LOOKS.length];
  const seed = Math.floor(w * 13);
  const n = Math.round(w / 15);
  const edge = (dy: number, grow: number) => {
    ctx.beginPath();
    ctx.moveTo(x - grow, y + dy);
    for (let i = 1; i < n; i++) ctx.lineTo(x + (w * i) / n, y + dy - 6 - grow - (i % 2) * 4 - hash(seed + i) * 5);
    ctx.lineTo(x + w + grow, y + dy);
    for (let i = n - 1; i > 0; i--) ctx.lineTo(x + (w * i) / n, y + dy + 5 + grow + (i % 2) * 4 + hash(seed + i * 3) * 5);
    ctx.closePath();
  };
  ctx.lineJoin = 'round';
  edge(1, 5); ctx.fillStyle = p.snow; ctx.fill(); ctx.strokeStyle = p.shade; ctx.lineWidth = 2; ctx.stroke();
  edge(0, 0); ctx.fillStyle = p.deep[0]; ctx.fill();
  ctx.save(); ctx.clip();
  // paroi du fond éclairée, puis l'eau
  edge(9, 0); ctx.fillStyle = p.deep[1]; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 4; i++) { const wx = x + w * (0.16 + i * 0.21) + Math.sin(time * 2 + i) * 4; ctx.moveTo(wx, y + 5); ctx.quadraticCurveTo(wx + 6, y + 2, wx + 13, y + 5); }
  ctx.stroke();
  ctx.restore();
  edge(0, 0); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
}

export function drawBoulder(ctx: Ctx, x: number, y: number, r: number) {
  stamp(ctx, 'rocher', 34, x, y, 0, r / 22, r / 22, (c) => {
    oval(c, 2, 15, 26, 9, 'rgba(50,90,150,0.28)');
    shape(c, 'M-24,10L-21,-7L-9,-21L9,-22L18,-12L25,9L13,18L-12,19Z', '#8ecbec', 2.8);
    shape(c, 'M-21,-7L-9,-21L9,-22L3,-7L-9,-3Z', '#e2f6ff');
    shape(c, 'M9,-22L18,-12L25,9L13,18L9,7L3,-7Z', '#6fb0dc');
    shape(c, 'M-9,-3L3,-7L9,7L13,18L-12,19Z', '#a9dcf5');
    shape(c, 'M-24,10L-21,-7L-9,-21L9,-22L18,-12L25,9L13,18L-12,19Z', null, 2.8);
    shape(c, 'M-18,-11Q-16,-18 -8,-23Q2,-29 10,-23L16,-15Q11,-17 8,-12Q3,-18 -1,-13Q-6,-18 -10,-11Q-14,-14 -18,-11Z', '#fff', 2.4);
    shape(c, 'M-15,2L-13,9M14,-1L17,5', null, 2.2, '#fff');
  });
}

export function drawSardine(ctx: Ctx, x: number, y: number, time: number, gold: boolean) {
  const hop = Math.abs(Math.sin(time * 4 + x * 0.05));
  oval(ctx, x, y + 9, 14 - hop * 3, 4, 'rgba(50,90,150,0.24)');
  if (gold) oval(ctx, x, y - hop * 5, 22 + Math.sin(time * 5) * 1.5, 22 + Math.sin(time * 5) * 1.5, 'rgba(255,214,80,0.4)');
  stamp(ctx, gold ? 'sardor' : 'sardine', 24, x, y - hop * 5, Math.sin(time * 8 + x) * 0.16, 1, 1, (c) => {
    const [body, dark] = gold ? ['#ffce4a', '#e39a24'] : ['#7fb4e6', '#4f86c4'];
    shape(c, 'M-10,0L-21,-9Q-18,0 -21,9Z', dark, 2.3);
    shape(c, 'M-3,-8Q2,-15 8,-13L7,-7Z', dark, 2.1);
    shape(c, 'M20,1C15,-9 2,-11 -11,-1C-2,10 13,11 20,1Z', body, 2.4);
    shape(c, 'M19,2C13,10 0,9 -9,0C0,4 11,5 19,2Z', '#f4fbff');
    shape(c, 'M7,-7Q3,0 7,7', null, 1.6, dark);
    shine(c, 3, -5.4, 4.4, 1.3, -0.15);
    eye(c, 12.6, -1.2, 0.86);
    if (gold) shape(c, 'M-15,-19l1.6,4 4,1.6 -4,1.6 -1.6,4 -1.6,-4 -4,-1.6 4,-1.6z', '#fff6c8', 1.2, '#d99a1e');
  });
}

export function drawSnowball(ctx: Ctx, x: number, y: number, time: number) {
  oval(ctx, x, y + 13, 6, 9, 'rgba(255,255,255,0.55)');
  oval(ctx, x, y + 26, 3.5, 6, 'rgba(255,255,255,0.4)');
  oval(ctx, x, y, 9.4, 9.4, '#fff', 2.4);
  oval(ctx, x + Math.cos(time * 9) * 3, y + Math.sin(time * 9) * 3, 2.4, 2, '#cfe4f3');
}

// ---------- le pingouin (courbes du compagnon, pieds posés en 47, 72) ----------
const WING = 'M-1.6,-1.4C3,-1.6 6.6,2.4 8,8.6C9,13.4 8.6,17.4 7,19.2C5.6,20.6 3.6,18.6 2.6,14.6C1.6,10.4 -.4,5.6 -1.6,-1.4Z';
const FOOT = 'M-2.6,0H5.6C7.4,0 7.6,-2 6,-2.4C5.8,-3.4 4.4,-3.6 3.6,-3.2C2.4,-4 0,-4 -2.4,-2.4C-3.4,-1.6 -3.4,0 -2.6,0Z';
const BODY = 'M30,57C29.4,44.6 37,34.4 47,34.4C57,34.4 64,44.6 63.6,57C63.4,66 56.6,71.6 46.8,71.6C37,71.6 30.4,66 30,57Z';
const COAT = '#3d4a63';
const bird = { face: 1, dir: 1, land: 0, air: false, t: 0 };
export interface SlideLook { vx: number; jump: number; vz: number; time: number; invuln: number; glad: boolean; rocket: boolean }
export function drawPenguin(ctx: Ctx, x: number, y: number, o: SlideLook) {
  const { time } = o;
  const up = o.jump > 1;
  if (Math.abs(o.vx) > 25) bird.dir = Math.sign(o.vx);
  bird.face += (bird.dir - bird.face) * 0.22;
  // écrasement à la réception
  if (bird.air && !up) bird.land = 1;
  bird.air = up;
  bird.land = Math.max(0, bird.land - clamp(time - bird.t, 0, 0.1) * 5);
  bird.t = time;
  const q = Math.sin(bird.land * Math.PI) * 0.17;
  const s = up ? clamp(o.vz / 2600, -0.1, 0.14) : 0;
  const ouch = o.invuln > 1.1;
  const mood: Mood = ouch ? 'ouch' : o.glad ? 'joy' : blinking(time) ? 'blink' : 'open';
  const lean = clamp(o.vx * 0.0012, -0.42, 0.42);
  oval(ctx, x, y + 17, 20 - Math.min(9, o.jump * 0.1), 6.4 - Math.min(3, o.jump * 0.03), 'rgba(50,90,150,0.3)');
  ctx.save();
  if (o.invuln > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.55;
  at(ctx, x, y + 17 - o.jump * 0.5, 0.92 * (Math.abs(bird.face) < 0.2 ? 0.2 * bird.dir : bird.face) * (1 + q - s), 0.92 * (1 - q + s + Math.sin(time * 5) * 0.012), lean, () => {
    ctx.translate(-47, -72);
    if (o.rocket) for (const [c, w, h] of [['#ff9a3c', 13, 30], ['#ffe27a', 7, 19]] as const) {
      const f = h + Math.sin(time * 40) * 5;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(47 - w, 68); ctx.quadraticCurveTo(47 - w, 70 + f * 0.5, 47, 70 + f); ctx.quadraticCurveTo(47 + w, 70 + f * 0.5, 47 + w, 68); ctx.fill();
    }
    const step = up ? 0 : Math.sin(time * 9) * 1.6;
    for (const [fx, k, c] of [[51.4, -1, '#d89328'], [40.4, 1, '#ffb02e']] as const) at(ctx, fx, 71.8 + (up ? 2 : 0) + step * k * 0.4, 1.12, 1.12, up ? 0.5 : 0, () => { ctx.translate(step * k, 0); shape(ctx, FOOT, c, 2.2); });
    turn(ctx, 33, 66, Math.sin(time * 8) * 0.14, () => shape(ctx, 'M33,64.6C29.8,66 27,68.6 25.8,71.8C28.6,72.4 31.6,71.6 34.4,69.4Z', '#2a3346', 2.3));
    const flap = up ? -1.15 + Math.sin(time * 24) * 0.45 : -0.62 + Math.sin(time * 6) * 0.14 - Math.abs(lean) * 0.6;
    at(ctx, 61, 43.4, 1, 1, flap, () => shape(ctx, WING, '#323d53', 2.4));
    at(ctx, 33, 43.4, -1, 1, -flap, () => { shape(ctx, WING, COAT, 2.4); shine(ctx, 4.4, 6, 1.1, 3, -0.3); });
    shape(ctx, BODY, COAT, 2.5);
    shape(ctx, 'M41.6,58.4C41.2,49.6 45.8,43.6 51.6,43.6C57.6,43.6 61.8,49.6 61.4,58.2C61,65.2 56.8,69.8 51.4,69.8C45.8,69.8 42,65.2 41.6,58.4Z', '#fbfbff');
    shine(ctx, 36.8, 46, 4.4, 1.6, -0.8);
    turn(ctx, 52, 42, Math.sin(time * 3) * 0.035 - lean * 0.35, () => {
      oval(ctx, 52.4, 29.6, 14.4, 14.4, COAT, 2.5);
      shape(ctx, 'M44.2,32C43.8,26.6 47,23.8 50.4,25C52.4,25.8 53.6,27 54.8,27C56,27 57.6,25.2 59.8,25C63.4,24.8 65.6,28 65.2,32.2C64.8,38 60.2,41.8 54.8,41.8C49.2,41.8 44.6,37.8 44.2,32Z', '#fbfbff');
      shine(ctx, 44.8, 21.8, 3.4, 1.6, -0.7);
      // écharpe rouge au vent
      blush(ctx, 47, 36.6, 0.95); blush(ctx, 63, 36.2, 0.75);
      eye(ctx, 49.6, 31, 1.08, mood); eye(ctx, 60.4, 30.6, 0.97, mood, -1);
      if (up || o.glad || ouch) shape(ctx, 'M55.6,35.6Q59,43.6 63.6,35.6Z', '#c4483c', 1.6);
      else shape(ctx, 'M56.2,35.4C58.4,36.2 61,36.2 62.8,35.6C62.2,37.4 60.6,38.6 59,38.6C57.6,38.6 56.4,37.2 56.2,35.4Z', '#f08c1c', 1.5);
      shape(ctx, 'M55,35.4C55.8,33.4 58.2,32.8 60.6,33.2C62.8,33.6 64.6,34.6 66,35.8C63.2,36.6 58.6,36.6 55,35.4Z', '#ffb02e', 1.6);
    });
    const wind = Math.sin(time * 11);
    shape(ctx, 'M38.6,41.4Q51,49.4 64.6,41.6L65.4,46Q52,54 38,46.4Z', '#ef5a5a', 2.2);
    at(ctx, 40, 45, 1, 1 + wind * 0.08, 0.1 + wind * 0.2, () => { shape(ctx, 'M1,-3Q-9,-6 -17,-1L-15,5Q-7,2 1,3Z', '#ef5a5a', 2.2); shape(ctx, 'M-13,-2.4L-11.4,3.4', null, 1.8, '#ffd0c8'); });
  });
  ctx.restore();
}
/** Traces de patins : elles filent vers le bas avec la piste. */
export function drawTracks(ctx: Ctx, trail: Array<{ x: number; y: number }>, y: number, speed: number, jump: number) {
  if (jump > 2 || trail.length < 2) return;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3.4; ctx.lineCap = ctx.lineJoin = 'round';
  for (const d of [-8, 7]) {
    ctx.beginPath();
    trail.forEach((p, i) => ctx.lineTo(p.x + d, y + 16 + ((trail.length - 1 - i) * speed) / 38));
    ctx.stroke();
  }
}

// ---------- la troupe polaire ----------
export function drawSeal(ctx: Ctx, x: number, y: number, time: number, ready: boolean) {
  const w = Math.sin(time * 7);
  oval(ctx, x, y + 11, 24, 6, 'rgba(50,90,150,0.26)');
  if (ready) oval(ctx, x, y - 1, 27 + w, 24 + w, 'rgba(190,240,255,0.5)');
  at(ctx, x, y + Math.abs(w) * -1.4, 0.72, 0.72, w * 0.03, () => {
    turn(ctx, -22, 8, w * 0.3, () => shape(ctx, 'M-20,6Q-30,-4 -37,-4Q-35,4 -30,8Q-36,12 -35,18Q-26,18 -19,12Z', '#d6dfec', 2.7));
    shape(ctx, 'M-25,9C-25,-6 -8,-12 6,-12C22,-12 30,-2 28,8C26,17 10,18 -4,18C-16,18 -25,17 -25,9Z', '#f3f7fc', 2.8);
    shape(ctx, 'M-23,11C-14,16 10,17 27,9C24,17 10,18 -4,18C-16,18 -23,16 -23,11Z', '#d3deec');
    turn(ctx, 6, 10, w * 0.35, () => shape(ctx, 'M10,8Q8,20 -4,23Q-7,18 -1,9Z', '#e2eaf4', 2.5));
    oval(ctx, 16, -9, 16.6, 15.4, '#ffffff', 2.8);
    shine(ctx, 8, -18, 4, 1.7, -0.6);
    blush(ctx, 7.6, -4, 1.5); blush(ctx, 28.6, -4.4, 1.1);
    eye(ctx, 12, -10, 1.35, blinking(time + 0.8) ? 'blink' : 'open'); eye(ctx, 25.4, -10.4, 1.15, blinking(time + 0.8) ? 'blink' : 'open');
    oval(ctx, 19.6, -4.8, 2.9, 2, '#2e1d14');
    shape(ctx, 'M16.4,-1.4Q18,1 19.7,-1.4Q21.4,1 23,-1.4', null, 1.7);
    shape(ctx, 'M8,-1L2,-2M8,1.6L2.6,3M30,-1.4L35,-3M30,1L35,2', null, 1.2);
  });
}

export function drawGull(ctx: Ctx, x: number, y: number, vx: number, time: number) {
  const f = 0.35 + Math.sin(time * 9 + x * 0.01) * 0.75;
  oval(ctx, x, y + 34, 17, 5, 'rgba(50,90,150,0.22)');
  at(ctx, x, y + f * -2.5, vx >= 0 ? 1.05 : -1.05, 1.05, 0.06, () => {
    at(ctx, 2, -4, 1, f, 0, () => shape(ctx, 'M8,0Q10,-24 -6,-32Q-20,-34 -26,-28Q-12,-22 -8,0Z', '#b7c4d8', 2.4));
    shape(ctx, 'M-12,1L-27,-3L-25,3L-28,7L-12,7Z', '#dfe7f1', 2.3);
    shape(ctx, 'M-16,4C-14,-7 0,-9 10,-8C20,-8 22,4 12,9C2,13 -14,12 -16,4Z', '#ffffff', 2.5);
    oval(ctx, 14, -9, 10, 9.4, '#ffffff', 2.5);
    shape(ctx, 'M8,-1Q15,3 20,-2Q17,3 10,4Z', '#fff');
    shape(ctx, 'M22,-9Q32,-8 32,-3Q31,0 28.6,-1.6Q25,-3 21,-3.6Z', '#ffb02e', 2);
    shape(ctx, 'M22,-6L28,-5', null, 1.4);
    blush(ctx, 11, -4.4, 1);
    eye(ctx, 15.4, -10.6, 1, 'angry', 1);
    at(ctx, -2, -3, 1, f, 0, () => { shape(ctx, 'M9,0Q4,-22 -14,-28Q-28,-30 -36,-22Q-20,-18 -10,2Z', '#dbe4f0', 2.4); shape(ctx, 'M-14,-28Q-28,-30 -36,-22L-24,-19Z', '#56607a'); });
  });
}

export function drawWalrus(ctx: Ctx, x: number, y: number, invuln: number, time: number, wait: number) {
  const hit = invuln > 0;
  // il se dresse avant de fendre la glace, puis retombe
  const rear = wait < 0.55 ? 1 - wait / 0.55 : 0;
  const slam = wait > 2.3 ? (wait - 2.3) / 0.3 : 0;
  const b = Math.sin(time * 3);
  oval(ctx, x, y + 32, 56, 11, 'rgba(50,90,150,0.3)');
  at(ctx, x + (hit ? Math.sin(time * 60) * 3 : 0), y + 30 - rear * 10, 1.08 * (1 + slam * 0.1 - rear * 0.05), 1.08 * (1 - slam * 0.13 + rear * 0.09 + b * 0.012), 0, () => {
    ctx.translate(0, -30);
    for (const d of [-1, 1]) at(ctx, d * 32, 14, d, 1, -rear * 1.1 + b * 0.08, () => { shape(ctx, 'M-8,-10Q14,-8 22,8Q24,16 14,16Q0,16 -9,8Z', '#a56f68', 2.7); shape(ctx, 'M10,14L8,9M16,14L15,9', null, 1.8); });
    shape(ctx, 'M-42,16C-46,-8 -26,-30 0,-30C26,-30 46,-8 42,16C40,30 20,32 0,32C-20,32 -40,30 -42,16Z', '#c18a7e', 2.9);
    oval(ctx, 0, 19, 25, 12, '#e8c0ae');
    shine(ctx, -28, -8, 3, 8, 0.6);
    oval(ctx, 0, -17, 28, 23, '#cf9a8c', 2.8);
    shine(ctx, -14, -32, 6, 2.4, -0.4);
    for (const d of [-1, 1]) shape(ctx, d < 0 ? 'M-12,-4Q-14,14 -8,22Q-3,14 -4,-3Z' : 'M12,-4Q14,14 8,22Q3,14 4,-3Z', '#fffbe8', 2.4);
    if (hit || rear > 0.3) oval(ctx, 0, 2, 5, 5.6, '#8c3b30', 2);
    oval(ctx, -9.6, -7, 12, 9, '#f0cfbd', 2.5); oval(ctx, 9.6, -7, 12, 9, '#f0cfbd', 2.5);
    oval(ctx, 0, -14, 5, 3.5, '#4a2c2a', 1.6); shine(ctx, -1, -15, 1.8, 0.8);
    for (const d of [-1, 1]) { for (const [dx, dy] of [[8, -8], [13, -5], [8, -3]]) oval(ctx, d * dx, dy, 1, 1, '#8a5a50'); shape(ctx, d < 0 ? 'M-19,-7L-31,-9M-19,-3L-30,0' : 'M19,-7L31,-9M19,-3L30,0', null, 1.8, '#fffaf0'); }
    blush(ctx, -22, -14, 1.6); blush(ctx, 22, -14, 1.6);
    eye(ctx, -11, -22, 1.55, hit ? 'ouch' : 'angry', 1); eye(ctx, 11, -22, 1.55, hit ? 'ouch' : 'angry', -1);
    crown(ctx, 0, -43, 1);
  });
}
