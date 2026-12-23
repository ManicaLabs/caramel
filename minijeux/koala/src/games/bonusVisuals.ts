import { ARCADE_W } from './types';

/** Ce que l'écran montre du terrain, en unités de jeu (mis à jour à chaque image) ; `x`, `y` : la barre du boss, sous le bandeau. */
export const hudSpot = { x: ARCADE_W / 2, y: 56, left: 0, right: ARCADE_W };

const lit = new Map<string, string>();
/** Couleur #rrggbb éclaircie jusqu'à bien se lire dans son contour brun. */
export function readable(color: string): string {
  let c = lit.get(color);
  if (!c) {
    let rgb = /^#[\da-f]{6}$/i.test(color) ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) : null;
    while (rgb && rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11 < 180) rgb = rgb.map((v) => v + (256 - v) * 0.12);
    lit.set(color, (c = rgb ? `rgb(${rgb.map(Math.round).join(', ')})` : color));
  }
  return c;
}

/** Texte du jeu, cerné de brun : lisible sur tous les décors, même sur un petit téléphone. */
export function drawLabel(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, size = 14): void {
  ctx.font = `700 ${size}px Andika, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.3;
  ctx.strokeStyle = 'rgba(56, 30, 22, 0.92)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = readable(color);
  ctx.fillText(text, x, y);
}

export interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  /** Secondes depuis son apparition ; absent : il vient d'arriver. */
  age?: number;
}

export function stepFloatingPopups(popups: FloatingPopup[], dt: number): void {
  for (let i = popups.length - 1; i >= 0; i--) {
    const p = popups[i];
    if (p.age === undefined) {
      // un nouveau message se pose au-dessus des autres, jamais dessus
      const under = () => popups.find((o) => o.age !== undefined && Math.abs(o.y - p.y) < 22 && Math.abs(o.x - p.x) < (o.text.length + p.text.length) * 5.5);
      for (let o = under(); o; o = under()) p.y = o.y - 23;
      p.age = 0;
    }
    p.age += dt;
    p.y -= 34 * dt;
    p.life -= dt;
    if (p.life <= 0) popups.splice(i, 1);
  }
}

export function drawFloatingPopups(
  ctx: CanvasRenderingContext2D,
  popups: FloatingPopup[],
): void {
  for (const p of popups) {
    const age = p.age ?? 1;
    const k = 1 - Math.exp(-age * 16) * Math.cos(age * 24); // petit rebond à l'apparition
    const half = p.text.length * 5.2 + 8;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2.5));
    ctx.translate(Math.max(hudSpot.left + half, Math.min(hudSpot.right - half, p.x)), p.y);
    ctx.scale(k, k);
    drawLabel(ctx, p.text, 0, 0, p.color, 19);
    ctx.restore();
  }
}

export function drawShieldAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  stacks: number,
  color = '52, 211, 153',
): void {
  if (stacks <= 0) return;
  ctx.save();
  ctx.strokeStyle = `rgba(${color}, 0.82)`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  if (stacks >= 2) {
    ctx.strokeStyle = `rgba(${color}, 0.45)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius + 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSpeedStreaks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  stacks: number,
  horizontal = false,
  color = '74, 222, 128',
): void {
  if (stacks <= 0) return;
  ctx.save();
  ctx.strokeStyle = `rgba(${color}, ${0.24 + stacks * 0.1})`;
  ctx.lineWidth = 2;
  for (let w = -1; w <= 1; w += 2) {
    ctx.beginPath();
    if (horizontal) {
      ctx.moveTo(x - 16, y + w * 14);
      ctx.lineTo(x - 36 - stacks * 5, y + w * 18);
    } else {
      ctx.moveTo(x + w * 20, y + 10);
      ctx.lineTo(x + w * 26, y + 30 + stacks * 4);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Barre du boss : une capsule claire comme le bandeau, un cran par coup à donner. */
export function drawBossHealthBar(
  ctx: CanvasRenderingContext2D,
  name: string,
  hp: number,
  maxHp: number,
  barColor = '#f43f5e',
): void {
  const w = 220;
  const x = hudSpot.x - w / 2;
  const y = hudSpot.y;
  const bar = (len: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y + 5, len, 9, 4.5);
    ctx.fill();
  };
  ctx.save();
  ctx.fillStyle = 'rgba(255, 253, 249, 0.94)';
  ctx.strokeStyle = '#f4bccd';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x - 16, y - 21, w + 32, 42, 21);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7a3410';
  ctx.font = '700 16px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, hudSpot.x, y - 7);
  bar(w, '#efe2d6');
  const left = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  if (left > 0) bar(Math.max(9, w * left), barColor);
  if (maxHp <= 12) {
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.95)';
    ctx.beginPath();
    for (let i = 1; i < maxHp; i++) { ctx.moveTo(x + (w * i) / maxHp, y + 5); ctx.lineTo(x + (w * i) / maxHp, y + 14); }
    ctx.stroke();
  }
  ctx.restore();
}

