import type { LevelData } from '../core/types';
import { LevelBuilder } from './LevelBuilder';

/**
 * ERA 01: 1978 // MONOLITH
 * 4 crisp escalating acts:
 * 1) Rhythm warm-up + flow-locked 3-step staircase (never unfair!)
 * 2) Floating 1-bit sky-bridge above spikes (with Star Coin!)
 * 3) Launch-pad & mid-air orb bounce canyon
 * 4) Speed-Up CRT corruption climax into Era 2!
 */
export function buildEra1(): LevelData {
  const b = new LevelBuilder(1);

  b.hint(1.2, 'SPACE OR CLICK TO JUMP — RIDE THE 1978 PULSE');

  // ACT 1: Clean single-spike warm-up + effortless 3-step staircase
  b.spike(6, 0, 1);
  b.spike(10, 0, 1);
  // Flow-locked steps: h = 0.85 -> 1.70 -> 2.55 with tight 2.6u hop spacing!
  b.stairs(13.5, 3, 0.85, 2.8, 2.6, { coinOnTop: true });

  // ACT 2: Floating 1-Bit Sky-Bridge (choice: hop across the floating islands or weave below!)
  b.hint(20.5, 'FLOATING PLATFORMS — RIDE THE HIGH ROAD');
  b.skyBridge(22, [1.0, 2.0, 2.6, 1.8], 3.2, 2.6, { spikesBelow: true, coinIndex: 2 });

  // ACT 3: Jump Pad & First Orb Bounce Canyon!
  b.hint(33.5, 'BOUNCE PADS & JUMP ORBS');
  b.pad(35.5, 0, 'jump');
  b.spike(37.0, 0, 3);
  b.block(38.2, 1.8, 3.6, 0.65);
  b.orb(40.2, 2.7, 'jump');
  b.spike(40.5, 0, 3);
  b.block(42.2, 2.2, 3.6, 0.65);

  // Rhythmic hop-step descent
  b.spike(46.5, 0, 1);
  b.stairs(49, 2, 0.9, 3.0, 2.6, { floating: true, coinOnTop: true });

  // ACT 4: Speed-Boost CRT Signal Corruption Sprint!
  b.hint(54.5, 'SIGNAL CORRUPTION — OVERCLOCKING CRT!');
  b.portal(55.5, 'speed_fast');
  b.spike(59, 0, 1);
  b.pad(62, 0, 'jump');
  b.block(64.5, 1.6, 3.4, 0.65);
  b.spike(67.5, 0, 1);

  return b.build(72);
}
