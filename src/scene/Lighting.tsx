import { useEffect, useRef } from 'react';
import type { Object3D, SpotLight as SpotLightImpl } from 'three';
import { LAMP_HEAD_POSITION, LAMP_TARGET_POSITION, LAMP_WARM_COLOR } from './lampConstants';

/**
 * Three-point night-workbench lighting — CLAUDE.md §3 revision:
 * - key: warm 2700K spotLight from the visible DeskLamp model (back-left),
 *   wide soft cone so props read without harsh shadows.
 * - rim: cool blue light from back-right standing in for window light.
 * - fill: very low ambient/hemisphere so nothing falls to pure black.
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
        angle={0.82}
        penumbra={0.8}
        intensity={1.9}
        decay={1}
        color={LAMP_WARM_COLOR}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-radius={6}
      />
      <object3D ref={targetRef} position={LAMP_TARGET_POSITION} />

      {/* Cool rim light from the back-right, standing in for an off-screen window */}
      <pointLight position={[3, 2.1, -1.8]} intensity={2.4} distance={10} decay={1.6} color="#5f8fd9" />

      <hemisphereLight args={['#4a6478', '#1c2820', 1.0]} />
      <ambientLight intensity={0.35} />
      {/* Faint neutral fill from the camera side so no surface reads pure black */}
      <pointLight position={[2, 1.4, 4]} intensity={2.2} distance={14} decay={1.6} color="#cfe0d8" />
      {/* Dedicated wash so the back wall / pegboard read instead of falling to black */}
      <pointLight position={[-0.5, 2.3, 1.2]} intensity={1.8} distance={11} decay={1.6} color="#8fa89a" />
    </>
  );
}
