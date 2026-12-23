export type MusicTheme = 'hub' | 'action' | 'cozy' | 'night';

const MUSIC_STORAGE_KEY = 'caramel_music_enabled_v1';

/** Une note : de f à to (Hz), dur et at en secondes ; ou un souffle filtré (noise) autour de f. */
export interface SoundNote {
  f: number;
  to?: number;
  dur: number;
  at?: number;
  gain?: number;
  type?: OscillatorType;
  noise?: boolean;
}

export interface MusicSequence {
  tempoMs: number;
  melody: number[];
  harmony: number[];
  bass: number[];
  wave: OscillatorType;
}

const MUSIC_THEMES: Record<MusicTheme, MusicSequence> = {
  hub: {
    tempoMs: 360,
    melody: [
      523.25, 0, 659.25, 783.99, 659.25, 0, 880.0, 783.99,
      698.46, 0, 659.25, 587.33, 523.25, 587.33, 659.25, 0,
    ],
    harmony: [
      392.0, 523.25, 0, 523.25, 440.0, 523.25, 0, 523.25,
      440.0, 523.25, 0, 440.0, 392.0, 0, 493.88, 0,
    ],
    bass: [
      261.63, 0, 0, 196.0, 220.0, 0, 0, 196.0,
      174.61, 0, 0, 196.0, 261.63, 0, 196.0, 0,
    ],
    wave: 'sine',
  },
  action: {
    tempoMs: 260,
    melody: [
      392.0, 493.88, 587.33, 0, 659.25, 587.33, 493.88, 587.33,
      523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88,
    ],
    harmony: [
      293.66, 0, 392.0, 493.88, 0, 392.0, 0, 392.0,
      392.0, 0, 493.88, 587.33, 0, 440.0, 392.0, 0,
    ],
    bass: [
      196.0, 0, 196.0, 246.94, 196.0, 0, 220.0, 246.94,
      261.63, 0, 220.0, 0, 196.0, 0, 146.83, 196.0,
    ],
    wave: 'triangle',
  },
  cozy: {
    tempoMs: 400,
    melody: [
      523.25, 587.33, 659.25, 0, 783.99, 659.25, 587.33, 0,
      659.25, 587.33, 523.25, 440.0, 493.88, 523.25, 587.33, 0,
    ],
    harmony: [
      329.63, 0, 392.0, 523.25, 0, 440.0, 392.0, 0,
      440.0, 0, 392.0, 349.23, 392.0, 0, 440.0, 0,
    ],
    bass: [
      261.63, 0, 0, 220.0, 174.61, 0, 0, 196.0,
      220.0, 0, 174.61, 0, 196.0, 0, 196.0, 0,
    ],
    wave: 'sine',
  },
  night: {
    tempoMs: 420,
    melody: [
      440.0, 0, 523.25, 659.25, 587.33, 0, 523.25, 440.0,
      392.0, 440.0, 523.25, 0, 659.25, 587.33, 493.88, 0,
    ],
    harmony: [
      261.63, 329.63, 0, 440.0, 0, 392.0, 329.63, 0,
      246.94, 0, 329.63, 440.0, 0, 392.0, 329.63, 0,
    ],
    bass: [
      220.0, 0, 0, 174.61, 196.0, 0, 0, 164.81,
      196.0, 0, 174.61, 0, 164.81, 0, 196.0, 0,
    ],
    wave: 'sine',
  },
};

const sequenceOf = (t: MusicTheme | MusicSequence): MusicSequence => (typeof t === 'string' ? MUSIC_THEMES[t] : t);

function readInitialMusicEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(MUSIC_STORAGE_KEY);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

class KoalaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterInput: AudioNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private musicEnabled = readInitialMusicEnabled();
  private activeTheme: MusicTheme | MusicSequence | null = null;
  private musicTimerId: number | null = null;
  private musicStep = 0;
  private duckUntilMs = 0;

  private ensureContext(): { ctx: AudioContext; out: AudioNode } | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.005, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.12, this.ctx.currentTime);

      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.9, this.ctx.currentTime);

      compressor.connect(master);
      master.connect(this.ctx.destination);
      this.masterInput = compressor;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.masterInput ? { ctx: this.ctx, out: this.masterInput } : null;
  }

  public unlock(): void {
    this.ensureContext();
    if (this.activeTheme && this.musicEnabled && !this.muted && !this.musicTimerId) {
      this.startMusicLoop();
    }
  }

  private vibrate(ms: number | number[]): void {
    if (this.muted || typeof navigator === 'undefined') return;
    try {
      if (typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms);
      }
    } catch {
      // ignore on unsupported devices/iframes
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    if (next) {
      this.clearMusicLoop();
    } else if (this.activeTheme && this.musicEnabled) {
      this.startMusicLoop();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.unlock();
      this.playUiClick();
    }
    return this.muted;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public toggleMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          MUSIC_STORAGE_KEY,
          this.musicEnabled ? '1' : '0',
        );
      } catch {
        // ignore storage errors
      }
    }
    if (!this.musicEnabled) {
      this.clearMusicLoop();
    } else {
      this.unlock();
      this.playUiClick();
      if (this.activeTheme && !this.muted) {
        this.startMusicLoop();
      }
    }
    return this.musicEnabled;
  }

  public startMusic(theme: MusicTheme | MusicSequence): void {
    const themeChanged = this.activeTheme !== theme;
    this.activeTheme = theme;
    if (themeChanged) {
      this.musicStep = 0;
    }
    if (!this.musicEnabled || this.muted) {
      this.clearMusicLoop();
      return;
    }
    if (themeChanged || !this.musicTimerId) {
      this.clearMusicLoop();
      this.startMusicLoop();
    }
  }

  public stopMusic(): void {
    this.activeTheme = null;
    this.clearMusicLoop();
  }

  public duckMusic(ms = 1400): void {
    if (typeof performance !== 'undefined') {
      this.duckUntilMs = Math.max(this.duckUntilMs, performance.now() + ms);
    }
  }

  private clearMusicLoop(): void {
    if (this.musicTimerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
  }

  private startMusicLoop(): void {
    if (typeof window === 'undefined' || !this.activeTheme) return;
    this.clearMusicLoop();
    const seq = sequenceOf(this.activeTheme);
    this.musicTimerId = window.setInterval(() => {
      if (
        !this.musicEnabled ||
        this.muted ||
        !this.activeTheme ||
        !this.ctx ||
        this.ctx.state !== 'running' ||
        (typeof document !== 'undefined' && document.hidden)
      ) {
        return;
      }
      if (typeof performance !== 'undefined' && performance.now() < this.duckUntilMs) {
        return;
      }
      const themeSeq = sequenceOf(this.activeTheme);
      const idx = this.musicStep % themeSeq.melody.length;
      const mel = themeSeq.melody[idx];
      const harm = themeSeq.harmony[idx];
      const bas = themeSeq.bass[idx];
      this.musicStep += 1;

      if (mel > 0) {
        this.playTone(mel, 0.34, themeSeq.wave, 0.025, 0, undefined, 2200);
        // Subtle bell shimmer on first beat of each bar
        if (idx % 4 === 0) {
          this.playTone(mel * 2, 0.24, 'sine', 0.008, 0.02, undefined, 3200);
        }
        // Gentle harmonic fifth sparkle at mid-phrase & phrase turnarounds
        if (idx % 8 === 7 && this.activeTheme !== 'action') {
          this.playTone(mel * 1.498, 0.28, 'sine', 0.009, 0.03, undefined, 2800);
        }
      }
      if (harm > 0) {
        this.playTone(harm, 0.32, 'sine', 0.015, 0.01, undefined, 1750);
      }
      if (bas > 0) {
        this.playTone(bas, 0.44, 'triangle', 0.02, 0, undefined, 720);
      }
      if (this.activeTheme === 'action' && idx % 2 === 1) {
        // Soft shaker/brush pulse on upbeat for lively arcade tempo
        this.playNoise(0.038, 0.012, 'highpass', 3600, 2200, 0);
      }
    }, seq.tempoMs);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    endFreq?: number,
    filterHz?: number,
  ): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration,
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    if (filterHz) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterHz, now);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(out);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playNoise(
    duration: number,
    volume: number,
    filterType: BiquadFilterType,
    startHz: number,
    endHz: number,
    delay = 0,
  ): void {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, out } = audio;

    if (!this.noiseBuffer) {
      const len = Math.floor(ctx.sampleRate * 0.6);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(Math.max(40, startHz), now);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(40, endHz),
      now + duration,
    );

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public play(notes: SoundNote[]): void {
    for (const n of notes) {
      const gain = n.gain ?? 0.08;
      if (n.noise) this.playNoise(n.dur, gain, 'bandpass', n.f, n.to ?? n.f, n.at ?? 0);
      else this.playTone(n.f, n.dur, n.type ?? 'sine', gain, n.at ?? 0, n.to);
    }
  }

  public playUiClick(): void {
    this.playTone(480, 0.055, 'sine', 0.055, 0, 620);
    this.vibrate(8);
  }

  public playStep(): void {
    const jitter = 0.92 + Math.random() * 0.16;
    this.playTone(195 * jitter, 0.042, 'triangle', 0.034, 0, 130 * jitter, 920);
    this.playNoise(0.024, 0.01, 'bandpass', 1200 * jitter, 700);
  }

  public playJump(): void {
    const jitter = 0.94 + Math.random() * 0.12;
    this.playTone(225 * jitter, 0.14, 'triangle', 0.085, 0, 430 * jitter, 2400);
    this.playTone(450 * jitter, 0.095, 'sine', 0.04, 0.02, 650 * jitter);
    this.vibrate(10);
  }

  public playLand(): void {
    const jitter = 0.92 + Math.random() * 0.14;
    this.playTone(124 * jitter, 0.075, 'sine', 0.06, 0, 68 * jitter, 480);
    this.playNoise(0.045, 0.022, 'lowpass', 600, 180);
  }

  public playHarvest(isTender: boolean): void {
    const jitter = 0.96 + Math.random() * 0.08;
    if (isTender) {
      this.playTone(587.33 * jitter, 0.13, 'sine', 0.085, 0);
      this.playTone(880 * jitter, 0.18, 'triangle', 0.07, 0.05, undefined, 3200);
      this.playTone(1174.66 * jitter, 0.17, 'sine', 0.045, 0.095);
      this.vibrate(14);
    } else {
      this.playTone(493.88 * jitter, 0.11, 'sine', 0.075, 0, 659.25 * jitter);
      this.playTone(987.77 * jitter, 0.09, 'sine', 0.032, 0.03);
      this.vibrate(8);
    }
  }

  public playFeedFamily(): void {
    this.playTone(392, 0.14, 'triangle', 0.08, 0, undefined, 2200);
    this.playTone(493.88, 0.14, 'triangle', 0.08, 0.07, undefined, 2400);
    this.playTone(587.33, 0.22, 'sine', 0.095, 0.14);
    this.vibrate([10, 25, 12]);
  }

  public playSchoolSuccess(leveledUp: boolean): void {
    this.playTone(523.25, 0.13, 'triangle', 0.08, 0, undefined, 2600);
    this.playTone(659.25, 0.14, 'triangle', 0.08, 0.08, undefined, 2800);
    if (leveledUp) {
      this.playTone(783.99, 0.16, 'sine', 0.09, 0.16);
      this.playTone(1046.5, 0.3, 'sine', 0.1, 0.24);
      this.vibrate([12, 30, 18]);
    }
  }

  public playWarning(): void {
    this.playTone(340, 0.11, 'triangle', 0.055, 0, 240, 1250);
    this.playTone(255, 0.12, 'sine', 0.035, 0.055, 195, 900);
  }

  public playShieldBlock(): void {
    this.playTone(440, 0.1, 'triangle', 0.075, 0, 720, 2600);
    this.playTone(880, 0.18, 'sine', 0.055, 0.035, 1174.66);
    this.playNoise(0.08, 0.03, 'bandpass', 1800, 900);
    this.vibrate(14);
  }

  public playBossHit(): void {
    this.playTone(145, 0.16, 'triangle', 0.095, 0, 62, 620);
    this.playTone(587.33, 0.14, 'sine', 0.06, 0.02, 783.99);
    this.playNoise(0.11, 0.048, 'lowpass', 950, 220);
    this.vibrate([14, 20]);
  }

  public playCombo(streak: number): void {
    const clamped = Math.max(1, Math.min(6, streak));
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const base = scale[clamped - 1];
    this.playTone(base, 0.11, 'sine', 0.068, 0);
    this.playTone(base * 1.5, 0.15, 'triangle', 0.04, 0.04, undefined, 3400);
  }

  public playHit(): void {
    this.playTone(160, 0.21, 'sawtooth', 0.072, 0, 58, 620);
    this.playTone(95, 0.18, 'sine', 0.07, 0, 48);
    this.playNoise(0.15, 0.058, 'lowpass', 720, 140);
    this.vibrate([22, 30, 22]);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.3, 'triangle', 0.085, idx * 0.085, undefined, 3400);
      this.playTone(n * 1.5, 0.22, 'sine', 0.032, idx * 0.085 + 0.02);
    });
    this.vibrate([15, 35, 15, 35, 25]);
  }

  public playNote(freq: number, duration = 0.26): void {
    this.duckMusic(1600);
    if (duration > 0.35) {
      // Warm sustained flute/chorus envelope for held melody notes
      this.playTone(freq, duration, 'triangle', 0.088, 0, undefined, 2500);
      this.playTone(freq * 1.0035, duration * 0.95, 'sine', 0.048, 0.008, undefined, 2400);
      this.playTone(freq * 2, duration * 0.85, 'sine', 0.026, 0.02, undefined, 3200);
      this.playTone(freq * 0.5, duration * 0.72, 'sine', 0.022, 0.012, undefined, 880);
      this.vibrate(14);
      return;
    }
    // Warm marimba-like harmonic tone with clean woody attack
    this.playTone(freq, duration, 'sine', 0.095, 0);
    this.playTone(freq * 2, duration * 0.42, 'triangle', 0.036, 0, undefined, 3400);
    this.playTone(freq * 1.5, duration * 0.3, 'sine', 0.018, 0.006, undefined, 3000);
    this.vibrate(8);
  }

  public playTrophy(): void {
    this.duckMusic(900);
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, i) => {
      this.playTone(n, 0.24, 'triangle', 0.075, i * 0.065, undefined, 3200);
      this.playTone(n * 1.5, 0.16, 'sine', 0.025, i * 0.065 + 0.015);
    });
    this.vibrate([12, 24, 18]);
  }

  public playSonar(): void {
    this.playTone(540, 0.44, 'sine', 0.09, 0, 390);
    this.playTone(810, 0.32, 'sine', 0.04, 0.11, 590);
    this.playTone(540, 0.34, 'sine', 0.032, 0.24, 390);
    this.vibrate(12);
  }

  public playRoar(): void {
    this.playTone(138, 0.36, 'sawtooth', 0.092, 0, 64, 540);
    this.playTone(92, 0.38, 'triangle', 0.085, 0.03, 48, 420);
    this.playNoise(0.28, 0.055, 'bandpass', 420, 180, 0.02);
    this.vibrate(20);
  }

  public playSplash(): void {
    const jitter = 0.92 + Math.random() * 0.16;
    this.playNoise(0.22, 0.07, 'bandpass', 1450 * jitter, 420);
    this.playTone(280 * jitter, 0.15, 'sine', 0.06, 0.02, 560 * jitter);
    this.vibrate(10);
  }

  public playFireball(): void {
    const jitter = 0.93 + Math.random() * 0.14;
    this.playNoise(0.16, 0.065, 'lowpass', 1800 * jitter, 320);
    this.playTone(255 * jitter, 0.13, 'triangle', 0.055, 0, 118 * jitter, 1100);
    this.playTone(510 * jitter, 0.08, 'sine', 0.028, 0.01, 240 * jitter);
    this.vibrate(10);
  }

  public playMagic(): void {
    const shimmer = [783.99, 987.77, 1174.66, 1567.98];
    shimmer.forEach((f, i) => {
      this.playTone(f, 0.2, 'sine', 0.04, i * 0.032);
    });
  }
}

export const koalaAudio = new KoalaAudioEngine();
