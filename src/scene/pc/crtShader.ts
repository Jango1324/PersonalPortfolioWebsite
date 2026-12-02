import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, ShaderMaterial, type Texture } from 'three';
import { prefersReducedMotion } from '../reducedMotion';

/** Screen aspect (4:3) and corner radius (fraction of height) — CLAUDE.md §3 "Power-on framing"
 * (Phase 2f): "the screen opening is 4:3 with rounded corners". Shared by the shader mask below
 * and the glass layer's alpha-mask texture so both layers cut the same rounded-rect shape. */
const SCREEN_ASPECT = 4 / 3;
const SCREEN_CORNER_RADIUS_FRACTION = 0.1;

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * CRT shader — CLAUDE.md §3 "Power on path": barrel curvature, scanlines,
 * a subtle RGB mask, a slow rolling band, and a corner vignette, all
 * computed on the canvas texture rather than baked into the 2D context —
 * phosphor glow comes "for free" from postprocessing's bloom picking up the
 * bright rendered text. `uPower` drives the dot -> line -> raster warm-up;
 * `uFlicker` is a 0..1 multiplier for boot/transition flicker (held at 1
 * once settled, per CLAUDE.md §3.5 "flicker only during boot/degauss").
 */
const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uPower;
  uniform float uFlicker;
  uniform float uBarrel;
  uniform float uOpacity;
  uniform float uAspect;
  uniform float uCornerRadius;
  varying vec2 vUv;

  vec2 barrel(vec2 uv) {
    vec2 c = uv - 0.5;
    float r2 = dot(c, c);
    c *= 1.0 + uBarrel * r2;
    return c + 0.5;
  }

  // Rounded-rect cutout for the screen opening — CLAUDE.md §3 "Power-on framing" (Phase 2f):
  // "the screen opening is 4:3 with rounded corners". Measured in height-relative units so the
  // radius reads the same regardless of the plane's own 4:3 aspect.
  float roundedRectMask(vec2 uv, float aspect, float radius) {
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 halfSize = vec2(0.5 * aspect, 0.5) - radius;
    vec2 d = abs(p) - halfSize;
    float dist = length(max(d, 0.0)) - radius;
    return dist;
  }

  void main() {
    if (roundedRectMask(vUv, uAspect, uCornerRadius) > 0.0) {
      discard;
    }

    vec2 uv = barrel(vUv);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    vec3 color = texture2D(uMap, uv).rgb;

    // Scanlines
    float scan = sin(uv.y * 900.0) * 0.5 + 0.5;
    color *= mix(0.86, 1.0, scan);

    // Subtle RGB mask (triad-ish column tint)
    float mask = mod(floor(uv.x * 480.0), 3.0);
    vec3 maskTint = vec3(1.0);
    if (mask < 1.0) maskTint = vec3(1.06, 0.95, 0.96);
    else if (mask < 2.0) maskTint = vec3(0.95, 1.06, 0.95);
    else maskTint = vec3(0.96, 0.95, 1.06);
    color *= mix(vec3(1.0), maskTint, 0.2);

    // Slow rolling brightness band
    float bandDist = abs(fract(uv.y - uTime * 0.06) - 0.5);
    float band = smoothstep(0.42, 0.0, bandDist);
    color *= 1.0 + band * 0.05;

    // Corner vignette
    vec2 vc = uv - 0.5;
    float vig = 1.0 - dot(vc, vc) * 0.85;
    color *= clamp(vig, 0.0, 1.0);

    // Boot/transition flicker
    color *= uFlicker;

    // Warm-up (dot -> line -> raster handled in the canvas draw itself; this just gates overall brightness)
    color *= uPower;

    gl_FragColor = vec4(color * uOpacity, 1.0);
  }
`;

export interface CrtScreenUniforms {
  setPower: (value: number) => void;
}

/**
 * Builds the CRT screen's `ShaderMaterial` (via `useMemo`, not `extend()`,
 * so no JSX-intrinsic type augmentation is needed) and drives its
 * time-based uniforms (rolling band, boot/transition flicker) every frame.
 */
export function useCrtScreenMaterial(map: Texture, warmupT: number, opacity: number): ShaderMaterial {
  const reduced = prefersReducedMotion();
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uMap: { value: map },
          uTime: { value: 0 },
          uPower: { value: 0 },
          uFlicker: { value: 1 },
          uBarrel: { value: 0.1 },
          uOpacity: { value: 1 },
          uAspect: { value: SCREEN_ASPECT },
          uCornerRadius: { value: SCREEN_CORNER_RADIUS_FRACTION },
        },
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
      }),
    [map],
  );

  const flickerSeed = useRef(0);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    material.uniforms.uTime.value = t;
    material.uniforms.uPower.value = warmupT;
    material.uniforms.uOpacity.value = opacity;
    if (reduced) {
      material.uniforms.uFlicker.value = 1;
      return;
    }
    // Gentle, mostly-steady flicker — never while the user is reading (CLAUDE.md §3.5).
    flickerSeed.current += delta;
    const noise = Math.sin(flickerSeed.current * 37.1) * Math.sin(flickerSeed.current * 11.3);
    material.uniforms.uFlicker.value = 1 - Math.max(0, noise) * 0.03;
  });

  return material;
}

let cachedScreenAlphaTexture: CanvasTexture | null = null;

/**
 * Rounded-rect alpha mask (opaque inside, transparent outside) matching the
 * CRT shader's own rounded-4:3 cutout above, so the glass layer — a plain
 * `meshPhysicalMaterial`, not a custom shader — gets the same cutout via
 * `alphaMap` rather than needing its own shader. Cached at module scope
 * since the shape never changes.
 */
export function getCrtGlassAlphaTexture(): CanvasTexture {
  if (cachedScreenAlphaTexture) return cachedScreenAlphaTexture;
  const height = 256;
  const width = Math.round(height * SCREEN_ASPECT);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, height * SCREEN_CORNER_RADIUS_FRACTION);
  ctx.fill();
  cachedScreenAlphaTexture = new CanvasTexture(canvas);
  return cachedScreenAlphaTexture;
}
