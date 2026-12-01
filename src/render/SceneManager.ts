import * as THREE from 'three';
import type { EraId, GameEvent, GhostSample, LevelData, LevelEntity, PlayerState } from '../core/types';
import { getEntityY, TUNNEL_LANE_WIDTH } from '../core/PhysicsEngine';
import type { SpectrumData } from '../audio/SynthEngine';
import { AURORA_SKY_FRAGMENT, AURORA_SKY_VERTEX } from './shaders/auroraSky.glsl';
import { PostPipeline } from './PostPipeline';
import { EnvironmentFactory } from './EnvironmentFactory';
import { getEraTextures } from './EraTextures';
import { ParticleSystem } from './ParticleSystem';
import { ArchitectBoss } from './ArchitectBoss';

interface EntityVisual {
  entity: LevelEntity;
  mesh: THREE.Object3D;
  mirrorMesh?: THREE.Object3D;
  baseY: number;
}

export class SceneManager {
  public renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private post: PostPipeline;
  private env: EnvironmentFactory;
  private particles: ParticleSystem;
  private boss: ArchitectBoss;

  // Sky backdrop quad attached to camera view
  private skyMesh: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;

  // Player visuals
  private playerGroup: THREE.Group;
  private playerBox: THREE.Mesh;
  private playerInner: THREE.Mesh;
  private playerWire: THREE.LineSegments;
  private shipHull: THREE.Group;
  private playerLight: THREE.PointLight;
  private shieldBubble: THREE.Mesh;

  // Mirror Twin (Era 4)
  private mirrorGroup: THREE.Group;
  private mirrorBox: THREE.Mesh;

  // Chrono-Ghost (best previous run)
  private ghostMesh: THREE.Mesh;

  // Level geometry container
  private levelGroup: THREE.Group;
  private entityVisuals: EntityVisual[] = [];
  private checkpointFlags: THREE.Mesh[] = [];

  // Lighting
  private ambientLight: THREE.AmbientLight;
  private dirLight: THREE.DirectionalLight;

  // Camera smoothing state
  private camPos = new THREE.Vector3(4, 3.8, 16);
  private camLook = new THREE.Vector3(4, 3.0, 0);
  private shakeIntensity = 0;
  private morphFlash = 0;
  private trailTimer = 0;

