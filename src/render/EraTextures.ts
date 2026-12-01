import * as THREE from 'three';

function makePixelTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx, w, h);

  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

export interface EraTextureSet {
  era2Block: THREE.CanvasTexture;
  era2BgBlock: THREE.CanvasTexture;
  era2Floor: THREE.CanvasTexture;
  era2Tower: THREE.CanvasTexture;
  era3Block: THREE.CanvasTexture;
  era3Floor: THREE.CanvasTexture;
}

let cached: EraTextureSet | null = null;

export function getEraTextures(): EraTextureSet {
  if (cached) return cached;

  // 1. Era 2 (1989 16-Bit): Crisp beveled Sonic/MegaMan-style arcade cyber brick!
  const era2Block = makePixelTexture(32, 32, (ctx) => {
    ctx.fillStyle = '#1b2468';
    ctx.fillRect(0, 0, 32, 32);
    // Bright gold/cyan top bevel highlight
    ctx.fillStyle = '#ffe055';
    ctx.fillRect(0, 0, 32, 3);
    ctx.fillStyle = '#48d8ff';
    ctx.fillRect(0, 3, 32, 2);
    // Side bevels
    ctx.fillStyle = '#3348b8';
    ctx.fillRect(2, 5, 28, 24);
    ctx.fillStyle = '#111644';
    ctx.fillRect(0, 29, 32, 3);
    ctx.fillRect(29, 3, 3, 29);
    // Inner panel + glowing pixel core
    ctx.fillStyle = '#233288';
    ctx.fillRect(6, 8, 20, 17);
    ctx.fillStyle = '#55eeff';
    ctx.fillRect(13, 13, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(15, 15, 2, 2);
    // Corner pixel rivets
    ctx.fillStyle = '#ffcf33';
    ctx.fillRect(4, 7, 2, 2);
    ctx.fillRect(26, 7, 2, 2);
    ctx.fillRect(4, 24, 2, 2);
    ctx.fillRect(26, 24, 2, 2);
  });

  // 2. Era 2 Background Depth-Layer Block (vibrant synth-violet arcade tile)
  const era2BgBlock = makePixelTexture(32, 32, (ctx) => {
    ctx.fillStyle = '#3c1878';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#ff66dd';
    ctx.fillRect(0, 0, 32, 3);
    ctx.fillStyle = '#6c34c4';
    ctx.fillRect(3, 5, 26, 23);
    ctx.fillStyle = '#230b4d';
    ctx.fillRect(0, 28, 32, 4);
    ctx.fillStyle = '#ffaaee';
    ctx.fillRect(12, 13, 8, 6);
  });

  // 3. Era 2 Clean Calm 16-Bit Checkered Arcade Ground (lets foreground pop!)
  const era2Floor = makePixelTexture(
    64,
    64,
    (ctx) => {
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#1c235a' : '#131842';
          ctx.fillRect(x * 16, y * 16, 16, 16);
        }
      }
    },
    180,
    5
  );

  // 4. Era 2 Subdued Distant 16-Bit Skyline Silhouette (soft muted window glints)
  const era2Tower = makePixelTexture(32, 64, (ctx) => {
    ctx.fillStyle = '#141236';
    ctx.fillRect(0, 0, 32, 64);
    ctx.fillStyle = '#252054';
    ctx.fillRect(0, 0, 32, 2);
    for (let y = 8; y < 56; y += 10) {
      for (let x = 6; x < 26; x += 8) {
        const lit = ((x * 5 + y * 11) % 7) === 0;
        ctx.fillStyle = lit ? '#6e5e8c' : '#1b1844';
        ctx.fillRect(x, y, 4, 4);
      }
    }
  });

  // 5. Era 3 (1997 PS1): Clean matte cyber-titanium panel with crisp cyan edge!
  const era3Block = makePixelTexture(64, 64, (ctx) => {
    ctx.fillStyle = '#221c4a';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#2d2662';
    ctx.fillRect(4, 10, 56, 48);
    // Crisp cyan top trim
    ctx.fillStyle = '#00d8f0';
    ctx.fillRect(0, 0, 64, 5);
    // Subtle dark recessed center
    ctx.fillStyle = '#171336';
    ctx.fillRect(10, 16, 44, 34);
    ctx.fillStyle = '#3878a8';
    ctx.fillRect(20, 31, 24, 4);
  });

  // 6. Era 3 Clean PS1 Wipeout 3-Lane Speedway Floor (subdued deck, clear lane lines!)
  const era3Floor = makePixelTexture(
    128,
    128,
    (ctx) => {
      ctx.fillStyle = '#0f1126';
      ctx.fillRect(0, 0, 128, 128);
      // Clean muted cyan lane dividers
      ctx.fillStyle = '#1e7898';
      ctx.fillRect(0, 4, 128, 3);
      ctx.fillRect(0, 42, 128, 2);
      ctx.fillRect(0, 84, 128, 2);
      ctx.fillRect(0, 121, 128, 3);
      // Subtle cross joints
      ctx.fillStyle = '#191d3c';
      ctx.fillRect(0, 0, 4, 128);
      ctx.fillRect(64, 0, 4, 128);
      // Subtle directional speed chevrons
      ctx.fillStyle = '#312b5e';
      for (const cy of [23, 63, 103]) {
        ctx.beginPath();
        ctx.moveTo(28, cy - 6);
        ctx.lineTo(42, cy);
        ctx.lineTo(28, cy + 6);
        ctx.lineTo(33, cy);
        ctx.closePath();
        ctx.fill();
      }
    },
    140,
    1
  );

  cached = {
    era2Block,
    era2BgBlock,
    era2Floor,
    era2Tower,
    era3Block,
    era3Floor
  };
  return cached;
}
