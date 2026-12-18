import { GROUND_Y, LevelDef } from '../types';

export const LEVEL_1: LevelDef = {
  id: 1,
  title: 'Уровень 1: Утро дома',
  subtitle: 'Спальня → Кухня → Прихожая → Холл',
  theme: 'home',
  outfit: 'home',
  worldW: 3320,
  spawn: { x: 180, y: GROUND_Y - 34 },
  checkpointX: 1320,
  bossTriggerX: 2720,
  arenaMinX: 2660,
  arenaMaxX: 3300,
  rooms: [
    { startX: 0, endX: 840, bgKey: 'bg_home_bedroom', label: 'Спальня' },
    { startX: 840, endX: 1840, bgKey: 'bg_home', label: 'Кухня-гостиная' },
    { startX: 1840, endX: 2640, bgKey: 'bg_home_hallway', label: 'Прихожая' },
    { startX: 2640, endX: 3320, bgKey: 'bg_hall', label: 'Лифтовый холл' }
  ],
  bosses: [{ kind: 'yulia', name: 'Юлия Моретти', x: 3120, y: GROUND_Y - 40, hp: 10 }],
  secretIds: ['one_piece', 'kim_woobin'],
  platforms: [
    // Continuous real apartment floor (no awkward pit gaps inside rooms)
    { x: 0, y: GROUND_Y, w: 3320, h: 50, kind: 'solid' },
    // Room 1 (Bedroom): real bed surface -> wall-bracketed bookshelves -> secret One Piece behind curtain
    { x: 64, y: 254, w: 280, h: 12, kind: 'oneway', prop: 'bg_surface' },
    { x: 108, y: 204, w: 108, h: 12, kind: 'oneway', prop: 'shelf_books' },
    { x: 12, y: 158, w: 98, h: 12, kind: 'oneway', prop: 'shelf_books' },
    { x: 106, y: 100, w: 22, h: 72, kind: 'fake_wall', prop: 'curtain' },
    // Bedroom -> Kitchen route: floor-grounded ottoman -> suspended wooden ceiling lamp beam
    { x: 470, y: 262, w: 94, h: 12, kind: 'oneway', prop: 'ottoman' },
    { x: 620, y: 210, w: 114, h: 12, kind: 'oneway', prop: 'hanging_home' },
    // Room 2 (Kitchen & Living Room): real painted furniture surfaces (counter, table, sofa), zero floating shelves over window
    { x: 900, y: 262, w: 94, h: 12, kind: 'oneway', prop: 'ottoman' },
    { x: 1005, y: 206, w: 355, h: 12, kind: 'oneway', prop: 'bg_surface' },
    { x: 1415, y: 216, w: 175, h: 12, kind: 'oneway', prop: 'bg_surface' },
    { x: 1565, y: 256, w: 245, h: 12, kind: 'oneway', prop: 'bg_surface' },
    { x: 1860, y: 210, w: 104, h: 12, kind: 'oneway', prop: 'hanging_home' },
    // Room 3 (Hallway): floor-grounded ottomans & wall-bracketed shelves -> secret Kim Woo-bin behind curtain
    { x: 1960, y: 262, w: 94, h: 12, kind: 'oneway', prop: 'ottoman' },
    { x: 2105, y: 210, w: 108, h: 12, kind: 'oneway', prop: 'shelf_books' },
    { x: 2258, y: 162, w: 112, h: 12, kind: 'oneway', prop: 'shelf_books' },
    { x: 2252, y: 106, w: 22, h: 72, kind: 'fake_wall', prop: 'curtain' },
    { x: 2440, y: 262, w: 94, h: 12, kind: 'oneway', prop: 'ottoman' },
    // Room 4 (Elevator Lobby boss arena): floor-grounded ottomans to dodge Yulia
    { x: 2800, y: 262, w: 104, h: 12, kind: 'oneway', prop: 'ottoman' },
    { x: 3040, y: 262, w: 104, h: 12, kind: 'oneway', prop: 'ottoman' }
  ],
  enemies: [
    { kind: 'bed_mess', x: 380, y: GROUND_Y - 28, minX: 290, maxX: 540, speed: 42, hp: 1, label: 'Бардак' },
    { kind: 'anxiety', x: 640, y: 230, minX: 520, maxX: 790, speed: 46, hp: 1, label: 'Тревога' },
    { kind: 'dirty_dishes', x: 1020, y: GROUND_Y - 28, minX: 900, maxX: 1220, speed: 34, hp: 2, label: 'Посуда' },
    { kind: 'dust_bunny', x: 1120, y: 188, minX: 1030, maxX: 1320, speed: 56, hp: 1, label: 'Крошки' },
    { kind: 'frying_pan', x: 1240, y: GROUND_Y - 24, minX: 1140, maxX: 1460, speed: 58, hp: 1, label: 'Завтрак' },
    { kind: 'dust_bunny', x: 1620, y: GROUND_Y - 20, minX: 1500, maxX: 1790, speed: 64, hp: 1, label: 'Пыль' },
    { kind: 'anxiety', x: 1680, y: 175, minX: 1520, maxX: 1810, speed: 50, hp: 1, label: 'Суета' },
    { kind: 'anxiety', x: 2040, y: 224, minX: 1900, maxX: 2220, speed: 52, hp: 2, label: 'Спешка' },
    { kind: 'dirty_dishes', x: 2240, y: GROUND_Y - 28, minX: 2100, maxX: 2420, speed: 38, hp: 2, label: 'Тарелки' },
    { kind: 'dust_bunny', x: 2480, y: GROUND_Y - 20, minX: 2380, maxX: 2610, speed: 66, hp: 1, label: 'Крошки' }
  ],
  pickups: [
    { kind: 'secret', secretId: 'one_piece', x: 46, y: 132 },
    { kind: 'coffee', x: 668, y: 180 },
    { kind: 'coffee', x: 1120, y: 174 },
    { kind: 'coffee', x: 1664, y: 224 },
    { kind: 'secret', secretId: 'kim_woobin', x: 2304, y: 132 },
    { kind: 'coffee', x: 2476, y: 232 }
  ],
  prologueSlides: [
    {
      imageKey: 'cg_prologue_1',
      effect: 'petals',
      manhwaFrame: true,
      titleBanner: 'ПРОЛОГ • МАНХВА «22 ДЕКАБРЯ»',
      subtitleBanner: '«Я переродилась гениальным аналитиком, но мой финал — вечный созвон?!»',
      lines: [
        {
          speaker: 'Рассказчик',
          portrait: 'anya_home',
          text: 'В одном параллельном мире жила невероятно умная (и красивая!) девушка по имени Аня.'
        },
        {
          speaker: 'Рассказчик',
          portrait: 'anya_home',
          text: 'Она в одиночку могла описать любую фичу и целый проект... но постоянно переживала из за всего и ощущала себя героиней манхвы про злодеек, где на каждом шагу — роковой дедлайн!'
        }
      ]
    },
    {
      imageKey: 'cg_prologue_2',
      effect: 'petals',
      manhwaFrame: true,
      titleBanner: 'ГЛАВА 0 • ВЕЧЕР НАКАНУНЕ',
      lines: [
        {
          speaker: 'Аня',
          portrait: 'anya_home',
          text: 'Егор, я вообще не хочу завтра на эту работу... Вдруг там опять что-то пойдёт не так, правки, задачи, и я буду тревожиться весь день...'
        },
        {
          speaker: 'Егор',
          portrait: 'me',
          text: 'Эй, моя принцесса-злодейка, выдыхай. Ты самая умная — ты и не такое разруливала. Всё будет хорошо!'
        },
        {
          speaker: 'Егор',
          portrait: 'me',
          text: 'Ложись спать. Обещаю — завтра будет супердень.'
        }
      ]
    },
    {
      imageKey: 'cg_prologue_3',
      effect: 'petals',
      manhwaFrame: true,
      systemCard: [
        '[ ✦ СИСТЕМА МАНХВЫ ✦ ]',
        'Выдан легендарный артефакт: «МОГАТЕЛЬ»',
        'Цель дня: пережить работу, всех могнуть и добраться домой!'
      ],
      lines: [
        {
          speaker: 'Система манхвы',
          portrait: 'anya_home',
          text: 'Обнаружен критический уровень тревоги! Активирован секретный сценарий «Один обычный день».'
        },
        {
          speaker: 'Аня',
          portrait: 'anya_home',
          text: 'Ладно... Раз завтра супердень — попробуем дожить до вечера...'
        }
      ]
    }
  ],
  introCutscene: {
    imageKey: 'cg_l1_intro',
    effect: 'morning',
    lines: [
      { speaker: 'Аня', portrait: 'anya_home', text: 'Ууух... Будильник, заткнись... Как я не хочу вставать и ехать в офис.' },
      { speaker: 'Аня', portrait: 'anya_home', text: 'Ещё и бардак с утра, тревога накрывает. Достаю Могатель... Ща всех могну!' },
      { speaker: 'Аня', portrait: 'anya_home', text: 'A/D — бег, Пробел — прыжок, ЛКМ / Z — Могатель. Пора наводить порядок.' }
    ]
  },
  bossCutscene: {
    imageKey: 'cg_boss_yulia',
    effect: 'dramatic',
    manhwaFrame: true,
    showPortraits: true,
    titleBanner: '✦ БОСС 1 • УГРОЗА ПОДЪЕЗДА ✦',
    subtitleBanner: 'Юлия Моретти — Хозяйка лифтового холла',
    lines: [
      { speaker: 'Юлия Моретти', portrait: 'yulia', text: 'О, Аня, привет! А куда это ты так рано? Я тут жду очередного бомжа с которым поехать в лифте' },
      { speaker: 'Аня', portrait: 'anya_home_shock', text: 'Блин, не разговаривай со мной, чудовище...' }
    ]
  },
  victoryCutscene: {
    imageKey: 'cg_l1_victory',
    effect: 'sparkles',
    lines: [
      { speaker: 'Юлия Моретти', portrait: 'yulia', text: 'Ой-ой, ладно, беги уже! Все равно я королева этого подъезда!' },
      { speaker: 'Аня', portrait: 'anya_home_happy', text: 'Фух, могнула эту дуру. Теперь она отстала — едем в News Media Holding!' }
    ]
  },
  introDialogue: [
    { speaker: 'Аня', portrait: 'anya_home', text: 'Ууух... Как я не хочу вставать и ехать в этот офис...' },
    { speaker: 'Аня', portrait: 'anya_home', text: 'Ещё и бардак с утра, тревога накрывает. Достаю Могатель... Ща всех могну!' },
    { speaker: 'Аня', portrait: 'anya_home', text: 'A/D — бег, Пробел — прыжок, ЛКМ / Z — Могатель. Погнали.' }
  ],
  bossDialogue: [
    { speaker: 'Юлия Моретти', portrait: 'yulia', text: 'О, Аня, привет! А куда это ты так рано? Я тут жду очередного бомжа с которым поехать в лифте' },
    { speaker: 'Аня', portrait: 'anya_home_shock', text: 'Блин, не разговаривай со мной, чудовище...' }
  ],
  bossDefeatDialogue: [
    { speaker: 'Юлия Моретти', portrait: 'yulia', text: 'Ой-ой, ладно, беги уже! Все равно я королева этого подъезда!' },
    { speaker: 'Аня', portrait: 'anya_home_happy', text: 'Фух, могнула эту дуру. Теперь она отстала — едем в News Media Holding!' }
  ],
  secretReactions: {
    one_piece: [{ speaker: 'Аня', portrait: 'anya_home_happy', text: 'Опа сюда лут. Обожаю ван пис. Еще и шляпа эйса' }],
    kim_woobin: [{ speaker: 'Аня', portrait: 'anya_home_happy', text: 'ОГО, Ким У Бин!! Вот это я понимаю — доброе утро!. Егора я конечно люблю больше но он топ 2' }]
  }
};
