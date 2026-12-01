import './style.css';
import {
  ERA_CATALOG,
  type CheckpointState,
  type EraId,
  type GameEvent,
  type LevelData,
  type PlayMode,
  type RuntimeSnapshot
} from './core/types';
import { getActiveTransmission } from './core/story';
import { BeatClock } from './core/BeatClock';
import { InputManager } from './core/InputManager';
import { PhysicsEngine } from './core/PhysicsEngine';
import { GhostRecorder } from './core/GhostRecorder';
import { SynthEngine } from './audio/SynthEngine';
import { SceneManager } from './render/SceneManager';
import { createLevel } from './levels';
import { resetLevelRuntimeState } from './levels/LevelBuilder';
import { HudManager } from './ui/HudManager';

const FIXED_DT = 1 / 120;
const DEATH_RESPAWN_DELAY = 0.42;
const INTERLUDE_GUARD_SECONDS = 0.28;

type UiState = 'title' | 'interlude' | 'playing' | 'victory';

class MindashApp {
  private canvas: HTMLCanvasElement;
  private input: InputManager;
  private physics: PhysicsEngine;
  private clock: BeatClock;
  private ghost: GhostRecorder;
  private synth: SynthEngine;
  private scene: SceneManager;
  private hud: HudManager;

  private currentEra: EraId = 1;
  private visualEraOverride: EraId | null = null;
  private playMode: PlayMode = 'evolution';
  private practiceMode = false;
  private zenMode = false;

  private uiState: UiState = 'title';
  private advancedOpen = false;
  private interludeTimer = 0;

  private level: LevelData;
  private checkpoints: CheckpointState[] = [];
  private autoCheckpointTimer = 0;

  private attempt = 1;
  private totalRunAttempts = 1;
  private bestProgress: Record<EraId, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

  private lastFrameTime = performance.now();
  private accumulator = 0;
  private elapsedRealTime = 0;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const hudRoot = document.getElementById('hud-root') as HTMLElement;

    this.input = new InputManager(this.canvas);
    this.physics = new PhysicsEngine(false);
    this.clock = new BeatClock(ERA_CATALOG[1].bpm);
    this.ghost = new GhostRecorder();
    this.synth = new SynthEngine();
    this.scene = new SceneManager(this.canvas);
    this.level = createLevel(1);

    this.hud = new HudManager(hudRoot, {
      onBeginWalk: () => this.beginStoryWalk(),
      onSelectEra: (era) => this.startSingleChapter(era),
      onToggleZen: () => {
        this.zenMode = !this.zenMode;
        if (this.uiState === 'playing') this.restartAttempt(false);
      },
      onTogglePractice: () => this.togglePractice(),
      onToggleMute: () => this.synth.setMuted(!this.synth.isMuted()),
      onSetVisualOverride: (era) => {
        this.visualEraOverride = era;
        this.scene.buildLevel(this.level, this.getEffectiveVisualEra());
        this.scene.triggerMorphFlash(0.45);
      },
      onOpenAdvanced: () => this.openAdvanced(),
      onCloseAdvanced: () => this.closeAdvanced(),
      onReturnTitle: () => this.returnToTitle(),
      onRestart: () => {
        this.checkpoints = [];
        this.scene.clearCheckpoints();
        this.restartAttempt(true);
      },
      onSkipInterlude: () => this.finishInterlude()
    });

    // Build atmospheric 1978 preview behind title screen
    this.scene.buildLevel(this.level, 1);
    this.hud.setTitleVisible(true);
    this.hud.setAdvancedVisible(false, false);

