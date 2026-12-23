// Ce que la baleine et le dauphin partagent sous l'eau : tortue, tourbillon, bulles, coraux.
import { TAU, at, blinking, blush, eye, hash, mod, oval, shape, shine, turn, type Ctx } from './pinceaux';

export function drawTurtle(ctx: Ctx, x: number, y: number, time: number, ready: boolean) {
  const p = Math.sin(time * 5);
  at(ctx, x, y + Math.sin(time * 2.4) * 2.5, 0.62, 0.62, 0, () => {
    if (ready) oval(ctx, 2, 0, 35 + p * 1.5, 31 + p * 1.5, 'rgba(160,255,214,0.22)');
    turn(ctx, 12, 8, 0.3 - p * 0.3, () => shape(ctx, 'M10,6C8,16 2,24 -8,28C-10,22 -4,12 0,6Z', '#5aa65e', 2.6));
    shape(ctx, 'M-22,8Q-32,10 -34,16Q-24,18 -16,12Z', '#6fbf6a', 2.6);
    oval(ctx, 28, 0, 13, 12, '#8ad67c', 2.6);
    shine(ctx, 26, -7, 4.4, 1.8, -0.3);
    eye(ctx, 27, -1, 1.15, blinking(time + 1) ? 'blink' : 'open');
    eye(ctx, 36, -1.6, 0.95, blinking(time + 1) ? 'blink' : 'open');
    blush(ctx, 23.5, 5, 1);
    shape(ctx, 'M30,5.4Q33,8 36,5', null, 1.7);
    shape(ctx, 'M-26,10C-28,-8 -14,-20 0,-20C14,-20 22,-8 20,10Q-4,17 -26,10Z', '#e59a4f', 2.8);
    shape(ctx, 'M-12,-16L-6,-6L8,-6L13,-15M-6,-6L-13,6L-24,4M8,-6L14,5L20,4M-13,6L-10,13M14,5L11,13', null, 2, '#b86a2f');
    shine(ctx, -8, -13, 5, 2, -0.4);
    shape(ctx, 'M-27,9Q-4,18 21,9L21,13Q-4,22 -26,13Z', '#ffe3ad', 2.2);
    turn(ctx, 8, 10, p * 0.35, () => shape(ctx, 'M14,10C10,20 2,29 -9,31C-10,24 -2,15 2,9Z', '#8ad67c', 2.6));
  });
}

export function drawWhirl(ctx: Ctx, x: number, y: number, r: number, time: number) {
  at(ctx, x, y, 1, 1, 0, () => {
    oval(ctx, 0, 0, r * 1.05, r * 1.05, 'rgba(150,235,255,0.12)');
    ctx.rotate(time * 2.6);
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 3; arm++) {
      ctx.rotate(TAU / 3);
      for (const [w, c] of [[7, 'rgba(120,215,245,0.4)'], [2.6, 'rgba(240,253,255,0.85)']] as const) {
        ctx.beginPath();
        for (let i = 0; i <= 9; i++) { const u = i / 9; ctx.lineTo(Math.cos(u * 3.4) * r * u, Math.sin(u * 3.4) * r * u); }
        ctx.lineWidth = w;
        ctx.strokeStyle = c;
        ctx.stroke();
      }
    }
    for (let i = 0; i < 4; i++) oval(ctx, Math.cos(i * 1.7) * r * 0.8, Math.sin(i * 1.7) * r * 0.8, 2.6, 2.6, 'rgba(255,255,255,0.7)');
  });
}

/** Bulles qui montent du fond jusqu'à `top`. */
export function drawBubbles(ctx: Ctx, time: number, top: number, n: number, drift = 0) {
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(220,248,255,0.55)';
  ctx.fillStyle = 'rgba(220,248,255,0.14)';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const r = 1.8 + hash(i + 31) * 4.4;
    const y = 660 - mod(hash(i) * 700 + time * (22 + r * 5), 680 - top);
    const x = mod(hash(i + 77) * 760 + Math.sin(time * 1.4 + i) * 9 - drift, 760) - 20;
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, TAU);
  }
  ctx.fill();
  ctx.stroke();
}

/** Coraux, éponges et étoiles de mer du fond (peints une fois). */
export function coral(ctx: Ctx, kind: number, x: number, y: number, k: number, a: string, b: string) {
  at(ctx, x, y, k, k, 0, () => {
    if (kind === 0) {
      for (const [p, w] of [[[0, 4, -2, -30, -4, -54], 10], [[-1, -14, -20, -22, -22, -42], 8], [[-3, -26, 16, -32, 20, -56], 8], [[-13, -28, -32, -28, -36, -34], 6], [[12, -38, 28, -36, 32, -44], 6]] as Array<[number[], number]>) limbFlat(ctx, p, w, a);
      for (const [dx, dy] of [[-4, -54], [-22, -42], [20, -56], [-36, -34], [32, -44]]) oval(ctx, dx, dy, 3, 3, b);
    } else if (kind === 1) {
      for (let i = 0; i < 9; i++) { const t = -2.7 + i * 0.28; limbFlat(ctx, [0, 0, Math.cos(t) * 22, Math.sin(t) * 26, Math.cos(t) * 40, Math.sin(t) * 46], 5, i % 2 ? a : b); }
      oval(ctx, 0, 0, 16, 9, a);
    } else if (kind === 2) {
      for (const [dx, h, w] of [[-15, 32, 9], [0, 50, 11], [15, 25, 8]]) {
        ctx.fillStyle = a; ctx.beginPath(); ctx.roundRect(dx - w, -h, w * 2, h + 8, w * 0.8); ctx.fill();
        oval(ctx, dx, -h + 3, w * 0.8, 4.4, b);
      }
    } else {
      ctx.fillStyle = a;
      ctx.beginPath(); ctx.arc(0, 0, 28, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = b; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (const r of [8, 15, 22]) { ctx.beginPath(); ctx.arc(0, 2, r, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }
    }
  });
}
function limbFlat(ctx: Ctx, p: number[], w: number, c: string) {
  ctx.lineCap = 'round'; ctx.lineWidth = w; ctx.strokeStyle = c;
  ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[2], p[3], p[4], p[5]); ctx.stroke();
}
export function starfish(ctx: Ctx, x: number, y: number, k: number, c: string) {
  at(ctx, x, y, k, k * 0.7, 0.3, () => {
    for (let i = 0; i < 5; i++) { ctx.rotate(TAU / 5); limbFlat(ctx, [0, 0, 0, 7, 0, 13], 9, c); }
    for (let i = 0; i < 5; i++) { ctx.rotate(TAU / 5); oval(ctx, 0, 8, 1.5, 1.5, 'rgba(255,255,255,0.6)'); }
  });
}
/** Banc de petits poissons en silhouette. */
export function school(ctx: Ctx, x: number, y: number, dir: number, time: number, c: string) {
  for (let i = 0; i < 8; i++) {
    const fx = x + ((i % 4) * 24 + (i > 3 ? 12 : 0)) * dir + Math.sin(time * 1.6 + i) * 3;
    const fy = y + (i > 3 ? 15 : 0) + Math.sin(time * 1.3 + i * 1.7) * 5;
    at(ctx, fx, fy, dir, 1, 0, () => shape(ctx, 'M9,0Q0,-6 -7,0L-13,-5L-12,0L-13,5L-7,0Q0,6 9,0Z', c));
  }
}
