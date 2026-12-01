import type {
  CheckpointState,
  EraId,
  GameEvent,
  LevelData,
  LevelEntity,
  PlayerState
} from './types';
import type { FrameInput } from './InputManager';

export const GRAVITY = 52.0;
export const JUMP_VELOCITY = 18.2;        // Max height = 3.185 units (generous & crisp!)
export const HIGH_JUMP_VELOCITY = 22.8;   // Max height = 5.0 units
export const ORB_JUMP_VELOCITY = 17.6;
export const SLAM_VELOCITY = -36.0;
export const SHIP_THRUST = 35.0;
export const SHIP_GRAVITY = 27.0;
export const SHIP_MAX_VY = 11.2;
export const CEILING_Y = 7.6;             // Clean consistent ceiling rail for inverted gravity & ship
export const FLOOR_Y = 0.0;
export const COYOTE_TIME = 0.095;
export const JUMP_BUFFER_TIME = 0.135;
export const TUNNEL_LANE_WIDTH = 2.4;

export function getEntityY(e: LevelEntity, musicTime: number): number {
  if (!e.bobAmp) return e.y;
  return e.y + Math.sin(musicTime * (e.bobFreq ?? 3.0) + (e.bobPhase ?? 0)) * e.bobAmp;
}

export function createInitialPlayerState(zenMode: boolean): PlayerState {
  return {
    x: 0,
    y: FLOOR_Y,
    vy: 0,
    z: 0,
    targetZ: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    grounded: true,
    gravityDir: 1,
    shipMode: false,
    speedBoost: 1.0,
    coinsCollected: 0,
    coyoteTimer: COYOTE_TIME,
    jumpBufferTimer: 0,
    depthLayer: 'fg',
    inTunnel3D: false,
    tunnelLane: 0,
    tunnelXOffset: 0,
    mirrorActive: false,
    mirrorY: 0,
    slamActive: false,
    slamShockwaveX: -999,
    slamShockwaveTimer: 0,
    chronoActive: false,
    chronoEnergy: 1.0,
    quantumPhase: 'modern',
    phaseCooldown: 0,
    shieldCharges: zenMode ? 3 : 0,
    invulnTimer: 0,
    alive: true,
    finished: false,
    deathTimer: 0,
    deathX: 0,
    deathY: 0,
    speedMultiplier: 1.0,
    timeScale: 1.0
  };
}

export class PhysicsEngine {
  public player: PlayerState;
  public musicTime = 0;
  public bossHp = 1.0;

  constructor(zenMode = false) {
    this.player = createInitialPlayerState(zenMode);
  }

  public reset(zenMode: boolean, checkpoint?: CheckpointState): void {
    this.player = createInitialPlayerState(zenMode);
    this.musicTime = 0;
    this.bossHp = 1.0;
    if (checkpoint) {
      this.player.x = checkpoint.x;
      this.player.y = checkpoint.y;
      this.player.vy = checkpoint.vy;
      this.player.gravityDir = checkpoint.gravityDir;
      this.player.shipMode = checkpoint.shipMode;
      this.player.speedBoost = checkpoint.speedBoost;
      this.player.depthLayer = checkpoint.depthLayer;
      this.player.targetZ = checkpoint.depthLayer === 'bg' ? -4.5 : 0;
      this.player.z = this.player.targetZ;
      this.player.inTunnel3D = checkpoint.inTunnel3D;
      this.player.tunnelLane = checkpoint.tunnelLane;
      this.player.tunnelXOffset = checkpoint.tunnelLane * TUNNEL_LANE_WIDTH;
      this.player.mirrorActive = checkpoint.mirrorActive;
      this.player.quantumPhase = checkpoint.quantumPhase;
      this.player.chronoEnergy = checkpoint.chronoEnergy;
      this.musicTime = checkpoint.musicTime;
    }
  }

  public captureCheckpoint(): CheckpointState {
    const p = this.player;
    return {
      x: p.x,
      y: p.y,
      vy: p.vy,
      gravityDir: p.gravityDir,
      shipMode: p.shipMode,
      speedBoost: p.speedBoost,
      depthLayer: p.depthLayer,
      inTunnel3D: p.inTunnel3D,
      tunnelLane: p.tunnelLane,
      mirrorActive: p.mirrorActive,
      quantumPhase: p.quantumPhase,
      musicTime: this.musicTime,
      chronoEnergy: p.chronoEnergy
    };
  }

