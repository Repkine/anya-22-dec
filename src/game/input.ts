import { VIEW_H, VIEW_W } from './types';

export type ActionKey =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'jump'
  | 'shoot'
  | 'action'
  | 'pause'
  | 'mute';

const KEY_MAP: Record<string, ActionKey> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'jump',
  KeyZ: 'shoot',
  KeyX: 'shoot',
  KeyJ: 'shoot',
  KeyK: 'shoot',
  Enter: 'action',
  KeyE: 'action',
  Escape: 'pause',
  KeyP: 'pause',
  KeyM: 'mute'
};

export class InputManager {
  private heldSet = new Set<ActionKey>();
  private pressedSet = new Set<ActionKey>();
  private pointerClicks: { x: number; y: number }[] = [];
  private swipeState: { id: number; x: number; y: number; fired: boolean } | null = null;
  private unlockCallback?: () => void;

  constructor(canvas: HTMLCanvasElement, onFirstInteract?: () => void) {
    this.unlockCallback = onFirstInteract;

    window.addEventListener('keydown', (e) => {
      this.unlockCallback?.();
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      const act = KEY_MAP[e.code];
      if (!act) return;
      if (!this.heldSet.has(act)) {
        this.pressedSet.add(act);
      }
      this.heldSet.add(act);
    });

    window.addEventListener('keyup', (e) => {
      const act = KEY_MAP[e.code];
      if (!act) return;
      this.heldSet.delete(act);
    });

    window.addEventListener('blur', () => {
      this.heldSet.clear();
      this.pressedSet.clear();
    });

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    canvas.addEventListener('pointerdown', (e) => {
      this.unlockCallback?.();
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * VIEW_W;
      const y = ((e.clientY - rect.top) / rect.height) * VIEW_H;
      this.pointerClicks.push({ x, y });
      this.swipeState = { id: e.pointerId, x: e.clientX, y: e.clientY, fired: false };
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!this.swipeState || this.swipeState.fired || e.pointerId !== this.swipeState.id) return;
      const dx = e.clientX - this.swipeState.x;
      const dy = e.clientY - this.swipeState.y;
      if (Math.abs(dx) >= 34 && Math.abs(dx) > Math.abs(dy)) {
        this.pressedSet.add(dx > 0 ? 'right' : 'left');
        this.swipeState.fired = true;
      } else if (dy <= -34 && Math.abs(dy) > Math.abs(dx)) {
        this.pressedSet.add('jump');
        this.swipeState.fired = true;
      }
    });

    const clearSwipe = (e: PointerEvent) => {
      if (this.swipeState && e.pointerId === this.swipeState.id) {
        this.swipeState = null;
      }
    };
    canvas.addEventListener('pointerup', clearSwipe);
    canvas.addEventListener('pointercancel', clearSwipe);

    this.bindTouchControls();
  }

  private bindTouchControls(): void {
    const app = document.getElementById('app');
    const controls = document.getElementById('touch-controls');
    const toggle = document.getElementById('touch-toggle');
    const syncTouchClass = () => {
      if (app && controls) {
        app.classList.toggle('touch-active', controls.classList.contains('visible'));
      }
    };
    if (controls && ('ontouchstart' in window || navigator.maxTouchPoints > 0)) {
      controls.classList.add('visible');
    }
    syncTouchClass();
    toggle?.addEventListener('click', () => {
      this.unlockCallback?.();
      controls?.classList.toggle('visible');
      syncTouchClass();
    });

    const buttons = document.querySelectorAll<HTMLButtonElement>('.tbtn[data-key]');
    buttons.forEach((btn) => {
      const key = btn.dataset.key as ActionKey | undefined;
      if (!key) return;
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
      const activeIds = new Set<number>();
      const down = (e: PointerEvent) => {
        e.preventDefault();
        this.unlockCallback?.();
        activeIds.add(e.pointerId);
        try {
          btn.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if synthetic/non-capturable pointer
        }
        if (!this.heldSet.has(key)) {
          this.pressedSet.add(key);
        }
        this.heldSet.add(key);
        btn.classList.add('active');
      };
      const up = (e: PointerEvent) => {
        e.preventDefault();
        activeIds.delete(e.pointerId);
        if (activeIds.size === 0) {
          this.heldSet.delete(key);
          btn.classList.remove('active');
        }
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('lostpointercapture', up);
    });
  }

  held(key: ActionKey): boolean {
    return this.heldSet.has(key);
  }

  justPressed(key: ActionKey): boolean {
    return this.pressedSet.has(key);
  }

  consumeClicks(): { x: number; y: number }[] {
    if (this.pointerClicks.length === 0) return [];
    const copy = this.pointerClicks.slice();
    this.pointerClicks.length = 0;
    return copy;
  }

  endFrame(): void {
    this.pressedSet.clear();
    this.pointerClicks.length = 0;
  }
}
