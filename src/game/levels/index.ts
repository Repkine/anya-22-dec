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

export const SECRET_META: Record<SecretId, { title: string; desc: string; hint: string }> = {
  one_piece: {
    title: 'One Piece и Эйс',
    desc: 'Любимая манга, найдена в спальне.',
    hint: 'Уровень 1: над спальней за шторой.'
  },
  kim_woobin: {
    title: 'Постер Ким У Бина',
    desc: 'Любимый актёр — заряд на весь день.',
    hint: 'Уровень 1: ниша над шкафом в коридоре.'
  },
  the_office: {
    title: 'Кружка «Офис»',
    desc: 'World’s Best Analyst — трофей из NMH.',
    hint: 'Уровень 2: за перегородкой в офисе.'
  },
  lol_genshin: {
    title: 'LoL × Genshin',
    desc: 'Вечерний план после всех ТЗ и новых фич.',
    hint: 'Уровень 2: балка над зоной Карты.'
  },
  berries: {
    title: 'Корзинка ягод',
    desc: 'Свежие ягоды посреди декабря.',
    hint: 'Уровень 3: крыша зимнего киоска.'
  },
  bear_meme: {
    title: 'Прикольный медведь',
    desc: 'Мем «Прикольный медведь? Сосал?».',
    hint: 'Уровень 3: ниша перед остановкой.'
  }
};
