import * as THREE from 'three';
import type { EraId } from '../core/types';
import type { SpectrumData } from '../audio/SynthEngine';
import { getEraTextures } from './EraTextures';

/**
 * Manages era-specific background architecture:
 * - Era 2: Multi-layer parallax pixel mountains & clouds
 * - Era 3: Floating PS1 low-poly ruins + 3D octagonal corkscrew tunnel rings
 * - Era 4: 32-bar live FFT audio-visualizer skyscrapers + glossy mirror floor
 * - Era 5 & 6: Floating neon monoliths & speed-line pillars
 */
export class EnvironmentFactory {
  public group: THREE.Group;

  // Era 2 Parallax mountains & 16-bit lit skyline towers
  private parallaxGroup: THREE.Group;
  private mountainsNear: THREE.Object3D[] = [];
  private mountainsFar: THREE.Object3D[] = [];

  // Era 3 3D Tunnel rings, lane rails, floating low-poly ruins & geodesic core
  private tunnelGroup: THREE.Group;
  private tunnelRings: THREE.Mesh[] = [];
  private tunnelLaneRails: THREE.Mesh[] = [];
  private ps1Ruins: THREE.Object3D[] = [];
  private ps1Geodesic: THREE.Mesh;

  // Floor textures
  private defaultGridTex: THREE.CanvasTexture;
  private era2FloorTex: THREE.CanvasTexture;
  private era3FloorTex: THREE.CanvasTexture;

  // Era 4 FFT Visualizer Towers
  private eqGroup: THREE.Group;
  private eqBars: THREE.Mesh[] = [];
  private eqMirrorBars: THREE.Mesh[] = [];

  // Era 5/6 Floating Monoliths
  private monolithGroup: THREE.Group;
  private monoliths: THREE.Mesh[] = [];

  // Ground plane + grid accents + ceiling rail
  private floorMesh: THREE.Mesh;
  private floorLine: THREE.Mesh;
  private ceilingLine: THREE.Mesh;
  private floorGridMesh: THREE.Mesh;
  private bgDepthRail: THREE.Mesh;

  // Beat-Slam Shockwave Ring (Era 4)
  private shockwaveRing: THREE.Mesh;