  public step(
    dt: number,
    level: LevelData,
    input: FrameInput,
    events: GameEvent[]
  ): void {
    const p = this.player;
    const era = level.eraId;

    if (!p.alive) {
      p.deathTimer += dt;
      return;
    }
    if (p.finished) {
      return;
    }

    // 1. Update secondary era-specific abilities (Action key / Shift / Right-Click)
    this.updateEraAbilities(dt, era, input, events);

    // 2. Compute effective timeScale & horizontal speed
    const targetTimeScale = p.chronoActive ? 0.52 : 1.0;
    p.timeScale += (targetTimeScale - p.timeScale) * Math.min(1, dt * 14);
    const simDt = dt * p.timeScale;
    this.musicTime += simDt;

    const layerMult = p.depthLayer === 'bg' ? 0.90 : 1.0;
    const targetSpeedMult = layerMult * p.speedBoost;
    p.speedMultiplier += (targetSpeedMult - p.speedMultiplier) * Math.min(1, dt * 10);

    // Smooth depth Z & 3D tunnel lane offset
    p.targetZ = p.inTunnel3D ? p.tunnelLane * TUNNEL_LANE_WIDTH : p.depthLayer === 'bg' ? -4.5 : 0;
    p.z += (p.targetZ - p.z) * Math.min(1, dt * 16);
    p.tunnelXOffset += (p.tunnelLane * TUNNEL_LANE_WIDTH - p.tunnelXOffset) * Math.min(1, dt * 18);

    // Timers
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.phaseCooldown > 0) p.phaseCooldown = Math.max(0, p.phaseCooldown - dt);
    if (p.slamShockwaveTimer > 0) {
      p.slamShockwaveTimer = Math.max(0, p.slamShockwaveTimer - dt);
      p.slamShockwaveX += 40.0 * simDt;
      this.checkShockwaveShatter(level, events);
    }

