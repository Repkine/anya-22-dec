import { assets } from '../assets';
import { Enemy, Pickup, Projectile, SecretId } from '../types';

export function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, camX: number, time: number): void {
  if (!e.alive) return;
  const x = Math.floor(e.x - camX);
  const y = Math.floor(e.y);
  const bob = Math.round(Math.sin(time * 7 + e.x * 0.05) * 2);

  ctx.save();
  if (e.stunTimer > 0) ctx.globalAlpha = 0.6;

  const custom = assets.get(`enemy_${e.kind}`);
  if (custom) {
    const targetH =
      e.kind === 'dust_bunny'
        ? 34
        : e.kind === 'icicle' || e.kind === 'snowdrift'
          ? 38
          : e.kind === 'wind_gust'
            ? 44
            : e.kind === 'dirty_dishes' || e.kind === 'client' || e.kind === 'colleague'
              ? 48
              : 42;
    const scale = targetH / custom.naturalHeight;
    const dw = custom.naturalWidth * scale;
    const cx = x + e.w / 2;
    const isHangingIcicle = e.kind === 'icicle' && !e.triggered && y < 270;
    const isHopper = e.kind === 'dust_bunny' || e.kind === 'jira_ticket' || e.kind === 'snowdrift';
    const isFlyer = e.kind === 'anxiety' || e.kind === 'wind_gust' || e.kind === 'deepseek' || e.kind === 'tg_bot';
    const airborne = isHopper && e.vy < -15;
    const phase = time * (Math.abs(e.vx) > 65 ? 11 : 8) + e.x * 0.05;
    const bounce = isHangingIcicle ? 0 : isHopper ? 0 : Math.abs(Math.sin(phase));
    const sx = isHangingIcicle
      ? 1
      : airborne
        ? 0.9
        : isHopper && e.vy > 30
          ? 1.12
          : 1 + Math.sin(phase) * 0.05;
    const sy = isHangingIcicle
      ? 1
      : airborne
        ? 1.12
        : isHopper && e.vy > 30
          ? 0.88
          : 1 - Math.sin(phase) * 0.05;
    const tilt = isHangingIcicle
      ? 0
      : isFlyer
        ? e.facing * 0.08 + Math.sin(time * 4.5 + e.x * 0.02) * 0.05
        : Math.sin(phase) * 0.05;

    if (!isHangingIcicle) {
      const groundOffset = isHopper ? Math.max(0, e.startY - e.y) : 0;
      const shScale = Math.max(0.45, 1 - groundOffset * 0.015);
      ctx.fillStyle = `rgba(0, 0, 0, ${(0.2 * shScale).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx, y + e.h + groundOffset, Math.min(18, dw * 0.38) * shScale, 4 * shScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(cx, y + e.h - bounce * 2.5);
    ctx.rotate(tilt);
    ctx.scale(e.facing * sx, sy);
    ctx.shadowColor = 'rgba(18, 12, 34, 0.48)';
    ctx.shadowBlur = 6;
    if (e.stunTimer > 0) ctx.filter = 'brightness(1.8)';
    ctx.drawImage(custom, -dw / 2, -targetH, dw, targetH);
    ctx.restore();
    if (e.label) {
      ctx.font = '700 7.5px Nunito, sans-serif';
      const tw = Math.ceil(ctx.measureText(e.label).width) + 10;
      const th = 10.5;
      const lx = Math.floor(cx - tw / 2);
      const ly = Math.floor(y + e.h - targetH - 13);
      ctx.fillStyle = 'rgba(18, 12, 34, 0.56)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, tw, th, 5.2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(247, 213, 139, 0.42)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.roundRect(lx + 0.4, ly + 0.4, tw - 0.8, th - 0.8, 5);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.fillStyle = '#fff3cf';
      ctx.textAlign = 'center';
      ctx.fillText(e.label, cx, ly + 7.8);
      ctx.textAlign = 'left';

      if (e.maxHp > 1 && e.hp < e.maxHp) {
        const bw = 24;
        const bx = Math.floor(cx - bw / 2);
        const by = ly + th + 1.5;
        ctx.fillStyle = 'rgba(15, 10, 28, 0.65)';
        ctx.fillRect(bx, by, bw, 2.5);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(bx, by, Math.max(2, Math.floor((bw * e.hp) / e.maxHp)), 2.5);
      }
    }
    if (e.bubbleText && (e.bubbleTimer ?? 0) > 0) {
      ctx.font = '700 7.5px Nunito, sans-serif';
      const bw = Math.max(40, Math.ceil(ctx.measureText(e.bubbleText).width) + 11);
      const bx = Math.floor(cx - bw / 2);
      const by = Math.floor(y + e.h - targetH - (e.label ? 29 : 17));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 13, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.55)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.fillStyle = '#1e1b2e';
      ctx.textAlign = 'center';
      ctx.fillText(e.bubbleText, cx, by + 9.2);
      ctx.textAlign = 'left';
    }
    ctx.restore();
    return;
  }

  switch (e.kind) {
    case 'bed_mess':
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(x, y + 10, e.w, e.h - 10);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(x + 2, y + 6 + bob, e.w - 4, 8);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + 2, y + 3, 8, 5);
      break;
    case 'dirty_dishes':
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x + 2, y + 14, 16, 4);
      ctx.fillRect(x + 3, y + 9, 14, 4);
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(x + 5, y + 4 + bob, 8, 5);
      break;
    case 'dust_bunny':
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(x + 2, y + 4 + bob, 14, 12);
      ctx.fillStyle = '#111827';
      ctx.fillRect(x + 5, y + 8 + bob, 2, 2);
      ctx.fillRect(x + 11, y + 8 + bob, 2, 2);
      break;
    case 'frying_pan':
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(x + 2, y + 10 + bob, 14, 8);
      ctx.fillRect(x + 15, y + 11 + bob, 6, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x + 6, y + 6 + bob, 6, 4);
      break;
    case 'anxiety':
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(x + 2, y + 4 + bob, 18, 14);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(x + 4, y + 2 + bob, 14, 4);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x + 6, y + 9 + bob, 2, 2);
      ctx.fillRect(x + 13, y + 9 + bob, 2, 2);
      break;
    case 'deepseek':
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(x + 2, y + 2 + bob, 18, 16);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x + 5, y + 6 + bob, 4, 4);
      ctx.fillRect(x + 13, y + 6 + bob, 4, 4);
      break;
    case 'tg_bot':
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x + 2, y + 2 + bob, 18, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 5, y + 7 + bob, 10, 4);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x + 14, y + 2 + bob, 5, 5);
      break;
    case 'map_bug':
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x + 4, y + 2 + bob, 12, 12);
      ctx.fillRect(x + 8, y + 14 + bob, 4, 6);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + 8, y + 6 + bob, 4, 4);
      break;
    case 'client':
    case 'colleague':
      ctx.fillStyle = '#ffd5b8';
      ctx.fillRect(x + 5, y + 2, 10, 9);
      ctx.fillStyle = e.kind === 'client' ? '#dc2626' : '#0ea5e9';
      ctx.fillRect(x + 3, y + 11, 14, 11);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x + 4, y + 22, 4, 6);
      ctx.fillRect(x + 11, y + 22, 4, 6);
      break;
    case 'jira_ticket':
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(x + 2, y + 2 + bob, 16, 18);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + 5, y + 6 + bob, 10, 2);
      ctx.fillRect(x + 5, y + 10 + bob, 7, 2);
      break;
    case 'lag_wifi':
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x + 3, y + 4 + bob, 14, 14);
      ctx.fillStyle = '#1e1b2e';
      ctx.fillRect(x + 6, y + 9 + bob, 8, 3);
      break;
    case 'icicle':
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(x + 2, y, 10, 10);
      ctx.fillRect(x + 4, y + 10, 6, 8);
      ctx.fillRect(x + 6, y + 18, 2, 6);
      break;
    case 'snowdrift':
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x + 1, y + 8, 18, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 4, y + 4, 12, 6);
      break;
    case 'wind_gust':
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(x + 2, y + 4 + bob, 16, 3);
      ctx.fillRect(x + 5, y + 10 - bob, 14, 3);
      ctx.fillRect(x + 1, y + 15 + bob, 12, 3);
      break;
  }

  if (e.label) {
    ctx.font = '8px monospace';
    const tw = ctx.measureText(e.label).width + 6;
    ctx.fillStyle = 'rgba(15, 12, 28, 0.72)';
    ctx.fillRect(Math.floor(x + e.w / 2 - tw / 2), y - 12, Math.ceil(tw), 10);
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.fillText(e.label, x + e.w / 2, y - 4);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

export function drawPickup(ctx: CanvasRenderingContext2D, p: Pickup, camX: number, time: number): void {
  if (p.collected) return;
  const x = Math.floor(p.x - camX);
  const y = Math.floor(p.y + Math.sin(time * 5 + p.bobOffset) * 3);

  const key = p.kind === 'coffee' ? 'pickup_coffee' : p.secretId ? `secret_${p.secretId}` : '';
  const custom = key ? assets.get(key) : null;
  if (custom) {
    const targetH = p.kind === 'coffee' ? 24 : 30;
    const scale = targetH / custom.naturalHeight;
    const dw = custom.naturalWidth * scale;
    const cx = x + p.w / 2;
    const cy = y + p.h / 2;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, targetH * 0.85);
    glow.addColorStop(0, p.kind === 'secret' ? 'rgba(255, 224, 102, 0.5)' : 'rgba(255, 240, 200, 0.4)');
    glow.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, targetH * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(custom, cx - dw / 2, cy - targetH / 2, dw, targetH);
    if (p.kind === 'coffee') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.2;
      for (let w = 0; w < 2; w++) {
        const rise = ((time * 16 + w * 7) % 12);
        const sx = cx - 3 + w * 6 + Math.sin(time * 5 + w * 2) * 2;
        const sy = cy - targetH / 2 - 1 - rise;
        ctx.globalAlpha = Math.max(0, 1 - rise / 12) * 0.75;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 4);
        ctx.quadraticCurveTo(sx - 2, sy + 2, sx + 1, sy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1;
    }
    return;
  }

  if (p.kind === 'coffee') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 2, y + 4, 11, 11);
    ctx.fillStyle = '#6f4e37';
    ctx.fillRect(x + 3, y + 5, 9, 3);
    ctx.fillRect(x + 13, y + 6, 2, 5);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 4, y, 2, 3);
    ctx.fillRect(x + 8, y + 1, 2, 2);
  } else if (p.secretId) {
    drawSecretIcon(ctx, p.secretId, x, y, true);
  }
}

export function drawSecretIcon(
  ctx: CanvasRenderingContext2D,
  id: SecretId,
  x: number,
  y: number,
  unlocked: boolean
): void {
  ctx.save();
  if (!unlocked) ctx.globalAlpha = 0.25;
  if (id === 'one_piece') {
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(x + 2, y + 2, 12, 14);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x + 3, y + 3, 10, 4);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 4, y + 9, 8, 5);
  } else if (id === 'kim_woobin') {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 2, y + 2, 12, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 4, y + 8, 8, 6);
    ctx.fillStyle = '#ffd5b8';
    ctx.fillRect(x + 5, y + 4, 6, 5);
  } else if (id === 'the_office') {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x + 2, y + 3, 10, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x + 12, y + 5, 3, 7);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 4, y + 6, 6, 5);
  } else if (id === 'lol_genshin') {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(x + 2, y + 2, 12, 14);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x + 4, y + 4, 8, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 6, y + 6, 4, 6);
  } else if (id === 'berries') {
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x + 2, y + 8, 12, 8);
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(x + 3, y + 4, 4, 4);
    ctx.fillRect(x + 9, y + 4, 4, 4);
    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(x + 6, y + 2, 4, 4);
  } else {
    // bear_meme
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 2, y + 3, 12, 12);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(x + 2, y + 1, 3, 3);
    ctx.fillRect(x + 11, y + 1, 3, 3);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(x + 5, y + 9, 6, 4);
  }
  ctx.restore();
}

export function drawProjectile(ctx: CanvasRenderingContext2D, pr: Projectile, camX: number, time: number): void {
  const x = Math.floor(pr.x - camX);
  const y = Math.floor(pr.y);

  if (pr.kind === 'mogatel') {
    const colors = ['#ff6b9d', '#6cf2ff', '#ffe066', '#c084fc', '#4ade80'];
    const c1 = colors[Math.floor(time * 14 + pr.colorSeed) % colors.length];
    const c2 = colors[Math.floor(time * 14 + pr.colorSeed + 2) % colors.length];
    const dir = pr.vx >= 0 ? -1 : 1;
    // Sparkling trail
    for (let t = 1; t <= 3; t++) {
      ctx.fillStyle = t % 2 === 0 ? c2 : c1;
      ctx.globalAlpha = 0.7 - t * 0.18;
      ctx.beginPath();
      ctx.arc(x + dir * t * 5, y, Math.max(1.5, pr.r - t * 0.9), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const orbGlow = ctx.createRadialGradient(x, y, 1, x, y, pr.r * 2.4);
    orbGlow.addColorStop(0, '#ffffff');
    orbGlow.addColorStop(0.45, c1);
    orbGlow.addColorStop(1, 'rgba(255, 107, 157, 0)');
    ctx.fillStyle = orbGlow;
    ctx.beginPath();
    ctx.arc(x, y, pr.r * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Bright 4-point star core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x - 1.5, y - 1.5);
    ctx.lineTo(x, y - 6);
    ctx.lineTo(x + 1.5, y - 1.5);
    ctx.lineTo(x + 6, y);
    ctx.lineTo(x + 1.5, y + 1.5);
    ctx.lineTo(x, y + 6);
    ctx.lineTo(x - 1.5, y + 1.5);
    ctx.closePath();
    ctx.fill();
  } else if (pr.kind === 'jira') {
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect(x - 7, y - 6, 14, 12, 3);
    ctx.fill();
    ctx.strokeStyle = '#93c5fd';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 4, y - 2, 8, 2);
    ctx.fillRect(x - 4, y + 2, 5, 1.5);
  } else if (pr.kind === 'question') {
    ctx.fillStyle = '#f472b6';
    ctx.font = '800 13px Nunito, sans-serif';
    ctx.fillText('?', x - 4, y + 5);
  } else if (pr.kind === 'wave') {
    const dir = pr.vx >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    const waveGrad = ctx.createLinearGradient(-9, 0, 9, 0);
    waveGrad.addColorStop(0, 'rgba(255, 107, 157, 0.15)');
    waveGrad.addColorStop(0.65, '#fb7185');
    waveGrad.addColorStop(1, '#fef08a');
    ctx.fillStyle = waveGrad;
    ctx.beginPath();
    ctx.moveTo(-9, 6);
    ctx.quadraticCurveTo(3, 5, 9, 0);
    ctx.quadraticCurveTo(3, -8, -5, -6);
    ctx.quadraticCurveTo(1, 0, -9, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (pr.kind === 'drop') {
    const trail = ctx.createLinearGradient(0, y - 16, 0, y + 4);
    trail.addColorStop(0, 'rgba(244, 114, 182, 0)');
    trail.addColorStop(1, 'rgba(244, 114, 182, 0.68)');
    ctx.fillStyle = trail;
    ctx.fillRect(x - 2, y - 16, 4, 18);
    const orb = ctx.createRadialGradient(x, y, 1, x, y, 8);
    orb.addColorStop(0, '#ffffff');
    orb.addColorStop(0.45, '#f472b6');
    orb.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // electric cyan-violet glitch spark
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 8 + pr.x * 0.05);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-5, -5, 10, 10);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
  }
}

export function drawBus(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, sign = 'В ПАРК'): void {
  const bounce = Math.round(Math.sin(time * 24) * 1);
  const bx = Math.floor(x);
  const by = Math.floor(y + bounce);

  ctx.fillStyle = '#2563eb';
  ctx.fillRect(bx, by, 92, 42);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(bx, by + 26, 92, 7);
  ctx.fillStyle = '#93c5fd';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(bx + 8 + i * 20, by + 6, 15, 14);
  }
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(bx + 12, by + 37, 14, 9);
  ctx.fillRect(bx + 64, by + 37, 14, 9);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(bx, by + 28, 4, 6);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 7px monospace';
  ctx.fillText(sign, bx + 6, by + 32);
}
