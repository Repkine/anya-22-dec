import './style.css';
import { assets } from './game/assets';
import { audio } from './game/audio';
import { GameEngine } from './game/engine';
import { InputManager } from './game/input';
import { FIXED_DT, VIEW_H, VIEW_W } from './game/types';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D context unavailable');

function syncCanvasSize(): void {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const targetW = Math.min(3840, Math.max(1280, Math.round(rect.width * dpr)));
  const targetH = Math.round((targetW * VIEW_H) / VIEW_W);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
}

syncCanvasSize();
window.addEventListener('resize', syncCanvasSize);
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(syncCanvasSize).observe(canvas);
}

const input = new InputManager(canvas, () => audio.unlock());
assets.preload([
  // Cover, Prologue & Level 1 first
  'cg_menu_cover',
  'bg_home_bedroom',
  'bg_home',
  'bg_home_hallway',
  'bg_hall',
  'cg_prologue_1',
  'cg_prologue_2',
  'cg_prologue_3',
  'cg_l1_intro',
  'cg_l1_victory',
  'cg_boss_yulia',
  'cg_boss_nmh',
  // Level 2
  'cg_l2_intro',
  'bg_office',
  'bg_office_analytics',
  'bg_office_meeting',
  'cg_l2_victory',
  // Level 3 & Finale
  'bg_winter',
  'bg_winter_stop',
  'cg_l3_intro',
  'bg_finale_party',
  'cg_finale_group',
  'cg_wish_mama',
  'cg_wish_kabzh',
  'cg_wish_sonya_trio',
  'cg_wish_girls',
  'cg_epilogue_couple',
  // Portraits
  'portrait_anya_home',
  'portrait_anya_home_happy',
  'portrait_anya_home_shock',
  'portrait_anya_office',
  'portrait_anya_office_smirk',
  'portrait_anya_office_happy',
  'portrait_anya_winter',
  'portrait_anya_winter_happy',
  'portrait_yulia',
  'portrait_lena',
  'portrait_anton',
  'portrait_me',
  'portrait_mama',
  'portrait_kabzh',
  'portrait_sonya',
  'portrait_alsu',
  'portrait_alina'
]);
const engine = new GameEngine();

let lastTime = performance.now();
let acc = 0;
let lastDpr = window.devicePixelRatio || 1;

function frame(now: number): void {
  const currentDpr = window.devicePixelRatio || 1;
  if (currentDpr !== lastDpr) {
    lastDpr = currentDpr;
    syncCanvasSize();
  }

  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  acc += dt;

  while (acc >= FIXED_DT) {
    engine.update(FIXED_DT, input);
    input.endFrame();
    acc -= FIXED_DT;
  }

  const scaleX = canvas.width / VIEW_W;
  const scaleY = canvas.height / VIEW_H;
  ctx!.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  ctx!.imageSmoothingEnabled = true;
  ctx!.imageSmoothingQuality = 'high';
  engine.draw(ctx!);
  ctx!.setTransform(1, 0, 0, 1, 0, 0);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
