import { audio } from './audio';
import { BossEntity, Enemy, EnemyKind, GROUND_Y, Particle, Projectile } from './types';

const ENEMY_QUIPS: Record<EnemyKind, string> = {
  bed_mess: 'Заправь меня!',
  dirty_dishes: 'Помой нас!',
  dust_bunny: 'Апчхи!',
  frying_pan: 'Жарь омлет!',
  anxiety: 'А вдруг?!',
  colleague: 'Есть минутка?',
  client: 'Нужно вчера!',
  deepseek: 'Проверь я тут чуть чуть предложений внес...',
  jira_ticket: 'Срочный тикет!',
  tg_bot: 'Ошибка 502!',
  lag_wifi: 'Клод будет в бане...',
  map_bug: 'Карта упала!',
  icicle: 'Холодно!',
  snowdrift: 'Бррр!',
  wind_gust: 'Берегись!'
};

export interface PlayerBox {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
}

export function spawnParticles(
  particles: Particle[],
  x: number,
  y: number,
  color: string,
  count: number
): void {
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 150,
      vy: -45 - Math.random() * 95,
      size: 2 + Math.floor(Math.random() * 2),
      color,
      life: 0.35 + Math.random() * 0.3,
      maxLife: 0.65,
      gravity: 260
    });
  }
}

export function updateEnemies(
  enemies: Enemy[],
  projectiles: Projectile[],
  player: PlayerBox,
  dt: number,
  onHurtPlayer: () => void
): void {
  for (const e of enemies) {
    if (!e.alive) continue;
    if (e.stunTimer > 0) e.stunTimer -= dt;
    if (e.bubbleTimer && e.bubbleTimer > 0) e.bubbleTimer -= dt;
    if (e.bubbleCd && e.bubbleCd > 0) e.bubbleCd -= dt;

    if (
      Math.abs(player.x - e.x) < 165 &&
      (e.bubbleCd ?? 0) <= 0 &&
      enemies.filter((x) => x.alive && (x.bubbleTimer ?? 0) > 0).length < 2
    ) {
      e.bubbleText = ENEMY_QUIPS[e.kind];
      e.bubbleTimer = 1.6;
      e.bubbleCd = 6.5;
    }

    if (e.kind === 'icicle') {
      if (!e.triggered && Math.abs(player.x - e.x) < 52 && player.y > e.y) {
        e.triggered = true;
      }
      if (e.triggered) {
        e.vy += 450 * dt;
        e.y += e.vy * dt;
        if (e.y > GROUND_Y + 8) e.alive = false;
      }
    } else {
      const slow = e.stunTimer > 0 ? 0.35 : 1;
      const isLunger =
        e.kind === 'bed_mess' || e.kind === 'client' || e.kind === 'colleague' || e.kind === 'map_bug';
      const nearSameRow = isLunger && Math.abs(player.x - e.x) < 145 && Math.abs(player.y - e.y) < 48;
      if (nearSameRow && e.stunTimer <= 0) {
        const chaseDir = player.x < e.x ? -1 : 1;
        e.vx = chaseDir * Math.abs(e.vx);
        e.facing = chaseDir as 1 | -1;
      }
      const lungeMult = nearSameRow ? 1.45 : 1;
      e.x += e.vx * lungeMult * slow * dt;
      if (e.x < e.minX) {
        e.x = e.minX;
        e.vx = Math.abs(e.vx);
        e.facing = 1;
      } else if (e.x > e.maxX) {
        e.x = e.maxX;
        e.vx = -Math.abs(e.vx);
        e.facing = -1;
      }

      if (e.kind === 'frying_pan' || e.kind === 'map_bug') {
        e.y = e.startY - Math.abs(Math.sin(performance.now() * 0.0055 + e.x * 0.02)) * 26;
      } else if (e.kind === 'dust_bunny' || e.kind === 'jira_ticket' || e.kind === 'snowdrift') {
        e.vy += 460 * dt;
        e.y += e.vy * dt;
        if (e.y >= e.startY) {
          e.y = e.startY;
          const hopWave = Math.sin(performance.now() * 0.0042 + e.x * 0.03);
          e.vy = hopWave > 0.72 && e.stunTimer <= 0 ? -175 : 0;
        }
      } else if (e.kind === 'anxiety' || e.kind === 'wind_gust') {
        const dx = Math.abs(player.x - e.x);
        const swoop = dx < 145 && player.y > e.startY - 10 ? Math.max(0, 1 - dx / 145) * 28 : 0;
        e.y = e.startY + Math.sin(performance.now() * 0.004 + e.x * 0.03) * 14 + swoop;
      }

      if (
        e.kind === 'deepseek' ||
        e.kind === 'dirty_dishes' ||
        e.kind === 'tg_bot' ||
        e.kind === 'client' ||
        e.kind === 'lag_wifi'
      ) {
        e.shootTimer -= dt;
        const maxDist = e.kind === 'client' || e.kind === 'lag_wifi' ? 210 : 260;
        if (e.shootTimer <= 0 && Math.abs(player.x - e.x) < maxDist) {
          e.shootTimer =
            e.kind === 'dirty_dishes' || e.kind === 'client' ? 3.0 : e.kind === 'lag_wifi' ? 3.2 : 2.4;
          const dir = player.x < e.x ? -1 : 1;
          projectiles.push({
            x: e.x + e.w / 2,
            y: e.y + 8,
            vx: dir * (e.kind === 'lag_wifi' ? 105 : 125),
            vy: e.kind === 'dirty_dishes' || e.kind === 'client' ? -80 : 12,
            r: 4,
            fromPlayer: false,
            colorSeed: 0,
            life: 2.3,
            kind: e.kind === 'dirty_dishes' ? 'drop' : e.kind === 'client' ? 'question' : 'glitch'
          });
        }
      }
    }

    if (overlaps(player.x, player.y, player.w, player.h, e.x, e.y, e.w, e.h)) {
      if (player.vy > 20 && player.y + player.h - 8 < e.y + 10 && e.kind !== 'icicle') {
        e.hp -= 1;
        e.stunTimer = 0.25;
        player.vy = -260;
        if (e.hp <= 0) {
          e.alive = false;
          audio.enemyDefeat();
        } else {
          audio.enemyHit();
        }
      } else {
        onHurtPlayer();
      }
    }
  }
}

