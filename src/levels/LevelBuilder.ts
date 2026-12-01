import { BeatClock } from '../core/BeatClock';
import { CEILING_Y } from '../core/PhysicsEngine';
import {
  ERA_CATALOG,
  type EraId,
  type EraPhaseMask,
  type LayerMode,
  type LevelData,
  type LevelEntity,
  type MirrorSide,
  type PortalKind
} from '../core/types';

export interface EntityOpts {
  layer?: LayerMode;
  eraMask?: EraPhaseMask;
  mirror?: MirrorSide;
  dir?: 'up' | 'down';
  bobAmp?: number;
  bobFreq?: number;
  bobPhase?: number;
}

export class LevelBuilder {
  private eraId: EraId;
  private entities: LevelEntity[] = [];
  private nextId = 1;
  private totalCoins = 0;

  constructor(eraId: EraId) {
    this.eraId = eraId;
  }

  public bx(beat: number): number {
    return BeatClock.beatToX(beat, ERA_CATALOG[this.eraId]);
  }

  public blockAtX(x: number, y: number, w = 2.6, h = 1.0, opts: EntityOpts = {}): this {
    this.entities.push({
      id: this.nextId++,
      kind: 'block',
      x,
      y,
      w,
      h,
      layer: opts.layer ?? 'fg',
      eraMask: opts.eraMask ?? 'any',
      mirror: opts.mirror ?? 'top',
      bobAmp: opts.bobAmp,
      bobFreq: opts.bobFreq,
      bobPhase: opts.bobPhase
    });
    return this;
  }

  public block(beat: number, y: number, w = 2.6, h = 1.0, opts: EntityOpts = {}): this {
    return this.blockAtX(this.bx(beat), y, w, h, opts);
  }

  public spikeAtX(x: number, y = 0, count = 1, opts: EntityOpts = {}): this {
    for (let i = 0; i < count; i++) {
      this.entities.push({
        id: this.nextId++,
        kind: 'spike',
        x: x + i * 1.0,
        y,
        w: 1.0,
        h: 1.0,
        dir: opts.dir ?? 'up',
        layer: opts.layer ?? 'fg',
        eraMask: opts.eraMask ?? 'any',
        mirror: opts.mirror ?? 'top',
        bobAmp: opts.bobAmp,
        bobFreq: opts.bobFreq,
        bobPhase: opts.bobPhase
      });
    }
    return this;
  }

  public spike(beat: number, y = 0, count = 1, opts: EntityOpts = {}): this {
    return this.spikeAtX(this.bx(beat), y, count, opts);
  }

  public ceilingSpike(beat: number, count = 1, opts: EntityOpts = {}): this {
    return this.spikeAtX(this.bx(beat), CEILING_Y, count, { ...opts, dir: 'down' });
  }

  public ceilingBlock(beat: number, w = 3.2, drop = 1.0, opts: EntityOpts = {}): this {
    // Hangs down from CEILING_Y + 1.0 (8.6) by `drop` units so underside is at 8.6 - drop
    return this.blockAtX(this.bx(beat), CEILING_Y + 1.0 - drop, w, drop, opts);
  }

  public padAtX(x: number, y = 0, padKind: 'jump' | 'highJump' | 'gravity' = 'jump', opts: EntityOpts = {}): this {
    this.entities.push({
      id: this.nextId++,
      kind: 'pad',
      x,
      y,
      w: 1.15,
      h: 0.35,
      padKind,
      layer: opts.layer ?? 'fg',
      eraMask: opts.eraMask ?? 'any'
    });
    return this;
  }

  public pad(beat: number, y = 0, padKind: 'jump' | 'highJump' | 'gravity' = 'jump', opts: EntityOpts = {}): this {
    return this.padAtX(this.bx(beat), y, padKind, opts);
  }

  public orbAtX(x: number, y: number, orbKind: 'jump' | 'gravity' | 'dash' = 'jump', opts: EntityOpts = {}): this {
    this.entities.push({
      id: this.nextId++,
      kind: 'orb',
      x,
      y,
      w: 1.15,
      h: 1.15,
      orbKind,
      layer: opts.layer ?? 'fg',
      eraMask: opts.eraMask ?? 'any'
    });
    return this;
  }

  public orb(beat: number, y: number, orbKind: 'jump' | 'gravity' | 'dash' = 'jump', opts: EntityOpts = {}): this {
    return this.orbAtX(this.bx(beat), y, orbKind, opts);
  }

  public coinAtX(x: number, y: number, opts: EntityOpts = {}): this {
    this.totalCoins++;
    this.entities.push({
      id: this.nextId++,
      kind: 'coin',
      x,
      y,
      w: 1.0,
      h: 1.0,
      layer: opts.layer ?? 'fg',
      eraMask: opts.eraMask ?? 'any'
    });
    return this;
  }

  public coin(beat: number, y: number, opts: EntityOpts = {}): this {
    return this.coinAtX(this.bx(beat), y, opts);
  }

  public portal(beat: number, portalKind: PortalKind, y = 1.4): this {
    this.entities.push({
      id: this.nextId++,
      kind: 'portal',
      x: this.bx(beat),
      y,
      w: 1.25,
      h: 6.5,
      portalKind,
      layer: 'both',
      eraMask: 'any'
    });
    return this;
  }

