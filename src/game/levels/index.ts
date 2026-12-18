import { LEVEL_1 } from './level1';
import { LEVEL_2 } from './level2';
import { LEVEL_3 } from './level3';
import { LevelDef, LevelId, SecretId } from '../types';

export const LEVELS: Record<LevelId, LevelDef> = {
  1: LEVEL_1,
  2: LEVEL_2,
  3: LEVEL_3
};

export const ALL_SECRETS: SecretId[] = [
  'one_piece',
  'kim_woobin',
  'the_office',
  'lol_genshin',
  'berries',
  'bear_meme'
];

export interface SecretMeta {
  title: string;
  desc: string;
  hint: string;
  tag: string;
  note: string;
}

export const SECRET_META: Record<SecretId, SecretMeta> = {
  one_piece: {
    title: 'One Piece и Эйс',
    desc: 'Любимая манга, найдена в спальне.',
    hint: 'Уровень 1: над спальней за шторой.',
    tag: 'Секрет 1 • Дом',
    note: 'Пусть приключения будут такими же яркими, как мир Луффи и Эйса, а каждый сложный уровень заканчивается победой!'
  },
  kim_woobin: {
    title: 'Постер Ким У Бина',
    desc: 'Любимый актёр — заряд на весь день.',
    hint: 'Уровень 1: ниша над шкафом в коридоре.',
    tag: 'Секрет 2 • Дом',
    note: 'Даже в самое сонное утро дорамы, манхва и любимые герои моментально поднимают настроение.'
  },
  the_office: {
    title: 'Кружка «Офис»',
    desc: 'World’s Best Analyst — трофей из NMH.',
    hint: 'Уровень 2: за перегородкой в офисе.',
    tag: 'Секрет 3 • Офис NMH',
    note: 'Как бы ни бесила бюрократия, ты справляешься со всеми фичами и проектами на уровне лучшего аналитика!'
  },
  lol_genshin: {
    title: 'LoL × Genshin',
    desc: 'Вечерний план после всех ТЗ и новых фич.',
    hint: 'Уровень 2: балка над зоной Карты.',
    tag: 'Секрет 4 • Офис NMH',
    note: 'Легендарный комбо-вечер: выбивать пятизвёздочных персов, разносить ущелье и совсем забыть про Jira.'
  },
  berries: {
    title: 'Корзинка ягод',
    desc: 'Свежие ягоды посреди декабря.',
    hint: 'Уровень 3: крыша зимнего киоска.',
    tag: 'Секрет 5 • Зима',
    note: 'Пусть даже в самый снежный и холодный декабрьский вечер всегда находится повод для сладкой радости.'
  },
  bear_meme: {
    title: 'Прикольный медведь',
    desc: 'Мем «Прикольный медведь? Сосал?».',
    hint: 'Уровень 3: ниша перед остановкой.',
    tag: 'Секрет 6 • Зима',
    note: 'Главное правило на любой трудный день: смеяться вместе над локальными приколами и не париться по пустякам!'
  }
};
