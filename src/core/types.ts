export type EraId = 1 | 2 | 3 | 4 | 5 | 6;

export type PlayMode = 'evolution' | 'single';

export type LayerMode = 'fg' | 'bg' | 'both';
export type EraPhaseMask = 'any' | 'retro' | 'modern';
export type MirrorSide = 'top' | 'bottom' | 'both';
export type CameraMode = 'ortho_1bit' | 'ortho_parallax' | 'iso_mode7' | 'chase_3d' | 'side_glass' | 'singularity' | 'paradox';

export interface EraMetadata {
  id: EraId;
  year: string;
  name: string;
  subtitle: string;
  tagline: string;
  bpm: number;
  baseSpeed: number;
  accentHex: string;
  bgHex: string;
  defaultCamera: CameraMode;
  mechanicHint: string;
}

export const ERA_CATALOG: Record<EraId, EraMetadata> = {
  1: {
    id: 1,
    year: '1978',
    name: 'MONOLITH',
    subtitle: '1-Bit Phosphor CRT',
    tagline: 'Pure 1-button rhythm. One phosphor beam.',
    bpm: 120,
    baseSpeed: 9.6,
    accentHex: '#44ff77',
    bgHex: '#040a05',
    defaultCamera: 'ortho_1bit',
    mechanicHint: 'SPACE / CLICK to Jump'
  },
  2: {
    id: 2,
    year: '1989',
    name: 'BITSTREAM',
    subtitle: '8/16-Bit Arcade Parallax',
    tagline: 'Hop between foreground speed and slow-mo background depth.',
    bpm: 128,
    baseSpeed: 10.6,
    accentHex: '#ffcf33',
    bgHex: '#101432',
    defaultCamera: 'ortho_parallax',
    mechanicHint: 'Depth Portals shift you into slow-mo background layers'
  },
  3: {
    id: 3,
    year: '1997',
    name: 'POLYSHIFT',
    subtitle: 'Low-Poly 3D Affine Era',
    tagline: 'Dimensions fracture. Pivot into 3D corkscrew tunnels.',
    bpm: 136,
    baseSpeed: 11.6,
    accentHex: '#00e5ff',
    bgHex: '#0d0824',
    defaultCamera: 'iso_mode7',
    mechanicHint: 'A / D or ← / → to steer lanes in 3D Tunnel Pivots'
  },
  4: {
    id: 4,
    year: '2009',
    name: 'HYPERGLASS',
    subtitle: 'Y2K Vector Bloom & Reflections',
    tagline: 'Your reflection wakes up. Slam the bass to shatter glass.',
    bpm: 132,
    baseSpeed: 12.2,
    accentHex: '#ff2e97',
    bgHex: '#070614',
    defaultCamera: 'side_glass',
    mechanicHint: 'SHIFT / S / Right-Click in air to Beat-Slam crystal barriers'
  },
  5: {
    id: 5,
    year: '2026',
    name: 'SINGULARITY',
    subtitle: 'Modern Shader Neon-Noir',
    tagline: 'Bend time with Chrono-Focus and shatter The Architect.',
    bpm: 140,
    baseSpeed: 12.8,
    accentHex: '#5ef2ff',
    bgHex: '#030510',
    defaultCamera: 'singularity',
    mechanicHint: 'HOLD SHIFT / Right-Click to bend time through Architect lasers'
  },
  6: {
    id: 6,
    year: '????',
    name: 'PARADOX',
    subtitle: 'Quantum Era-Splicing Finale',
    tagline: 'Phase between 1978 1-Bit and 2026 3D mid-jump.',
    bpm: 144,
    baseSpeed: 13.4,
    accentHex: '#ffffff',
    bgHex: '#050508',
    defaultCamera: 'paradox',
    mechanicHint: 'TAP SHIFT / Right-Click to Quantum-Phase between 1978 & 2026'
  }
};

export type EntityKind =
  | 'block'
  | 'spike'
  | 'pad'
  | 'orb'
  | 'portal'
  | 'coin'
  | 'tunnel_obstacle'
  | 'slam_target'
  | 'crystal_barrier'
  | 'laser_beam'
  | 'boss_pillar'
  | 'hint';

export type PortalKind =
  | 'gravity_invert'
  | 'gravity_normal'
  | 'ship_on'
  | 'ship_off'
  | 'speed_slow'
  | 'speed_normal'
  | 'speed_fast'
  | 'depth_bg'
  | 'depth_fg'
  | 'camera_3d'
  | 'camera_side'
  | 'mirror_sync'
  | 'mirror_end'
  | 'rift_auto'
  | 'era_finish';