export function updateBosses(
  bosses: BossEntity[],
  projectiles: Projectile[],
  player: PlayerBox,
  arenaMinX: number,
  arenaMaxX: number,
  dt: number,
  onHurtPlayer: () => void,
  onBossSlam?: (x: number, y: number) => void,
  onBossPhase2?: (b: BossEntity) => void
): void {
  const lenaLines = ['СРОЧНО!', 'СОЗВОН!', 'ГДЕ ТЗ?', 'ЗАДАВЛЮ!'];
  for (const b of bosses) {
    if (!b.alive) continue;
    if (b.invulnTimer > 0) b.invulnTimer -= dt;
    if (b.bubbleTimer && b.bubbleTimer > 0) b.bubbleTimer -= dt;

    if (!b.phase2) {
      const halfHp = b.hp <= Math.ceil(b.maxHp / 2);
      const partnerDown = b.kind !== 'yulia' && bosses.some((other) => other !== b && !other.alive);
      if (halfHp || partnerDown) {
        b.phase2 = true;
        b.bubbleText =
          b.kind === 'yulia'
            ? 'РЕЖИМ ДИВЫ!'
            : b.kind === 'lena'
              ? 'ЭКСТРЕННЫЙ СОЗВОН!'
              : '...РЕЛИЗ СЕГОДНЯ.';
        b.bubbleTimer = 2.2;
        onBossPhase2?.(b);
      }
    }

    if (b.phase !== 'dash') {
      b.facing = player.x < b.x ? -1 : 1;
    }

    if (b.kind === 'lena') {
      updateLena(b, projectiles, player, arenaMinX, arenaMaxX, dt, lenaLines, onBossSlam);
    } else if (b.kind === 'anton') {
      updateAnton(b, projectiles, player, arenaMinX, arenaMaxX, dt);
    } else {
      updateYulia(b, projectiles, player, arenaMinX, arenaMaxX, dt);
    }

    if (overlaps(player.x, player.y, player.w, player.h, b.x, b.y, b.w, b.h)) {
      onHurtPlayer();
    }
  }
}

