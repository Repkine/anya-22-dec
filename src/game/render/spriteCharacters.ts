import { assets } from '../assets';
import { BossEntity, OutfitKind } from '../types';

export function drawAnya(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 1 | -1,
  animTime: number,
  moving: boolean,
  onGround: boolean,
  shootFlash: number,
  invuln: boolean,
  outfit: OutfitKind = 'home',
  landSquash = 0,
  vy = 0,
  hurtTimer = 0
): void {
  const prefix = `anya_${outfit}`;
  let spriteImg: HTMLImageElement | null = null;
  if (hurtTimer > 0) {
    spriteImg = assets.get(`${prefix}_hurt`) ?? assets.get(prefix);
  } else if (!onGround) {
    spriteImg =
      vy >= 45
        ? assets.get(`${prefix}_fall`) ?? assets.get(`${prefix}_jump`) ?? assets.get(prefix)
        : assets.get(`${prefix}_jump`) ?? assets.get(prefix);
  } else if (shootFlash > 0) {
    if (moving) {
      const sf = Math.floor(animTime * 12) % 2;
      spriteImg = assets.get(`${prefix}_run_shoot_${sf}`) ?? assets.get(`${prefix}_shoot`) ?? assets.get(prefix);
    } else {
      spriteImg = assets.get(`${prefix}_shoot`) ?? assets.get(prefix);
    }
  } else if (landSquash > 0.35 && !moving) {
    spriteImg = assets.get(`${prefix}_land`) ?? assets.get(prefix);
  } else if (moving) {
    const runFrame = Math.floor(animTime * 14) % 8;
    spriteImg = assets.get(`${prefix}_run_${runFrame}`) ?? assets.get(`${prefix}_run_${runFrame % 4}`) ?? assets.get(prefix);
  } else if (animTime % 3.4 > 3.26) {
    spriteImg = assets.get(`${prefix}_blink`) ?? assets.get(prefix);
  } else if (Math.sin(animTime * 2.2) > 0.35) {
    spriteImg = assets.get(`${prefix}_idle2`) ?? assets.get(prefix);
  } else {
    spriteImg = assets.get(prefix);
  }
  const custom = spriteImg ?? assets.get('anya_home');

  ctx.save();
  if (invuln && Math.floor(animTime * 20) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.translate(Math.floor(x + 11), Math.floor(y));
  ctx.scale(facing, 1);

  if (custom) {
    const targetH = 58;
    const scale = targetH / custom.naturalHeight;
    const dw = custom.naturalWidth * scale;
    const breath = !moving && onGround ? Math.sin(animTime * 3.5) * 0.022 : 0;
    const bobY = moving && onGround ? Math.abs(Math.cos(animTime * 14 * Math.PI * 0.5)) * -1.8 : 0;
    const squashX = (!onGround ? 0.94 : 1) + landSquash * 0.14 - breath * 0.5;
    const squashY = (!onGround ? 1.06 : 1) - landSquash * 0.14 + breath;
    const recoilX = hurtTimer > 0 ? -4 : shootFlash > 0 ? -3 : 0;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 34, onGround ? 15 : 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(recoilX, 34 + bobY);
    if (hurtTimer > 0) ctx.rotate(-0.14);
    else if (moving && onGround) ctx.rotate(Math.sin(animTime * 14) * 0.018);
    ctx.scale(squashX, squashY);
    ctx.shadowColor = 'rgba(18, 12, 34, 0.48)';
    ctx.shadowBlur = 6;
    ctx.drawImage(custom, -dw / 2, -targetH, dw, targetH);
    ctx.shadowBlur = 0;

    // Muzzle flash burst + crisp magic ring & 4-point star flare on Mogatel tip
    if (shootFlash > 0) {
      const fx = dw * 0.48;
      const fy = -targetH * 0.44;
      const ringR = 7 + (0.14 - Math.min(0.14, shootFlash)) * 75;
      const grad = ctx.createRadialGradient(fx, fy, 1, fx, fy, 15);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      grad.addColorStop(0.45, 'rgba(108, 242, 255, 0.85)');
      grad.addColorStop(1, 'rgba(255, 107, 157, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fx, fy, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 158, 187, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(fx, fy, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(fx - 9, fy);
      ctx.lineTo(fx - 2, fy - 2);
      ctx.lineTo(fx, fy - 9);
      ctx.lineTo(fx + 2, fy - 2);
      ctx.lineTo(fx + 9, fy);
      ctx.lineTo(fx + 2, fy + 2);
      ctx.lineTo(fx, fy + 9);
      ctx.lineTo(fx - 2, fy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 1;
    }

    ctx.restore();
    return;
  }

  const walkStep = moving && onGround ? Math.sin(animTime * 16) * 2.5 : 0;
  const bob = moving && onGround ? Math.abs(Math.cos(animTime * 16)) * -1.5 : 0;
  ctx.translate(0, Math.round(bob));

  // Hair / Winter balaclava
  if (outfit === 'winter') {
    ctx.fillStyle = '#6d597a'; // cozy knit balaclava
    ctx.fillRect(-8, -1, 16, 15);
  } else {
    ctx.fillStyle = '#4a2b1d';
    ctx.fillRect(-8, 0, 16, 15);
  }

  // Face & round signature glasses
  ctx.fillStyle = '#ffd5b8';
  ctx.fillRect(-5, 4, 11, 9);
  ctx.fillStyle = '#1e1b2e';
  ctx.fillRect(0, 7, 2, 2);
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(-1, 5.5, 5, 4);

  // Outfit body
  if (outfit === 'home') {
    ctx.fillStyle = '#8b8aa8'; // slate-lavender sweatshirt
    ctx.fillRect(-7, 13, 14, 11);
    ctx.fillStyle = '#ffffff'; // tiny daisy
    ctx.fillRect(-3, 17, 3, 3);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-2, 18, 1, 1);
    ctx.fillStyle = '#5c7a3e'; // olive pants
  } else if (outfit === 'office') {
    ctx.fillStyle = '#1e293b'; // black overshirt/blazer
    ctx.fillRect(-7, 13, 14, 11);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-2, 13, 5, 8);
    ctx.fillStyle = '#334155'; // dark trousers
  } else {
    ctx.fillStyle = '#374151'; // warm winter puffer
    ctx.fillRect(-8, 13, 16, 12);
    ctx.fillStyle = '#b91c1c'; // cozy scarf
    ctx.fillRect(-6, 12, 12, 3);
    ctx.fillStyle = '#1f2937';
  }

  // Legs & boots
  ctx.fillRect(-5, 24, 4, 7 + Math.round(walkStep));
  ctx.fillRect(1, 24, 4, 7 - Math.round(walkStep));
  ctx.fillStyle = '#111827';
  ctx.fillRect(-5, 30 + Math.round(walkStep), 5, 4);
  ctx.fillRect(1, 30 - Math.round(walkStep), 5, 4);

  // Futuristic blaster "МОГАТЕЛЬ"
  const recoil = shootFlash > 0 ? -2 : 0;
  ctx.fillStyle = '#2d2244';
  ctx.fillRect(4 + recoil, 15, 10, 5);
  ctx.fillStyle = '#ff6b9d';
  ctx.fillRect(11 + recoil, 14, 5, 7);
  ctx.fillStyle = '#6cf2ff';
  ctx.fillRect(12 + recoil, 16, 3, 3);

  ctx.restore();
}

export function drawBoss(ctx: CanvasRenderingContext2D, b: BossEntity, camX: number, time: number): void {
  if (!b.alive) return;

  const custom = assets.get(b.kind);
  const bx = Math.floor(b.x - camX + b.w / 2);
  const by = Math.floor(b.y);
  const blink = b.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0;

  ctx.save();
  if (blink) ctx.globalAlpha = 0.55;
  ctx.translate(bx, by);
  ctx.scale(b.facing, 1);

  if (custom) {
    // Draw red crush landing zone indicator when Lena winds up or leaps
    if (b.kind === 'lena' && (b.phase === 'windup' || b.phase === 'leap') && b.targetX !== undefined) {
      ctx.restore();
      const tx = b.targetX - camX + b.w / 2;
      const ty = by + b.h;
      const pulse = 0.35 + Math.abs(Math.sin(time * 12)) * 0.35;
      ctx.save();
      ctx.fillStyle = `rgba(244, 63, 94, ${pulse})`;
      ctx.beginPath();
      ctx.ellipse(tx, ty, 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fda4af';
      ctx.stroke();
      ctx.restore();

      ctx.save();
      if (blink) ctx.globalAlpha = 0.55;
      ctx.translate(bx, by);
      ctx.scale(b.facing, 1);
    }

    const targetH = b.kind === 'lena' ? 88 : 70;
    const scale = targetH / custom.naturalHeight;
    const dw = custom.naturalWidth * scale;

    if (b.phase2) {
      const auraColor =
        b.kind === 'yulia'
          ? 'rgba(244, 63, 94, 0.36)'
          : b.kind === 'lena'
            ? 'rgba(251, 146, 60, 0.36)'
            : 'rgba(56, 189, 248, 0.36)';
      const cy = b.h - targetH * 0.48;
      const rad = (b.kind === 'lena' ? 46 : 36) + Math.sin(time * 8) * 3;
      const aura = ctx.createRadialGradient(0, cy, 4, 0, cy, rad);
      aura.addColorStop(0, auraColor);
      aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, cy, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fde68a';
      for (let s = 0; s < 4; s++) {
        const a = time * 4 + (s * Math.PI) / 2;
        ctx.fillRect(Math.cos(a) * rad * 0.68 - 1.5, cy + Math.sin(a) * rad * 0.68 - 1.5, 3, 3);
      }

      // Rotating Manhwa Phase-2 magic sigil ring beneath boss
      const rx = b.kind === 'lena' ? 34 : 24;
      ctx.save();
      ctx.translate(0, b.h);
      ctx.strokeStyle = b.kind === 'anton' ? 'rgba(125, 211, 252, 0.72)' : 'rgba(253, 224, 71, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = -time * 28;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.lineWidth = 1;
    }

    if (b.phase === 'windup' || b.phase === 'charge') {
      const cy = b.h - targetH * 0.48;
      const warnColor =
        b.phase === 'charge' ? '#fde047' : b.kind === 'yulia' ? '#ff6b9d' : '#fb7185';
      ctx.strokeStyle = warnColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, cy, 24 + Math.abs(Math.sin(time * 14)) * 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    const stride = Math.sin(time * 7 + b.x * 0.04);
    const bobY = b.phase === 'windup' || b.phase === 'charge' ? 0 : Math.abs(stride) * -2.5;
    const sx = b.phase === 'windup' ? 1.16 : b.phase === 'charge' ? 1.07 : 1 + stride * 0.03;
    const sy = b.phase === 'windup' ? 0.84 : b.phase === 'charge' ? 0.93 : 1 - stride * 0.03;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, b.h, b.kind === 'lena' ? 28 : 19, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(0, b.h + bobY);
    if (b.phase !== 'windup' && b.phase !== 'charge') ctx.rotate(stride * 0.035);
    ctx.scale(sx, sy);
    ctx.shadowColor = 'rgba(18, 12, 34, 0.48)';
    ctx.shadowBlur = 6;
    if (b.invulnTimer > 0.25) ctx.filter = 'brightness(1.85)';
    ctx.drawImage(custom, -dw / 2, -targetH, dw, targetH);
    ctx.restore();
  } else {
    if (b.kind === 'yulia') {
      // Bright ginger hair + red mini-dress
      ctx.fillStyle = '#d9480f';
      ctx.fillRect(-9, -2, 18, 18);
      ctx.fillStyle = '#f5cbb0';
      ctx.fillRect(-6, 4, 12, 10);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-4, 7, 4, 3);
      ctx.fillRect(1, 7, 4, 3);
      ctx.fillStyle = '#e11d48'; // red mini-dress
      ctx.fillRect(-8, 14, 16, 15);
      ctx.fillStyle = '#f5cbb0';
      ctx.fillRect(-5, 29, 3, 7);
      ctx.fillRect(2, 29, 3, 7);
      ctx.fillStyle = '#111827';
      ctx.fillRect(-5, 35, 4, 5);
      ctx.fillRect(2, 35, 4, 5);
    } else if (b.kind === 'lena') {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-11, 0, 22, 13);
      ctx.fillStyle = '#f8cfb8';
      ctx.fillRect(-7, 4, 14, 11);
      ctx.fillStyle = '#111827';
      ctx.fillRect(-4, 8, 2, 2);
      ctx.fillRect(2, 8, 2, 2);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-16, 15, 32, 25);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-6, 16, 12, 10);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-10, 40, 7, 8);
      ctx.fillRect(3, 40, 7, 8);
    } else {
      ctx.fillStyle = '#4a3222';
      ctx.fillRect(-6, 0, 12, 5);
      ctx.fillStyle = '#f5cbb0';
      ctx.fillRect(-6, 3, 12, 11);
      ctx.fillStyle = '#4a3222';
      ctx.fillRect(-5, 11, 10, 4); // neat beard
      ctx.fillStyle = '#1e3a8a'; // dark navy blazer
      ctx.fillRect(-9, 14, 18, 16);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(-3, 14, 6, 12);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-6, 30, 4, 8);
      ctx.fillRect(2, 30, 4, 8);
    }
    ctx.restore();
  }

  const visualTop = custom ? by + b.h - (b.kind === 'lena' ? 88 : 70) : by;
  ctx.font = '700 9px Nunito, sans-serif';
  const tw = ctx.measureText(b.name).width + 10;
  ctx.fillStyle = 'rgba(15, 12, 28, 0.78)';
  ctx.beginPath();
  ctx.roundRect(Math.floor(bx - tw / 2), visualTop - 16, Math.ceil(tw), 13, 4);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'center';
  ctx.fillText(b.name, bx, visualTop - 6);
  if (b.bubbleText && (b.bubbleTimer ?? 0) > 0) {
    ctx.font = '700 8px Nunito, sans-serif';
    const bw = Math.max(76, Math.ceil(ctx.measureText(b.bubbleText).width) + 14);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(Math.floor(bx - bw / 2), visualTop - 34, bw, 15, 5);
    ctx.fill();
    ctx.fillStyle = '#1e1b2e';
    ctx.fillText(b.bubbleText, bx, visualTop - 24);
  }
  ctx.textAlign = 'left';
}

