// Storybook vector illustrations for end-of-plateau bosses across the arcade games.
// Uses smooth Bezier curves, layered body gradients, rim highlights, expressive faces,
// crowns/helmets, and hit-flash feedback.

const INK = '#1c1917';

function drawCrown(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1, color = '#facc15') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const grad = ctx.createLinearGradient(0, -14, 0, 8);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(1, color);
  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.quadraticCurveTo(-16, -4, -12, -10);
  ctx.quadraticCurveTo(-6, -2, -3, -4);
  ctx.quadraticCurveTo(0, -14, 0, -14);
  ctx.quadraticCurveTo(3, -2, 6, -4);
  ctx.quadraticCurveTo(12, -10, 14, 6);
  ctx.quadraticCurveTo(0, 9, -14, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(0, 1, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(-7.5, 2, 1.8, 0, Math.PI * 2);
  ctx.arc(7.5, 2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function angryBrowsEyes(
  ctx: CanvasRenderingContext2D,
  lx: number,
  rx: number,
  y: number,
  r = 4.5,
  iris = '#f59e0b',
) {
  for (const [ex, dir] of [
    [lx, 1],
    [rx, -1],
  ] as const) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(ex, y, r * 1.12, r * 1.04, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.arc(ex, y, r * 0.68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ex, y, r * 0.36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - r * 0.25, y - r * 0.25, r * 0.28, 0, Math.PI * 2);
    ctx.fill();

    // Expressive angled eyebrow
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - dir * r * 1.15, y - r * 1.3);
    ctx.quadraticCurveTo(ex, y - r * 1.05, ex + dir * r * 0.95, y - r * 0.65);
    ctx.stroke();
  }
}

export function drawGuardTomCatBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: -1 | 1,
  invuln: number,
  sweepAngle: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lantern beam held by the guard cat
  ctx.save();
  ctx.translate(facing * 28, -20);
  const beamGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 145);
  beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
  beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0.03)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 145, sweepAngle - 0.24, sweepAngle + 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-6, -6, 12, 14, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.scale(facing, 1);

  // Curled grumpy striped tail
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.bezierCurveTo(-42, -24, -44, -48, -28, -50 + Math.sin(time * 5) * 4);
  ctx.stroke();

  // Chubby guard cat sculpted body
  const coatGrad = ctx.createLinearGradient(0, -42, 0, 0);
  coatGrad.addColorStop(0, '#ca8a04');
  coatGrad.addColorStop(1, '#854d0e');
  ctx.fillStyle = coatGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-24, -4);
  ctx.bezierCurveTo(-32, -22, -22, -40, 0, -40);
  ctx.bezierCurveTo(22, -40, 32, -22, 24, -4);
  ctx.quadraticCurveTo(0, 4, -24, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Belly patch & paws
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(4, -14, 15, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const px of [-14, 12]) {
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(px, -1, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Ears (with playful notched guard ear)
  for (const [ex, notch] of [
    [-13, true],
    [12, false],
  ] as const) {
    ctx.fillStyle = '#854d0e';
    ctx.beginPath();
    ctx.moveTo(ex - 7, -37);
    ctx.quadraticCurveTo(ex - 2, -53, ex, -55);
    if (notch) {
      ctx.lineTo(ex + 2, -49);
      ctx.lineTo(ex + 5, -51);
    }
    ctx.quadraticCurveTo(ex + 7, -43, ex + 7, -37);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.ellipse(ex, -42, 3, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted cheeks & head
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.ellipse(2, -36, 20, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tabby forehead stripes
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2.2;
  for (const sx of [-4, 2, 8]) {
    ctx.beginPath();
    ctx.moveTo(sx, -49);
    ctx.lineTo(sx, -43);
    ctx.stroke();
  }

  // Guard cap with golden badge
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(2, -48, 16, 6.5, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(-2, -49, 22, 4.5, 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(8, -51, 2.5, 0, Math.PI * 2);
  ctx.fill();

  angryBrowsEyes(ctx, -4, 10, -37, 4.2, '#fde047');

  // Snout, rosy nose & crisp whiskers
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(4, -30, 8.5, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(5, -32, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  for (const wy of [-31, -28]) {
    ctx.beginPath();
    ctx.moveTo(-6, wy);
    ctx.lineTo(-17, wy - 2);
    ctx.moveTo(13, wy);
    ctx.lineTo(24, wy - 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawMegaMoleBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  exposed: boolean,
  stunned: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

  // Textured dirt mound
  const dirtGrad = ctx.createLinearGradient(0, 0, 0, 24);
  dirtGrad.addColorStop(0, '#92400e');
  dirtGrad.addColorStop(1, '#451a03');
  ctx.fillStyle = dirtGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-36, 12);
  ctx.bezierCurveTo(-30, -2, -14, -4, 0, -2);
  ctx.bezierCurveTo(14, -4, 30, -2, 36, 12);
  ctx.quadraticCurveTo(0, 26, -36, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (exposed) {
    const bob = stunned > 0 ? 0 : Math.sin(time * 7) * 2.5;
    ctx.translate(0, bob);

    // Plump mole torso & head with soft velvet fur gradient
    const furGrad = ctx.createLinearGradient(0, -34, 0, 12);
    furGrad.addColorStop(0, '#78716c');
    furGrad.addColorStop(1, '#44403c');
    ctx.fillStyle = furGrad;
    ctx.beginPath();
    ctx.ellipse(0, -10, 26, 24, 0, Math.PI, 0, false);
    ctx.bezierCurveTo(26, 12, -26, 12, -26, -10);
    ctx.fill();
    ctx.stroke();

    // Cream mole chest patch
    ctx.fillStyle = '#d6d3d1';
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Star-shaped rosy snout
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(0, -9, 9.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fda4af';
    for (const sx of [-5, 0, 5]) {
      ctx.beginPath();
      ctx.arc(sx, -11, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Big digging claws with 3 ridges
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#fcd34d';
      ctx.beginPath();
      ctx.ellipse(side * 22, 2, 9, 5.5, side * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Miner helmet & glowing beam lamp
    const helmGrad = ctx.createLinearGradient(0, -42, 0, -24);
    helmGrad.addColorStop(0, '#fef08a');
    helmGrad.addColorStop(1, '#eab308');
    ctx.fillStyle = helmGrad;
    ctx.beginPath();
    ctx.arc(0, -24, 19, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
    ctx.beginPath();
    ctx.arc(0, -34, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -34, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    angryBrowsEyes(ctx, -9, 9, -18, 4, '#38bdf8');
  } else {
    // Rumbling underground dirt puffs
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.6;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(i * 12, 3 + Math.sin(time * 14 + i) * 3, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawAlphaHyenaBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  invuln: number,
  stunned: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;
  ctx.rotate(angle);

  // Scruffy tail
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.quadraticCurveTo(-38, Math.sin(time * 8) * 7, -44, Math.sin(time * 8) * 4);
  ctx.stroke();

  // Articulated paws peeking forward
  const stride = Math.sin(time * 11) * 4;
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  for (const [px, py] of [
    [14 + stride, -17],
    [14 - stride, 17],
    [-16 - stride, -16],
    [-16 + stride, 16],
  ]) {
    ctx.beginPath();
    ctx.ellipse(px, py, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Sculpted muscular spotted body
  const hyGrad = ctx.createLinearGradient(-30, -18, 25, 18);
  hyGrad.addColorStop(0, '#b45309');
  hyGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = hyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.bezierCurveTo(-28, -19, 0, -21, 18, -14);
  ctx.quadraticCurveTo(28, 0, 18, 14);
  ctx.bezierCurveTo(0, 21, -28, 19, -30, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tufted dorsal mane
  ctx.fillStyle = '#292524';
  ctx.beginPath();
  ctx.ellipse(-5, 0, 22, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Spots
  ctx.fillStyle = '#451a03';
  for (const [sx, sy] of [
    [-14, -9],
    [-8, 9],
    [4, -10],
    [2, 10],
  ]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head & sculpted snout
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(12, -13);
  ctx.bezierCurveTo(26, -15, 36, -8, 39, 0);
  ctx.bezierCurveTo(36, 8, 26, 15, 12, 13);
  ctx.quadraticCurveTo(8, 0, 12, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rounded hyena ears
  for (const ey of [-12, 12]) {
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(15, ey, 6.5, 4.8, ey < 0 ? -0.4 : 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Dark muzzle tip
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.ellipse(36, 0, 4.2, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glowing golden eyes
  ctx.fillStyle = stunned > 0 ? '#93c5fd' : '#fde047';
  ctx.beginPath();
  ctx.arc(25, -5, 3.2, 0, Math.PI * 2);
  ctx.arc(25, 5, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  drawCrown(ctx, x, y - 24, 0.9);
}

export function drawArmoredFoxBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dirX: number,
  stunned: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (stunned > 0) ctx.globalAlpha = 0.45;
  ctx.scale(dirX >= 0 ? 1 : -1, 1);

  // Bushy white-tipped tail
  ctx.save();
  ctx.translate(-15, 4);
  ctx.rotate(-0.3 + Math.sin(time * 6) * 0.12);
  ctx.fillStyle = '#ea580c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-8, -8, -22, -6, -24, 0);
  ctx.bezierCurveTo(-22, 7, -8, 8, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(-18, 0, 5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Riveted steel chestplate armor
  const armorGrad = ctx.createLinearGradient(-14, -12, 14, 16);
  armorGrad.addColorStop(0, '#cbd5e1');
  armorGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = armorGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pauldrons & rivets
  ctx.fillStyle = '#e2e8f0';
  for (const rx of [-7, 7]) {
    ctx.beginPath();
    ctx.arc(rx, 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted fox head & muzzle
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.bezierCurveTo(-8, -21, 10, -21, 15, -12);
  ctx.quadraticCurveTo(22, -10, 23, -7);
  ctx.quadraticCurveTo(18, -2, 8, -1);
  ctx.bezierCurveTo(-4, 0, -10, -4, -10, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White cheek fur
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(6, -5, 6, 3.2, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  for (const ex of [-4, 9]) {
    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.moveTo(ex - 4, -18);
    ctx.quadraticCurveTo(ex, -29, ex + 4, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Steel helmet band
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.ellipse(3, -17, 13, 5, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  angryBrowsEyes(ctx, 1, 10, -11, 3.1, '#facc15');
  drawCrown(ctx, 3, -24, 0.72);
  ctx.restore();
}

/** Début commun : place, et clignotement quand le boss vient d'être touché. */
function bossStart(ctx: CanvasRenderingContext2D, x: number, y: number, invuln: number, time: number) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha *= 0.55;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
}

function polygon(ctx: CanvasRenderingContext2D, points: Array<[number, number]>) {
  ctx.beginPath();
  points.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}
