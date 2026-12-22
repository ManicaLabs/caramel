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

export function drawKingCrabBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  state: 'wait' | 'telegraph' | 'snap',
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;
  if (state === 'telegraph') {
    ctx.translate(Math.sin(time * 42) * 4, 0);
  }

  // Jointed legs
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let l = 0; l < 3; l++) {
      ctx.beginPath();
      ctx.moveTo(side * 22, -4 + l * 6);
      ctx.quadraticCurveTo(side * 38, -10 + l * 7, side * 43, 7 + l * 6);
      ctx.stroke();
    }
  }

  // Sculpted pincer claws
  const clawLift = state === 'snap' ? -18 : state === 'telegraph' ? -12 : Math.sin(time * 4) * 3;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 34, -18 + clawLift);
    ctx.scale(side, 1);
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0.45, Math.PI * 1.72);
    ctx.quadraticCurveTo(-3, 2, -2, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Giant scalloped gradient shell
  const shellGrad = ctx.createRadialGradient(-8, -12, 4, 0, -6, 34);
  shellGrad.addColorStop(0, state === 'snap' ? '#f87171' : '#fb923c');
  shellGrad.addColorStop(1, state === 'snap' ? '#991b1b' : '#c2410c');
  ctx.fillStyle = shellGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-34, -4);
  ctx.bezierCurveTo(-32, -28, 32, -28, 34, -4);
  ctx.bezierCurveTo(28, 16, -28, 16, -34, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shell shine highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-10, -15, 11, 5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  angryBrowsEyes(ctx, -10, 10, -14, 4.2, '#fde047');
  drawCrown(ctx, 0, -29, 0.95);
  ctx.restore();
}

