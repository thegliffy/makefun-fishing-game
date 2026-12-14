// The HUD: day/weather, coins, casts left, today's catch count and takings, buttons,
// the cast power meter and the fight's tension + stamina bars.

// Draws the top bar and controls; returns clickable regions [{id, hit}].
function drawHud(ctx, game, hover) {
  const regions = [];
  panel(ctx, 12, 12, 340, 44, { radius: 12 });
  drawDayIcon(ctx, 34, 34, game.weather.id);
  label(ctx, `Day ${game.state.day}`, 52, 35, 19, PALETTE.ink, null);
  label(ctx, game.weather.name, 112, 35, 16, '#6B7A84', null);

  panel(ctx, 362, 12, 150, 44, { radius: 12 });
  drawCoin(ctx, 386, 34, 11);
  label(ctx, `${game.state.coins}`, 404, 35, 19, PALETTE.ink, null);
  label(ctx, 'coins', 452, 35, 14, '#6B7A84', null);

  panel(ctx, 524, 12, 210, 44, { radius: 12 });
  label(ctx, 'Casts', 540, 35, 15, '#6B7A84', null);
  for (let i = 0; i < GAMEPLAY.castsPerDay; i += 1) {
    const filled = i < game.state.castsLeft;
    ctx.beginPath();
    ctx.arc(596 + i * 16, 34, 5.5, 0, Math.PI * 2);
    if (filled) {
      ctx.fillStyle = PALETTE.teal;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#EFE7D2';
      ctx.fill();
      ctx.strokeStyle = '#A99B7E';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  panel(ctx, 746, 12, 250, 44, { radius: 12 });
  label(ctx, 'Caught', 762, 26, 14, '#6B7A84', null);
  label(ctx, `${game.state.catchesToday.length}`, 822, 26, 17, PALETTE.ink, null);
  label(ctx, 'Takings', 880, 26, 14, '#6B7A84', null);
  drawCoin(ctx, 940, 26, 8);
  label(ctx, `${game.state.dayTakings}`, 954, 26, 17, PALETTE.good, null);
  label(ctx, `lifetime ${game.state.totalCaught} fish`, 762, 44, 12, '#A89A7E', null);

  regions.push({ id: 'shop', hit: pill(ctx, { x: 1010, y: 14, w: 118, h: 40, text: 'Shop [B]', hover: hover === 'shop', fill: '#C98F4E' }) });
  regions.push({ id: 'log', hit: pill(ctx, { x: 1136, y: 14, w: 110, h: 40, text: 'Log [L]', hover: hover === 'log', fill: PALETTE.teal }) });
  regions.push({ id: 'mute', hit: pill(ctx, { x: 1108, y: 64, w: 138, h: 30, text: game.muted ? 'Sound: Off' : 'Sound: On', hover: hover === 'mute', fill: '#7A8B95', size: 15 }) });
  return regions;
}

function drawDayIcon(ctx, x, y, weatherId) {
  if (weatherId === 'rain') {
    ctx.fillStyle = '#9FB6C4';
    ctx.beginPath();
    ctx.arc(x - 4, y - 2, 8, 0, Math.PI * 2);
    ctx.arc(x + 5, y - 1, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5B8FD9';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 7, y + 7);
      ctx.lineTo(x + i * 7 - 2, y + 12);
      ctx.stroke();
    }
    return;
  }
  const dusk = weatherId === 'dusk';
  const mist = weatherId === 'mist';
  ctx.fillStyle = dusk ? '#FF9A4D' : mist ? '#FFE9A8' : PALETTE.sun;
  ctx.beginPath();
  ctx.arc(x, y - 1, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dusk ? '#FF9A4D' : PALETTE.sun;
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 12, y - 1 + Math.sin(a) * 12);
    ctx.lineTo(x + Math.cos(a) * 15, y - 1 + Math.sin(a) * 15);
    ctx.stroke();
  }
}

function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#B8860B';
  ctx.lineWidth = Math.max(1, r / 5);
  ctx.stroke();
  ctx.fillStyle = '#B8860B';
  ctx.font = `bold ${Math.round(r * 1.3)}px 'Trebuchet MS',sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('c', x, y + 1);
}

// Vertical power meter beside the angler while charging a cast.
function drawPowerMeter(ctx, power) {
  const x = 120;
  const y = 130;
  const h = 160;
  panel(ctx, x - 8, y - 26, 66, h + 52, { radius: 12, shadow: true });
  const grad = ctx.createLinearGradient(0, y + h, 0, y);
  grad.addColorStop(0, PALETTE.good);
  grad.addColorStop(0.6, PALETTE.gold);
  grad.addColorStop(1, PALETTE.danger);
  ctx.fillStyle = '#E7DCC4';
  roundRect(ctx, x + 10, y, 20, h, 8);
  ctx.fill();
  ctx.save();
  roundRect(ctx, x + 10, y, 20, h, 8);
  ctx.clip();
  ctx.fillStyle = grad;
  ctx.fillRect(x + 10, y + h * (1 - power), 20, h * power);
  ctx.restore();
  const my = y + h * (1 - power);
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.moveTo(x + 34, my);
  ctx.lineTo(x + 46, my - 6);
  ctx.lineTo(x + 46, my + 6);
  ctx.closePath();
  ctx.fill();
  centeredLabel(ctx, 'POWER', x + 20, y - 12, 13, PALETTE.ink, null);
}

// Tension + stamina bars during the fight.
function drawFightBars(ctx, fish) {
  const x = 390;
  const y = 620;
  const w = 700;
  panel(ctx, x - 16, y - 40, w + 32, 108, { radius: 14 });
  label(ctx, 'LINE TENSION', x + 2, y - 22, 14, PALETTE.ink, null);
  label(ctx, 'hold to reel · ease off when it screams', x + 150, y - 22, 13, '#8A7A5E', null);

  // Tension track: one monotonic calm→danger ramp across the whole bar;
  // the filled part burns at full colour, the empty part stays dimmed.
  const barY = y - 10;
  ctx.fillStyle = '#E7DCC4';
  roundRect(ctx, x, barY, w, 20, 9);
  ctx.fill();
  const t = Math.min(1, fish.tension);
  const tGrad = ctx.createLinearGradient(x, 0, x + w, 0);
  tGrad.addColorStop(0, PALETTE.teal);
  tGrad.addColorStop(0.35, '#5FCB8F');
  tGrad.addColorStop(0.6, '#F4C64A');
  tGrad.addColorStop(0.8, '#F4A259');
  tGrad.addColorStop(1, PALETTE.danger);
  ctx.save();
  roundRect(ctx, x, barY, w, 20, 9);
  ctx.clip();
  ctx.fillStyle = 'rgba(233,79,61,0.22)';
  ctx.fillRect(x + w * 0.85, barY, w * 0.15, 20);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, barY, w * t, 20);
  ctx.clip();
  ctx.fillStyle = tGrad;
  ctx.fillRect(x, barY, w, 20);
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2.5;
  roundRect(ctx, x, barY, w, 20, 9);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(x + w * t - 2, barY - 4, 4, 28);
  label(ctx, `${Math.round(t * 100)}%`, Math.min(x + w - 24, x + w * t + 12), barY + 10, 13, '#FFFFFF', 'rgba(20,40,55,0.8)');

  // Fish stamina.
  label(ctx, 'FISH STAMINA', x + 2, y + 34, 14, PALETTE.ink, null);
  ctx.fillStyle = '#E7DCC4';
  roundRect(ctx, x + 130, y + 26, w - 130, 14, 7);
  ctx.fill();
  ctx.save();
  roundRect(ctx, x + 130, y + 26, w - 130, 14, 7);
  ctx.clip();
  ctx.fillStyle = fish.stamina > 0.35 ? '#E94F3D' : PALETTE.good;
  ctx.fillRect(x + 130, y + 26, (w - 130) * fish.stamina, 14);
  ctx.restore();
  if (fish.surging) centeredLabel(ctx, 'IT RUNS!', x + w + 40, y + 4, 20, PALETTE.danger);
}

// The big "!" when a fish is on the bobber.
function drawBiteAlert(ctx, x, y, pulse) {
  const s = 1 + Math.sin(pulse * 18) * 0.12;
  ctx.save();
  ctx.translate(x, y - 46);
  ctx.scale(s, s);
  ctx.fillStyle = PALETTE.danger;
  roundRect(ctx, -14, -30, 28, 44, 8);
  ctx.fill();
  ctx.strokeStyle = '#FFF6E0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(0, -4);
  ctx.stroke();
  ctx.fillStyle = '#FFF6E0';
  ctx.beginPath();
  ctx.arc(0, 6, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Bottom hint strip for the current moment.
function drawHint(ctx, text) {
  const y = VIEW.height - 34;
  ctx.save();
  ctx.globalAlpha = 0.95;
  centeredLabel(ctx, text, VIEW.width / 2, y, 17);
  ctx.restore();
}
