// Rich 2D storybook vector illustration sprites for all 15 arcade animal heroes,
// monsters/enemies, NPCs, and collectibles.
// All silhouettes use continuous cubic/quadratic Bezier curves, depth gradients,
// articulated limbs, and expressive storybook details (zero blocky polygons).

const INK = '#1c1917';

function eyeWithGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  irisColor = '#1c1917',
  lash = false,
) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(0.8, r * 0.35);
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.25, r * 1.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = irisColor;
  ctx.beginPath();
  ctx.arc(x + r * 0.14, y + r * 0.06, r * 0.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x + r * 0.18, y + r * 0.08, r * 0.48, 0, Math.PI * 2);
  ctx.fill();

  // Primary & secondary catchlights
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.28, y - r * 0.38, Math.max(1, r * 0.42), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + r * 0.48, y + r * 0.36, Math.max(0.6, r * 0.2), 0, Math.PI * 2);
  ctx.fill();

  if (lash) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.2, r * 0.48);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 1.1, y - r * 0.9);
    ctx.quadraticCurveTo(x, y - r * 1.65, x + r * 1.1, y - r * 0.95);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  alpha = 0.22,
) {
  ctx.save();
  ctx.fillStyle = `rgba(15, 23, 42, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws an articulated, tapered curved equine leg (upper thigh/shoulder -> knee/hock -> cannon -> hoof).
 */
function drawEquineLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  hoofX: number,
  hoofY: number,
  upperW: number,
  midW: number,
  coatColor: string,
  hoofColor: string,
  outlineColor: string,
  feathered = false,
) {
  ctx.save();
  const dx1 = kneeX - hipX;
  const dy1 = kneeY - hipY;
  const len1 = Math.max(1, Math.hypot(dx1, dy1));
  const nx1 = -dy1 / len1;
  const ny1 = dx1 / len1;

  const dx2 = hoofX - kneeX;
  const dy2 = hoofY - kneeY;
  const len2 = Math.max(1, Math.hypot(dx2, dy2));
  const nx2 = -dy2 / len2;
  const ny2 = dx2 / len2;

  const lowW = midW * 0.78;
  ctx.fillStyle = coatColor;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(hipX + nx1 * upperW, hipY + ny1 * upperW);
  ctx.quadraticCurveTo(
    kneeX + nx1 * midW * 1.1,
    kneeY + ny1 * midW * 1.1,
    hoofX + nx2 * lowW,
    hoofY - 3,
  );
  ctx.lineTo(hoofX - nx2 * lowW, hoofY - 3);
  ctx.quadraticCurveTo(
    kneeX - nx1 * midW * 1.05,
    kneeY - ny1 * midW * 1.05,
    hipX - nx1 * upperW,
    hipY - ny1 * upperW,
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (feathered) {
    ctx.fillStyle = coatColor;
    ctx.beginPath();
    ctx.moveTo(hoofX - lowW * 1.4, hoofY - 6);
    ctx.quadraticCurveTo(hoofX - lowW * 2.1, hoofY - 1, hoofX - lowW, hoofY - 1);
    ctx.lineTo(hoofX + lowW * 1.2, hoofY - 1);
    ctx.quadraticCurveTo(hoofX + lowW * 1.6, hoofY - 4, hoofX + lowW * 0.9, hoofY - 6);
    ctx.closePath();
    ctx.fill();
  }

  // Sculpted rounded hoof
  ctx.fillStyle = hoofColor;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(hoofX - lowW * 1.15, hoofY - 3.5);
  ctx.lineTo(hoofX + lowW * 1.35, hoofY - 3.5);
  ctx.quadraticCurveTo(hoofX + lowW * 1.75, hoofY + 1, hoofX + lowW * 1.2, hoofY + 1.5);
  ctx.lineTo(hoofX - lowW * 1.1, hoofY + 1.5);
  ctx.quadraticCurveTo(hoofX - lowW * 1.4, hoofY + 0.5, hoofX - lowW * 1.15, hoofY - 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/* ============================================================================
 * 1. CHAT & SOURIS
 * ============================================================================ */
export function drawCatSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: -1 | 1,
  crouching: boolean,
  hiddenInShadow: boolean,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  drawGroundShadow(ctx, 0, 2, crouching ? 19 : 15, 4.5, 0.3);
  ctx.scale(facing, crouching ? 0.72 : 1);
  ctx.globalAlpha = hiddenInShadow ? 0.48 : invuln > 0 && Math.floor(time * 12) % 2 === 0 ? 0.55 : 1;

  const tailWave = Math.sin(time * 5) * 6;

  // Plush S-curved cat tail with white tip
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.bezierCurveTo(-24, -12, -30, -28 + tailWave, -19, -39 + tailWave * 0.5);
  ctx.stroke();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(-19, -39 + tailWave * 0.5, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Far back paw
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-6, -3, 5.2, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Unified curved sitting cat torso + arched neck + rounded head
  const furGrad = ctx.createLinearGradient(-12, -42, 12, -2);
  furGrad.addColorStop(0, '#475569');
  furGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = furGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-4, -3);
  ctx.bezierCurveTo(-15, -3, -17, -19, -8, -26); // back haunch -> shoulder
  ctx.bezierCurveTo(-7, -33, -7, -37, -4, -40); // back of head
  ctx.bezierCurveTo(2, -44, 12, -43, 15, -36); // forehead
  ctx.bezierCurveTo(18, -32, 17, -26, 12, -24); // muzzle -> chin
  ctx.bezierCurveTo(13, -16, 13, -6, 8, -3); // chest -> front leg
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rounded cat ears (curved Bezier lobes, not spiky triangles)
  for (const [ex, ey, tipX, tipY, ex2, ey2] of [
    [-4, -39, -8, -50, 2, -41],
    [6, -41, 14, -50, 14, -37],
  ]) {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.quadraticCurveTo(ex - 2, tipY + 3, tipX, tipY);
    ctx.quadraticCurveTo(ex2 + 1, tipY + 4, ex2, ey2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.moveTo(-3, -40);
  ctx.quadraticCurveTo(-5, -45, -6, -46.5);
  ctx.quadraticCurveTo(-1, -44, 0, -40.5);
  ctx.closePath();
  ctx.fill();

  // Fluffy white chest bib & tabby forehead marks
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(5, -23);
  ctx.bezierCurveTo(12, -22, 13, -12, 8, -5);
  ctx.bezierCurveTo(3, -5, 2, -16, 5, -23);
  ctx.fill();

  // Front paw
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(9, -3, 5.5, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Curved collar & golden bell
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -24);
  ctx.quadraticCurveTo(5, -21, 12, -23);
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#854d0e';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(9, -20.5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Expressive cat eyes with gentle natural blink
  const catBlink = (time % 3.6) > 3.45;
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.1;
  for (const [ex, rx] of [
    [10, 3.1],
    [3.5, 2.7],
  ]) {
    if (catBlink) {
      ctx.beginPath();
      ctx.arc(ex, -33, rx, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(ex, -33, rx, 2.9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(ex + 0.5, -33, 1.1, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 0.8, -34.1, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
    }
  }

  // Pink nose, ":3" mouth & whiskers
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.ellipse(14, -29.5, 2.1, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(15, -29.5);
  ctx.quadraticCurveTo(19, -31.5, 23, -31);
  ctx.moveTo(15, -28);
  ctx.quadraticCurveTo(19, -28, 23, -27);
  ctx.stroke();

  ctx.restore();
}

export function drawMouseSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: -1 | 1,
  golden: boolean,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);

  if (golden) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
    ctx.beginPath();
    ctx.arc(0, -2, 18 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Curly pink tail
  ctx.strokeStyle = '#f9a8d4';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 1);
  ctx.bezierCurveTo(-16, -6 + Math.sin(time * 9) * 3, -21, 5, -25, -1);
  ctx.stroke();

  // Teardrop furry mouse silhouette with soft gradient
  const mouseGrad = ctx.createRadialGradient(2, -3, 2, 0, 0, 14);
  mouseGrad.addColorStop(0, golden ? '#fef08a' : '#f1f5f9');
  mouseGrad.addColorStop(1, golden ? '#eab308' : '#94a3b8');
  ctx.fillStyle = mouseGrad;
  ctx.strokeStyle = golden ? '#854d0e' : '#334155';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.bezierCurveTo(-12, -7, 0, -10, 8, -4);
  ctx.bezierCurveTo(12, -2, 13, 1, 12, 3);
  ctx.bezierCurveTo(6, 7, -8, 7, -11, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny scurrying paws
  const scur = Math.sin(time * 18) * 1.8;
  ctx.fillStyle = '#fbcfe8';
  ctx.beginPath();
  ctx.ellipse(-5 - scur, 6.2, 2.4, 1.4, 0, 0, Math.PI * 2);
  ctx.ellipse(4 + scur, 6.2, 2.4, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Round ears
  ctx.fillStyle = golden ? '#facc15' : '#cbd5e1';
  ctx.beginPath();
  ctx.arc(3.5, -7, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f9a8d4';
  ctx.beginPath();
  ctx.arc(3.5, -7, 2.7, 0, Math.PI * 2);
  ctx.fill();

  eyeWithGlint(ctx, 7.5, -2, 1.7);
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(12.2, 0.5, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(11, 1);
  ctx.lineTo(15.5, 0);
  ctx.moveTo(11, 2.2);
  ctx.lineTo(15.5, 3);
  ctx.stroke();

  ctx.restore();
}

/* ============================================================================
 * 2. CHIEN, OS, FRISBEE & ÉCUREUIL
 * ============================================================================ */
export function drawDogTopDownSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  time: number,
  moving: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  drawGroundShadow(ctx, 2, 4, 21, 15, 0.24);
  ctx.rotate(angle);

  const wag = Math.sin(time * (moving ? 14 : 6)) * 0.45;
  const pawShift = moving ? Math.sin(time * 12) * 4 : 0;

  // Plume wagging tail
  ctx.save();
  ctx.translate(-17, 0);
  ctx.rotate(wag);
  ctx.fillStyle = '#c88743';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.bezierCurveTo(-7, -6, -15, -2, -16, 1);
  ctx.bezierCurveTo(-13, 5, -5, 4, 0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Paws
  ctx.fillStyle = '#f3d0a4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  for (const [px, py] of [
    [-11 - pawShift, -13],
    [-11 + pawShift, 13],
    [10 + pawShift, -13],
    [10 - pawShift, 13],
  ]) {
    ctx.beginPath();
    ctx.ellipse(px, py, 5.2, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Sculpted top-down dog shoulders + tapered waist + hips + neck
  const dogGrad = ctx.createRadialGradient(8, 0, 4, 0, 0, 22);
  dogGrad.addColorStop(0, '#f3c178');
  dogGrad.addColorStop(1, '#cf893e');
  ctx.fillStyle = dogGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.bezierCurveTo(-18, -12, -9, -13, -2, -11); // hip -> waist
  ctx.bezierCurveTo(4, -14, 10, -13, 12, -8); // shoulder -> neck
  ctx.bezierCurveTo(18, -11, 24, -7, 25, 0); // head -> snout
  ctx.bezierCurveTo(24, 7, 18, 11, 12, 8);
  ctx.bezierCurveTo(10, 13, 4, 14, -2, 11);
  ctx.bezierCurveTo(-9, 13, -18, 12, -18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red collar + gold tag
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(8, 0, 9.2, -0.95, 0.95);
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(15, 5, 3, 0, Math.PI * 2);
  ctx.fill();

  // Cream muzzle bridge
  ctx.fillStyle = '#fbe3be';
  ctx.beginPath();
  ctx.ellipse(20, 0, 5.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Curved floppy spaniel ears
  ctx.fillStyle = '#8b5127';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(13, s * 7);
    ctx.bezierCurveTo(10, s * 16, 2, s * 15, 4, s * 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  eyeWithGlint(ctx, 15.5, -4.2, 2);
  eyeWithGlint(ctx, 15.5, 4.2, 2);

  // Glossy black nose
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.ellipse(24.5, 0, 2.8, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawSquirrelSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dirX: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dirX >= 0 ? 1 : -1, 1);

  const wag = Math.sin(time * 8) * 2;

  // Lush S-curved fluffy squirrel plume tail
  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, 4);
  ctx.bezierCurveTo(-18, 6, -24, -10 + wag, -14, -17 + wag);
  ctx.bezierCurveTo(-8, -20 + wag, -4, -11, -7, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Unified curved sitting squirrel body & head
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(-8, 6);
  ctx.bezierCurveTo(-11, -2, -4, -6, 3, -4);
  ctx.bezierCurveTo(4, -10, 12, -12, 15, -5);
  ctx.bezierCurveTo(16, -2, 13, 1, 10, 1);
  ctx.bezierCurveTo(11, 6, 7, 10, 0, 10);
  ctx.bezierCurveTo(-5, 10, -8, 8, -8, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream belly + curved tufted ear
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(4, 5, 4.5, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(5, -9);
  ctx.quadraticCurveTo(3, -16, 6, -16);
  ctx.quadraticCurveTo(9, -14, 9, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  eyeWithGlint(ctx, 10.5, -5, 1.8);
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(14.5, -3.5, 1.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawBoneSprite(ctx: CanvasRenderingContext2D, x: number, y: number, golden: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = golden ? 'rgba(253,224,71,0.38)' : 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = golden ? '#fde047' : '#f8fafc';
  ctx.strokeStyle = golden ? '#854d0e' : '#475569';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-8, -3.5);
  ctx.bezierCurveTo(-13, -8, -16, -2, -12, 0);
  ctx.bezierCurveTo(-16, 2, -13, 8, -8, 3.5);
  ctx.lineTo(8, 3.5);
  ctx.bezierCurveTo(13, 8, 16, 2, 12, 0);
  ctx.bezierCurveTo(16, -2, 13, -8, 8, -3.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawFrisbeeSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 8) * 0.12);
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, -1, 10, 4.2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/* ============================================================================
 * 3. LION, LIONCEAUX, GAZELLE & HYÈNE
 * ============================================================================ */
export function drawLionTopDownSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  inGrass: boolean,
  pouncing: boolean,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  drawGroundShadow(ctx, 2, 4, 24, 18, 0.25);
  ctx.rotate(angle);
  ctx.globalAlpha = inGrass ? 0.7 : 1;
  if (pouncing) ctx.scale(1.12, 0.94);

  // Curved tufted tail
  const sway = Math.sin(time * 6) * 6;
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.quadraticCurveTo(-27, sway, -34, sway * 0.6);
  ctx.stroke();
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.ellipse(-35, sway * 0.6, 5.2, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Paws
  ctx.fillStyle = '#f59e0b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  for (const [px, py] of [
    [-12, -13],
    [-12, 13],
    [10, -14],
    [10, 14],
  ]) {
    ctx.beginPath();
    ctx.ellipse(px, py, 5.5, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Sculpted muscular lion torso
  const lionGrad = ctx.createRadialGradient(4, 0, 3, -4, 0, 20);
  lionGrad.addColorStop(0, '#fbbf24');
  lionGrad.addColorStop(1, '#d97706');
  ctx.fillStyle = lionGrad;
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-21, 0);
  ctx.bezierCurveTo(-21, -12, -10, -12, -3, -11);
  ctx.bezierCurveTo(4, -14, 12, -13, 14, 0);
  ctx.bezierCurveTo(12, 13, 4, 14, -3, 11);
  ctx.bezierCurveTo(-10, 12, -21, 12, -21, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Organic fluffy wavy cloud-tuft mane (Bezier lobes, zero zigzag triangles!)
  const lobes = 10;
  const drawMane = () => {
    ctx.beginPath();
    for (let i = 0; i < lobes; i++) {
      const a1 = (i / lobes) * Math.PI * 2;
      const aMid = ((i + 0.5) / lobes) * Math.PI * 2;
      const a2 = ((i + 1) / lobes) * Math.PI * 2;
      const rIn = 14.5;
      const rPeak = 20.5;
      const x1 = 8 + Math.cos(a1) * rIn;
      const y1 = Math.sin(a1) * rIn;
      const cx = 8 + Math.cos(aMid) * rPeak;
      const cy = Math.sin(aMid) * rPeak;
      const x2 = 8 + Math.cos(a2) * rIn;
      const y2 = Math.sin(a2) * rIn;
      if (i === 0) ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
    }
    ctx.closePath();
  };
  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2.4;
  drawMane();
  ctx.fill();
  ctx.stroke();

  // Round lion ears
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(8, -12, 4.4, 0, Math.PI * 2);
  ctx.arc(8, 12, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face & cream lion muzzle
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(10.5, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.ellipse(18.5, 0, 6.2, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  eyeWithGlint(ctx, 14, -4.5, 2.1);
  eyeWithGlint(ctx, 14, 4.5, 2.1);

  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.ellipse(23, 0, 2.4, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawLionCubSprite(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-5.5, -6, 3.3, 0, Math.PI * 2);
  ctx.arc(5.5, -6, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(0, 2.5, 4.2, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  eyeWithGlint(ctx, -2.8, -1.2, 1.4);
  eyeWithGlint(ctx, 2.8, -1.2, 1.4);
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(0, 1.8, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGazelleSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dirX: number,
  alerted: boolean,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dirX >= 0 ? 1 : -1, 1);

  const leg = Math.sin(time * 11) * 4;
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, 4);
  ctx.quadraticCurveTo(-8, 10, -8 - leg, 15);
  ctx.moveTo(7, 4);
  ctx.quadraticCurveTo(8, 10, 8 + leg, 15);
  ctx.stroke();

  // Continuous graceful gazelle silhouette: body -> arched neck -> head -> muzzle
  const coat = alerted ? '#fde68a' : '#d69e66';
  ctx.fillStyle = coat;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-13, 1);
  ctx.bezierCurveTo(-14, -7, -4, -8, 6, -5); // back
  ctx.bezierCurveTo(9, -9, 10, -13, 11, -15); // neck back
  ctx.bezierCurveTo(13, -17, 19, -15, 22, -10); // forehead & muzzle
  ctx.bezierCurveTo(22, -8, 19, -7, 15, -8); // chin
  ctx.bezierCurveTo(13, -4, 12, 2, 9, 5); // chest
  ctx.bezierCurveTo(3, 8, -10, 7, -13, 1); // belly
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Signature gazelle dark flank stripe + white belly highlight
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, 2);
  ctx.quadraticCurveTo(0, 3, 8, 1);
  ctx.stroke();

  // Curved lyre horns
  ctx.strokeStyle = '#44403c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, -15);
  ctx.bezierCurveTo(9, -21, 5, -23, 3, -21);
  ctx.stroke();

  eyeWithGlint(ctx, 15.5, -12.5, 1.5);
  ctx.restore();
}

export function drawHyenaSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scared: boolean,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  drawGroundShadow(ctx, 1, 5, 18, 10, 0.25);
  const flip = Math.cos(angle) < 0 ? -1 : 1;
  ctx.scale(flip, 1);

  const bob = Math.sin(time * 10) * 1.5;
  const run = Math.sin(time * 11) * 3;

  // Prowling legs behind
  ctx.strokeStyle = scared ? '#94a3b8' : '#57534e';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, 5 + bob);
  ctx.lineTo(-11 - run, 14);
  ctx.moveTo(7, 5 + bob);
  ctx.lineTo(9 + run, 14);
  ctx.stroke();

  // Shaggy wavy ruff along sloped back (curved fur tufts, not stiff polygon spikes)
  ctx.fillStyle = scared ? '#94a3b8' : '#292524';
  ctx.beginPath();
  ctx.moveTo(-13, -3 + bob);
  ctx.quadraticCurveTo(-9, -15 + bob, -4, -9 + bob);
  ctx.quadraticCurveTo(1, -17 + bob, 6, -10 + bob);
  ctx.quadraticCurveTo(9, -14 + bob, 11, -7 + bob);
  ctx.closePath();
  ctx.fill();

  // Unified sloped-back hyena body + muscular neck + rounded snout
  ctx.fillStyle = scared ? '#cbd5e1' : '#78716c';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, 2 + bob);
  ctx.bezierCurveTo(-17, -7 + bob, -6, -11 + bob, 8, -9 + bob); // sloping spine -> neck
  ctx.bezierCurveTo(11, -13 + bob, 18, -12 + bob, 22, -6 + bob); // brow -> heavy snout
  ctx.bezierCurveTo(25, -4 + bob, 24, 1 + bob, 18, 2 + bob); // nose -> snarling mouth
  ctx.bezierCurveTo(14, 5 + bob, 10, 8 + bob, 5, 8 + bob); // chest
  ctx.bezierCurveTo(-4, 8 + bob, -13, 8 + bob, -16, 2 + bob); // tucked belly
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rounded hyena ear
  ctx.fillStyle = scared ? '#cbd5e1' : '#57534e';
  ctx.beginPath();
  ctx.moveTo(9, -11 + bob);
  ctx.quadraticCurveTo(7, -21 + bob, 12, -19 + bob);
  ctx.quadraticCurveTo(15, -16 + bob, 14, -10 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hyena spots
  ctx.fillStyle = '#292524';
  for (const [sx, sy, sr] of [
    [-8, 0, 2.3],
    [-2, 3, 2.6],
    [3, -2, 2],
    [-11, 3, 1.8],
  ]) {
    ctx.beginPath();
    ctx.arc(sx, sy + bob, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing sly eyes & rounded nose
  ctx.fillStyle = scared ? '#38bdf8' : '#facc15';
  ctx.beginPath();
  ctx.arc(16, -6 + bob, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(16.5, -6 + bob, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(23, -3.5 + bob, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/* ============================================================================
 * 4. CHEVAL — Sculpted Storybook Galloping Horse (Continuous Bezier Anatomy)
 * ============================================================================ */
export function drawHorseSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  legPhase: number,
  onGround: boolean,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  drawGroundShadow(ctx, 2, 2, 34, 7, 0.24);
  ctx.scale(1.16, 1.16);
  ctx.globalAlpha = invuln > 0 && Math.floor(time * 12) % 2 === 0 ? 0.55 : 1;

  const bounce = onGround ? Math.abs(Math.sin(legPhase)) * 4 : 1.5;
  const fSwing = onGround ? Math.sin(legPhase) * 11 : 11;
  const bSwing = onGround ? Math.sin(legPhase + Math.PI * 0.7) * 10 : -9;
  const kneeBendF = onGround ? Math.max(0, -Math.sin(legPhase)) * 7 : 8;
  const kneeBendB = onGround ? Math.max(0, Math.sin(legPhase)) * 6 : 5;
  const lift = 6; // Taller graceful horse legs

  // 1. Far-side legs (shaded chestnut for depth)
  drawEquineLeg(
    ctx,
    -17,
    -18 - lift - bounce,
    -19 - bSwing * 0.45,
    -10 - bounce * 0.5,
    -19 - bSwing,
    -1,
    5,
    2.6,
    '#9a5226',
    '#292524',
    INK,
  );
  drawEquineLeg(
    ctx,
    14,
    -18 - lift - bounce,
    18 + fSwing * 0.55,
    -10 - bounce * 0.5 - kneeBendF * 0.5,
    17 + fSwing,
    -1,
    4.6,
    2.5,
    '#9a5226',
    '#292524',
    INK,
  );

  // 2. Flowing wavy dark chestnut tail
  const tailWave = Math.sin(time * 8) * 5;
  ctx.fillStyle = '#3b1c0a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-25, -29 - lift - bounce);
  ctx.bezierCurveTo(
    -41,
    -33 - lift - bounce,
    -49,
    -20 - lift - bounce + tailWave,
    -45,
    -6 - lift - bounce + tailWave,
  );
  ctx.bezierCurveTo(
    -41,
    -13 - lift - bounce + tailWave,
    -39,
    -18 - lift - bounce,
    -37,
    -14 - lift - bounce + tailWave,
  );
  ctx.bezierCurveTo(-36, -21 - lift - bounce, -31, -24 - lift - bounce, -24, -24 - lift - bounce);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Unified continuous Horse Silhouette (Rump -> Back -> Arched Neck -> Head -> Rounded Muzzle -> Chest -> Belly)
  const coatGrad = ctx.createLinearGradient(-26, -54 - lift - bounce, 36, -12 - lift - bounce);
  coatGrad.addColorStop(0, '#e59a56');
  coatGrad.addColorStop(0.55, '#d27c38');
  coatGrad.addColorStop(1, '#a95722');

  ctx.fillStyle = coatGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, -29 - lift - bounce);
  ctx.bezierCurveTo(-24, -39 - lift - bounce, -8, -38 - lift - bounce, 7, -36 - lift - bounce);
  ctx.bezierCurveTo(15, -43 - lift - bounce, 20, -54 - lift - bounce, 28, -56 - lift - bounce);
  ctx.bezierCurveTo(34, -56 - lift - bounce, 40, -51 - lift - bounce, 46, -44 - lift - bounce);
  ctx.bezierCurveTo(48, -41 - lift - bounce, 47, -37 - lift - bounce, 43, -36 - lift - bounce);
  ctx.bezierCurveTo(38, -36 - lift - bounce, 35, -39 - lift - bounce, 32, -41 - lift - bounce);
  ctx.bezierCurveTo(28, -34 - lift - bounce, 25, -24 - lift - bounce, 22, -18 - lift - bounce);
  ctx.bezierCurveTo(18, -11 - lift - bounce, 2, -11 - lift - bounce, -14, -14 - lift - bounce);
  ctx.bezierCurveTo(-25, -16 - lift - bounce, -30, -22 - lift - bounce, -26, -29 - lift - bounce);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm chest/flank highlight sheen
  ctx.fillStyle = 'rgba(254, 243, 199, 0.24)';
  ctx.beginPath();
  ctx.ellipse(-6, -29 - lift - bounce, 14, 6, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // 4. Wind-swept wavy mane locks cascading behind arched neck + forelock
  const maneFlow = Math.sin(time * 9) * 2.5;
  ctx.fillStyle = '#3b1c0a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(27, -56 - lift - bounce);
  ctx.bezierCurveTo(17, -55 - lift - bounce, 9, -49 - lift - bounce + maneFlow, 4, -44 - lift - bounce + maneFlow);
  ctx.quadraticCurveTo(9, -42 - lift - bounce, 6, -37 - lift - bounce + maneFlow);
  ctx.quadraticCurveTo(12, -37 - lift - bounce, 10, -33 - lift - bounce);
  ctx.bezierCurveTo(16, -37 - lift - bounce, 22, -44 - lift - bounce, 27, -51 - lift - bounce);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(29, -56 - lift - bounce);
  ctx.quadraticCurveTo(34, -56 - lift - bounce, 36, -50 - lift - bounce);
  ctx.quadraticCurveTo(31, -51 - lift - bounce, 28, -54 - lift - bounce);
  ctx.closePath();
  ctx.fill();

  // 5. Soft velvety muzzle & white nose blaze
  ctx.fillStyle = '#f5cbb0';
  ctx.beginPath();
  ctx.ellipse(43.5, -40.5 - lift - bounce, 4.4, 3.8, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.moveTo(32, -53 - lift - bounce);
  ctx.quadraticCurveTo(38, -49 - lift - bounce, 43, -43 - lift - bounce);
  ctx.quadraticCurveTo(40, -42 - lift - bounce, 32, -50 - lift - bounce);
  ctx.closePath();
  ctx.fill();

  // 6. Curved pointed horse ear
  ctx.fillStyle = '#d27c38';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(25, -55 - lift - bounce);
  ctx.quadraticCurveTo(25, -63 - lift - bounce, 29, -64 - lift - bounce);
  ctx.quadraticCurveTo(31, -59 - lift - bounce, 30, -54 - lift - bounce);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 7. Expressive horse eye, nostril & smile
  eyeWithGlint(ctx, 32.5, -48 - lift - bounce, 2.2, '#451a03', true);
  ctx.fillStyle = '#3b1c0a';
  ctx.beginPath();
  ctx.ellipse(44.5, -41.5 - lift - bounce, 1.4, 1, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(42, -38.5 - lift - bounce, 2.8, 0.2, 1.3);
  ctx.stroke();

  // 8. Near-side articulated muscular legs
  drawEquineLeg(
    ctx,
    -15,
    -18 - lift - bounce,
    -16 + bSwing * 0.4,
    -9 - bounce * 0.4 - kneeBendB * 0.4,
    -13 + bSwing,
    0,
    5.2,
    2.6,
    '#d9823b',
    '#1c1917',
    INK,
  );
  drawEquineLeg(
    ctx,
    16,
    -17 - lift - bounce,
    19 - fSwing * 0.4,
    -9 - bounce * 0.4,
    19 - fSwing,
    0,
    4.8,
    2.5,
    '#d9823b',
    '#1c1917',
    INK,
  );

  ctx.restore();
}

/* ============================================================================
 * 5. DAUPHIN & MÉDUSE
 * ============================================================================ */
export function drawDolphinSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = invuln > 0 && Math.floor(time * 12) % 2 === 0 ? 0.55 : 1;

  const tailWave = Math.sin(time * 8) * 4;

  // Crescent curved tail flukes
  ctx.fillStyle = '#0284c7';
  ctx.strokeStyle = '#082f49';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.bezierCurveTo(-30, -7, -36, -15 + tailWave, -39, -13 + tailWave);
  ctx.quadraticCurveTo(-33, -3, -31, 0);
  ctx.quadraticCurveTo(-33, 3, -39, 13 + tailWave);
  ctx.bezierCurveTo(-36, 15 + tailWave, -30, 7, -24, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Curved Dorsal fin
  ctx.beginPath();
  ctx.moveTo(-4, -9);
  ctx.bezierCurveTo(-8, -23, -15, -24, -18, -21);
  ctx.quadraticCurveTo(-12, -13, -13, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sleek gradient Dolphin Body + Melon Head + Beak
  const bodyGrad = ctx.createLinearGradient(-20, -14, 15, 14);
  bodyGrad.addColorStop(0, '#38bdf8');
  bodyGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.bezierCurveTo(-15, -14, 6, -15, 20, -7);
  ctx.bezierCurveTo(26, -4, 34, -2, 34, 1);
  ctx.bezierCurveTo(34, 4, 26, 5, 21, 7);
  ctx.bezierCurveTo(6, 13, -15, 11, -26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pale sky-blue belly curve
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.moveTo(-14, 5);
  ctx.quadraticCurveTo(8, 12, 23, 5);
  ctx.quadraticCurveTo(10, 3, -14, 5);
  ctx.fill();

  // Swept Pectoral fin
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(5, 6);
  ctx.bezierCurveTo(1, 14, -4, 19, -7, 17);
  ctx.quadraticCurveTo(-5, 11, -4, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  eyeWithGlint(ctx, 18.5, -2.5, 2.2);
  ctx.strokeStyle = '#082f49';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(23, 3.2);
  ctx.quadraticCurveTo(28, 4.5, 33, 1.2);
  ctx.stroke();

  ctx.restore();
}

export function drawJellyfishSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  ctx.translate(x, y);

  // Flowing ribbon tentacles
  ctx.strokeStyle = '#f9a8d4';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (let t = -10; t <= 10; t += 5) {
    ctx.beginPath();
    ctx.moveTo(t, 2);
    ctx.bezierCurveTo(
      t + Math.sin(time * 5 + t) * 7,
      10,
      t - Math.cos(time * 4 + t) * 6,
      18,
      t + Math.cos(time * 4 + t) * 5,
      25,
    );
    ctx.stroke();
  }

  // Translucent scalloped jellyfish dome
  const domeGrad = ctx.createRadialGradient(-4, -9, 2, 0, -4, 18);
  domeGrad.addColorStop(0, '#f472b6');
  domeGrad.addColorStop(1, '#db2777');
  ctx.fillStyle = domeGrad;
  ctx.strokeStyle = '#831843';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 16, Math.PI, 0);
  ctx.quadraticCurveTo(10, 5, 5, 1);
  ctx.quadraticCurveTo(0, 5, -5, 1);
  ctx.quadraticCurveTo(-10, 5, -16, 0);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.beginPath();
  ctx.ellipse(-6, -8, 5, 2.5, -0.5, 0, Math.PI * 2);
  ctx.fill();

  eyeWithGlint(ctx, -5, -4, 2);
  eyeWithGlint(ctx, 5, -4, 2);
  ctx.strokeStyle = '#831843';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-2, -6);
  ctx.moveTo(8, -8);
  ctx.lineTo(2, -6);
  ctx.stroke();

  ctx.restore();
}

/* ============================================================================
 * 6. PINGOUIN & SARDINE
 * ============================================================================ */
export function drawPenguinSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  leanAngle: number,
  zJump: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y - zJump * 0.5);
  drawGroundShadow(ctx, 0, zJump * 0.5 + 14, 18, 6.5, 0.24);
  ctx.rotate(leanAngle);
  ctx.globalAlpha = invuln > 0 && Math.floor(time * 12) % 2 === 0 ? 0.55 : 1;

  const flap = Math.sin(time * 11) * 4;

  // Webbed orange feet
  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 5, 19);
    ctx.quadraticCurveTo(s * 14, 21, s * 13, 25);
    ctx.quadraticCurveTo(s * 8, 27, s * 4, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Curved flippers
  ctx.fillStyle = '#1e293b';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 13, -5);
    ctx.bezierCurveTo(s * 24, -2 + flap * 0.3, s * 24, 11 + flap * 0.3, s * 13, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Sculpted pear-shaped penguin body + head + crest
  ctx.fillStyle = '#1e293b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.bezierCurveTo(10, -24, 13, -15, 14, -4);
  ctx.bezierCurveTo(17, 10, 12, 22, 0, 22);
  ctx.bezierCurveTo(-12, 22, -17, 10, -14, -4);
  ctx.bezierCurveTo(-13, -15, -10, -24, 0, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heart-shaped snowy white face & belly
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.bezierCurveTo(4, -18, 10, -16, 10, -9);
  ctx.bezierCurveTo(12, 4, 10, 18, 0, 18);
  ctx.bezierCurveTo(-10, 18, -12, 4, -10, -9);
  ctx.bezierCurveTo(-10, -16, -4, -18, 0, -13);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.ellipse(-7.5, -7, 2.8, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(7.5, -7, 2.8, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  eyeWithGlint(ctx, -4.5, -11, 2);
  eyeWithGlint(ctx, 4.5, -11, 2);

  // Curved cute orange beak
  ctx.fillStyle = '#fb923c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-4, -14);
  ctx.quadraticCurveTo(0, -23, 4, -14);
  ctx.quadraticCurveTo(0, -12, -4, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawSardineSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 5) * 0.15);
  ctx.fillStyle = '#3b82f6';
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.quadraticCurveTo(-16, -6, -18, -5);
  ctx.quadraticCurveTo(-14, 0, -18, 5);
  ctx.quadraticCurveTo(-16, 6, -11, 0);
  ctx.fill();
  ctx.stroke();

  // Dorsal fin
  ctx.beginPath();
  ctx.moveTo(-3, -6);
  ctx.quadraticCurveTo(0, -11, 3, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const sarGrad = ctx.createLinearGradient(0, -7, 0, 7);
  sarGrad.addColorStop(0, '#60a5fa');
  sarGrad.addColorStop(0.55, '#bae6fd');
  sarGrad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = sarGrad;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.bezierCurveTo(-6, -7, 8, -7, 13, 0);
  ctx.bezierCurveTo(8, 7, -6, 7, -12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(3.5, 0, 3.2, -0.7, 0.7);
  ctx.stroke();
  eyeWithGlint(ctx, 7.5, -1, 1.4);
  ctx.restore();
}

/* ============================================================================
 * 7. DRAGON, GARGOYLE BAT MONSTER, STALACTITE & EGGS
 * ============================================================================ */
export function drawDragonSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = invuln > 0 && Math.floor(time * 12) % 2 === 0 ? 0.55 : 1;

  const flap = Math.sin(time * 12) * 8;
  const tailWag = Math.sin(time * 6) * 7;

  // Curved S-tail with rounded spade tip
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 17);
  ctx.bezierCurveTo(tailWag, 26, -tailWag, 33, 0, 38);
  ctx.stroke();
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 35);
  ctx.quadraticCurveTo(7, 38, 0, 44);
  ctx.quadraticCurveTo(-7, 38, 0, 35);
  ctx.fill();
  ctx.stroke();

  // Organic curved leathery dragon wings with wing-finger arcs
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    const wingGrad = ctx.createLinearGradient(8, -10, 40, 10);
    wingGrad.addColorStop(0, '#b91c1c');
    wingGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, -4);
    ctx.bezierCurveTo(18, -22 + flap, 36, -26 + flap, 44, -18 + flap);
    ctx.bezierCurveTo(40, -6 + flap * 0.7, 37, 2 + flap * 0.5, 34, 9 + flap * 0.4);
    ctx.quadraticCurveTo(26, 4, 21, 11);
    ctx.quadraticCurveTo(15, 6, 8, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wing bone & membrane ribs
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(10, -3);
    ctx.quadraticCurveTo(26, -15 + flap * 0.8, 39, -15 + flap);
    ctx.moveTo(22, -10 + flap * 0.5);
    ctx.quadraticCurveTo(26, -1, 21, 10);
    ctx.stroke();
    ctx.restore();
  }

  // Unified sculpted Dragon Body + Neck + Rounded Snout Head
  const dragGrad = ctx.createRadialGradient(0, -10, 4, 0, 0, 28);
  dragGrad.addColorStop(0, '#ef4444');
  dragGrad.addColorStop(1, '#b91c1c');
  ctx.fillStyle = dragGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -29); // snout tip
  ctx.bezierCurveTo(9, -29, 13, -23, 12, -16); // cheek
  ctx.bezierCurveTo(10, -11, 15, -5, 14, 6); // shoulder -> torso
  ctx.bezierCurveTo(13, 17, 7, 22, 0, 22); // hip -> tail base
  ctx.bezierCurveTo(-7, 22, -13, 17, -14, 6);
  ctx.bezierCurveTo(-15, -5, -10, -11, -12, -16);
  ctx.bezierCurveTo(-13, -23, -9, -29, 0, -29);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Curved golden horns (not flat triangles!)
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 6, -18);
    ctx.bezierCurveTo(s * 12, -23, s * 15, -28, s * 13, -31);
    ctx.bezierCurveTo(s * 10, -28, s * 7, -24, s * 3, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Golden belly plates
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.ellipse(0, 5, 8.5, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.4;
  for (const sy of [-2, 4, 10]) {
    ctx.beginPath();
    ctx.moveTo(-6, sy);
    ctx.quadraticCurveTo(0, sy + 2, 6, sy);
    ctx.stroke();
  }

  // Cute dragon paws
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(s * 11, 11, 4.5, 6, s * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Fiery golden dragon eyes + nostrils
  eyeWithGlint(ctx, -5.5, -18, 2.2, '#f59e0b');
  eyeWithGlint(ctx, 5.5, -18, 2.2, '#f59e0b');
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(-2.5, -26, 1.3, 0, Math.PI * 2);
  ctx.arc(2.5, -26, 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawGargoyleBatSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hp: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  const flap = Math.sin(time * 14) * 6;

  // Curved organic bat-gargoyle wings with wing ribs
  ctx.fillStyle = hp > 1 ? '#581c87' : '#334155';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.scale(s, 1);
    ctx.beginPath();
    ctx.moveTo(7, -2);
    ctx.bezierCurveTo(16, -16 + flap, 26, -17 + flap, 32, -10 + flap);
    ctx.quadraticCurveTo(26, 2 + flap * 0.5, 23, 7 + flap * 0.5);
    ctx.quadraticCurveTo(17, 1, 14, 8);
    ctx.quadraticCurveTo(10, 3, 7, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = hp > 1 ? '#9333ea' : '#64748b';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(22, -7 + flap * 0.7);
    ctx.stroke();
    ctx.restore();
  }

  // Sculpted horned monster body with subtle radial highlight
  const batGrad = ctx.createRadialGradient(-3, -4, 2, 0, 0, 14);
  batGrad.addColorStop(0, hp > 1 ? '#9333ea' : '#64748b');
  batGrad.addColorStop(1, hp > 1 ? '#581c87' : '#334155');
  ctx.fillStyle = batGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.bezierCurveTo(12, -12, 14, 0, 11, 9);
  ctx.quadraticCurveTo(0, 14, -11, 9);
  ctx.bezierCurveTo(-14, 0, -12, -12, 0, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fuzzy chest belly tuft
  ctx.fillStyle = hp > 1 ? '#c084fc' : '#94a3b8';
  ctx.beginPath();
  ctx.ellipse(0, 4, 6.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Curved monster ears & horns
  ctx.fillStyle = '#475569';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 6, -9);
    ctx.bezierCurveTo(s * 12, -14, s * 14, -20, s * 10, -21);
    ctx.quadraticCurveTo(s * 7, -16, s * 3, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Glowing angry eyes & cute fang grin
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(-4.5, -2, 2.7, 0, Math.PI * 2);
  ctx.arc(4.5, -2, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(-4.8, -2.5, 1.1, 0, Math.PI * 2);
  ctx.arc(4.2, -2.5, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -6.5);
  ctx.lineTo(-2, -3.5);
  ctx.moveTo(8, -6.5);
  ctx.lineTo(2, -3.5);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.quadraticCurveTo(-2.5, 8, -1, 4);
  ctx.moveTo(1, 4);
  ctx.quadraticCurveTo(2.5, 8, 4, 4);
  ctx.fill();

  ctx.restore();
}

export function drawStalactiteSprite(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  const iceGrad = ctx.createLinearGradient(-12, -24, 12, 18);
  iceGrad.addColorStop(0, '#93c5fd');
  iceGrad.addColorStop(1, '#3b82f6');
  ctx.fillStyle = iceGrad;
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.quadraticCurveTo(0, -27, 14, -22);
  ctx.bezierCurveTo(10, -6, 6, 8, 0, 21);
  ctx.bezierCurveTo(-6, 8, -10, -6, -14, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.ellipse(-3, -10, 3, 10, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDragonEggSprite(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  const eggGrad = ctx.createRadialGradient(-4, -7, 2, 0, 0, 18);
  eggGrad.addColorStop(0, '#fef08a');
  eggGrad.addColorStop(0.6, '#fde047');
  eggGrad.addColorStop(1, '#eab308');
  ctx.fillStyle = eggGrad;
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.bezierCurveTo(11, -18, 15, -2, 12, 9);
  ctx.bezierCurveTo(9, 17, -9, 17, -12, 9);
  ctx.bezierCurveTo(-15, -2, -11, -18, 0, -19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.ellipse(-5, 3, 3.2, 2.2, 0.3, 0, Math.PI * 2);
  ctx.ellipse(5, -3, 2.8, 2, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-3, -4, 5, 0, Math.PI);
  ctx.arc(4, 5, 4, 0, Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.beginPath();
  ctx.ellipse(-4, -8, 3, 5.5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* ============================================================================
 * 8. LICORNE & NUAGES — Sculpted Winged Alicorn with Curved Rainbow Mane & Spiral Horn
 * ============================================================================ */
export function drawUnicornSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y - 3);
  ctx.scale(1.18, 1.18);
  ctx.globalAlpha = invuln > 0 && Math.floor(time * 12) % 2 === 0 ? 0.55 : 1;

  const bob = Math.sin(time * 8) * 1.8;
  const trot = Math.sin(time * 10) * 5;
  const wingFlap = Math.sin(time * 10) * 6;
  const rainbow = ['#f472b6', '#fb923c', '#fde047', '#34d399', '#60a5fa'];

  // 1. Far-side prancing legs (lavender-tinted white + golden hooves)
  drawEquineLeg(ctx, -12, 4 + bob, -14 - trot * 0.5, 13, -15 - trot, 20, 4.2, 2.5, '#ede9fe', '#facc15', '#4c1d95');
  drawEquineLeg(ctx, 9, 4 + bob, 14 + trot * 0.5, 12, 13 + trot, 20, 3.8, 2.4, '#ede9fe', '#facc15', '#4c1d95');

  // 2. Flowing wavy pastel rainbow tail
  rainbow.forEach((col, i) => {
    const wave = Math.sin(time * 7 + i * 0.6) * 4;
    ctx.strokeStyle = col;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, -4 + bob + i * 1.4);
    ctx.bezierCurveTo(
      -30,
      -8 + bob + i * 2 + wave,
      -36,
      4 + bob + i * 2.5 + wave,
      -44,
      10 + bob + i * 2.6 - wave * 0.5,
    );
    ctx.stroke();
  });

  // 3. Far feathered wing peek
  ctx.fillStyle = '#f3e8ff';
  ctx.strokeStyle = '#6b21a8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-2, -6 + bob);
  ctx.bezierCurveTo(-9, -23 + wingFlap + bob, -19, -23 + wingFlap + bob, -21, -15 + wingFlap + bob);
  ctx.quadraticCurveTo(-11, -9 + bob, -6, -3 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 4. Unified continuous Graceful Unicorn Body -> Arched Neck -> Delicate Head -> Soft Muzzle
  const bodyGrad = ctx.createLinearGradient(-20, -24 + bob, 26, 12 + bob);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.75, '#faf5ff');
  bodyGrad.addColorStop(1, '#ede9fe');

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#4c1d95';
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  // Start at tail dock
  ctx.moveTo(-21, -3 + bob);
  // Rounded hindquarters -> back -> base of neck
  ctx.bezierCurveTo(-19, -12 + bob, -6, -12 + bob, 4, -10 + bob);
  // Graceful arched unicorn neck up to poll
  ctx.bezierCurveTo(9, -16 + bob, 13, -24 + bob, 19, -26 + bob);
  // Forehead -> sleek nose bridge -> soft cute muzzle
  ctx.bezierCurveTo(25, -26 + bob, 30, -21 + bob, 34, -15 + bob);
  ctx.bezierCurveTo(35, -12 + bob, 33, -9 + bob, 29, -9 + bob);
  // Curved chin & throat -> chest
  ctx.bezierCurveTo(25, -9 + bob, 22, -12 + bob, 20, -13 + bob);
  ctx.bezierCurveTo(17, -6 + bob, 17, 1 + bob, 14, 6 + bob);
  // Deep chest -> barrel belly -> flank
  ctx.bezierCurveTo(9, 12 + bob, -7, 12 + bob, -18, 7 + bob);
  ctx.bezierCurveTo(-23, 4 + bob, -23, 0 + bob, -21, -3 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft pastel lavender muzzle blush
  ctx.fillStyle = '#fce7f3';
  ctx.beginPath();
  ctx.ellipse(31.5, -12.5 + bob, 3.6, 3, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // 5. Lush cascading wavy rainbow mane along neck + curl on forehead
  rainbow.forEach((col, i) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const my = -24 + i * 3.4 + bob;
    ctx.moveTo(18 - i * 2.1, my);
    ctx.bezierCurveTo(10 - i * 2.2, my - 2, 7 - i * 2, my + 4, 2 - i * 2, my + 3);
    ctx.stroke();
  });
  // Cute rainbow forelock curl
  ctx.strokeStyle = '#f472b6';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(21, -25 + bob);
  ctx.quadraticCurveTo(25, -27 + bob, 27, -22 + bob);
  ctx.stroke();

  // 6. Curved pointed unicorn ear
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#4c1d95';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(16, -24 + bob);
  ctx.quadraticCurveTo(16, -32 + bob, 19, -33 + bob);
  ctx.quadraticCurveTo(22, -29 + bob, 20, -24 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 7. Golden spiral horn with curved spiral ribs + star sparkle
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(23, -24 + bob);
  ctx.quadraticCurveTo(31, -34 + bob, 37, -38 + bob);
  ctx.quadraticCurveTo(33, -29 + bob, 27, -20 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 1.2;
  for (const t of [0.35, 0.65]) {
    ctx.beginPath();
    ctx.moveTo(23 + t * 11, -24 - t * 11 + bob);
    ctx.lineTo(26 + t * 10, -21 - t * 12 + bob);
    ctx.stroke();
  }
  // Twinkling magic glint on unicorn horn tip
  const glint = 2.6 + Math.sin(time * 8) * 1.1;
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.moveTo(37, -38 + bob - glint);
  ctx.lineTo(37 + glint * 0.35, -38 + bob - glint * 0.35);
  ctx.lineTo(37 + glint, -38 + bob);
  ctx.lineTo(37 + glint * 0.35, -38 + bob + glint * 0.35);
  ctx.lineTo(37, -38 + bob + glint);
  ctx.lineTo(37 - glint * 0.35, -38 + bob + glint * 0.35);
  ctx.lineTo(37 - glint, -38 + bob);
  ctx.lineTo(37 - glint * 0.35, -38 + bob - glint * 0.35);
  ctx.closePath();
  ctx.fill();

  // 8. Near-side feathered scalloped angel wing
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#6b21a8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-4, -3 + bob);
  ctx.bezierCurveTo(-13, -23 + wingFlap + bob, -26, -22 + wingFlap + bob, -28, -13 + wingFlap + bob);
  ctx.quadraticCurveTo(-23, -10 + wingFlap * 0.6 + bob, -25, -6 + wingFlap * 0.4 + bob);
  ctx.quadraticCurveTo(-19, -4 + bob, -19, 0 + bob);
  ctx.quadraticCurveTo(-12, 2 + bob, -6, 3 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Inner feather arcs
  ctx.strokeStyle = '#d8b4fe';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-9, -4 + bob);
  ctx.quadraticCurveTo(-18, -14 + wingFlap * 0.7 + bob, -24, -12 + wingFlap + bob);
  ctx.moveTo(-8, -1 + bob);
  ctx.quadraticCurveTo(-15, -5 + wingFlap * 0.4 + bob, -21, -5 + wingFlap * 0.4 + bob);
  ctx.stroke();

  // 9. Near-side prancing legs
  drawEquineLeg(ctx, -10, 5 + bob, -11 + trot * 0.4, 13, -9 + trot, 20, 4.4, 2.5, '#ffffff', '#facc15', '#4c1d95');
  drawEquineLeg(ctx, 11, 5 + bob, 13 - trot * 0.4, 13, 12 - trot, 20, 4, 2.4, '#ffffff', '#facc15', '#4c1d95');

  // 10. Expressive violet eye with lashes & rosy cheek
  eyeWithGlint(ctx, 23.5, -18.5 + bob, 2.2, '#7e22ce', true);
  ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
  ctx.beginPath();
  ctx.ellipse(24.5, -14 + bob, 2.8, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawCloudSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  storm: boolean,
  time: number,
) {
  ctx.save();
  const cx = x + w * 0.5;
  ctx.translate(cx, y);

  const drawPuffs = () => {
    ctx.beginPath();
    ctx.ellipse(0, 3, w * 0.44, 15, 0, 0, Math.PI * 2);
    ctx.moveTo(-w * 0.22 + 17, -6);
    ctx.arc(-w * 0.22, -6, 17, 0, Math.PI * 2);
    ctx.moveTo(21, -11);
    ctx.arc(0, -11, 21, 0, Math.PI * 2);
    ctx.moveTo(w * 0.22 + 16, -5);
    ctx.arc(w * 0.22, -5, 16, 0, Math.PI * 2);
  };

  ctx.strokeStyle = storm ? '#0f172a' : '#d8b4fe';
  ctx.lineWidth = 4.4;
  drawPuffs();
  ctx.stroke();

  ctx.fillStyle = storm ? '#334155' : '#ffffff';
  drawPuffs();
  ctx.fill();

  if (storm) {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-9, -3, 2.8, 0, Math.PI * 2);
    ctx.arc(9, -3, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-14, -9);
    ctx.lineTo(-4, -5);
    ctx.moveTo(14, -9);
    ctx.lineTo(4, -5);
    ctx.stroke();

    if (Math.sin(time * 9 + x) > -0.4) {
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-2, 12);
      ctx.lineTo(-10, 26);
      ctx.lineTo(0, 26);
      ctx.lineTo(-5, 42);
      ctx.lineTo(10, 22);
      ctx.lineTo(0, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#7e22ce';
    ctx.beginPath();
    ctx.arc(-8, -3, 1.8, 0, Math.PI * 2);
    ctx.arc(8, -3, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -1, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

/* ============================================================================
 * 9. CHOUETTE & FAUCON RIVAL
 * ============================================================================ */
export function drawOwlSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  diving: boolean,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = invuln > 0 && Math.floor(time * 12) % 2 === 0 ? 0.55 : 1;

  const wingY = Math.sin(time * 9) * 6;

  if (!diving) {
    // Scalloped feathered owl wings
    ctx.fillStyle = '#785233';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.scale(s, 1);
      ctx.beginPath();
      ctx.moveTo(8, -6);
      ctx.bezierCurveTo(20, -19 + wingY, 33, -15 + wingY, 39, -3 + wingY);
      ctx.quadraticCurveTo(33, 6 + wingY * 0.6, 28, 8 + wingY * 0.4);
      ctx.quadraticCurveTo(22, 12 + wingY * 0.3, 16, 10);
      ctx.quadraticCurveTo(11, 11, 8, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Sculpted plumed owl silhouette (ear tufts integrated seamlessly)
  const owlGrad = ctx.createRadialGradient(0, -6, 4, 0, 2, 22);
  owlGrad.addColorStop(0, '#a6744e');
  owlGrad.addColorStop(1, '#6f482b');
  ctx.fillStyle = owlGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -17);
  ctx.bezierCurveTo(5, -19, 11, -24, 15, -24);
  ctx.quadraticCurveTo(13, -16, 13, -9);
  ctx.bezierCurveTo(16, 3, diving ? 11 : 14, 20, 0, 21);
  ctx.bezierCurveTo(diving ? -11 : -14, 20, -16, 3, -13, -9);
  ctx.quadraticCurveTo(-13, -16, -15, -24);
  ctx.bezierCurveTo(-11, -24, -5, -19, 0, -17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream speckled belly + scalloped V markings
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(0, 7, 8.5, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.4;
  for (const [fx, fy] of [
    [-3, 3],
    [3, 3],
    [0, 8],
    [-3, 12],
    [3, 12],
  ]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 2, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  // Heart-shaped owl facial discs
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(-5, -8, 6.2, 0, Math.PI * 2);
  ctx.arc(5, -8, 6.2, 0, Math.PI * 2);
  ctx.fill();

  eyeWithGlint(ctx, -5, -8, 2.5, '#f59e0b');
  eyeWithGlint(ctx, 5, -8, 2.5, '#f59e0b');

  // Curved beak & yellow talons
  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-3, -6);
  ctx.quadraticCurveTo(0, -8, 3, -6);
  ctx.quadraticCurveTo(1, -1, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, 19);
  ctx.lineTo(-7, 25);
  ctx.moveTo(5, 19);
  ctx.lineTo(7, 25);
  ctx.stroke();

  ctx.restore();
}

export function drawHawkSprite(ctx: CanvasRenderingContext2D, x: number, y: number, dirX: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dirX >= 0 ? 1 : -1, 1);
  const flap = Math.sin(time * 12) * 8;

  // Fanned tail feathers
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-22, -6, -28, -6);
  ctx.quadraticCurveTo(-24, 0, -28, 6);
  ctx.quadraticCurveTo(-22, 6, -12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sleek feathered raptor torso + head with gradient
  const hawkGrad = ctx.createLinearGradient(0, -10, 0, 10);
  hawkGrad.addColorStop(0, '#64748b');
  hawkGrad.addColorStop(1, '#334155');
  ctx.fillStyle = hawkGrad;
  ctx.beginPath();
  ctx.moveTo(-16, 1);
  ctx.bezierCurveTo(-8, -8, 6, -9, 17, -4);
  ctx.bezierCurveTo(22, -2, 22, 3, 17, 5);
  ctx.bezierCurveTo(6, 9, -8, 8, -16, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Barred raptor chest feathers
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.ellipse(2, 4, 8, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swept raptor wings with feather notches
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-4, -3);
  ctx.bezierCurveTo(-14, -18 + flap, -23, -15 + flap, -27, -8 + flap);
  ctx.quadraticCurveTo(-14, 0, -6, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hooked raptor beak + fierce golden eye
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(19, -3);
  ctx.quadraticCurveTo(28, -3, 27, 4);
  ctx.quadraticCurveTo(23, 2, 19, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  eyeWithGlint(ctx, 15, -2, 2.2, '#f97316');
  ctx.restore();
}

/* ============================================================================
 * 10. PONEY — Sculpted Cute Storybook Dressage Pony
 * ============================================================================ */
export function drawPonySprite(ctx: CanvasRenderingContext2D, x: number, y: number, bobPhase: number) {
  ctx.save();
  const bounce = Math.abs(Math.sin(bobPhase)) * 5;
  ctx.translate(x, y + bounce);
  ctx.scale(1.28, 1.28);
  const leg = Math.sin(bobPhase) * 6;

  // 1. Far-side prancing legs (clean slender pony legs + neat hooves)
  drawEquineLeg(ctx, -11, 8, -12 - leg * 0.4, 15, -12 - leg, 22, 3.4, 2.1, '#dbb58c', '#4c1d95', INK, false);
  drawEquineLeg(ctx, 10, 8, 13 + leg * 0.4, 15, 12 + leg, 22, 3.2, 2.0, '#dbb58c', '#4c1d95', INK, false);

  // 2. Fluffy billowing curly pink tail
  ctx.fillStyle = '#f472b6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-22, -2);
  ctx.bezierCurveTo(-34, -8, -40, 1, -35, 9);
  ctx.bezierCurveTo(-32, 14, -24, 10, -21, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbcfe8';
  ctx.beginPath();
  ctx.ellipse(-30, 2, 4.5, 2.2, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // 3. Unified chubby pony body -> short curved neck -> sweet big head -> soft rounded muzzle
  const ponyGrad = ctx.createLinearGradient(-16, -24, 22, 14);
  ponyGrad.addColorStop(0, '#fbe6cd');
  ponyGrad.addColorStop(1, '#ecc599');
  ctx.fillStyle = ponyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -2);
  ctx.bezierCurveTo(-20, -14, -6, -15, 4, -12); // rump -> back
  ctx.bezierCurveTo(8, -18, 12, -25, 18, -26); // short arched neck
  ctx.bezierCurveTo(25, -26, 30, -21, 32, -14); // forehead & cute short nose
  ctx.bezierCurveTo(32, -10, 29, -8, 25, -8); // rounded muzzle
  ctx.bezierCurveTo(21, -8, 19, -10, 18, -11); // jaw
  ctx.bezierCurveTo(17, -4, 17, 4, 13, 9); // chest
  ctx.bezierCurveTo(6, 14, -10, 14, -19, 9); // plump belly
  ctx.bezierCurveTo(-23, 6, -23, 1, -22, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 4. Embroidered pink saddle blanket with gold star
  ctx.fillStyle = '#f472b6';
  ctx.strokeStyle = '#9d174d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11, -13);
  ctx.quadraticCurveTo(-2, -14, 7, -12);
  ctx.quadraticCurveTo(9, -3, 7, 1);
  ctx.quadraticCurveTo(-2, 3, -11, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(-2, -6, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // 5. Fluffy wavy cotton-candy pink mane & forelock
  ctx.fillStyle = '#ec4899';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(16, -26);
  ctx.bezierCurveTo(9, -27, 4, -22, 5, -17);
  ctx.bezierCurveTo(2, -14, 3, -9, 7, -8);
  ctx.quadraticCurveTo(12, -12, 14, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Cute bangs
  ctx.beginPath();
  ctx.moveTo(18, -26);
  ctx.quadraticCurveTo(24, -27, 25, -21);
  ctx.quadraticCurveTo(20, -21, 17, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 6. Curved pony ear
  ctx.fillStyle = '#fbe6cd';
  ctx.beginPath();
  ctx.moveTo(15, -25);
  ctx.quadraticCurveTo(16, -33, 19, -33);
  ctx.quadraticCurveTo(21, -29, 20, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 7. Near-side legs
  drawEquineLeg(ctx, -9, 8, -9 + leg * 0.4, 15, -7 + leg, 22, 3.6, 2.1, '#f5d9ba', '#4c1d95', INK, false);
  drawEquineLeg(ctx, 12, 8, 13 - leg * 0.4, 15, 13 - leg, 22, 3.4, 2.0, '#f5d9ba', '#4c1d95', INK, false);

  // 8. Large sparkling pony eye, rosy cheek & smile
  eyeWithGlint(ctx, 21.5, -18, 2.3, '#4c1d95', true);
  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.ellipse(23.5, -13, 2.8, 1.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#be185d';
  ctx.beginPath();
  ctx.arc(30, -12.5, 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/* ============================================================================
 * 11. CAPYBARA & ITEMS ONSEN
 * ============================================================================ */
export function drawCapybaraSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dipOffset: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y + dipOffset);

  // Ripples
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 10, 44 + Math.sin(time * 4) * 3, 9, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Rounded capybara ears
  ctx.fillStyle = '#7c4e2a';
  ctx.strokeStyle = '#26190d';
  ctx.lineWidth = 2.2;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(s * 26, -34, 7.5, 6.5, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Sculpted chubby capybara head & furry shoulders (smooth Bezier dome, not a box!)
  const capyGrad = ctx.createRadialGradient(0, -24, 8, 0, -14, 44);
  capyGrad.addColorStop(0, '#b57e4f');
  capyGrad.addColorStop(1, '#8c5a32');
  ctx.fillStyle = capyGrad;
  ctx.beginPath();
  ctx.moveTo(-37, 8);
  ctx.bezierCurveTo(-39, -18, -32, -38, 0, -38);
  ctx.bezierCurveTo(32, -38, 39, -18, 37, 8);
  ctx.quadraticCurveTo(0, 15, -37, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Broad signature capybara muzzle
  ctx.fillStyle = '#7c4e2a';
  ctx.beginPath();
  ctx.moveTo(-14, -10);
  ctx.bezierCurveTo(-15, -20, 15, -20, 14, -10);
  ctx.bezierCurveTo(15, 0, -15, 0, -14, -10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#26190d';
  ctx.beginPath();
  ctx.arc(-5, -13, 2.1, 0, Math.PI * 2);
  ctx.arc(5, -13, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#26190d';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, -6);
  ctx.quadraticCurveTo(-4, -3, -7, -6);
  ctx.moveTo(0, -6);
  ctx.quadraticCurveTo(4, -3, 7, -6);
  ctx.stroke();

  // Blissful zen eyes & rosy cheeks
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-18, -20, 5, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(18, -20, 5, 0.15, Math.PI - 0.15);
  ctx.stroke();

  ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-25, -12, 5.5, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(25, -12, 5.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawOnsenItemSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: 'yuzu' | 'mandarin' | 'frog' | 'lotus',
) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'yuzu' || kind === 'mandarin') {
    ctx.fillStyle = kind === 'yuzu' ? '#fde047' : '#f97316';
    ctx.strokeStyle = kind === 'yuzu' ? '#a16207' : '#9a3412';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(5, -12, 6, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(-4, -4, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'lotus') {
    ctx.fillStyle = '#f472b6';
    ctx.strokeStyle = '#9d174d';
    ctx.lineWidth = 1.6;
    for (const a of [-0.6, 0, 0.6]) {
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, -3, 6, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 2, 12, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-6, -6, 4.5, 0, Math.PI * 2);
    ctx.arc(6, -6, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    eyeWithGlint(ctx, -6, -6, 1.8);
    eyeWithGlint(ctx, 6, -6, 1.8);
    ctx.strokeStyle = '#14532d';
    ctx.beginPath();
    ctx.arc(0, 2, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

/* ============================================================================
 * 12. PERROQUET — Sculpted Tropical Macaw
 * ============================================================================ */
export function drawParrotSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  colorHex: string,
  lit: boolean,
  time: number,
  hintLabel: string,
) {
  ctx.save();
  ctx.translate(x, y);
  if (lit) {
    ctx.scale(1.14, 1.14);
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lush rounded overlapping macaw tail feathers
  ctx.fillStyle = colorHex;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  for (const [tx, len] of [
    [-5, 50],
    [0, 54],
    [5, 49],
  ]) {
    ctx.beginPath();
    ctx.moveTo(tx - 4, 22);
    ctx.quadraticCurveTo(tx, len + 4, tx + 4, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Rounded head crest plumes
  for (const [cx, cy, rot] of [
    [-4, -36, -0.4],
    [0, -38, 0],
    [4, -36, 0.4],
  ]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Sculpted bird body + rounded shoulders
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.bezierCurveTo(22, -29, 25, -2, 22, 18);
  ctx.bezierCurveTo(18, 31, -18, 31, -22, 18);
  ctx.bezierCurveTo(-25, -2, -22, -29, 0, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Folded scalloped wing feathers
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 14, -7);
    ctx.bezierCurveTo(s * 26, -3, s * 25, 21, s * 13, 25);
    ctx.quadraticCurveTo(s * 10, 9, s * 14, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // White macaw face patches
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-9, -11, 8, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(9, -11, 8, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  eyeWithGlint(ctx, -9, -12, 2.8);
  eyeWithGlint(ctx, 9, -12, 2.8);

  // Curved hooked macaw beak
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.bezierCurveTo(-2, -12, 2, -12, 6, -8);
  ctx.bezierCurveTo(6, -1, 3, 5 + (lit ? Math.abs(Math.sin(time * 18)) * 3 : 0), 0, 6 + (lit ? Math.abs(Math.sin(time * 18)) * 3 : 0));
  ctx.bezierCurveTo(-3, 5, -6, -1, -6, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Perched toes
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(-8, 29, 4, 0, Math.PI * 2);
  ctx.arc(8, 29, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fefce8';
  ctx.font = '700 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(hintLabel, 0, 68);

  ctx.restore();
}

/* ============================================================================
 * 13. OURS, SAUMON & CRABE
 * ============================================================================ */
export function drawBearSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  swipeTimer: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  drawGroundShadow(ctx, 0, 34, 30, 8, 0.25);

  const bob = Math.sin(time * 4) * 2;

  // Round bear ears + tan inner ears
  ctx.fillStyle = '#7c4a26';
  ctx.strokeStyle = '#1c1108';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-15, -50 + bob, 7.5, 0, Math.PI * 2);
  ctx.arc(15, -50 + bob, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d6a46d';
  ctx.beginPath();
  ctx.arc(-15, -50 + bob, 4, 0, Math.PI * 2);
  ctx.arc(15, -50 + bob, 4, 0, Math.PI * 2);
  ctx.fill();

  // Unified burly bear silhouette (head -> thick shoulders -> round tummy)
  const bearGrad = ctx.createRadialGradient(0, -18 + bob, 8, 0, 0 + bob, 42);
  bearGrad.addColorStop(0, '#965c32');
  bearGrad.addColorStop(1, '#6c3e1d');
  ctx.fillStyle = bearGrad;
  ctx.beginPath();
  ctx.moveTo(0, -54 + bob);
  ctx.bezierCurveTo(16, -54 + bob, 20, -40 + bob, 18, -28 + bob); // cheek -> neck
  ctx.bezierCurveTo(28, -22 + bob, 30, 20 + bob, 20, 30 + bob); // shoulder -> hip
  ctx.quadraticCurveTo(0, 35 + bob, -20, 30 + bob);
  ctx.bezierCurveTo(-30, 20 + bob, -28, -22 + bob, -18, -28 + bob);
  ctx.bezierCurveTo(-20, -40 + bob, -16, -54 + bob, 0, -54 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft chest fur & fuzzy cheek tufts
  ctx.fillStyle = '#a86f44';
  ctx.beginPath();
  ctx.ellipse(0, 4 + bob, 16, 19, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tan muzzle + shiny nose + gentle bear smile
  ctx.fillStyle = '#e7c196';
  ctx.beginPath();
  ctx.ellipse(0, -29 + bob, 10.5, 7.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1108';
  ctx.beginPath();
  ctx.ellipse(0, -32 + bob, 4.3, 2.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1108';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-2.5, -27 + bob, 2.5, 0.2, Math.PI - 0.1);
  ctx.arc(2.5, -27 + bob, 2.5, 0.1, Math.PI - 0.2);
  ctx.stroke();

  eyeWithGlint(ctx, -7, -40 + bob, 2.3);
  eyeWithGlint(ctx, 7, -40 + bob, 2.3);

  // Raised paws with pads
  const pawLift = swipeTimer > 0 ? -18 : 0;
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#7c4a26';
    ctx.strokeStyle = '#1c1108';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(side * 22, -13 + pawLift, 9.5, 11.5, side * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e7c196';
    ctx.beginPath();
    ctx.ellipse(side * 22, -12 + pawLift, 4.5, 5.5, side * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (swipeTimer > 0) {
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (const r of [34, 43]) {
      ctx.beginPath();
      ctx.arc(0, -64, r, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawSalmonSprite(ctx: CanvasRenderingContext2D, x: number, y: number, vy: number, golden: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(vy < 0 ? 0 : Math.PI);

  // Curved forked tail fin
  ctx.fillStyle = golden ? '#f59e0b' : '#f43f5e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 17);
  ctx.quadraticCurveTo(-8, 25, -10, 31);
  ctx.quadraticCurveTo(0, 24, 10, 31);
  ctx.quadraticCurveTo(8, 25, 0, 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Curved dorsal & pectoral fins + streamlined salmon silhouette
  ctx.fillStyle = golden ? '#f59e0b' : '#e11d48';
  ctx.beginPath();
  ctx.moveTo(-7, -2);
  ctx.quadraticCurveTo(-15, -4, -12, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const salGrad = ctx.createLinearGradient(-10, -20, 10, 18);
  salGrad.addColorStop(0, golden ? '#fef08a' : '#fda4af');
  salGrad.addColorStop(1, golden ? '#eab308' : '#e11d48');
  ctx.fillStyle = salGrad;
  ctx.beginPath();
  ctx.moveTo(0, -21);
  ctx.bezierCurveTo(13, -13, 13, 6, 0, 19);
  ctx.bezierCurveTo(-13, 6, -13, -13, 0, -21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = golden ? '#fef9c3' : '#f1f5f9';
  ctx.beginPath();
  ctx.ellipse(3, 1, 4.5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  eyeWithGlint(ctx, -3, -11, 2);
  ctx.restore();
}

export function drawCrabSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  const pinch = Math.sin(time * 12) * 3;

  // Jointed scuttling legs
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    for (const ly of [-4, 2, 8]) {
      ctx.beginPath();
      ctx.moveTo(s * 12, ly);
      ctx.quadraticCurveTo(s * 19, ly - 3, s * 23, ly + 5);
      ctx.stroke();
    }
    // Rounded pincer claws
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s * 16, -15 + pinch * 0.3, 8, 0.4, Math.PI * 1.7);
    ctx.quadraticCurveTo(s * 13, -10, s * 14, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Curved crab shell with highlight gradient
  const crabGrad = ctx.createRadialGradient(-4, -3, 2, 0, 2, 18);
  crabGrad.addColorStop(0, '#f87171');
  crabGrad.addColorStop(1, '#dc2626');
  ctx.fillStyle = crabGrad;
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-17, 2);
  ctx.bezierCurveTo(-16, -10, 16, -10, 17, 2);
  ctx.bezierCurveTo(15, 14, -15, 14, -17, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.ellipse(-5, -2, 5.5, 2.5, -0.25, 0, Math.PI * 2);
  ctx.fill();

  eyeWithGlint(ctx, -6, -9, 2.2);
  eyeWithGlint(ctx, 6, -9, 2.2);
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-9, -13);
  ctx.lineTo(-3, -11);
  ctx.moveTo(9, -13);
  ctx.lineTo(3, -11);
  ctx.stroke();

  ctx.restore();
}

/* ============================================================================
 * 14. BALEINE, BALEINEAU, MINE & KRILL
 * ============================================================================ */
export function drawWhaleSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = invuln > 0 && Math.floor(time * 12) % 2 === 0 ? 0.55 : 1;

  const wave = Math.sin(time * 4) * 5;

  // Crescent curved whale tail flukes
  ctx.fillStyle = '#1d4ed8';
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-29, 0);
  ctx.bezierCurveTo(-36, -7, -43, -17 + wave, -47, -15 + wave);
  ctx.quadraticCurveTo(-41, -3, -39, 0);
  ctx.quadraticCurveTo(-41, 3, -47, 15 + wave);
  ctx.bezierCurveTo(-43, 17 + wave, -36, 7, -29, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sculpted bulbous humpback whale silhouette
  const whaleGrad = ctx.createLinearGradient(0, -18, 0, 18);
  whaleGrad.addColorStop(0, '#3b82f6');
  whaleGrad.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = whaleGrad;
  ctx.beginPath();
  ctx.moveTo(-31, 0);
  ctx.bezierCurveTo(-16, -9, 4, -20, 22, -16);
  ctx.bezierCurveTo(34, -13, 37, 2, 32, 10);
  ctx.bezierCurveTo(22, 18, -8, 15, -31, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pleated belly curve
  ctx.fillStyle = '#dbeafe';
  ctx.beginPath();
  ctx.moveTo(-12, 7);
  ctx.quadraticCurveTo(10, 17, 29, 10);
  ctx.quadraticCurveTo(12, 4, -12, 7);
  ctx.fill();
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 1.4;
  for (const gx of [-2, 6, 14]) {
    ctx.beginPath();
    ctx.moveTo(gx, 9.5);
    ctx.lineTo(gx + 8, 9.5);
    ctx.stroke();
  }

  // Swept scalloped pectoral fin
  ctx.fillStyle = '#1d4ed8';
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(5, 7);
  ctx.bezierCurveTo(-2, 17, -10, 25, -17, 22);
  ctx.quadraticCurveTo(-11, 13, -7, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  eyeWithGlint(ctx, 21, -2, 2.5);
  if (y < 130) {
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(14, -17);
    ctx.quadraticCurveTo(8, -32, 2, -28);
    ctx.moveTo(14, -17);
    ctx.quadraticCurveTo(20, -32, 26, -28);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawWhaleCalfSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(time * 5 + x) * 2;
  const calfGrad = ctx.createLinearGradient(0, -12 + bob, 0, 11 + bob);
  calfGrad.addColorStop(0, '#93c5fd');
  calfGrad.addColorStop(1, '#3b82f6');
  ctx.fillStyle = calfGrad;
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-14, bob);
  ctx.quadraticCurveTo(-21, -8 + bob, -24, -7 + bob);
  ctx.quadraticCurveTo(-20, bob, -24, 7 + bob);
  ctx.quadraticCurveTo(-21, 8 + bob, -14, bob);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-16, bob);
  ctx.bezierCurveTo(-6, -11 + bob, 14, -12 + bob, 18, -1 + bob);
  ctx.bezierCurveTo(15, 11 + bob, -6, 10 + bob, -16, bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.ellipse(2, 6 + bob, 10, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(244, 114, 182, 0.5)';
  ctx.beginPath();
  ctx.ellipse(10, 2 + bob, 2.4, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  eyeWithGlint(ctx, 10, -2 + bob, 1.9);
  ctx.restore();
}

export function drawSeaMineSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 2 + x) * 0.12);

  // Subtle warning aura pulse
  const aura = 0.18 + Math.sin(time * 6 + x) * 0.08;
  ctx.fillStyle = `rgba(248, 113, 113, ${aura.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#991b1b';
  ctx.strokeStyle = '#fecaca';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.18) * 11, Math.sin(a - 0.18) * 11);
    ctx.quadraticCurveTo(Math.cos(a) * 22, Math.sin(a) * 22, Math.cos(a + 0.18) * 11, Math.sin(a + 0.18) * 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  const mineGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 14);
  mineGrad.addColorStop(0, '#f87171');
  mineGrad.addColorStop(1, '#991b1b');
  ctx.fillStyle = mineGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(-4.5, -2, 2.5, 0, Math.PI * 2);
  ctx.arc(4.5, -2, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawKrillSprite(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(251, 113, 133, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fb7185';
  ctx.strokeStyle = '#ffe4e6';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.quadraticCurveTo(-2, -6, 8, -1);
  ctx.quadraticCurveTo(1, 3, -8, 4);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#fecdd3';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(6, -1);
  ctx.quadraticCurveTo(10, -5, 13, -5);
  ctx.moveTo(6, 0);
  ctx.quadraticCurveTo(10, 2, 13, 3);
  ctx.stroke();
  ctx.restore();
}

/* ============================================================================
 * 15. POUSSIN, MAMAN POULE, RENARD & BOTTE DE PAILLE
 * ============================================================================ */
export function drawChickSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  const hop = Math.abs(Math.sin(time * 6)) * 2;

  // Orange feet
  ctx.strokeStyle = '#ea580c';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, 12);
  ctx.lineTo(-5, 18);
  ctx.moveTo(5, 12);
  ctx.lineTo(5, 18);
  ctx.stroke();

  // Tiny curved side wings
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#713f12';
  ctx.lineWidth = 1.8;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 12, -3 - hop);
    ctx.bezierCurveTo(s * 20, -1 - hop, s * 19, 9 - hop, s * 11, 8 - hop);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Fluffy rounded chick silhouette with warm radial gradient & feather crest
  const chickGrad = ctx.createRadialGradient(-3, -6 - hop, 3, 0, 0 - hop, 17);
  chickGrad.addColorStop(0, '#fef08a');
  chickGrad.addColorStop(1, '#facc15');
  ctx.fillStyle = chickGrad;
  ctx.beginPath();
  ctx.moveTo(0, -16 - hop);
  ctx.quadraticCurveTo(-3, -23 - hop, -5, -21 - hop);
  ctx.quadraticCurveTo(-2, -17 - hop, 0, -16 - hop);
  ctx.quadraticCurveTo(3, -23 - hop, 5, -20 - hop);
  ctx.quadraticCurveTo(3, -16 - hop, 4, -15 - hop);
  ctx.bezierCurveTo(16, -13 - hop, 17, 13 - hop, 0, 14 - hop);
  ctx.bezierCurveTo(-17, 13 - hop, -16, -13 - hop, 0, -16 - hop);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.ellipse(-8, 1 - hop, 2.8, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(8, 1 - hop, 2.8, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  if ((time % 4.1) > 3.96) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(-5.5, -4 - hop, 2.1, 0.15, Math.PI - 0.15);
    ctx.arc(5.5, -4 - hop, 2.1, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else {
    eyeWithGlint(ctx, -5.5, -4 - hop, 2.1);
    eyeWithGlint(ctx, 5.5, -4 - hop, 2.1);
  }

  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-4, -1 - hop);
  ctx.quadraticCurveTo(0, -3 - hop, 4, -1 - hop);
  ctx.quadraticCurveTo(1, 5 - hop, 0, 6 - hop);
  ctx.quadraticCurveTo(-1, 5 - hop, -4, -1 - hop);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawHenSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(time * 4) * 1.5;

  // Scalloped red comb
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-7, -14 + bob);
  ctx.quadraticCurveTo(-6, -22 + bob, -1, -18 + bob);
  ctx.quadraticCurveTo(1, -24 + bob, 5, -18 + bob);
  ctx.quadraticCurveTo(8, -21 + bob, 7, -13 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plump sculpted hen silhouette with warm cream feather gradient
  const henGrad = ctx.createLinearGradient(0, -14 + bob, 0, 18 + bob);
  henGrad.addColorStop(0, '#ffffff');
  henGrad.addColorStop(1, '#fef3c7');
  ctx.fillStyle = henGrad;
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -14 + bob);
  ctx.bezierCurveTo(16, -13 + bob, 20, 15 + bob, 0, 18 + bob);
  ctx.bezierCurveTo(-20, 15 + bob, -16, -13 + bob, 0, -14 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft folded wing & rosy cheeks
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.ellipse(-9, 4 + bob, 6, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.ellipse(-8, 0 + bob, 2.5, 1.8, 0, 0, Math.PI * 2);
  ctx.ellipse(8, 0 + bob, 2.5, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  eyeWithGlint(ctx, -5, -5 + bob, 2, '#1c1917', true);
  eyeWithGlint(ctx, 5, -5 + bob, 2, '#1c1917', true);
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-3, -1 + bob);
  ctx.quadraticCurveTo(0, -3 + bob, 3, -1 + bob);
  ctx.quadraticCurveTo(0, 5 + bob, 0, 5 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFoxSprite(ctx: CanvasRenderingContext2D, x: number, y: number, dirX: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dirX >= 0 ? 1 : -1, 1);
  const step = Math.sin(time * 9) * 3.5;

  // Bushy white-tipped curving fox tail
  ctx.save();
  ctx.translate(-12, 4);
  ctx.rotate(-0.35 + Math.sin(time * 6) * 0.12);
  ctx.fillStyle = '#ea580c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-6, -7, -18, -5, -19, 0);
  ctx.bezierCurveTo(-18, 6, -6, 7, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-14, 0, 4.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Paws
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, 9);
  ctx.lineTo(-9 - step * 0.6, 17);
  ctx.moveTo(4, 9);
  ctx.lineTo(6 + step * 0.6, 17);
  ctx.stroke();

  // Unified sleek fox silhouette (back -> neck -> pointed fox head & snout -> chest -> belly)
  ctx.fillStyle = '#ea580c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-13, 3);
  ctx.bezierCurveTo(-12, -4, -3, -5, 3, -3); // back -> neck
  ctx.bezierCurveTo(2, -10, 10, -13, 15, -7); // brow
  ctx.quadraticCurveTo(21, -5, 23, -3); // sleek muzzle tip
  ctx.quadraticCurveTo(20, 1, 13, 1); // chin
  ctx.bezierCurveTo(12, 7, 8, 12, 3, 11); // chest ruff
  ctx.bezierCurveTo(-5, 11, -12, 9, -13, 3); // belly
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White chest & cheek fur
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(5, 6, 4.2, 4.8, 0.2, 0, Math.PI * 2);
  ctx.ellipse(11, -1, 4.8, 2.6, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Curved pointed fox ears
  ctx.fillStyle = '#ea580c';
  for (const [e1x, e1y, tx, ty, e2x, e2y] of [
    [3, -10, 0, -21, 7, -11],
    [10, -10, 13, -21, 15, -9],
  ]) {
    ctx.beginPath();
    ctx.moveTo(e1x, e1y);
    ctx.quadraticCurveTo(tx - 1, ty + 3, tx, ty);
    ctx.quadraticCurveTo(e2x + 1, ty + 4, e2x, e2y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(22.5, -3, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(11.5, -7, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(12, -7, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSeedSprite(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 4 + x) * 1.5);
  ctx.fillStyle = '#f59e0b';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.quadraticCurveTo(8, 0, 0, 9);
  ctx.quadraticCurveTo(-8, 0, 0, -9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(-1.5, -2, 2, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawStrawBaleSprite(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  const hayGrad = ctx.createLinearGradient(x, y, x, y + size);
  hayGrad.addColorStop(0, '#facc15');
  hayGrad.addColorStop(1, '#ca8a04');
  ctx.fillStyle = hayGrad;
  ctx.strokeStyle = '#713f12';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 7);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + size * 0.34);
  ctx.lineTo(x + size - 6, y + size * 0.34);
  ctx.moveTo(x + 8, y + size * 0.66);
  ctx.lineTo(x + size - 8, y + size * 0.66);
  ctx.moveTo(x + 9, y + size * 0.5);
  ctx.lineTo(x + size - 9, y + size * 0.5);
  ctx.stroke();

  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + size * 0.28, y + 1);
  ctx.lineTo(x + size * 0.28, y + size - 1);
  ctx.moveTo(x + size * 0.72, y + 1);
  ctx.lineTo(x + size * 0.72, y + size - 1);
  ctx.stroke();
  ctx.restore();
}
