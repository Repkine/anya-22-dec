export function drawGlassPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 8,
  active = false,
  accent = '#f7d58b'
): void {
  ctx.save();
  ctx.shadowColor = active ? 'rgba(247, 213, 139, 0.28)' : 'rgba(10, 6, 22, 0.55)';
  ctx.shadowBlur = active ? 12 : 8;
  ctx.shadowOffsetY = 2;

  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  if (active) {
    grad.addColorStop(0, 'rgba(84, 58, 132, 0.94)');
    grad.addColorStop(1, 'rgba(40, 26, 72, 0.96)');
  } else {
    grad.addColorStop(0, 'rgba(34, 24, 62, 0.86)');
    grad.addColorStop(1, 'rgba(18, 13, 36, 0.92)');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.restore();

  // Top glass specular highlight
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 1, y + 1, w - 2, Math.max(4, h * 0.42), radius);
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(x, y, w, h * 0.42);
  ctx.restore();

  ctx.strokeStyle = active ? accent : 'rgba(216, 180, 254, 0.45)';
  ctx.lineWidth = active ? 1.5 : 1;
  ctx.beginPath();
  ctx.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, radius);
  ctx.stroke();
  ctx.lineWidth = 1;
}

export function drawGlossyHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  filled: boolean
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(0, s * 0.95);
  ctx.bezierCurveTo(-s * 1.3, s * 0.15, -s * 1.15, -s * 0.95, 0, -s * 0.38);
  ctx.bezierCurveTo(s * 1.15, -s * 0.95, s * 1.3, s * 0.15, 0, s * 0.95);
  ctx.closePath();

  if (filled) {
    const grad = ctx.createRadialGradient(-s * 0.25, -s * 0.35, s * 0.1, 0, 0, s * 1.2);
    grad.addColorStop(0, '#ff9ebb');
    grad.addColorStop(0.45, '#ff477e');
    grad.addColorStop(1, '#be123c');
    ctx.shadowColor = 'rgba(255, 71, 126, 0.5)';
    ctx.shadowBlur = 5;
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 224, 178, 0.78)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.36, -s * 0.32, s * 0.2, s * 0.11, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(24, 18, 42, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.32)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawAvatarBadge(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  cx: number,
  cy: number,
  r: number,
  ringColor = '#f7d58b'
): void {
  ctx.save();
  ctx.shadowColor = 'rgba(10, 6, 22, 0.6)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#2b1e4a';
  ctx.fill();
  ctx.restore();

  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
    ctx.clip();
    const scale = Math.max((r * 2.2) / img.naturalWidth, (r * 2.2) / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, cx - dw / 2, cy - dh * 0.38, dw, dh);
    ctx.restore();
  }

  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1;
}

export function drawDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color = '#f7d58b'
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.18, cy - r * 0.18, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.18, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.18, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.18, cy - r * 0.18, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawKeycap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string
): number {
  ctx.font = '700 9px Nunito, sans-serif';
  const w = Math.max(18, Math.ceil(ctx.measureText(label).width) + 10);
  const h = 16;
  ctx.fillStyle = 'rgba(18, 12, 34, 0.85)';
  ctx.beginPath();
  ctx.roundRect(x, y + 2, w, h, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(56, 42, 92, 0.94)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(216, 180, 254, 0.5)';
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 11);
  ctx.textAlign = 'left';
  return w;
}
