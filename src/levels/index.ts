import type { EraId, LevelData } from '../core/types';
import { buildEra1 } from './era1_monolith';
import { buildEra2 } from './era2_bitstream';
import { buildEra3 } from './era3_polyshift';
import { buildEra4 } from './era4_hyperglass';
import { buildEra5 } from './era5_singularity';
import { buildEra6 } from './era6_paradox';

export function createLevel(eraId: EraId): LevelData {
  switch (eraId) {
    case 1:
      return buildEra1();
    case 2:
      return buildEra2();
    case 3:
      return buildEra3();
    case 4:
      return buildEra4();
    case 5:
      return buildEra5();
    case 6:
      return buildEra6();
  }
}
