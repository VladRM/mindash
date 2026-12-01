import type { LevelData } from '../core/types';
import { LevelBuilder } from './LevelBuilder';

/**
 * ERA 03: 1997 // POLYSHIFT — PS1 WIPEOUT × STAR FOX 3D ROLLERCOASTER!
 * 1) High-Velocity 2.5D Floating Parkour + Bobbing Cyber-Cubes
 * 2) Gravity Ping-Pong (flip Ceiling <-> Floor on the DnB breakbeat!)
 * 3) Wipeout 2097 3D Corkscrew Tunnel Hyper-Slalom (A/D or ←/→ lanes!)
 * 4) 3D Starfighter Canyon Flight Finale!
 */
export function buildEra3(): LevelData {
  const b = new LevelBuilder(3);

  b.hint(0.6, '1997 // POLYSHIFT — GRAVITY PING-PONG, 3D TUNNELS & FLIGHT');

  // ACT 1 (Beats 3.5 -> 19.5): Kinetic 2.5D Low-Poly Parkour
  b.spike(4.2, 0, 2);
  b.stairs(6.8, 3, 0.85, 2.9, 2.6, { floating: true, coinOnTop: true });
  b.orb(13.8, 3.1, 'jump');
  b.spike(13.8, 0, 3);
  b.block(15.8, 2.2, 3.8, 0.65, { bobAmp: 0.35, bobFreq: 3.5, bobPhase: 0 });

  // ACT 2 (Beats 20.5 -> 38.5): GRAVITY PING-PONG CHASM!
  b.hint(20.0, 'GRAVITY PING-PONG — FLIP BETWEEN CEILING & FLOOR ON THE BEAT!');
  b.portal(21.2, 'gravity_invert', 2.6);
  b.ceilingSpike(24.8, 1);
  b.coin(27.2, 7.1); // Right along the ceiling rail at y = 7.6!
  b.ceilingBlock(28.2, 3.6, 1.1);
  // Flip right back down to floor, hop a double spike, then flip back up briefly!
  b.portal(31.2, 'gravity_normal', 5.4);
  b.spike(34.2, 0, 2);
  b.pad(36.8, 0, 'jump');

  // ACT 3 (Beats 39.5 -> 68): WIPEOUT 2097 3D CORKSCREW TUNNEL SLALOM!
  b.hint(39.0, '3D TUNNEL OVERDRIVE! A/D OR ←/→ LANES · SPACE TO JUMP LOW BARS');
  b.portal(40.2, 'camera_3d');
  b.portal(41.2, 'speed_fast');

  b.tunnelObstacle(44.2, [0], 'wall');           // Dodge left or right!
  b.tunnelObstacle(47.2, [-1, 1], 'wall');       // Thread center lane!
  b.coin(47.2, 0.45);                            // Dead-center on the open center lane floor!
  b.tunnelObstacle(50.2, [-1, 0, 1], 'low_bar'); // Jump over glowing yellow laser bar!
  b.tunnelObstacle(53.2, [0, 1], 'wall');        // Chicane left!
  b.tunnelObstacle(56.2, [-1, 0], 'wall');       // Chicane right!
  b.tunnelObstacle(59.2, [-1, 0, 1], 'low_bar'); // Jump!
  b.tunnelObstacle(62.2, [0], 'wall');           // Split left or right!
  b.tunnelObstacle(65.0, [-1, 1], 'wall');       // Center lock for camera exit!

  b.portal(67.8, 'camera_side');
  b.portal(68.4, 'speed_normal');

  // ACT 4 (Beats 69.5 -> 88): 3D STAR-FOX CANYON SHIP FLIGHT FINALE!
  b.hint(69.5, 'AXIS RESTORED — 3D CANYON SHIP FLIGHT TO THE PORTAL!');
  b.portal(70.5, 'ship_on');
  b.portal(71.5, 'speed_fast');

  b.shipGate(74.8, 2.2, 4.0, 1.5);
  b.block(77.6, 3.3, 1.5, 1.2, { bobAmp: 1.0, bobFreq: 3.4, bobPhase: 0.5 });
  b.shipGate(80.6, 1.2, 4.0, 1.5);
  b.shipGate(84.0, 2.8, 4.0, 1.5);

  return b.build(88);
}
