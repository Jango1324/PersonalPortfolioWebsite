import { useEffect, useRef } from 'react';
import { SpotLight as DreiSpotLight } from '@react-three/drei';
import type { Object3D, SpotLight as SpotLightImpl } from 'three';

const KEY_POSITION: [number, number, number] = [0, 1.7, 0.95];
const KEY_TARGET: [number, number, number] = [0, 0.2, 0.08];
const RIM_LEFT_POSITION: [number, number, number] = [-0.75, 0.55, -0.75];
const RIM_RIGHT_POSITION: [number, number, number] = [0.75, 0.55, -0.75];

interface LightingProps {
  /** 0 → off, flickers then holds at 1 — CLAUDE.md §3 "Entrance". */
  keyIntensity: number;
  /** 0 → invisible, fades up to 1 as the PC settles — drives both rims together. */
  rimIntensity: number;
  /** 0 → idle, 1 → fully exploded. The camera moves well away from the key's fixed position
   * during "Open it up", so the volumetric beam mesh (sized for the idle framing) fades out
   * rather than drifting oddly through the exploded-view frame. */
  explode: number;
}

/**
 * "Top spotlight + rim" lighting — CLAUDE.md §3.5: one hard warm-white key
 * directly above the PC (tipped slightly forward) with a genuinely visible
 * volumetric beam, two crisp cool-white rims from behind-left/behind-right,
 * and no fill beyond a hair of ambient so shadow sides stay near-black
 * while still keeping their form via self-shadowing. Deliberately
 * desaturated — the only colour anywhere in the frame comes from the PC's
 * own emissive LEDs (and the CRT, once rendered).
 *
 * The volumetric beam uses drei's `<SpotLight volumetric>` helper (a
 * shader-based cone, not a flat `meshBasicMaterial` mesh) specifically
 * because a plain mesh cone was tried in Phases 2c/2d and read as a solid
 * camera-facing wedge from most angles — the shader's angle/attenuation
 * falloff avoids that failure mode.
 */
export default function Lighting({ keyIntensity, rimIntensity, explode }: LightingProps) {
  const keyRef = useRef<SpotLightImpl>(null);
  const keyTargetRef = useRef<Object3D>(null);

  useEffect(() => {
    if (keyRef.current && keyTargetRef.current) {
      keyRef.current.target = keyTargetRef.current;
    }
  }, []);

  return (
    <>
      {/* Key: hard warm-white (~4000K) spotlight from directly above, tipped slightly forward,
          with a visible volumetric beam. Flickers on then holds steady during the entrance. */}
      <DreiSpotLight
        ref={keyRef}
        position={KEY_POSITION}
        angle={0.32}
        penumbra={0.25}
        intensity={keyIntensity * 9}
        distance={2}
        decay={1.3}
        color="#fff1e0"
        opacity={keyIntensity * 0.05 * (1 - explode)}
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

      {/* Rim ×2: crisp cool-white (~6500K), no colour tint, tracing the silhouette on both sides */}
      <pointLight position={RIM_LEFT_POSITION} intensity={rimIntensity * 0.5} distance={1.8} decay={1.6} color="#dbe8ff" />
      <pointLight position={RIM_RIGHT_POSITION} intensity={rimIntensity * 0.5} distance={1.8} decay={1.6} color="#dbe8ff" />

      {/* No separate fill — just enough ambient that the shadow side keeps its form, not pure black */}
      <ambientLight intensity={0.025} />
    </>
  );
}
