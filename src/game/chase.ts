import { assets } from './assets';
import { audio } from './audio';
import { InputManager } from './input';
import { drawBus } from './render/spriteEntities';
import { drawDiamond, drawGlassPanel, drawKeycap } from './render/uiPrimitives';
import { Particle, VIEW_H, VIEW_W } from './types';

type Lane = -1 | 0 | 1;
type ObjKind = 'snow' | 'cone' | 'puddle' | 'coffee';

interface ChaseObj {
  lane: Lane;
  z: number;
  kind: ObjKind;
  hit?: boolean;
}

const HORIZON_Y = 128;
const VP_X = VIEW_W / 2;
const ROAD_TOP_W = 84;
const ROAD_BOT_W = 460;
const PLAYER_Z = 0.08;

export class ChasePhase {
  lane: Lane = 0;
  lanePos = 0;
  jumpY = 0;
  jumpVy = 0;
  hp = 5;
  invuln = 0;
  shootCd = 0;
  progress = 0;
  scroll = 0;
  shake = 0;
  boostFlash = 0;
  spawnTimer = 0.75;
  lean = 0;
  won = false;
  objects: ChaseObj[] = [];
  particles: Particle[] = [];

  reset(): void {
    this.lane = 0;
    this.lanePos = 0;
    this.jumpY = 0;
    this.jumpVy = 0;
    this.hp = 5;
    this.invuln = 0;
    this.shootCd = 0;
    this.progress = 0;
    this.scroll = 0;
    this.shake = 0;
    this.boostFlash = 0;
    this.spawnTimer = 0.75;
    this.lean = 0;
    this.won = false;
    this.objects = [];
    this.particles = [];
  }

  update(dt: number, input: InputManager, onWin: () => void): void {
    if (this.won) return;

    const speedFactor = 0.58 + this.progress * 0.002;
    this.scroll += dt * (1.8 + this.progress * 0.008);
    if (this.invuln > 0) this.invuln = Math.max(0, this.invuln - dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);
    if (this.boostFlash > 0) this.boostFlash = Math.max(0, this.boostFlash - dt);

    if (input.justPressed('left') && this.lane > -1) {
      this.lane = (this.lane - 1) as Lane;
      this.lean = -1;
      audio.jump();
    }
    if (input.justPressed('right') && this.lane < 1) {
      this.lane = (this.lane + 1) as Lane;
      this.lean = 1;
      audio.jump();
    }
    this.lanePos += (this.lane - this.lanePos) * Math.min(1, dt * 14);
    this.lean += (0 - this.lean) * Math.min(1, dt * 9);

    if ((input.justPressed('jump') || input.justPressed('up')) && this.jumpY <= 0) {
      this.jumpVy = 340;
      audio.jump();
    }
    this.jumpVy -= 980 * dt;
    this.jumpY += this.jumpVy * dt;
    if (this.jumpY <= 0) {
      this.jumpY = 0;
      this.jumpVy = 0;
    }

    if (this.jumpY <= 1 && Math.random() < dt * 18) {
      const pPos = this.project(this.lanePos, PLAYER_Z);
      this.particles.push({
        x: pPos.x + (Math.random() - 0.5) * 14,
        y: pPos.y - 2,
        vx: (Math.random() - 0.5) * 28,
        vy: 18 + Math.random() * 24,
        size: 2.5,
        color: '#e2e8f0',
        life: 0.28,
        maxLife: 0.28
      });
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnWave();
      this.spawnTimer =
        this.progress > 55 ? 0.48 + Math.random() * 0.24 : 0.56 + Math.random() * 0.28;
    }

    for (let i = this.objects.length - 1; i >= 0; i--) {
      const o = this.objects[i];
      o.z -= speedFactor * dt;

      if (!o.hit && o.z >= 0.04 && o.z <= 0.13 && Math.abs(this.lanePos - o.lane) < 0.45) {
        if (o.kind === 'coffee') {
          o.hit = true;
          this.progress = Math.min(100, this.progress + 6.5);
          this.boostFlash = 0.35;
          audio.pickupCoffee();
          const pt = this.project(o.lane, o.z);
          for (let k = 0; k < 10; k++) {
            this.particles.push({
              x: pt.x,
              y: pt.y - 18,
              vx: (Math.random() - 0.5) * 130,
              vy: -30 - Math.random() * 75,
              size: 3,
              color: k % 2 === 0 ? '#fde68a' : '#7dd3fc',
              life: 0.45,
              maxLife: 0.45
            });
          }
          this.objects.splice(i, 1);
          continue;
        }

        const cleared =
          (o.kind === 'puddle' && this.jumpY > 18) || (o.kind === 'cone' && this.jumpY > 28);
        if (!cleared && this.invuln <= 0) {
          o.hit = true;
          this.hp -= 1;
          this.invuln = 1.15;
          this.shake = 0.25;
          this.progress = Math.max(0, this.progress - 8);
          audio.playerHurt();
          if (this.hp <= 0) {
            this.reset();
            return;
          }
        }
      }

      if (o.z < -0.08) this.objects.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    this.progress = Math.min(100, this.progress + dt * 3.6);
    if (this.progress >= 100) {
      this.won = true;
      audio.bossDefeat();
      onWin();
    }
  }

  private spawnWave(): void {
    const lanes: Lane[] = [-1, 0, 1];
    // Shuffle lanes cleanly to pick obstacles while keeping at least 1 open or jumpable lane
    for (let i = lanes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
    }
    const twoProb = this.progress > 50 ? 0.72 : 0.62;
    const obsCount = Math.random() < twoProb ? 2 : 1;
    const obsKinds: ObjKind[] = ['snow', 'cone', 'puddle'];
    for (let i = 0; i < obsCount; i++) {
      this.objects.push({
        lane: lanes[i],
        z: 1.0,
        kind: obsKinds[Math.floor(Math.random() * obsKinds.length)]
      });
    }
    // Second half trickier pattern: occasionally add a jumpable puddle in the 3rd lane; otherwise keep open (+ optional coffee)
    if (obsCount === 2 && this.progress > 45 && Math.random() < 0.3) {
      this.objects.push({
        lane: lanes[2],
        z: 1.0,
        kind: 'puddle'
      });
    } else if (Math.random() < 0.42) {
      this.objects.push({
        lane: lanes[obsCount],
        z: 1.0,
        kind: 'coffee'
      });
    }
  }

  private project(lane: number, z: number): { x: number; y: number; scale: number; laneW: number } {
    const clampedZ = Math.max(-0.08, Math.min(1, z));
    const p = Math.pow(1 - clampedZ, 1.55);
    const y = HORIZON_Y + p * (VIEW_H - HORIZON_Y);
    const roadW = ROAD_TOP_W + p * (ROAD_BOT_W - ROAD_TOP_W);
    const laneW = roadW / 3;
    return {
      x: VP_X + lane * laneW,
      y,
      scale: 0.22 + p * 0.92,
      laneW
    };
  }

  draw(ctx: CanvasRenderingContext2D, time: number): void {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 5);
    }

