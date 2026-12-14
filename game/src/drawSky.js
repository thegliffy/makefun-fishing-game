// Sky, sun, clouds, hills and the weather mood wash. Also the rain when it rains.

// Clouds drift on deterministic paths seeded from their index.
const CLOUDS = [
  { x: 180, y: 92, s: 1.15, v: 7 }, { x: 520, y: 58, s: 0.8, v: 5 }, { x: 860, y: 110, s: 1.35, v: 9 },
  { x: 1120, y: 64, s: 0.9, v: 6 }, { x: 340, y: 150, s: 0.65, v: 4 }, { x: 980, y: 168, s: 0.7, v: 5.5 },
];

function drawSky(ctx, time, weather, backdrop) {
  const grad = ctx.createLinearGradient(0, 0, 0, SCENE.horizonY);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, SCENE.horizonY);

  if (backdrop) {
    // Painted panorama; align its own horizon (~47% down) with the scene horizon.
    const bh = VIEW.width * (backdrop.height / backdrop.width);
    ctx.drawImage(backdrop, 0, SCENE.horizonY - bh * 0.47, VIEW.width, bh);
  } else {
    drawProceduralFarShore(ctx);
  }

  // Sun with a soft halo, top right (on top of the backdrop's sky).
  const sunX = 880;
  const sunY = 104;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 88);
  halo.addColorStop(0, 'rgba(255,240,170,0.9)');
  halo.addColorStop(0.4, PALETTE.sunGlow);
  halo.addColorStop(1, 'rgba(255,224,102,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 100, sunY - 100, 200, 200);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();

  drawClouds(ctx, time, weather.cloudCover);
}

function drawProceduralFarShore(ctx) {
  const y = SCENE.horizonY;
  ctx.fillStyle = PALETTE.farHill;
  hill(ctx, 0, y - 46, 640, 90);
  hill(ctx, 420, y - 60, 700, 110);
  hill(ctx, 900, y - 40, 560, 80);
  ctx.fillStyle = PALETTE.hill;
  hill(ctx, -60, y - 22, 520, 54);
  hill(ctx, 380, y - 26, 620, 58);
  hill(ctx, 860, y - 20, 640, 50);
  // A tree line of little conifers along the shore.
  ctx.fillStyle = PALETTE.treeLine;
  for (let x = 300; x < VIEW.width; x += 26) {
    const h = 12 + ((x * 7919) % 11);
    ctx.beginPath();
    ctx.moveTo(x, y - 8);
    ctx.lineTo(x + 7, y - 8 - h);
    ctx.lineTo(x + 14, y - 8);
    ctx.closePath();
    ctx.fill();
  }
}

function hill(ctx, x, topY, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, SCENE.horizonY);
  ctx.quadraticCurveTo(x + w * 0.5, topY, x + w, SCENE.horizonY);
  ctx.closePath();
  ctx.fill();
}

function drawClouds(ctx, time, cover) {
  ctx.save();
  for (let i = 0; i < CLOUDS.length; i += 1) {
    const c = CLOUDS[i];
    const alpha = 0.5 + cover * 0.45;
    if (i / CLOUDS.length > cover + 0.25) continue;
    const x = ((c.x + time * c.v) % (VIEW.width + 260)) - 130;
    cloud(ctx, x, c.y, 46 * c.s, `rgba(255,255,255,${alpha.toFixed(2)})`);
  }
  ctx.restore();
}

function cloud(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
  ctx.arc(x + r * 0.55, y + r * 0.14, r * 0.48, 0, Math.PI * 2);
  ctx.arc(x - r * 0.55, y + r * 0.18, r * 0.42, 0, Math.PI * 2);
  ctx.arc(x + r * 0.15, y - r * 0.28, r * 0.44, 0, Math.PI * 2);
  ctx.fill();
}

// Two gulls scribbled in the sky, original art, drift slowly.
function drawGulls(ctx, time) {
  ctx.strokeStyle = 'rgba(43,58,68,0.65)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 2; i += 1) {
    const x = ((240 + i * 430 + time * (12 + i * 5)) % (VIEW.width + 80)) - 40;
    const y = 120 + i * 46 + Math.sin(time * 1.3 + i * 2) * 8;
    const flap = Math.sin(time * 6 + i * 1.7) * 3;
    ctx.beginPath();
    ctx.moveTo(x - 12, y);
    ctx.quadraticCurveTo(x - 5, y - 6 - flap, x, y);
    ctx.quadraticCurveTo(x + 5, y - 6 - flap, x + 12, y);
    ctx.stroke();
  }
}

// Weather mood: a full-screen tint plus rain streaks when the sky opens up.
function drawWeatherMood(ctx, time, weather) {
  if (weather.tint && weather.tint !== 'rgba(255,240,180,0.0)') {
    ctx.fillStyle = weather.tint;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (weather.rain) {
    ctx.save();
    ctx.strokeStyle = 'rgba(210,230,250,0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 70; i += 1) {
      const seedX = (i * 137.5) % VIEW.width;
      const speed = 420 + (i % 7) * 40;
      const y = ((i * 91.3 + time * speed) % (VIEW.height + 40)) - 20;
      ctx.beginPath();
      ctx.moveTo(seedX, y);
      ctx.lineTo(seedX - 4, y + 16);
      ctx.stroke();
    }
    ctx.restore();
  }
}