export type AnimParticleKind = 'spark' | 'dust' | 'bubble' | 'feather' | 'note' | 'ember' | 'leaf';

export interface AnimParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  kind: AnimParticleKind;
  rot: number;
}

export function spawnParticles(
  list: AnimParticle[],
  x: number,
  y: number,
  count: number,
  opts: {
    color: string;
    kind?: AnimParticleKind;
    speed?: number;
    size?: number;
    life?: number;
    vyBias?: number;
  },
): void {
  const kind = opts.kind ?? 'spark';
  const speed = opts.speed ?? 95;
  const size = opts.size ?? 4;
  const life = opts.life ?? 0.55;
  const vyBias = opts.vyBias ?? -20;
  for (let i = 0; i < count; i++) {
    if (list.length >= 90) list.shift();
    const ang = (Math.PI * 2 * i) / Math.max(1, count) + (Math.random() - 0.5) * 0.7;
    const spd = speed * (0.45 + Math.random() * 0.75);
    list.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd + vyBias,
      size: size * (0.75 + Math.random() * 0.55),
      color: opts.color,
      life,
      maxLife: life,
      kind,
      rot: Math.random() * Math.PI * 2,
    });
  }
}

export function stepParticles(list: AnimParticle[], dt: number): void {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    if (p.kind === 'bubble') {
      p.vy -= 48 * dt;
    } else if (p.kind === 'dust' || p.kind === 'note' || p.kind === 'ember') {
      p.vy -= 18 * dt;
    } else {
      p.vy += 110 * dt;
    }
    p.rot += 4.2 * dt;
    p.life -= dt;
    if (p.life <= 0) list.splice(i, 1);
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D, list: AnimParticle[]): void {
  for (const p of list) {
    const t = Math.max(0, Math.min(1, p.life / Math.max(0.01, p.maxLife)));
    ctx.save();
    ctx.globalAlpha = t * 0.92;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.kind === 'bubble') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.4;
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (1.15 - t * 0.25), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-p.size * 0.3, -p.size * 0.3, Math.max(0.8, p.size * 0.24), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'note') {
      ctx.rotate(-p.rot);
      ctx.fillStyle = p.color;
      ctx.font = `bold ${Math.round(p.size * 2.8)}px Andika, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♪', 0, 0);
    } else if (p.kind === 'feather' || p.kind === 'leaf') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = p.color;
      const r = p.size * (0.5 + t * 0.6);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.5);
      ctx.lineTo(r * 0.5, -r * 0.5);
      ctx.lineTo(r * 1.5, 0);
      ctx.lineTo(r * 0.5, r * 0.5);
      ctx.lineTo(0, r * 1.5);
      ctx.lineTo(-r * 0.5, r * 0.5);
      ctx.lineTo(-r * 1.5, 0);
      ctx.lineTo(-r * 0.5, -r * 0.5);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (0.4 + t * 0.7), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawMotionTrail(
  ctx: CanvasRenderingContext2D,
  points: Array<{ x: number; y: number }>,
  color: string,
  baseWidth = 6,
): void {
  if (points.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 1; i < points.length; i++) {
    const ratio = i / points.length;
    ctx.globalAlpha = ratio * 0.45;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, baseWidth * ratio);
    ctx.beginPath();
    ctx.moveTo(points[i - 1].x, points[i - 1].y);
    ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
  }
  ctx.restore();
}


