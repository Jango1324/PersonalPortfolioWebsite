import { useEffect, useRef } from 'react';
import type { Object3D, SpotLight as SpotLightImpl } from 'three';
import { LAMP_HEAD_POSITION, LAMP_TARGET_POSITION, LAMP_WARM_COLOR } from './lampConstants';
import { RIGHT_WALL_X, WINDOW_CENTER_Y, WINDOW_CENTER_Z, BACK_WALL_Z, CEILING_Y } from './room/constants';

/**
 * Dorm-room lighting recipe — CLAUDE.md §3.5:
 * - key: the warm 2700K desk lamp, lighting the PC.
 * - fill: warm 2200K string lights along the back wall.
 * - rim: cool moonlight + snow-glow through the window, opposite the lamp.
 * - accent: each instrument's own screen (handled per-component).
 * Plus a dim ambient/hemisphere floor so nothing important reads pure black.
 *
 * Intensities here are much lower than a first guess would suggest: at
 * true 1-unit-=-1-metre scale, every point/spot light sits only tens of
 * centimetres from what it's lighting, so inverse-square falloff makes
 * them read far brighter than the same numbers would at a diorama scale.
 * Ambient/hemisphere intensities aren't distance-dependent and don't need
 * the same correction.
 */
export default function Lighting() {
  const spotRef = useRef<SpotLightImpl>(null);
  const targetRef = useRef<Object3D>(null);

  useEffect(() => {
    if (spotRef.current && targetRef.current) {
      spotRef.current.target = targetRef.current;
    }
  }, []);

  return (
    <>
      {/* Key: the desk lamp, lighting the PC */}
      <spotLight
        ref={spotRef}
        position={LAMP_HEAD_POSITION}
        angle={0.88}
        penumbra={0.75}
        intensity={0.55}
        decay={1}
        color={LAMP_WARM_COLOR}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-radius={6}
      />
      <object3D ref={targetRef} position={LAMP_TARGET_POSITION} />

      {/* Rim: cool moonlight + snow glow through the window, opposite the lamp */}
      <pointLight
        position={[RIGHT_WALL_X - 0.2, WINDOW_CENTER_Y, WINDOW_CENTER_Z]}
        intensity={0.5}
        distance={2.4}
        decay={1.3}
        color="#6fa0d9"
      />

      {/* Fill: warm string lights along the back wall */}
      <pointLight position={[-0.8, CEILING_Y - 0.25, BACK_WALL_Z + 0.1]} intensity={0.7} distance={2} decay={1.4} color="#ffcf8a" />
      <pointLight position={[0.6, CEILING_Y - 0.25, BACK_WALL_Z + 0.1]} intensity={0.6} distance={2} decay={1.4} color="#ffcf8a" />

      <hemisphereLight args={['#4a6478', '#1c2820', 1.0]} />
      <ambientLight intensity={0.4} />
      {/* Faint neutral fill from the camera side so no surface reads pure black */}
      <pointLight position={[0.5, 0.5, 1.0]} intensity={0.35} distance={2.1} decay={1.6} color="#cfe0d8" />
      {/* Extra warm wash so the pegboard, schematic and shelf read in silhouette — never an
          empty dark band across the top of frame (CLAUDE.md §3 revision). */}
      <pointLight position={[-0.1, 0.85, -0.3]} intensity={1.2} distance={2.2} decay={1.2} color="#c9a877" />
      <pointLight position={[0.3, 1.15, -0.35]} intensity={1.0} distance={2} decay={1.2} color="#8fa89a" />
    </>
  );
}
