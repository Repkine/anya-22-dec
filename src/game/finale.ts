import { assets } from './assets';
import { audio } from './audio';
import { DialogueBox } from './dialogue';
import { ALL_SECRETS, SECRET_META } from './levels';
import { FINALE_DARK_DIALOGUE, FINALE_GUESTS, FINALE_PARTY_DIALOGUE } from './levels/finaleData';
import { MenuRect } from './render/screens';
import { drawAnya } from './render/spriteCharacters';
import { drawSecretIcon } from './render/spriteEntities';
import { drawDiamond, drawGlassPanel } from './render/uiPrimitives';
import { DialogueLine, GROUND_Y, Particle, SaveData, VIEW_H, VIEW_W } from './types';

export class FinaleScene {
  phase: 'dark' | 'party' | 'card' = 'dark';
  timer = 0;
  downloadNoticeTimer = 0;
  confetti: Particle[] = [];
  postcardStyle: 'group' | 'couple' = 'group';
  private lastCgKey = '';
  private cgFade = 0;

  start(dialogue: DialogueBox): void {
    this.phase = 'dark';
    this.timer = 0;
    this.downloadNoticeTimer = 0;
    this.confetti = [];
    this.postcardStyle = 'group';
    this.lastCgKey = '';
    this.cgFade = 0;
    audio.stopBgm();
    dialogue.start(FINALE_DARK_DIALOGUE, () => {
      this.phase = 'party';
      this.timer = 0;
      audio.confettiPop();
      audio.playBgm('finale');
      this.spawnConfettiBurst(150);
      dialogue.start(FINALE_PARTY_DIALOGUE, () => {
        this.phase = 'card';
      });
    });
  }

  private spawnConfettiBurst(count: number): void {
    const colors = ['#ff6b9d', '#6cf2ff', '#fde047', '#a78bfa', '#4ade80', '#fb923c'];
    for (let i = 0; i < count; i++) {
      this.confetti.push({
        x: Math.random() * VIEW_W,
        y: -10 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 55,
        vy: 38 + Math.random() * 60,
        size: 2 + Math.floor(Math.random() * 3),
        color: colors[i % colors.length],
        life: 6 + Math.random() * 4,
        maxLife: 10
      });
    }
  }

