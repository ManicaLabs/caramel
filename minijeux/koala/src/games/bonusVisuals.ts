import { ARCADE_W } from './types';

export interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export function stepFloatingPopups(popups: FloatingPopup[], dt: number): void {
  for (let i = popups.length - 1; i >= 0; i--) {
    const p = popups[i];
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
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
    ctx.font = '800 13px Andika, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
    ctx.restore();
  }
}

export function drawPowerOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  color: string,
  symbol: string,
  tag: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  const pulse = 1 + Math.sin(time * 7) * 0.08;
  ctx.save();
  ctx.scale(pulse, pulse);
  ctx.fillStyle = `${color}44`;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 12px Andika, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 0, 1);
  ctx.restore();

  ctx.font = '800 9.5px Andika, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.strokeText(tag, 0, 24);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(tag, 0, 24);
  ctx.restore();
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

/** Où tracer la barre du boss, en unités du terrain : la caméra la garde sous le bandeau. */
export const bossBarSpot = { x: ARCADE_W / 2, y: 56 };

export function drawBossHealthBar(
  ctx: CanvasRenderingContext2D,
  name: string,
  hp: number,
  maxHp: number,
  barColor = '#f43f5e',
): void {
  const w = 240;
  const { x: cx, y } = bossBarSpot;
  const x = cx - w / 2;
  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 16, w + 20, 34, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.font = '800 11px Andika, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`BOSS · ${name} (${Math.ceil(hp)}/${maxHp})`, cx, y - 5);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.beginPath();
  ctx.roundRect(x, y + 4, w, 8, 4);
  ctx.fill();

  if (ratio > 0) {
    ctx.fillStyle = barColor;
    ctx.beginPath();
    ctx.roundRect(x, y + 4, Math.max(8, w * ratio), 8, 4);
    ctx.fill();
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