export interface LevelEntity {
  id: number;
  kind: EntityKind;
  x: number;
  y: number;
  w: number;
  h: number;
  dir?: 'up' | 'down';
  padKind?: 'jump' | 'highJump' | 'gravity';
  orbKind?: 'jump' | 'gravity' | 'dash';
  portalKind?: PortalKind;
  layer?: LayerMode;
  eraMask?: EraPhaseMask;
  mirror?: MirrorSide;
  lanes?: (-1 | 0 | 1)[];
  tunnelKind?: 'wall' | 'low_bar';
  text?: string;
  // Optional deterministic sinusoidal vertical oscillation (moving platforms / mines!)
  bobAmp?: number;
  bobFreq?: number;
  bobPhase?: number;
  // Runtime mutable state (reset on attempt restart)
  triggered?: boolean;
  shattered?: boolean;
  shatterTime?: number;
  collected?: boolean;
}

export interface LevelData {
  eraId: EraId;
  meta: EraMetadata;
  lengthX: number;
  totalBeats: number;
  entities: LevelEntity[];
  hasBoss?: boolean;
  totalCoins: number;
}

export interface CheckpointState {
  x: number;
  y: number;
  vy: number;
  gravityDir: 1 | -1;
  shipMode: boolean;
  speedBoost: number;
  depthLayer: 'fg' | 'bg';
  inTunnel3D: boolean;
  tunnelLane: -1 | 0 | 1;
  mirrorActive: boolean;
  quantumPhase: 'modern' | 'retro';
  musicTime: number;
  chronoEnergy: number;
}

export interface PlayerState {
  x: number;
  y: number;
  vy: number;
  z: number;
  targetZ: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  grounded: boolean;
  gravityDir: 1 | -1; // 1 = normal (falls down), -1 = inverted (falls up)
  shipMode: boolean;  // true = smooth hold-to-fly Hover/Ship glide mode!
  speedBoost: number; // 0.78 (slow), 1.0 (normal), 1.28 (hyper)
  coinsCollected: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  depthLayer: 'fg' | 'bg';
  inTunnel3D: boolean;
  tunnelLane: -1 | 0 | 1;
  tunnelXOffset: number; // smoothly interpolated lane offset
  mirrorActive: boolean;
  mirrorY: number;
  slamActive: boolean;
  slamShockwaveX: number;
  slamShockwaveTimer: number;
  chronoActive: boolean;
  chronoEnergy: number; // 0..1
  quantumPhase: 'modern' | 'retro';
  phaseCooldown: number;
  shieldCharges: number; // used in Zen/Flow mode
  invulnTimer: number;
  alive: boolean;
  finished: boolean;
  deathTimer: number;
  deathX: number;
  deathY: number;
  speedMultiplier: number;
  timeScale: number;
}

export interface GameEvent {
  type:
    | 'jump'
    | 'land'
    | 'orb'
    | 'pad'
    | 'portal'
    | 'coin'
    | 'slam_start'
    | 'slam_impact'
    | 'crystal_shatter'
    | 'phase_shift'
    | 'lane_switch'
    | 'shield_break'
    | 'death'
    | 'era_complete'
    | 'boss_hit';
  x: number;
  y: number;
  z?: number;
  detail?: string;
}

export interface GhostSample {
  x: number;
  y: number;
  z: number;
  rot: number;
}

export interface RuntimeSnapshot {
  eraId: EraId;
  visualEraOverride: EraId | null;
  playMode: PlayMode;
  practiceMode: boolean;
  zenMode: boolean;
  progress: number; // 0..1
  attempt: number;
  bestProgress: Record<EraId, number>;
  musicTime: number;
  beat: number;
  beatPhase: number;
  timeScale: number;
  chronoEnergy: number;
  chronoActive: boolean;
  quantumPhase: 'modern' | 'retro';
  inTunnel3D: boolean;
  shipMode: boolean;
  gravityDir: 1 | -1;
  speedBoost: number;
  coinsCollected: number;
  totalCoins: number;
  depthLayer: 'fg' | 'bg';
  mirrorActive: boolean;
  bossHp: number;
  riftSplitX: number; // 0..1 for Era 6 split-screen
  morphProgress: number; // 0..1 during transition between eras
  checkpointCount: number;
  activeHint: string | null;
  activeStory: { speaker?: string; text: string } | null;
}
