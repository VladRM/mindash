export const AURORA_SKY_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const AURORA_SKY_FRAGMENT = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform float uEra;
uniform float uBass;
uniform float uBeatPhase;
uniform float uProgress;
uniform float uChrono;
uniform float uQuantumRetro;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.05;
    a *= 0.5;
  }
  return v;
}

vec3 renderEra1(vec2 uv) {
  // Stark 1978 phosphor dark void + subtle oscilloscope waveform
  vec3 col = vec3(0.01, 0.03, 0.015);
  float wave = 0.5 + 0.03 * sin(uv.x * 28.0 + uTime * 8.0) * (0.4 + uBass * 2.2);
  float line = smoothstep(0.008, 0.0, abs(uv.y - wave));
  col += vec3(0.12, 0.42, 0.20) * line * 0.45;
  return col;
}

vec3 renderEra2(vec2 uv) {
  // 1989 Clean 16-Bit Twilight Arcade Sky (serene deep indigo -> plum -> warm muted dusk)
  float bandedY = floor(uv.y * 16.0) / 16.0;
  vec3 topCol = vec3(0.05, 0.06, 0.20);
  vec3 midCol = vec3(0.15, 0.09, 0.30);
  vec3 horCol = vec3(0.38, 0.16, 0.30);
  vec3 col = mix(horCol, midCol, smoothstep(0.06, 0.45, bandedY));
  col = mix(col, topCol, smoothstep(0.42, 0.94, bandedY));

  // Subtle distant pixel stars in upper twilight sky
  vec2 starGrid = floor(uv * vec2(110.0, 62.0));
  float s = hash(starGrid);
  if (s > 0.988 && uv.y > 0.52) {
    float twinkle = 0.5 + 0.5 * sin(uTime * 4.5 + s * 100.0);
    col += vec3(0.85, 0.84, 0.72) * twinkle * 0.45;
  }

  // Tasteful small retro sunset sun tucked cleanly in upper-right sky
  vec2 sunPos = vec2(0.78, 0.64);
  float d = length((uv - sunPos) * vec2(1.77, 1.0));
  if (d < 0.11) {
    float cut = uv.y < 0.62 ? step(0.34, fract(uv.y * 42.0)) : 1.0;
    vec3 sunCol = mix(vec3(0.82, 0.30, 0.38), vec3(0.95, 0.72, 0.36), clamp((uv.y - 0.54) * 5.0, 0.0, 1.0));
    col = mix(col, sunCol, cut * 0.85);
  }
  col += vec3(0.75, 0.32, 0.35) * exp(-d * 9.0) * 0.22;

  return col;
}

vec3 renderEra3(vec2 uv) {
  // 1997 Clean PS1 Foggy Cyber-Night (deep slate-navy -> moody indigo -> cool cyan mist)
  vec3 top = vec3(0.03, 0.04, 0.13);
  vec3 mid = vec3(0.08, 0.09, 0.24);
  vec3 fog = vec3(0.07, 0.18, 0.30);
  vec3 col = mix(fog, mid, smoothstep(0.18, 0.54, uv.y));
  col = mix(col, top, smoothstep(0.50, 0.95, uv.y));

  // Clean subtle receding perspective horizon grid (no blinding sky glare!)
  if (uv.y < 0.44) {
    float depth = 1.0 / max(0.03, 0.45 - uv.y);
    float gx = abs(fract((uv.x - 0.5) * depth * 1.4 + uTime * 0.12) - 0.5);
    float gz = abs(fract(depth * 0.45 - uTime * 2.2) - 0.5);
    float grid = smoothstep(0.06, 0.0, min(gx, gz));
    col += vec3(0.0, 0.65, 0.82) * grid * smoothstep(0.44, 0.08, uv.y) * 0.22;
  }

  float horizonGlow = exp(-abs(uv.y - 0.44) * 24.0);
  col += vec3(0.12, 0.55, 0.75) * horizonGlow * (0.28 + uBass * 0.22);
  return col;
}

