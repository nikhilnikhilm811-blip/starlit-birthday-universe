/**
 * Gentle procedural Web Audio music-box synthesizer for background birthday music.
 * Produces zero external 404 requests and respects browser autoplay policies.
 */
class MusicBoxEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private playing = false;
  private muted = false;

  // Original dreamy waltz melody inspired by starry music boxes (in Hz)
  private readonly melody: Array<{ freq: number; beats: number }> = [
    { freq: 392.0, beats: 1 }, // G4
    { freq: 392.0, beats: 0.5 },
    { freq: 440.0, beats: 1.5 }, // A4
    { freq: 392.0, beats: 1.5 }, // G4
    { freq: 523.25, beats: 1.5 }, // C5
    { freq: 493.88, beats: 3 }, // B4

    { freq: 392.0, beats: 1 }, // G4
    { freq: 392.0, beats: 0.5 },
    { freq: 440.0, beats: 1.5 }, // A4
    { freq: 392.0, beats: 1.5 }, // G4
    { freq: 587.33, beats: 1.5 }, // D5
    { freq: 523.25, beats: 3 }, // C5

    { freq: 392.0, beats: 1 }, // G4
    { freq: 392.0, beats: 0.5 },
    { freq: 783.99, beats: 1.5 }, // G5
    { freq: 659.25, beats: 1.5 }, // E5
    { freq: 523.25, beats: 1.5 }, // C5
    { freq: 493.88, beats: 1.5 }, // B4
    { freq: 440.0, beats: 2.5 }, // A4

    { freq: 698.46, beats: 1 }, // F5
    { freq: 698.46, beats: 0.5 },
    { freq: 659.25, beats: 1.5 }, // E5
    { freq: 523.25, beats: 1.5 }, // C5
    { freq: 587.33, beats: 1.5 }, // D5
    { freq: 523.25, beats: 3.5 }, // C5
  ];

  private readonly bassMap: Record<number, number> = {
    0: 130.81, // C3
    5: 196.0, // G3
    6: 196.0, // G3
    11: 130.81, // C3
    12: 130.81, // C3
    14: 174.61, // F3
    18: 174.61, // F3
    19: 130.81, // C3
    23: 196.0, // G3
    24: 130.81, // C3
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.16;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playChime(freq: number, durationSec: number, gainPeak: number): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.value = 0.18;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(gainPeak, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.35, durationSec * 1.45));

    osc.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(master);

    osc.start(now);
    overtone.start(now);
    const stopAt = now + Math.max(0.4, durationSec * 1.5);
    osc.stop(stopAt);
    overtone.stop(stopAt);
  }

  public start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (this.playing) return true;
    this.playing = true;
    this.scheduleNext();
    return true;
  }

  private scheduleNext(): void {
    if (!this.playing) return;
    const note = this.melody[this.step % this.melody.length];
    const beatMs = 420;
    const durationSec = (note.beats * beatMs) / 1000;

    this.playChime(note.freq, durationSec, 0.24);
    const bassFreq = this.bassMap[this.step % this.melody.length];
    if (bassFreq) {
      this.playChime(bassFreq, durationSec * 1.8, 0.12);
    }

    this.step = (this.step + 1) % this.melody.length;
    this.timerId = window.setTimeout(() => this.scheduleNext(), note.beats * beatMs);
  }

  public pause(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.16, this.ctx.currentTime, 0.06);
    }
  }

  public playSparkleChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const notes = [783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((f, i) => {
      window.setTimeout(() => this.playChime(f, 0.55, 0.09), i * 65);
    });
  }

  public playCelebrateFanfare(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, i) => {
      window.setTimeout(() => this.playChime(f, 0.9, 0.11), i * 90);
    });
  }

  public dispose(): void {
    this.pause();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const musicBox = new MusicBoxEngine();
