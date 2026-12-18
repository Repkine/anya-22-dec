import { assets } from '../assets';
import { DialogueBox } from '../dialogue';
import { BossEntity, LevelDef, SaveData, VIEW_H, VIEW_W } from '../types';
import { drawPortrait } from './spriteCharacters';
import { drawSecretIcon } from './spriteEntities';
import { drawAvatarBadge, drawDiamond, drawGlassPanel, drawGlossyHeart } from './uiPrimitives';

export interface HudRect {
  id: 'mute' | 'pause';
  x: number;
  y: number;
  w: number;
  h: number;
}

export function drawHud(
  ctx: CanvasRenderingContext2D,
  hp: number,
  maxHp: number,
  level: LevelDef,
  save: SaveData,
  muted: boolean,
  toastText: string,
  roomLabel?: string,
  shootCd = 0
): HudRect[] {
  // Top-left floating player badge + glossy hearts + Mogatel pill
  drawGlassPanel(ctx, 26, 8, 118, 36, 12);
  const anyaPortrait = assets.get(`portrait_anya_${level.outfit}`) ?? assets.get('portrait_anya_home');
  drawAvatarBadge(ctx, anyaPortrait, 26, 26, 17, '#ff9ebb');

  for (let i = 0; i < maxHp; i++) {
    drawGlossyHeart(ctx, 54 + i * 17, 19, 12, i < hp);
  }

  const ready = shootCd <= 0.02;
  const pillGrad = ctx.createLinearGradient(50, 29, 134, 29);
  pillGrad.addColorStop(0, ready ? 'rgba(255, 107, 157, 0.92)' : 'rgba(92, 62, 118, 0.7)');
  pillGrad.addColorStop(1, ready ? 'rgba(86, 204, 242, 0.92)' : 'rgba(62, 74, 110, 0.7)');
  ctx.fillStyle = pillGrad;
  ctx.beginPath();
  ctx.roundRect(50, 29, 82, 11, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 8px Montserrat, Nunito, sans-serif';
  ctx.fillText('✦ МОГАТЕЛЬ', 60, 37.5);

  // Top-center floating location ribbon
  const titleText = roomLabel ? `${level.title.split(':')[0]} • ${roomLabel}` : level.title;
  ctx.font = '700 11px Montserrat, Nunito, sans-serif';
  const tw = Math.max(176, Math.ceil(ctx.measureText(titleText).width) + 38);
  const tx = Math.floor((VIEW_W - tw) / 2);
  drawGlassPanel(ctx, tx, 8, tw, 24, 12);
  drawDiamond(ctx, tx + 13, 20, 4, '#f7d58b');
  drawDiamond(ctx, tx + tw - 13, 20, 4, '#f7d58b');
  ctx.fillStyle = '#fff5d6';
  ctx.textAlign = 'center';
  ctx.fillText(titleText, VIEW_W / 2, 24);
  ctx.textAlign = 'left';

  // Top-right secret medallions + sound/pause buttons
  drawGlassPanel(ctx, 492, 8, 68, 30, 14);
  level.secretIds.forEach((sid, idx) => {
    const cx = 510 + idx * 32;
    const cy = 23;
    const got = save.secrets[sid];
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fillStyle = got ? 'rgba(247, 213, 139, 0.22)' : 'rgba(15, 10, 28, 0.65)';
    ctx.fill();
    ctx.strokeStyle = got ? '#f7d58b' : 'rgba(167, 139, 250, 0.35)';
    ctx.stroke();

    const sImg = assets.get(`secret_${sid}`);
    if (sImg) {
      ctx.save();
      if (!got) ctx.globalAlpha = 0.26;
      const sc = Math.min(16 / sImg.naturalWidth, 16 / sImg.naturalHeight);
      const dw = sImg.naturalWidth * sc;
      const dh = sImg.naturalHeight * sc;
      ctx.drawImage(sImg, cx - dw / 2, cy - dh / 2, dw, dh);
      ctx.restore();
    } else {
      drawSecretIcon(ctx, sid, cx - 8, cy - 8, got);
    }
  });

  const muteBtn: HudRect = { id: 'mute', x: 568, y: 9, w: 28, h: 28 };
  const pauseBtn: HudRect = { id: 'pause', x: 602, y: 9, w: 28, h: 28 };
  drawGlassPanel(ctx, muteBtn.x, muteBtn.y, muteBtn.w, muteBtn.h, 14);
  drawGlassPanel(ctx, pauseBtn.x, pauseBtn.y, pauseBtn.w, pauseBtn.h, 14);
  ctx.textAlign = 'center';
  ctx.fillStyle = muted ? '#94a3b8' : '#7dd3fc';
  ctx.font = '700 12px Nunito, sans-serif';
  ctx.fillText(muted ? '🔇' : '🔊', muteBtn.x + 14, 27);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '800 10px Nunito, sans-serif';
  ctx.fillText('❚❚', pauseBtn.x + 14, 27);
  ctx.textAlign = 'left';

  if (toastText) {
    ctx.font = '700 11px Nunito, sans-serif';
    const toastW = Math.max(220, Math.ceil(ctx.measureText(toastText).width) + 44);
    const toastX = Math.floor((VIEW_W - toastW) / 2);
    drawGlassPanel(ctx, toastX, 40, toastW, 24, 12, true, '#4ade80');
    drawDiamond(ctx, toastX + 14, 52, 4, '#4ade80');
    drawDiamond(ctx, toastX + toastW - 14, 52, 4, '#4ade80');
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.fillText(toastText, VIEW_W / 2, 56);
    ctx.textAlign = 'left';
  }

  return [muteBtn, pauseBtn];
}

export function drawBossBar(ctx: CanvasRenderingContext2D, bosses: BossEntity[]): void {
  const aliveBosses = bosses.filter((b) => b.alive);
  if (aliveBosses.length === 0) return;

  let y = 38;
  for (const b of aliveBosses) {
    const barW = 220;
    const bx = Math.floor((VIEW_W - barW) / 2) + 8;
    drawGlassPanel(ctx, bx - 10, y, barW + 18, 22, 11, Boolean(b.phase2), '#fde047');
    const bPortrait = assets.get(`portrait_${b.kind}`);
    drawAvatarBadge(ctx, bPortrait, bx - 10, y + 11, 13, b.phase2 ? '#fde047' : '#fb7185');

    ctx.fillStyle = '#fde68a';
    ctx.font = '800 9px Montserrat, Nunito, sans-serif';
    ctx.fillText(b.name, bx + 8, y + 9);
    if (b.phase2) {
      ctx.fillStyle = '#fef08a';
      ctx.font = '800 8px Montserrat, Nunito, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('★ ФАЗА 2', bx + barW - 2, y + 9);
      ctx.textAlign = 'left';
    }

    ctx.fillStyle = 'rgba(15, 10, 28, 0.78)';
    ctx.beginPath();
    ctx.roundRect(bx + 8, y + 12, barW - 10, 6, 3);
    ctx.fill();

    const fillW = Math.floor((b.hp / b.maxHp) * (barW - 10));
    if (fillW > 0) {
      const hpGrad = ctx.createLinearGradient(bx + 8, 0, bx + barW, 0);
      hpGrad.addColorStop(0, b.phase2 ? '#e11d48' : '#ff477e');
      hpGrad.addColorStop(1, b.phase2 ? '#fde047' : '#fb923c');
      ctx.fillStyle = hpGrad;
      ctx.beginPath();
      ctx.roundRect(bx + 8, y + 12, fillW, 6, 3);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(bx + 8 + Math.floor((barW - 10) / 2), y + 12, 1, 6);
    y += 26;
  }
}

export function drawDialogueOverlay(
  ctx: CanvasRenderingContext2D,
  dlg: DialogueBox,
  time = 0,
  hidePortrait = false
): void {
  const line = dlg.currentLine;
  if (!line) return;

  const boxX = hidePortrait ? 28 : 24;
  const boxY = VIEW_H - (hidePortrait ? 64 : 78);
  const boxW = hidePortrait ? VIEW_W - 56 : VIEW_W - 48;
  const boxH = hidePortrait ? 54 : 66;

  drawGlassPanel(ctx, boxX, boxY, boxW, boxH, 10, false);

  let textX = boxX + 22;
  if (!hidePortrait) {
    const custom =
      assets.get(`portrait_${line.portrait}`) ??
      (line.portrait.startsWith('anya') ? assets.get('portrait_anya_home') : null);
    if (custom) {
      const maxW = 112;
      const maxH = 116;
      const scale = Math.min(maxW / custom.naturalWidth, maxH / custom.naturalHeight);
      const dw = custom.naturalWidth * scale;
      const dh = custom.naturalHeight * scale;
      ctx.drawImage(custom, boxX + 8 + (maxW - dw) / 2, boxY + boxH - dh - 2, dw, dh);
      textX = boxX + 128;
    } else {
      drawPortrait(ctx, line.portrait, boxX + 18, boxY + 9);
      textX = boxX + 78;
    }
  }

  // Overlapping Genshin-style nameplate badge
  ctx.font = '800 12px Montserrat, Nunito, sans-serif';
  const nameW = Math.max(82, Math.ceil(ctx.measureText(line.speaker).width) + 28);
  const nameY = boxY - 12;
  drawGlassPanel(ctx, textX - 6, nameY, nameW, 22, 11, true, '#f7d58b');
  drawDiamond(ctx, textX + 5, nameY + 11, 3.5, '#f7d58b');
  ctx.fillStyle = '#fff5d6';
  ctx.fillText(line.speaker, textX + 13, nameY + 15);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 12px Nunito, sans-serif';
  const wrapped = wrapText(ctx, dlg.visibleText, boxX + boxW - textX - 28);
  const rowStartY = boxY + (hidePortrait ? 22 : 26);
  const rowStep = hidePortrait ? 13 : 14;
  wrapped.slice(0, 3).forEach((row, i) => {
    ctx.fillText(row, textX, rowStartY + i * rowStep);
  });

  if (dlg.isLineFinished) {
    const bob = Math.sin(time * 5) * 1.5;
    drawDiamond(ctx, boxX + boxW - 18, boxY + boxH - 14 + bob, 4.5, '#f7d58b');
  }
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
