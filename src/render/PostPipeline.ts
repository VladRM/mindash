import * as THREE from 'three';
import { POST_COMPOSITE_FRAGMENT, POST_COMPOSITE_VERTEX } from './shaders/postComposite.glsl';

export interface PostUniformState {
  time: number;
  era: number;
  bass: number;
  beatPhase: number;
  progress: number;
  chrono: number;
  morphFlash: number;
  riftSplitX: number;
  quantumRetro: number;
  viewportTilt: number;
}

export class PostPipeline {
  private renderer: THREE.WebGLRenderer;
  private renderTarget: THREE.WebGLRenderTarget;
  private postScene: THREE.Scene;
  private postCamera: THREE.OrthographicCamera;
  private material: THREE.ShaderMaterial;

  constructor(renderer: THREE.WebGLRenderer, width: number, height: number) {
    this.renderer = renderer;
    this.renderTarget = new THREE.WebGLRenderTarget(Math.max(1, width), Math.max(1, height), {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
      stencilBuffer: false
    });

    this.postScene = new THREE.Scene();
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.material = new THREE.ShaderMaterial({
      vertexShader: POST_COMPOSITE_VERTEX,
      fragmentShader: POST_COMPOSITE_FRAGMENT,
      uniforms: {
        tScene: { value: this.renderTarget.texture },
        uResolution: { value: new THREE.Vector2(Math.max(1, width), Math.max(1, height)) },
        uTime: { value: 0 },
        uEra: { value: 1 },
        uBass: { value: 0 },
        uBeatPhase: { value: 0 },
        uProgress: { value: 0 },
        uChrono: { value: 0 },
        uMorphFlash: { value: 0 },
        uRiftSplitX: { value: 0.14 },
        uQuantumRetro: { value: 0 },
        uViewportTilt: { value: 0 }
      },
      depthTest: false,
      depthWrite: false
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    this.postScene.add(quad);
  }

  public resize(width: number, height: number): void {
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    this.renderTarget.setSize(w, h);
    (this.material.uniforms.uResolution.value as THREE.Vector2).set(w, h);
  }

  public render(scene: THREE.Scene, camera: THREE.Camera, state: PostUniformState): void {
    // Pass 1: Render 3D world to offscreen render target
    this.renderer.setRenderTarget(this.renderTarget);
    this.renderer.clear();
    this.renderer.render(scene, camera);

    // Pass 2: Composite through Era-specific GLSL post-processor to screen
    const u = this.material.uniforms;
    u.uTime.value = state.time;
    u.uEra.value = state.era;
    u.uBass.value = state.bass;
    u.uBeatPhase.value = state.beatPhase;
    u.uProgress.value = state.progress;
    u.uChrono.value = state.chrono;
    u.uMorphFlash.value = state.morphFlash;
    u.uRiftSplitX.value = state.riftSplitX;
    u.uQuantumRetro.value = state.quantumRetro;
    u.uViewportTilt.value = state.viewportTilt;

    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCamera);
  }

  public dispose(): void {
    this.renderTarget.dispose();
    this.material.dispose();
  }
}