function updateYulia(
  b: BossEntity,
  projectiles: Projectile[],
  player: PlayerBox,
  arenaMinX: number,
  arenaMaxX: number,
  dt: number
): void {
  if (!b.phase) {
    b.phase = 'patrol';
    b.timer = 1.45;
    b.subStep = 0;
  }
  b.timer -= dt;

  if (b.phase === 'patrol') {
    const speed = b.phase2 ? 92 : 70;
    if (Math.abs(b.vx) < 10) b.vx = b.facing * speed;
    else b.vx = Math.sign(b.vx) * speed;

    if (b.timer <= 0) {
      const patternCount = b.phase2 ? 3 : 2;
      const step = (b.subStep ?? 0) % patternCount;
      b.subStep = (b.subStep ?? 0) + 1;

      if (step === 0) {
        // Attack 0: 3-way Question Volley
        if (b.onGround) {
          b.vy = -250;
          b.onGround = false;
        }
        const vx = b.facing * (b.phase2 ? 175 : 150);
        for (const vy of [-90, -15, 45]) {
          projectiles.push({
            x: b.x + b.w / 2,
            y: b.y + 12,
            vx,
            vy,
            r: 4,
            fromPlayer: false,
            colorSeed: 0,
            life: 2.5,
            kind: 'question'
          });
        }
        b.bubbleText = b.phase2 ? 'ПОБОЛТАЕМ!' : 'КУДА ТАК РАНО?';
        b.bubbleTimer = 1.6;
        b.phase = 'recover';
        b.timer = b.phase2 ? 0.65 : 0.8;
      } else if (step === 1) {
        // Attack 1: Glam Dash windup
        b.phase = 'windup';
        b.timer = 0.5;
        b.vx = 0;
        b.dashDir = b.facing;
        b.bubbleText = 'ФОТОСЕССИЯ!';
        b.bubbleTimer = 1.4;
      } else {
        // Attack 2 (Phase 2): Spotlight Rain telegraph
        b.phase = 'charge';
        b.timer = 0.55;
        b.vx = 0;
        b.bubbleText = 'ВСЕ СМОТРЯТ НА МЕНЯ!';
        b.bubbleTimer = 1.5;
      }
    }
  } else if (b.phase === 'windup') {
    b.vx = 0;
    if (b.timer <= 0) {
      b.phase = 'dash';
      b.timer = 0.58;
      const d = b.dashDir ?? b.facing;
      b.facing = d;
      b.vx = d * (b.phase2 ? 275 : 230);
    }
  } else if (b.phase === 'dash') {
    if (b.timer <= 0) {
      b.phase = 'recover';
      b.timer = 0.75;
      b.vx = 0;
    }
  } else if (b.phase === 'charge') {
    b.vx = 0;
    if (b.timer <= 0) {
      const span = arenaMaxX - arenaMinX - 80;
      const offset = ((player.x - arenaMinX) % 70) - 35;
      for (let i = 0; i < 4; i++) {
        const px = Math.max(
          arenaMinX + 36,
          Math.min(arenaMaxX - 36, arenaMinX + 55 + (i * span) / 3.2 + offset * 0.4)
        );
        projectiles.push({
          x: px,
          y: 32,
          vx: 0,
          vy: 18,
          r: 5,
          fromPlayer: false,
          colorSeed: i,
          life: 3.0,
          kind: 'drop'
        });
      }
      b.phase = 'recover';
      b.timer = 0.85;
    }
  } else if (b.phase === 'recover') {
    b.vx = 0;
    if (b.timer <= 0) {
      b.phase = 'patrol';
      b.timer = b.phase2 ? 1.1 : 1.45;
      b.vx = b.facing * (b.phase2 ? 92 : 70);
    }
  }

  b.x += b.vx * dt;
  if (b.x < arenaMinX + 16) {
    b.x = arenaMinX + 16;
    b.vx = Math.abs(b.vx);
    if (b.phase === 'dash') {
      b.phase = 'recover';
      b.timer = 0.7;
      b.vx = 0;
    }
  } else if (b.x + b.w > arenaMaxX - 16) {
    b.x = arenaMaxX - 16 - b.w;
    b.vx = -Math.abs(b.vx);
    if (b.phase === 'dash') {
      b.phase = 'recover';
      b.timer = 0.7;
      b.vx = 0;
    }
  }

  b.vy += 800 * dt;
  b.y += b.vy * dt;
  const floorY = GROUND_Y - b.h;
  if (b.y >= floorY) {
    b.y = floorY;
    b.vy = 0;
    b.onGround = true;
  }
}

