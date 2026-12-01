import type { EraId } from '../core/types';

// MIDI note helper -> frequency in Hz
export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export interface StepPattern {
  kick: number[];      // 16-step velocity (0..1)
  snare: number[];     // 16-step velocity
  hat: number[];       // 16-step velocity
  bass: (number | null)[];   // 32-step MIDI notes (2 bars)
  lead: (number | null)[];   // 64-step MIDI notes (4 bars)
  arp: (number | null)[];    // 16-step MIDI offsets or notes
  chords: (number[] | null)[]; // 4-bar chord roots (per bar: index 0..3)
}

// Unified MINDASH Leitmotif in D Minor (D, F, G, A, Bb, C)
// Every era plays a fresh technological evolution of this exact theme!
const MOTIF_LEAD_4BAR: (number | null)[] = [
  // Bar 1 (Dm)
  62, null, 65, null, 69, null, 65, null, 72, null, 69, null, 65, null, 62, null,
  // Bar 2 (Bb)
  58, null, 62, null, 65, null, 69, null, 70, null, 69, null, 65, null, 62, null,
  // Bar 3 (F)
  65, null, 69, null, 72, null, 74, null, 77, null, 74, null, 72, null, 69, null,
  // Bar 4 (C -> A7)
  67, null, 72, null, 76, null, 74, null, 73, null, 69, null, 67, null, 64, null
];

const MOTIF_LEAD_SIMPLE: (number | null)[] = [
  // Stark 1978 version (half as dense, hauntingly clean)
  62, null, null, null, 65, null, null, null, 69, null, null, null, 65, null, null, null,
  58, null, null, null, 62, null, null, null, 65, null, null, null, 62, null, null, null,
  65, null, null, null, 69, null, null, null, 72, null, null, null, 69, null, null, null,
  67, null, null, null, 72, null, null, null, 69, null, null, null, 64, null, null, null
];

const MOTIF_BASS_2BAR: (number | null)[] = [
  38, null, 38, null, 38, null, 41, null, 38, null, 38, null, 45, null, 41, null,
  34, null, 34, null, 34, null, 38, null, 36, null, 36, null, 33, null, 36, null
];

const MOTIF_BASS_ELECTRO: (number | null)[] = [
  38, 38, null, 50, 38, null, 41, 38, 38, 38, null, 45, 38, null, 43, 41,
  34, 34, null, 46, 34, null, 38, 34, 36, 36, null, 48, 33, null, 36, 40
];

const MOTIF_CHORDS: (number[] | null)[] = [
  [50, 57, 62, 65], // Dm
  [46, 53, 58, 62], // Bb
  [48, 53, 57, 65], // F
  [48, 55, 60, 64]  // C
];

