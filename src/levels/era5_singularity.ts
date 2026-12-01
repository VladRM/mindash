import type { LevelData } from '../core/types';
import { LevelBuilder } from './LevelBuilder';

/**
 * ERA 05: 2026 // SINGULARITY (BOSS: THE ARCHITECT)
 * 4 cinematic modern acts:
 * 1) High-velocity aurora monolith parkour
 * 2) SHIP DOGFIGHT against The Architect's laser gates (Hold SHIFT for Chrono-Focus!)
 * 3) Inverted Gravity + Chrono-Focus Laser Weave
 * 4) Architect Core Meltdown Overdrive Orb Chain!
 */
export function buildEra5(): LevelData {
  const b = new LevelBuilder(5);

  b.hint(1.2, '2026 // SINGULARITY — HOLD SHIFT / RIGHT-CLICK FOR CHRONO-FOCUS!');

  // ACT 1: Flowing Monolith Skyway Opener
  b.pad(5.5, 0, 'jump');
  b.skyBridge(7.8, [1.8, 2.8, 3.6], 3.4, 2.9, { coinIndex: 2 });
  b.orb(17.5, 3.2, 'dash');
  b.block(19.8, 2.6, 3.8, 0.65);

  // ACT 2: THE ARCHITECT SHIP DOGFIGHT!
  b.hint(23.5, 'THE ARCHITECT AWAKENS — FLY THROUGH LASERS · HOLD SHIFT TO SLOW TIME!');
  b.portal(25, 'ship_on');

  b.shipGate(29, 2.6, 3.8, 1.4);
  b.laser(32.5, 0, 1.0, 2.8);        // Fly high!
  b.shipGate(36, 0.8, 3.8, 1.4, { withCoin: true });
  b.laser(39.5, 4.4, 1.0, 4.2);      // Swoop low!
  b.shipGate(43, 2.4, 3.8, 1.4);
  b.portal(46.5, 'ship_off');

  // ACT 3: INVERTED GRAVITY + CHRONO LASER WEAVE!
  b.hint(48.5, 'GRAVITY SHIFT — WEAVE THE ARCHITECT CEILING BEAMS!');
  b.portal(50, 'gravity_invert', 2.4);
  b.ceilingSpike(54, 1);
  b.laser(57.5, 3.2, 1.0, 2.5);      // Stay high on ceiling!
  b.ceilingBlock(60.5, 3.6, 1.2);
  b.coin(61.0, 6.4);
  b.ceilingSpike(65, 2);
  b.portal(68.5, 'gravity_normal', 5.0);

  // ACT 4: ARCHITECT CORE MELTDOWN!
  b.hint(70.5, 'ARCHITECT CORE CRITICAL — HYPER OVERDRIVE!');
  b.portal(71.8, 'speed_fast');
  b.bossPillar(75, 0, 1.3, 1.4);
  b.pad(78.5, 0, 'highJump');
  b.orb(81.4, 3.6, 'dash');
  b.block(83.6, 2.6, 4.2, 0.65);
  b.laser(88, 0, 1.0, 1.5);

  return b.build(93, true);
}
