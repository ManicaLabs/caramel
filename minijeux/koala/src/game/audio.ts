class KoalaAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    endFreq?: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playJump(): void {
    const jitter = 0.94 + Math.random() * 0.12;
    this.playTone(240 * jitter, 0.13, 'triangle', 0.09, 0, 390 * jitter);
  }

  public playLand(): void {
    const jitter = 0.92 + Math.random() * 0.14;
    this.playTone(135 * jitter, 0.08, 'sine', 0.06, 0, 88 * jitter);
  }

  public playHarvest(isTender: boolean): void {
    const jitter = 0.95 + Math.random() * 0.1;
    if (isTender) {
      this.playTone(587 * jitter, 0.11, 'sine', 0.09, 0);
      this.playTone(880 * jitter, 0.16, 'triangle', 0.08, 0.06);
    } else {
      this.playTone(480 * jitter, 0.1, 'sine', 0.08, 0, 620 * jitter);
    }
  }

  public playFeedFamily(): void {
    this.playTone(392, 0.12, 'triangle', 0.09, 0);
    this.playTone(494, 0.12, 'triangle', 0.09, 0.07);
    this.playTone(587, 0.2, 'sine', 0.1, 0.14);
  }

  public playSchoolSuccess(leveledUp: boolean): void {
    this.playTone(523.25, 0.12, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.08, 0.08);
    if (leveledUp) {
      this.playTone(783.99, 0.14, 'sine', 0.09, 0.16);
      this.playTone(1046.5, 0.28, 'sine', 0.1, 0.25);
    }
  }

  public playWarning(): void {
    this.playTone(340, 0.16, 'sawtooth', 0.05, 0, 260);
  }

  public playHit(): void {
    this.playTone(165, 0.18, 'sawtooth', 0.09, 0, 75);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.09, idx * 0.1);
    });
  }
}

export const koalaAudio = new KoalaAudioEngine();
