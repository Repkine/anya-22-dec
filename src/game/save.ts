import { SaveData } from './types';

const SAVE_KEY = 'anya_bday_save_v3';

export function defaultSave(): SaveData {
  return {
    unlockedLevel: 3,
    secrets: {
      one_piece: false,
      kim_woobin: false,
      the_office: false,
      lol_genshin: false,
      berries: false,
      bear_meme: false
    },
    noHitClears: {
      1: false,
      2: false,
      3: false
    },
    completedGame: false
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const base = defaultSave();
    return {
      unlockedLevel: parsed.unlockedLevel ?? 3,
      secrets: { ...base.secrets, ...(parsed.secrets ?? {}) },
      noHitClears: { ...base.noHitClears, ...(parsed.noHitClears ?? {}) },
      completedGame: Boolean(parsed.completedGame)
    };
  } catch {
    return defaultSave();
  }
}

export function writeSave(data: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function resetSave(): SaveData {
  const fresh = defaultSave();
  writeSave(fresh);
  return fresh;
}
