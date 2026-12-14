// Shared canvas UI primitives: outlined labels, rounded panels and clickable pills.

function setFont(ctx, size, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
}

function label(ctx, text, x, y, size = 18, color = '#FFFFFF', outline = 'rgba(20,40,55,0.8)') {
  setFont(ctx, size);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineWidth = Math.max(3, size / 6);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = outline;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function centeredLabel(ctx, text, x, y, size = 18, color = '#FFFFFF', outline = 'rgba(20,40,55,0.8)') {
  setFont(ctx, size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineWidth = Math.max(3, size / 6);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = outline;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, { fill = PALETTE.panel, edge = PALETTE.panelEdge, radius = 14, shadow = true } = {}) {
  ctx.save();
  if (shadow) {
    ctx.shadowColor = 'rgba(10,30,45,0.35)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
  }
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, radius);
  ctx.lineWidth = 3;
  ctx.strokeStyle = edge;
  ctx.stroke();
}

// A pill button: returns true when (mx,my) is inside. Draws hover/afford states.
function pill(ctx, { x, y, w, h, text, hover = false, enabled = true, fill = PALETTE.teal, textColor = '#FFFFFF', size = 17 }) {
  const isHover = hover && enabled;
  ctx.save();
  const lift = isHover ? -2 : 0;
  roundRect(ctx, x, y + lift, w, h, h / 2);
  ctx.fillStyle = enabled ? (isHover ? shade(fill, 1.15) : fill) : '#9AA7AE';
  if (isHover) {
    ctx.shadowColor = 'rgba(10,40,60,0.4)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
  }
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y + lift, w, h, h / 2);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(20,40,55,0.55)';
  ctx.stroke();
  centeredLabel(ctx, text, x + w / 2, y + lift + h / 2 + 1, size, textColor, null);
  return (mx, my) => mx >= x && mx <= x + w && my >= y - 2 && my <= y + h + 2;
}

function shade(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * factor));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * factor));
  const b = Math.min(255, Math.round((n & 255) * factor));
  return `rgb(${r},${g},${b})`;
}
