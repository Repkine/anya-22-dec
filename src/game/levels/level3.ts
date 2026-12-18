import { GROUND_Y, LevelDef } from '../types';

export const LEVEL_3: LevelDef = {
  id: 3,
  title: 'Уровень 3: Зимний вечер',
  subtitle: 'Гололёд → Погоня за автобусом',
  theme: 'winter',
  outfit: 'winter',
  worldW: 3500,
  rooms: [
    { startX: 0, endX: 1800, bgKey: 'bg_winter', label: 'Зимняя улица' },
    { startX: 1800, endX: 3500, bgKey: 'bg_winter_stop', label: 'К остановке' }
  ],
  spawn: { x: 64, y: GROUND_Y - 34 },
  checkpointX: 1680,
  bossTriggerX: 3140,
  arenaMinX: 3100,
  arenaMaxX: 3480,
  bosses: [],
  hasChasePhase: true,
  secretIds: ['berries', 'bear_meme'],
  platforms: [
    { x: 0, y: GROUND_Y, w: 520, h: 50, kind: 'solid' },
    { x: 520, y: GROUND_Y, w: 420, h: 50, kind: 'ice' },
    { x: 940, y: GROUND_Y, w: 520, h: 50, kind: 'solid' },
    { x: 1460, y: GROUND_Y, w: 420, h: 50, kind: 'ice' },
    { x: 1880, y: GROUND_Y, w: 680, h: 50, kind: 'solid' },
    { x: 2560, y: GROUND_Y, w: 280, h: 50, kind: 'ice' },
    { x: 2840, y: GROUND_Y, w: 660, h: 50, kind: 'solid' },
    // Street zone 1: floor-grounded snowy benches -> real winter kiosk roof (berries) -> iron-posted winter pergola
    { x: 300, y: 262, w: 96, h: 12, kind: 'oneway', prop: 'winter_bench' },
    { x: 640, y: 262, w: 104, h: 12, kind: 'oneway', prop: 'winter_bench' },
    { x: 945, y: 262, w: 88, h: 12, kind: 'oneway', prop: 'winter_bench' },
    { x: 1085, y: 212, w: 255, h: 12, kind: 'oneway', prop: 'bg_surface' },
    { x: 1390, y: 212, w: 116, h: 12, kind: 'oneway', prop: 'winter_pergola' },
    // Transit avenue -> iron-posted pergolas & Secret 2 (bear meme niche) -> real bus stop pavilion roof
    { x: 1875, y: 262, w: 96, h: 12, kind: 'oneway', prop: 'winter_bench' },
    { x: 2120, y: 262, w: 100, h: 12, kind: 'oneway', prop: 'winter_bench' },
    { x: 2340, y: 214, w: 104, h: 12, kind: 'oneway', prop: 'winter_pergola' },
    { x: 2560, y: 262, w: 96, h: 12, kind: 'oneway', prop: 'winter_bench' },
    { x: 2690, y: 208, w: 112, h: 12, kind: 'oneway', prop: 'winter_pergola' },
    { x: 2556, y: 158, w: 112, h: 12, kind: 'oneway', prop: 'winter_pergola' },
    { x: 2664, y: 96, w: 24, h: 72, kind: 'fake_wall', prop: 'winter_snowbank' },
    { x: 2680, y: 158, w: 106, h: 12, kind: 'oneway', prop: 'winter_pergola' },
    { x: 2925, y: 216, w: 430, h: 12, kind: 'oneway', prop: 'bg_surface' }
  ],
  enemies: [
    { kind: 'snowdrift', x: 360, y: GROUND_Y - 22, minX: 280, maxX: 480, speed: 38, hp: 1, label: 'Сугроб' },
    { kind: 'wind_gust', x: 740, y: 210, minX: 560, maxX: 900, speed: 68, hp: 1, label: 'Ветер' },
    { kind: 'icicle', x: 1100, y: 110, minX: 1100, maxX: 1100, speed: 0, hp: 1, label: 'Сосулька' },
    { kind: 'snowdrift', x: 1160, y: 190, minX: 1110, maxX: 1315, speed: 48, hp: 1, label: 'Наледь' },
    { kind: 'snowdrift', x: 1260, y: GROUND_Y - 22, minX: 1120, maxX: 1420, speed: 48, hp: 2, label: 'Слякоть' },
    { kind: 'wind_gust', x: 1680, y: 216, minX: 1500, maxX: 1840, speed: 74, hp: 2, label: 'Метель' },
    { kind: 'icicle', x: 2060, y: 110, minX: 2060, maxX: 2060, speed: 0, hp: 1, label: 'Сосулька' },
    { kind: 'anxiety', x: 2280, y: 210, minX: 2080, maxX: 2440, speed: 56, hp: 2, label: 'Мороз' },
    { kind: 'snowdrift', x: 2680, y: GROUND_Y - 22, minX: 2560, maxX: 2820, speed: 56, hp: 2, label: 'Сугроб' },
    { kind: 'wind_gust', x: 2940, y: 224, minX: 2840, maxX: 3080, speed: 76, hp: 2, label: 'Вьюга' },
    { kind: 'wind_gust', x: 3080, y: 168, minX: 2940, maxX: 3280, speed: 68, hp: 1, label: 'Пурга' }
  ],
  pickups: [
    { kind: 'coffee', x: 680, y: 230 },
    { kind: 'secret', secretId: 'berries', x: 1205, y: 178 },
    { kind: 'coffee', x: 2378, y: 184 },
    { kind: 'secret', secretId: 'bear_meme', x: 2726, y: 130 },
    { kind: 'coffee', x: 2980, y: GROUND_Y - 24 }
  ],
  introCutscene: {
    imageKey: 'cg_l3_intro',
    effect: 'snow',
    lines: [
      { speaker: 'Аня', portrait: 'anya_winter', text: 'Темно, декабрь, балаклава спасает, но под ногами сплошной гололёд!' },
      { speaker: 'Аня', portrait: 'anya_winter', text: 'Быстрее на остановку, пока автобус не ушёл!' }
    ]
  },
  introDialogue: [
    { speaker: 'Аня', portrait: 'anya_winter', text: 'Темно, декабрь, балаклава спасает, но под ногами сплошной гололёд!' },
    { speaker: 'Аня', portrait: 'anya_winter', text: 'Быстрее на остановку, пока автобус не ушёл!' }
  ],
  bossDialogue: [
    { speaker: 'Аня', portrait: 'anya_winter', text: 'Эй!! Вон он, АВТОБУС, ПОДОЖДИ!!' },
    {
      speaker: 'Аня',
      portrait: 'anya_winter',
      text: 'A/D (←/→) — перестраивайся по полосам, Пробел — прыжок через лужи, лови кофе!'
    }
  ],
  bossDefeatDialogue: [
    { speaker: 'Аня', portrait: 'anya_winter_happy', text: 'Успела в последнюю секунду! Ура, домой!' }
  ],
  secretReactions: {
    berries: [{ speaker: 'Аня', portrait: 'anya_winter_happy', text: 'Корзинка свежих ягод посреди декабря?! Обожаю!' }],
    bear_meme: [{ speaker: 'Аня', portrait: 'anya_winter_happy', text: 'Ахаха, тот самый мем с медведем! «Прикольный медведь? Сосал?»' }]
  }
};
