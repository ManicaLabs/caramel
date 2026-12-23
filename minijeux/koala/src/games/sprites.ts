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
/* ============================================================================
 * 5. DAUPHIN & MÉDUSE
 * ============================================================================ */
/* ============================================================================
 * 6. PINGOUIN & SARDINE
 * ============================================================================ */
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
 * 13. OURS, SAUMON & CRABE
 * ============================================================================ */
/* ============================================================================
 * 14. BALEINE, BALEINEAU, MINE & KRILL
 * ============================================================================ */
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