  constructor() {
    this.group = new THREE.Group();

    // 1. Primary Floor
    const floorGeom = new THREE.BoxGeometry(600, 1.2, 16);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x090c14,
      roughness: 0.25,
      metalness: 0.75
    });
    this.floorMesh = new THREE.Mesh(floorGeom, floorMat);
    this.floorMesh.position.set(0, -0.62, 0);
    this.group.add(this.floorMesh);

    // Crisp glowing top edge of ground (crucial readability in every era!)
    const lineGeom = new THREE.BoxGeometry(600, 0.08, 1.4);
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x44ff77 });
    this.floorLine = new THREE.Mesh(lineGeom, lineMat);
    this.floorLine.position.set(0, -0.02, 0.2);
    this.group.add(this.floorLine);

    // Upper ceiling rail (lights up during Inverted Gravity & Ship Mode!)
    const ceilMat = new THREE.MeshBasicMaterial({ color: 0x44ddff, transparent: true, opacity: 0.0 });
    this.ceilingLine = new THREE.Mesh(new THREE.BoxGeometry(600, 0.12, 1.4), ceilMat);
    this.ceilingLine.position.set(0, 8.65, 0.2);
    this.group.add(this.ceilingLine);

    // Subtle procedural canvas grid overlay on floor (swaps texture per Era!)
    const tex = getEraTextures();
    this.defaultGridTex = this.createGridTexture();
    this.era2FloorTex = tex.era2Floor;
    this.era3FloorTex = tex.era3Floor;
    const gridMat = new THREE.MeshBasicMaterial({
      map: this.defaultGridTex,
      transparent: true,
      opacity: 0.35
    });
    this.floorGridMesh = new THREE.Mesh(new THREE.PlaneGeometry(600, 14), gridMat);
    this.floorGridMesh.rotation.x = -Math.PI / 2;
    this.floorGridMesh.position.set(0, 0.006, 0);
    this.group.add(this.floorGridMesh);

    // Era 2 Background Depth-Hop rail (at z = -4.5, calm violet so foreground stays clear)
    const bgRailGeom = new THREE.BoxGeometry(600, 0.30, 1.6);
    const bgRailMat = new THREE.MeshBasicMaterial({ color: 0x5c3a9e });
    this.bgDepthRail = new THREE.Mesh(bgRailGeom, bgRailMat);
    this.bgDepthRail.position.set(0, -0.15, -4.5);
    this.bgDepthRail.visible = false;
    this.group.add(this.bgDepthRail);

    // 2. Era 2 Calm Layered 16-Bit Skyline Silhouettes + Smooth Distant Mountains
    this.parallaxGroup = new THREE.Group();
    const towerMat = new THREE.MeshBasicMaterial({ map: tex.era2Tower });
    const mFarGeom = new THREE.ConeGeometry(7.2, 10.5, 4);
    const mFarMat = new THREE.MeshBasicMaterial({ color: 0x161238 });

    for (let i = 0; i < 14; i++) {
      // Sparser distant 16-bit city silhouettes (calm low-contrast!)
      const towerH = 3.2 + (i % 4) * 1.4;
      const towerW = 2.4 + (i % 2) * 1.0;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(towerW, towerH, 1.4), towerMat);
      tower.position.set(i * 9.5 - 20, towerH * 0.5 - 0.3, -14.5);
      this.mountainsNear.push(tower);
      this.parallaxGroup.add(tower);

      // Clean smooth distant mountain silhouettes (no noisy wireframes!)
      const mf = new THREE.Mesh(mFarGeom, mFarMat);
      mf.position.set(i * 14 - 25, 3.8 + ((i + 1) % 3) * 1.2, -24);
      mf.rotation.y = Math.PI / 4;
      this.mountainsFar.push(mf);
      this.parallaxGroup.add(mf);
    }
    this.group.add(this.parallaxGroup);

    // 3. Era 3 Clean PS1 Tunnel Rings, Subtle Lane Guides, Sparse Low-Poly Landmarks & Geodesic Core
    this.tunnelGroup = new THREE.Group();
    const ringGeom = new THREE.TorusGeometry(5.8, 0.12, 5, 8);
    for (let i = 0; i < 18; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x00cce6 : 0x5248b8,
        transparent: true,
        opacity: 0.45
      });
      const ring = new THREE.Mesh(ringGeom, mat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(i * 5.2, 2.9, 0);
      this.tunnelRings.push(ring);
      this.tunnelGroup.add(ring);
    }

    // 3 clean subtle neon lane guides for the 3D Corkscrew Tunnel
    const laneRailGeom = new THREE.BoxGeometry(220, 0.06, 0.14);
    for (const lane of [-1, 0, 1]) {
      const rail = new THREE.Mesh(
        laneRailGeom,
        new THREE.MeshBasicMaterial({
          color: lane === 0 ? 0x88e8ff : 0x2688a8,
          transparent: true,
          opacity: 0.6
        })
      );
      rail.position.set(0, 0.03, lane * 2.4);
      rail.visible = false;
      this.tunnelLaneRails.push(rail);
      this.tunnelGroup.add(rail);
    }

    // Sparse matte dark-indigo floating PS1 monoliths far in the fog (no clashing neon wireframes!)
    const ruinGeom = new THREE.OctahedronGeometry(1.5, 0);
    const ruinMat = new THREE.MeshStandardMaterial({
      color: 0x1c1c46,
      emissive: 0x102a52,
      emissiveIntensity: 0.35,
      flatShading: true
    });
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(ruinGeom, ruinMat);
      m.position.set(i * 15, 4.6 + (i % 3) * 1.4, -15.5 - (i % 2) * 5.0);
      this.ps1Ruins.push(m);
      this.tunnelGroup.add(m);
    }

    // Subtle translucent distant wireframe Geodesic Core (high & deep in background)
    this.ps1Geodesic = new THREE.Mesh(
      new THREE.IcosahedronGeometry(4.6, 1),
      new THREE.MeshBasicMaterial({
        color: 0x33aacc,
        wireframe: true,
        transparent: true,
        opacity: 0.24
      })
    );
    this.ps1Geodesic.position.set(28, 10.0, -28);
    this.tunnelGroup.add(this.ps1Geodesic);

    this.group.add(this.tunnelGroup);

    // 4. Era 4 Live FFT Audio-Visualizer Skyscrapers (+ Mirrored reflections below floor!)
    this.eqGroup = new THREE.Group();
    const barGeom = new THREE.BoxGeometry(1.25, 1.0, 1.25);
    for (let i = 0; i < 32; i++) {
      const hue = 0.85 - (i / 32) * 0.35; // hot magenta -> electric cyan
      const mat = new THREE.MeshStandardMaterial({
        color: 0x0a0918,
        emissive: new THREE.Color().setHSL(hue, 1.0, 0.52),
        emissiveIntensity: 1.4,
        roughness: 0.2,
        metalness: 0.8
      });
      const bar = new THREE.Mesh(barGeom, mat);
      bar.position.set((i - 16) * 1.9, 1.5, -9.5);
      this.eqBars.push(bar);
      this.eqGroup.add(bar);

      // Mirrored upside-down tower below the reflective glass floor!
      const mirrorMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL(hue, 1.0, 0.42),
        transparent: true,
        opacity: 0.28
      });
      const mBar = new THREE.Mesh(barGeom, mirrorMat);
      mBar.position.set((i - 16) * 1.9, -1.5, -9.5);
      this.eqMirrorBars.push(mBar);
      this.eqGroup.add(mBar);
    }
    this.group.add(this.eqGroup);

    // 5. Era 5/6 Floating Monoliths
    this.monolithGroup = new THREE.Group();
    const monoGeom = new THREE.BoxGeometry(1.1, 4.8, 1.1);
    for (let i = 0; i < 20; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x0c1324,
        emissive: i % 2 === 0 ? 0x00e5ff : 0xff2e97,
        emissiveIntensity: 0.9,
        metalness: 0.9,
        roughness: 0.15
      });
      const m = new THREE.Mesh(monoGeom, mat);
      m.position.set((i - 6) * 6.5, 4.5 + (i % 3) * 2.2, -7 - (i % 4) * 3.2);
      this.monoliths.push(m);
      this.monolithGroup.add(m);
    }
    this.group.add(this.monolithGroup);

    // Beat-Slam expanding shockwave ring
    const swGeom = new THREE.RingGeometry(0.4, 0.95, 32);
    const swMat = new THREE.MeshBasicMaterial({
      color: 0xff42aa,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    this.shockwaveRing = new THREE.Mesh(swGeom, swMat);
    this.shockwaveRing.rotation.x = -Math.PI / 2;
    this.shockwaveRing.visible = false;
    this.group.add(this.shockwaveRing);
  }

  private createGridTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 124, 124);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(300, 7);
    return tex;
  }

  public update(
    era: EraId,
    playerX: number,
    time: number,
    spectrum: SpectrumData,
    inTunnel3D: boolean,
    showCeiling: boolean,
    slamShockwaveX: number,
    slamShockwaveTimer: number
  ): void {
    // Keep infinite floor centered near player
    this.floorMesh.position.x = playerX + 20;
    this.floorLine.position.x = playerX + 20;
    this.ceilingLine.position.x = playerX + 20;
    this.floorGridMesh.position.x = Math.floor(playerX / 2) * 2;
    this.bgDepthRail.position.x = playerX + 20;

    const cMat = this.ceilingLine.material as THREE.MeshBasicMaterial;
    cMat.opacity += ((showCeiling ? 0.85 : 0.0) - cMat.opacity) * 0.15;
    cMat.color.setHex(era === 1 ? 0xffffff : 0x44ddff);

    // Style floor per Era
    const fMat = this.floorMesh.material as THREE.MeshStandardMaterial;
    const lMat = this.floorLine.material as THREE.MeshBasicMaterial;
    const gMat = this.floorGridMesh.material as THREE.MeshBasicMaterial;

    this.bgDepthRail.visible = era === 2;
    this.parallaxGroup.visible = era === 2;
    this.tunnelGroup.visible = era === 3;
    this.eqGroup.visible = era === 4;
    this.monolithGroup.visible = era >= 5;

    if (era === 1) {
      fMat.color.setHex(0x020603);
      fMat.transparent = false;
      fMat.opacity = 1;
      lMat.color.setHex(0xffffff);
      gMat.map = this.defaultGridTex;
      gMat.opacity = 0.0;
    } else if (era === 2) {
      fMat.color.setHex(0x1b2266);
      fMat.transparent = false;
      fMat.opacity = 1;
      lMat.color.setHex(0xffe055);
      gMat.map = this.era2FloorTex;
      gMat.color.setHex(0xffffff);
      gMat.opacity = 0.95;
    } else if (era === 3) {
      fMat.color.setHex(0x140d3a);
      fMat.transparent = false;
      fMat.opacity = 1;
      lMat.color.setHex(0x00f5ff);
      gMat.map = this.era3FloorTex;
      gMat.color.setHex(0xffffff);
      gMat.opacity = 0.95;
    } else if (era === 4) {
      fMat.color.setHex(0x090414);
      fMat.transparent = true;
      fMat.opacity = 0.52;
      lMat.color.setHex(0xff2e97);
      gMat.map = this.defaultGridTex;
      gMat.color.setHex(0xff2e97);
      gMat.opacity = 0.3;
    } else if (era === 5) {
      fMat.color.setHex(0x060b18);
      fMat.transparent = false;
      fMat.opacity = 1;
      lMat.color.setHex(0x5ef2ff);
      gMat.map = this.defaultGridTex;
      gMat.color.setHex(0x5ef2ff);
      gMat.opacity = 0.25 + spectrum.bass * 0.35;
    } else {
      fMat.color.setHex(0x080814);
      fMat.transparent = false;
      fMat.opacity = 1;
      lMat.color.setHex(0xffffff);
      gMat.map = this.defaultGridTex;
      gMat.color.setHex(0x90f0ff);
      gMat.opacity = 0.35;
    }
    gMat.needsUpdate = true;

    // Update Era 2 Parallax scrolling (calm distant silhouettes)
    if (era === 2) {
      for (let i = 0; i < this.mountainsNear.length; i++) {
        const base = ((i * 9.5 - playerX * 0.28) % 133 + 133) % 133 - 28;
        this.mountainsNear[i].position.x = playerX + base - 22;
      }
      for (let i = 0; i < this.mountainsFar.length; i++) {
        const base = ((i * 14.0 - playerX * 0.12) % 196 + 196) % 196 - 40;
        this.mountainsFar[i].position.x = playerX + base - 35;
      }
    }

    // Update Era 3 Tunnel Rings, Lane Rails, Geodesic Core & Sparse PS1 Monoliths
    if (era === 3) {
      for (let i = 0; i < this.tunnelRings.length; i++) {
        const ring = this.tunnelRings[i];
        ring.visible = inTunnel3D;
        if (inTunnel3D) {
          const offset = ((i * 5.2 - playerX) % 93.6 + 93.6) % 93.6 - 10;
          ring.position.x = playerX + offset;
          ring.rotation.x = time * 0.8 + i * 0.2;
        }
      }
      for (const rail of this.tunnelLaneRails) {
        rail.visible = inTunnel3D;
        rail.position.x = playerX + 60;
      }
      for (let i = 0; i < this.ps1Ruins.length; i++) {
        const ruin = this.ps1Ruins[i];
        const offset = ((i * 15.0 - playerX * 0.3) % 135 + 135) % 135 - 24;
        ruin.position.x = playerX + offset;
        ruin.rotation.y = time * 0.5 + i;
      }
      this.ps1Geodesic.position.set(playerX + 28, 9.5 + Math.sin(time * 0.7) * 0.5, -28);
      this.ps1Geodesic.rotation.y = time * 0.25;
      this.ps1Geodesic.rotation.x = time * 0.14;
    }

    // Update Era 4 Live FFT Audio-Visualizer Skyscrapers
    if (era === 4) {
      this.eqGroup.position.x = playerX + 6;
      for (let i = 0; i < this.eqBars.length; i++) {
        const val = spectrum.bars[i] ?? 0;
        const h = 1.6 + val * 11.5 + Math.sin(time * 3 + i * 0.4) * 0.4;
        this.eqBars[i].scale.y = h;
        this.eqBars[i].position.y = h * 0.5;
        this.eqMirrorBars[i].scale.y = h;
        this.eqMirrorBars[i].position.y = -h * 0.5;
      }
    }

    // Update Era 5/6 Floating Monoliths
    if (era >= 5) {
      for (let i = 0; i < this.monoliths.length; i++) {
        const m = this.monoliths[i];
        const offset = ((i * 6.5 - playerX * 0.38) % 130 + 130) % 130 - 20;
        m.position.x = playerX + offset;
        m.position.y = 4.2 + (i % 3) * 2.1 + Math.sin(time * 1.4 + i) * 0.7;
        m.rotation.y = time * 0.4 + i;
        m.scale.y = 1.0 + spectrum.bass * 0.45;
      }
    }

    // Beat-Slam Shockwave Ring
    if (slamShockwaveTimer > 0) {
      this.shockwaveRing.visible = true;
      const t = 1.0 - slamShockwaveTimer / 0.55;
      this.shockwaveRing.position.set(slamShockwaveX, 0.08, 0);
      this.shockwaveRing.scale.setScalar(1.2 + t * 4.5);
      (this.shockwaveRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - t);
    } else {
      this.shockwaveRing.visible = false;
    }
  }
}
