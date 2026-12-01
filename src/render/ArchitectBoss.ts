import * as THREE from 'three';

/**
 * THE ARCHITECT — Era 5's colossal geometric deity hovering ahead in the 3D sky,
 * pulsing with the live FFT bass spectrum, rotating monolith rings, and flashing
 * as the player survives its synchronized laser & pillar attacks.
 */
export class ArchitectBoss {
  public group: THREE.Group;
  private coreMesh: THREE.Mesh;
  private outerShell: THREE.Mesh;
  private ringA: THREE.Mesh;
  private ringB: THREE.Mesh;
  private satellites: THREE.Mesh[] = [];
  private coreMat: THREE.MeshStandardMaterial;

  constructor() {
    this.group = new THREE.Group();

    this.coreMat = new THREE.MeshStandardMaterial({
      color: 0x0b1022,
      emissive: 0x00f0ff,
      emissiveIntensity: 2.2,
      roughness: 0.15,
      metalness: 0.9
    });

    this.coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), this.coreMat);
    this.group.add(this.coreMesh);

    const shellMat = new THREE.MeshBasicMaterial({
      color: 0xff2e97,
      wireframe: true,
      transparent: true,
      opacity: 0.85
    });
    this.outerShell = new THREE.Mesh(new THREE.IcosahedronGeometry(3.3, 0), shellMat);
    this.group.add(this.outerShell);

    const ringMatA = new THREE.MeshStandardMaterial({
      color: 0x162238,
      emissive: 0x38e8ff,
      emissiveIntensity: 1.4,
      metalness: 0.85,
      roughness: 0.2
    });
    this.ringA = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.14, 8, 36), ringMatA);
    this.group.add(this.ringA);

    const ringMatB = new THREE.MeshStandardMaterial({
      color: 0x22102c,
      emissive: 0xff3b9a,
      emissiveIntensity: 1.4,
      metalness: 0.85,
      roughness: 0.2
    });
    this.ringB = new THREE.Mesh(new THREE.TorusGeometry(6.1, 0.12, 8, 42), ringMatB);
    this.group.add(this.ringB);

    const satGeom = new THREE.BoxGeometry(0.9, 2.2, 0.9);
    const satMat = new THREE.MeshStandardMaterial({
      color: 0x0d1528,
      emissive: 0x7b5cff,
      emissiveIntensity: 1.2,
      metalness: 0.9,
      roughness: 0.2
    });
    for (let i = 0; i < 6; i++) {
      const sat = new THREE.Mesh(satGeom, satMat);
      this.satellites.push(sat);
      this.group.add(sat);
    }

    this.group.visible = false;
  }

  public update(
    time: number,
    playerX: number,
    bass: number,
    bossHp: number,
    visible: boolean
  ): void {
    this.group.visible = visible;
    if (!visible) return;

    // Looms ahead and slightly behind the play plane so player sees its full majesty
    this.group.position.set(
      playerX + 16.5,
      5.6 + Math.sin(time * 1.8) * 0.7,
      -10.5
    );

    const pulse = 1.0 + bass * 0.35;
    this.coreMesh.scale.setScalar(pulse);
    this.coreMesh.rotation.y = time * 1.1;
    this.coreMesh.rotation.x = time * 0.65;

    this.outerShell.rotation.y = -time * 0.75;
    this.outerShell.rotation.z = time * 0.45;
    this.outerShell.scale.setScalar(1.0 + bass * 0.18);

    this.ringA.rotation.x = time * 0.9;
    this.ringA.rotation.y = time * 0.5;
    this.ringB.rotation.x = -time * 0.6;
    this.ringB.rotation.z = time * 0.85;

    // Color shifts from electric cyan -> fierce magenta-gold as Boss HP drops!
    const anger = 1.0 - bossHp;
    this.coreMat.emissive.setHSL(0.52 - anger * 0.42, 1.0, 0.58);
    this.coreMat.emissiveIntensity = 1.8 + bass * 2.4 + anger * 1.2;

    for (let i = 0; i < this.satellites.length; i++) {
      const angle = time * (0.9 + anger * 0.8) + (i / this.satellites.length) * Math.PI * 2;
      const r = 7.4 + Math.sin(time * 3 + i) * 0.4;
      this.satellites[i].position.set(
        Math.cos(angle) * r,
        Math.sin(angle) * r * 0.65,
        Math.sin(angle * 2) * 1.5
      );
      this.satellites[i].rotation.z = angle;
    }
  }
}
