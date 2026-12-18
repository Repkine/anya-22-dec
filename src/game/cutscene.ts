import { assets } from './assets';
import { MenuRect } from './render/screens';
import { drawDiamond, drawGlassPanel } from './render/uiPrimitives';
import { CutsceneDef, VIEW_H, VIEW_W } from './types';

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  phase: number;
  tilt: number;
}

export class CutscenePlayer {
  def: CutsceneDef | null = null;
  elapsed = 0;
  flashAlpha = 0;
  private motes: Mote[] = [];

  start(def: CutsceneDef): void {
    this.def = def;
    this.elapsed = 0;
    this.flashAlpha = def.effect === 'sparkles' ? 0.85 : def.effect === 'dramatic' ? 0.72 : 0.35;
    const palette =
      def.effect === 'morning'
        ? ['#fff7cc', '#fde68a', '#ffffff']
        : def.effect === 'snow'
          ? ['#ffffff', '#e0f2fe', '#bae6fd']
          : def.effect === 'petals'
            ? ['#fb7185', '#ff9ebb', '#f43f5e', '#fde68a']
            : def.effect === 'dramatic'
              ? ['#fb7185', '#fde047', '#38bdf8', '#ffffff']
              : ['#ff85b3', '#6cf2ff', '#fde047', '#c084fc'];
    const count = def.effect === 'snow' ? 42 : def.effect === 'petals' ? 32 : 28;
    this.motes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * VIEW_W,
      y: Math.random() * VIEW_H,
      vx:
        def.effect === 'morning'
          ? 6 + (i % 4) * 2
          : def.effect === 'snow'
            ? -12 - (i % 4) * 4
            : def.effect === 'petals'
              ? 10 + (i % 5) * 4
              : (Math.random() - 0.5) * 18,
      vy:
        def.effect === 'morning'
          ? -5 - (i % 3) * 2
          : def.effect === 'snow'
            ? 24 + (i % 5) * 8
            : def.effect === 'petals'
              ? 16 + (i % 4) * 5
              : -10 - (i % 5) * 3,
      r: def.effect === 'snow' ? 1.1 + (i % 3) * 0.7 : def.effect === 'petals' ? 2.4 + (i % 3) * 0.9 : 1.2 + (i % 3) * 0.9,
      color: palette[i % palette.length],
      phase: i * 0.7,
      tilt: i * 0.9
    }));
  }

  update(dt: number): void {
    if (!this.def) return;
    this.elapsed += dt;
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.8);
    for (const m of this.motes) {
      const sway = this.def.effect === 'petals' ? Math.sin(this.elapsed * 2.4 + m.phase) * 14 : 0;
      m.x = (m.x + (m.vx + sway) * dt + VIEW_W) % VIEW_W;
      m.y = (m.y + m.vy * dt + VIEW_H) % VIEW_H;
      m.tilt += dt * 1.4;
    }
  }

  draw(ctx: CanvasRenderingContext2D): MenuRect[] {
    if (!this.def) return [];
    ctx.fillStyle = '#0d0a1a';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    const img = assets.get(this.def.imageKey);
    const snap = this.def.effect === 'dramatic' ? Math.max(0, 1 - this.elapsed / 0.45) : 0;
    if (img) {
      const t = Math.min(1, this.elapsed / 12);
      const zoom = this.def.effect === 'dramatic' ? 1.04 + snap * 0.12 + t * 0.05 : 1 + t * 0.07;
      const panX = this.def.effect === 'dramatic' ? Math.sin(this.elapsed * 38) * snap * 2.5 : -t * 14;
      const panY = this.def.effect === 'dramatic' ? Math.cos(this.elapsed * 42) * snap * 2 : 0;
      const scale = Math.max(VIEW_W / img.naturalWidth, VIEW_H / img.naturalHeight) * zoom;
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (VIEW_W - dw) / 2 + panX;
      const dy = (VIEW_H - dh) / 2 + panY;
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.elapsed / (this.def.effect === 'dramatic' ? 0.18 : 0.35));
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    }

    if (this.def.effect === 'dramatic') {
      ctx.save();
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + this.elapsed * 0.25;
        const x1 = VIEW_W / 2 + Math.cos(ang) * 195;
        const y1 = VIEW_H / 2 + Math.sin(ang) * 110;
        const x2 = VIEW_W / 2 + Math.cos(ang) * 390;
        const y2 = VIEW_H / 2 + Math.sin(ang) * 230;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.16)' : 'rgba(251, 113, 133, 0.14)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    const vig = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.3, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.72);
    vig.addColorStop(0, 'rgba(13, 10, 26, 0)');
    vig.addColorStop(1, 'rgba(13, 10, 26, 0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Living motes / rose petals / sparkles
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      const a = 0.45 + 0.45 * Math.sin(this.elapsed * 3.5 + m.phase);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = m.color;
      if (this.def.effect === 'petals' && i % 4 !== 3) {
        ctx.translate(m.x, m.y);
        ctx.rotate(m.tilt);
        ctx.beginPath();
        ctx.ellipse(0, 0, m.r * 1.45, m.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Ornate Manhwa gold-rose border & corner flourishes
    if (this.def.manhwaFrame) {
      ctx.strokeStyle = 'rgba(247, 213, 139, 0.58)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(10.5, 24.5, VIEW_W - 21, VIEW_H - 35);
      ctx.strokeStyle = 'rgba(255, 158, 187, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(14.5, 28.5, VIEW_W - 29, VIEW_H - 43);
      for (const [cx, cy] of [
        [10.5, 24.5],
        [VIEW_W - 10.5, 24.5],
        [10.5, VIEW_H - 10.5],
        [VIEW_W - 10.5, VIEW_H - 10.5]
      ]) {
        drawDiamond(ctx, cx, cy, 4.5, '#f7d58b');
      }
    }

    // Smooth chapter title plaque (auto-hides & shifts top-left on dramatic/centered splash arts so faces stay clear)
    const isDramatic = this.def.effect === 'dramatic';
    const topLeftPlaque = isDramatic || this.def.imageKey === 'cg_l2_intro';
    const dramAlpha = topLeftPlaque
      ? this.elapsed < 1.75
        ? Math.min(1, this.elapsed / 0.25)
        : Math.max(0, 1 - (this.elapsed - 1.75) / 0.55)
      : Math.min(1, this.elapsed / 0.45);
    const overlayAlpha = Math.min(1, this.elapsed / 0.45);

    if (this.def.titleBanner && dramAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = dramAlpha;
      ctx.font = '800 10.5px Montserrat, Nunito, sans-serif';
      const tw = Math.max(228, Math.ceil(ctx.measureText(this.def.titleBanner).width) + 46);
      const tx = topLeftPlaque ? 22 : Math.floor((VIEW_W - tw) / 2);
      const ty = topLeftPlaque ? Math.round(28 - (1 - dramAlpha) * 8) : 30;
      const centerTextX = tx + tw / 2;
      drawGlassPanel(ctx, tx, ty, tw, 22, 11, true, '#f7d58b');
      drawDiamond(ctx, tx + 14, ty + 11, 3.6, '#f7d58b');
      drawDiamond(ctx, tx + tw - 14, ty + 11, 3.6, '#f7d58b');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff5d6';
      ctx.fillText(this.def.titleBanner, centerTextX, ty + 14.5);

      if (this.def.subtitleBanner) {
        ctx.font = '700 9px Nunito, sans-serif';
        const sw = Math.min(540, Math.ceil(ctx.measureText(this.def.subtitleBanner).width) + 28);
        const sx = topLeftPlaque ? 22 : Math.floor((VIEW_W - sw) / 2);
        const sy = ty + 26;
        drawGlassPanel(ctx, sx, sy, sw, 18, 9, false);
        ctx.fillStyle = '#fbcfe8';
        ctx.fillText(this.def.subtitleBanner, sx + sw / 2, sy + 12);
      }
      ctx.textAlign = 'left';
      ctx.restore();
    }

    // Korean otome-isekai floating System Window card (kept clear of summoned orb on right)
    if (this.def.systemCard && this.def.systemCard.length > 0) {
      ctx.save();
      ctx.globalAlpha = overlayAlpha;
      const sx = 30;
      const sy = 36;
      const sw = 342;
      const sh = 78;
      drawGlassPanel(ctx, sx, sy, sw, sh, 12, true, '#f7d58b');
      drawDiamond(ctx, sx + 14, sy + 16, 4, '#fde047');
      drawDiamond(ctx, sx + sw - 14, sy + 16, 4, '#fde047');

      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde68a';
      ctx.font = '800 10.5px Montserrat, Nunito, sans-serif';
      ctx.fillText(this.def.systemCard[0], sx + sw / 2, sy + 20);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 9.5px Nunito, sans-serif';
      this.def.systemCard.slice(1).forEach((row, idx) => {
        ctx.fillStyle = idx === 0 ? '#a5f3fc' : '#fce7f3';
        ctx.fillText(row, sx + sw / 2, sy + 42 + idx * 17, sw - 24);
      });
      ctx.textAlign = 'left';
      ctx.restore();
    }

    // Top cinematic letterbox bar + clickable Skip button
    ctx.fillStyle = 'rgba(12, 9, 24, 0.85)';
    ctx.fillRect(0, 0, VIEW_W, 18);
    ctx.fillStyle = 'rgba(216, 180, 254, 0.72)';
    ctx.font = '700 8.5px Nunito, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Пробел / Enter — далее', VIEW_W - 116, 12);

    const skipBtn: MenuRect = { id: 'skip_cutscene', x: VIEW_W - 106, y: 2, w: 96, h: 15 };
    drawGlassPanel(ctx, skipBtn.x, skipBtn.y, skipBtn.w, skipBtn.h, 7, true, '#ff9ebb');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe5f1';
    ctx.font = '800 8.5px Nunito, sans-serif';
    ctx.fillText('Пропустить ⏭', skipBtn.x + skipBtn.w / 2, skipBtn.y + 10.5);
    ctx.textAlign = 'left';

    if (this.flashAlpha > 0) {
      ctx.fillStyle = `rgba(255, 250, 240, ${this.flashAlpha})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    return [skipBtn];
  }
}
