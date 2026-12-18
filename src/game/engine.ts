import { assets } from './assets';
import { audio, BgmTrack } from './audio';
import { ChasePhase } from './chase';
import { overlaps, spawnParticles, updateBosses, updateEnemies } from './combat';
import { CutscenePlayer } from './cutscene';
import { DialogueBox } from './dialogue';
import { FinaleScene } from './finale';
import { InputManager } from './input';
import { LEVELS, SECRET_META } from './levels';
import { drawBackground, drawCheckpoint, drawPlatforms } from './render/backgrounds';
import { drawBossBar, drawDialogueOverlay, drawHud, HudRect } from './render/hud';
import {
  drawCollectionScreen,
  drawLevelSelect,
  drawMenuScreen,
  drawPauseOverlay,
  MenuRect
} from './render/screens';
import { drawAnya, drawBoss } from './render/spriteCharacters';
import { drawEnemy, drawPickup, drawProjectile } from './render/spriteEntities';
import { loadSave, resetSave, writeSave } from './save';
import {
  BossEntity,
  CutsceneDef,
  Enemy,
  FloatingText,
  GameScreen,
  GROUND_Y,
  LevelDef,
  LevelId,
  Particle,
  Pickup,
  Projectile,
  SaveData,
  SecretId,
  VIEW_H,
  VIEW_W
} from './types';

export class GameEngine {
  screen: GameScreen = 'menu';
  pausedFrom: GameScreen = 'playing';
  save: SaveData = loadSave();
  dialogue = new DialogueBox();
  cutscene = new CutscenePlayer();
  chase = new ChasePhase();
  finale = new FinaleScene();

  time = 0;
  menuIdx = 0;
  levelIdx = 0;
  pauseIdx = 0;
  selectedSecret: SecretId | null = null;
  showCoupon = false;
  confirmReset = false;
  activeRects: MenuRect[] = [];
  hudRects: HudRect[] = [];

  level: LevelDef = LEVELS[1];
  player = { x: 180, y: GROUND_Y - 34, w: 22, h: 34, vx: 0, vy: 0 };
  facing: 1 | -1 = 1;
  onGround = false;
  wasOnGround = false;
  onIce = false;
  coyote = 0;
  jumpBuf = 0;
  airJumps = 1;
  landSquash = 0;
  comboCount = 0;
  comboTimer = 0;
  runDustTimer = 0;
  screenShake = 0;
  hp = 5;
  maxHp = 5;
  invuln = 0;
  shootCd = 0;
  shootFlash = 0;
  hurtTimer = 0;
  tookDamage = false;
  checkpointReached = false;
  toastText = '';
  toastTimer = 0;
  camX = 0;

  enemies: Enemy[] = [];
  bosses: BossEntity[] = [];
  pickups: Pickup[] = [];
  projectiles: Projectile[] = [];
  particles: Particle[] = [];
  floatingTexts: FloatingText[] = [];
  hitstop = 0;
  fadeAlpha = 0;
  bossStarted = false;
  bossDefeated = false;
  private cutsceneQueue: { def: CutsceneDef; bgm?: BgmTrack }[] = [];
  private cutsceneDoneCb: (() => void) | null = null;

