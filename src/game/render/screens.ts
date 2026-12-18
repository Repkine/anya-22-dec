import { assets } from '../assets';
import { ALL_SECRETS, LEVELS, SECRET_META } from '../levels';
import { LevelId, SaveData, SecretId, VIEW_H, VIEW_W } from '../types';
import { drawSecretIcon } from './spriteEntities';
import { drawDiamond, drawGlassPanel, drawKeycap } from './uiPrimitives';

export interface MenuRect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function drawMenuScreen(
  ctx: CanvasRenderingContext2D,
  selected: number,
  time: number,
  save?: SaveData
): MenuRect[] {
  ctx.fillStyle = '#140b24';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  const cover = assets.get('cg_menu_cover') ?? assets.get('cg_prologue_1') ?? assets.get('bg_home');
  if (cover) {
    ctx.save();
    const scale = Math.max(VIEW_W / cover.naturalWidth, VIEW_H / cover.naturalHeight);
    const dw = cover.naturalWidth * scale;
    const dh = cover.naturalHeight * scale;
    ctx.drawImage(cover, (VIEW_W - dw) / 2, (VIEW_H - dh) / 2, dw, dh);
    ctx.restore();
  }

  // Rich plum-velvet left-to-right gradient wash so left typography & menu buttons pop
  const wash = ctx.createLinearGradient(0, 0, VIEW_W, 0);
  wash.addColorStop(0, 'rgba(18, 9, 34, 0.94)');
  wash.addColorStop(0.4, 'rgba(22, 11, 38, 0.82)');
  wash.addColorStop(0.56, 'rgba(24, 12, 42, 0.25)');
  wash.addColorStop(1, 'rgba(20, 10, 34, 0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Ornate baroque gold hairline double border + corner diamonds
  ctx.strokeStyle = 'rgba(247, 213, 139, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(8.5, 8.5, VIEW_W - 17, VIEW_H - 17);
  ctx.strokeStyle = 'rgba(255, 158, 187, 0.24)';
  ctx.lineWidth = 1;
  ctx.strokeRect(12.5, 12.5, VIEW_W - 25, VIEW_H - 25);
  for (const [cx, cy] of [
    [8.5, 8.5],
    [VIEW_W - 8.5, 8.5],
    [8.5, VIEW_H - 8.5],
    [VIEW_W - 8.5, VIEW_H - 8.5]
  ]) {
    drawDiamond(ctx, cx, cy, 4.5, '#f7d58b');
  }

  // Drifting crimson rose petals & golden sparkles
  for (let i = 0; i < 24; i++) {
    const sx = (i * 89 + time * (10 + (i % 3) * 4) + Math.sin(time * 2 + i) * 10) % VIEW_W;
    const sy = (i * 47 + time * (14 + (i % 4) * 4)) % VIEW_H;
    ctx.save();
    if (i % 3 === 0) {
      ctx.fillStyle = 'rgba(253, 230, 138, 0.72)';
      ctx.beginPath();
      ctx.arc(sx, sy, 1.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.translate(sx, sy);
      ctx.rotate(time * 1.4 + i);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 113, 133, 0.72)' : 'rgba(255, 158, 187, 0.65)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.2, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Left Villainess Manhwa title lockup
  const badgeText = '22 ДЕКАБРЯ • Прекрасный день для злодейки';
  ctx.font = '800 9.5px Montserrat, Nunito, sans-serif';
  const badgeW = Math.max(236, Math.ceil(ctx.measureText(badgeText).width) + 38);
  drawGlassPanel(ctx, 42, 26, badgeW, 22, 11, true, '#ff9ebb');
  drawDiamond(ctx, 56, 37, 4, '#ff9ebb');
  ctx.fillStyle = '#ffe5f1';
  ctx.fillText(badgeText, 68, 40.5);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#f7d58b';
  ctx.font = '800 12px Montserrat, Nunito, sans-serif';
  ctx.fillText('ЕДИНСТВЕННЫЙ КОНЕЦ', 44, 68);

  const titleGrad = ctx.createLinearGradient(44, 72, 280, 96);
  titleGrad.addColorStop(0, '#fde68a');
  titleGrad.addColorStop(1, '#ff9ebb');
  ctx.fillStyle = titleGrad;
  ctx.font = '800 24px Montserrat, Nunito, sans-serif';
  ctx.fillText('ЗЛОДЕЙКИ —', 44, 94);

  ctx.fillStyle = '#fff7e0';
  ctx.font = '800 16px Montserrat, Nunito, sans-serif';
  ctx.fillText('ОДИН ОБЫЧНЫЙ ДЕНЬ', 44, 115);

  ctx.fillStyle = '#fbcfe8';
  ctx.font = '600 9.5px Nunito, sans-serif';
  ctx.fillText('«Я переродилась аналитиком — пора всех могнуть!»', 44, 132);
  ctx.restore();

  const foundCount = save ? ALL_SECRETS.filter((s) => save.secrets[s]).length : 0;
  const items = [
    { id: 'start', label: 'Начать историю' },
    { id: 'levels', label: 'Выбор главы' },
    { id: 'collection', label: `Сокровища (${foundCount}/6)` }
  ];

  const rects: MenuRect[] = [];
  items.forEach((item, i) => {
    const active = selected === i;
    const bw = 270;
    const bh = 38;
    const bx = active ? 50 : 42;
    const by = 152 + i * 46;
    drawGlassPanel(ctx, bx, by, bw, bh, 12, active, '#f7d58b');
    if (active) drawDiamond(ctx, bx + 18, by + 19, 5, '#f7d58b');
    ctx.fillStyle = active ? '#fff7e0' : '#cbd5e1';
    ctx.font = '700 13px Nunito, sans-serif';
    ctx.fillText(item.label, bx + (active ? 32 : 20), by + 23);
    rects.push({ id: item.id, x: bx, y: by, w: bw, h: bh });
  });

  // Bottom keycap controls bar
  drawGlassPanel(ctx, 42, 310, 374, 30, 10);
  let kx = 54;
  const hints: [string, string][] = [
    ['A / D', 'Бег'],
    ['Пробел', 'Прыжок'],
    ['Z / ЛКМ', 'Могатель'],
    ['M', 'Звук']
  ];
  for (const [k, label] of hints) {
    const kw = drawKeycap(ctx, kx, 317, k);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 10px Nunito, sans-serif';
    ctx.fillText(label, kx + kw + 5, 328);
    kx += kw + ctx.measureText(label).width + 16;
  }

  // Top-right Reset Save button
  const resetRect: MenuRect = { id: 'reset_save', x: 530, y: 18, w: 92, h: 24 };
  drawGlassPanel(ctx, resetRect.x, resetRect.y, resetRect.w, resetRect.h, 12);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 10px Nunito, sans-serif';
  ctx.fillText('↺ Сброс', resetRect.x + 46, resetRect.y + 16);
  ctx.textAlign = 'left';
  rects.push(resetRect);

  return rects;
}

export function drawLevelSelect(
  ctx: CanvasRenderingContext2D,
  selected: number,
  save: SaveData
): MenuRect[] {
  const bg = assets.get('cg_prologue_1') ?? assets.get('bg_home');
  if (bg) {
    ctx.drawImage(bg, 0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = 'rgba(14, 10, 28, 0.68)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  } else {
    ctx.fillStyle = '#151026';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff5d6';
  ctx.font = '800 18px Montserrat, Nunito, sans-serif';
  ctx.fillText('ВЫБОР ГЛАВЫ', VIEW_W / 2, 40);
  drawDiamond(ctx, VIEW_W / 2 - 96, 34, 4.5, '#f7d58b');
  drawDiamond(ctx, VIEW_W / 2 + 96, 34, 4.5, '#f7d58b');
  ctx.textAlign = 'left';

  const rects: MenuRect[] = [];
  const ids: LevelId[] = [1, 2, 3];
  ids.forEach((id, idx) => {
    const lv = LEVELS[id];
    const bx = 82;
    const by = 64 + idx * 68;
    const bw = 476;
    const bh = 56;
    const active = selected === idx;
    drawGlassPanel(ctx, bx, by, bw, bh, 12, active, '#ff9ebb');

    // Subtle bg preview strip on right inside card
    const preview = assets.get(`bg_${lv.theme}`);
    if (preview) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx + 260, by + 2, bw - 262, bh - 4, 10);
      ctx.clip();
      ctx.globalAlpha = 0.38;
      ctx.drawImage(preview, bx + 250, by - 20, 240, 135);
      ctx.restore();
    }

    if (active) drawDiamond(ctx, bx + 16, by + 28, 4.5, '#f7d58b');
    ctx.fillStyle = '#fff7e0';
    ctx.font = '800 13px Montserrat, Nunito, sans-serif';
    ctx.fillText(lv.title, bx + 30, by + 23);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 11px Nunito, sans-serif';
    ctx.fillText(lv.subtitle, bx + 30, by + 42);

    const secFound = lv.secretIds.filter((s) => save.secrets[s]).length;
    ctx.fillStyle = secFound === 2 ? '#4ade80' : '#fde68a';
    ctx.font = '700 11px Nunito, sans-serif';
    ctx.fillText(`Секреты: ${secFound}/2`, bx + bw - 104, by + 23);
    if (save.noHitClears[id]) {
      ctx.fillStyle = '#ff9ebb';
      ctx.fillText('★ Без урона', bx + bw - 104, by + 42);
    }
    rects.push({ id: `lv_${id}`, x: bx, y: by, w: bw, h: bh });
  });

  const backRect: MenuRect = { id: 'back', x: 245, y: 288, w: 150, h: 36 };
  drawGlassPanel(ctx, backRect.x, backRect.y, backRect.w, backRect.h, 12, selected === 3);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff5d6';
  ctx.font = '700 12px Nunito, sans-serif';
  ctx.fillText('Назад (Esc)', VIEW_W / 2, backRect.y + 22);
  ctx.textAlign = 'left';
  rects.push(backRect);
  return rects;
}

function wrapModalText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function drawCollectionScreen(
  ctx: CanvasRenderingContext2D,
  save: SaveData,
  selectedSecret: SecretId | null = null,
  showCoupon = false,
  confirmReset = false,
  time = 0
): MenuRect[] {
  const bg = assets.get('bg_home');
  if (bg) {
    ctx.drawImage(bg, 0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = 'rgba(14, 10, 28, 0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  } else {
    ctx.fillStyle = '#141126';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  const foundCount = ALL_SECRETS.filter((s) => save.secrets[s]).length;
  const allFound = foundCount === ALL_SECRETS.length;
  const rects: MenuRect[] = [];

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff9ebb';
  ctx.font = '800 16px Montserrat, Nunito, sans-serif';
  ctx.fillText(`КНИГА СЕКРЕТОВ АНИ (${foundCount}/6)`, VIEW_W / 2, 34);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 9.5px Nunito, sans-serif';
  ctx.fillText('Нажми на найденную карточку, чтобы открыть заметку и арт', VIEW_W / 2, 48);
  ctx.textAlign = 'left';

  ALL_SECRETS.forEach((k, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 34 + col * 292;
    const by = 58 + row * 72;
    const bw = 280;
    const bh = 60;
    const got = save.secrets[k];
    drawGlassPanel(ctx, bx, by, bw, bh, 10, got, '#f7d58b');

    const iconImg = assets.get(`secret_${k}`);
    if (iconImg) {
      ctx.save();
      if (!got) ctx.globalAlpha = 0.22;
      const sc = Math.min(36 / iconImg.naturalWidth, 36 / iconImg.naturalHeight);
      const dw = iconImg.naturalWidth * sc;
      const dh = iconImg.naturalHeight * sc;
      ctx.drawImage(iconImg, bx + 26 - dw / 2, by + 30 - dh / 2, dw, dh);
      ctx.restore();
    } else {
      drawSecretIcon(ctx, k, bx + 16, by + 22, got);
    }

    ctx.fillStyle = got ? '#fff5d6' : '#cbd5e1';
    ctx.font = '700 12px Nunito, sans-serif';
    ctx.fillText(got ? SECRET_META[k].title : '??? (Секрет)', bx + 50, by + 24);
    ctx.fillStyle = got ? '#e2e8f0' : '#94a3b8';
    ctx.font = '600 9.5px Nunito, sans-serif';
    ctx.fillText(got ? SECRET_META[k].desc : SECRET_META[k].hint, bx + 50, by + 42);

    if (got) {
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 8px Nunito, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('✦ Открыть', bx + bw - 10, by + 16);
      ctx.textAlign = 'left';
      rects.push({ id: `secret_${k}`, x: bx, y: by, w: bw, h: bh });
    }
  });

  const resetRect: MenuRect = { id: 'reset_confirm', x: 34, y: 294, w: 120, h: 34 };
  drawGlassPanel(ctx, resetRect.x, resetRect.y, resetRect.w, resetRect.h, 10, confirmReset, '#fb7185');
  ctx.textAlign = 'center';
  ctx.fillStyle = confirmReset ? '#fecdd3' : '#94a3b8';
  ctx.font = '700 9.5px Nunito, sans-serif';
  ctx.fillText(confirmReset ? 'Точно сбросить?' : 'Сброс прогресса', resetRect.x + resetRect.w / 2, resetRect.y + 20);
  rects.push(resetRect);

  const backRect: MenuRect = { id: 'back', x: allFound ? 200 : 245, y: 294, w: 146, h: 34 };
  drawGlassPanel(ctx, backRect.x, backRect.y, backRect.w, backRect.h, 12, !selectedSecret && !showCoupon);
  ctx.fillStyle = '#fff5d6';
  ctx.font = '700 12px Nunito, sans-serif';
  ctx.fillText('Назад (Esc)', backRect.x + backRect.w / 2, backRect.y + 21);
  rects.push(backRect);

  if (allFound) {
    const couponRect: MenuRect = { id: 'open_coupon', x: 368, y: 294, w: 238, h: 34 };
    drawGlassPanel(ctx, couponRect.x, couponRect.y, couponRect.w, couponRect.h, 12, true, '#fde047');
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 11.5px Montserrat, Nunito, sans-serif';
    ctx.fillText('👑 Золотой купон подарка', couponRect.x + couponRect.w / 2, couponRect.y + 21);
    rects.push(couponRect);
  }
  ctx.textAlign = 'left';

  if (selectedSecret) {
    const meta = SECRET_META[selectedSecret];
    ctx.fillStyle = 'rgba(10, 8, 22, 0.8)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    drawGlassPanel(ctx, 96, 40, 448, 276, 16, true, '#f7d58b');
    drawDiamond(ctx, 114, 58, 5, '#fde68a');
    drawDiamond(ctx, 526, 58, 5, '#fde68a');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9ebb';
    ctx.font = '800 9.5px Montserrat, Nunito, sans-serif';
    ctx.fillText(meta.tag.toUpperCase(), VIEW_W / 2, 62);

    const art = assets.get(`secret_${selectedSecret}`);
    const glow = ctx.createRadialGradient(VIEW_W / 2, 114, 6, VIEW_W / 2, 114, 54);
    glow.addColorStop(0, 'rgba(253, 230, 138, 0.48)');
    glow.addColorStop(1, 'rgba(253, 230, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(VIEW_W / 2, 114, 54, 0, Math.PI * 2);
    ctx.fill();
    if (art) {
      const sc = Math.min(82 / art.naturalWidth, 82 / art.naturalHeight);
      const dw = art.naturalWidth * sc;
      const dh = art.naturalHeight * sc;
      ctx.drawImage(art, VIEW_W / 2 - dw / 2, 114 - dh / 2, dw, dh);
    }

    ctx.fillStyle = '#fff5d6';
    ctx.font = '800 15px Montserrat, Nunito, sans-serif';
    ctx.fillText(meta.title, VIEW_W / 2, 174);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 10.5px Nunito, sans-serif';
    ctx.fillText(meta.desc, VIEW_W / 2, 192);

    drawGlassPanel(ctx, 122, 204, 396, 60, 10, false, '#a78bfa');
    ctx.fillStyle = '#fef3c7';
    ctx.font = '600 10.5px Nunito, sans-serif';
    const noteLines = wrapModalText(ctx, meta.note, 372);
    noteLines.slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, VIEW_W / 2, 224 + i * 14);
    });

    const closeBtn: MenuRect = { id: 'close_modal', x: 245, y: 274, w: 150, h: 32 };
    drawGlassPanel(ctx, closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 11, true, '#ff9ebb');
    ctx.fillStyle = '#fff5d6';
    ctx.font = '700 11.5px Nunito, sans-serif';
    ctx.fillText('Закрыть', VIEW_W / 2, closeBtn.y + 20);
    ctx.textAlign = 'left';
    return [closeBtn];
  }

  if (showCoupon) {
    ctx.fillStyle = 'rgba(10, 8, 22, 0.84)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    drawGlassPanel(ctx, 84, 52, 472, 254, 18, true, '#fde047');
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(92, 60, 456, 238, 13);
    ctx.stroke();
    ctx.lineWidth = 1;

    for (let i = 0; i < 10; i++) {
      const sx = 112 + i * 44;
      const sy = 76 + Math.sin(time * 3 + i) * 4;
      drawDiamond(ctx, sx, sy, i % 2 === 0 ? 3.5 : 2.2, '#fde047');
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 14px Montserrat, Nunito, sans-serif';
    ctx.fillText('👑 ЗОЛОТОЙ КУПОН ПОДАРКА • 22 ДЕКАБРЯ 👑', VIEW_W / 2, 110);

    ctx.fillStyle = '#ff9ebb';
    ctx.font = '800 12px Montserrat, Nunito, sans-serif';
    ctx.fillText('СТАТУС: ВСЕ 6/6 СОКРОВИЩ АНИ СОБРАНЫ', VIEW_W / 2, 138);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 11.5px Nunito, sans-serif';
    ctx.fillText('Этот купон подтверждает прохождение самого важного дня,', VIEW_W / 2, 172);
    ctx.fillText('победу над Юлией Моретти, Леной, Антоном и декабрьской вьюгой.', VIEW_W / 2, 190);
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 12px Montserrat, Nunito, sans-serif';
    ctx.fillText('✦ Предъяви этот экран Егору за главным подарком! ✦', VIEW_W / 2, 222);

    const closeBtn: MenuRect = { id: 'close_modal', x: 245, y: 252, w: 150, h: 34 };
    drawGlassPanel(ctx, closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 11, true, '#fde047');
    ctx.fillStyle = '#fff5d6';
    ctx.font = '800 11.5px Nunito, sans-serif';
    ctx.fillText('Забрать! ✦', VIEW_W / 2, closeBtn.y + 21);
    ctx.textAlign = 'left';
    return [closeBtn];
  }

  return rects;
}

export function drawPauseOverlay(ctx: CanvasRenderingContext2D, selected: number): MenuRect[] {
  ctx.fillStyle = 'rgba(10, 8, 22, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  drawGlassPanel(ctx, 165, 76, 310, 212, 16);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 17px Montserrat, Nunito, sans-serif';
  ctx.fillText('ПАУЗА', VIEW_W / 2, 108);
  drawDiamond(ctx, VIEW_W / 2 - 52, 102, 4, '#f7d58b');
  drawDiamond(ctx, VIEW_W / 2 + 52, 102, 4, '#f7d58b');

  const opts = [
    { id: 'resume', label: 'Продолжить' },
    { id: 'restart', label: 'Начать уровень заново' },
    { id: 'menu', label: 'Выйти в меню' }
  ];

  const rects: MenuRect[] = [];
  opts.forEach((o, i) => {
    const bw = 248;
    const bh = 36;
    const bx = Math.floor((VIEW_W - bw) / 2);
    const by = 128 + i * 46;
    const active = selected === i;
    drawGlassPanel(ctx, bx, by, bw, bh, 10, active);
    ctx.fillStyle = active ? '#fff5d6' : '#cbd5e1';
    ctx.font = '700 12.5px Nunito, sans-serif';
    ctx.fillText(o.label, VIEW_W / 2, by + 22);
    rects.push({ id: o.id, x: bx, y: by, w: bw, h: bh });
  });
  ctx.textAlign = 'left';
  return rects;
}