vec3 renderEra4(vec2 uv) {
  // 2009 Hyperglass sleek midnight & sweeping club beams
  vec3 col = mix(vec3(0.06, 0.02, 0.12), vec3(0.02, 0.02, 0.07), uv.y);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float angle = sin(uTime * (0.7 + fi * 0.25) + fi * 2.1) * 0.65;
    vec2 origin = vec2(0.2 + fi * 0.3, 0.05);
    vec2 p = uv - origin;
    float proj = abs(p.x * cos(angle) - p.y * sin(angle));
    float beam = exp(-proj * 18.0) * smoothstep(0.0, 0.5, uv.y);
    vec3 beamCol = i == 1 ? vec3(0.0, 0.85, 1.0) : vec3(1.0, 0.18, 0.62);
    col += beamCol * beam * (0.28 + uBass * 0.45);
  }
  return col;
}

vec3 renderEra5(vec2 uv) {
  // 2026 Singularity: Flowing FBM volumetric aurora + radiant Singularity core
  vec3 col = mix(vec3(0.02, 0.03, 0.09), vec3(0.01, 0.015, 0.04), uv.y);

  // Flowing Aurora curtains
  vec2 p = vec2(uv.x * 3.2 - uTime * 0.14, uv.y * 2.1);
  float n1 = fbm(p + vec2(0.0, fbm(p * 1.4 + uTime * 0.1)));
  float curtain = smoothstep(0.35, 0.82, n1) * smoothstep(0.12, 0.75, uv.y) * smoothstep(1.0, 0.55, uv.y);
  vec3 auroraA = vec3(0.08, 0.92, 0.96);
  vec3 auroraB = vec3(0.68, 0.22, 1.0);
  vec3 auroraC = vec3(1.0, 0.32, 0.58);
  vec3 aCol = mix(auroraA, auroraB, smoothstep(0.25, 0.75, uv.x));
  aCol = mix(aCol, auroraC, uBass * 0.7);
  col += aCol * curtain * (0.65 + uBass * 0.9);

  // Distant Singularity black-hole sun with volumetric god-rays
  vec2 corePos = vec2(0.66, 0.56);
  vec2 diff = (uv - corePos) * vec2(1.77, 1.0);
  float dist = length(diff);
  float angle = atan(diff.y, diff.x);
  float rays = 0.5 + 0.5 * sin(angle * 12.0 + uTime * 1.2) * sin(angle * 7.0 - uTime * 0.9);
  float halo = exp(-dist * 5.2) * (0.55 + rays * 0.45 + uBass * 0.7);
  col += mix(vec3(0.35, 0.85, 1.0), vec3(1.0, 0.55, 0.85), rays) * halo * 0.75;

  // Dark event horizon center with bright accretion rim
  float rim = exp(-abs(dist - 0.11) * 48.0);
  col += vec3(1.0, 0.92, 0.8) * rim * (1.1 + uBass);
  if (dist < 0.105) {
    col *= smoothstep(0.085, 0.105, dist);
  }

  // Chrono-focus cool violet-cyan tint
  col = mix(col, vec3(0.12, 0.35, 0.55) * (0.4 + dot(col, vec3(0.33))), uChrono * 0.55);
  return col;
}

void main() {
  vec3 col = vec3(0.0);
  if (uEra < 1.5) {
    col = renderEra1(vUv);
  } else if (uEra < 2.5) {
    col = renderEra2(vUv);
  } else if (uEra < 3.5) {
    col = renderEra3(vUv);
  } else if (uEra < 4.5) {
    col = renderEra4(vUv);
  } else if (uEra < 5.5) {
    col = renderEra5(vUv);
  } else {
    // Era 6 Paradox: blends 2026 Singularity sky with glitching reality veins
    vec3 modernSky = renderEra5(vUv);
    vec3 retroSky = renderEra1(vUv);
    col = mix(modernSky, retroSky, uQuantumRetro * 0.65);
    float pulse = exp(-abs(vUv.y - 0.5) * 14.0) * (0.2 + uBass * 0.6);
    col += vec3(0.95, 0.95, 1.0) * pulse * 0.35;
  }

  gl_FragColor = vec4(col, 1.0);
}
`;
