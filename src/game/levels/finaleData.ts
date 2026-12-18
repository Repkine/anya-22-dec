import { DialogueLine } from '../types';

export interface FinaleGuest {
  id: string;
  name: string;
  spriteKey: string;
  x: number;
  targetH: number;
  shirt: string;
  hair: string;
  isDog?: boolean;
  glasses?: boolean;
  beard?: boolean;
  knit?: boolean;
}

export const FINALE_GUESTS: FinaleGuest[] = [
  {
    id: 'me',
    name: 'Егор',
    spriteKey: 'guest_egor',
    x: 214,
    targetH: 66,
    shirt: '#52657a',
    hair: '#7c654d',
    glasses: true,
    beard: true
  },
  {
    id: 'mama',
    name: 'Мама Оксана',
    spriteKey: 'guest_mama',
    x: 278,
    targetH: 64,
    shirt: '#e6ded8',
    hair: '#d9532f',
    knit: true
  },
  {
    id: 'kabzh',
    name: 'Кабж',
    spriteKey: 'guest_kabzh',
    x: 342,
    targetH: 66,
    shirt: '#1e1e26',
    hair: '#3b2820'
  },
  {
    id: 'sonya_trio',
    name: 'Соня, Алекс и Марти',
    spriteKey: 'guest_sonya_alex_marti',
    x: 426,
    targetH: 72,
    shirt: '#f5ebe0',
    hair: '#c9aa76'
  },
  {
    id: 'alsu',
    name: 'Алсу',
    spriteKey: 'guest_alsu',
    x: 508,
    targetH: 68,
    shirt: '#2b2d42',
    hair: '#4a2f24'
  },
  {
    id: 'alina',
    name: 'Алина',
    spriteKey: 'guest_alina',
    x: 578,
    targetH: 64,
    shirt: '#7f4f24',
    hair: '#d4a359'
  }
];

export const FINALE_DARK_DIALOGUE: DialogueLine[] = [
  { speaker: 'Аня', portrait: 'anya_winter', text: 'Фух, наконец-то дома... А почему свет выключен? Егор?' }
];

export const FINALE_PARTY_DIALOGUE: DialogueLine[] = [
  { speaker: 'Все хором', portrait: 'anya_winter_happy', cgKey: 'cg_finale_group', text: 'СЮРПРИЗ!! С ДНЁМ РОЖДЕНИЯ, АНЯ!!' },
  {
    speaker: 'Мама Оксана',
    portrait: 'mama',
    cgKey: 'cg_wish_mama',
    text: 'Анечка, солнышко! Как я рада, что у тебя всё супер! Я тебя очень-очень люблю!'
  },
  {
    speaker: 'Кабж',
    portrait: 'kabzh',
    cgKey: 'cg_wish_kabzh',
    text: 'Аня, вообще не парься, всё будет хорошо — и на работе всё будет с кайфом!'
  },
  {
    speaker: 'Соня, Алекс и Марти',
    portrait: 'sonya',
    cgKey: 'cg_wish_sonya_trio',
    text: 'Мы с Алексом и Марти передаём огромный праздничный привет и крепко обнимаем! Марти: «Гав!»'
  },
  {
    speaker: 'Алсу',
    portrait: 'alsu',
    cgKey: 'cg_wish_girls',
    text: 'С 22 декабря, наша самая лучшая! Пусть в жизни будет побольше ягод, аниме и тепла!'
  },
  {
    speaker: 'Алина',
    portrait: 'alina',
    cgKey: 'cg_wish_girls',
    text: 'С днём рождения, Анечка! Сияй, отдыхай побольше, и пусть все мечты сбываются!'
  },
  {
    speaker: 'Егор',
    portrait: 'me',
    cgKey: 'cg_epilogue_couple',
    text: 'Любимая Аня, с Днём Рождения! Даже самый тяжёлый день всегда заканчивается здесь, где мы все тебя очень любим.'
  }
];
