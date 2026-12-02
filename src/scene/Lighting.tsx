import { useEffect, useRef } from 'react';
import { SpotLight as DreiSpotLight } from '@react-three/drei';
import type { Object3D, PointLight, SpotLight as SpotLightImpl } from 'three';

/**
 * Key from front-left — so it actually lights the front faces of the tower,
 * CRT bezel and keyboard with a clear light→shadow falloff, rather than
 * raking down from above with little on the front faces to show for it
 * (CLAUDE.md §3 "Cinematic lighting", Phase 2f repositioning). Tuned to
 * ~35° up / ~65° to the side rather than the initial ~55°/~45° target:
 * at this camera's framing (`sceneConstants.ts`) and the headline's screen
 * position (`Landing.module.css` `.topGroup`), a steeper/more-overhead
 * angle re-projects the beam's own path back through the text block —
 * verified by projecting the light→target segment through the actual
 * camera matrix at 1440×900 rather than eyeballing it. This is the nearest
 * angle to the original target that stays clear of the text the whole way
 * down (CLAUDE.md §3 "Layout": "never passing behind the text").
 */
const KEY_POSITION: [number, number, number] = [-1.34, 1.23, 0.7];
const KEY_TARGET: [number, number, number] = [0, 0.2, 0.08];
/** Beam length — exactly the light-to-target distance so the visible volumetric cone fades out
 * at the PC rather than overshooting into the void beyond it. */
const KEY_BEAM_DISTANCE = 1.8;

/** Rims are asymmetric: a strong one from behind-right, a weaker one from behind-left — CLAUDE.md
 * §3.5 "Lighting recipe" (Phase 2f), replacing the identical pair from Phase 2e-A. */
const RIM_BACK_LEFT_POSITION: [number, number, number] = [-0.75, 0.55, -0.75];
const RIM_BACK_RIGHT_POSITION: [number, number, number] = [0.75, 0.55, -0.75];
const RIM_BACK_LEFT_FACTOR = 0.32;
const RIM_BACK_RIGHT_FACTOR = 0.62;

/** Tiny warm bounce under the keyboard so its underside/the void just beneath it doesn't cut
 * hard to black — CLAUDE.md §3 "Cinematic lighting" (Phase 2f). Keyboard sits at roughly
 * [-0.13, 0, 0.3] — see `pcBounds.ts`'s `KEYBOARD_X`/`KEYBOARD_Z`. */
const KEYBOARD_BOUNCE_POSITION: [number, number, number] = [-0.13, 0.02, 0.3];

interface LightingProps {
  /** 0 → off, flickers then holds at 1 — CLAUDE.md §3 "Entrance". */
  keyIntensity: number;
  /** 0 → invisible, fades up to 1 as the PC settles — drives both rims together. */
  rimIntensity: number;
  /** 0 → idle, 1 → fully exploded. The camera moves well away from the key's fixed position
   * during "Open it up", so the volumetric beam mesh (sized for the idle framing) fades out
   * rather than drifting oddly through the exploded-view frame. */
  explode: number;
  /** 0 → idle, 1 → CRT fully powered + camera dollied in. The power-on dolly ends up extremely
   * close to the key light's own beam geometry (CLAUDE.md §3 "Power-on framing"'s tight CRT
   * zoom), which reproduced the volumetric-cone-as-a-solid-wedge failure mode (CLAUDE.md §3.5
   * "Key" — a recurring bug across Phases 2c/2d/2e-A, this time from the close-up camera angle
   * rather than the exploded one) — so the beam fades out during the dolly too, same as it
   * already does for `explode`. */
  power: number;
}

/**
 * "Top spotlight + rim" lighting — CLAUDE.md §3.5 (Phase 2f repositioning):
 * one hard warm-white key from front-left (~45° side, ~55° up) with a
 * genuinely visible volumetric beam, two asymmetric crisp cool-white rims
 * (strong behind-right, weaker behind-left), a tiny warm bounce under the
 * keyboard, and no fill beyond a hair of ambient so shadow sides stay
 * near-black while still keeping their form via self-shadowing.
 * Deliberately desaturated — the only colour anywhere in the frame comes
 * from the PC's own emissive LEDs (and the CRT, once rendered). The CRT
 * glass itself is excluded from this key light entirely (`NO_KEY_LIGHT_LAYER`
 * in `pc/constants.ts`, applied on the glass mesh in `CRT.tsx`) so it never
 * picks up a hot specular glare — only the `<Environment>` IBL.
 *
 * The volumetric beam uses drei's `<SpotLight volumetric>` helper (a
 * shader-based cone, not a flat `meshBasicMaterial` mesh) specifically
 * because a plain mesh cone was tried in Phases 2c/2d and read as a solid
 * camera-facing wedge from most angles — the shader's angle/attenuation
 * falloff avoids that failure mode.
 */
export default function Lighting({ keyIntensity, rimIntensity, explode, power }: LightingProps) {
  const keyRef = useRef<SpotLightImpl>(null);
  const keyTargetRef = useRef<Object3D>(null);
  const bounceRef = useRef<PointLight>(null);

  useEffect(() => {
    if (keyRef.current && keyTargetRef.current) {
      keyRef.current.target = keyTargetRef.current;
    }
  }, []);

  // The idle recipe dims as the teardown's own "inspection-table" lighting (ExplodeLighting.tsx)
  // fades up in its place — CLAUDE.md §3 "Open it up path" (Phase 2f): "idle lights dim, then a
  // large soft white overhead softbox fades up". Reverses automatically on Reassemble since it's
  // driven by the same `explode` scalar.
  const idleFactor = 1 - explode * 0.85;

  return (
    <>
      {/* Key: hard warm-white (~4000K) spotlight from front-left, with a visible volumetric
          beam clipped to the light-to-target distance. Flickers on then holds steady during the
          entrance. */}
      <DreiSpotLight
        ref={keyRef}
        position={KEY_POSITION}
        angle={0.32}
        penumbra={0.25}
        intensity={keyIntensity * 9 * idleFactor}
        distance={KEY_BEAM_DISTANCE}
        decay={1.3}
        color="#fff1e0"
        opacity={keyIntensity * 0.05 * (1 - explode) * (1 - power)}
        attenuation={18}
        anglePower={7}
        radiusTop={0.015}
        radiusBottom={0.16}
        volumetric
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-radius={3}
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

      {/* Tiny warm bounce under the keyboard — fades in with the key, never on its own. */}
      <pointLight
        ref={bounceRef}
        position={KEYBOARD_BOUNCE_POSITION}
        intensity={keyIntensity * 0.12 * idleFactor}
        distance={0.45}
        decay={2}
        color="#ffcf9e"
      />

      {/* No separate fill — just enough ambient that the shadow side keeps its form, not pure black */}
      <ambientLight intensity={0.025} />
    </>
  );
}