function updateLena(
  b: BossEntity,
  projectiles: Projectile[],
  player: PlayerBox,
  arenaMinX: number,
  arenaMaxX: number,
  dt: number,
  lines: string[],
  onBossSlam?: (x: number, y: number) => void
): void {
  if (!b.phase) {
    b.phase = 'patrol';
    b.timer = 1.55;
    b.subStep = 0;
  }
  b.timer -= dt;

  if (b.phase === 'patrol') {
    b.vx = b.facing * (b.phase2 ? 72 : 58);
    if (b.timer <= 0) {
      b.phase = 'windup';
      b.timer = b.phase2 ? 0.45 : 0.55;
      b.subStep = b.phase2 ? 2 : 1;
      b.vx = 0;
      b.targetX = Math.max(arenaMinX + 24, Math.min(arenaMaxX - b.w - 24, player.x));
      b.bubbleText = lines[Math.floor(Math.random() * lines.length)];
      b.bubbleTimer = 1.5;
    }
  } else if (b.phase === 'windup') {
    b.vx = 0;
    if (b.timer <= 0) {
      b.phase = 'leap';
      b.onGround = false;
      b.vy = -440;
      b.subStep = Math.max(0, (b.subStep ?? 1) - 1);
      const dx = (b.targetX ?? player.x) - b.x;
      b.vx = Math.max(-255, Math.min(255, dx * 1.38));
    }
  } else if (b.phase === 'recover') {
    b.vx = 0;
    if (b.timer <= 0) {
      b.phase = 'patrol';
      b.timer = b.phase2 ? 1.2 : 1.55;
    }
  }

  b.x = Math.max(arenaMinX + 12, Math.min(arenaMaxX - b.w - 12, b.x + b.vx * dt));
  b.vy += 880 * dt;
  b.y += b.vy * dt;
  const floorY = GROUND_Y - b.h;
  if (b.y >= floorY) {
    b.y = floorY;
    b.vy = 0;
    if (b.phase === 'leap') {
      b.vx = 0;
      onBossSlam?.(b.x + b.w / 2, GROUND_Y);
      const waveSpd = b.phase2 ? 200 : 175;
      for (const dir of [-1, 1]) {
        projectiles.push({
          x: b.x + b.w / 2,
          y: GROUND_Y - 10,
          vx: dir * waveSpd,
          vy: 0,
          r: 5,
          fromPlayer: false,
          colorSeed: 0,
          life: 2.0,
          kind: 'wave'
        });
      }
      if ((b.subStep ?? 0) > 0) {
        b.phase = 'windup';
        b.timer = 0.42;
        b.targetX = Math.max(arenaMinX + 24, Math.min(arenaMaxX - b.w - 24, player.x));
        b.bubbleText = 'ЕЩЁ ОДИН СОЗВОН!';
        b.bubbleTimer = 1.3;
      } else {
        b.phase = 'recover';
        b.timer = b.phase2 ? 1.25 : 1.15;
      }
    }
    b.onGround = true;
  }
}

function updateAnton(
  b: BossEntity,
  projectiles: Projectile[],
  player: PlayerBox,
  arenaMinX: number,
  arenaMaxX: number,
  dt: number
): void {
  if (!b.phase) {
    b.phase = 'patrol';
    b.timer = 1.4;
    b.subStep = 0;
  }
  b.timer -= dt;

  if (b.phase === 'charge') {
    b.vx = 0;
    if (b.timer <= 0) {
      for (const spd of [135, 195, 255]) {
        projectiles.push({
          x: b.x + b.w / 2,
          y: b.y + 14,
          vx: b.facing * spd,
          vy: -195,
          r: 5,
          fromPlayer: false,
          colorSeed: 0,
          life: 2.7,
          kind: 'jira'
        });
      }
      b.phase = 'patrol';
      b.timer = 1.45;
    }
  } else {
    const dist = Math.abs(player.x - b.x);
    const away = b.phase2 ? 90 : 75;
    const toward = b.phase2 ? 72 : 60;
    if (dist < 130) b.vx = -b.facing * away;
    else if (dist > 240) b.vx = b.facing * toward;
    else b.vx = 0;

    if (b.timer <= 0) {
      const step = b.subStep ?? 0;
      b.subStep = step + 1;
      if (b.phase2 && step % 2 === 1) {
        b.phase = 'charge';
        b.timer = 0.6;
        b.vx = 0;
        b.bubbleText = 'В ПРОД!';
        b.bubbleTimer = 1.3;
      } else if (b.phase2) {
        b.timer = 1.3;
        for (const vy of [-30, 12]) {
          projectiles.push({
            x: b.x + b.w / 2,
            y: b.y + 14,
            vx: b.facing * 225,
            vy,
            r: 5,
            fromPlayer: false,
            colorSeed: 0,
            life: 2.5,
            kind: 'glitch'
          });
        }
      } else {
        b.timer = 1.55;
        const straight = step % 2 === 0;
        projectiles.push({
          x: b.x + b.w / 2,
          y: b.y + 14,
          vx: b.facing * (straight ? 215 : 175),
          vy: straight ? 0 : -155,
          r: 5,
          fromPlayer: false,
          colorSeed: 0,
          life: 2.7,
          kind: straight ? 'glitch' : 'jira'
        });
      }
    }
  }

  b.x = Math.max(arenaMinX + 16, Math.min(arenaMaxX - b.w - 16, b.x + b.vx * dt));
  b.vy += 800 * dt;
  b.y += b.vy * dt;
  const floorY = GROUND_Y - b.h;
  if (b.y >= floorY) {
    b.y = floorY;
    b.vy = 0;
    b.onGround = true;
  }
}

export function overlaps(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}
