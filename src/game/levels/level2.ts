import { GROUND_Y, LevelDef } from '../types';

export const LEVEL_2: LevelDef = {
  id: 2,
  title: 'Уровень 2: Офис NMH',
  subtitle: 'Mash • SHOT • Карта • TG-боты',
  theme: 'office',
  outfit: 'office',
  worldW: 3460,
  spawn: { x: 80, y: GROUND_Y - 34 },
  checkpointX: 1520,
  bossTriggerX: 2760,
  arenaMinX: 2700,
  arenaMaxX: 3440,
  rooms: [
    { startX: 0, endX: 1120, bgKey: 'bg_office', label: 'Опенспейс NMH' },
    { startX: 1120, endX: 2680, bgKey: 'bg_office_analytics', label: 'Карта и TG-боты' },
    { startX: 2680, endX: 3460, bgKey: 'bg_office_meeting', label: 'Переговорка' }
  ],
  bosses: [
    { kind: 'lena', name: 'Лена', x: 3120, y: GROUND_Y - 48, hp: 9 },
    { kind: 'anton', name: 'Антон', x: 3290, y: GROUND_Y - 38, hp: 8 }
  ],
  secretIds: ['the_office', 'lol_genshin'],
  platforms: [
    // Continuous real office floor without gaps
    { x: 0, y: GROUND_Y, w: 3460, h: 50, kind: 'solid' },
    // Room 1 (Open-space): floor-grounded sofas/cabinets, real desks, ceiling-suspended LED panels -> secret The Office
    { x: 250, y: 262, w: 98, h: 12, kind: 'oneway', prop: 'office_sofa' },
    { x: 420, y: 212, w: 114, h: 12, kind: 'oneway', prop: 'hanging_office' },
    { x: 560, y: 226, w: 210, h: 12, kind: 'oneway', prop: 'bg_surface' },
    { x: 640, y: 260, w: 80, h: 12, kind: 'oneway', prop: 'office_cabinet' },
    { x: 780, y: 212, w: 114, h: 12, kind: 'oneway', prop: 'hanging_office' },
    { x: 918, y: 162, w: 116, h: 12, kind: 'oneway', prop: 'hanging_office' },
    { x: 912, y: 106, w: 22, h: 72, kind: 'fake_wall', prop: 'office_partition' },
    // Room 2 (Analytics, Karta & TG-bots): real water cooler & desks, floor-posted rack, ceiling-suspended LED panels -> LoL x Genshin
    { x: 1240, y: 262, w: 98, h: 12, kind: 'oneway', prop: 'office_sofa' },
    { x: 1385, y: 212, w: 92, h: 12, kind: 'oneway', prop: 'bg_surface' },
    { x: 1510, y: 212, w: 112, h: 12, kind: 'oneway', prop: 'hanging_office' },
    { x: 1700, y: 260, w: 80, h: 12, kind: 'oneway', prop: 'office_cabinet' },
    { x: 1860, y: 212, w: 110, h: 12, kind: 'oneway', prop: 'office_shelf' },
    { x: 2040, y: 262, w: 98, h: 12, kind: 'oneway', prop: 'office_sofa' },
    { x: 2060, y: 224, w: 230, h: 12, kind: 'oneway', prop: 'bg_surface' },
    { x: 2200, y: 212, w: 114, h: 12, kind: 'oneway', prop: 'hanging_office' },
    { x: 2348, y: 162, w: 114, h: 12, kind: 'oneway', prop: 'hanging_office' },
    // Room 3 (Meeting room arena): floor-grounded sofas
    { x: 2820, y: 262, w: 98, h: 12, kind: 'oneway', prop: 'office_sofa' },
    { x: 3090, y: 262, w: 98, h: 12, kind: 'oneway', prop: 'office_sofa' }
  ],
  enemies: [
    { kind: 'colleague', x: 340, y: GROUND_Y - 28, minX: 220, maxX: 520, speed: 44, hp: 1, label: 'Коллега' },
    { kind: 'client', x: 600, y: GROUND_Y - 28, minX: 500, maxX: 780, speed: 48, hp: 2, label: 'Заказчик' },
    { kind: 'jira_ticket', x: 640, y: 200, minX: 575, maxX: 745, speed: 52, hp: 1, label: 'JIRA' },
    { kind: 'deepseek', x: 840, y: 182, minX: 680, maxX: 1020, speed: 58, hp: 2, label: 'DeepSeek' },
    { kind: 'jira_ticket', x: 1200, y: GROUND_Y - 26, minX: 1140, maxX: 1420, speed: 54, hp: 1, label: 'JIRA' },
    { kind: 'tg_bot', x: 1420, y: 186, minX: 1260, maxX: 1660, speed: 62, hp: 2, label: 'TG-бот 502' },
    { kind: 'lag_wifi', x: 1740, y: GROUND_Y - 26, minX: 1620, maxX: 1960, speed: 38, hp: 2, label: 'Отвалился VPN' },
    { kind: 'map_bug', x: 2040, y: GROUND_Y - 26, minX: 1920, maxX: 2240, speed: 64, hp: 2, label: 'Баг Карты' },
    { kind: 'tg_bot', x: 2140, y: 176, minX: 2070, maxX: 2280, speed: 56, hp: 1, label: 'Бот упал!' },
    { kind: 'client', x: 2340, y: GROUND_Y - 28, minX: 2180, maxX: 2560, speed: 52, hp: 2, label: 'СРОЧНО!' },
    { kind: 'deepseek', x: 2480, y: 174, minX: 2300, maxX: 2640, speed: 66, hp: 2, label: 'Нейрозло' }
  ],
  pickups: [
    { kind: 'coffee', x: 472, y: 184 },
    { kind: 'secret', secretId: 'the_office', x: 966, y: 132 },
    { kind: 'coffee', x: 1452, y: 184 },
    { kind: 'coffee', x: 1902, y: 182 },
    { kind: 'secret', secretId: 'lol_genshin', x: 2392, y: 132 },
    { kind: 'coffee', x: 2560, y: GROUND_Y - 28 }
  ],
  introCutscene: {
    imageKey: 'cg_l2_intro',
    effect: 'sparkles',
    manhwaFrame: true,
    titleBanner: 'ГЛАВА 2 • NEWS MEDIA HOLDING',
    subtitleBanner: 'Mash • SHOT • Проект Карта • TG-боты',
    lines: [
      { speaker: 'Аня', portrait: 'anya_office', text: 'News Media Holding... Опять трафик, редакции, проект Карта и TG-боты.' },
      { speaker: 'Аня', portrait: 'anya_office_smirk', text: 'И каждый кричит: «Аня, распиши новую фичу и поставь задачи на разработку!» Ща всех могну.' }
    ]
  },
  introDialogue: [
    { speaker: 'Аня', portrait: 'anya_office', text: 'News Media Holding... Опять трафик, редакции, проект Карта и TG-боты.' },
    { speaker: 'Аня', portrait: 'anya_office_smirk', text: 'И каждый кричит: «Аня, распиши новую фичу и поставь задачи на разработку!» Ща всех могну.' }
  ],
  bossCutscene: {
    imageKey: 'cg_boss_nmh',
    effect: 'dramatic',
    manhwaFrame: true,
    showPortraits: true,
    titleBanner: '✦ БОСС 2 • ТАНДЕМ ДЕДЛАЙНОВ ✦',
    subtitleBanner: 'Лена & Антон — Финальное ревью в Переговорке',
    lines: [
      { speaker: 'Лена', portrait: 'lena', text: 'Аня! У нас правки по Карте, TG-бот молчит, Mash и SHOT ждут описание новых фич и целого проекта, а созвон через минуту!' },
      { speaker: 'Антон', portrait: 'anton', text: '...И поставь все задачи на разработку в Jira.' },
      { speaker: 'Аня', portrait: 'anya_office_smirk', text: 'Всё, рабочий день окончен! Могатель, помогай!' }
    ]
  },
  bossDialogue: [
    { speaker: 'Лена', portrait: 'lena', text: 'Аня! У нас правки по Карте, TG-бот молчит, Mash и SHOT ждут описание новых фич и целого проекта, а созвон через минуту!' },
    { speaker: 'Антон', portrait: 'anton', text: '...И поставь все задачи на разработку в Jira.' },
    { speaker: 'Аня', portrait: 'anya_office_smirk', text: 'Всё, рабочий день окончен! Могатель, помогай!' }
  ],
  bossDefeatDialogue: [
    { speaker: 'Лена', portrait: 'lena', text: 'Ладно-ладно, все ТЗ и задачи на разработку приняты без правок! Беги уже домой!' },
    { speaker: 'Антон', portrait: 'anton', text: '...С наступающим днём рождения.' }
  ],
  victoryCutscene: {
    imageKey: 'cg_l2_victory',
    effect: 'sparkles',
    lines: [
      { speaker: 'Лена', portrait: 'lena', text: 'Ладно-ладно, все новые фичи описаны, проекты согласованы и задачи в разработке! Беги отдыхать!' },
      { speaker: 'Антон', portrait: 'anton', text: '...Отличная работа. Иди домой.' },
      { speaker: 'Аня', portrait: 'anya_office_happy', text: 'Свобода!! На улице декабрь и снег — пора на автобус!' }
    ]
  },
  secretReactions: {
    the_office: [{ speaker: 'Аня', portrait: 'anya_office_happy', text: 'Кружка из «Офиса»! «World’s Best Analyst» — забираю!' }],
    lol_genshin: [{ speaker: 'Аня', portrait: 'anya_office_happy', text: 'Вечером точно поиграю. В Генш или в Лол! Можно еще чуть чуть пожить.' }]
  }
};