  /**
   * Kinematical flow-locked staircase! Uses exact world-unit spacing so the player
   * hops smoothly step -> step -> step without EVER dropping to the ground before a tall wall.
   */
  public stairs(
    startBeat: number,
    steps: number,
    stepRise = 0.85,
    platW = 2.8,
    gapUnits = 2.6,
    opts: EntityOpts & { coinOnTop?: boolean; floating?: boolean } = {}
  ): this {
    let x = this.bx(startBeat);
    for (let i = 0; i < steps; i++) {
      const topY = (i + 1) * stepRise;
      if (opts.floating) {
        this.blockAtX(x, topY - 0.65, platW, 0.65, opts);
      } else {
        this.blockAtX(x, 0, platW, topY, opts);
      }
      if (opts.coinOnTop && i === steps - 1) {
        this.coinAtX(x + platW * 0.35, topY + 0.25, opts);
      }
      x += platW + gapUnits;
    }
    return this;
  }

  /**
   * Floating aerial sky-bridge with optional spike danger underneath!
   */
  public skyBridge(
    startBeat: number,
    heights: number[],
    platW = 3.2,
    gapUnits = 2.8,
    opts: EntityOpts & { spikesBelow?: boolean; coinIndex?: number } = {}
  ): this {
    let x = this.bx(startBeat);
    for (let i = 0; i < heights.length; i++) {
      const y = heights[i];
      this.blockAtX(x, y, platW, 0.65, opts);
      if (opts.spikesBelow && i > 0) {
        this.spikeAtX(x - gapUnits * 0.55, 0, 2, opts);
      }
      if (opts.coinIndex === i) {
        this.coinAtX(x + platW * 0.35, y + 0.9, opts);
      }
      x += platW + gapUnits;
    }
    return this;
  }

  /**
   * Ship / Hover-Glide gate: upper & lower pillars framing a generous flying gap [gapBottom, gapBottom + gapHeight].
   */
  public shipGate(
    beat: number,
    gapBottom: number,
    gapHeight = 3.8,
    width = 1.6,
    opts: EntityOpts & { withCoin?: boolean } = {}
  ): this {
    const x = this.bx(beat);
    if (gapBottom > 0.3) {
      this.blockAtX(x, 0, width, gapBottom, opts);
    }
    const topStart = gapBottom + gapHeight;
    const ceilingTop = CEILING_Y + 1.0;
    if (topStart < ceilingTop - 0.3) {
      this.blockAtX(x, topStart, width, ceilingTop - topStart, opts);
    }
    if (opts.withCoin) {
      this.coinAtX(x + width * 0.25, gapBottom + gapHeight * 0.5 - 0.4, opts);
    }
    return this;
  }

  public tunnelObstacle(
    beat: number,
    lanes: (-1 | 0 | 1)[],
    tunnelKind: 'wall' | 'low_bar' = 'wall'
  ): this {
    this.entities.push({
      id: this.nextId++,
      kind: 'tunnel_obstacle',
      x: this.bx(beat),
      y: 0,
      w: 1.0,
      h: tunnelKind === 'low_bar' ? 0.9 : 3.4,
      lanes,
      tunnelKind,
      layer: 'both',
      eraMask: 'any'
    });
    return this;
  }

  public slamCombo(jumpPadBeat: number, slamTargetBeat: number, barrierBeat: number): this {
    this.pad(jumpPadBeat, 0, 'highJump');
    this.entities.push({
      id: this.nextId++,
      kind: 'slam_target',
      x: this.bx(slamTargetBeat),
      y: 3.6,
      w: 1.4,
      h: 1.4,
      layer: 'fg',
      eraMask: 'any'
    });
    this.entities.push({
      id: this.nextId++,
      kind: 'crystal_barrier',
      x: this.bx(barrierBeat),
      y: 0,
      w: 1.2,
      h: 4.5,
      layer: 'fg',
      eraMask: 'any'
    });
    return this;
  }

  public laser(beat: number, y: number, w = 1.0, h = 2.6): this {
    this.entities.push({
      id: this.nextId++,
      kind: 'laser_beam',
      x: this.bx(beat),
      y,
      w,
      h,
      layer: 'fg',
      eraMask: 'any'
    });
    return this;
  }

  public bossPillar(beat: number, y: number, w = 1.3, h = 1.6): this {
    this.entities.push({
      id: this.nextId++,
      kind: 'boss_pillar',
      x: this.bx(beat),
      y,
      w,
      h,
      layer: 'fg',
      eraMask: 'any'
    });
    return this;
  }

  public hint(beat: number, text: string): this {
    this.entities.push({
      id: this.nextId++,
      kind: 'hint',
      x: this.bx(beat),
      y: 4.5,
      w: 12,
      h: 1,
      text,
      layer: 'both',
      eraMask: 'any'
    });
    return this;
  }

  public build(totalBeats: number, hasBoss = false): LevelData {
    this.portal(totalBeats, 'era_finish', 1.6);
    return {
      eraId: this.eraId,
      meta: ERA_CATALOG[this.eraId],
      lengthX: this.bx(totalBeats),
      totalBeats,
      entities: this.entities,
      hasBoss,
      totalCoins: this.totalCoins
    };
  }
}

export function resetLevelRuntimeState(level: LevelData): void {
  for (const e of level.entities) {
    e.triggered = false;
    e.shattered = false;
    e.shatterTime = undefined;
    e.collected = false;
  }
}
