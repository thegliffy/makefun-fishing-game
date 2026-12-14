// Fish portraits: every species drawn procedurally from its shape and colors,
// used underwater, on the catch card, and as icons in the log.
function drawFish(ctx, species, x, y, size, { tailPhase = 0, flip = false, dim = false, angle = 0 } = {}) {
  const body = dim ? shade(species.body, 0.72) : species.body;
  const belly = dim ? shade(species.belly, 0.72) : species.belly;
  const fin = dim ? shade(species.fin, 0.7) : species.fin;
  const L = size;                     // total length
  const H = shapeHeight(species.shape) * L;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);

  // Tail: a fan that wags. The pivot sits inside the body's rear (which starts at
  // -L*0.30..0.34) and the fan carries a base, so it reads attached at any wag angle.
  const wag = Math.sin(tailPhase) * 0.35;
  ctx.save();
  ctx.translate(-L * 0.36, 0);
  ctx.rotate(wag);
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(0, -H * 0.12);
  ctx.lineTo(-L * 0.2, -H * 0.42);
  ctx.quadraticCurveTo(-L * 0.12, 0, -L * 0.2, H * 0.42);
  ctx.lineTo(0, H * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Body.
  ctx.fillStyle = body;
  ctx.beginPath();
  if (species.shape === 'pike') {
    ctx.moveTo(L * 0.5, 0);
    ctx.quadraticCurveTo(L * 0.2, -H * 0.5, -L * 0.32, -H * 0.28);
    ctx.quadraticCurveTo(-L * 0.46, 0, -L * 0.32, H * 0.28);
    ctx.quadraticCurveTo(L * 0.2, H * 0.5, L * 0.5, 0);
  } else if (species.shape === 'catfish') {
    ctx.moveTo(L * 0.48, H * 0.06);
    ctx.quadraticCurveTo(L * 0.2, -H * 0.52, -L * 0.3, -H * 0.3);
    ctx.quadraticCurveTo(-L * 0.46, 0, -L * 0.3, H * 0.34);
    ctx.quadraticCurveTo(L * 0.1, H * 0.55, L * 0.48, H * 0.06);
  } else {
    const slim = species.shape === 'slim' ? 0.5 : 0.62;
    ctx.moveTo(L * 0.46, 0);
    ctx.quadraticCurveTo(L * 0.16, -H * slim, -L * 0.34, -H * 0.18);
    ctx.quadraticCurveTo(-L * 0.46, 0, -L * 0.34, H * 0.18);
    ctx.quadraticCurveTo(L * 0.16, H * slim, L * 0.46, 0);
  }
  ctx.closePath();
  ctx.fill();

  // Belly highlight.
  ctx.fillStyle = belly;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(L * 0.06, H * 0.16, L * 0.3, H * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Dorsal fin.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.12, -H * 0.34);
  ctx.quadraticCurveTo(L * 0.02, -H * 0.72, L * 0.16, -H * 0.3);
  ctx.closePath();
  ctx.fill();
  // Side fin.
  ctx.beginPath();
  ctx.ellipse(L * 0.05, H * 0.08, L * 0.09, H * 0.12, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Species marks.
  if (species.id === 'pikeperch' || species.id === 'reedperch') {
    ctx.strokeStyle = fin;
    ctx.lineWidth = Math.max(1.5, L * 0.02);
    for (let i = 0; i < 4; i += 1) {
      const bx = -L * 0.18 + i * L * 0.14;
      ctx.beginPath();
      ctx.moveTo(bx, -H * 0.26);
      ctx.lineTo(bx + L * 0.04, H * 0.2);
      ctx.stroke();
    }
  }
  if (species.id === 'ghostkoi') {
    ctx.fillStyle = '#E94F3D';
    ctx.beginPath();
    ctx.ellipse(-L * 0.05, -H * 0.1, L * 0.07, H * 0.14, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (species.shape === 'catfish') {
    ctx.strokeStyle = fin;
    ctx.lineWidth = Math.max(1.5, L * 0.016);
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(L * 0.4, H * 0.1);
      ctx.quadraticCurveTo(L * 0.5, H * (0.2 + i * 0.1), L * 0.58, H * (0.14 + i * 0.16));
      ctx.stroke();
    }
  }

  // Eye.
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(L * 0.3, -H * 0.08, Math.max(2, L * 0.045), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1A2228';
  ctx.beginPath();
  ctx.arc(L * 0.31, -H * 0.08, Math.max(1, L * 0.024), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function shapeHeight(shape) {
  if (shape === 'round') return 0.72;
  if (shape === 'catfish') return 0.6;
  if (shape === 'koi') return 0.66;
  if (shape === 'pike') return 0.44;
  return 0.4; // slim
}

function shade(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * factor));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * factor));
  const b = Math.min(255, Math.round((n & 255) * factor));
  return `rgb(${r},${g},${b})`;
}
