import { useEffect, useMemo, useRef } from 'react';
import type { Object3D, SpotLight as SpotLightImpl } from 'three';
import { DoubleSide, Quaternion, Vector3 } from 'three';
import { theme } from '../app/theme';

const KEY_POSITION: [number, number, number] = [-0.95, 1.55, 0.95];
const KEY_TARGET: [number, number, number] = [0, 0.22, 0.05];
const RIM_POSITION: [number, number, number] = [0.65, 0.55, -0.75];
const KICKER_POSITION: [number, number, number] = [-0.85, 0.4, 0.5];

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
 * Cinematic void lighting — CLAUDE.md §3.5 "Lighting recipe (the void)": a
 * warm ~3200K hard spotlight (key, with a faint volumetric cone standing in
 * for true god-rays), a phosphor-green rim from behind/right outlining the
 * silhouette, and a dim cool-white kicker from the left so the CRT doesn't
 * disappear into the black. `keyIntensity`/`rimIntensity` are driven by the
 * entrance timeline (usePcEntrance) — both sit at 1 once settled.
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
      {/* Key: warm ~3200K hard spotlight — flickers on then holds steady during the entrance */}
      <spotLight
        ref={keyRef}
        position={KEY_POSITION}
        angle={0.55}
        penumbra={0.4}
        intensity={keyIntensity * 1.3}
        decay={1.4}
        color="#ffb46a"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-radius={4}
      />
      <object3D ref={keyTargetRef} position={KEY_TARGET} />

      {/* Faint visible volumetric cone standing in for true god-rays (out of scope per CLAUDE.md §3) */}
      <mesh position={cone.midpoint} quaternion={cone.quaternion} raycast={() => null}>
        <coneGeometry args={[0.14, cone.length, 20, 1, true]} />
        <meshBasicMaterial
          color="#ffcf9a"
          transparent
          opacity={keyIntensity * 0.07}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>

      {/* Rim: phosphor-green, from behind/right, fades up as the PC arrives */}
      <pointLight
        position={RIM_POSITION}
        intensity={rimIntensity * 0.45}
        distance={1.8}
        decay={1.6}
        color={theme.accent}
      />

      {/* Kicker: dim cool-white from the left, separates the CRT from the black */}
      <pointLight position={KICKER_POSITION} intensity={0.22} distance={1.8} decay={1.6} color="#bcd4e0" />

      {/* Nothing on the PC itself should fall to pure black — only the void around it is */}
      <ambientLight intensity={0.035} />
    </>
  );
}