export function drawPortrait(ctx: CanvasRenderingContext2D, id: string, x: number, y: number): void {
  ctx.fillStyle = '#18142c';
  ctx.fillRect(x, y, 48, 48);
  ctx.strokeStyle = '#a78bfa';
  ctx.strokeRect(x + 0.5, y + 0.5, 47, 47);

  const custom = assets.get(`portrait_${id}`);
  if (custom) {
    ctx.drawImage(custom, x + 2, y + 2, 44, 44);
    return;
  }

  const cx = x + 24;
  const cy = y + 24;
  if (id.startsWith('anya')) {
    ctx.fillStyle = id === 'anya_winter' ? '#6d597a' : '#4a2b1d';
    ctx.fillRect(cx - 13, cy - 16, 26, 28);
    ctx.fillStyle = '#ffd5b8';
    ctx.fillRect(cx - 9, cy - 10, 18, 17);
    ctx.fillStyle = '#1e1b2e';
    ctx.fillRect(cx - 5, cy - 4, 3, 3);
    ctx.fillRect(cx + 2, cy - 4, 3, 3);
    ctx.strokeStyle = '#e2e8f0';
    ctx.strokeRect(cx - 7, cy - 6, 6, 6);
    ctx.strokeRect(cx + 1, cy - 6, 6, 6);
    ctx.fillStyle = id === 'anya_office' ? '#1e293b' : id === 'anya_winter' ? '#374151' : '#8b8aa8';
    ctx.fillRect(cx - 11, cy + 8, 22, 14);
  } else if (id === 'yulia') {
    ctx.fillStyle = '#d9480f';
    ctx.fillRect(cx - 13, cy - 16, 26, 28);
    ctx.fillStyle = '#f5cbb0';
    ctx.fillRect(cx - 9, cy - 10, 18, 16);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(cx - 7, cy - 5, 6, 5);
    ctx.strokeRect(cx + 1, cy - 5, 6, 5);
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(cx - 11, cy + 8, 22, 14);
  } else if (id === 'mama') {
    ctx.fillStyle = '#d9532f'; // curly copper ginger
    ctx.fillRect(cx - 13, cy - 16, 26, 22);
    ctx.fillStyle = '#ffd5b8';
    ctx.fillRect(cx - 9, cy - 10, 18, 16);
    ctx.fillStyle = '#e6ded8';
    ctx.fillRect(cx - 11, cy + 8, 22, 14);
  } else {
    ctx.fillStyle = id === 'lena' ? '#b45309' : id === 'alina' ? '#d4a359' : '#3b2820';
    ctx.fillRect(cx - 12, cy - 15, 24, 18);
    ctx.fillStyle = '#ffd5b8';
    ctx.fillRect(cx - 9, cy - 10, 18, 16);
    ctx.fillStyle = id === 'lena' ? '#18181b' : id === 'anton' ? '#1e3a8a' : '#4f7cac';
    ctx.fillRect(cx - 11, cy + 8, 22, 14);
  }
}
