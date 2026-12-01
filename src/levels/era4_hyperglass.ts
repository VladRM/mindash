import type { LevelData } from '../core/types';
import { LevelBuilder } from './LevelBuilder';

/**
 * ERA 04: 2009 // HYPERGLASS
 * 4 electro-club acts:
 * 1) High-energy glass sky-bridge + bouncy pad flow
 * 2) Beat-Slam Crystal Shatter Gauntlet (slam down to explode crystal barriers!)
 * 3) Mirror-Twin Duality (dodge top & upside-down reflection hazards together!)
 * 4) Low-altitude Mirror-Skim Ship Glide Finale!
 */
export function buildEra4(): LevelData {
  const b = new LevelBuilder(4);

  b.hint(1.2, '2009 // HYPERGLASS — BEAT-SLAM, MIRROR TWINS & BLOOM');

  // ACT 1: Electro Floating Sky-Bridge + Orb Rhythm
  b.pad(6, 0, 'jump');
  b.skyBridge(8.2, [2.0, 2.8, 1.8], 3.4, 2.8, { spikesBelow: true, coinIndex: 1 });
  b.orb(17.5, 2.6, 'jump');
  b.block(19.5, 2.0, 3.4, 0.65);

  // ACT 2: BEAT-SLAM CRYSTAL SHATTER GAUNTLET!
  b.hint(23, 'IN AIR: TAP SHIFT / S / RIGHT-CLICK TO BEAT-SLAM CRYSTAL WALLS!');
  b.slamCombo(25, 25.9, 28.5);
  b.spike(32, 0, 2);
  b.slamCombo(35.5, 36.4, 39.0);
  b.coin(36.4, 3.6);

  // ACT 3: MIRROR-TWIN DUALITY!
  b.hint(42.5, 'MIRROR SYNC — YOUR REFLECTION IS ALIVE! DODGE BOTH WORLDS');
  b.portal(44, 'mirror_sync');

  b.spike(47.5, 0, 2, { mirror: 'top' });
  b.spike(51.5, -1.0, 2, { mirror: 'bottom', dir: 'down' });
  b.block(55, 1.3, 3.2, 0.65);
  b.coin(55.4, 2.25);
  b.spike(59, -1.0, 2, { mirror: 'bottom', dir: 'down' });
  b.spike(63, 0, 2, { mirror: 'top' });
  b.portal(66.5, 'mirror_end');

  // ACT 4: MIRROR-SKIM SHIP GLIDE FINALE!
  b.hint(68, 'GLASS GLIDE — SKIM THE MIRROR FLOOR AT HYPER SPEED!');
  b.portal(69.5, 'ship_on');
  b.portal(71, 'speed_fast');
  b.shipGate(74.5, 1.2, 3.8, 1.5);
  b.shipGate(78.5, 3.2, 3.8, 1.5);
  b.shipGate(82.5, 1.6, 3.8, 1.5);

  return b.build(87);
}
