import { useEffect, useRef } from 'react';
import type { Object3D, SpotLight as SpotLightImpl } from 'three';

/**
 * Key from front-left-above — a soft product-shot key, not a hard spot with a
 * visible beam (CLAUDE.md §3.5 "Lighting recipe", Phase 2h). No volumetric
 * cone mesh/geometry exists anywhere in the scene: a wide angle + full
 * penumbra on an ordinary (non-`volumetric`) `SpotLight` gives a soft,
 * gradient falloff across the plastic without ever rendering as a visible
 * shaft of light through the void. Position/target carried over from Phase
 * 2f/2g's tuning (clear of the editorial text block, aimed at the CRT/
 * tower's own mid-height so the falloff toward the base stays gradual).
 */
const KEY_POSITION: [number, number, number] = [-1.34, 1.23, 0.7];
const KEY_TARGET: [number, number, number] = [0, 0.27, 0.08];

/** Rims are asymmetric: a strong one from behind-right, a weaker one from behind-left — CLAUDE.md
 * §3.5 "Lighting recipe". Crisp (narrow, low-penumbra) so they trace the silhouette's edges
 * rather than washing it. */
const RIM_BACK_LEFT_POSITION: [number, number, number] = [-0.75, 0.55, -0.75];
const RIM_BACK_RIGHT_POSITION: [number, number, number] = [0.75, 0.55, -0.75];
const RIM_BACK_LEFT_FACTOR = 0.32;
const RIM_BACK_RIGHT_FACTOR = 0.62;

interface LightingProps {
  /** 0 → off, flickers then holds at 1 — CLAUDE.md §3 "Entrance". */
  keyIntensity: number;
  /** 0 → invisible, fades up to 1 as the PC settles — drives both rims together. */
  rimIntensity: number;
  /** 0 → idle, 1 → case fully open. The idle recipe dims as the interior's own fill
   * (InteriorLighting.tsx) fades up in its place — CLAUDE.md §3 "Open it up path". */
  caseOpen: number;
}

/**
 * "Product-shot" lighting — CLAUDE.md §3.5 (Phase 2h polish): a soft warm key
 * from front-left-above with no visible beam geometry anywhere, a crisp cool
 * rim from back-right (strong) and a weaker one from back-left, and a very
 * dim fill so shadow sides read a soft gradient toward the bottom rather than
 * falling to a hard black or showing a hot spot. Deliberately desaturated —
 * the only colour anywhere in the frame comes from the PC's own emissive LEDs
 * (and the CRT, once rendered). The CRT glass itself stays excluded from the
 * key light's layer (`NO_KEY_LIGHT_LAYER` in `pc/constants.ts`, applied on
 * the glass mesh in `CRT.tsx`) so it never picks up a glare arc.
 */
export default function Lighting({ keyIntensity, rimIntensity, caseOpen }: LightingProps) {
  const keyRef = useRef<SpotLightImpl>(null);
  const keyTargetRef = useRef<Object3D>(null);

  useEffect(() => {
    if (keyRef.current && keyTargetRef.current) {
      keyRef.current.target = keyTargetRef.current;
    }
  }, []);

  // The idle recipe dims as the interior's own soft cool-white fill (InteriorLighting.tsx) fades
  // up in its place — CLAUDE.md §3 "Open it up path" (Phase 6). Reverses automatically on "Close
  // it up" since it's driven by the same `caseOpen` scalar.
  const idleFactor = 1 - caseOpen * 0.85;

  return (
    <>
      {/* Key: soft warm-white (~4000K) light from front-left-above. Wide angle + full penumbra
          so it reads as a broad, gradient wash rather than a hard-edged cone — no `volumetric`
          prop, no beam mesh, nothing passes through the CRT or the case. */}
      <spotLight
        ref={keyRef}
        position={KEY_POSITION}
        angle={0.78}
        penumbra={1}
        intensity={keyIntensity * 9 * idleFactor}
        distance={0}
        decay={1.1}
        color="#fff1e0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-radius={4}
      />
      <object3D ref={keyTargetRef} position={KEY_TARGET} />

      {/* Rim ×2: crisp cool-white (~6500K), no colour tint — strong from behind-right, weaker
          from behind-left, tracing the silhouette asymmetrically. */}
      <pointLight
        position={RIM_BACK_LEFT_POSITION}
        intensity={rimIntensity * RIM_BACK_LEFT_FACTOR * idleFactor}
        distance={1.8}
        decay={1.6}
        color="#dbe8ff"
      />
      <pointLight
        position={RIM_BACK_RIGHT_POSITION}
        intensity={rimIntensity * RIM_BACK_RIGHT_FACTOR * idleFactor}
        distance={1.8}
        decay={1.6}
        color="#dbe8ff"
      />

      {/* Very dim fill — just enough that shadow sides keep their form via self-shadowing
          instead of falling to pure black, without flattening the key/rim falloff. */}
      <ambientLight intensity={0.03} />
    </>
  );
}
