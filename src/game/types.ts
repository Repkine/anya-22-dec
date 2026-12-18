export const VIEW_W = 640;
export const VIEW_H = 360;
export const GROUND_Y = 310;
export const TILE = 16;
export const FIXED_DT = 1 / 60;

export type GameScreen =
  | 'menu'
  | 'level_select'
  | 'collection'
  | 'cutscene'
  | 'playing'
  | 'paused'
  | 'chase'
  | 'finale';

export type LevelId = 1 | 2 | 3;
export type OutfitKind = 'home' | 'office' | 'winter';
export type SecretId =
  | 'one_piece'
  | 'kim_woobin'
  | 'the_office'
  | 'lol_genshin'
  | 'berries'
  | 'bear_meme';

export type ThemeKind = 'home' | 'office' | 'winter';
export type PlatformKind = 'solid' | 'oneway' | 'ice' | 'fake_wall' | 'door';

export type PropKind =
  | 'shelf_books'
  | 'shelf_kitchen'
  | 'ottoman'
  | 'curtain'
  | 'office_shelf'
  | 'office_cabinet'
  | 'office_sofa'
  | 'office_partition'
  | 'winter_bench'
  | 'winter_canopy'
  | 'winter_snowbank'
  | 'bg_surface'
  | 'hanging_home'
  | 'hanging_office'
  | 'winter_pergola';

export interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
  prop?: PropKind;
  label?: string;
}

export interface RoomZone {
  startX: number;
  endX: number;
  bgKey: string;
  label?: string;
}

export type EnemyKind =
  | 'bed_mess'
  | 'dirty_dishes'
  | 'dust_bunny'
  | 'frying_pan'
  | 'anxiety'
  | 'deepseek'
  | 'client'
  | 'colleague'
  | 'jira_ticket'
  | 'lag_wifi'
  | 'tg_bot'
  | 'map_bug'
  | 'icicle'
  | 'snowdrift'
  | 'wind_gust';

export interface EnemyDef {
  x: number;
  y: number;
  kind: EnemyKind;
  minX: number;
  maxX: number;
  speed?: number;
  hp?: number;
  label?: string;
}

export interface Enemy extends EnemyDef {
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  shootTimer: number;
  stunTimer: number;
  alive: boolean;
  startY: number;
  triggered?: boolean;
  bubbleText?: string;
  bubbleTimer?: number;
  bubbleCd?: number;
}

export type BossKind = 'yulia' | 'lena' | 'anton';

export interface BossDef {
  kind: BossKind;
  name: string;
  x: number;
  y: number;
  hp: number;
}

export interface BossEntity extends BossDef {
  w: number;
  h: number;
  vx: number;
  vy: number;
  maxHp: number;
  facing: 1 | -1;
  timer: number;
  invulnTimer: number;
  alive: boolean;
  onGround: boolean;
  phase?: 'patrol' | 'windup' | 'leap' | 'dash' | 'charge' | 'recover';
  phase2?: boolean;
  subStep?: number;
  dashDir?: 1 | -1;
  targetX?: number;
  bubbleText?: string;
  bubbleTimer?: number;
}

export interface PickupDef {
  x: number;
  y: number;
  kind: 'coffee' | 'secret';
  secretId?: SecretId;
}

export interface Pickup extends PickupDef {
  w: number;
  h: number;
  collected: boolean;
  bobOffset: number;
}

export interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  fromPlayer: boolean;
  colorSeed: number;
  life: number;
  kind: 'mogatel' | 'question' | 'jira' | 'glitch' | 'wave' | 'drop';
  label?: string;
}

export interface DialogueLine {
  speaker: string;
  portrait: string;
  text: string;
  color?: string;
  cgKey?: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity?: number;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  vy: number;
}

export interface CutsceneDef {
  imageKey: string;
  effect: 'morning' | 'sparkles' | 'snow' | 'petals' | 'dramatic';
  lines: DialogueLine[];
  manhwaFrame?: boolean;
  showPortraits?: boolean;
  titleBanner?: string;
  subtitleBanner?: string;
  systemCard?: string[];
}

export interface LevelDef {
  id: LevelId;
  title: string;
  subtitle: string;
  theme: ThemeKind;
  outfit: OutfitKind;
  worldW: number;
  rooms?: RoomZone[];
  spawn: { x: number; y: number };
  checkpointX: number;
  bossTriggerX: number;
  arenaMinX: number;
  arenaMaxX: number;
  bosses: BossDef[];
  platforms: Platform[];
  enemies: EnemyDef[];
  pickups: PickupDef[];
  introDialogue: DialogueLine[];
  bossDialogue: DialogueLine[];
  bossDefeatDialogue: DialogueLine[];
  introCutscene?: CutsceneDef;
  prologueSlides?: CutsceneDef[];
  bossCutscene?: CutsceneDef;
  victoryCutscene?: CutsceneDef;
  secretIds: [SecretId, SecretId];
  secretReactions: Partial<Record<SecretId, DialogueLine[]>>;
  hasChasePhase?: boolean;
}

export interface SaveData {
  unlockedLevel: number;
  secrets: Record<SecretId, boolean>;
  noHitClears: Record<LevelId, boolean>;
  completedGame: boolean;
}
