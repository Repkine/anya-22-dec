import { assets } from '../assets';
import { GROUND_Y, Platform, RoomZone, ThemeKind, VIEW_H, VIEW_W } from '../types';

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  theme: ThemeKind,
  camX: number,
  time: number,
  rooms?: RoomZone[]
): boolean {
  if (rooms && rooms.length > 0) {
    let drewAny = false;
    for (let i = 0; i < rooms.length; i++) {
      const rm = rooms[i];
      const rx = rm.startX - camX;
      const rw = rm.endX - rm.startX;
      if (rx + rw < -16 || rx > VIEW_W + 16) continue;

      const bg = assets.get(rm.bgKey);
      if (bg) {
        drewAny = true;
        // Soften background depth-of-field so sharp foreground sprites & platforms pop clearly
        ctx.save();
        ctx.beginPath();
        ctx.rect(rx, 0, rw, VIEW_H);
        ctx.clip();
        const naturalRatio = bg.naturalWidth / bg.naturalHeight;
        const fitW = Math.max(rw, VIEW_H * naturalRatio);
        const maxShift = fitW - rw;
        const progress = Math.max(0, Math.min(1, (camX - rm.startX + VIEW_W * 0.4) / Math.max(1, rw)));
        const drawX = rx - progress * maxShift * 0.5;
        ctx.drawImage(bg, drawX, 0, fitW, VIEW_H);
        ctx.fillStyle = 'rgba(22, 16, 38, 0.11)';
        ctx.fillRect(rx, 0, rw, VIEW_H);
        ctx.restore();
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.rect(rx, 0, rw, VIEW_H);
        ctx.clip();
        if (theme === 'home') drawHomeBg(ctx, camX);
        else if (theme === 'office') drawOfficeBg(ctx, camX, time);
        else drawWinterBg(ctx, camX, time);
        ctx.restore();
      }

      // Clean architectural doorway column / lamppost pillar separating adjacent zones
      if (i > 0) {
        const divX = Math.floor(rx - 6);
        if (divX > -20 && divX < VIEW_W + 20) {
          ctx.fillStyle = theme === 'office' ? '#475569' : theme === 'winter' ? '#64748b' : '#d6ccc2';
          ctx.fillRect(divX, 0, 12, VIEW_H);
          ctx.fillStyle = theme === 'office' ? '#94a3b8' : theme === 'winter' ? '#cbd5e1' : '#b0a294';
          ctx.fillRect(divX, 0, 2, VIEW_H);
          ctx.fillRect(divX + 10, 0, 2, VIEW_H);
        }
      }
    }
    if (theme === 'home') {
      ctx.save();
      for (let s = 0; s < 3; s++) {
        const bx = ((s * 240 - camX * 0.25) % (VIEW_W + 220) + VIEW_W + 220) % (VIEW_W + 220) - 80;
        const beam = ctx.createLinearGradient(bx, 0, bx + 95, GROUND_Y);
        beam.addColorStop(0, 'rgba(255, 244, 200, 0.09)');
        beam.addColorStop(1, 'rgba(255, 244, 200, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 76, 0);
        ctx.lineTo(bx + 152, GROUND_Y);
        ctx.lineTo(bx + 34, GROUND_Y);
        ctx.closePath();
        ctx.fill();
      }
      for (let d = 0; d < 16; d++) {
        const dx = ((d * 67 + time * 8 - camX * 0.45) % VIEW_W + VIEW_W) % VIEW_W;
        const dy = (d * 39 + Math.sin(time * 1.4 + d) * 14 + VIEW_H) % (GROUND_Y - 24);
        ctx.fillStyle = `rgba(255, 248, 214, ${0.28 + 0.22 * Math.sin(time * 2.5 + d)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, d % 3 === 0 ? 1.5 : 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (theme === 'office') {
      ctx.save();
      for (let m = 0; m < 10; m++) {
        const mx = ((m * 118 - camX * 0.72) % (VIEW_W + 120) + VIEW_W + 120) % (VIEW_W + 120) - 40;
        const my = 72 + (m % 3) * 34;
        const pulse = 0.25 + 0.35 * Math.sin(time * 3.2 + m * 1.1);
        ctx.fillStyle = m % 2 === 0 ? `rgba(56, 189, 248, ${pulse})` : `rgba(110, 231, 183, ${pulse})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (theme === 'winter') {
      ctx.save();
      // Twinkling warm golden & rose festive street lights
      for (let l = 0; l < 14; l++) {
        const lx = ((l * 96 - camX * 0.65) % (VIEW_W + 100) + VIEW_W + 100) % (VIEW_W + 100) - 30;
        const ly = 96 + (l % 4) * 26;
        const alpha = 0.22 + 0.24 * Math.sin(time * 3.6 + l * 1.3);
        ctx.fillStyle = l % 2 === 0 ? `rgba(253, 224, 71, ${alpha})` : `rgba(255, 158, 187, ${alpha})`;
        ctx.beginPath();
        ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Dual-layer parallax snowfall
      ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
      for (let i = 0; i < 24; i++) {
        const sx =
          ((i * 89 + time * (10 + (i % 3) * 4) - camX * 0.28) % (VIEW_W + 20) + VIEW_W + 20) % (VIEW_W + 20) - 10;
        const sy = (i * 53 + time * (14 + (i % 4) * 5)) % VIEW_H;
        ctx.beginPath();
        ctx.arc(sx, sy, 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(241, 245, 249, 0.82)';
      for (let i = 0; i < 42; i++) {
        const sx =
          ((i * 73 + time * (18 + (i % 4) * 7) - camX * 0.55) % (VIEW_W + 20) + VIEW_W + 20) % (VIEW_W + 20) - 10;
        const sy = (i * 47 + time * (26 + (i % 5) * 8)) % VIEW_H;
        const r = i % 3 === 0 ? 2 : 1.3;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    return drewAny;
  }

  const customBg = assets.get(`bg_${theme}`);
  if (customBg) {
    drawParallaxCover(ctx, customBg, camX, 0.35);
    return true;
  }

  if (theme === 'home') drawHomeBg(ctx, camX);
  else if (theme === 'office') drawOfficeBg(ctx, camX, time);
  else drawWinterBg(ctx, camX, time);
  return false;
}

function drawParallaxCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  camX: number,
  factor: number
): void {
  const scale = VIEW_H / img.naturalHeight;
  const dw = Math.max(VIEW_W, img.naturalWidth * scale);
  const period = dw * 2;
  const shift = ((camX * factor) % period + period) % period;
  const startX = -shift;

  ctx.save();
  for (let tileIdx = 0; tileIdx < 3; tileIdx++) {
    const tx = startX + tileIdx * dw;
    if (tx > VIEW_W || tx + dw < 0) continue;
    if (tileIdx % 2 === 1) {
      ctx.save();
      ctx.translate(tx + dw, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, dw, VIEW_H);
      ctx.restore();
    } else {
      ctx.drawImage(img, tx, 0, dw, VIEW_H);
    }
  }
  ctx.fillStyle = 'rgba(22, 16, 38, 0.11)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
}

function drawHomeBg(ctx: CanvasRenderingContext2D, camX: number): void {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#f4efe9');
  grad.addColorStop(1, '#dfd4c7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const bedX = 140 - camX;
  if (bedX > -220 && bedX < VIEW_W + 40) {
    ctx.fillStyle = '#d6c8b8';
    ctx.fillRect(bedX + 18, GROUND_Y - 36, 92, 36);
  }
}

function drawOfficeBg(ctx: CanvasRenderingContext2D, camX: number, time: number): void {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#172236');
  grad.addColorStop(1, '#263956');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  const p = -Math.floor(camX * 0.45);
  for (let i = 0; i < 8; i++) {
    const wx = p + i * 260 + 36;
    if (wx < -160 || wx > VIEW_W + 40) continue;
    ctx.fillStyle = '#111a2b';
    ctx.fillRect(wx, 44, 148, 120);
    ctx.fillStyle = '#3b597d';
    ctx.fillRect(wx + 5, 49, 66, 110);
    ctx.fillRect(wx + 77, 49, 66, 110);
  }

  const nmhX = 160 - Math.floor(camX * 0.8);
  if (nmhX > -280 && nmhX < VIEW_W + 40) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(nmhX, 56, 226, 44);
    ctx.fillStyle = '#6ee7b7';
    ctx.fillRect(nmhX + 10, 62, 40, 12);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(nmhX + 10, 72, 40, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Nunito, sans-serif';
    ctx.fillText('NMH', nmhX + 16, 87);
    ctx.fillStyle = '#0284c7';
    ctx.font = 'bold 10px Nunito, sans-serif';
    ctx.fillText('NEWS MEDIA HOLDING', nmhX + 58, 82);
  }

  const boards = [
    { x: 760, title: 'MASH • SHOT', color: '#ef4444' },
    { x: 1420, title: 'LIFE • SUPER', color: '#ec4899' },
    { x: 2140, title: 'ПРОЕКТ КАРТА', color: '#22c55e' },
    { x: 2740, title: 'TG-БОТЫ 24/7', color: '#38bdf8' }
  ];
  for (const b of boards) {
    const bx = b.x - Math.floor(camX * 0.85);
    if (bx < -160 || bx > VIEW_W + 40) continue;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bx, 76, 130, 56);
    ctx.strokeStyle = b.color;
    ctx.strokeRect(bx + 0.5, 76.5, 129, 55);
    ctx.fillStyle = b.color;
    ctx.font = 'bold 10px Nunito, sans-serif';
    ctx.fillText(b.title, bx + 12, 96);
    ctx.fillStyle = Math.floor(time * 3) % 2 === 0 ? '#4ade80' : '#facc15';
    ctx.fillRect(bx + 16, 114, 18, 12);
    ctx.fillRect(bx + 44, 106, 18, 20);
    ctx.fillRect(bx + 72, 110, 18, 16);
  }
}

function drawWinterBg(ctx: CanvasRenderingContext2D, camX: number, time: number): void {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#091124');
  grad.addColorStop(1, '#1b2b4e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(540 - camX * 0.03, 56, 18, 0, Math.PI * 2);
  ctx.fill();

  const trainX = ((time * 85 - camX * 0.25) % (VIEW_W + 260)) - 200;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 184, VIEW_W, 8);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(Math.floor(trainX), 168, 120, 16);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(Math.floor(trainX), 178, 120, 4);

  const p = -Math.floor(camX * 0.38);
  for (let i = 0; i < 16; i++) {
    const bx = p + i * 115;
    if (bx < -120 || bx > VIEW_W + 30) continue;
    const bh = 95 + ((i * 43) % 70);
    ctx.fillStyle = i % 2 === 0 ? '#162038' : '#241c2f';
    ctx.fillRect(bx, GROUND_Y - bh, 88, bh);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(bx, GROUND_Y - bh, 88, 4);
    ctx.fillStyle = '#fde047';
    for (let wy = GROUND_Y - bh + 16; wy < GROUND_Y - 22; wy += 20) {
      if ((i + wy) % 3 !== 0) ctx.fillRect(bx + 14, wy, 12, 12);
      if ((i + wy) % 2 === 0) ctx.fillRect(bx + 54, wy, 12, 12);
    }
  }

  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  for (let i = 0; i < 60; i++) {
    const sx = ((i * 61 + time * (22 + (i % 4) * 8) - camX * 0.6) % (VIEW_W + 20) + VIEW_W + 20) % (VIEW_W + 20) - 10;
    const sy = (i * 41 + time * (32 + (i % 5) * 9)) % VIEW_H;
    ctx.fillRect(Math.floor(sx), Math.floor(sy), 2, 2);
  }
}

export function drawCheckpoint(ctx: CanvasRenderingContext2D, x: number, camX: number, active: boolean): void {
  const sx = Math.floor(x - camX);
  if (sx < -30 || sx > VIEW_W + 30) return;
  ctx.fillStyle = '#475569';
  ctx.fillRect(sx, GROUND_Y - 46, 3, 46);
  ctx.fillStyle = active ? '#22c55e' : '#f43f5e';
  ctx.beginPath();
  ctx.roundRect(sx + 3, GROUND_Y - 46, 26, 15, 4);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 8px Nunito, sans-serif';
  ctx.fillText(active ? 'OK!' : 'CP', sx + 8, GROUND_Y - 35);
}

export function drawPlatforms(
  ctx: CanvasRenderingContext2D,
  platforms: Platform[],
  theme: ThemeKind,
  camX: number,
  playerX: number,
  playerY: number,
  hasHdBg = false
): void {
  for (const p of platforms) {
    const x = Math.floor(p.x - camX);
    if (x + p.w < -24 || x > VIEW_W + 24) continue;

    if (p.prop === 'bg_surface') {
      const topColor =
        theme === 'winter'
          ? 'rgba(224, 242, 254, 0.82)'
          : theme === 'office'
            ? 'rgba(110, 231, 183, 0.78)'
            : 'rgba(255, 244, 206, 0.82)';
      const glowColor =
        theme === 'winter'
          ? 'rgba(186, 230, 253, 0.18)'
          : theme === 'office'
            ? 'rgba(110, 231, 183, 0.16)'
            : 'rgba(253, 230, 138, 0.18)';

      const halo = ctx.createLinearGradient(0, p.y - 4, 0, p.y + 4);
      halo.addColorStop(0, 'rgba(255, 255, 255, 0)');
      halo.addColorStop(0.5, glowColor);
      halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x + 4, p.y - 4, p.w - 8, 8);

      const lineGrad = ctx.createLinearGradient(x + 4, 0, x + p.w - 4, 0);
      lineGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lineGrad.addColorStop(0.15, topColor);
      lineGrad.addColorStop(0.85, topColor);
      lineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = lineGrad;
      ctx.fillRect(x + 4, p.y, p.w - 8, 2);

      ctx.fillStyle = topColor;
      for (const f of [0.22, 0.5, 0.78]) {
        ctx.fillRect(Math.floor(x + p.w * f), p.y - 2, 2, 2);
      }
      continue;
    }

    if (p.prop) {
      const propImg = assets.get(`prop_${p.prop}`);
      if (propImg) {
        if (p.prop === 'curtain' || p.prop === 'office_partition' || p.prop === 'winter_snowbank') {
          const near = Math.abs(playerX - p.x) < 62 && Math.abs(playerY - p.y) < 110;
          ctx.save();
          ctx.globalAlpha = near ? 0.25 : 0.94;
          const dw = (p.h / propImg.naturalHeight) * propImg.naturalWidth;
          ctx.drawImage(propImg, x + p.w / 2 - dw / 2, p.y, dw, p.h);
          ctx.restore();
          continue;
        }
        if (p.prop === 'ottoman' || p.prop === 'office_sofa' || p.prop === 'office_cabinet' || p.prop === 'winter_bench') {
          const th = Math.max(36, GROUND_Y - p.y + 4);
          ctx.fillStyle = 'rgba(16, 10, 32, 0.42)';
          ctx.beginPath();
          ctx.ellipse(x + p.w / 2, GROUND_Y + 2, p.w * 0.48, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(propImg, x - 4, p.y - 2, p.w + 8, th);
          ctx.fillStyle =
            p.prop === 'ottoman'
              ? 'rgba(255, 245, 205, 0.72)'
              : p.prop === 'winter_bench'
                ? 'rgba(224, 242, 254, 0.82)'
                : 'rgba(167, 243, 208, 0.75)';
          ctx.fillRect(x + 4, p.y, p.w - 8, 2);
          continue;
        }
        if (p.prop === 'hanging_home' || p.prop === 'hanging_office') {
          const leftCableX = x + 12;
          const rightCableX = x + p.w - 12;
          const coneGrad = ctx.createLinearGradient(0, p.y + 8, 0, Math.min(GROUND_Y, p.y + 115));
          coneGrad.addColorStop(
            0,
            p.prop === 'hanging_home' ? 'rgba(253, 230, 138, 0.14)' : 'rgba(186, 230, 253, 0.12)'
          );
          coneGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = coneGrad;
          ctx.beginPath();
          ctx.moveTo(x + 6, p.y + 8);
          ctx.lineTo(x + p.w - 6, p.y + 8);
          ctx.lineTo(x + p.w + 18, Math.min(GROUND_Y, p.y + 115));
          ctx.lineTo(x - 18, Math.min(GROUND_Y, p.y + 115));
          ctx.closePath();
          ctx.fill();

          for (const cx of [leftCableX, rightCableX]) {
            ctx.fillStyle = '#475569';
            ctx.fillRect(cx - 4, 0, 8, 4);
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(cx, 0);
            ctx.lineTo(cx, p.y + 4);
            ctx.stroke();
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(cx, 0);
            ctx.lineTo(cx, p.y + 4);
            ctx.stroke();
          }
          ctx.lineWidth = 1;

          const dh = (p.w / propImg.naturalWidth) * propImg.naturalHeight;
          ctx.save();
          ctx.shadowColor = 'rgba(18, 12, 34, 0.42)';
          ctx.shadowBlur = 8;
          ctx.drawImage(propImg, x, p.y - dh * 0.25, p.w, dh);
          ctx.restore();
          ctx.fillStyle =
            p.prop === 'hanging_office' ? 'rgba(167, 243, 208, 0.8)' : 'rgba(255, 248, 214, 0.78)';
          ctx.fillRect(x + 4, p.y, p.w - 8, 1.5);
          continue;
        }
        if (p.prop === 'winter_pergola' || p.prop === 'winter_canopy' || p.prop === 'office_shelf') {
          const isOffice = p.prop === 'office_shelf';
          const postW = isOffice ? 3.5 : 4;
          const postH = Math.max(10, GROUND_Y - (p.y + 4));
          for (const px of [x + 9, x + p.w - 9]) {
            ctx.fillStyle = isOffice ? '#64748b' : '#1e293b';
            ctx.fillRect(px - postW / 2, p.y + 4, postW, postH);
            ctx.fillStyle = isOffice ? '#cbd5e1' : '#475569';
            ctx.fillRect(px - postW / 2, p.y + 4, 1.2, postH);
            ctx.fillStyle = isOffice ? '#475569' : '#0f172a';
            ctx.fillRect(px - 6, GROUND_Y - 3, 12, 4);
          }
        } else {
          // Solid-wall bookshelves & kitchen shelves: neat metal L-brackets anchored into wall
          for (const bx of [x + 12, x + p.w - 15]) {
            ctx.fillStyle = '#3f2e26';
            ctx.fillRect(bx, p.y + 2, 3, 14);
            ctx.fillStyle = '#785a46';
            ctx.fillRect(bx, p.y + 2, 8, 3);
          }
        }

        const dh = (p.w / propImg.naturalWidth) * propImg.naturalHeight;
        const topOffset =
          p.prop === 'shelf_books' || p.prop === 'office_shelf'
            ? dh * 0.72
            : p.prop === 'winter_pergola'
              ? dh * 0.28
              : dh * 0.48;
        ctx.save();
        ctx.shadowColor = 'rgba(18, 12, 34, 0.46)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 5;
        ctx.drawImage(propImg, x, p.y - topOffset, p.w, dh);
        ctx.restore();
        ctx.fillStyle =
          p.prop === 'office_shelf'
            ? 'rgba(167, 243, 208, 0.8)'
            : p.prop === 'winter_canopy' || p.prop === 'winter_pergola'
              ? 'rgba(224, 242, 254, 0.85)'
              : 'rgba(255, 248, 214, 0.78)';
        ctx.fillRect(x + 3, p.y, p.w - 6, 1.5);
        continue;
      }
    }

    if (p.kind === 'fake_wall') {
      const near = Math.abs(playerX - p.x) < 52 && Math.abs(playerY - p.y) < 100;
      ctx.save();
      ctx.globalAlpha = near ? 0.25 : 0.88;
      ctx.fillStyle = theme === 'home' ? '#d4beaa' : theme === 'office' ? '#475569' : '#94a3b8';
      ctx.beginPath();
      ctx.roundRect(x, p.y, p.w, p.h, 3);
      ctx.fill();
      ctx.restore();
      continue;
    }

    if (p.kind === 'ice') {
      if (hasHdBg) {
        const ig = ctx.createLinearGradient(0, p.y, 0, VIEW_H);
        ig.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
        ig.addColorStop(1, 'rgba(14, 116, 144, 0.68)');
        ctx.fillStyle = ig;
        ctx.fillRect(x, p.y, p.w, p.h);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(x, p.y, p.w, 3);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
        for (let sx = x + 16; sx < x + p.w - 18; sx += 54) {
          ctx.fillRect(sx, p.y + 6, 16, 2);
          ctx.fillRect(sx + 20, p.y + 11, 10, 2);
        }
      } else {
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(x, p.y, p.w, p.h);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(x, p.y, p.w, 5);
      }
      continue;
    }

    if (p.kind === 'oneway') {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.roundRect(x + 2, p.y + 3, p.w, p.h, 4);
      ctx.fill();
      ctx.fillStyle = theme === 'home' ? '#b8895c' : theme === 'office' ? '#64748b' : '#94a3b8';
      ctx.beginPath();
      ctx.roundRect(x, p.y, p.w, p.h, 4);
      ctx.fill();
      continue;
    }

    if (hasHdBg && (theme === 'home' || theme === 'office' || theme === 'winter')) {
      const fg = ctx.createLinearGradient(0, p.y, 0, VIEW_H);
      fg.addColorStop(
        0,
        theme === 'office'
          ? 'rgba(30, 41, 59, 0.36)'
          : theme === 'winter'
            ? 'rgba(15, 23, 42, 0.42)'
            : 'rgba(64, 42, 26, 0.34)'
      );
      fg.addColorStop(
        1,
        theme === 'office'
          ? 'rgba(15, 23, 42, 0.65)'
          : theme === 'winter'
            ? 'rgba(10, 14, 30, 0.72)'
            : 'rgba(22, 14, 34, 0.62)'
      );
      ctx.fillStyle = fg;
      ctx.fillRect(x, p.y, p.w, p.h);
      ctx.fillStyle =
        theme === 'office'
          ? 'rgba(110, 231, 183, 0.78)'
          : theme === 'winter'
            ? 'rgba(241, 245, 249, 0.85)'
            : 'rgba(255, 232, 186, 0.72)';
      ctx.fillRect(x, p.y, p.w, 2);
      ctx.fillStyle = 'rgba(26, 16, 40, 0.45)';
      ctx.fillRect(x, p.y + 2, p.w, 2);
      continue;
    }

    if (theme === 'home') {
      ctx.fillStyle = '#8b5e34';
      ctx.fillRect(x, p.y, p.w, p.h);
      ctx.fillStyle = '#c89b6e';
      ctx.fillRect(x, p.y, p.w, 6);
    } else if (theme === 'office') {
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, p.y, p.w, p.h);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x, p.y, p.w, 5);
    } else {
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, p.y, p.w, p.h);
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(x, p.y, p.w, 6);
    }
  }
}
