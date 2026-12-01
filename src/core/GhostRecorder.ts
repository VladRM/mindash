import type { EraId, GhostSample } from './types';

export class GhostRecorder {
  private currentRun: GhostSample[] = [];
  private bestRuns = new Map<EraId, GhostSample[]>();
  private lastSampleX = -999;

  public startRun(): void {
    this.currentRun = [];
    this.lastSampleX = -999;
  }

  public record(x: number, y: number, z: number, rot: number): void {
    if (x - this.lastSampleX >= 0.35) {
      this.currentRun.push({ x, y, z, rot });
      this.lastSampleX = x;
    }
  }

  public commitIfBest(eraId: EraId): void {
    if (this.currentRun.length < 4) return;
    const prev = this.bestRuns.get(eraId);
    const curMaxX = this.currentRun[this.currentRun.length - 1].x;
    const prevMaxX = prev && prev.length > 0 ? prev[prev.length - 1].x : 0;
    if (curMaxX > prevMaxX) {
      this.bestRuns.set(eraId, this.currentRun.slice());
    }
  }

  public sampleBestAtX(eraId: EraId, x: number): GhostSample | null {
    const best = this.bestRuns.get(eraId);
    if (!best || best.length < 2) return null;
    if (x < best[0].x || x > best[best.length - 1].x) return null;

    // Binary search for bracketing samples
    let lo = 0;
    let hi = best.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (best[mid].x <= x) lo = mid;
      else hi = mid;
    }
    const a = best[lo];
    const b = best[hi];
    const span = Math.max(0.0001, b.x - a.x);
    const t = Math.max(0, Math.min(1, (x - a.x) / span));
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
      rot: a.rot + (b.rot - a.rot) * t
    };
  }
}
