import { audio } from './audio';
import { DialogueLine } from './types';

export class DialogueBox {
  private queue: DialogueLine[] = [];
  private index = 0;
  private charCount = 0;
  private onComplete?: () => void;

  get active(): boolean {
    return this.queue.length > 0 && this.index < this.queue.length;
  }

  get currentLine(): DialogueLine | null {
    return this.active ? this.queue[this.index] : null;
  }

  get visibleText(): string {
    const line = this.currentLine;
    if (!line) return '';
    return line.text.slice(0, Math.floor(this.charCount));
  }

  get isLineFinished(): boolean {
    const line = this.currentLine;
    return !line || Math.floor(this.charCount) >= line.text.length;
  }

  start(lines: DialogueLine[], onComplete?: () => void): void {
    if (lines.length === 0) {
      onComplete?.();
      return;
    }
    this.queue = lines;
    this.index = 0;
    this.charCount = 0;
    this.onComplete = onComplete;
  }

  update(dt: number): void {
    const line = this.currentLine;
    if (!line) return;
    if (this.charCount < line.text.length) {
      const prev = Math.floor(this.charCount);
      this.charCount = Math.min(line.text.length, this.charCount + dt * 42);
      const next = Math.floor(this.charCount);
      if (next > prev && next % 3 === 0 && line.text[next - 1] !== ' ') {
        audio.dialogueBeep();
      }
    }
  }

  advance(): void {
    const line = this.currentLine;
    if (!line) return;
    if (!this.isLineFinished) {
      this.charCount = line.text.length;
      return;
    }
    this.index += 1;
    this.charCount = 0;
    if (this.index >= this.queue.length) {
      const cb = this.onComplete;
      this.queue = [];
      this.index = 0;
      this.onComplete = undefined;
      cb?.();
    }
  }

  clear(): void {
    this.queue = [];
    this.index = 0;
    this.charCount = 0;
    this.onComplete = undefined;
  }
}