  update(dt: number): void {
    this.timer += dt;
    this.cgFade = Math.min(1, this.cgFade + dt * 3.2);
    if (this.downloadNoticeTimer > 0) {
      this.downloadNoticeTimer = Math.max(0, this.downloadNoticeTimer - dt);
    }
    if (this.phase !== 'dark' && Math.random() < dt * 22) {
      this.spawnConfettiBurst(1);
    }
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const p = this.confetti[i];
      p.x += p.vx * dt + Math.sin(this.timer * 4 + i) * 0.25;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.y > VIEW_H || p.life <= 0) this.confetti.splice(i, 1);
    }
  }

  downloadPostcard(save: SaveData): void {
    const out = document.createElement('canvas');
    out.width = 1920;
    out.height = 1080;
    const octx = out.getContext('2d');
    if (!octx) return;

    const W = 1280;
    const H = 720;
    octx.save();
    octx.scale(1.5, 1.5);
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';

    octx.fillStyle = '#18102a';
    octx.fillRect(0, 0, W, H);

    const art =
      this.postcardStyle === 'couple'
        ? assets.get('cg_epilogue_couple') ?? assets.get('cg_finale_group')
        : assets.get('cg_finale_group') ?? assets.get('bg_finale_party');
    if (art) {
      const sc = Math.max(W / art.naturalWidth, H / art.naturalHeight);
      const dw = art.naturalWidth * sc;
      const dh = art.naturalHeight * sc;
      octx.drawImage(art, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }

    const botScrim = octx.createLinearGradient(0, 470, 0, 720);
    botScrim.addColorStop(0, 'rgba(18, 12, 34, 0)');
    botScrim.addColorStop(0.55, 'rgba(18, 12, 34, 0.72)');
    botScrim.addColorStop(1, 'rgba(14, 9, 28, 0.94)');
    octx.fillStyle = botScrim;
    octx.fillRect(0, 470, W, 250);

    octx.strokeStyle = '#f7d58b';
    octx.lineWidth = 4;
    octx.strokeRect(18, 18, W - 36, H - 36);
    octx.strokeStyle = 'rgba(255, 158, 187, 0.5)';
    octx.lineWidth = 2;
    octx.strokeRect(28, 28, W - 56, H - 56);

    octx.textAlign = 'center';
    octx.shadowColor = 'rgba(10, 6, 22, 0.85)';
    octx.shadowBlur = 12;
    octx.fillStyle = '#fde68a';
    octx.font = '800 34px Montserrat, Nunito, sans-serif';
    octx.fillText('22 ДЕКАБРЯ • С ДНЁМ РОЖДЕНИЯ, АНЯ!', W / 2, 616);

    octx.fillStyle = '#f8fafc';
    octx.font = '600 22px Nunito, sans-serif';
    octx.fillText('Ты прошла весь этот день — а мы всегда рядом и очень тебя любим.', W / 2, 656);

    if (ALL_SECRETS.every((k) => save.secrets[k])) {
      octx.fillStyle = '#fef08a';
      octx.font = '800 20px Montserrat, Nunito, sans-serif';
      octx.fillText('👑 Все 6/6 секретов собраны — за подарком к Егору!', W / 2, 692);
    }
    octx.restore();

    const filename =
      this.postcardStyle === 'couple' ? 'С_Днём_Рождения_Аня_и_Егор_22_декабря.png' : 'С_Днём_Рождения_Аня_22_декабря.png';
    const triggerDownload = () => {
      const link = document.createElement('a');
      link.download = filename;
      link.href = out.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      link.remove();
    };

    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch && typeof navigator.share === 'function' && typeof out.toBlob === 'function') {
      out.toBlob((blob) => {
        if (!blob) {
          triggerDownload();
          return;
        }
        const file = new File([blob], 'Anya_22_Dec_Birthday.png', { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          navigator.share({ files: [file], title: 'С Днём Рождения, Аня!' }).catch(() => triggerDownload());
        } else {
          triggerDownload();
        }
      }, 'image/png');
    } else {
      triggerDownload();
    }
    this.downloadNoticeTimer = 2.6;
    audio.secretFound();
  }

  draw(ctx: CanvasRenderingContext2D, save: SaveData, time: number, activeLine?: DialogueLine | null): MenuRect[] {
    if (this.phase === 'dark') {
      const homeBg = assets.get('bg_home');
      if (homeBg) {
        ctx.drawImage(homeBg, 0, 0, VIEW_W, VIEW_H);
        ctx.fillStyle = 'rgba(10, 8, 22, 0.78)';
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      } else {
        ctx.fillStyle = '#0c0a18';
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      }

      const beam = ctx.createLinearGradient(0, 0, 210, VIEW_H);
      beam.addColorStop(0, 'rgba(253, 230, 138, 0.26)');
      beam.addColorStop(1, 'rgba(12, 10, 24, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, 64);
      ctx.lineTo(185, GROUND_Y + 24);
      ctx.lineTo(0, GROUND_Y + 24);
      ctx.closePath();
      ctx.fill();

      drawAnya(ctx, 84, GROUND_Y - 34, 1, time, false, true, 0, false, 'winter');
      return [];
    }

    const partyBg = assets.get('bg_finale_party') ?? assets.get('bg_home');
    if (partyBg) {
      ctx.drawImage(partyBg, 0, 0, VIEW_W, VIEW_H);
      const tint = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      tint.addColorStop(0, 'rgba(26, 16, 44, 0.14)');
      tint.addColorStop(1, 'rgba(18, 12, 34, 0.24)');
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      grad.addColorStop(0, '#44265c');
      grad.addColorStop(1, '#6f3d68');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    for (let i = 0; i < 22; i++) {
      const mx = (i * 83 + time * 10) % VIEW_W;
      const my = (i * 53 - time * (8 + (i % 3) * 3) + VIEW_H * 2) % VIEW_H;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 230, 138, 0.55)' : 'rgba(255, 158, 187, 0.45)';
      ctx.beginPath();
      ctx.arc(mx, my, 1.5 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    drawGlassPanel(ctx, 164, 14, 312, 28, 14, true, '#f7d58b');
    drawDiamond(ctx, 182, 28, 4.5, '#f7d58b');
    drawDiamond(ctx, 458, 28, 4.5, '#f7d58b');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff5d6';
    ctx.font = '800 13px Montserrat, Nunito, sans-serif';
    ctx.fillText('С ДНЁМ РОЖДЕНИЯ, АНЯ!', VIEW_W / 2, 33);
    ctx.textAlign = 'left';

    const anyaHop = Math.abs(Math.sin(time * 4.5)) * 4;
    drawAnya(ctx, 146, GROUND_Y - 34 - anyaHop, 1, time, false, true, 0, false, 'home');

    FINALE_GUESTS.forEach((g, idx) => {
      const jump = Math.abs(Math.sin(time * 4.8 + idx * 0.85)) * 6;
      const sprite = assets.get(g.spriteKey);
      if (sprite) {
        const sc = g.targetH / sprite.naturalHeight;
        const dw = sprite.naturalWidth * sc;
        const footY = GROUND_Y + 4;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.beginPath();
        ctx.ellipse(g.x, footY, Math.min(28, dw * 0.44), 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.shadowColor = 'rgba(18, 12, 34, 0.48)';
        ctx.shadowBlur = 7;
        ctx.drawImage(sprite, g.x - dw / 2, footY - g.targetH - jump, dw, g.targetH);
        ctx.restore();

        ctx.font = '700 8px Nunito, sans-serif';
        const nw = Math.ceil(ctx.measureText(g.name).width) + 10;
        const py = Math.floor(footY - g.targetH - jump - 16);
        ctx.fillStyle = 'rgba(15, 12, 28, 0.78)';
        ctx.beginPath();
        ctx.roundRect(Math.floor(g.x - nw / 2), py, nw, 12, 5);
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.textAlign = 'center';
        ctx.fillText(g.name, g.x, py + 9);
        ctx.textAlign = 'left';
        return;
      }

      const gy = Math.floor(GROUND_Y - 32 - jump);
      ctx.fillStyle = g.hair;
      ctx.fillRect(g.x - 6, gy, 12, 12);
      ctx.fillStyle = '#ffd5b8';
      ctx.fillRect(g.x - 5, gy + 3, 10, 9);
      ctx.fillStyle = g.shirt;
      ctx.fillRect(g.x - 6, gy + 12, 12, 12);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(g.x - 5, gy + 24, 4, 8);
      ctx.fillRect(g.x + 1, gy + 24, 4, 8);
    });

    for (const p of this.confetti) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }

    if (this.phase === 'party' && activeLine?.cgKey) {
      if (this.lastCgKey !== activeLine.cgKey) {
        this.lastCgKey = activeLine.cgKey;
        this.cgFade = 0;
      }
      const wishCg = assets.get(activeLine.cgKey);
      if (wishCg) {
        const cw = 272;
        const ch = 153;
        const cx = Math.floor((VIEW_W - cw) / 2);
        const cy = Math.floor(52 + Math.sin(time * 2.2) * 2.5);
        ctx.save();
        ctx.globalAlpha = this.cgFade;
        ctx.shadowColor = activeLine.cgKey === 'cg_epilogue_couple' ? 'rgba(255, 158, 187, 0.55)' : 'rgba(12, 8, 28, 0.72)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#18102a';
        ctx.beginPath();
        ctx.roundRect(cx - 4, cy - 4, cw + 8, ch + 8, 12);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(cx, cy, cw, ch, 10);
        ctx.clip();
        const sc = Math.max(cw / wishCg.naturalWidth, ch / wishCg.naturalHeight);
        const dw = wishCg.naturalWidth * sc;
        const dh = wishCg.naturalHeight * sc;
        ctx.drawImage(wishCg, cx + (cw - dw) / 2, cy + (ch - dh) / 2, dw, dh);
        ctx.restore();

        ctx.strokeStyle = activeLine.cgKey === 'cg_epilogue_couple' ? '#ff9ebb' : '#f7d58b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cw, ch, 10);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(253, 230, 138, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(cx + 4, cy + 4, cw - 8, ch - 8, 7);
        ctx.stroke();
        for (const [dx, dy] of [
          [cx + 6, cy + 6],
          [cx + cw - 6, cy + 6],
          [cx + 6, cy + ch - 6],
          [cx + cw - 6, cy + ch - 6]
        ]) {
          drawDiamond(ctx, dx, dy, 4, '#fde68a');
        }
        ctx.restore();
      }
    }

    if (this.phase !== 'card') return [];

    ctx.fillStyle = 'rgba(10, 8, 22, 0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    drawGlassPanel(ctx, 44, 22, 552, 316, 16, true, '#f7d58b');
    drawDiamond(ctx, 64, 42, 5, '#ff9ebb');
    drawDiamond(ctx, 576, 42, 5, '#ff9ebb');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 14px Montserrat, Nunito, sans-serif';
    ctx.fillText('✦ 22 ДЕКАБРЯ • С ДНЁМ РОЖДЕНИЯ, АНЯ! ✦', VIEW_W / 2, 48);

    // Left framed Postcard Preview (switchable Group vs Couple)
    const photo =
      this.postcardStyle === 'couple'
        ? assets.get('cg_epilogue_couple') ?? assets.get('cg_finale_group') ?? partyBg
        : assets.get('cg_finale_group') ?? partyBg;
    if (photo) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(60, 58, 256, 138, 10);
      ctx.clip();
      const sc = Math.max(256 / photo.naturalWidth, 138 / photo.naturalHeight);
      const pw = photo.naturalWidth * sc;
      const ph = photo.naturalHeight * sc;
      ctx.drawImage(photo, 60 + (256 - pw) / 2, 58 + (138 - ph) / 2, pw, ph);
      ctx.restore();
    }
    ctx.strokeStyle = this.postcardStyle === 'couple' ? '#ff9ebb' : '#f7d58b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(60.5, 58.5, 255, 137, 10);
    ctx.stroke();
    ctx.lineWidth = 1;
    drawDiamond(ctx, 68, 66, 3.5, '#fde68a');
    drawDiamond(ctx, 308, 66, 3.5, '#fde68a');

    const groupTab: MenuRect = { id: 'card_style_group', x: 60, y: 201, w: 124, h: 20 };
    const coupleTab: MenuRect = { id: 'card_style_couple', x: 192, y: 201, w: 124, h: 20 };
    drawGlassPanel(ctx, groupTab.x, groupTab.y, groupTab.w, groupTab.h, 8, this.postcardStyle === 'group', '#f7d58b');
    drawGlassPanel(ctx, coupleTab.x, coupleTab.y, coupleTab.w, coupleTab.h, 8, this.postcardStyle === 'couple', '#ff9ebb');
    ctx.textAlign = 'center';
    ctx.fillStyle = this.postcardStyle === 'group' ? '#fff5d6' : '#cbd5e1';
    ctx.font = '700 8.5px Nunito, sans-serif';
    ctx.fillText('👥 Все вместе', groupTab.x + groupTab.w / 2, groupTab.y + 13);
    ctx.fillStyle = this.postcardStyle === 'couple' ? '#ffe5f1' : '#cbd5e1';
    ctx.fillText('💕 Аня и Егор', coupleTab.x + coupleTab.w / 2, coupleTab.y + 13);

    // Right column: dedication + 2x3 compact secret badges
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 10px Nunito, sans-serif';
    ctx.fillText('Ты прошла весь этот день — а мы всегда', 328, 74);
    ctx.fillText('рядом и очень-очень тебя любим.', 328, 88);

    ALL_SECRETS.forEach((k, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 328 + col * 128;
      const cy = 98 + row * 38;
      const got = save.secrets[k];
      drawGlassPanel(ctx, cx, cy, 122, 32, 8, got, '#f7d58b');

      const sImg = assets.get(`secret_${k}`);
      if (sImg) {
        ctx.save();
        if (!got) ctx.globalAlpha = 0.24;
        const sc = Math.min(20 / sImg.naturalWidth, 20 / sImg.naturalHeight);
        const dw = sImg.naturalWidth * sc;
        const dh = sImg.naturalHeight * sc;
        ctx.drawImage(sImg, cx + 16 - dw / 2, cy + 16 - dh / 2, dw, dh);
        ctx.restore();
      } else {
        drawSecretIcon(ctx, k, cx + 8, cy + 8, got);
      }

      ctx.fillStyle = got ? '#fff5d6' : '#94a3b8';
      ctx.font = '700 8.5px Nunito, sans-serif';
      const title = got ? SECRET_META[k].title : '??? (Секрет)';
      ctx.fillText(title, cx + 30, cy + 19, 86);
    });

    // 6/6 Secret Reward Banner
    const foundCount = ALL_SECRETS.filter((k) => save.secrets[k]).length;
    const allFound = foundCount === ALL_SECRETS.length;
    drawGlassPanel(ctx, 60, 228, 520, 32, 11, true, allFound ? '#fde047' : '#a78bfa');
    ctx.textAlign = 'center';
    ctx.fillStyle = allFound ? '#fef08a' : '#e2e8f0';
    ctx.font = allFound ? '800 10.5px Montserrat, Nunito, sans-serif' : '700 10px Nunito, sans-serif';
    ctx.fillText(
      allFound
        ? '👑 Ура! Ты собрала все 6 секретов — за подарком теперь иди к Егору!'
        : `Собрано секретов: ${foundCount}/6 — собери все 6, чтобы открыть главный сюрприз!`,
      VIEW_W / 2,
      248
    );

    const downloadRect: MenuRect = { id: 'download_card', x: 92, y: 270, w: 224, h: 34 };
    const menuRect: MenuRect = { id: 'finale_menu', x: 332, y: 270, w: 216, h: 34 };

    drawGlassPanel(ctx, downloadRect.x, downloadRect.y, downloadRect.w, downloadRect.h, 12, true, '#ff9ebb');
    ctx.fillStyle = '#fff5d6';
    ctx.font = '800 11px Nunito, sans-serif';
    ctx.fillText(
      this.downloadNoticeTimer > 0 ? '✓ Открытка сохранена!' : '⬇ Скачать открытку',
      downloadRect.x + downloadRect.w / 2,
      downloadRect.y + 21
    );

    drawGlassPanel(ctx, menuRect.x, menuRect.y, menuRect.w, menuRect.h, 12, true, '#7dd3fc');
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText('В меню (Enter)', menuRect.x + menuRect.w / 2, menuRect.y + 21);
    ctx.textAlign = 'left';

    return [groupTab, coupleTab, downloadRect, menuRect];
  }
}
