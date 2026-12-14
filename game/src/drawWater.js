// The lake: depth bands, drifting wave glints, sun glitter, reeds, lily pads and zone buoys.

function drawWater(ctx, time) {
  const y0 = SCENE.horizonY;
  const grad = ctx.createLinearGradient(0, y0, 0, VIEW.height);
  grad.addColorStop(0, PALETTE.waterTop);
  grad.addColorStop(0.35, PALETTE.waterMid);
  grad.addColorStop(0.8, PALETTE.waterDeep);
  grad.addColorStop(1, PALETTE.waterFloor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, y0, VIEW.width, VIEW.height - y0);

  // Horizon shine: a soft light band that melts the far shore into the lake.
  const shine = ctx.createLinearGradient(0, y0, 0, y0 + 34);
  shine.addColorStop(0, 'rgba(232,248,252,0.6)');
  shine.addColorStop(1, 'rgba(232,248,252,0)');
  ctx.fillStyle = shine;
  ctx.fillRect(0, y0, VIEW.width, 34);
  ctx.fillStyle = 'rgba(245,252,255,0.45)';
  ctx.fillRect(0, y0, VIEW.width, 2);

  // Faint far-shore reflection smearing down from the horizon.
  const refl = ctx.createLinearGradient(0, y0, 0, y0 + 18);
  refl.addColorStop(0, 'rgba(56,108,72,0.3)');
  refl.addColorStop(1, 'rgba(56,108,72,0)');
  ctx.fillStyle = refl;
  ctx.fillRect(0, y0 + 2, VIEW.width, 18);

  // Sun glitter column under the sun.
  ctx.save();
  ctx.fillStyle = PALETTE.glitter;
  for (let i = 0; i < 26; i += 1) {
    const gy = y0 + 14 + i * 15;
    const sway = Math.sin(time * 1.6 + i * 0.9) * (6 + i * 1.6);
    const gw = 34 - i * 0.9;
    if (gw <= 0) break;
    ctx.globalAlpha = 0.5 - i * 0.016;
    ctx.fillRect(935 + sway, gy, gw, 3);
  }
  ctx.restore();

  // Cheap reflections: dark smears wobbling under the pilings and angler, plus a faint
  // warm column beneath the sun (x=880). Reuses the existing wave phase; no new assets.
  ctx.save();
  ctx.fillStyle = '#0E3550';
  const smears = [[70, 442], [150, 442], [186, 336], [232, 442]];
  for (let i = 0; i < smears.length; i += 1) {
    for (let s = 0; s < 3; s += 1) {
      ctx.globalAlpha = 0.16 - s * 0.02;
      ctx.fillRect(smears[i][0] - 1.5 + Math.sin(time * 1.6 + i * 1.7 + s * 0.9) * 2.5, smears[i][1] + s * 26, 3, 18);
    }
  }
  const warm = ctx.createLinearGradient(0, y0, 0, y0 + 160);
  warm.addColorStop(0, 'rgba(255,199,92,0.34)');
  warm.addColorStop(0.5, 'rgba(255,199,92,0.18)');
  warm.addColorStop(1, 'rgba(255,199,92,0)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = warm;
  ctx.fillRect(866, y0, 28, 160);
  ctx.restore();

  // Wave dashes drifting at two speeds; bolder toward the viewer.
  ctx.save();
  ctx.strokeStyle = PALETTE.waveHi;
  for (let row = 0; row < 9; row += 1) {
    const wy = y0 + 26 + row * 42;
    const speed = 8 + row * 2.2;
    const phase = (time * speed) % 160;
    ctx.lineWidth = 2 + row * 0.3;
    ctx.globalAlpha = 0.2 + (row % 3) * 0.06;
    for (let x = -160 + phase; x < VIEW.width + 40; x += 160) {
      const wob = Math.sin(time * 2 + x * 0.02 + row) * 2;
      ctx.beginPath();
      ctx.moveTo(x, wy + wob);
      ctx.quadraticCurveTo(x + 22, wy - 4 + wob, x + 44, wy + wob);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Reeds and lily pads near the shore, buoys marking the fishing zones.
function drawShoreProps(ctx, time) {
  // Reed cluster left of the pier line.
  for (let i = 0; i < 9; i += 1) {
    const rx = 292 + i * 15 + (i % 3) * 6;
    const sway = Math.sin(time * 1.1 + i) * 3;
    const h = 44 + (i * 53) % 26;
    ctx.strokeStyle = i % 2 ? PALETTE.reed : PALETTE.reedDark;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(rx, SCENE.horizonY + 8);
    ctx.quadraticCurveTo(rx + sway * 0.5, SCENE.horizonY - h * 0.6, rx + sway, SCENE.horizonY - h);
    ctx.stroke();
    ctx.fillStyle = '#7A5A2E';
    ctx.beginPath();
    ctx.ellipse(rx + sway, SCENE.horizonY - h - 6, 3, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lily pads dotting the shallows.
  const pads = [[520, 342, 16], [600, 366, 13], [688, 348, 15], [560, 392, 12], [720, 396, 14]];
  for (let i = 0; i < pads.length; i += 1) {
    const [px, py, pr] = pads[i];
    const bob = Math.sin(time * 1.4 + i * 2.1) * 1.5;
    ctx.fillStyle = '#4C8A3D';
    ctx.beginPath();
    ctx.ellipse(px, py + bob, pr, pr * 0.42, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(190,230,160,0.5)';
    ctx.beginPath();
    ctx.ellipse(px - 2, py + bob - 1, pr * 0.5, pr * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Two buoys with little flags, and the zone name they stand for. Labels are optional:
// modals paint over the water, so callers hide them while a panel is open.
function drawBuoys(ctx, time, showLabels = true) {
  const marks = [
    { x: SCENE.buoyShallowX, label: ZONE_NAMES[1] },
    { x: SCENE.buoyDeepX, label: ZONE_NAMES[2] },
  ];
  for (let i = 0; i < marks.length; i += 1) {
    const m = marks[i];
    const bob = Math.sin(time * 1.8 + i * 2.4) * 2.5;
    ctx.fillStyle = i === 0 ? '#F4A259' : '#E94F3D';
    ctx.beginPath();
    ctx.arc(m.x, SCENE.horizonY + 6 + bob, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF6E0';
    ctx.beginPath();
    ctx.arc(m.x, SCENE.horizonY + 3 + bob, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6B4A2B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(m.x, SCENE.horizonY - 2 + bob);
    ctx.lineTo(m.x, SCENE.horizonY - 14 + bob);
    ctx.stroke();
    ctx.fillStyle = i === 0 ? '#F4A259' : '#E94F3D';
    ctx.beginPath();
    ctx.moveTo(m.x, SCENE.horizonY - 14 + bob);
    ctx.lineTo(m.x + 12, SCENE.horizonY - 11 + bob);
    ctx.lineTo(m.x, SCENE.horizonY - 8 + bob);
    ctx.closePath();
    ctx.fill();
    if (showLabels !== false) {
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.font = "bold 11px 'Trebuchet MS','Segoe UI',system-ui,sans-serif";
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(20,40,55,0.65)';
      ctx.strokeText(m.label, m.x, SCENE.horizonY + 28 + bob);
      ctx.fillStyle = '#FFF6E0';
      ctx.fillText(m.label, m.x, SCENE.horizonY + 28 + bob);
      ctx.restore();
    }
  }
}

// The zone name under the pointer during a cast charge.
function drawZoneHint(ctx, x, zoneName) {
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.font = "bold 15px 'Trebuchet MS','Segoe UI',system-ui,sans-serif";
  ctx.textAlign = 'center';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(20,40,55,0.8)';
  ctx.strokeText(zoneName, x, SCENE.horizonY - 30);
  ctx.fillStyle = '#FFF6E0';
  ctx.fillText(zoneName, x, SCENE.horizonY - 30);
  ctx.restore();
}
