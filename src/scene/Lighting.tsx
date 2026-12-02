import { useEffect, useRef } from 'react';
import type { Object3D, SpotLight as SpotLightImpl } from 'three';
import { LAMP_HEAD_POSITION, LAMP_TARGET_POSITION, LAMP_WARM_COLOR } from './lampConstants';

/**
 * Three-point night-workbench lighting — CLAUDE.md §3 revision:
 * - key: warm 2700K spotLight from the visible DeskLamp model (back-left),
 *   wide soft cone so props read without harsh shadows.
 * - rim: cool blue light from back-right standing in for window light.
 * - fill: very low ambient/hemisphere so nothing falls to pure black.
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

      {/* Cool rim light from the back-right, standing in for an off-screen window */}
      <pointLight position={[1.0, 0.6, -0.5]} intensity={0.3} distance={1.9} decay={1.6} color="#5f8fd9" />

      <hemisphereLight args={['#4a6478', '#1c2820', 1.4]} />
      <ambientLight intensity={0.6} />
      {/* Faint neutral fill from the camera side so no surface reads pure black */}
      <pointLight position={[0.5, 0.5, 1.0]} intensity={0.4} distance={2.1} decay={1.6} color="#cfe0d8" />
      {/* Warm fill so the pegboard, schematic and shelf read in silhouette — never an
          empty dark band across the top of frame (CLAUDE.md §3 revision). */}
      <pointLight position={[-0.1, 0.85, -0.3]} intensity={1.8} distance={2.2} decay={1.2} color="#c9a877" />
      <pointLight position={[0.3, 1.15, -0.35]} intensity={1.4} distance={2} decay={1.2} color="#8fa89a" />
      <pointLight position={[-0.4, 1.0, -0.38]} intensity={1.2} distance={1.8} decay={1.2} color="#c9a877" />
    </>
  );
}