    window.addEventListener('resize', () => this.scene.resize());
    this.exposeDebugApi();
    this.applyUrlPreviewIfPresent();
    requestAnimationFrame(this.loop);
  }

  private getEffectiveVisualEra(): EraId {
    return this.visualEraOverride ?? this.currentEra;
  }

  private beginStoryWalk(): void {
    this.synth.unlock();
    this.playMode = 'evolution';
    this.visualEraOverride = null;
    this.advancedOpen = false;
    this.totalRunAttempts = 1;
    this.attempt = 1;
    this.checkpoints = [];
    this.scene.clearCheckpoints();

    this.hud.setTitleVisible(false);
    this.hud.setAdvancedVisible(false, false);
    this.hud.hideVictory();
    this.enterChapterWithInterlude(1);
  }

  private startSingleChapter(era: EraId, skipInterlude = false): void {
    this.synth.unlock();
    this.playMode = 'single';
    this.advancedOpen = false;
    this.attempt = 1;
    this.checkpoints = [];
    this.scene.clearCheckpoints();

    this.hud.setTitleVisible(false);
    this.hud.setAdvancedVisible(false, false);
    this.hud.hideVictory();
    if (skipInterlude) {
      this.loadEra(era);
      this.uiState = 'playing';
      this.hud.setHudVisible(true);
    } else {
      this.enterChapterWithInterlude(era);
    }
  }

  private enterChapterWithInterlude(era: EraId): void {
    this.loadEra(era);
    this.uiState = 'interlude';
    this.interludeTimer = 0;
    this.hud.setHudVisible(false);
    this.hud.showInterlude(era);
  }

  private finishInterlude(): void {
    if (this.uiState !== 'interlude') return;
    if (this.interludeTimer < INTERLUDE_GUARD_SECONDS) return;
    this.hud.hideInterlude();
    this.uiState = 'playing';
    this.hud.setHudVisible(true);
    this.scene.triggerMorphFlash(0.55);
    this.input.clearQueues();
  }

  private loadEra(era: EraId): void {
    this.currentEra = era;
    this.level = createLevel(era);
    this.clock.setBpm(this.level.meta.bpm);
    this.clock.reset();
    this.autoCheckpointTimer = 0;

    this.physics.reset(this.zenMode);
    this.ghost.startRun();
    this.scene.buildLevel(this.level, this.getEffectiveVisualEra());
    this.scene.triggerMorphFlash(0.85);
    this.input.clearQueues();
  }

  private openAdvanced(): void {
    this.advancedOpen = true;
    const canResume = this.uiState === 'playing' || this.uiState === 'interlude';
    this.hud.setAdvancedVisible(true, canResume);
  }

  private closeAdvanced(): void {
    this.advancedOpen = false;
    this.hud.setAdvancedVisible(false, false);
    if (this.uiState === 'playing') {
      this.synth.unlock();
      this.input.clearQueues();
    }
  }

  private returnToTitle(): void {
    this.advancedOpen = false;
    this.uiState = 'title';
    this.hud.hideInterlude();
    this.hud.hideVictory();
    this.hud.setAdvancedVisible(false, false);
    this.hud.setTitleVisible(true);
    this.currentEra = 1;
    this.visualEraOverride = null;
    this.level = createLevel(1);
    this.scene.buildLevel(this.level, 1);
  }

  private togglePractice(): void {
    this.practiceMode = !this.practiceMode;
    if (!this.practiceMode) {
      this.checkpoints = [];
      this.scene.clearCheckpoints();
    } else if (this.uiState === 'playing' && this.physics.player.alive) {
      this.dropCheckpoint();
    }
  }

  private dropCheckpoint(): void {
    const cp = this.physics.captureCheckpoint();
    this.checkpoints.push(cp);
    this.scene.addCheckpointMarker(cp.x, cp.y, cp.depthLayer === 'bg' ? -4.5 : 0);
  }

  private removeCheckpoint(): void {
    if (this.checkpoints.length > 0) {
      this.checkpoints.pop();
      this.scene.popCheckpointMarker();
    }
  }

  private restartAttempt(countAttempt: boolean): void {
    if (countAttempt) {
      this.attempt++;
      this.totalRunAttempts++;
    }
    this.ghost.commitIfBest(this.currentEra);
    resetLevelRuntimeState(this.level);

    const cp =
      this.practiceMode && this.checkpoints.length > 0
        ? this.checkpoints[this.checkpoints.length - 1]
        : undefined;

    this.physics.reset(this.zenMode, cp);
    this.clock.reset();
    if (cp) {
      this.clock.update(cp.musicTime);
      for (const e of this.level.entities) {
        if (e.x < cp.x - 0.5) {
          if (e.kind === 'portal' || e.kind === 'orb' || e.kind === 'pad') e.triggered = true;
          if (e.kind === 'crystal_barrier') e.shattered = true;
        }
      }
    } else {
      this.ghost.startRun();
    }
    this.autoCheckpointTimer = 0;
  }

  private findActiveHint(playerX: number): string | null {
    for (const e of this.level.entities) {
      if (e.kind === 'hint' && e.text) {
        if (playerX >= e.x - 2 && playerX <= e.x + 24) {
          return e.text;
        }
      }
    }
    return null;
  }

  private loop = (now: number): void => {
    const rawDt = Math.min(0.05, Math.max(0.0001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;
    this.elapsedRealTime += rawDt;

    const frameInput = this.input.consumeFrameInput();

    // ESC toggles Advanced Studio cleanly from anywhere
    if (frameInput.pausePressed) {
      if (this.advancedOpen) {
        this.closeAdvanced();
      } else {
        this.openAdvanced();
      }
    }

    if (!this.advancedOpen) {
      if (this.uiState === 'title') {
        // Gentle 1978 background cruise on title screen
        this.physics.player.x = (this.elapsedRealTime * 4.0) % Math.max(20, this.level.lengthX * 0.45);
        this.physics.player.y = 0;
        if (frameInput.jumpPressed) {
          this.beginStoryWalk();
        }
      } else if (this.uiState === 'interlude') {
        // Wait indefinitely for explicit human input (Space / Click) after a short 0.28s anti-accident guard
        this.interludeTimer += rawDt;
        if (frameInput.jumpPressed && this.interludeTimer >= INTERLUDE_GUARD_SECONDS) {
          this.finishInterlude();
        }
      } else if (this.uiState === 'playing') {
        if (frameInput.togglePracticePressed) this.togglePractice();
        if (frameInput.restartPressed) {
          this.checkpoints = [];
          this.scene.clearCheckpoints();
          this.restartAttempt(true);
        }
        if (this.practiceMode && frameInput.dropCheckpointPressed && this.physics.player.alive) {
          this.dropCheckpoint();
        }
        if (this.practiceMode && frameInput.removeCheckpointPressed) {
          this.removeCheckpoint();
        }
        this.stepSimulation(rawDt, frameInput);
      }
    }

    const spectrum = this.synth.getSpectrum();
    const progress = Math.max(0, Math.min(1, this.physics.player.x / Math.max(1, this.level.lengthX)));
    if (this.uiState === 'playing' && progress > this.bestProgress[this.currentEra]) {
      this.bestProgress[this.currentEra] = progress;
    }

    const ghostSample =
      this.uiState !== 'playing'
        ? null
        : this.ghost.sampleBestAtX(this.currentEra, this.physics.player.x);

    this.scene.render(
      rawDt,
      this.elapsedRealTime,
      this.physics.musicTime,
      this.physics.player,
      this.level,
      this.getEffectiveVisualEra(),
      spectrum,
      this.clock.beatPhase,
      progress,
      this.physics.bossHp,
      ghostSample
    );

    const activeStory =
      this.uiState === 'playing' && !this.advancedOpen
        ? getActiveTransmission(this.currentEra, this.clock.currentBeat)
        : null;

    const snapshot: RuntimeSnapshot = {
      eraId: this.currentEra,
      visualEraOverride: this.visualEraOverride,
      playMode: this.playMode,
      practiceMode: this.practiceMode,
      zenMode: this.zenMode,
      progress,
      attempt: this.attempt,
      bestProgress: this.bestProgress,
      musicTime: this.physics.musicTime,
      beat: this.clock.currentBeat,
      beatPhase: this.clock.beatPhase,
      timeScale: this.physics.player.timeScale,
      chronoEnergy: this.physics.player.chronoEnergy,
      chronoActive: this.physics.player.chronoActive,
      quantumPhase: this.physics.player.quantumPhase,
      inTunnel3D: this.physics.player.inTunnel3D,
      shipMode: this.physics.player.shipMode,
      gravityDir: this.physics.player.gravityDir,
      speedBoost: this.physics.player.speedBoost,
      coinsCollected: this.physics.player.coinsCollected,
      totalCoins: this.level.totalCoins,
      depthLayer: this.physics.player.depthLayer,
      mirrorActive: this.physics.player.mirrorActive,
      bossHp: this.physics.bossHp,
      riftSplitX: this.scene.riftSplitX,
      morphProgress: 0,
      checkpointCount: this.checkpoints.length,
      activeHint: this.uiState === 'playing' && !this.advancedOpen ? this.findActiveHint(this.physics.player.x) : null,
      activeStory
    };
    this.hud.update(snapshot, this.synth.isMuted(), this.physics.player.shieldCharges);

    requestAnimationFrame(this.loop);
  };

  private stepSimulation(
    rawDt: number,
    frameInput: ReturnType<InputManager['consumeFrameInput']>
  ): void {
    this.accumulator += rawDt;
    const events: GameEvent[] = [];

    let firstSubstep = true;
    while (this.accumulator >= FIXED_DT) {
      const subInput = firstSubstep
        ? frameInput
        : {
            ...frameInput,
            jumpPressed: false,
            actionPressed: false,
            laneLeftPressed: false,
            laneRightPressed: false
          };
      firstSubstep = false;

      this.physics.step(FIXED_DT, this.level, subInput, events);
      this.accumulator -= FIXED_DT;
    }

    const p = this.physics.player;

    if (this.practiceMode && p.alive && p.grounded && !p.finished) {
      this.autoCheckpointTimer += rawDt;
      if (this.autoCheckpointTimer >= 6.5) {
        this.autoCheckpointTimer = 0;
        this.dropCheckpoint();
      }
    }

    if (p.alive && !this.practiceMode) {
      this.ghost.record(p.x, p.y, p.z, p.rotation);
    }

    if (p.alive && !p.finished) {
      this.synth.setTimeScale(p.timeScale);
      const steps = this.clock.update(this.physics.musicTime);
      for (const s of steps) {
        this.synth.triggerStep(s, this.getEffectiveVisualEra(), p.quantumPhase);
      }
    }

    for (const ev of events) {
      this.synth.playSfx(ev, this.getEffectiveVisualEra(), p.quantumPhase);
      if (ev.type === 'era_complete') {
        this.bestProgress[this.currentEra] = 1.0;
        this.ghost.commitIfBest(this.currentEra);
        if (this.playMode === 'evolution' && this.currentEra < 6) {
          this.checkpoints = [];
          this.scene.clearCheckpoints();
          this.attempt = 1;
          this.enterChapterWithInterlude((this.currentEra + 1) as EraId);
        } else if (this.currentEra === 6) {
          this.uiState = 'victory';
          this.hud.setHudVisible(false);
          this.hud.showVictory(this.totalRunAttempts);
        } else {
          // Single-chapter clear -> open Advanced Studio to choose next chapter or remix
          this.openAdvanced();
        }
      }
    }
    this.scene.processEvents(events, this.getEffectiveVisualEra());

    if (!p.alive && p.deathTimer >= DEATH_RESPAWN_DELAY) {
      this.restartAttempt(true);
    }
  }

  private applyUrlPreviewIfPresent(): void {
    const params = new URLSearchParams(window.location.search);
    if (params.get('advanced') === '1') {
      this.openAdvanced();
      return;
    }
    const interludeParam = Number(params.get('interlude'));
    if (interludeParam >= 1 && interludeParam <= 6) {
      this.hud.setTitleVisible(false);
      this.enterChapterWithInterlude(interludeParam as EraId);
      return;
    }
    const eraParam = Number(params.get('era'));
    if (eraParam >= 1 && eraParam <= 6) {
      const era = eraParam as EraId;
      const p = Math.max(0, Math.min(0.95, Number(params.get('p') ?? '0.08')));
      this.startSingleChapter(era, true);
      this.physics.player.x = this.level.lengthX * p;
      // Approximate musicTime so story transmission triggers cleanly for preview!
      const approxBeat = this.level.totalBeats * p;
      this.physics.musicTime = approxBeat * (60 / this.level.meta.bpm);
      this.clock.update(this.physics.musicTime);
      for (const e of this.level.entities) {
        if (e.kind === 'portal' && e.x <= this.physics.player.x) {
          e.triggered = true;
          if (e.portalKind === 'ship_on') {
            this.physics.player.shipMode = true;
            this.physics.player.y = 3.5;
          } else if (e.portalKind === 'ship_off') {
            this.physics.player.shipMode = false;
          } else if (e.portalKind === 'gravity_invert') {
            this.physics.player.gravityDir = -1;
            this.physics.player.y = 7.6;
          } else if (e.portalKind === 'gravity_normal') {
            this.physics.player.gravityDir = 1;
            this.physics.player.y = 0;
          } else if (e.portalKind === 'depth_bg') {
            this.physics.player.depthLayer = 'bg';
            this.physics.player.z = -4.5;
            this.physics.player.targetZ = -4.5;
          } else if (e.portalKind === 'depth_fg') {
            this.physics.player.depthLayer = 'fg';
            this.physics.player.z = 0;
            this.physics.player.targetZ = 0;
          } else if (e.portalKind === 'camera_3d') {
            this.physics.player.inTunnel3D = true;
          } else if (e.portalKind === 'camera_side') {
            this.physics.player.inTunnel3D = false;
          } else if (e.portalKind === 'mirror_sync') {
            this.physics.player.mirrorActive = true;
          } else if (e.portalKind === 'mirror_end') {
            this.physics.player.mirrorActive = false;
          }
        }
      }
      if (era === 5 && p >= 0.45) this.physics.player.chronoActive = true;
      if (era === 6 && params.get('phase') === 'retro') this.physics.player.quantumPhase = 'retro';
    }
  }

  private exposeDebugApi(): void {
    (window as unknown as Record<string, unknown>).__MINDASH__ = {
      beginWalk: () => this.beginStoryWalk(),
      openAdvanced: () => this.openAdvanced(),
      closeAdvanced: () => this.closeAdvanced(),
      jumpToEra: (era: EraId) => this.startSingleChapter(era),
      showInterlude: (era: EraId) => this.enterChapterWithInterlude(era),
      getState: () => ({
        uiState: this.uiState,
        advancedOpen: this.advancedOpen,
        era: this.currentEra,
        visualEra: this.getEffectiveVisualEra(),
        beat: this.clock.currentBeat
      })
    };
  }
}

new MindashApp();