    // Jump buffer & coyote
    if (input.jumpPressed) {
      p.jumpBufferTimer = JUMP_BUFFER_TIME;
    } else if (p.jumpBufferTimer > 0) {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    if (p.grounded) {
      p.coyoteTimer = COYOTE_TIME;
    } else if (p.coyoteTimer > 0) {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    const prevX = p.x;
    const prevY = p.y;
    const vx = level.meta.baseSpeed * p.speedMultiplier;
    p.x += vx * simDt;

    // 3. Vertical locomotion: SHIP / HOVER-GLIDE vs CUBE JUMP
    if (p.shipMode) {
      const accel = input.jumpHeld
        ? SHIP_THRUST * p.gravityDir
        : -SHIP_GRAVITY * p.gravityDir;
      p.vy += accel * simDt;
      p.vy = Math.max(-SHIP_MAX_VY, Math.min(SHIP_MAX_VY, p.vy));
      p.y += p.vy * simDt;

      // Smooth airplane pitch nose-tilt!
      const targetAngle = Math.atan2(p.vy, 16.0);
      p.rotation += (targetAngle - p.rotation) * Math.min(1, dt * 16);
    } else {
      // Check clickable mid-air Orbs before normal jump
      let consumedJumpOnOrb = false;
      if (input.jumpPressed || (p.jumpBufferTimer > 0 && !p.grounded)) {
        consumedJumpOnOrb = this.tryTriggerOrb(level, events);
      }

      // Execute jump (buffered or held auto-hop like Geometry Dash)
      if (!consumedJumpOnOrb && (p.jumpBufferTimer > 0 || (input.jumpHeld && p.grounded))) {
        if (p.grounded || p.coyoteTimer > 0) {
          p.vy = JUMP_VELOCITY * p.gravityDir;
          p.grounded = false;
          p.coyoteTimer = 0;
          p.jumpBufferTimer = 0;
          p.slamActive = false;
          if (era >= 2) {
            p.scaleX = 0.78;
            p.scaleY = 1.24;
          }
          events.push({ type: 'jump', x: p.x, y: p.y, z: p.z });
        }
      }

      if (!p.slamActive) {
        p.vy -= GRAVITY * p.gravityDir * simDt;
      }
      p.vy = Math.max(-38, Math.min(38, p.vy));
      p.y += p.vy * simDt;

      // Rotation
      if (era === 1) {
        p.rotation = 0;
      } else if (!p.grounded) {
        p.rotation -= 6.8 * p.gravityDir * simDt;
      } else {
        const nearestRight = Math.round(p.rotation / (Math.PI / 2)) * (Math.PI / 2);
        p.rotation += (nearestRight - p.rotation) * Math.min(1, dt * 22);
      }
    }

    // 4. Squash & stretch recovery
    p.scaleX += (1.0 - p.scaleX) * Math.min(1, dt * 14);
    p.scaleY += (1.0 - p.scaleY) * Math.min(1, dt * 14);

    // 5. Resolve floor, ceiling & level entities
    const wasGrounded = p.grounded;
    p.grounded = false;

    this.resolveFloorAndCeiling(era, events, wasGrounded);
    this.resolveEntities(level, prevX, prevY, events, wasGrounded);

    // Mirror twin tracks inverse Y across floor y = 0
    p.mirrorY = -p.y - 1.0;

    // Boss HP updates smoothly in Era 5
    if (level.hasBoss) {
      const bossStart = level.lengthX * 0.22;
      const bossEnd = level.lengthX * 0.93;
      const t = Math.max(0, Math.min(1, (p.x - bossStart) / (bossEnd - bossStart)));
      this.bossHp = Math.max(0, 1 - t);
    }

    if (p.x >= level.lengthX) {
      p.finished = true;
      events.push({ type: 'era_complete', x: p.x, y: p.y, z: p.z });
    }
  }

  private updateEraAbilities(
    dt: number,
    era: EraId,
    input: FrameInput,
    events: GameEvent[]
  ): void {
    const p = this.player;

    if (p.inTunnel3D) {
      if (input.laneLeftPressed && p.tunnelLane > -1) {
        p.tunnelLane = (p.tunnelLane - 1) as -1 | 0 | 1;
        events.push({ type: 'lane_switch', x: p.x, y: p.y, z: p.z, detail: 'left' });
      }
      if (input.laneRightPressed && p.tunnelLane < 1) {
        p.tunnelLane = (p.tunnelLane + 1) as -1 | 0 | 1;
        events.push({ type: 'lane_switch', x: p.x, y: p.y, z: p.z, detail: 'right' });
      }
    }

    // Era 4: Beat-Slam (press action while airborne in cube mode)
    if (era === 4 && !p.shipMode && input.actionPressed && !p.grounded && !p.slamActive) {
      p.slamActive = true;
      p.vy = SLAM_VELOCITY * p.gravityDir;
      p.scaleX = 0.65;
      p.scaleY = 1.45;
      events.push({ type: 'slam_start', x: p.x, y: p.y, z: p.z });
    }

    // Era 5: Chrono-Focus (hold action to slow time!)
    if (era === 5) {
      if (input.actionHeld && p.chronoEnergy > 0.05) {
        p.chronoActive = true;
        p.chronoEnergy = Math.max(0, p.chronoEnergy - dt * 0.36);
      } else {
        p.chronoActive = false;
        p.chronoEnergy = Math.min(1.0, p.chronoEnergy + dt * 0.34);
      }
    } else {
      p.chronoActive = false;
      p.chronoEnergy = 1.0;
    }

    // Era 6: Quantum Era-Splicing
    if (era === 6 && input.actionPressed && p.phaseCooldown <= 0) {
      p.quantumPhase = p.quantumPhase === 'modern' ? 'retro' : 'modern';
      p.phaseCooldown = 0.13;
      events.push({
        type: 'phase_shift',
        x: p.x,
        y: p.y,
        z: p.z,
        detail: p.quantumPhase
      });
    }
  }

  private resolveFloorAndCeiling(era: EraId, events: GameEvent[], wasGrounded: boolean): void {
    const p = this.player;

    if (p.shipMode) {
      if (p.y <= FLOOR_Y) {
        p.y = FLOOR_Y;
        p.vy = Math.max(0, p.vy);
        p.grounded = true;
      } else if (p.y >= CEILING_Y) {
        p.y = CEILING_Y;
        p.vy = Math.min(0, p.vy);
      }
      return;
    }

    if (p.gravityDir === 1) {
      if (p.y <= FLOOR_Y) {
        p.y = FLOOR_Y;
        p.vy = 0;
        p.grounded = true;
        if (!wasGrounded) this.onLand(era, events);
      }
      if (p.y > CEILING_Y + 2.5) {
        p.y = CEILING_Y + 2.5;
        p.vy = 0;
      }
    } else {
      if (p.y >= CEILING_Y) {
        p.y = CEILING_Y;
        p.vy = 0;
        p.grounded = true;
        if (!wasGrounded) this.onLand(era, events);
      }
      if (p.y < FLOOR_Y) {
        p.y = FLOOR_Y;
        p.vy = 0;
      }
    }
  }

  private onLand(era: EraId, events: GameEvent[]): void {
    const p = this.player;
    if (era >= 2) {
      p.scaleX = 1.22;
      p.scaleY = 0.8;
    }
    if (p.slamActive) {
      p.slamActive = false;
      p.slamShockwaveX = p.x;
      p.slamShockwaveTimer = 0.62;
      p.scaleX = 1.48;
      p.scaleY = 0.56;
      events.push({ type: 'slam_impact', x: p.x, y: p.y, z: p.z });
    } else {
      events.push({ type: 'land', x: p.x, y: p.y, z: p.z });
    }
  }

  private isEntityActiveForPlayer(e: LevelEntity): boolean {
    const p = this.player;
    if (e.shattered || e.collected) return false;
    // Coins are always collectible in their depth layer (or if marked 'both'), never blocked by eraMask
    if (e.kind === 'coin') {
      if (e.layer && e.layer !== 'both' && e.layer !== p.depthLayer) return false;
      return true;
    }
    if (e.layer && e.layer !== 'both' && e.layer !== p.depthLayer) return false;
    if (e.eraMask && e.eraMask !== 'any' && e.eraMask !== p.quantumPhase) return false;
    return true;
  }

  private tryTriggerOrb(level: LevelData, events: GameEvent[]): boolean {
    const p = this.player;
    const px = p.x + 0.5;
    const py = p.y + 0.5;

    for (const e of level.entities) {
      if (e.kind !== 'orb' || e.triggered) continue;
      if (!this.isEntityActiveForPlayer(e)) continue;
      const dx = px - (e.x + e.w * 0.5);
      const dy = py - (e.y + e.h * 0.5);
      if (dx * dx + dy * dy <= 1.55 * 1.55) {
        e.triggered = true;
        p.jumpBufferTimer = 0;
        p.slamActive = false;
        if (e.orbKind === 'gravity') {
          p.gravityDir = p.gravityDir === 1 ? -1 : 1;
          p.vy = 11.5 * p.gravityDir;
        } else if (e.orbKind === 'dash') {
          p.vy = 20.4 * p.gravityDir;
        } else {
          p.vy = ORB_JUMP_VELOCITY * p.gravityDir;
        }
        p.scaleX = 0.72;
        p.scaleY = 1.32;
        events.push({ type: 'orb', x: e.x, y: e.y, z: p.z, detail: e.orbKind });
        return true;
      }
    }
    return false;
  }

  private checkShockwaveShatter(level: LevelData, events: GameEvent[]): void {
    const p = this.player;
    for (const e of level.entities) {
      if (e.kind !== 'crystal_barrier' || e.shattered) continue;
      if (e.x >= p.x - 1.0 && e.x <= p.slamShockwaveX + 3.0) {
        e.shattered = true;
        e.shatterTime = this.musicTime;
        events.push({ type: 'crystal_shatter', x: e.x, y: e.y + e.h * 0.5, z: p.z });
      }
    }
  }

  private resolveEntities(
    level: LevelData,
    prevX: number,
    prevY: number,
    events: GameEvent[],
    wasGrounded: boolean
  ): void {
    const p = this.player;

    const pLeft = p.x + 0.08;
    const pRight = p.x + 0.92;
    const pBottom = p.y;
    const pTop = p.y + 1.0;

    // Forgiving inner hurtbox for lethal hazards
    const hLeft = p.x + 0.24;
    const hRight = p.x + 0.76;
    const hBottom = p.y + 0.18;
    const hTop = p.y + 0.82;

    for (const e of level.entities) {
      if (e.x + e.w < p.x - 2.2 || e.x > p.x + 3.2) continue;
      if (!this.isEntityActiveForPlayer(e)) continue;

      const ey = getEntityY(e, this.musicTime);

      if (e.kind === 'coin') {
        // Ultra-reliable swept AABB magnet pickup so visually touching ANY coin always collects it!
        const coinCx = e.x + e.w * 0.5;
        const coinCy = ey + e.h * 0.5;
        const minPx = Math.min(prevX, p.x) + 0.5;
        const maxPx = Math.max(prevX, p.x) + 0.5;
        const minPy = Math.min(prevY, p.y) + 0.5;
        const maxPy = Math.max(prevY, p.y) + 0.5;
        const nearX = Math.max(minPx, Math.min(coinCx, maxPx));
        const nearY = Math.max(minPy, Math.min(coinCy, maxPy));
        const dx = Math.abs(nearX - coinCx);
        const dy = Math.abs(nearY - coinCy);
        if (dx <= 1.5 && dy <= 1.65) {
          e.collected = true;
          p.coinsCollected += 1;
          events.push({ type: 'coin', x: coinCx, y: coinCy, z: p.z });
        }
        continue;
      }

      if (e.kind === 'block') {
        const bLeft = e.x;
        const bRight = e.x + e.w;
        const bBottom = ey;
        const bTop = ey + e.h;

        if (pRight > bLeft && pLeft < bRight && pTop > bBottom && pBottom < bTop) {
          const prevBottom = prevY;
          const prevTop = prevY + 1.0;

          if (p.shipMode) {
            // In ship mode, gently ride along top/bottom of blocks; crash only on direct front-wall hit!
            if (prevBottom >= bTop - 0.42) {
              p.y = bTop;
              p.vy = Math.max(0, p.vy);
            } else if (prevTop <= bBottom + 0.42) {
              p.y = bBottom - 1.0;
              p.vy = Math.min(0, p.vy);
            } else {
              this.handleLethalHit(events);
              return;
            }
            continue;
          }

          if (p.gravityDir === 1 && prevBottom >= bTop - 0.52 && p.vy <= 3.5) {
            // Generous forgiving ledge step-up so near-clearing & bobbing platforms land smoothly!
            p.y = bTop;
            p.vy = 0;
            p.grounded = true;
            if (!wasGrounded) this.onLand(level.eraId, events);
          } else if (p.gravityDir === -1 && prevTop <= bBottom + 0.52 && p.vy >= -3.5) {
            p.y = bBottom - 1.0;
            p.vy = 0;
            p.grounded = true;
            if (!wasGrounded) this.onLand(level.eraId, events);
          } else if (p.gravityDir === 1 && prevTop <= bBottom + 0.36) {
            p.y = bBottom - 1.0;
            p.vy = Math.min(0, p.vy);
          } else if (p.gravityDir === -1 && prevBottom >= bTop - 0.36) {
            p.y = bTop;
            p.vy = Math.max(0, p.vy);
          } else if (prevX + 0.92 <= bLeft + 0.42) {
            this.handleLethalHit(events);
            return;
          } else {
            this.handleLethalHit(events);
            return;
          }
        }
      } else if (e.kind === 'spike') {
        const checkMirror = e.mirror === 'bottom' && p.mirrorActive;
        if (e.mirror === 'bottom' && !p.mirrorActive) continue;

        const targetBottom = checkMirror ? -p.y - 1.0 + 0.18 : hBottom;
        const targetTop = checkMirror ? -p.y - 0.18 : hTop;

        const sLeft = e.x + e.w * 0.25;
        const sRight = e.x + e.w * 0.75;
        const sBottom = ey + (e.dir === 'down' ? e.h * 0.28 : 0.04);
        const sTop = ey + (e.dir === 'down' ? e.h - 0.04 : e.h * 0.72);

        if (hRight > sLeft && hLeft < sRight && targetTop > sBottom && targetBottom < sTop) {
          this.handleLethalHit(events);
          return;
        }
      } else if (e.kind === 'pad' && !e.triggered) {
        if (pRight > e.x && pLeft < e.x + e.w && pTop > ey && pBottom < ey + e.h + 0.35) {
          e.triggered = true;
          p.grounded = false;
          p.slamActive = false;
          if (e.padKind === 'gravity') {
            p.gravityDir = p.gravityDir === 1 ? -1 : 1;
            p.vy = 13.5 * p.gravityDir;
          } else if (e.padKind === 'highJump') {
            p.vy = HIGH_JUMP_VELOCITY * p.gravityDir;
          } else {
            p.vy = (JUMP_VELOCITY * 1.15) * p.gravityDir;
          }
          events.push({ type: 'pad', x: e.x, y: e.y, z: p.z, detail: e.padKind });
        }
      } else if (e.kind === 'portal' && !e.triggered) {
        if (pRight > e.x && pLeft < e.x + e.w) {
          e.triggered = true;
          this.applyPortal(e, events);
        }
      } else if (e.kind === 'tunnel_obstacle' && p.inTunnel3D) {
        if (hRight > e.x && hLeft < e.x + e.w) {
          const occupiesLane = e.lanes?.includes(p.tunnelLane);
          if (occupiesLane) {
            if (e.tunnelKind === 'low_bar') {
              if (hBottom < 1.0) {
                this.handleLethalHit(events);
                return;
              }
            } else {
              if (hBottom < e.y + e.h) {
                this.handleLethalHit(events);
                return;
              }
            }
          }
        }
      } else if (e.kind === 'crystal_barrier' && !e.shattered) {
        if (hRight > e.x && hLeft < e.x + e.w && hTop > e.y && hBottom < e.y + e.h) {
          if (p.slamActive || p.slamShockwaveTimer > 0) {
            e.shattered = true;
            events.push({ type: 'crystal_shatter', x: e.x, y: e.y + e.h * 0.5, z: p.z });
          } else {
            this.handleLethalHit(events);
            return;
          }
        }
      } else if (e.kind === 'laser_beam' || e.kind === 'boss_pillar') {
        const lLeft = e.x + 0.14;
        const lRight = e.x + e.w - 0.14;
        const lBottom = e.y + 0.12;
        const lTop = e.y + e.h - 0.12;
        if (hRight > lLeft && hLeft < lRight && hTop > lBottom && hBottom < lTop) {
          this.handleLethalHit(events);
          return;
        }
      }
    }
  }

  private applyPortal(e: LevelEntity, events: GameEvent[]): void {
    const p = this.player;
    switch (e.portalKind) {
      case 'gravity_invert':
        p.gravityDir = -1;
        p.vy = Math.max(p.vy, 5);
        break;
      case 'gravity_normal':
        p.gravityDir = 1;
        p.vy = Math.min(p.vy, -5);
        break;
      case 'ship_on':
        p.shipMode = true;
        p.gravityDir = 1;
        p.slamActive = false;
        p.vy = Math.max(2.0, p.vy * 0.35);
        break;
      case 'ship_off':
        p.shipMode = false;
        p.rotation = 0;
        break;
      case 'speed_slow':
        p.speedBoost = 0.8;
        break;
      case 'speed_normal':
        p.speedBoost = 1.0;
        break;
      case 'speed_fast':
        p.speedBoost = 1.24;
        break;
      case 'depth_bg':
        p.depthLayer = 'bg';
        break;
      case 'depth_fg':
        p.depthLayer = 'fg';
        break;
      case 'camera_3d':
        p.inTunnel3D = true;
        p.shipMode = false;
        p.tunnelLane = 0;
        p.gravityDir = 1;
        break;
      case 'camera_side':
        p.inTunnel3D = false;
        p.tunnelLane = 0;
        break;
      case 'mirror_sync':
        p.mirrorActive = true;
        break;
      case 'mirror_end':
        p.mirrorActive = false;
        break;
      case 'rift_auto':
        p.quantumPhase = p.quantumPhase === 'modern' ? 'retro' : 'modern';
        events.push({ type: 'phase_shift', x: p.x, y: p.y, z: p.z, detail: p.quantumPhase });
        break;
      case 'era_finish':
        p.finished = true;
        events.push({ type: 'era_complete', x: p.x, y: p.y, z: p.z });
        return;
    }
    events.push({ type: 'portal', x: e.x, y: p.y, z: p.z, detail: e.portalKind });
  }

  private handleLethalHit(events: GameEvent[]): void {
    const p = this.player;
    if (p.invulnTimer > 0) return;

    if (p.shieldCharges > 0) {
      p.shieldCharges -= 1;
      p.invulnTimer = 1.25;
      p.vy = p.shipMode ? 0 : 12.0 * p.gravityDir;
      events.push({ type: 'shield_break', x: p.x, y: p.y, z: p.z });
      return;
    }

    p.alive = false;
    p.deathTimer = 0;
    p.deathX = p.x;
    p.deathY = p.y;
    events.push({ type: 'death', x: p.x, y: p.y, z: p.z });
  }
}
