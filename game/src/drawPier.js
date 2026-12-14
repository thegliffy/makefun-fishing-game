// The pier, the angler, and the moored rowboat — the wooden half of the scene.

function drawPier(ctx) {
  const deckY = SCENE.deckY;
  // Pilings down into the water.
  ctx.fillStyle = PALETTE.woodShade;
  for (const px of [70, 150, 232]) {
    ctx.fillRect(px - 7, deckY + 8, 14, 120);
  }
  // Deck planks.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, deckY, SCENE.pierEdgeX, 16);
  ctx.fillStyle = PALETTE.woodDark;
  for (let x = 14; x < SCENE.pierEdgeX; x += 34) {
    ctx.fillRect(x, deckY, 3, 16);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0, deckY, SCENE.pierEdgeX, 3);
  // Railing at the land end.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, deckY);
  ctx.lineTo(8, deckY - 46);
  ctx.lineTo(74, deckY - 46);
  ctx.stroke();
  // A bucket of bait beside the railing.
  ctx.fillStyle = '#8FA6B8';
  ctx.fillRect(88, deckY - 22, 26, 22);
  ctx.fillStyle = '#6E8296';
  ctx.fillRect(88, deckY - 22, 26, 5);
  ctx.strokeStyle = '#4E5F70';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(101, deckY - 22, 12, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  // End post with a coil of rope.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(SCENE.pierEdgeX - 16, deckY - 34, 10, 34);
  ctx.strokeStyle = '#D9B98A';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(SCENE.pierEdgeX - 11, deckY - 26 + i * 6, 9, 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBoat(ctx, time) {
  const bx = 96;
  const by = SCENE.horizonY + 46 + Math.sin(time * 1.2) * 2;
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(Math.sin(time * 0.9) * 0.02);
  ctx.fillStyle = '#8A5A2E';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.quadraticCurveTo(-58, -16, -40, -18);
  ctx.lineTo(44, -18);
  ctx.quadraticCurveTo(62, -16, 54, 0);
  ctx.quadraticCurveTo(0, 14, -52, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#B5804A';
  ctx.beginPath();
  ctx.moveTo(-44, -14);
  ctx.lineTo(40, -14);
  ctx.quadraticCurveTo(48, -8, 42, -6);
  ctx.lineTo(-40, -6);
  ctx.quadraticCurveTo(-48, -8, -44, -14);
  ctx.closePath();
  ctx.fill();
  // Oar resting inside.
  ctx.strokeStyle = '#6E4522';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-30, -12);
  ctx.lineTo(34, -4);
  ctx.stroke();
  ctx.restore();
}

// The angler: drawn in place, poses change with the game phase.
// pose: 'idle' | 'charge' | 'fight' | 'celebrate'
function drawAngler(ctx, pose, time, power = 0) {
  const x = SCENE.anglerX;
  const y = SCENE.deckY;
  const lean = pose === 'fight' ? Math.sin(time * 9) * 2 : 0;
  const crouch = pose === 'charge' ? 4 + power * 4 : 0;
  const armUp = pose === 'charge' ? -power : pose === 'celebrate' ? -1 : 0;

  ctx.save();
  ctx.translate(x + lean, y + crouch);

  // Legs (jeans).
  ctx.fillStyle = '#3E5C76';
  ctx.fillRect(-10, -34, 9, 34);
  ctx.fillRect(3, -34, 9, 34);
  ctx.fillStyle = '#2B3A44';
  ctx.fillRect(-12, -4, 12, 5);
  ctx.fillRect(2, -4, 12, 5);

  // Torso: bright orange life vest over a cream shirt.
  ctx.fillStyle = '#F2E8D5';
  roundBody(ctx, -14, -66, 28, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#FF6B4A';
  roundBody(ctx, -13, -62, 26, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#FFD9A0';
  ctx.fillRect(-2, -62, 4, 26);

  // Back arm holds the rod lower grip.
  ctx.strokeStyle = '#F2E8D5';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -58);
  ctx.lineTo(-16, -44 + armUp * 6);
  ctx.stroke();

  // Head with a straw hat.
  ctx.fillStyle = '#F2C48D';
  ctx.beginPath();
  ctx.arc(2, -76, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#D9A24A';
  ctx.beginPath();
  ctx.ellipse(2, -84, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  roundBody(ctx, -7, -94, 18, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#8A5A2E';
  ctx.fillRect(-7, -86, 18, 3);
  // Eye toward the water.
  ctx.fillStyle = '#2B3A44';
  ctx.beginPath();
  ctx.arc(7, -76, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Front arm to the rod grip.
  ctx.strokeStyle = '#F2E8D5';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(8, -56);
  ctx.lineTo(26, -48 + armUp * 10);
  ctx.stroke();
  ctx.fillStyle = '#F2C48D';
  ctx.beginPath();
  ctx.arc(27, -48 + armUp * 10, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function roundBody(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
