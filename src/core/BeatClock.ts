import type { EraMetadata } from './types';

export class BeatClock {
  public bpm: number;
  public secondsPerBeat: number;
  public currentBeat = 0;
  public beatPhase = 0; // 0..1 within current beat
  public barPhase = 0;  // 0..1 within 4-beat bar
  public stepIndex = -1; // 16th-note index (4 steps per beat)

  constructor(bpm = 120) {
    this.bpm = bpm;
    this.secondsPerBeat = 60 / bpm;
  }

  public setBpm(bpm: number): void {
    this.bpm = bpm;
    this.secondsPerBeat = 60 / bpm;
  }

  public reset(): void {
    this.currentBeat = 0;
    this.beatPhase = 0;
    this.barPhase = 0;
    this.stepIndex = -1;
  }

  /**
   * Advances beat state from simulation musicTime.
   * Returns newly crossed 16th-note step indices (usually 0 or 1).
   */
  public update(musicTime: number): number[] {
    const safeTime = Math.max(0, musicTime);
    this.currentBeat = safeTime / this.secondsPerBeat;
    this.beatPhase = this.currentBeat - Math.floor(this.currentBeat);
    this.barPhase = (this.currentBeat % 4) / 4;

    const targetStep = Math.floor(this.currentBeat * 4);
    const triggered: number[] = [];

    if (targetStep < this.stepIndex) {
      // Restarted or jumped back to checkpoint
      this.stepIndex = targetStep - 1;
    }

    // Cap burst to avoid runaway audio after tab backgrounding
    const maxSteps = Math.min(targetStep, this.stepIndex + 4);
    while (this.stepIndex < maxSteps) {
      this.stepIndex++;
      triggered.push(this.stepIndex);
    }
    this.stepIndex = targetStep;
    return triggered;
  }

  public static beatToX(beat: number, meta: EraMetadata): number {
    const secondsPerBeat = 60 / meta.bpm;
    return beat * secondsPerBeat * meta.baseSpeed;
  }
}
