import type { EraId, GameEvent } from '../core/types';

export class SfxGenerator {
  private ctx: AudioContext;
  private out: AudioNode;
  private noiseBuffer: AudioBuffer;

  constructor(ctx: AudioContext, out: AudioNode, noiseBuffer: AudioBuffer) {
    this.ctx = ctx;
    this.out = out;
    this.noiseBuffer = noiseBuffer;
  }

  public playEvent(event: GameEvent, era: EraId, quantumPhase: 'modern' | 'retro'): void {
    const effectiveEra: EraId = era === 6 && quantumPhase === 'retro' ? 1 : era;
    const now = this.ctx.currentTime;

    switch (event.type) {
      case 'jump':
        this.playJump(now, effectiveEra);
        break;
      case 'orb':
        this.playOrb(now, effectiveEra);
        break;
      case 'pad':
        this.playPad(now, effectiveEra);
        break;
      case 'portal':
        this.playPortal(now, effectiveEra);
        break;
      case 'coin':
        this.playCoin(now, effectiveEra);
        break;
      case 'slam_start':
        this.playSlamStart(now);
        break;
      case 'slam_impact':
        this.playSlamImpact(now);
        break;
      case 'crystal_shatter':
        this.playCrystalShatter(now);
        break;
      case 'phase_shift':
        this.playPhaseShift(now, event.detail === 'retro');
        break;
      case 'lane_switch':
        this.playLaneSwitch(now);
        break;
      case 'shield_break':
        this.playShieldBreak(now);
        break;
      case 'death':
        this.playDeath(now, effectiveEra);
        break;
      case 'era_complete':
        this.playEraComplete(now);
        break;
    }
  }

  private playJump(now: number, era: EraId): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = era <= 2 ? 'square' : era <= 3 ? 'triangle' : 'sine';
    const startFreq = era === 1 ? 260 : 320;
    const endFreq = era === 1 ? 520 : 680;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.085);

    gain.gain.setValueAtTime(era === 1 ? 0.14 : 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  private playOrb(now: number, era: EraId): void {
    const freqs = [587.33, 880.0]; // D5 -> A5 harmonic fifth
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = era <= 2 ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.03);
      osc.frequency.exponentialRampToValueAtTime(f * 1.25, now + idx * 0.03 + 0.12);
      gain.gain.setValueAtTime(0.14, now + idx * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.14);
      osc.connect(gain);
      gain.connect(this.out);
      osc.start(now + idx * 0.03);
      osc.stop(now + idx * 0.03 + 0.15);
    });
  }

  private playPad(now: number, era: EraId): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = era <= 2 ? 'square' : 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  private playPortal(now: number, era: EraId): void {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = era <= 2 ? 'square' : 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.24);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.24);
    filter.Q.value = 3.5;

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  private playCoin(now: number, era: EraId): void {
    const notes = [880, 1174.66, 1760]; // A5 -> D6 -> A6 sparkling chime
    notes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = era <= 2 ? 'square' : 'triangle';
      const t = now + idx * 0.045;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.out);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  private playSlamStart(now: number): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  private playSlamImpact(now: number): void {
    // Sub bass boom + glass ring
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.28);
    subGain.gain.setValueAtTime(0.38, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    sub.connect(subGain);
    subGain.connect(this.out);
    sub.start(now);
    sub.stop(now + 0.34);
  }

  private playCrystalShatter(now: number): void {
    // Shimmering high noise + glassy pings
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2800;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.22, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(this.out);
    noise.start(now);
    noise.stop(now + 0.24);

    [1760, 2349, 3136].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.02);
      g.gain.setValueAtTime(0.1, now + i * 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.02 + 0.16);
      osc.connect(g);
      g.connect(this.out);
      osc.start(now + i * 0.02);
      osc.stop(now + i * 0.02 + 0.18);
    });
  }

  private playPhaseShift(now: number, toRetro: boolean): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = toRetro ? 'square' : 'sawtooth';
    osc.frequency.setValueAtTime(toRetro ? 1100 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(toRetro ? 180 : 1200, now + 0.12);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  private playLaneSwitch(now: number): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.055);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  private playShieldBreak(now: number): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.25);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  private playDeath(now: number, era: EraId): void {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = era <= 2 ? 'square' : 'sawtooth';
    osc.frequency.setValueAtTime(era === 1 ? 210 : 300, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.26);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.3);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(era === 1 ? 1400 : 3200, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + 0.22);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.22, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    noise.connect(lp);
    lp.connect(ng);
    ng.connect(this.out);
    noise.start(now);
    noise.stop(now + 0.25);
  }

  private playEraComplete(now: number): void {
    const chord = [293.66, 440.0, 587.33, 739.99, 880.0]; // Radiant D major triumph!
    chord.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3200, now);
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      gain.gain.setValueAtTime(0.11, now + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.85);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.out);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.9);
    });
  }
}
