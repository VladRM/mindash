export const POST_COMPOSITE_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const POST_COMPOSITE_FRAGMENT = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform sampler2D tScene;
uniform vec2 uResolution;
uniform float uTime;
uniform float uEra;          // 1..6 (effective visual era)
uniform float uBass;         // 0..1 FFT bass energy
uniform float uBeatPhase;    // 0..1
uniform float uProgress;     // 0..1 level progress
uniform float uChrono;       // 0..1 Era 5 bullet-time intensity
uniform float uMorphFlash;   // 0..1 flash/glitch during era transition or death
uniform float uRiftSplitX;   // 0..1 Era 6 live Quantum Rift boundary
uniform float uQuantumRetro; // 0 = modern primary, 1 = retro primary
uniform float uViewportTilt; // radians for Era 6 subtle reality tilt

float hash12(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// 4x4 Bayer ordered dithering for authentic 1997 PS1 era
float bayer4x4(vec2 pos) {
  int x = int(mod(pos.x, 4.0));
  int y = int(mod(pos.y, 4.0));
  int idx = y * 4 + x;
  if (idx == 0) return 0.0 / 16.0;
  if (idx == 1) return 8.0 / 16.0;
  if (idx == 2) return 2.0 / 16.0;
  if (idx == 3) return 10.0 / 16.0;
  if (idx == 4) return 12.0 / 16.0;
  if (idx == 5) return 4.0 / 16.0;
  if (idx == 6) return 14.0 / 16.0;
  if (idx == 7) return 6.0 / 16.0;
  if (idx == 8) return 3.0 / 16.0;
  if (idx == 9) return 11.0 / 16.0;
  if (idx == 10) return 1.0 / 16.0;
  if (idx == 11) return 9.0 / 16.0;
  if (idx == 12) return 15.0 / 16.0;
  if (idx == 13) return 7.0 / 16.0;
  if (idx == 14) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

vec2 crtCurve(vec2 uv, float strength) {
  vec2 cc = uv - 0.5;
  float dist = dot(cc, cc) * strength;
  return uv + cc * dist * (1.0 + dist);
}

vec3 sampleGlow(vec2 uv, float radius, float threshold) {
  vec2 texel = radius / uResolution;
  vec3 acc = vec3(0.0);
  // 8-tap directional + diagonal bloom kernel
  vec2 dirs[8];
  dirs[0] = vec2( 1.0,  0.0);
  dirs[1] = vec2(-1.0,  0.0);
  dirs[2] = vec2( 0.0,  1.0);
  dirs[3] = vec2( 0.0, -1.0);
  dirs[4] = vec2( 0.7,  0.7);
  dirs[5] = vec2(-0.7,  0.7);
  dirs[6] = vec2( 0.7, -0.7);
  dirs[7] = vec2(-0.7, -0.7);

  for (int i = 0; i < 8; i++) {
    vec3 s1 = texture2D(tScene, uv + dirs[i] * texel).rgb;
    vec3 s2 = texture2D(tScene, uv + dirs[i] * texel * 2.4).rgb;
    float l1 = dot(s1, vec3(0.299, 0.587, 0.114));
    float l2 = dot(s2, vec3(0.299, 0.587, 0.114));
    acc += s1 * smoothstep(threshold, threshold + 0.35, l1) * 0.65;
    acc += s2 * smoothstep(threshold, threshold + 0.35, l2) * 0.35;
  }
  return acc * 0.18;
}

vec3 shadeEra1CRT(vec2 uv, float glitchBleed) {
  vec2 cuv = crtCurve(uv, 0.24);
  if (cuv.x < 0.0 || cuv.x > 1.0 || cuv.y < 0.0 || cuv.y > 1.0) {
    return vec3(0.008, 0.015, 0.01);
  }

  // Pixelate to crisp 1978 CRT raster
  vec2 pixRes = vec2(240.0, 135.0);
  vec2 puv = (floor(cuv * pixRes) + 0.5) / pixRes;

  vec3 raw = texture2D(tScene, puv).rgb;
  float lum = dot(raw, vec3(0.299, 0.587, 0.114));

  // Crisp 1-bit phosphor quantization + slight phosphor halo
  float q = smoothstep(0.17, 0.29, lum);
  vec3 phosphor = mix(vec3(0.015, 0.045, 0.022), vec3(0.25, 1.0, 0.45), q);
  // Subtle green phosphor bloom
  vec3 halo = sampleGlow(puv, 3.0, 0.25);
  float haloLum = dot(halo, vec3(0.33));
  phosphor += vec3(0.12, 0.65, 0.28) * haloLum * 0.55;

  // Scanlines
  float scan = 0.84 + 0.16 * sin(cuv.y * 135.0 * 3.14159 * 2.0);
  phosphor *= scan;

  // Climax RGB color bleed foreshadowing Era 2!
  if (glitchBleed > 0.01) {
    float shift = glitchBleed * 0.014 * sin(uTime * 35.0 + cuv.y * 20.0);
    vec3 rgbRaw = vec3(
      texture2D(tScene, puv + vec2(shift, 0.0)).r,
      texture2D(tScene, puv).g,
      texture2D(tScene, puv - vec2(shift, 0.0)).b
    );
    phosphor = mix(phosphor, rgbRaw * 1.15, glitchBleed * 0.72);
  }

  // Curved bezel vignette
  vec2 vig = cuv * (1.0 - cuv);
  float v = pow(clamp(vig.x * vig.y * 16.0, 0.0, 1.0), 0.25);
  return phosphor * v;
}

vec3 shadeEra2Retro(vec2 uv) {
  vec2 pixRes = vec2(420.0, 236.0);
  vec2 puv = (floor(uv * pixRes) + 0.5) / pixRes;
  vec3 col = texture2D(tScene, puv).rgb;
  // 16-bit palette quantization (12 levels per channel) + vibrant arcade boost
  col = floor(col * 12.0 + 0.5) / 12.0;
  col = pow(max(col, vec3(0.0)), vec3(0.95)) * 1.06;
  // Subtle arcade scanline
  float scan = 0.93 + 0.07 * sin(uv.y * 236.0 * 3.14159 * 2.0);
  return col * scan;
}

vec3 shadeEra3PS1(vec2 uv) {
  // Subtle PS1 320p scaling + Bayer ordered dithering + 5-bit RGB quantization
  vec2 pixRes = vec2(512.0, 288.0);
  vec2 puv = (floor(uv * pixRes) + 0.5) / pixRes;
  vec3 col = texture2D(tScene, puv).rgb;

  float dither = (bayer4x4(gl_FragCoord.xy) - 0.5) / 14.0;
  col = floor(clamp(col + dither, 0.0, 1.0) * 18.0 + 0.5) / 18.0;

  // Slight composite chroma bleed
  float r = texture2D(tScene, puv + vec2(0.0018, 0.0)).r;
  col.r = mix(col.r, r, 0.25);
  return col;
}

vec3 shadeEra4Hyperglass(vec2 uv) {
  float ca = (0.0015 + uBass * 0.0055);
  vec2 dir = uv - 0.5;
  vec3 col = vec3(
    texture2D(tScene, uv + dir * ca).r,
    texture2D(tScene, uv).g,
    texture2D(tScene, uv - dir * ca).b
  );
  vec3 bloom = sampleGlow(uv, 4.5 + uBass * 4.0, 0.42);
  col += bloom * (1.25 + uBass * 0.7);

  // Subtle glossy vignette
  float v = 1.0 - dot(dir, dir) * 0.45;
  return col * v;
}

vec3 shadeEra5Singularity(vec2 uv) {
  vec2 dir = uv - 0.5;
  float dist = length(dir);

  // Radial speed-zoom micro-blur + bass chromatic split
  float ca = 0.002 + uBass * 0.007 + uChrono * 0.006;
  vec3 col = vec3(
    texture2D(tScene, uv + dir * ca).r,
    texture2D(tScene, uv).g,
    texture2D(tScene, uv - dir * ca).b
  );

  // Subtle radial streak on bass drops
  if (uBass > 0.25) {
    vec3 streak = texture2D(tScene, uv - dir * 0.012 * uBass).rgb;
    col = mix(col, streak, 0.16 * uBass);
  }

  // Lush HDR anamorphic bloom
  vec3 bloom = sampleGlow(uv, 6.0 + uBass * 5.0, 0.38);
  col += bloom * (1.45 + uBass * 0.8);

  // Chrono-Focus Bullet-Time lens ripple!
  if (uChrono > 0.01) {
    float ring = exp(-abs(dist - 0.36) * 28.0);
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 coolTint = vec3(0.45, 0.85, 1.0) * luma * 1.15;
    float outerMask = smoothstep(0.24, 0.52, dist);
    col = mix(col, coolTint, uChrono * outerMask * 0.65);
    col += vec3(0.35, 0.95, 1.0) * ring * uChrono * 0.85;
  }

  // Filmic ACES-like tone curve
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  float v = 1.0 - dot(dir, dir) * 0.38;
  return col * v;
}

void main() {
  vec2 uv = vUv;

  // Era 6 subtle dynamic viewport tilt / fourth-wall tremor
  if (abs(uViewportTilt) > 0.0005) {
    vec2 c = uv - 0.5;
    float s = sin(uViewportTilt);
    float co = cos(uViewportTilt);
    c = mat2(co, -s, s, co) * c * 1.03;
    uv = c + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      gl_FragColor = vec4(0.02, 0.02, 0.03, 1.0);
      return;
    }
  }

  // Horizontal glitch tear during morph flashes
  if (uMorphFlash > 0.02) {
    float band = floor(uv.y * 28.0);
    float n = hash12(vec2(band, floor(uTime * 30.0)));
    if (n > 0.62) {
      uv.x += (n - 0.8) * 0.14 * uMorphFlash;
    }
  }

  vec3 finalCol = vec3(0.0);

  if (uEra < 1.5) {
    // Era 1 climax starts bleeding RGB past 82% progress!
    float climaxBleed = smoothstep(0.82, 0.99, uProgress);
    finalCol = shadeEra1CRT(uv, climaxBleed);
  } else if (uEra < 2.5) {
    finalCol = shadeEra2Retro(uv);
  } else if (uEra < 3.5) {
    finalCol = shadeEra3PS1(uv);
  } else if (uEra < 4.5) {
    finalCol = shadeEra4Hyperglass(uv);
  } else if (uEra < 5.5) {
    finalCol = shadeEra5Singularity(uv);
  } else {
    // ERA 6 PARADOX: LIVE DUAL-SHADER QUANTUM RIFT SPLIT-SCREEN!
    float jag = (hash12(vec2(floor(uv.y * 55.0), floor(uTime * 24.0))) - 0.5) * 0.018;
    float split = uRiftSplitX + jag;

    // Left of split = 1978 1-Bit CRT, Right of split = 2026 Singularity Hyper-Shader!
    // When player shifts into retro phase, split sweeps right so retro covers the world;
    // in modern phase, split sweeps left so 2026 hyper-shader dominates while a sliver of 1978 always haunts the edge!
    bool isRetroPixel = uv.x < split;
    if (isRetroPixel) {
      finalCol = shadeEra1CRT(uv, 0.08);
    } else {
      finalCol = shadeEra5Singularity(uv);
    }

    // Crackling neon-white plasma tear along the Quantum Rift boundary!
    float riftDist = abs(uv.x - split);
    float riftCore = exp(-riftDist * 190.0);
    float riftGlow = exp(-riftDist * 32.0);
    finalCol += vec3(0.3, 0.95, 1.0) * riftGlow * 0.65;
    finalCol += vec3(1.0, 1.0, 1.0) * riftCore * 1.4;
  }

  // Morph / death bright flash overlay
  finalCol += vec3(0.85, 0.95, 1.0) * uMorphFlash * 0.45;

  gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
}
`;
