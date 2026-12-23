// Compagnons débloqués en jouant : leur nom, et le trait lumineux quand ils aident.
import { drawLabel } from './bonusVisuals';

export function drawCompanionTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  color = '#fde047',
): void {
  ctx.save();
  drawLabel(ctx, text, x, y, color);
  ctx.restore();
}

export function drawCompanionAssistBeam(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  progress: number,
): void {
  if (progress <= 0) return;
  ctx.save();
  const alpha = Math.max(0, Math.min(1, progress));
  const midX = (x1 + x2) * 0.5;
  const midY = (y1 + y2) * 0.5 - 24;
  ctx.globalAlpha = alpha * 0.85;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(midX, midY, x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Traveling sparkle orb along curve
  const t = 1 - alpha;
  const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
  const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px, py, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
