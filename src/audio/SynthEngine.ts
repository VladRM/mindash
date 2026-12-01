import type { EraId, GameEvent } from '../core/types';
import { ERA_TRACKS, midiToFreq } from './EraTracks';
import { SfxGenerator } from './SfxGenerator';

export interface SpectrumData {
  bass: number;
  mid: number;
  treble: number;
  energy: number;
  bars: Float32Array;
}

export class SynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private sfx: SfxGenerator | null = null;
  private freqBins = new Uint8Array(64);
  private spectrum: SpectrumData = {
    bass: 0,
    mid: 0,
    treble: 0,
    energy: 0,
    bars: new Float32Array(32)
  };
  private muted = false;
  private pitchFactor = 1.0;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;

      // Soft limiter / compressor so heavy Era 5/6 supersaws stay punchy & clean
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 12;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;

      this.masterFilter = this.ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.value = 18000;
      this.masterFilter.Q.value = 0.7;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqBins = new Uint8Array(this.analyser.frequencyBinCount);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.85;
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.95;

      this.musicBus.connect(this.masterFilter);
      this.masterFilter.connect(comp);
      this.sfxBus.connect(comp);
      comp.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
      this.sfx = new SfxGenerator(this.ctx, this.sfxBus, this.noiseBuffer);
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /**
   * Modulates master filter & pitch smoothly during Chrono-Focus slow-motion.
   */
  public setTimeScale(timeScale: number): void {
    this.pitchFactor = 0.78 + 0.22 * timeScale;
    if (!this.masterFilter || !this.ctx) return;
    const cutoff = timeScale < 0.95 ? 580 + (timeScale - 0.5) * 3200 : 18000;
    this.masterFilter.frequency.setTargetAtTime(Math.max(420, cutoff), this.ctx.currentTime, 0.04);
  }

  public triggerStep(
    stepIndex: number,
    eraId: EraId,
    quantumPhase: 'modern' | 'retro'
  ): void {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer || this.ctx.state !== 'running') return;

    // In Era 6 Quantum Phase 'retro', switch live audio hardware to 1-bit 1978!
    const synthEra: EraId = eraId === 6 && quantumPhase === 'retro' ? 1 : eraId;
    const track = ERA_TRACKS[eraId];
    const now = this.ctx.currentTime;
    const step16 = ((stepIndex % 16) + 16) % 16;
    const step32 = ((stepIndex % 32) + 32) % 32;
    const step64 = ((stepIndex % 64) + 64) % 64;
    const barIndex = Math.floor(step64 / 16);

    // 1. Kick
    const kickVel = track.kick[step16];
    if (kickVel > 0) {
      this.playKick(now, kickVel, synthEra);
    }

    // 2. Snare
    const snareVel = track.snare[step16];
    if (snareVel > 0) {
      this.playSnare(now, snareVel, synthEra);
    }

    // 3. Hi-hat
    const hatVel = track.hat[step16];
    if (hatVel > 0) {
      this.playHat(now, hatVel, synthEra);
    }

    // 4. Bass
    const bassMidi = track.bass[step32];
    if (bassMidi !== null) {
      this.playBass(now, midiToFreq(bassMidi) * this.pitchFactor, synthEra);
    }

    // 5. Lead Leitmotif
    const leadMidi = track.lead[step64];
    if (leadMidi !== null) {
      this.playLead(now, midiToFreq(leadMidi) * this.pitchFactor, synthEra);
    }

    // 6. Arp shimmer (Era 2+)
    const arpMidi = track.arp[step16];
    if (arpMidi !== null && synthEra >= 2) {
      this.playArp(now, midiToFreq(arpMidi) * this.pitchFactor, synthEra);
    }

    // 7. Chord Pad / Supersaw swell on bar starts (Era 3+)
    if (step16 === 0 && synthEra >= 3) {
      const chord = track.chords[barIndex];
      if (chord) {
        this.playChordPad(now, chord, synthEra);
      }
    }
  }

  public playSfx(event: GameEvent, era: EraId, quantumPhase: 'modern' | 'retro'): void {
    if (!this.sfx || !this.ctx || this.ctx.state !== 'running') return;
    this.sfx.playEvent(event, era, quantumPhase);
  }

  public getSpectrum(): SpectrumData {
    if (!this.analyser || !this.ctx || this.ctx.state !== 'running') {
      // Gentle idle fallback decay
      this.spectrum.bass *= 0.9;
      this.spectrum.mid *= 0.9;
      this.spectrum.treble *= 0.9;
      this.spectrum.energy *= 0.9;
      return this.spectrum;
    }

    this.analyser.getByteFrequencyData(this.freqBins);
    let bassSum = 0;
    let midSum = 0;
    let trebleSum = 0;

    for (let i = 0; i < 32; i++) {
      const v = this.freqBins[i] / 255;
      this.spectrum.bars[i] = v;
      if (i < 6) bassSum += v;
      else if (i < 18) midSum += v;
      else trebleSum += v;
    }

    this.spectrum.bass = bassSum / 6;
    this.spectrum.mid = midSum / 12;
    this.spectrum.treble = trebleSum / 14;
    this.spectrum.energy = (this.spectrum.bass * 0.5 + this.spectrum.mid * 0.35 + this.spectrum.treble * 0.15);
    return this.spectrum;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private playKick(now: number, vel: number, era: EraId): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = era === 1 ? 'square' : 'sine';

    const startHz = era >= 4 ? 155 : era === 1 ? 120 : 140;
    const endHz = era >= 4 ? 38 : 48;
    const dur = era >= 4 ? 0.19 : 0.12;

    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(endHz, now + dur * 0.7);

    gain.gain.setValueAtTime((era >= 4 ? 0.42 : 0.28) * vel, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  private playSnare(now: number, vel: number, era: EraId): void {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = era === 1 ? 1100 : era >= 4 ? 2200 : 1700;
    filter.Q.value = era === 1 ? 2.5 : 0.9;

    const gain = this.ctx.createGain();
    const dur = era >= 4 ? 0.14 : 0.09;
    gain.gain.setValueAtTime((era === 1 ? 0.16 : 0.24) * vel, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    noise.start(now);
    noise.stop(now + dur + 0.01);

    if (era >= 3) {
      const body = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(210, now);
      body.frequency.exponentialRampToValueAtTime(110, now + 0.06);
      bg.gain.setValueAtTime(0.16 * vel, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      body.connect(bg);
      bg.connect(this.musicBus);
      body.start(now);
      body.stop(now + 0.08);
    }
  }

  private playHat(now: number, vel: number, era: EraId): void {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = era === 1 ? 4500 : 7500;

    const gain = this.ctx.createGain();
    const dur = era >= 4 ? 0.045 : 0.03;
    gain.gain.setValueAtTime(0.09 * vel, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(this.musicBus);
    noise.start(now);
    noise.stop(now + dur + 0.01);
  }

  private playBass(now: number, freq: number, era: EraId): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = era === 1 ? 'square' : era === 2 ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    const startCut = era === 1 ? 800 : era >= 4 ? 1400 : 950;
    filter.frequency.setValueAtTime(startCut, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + 0.16);
    filter.Q.value = era >= 4 ? 4.5 : 1.5;

    const dur = era >= 4 ? 0.19 : 0.15;
    gain.gain.setValueAtTime(era === 1 ? 0.15 : 0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + dur + 0.01);

    // Extra detuned Reese sub-layer in Era 5 & 6
    if (era >= 5) {
      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(freq * 1.007, now);
      osc2.connect(filter);
      osc2.start(now);
      osc2.stop(now + dur + 0.01);
    }
  }

  private playLead(now: number, freq: number, era: EraId): void {
    if (!this.ctx || !this.musicBus) return;

    const detunes = era >= 5 ? [-10, 0, 10] : era >= 4 ? [-6, 6] : [0];
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(era === 1 ? 2400 : era >= 4 ? 5200 : 3400, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 0.22);

    const gain = this.ctx.createGain();
    const dur = era === 1 ? 0.14 : 0.24;
    const amp = (era === 1 ? 0.13 : era >= 5 ? 0.15 : 0.14) / detunes.length;
    gain.gain.setValueAtTime(amp, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    filter.connect(gain);
    gain.connect(this.musicBus);

    for (const d of detunes) {
      const osc = this.ctx.createOscillator();
      osc.type = era <= 2 ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.value = d;
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
  }

  private playArp(now: number, freq: number, era: EraId): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = era === 2 ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(era >= 5 ? 0.08 : 0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  private playChordPad(now: number, notes: number[], era: EraId): void {
    if (!this.ctx || !this.musicBus) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(era >= 5 ? 2400 : 1400, now);
    filter.frequency.exponentialRampToValueAtTime(650, now + 1.2);

    const gain = this.ctx.createGain();
    const dur = 1.45;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(era >= 5 ? 0.095 : 0.07, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    filter.connect(gain);
    gain.connect(this.musicBus);

    for (const midi of notes) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(midiToFreq(midi) * this.pitchFactor, now);
      osc.detune.value = (Math.random() - 0.5) * 14;
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }
  }
}