export function drawGiantSquidBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

  // Waving bioluminescent tentacles with suction cups
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const wave = Math.sin(time * 5 + i) * 7;
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(i * 9, 10);
    ctx.quadraticCurveTo(i * 12 + wave, 26, i * 11 - wave * 0.5, 42);
    ctx.stroke();

    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.arc(i * 11 + wave * 0.45, 26, 2.2, 0, Math.PI * 2);
    ctx.arc(i * 11 - wave * 0.25, 36, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Side arrow mantle fins
  ctx.fillStyle = '#7e22ce';
  ctx.strokeStyle = '#f5d0fe';
  ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 14, -22);
    ctx.quadraticCurveTo(side * 30, -34, side * 18, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Mantle gradient
  const squidGrad = ctx.createLinearGradient(0, -48, 0, 18);
  squidGrad.addColorStop(0, '#c084fc');
  squidGrad.addColorStop(1, '#6b21a8');
  ctx.fillStyle = squidGrad;
  ctx.beginPath();
  ctx.moveTo(-22, -6);
  ctx.quadraticCurveTo(0, -52, 22, -6);
  ctx.quadraticCurveTo(18, 16, 0, 16);
  ctx.quadraticCurveTo(-18, 16, -22, -6);
  ctx.fill();
  ctx.stroke();

  // Bioluminescent spots
  ctx.fillStyle = '#67e8f9';
  for (const [dx, dy] of [
    [-8, -18],
    [7, -22],
    [0, -30],
  ]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  angryBrowsEyes(ctx, -9, 9, -2, 4.5, '#38bdf8');
  drawCrown(ctx, 0, -38, 0.85);
  ctx.restore();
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

export function drawKingBisonBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 52, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.sin(time * 8) * 3;
  ctx.translate(0, bob);

  // Muscular prairie bison body with warm fur gradient
  const bodyGrad = ctx.createLinearGradient(0, -68, 0, 0);
  bodyGrad.addColorStop(0, '#78350f');
  bodyGrad.addColorStop(1, '#451a03');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(12, -32, 48, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Shaggy hump & chest mane
  ctx.fillStyle = '#5c260a';
  ctx.beginPath();
  ctx.ellipse(-18, -36, 31, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ivory horns
  ctx.fillStyle = '#fef3c7';
  for (const sy of [-56, -42]) {
    ctx.beginPath();
    ctx.moveTo(-36, sy);
    ctx.quadraticCurveTo(-58, sy - 16, -44, sy - 25);
    ctx.quadraticCurveTo(-40, sy - 10, -28, -2);
    ctx.fill();
    ctx.stroke();
  }

  // Face, shaggy beard & golden nose ring
  ctx.fillStyle = '#57280b';
  ctx.beginPath();
  ctx.ellipse(-34, -32, 20, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(-48, -22, 6, 0, Math.PI * 2);
  ctx.stroke();

  angryBrowsEyes(ctx, -44, -30, -38, 4.2, '#f97316');

  // Hooves
  ctx.fillStyle = '#1c1917';
  for (const lx of [-24, -4, 24, 42]) {
    ctx.beginPath();
    ctx.roundRect(lx - 5, -6, 10, 12, 4);
    ctx.fill();
  }

  drawCrown(ctx, -28, -68, 1.0);
  ctx.restore();
}

export function drawMegaOctopusBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

  // 5 waving purple tentacles with glowing suction cups
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const wave = Math.sin(time * 4.5 + i * 1.1) * 10;
    ctx.strokeStyle = '#7e22ce';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(-12, i * 10);
    ctx.quadraticCurveTo(-42, i * 16 + wave, -62, i * 18 - wave * 0.5);
    ctx.stroke();

    ctx.fillStyle = '#e9d5ff';
    ctx.beginPath();
    ctx.arc(-34, i * 14 + wave * 0.4, 2.5, 0, Math.PI * 2);
    ctx.arc(-48, i * 16 + wave * 0.3, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bulbous octopus head with sheen
  const octoGrad = ctx.createRadialGradient(-4, -22, 6, 6, -8, 42);
  octoGrad.addColorStop(0, '#c084fc');
  octoGrad.addColorStop(1, '#7e22ce');
  ctx.fillStyle = octoGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(6, -8, 34, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.ellipse(-6, -24, 10, 14, -0.3, 0, Math.PI * 2);
  ctx.fill();

  angryBrowsEyes(ctx, -10, 10, -2, 5, '#fde047');
  drawCrown(ctx, 6, -48, 0.95);
  ctx.restore();
}

export function drawWalrusBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

  // Plump flippers
  ctx.fillStyle = '#57534e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 38, 12, 14, 7, side * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Plump walrus body with polar shading
  const walGrad = ctx.createLinearGradient(0, -26, 0, 26);
  walGrad.addColorStop(0, '#a8a29e');
  walGrad.addColorStop(1, '#57534e');
  ctx.fillStyle = walGrad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#a8a29e';
  ctx.beginPath();
  ctx.ellipse(0, -10, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ivory tusks
  ctx.fillStyle = '#fefce8';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 10, -2);
    ctx.quadraticCurveTo(side * 13, 18, side * 8, 22);
    ctx.quadraticCurveTo(side * 5, 14, side * 5, -2);
    ctx.fill();
    ctx.stroke();
  }

  // Muzzle cushions & thick walrus bristles
  ctx.fillStyle = '#d6d3d1';
  ctx.beginPath();
  ctx.ellipse(-9, -4, 10, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(9, -4, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#fefce8';
  ctx.lineWidth = 1.6;
  for (const side of [-1, 1]) {
    for (const wy of [-6, -3, 0]) {
      ctx.beginPath();
      ctx.moveTo(side * 13, wy);
      ctx.lineTo(side * 25, wy + 2);
      ctx.stroke();
    }
  }

  angryBrowsEyes(ctx, -10, 10, -16, 4.2, '#38bdf8');
  drawCrown(ctx, 0, -34, 0.95);
  ctx.restore();
}

export function drawMagmaKingBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

  // Bat-like fiery wings with glowing vein ribs
  const flap = Math.sin(time * 6) * 10;
  for (const side of [-1, 1]) {
    const wingGrad = ctx.createLinearGradient(0, -20, side * 78, 10);
    wingGrad.addColorStop(0, '#9a3412');
    wingGrad.addColorStop(1, '#dc2626');
    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(side * 22, -8);
    ctx.quadraticCurveTo(side * 65, -42 + flap, side * 78, -6 + flap);
    ctx.quadraticCurveTo(side * 52, 16, side * 24, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Magma body gradient
  const magGrad = ctx.createRadialGradient(0, -4, 6, 0, 0, 42);
  magGrad.addColorStop(0, '#fb923c');
  magGrad.addColorStop(1, '#9a3412');
  ctx.fillStyle = magGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 38, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Lava belly glow
  const glowGrad = ctx.createRadialGradient(0, 6, 3, 0, 6, 22);
  glowGrad.addColorStop(0, '#fef9c3');
  glowGrad.addColorStop(1, '#facc15');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.ellipse(0, 6, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Curved obsidian horns
  ctx.fillStyle = '#1c1917';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 16, -24);
    ctx.quadraticCurveTo(side * 34, -46, side * 24, -52);
    ctx.quadraticCurveTo(side * 18, -36, side * 8, -26);
    ctx.fill();
  }

  angryBrowsEyes(ctx, -12, 12, -10, 5, '#fef08a');
  drawCrown(ctx, 0, -34, 1.0);
  ctx.restore();
}

export function drawStormKingBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

  // Fluffy dark storm cloud puffs with dramatic gradient
  const cloudGrad = ctx.createLinearGradient(0, -44, 0, 42);
  cloudGrad.addColorStop(0, '#475569');
  cloudGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = cloudGrad;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-26, 6, 24, 0, Math.PI * 2);
  ctx.arc(0, -14, 30, 0, Math.PI * 2);
  ctx.arc(28, 6, 24, 0, Math.PI * 2);
  ctx.arc(0, 14, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rosy lightning cheeks
  ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
  ctx.beginPath();
  ctx.arc(-20, 6, 6, 0, Math.PI * 2);
  ctx.arc(20, 6, 6, 0, Math.PI * 2);
  ctx.fill();

  // Sparking lightning below
  if (Math.sin(time * 12) > 0) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-6, 36);
    ctx.lineTo(-14, 52);
    ctx.lineTo(-2, 52);
    ctx.lineTo(-10, 68);
    ctx.stroke();
  }

  angryBrowsEyes(ctx, -12, 12, -4, 4.8, '#fde047');
  drawCrown(ctx, 0, -46, 0.95);
  ctx.restore();
}

export function drawRoyalEagleBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  invuln: number,
  time: number,
) {
  ctx.save();
  ctx.translate(x, y);
  if (invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.55;
  ctx.scale(vx >= 0 ? 1 : -1, 1);

  const flap = Math.sin(time * 8) * 12;
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(side * 40, -34 + flap, side * 56, -8 + flap);
    ctx.quadraticCurveTo(side * 34, 12, 0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Body & tail fan
  ctx.fillStyle = '#5c260a';
  ctx.beginPath();
  ctx.moveTo(-18, 4);
  ctx.lineTo(-34, -4);
  ctx.quadraticCurveTo(-30, 6, -34, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const bodyGrad = ctx.createLinearGradient(0, -14, 0, 20);
  bodyGrad.addColorStop(0, '#92400e');
  bodyGrad.addColorStop(1, '#5c260a');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White royal head with scalloped collar
  ctx.fillStyle = '#fefce8';
  ctx.beginPath();
  ctx.ellipse(14, -12, 15, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hooked golden beak
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(26, -14);
  ctx.quadraticCurveTo(38, -11, 32, -3);
  ctx.quadraticCurveTo(25, -5, 25, -10);
  ctx.fill();
  ctx.stroke();

  angryBrowsEyes(ctx, 11, 21, -14, 3.6, '#f97316');
  drawCrown(ctx, 12, -27, 0.78);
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

export function drawIceQueenBoss(ctx: CanvasRenderingContext2D, x: number, y: number, invuln: number, time: number) {
  bossStart(ctx, x, y + Math.sin(time * 3) * 3, invuln, time);
  // ailes de cristal
  ctx.fillStyle = '#7dd3fc';
  const flap = Math.sin(time * 5) * 6;
  for (const side of [-1, 1]) {
    polygon(ctx, [[side * 20, -4], [side * 58, -40 + flap], [side * 74, -8 + flap], [side * 50, 4], [side * 60, 24 + flap], [side * 24, 14]]);
  }
  // robe
  const dress = ctx.createLinearGradient(0, -10, 0, 40);
  dress.addColorStop(0, '#e0f2fe');
  dress.addColorStop(1, '#0284c7');
  ctx.fillStyle = dress;
  polygon(ctx, [[-14, -6], [14, -6], [34, 34], [18, 28], [0, 40], [-18, 28], [-34, 34]]);
  // visage et couronne de glaçons
  ctx.fillStyle = '#f0f9ff';
  ctx.beginPath();
  ctx.arc(0, -18, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  polygon(ctx, [[-20, -30], [-22, -50], [-10, -40], [0, -60], [10, -40], [22, -50], [20, -30]]);
  angryBrowsEyes(ctx, -8, 8, -18, 4, '#0ea5e9');
  ctx.restore();
}

export function drawStoneGolemBoss(ctx: CanvasRenderingContext2D, x: number, y: number, invuln: number, time: number) {
  bossStart(ctx, x, y, invuln, time);
  // poings
  ctx.fillStyle = '#78716c';
  for (const side of [-1, 1]) {
    const lift = Math.sin(time * 4 + side) * 5;
    polygon(ctx, [[side * 40, -8 + lift], [side * 62, -14 + lift], [side * 72, 6 + lift], [side * 64, 26 + lift], [side * 44, 22 + lift]]);
  }
  // corps en blocs
  const rock = ctx.createLinearGradient(0, -44, 0, 36);
  rock.addColorStop(0, '#d6d3d1');
  rock.addColorStop(1, '#57534e');
  ctx.fillStyle = rock;
  polygon(ctx, [[-30, -42], [28, -44], [44, -16], [40, 24], [14, 36], [-24, 34], [-44, 14], [-42, -20]]);
  // mousse et fissures qui brillent
  ctx.fillStyle = '#65a30d';
  polygon(ctx, [[-30, -42], [28, -44], [36, -30], [12, -34], [-6, -28], [-20, -35], [-36, -29]]);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, 32);
  ctx.lineTo(-4, 18);
  ctx.lineTo(6, 26);
  ctx.lineTo(18, 12);
  ctx.stroke();
  ctx.strokeStyle = INK;
  angryBrowsEyes(ctx, -14, 14, -10, 5.5, '#fbbf24');
  ctx.restore();
}

export function drawShadowDragonBoss(ctx: CanvasRenderingContext2D, x: number, y: number, invuln: number, time: number) {
  bossStart(ctx, x, y, invuln, time);
  // grandes ailes découpées
  ctx.fillStyle = '#4c1d95';
  const flap = Math.sin(time * 6) * 9;
  for (const side of [-1, 1]) {
    polygon(ctx, [[side * 16, -12], [side * 48, -46 + flap], [side * 82, -20 + flap], [side * 66, -4 + flap], [side * 60, 18 + flap], [side * 42, 6], [side * 18, 16]]);
  }
  // corps et tête
  const body = ctx.createLinearGradient(0, -40, 0, 40);
  body.addColorStop(0, '#7c3aed');
  body.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = body;
  polygon(ctx, [[-20, -14], [20, -14], [22, 14], [8, 30], [0, 46], [-8, 30], [-22, 14]]);
  ctx.beginPath();
  ctx.ellipse(0, -20, 26, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e9d5ff';
  for (const side of [-1, 1]) polygon(ctx, [[side * 10, -37], [side * 28, -58], [side * 22, -30]]);
  angryBrowsEyes(ctx, -10, 10, -22, 5, '#f0abfc');
  ctx.restore();
}