  // Era 6 Quantum Rift visual split
  public riftSplitX = 0.14;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.autoClear = false;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight),
      0.1,
      240
    );

    this.post = new PostPipeline(
      this.renderer,
      window.innerWidth * Math.min(window.devicePixelRatio || 1, 2),
      window.innerHeight * Math.min(window.devicePixelRatio || 1, 2)
    );

    // Sky Backdrop
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: AURORA_SKY_VERTEX,
      fragmentShader: AURORA_SKY_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uEra: { value: 1 },
        uBass: { value: 0 },
        uBeatPhase: { value: 0 },
        uProgress: { value: 0 },
        uChrono: { value: 0 },
        uQuantumRetro: { value: 0 }
      },
      depthWrite: false
    });
    this.skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(180, 105), this.skyMat);
    this.skyMesh.position.set(0, 6, -42);
    this.scene.add(this.skyMesh);

    // Lights
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(this.ambientLight);
    this.dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
    this.dirLight.position.set(12, 24, 18);
    this.scene.add(this.dirLight);

    // Environment, Particles, Boss
    this.env = new EnvironmentFactory();
    this.scene.add(this.env.group);

    this.particles = new ParticleSystem();
    this.scene.add(this.particles.mesh);

    this.boss = new ArchitectBoss();
    this.scene.add(this.boss.group);

    this.levelGroup = new THREE.Group();
    this.scene.add(this.levelGroup);

    // Player Cube Assembly
    this.playerGroup = new THREE.Group();
    const pGeom = new THREE.BoxGeometry(0.98, 0.98, 0.98);
    const pMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x33ff77,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.6
    });
    this.playerBox = new THREE.Mesh(pGeom, pMat);
    this.playerGroup.add(this.playerBox);

    const innerGeom = new THREE.BoxGeometry(0.46, 0.46, 1.02);
    const innerMat = new THREE.MeshBasicMaterial({ color: 0x05080d });
    this.playerInner = new THREE.Mesh(innerGeom, innerMat);
    this.playerGroup.add(this.playerInner);

    const edges = new THREE.EdgesGeometry(pGeom);
    this.playerWire = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0xffffff })
    );
    this.playerGroup.add(this.playerWire);

    // Sleek Delta Ship Glider Shell (unfolds smoothly during Ship Mode!)
    this.shipHull = new THREE.Group();
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 1.55, 4),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x00f0ff,
        emissiveIntensity: 1.1,
        metalness: 0.7,
        roughness: 0.2
      })
    );
    nose.rotation.z = -Math.PI / 2;
    nose.position.set(0.28, 0, 0);
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.14, 1.85),
      new THREE.MeshBasicMaterial({ color: 0xff2e97 })
    );
    wing.position.set(-0.22, -0.05, 0);
    this.shipHull.add(nose, wing);
    this.shipHull.visible = false;
    this.playerGroup.add(this.shipHull);

    this.playerLight = new THREE.PointLight(0x5ef2ff, 3.0, 16);
    this.playerLight.position.set(0, 0.5, 1.8);
    this.playerGroup.add(this.playerLight);

    // Zen Shield Bubble
    this.shieldBubble = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 16, 12),
      new THREE.MeshBasicMaterial({
        color: 0x5ef2ff,
        wireframe: true,
        transparent: true,
        opacity: 0.45
      })
    );
    this.shieldBubble.visible = false;
    this.playerGroup.add(this.shieldBubble);
    this.scene.add(this.playerGroup);

    // Mirror Twin Cube (Era 4)
    this.mirrorGroup = new THREE.Group();
    this.mirrorBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.96, 0.96),
      new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.72
      })
    );
    this.mirrorGroup.add(this.mirrorBox);
    this.mirrorGroup.visible = false;
    this.scene.add(this.mirrorGroup);

    // Best-run Chrono-Ghost
    this.ghostMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.92, 0.92),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.28
      })
    );
    this.ghostMesh.visible = false;
    this.scene.add(this.ghostMesh);
  }

  public resize(): void {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.post.resize(w * dpr, h * dpr);
  }

  public triggerMorphFlash(intensity = 1.0): void {
    this.morphFlash = Math.max(this.morphFlash, intensity);
  }

  public addShake(amount: number): void {
    this.shakeIntensity = Math.min(0.85, this.shakeIntensity + amount);
  }

  public clearCheckpoints(): void {
    for (const f of this.checkpointFlags) {
      this.scene.remove(f);
    }
    this.checkpointFlags = [];
  }

  public addCheckpointMarker(x: number, y: number, z: number): void {
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({ color: 0x3eff8a })
    );
    mesh.position.set(x + 0.5, y + 0.6, z);
    this.scene.add(mesh);
    this.checkpointFlags.push(mesh);
  }

  public popCheckpointMarker(): void {
    const last = this.checkpointFlags.pop();
    if (last) this.scene.remove(last);
  }

  public buildLevel(level: LevelData, visualEra: EraId): void {
    // Clear previous meshes
    while (this.levelGroup.children.length > 0) {
      this.levelGroup.remove(this.levelGroup.children[0]);
    }
    this.entityVisuals = [];
    this.particles.clear();

    const style = this.getEraPalette(visualEra);

    for (const e of level.entities) {
      if (e.kind === 'hint') continue; // Rendered cleanly in HUD overlay

      const zPos = e.layer === 'bg' ? -4.5 : 0;
      const obj = this.createEntityMesh(e, visualEra, style, zPos);
      if (!obj) continue;

      this.levelGroup.add(obj);

      // In Era 4 Hyperglass, create upside-down mirrored reflection meshes for blocks & spikes!
      let mirrorObj: THREE.Object3D | undefined;
      if (visualEra === 4 && (e.kind === 'block' || e.kind === 'spike' || e.kind === 'crystal_barrier') && e.mirror !== 'bottom') {
        mirrorObj = obj.clone();
        mirrorObj.position.y = -obj.position.y;
        mirrorObj.scale.y = -obj.scale.y;
        mirrorObj.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            m.material = new THREE.MeshBasicMaterial({
              color: e.kind === 'spike' ? 0xff2e97 : 0x26a8ff,
              transparent: true,
              opacity: 0.22
            });
          }
        });
        this.levelGroup.add(mirrorObj);
      }

      this.entityVisuals.push({
        entity: e,
        mesh: obj,
        mirrorMesh: mirrorObj,
        baseY: obj.position.y
      });
    }

    // Apply era lighting mood
    this.ambientLight.intensity = visualEra === 1 ? 1.0 : visualEra >= 4 ? 0.55 : 0.78;
    this.dirLight.intensity = visualEra === 1 ? 0.2 : visualEra >= 4 ? 1.6 : 1.1;
    this.playerLight.intensity = visualEra >= 4 ? 4.2 : 0.0;
    this.stylePlayer(visualEra);
  }

  private getEraPalette(era: EraId) {
    switch (era) {
      case 1:
        return { block: 0xffffff, edge: 0xffffff, spike: 0xffffff, accent: 0xffffff, bgBlock: 0x99ffaa };
      case 2:
        return { block: 0x3b48c8, edge: 0xffcf33, spike: 0xff4655, accent: 0x36f5c7, bgBlock: 0x6236a8 };
      case 3:
        return { block: 0x2a1866, edge: 0x00e5ff, spike: 0xff3b8d, accent: 0x00e5ff, bgBlock: 0x382080 };
      case 4:
        return { block: 0x101326, edge: 0x00f0ff, spike: 0xff2e97, accent: 0xff2e97, bgBlock: 0x1a1d38 };
      case 5:
        return { block: 0x0d1526, edge: 0x5ef2ff, spike: 0xff3878, accent: 0x5ef2ff, bgBlock: 0x18243c };
      case 6:
        return { block: 0x121424, edge: 0xffffff, spike: 0xff4488, accent: 0x5ef2ff, bgBlock: 0x202640 };
    }
  }

  private stylePlayer(era: EraId): void {
    const mat = this.playerBox.material as THREE.MeshStandardMaterial;
    const innerMat = this.playerInner.material as THREE.MeshBasicMaterial;
    const wireMat = this.playerWire.material as THREE.LineBasicMaterial;

    if (era === 1) {
      mat.color.setHex(0xffffff);
      mat.emissive.setHex(0xffffff);
      mat.emissiveIntensity = 1.0;
      innerMat.color.setHex(0x000000);
      wireMat.color.setHex(0xffffff);
    } else if (era === 2) {
      mat.color.setHex(0xffcf33);
      mat.emissive.setHex(0xff9900);
      mat.emissiveIntensity = 0.45;
      innerMat.color.setHex(0x181c48);
      wireMat.color.setHex(0xffffff);
    } else if (era === 3) {
      mat.color.setHex(0x00e5ff);
      mat.emissive.setHex(0x0099dd);
      mat.emissiveIntensity = 0.65;
      innerMat.color.setHex(0x140a36);
      wireMat.color.setHex(0xff55cc);
    } else if (era === 4) {
      mat.color.setHex(0x160a24);
      mat.emissive.setHex(0xff2e97);
      mat.emissiveIntensity = 1.2;
      innerMat.color.setHex(0x00f0ff);
      wireMat.color.setHex(0xffffff);
    } else if (era === 5) {
      mat.color.setHex(0x091628);
      mat.emissive.setHex(0x4ef0ff);
      mat.emissiveIntensity = 1.45;
      innerMat.color.setHex(0xffffff);
      wireMat.color.setHex(0xff429e);
    } else {
      mat.color.setHex(0xffffff);
      mat.emissive.setHex(0x70f8ff);
      mat.emissiveIntensity = 1.4;
      innerMat.color.setHex(0x0b0e18);
      wireMat.color.setHex(0xff44aa);
    }
  }

  private createEntityMesh(
    e: LevelEntity,
    era: EraId,
    style: ReturnType<SceneManager['getEraPalette']>,
    zPos: number
  ): THREE.Object3D | null {
    const cx = e.x + e.w * 0.5;
    const cy = e.y + e.h * 0.5;
    const depth = era === 1 ? 0.5 : era === 2 ? 0.9 : 1.25;

    if (e.kind === 'block') {
      const grp = new THREE.Group();
      const geom = new THREE.BoxGeometry(e.w, e.h, depth);
      const isRetroOnly = e.eraMask === 'retro';
      const isModernOnly = e.eraMask === 'modern';
      const tex = getEraTextures();

      const colorHex = isRetroOnly
        ? 0x44ff77
        : isModernOnly
          ? 0x00e5ff
          : e.layer === 'bg'
            ? style.bgBlock
            : style.block;

      let mat: THREE.Material;
      if (era === 1) {
        mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      } else if (era === 2 && !isRetroOnly && !isModernOnly) {
        mat = new THREE.MeshStandardMaterial({
          map: e.layer === 'bg' ? tex.era2BgBlock : tex.era2Block,
          emissive: e.layer === 'bg' ? 0x441888 : 0x152266,
          emissiveIntensity: 0.45,
          roughness: 0.55,
          metalness: 0.15
        });
      } else if (era === 3 && !isRetroOnly && !isModernOnly) {
        mat = new THREE.MeshStandardMaterial({
          map: tex.era3Block,
          emissive: 0x162458,
          emissiveIntensity: 0.55,
          roughness: 0.45,
          metalness: 0.35,
          flatShading: true
        });
      } else {
        mat = new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: isRetroOnly ? 0x22cc55 : isModernOnly ? 0x00aaff : style.edge,
          emissiveIntensity: isRetroOnly || isModernOnly ? 0.8 : era >= 4 ? 0.25 : 0.08,
          roughness: era >= 4 ? 0.18 : 0.65,
          metalness: era >= 4 ? 0.8 : 0.1,
          flatShading: era === 3,
          transparent: isRetroOnly || isModernOnly,
          opacity: 1.0
        });
      }
      const mesh = new THREE.Mesh(geom, mat);
      grp.add(mesh);

      const wireColor = isRetroOnly ? 0x66ff99 : isModernOnly ? 0x88f8ff : style.edge;
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(geom),
        new THREE.LineBasicMaterial({ color: wireColor })
      );
      grp.add(wire);
      grp.position.set(cx, cy, zPos);
      return grp;
    }

    if (e.kind === 'spike') {
      const geom = new THREE.ConeGeometry(e.w * 0.48, e.h, era <= 2 ? 3 : 4);
      const isRetroOnly = e.eraMask === 'retro';
      const isModernOnly = e.eraMask === 'modern';
      const colorHex = isRetroOnly ? 0x44ff77 : isModernOnly ? 0xff2e97 : style.spike;
      const mat =
        era === 1
          ? new THREE.MeshBasicMaterial({ color: 0xffffff })
          : new THREE.MeshStandardMaterial({
              color: colorHex,
              emissive: colorHex,
              emissiveIntensity: era >= 4 ? 1.15 : 0.4,
              flatShading: true,
              transparent: isRetroOnly || isModernOnly
            });
      const mesh = new THREE.Mesh(geom, mat);
      if (e.dir === 'down') {
        mesh.rotation.z = Math.PI;
      }
      mesh.rotation.y = Math.PI / 4;
      mesh.position.set(cx, cy, zPos);
      return mesh;
    }

    if (e.kind === 'pad') {
      const color =
        e.padKind === 'gravity' ? 0x44ddff : e.padKind === 'highJump' ? 0xff44cc : 0xffdf33;
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(e.w * 0.48, e.w * 0.56, 0.24, 12),
        new THREE.MeshBasicMaterial({ color })
      );
      mesh.position.set(cx, e.y + 0.12, zPos);
      return mesh;
    }

    if (e.kind === 'orb') {
      // Jump Orb: pulsing hollow electric-cyan / magenta / lime TARGET RING (clearly NOT a gold coin!)
      const grp = new THREE.Group();
      const color =
        e.orbKind === 'gravity' ? 0x33ddff : e.orbKind === 'dash' ? 0xff44cc : 0x38f2ff;
      const outerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.52, 0.06, 8, 24),
        new THREE.MeshBasicMaterial({ color })
      );
      const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.30, 0.04, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
      );
      grp.add(outerRing, innerRing);
      grp.position.set(cx, cy, zPos);
      return grp;
    }

    if (e.kind === 'coin') {
      // Star Coin: unmistakable SOLID 3D spinning GOLD MEDALLION!
      const grp = new THREE.Group();
      const coinColor = era === 1 ? 0xffffff : 0xffd700;
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 0.16, 18),
        new THREE.MeshStandardMaterial({
          color: coinColor,
          emissive: era === 1 ? 0xffffff : 0xffaa00,
          emissiveIntensity: era === 1 ? 1.0 : 0.75,
          metalness: 0.85,
          roughness: 0.2
        })
      );
      disc.rotation.x = Math.PI / 2;
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.055, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0xfff5b0 })
      );
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22, 0),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      star.scale.set(1, 1, 0.45);
      grp.add(disc, rim, star);
      grp.position.set(cx, cy, zPos);
      return grp;
    }

    if (e.kind === 'portal') {
      const colorMap: Record<string, number> = {
        gravity_invert: 0x33ddff,
        gravity_normal: 0xffd033,
        ship_on: 0xff3ee0,
        ship_off: 0x44ff99,
        speed_slow: 0x66aaff,
        speed_normal: 0x88ffaa,
        speed_fast: 0xff7722,
        depth_bg: 0xaa55ff,
        depth_fg: 0x44ff99,
        camera_3d: 0x00f0ff,
        camera_side: 0xff8833,
        mirror_sync: 0xff2e97,
        mirror_end: 0x55ddff,
        rift_auto: 0xffffff,
        era_finish: 0xffffff
      };
      const col = colorMap[e.portalKind ?? 'era_finish'] ?? 0xffffff;
      const grp = new THREE.Group();
      const tall = e.portalKind === 'era_finish' ? 4.8 : 3.2;
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(tall * 0.42, 0.14, 10, 28),
        new THREE.MeshBasicMaterial({ color: col })
      );
      torus.scale.set(0.45, 1.0, 1.0);
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(tall * 0.35, tall * 0.8),
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.25,
          side: THREE.DoubleSide
        })
      );
      grp.add(torus, glow);
      grp.position.set(cx, Math.max(2.2, cy), zPos);
      return grp;
    }

    if (e.kind === 'tunnel_obstacle') {
      const grp = new THREE.Group();
      const lanes = e.lanes ?? [0];
      const isLow = e.tunnelKind === 'low_bar';
      for (const lane of lanes) {
        const h = isLow ? 0.9 : 3.4;
        const geom = new THREE.BoxGeometry(0.9, h, TUNNEL_LANE_WIDTH * 0.82);
        const mat = new THREE.MeshStandardMaterial({
          color: isLow ? 0xffcf33 : 0xff2e7a,
          emissive: isLow ? 0xff8800 : 0xff1166,
          emissiveIntensity: 0.9,
          flatShading: true
        });
        const m = new THREE.Mesh(geom, mat);
        m.position.set(0, h * 0.5, lane * TUNNEL_LANE_WIDTH);
        grp.add(m);
      }
      grp.position.set(cx, 0, 0);
      return grp;
    }

    if (e.kind === 'slam_target') {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.65, 0.08, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xff2e97 })
      );
      ring.position.set(cx, cy, zPos);
      return ring;
    }

    if (e.kind === 'crystal_barrier') {
      const grp = new THREE.Group();
      const geom = new THREE.OctahedronGeometry(0.75, 0);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xff42b8,
        emissive: 0xff2e97,
        emissiveIntensity: 1.5,
        transparent: true,
        opacity: 0.85,
        roughness: 0.1,
        metalness: 0.9
      });
      const count = Math.max(2, Math.round(e.h / 1.1));
      for (let i = 0; i < count; i++) {
        const shard = new THREE.Mesh(geom, mat);
        shard.scale.set(0.65, 1.1, 0.8);
        shard.position.set(0, (i + 0.5) * (e.h / count) - e.h * 0.5, 0);
        grp.add(shard);
      }
      grp.position.set(cx, cy, zPos);
      return grp;
    }

    if (e.kind === 'laser_beam' || e.kind === 'boss_pillar') {
      const geom = new THREE.BoxGeometry(e.w, e.h, 1.1);
      const col = e.kind === 'laser_beam' ? 0xff2266 : 0xffaa22;
      const mat = new THREE.MeshBasicMaterial({ color: col });
      const mesh = new THREE.Mesh(geom, mat);
      const halo = new THREE.Mesh(
        new THREE.BoxGeometry(e.w + 0.25, e.h + 0.25, 1.35),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.28 })
      );
      mesh.add(halo);
      mesh.position.set(cx, cy, zPos);
      return mesh;
    }

    return null;
  }

  public processEvents(events: GameEvent[], visualEra: EraId): void {
    const palette = this.getEraPalette(visualEra);
    for (const ev of events) {
      const z = ev.z ?? 0;
      if (ev.type === 'jump' && visualEra >= 2) {
        this.particles.spawnBurst(ev.x + 0.4, ev.y + 0.1, z, 7, palette.accent, 4.5, 0.14, 0.35);
      } else if (ev.type === 'orb') {
        this.particles.spawnBurst(ev.x + 0.5, ev.y + 0.5, z, 14, 0xffe433, 7.0, 0.18, 0.45);
        this.addShake(0.14);
      } else if (ev.type === 'coin') {
        this.particles.spawnBurst(ev.x, ev.y, z, 22, 0xffdf33, 8.5, 0.2, 0.55);
      } else if (ev.type === 'portal') {
        this.particles.spawnBurst(ev.x + 0.5, ev.y + 0.5, z, 22, 0x5ef2ff, 9.5, 0.2, 0.55);
        this.addShake(0.22);
        this.triggerMorphFlash(0.32);
      } else if (ev.type === 'slam_impact') {
        this.particles.spawnBurst(ev.x + 0.5, 0.2, z, 26, 0xff2e97, 11.0, 0.22, 0.55);
        this.addShake(0.45);
      } else if (ev.type === 'crystal_shatter') {
        this.particles.spawnBurst(ev.x, ev.y, z, 34, 0xff66cc, 13.0, 0.26, 0.72);
        this.addShake(0.32);
      } else if (ev.type === 'phase_shift') {
        this.particles.spawnBurst(ev.x + 0.5, ev.y + 0.5, z, 18, 0xffffff, 8.0, 0.18, 0.4);
        this.triggerMorphFlash(0.4);
        this.addShake(0.18);
      } else if (ev.type === 'shield_break') {
        this.particles.spawnBurst(ev.x + 0.5, ev.y + 0.5, z, 24, 0x5ef2ff, 10.0, 0.22, 0.5);
        this.addShake(0.4);
        this.triggerMorphFlash(0.5);
      } else if (ev.type === 'death') {
        this.particles.spawnBurst(
          ev.x + 0.5,
          ev.y + 0.5,
          z,
          visualEra === 1 ? 14 : 42,
          visualEra === 1 ? 0xffffff : palette.spike,
          12.0,
          visualEra === 1 ? 0.2 : 0.24,
          0.65
        );
        this.addShake(0.55);
        this.triggerMorphFlash(0.45);
      } else if (ev.type === 'era_complete') {
        this.triggerMorphFlash(0.95);
        this.addShake(0.35);
      }
    }
  }

  public render(
    dt: number,
    time: number,
    musicTime: number,
    player: PlayerState,
    level: LevelData,
    visualEra: EraId,
    spectrum: SpectrumData,
    beatPhase: number,
    progress: number,
    bossHp: number,
    ghostSample: GhostSample | null
  ): void {
    // 1. Update Player Mesh
    this.playerGroup.visible = player.alive;
    if (player.alive) {
      let px = player.x + 0.5;
      let py = player.y + 0.5;
      let pz = player.z;

      // Authentic Era 3 PS1 vertex-snap subtle jitter!
      if (visualEra === 3) {
        px = Math.round(px * 22) / 22;
        py = Math.round(py * 22) / 22;
      }

      this.playerGroup.position.set(px, py, pz);
      this.playerGroup.rotation.z = player.inTunnel3D ? 0 : player.rotation;
      this.playerGroup.rotation.x = player.inTunnel3D ? -player.rotation * 0.5 : 0;
      this.playerGroup.scale.set(player.scaleX, player.scaleY, 1);

      // Morph visually between Cube and Delta Ship Glider!
      this.shipHull.visible = player.shipMode;
      this.playerBox.scale.setScalar(player.shipMode ? 0.58 : 1.0);
      this.playerInner.visible = !player.shipMode;
      this.playerWire.visible = !player.shipMode;

      this.shieldBubble.visible = player.shieldCharges > 0;
      if (this.shieldBubble.visible) {
        this.shieldBubble.rotation.y = time * 2.2;
      }

      // Invulnerability blink
      if (player.invulnTimer > 0) {
        this.playerGroup.visible = Math.floor(time * 24) % 2 === 0;
      }

      // Trail particles
      this.trailTimer += dt;
      if (this.trailTimer >= 0.025) {
        this.trailTimer = 0;
        this.particles.spawnTrail(player.x, player.y + 0.45, player.z, visualEra);
      }
    }

    // 2. Mirror Twin (Era 4)
    this.mirrorGroup.visible = player.alive && (visualEra === 4 || player.mirrorActive);
    if (this.mirrorGroup.visible) {
      this.mirrorGroup.position.set(player.x + 0.5, -player.y - 0.5, player.z);
      this.mirrorGroup.rotation.z = -player.rotation;
      this.mirrorGroup.scale.set(player.scaleX, player.scaleY, 1);
      (this.mirrorBox.material as THREE.MeshBasicMaterial).opacity = player.mirrorActive ? 0.9 : 0.28;
    }

    // 3. Chrono-Ghost
    if (ghostSample && player.alive && visualEra >= 2) {
      this.ghostMesh.visible = true;
      this.ghostMesh.position.set(ghostSample.x + 0.5, ghostSample.y + 0.5, ghostSample.z);
      this.ghostMesh.rotation.z = ghostSample.rot;
    } else {
      this.ghostMesh.visible = false;
    }

    // 4. Update dynamic level entities (shattered crystals, coins, Quantum phase visibility, orb spin)
    for (const ev of this.entityVisuals) {
      const e = ev.entity;
      if (e.shattered || e.collected) {
        ev.mesh.visible = false;
        if (ev.mirrorMesh) ev.mirrorMesh.visible = false;
        continue;
      }
      ev.mesh.visible = true;

      // Sync moving / bobbing arcade platforms & floating hazards to exact physics musicTime!
      if (e.bobAmp) {
        const dy = getEntityY(e, musicTime) - e.y;
        ev.mesh.position.y = ev.baseY + dy;
        if (ev.mirrorMesh) ev.mirrorMesh.position.y = -(ev.baseY + dy);
      }

      // Dim inactive FG obstacles slightly when player is in BG layer so parallax depth pops!
      if (visualEra === 2 && e.layer === 'fg') {
        const foregroundPass = player.depthLayer === 'bg';
        ev.mesh.traverse((child) => {
          const m = (child as THREE.Mesh).material as THREE.Material & { opacity?: number; transparent?: boolean };
          if (m && typeof m.opacity === 'number') {
            m.transparent = true;
            m.opacity = foregroundPass ? 0.38 : 1.0;
          }
        });
      }

      if (e.kind === 'coin') {
        ev.mesh.rotation.y = time * 3.2;
        ev.mesh.position.y = ev.baseY + Math.sin(time * 4.0 + e.id) * 0.16;
      } else if (e.kind === 'orb' || e.kind === 'slam_target') {
        ev.mesh.rotation.z = time * 2.8;
        const s = 1.0 + spectrum.bass * 0.22;
        ev.mesh.scale.setScalar(e.triggered ? 0.01 : s);
      } else if (e.kind === 'portal') {
        ev.mesh.rotation.x = Math.sin(time * 2.5) * 0.25;
        const pulse = 1.0 + spectrum.bass * 0.14;
        ev.mesh.scale.set(pulse, pulse, 1);
      }

      // Era 6 Quantum Phase opacity feedback: active-phase obstacles are solid, other-phase are translucent ghosts!
      if (e.eraMask && e.eraMask !== 'any') {
        const solid = e.eraMask === player.quantumPhase;
        ev.mesh.traverse((child) => {
          const m = (child as THREE.Mesh).material as THREE.Material & { opacity?: number; transparent?: boolean };
          if (m && typeof m.opacity === 'number') {
            m.transparent = true;
            m.opacity = solid ? 0.96 : 0.14;
          }
        });
      }
    }

    // 5. Update Dynamic Camera Rig (Morphs smoothly between Eras & 3D Tunnel Pivots!)
    this.updateCamera(dt, time, player, visualEra, progress, spectrum.bass);

    // Keep sky plane locked directly along the camera's exact forward vector (works in 2D, Mode-7, AND 3D tunnels!)
    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    this.skyMesh.position.copy(this.camera.position).addScaledVector(camDir, 95);
    this.skyMesh.quaternion.copy(this.camera.quaternion);
    this.skyMesh.scale.set(2.2, 2.2, 1);
    this.skyMat.uniforms.uTime.value = time;
    this.skyMat.uniforms.uEra.value = visualEra;
    this.skyMat.uniforms.uBass.value = spectrum.bass;
    this.skyMat.uniforms.uBeatPhase.value = beatPhase;
    this.skyMat.uniforms.uProgress.value = progress;
    this.skyMat.uniforms.uChrono.value = player.chronoActive ? 1.0 : 0.0;
    this.skyMat.uniforms.uQuantumRetro.value = player.quantumPhase === 'retro' ? 1.0 : 0.0;

    // 6. Update Environment, Boss & Particles
    this.env.update(
      visualEra,
      player.x,
      time,
      spectrum,
      player.inTunnel3D,
      player.shipMode || player.gravityDir === -1,
      player.slamShockwaveX,
      player.slamShockwaveTimer
    );

    const showBoss = Boolean(level.hasBoss) && progress > 0.12;
    this.boss.update(time, player.x, spectrum.bass, bossHp, showBoss);
    this.particles.update(dt * player.timeScale);

    // 7. Era 6 Quantum Rift Split-Screen Sweep!
    const targetSplit =
      visualEra === 6
        ? player.quantumPhase === 'retro'
          ? 0.86 + Math.sin(time * 2.2) * 0.03
          : 0.16 + Math.sin(time * 2.2) * 0.03
        : 0.0;
    this.riftSplitX += (targetSplit - this.riftSplitX) * Math.min(1, dt * 11);

    // Subtle controlled fourth-wall viewport tilt during Era 6 climax!
    let viewportTilt = 0;
    if (visualEra === 6 && progress > 0.55) {
      viewportTilt = Math.sin(time * 2.4) * 0.045 * ((progress - 0.55) / 0.45);
    }

    // Decay flash & shake
    this.morphFlash = Math.max(0, this.morphFlash - dt * 2.4);
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.2);

    // 8. Final Post-Processed Render
    this.post.render(this.scene, this.camera, {
      time,
      era: visualEra,
      bass: spectrum.bass,
      beatPhase,
      progress,
      chrono: player.chronoActive ? 1.0 : 0.0,
      morphFlash: this.morphFlash,
      riftSplitX: this.riftSplitX,
      quantumRetro: player.quantumPhase === 'retro' ? 1.0 : 0.0,
      viewportTilt
    });
  }

  private updateCamera(
    dt: number,
    time: number,
    player: PlayerState,
    visualEra: EraId,
    progress: number,
    bass: number
  ): void {
    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();
    let targetFov = 42;

    if (player.inTunnel3D) {
      // ERA 3 BEHIND-THE-BACK 3D TUNNEL CHASE CAMERA!
      targetPos.set(player.x - 6.8, player.y + 3.2, player.tunnelXOffset * 0.55);
      targetLook.set(player.x + 11.0, 2.2, player.tunnelXOffset * 0.25);
      targetFov = 58 + bass * 4;
    } else if (visualEra === 1) {
      // 1978 Flat rigid side-scroller
      targetPos.set(player.x + 5.2, 3.6, 17.5);
      targetLook.set(player.x + 5.2, 3.6, 0);
      targetFov = 34;
    } else if (visualEra === 2) {
      // 1989 Parallax side-scroll + Mode-7 foreshadowing tilt past 82%!
      const mode7 = Math.max(0, (progress - 0.82) / 0.18);
      const depthShift = player.depthLayer === 'bg' ? 2.2 : 0;
      targetPos.set(
        player.x + 5.5 - mode7 * 3.8,
        3.8 + mode7 * 1.4,
        17.5 + depthShift - mode7 * 2.0
      );
      targetLook.set(player.x + 6.0 + mode7 * 2.5, 3.2, player.z * 0.45);
      targetFov = 38 + mode7 * 8;
    } else if (visualEra === 3) {
      // 1997 PS1 2.5D Low-Poly angled camera showing true 3D depth!
      targetPos.set(player.x + 2.4, 4.6 + player.y * 0.22, 16.5);
      targetLook.set(player.x + 6.8, 3.0 + player.y * 0.18, 0);
      targetFov = 44;
    } else if (visualEra === 4) {
      // 2009 Hyperglass dramatic low angle showing mirror floor & reflections!
      targetPos.set(player.x + 4.8, 2.4 + player.y * 0.15, 16.8);
      targetLook.set(player.x + 6.2, 1.5, 0);
      targetFov = 44 + bass * 2.5;
    } else if (visualEra === 5) {
      // 2026 Singularity sweeping dynamic cinematic camera + Chrono zoom!
      const chronoZoom = player.chronoActive ? -2.6 : 0;
      targetPos.set(
        player.x + 3.6,
        3.9 + player.y * 0.26,
        16.2 + chronoZoom
      );
      targetLook.set(player.x + 7.5, 3.3 + player.y * 0.18, -1.5);
      targetFov = (player.chronoActive ? 39 : 47) + bass * 3.5;
    } else {
      // Era 6 Paradox kinetic sweeping angle
      targetPos.set(
        player.x + 4.0 + Math.sin(time * 0.9) * 1.2,
        4.0 + player.y * 0.22,
        16.5
      );
      targetLook.set(player.x + 6.8, 3.2 + player.y * 0.15, 0);
      targetFov = 46 + bass * 3.0;
    }

    // Subtle FOV kick on Hyper Speed portals!
    if (player.speedBoost > 1.05) {
      targetFov += (player.speedBoost - 1.0) * 18;
    }

    const lerpRate = Math.min(1, dt * (player.inTunnel3D ? 8.5 : 10.5));
    this.camPos.lerp(targetPos, lerpRate);
    this.camLook.lerp(targetLook, lerpRate);
    this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 8);
    this.camera.updateProjectionMatrix();

    // Camera shake
    const sx = (Math.random() - 0.5) * this.shakeIntensity;
    const sy = (Math.random() - 0.5) * this.shakeIntensity;
    this.camera.position.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z);
    this.camera.lookAt(this.camLook);
  }

  public dispose(): void {
    this.post.dispose();
    this.renderer.dispose();
  }
}
