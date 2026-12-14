// Splash droplets, expanding ripples and floating text — the juice layer.
const drops = [];
const ripples = [];
const floaters = [];

function spawnSplash(x, y, power = 1) {
  const count = Math.round(8 + power * 10);
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 60 + Math.random() * 160 * power;
    drops.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.5 + Math.random() * 0.4, max: 0.9, r: 1.5 + Math.random() * 2.5 });
  }
  ripples.push({ x, y, r: 6, max: 40 + power * 50, life: 0.9 });
}

function spawnRipple(x, y, max = 30) {
  ripples.push({ x, y, r: 4, max, life: 0.8 });
}

function spawnFloater(x, y, text, color = '#FFFFFF', size = 22) {
  floaters.push({ x, y, text, color, size, life: 1.6, max: 1.6 });
}

function updateParticles(dt) {
  for (let i = drops.length - 1; i >= 0; i -= 1) {
    const d = drops[i];
    d.life -= dt;
    d.vy += 520 * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    if (d.life <= 0) drops.splice(i, 1);
  }
  for (let i = ripples.length - 1; i >= 0; i -= 1) {
    const r = ripples[i];
    r.life -= dt;
    r.r += (r.max - r.r) * Math.min(1, 3.4 * dt);
    if (r.life <= 0) ripples.splice(i, 1);
  }
  for (let i = floaters.length - 1; i >= 0; i -= 1) {
    const f = floaters[i];
    f.life -= dt;
    f.y -= 26 * dt;
    if (f.life <= 0) floaters.splice(i, 1);
  }
}

function drawParticles(ctx) {
  ctx.save();
  for (const r of ripples) {
    ctx.globalAlpha = Math.max(0, r.life) * 0.8;
    ctx.strokeStyle = '#EAF9FF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const d of drops) {
    ctx.globalAlpha = Math.max(0, d.life / d.max);
    ctx.fillStyle = '#DFF6FF';
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of floaters) {
    const t = f.life / f.max;
    ctx.globalAlpha = Math.min(1, t * 2);
    ctx.font = `bold ${f.size}px 'Trebuchet MS','Segoe UI',system-ui,sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(20,40,55,0.75)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}

function clearParticles() {
  drops.length = 0;
  ripples.length = 0;
  floaters.length = 0;
}
