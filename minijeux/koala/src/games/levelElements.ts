// Rich vector sprites for level-unlocked companions, monsters, NPCs, and obstacles

const OUTLINE = '#1b1917';

function companionEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  iris = '#1c1917',
): void {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(0.75, r * 0.34);
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.2, r * 1.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.arc(x + r * 0.12, y + r * 0.05, r * 0.88, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x + r * 0.16, y + r * 0.08, r * 0.48, 0, Math.PI * 2);
  ctx.fill();

  // Catchlights
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.28, y - r * 0.34, Math.max(0.85, r * 0.4), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + r * 0.42, y + r * 0.32, Math.max(0.5, r * 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function companionShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  alpha = 0.2,
): void {
  ctx.save();
  ctx.fillStyle = `rgba(15, 23, 42, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCompanionTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  color = '#fde047',
): void {
  ctx.save();
  ctx.font = '800 9.5px Andika, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeText(`✦ ${text}`, x, y);
  ctx.fillStyle = color;
  ctx.fillText(`✦ ${text}`, x, y);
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

export function drawFoalCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bob: number,
  readyGlow = false,
  facing = 1,
): void {
  ctx.save();
  const bounce = Math.abs(Math.sin(bob * 1.8)) * -3.5;
  companionShadow(ctx, x, y + 6, 15, 4.5, 0.24);
  ctx.translate(x, y + bounce);
  ctx.scale(facing >= 0 ? 1 : -1, 1);

  if (readyGlow) {
    const aura = ctx.createRadialGradient(0, -11, 3, 0, -11, 26);
    aura.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
    aura.addColorStop(0.6, 'rgba(244, 114, 182, 0.22)');
    aura.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -11, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Flowing rosy-gold tail
  const tailWag = Math.sin(bob * 3.2) * 3.5;
  const tailGrad = ctx.createLinearGradient(-11, -10, -22, -4);
  tailGrad.addColorStop(0, '#f472b6');
  tailGrad.addColorStop(1, '#fde047');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(-11, -11);
  ctx.quadraticCurveTo(-21, -13 + tailWag * 0.4, -22, -4 + tailWag);
  ctx.quadraticCurveTo(-18, 0 + tailWag * 0.6, -12, -7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Back legs
  const stride = Math.sin(bob * 2.8) * 4.5;
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.roundRect(-9 - stride * 0.4, -4, 3.6, 9, 1.5);
  ctx.roundRect(4 + stride * 0.4, -4, 3.6, 9, 1.5);
  ctx.fill();
  ctx.stroke();

  // Body with warm chestnut gradient
  const coat = ctx.createLinearGradient(-12, -18, 10, -2);
  coat.addColorStop(0, '#f6d1a8');
  coat.addColorStop(0.55, '#e2a872');
  coat.addColorStop(1, '#c9854c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-12, -9);
  ctx.bezierCurveTo(-13, -17, -4, -18, 6, -16);
  ctx.bezierCurveTo(13, -15, 13, -5, 8, -3);
  ctx.bezierCurveTo(0, -2, -11, -2, -12, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream dapple heart spot
  ctx.fillStyle = 'rgba(255, 247, 237, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-3, -10, 4, 2.7, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Front legs with tiny dark hooves
  ctx.fillStyle = '#eab685';
  ctx.beginPath();
  ctx.roundRect(-6 + stride * 0.45, -3, 3.6, 9, 1.5);
  ctx.roundRect(7 - stride * 0.45, -3, 3.6, 9, 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-6 + stride * 0.45, 4, 3.6, 2.2);
  ctx.fillRect(7 - stride * 0.45, 4, 3.6, 2.2);

  // Curved neck & head
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(4, -14);
  ctx.quadraticCurveTo(6, -24, 11, -24);
  ctx.quadraticCurveTo(19, -23, 19, -17);
  ctx.quadraticCurveTo(18, -13, 12, -13);
  ctx.quadraticCurveTo(9, -11, 5, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pointed pony ear
  ctx.fillStyle = '#eab685';
  ctx.beginPath();
  ctx.moveTo(8, -23);
  ctx.lineTo(7, -29);
  ctx.lineTo(12, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rosy pastel mane curls
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.arc(7, -22, 3.4, 0, Math.PI * 2);
  ctx.arc(4, -18, 3.1, 0, Math.PI * 2);
  ctx.arc(12, -24, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft muzzle blush & star blaze
  ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
  ctx.beginPath();
  ctx.ellipse(13, -16.5, 2.3, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(17.5, -17, 1.1, 0, Math.PI * 2);
  ctx.fill();

  companionEye(ctx, 13, -19.8, 2.1, '#7c3aed');
  ctx.restore();
}

export function drawToucanCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  active: boolean,
  flapSpeed = 1,
): void {
  ctx.save();
  const hover = Math.sin(time * 3.8) * 3;
  companionShadow(ctx, x, y + 8, 12, 4, 0.22);
  ctx.translate(x, y + hover);

  if (active) {
    const glow = ctx.createRadialGradient(0, -12, 4, 0, -12, 28);
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.42)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -12, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';

  // Tail feathers
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.lineTo(-19, 5);
  ctx.lineTo(-14, 8);
  ctx.lineTo(-4, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plumage body
  const bodyGrad = ctx.createLinearGradient(-10, -24, 10, 2);
  bodyGrad.addColorStop(0, '#334155');
  bodyGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, -10, 11, 14, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden throat bib
  const bib = ctx.createLinearGradient(0, -22, 6, -4);
  bib.addColorStop(0, '#fef08a');
  bib.addColorStop(1, '#f59e0b');
  ctx.fillStyle = bib;
  ctx.beginPath();
  ctx.ellipse(4, -12, 6.2, 8.5, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Articulated flapping wing
  const flap = Math.sin(time * 9 * flapSpeed) * (active ? 0.55 : 0.18);
  ctx.save();
  ctx.translate(-3, -12);
  ctx.rotate(-0.2 + flap);
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(-5, 2, 7.5, 4.5, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Vibrant tropical beak
  const beakGrad = ctx.createLinearGradient(6, -18, 25, -13);
  beakGrad.addColorStop(0, '#fde047');
  beakGrad.addColorStop(0.65, '#f97316');
  beakGrad.addColorStop(1, '#dc2626');
  ctx.fillStyle = beakGrad;
  ctx.beginPath();
  ctx.moveTo(6, -21.5);
  ctx.bezierCurveTo(18, -23.5, 25, -18.5, 24, -13.5);
  ctx.quadraticCurveTo(15, -12.5, 6, -14.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Beak smile line
  ctx.beginPath();
  ctx.moveTo(7, -16.5);
  ctx.quadraticCurveTo(16, -16.5, 22, -14.5);
  ctx.stroke();

  // Turquoise eye ring + catchlight eye
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(3.5, -18.2, 4.2, 0, Math.PI * 2);
  ctx.fill();
  companionEye(ctx, 4, -18.2, 2.2, '#0284c7');

  // Tiny talons
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, 3);
  ctx.lineTo(-2, 6);
  ctx.moveTo(4, 3);
  ctx.lineTo(4, 6);
  ctx.stroke();
  ctx.restore();
}

export function drawDucklingCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  readySteam = false,
): void {
  ctx.save();
  const bob = Math.sin(time * 5.2) * 2.2;
  // Water ripple rings around paddling duckling
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
  ctx.lineWidth = 1.5;
  const rip = 14 + Math.sin(time * 4) * 2.5;
  ctx.beginPath();
  ctx.ellipse(x, y + 3, rip, 5.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.translate(x, y + bob);
  if (readySteam) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
    ctx.beginPath();
    ctx.arc(2, -8, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';

  // Fluffy buttercup body with tail curl
  const bodyGrad = ctx.createRadialGradient(2, -7, 2, 0, -4, 15);
  bodyGrad.addColorStop(0, '#fef08a');
  bodyGrad.addColorStop(1, '#facc15');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.quadraticCurveTo(-11, -11, -3, -10);
  ctx.bezierCurveTo(8, -11, 13, -4, 10, 2);
  ctx.bezierCurveTo(3, 5, -9, 4, -14, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Little flapping wing
  const wRot = Math.sin(time * 8) * 0.2;
  ctx.save();
  ctx.translate(-2, -4);
  ctx.rotate(wRot);
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.2, 3.8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Head & adorable crest feather
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(6.5, -13.5, 6.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(4, -19.5);
  ctx.quadraticCurveTo(2, -24, 6.5, -22.5);
  ctx.quadraticCurveTo(8, -24.5, 9, -20);
  ctx.fill();
  ctx.stroke();

  // Coral-orange bill
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.ellipse(13.5, -12.5, 4.6, 2.4, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Blush & glint eye
  ctx.fillStyle = 'rgba(251, 113, 133, 0.5)';
  ctx.beginPath();
  ctx.arc(8, -10.5, 2, 0, Math.PI * 2);
  ctx.fill();
  companionEye(ctx, 8.8, -14.2, 1.9, '#1e293b');
  ctx.restore();
}

export function drawKittenCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: number,
  time: number,
  dashing = false,
): void {
  ctx.save();
  const hop = Math.abs(Math.sin(time * (dashing ? 13 : 7.5))) * (dashing ? -4 : -2.2);
  companionShadow(ctx, x, y + 2, 11, 3.5, 0.25);
  ctx.translate(x, y + hop);
  ctx.scale(facing >= 0 ? 1 : -1, 1);

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Swishing curved tail
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-7, -6);
  ctx.quadraticCurveTo(-15, -11 + Math.sin(time * 9) * 4, -13, -18);
  ctx.stroke();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-7, -6);
  ctx.quadraticCurveTo(-15, -11 + Math.sin(time * 9) * 4, -13, -18);
  ctx.stroke();

  // Cute paws
  const run = Math.sin(time * 12) * 3;
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(-4 + run * 0.4, -1.2, 3, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(5 - run * 0.4, -1.2, 3, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Plump tabby body
  const fur = ctx.createLinearGradient(-8, -14, 8, -2);
  fur.addColorStop(0, '#fde68a');
  fur.addColorStop(1, '#f59e0b');
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, -7, 9.5, 6.2, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tabby stripes
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-3, -12.5);
  ctx.lineTo(-2, -9);
  ctx.moveTo(1, -12.5);
  ctx.lineTo(1.5, -9);
  ctx.stroke();

  // Head & pointed ears
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.arc(6.5, -14.5, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (const [ex, tipX, endX] of [
    [2.5, 3, 6.2],
    [7.5, 10.5, 11.5],
  ]) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(ex, -19);
    ctx.lineTo(tipX, -25);
    ctx.lineTo(endX, -18.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.moveTo(ex + 1, -19.3);
    ctx.lineTo(tipX + 0.3, -22.8);
    ctx.lineTo(endX - 0.8, -19);
    ctx.closePath();
    ctx.fill();
  }

  // Tiny whiskers + emerald eyes
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(11, -13);
  ctx.lineTo(15, -14);
  ctx.moveTo(11, -12);
  ctx.lineTo(15, -11.5);
  ctx.stroke();

  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(11.2, -13, 1.1, 0, Math.PI * 2);
  ctx.fill();
  companionEye(ctx, 8.8, -15, 1.95, '#10b981');
  ctx.restore();
}

export function drawPuppyCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  barkPulse = false,
): void {
  ctx.save();
  const trot = Math.sin(time * 9.5) * 2.1;
  companionShadow(ctx, x, y + 5, 13, 5, 0.22);
  ctx.translate(x, y + trot);

  if (barkPulse) {
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -1, 18 + Math.sin(time * 18) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Wagging fluffy tail
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-9, 1);
  ctx.quadraticCurveTo(-15, -2 + Math.sin(time * 15) * 5, -17, -6);
  ctx.stroke();

  // Cream puppy body
  const coat = ctx.createRadialGradient(2, -2, 2, 0, 0, 14);
  coat.addColorStop(0, '#fffbeb');
  coat.addColorStop(1, '#fde68a');
  ctx.fillStyle = coat;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(-1, 1, 11, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Red collar + gold tag
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(5.5, -1, 5.8, -0.9, 0.9);
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(10.5, 3, 2, 0, Math.PI * 2);
  ctx.fill();

  // Head & floppy caramel ears
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.arc(6.5, -3.5, 6.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const earFlop = Math.sin(time * 9.5) * 0.14;
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.ellipse(2, -7, 3.3, 5.8, -0.35 + earFlop, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(10.5, -7, 3.2, 5.4, 0.35 - earFlop, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glossy dark nose & catchlight eyes
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.ellipse(12.2, -2.2, 1.8, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  companionEye(ctx, 8.6, -5, 1.85, '#78350f');
  ctx.restore();
}

export function drawLionessCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  time: number,
  pouncing = false,
): void {
  ctx.save();
  companionShadow(ctx, x, y + 6, 17, 7, 0.24);
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (pouncing) ctx.scale(1.12, 0.92);

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Swishing tufted savanna tail
  const wag = Math.sin(time * 7.5) * 6;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.bezierCurveTo(-20, wag * 0.5, -26, -wag * 0.6, -29, wag * 0.3);
  ctx.stroke();
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.ellipse(-30, wag * 0.3, 3.5, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Animated running paws
  const stride = Math.sin(time * 11) * 4;
  ctx.fillStyle = '#eab308';
  for (const [px, py] of [
    [-8 + stride * 0.6, -9],
    [-8 - stride * 0.6, 9],
    [8 - stride * 0.6, -9],
    [8 + stride * 0.6, 9],
  ]) {
    ctx.beginPath();
    ctx.ellipse(px, py, 4.2, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Sleek lioness torso gradient
  const fur = ctx.createLinearGradient(-15, -10, 15, 10);
  fur.addColorStop(0, '#fde047');
  fur.addColorStop(0.6, '#eab308');
  fur.addColorStop(1, '#ca8a04');
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.moveTo(-15, 0);
  ctx.bezierCurveTo(-15, -10, 4, -12, 13, -6);
  ctx.bezierCurveTo(16, -2, 16, 2, 13, 6);
  ctx.bezierCurveTo(4, 12, -15, 10, -15, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Creamy chest ruff
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(9, 0, 5.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rounded ears + head
  ctx.fillStyle = '#ca8a04';
  ctx.beginPath();
  ctx.arc(9, -7.5, 3.2, 0, Math.PI * 2);
  ctx.arc(9, 7.5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.ellipse(14, 0, 8.2, 7.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Nose & eyes
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.ellipse(21, 0, 2, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  companionEye(ctx, 16.5, -3.1, 1.75, '#b45309');
  companionEye(ctx, 16.5, 3.1, 1.75, '#b45309');
  ctx.restore();
}

export function drawSeaTurtleCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  shieldReady = false,
): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 4) * 3);

  if (shieldReady) {
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(2, 0, 21 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';

  // Articulated paddling flippers (front + rear)
  const fl = Math.sin(time * 7.5) * 0.35;
  ctx.fillStyle = '#4ade80';
  for (const [fx, fy, rx, ry, rot] of [
    [4, -11, 8, 3.4, -0.55 + fl],
    [4, 11, 8, 3.4, 0.55 - fl],
    [-9, -8, 4.8, 2.5, -0.8 - fl * 0.5],
    [-9, 8, 4.8, 2.5, 0.8 + fl * 0.5],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(fx, fy, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Mosaic turquoise-emerald shell
  const shellGrad = ctx.createRadialGradient(-2, -3, 2, 0, 0, 14);
  shellGrad.addColorStop(0, '#34d399');
  shellGrad.addColorStop(0.65, '#15803d');
  shellGrad.addColorStop(1, '#14532d');
  ctx.fillStyle = shellGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 9.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden-mint scutes pattern
  ctx.strokeStyle = '#bbf7d0';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 5.2, Math.sin(a) * 5.2);
    ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 8);
    ctx.stroke();
  }

  // Cute sea turtle head with spots + catchlight eyes
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.ellipse(14.5, 0, 5.8, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  companionEye(ctx, 15.8, -1.8, 1.55, '#0f766e');
  companionEye(ctx, 15.8, 1.8, 1.55, '#0f766e');
  ctx.restore();
}

export function drawBabySealCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  boostActive = false,
): void {
  ctx.save();
  const wiggle = Math.sin(time * 7) * 0.08;
  companionShadow(ctx, x, y + 12, 13, 4.5, 0.2);
  ctx.translate(x, y + Math.sin(time * 6) * 2.4);
  ctx.rotate(wiggle);

  if (boostActive) {
    ctx.fillStyle = 'rgba(125, 211, 252, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';

  // Side & tail flippers
  const flap = Math.sin(time * 9) * 0.25;
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.ellipse(-10, 3, 5.5, 3, 0.5 + flap, 0, Math.PI * 2);
  ctx.ellipse(10, 3, 5.5, 3, -0.5 - flap, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Twin tail flippers
  ctx.beginPath();
  ctx.ellipse(-3.5, 14, 3.6, 5.2, -0.35, 0, Math.PI * 2);
  ctx.ellipse(3.5, 14, 3.6, 5.2, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pearlescent harp-seal pup body
  const pupGrad = ctx.createRadialGradient(-2, -6, 2, 0, 0, 16);
  pupGrad.addColorStop(0, '#ffffff');
  pupGrad.addColorStop(0.7, '#f1f5f9');
  pupGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = pupGrad;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.bezierCurveTo(10, -14, 12, 3, 7, 12);
  ctx.quadraticCurveTo(0, 15, -7, 12);
  ctx.bezierCurveTo(-12, 3, -10, -14, 0, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks, snout & glossy dark eyes
  ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
  ctx.beginPath();
  ctx.arc(-5.5, -4, 2.2, 0, Math.PI * 2);
  ctx.arc(5.5, -4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(0, -4.5, 2.2, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  companionEye(ctx, -4, -8, 1.9, '#0f172a');
  companionEye(ctx, 4, -8, 1.9, '#0f172a');
  ctx.restore();
}

export function drawBabyDragonCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  firing = false,
): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 5.5) * 3.5);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';

  const flap = Math.sin(time * 14) * 6.5;
  // Bat wings with amber membrane
  const wingGrad = ctx.createLinearGradient(0, -8, 0, 8);
  wingGrad.addColorStop(0, '#fde047');
  wingGrad.addColorStop(1, '#fb923c');
  ctx.fillStyle = wingGrad;
  for (const sgn of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sgn * 4, -1);
    ctx.quadraticCurveTo(sgn * 13, -12 + flap, sgn * 19, -5 + flap);
    ctx.quadraticCurveTo(sgn * 14, 2 + flap * 0.4, sgn * 11, 6);
    ctx.quadraticCurveTo(sgn * 7, 3, sgn * 4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Spiked tail curl
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.moveTo(-4, 7);
  ctx.quadraticCurveTo(-12, 15, -6, 18);
  ctx.lineTo(0, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plump dragonlet body & cream belly scales
  const body = ctx.createRadialGradient(-2, -3, 2, 0, 0, 12);
  body.addColorStop(0, '#fb923c');
  body.addColorStop(1, '#c2410c');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 1, 9.5, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(0, 4, 5.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny curved horns
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.moveTo(-4.5, -8);
  ctx.quadraticCurveTo(-7, -14, -2.5, -13);
  ctx.lineTo(-1.5, -8.5);
  ctx.moveTo(4.5, -8);
  ctx.quadraticCurveTo(7, -14, 2.5, -13);
  ctx.lineTo(1.5, -8.5);
  ctx.fill();
  ctx.stroke();

  if (firing) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.beginPath();
    ctx.arc(0, -10, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  companionEye(ctx, -3.5, -2.5, 1.85, '#f59e0b');
  companionEye(ctx, 3.5, -2.5, 1.85, '#f59e0b');
  ctx.restore();
}

export function drawFairyButterflySprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 6.4) * 4.5);
  const spread = 0.55 + Math.abs(Math.sin(time * 13)) * 0.55;

  // Soft fairy aura
  const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
  aura.addColorStop(0, 'rgba(244, 114, 182, 0.55)');
  aura.addColorStop(1, 'rgba(244, 114, 182, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 1.1;

  for (const sgn of [-1, 1]) {
    ctx.save();
    ctx.scale(sgn * spread, 1);
    const wingGrad = ctx.createLinearGradient(0, -10, 14, 6);
    wingGrad.addColorStop(0, '#f472b6');
    wingGrad.addColorStop(0.6, '#c084fc');
    wingGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = wingGrad;
    // Upper wing
    ctx.beginPath();
    ctx.moveTo(1, -1);
    ctx.bezierCurveTo(6, -14, 16, -12, 14, -2);
    ctx.bezierCurveTo(12, 2, 5, 2, 1, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lower wing
    ctx.beginPath();
    ctx.moveTo(1, 1);
    ctx.bezierCurveTo(10, 1, 12, 11, 5, 10);
    ctx.bezierCurveTo(2, 9, 1, 4, 1, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Stardust spot
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(8.5, -5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Luminous body & curled antennae
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.ellipse(0, 1, 2.8, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-1, -4);
  ctx.quadraticCurveTo(-4, -10, -6, -9);
  ctx.moveTo(1, -4);
  ctx.quadraticCurveTo(4, -10, 6, -9);
  ctx.stroke();
  ctx.restore();
}

export function drawFireflyCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 5.2) * 3);

  // Pulsing warm lantern halo
  const pulse = 15 + Math.sin(time * 7.5) * 3.5;
  const glow = ctx.createRadialGradient(0, 2, 2, 0, 2, pulse);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
  glow.addColorStop(0.45, 'rgba(250, 204, 21, 0.32)');
  glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 2, pulse, 0, Math.PI * 2);
  ctx.fill();

  // Shimmering wings
  const wingFlap = Math.sin(time * 24) * 0.25;
  ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(-6, -2, 6.2, 2.8, -0.45 + wingFlap, 0, Math.PI * 2);
  ctx.ellipse(6, -2, 6.2, 2.8, 0.45 - wingFlap, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Firefly lantern abdomen + tiny friendly head
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(0, 3, 4.6, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(0, -4, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-1.4, -4.5, 0.9, 0, Math.PI * 2);
  ctx.arc(1.4, -4.5, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCubBearCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  swiping = false,
): void {
  ctx.save();
  const hop = Math.abs(Math.sin(time * 5.4)) * -2.8;
  companionShadow(ctx, x, y + 6, 13, 4.5, 0.25);
  ctx.translate(x, y + hop);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';

  // Round ears with cream inner cup
  for (const ex of [-8.2, 8.2]) {
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.arc(ex, -15.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(ex, -15.2, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Plump seated cub torso & belly patch
  const coat = ctx.createRadialGradient(-2, -9, 2, 0, -4, 14);
  coat.addColorStop(0, '#b45309');
  coat.addColorStop(1, '#78350f');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(0, -1, 10.5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(0, 0.5, 5.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Animated paws (one raised when catching salmon/logs!)
  ctx.fillStyle = '#92400e';
  const pawLift = swiping ? -8 : Math.sin(time * 6) * 1.5;
  ctx.beginPath();
  ctx.ellipse(-9, -1 + pawLift * 0.4, 3.6, 2.8, -0.3, 0, Math.PI * 2);
  ctx.ellipse(9, -2 + pawLift, 3.8, 2.8, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cub head
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.arc(0, -10.5, 8.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream muzzle & shiny nose
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(0, -8, 4.6, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.ellipse(0, -9, 2, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  companionEye(ctx, -3.8, -12, 1.75, '#451a03');
  companionEye(ctx, 3.8, -12, 1.75, '#451a03');
  ctx.restore();
}

export function drawRoosterCompanionSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  crowing = false,
): void {
  ctx.save();
  const strut = Math.sin(time * 6.5) * 2.2;
  companionShadow(ctx, x, y + 11, 13, 4.5, 0.25);
  ctx.translate(x, y + strut);

  if (crowing) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -2, 20 + Math.sin(time * 18) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';

  // Iridescent emerald tail plumes
  const sway = Math.sin(time * 5.5) * 2.5;
  const tailGrad = ctx.createLinearGradient(-8, -2, -20, -10);
  tailGrad.addColorStop(0, '#0f766e');
  tailGrad.addColorStop(1, '#34d399');
  ctx.fillStyle = tailGrad;
  for (const [ty, angle] of [
    [-11, -0.35],
    [-6, -0.1],
    [-1, 0.15],
  ]) {
    ctx.beginPath();
    ctx.moveTo(-7, 1);
    ctx.quadraticCurveTo(-18, ty - 4 + sway, -19, ty + sway);
    ctx.quadraticCurveTo(-14, ty + 5 + angle * 8, -7, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Proud amber-russet body
  const body = ctx.createRadialGradient(2, -1, 2, 0, 2, 13);
  body.addColorStop(0, '#fdba74');
  body.addColorStop(0.65, '#f97316');
  body.addColorStop(1, '#c2410c');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 2, 10.5, 8.8, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Layered wing
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.ellipse(-1, 3, 6.2, 4, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head & neck
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(6.5, -5.5, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Scalloped red comb & wattle
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(3.5, -11.5, 2.8, 0, Math.PI * 2);
  ctx.arc(6.8, -12.5, 3.1, 0, Math.PI * 2);
  ctx.arc(9.8, -11, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(9.5, -1.2, 2.2, 3, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden beak (opens when crowing!)
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(11.5, -6.8);
  ctx.lineTo(18, crowing ? -6.5 : -4.8);
  ctx.lineTo(11.5, -4);
  if (crowing) {
    ctx.moveTo(11.5, -4);
    ctx.lineTo(17, -2);
    ctx.lineTo(11.5, -2.5);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  companionEye(ctx, 8.2, -6.5, 1.7, '#78350f');
  ctx.restore();
}


/* ==================== MONSTERS ==================== */

export function drawCrowMonsterSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(vx >= 0 ? 1 : -1, 1);
  const wing = Math.sin(time * 13) * 8;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.lineTo(-14, -12 + wing);
  ctx.lineTo(4, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(19, 1);
  ctx.lineTo(10, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(6, -2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHedgehogMonsterSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 9) * 1.5);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.fillStyle = '#78350f';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
    ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
    ctx.lineTo(Math.cos(a + 0.3) * 8, Math.sin(a + 0.3) * 8);
    ctx.fill();
  }
  ctx.fillStyle = '#d6b48a';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(-3, -2, 1.5, 0, Math.PI * 2);
  ctx.arc(3, -2, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawVultureMonsterSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shadowScale: number,
  time: number,
): void {
  ctx.save();
  // Ground shadow telegraph
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 36, 18 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y);
  const flap = Math.sin(time * 11) * 7;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-22, -10 + flap);
  ctx.lineTo(-8, 8);
  ctx.lineTo(8, 8);
  ctx.lineTo(22, -10 + flap);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.arc(0, 4, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPufferfishMonsterSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  puffed: boolean,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  const r = puffed ? 22 : 14;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.fillStyle = puffed ? '#f97316' : '#facc15';
  if (puffed) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + time * 0.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a) * (r + 7), Math.sin(a) * (r + 7));
      ctx.lineTo(Math.cos(a + 0.25) * r, Math.sin(a + 0.25) * r);
      ctx.fillStyle = '#fef08a';
      ctx.fill();
    }
  }
  ctx.fillStyle = puffed ? '#fb923c' : '#fde047';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(-5, -3, 2, 0, Math.PI * 2);
  ctx.arc(5, -3, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSeagullMonsterSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(vx >= 0 ? 1 : -1, 1);
  const wing = Math.sin(time * 12) * 8;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.lineTo(-14, -14 + wing);
  ctx.lineTo(5, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(12, -2);
  ctx.lineTo(22, 1);
  ctx.lineTo(12, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFireImpMonsterSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hp: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 8) * 3);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  // Bat-like flame wings
  const flap = Math.sin(time * 13) * 6;
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-22, -10 + flap);
  ctx.lineTo(-12, 8);
  ctx.closePath();
  ctx.moveTo(6, 0);
  ctx.lineTo(22, -10 + flap);
  ctx.lineTo(12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Imp body
  ctx.fillStyle = hp > 1 ? '#ef4444' : '#f97316';
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Horns & glowing eyes
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(-7, -10);
  ctx.lineTo(-11, -18);
  ctx.lineTo(-2, -12);
  ctx.moveTo(7, -10);
  ctx.lineTo(11, -18);
  ctx.lineTo(2, -12);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(-4.5, -1, 2.3, 0, Math.PI * 2);
  ctx.arc(4.5, -1, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPikeMonsterSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vy: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(vy < 0 ? -Math.PI * 0.48 : Math.PI * 0.48);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.7;
  ctx.fillStyle = '#4d7c0f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(11, -2, 2, 0, Math.PI * 2);
  ctx.fill();
  // Teeth hint
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(14, -1, 4, 2);
  ctx.restore();
}

export function drawAnglerfishMonsterSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  stunTimer: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  if (stunTimer > 0) ctx.globalAlpha = 0.45;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  // Lure glow
  ctx.fillStyle = 'rgba(103, 232, 249, 0.35)';
  ctx.beginPath();
  ctx.arc(-18, -16 + Math.sin(time * 5) * 3, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#67e8f9';
  ctx.beginPath();
  ctx.arc(-18, -16 + Math.sin(time * 5) * 3, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // Deep-sea body
  ctx.fillStyle = '#312e81';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Fangs
  ctx.fillStyle = '#f8fafc';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(-12, i * 4 - 2);
    ctx.lineTo(-17, i * 4);
    ctx.lineTo(-12, i * 4 + 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-5, -5, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWeaselMonsterSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 10) * 1.5);
  ctx.scale(dir >= 0 ? 1 : -1, 1);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.fillStyle = '#9a3412';
  ctx.beginPath();
  ctx.ellipse(0, 2, 13, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.ellipse(3, 5, 8, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(8, 0, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTeasingMonkeySprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 4.5) * 4);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  // Tail
  ctx.beginPath();
  ctx.moveTo(-10, 4);
  ctx.quadraticCurveTo(-24, -8, -18, -18);
  ctx.stroke();
  // Body & head
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.arc(0, 2, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -11, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Face
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.ellipse(0, -10, 6.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(-2.5, -11, 1.4, 0, Math.PI * 2);
  ctx.arc(2.5, -11, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* ==================== OBSTACLES ==================== */

export function drawThornyBrambleSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r = 22,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3f6212';
  ctx.strokeStyle = '#1a2e05';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#dc2626';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * (r * 0.55), Math.sin(a) * (r * 0.55), 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawMudPuddleSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx = 32,
  ry = 18,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.ellipse(-rx * 0.3, -ry * 0.25, rx * 0.3, ry * 0.25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawElectricSparkPadSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  active: boolean,
  warning: boolean,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = active ? '#ef4444' : warning ? '#f59e0b' : '#475569';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-22, -6, 44, 8, 4);
  ctx.fill();
  ctx.stroke();
  if (active) {
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-18, -8);
    ctx.lineTo(-6, -24 - Math.sin(time * 24) * 5);
    ctx.lineTo(6, -12);
    ctx.lineTo(18, -26 + Math.cos(time * 24) * 5);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWhirlpoolSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  time: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 3.5);
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = i === 0 ? 'rgba(186, 230, 253, 0.7)' : 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * (0.4 + i * 0.28), i * 1.4, i * 1.4 + Math.PI * 1.35);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawIceBoulderSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r = 22,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#93c5fd';
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r, 6);
  ctx.lineTo(-r * 0.65, -r * 0.85);
  ctx.lineTo(r * 0.15, -r);
  ctx.lineTo(r, -r * 0.35);
  ctx.lineTo(r * 0.85, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(-r * 0.4, -r * 0.65);
  ctx.lineTo(0, -r * 0.8);
  ctx.lineTo(-r * 0.1, -r * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawLavaGeyserSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  height: number,
  erupting: boolean,
  warning: boolean,
): void {
  ctx.save();
  if (warning && !erupting) {
    ctx.fillStyle = 'rgba(251, 146, 60, 0.38)';
    ctx.beginPath();
    ctx.ellipse(x, ARCADE_BOTTOM_Y, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (erupting) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.72)';
    ctx.beginPath();
    ctx.roundRect(x - 18, ARCADE_BOTTOM_Y - height, 36, height, 14);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.roundRect(x - 8, ARCADE_BOTTOM_Y - height + 8, 16, Math.max(0, height - 10), 8);
    ctx.fill();
  }
  ctx.restore();
}

const ARCADE_BOTTOM_Y = 604;

export function drawDriftingLogSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-30, -10, 60, 20, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a16207';
  ctx.beginPath();
  ctx.arc(24, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawIceCubeObstacleSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(186, 230, 253, 0.9)';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-14, -14, 28, 28, 6);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-2, -8);
  ctx.moveTo(-8, -8);
  ctx.lineTo(-8, -2);
  ctx.stroke();
  ctx.restore();
}