    // Sky & subtle distant winter stop backdrop above horizon
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 12);
    sky.addColorStop(0, '#091228');
    sky.addColorStop(1, '#1e2c52');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, HORIZON_Y + 12);

    const stopBg = assets.get('bg_winter_stop');
    if (stopBg) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, VIEW_W, HORIZON_Y);
      ctx.clip();
      ctx.globalAlpha = 0.34;
      ctx.drawImage(stopBg, 0, -42, VIEW_W, 240);
      ctx.restore();
    }

    // Snowfield ground outside the asphalt avenue
    const fieldGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, VIEW_H);
    fieldGrad.addColorStop(0, '#1e2b4a');
    fieldGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = fieldGrad;
    ctx.fillRect(0, HORIZON_Y, VIEW_W, VIEW_H - HORIZON_Y);

    // Asphalt trapezoid + snowy shoulders
    const topHalf = ROAD_TOP_W / 2;
    const botHalf = ROAD_BOT_W / 2;
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(VP_X - topHalf - 10, HORIZON_Y);
    ctx.lineTo(VP_X + topHalf + 10, HORIZON_Y);
    ctx.lineTo(VP_X + botHalf + 34, VIEW_H);
    ctx.lineTo(VP_X - botHalf - 34, VIEW_H);
    ctx.closePath();
    ctx.fill();

    const roadGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, VIEW_H);
    roadGrad.addColorStop(0, '#1e293b');
    roadGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(VP_X - topHalf, HORIZON_Y);
    ctx.lineTo(VP_X + topHalf, HORIZON_Y);
    ctx.lineTo(VP_X + botHalf, VIEW_H);
    ctx.lineTo(VP_X - botHalf, VIEW_H);
    ctx.closePath();
    ctx.fill();

    // Animated dashed lane dividers converging to horizon
    const steps = 10;
    const phase = this.scroll % 1;
    for (let i = 0; i < steps; i++) {
      const z0 = (i + 1 - phase) / steps;
      const z1 = Math.max(0, z0 - 0.045);
      if (z0 <= 0 || z0 >= 1) continue;
      const p0 = this.project(0, z0);
      const p1 = this.project(0, z1);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = Math.max(1, p1.scale * 2.5);
      for (const div of [-0.5, 0.5]) {
        ctx.beginPath();
        ctx.moveTo(VP_X + div * p0.laneW, p0.y);
        ctx.lineTo(VP_X + div * p1.laneW, p1.y);
        ctx.stroke();
      }
    }
    ctx.lineWidth = 1;

    // Roadside silhouette buildings & glowing warm streetlamps streaming past
    for (let i = 0; i < 6; i++) {
      const z = ((i / 6 - (this.scroll * 0.45) % 1) + 1) % 1;
      if (z < 0.04) continue;
      const center = this.project(0, z);
      const edgeOffset = center.laneW * 1.85;
      const lampH = 74 * center.scale;
      for (const side of [-1, 1]) {
        const lx = VP_X + side * edgeOffset;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(lx - 2 * center.scale, center.y - lampH, 4 * center.scale, lampH);
        const halo = ctx.createRadialGradient(lx, center.y - lampH, 1, lx, center.y - lampH, 18 * center.scale);
        halo.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
        halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(lx, center.y - lampH, 18 * center.scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 1. Distant Moscow Blue Bus
    this.drawChaseBus(ctx, time);

    // 2. Z-sorted obstacles & coffee pickups (back-to-front)
    const sorted = [...this.objects].sort((a, b) => b.z - a.z);
    for (const o of sorted) {
      if (o.z > 0.99 || o.z < -0.05) continue;
      this.drawObject(ctx, o, time);
    }

    // 3. Winter Anya from behind
    this.drawChasePlayer(ctx, time);

    for (const pt of this.particles) {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillRect(Math.floor(pt.x), Math.floor(pt.y), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // 4. Falling winter snow overlay
    ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 79 + time * (18 + (i % 4) * 6)) % (VIEW_W + 20)) - 10;
      const sy = (i * 53 + time * (42 + (i % 5) * 12)) % VIEW_H;
      ctx.fillRect(Math.floor(sx), Math.floor(sy), 2, 2);
    }

    if (this.boostFlash > 0) {
      ctx.fillStyle = `rgba(253, 230, 138, ${this.boostFlash * 0.45})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    ctx.restore();

    // 5. Glassmorphic chase progress bar & bottom control keycap hints
    drawGlassPanel(ctx, 186, 40, 268, 28, 12);
    drawDiamond(ctx, 201, 54, 4, '#f7d58b');
    ctx.fillStyle = '#fff5d6';
    ctx.font = '800 9px Montserrat, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ПОГОНЯ ЗА АВТОБУСОМ', VIEW_W / 2 - 12, 51);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fde68a';
    ctx.fillText(`${Math.floor(this.progress)}%`, 444, 51);
    ctx.textAlign = 'left';

    ctx.fillStyle = 'rgba(15, 10, 28, 0.78)';
    ctx.beginPath();
    ctx.roundRect(212, 56, 216, 6, 3);
    ctx.fill();
    const fillW = Math.floor((this.progress / 100) * 216);
    if (fillW > 0) {
      const barGrad = ctx.createLinearGradient(212, 0, 428, 0);
      barGrad.addColorStop(0, '#ff6b9d');
      barGrad.addColorStop(0.5, '#f7d58b');
      barGrad.addColorStop(1, '#4ade80');
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(212, 56, fillW, 6, 3);
      ctx.fill();
    }

    drawGlassPanel(ctx, 198, VIEW_H - 30, 244, 24, 10);
    const k1 = drawKeycap(ctx, 210, VIEW_H - 26, 'A / D');
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 9.5px Nunito, sans-serif';
    ctx.fillText('Полоса', 210 + k1 + 6, VIEW_H - 15);
    const k2 = drawKeycap(ctx, 314, VIEW_H - 26, 'Пробел');
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('Прыжок', 314 + k2 + 6, VIEW_H - 15);
  }

  private drawChaseBus(ctx: CanvasRenderingContext2D, time: number): void {
    const busZ = Math.max(0.18, 0.72 - (this.progress / 100) * 0.54);
    const p = this.project(0, busZ);
    const bob = Math.sin(time * 18) * 1.5 * p.scale;
    const busImg = assets.get('bus_back');

    if (busImg) {
      const targetH = 104 * p.scale;
      const sc = targetH / busImg.naturalHeight;
      const dw = busImg.naturalWidth * sc;
      const bx = p.x - dw / 2;
      const by = p.y - targetH + bob;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, dw * 0.46, 6 * p.scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm tail-light glow halos
      for (const side of [-0.38, 0.38]) {
        const tx = p.x + dw * side;
        const ty = p.y - targetH * 0.28 + bob;
        const tg = ctx.createRadialGradient(tx, ty, 1, tx, ty, 18 * p.scale);
        tg.addColorStop(0, 'rgba(244, 63, 94, 0.85)');
        tg.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(tx, ty, 18 * p.scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.drawImage(busImg, bx, by, dw, targetH);

      const pillText = this.progress > 75 ? 'ДВЕРИ!' : this.progress > 40 ? 'ПОДОЖДИ!' : 'В ПАРК';
      ctx.font = '800 8px Montserrat, Nunito, sans-serif';
      const pw = Math.ceil(ctx.measureText(pillText).width) + 12;
      drawGlassPanel(ctx, Math.floor(p.x - pw / 2), Math.floor(by - 16), pw, 14, 7, true, '#38bdf8');
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.fillText(pillText, p.x, by - 6.5);
      ctx.textAlign = 'left';
    } else {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(p.scale, p.scale);
      drawBus(ctx, -46, -42, time, 'В ПАРК');
      ctx.restore();
    }
  }

  private drawObject(ctx: CanvasRenderingContext2D, o: ChaseObj, time: number): void {
    const p = this.project(o.lane, o.z);
    if (o.kind === 'coffee') {
      const hover = Math.sin(time * 7 + o.lane) * 4 * p.scale;
      const cy = p.y - 22 * p.scale + hover;
      const glow = ctx.createRadialGradient(p.x, cy, 2, p.x, cy, 22 * p.scale);
      glow.addColorStop(0, 'rgba(253, 230, 138, 0.72)');
      glow.addColorStop(1, 'rgba(253, 230, 138, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, cy, 22 * p.scale, 0, Math.PI * 2);
      ctx.fill();
      const img = assets.get('pickup_coffee');
      if (img) {
        const th = 32 * p.scale;
        const dw = (th / img.naturalHeight) * img.naturalWidth;
        ctx.drawImage(img, p.x - dw / 2, cy - th / 2, dw, th);
      } else {
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(p.x, cy, 9 * p.scale, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (o.kind === 'puddle') {
      const pw = p.laneW * 0.42;
      const ph = 8 * p.scale;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 2 * p.scale, pw, ph, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = Math.max(1, 1.5 * p.scale);
      ctx.stroke();
      ctx.lineWidth = 1;
      return;
    }

    if (o.kind === 'cone') {
      const ch = 30 * p.scale;
      const cw = 22 * p.scale;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, cw * 0.6, 4 * p.scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(p.x - cw / 2, p.y);
      ctx.lineTo(p.x + cw / 2, p.y);
      ctx.lineTo(p.x + cw * 0.16, p.y - ch);
      ctx.lineTo(p.x - cw * 0.16, p.y - ch);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(p.x - cw * 0.28, p.y - ch * 0.56, cw * 0.56, ch * 0.18);
      return;
    }

    // Tall snowbank ('snow')
    const snowImg = assets.get('enemy_snowdrift');
    if (snowImg) {
      const th = 44 * p.scale;
      const dw = (th / snowImg.naturalHeight) * snowImg.naturalWidth;
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, dw * 0.42, 5 * p.scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(snowImg, p.x - dw / 2, p.y - th, dw, th);
    } else {
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 14 * p.scale, 24 * p.scale, 18 * p.scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawChasePlayer(ctx: CanvasRenderingContext2D, time: number): void {
    const p = this.project(this.lanePos, PLAYER_Z);
    const frameIdx = Math.floor(time * 13) % 4;
    const backImg =
      this.jumpY > 6
        ? assets.get('anya_winter_back_jump') ?? assets.get('anya_winter_back_0')
        : assets.get(`anya_winter_back_${frameIdx}`) ??
          assets.get(`anya_winter_back_${frameIdx % 2}`) ??
          assets.get('anya_winter');
    const airScale = Math.max(0.7, 1 - this.jumpY * 0.004);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 20 * airScale, 5.5 * airScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (this.invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.45;
    const bob = this.jumpY <= 0 ? Math.abs(Math.sin(time * 9 * Math.PI)) * 3 : 0;
    ctx.translate(p.x, p.y - this.jumpY - bob);
    ctx.rotate(this.lean * 0.11);

    if (backImg) {
      const th = 72;
      const sc = th / backImg.naturalHeight;
      const dw = backImg.naturalWidth * sc;
      ctx.shadowColor = 'rgba(12, 10, 28, 0.6)';
      ctx.shadowBlur = 8;
      ctx.drawImage(backImg, -dw / 2, -th, dw, th);
    } else {
      ctx.fillStyle = '#475569';
      ctx.fillRect(-14, -56, 28, 36);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(0, -58, 13, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
