// Rod, line and bobber: the taut geometry that makes a fight readable at a glance.

// Rod grip sits in the angler's hands; the tip rests at SCENE.rodRestTip and bends toward
// the water as line tension climbs.
function rodTip(pose, tension = 0, chargePower = 0) {
  const grip = rodGrip();
  let tipX = SCENE.rodRestTip.x;
  let tipY = SCENE.rodRestTip.y;
  if (pose === 'charge') {
    tipY += chargePower * 26;
    tipX -= chargePower * 18;
  } else if (pose === 'fight') {
    tipX += 10 + tension * 12;
    tipY = SCENE.rodRestTip.y + tension * 36;
  } else if (pose === 'celebrate') {
    tipY -= 30;
    tipX += 6;
  }
  return { grip, tipX, tipY };
}

function rodGrip() {
  return { x: SCENE.anglerX + 27, y: SCENE.deckY - 48 };
}

function drawRod(ctx, pose, tension = 0, chargePower = 0) {
  const { grip, tipX, tipY } = rodTip(pose, tension, chargePower);
  const bend = pose === 'fight' ? tension : chargePower * 0.4;
  const cx = (grip.x + tipX) / 2 + 10;
  const cy = (grip.y + tipY) / 2 + 20 + bend * 58;
  ctx.save();
  ctx.strokeStyle = '#6E4522';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 14, grip.y + 8);
  ctx.lineTo(grip.x, grip.y);
  ctx.stroke();
  const grad = ctx.createLinearGradient(grip.x, grip.y, tipX, tipY);
  grad.addColorStop(0, '#8A5A2E');
  grad.addColorStop(1, '#3E5C76');
  ctx.strokeStyle = grad;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo(cx, cy, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,224,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(grip.x, grip.y - 1.5);
  ctx.quadraticCurveTo(cx, cy - 1.5, tipX, tipY - 1);
  ctx.stroke();
  ctx.restore();
  return { tipX, tipY };
}

// The line from rod tip to bobber; sag shrinks as tension climbs.
function drawLine(ctx, tipX, tipY, lureX, lureY, tension) {
  const sag = (1 - Math.min(1, tension)) * 30;
  ctx.save();
  // Dark under-stroke so the pale line stays traceable over bright water.
  ctx.strokeStyle = 'rgba(15,45,65,0.45)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.quadraticCurveTo((tipX + lureX) / 2, (tipY + lureY) / 2 + sag, lureX, lureY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(250,252,255,0.92)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.quadraticCurveTo((tipX + lureX) / 2, (tipY + lureY) / 2 + sag, lureX, lureY);
  ctx.stroke();
  ctx.restore();
}

// The bobber: red-and-white float, sits lower while a fish holds on.
function drawBobber(ctx, x, y, dip, wobble = 0) {
  const yy = y + dip;
  ctx.save();
  ctx.translate(x, yy);
  ctx.rotate(wobble);
  ctx.fillStyle = '#E94F3D';
  ctx.beginPath();
  ctx.arc(0, -4, 7, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#FFF6E0';
  ctx.beginPath();
  ctx.arc(0, -4, 7, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(43,58,68,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -4, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#2B3A44';
  ctx.fillRect(-1, -16, 2, 8);
  // Soft shadow just under the surface so the bobber reads as floating.
  ctx.fillStyle = 'rgba(10,50,70,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 10, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Underwater: the hooked fish shadow cruising under the bobber while fighting.
function drawFightFish(ctx, fish, lureX, time) {
  const depth = 80 + (1 - fish.stamina) * 14;
  const fx = lureX + fish.jitterX;
  const fy = SCENE.horizonY + depth + fish.jitterY;
  const size = 44 + Math.min(1, fish.weight / 8) * 76;
  // Leader from the dipped bobber down to the fish so the hookup reads at a glance.
  ctx.save();
  ctx.strokeStyle = 'rgba(250,252,255,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lureX, SCENE.horizonY + 14);
  ctx.quadraticCurveTo((lureX + fx) / 2 + 4, (SCENE.horizonY + fy) / 2 + 4, fx - size * 0.42, fy - 2);
  ctx.stroke();
  // Splash rings straining around the bobber.
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(lureX, SCENE.horizonY + 12, 15 + fish.tension * 8, 4.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.ellipse(lureX, SCENE.horizonY + 14, 26 + fish.tension * 12, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.85 + fish.stamina * 0.15;
  drawFish(ctx, fish.species, fx, fy, size, { tailPhase: time * (fish.surging ? 16 : 7), dim: false, flip: true });
  ctx.restore();
  // Bubbles trailing a surging fish.
  if (fish.surging) {
    ctx.fillStyle = 'rgba(235,250,255,0.5)';
    for (let i = 0; i < 3; i += 1) {
      const bx = fx - 20 - i * 12 + Math.sin(time * 9 + i) * 3;
      ctx.beginPath();
      ctx.arc(bx, fy - 6 - i * 4, 3 - i * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
