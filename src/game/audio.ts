export type BgmTrack = 'prologue' | 'home' | 'office' | 'winter' | 'chase' | 'finale';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private melodyTimer: number | null = null;
  private bgmTimer: number | null = null;
  private currentBgm: BgmTrack | null = null;
  private bgmStep = 0;

  unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (this.currentBgm && !this.muted && this.bgmTimer === null && this.melodyTimer === null) {
      this.startBgmLoop(this.currentBgm);
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopActiveLoops();
    } else if (this.currentBgm) {
      this.unlock();
      this.startBgmLoop(this.currentBgm);
    }
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'square',
    gainVal = 0.08,
    delay = 0
  ): void {
    if (this.muted || !this.ctx || freq <= 0) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.015, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playBgm(track: BgmTrack): void {
    if (this.currentBgm === track && (this.bgmTimer !== null || this.melodyTimer !== null)) return;
    this.currentBgm = track;
    this.stopActiveLoops();
    this.bgmStep = 0;
    if (!this.muted && this.ctx) {
      this.startBgmLoop(track);
    }
  }

  stopBgm(): void {
    this.currentBgm = null;
    this.stopActiveLoops();
  }

  private stopActiveLoops(): void {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.stopMelody();
  }

  private startBgmLoop(track: BgmTrack): void {
    if (track === 'finale') {
      this.playHappyBirthday();
      return;
    }

    // Dreamy 3/4 Korean otome-manhwa waltz (Dmaj7 - Bm7 - Gmaj7 - A7)
    const prologueLead = [587, 740, 880, 740, 587, 0, 494, 587, 740, 587, 494, 0, 392, 494, 587, 740, 659, 554];
    const prologueBass = [147, 220, 220, 147, 220, 220, 123, 185, 185, 123, 185, 185, 98, 147, 147, 110, 165, 165];

    // Cozy home lo-fi (Fmaj7 - Cmaj7 - Dm7 - Bbmaj7, ~92 BPM eighth notes)
    const homeLead = [349, 440, 523, 659, 523, 440, 392, 494, 587, 659, 587, 494, 294, 349, 440, 523, 233, 349, 440, 523];
    const homeBass = [175, 0, 175, 0, 131, 0, 196, 0, 147, 0, 147, 0, 117, 0, 175, 0];

    // Energetic NMH office groove (~118 BPM)
    const officeLead = [523, 0, 659, 587, 523, 0, 392, 440, 523, 659, 784, 0, 659, 587, 523, 440];
    const officeBass = [131, 196, 131, 196, 165, 247, 165, 247, 147, 220, 147, 220, 175, 262, 196, 294];

    // Magical snowy celesta (~102 BPM)
    const winterLead = [659, 784, 988, 784, 659, 0, 587, 659, 784, 880, 988, 0, 784, 659, 587, 523];
    const winterBass = [165, 0, 247, 0, 131, 0, 196, 0, 147, 0, 220, 0, 196, 0, 247, 0];

    // Retro-arcade 3-lane bus chase pulse (~146 BPM)
    const chaseLead = [440, 523, 659, 880, 784, 659, 523, 659, 440, 523, 659, 988, 880, 784, 659, 587];
    const chaseBass = [110, 110, 220, 110, 131, 131, 262, 131, 147, 147, 294, 147, 165, 165, 196, 247];

    const stepMs =
      track === 'prologue' ? 310 : track === 'home' ? 285 : track === 'office' ? 235 : track === 'winter' ? 275 : 185;
    const lead =
      track === 'prologue'
        ? prologueLead
        : track === 'home'
          ? homeLead
          : track === 'office'
            ? officeLead
            : track === 'winter'
              ? winterLead
              : chaseLead;
    const bass =
      track === 'prologue'
        ? prologueBass
        : track === 'home'
          ? homeBass
          : track === 'office'
            ? officeBass
            : track === 'winter'
              ? winterBass
              : chaseBass;

    const tick = () => {
      if (this.muted || !this.ctx || this.currentBgm !== track) return;
      const i = this.bgmStep++;
      const l = lead[i % lead.length];
      const b = bass[i % bass.length];
      if (l > 0) {
        const lType: OscillatorType = track === 'chase' ? 'triangle' : 'sine';
        const lDur = (stepMs / 1000) * (track === 'winter' || track === 'prologue' ? 1.4 : 0.9);
        const lGain = track === 'prologue' ? 0.03 : track === 'winter' ? 0.032 : track === 'chase' ? 0.036 : 0.034;
        this.tone(l, l, lDur, lType, lGain);
      }
      if (b > 0) {
        this.tone(b, b, (stepMs / 1000) * 0.85, 'triangle', track === 'prologue' ? 0.024 : 0.03);
      }
    };

    tick();
    this.bgmTimer = window.setInterval(tick, stepMs);
  }

  jump(): void {
    this.tone(240, 520, 0.13, 'square', 0.07);
  }

  mogotelShoot(): void {
    const f = 460 + Math.random() * 180;
    this.tone(f, f * 1.45, 0.09, 'triangle', 0.09);
    this.tone(f * 0.7, f * 1.1, 0.07, 'sine', 0.05, 0.03);
  }

  enemyHit(): void {
    this.tone(260, 140, 0.08, 'sawtooth', 0.07);
  }

  enemyDefeat(): void {
    this.tone(360, 620, 0.12, 'square', 0.07);
  }

  playerHurt(): void {
    this.tone(200, 75, 0.22, 'sawtooth', 0.1);
  }

  pickupCoffee(): void {
    this.tone(523, 659, 0.09, 'triangle', 0.08);
    this.tone(659, 784, 0.12, 'triangle', 0.08, 0.08);
  }

  secretFound(): void {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => this.tone(n, n, 0.14, 'square', 0.08, i * 0.09));
  }

  bossHit(): void {
    this.tone(180, 95, 0.14, 'square', 0.09);
  }

  bossDefeat(): void {
    const notes = [392, 523, 659, 784, 1046];
    notes.forEach((n, i) => this.tone(n, n, 0.18, 'triangle', 0.09, i * 0.1));
  }

  dialogueBeep(): void {
    this.tone(620 + Math.random() * 90, 640, 0.03, 'square', 0.03);
  }

  confettiPop(): void {
    this.tone(300, 900, 0.12, 'triangle', 0.1);
    this.tone(720, 420, 0.15, 'square', 0.06, 0.05);
  }

  playHappyBirthday(): void {
    this.stopMelody();
    if (this.muted) return;
    const seq: [number, number][] = [
      [262, 0.22], [262, 0.18], [294, 0.4], [262, 0.4], [349, 0.4], [330, 0.7],
      [262, 0.22], [262, 0.18], [294, 0.4], [262, 0.4], [392, 0.4], [349, 0.7],
      [262, 0.22], [262, 0.18], [523, 0.4], [440, 0.4], [349, 0.4], [330, 0.4], [294, 0.5],
      [466, 0.22], [466, 0.18], [440, 0.4], [349, 0.4], [392, 0.4], [349, 0.8]
    ];
    let offset = 0.2;
    seq.forEach(([freq, dur]) => {
      this.tone(freq, freq, dur * 0.88, 'triangle', 0.065, offset);
      offset += dur;
    });
    this.melodyTimer = window.setTimeout(() => {
      if (this.currentBgm === 'finale' || this.currentBgm === null) {
        this.playHappyBirthday();
      }
    }, (offset + 1.5) * 1000);
  }

  stopMelody(): void {
    if (this.melodyTimer !== null) {
      clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
  }
}

export const audio = new SoundEngine();
