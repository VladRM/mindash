import type { LevelData } from '../core/types';
import { LevelBuilder } from './LevelBuilder';

/**
 * ERA 06: ???? // PARADOX
 * Grand Mashup Finale! Live split-screen Quantum Era-Splicing:
 * 1) Quantum Phase Slalom (Cyan = 2026 only, Green = 1978 only!)
 * 2) QUANTUM SHIP FLIGHT phasing through full-height era walls in mid-air!
 * 3) Auto-Rift + Inverted Gravity Remix
 * 4) Grand Symphony Hyper-Ascension into the Core!
 */
export function buildEra6(): LevelData {
  const b = new LevelBuilder(6);

  b.hint(1.2, '???? // PARADOX — TAP SHIFT TO PHASE BETWEEN 2026 CYAN & 1978 GREEN!');

  // ACT 1: Quantum Phase Slalom + Floating Bridges
  b.spike(6, 0, 2);
  b.hint(9, 'CYAN WALL = 2026 ONLY -> SHIFT TO 1978 TO PHASE THROUGH!');
  b.block(12.5, 0, 1.5, 5.2, { eraMask: 'modern' });
  b.coin(13.0, 2.2);

  b.hint(16.5, 'GREEN WALL = 1978 ONLY -> SHIFT TO 2026 TO PHASE THROUGH!');
  b.block(20, 0, 1.5, 5.2, { eraMask: 'retro' });

  b.skyBridge(23.5, [1.2, 2.2], 3.4, 2.8);

  // ACT 2: QUANTUM SHIP FLIGHT (phase mid-flight through alternating era walls!)
  b.hint(30, 'QUANTUM FLIGHT! FLY AND PHASE THROUGH ERA BARRIERS!');
  b.portal(31.5, 'ship_on');
  b.shipGate(35.5, 2.2, 4.0, 1.5);
  b.block(39.5, 0, 1.5, 8.6, { eraMask: 'modern' }); // Full-height cyan barrier: phase to 1978!
  b.coin(40.0, 4.2);
  b.shipGate(43.5, 1.4, 4.0, 1.5);
  b.block(47.5, 0, 1.5, 8.6, { eraMask: 'retro' });  // Full-height green barrier: phase to 2026!
  b.portal(51.5, 'ship_off');

  // ACT 3: AUTO-RIFT + INVERTED GRAVITY REMIX!
  b.hint(53.5, 'REALITY COLLAPSING — GRAVITY & RIFT SPLICING!');
  b.portal(55, 'gravity_invert', 2.4);
  b.ceilingSpike(59, 1);
  b.portal(62, 'rift_auto', 5.2);
  b.ceilingBlock(65, 3.6, 1.2);
  b.ceilingSpike(69.5, 1);
  b.portal(72.5, 'gravity_normal', 5.2);

  // ACT 4: GRAND SYMPHONY HYPER-ASCENSION!
  b.hint(75, 'ALL ERAS COLLIDING — ASCEND TO THE CORE!');
  b.portal(76.5, 'speed_fast');
  b.pad(79.5, 0, 'highJump');
  b.orb(82.2, 3.6, 'jump');
  b.block(84.3, 2.6, 4.2, 0.65);
  b.coin(84.7, 3.45);
  b.block(90.5, 0, 1.5, 5.2, { eraMask: 'modern' }); // Final dramatic quantum phase!

  return b.build(96);
}