export const ERA_TRACKS: Record<EraId, StepPattern> = {
  // ERA 1: 1978 1-Bit Minimalist Pulse
  1: {
    kick:  [1, 0, 0, 0,  0, 0, 0, 0,  1, 0, 0, 0,  0, 0, 0, 0],
    snare: [0, 0, 0, 0,  0.6, 0, 0, 0,  0, 0, 0, 0,  0.6, 0, 0, 0],
    hat:   [0, 0, 0.4, 0,  0, 0, 0.4, 0,  0, 0, 0.4, 0,  0, 0, 0.4, 0],
    bass:  [38, null, null, null, 38, null, null, null, 38, null, null, null, 41, null, null, null,
            34, null, null, null, 34, null, null, null, 36, null, null, null, 33, null, null, null],
    lead:  MOTIF_LEAD_SIMPLE,
    arp:   [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
    chords: [null, null, null, null]
  },

  // ERA 2: 1989 8/16-Bit Chiptune Arcade
  2: {
    kick:  [1, 0, 0, 0,  0, 0, 0.5, 0,  1, 0, 0, 0,  0, 0, 0.4, 0],
    snare: [0, 0, 0, 0,  0.9, 0, 0, 0,  0, 0, 0, 0,  0.9, 0, 0, 0.3],
    hat:   [0.5, 0, 0.4, 0,  0.5, 0, 0.4, 0.3,  0.5, 0, 0.4, 0,  0.5, 0, 0.6, 0.3],
    bass:  MOTIF_BASS_2BAR,
    lead:  MOTIF_LEAD_4BAR,
    arp:   [74, 77, 81, 77,  74, 77, 81, 86,  74, 77, 81, 77,  72, 76, 79, 84],
    chords: MOTIF_CHORDS
  },

  // ERA 3: 1997 PS1 Jungle / Drum-and-Bass Breakbeat
  3: {
    kick:  [1, 0, 0, 0,  0, 0, 0, 0,  0, 0, 0.9, 0,  0, 0, 0, 0],
    snare: [0, 0, 0, 0,  1, 0, 0, 0.35,  0, 0.3, 0, 0,  1, 0, 0, 0.45],
    hat:   [0.7, 0.3, 0.6, 0.3,  0.7, 0.3, 0.8, 0.4,  0.7, 0.3, 0.6, 0.3,  0.7, 0.4, 0.9, 0.5],
    bass:  [38, null, null, 38, null, null, 41, null, null, null, 38, null, 45, null, 43, null,
            34, null, null, 34, null, null, 38, null, null, null, 36, null, 33, null, 36, null],
    lead:  MOTIF_LEAD_4BAR,
    arp:   [74, null, 81, null, 77, null, 86, null, 74, null, 81, null, 84, null, 79, null],
    chords: MOTIF_CHORDS
  },

  // ERA 4: 2009 French Electro / Hyperglass Synthwave
  4: {
    kick:  [1, 0, 0, 0,  1, 0, 0, 0,  1, 0, 0, 0,  1, 0, 0, 0],
    snare: [0, 0, 0, 0,  1, 0, 0, 0,  0, 0, 0, 0,  1, 0, 0, 0.25],
    hat:   [0.3, 0.2, 0.8, 0.2,  0.3, 0.2, 0.8, 0.2,  0.3, 0.2, 0.8, 0.2,  0.3, 0.2, 0.9, 0.5],
    bass:  MOTIF_BASS_ELECTRO,
    lead:  MOTIF_LEAD_4BAR,
    arp:   [62, 69, 74, 69,  65, 72, 77, 72,  62, 69, 74, 81,  64, 72, 76, 84],
    chords: MOTIF_CHORDS
  },

  // ERA 5: 2026 Singularity Cinematic Neurofunk / Melodic Bass
  5: {
    kick:  [1, 0, 0, 0,  0, 0, 0.8, 0,  1, 0, 0, 0,  0, 0, 0.6, 0.3],
    snare: [0, 0, 0, 0,  1, 0, 0, 0,  0, 0, 0, 0.35,  1, 0, 0, 0.5],
    hat:   [0.8, 0.4, 0.6, 0.5,  0.8, 0.4, 0.9, 0.5,  0.8, 0.4, 0.6, 0.5,  0.9, 0.6, 1.0, 0.7],
    bass:  MOTIF_BASS_ELECTRO,
    lead:  MOTIF_LEAD_4BAR,
    arp:   [74, 77, 81, 86,  74, 81, 86, 89,  77, 81, 86, 93,  76, 79, 84, 88],
    chords: MOTIF_CHORDS
  },

  // ERA 6: ???? Paradox Grand Symphony Reprise
  6: {
    kick:  [1, 0, 0, 0,  1, 0, 0.5, 0,  1, 0, 0, 0,  1, 0, 0.6, 0.4],
    snare: [0, 0, 0, 0,  1, 0, 0, 0.3,  0, 0, 0.4, 0,  1, 0, 0, 0.6],
    hat:   [0.9, 0.5, 0.8, 0.5,  0.9, 0.5, 1.0, 0.6,  0.9, 0.5, 0.8, 0.5,  1.0, 0.7, 1.0, 0.8],
    bass:  MOTIF_BASS_ELECTRO,
    lead:  MOTIF_LEAD_4BAR,
    arp:   [74, 77, 81, 86,  89, 86, 81, 77,  74, 81, 86, 93,  91, 88, 84, 79],
    chords: MOTIF_CHORDS
  }
};