  update(dt: number, input: InputManager): void {
    this.time += dt;
    if (this.landSquash > 0) this.landSquash = Math.max(0, this.landSquash - dt * 5.5);
    if (this.hurtTimer > 0) this.hurtTimer = Math.max(0, this.hurtTimer - dt);
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt);
    if (this.fadeAlpha > 0) this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 2.6);
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastText = '';
    }
    if (input.justPressed('mute')) audio.toggleMute();

    const clicks = input.consumeClicks();
    if (this.screen === 'menu' || this.screen === 'level_select' || this.screen === 'collection') {
      this.handleMenuInput(input, clicks);
      return;
    }

    if (this.screen === 'paused') {
      this.handlePauseInput(input, clicks);
      return;
    }

    if (input.justPressed('pause')) {
      this.pausedFrom = this.screen;
      this.screen = 'paused';
      this.pauseIdx = 0;
      return;
    }

    if ((this.screen === 'playing' || this.screen === 'chase') && !this.dialogue.active) {
      for (const c of clicks) {
        const btn = this.hudRects.find((r) => c.x >= r.x && c.x <= r.x + r.w && c.y >= r.y && c.y <= r.y + r.h);
        if (btn?.id === 'mute') {
          audio.toggleMute();
          return;
        }
        if (btn?.id === 'pause') {
          this.pausedFrom = this.screen;
          this.screen = 'paused';
          this.pauseIdx = 0;
          return;
        }
      }
    }

    if (this.screen === 'cutscene') {
      for (const c of clicks) {
        const skipHit = this.activeRects.find(
          (r) => r.id === 'skip_cutscene' && c.x >= r.x && c.x <= r.x + r.w && c.y >= r.y && c.y <= r.y + r.h
        );
        if (skipHit) {
          this.cutsceneQueue = [];
          this.dialogue.clear();
          const cb = this.cutsceneDoneCb;
          this.cutsceneDoneCb = null;
          if (cb) cb();
          else {
            this.triggerFade();
            this.screen = 'playing';
          }
          return;
        }
      }
    }

    if (this.dialogue.active) {
      this.dialogue.update(dt);
      if (
        input.justPressed('action') ||
        input.justPressed('jump') ||
        input.justPressed('shoot') ||
        clicks.length > 0
      ) {
        this.dialogue.advance();
      }
      if (this.screen === 'cutscene') this.cutscene.update(dt);
      if (this.screen === 'finale') this.finale.update(dt);
      return;
    }

    if (this.screen === 'cutscene') {
      this.cutscene.update(dt);
      if (!this.dialogue.active) this.screen = 'playing';
      return;
    }
    if (this.screen === 'finale') {
      this.finale.update(dt);
      if (this.finale.phase === 'card') {
        for (const c of clicks) {
          const hit = this.activeRects.find((r) => c.x >= r.x && c.x <= r.x + r.w && c.y >= r.y && c.y <= r.y + r.h);
          if (hit?.id === 'card_style_group') {
            this.finale.postcardStyle = 'group';
            audio.pickupCoffee();
            return;
          }
          if (hit?.id === 'card_style_couple') {
            this.finale.postcardStyle = 'couple';
            audio.pickupCoffee();
            return;
          }
          if (hit?.id === 'download_card') {
            this.finale.downloadPostcard(this.save);
            return;
          }
          if (hit?.id === 'finale_menu') {
            audio.stopBgm();
            this.triggerFade();
            this.screen = 'menu';
            return;
          }
        }
        if (input.justPressed('action') || input.justPressed('jump')) {
          audio.stopBgm();
          this.triggerFade();
          this.screen = 'menu';
        }
      }
      return;
    }

    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
      return;
    }

    if (this.screen === 'chase') {
      this.chase.update(dt, input, () => {
        this.dialogue.start(this.level.bossDefeatDialogue, () => this.onLevelCleared());
      });
      return;
    }

    this.updatePlatformer(dt, input, clicks[0]);
  }

  private handleMenuInput(input: InputManager, clicks: { x: number; y: number }[]): void {
    const count = this.screen === 'menu' ? 3 : this.screen === 'level_select' ? 4 : 1;
    let idx = this.screen === 'menu' ? this.menuIdx : this.levelIdx;
    if (input.justPressed('up')) idx = (idx - 1 + count) % count;
    if (input.justPressed('down')) idx = (idx + 1) % count;
    if (this.screen === 'menu') this.menuIdx = idx;
    else this.levelIdx = idx;

    if (input.justPressed('pause') && this.screen !== 'menu') {
      if (this.selectedSecret || this.showCoupon) {
        this.selectedSecret = null;
        this.showCoupon = false;
        return;
      }
      this.confirmReset = false;
      this.screen = 'menu';
      return;
    }

    for (const c of clicks) {
      const hit = this.activeRects.find((r) => c.x >= r.x && c.x <= r.x + r.w && c.y >= r.y && c.y <= r.y + r.h);
      if (hit) return this.triggerMenuAction(hit.id);
    }

    if (input.justPressed('action') || input.justPressed('jump')) {
      if (this.selectedSecret || this.showCoupon) {
        this.selectedSecret = null;
        this.showCoupon = false;
        return;
      }
      if (this.screen === 'menu') this.triggerMenuAction(['start', 'levels', 'collection'][this.menuIdx]);
      else if (this.screen === 'level_select') this.triggerMenuAction(['lv_1', 'lv_2', 'lv_3', 'back'][this.levelIdx]);
      else this.screen = 'menu';
    }
  }

  private handlePauseInput(input: InputManager, clicks: { x: number; y: number }[]): void {
    if (input.justPressed('up')) this.pauseIdx = (this.pauseIdx + 2) % 3;
    if (input.justPressed('down')) this.pauseIdx = (this.pauseIdx + 1) % 3;
    for (const c of clicks) {
      const hit = this.activeRects.find((r) => c.x >= r.x && c.x <= r.x + r.w && c.y >= r.y && c.y <= r.y + r.h);
      if (hit) return this.triggerMenuAction(hit.id);
    }
    if (input.justPressed('action') || input.justPressed('jump')) {
      this.triggerMenuAction(['resume', 'restart', 'menu'][this.pauseIdx]);
    }
  }

  private triggerMenuAction(id: string): void {
    if (id !== 'reset_confirm') this.confirmReset = false;
    if (id === 'start' || id === 'lv_1') this.startLevel(1);
    else if (id === 'lv_2') this.startLevel(2);
    else if (id === 'lv_3') this.startLevel(3);
    else if (id === 'levels') {
      this.screen = 'level_select';
      this.levelIdx = 0;
    } else if (id === 'collection') {
      this.selectedSecret = null;
      this.showCoupon = false;
      this.confirmReset = false;
      this.screen = 'collection';
    } else if (id.startsWith('secret_')) {
      this.selectedSecret = id.replace('secret_', '') as SecretId;
      audio.secretFound();
    } else if (id === 'open_coupon') {
      this.showCoupon = true;
      audio.confettiPop();
    } else if (id === 'close_modal') {
      this.selectedSecret = null;
      this.showCoupon = false;
    } else if (id === 'reset_confirm') {
      if (!this.confirmReset) {
        this.confirmReset = true;
      } else {
        this.save = resetSave();
        this.confirmReset = false;
        this.selectedSecret = null;
        this.showCoupon = false;
        audio.pickupCoffee();
      }
    } else if (id === 'back' || id === 'menu') {
      this.selectedSecret = null;
      this.showCoupon = false;
      audio.stopBgm();
      this.triggerFade();
      this.screen = 'menu';
    } else if (id === 'resume') this.screen = this.pausedFrom;
    else if (id === 'restart') this.startLevel(this.level.id);
    else if (id === 'reset_save') {
      this.save = resetSave();
    }
  }

  private preloadLevelAssets(def: LevelDef): void {
    const keys = new Set<string>(['pickup_coffee']);
    def.rooms?.forEach((r) => keys.add(r.bgKey));
    if (def.introCutscene?.imageKey) keys.add(def.introCutscene.imageKey);
    if (def.bossCutscene?.imageKey) keys.add(def.bossCutscene.imageKey);
    if (def.victoryCutscene?.imageKey) keys.add(def.victoryCutscene.imageKey);
    def.prologueSlides?.forEach((s) => keys.add(s.imageKey));

    const prefix = `anya_${def.outfit}`;
    keys.add(prefix);
    keys.add(`portrait_anya_${def.outfit}`);
    if (def.outfit === 'home') {
      keys.add('portrait_anya_home_happy');
      keys.add('portrait_anya_home_shock');
    } else if (def.outfit === 'office') {
      keys.add('portrait_anya_office_smirk');
      keys.add('portrait_anya_office_happy');
    } else {
      keys.add('portrait_anya_winter_happy');
    }
    for (const st of ['blink', 'idle2', 'jump', 'fall', 'land', 'hurt', 'shoot', 'run_shoot_0', 'run_shoot_1']) {
      keys.add(`${prefix}_${st}`);
    }
    for (let i = 0; i < 8; i++) {
      keys.add(`${prefix}_run_${i}`);
    }

    for (const e of def.enemies) keys.add(`enemy_${e.kind}`);
    for (const b of def.bosses) keys.add(b.kind);
    for (const p of def.platforms) {
      if (p.prop && p.prop !== 'bg_surface') keys.add(`prop_${p.prop}`);
    }
    for (const s of def.secretIds) keys.add(`secret_${s}`);

    if (def.hasChasePhase) {
      for (const k of [
        'bus_back',
        'anya_winter_back_0',
        'anya_winter_back_1',
        'anya_winter_back_2',
        'anya_winter_back_3',
        'anya_winter_back_jump',
        'bg_finale_party',
        'cg_finale_group',
        'cg_wish_mama',
        'cg_wish_kabzh',
        'cg_wish_sonya_trio',
        'cg_wish_girls',
        'cg_epilogue_couple',
        'guest_egor',
        'guest_mama',
        'guest_kabzh',
        'guest_sonya_alex_marti',
        'guest_alsu',
        'guest_alina'
      ]) {
        keys.add(k);
      }
    }

    assets.preload([...keys]);
  }

  startLevel(id: LevelId, fromCheckpoint = false): void {
    const def = LEVELS[id];
    this.preloadLevelAssets(def);
    this.level = def;
    this.screen = 'playing';
    if (!fromCheckpoint) this.checkpointReached = false;
    const spawnX = fromCheckpoint && this.checkpointReached ? def.checkpointX : def.spawn.x;
    this.player = { x: spawnX, y: GROUND_Y - 34, w: 22, h: 34, vx: 0, vy: 0 };
    this.facing = 1;
    this.hp = this.maxHp;
    this.invuln = 0;
    this.airJumps = 1;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.hurtTimer = 0;
    if (!fromCheckpoint) this.tookDamage = false;
    this.bossStarted = false;
    this.bossDefeated = false;
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.cutsceneQueue = [];
    this.cutsceneDoneCb = null;
    this.hitstop = 0;
    this.triggerFade();
    if (!fromCheckpoint && def.prologueSlides?.length) {
      audio.playBgm('prologue');
    } else {
      audio.playBgm(def.theme);
    }
    this.camX = Math.max(0, Math.min(def.worldW - VIEW_W, spawnX - VIEW_W * 0.35));

    this.enemies = def.enemies.map((e) => ({
      ...e,
      w: e.kind === 'bed_mess' ? 30 : e.kind === 'icicle' ? 14 : 22,
      h: e.kind === 'dust_bunny' ? 18 : e.kind === 'icicle' ? 24 : 28,
      vx: e.speed ?? 44,
      vy: 0,
      hp: e.hp ?? 1,
      maxHp: e.hp ?? 1,
      facing: 1,
      shootTimer: 1.5,
      stunTimer: 0,
      alive: true,
      startY: e.y
    }));

    this.bosses = def.bosses.map((b) => {
      const w = b.kind === 'lena' ? 48 : 26;
      const h = b.kind === 'lena' ? 56 : 42;
      return {
        ...b,
        w,
        h,
        y: GROUND_Y - h,
        vx: b.kind === 'anton' ? -72 : -54,
        vy: 0,
        maxHp: b.hp,
        facing: -1,
        timer: b.kind === 'lena' ? 1.4 : 0.7,
        invulnTimer: 0,
        alive: true,
        onGround: true,
        phase: 'patrol' as const
      };
    });

    this.pickups = def.pickups.map((p, idx) => ({
      ...p,
      w: 16,
      h: 16,
      collected: p.kind === 'secret' && p.secretId ? this.save.secrets[p.secretId] : false,
      bobOffset: idx * 1.3
    }));

    if (!fromCheckpoint) {
      if (def.prologueSlides?.length || def.introCutscene) {
        const queue: { def: CutsceneDef; bgm?: BgmTrack }[] = [
          ...(def.prologueSlides ?? []).map((s) => ({ def: s, bgm: 'prologue' as BgmTrack })),
          ...(def.introCutscene ? [{ def: def.introCutscene, bgm: def.theme as BgmTrack }] : [])
        ];
        this.startCutsceneQueue(queue, () => {
          this.triggerFade();
          audio.playBgm(def.theme);
          this.screen = 'playing';
        });
      } else {
        this.dialogue.start(def.introDialogue);
      }
    }
  }

  private startCutsceneQueue(items: { def: CutsceneDef; bgm?: BgmTrack }[], onDone: () => void): void {
    this.cutsceneQueue = items.slice();
    this.cutsceneDoneCb = onDone;
    this.advanceCutsceneQueue();
  }

  private advanceCutsceneQueue(): void {
    const next = this.cutsceneQueue.shift();
    if (!next) {
      const cb = this.cutsceneDoneCb;
      this.cutsceneDoneCb = null;
      cb?.();
      return;
    }
    this.screen = 'cutscene';
    this.triggerFade();
    if (next.bgm) audio.playBgm(next.bgm);
    this.cutscene.start(next.def);
    this.dialogue.start(next.def.lines, () => this.advanceCutsceneQueue());
  }

  private showToast(text: string): void {
    this.toastText = text;
    this.toastTimer = 2.4;
  }

  private triggerFade(): void {
    this.fadeAlpha = 1;
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 0.85,
      maxLife: 0.85,
      vy: -36
    });
  }

  private updatePlatformer(dt: number, input: InputManager, clickPos?: { x: number; y: number }): void {
    if (this.invuln > 0) this.invuln -= dt;
    if (this.shootCd > 0) this.shootCd -= dt;
    if (this.shootFlash > 0) this.shootFlash -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.comboCount = 0;
    }

    const dir = (input.held('right') ? 1 : 0) - (input.held('left') ? 1 : 0);
    if (dir !== 0) this.facing = dir as 1 | -1;
    const targetVx = dir * 155;
    const accel = this.onIce ? 270 : 1280;
    if (this.player.vx < targetVx) this.player.vx = Math.min(targetVx, this.player.vx + accel * dt);
    else if (this.player.vx > targetVx) this.player.vx = Math.max(targetVx, this.player.vx - accel * dt);

    if (this.onGround) {
      this.coyote = 0.12;
      this.airJumps = 1;
    } else if (this.coyote > 0) {
      this.coyote -= dt;
    }

    if (input.justPressed('jump')) this.jumpBuf = 0.12;
    else if (this.jumpBuf > 0) this.jumpBuf -= dt;

    if (this.jumpBuf > 0 && this.coyote > 0) {
      this.player.vy = -355;
      this.onGround = false;
      this.coyote = 0;
      this.jumpBuf = 0;
      audio.jump();
    } else if (this.jumpBuf > 0 && this.airJumps > 0) {
      this.player.vy = -315;
      this.airJumps = 0;
      this.jumpBuf = 0;
      audio.jump();
      spawnParticles(this.particles, this.player.x + 11, this.player.y + this.player.h, '#6cf2ff', 6);
      spawnParticles(this.particles, this.player.x + 11, this.player.y + this.player.h, '#ff9ebb', 4);
    }
    if (!input.held('jump') && this.player.vy < -130) this.player.vy *= 0.86;

    if ((input.held('shoot') || Boolean(clickPos)) && this.shootCd <= 0) {
      this.shootCd = 0.24;
      this.shootFlash = 0.1;
      audio.mogotelShoot();
      let vx = this.facing * 295;
      let vy = 0;
      if (clickPos) {
        const clickWorldX = clickPos.x + this.camX;
        this.facing = clickWorldX >= this.player.x + 11 ? 1 : -1;
        const muzzleX = this.player.x + (this.facing === 1 ? 22 : -2);
        const muzzleY = this.player.y + 17;
        const ang = Math.max(-0.48, Math.min(0.48, Math.atan2(clickPos.y - muzzleY, Math.max(24, Math.abs(clickWorldX - muzzleX)))));
        vx = this.facing * 295 * Math.cos(ang);
        vy = 295 * Math.sin(ang);
      }
      this.projectiles.push({
        x: this.player.x + (this.facing === 1 ? 22 : -2),
        y: this.player.y + 17,
        vx,
        vy,
        r: 4,
        fromPlayer: true,
        colorSeed: Math.floor(Math.random() * 5),
        life: 1.25,
        kind: 'mogatel'
      });
    }

    this.movePlayerAndCollide(dt);

    if (this.onGround && !this.wasOnGround) {
      this.landSquash = 1;
      const dustColor =
        this.level.theme === 'winter' ? '#e0f2fe' : this.level.theme === 'office' ? '#cbd5e1' : '#e5d4c0';
      spawnParticles(this.particles, this.player.x + 11, this.player.y + this.player.h, dustColor, 5);
    }
    this.wasOnGround = this.onGround;
    if (this.onGround && Math.abs(this.player.vx) > 40) {
      this.runDustTimer -= dt;
      if (this.runDustTimer <= 0) {
        this.runDustTimer = 0.16;
        const dustColor =
          this.level.theme === 'winter' ? '#e0f2fe' : this.level.theme === 'office' ? '#cbd5e1' : '#e5d4c0';
        spawnParticles(this.particles, this.player.x + 11 - this.facing * 8, this.player.y + this.player.h, dustColor, 2);
      }
    }

    if (!this.checkpointReached && this.player.x >= this.level.checkpointX) {
      this.checkpointReached = true;
      audio.pickupCoffee();
      this.showToast('ЧЕКПОИНТ СОХРАНЁН!');
    }

    if (!this.bossStarted && this.player.x >= this.level.bossTriggerX) {
      this.bossStarted = true;
      if (this.level.hasChasePhase) {
        this.dialogue.start(this.level.bossDialogue, () => {
          this.chase.reset();
          this.triggerFade();
          this.screen = 'chase';
          audio.playBgm('chase');
        });
        return;
      }
      if (this.level.bossCutscene) {
        this.startCutsceneQueue([{ def: this.level.bossCutscene }], () => {
          this.triggerFade();
          this.screen = 'playing';
        });
        return;
      }
      this.dialogue.start(this.level.bossDialogue);
    }

    updateEnemies(this.enemies, this.projectiles, this.player, dt, () => this.hurtPlayer());
    if (this.bossStarted && !this.bossDefeated) {
      updateBosses(
        this.bosses,
        this.projectiles,
        this.player,
        this.level.arenaMinX,
        this.level.arenaMaxX,
        dt,
        () => this.hurtPlayer(),
        (sx, sy) => {
          this.screenShake = 0.28;
          audio.bossHit();
          spawnParticles(this.particles, sx, sy, '#cbd5e1', 16);
        },
        (b) => {
          this.screenShake = 0.3;
          this.hitstop = 0.06;
          audio.secretFound();
          spawnParticles(this.particles, b.x + b.w / 2, b.y + b.h / 2, '#ff9ebb', 22);
          spawnParticles(this.particles, b.x + b.w / 2, b.y + b.h / 2, '#fde047', 16);
          this.spawnFloatingText(b.x + b.w / 2, b.y - 16, '★ ФАЗА 2!', '#fde047');
          const hasArenaCoffee = this.pickups.some(
            (p) => !p.collected && p.kind === 'coffee' && p.x >= this.level.arenaMinX
          );
          if (this.hp < this.maxHp && !hasArenaCoffee) {
            this.pickups.push({
              kind: 'coffee',
              x: Math.floor((this.level.arenaMinX + this.level.arenaMaxX) / 2),
              y: GROUND_Y - 22,
              w: 16,
              h: 16,
              collected: false,
              bobOffset: 0
            });
          }
        }
      );
    }

    this.updateProjectiles(dt);
    this.updatePickups();
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);

    const minCam = this.bossStarted && !this.level.hasChasePhase ? this.level.arenaMinX : 0;
    const maxCam = Math.max(0, this.level.worldW - VIEW_W);
    const targetCam = Math.max(minCam, Math.min(maxCam, this.player.x - VIEW_W * 0.36));
    this.camX += (targetCam - this.camX) * Math.min(1, dt * 8);
  }

  private movePlayerAndCollide(dt: number): void {
    const minX = this.bossStarted && !this.level.hasChasePhase ? this.level.arenaMinX : 0;
    const maxX = this.bossStarted && !this.level.hasChasePhase ? this.level.arenaMaxX : this.level.worldW;

    this.player.x = Math.max(minX, Math.min(maxX - this.player.w, this.player.x + this.player.vx * dt));
    for (const p of this.level.platforms) {
      if (p.kind !== 'solid' && p.kind !== 'ice') continue;
      if (overlaps(this.player.x, this.player.y, this.player.w, this.player.h, p.x, p.y, p.w, p.h)) {
        if (this.player.vx > 0) this.player.x = p.x - this.player.w;
        else if (this.player.vx < 0) this.player.x = p.x + p.w;
        this.player.vx = 0;
      }
    }

    const prevBottom = this.player.y + this.player.h;
    this.player.vy = Math.min(480, this.player.vy + 900 * dt);
    this.player.y += this.player.vy * dt;
    this.onGround = false;
    this.onIce = false;

    for (const p of this.level.platforms) {
      if (p.kind === 'fake_wall' || p.kind === 'door') continue;
      if (!overlaps(this.player.x, this.player.y, this.player.w, this.player.h, p.x, p.y, p.w, p.h)) continue;
      if (p.kind === 'oneway') {
        if (this.player.vy >= 0 && prevBottom <= p.y + 7) {
          this.player.y = p.y - this.player.h;
          this.player.vy = 0;
          this.onGround = true;
        }
      } else {
        if (this.player.vy >= 0) {
          this.player.y = p.y - this.player.h;
          this.player.vy = 0;
          this.onGround = true;
          if (p.kind === 'ice') this.onIce = true;
        } else {
          this.player.y = p.y + p.h;
          this.player.vy = 0;
        }
      }
    }

    if (this.player.y > VIEW_H + 30) {
      this.hurtPlayer(true);
      this.player.x = Math.max(this.level.spawn.x, this.player.x - 100);
      this.player.y = 180;
      this.player.vy = 0;
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      if (!pr) continue;
      pr.x += pr.vx * dt;
      if (pr.kind === 'jira' || pr.kind === 'drop') pr.vy += 280 * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.fromPlayer) {
        let hit = false;
        for (const e of this.enemies) {
          if (!e.alive) continue;
          if (overlaps(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, e.x, e.y, e.w, e.h)) {
            e.hp -= 1;
            e.stunTimer = 0.22;
            e.x = Math.max(e.minX, Math.min(e.maxX, e.x + Math.sign(pr.vx || 1) * 10));
            if ((e.kind === 'dust_bunny' || e.kind === 'jira_ticket' || e.kind === 'snowdrift') && Math.abs(e.y - e.startY) < 4) {
              e.vy = -90;
            }
            hit = true;
            spawnParticles(this.particles, pr.x, pr.y, '#ff6b9d', 8);
            if (e.hp <= 0) {
              e.alive = false;
              this.hitstop = 0.032;
              this.comboCount += 1;
              this.comboTimer = 3.5;
              const comboLabel =
                this.comboCount >= 4
                  ? `×${this.comboCount} ЗЛОДЕЙКА!`
                  : this.comboCount === 3
                    ? '×3 СУПЕР-МОГ!'
                    : this.comboCount === 2
                      ? '×2 МОГ!'
                      : 'МОГНУЛА!';
              this.spawnFloatingText(
                e.x + e.w / 2,
                e.y,
                comboLabel,
                this.comboCount >= 3 ? '#fde047' : '#ff9ebb'
              );
              if (this.comboCount >= 2) {
                spawnParticles(this.particles, e.x + e.w / 2, e.y + 10, '#6cf2ff', 6);
              }
              audio.enemyDefeat();
            } else audio.enemyHit();
            break;
          }
        }
        if (!hit && this.bossStarted) {
          for (const b of this.bosses) {
            if (!b.alive || b.invulnTimer > 0) continue;
            if (overlaps(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, b.x, b.y, b.w, b.h)) {
              b.hp -= 1;
              b.invulnTimer = 0.42;
              this.screenShake = 0.14;
              this.hitstop = 0.042;
              hit = true;
              audio.bossHit();
              spawnParticles(this.particles, pr.x, pr.y, '#fde047', 12);
              this.spawnFloatingText(b.x + b.w / 2, b.y, '-1', '#fde047');
              if (b.hp <= 0) {
                b.alive = false;
                this.hitstop = 0.06;
                this.spawnFloatingText(b.x + b.w / 2, b.y - 12, 'ПОБЕДА!', '#4ade80');
                this.checkBossesCleared();
              }
              break;
            }
          }
        }
        if (hit) this.projectiles.splice(i, 1);
      } else if (overlaps(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, this.player.x, this.player.y, this.player.w, this.player.h)) {
        this.projectiles.splice(i, 1);
        this.hurtPlayer();
        if (this.projectiles.length === 0) return;
      }
    }
  }

  private checkBossesCleared(): void {
    if (this.bosses.every((b) => !b.alive)) {
      this.bossDefeated = true;
      audio.bossDefeat();
      if (this.level.victoryCutscene) {
        this.screen = 'cutscene';
        this.cutscene.start(this.level.victoryCutscene);
        this.dialogue.start(this.level.victoryCutscene.lines, () => this.onLevelCleared());
      } else {
        this.dialogue.start(this.level.bossDefeatDialogue, () => this.onLevelCleared());
      }
    }
  }

  private onLevelCleared(): void {
    if (!this.tookDamage) {
      this.save.noHitClears[this.level.id] = true;
      writeSave(this.save);
    }
    if (this.level.id === 1) this.startLevel(2);
    else if (this.level.id === 2) this.startLevel(3);
    else {
      this.save.completedGame = true;
      writeSave(this.save);
      this.triggerFade();
      this.screen = 'finale';
      this.finale.start(this.dialogue);
    }
  }

  private updatePickups(): void {
    for (const p of this.pickups) {
      if (p.collected) continue;
      if (overlaps(this.player.x, this.player.y, this.player.w, this.player.h, p.x, p.y, p.w, p.h)) {
        p.collected = true;
        if (p.kind === 'coffee') {
          this.hp = Math.min(this.maxHp, this.hp + 1);
          audio.pickupCoffee();
          spawnParticles(this.particles, p.x + 8, p.y + 8, '#fde68a', 8);
          this.spawnFloatingText(p.x + 8, p.y, '+1 ♥', '#fde68a');
        } else if (p.secretId) {
          this.save.secrets[p.secretId] = true;
          writeSave(this.save);
          audio.secretFound();
          spawnParticles(this.particles, p.x + 8, p.y + 8, '#ff9ebb', 16);
          this.showToast(`СЕКРЕТ: ${SECRET_META[p.secretId].title}`);
          const reaction = this.level.secretReactions[p.secretId];
          if (reaction) this.dialogue.start(reaction);
        }
      }
    }
  }

  private hurtPlayer(ignoreInvuln = false): void {
    if (!ignoreInvuln && this.invuln > 0) return;
    this.hp -= 1;
    this.invuln = 1.2;
    this.hurtTimer = 0.28;
    this.screenShake = 0.18;
    this.tookDamage = true;
    audio.playerHurt();
    spawnParticles(this.particles, this.player.x + 11, this.player.y + 16, '#f43f5e', 10);
    this.spawnFloatingText(this.player.x + 11, this.player.y - 4, 'Ой!', '#fb7185');
    if (this.hp <= 0) this.startLevel(this.level.id, this.checkpointReached);
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.y += f.vy * dt;
      f.life -= dt;
      if (f.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.gravity) p.vy += p.gravity * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    this.renderScene(ctx);
    if (this.fadeAlpha > 0) {
      ctx.fillStyle = `rgba(12, 9, 24, ${this.fadeAlpha})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  private renderScene(ctx: CanvasRenderingContext2D): void {
    ctx.imageSmoothingEnabled = assets.smoothArt;
    ctx.imageSmoothingQuality = 'high';
    if (this.screen === 'menu') {
      this.activeRects = drawMenuScreen(ctx, this.menuIdx, this.time, this.save);
      return;
    }
    if (this.screen === 'level_select') {
      this.activeRects = drawLevelSelect(ctx, this.levelIdx, this.save);
      return;
    }
    if (this.screen === 'collection') {
      this.activeRects = drawCollectionScreen(
        ctx,
        this.save,
        this.selectedSecret,
        this.showCoupon,
        this.confirmReset,
        this.time
      );
      return;
    }
    if (this.screen === 'cutscene') {
      this.activeRects = this.cutscene.draw(ctx);
      if (this.dialogue.active) drawDialogueOverlay(ctx, this.dialogue, this.time, !this.cutscene.def?.showPortraits);
      return;
    }
    if (this.screen === 'finale') {
      this.activeRects = this.finale.draw(ctx, this.save, this.time, this.dialogue.currentLine);
      if (this.dialogue.active) drawDialogueOverlay(ctx, this.dialogue, this.time);
      return;
    }
    if (this.screen === 'chase') {
      this.chase.draw(ctx, this.time);
      this.hudRects = drawHud(ctx, this.chase.hp, 5, this.level, this.save, audio.isMuted(), '', 'Погоня', 0);
      if (this.dialogue.active) drawDialogueOverlay(ctx, this.dialogue, this.time);
      return;
    }

    ctx.save();
    if (this.screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 4);
    }
    const hasHdBg = drawBackground(ctx, this.level.theme, this.camX, this.time, this.level.rooms);
    drawCheckpoint(ctx, this.level.checkpointX, this.camX, this.checkpointReached);
    drawPlatforms(ctx, this.level.platforms, this.level.theme, this.camX, this.player.x, this.player.y, hasHdBg);
    for (const pk of this.pickups) drawPickup(ctx, pk, this.camX, this.time);
    for (const e of this.enemies) drawEnemy(ctx, e, this.camX, this.time);
    for (const b of this.bosses) drawBoss(ctx, b, this.camX, this.time);

    drawAnya(
      ctx,
      this.player.x - this.camX,
      this.player.y,
      this.facing,
      this.time,
      Math.abs(this.player.vx) > 15,
      this.onGround,
      this.shootFlash,
      this.invuln > 0,
      this.level.outfit,
      this.landSquash,
      this.player.vy,
      this.hurtTimer
    );

    for (const pr of this.projectiles) drawProjectile(ctx, pr, this.camX, this.time);
    for (const pt of this.particles) {
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.floor(pt.x - this.camX), Math.floor(pt.y), pt.size, pt.size);
    }
    for (const ft of this.floatingTexts) {
      const fx = Math.floor(ft.x - this.camX);
      const fy = Math.floor(ft.y);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      ctx.font = '800 10px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(15, 10, 28, 0.88)';
      ctx.strokeText(ft.text, fx, fy);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, fx, fy);
      ctx.restore();
    }
    ctx.restore();

    const roomLabel = this.level.rooms?.find((r) => this.player.x >= r.startX && this.player.x < r.endX)?.label;
    this.hudRects = drawHud(
      ctx,
      this.hp,
      this.maxHp,
      this.level,
      this.save,
      audio.isMuted(),
      this.toastText,
      roomLabel,
      this.shootCd
    );
    if (this.bossStarted && !this.bossDefeated) drawBossBar(ctx, this.bosses);
    if (this.dialogue.active) drawDialogueOverlay(ctx, this.dialogue, this.time);
    if (this.screen === 'paused') this.activeRects = drawPauseOverlay(ctx, this.pauseIdx);
  }
}
