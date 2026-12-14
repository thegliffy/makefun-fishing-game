// The overlay panels: title, catch card, tackle shop, catch log, and the day's closing tally.

function drawTitle(ctx, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,40,60,0.25)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const bob = Math.sin(time * 2) * 4;
  panel(ctx, VIEW.width / 2 - 320, 150 + bob, 640, 210, { radius: 22 });
  centeredLabel(ctx, 'REEDSBY COVE', VIEW.width / 2, 205 + bob, 46, '#1E6B74', null);
  centeredLabel(ctx, 'a fishing day at the old pier', VIEW.width / 2, 246 + bob, 19, '#6B7A84', null);
  centeredLabel(ctx, 'Hold click (or Space) to charge a cast · release to send it out', VIEW.width / 2, 292 + bob, 16, PALETTE.ink, null);
  centeredLabel(ctx, 'Strike when the bobber dives · hold to reel, ease off before the line snaps', VIEW.width / 2, 316 + bob, 16, PALETTE.ink, null);
  centeredLabel(ctx, 'click to cast your first line', VIEW.width / 2, 346 + bob, 17, PALETTE.teal, null);
  ctx.restore();
}

function drawCatchCard(ctx, card) {
  const { entry, isRecord } = card;
  const w = 560;
  const h = 320;
  const x = (VIEW.width - w) / 2;
  const y = 150;
  panel(ctx, x, y, w, h, { radius: 22 });
  if (entry.legendary) {
    ctx.save();
    roundRect(ctx, x, y, w, h, 22);
    ctx.clip();
    const glow = ctx.createRadialGradient(x + w / 2, y + 110, 20, x + w / 2, y + 110, 260);
    glow.addColorStop(0, 'rgba(255,215,120,0.5)');
    glow.addColorStop(1, 'rgba(255,215,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  centeredLabel(ctx, entry.legendary ? 'A LEGENDARY CATCH!' : 'FISH ON THE DECK!', x + w / 2, y + 36, 24, '#1E6B74', null);
  drawFish(ctx, entry.species, x + w / 2, y + 128, Math.min(300, 120 + entry.weight * 16), { tailPhase: 0.6 });
  centeredLabel(ctx, entry.name, x + w / 2, y + 206, 26, PALETTE.ink, null);
  centeredLabel(ctx, formatWeight(entry.weight), x + w / 2, y + 238, 20, '#6B7A84', null);
  drawCoin(ctx, x + w / 2 - 44, y + 272, 11);
  centeredLabel(ctx, `+${entry.coins} coins`, x + w / 2 + 10, y + 272, 22, '#B8860B', null);
  if (isRecord) centeredLabel(ctx, 'NEW RECORD!', x + w - 90, y + 30, 18, PALETTE.danger, null);
  centeredLabel(ctx, 'click to keep fishing', x + w / 2, y + h - 14, 14, '#8A7A5E', null);
}

function drawShop(ctx, state, hover, shopBackdrop) {
  const w = 780;
  const h = 470;
  const x = (VIEW.width - w) / 2;
  const y = 110;
  const regions = [];
  ctx.fillStyle = 'rgba(10,40,60,0.35)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, x, y, w, h, { radius: 20 });

  // Header band: painted shop front if we have one, warm wood if not.
  ctx.save();
  roundRect(ctx, x, y, w, 96, 20);
  ctx.clip();
  if (shopBackdrop) {
    const bh = w * (shopBackdrop.height / shopBackdrop.width);
    ctx.drawImage(shopBackdrop, x, y + 48 - bh / 2, w, bh);
    ctx.fillStyle = 'rgba(40,25,10,0.25)';
    ctx.fillRect(x, y, w, 96);
  } else {
    ctx.fillStyle = '#8A5A2E';
    ctx.fillRect(x, y, w, 96);
  }
  ctx.restore();
  centeredLabel(ctx, 'PIERSIDE TACKLE SHOP', x + w / 2, y + 40, 30, '#FFF6E0');
  drawCoin(ctx, x + w / 2 - 60, y + 72, 10);
  centeredLabel(ctx, `your purse: ${state.coins} coins`, x + w / 2 + 4, y + 72, 17, '#FFF6E0');

  const tracks = ['rod', 'lure', 'bait'];
  tracks.forEach((track, i) => {
    const rowY = y + 116 + i * 104;
    const level = state.gear[track];
    const current = GEAR_TRACKS[track].tiers[level];
    const next = nextTier(track, level);
    panel(ctx, x + 26, rowY, w - 52, 92, { radius: 12, fill: '#FDF3DC', shadow: false });
    label(ctx, GEAR_TRACKS[track].label.toUpperCase(), x + 44, rowY + 24, 14, '#8A7A5E', null);
    label(ctx, `holding: ${current.name}`, x + 44, rowY + 48, 17, PALETTE.ink, null);
    if (next) {
      label(ctx, `→ ${next.name}: ${next.blurb}`, x + 44, rowY + 72, 15, '#5E6E78', null);
      const afford = state.coins >= next.price;
      regions.push({
        id: `buy-${track}`,
        hit: pill(ctx, {
          x: x + w - 190, y: rowY + 26, w: 150, h: 40,
          text: `${next.price} coins`, hover: hover === `buy-${track}`, enabled: afford,
          fill: afford ? PALETTE.good : '#9AA7AE',
        }),
      });
    } else {
      label(ctx, 'fully kitted out — the works!', x + 44, rowY + 72, 15, PALETTE.good, null);
      centeredLabel(ctx, 'MAX', x + w - 115, rowY + 46, 20, PALETTE.gold);
    }
  });

  regions.push({ id: 'close-shop', hit: pill(ctx, { x: x + w / 2 - 90, y: y + h - 58, w: 180, h: 42, text: 'Back to the pier', hover: hover === 'close-shop', fill: '#C98F4E' }) });
  return regions;
}

function drawLog(ctx, state, hover) {
  const w = 720;
  const h = 520;
  const x = (VIEW.width - w) / 2;
  const y = 90;
  const regions = [];
  ctx.fillStyle = 'rgba(10,40,60,0.35)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, x, y, w, h, { radius: 20 });
  centeredLabel(ctx, 'THE CATCH LOG', x + w / 2, y + 34, 28, '#1E6B74', null);
  label(ctx, `Day ${state.day} · ${state.catchesToday.length} caught · ${state.dayTakings} coins today`, x + 40, y + 64, 15, '#6B7A84', null);

  const rows = state.log.slice(-9).reverse();
  rows.forEach((entry, i) => {
    const rowY = y + 92 + i * 38;
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(122,180,200,0.14)';
      ctx.fillRect(x + 28, rowY - 14, w - 56, 34);
    }
    drawFish(ctx, entry.species, x + 76, rowY + 2, 52, {});
    label(ctx, entry.name, x + 120, rowY + 2, 16, PALETTE.ink, null);
    label(ctx, formatWeight(entry.weight), x + 420, rowY + 2, 15, '#5E6E78', null);
    label(ctx, `Day ${entry.day}`, x + 540, rowY + 2, 14, '#8A7A5E', null);
    drawCoin(ctx, x + 630, rowY + 2, 8);
    label(ctx, `+${entry.coins}`, x + 646, rowY + 2, 15, '#B8860B', null);
  });
  if (rows.length === 0) {
    centeredLabel(ctx, 'nothing yet — the day is young', x + w / 2, y + 190, 18, '#8A7A5E', null);
  }
  const earlier = state.log.length - rows.length;
  if (earlier > 0) centeredLabel(ctx, `+ ${earlier} earlier catches ashore`, x + w / 2, y + h - 86, 14, '#8A7A5E', null);
  centeredLabel(ctx, `lifetime: ${state.totalCaught} fish · ${Object.keys(state.records).length} species`, x + w / 2, y + h - 62, 15, PALETTE.ink, null);
  regions.push({ id: 'close-log', hit: pill(ctx, { x: x + w / 2 - 90, y: y + h - 46, w: 180, h: 38, text: 'Close', hover: hover === 'close-log', fill: PALETTE.teal }) });
  return regions;
}

function drawDayEnd(ctx, state, hover) {
  const w = 600;
  const h = 340;
  const x = (VIEW.width - w) / 2;
  const y = 160;
  const regions = [];
  ctx.fillStyle = 'rgba(10,40,60,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, x, y, w, h, { radius: 22 });
  centeredLabel(ctx, `DAY ${state.day} IN THE BOOKS`, x + w / 2, y + 42, 28, '#1E6B74', null);
  label(ctx, 'fish landed', x + 80, y + 100, 17, '#6B7A84', null);
  label(ctx, `${state.catchesToday.length}`, x + w - 120, y + 100, 20, PALETTE.ink, null);
  label(ctx, 'day takings', x + 80, y + 136, 17, '#6B7A84', null);
  drawCoin(ctx, x + w - 140, y + 136, 9);
  label(ctx, `${state.dayTakings}`, x + w - 120, y + 136, 20, '#B8860B', null);
  const best = state.catchesToday.reduce((a, b) => (!a || b.weight > a.weight ? b : a), null);
  label(ctx, 'best catch', x + 80, y + 172, 17, '#6B7A84', null);
  label(ctx, best ? `${best.name} · ${formatWeight(best.weight)}` : 'the fish won this one', x + w - 320, y + 172, 16, PALETTE.ink, null);
  const tomorrow = weatherForDay(state.day + 1);
  centeredLabel(ctx, `the forecast for tomorrow: ${tomorrow.name}`, x + w / 2, y + 224, 16, '#5E6E78', null);
  regions.push({ id: 'next-day', hit: pill(ctx, { x: x + w / 2 - 110, y: y + h - 74, w: 220, h: 46, text: `Start Day ${state.day + 1}`, hover: hover === 'next-day', fill: PALETTE.good, size: 19 }) });
  return regions;
}
