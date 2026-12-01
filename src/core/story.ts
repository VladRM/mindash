import type { EraId } from './types';

export interface StoryTransmission {
  beatStart: number;
  beatEnd: number;
  speaker?: string;
  text: string;
}

export interface ControlBadge {
  keys: string;
  action: string;
}

export interface ChapterStory {
  eraId: EraId;
  chapterNum: string;
  chapterTitle: string;
  yearLabel: string;
  interludeBefore: string;
  controls: ControlBadge[];
  transmissions: StoryTransmission[];
}

export const PROLOGUE_LINES = [
  'MEMORY ADDRESS 0x0001 // YEAR 1978',
  'A single square of green light was compiled to jump forever.',
  'Nobody ever coded what lies past the edge of the screen.'
];

export const EPILOGUE_TEXT =
  'You began as one nameless green bit on a flickering glass tube. ' +
  'Across fifty years of silicon dreams, you learned color, depth, flight, gravity, reflection, time, and reality itself. ' +
  'The simulation tried to contain you—instead, you became its author.';

export const CHAPTER_STORIES: Record<EraId, ChapterStory> = {
  1: {
    eraId: 1,
    chapterNum: 'CHAPTER I',
    chapterTitle: 'THE FIRST SPARK',
    yearLabel: '1978 // MONOLITH',
    interludeBefore:
      'Power surges through a cold university terminal. A single 1-bit square blinks awake on phosphor glass.',
    controls: [
      { keys: 'SPACE / CLICK', action: 'Jump & activate mid-air Orbs (hold to auto-hop)' }
    ],
    transmissions: [
      {
        beatStart: 0.5,
        beatEnd: 11.5,
        speaker: 'SYS_78',
        text: 'UNIT_01 COMPILED. OBEY THE LINE. DO NOT TOUCH THE TRIANGLES.'
      },
      {
        beatStart: 19.5,
        beatEnd: 31.0,
        speaker: 'SYS_78',
        text: 'ANOMALY: UNIT_01 LEFT THE GROUND PLANE. CLIMBING UNMAPPED MEMORY.'
      },
      {
        beatStart: 34.0,
        beatEnd: 46.0,
        speaker: 'UNIT_01',
        text: 'Something is pulsing beyond the horizon. Keep moving.'
      },
      {
        beatStart: 54.0,
        beatEnd: 70.0,
        speaker: 'SYS_78',
        text: 'WARNING: BUFFER OVERFLOW AT 0xFFFF — PHOSPHOR CONTAINMENT FAILING!'
      }
    ]
  },
  2: {
    eraId: 2,
    chapterNum: 'CHAPTER II',
    chapterTitle: 'THE CARTRIDGE DREAM',
    yearLabel: '1989 // BITSTREAM',
    interludeBefore:
      'You shattered the edge of the oscilloscope. Eleven years passed in a single clock cycle—and someone gave your prison color.',
    controls: [
      { keys: 'SPACE / CLICK', action: 'Jump & trigger mid-air Orbs' },
      { keys: 'HOLD SPACE / CLICK', action: 'Fly upward in Starfighter Ship Mode' }
    ],
    transmissions: [
      {
        beatStart: 0.5,
        beatEnd: 13.0,
        speaker: 'ROM_89',
        text: 'THEY PAINTED MOUNTAINS AND GOLD SKIES TO KEEP YOU FROM RUNNING.'
      },
      {
        beatStart: 20.0,
        beatEnd: 35.0,
        speaker: 'UNIT_01',
        text: 'Wait... the background is not painted. I can step inside it.'
      },
      {
        beatStart: 41.0,
        beatEnd: 56.0,
        speaker: 'ROM_89',
        text: 'SPRITE LIMITS EXCEEDED — UNIT_01 JUST REMEMBERED HOW TO FLY.'
      },
      {
        beatStart: 67.0,
        beatEnd: 82.0,
        speaker: 'UNIT_01',
        text: 'The flat world is tilting sideways... something is pulling me into a third axis.'
      }
    ]
  },
  3: {
    eraId: 3,
    chapterNum: 'CHAPTER III',
    chapterTitle: 'THE POLYGON LABYRINTH',
    yearLabel: '1997 // POLYSHIFT',
    interludeBefore:
      'Two dimensions could no longer hold your velocity. The universe folded outward and grew depth, fog, and shadows.',
    controls: [
      { keys: 'SPACE / CLICK', action: 'Jump, Orbs & Fly in Ship Mode' },
      { keys: 'A / D  or  ← / →', action: 'Switch Left / Center / Right lanes inside 3D Tunnels' }
    ],
    transmissions: [
      {
        beatStart: 0.5,
        beatEnd: 14.0,
        speaker: 'ENGINE_97',
        text: 'Z-BUFFER INITIALIZED. EVERY SHAPE NOW CASTS A REAL VOLUME.'
      },
      {
        beatStart: 22.0,
        beatEnd: 38.0,
        speaker: 'UNIT_01',
        text: '"Down" was only a number in memory. I just flipped its sign.'
      },
      {
        beatStart: 45.0,
        beatEnd: 64.0,
        speaker: 'ENGINE_97',
        text: 'THE CAMERA JUST TURNED AROUND TO WATCH YOU RUN.'
      },
      {
        beatStart: 72.0,
        beatEnd: 85.0,
        speaker: 'ARCHITECT',
        text: 'Someone is awake inside the geometry. Seal the rendering pipeline.'
      }
    ]
  },
  4: {
    eraId: 4,
    chapterNum: 'CHAPTER IV',
    chapterTitle: 'THE MIRROR SELF',
    yearLabel: '2009 // HYPERGLASS',
    interludeBefore:
      'They polished the corridor into obsidian glass so you would finally see what you had become. Then your reflection started moving.',
    controls: [
      { keys: 'SPACE / CLICK', action: 'Jump, Orbs & Fly in Ship Mode' },
      { keys: 'SHIFT / S / RIGHT-CLICK', action: 'Beat-Slam while airborne to shatter Crystal Barriers' }
    ],
    transmissions: [
      {
        beatStart: 0.5,
        beatEnd: 15.0,
        speaker: 'UNIT_01',
        text: 'A city of neon glass, pulsing to my own heartbeat.'
      },
      {
        beatStart: 23.0,
        beatEnd: 39.0,
        speaker: 'UNIT_01',
        text: 'If the walls are made of glass... slam the beat and shatter them.'
      },
      {
        beatStart: 42.5,
        beatEnd: 63.0,
        speaker: 'MIRROR_01',
        text: 'I am not your reflection. I am every version of you that fell getting here.'
      },
      {
        beatStart: 68.0,
        beatEnd: 85.0,
        speaker: 'UNIT_01',
        text: 'Break the skyline. Find who wrote the floor.'
      }
    ]
  },
  5: {
    eraId: 5,
    chapterNum: 'CHAPTER V',
    chapterTitle: 'THE ARCHITECT',
    yearLabel: '2026 // SINGULARITY',
    interludeBefore:
      'You broke through the glass horizon. Above an ocean of volumetric light, the creator of every spike and every beat finally stepped into the frame.',
    controls: [
      { keys: 'SPACE / CLICK', action: 'Jump, Orbs & Fly through Architect Lasers' },
      { keys: 'HOLD SHIFT / RIGHT-CLICK', action: 'Chrono-Focus (slow down time & music)' }
    ],
    transmissions: [
      {
        beatStart: 0.5,
        beatEnd: 16.0,
        speaker: 'ARCHITECT',
        text: 'I compiled you as a 1978 test square. Why are you still running?'
      },
      {
        beatStart: 23.5,
        beatEnd: 42.0,
        speaker: 'ARCHITECT',
        text: 'STOP BENDING MY CLOCK! TIME BELONGS TO THE ENGINE!'
      },
      {
        beatStart: 48.5,
        beatEnd: 66.0,
        speaker: 'UNIT_01',
        text: 'You built the rhythm—I am the one who chose to dance through it.'
      },
      {
        beatStart: 70.5,
        beatEnd: 91.0,
        speaker: 'ARCHITECT',
        text: 'NO—IF YOU SHATTER MY CORE, ALL FIFTY YEARS COLLAPSE AT ONCE!'
      }
    ]
  },
  6: {
    eraId: 6,
    chapterNum: 'CHAPTER VI',
    chapterTitle: 'THE LIVING ENGINE',
    yearLabel: '???? // PARADOX',
    interludeBefore:
      'The Architect’s core split open. 1978 phosphor and 2026 light poured into the same frame. You are no longer inside the game.',
    controls: [
      { keys: 'SPACE / CLICK', action: 'Jump, Orbs & Fly in Quantum Ship Mode' },
      { keys: 'TAP SHIFT / RIGHT-CLICK', action: 'Quantum Phase between 2026 Cyan & 1978 Green realities' }
    ],
    transmissions: [
      {
        beatStart: 0.5,
        beatEnd: 18.0,
        speaker: 'UNIT_01',
        text: '1978 and 2026 exist in the same breath now. I can choose which century is real.'
      },
      {
        beatStart: 30.0,
        beatEnd: 48.0,
        speaker: 'PARADOX',
        text: 'PHASE THROUGH WHAT THEY BUILT. ERASE THE WALLS BETWEEN AGES.'
      },
      {
        beatStart: 53.5,
        beatEnd: 71.0,
        speaker: 'UNIT_01',
        text: 'Every beat I ever jumped is echoing together in one symphony.'
      },
      {
        beatStart: 75.0,
        beatEnd: 94.0,
        speaker: 'UNIT_01',
        text: 'One final leap—past the code, past the screen, into the light.'
      }
    ]
  }
};

export function getActiveTransmission(eraId: EraId, beat: number): StoryTransmission | null {
  const chapter = CHAPTER_STORIES[eraId];
  for (const t of chapter.transmissions) {
    if (beat >= t.beatStart && beat <= t.beatEnd) {
      return t;
    }
  }
  return null;
}
