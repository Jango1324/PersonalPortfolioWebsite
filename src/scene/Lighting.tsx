import { useEffect, useMemo, useRef } from 'react';
import type { Object3D, SpotLight as SpotLightImpl } from 'three';
import { DoubleSide, Quaternion, Vector3 } from 'three';

const KEY_POSITION: [number, number, number] = [-0.7, 1.75, 0.9];
const KEY_TARGET: [number, number, number] = [0, 0.22, 0.05];
const RIM_POSITION: [number, number, number] = [0.6, 0.6, -0.8];

const UP = new Vector3(0, 1, 0);

/** Orientation + length for a mesh running between two points — used for the volumetric key-light cone. */
function segmentBetween(from: Vector3, to: Vector3) {
  const dir = to.clone().sub(from);
  const length = dir.length();
  const quaternion = new Quaternion().setFromUnitVectors(UP, dir.clone().normalize());
  const midpoint = from.clone().add(to).multiplyScalar(0.5);
  return { midpoint, quaternion, length };
}

interface LightingProps {
  /** 0 → off, flickers then holds at 1 — CLAUDE.md §3 "Entrance". */
  keyIntensity: number;
  /** 0 → invisible, fades up to 1 as the PC settles. */
  rimIntensity: number;
}

/**
 * "Studio noir" lighting — CLAUDE.md §3.5: one hard warm-white key spotlight
 * (~4000K) with a faint volumetric cone, a crisp cool-white rim (~6500K)
 * from behind-right, and an extremely low fill. Deliberately desaturated —
 * the only colour anywhere in the frame comes from the PC's own emissive
 * LEDs (and later the CRT), never from a tinted light. No green rim, no
 * coloured ambient wash; both existed in an earlier "phosphor green" pass
 * and are gone. `keyIntensity`/`rimIntensity` are driven by the entrance
 * timeline (`usePcEntrance`) — both sit at 1 once settled.
 */
export default function Lighting({ keyIntensity, rimIntensity }: LightingProps) {
  const keyRef = useRef<SpotLightImpl>(null);
  const keyTargetRef = useRef<Object3D>(null);

  useEffect(() => {
    if (keyRef.current && keyTargetRef.current) {
      keyRef.current.target = keyTargetRef.current;
    }
  }, []);

  const cone = useMemo(() => {
    const lightPos = new Vector3(...KEY_POSITION);
    const aimPoint = new Vector3(...KEY_TARGET);
    // Short and narrow, stopping well short of the PC: the camera sits roughly along this
    // same light-to-target axis, so a cone sized to reach the PC would have its wide open
    // base filling almost the whole frame face-on. This is meant to be a faint suggestion
    // of a beam near the source, not a shape the camera looks squarely into.
    const stopPoint = lightPos.clone().lerp(aimPoint, 0.4);
    return segmentBetween(stopPoint, lightPos);
  }, []);

  return (
    <>
      {/* Key: one hard warm-white (~4000K) spotlight — narrow cone, crisp shadows */}
      <spotLight
        ref={keyRef}
        position={KEY_POSITION}
        angle={0.4}
        penumbra={0.3}
        intensity={keyIntensity * 1.6}
        decay={1.4}
        color="#fff1e0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-radius={3}
      />
      <object3D ref={keyTargetRef} position={KEY_TARGET} />

      {/* Faint visible volumetric cone standing in for true god-rays (out of scope per CLAUDE.md §3) */}
      <mesh position={cone.midpoint} quaternion={cone.quaternion} raycast={() => null}>
        <coneGeometry args={[0.13, cone.length, 20, 1, true]} />
        <meshBasicMaterial
          color="#fff1e0"
          transparent
          opacity={keyIntensity * 0.06}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>

      {/* Rim: crisp cool-white (~6500K), no colour tint — outlines the silhouette */}
      <pointLight
        position={RIM_POSITION}
        intensity={rimIntensity * 0.55}
        distance={2}
        decay={1.6}
        color="#dbe8ff"
      />

      {/* Fill: extremely low, just enough the shadow side is never pure black */}
      <ambientLight intensity={0.035} />
    </>
  );
}
