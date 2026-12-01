import type { LevelData } from '../core/types';
import { LevelBuilder } from './LevelBuilder';

/**
 * ERA 02: 1989 // BITSTREAM — HIGH-OCTANE 16-BIT ARCADE ROLLERCOASTER!
 * 1) Arcade Pinball & Mid-Air Gravity Flip Bounce
 * 2) Double FG <-> BG Parallax Depth-Weave behind massive foreground fortresses
 * 3) 16-Bit Starfighter Turbo Trench (gates + bobbing mid-air mines!)
 * 4) Mode-7 Pinball Hyper-Vault Finale into 3D!
 */
export function buildEra2(): LevelData {
  const b = new LevelBuilder(2);

  b.hint(0.6, '1989 // BITSTREAM — ARCADE PINBALL, DEPTH-WEAVE & STARFIGHTER');

  // ACT 1 (Beats 3.5 -> 19.5): Kinetic Pinball Bounce + Brief Ceiling Flip!
  b.spike(4.0, 0, 1);
  b.pad(6.2, 0, 'jump');
  b.spike(7.6, 0, 3);
  b.orb(8.5, 2.5, 'jump');
  b.block(10.2, 2.0, 3.6, 0.65, { bobAmp: 0.35, bobFreq: 3.4, bobPhase: 0 });
  b.coin(10.8, 2.95); // Dead-center right on top of the bobbing arcade island!

  // Quick exhilarating arcade gravity-pad flip up and right back down!
  b.portal(13.2, 'gravity_invert', 2.4);
  b.ceilingSpike(16.2, 1);
  b.portal(18.5, 'gravity_normal', 5.2);

  // ACT 2 (Beats 20.5 -> 39.5): DOUBLE FG <-> BG PARALLAX DEPTH-WEAVE!
  b.hint(20.0, 'DEPTH PORTAL — WEAVE IN AND OUT OF THE BACKGROUND LAYER!');
  b.portal(21.0, 'depth_bg');

  // Giant foreground fortress #1 zooming past the camera while you zip safely behind it!
  b.block(23.5, 0, 2.4, 5.2, { layer: 'fg' });
  b.spike(26.0, 0, 3, { layer: 'fg' });

  // Active BG islands (snappy 0.90x speed)
  b.block(23.0, 1.1, 3.4, 0.65, { layer: 'bg', bobAmp: 0.3, bobFreq: 3.2, bobPhase: 0 });
  b.orb(25.8, 2.3, 'jump', { layer: 'bg' });
  b.block(27.5, 1.9, 3.6, 0.65, { layer: 'bg' });
  b.coin(28.0, 2.85, { layer: 'bg' }); // Sits dead-center on the BG platform!

  // Pop briefly back to FG for a punchy pad launch, then duck back into BG behind fortress #2!
  b.portal(30.2, 'depth_fg');
  b.pad(32.0, 0, 'jump');
  b.spike(33.4, 0, 3);
  b.portal(34.8, 'depth_bg');
  b.block(36.8, 0, 2.4, 5.0, { layer: 'fg' }); // Foreground wall #2!
  b.spike(37.2, 0, 1, { layer: 'bg' });
  b.portal(39.4, 'depth_fg');

  // ACT 3 (Beats 41 -> 64.5): 16-BIT STARFIGHTER TURBO TRENCH!
  b.hint(40.5, 'STARFIGHTER TURBO! HOLD SPACE / CLICK TO FLY THROUGH MINES & GATES');
  b.portal(41.5, 'ship_on');
  b.portal(42.6, 'speed_fast');

  b.shipGate(45.5, 2.2, 3.9, 1.4);
  b.block(48.2, 3.2, 1.4, 1.1, { bobAmp: 1.0, bobFreq: 3.4, bobPhase: 0 });
  b.shipGate(51.0, 1.0, 4.0, 1.4, { withCoin: true });
  b.block(53.8, 3.5, 1.4, 1.1, { bobAmp: 1.0, bobFreq: 3.4, bobPhase: 2.0 });
  b.shipGate(56.6, 3.0, 3.9, 1.4);
  b.block(59.4, 3.1, 1.4, 1.1, { bobAmp: 1.0, bobFreq: 3.6, bobPhase: 1.0 });
  b.shipGate(62.2, 1.8, 4.0, 1.4);

  b.portal(64.8, 'ship_off');
  b.portal(65.5, 'speed_normal');

  // ACT 4 (Beats 66.5 -> 84): MODE-7 PINBALL HYPER-VAULT FINALE!
  b.hint(66.5, 'MODE-7 PERSPECTIVE — PINBALL OVERDRIVE INTO 3D!');
  b.pad(67.6, 0, 'jump');
  b.orb(69.8, 2.8, 'jump');
  b.spike(69.8, 0, 3);
  b.block(71.6, 2.1, 3.6, 0.65, { bobAmp: 0.3, bobFreq: 4.0, bobPhase: 0 });
  b.pad(74.8, 0, 'highJump');
  b.orb(77.2, 3.7, 'dash');
  b.spike(77.0, 0, 3);
  b.block(79.2, 2.5, 4.2, 0.65);

  return b.build(84);
}
