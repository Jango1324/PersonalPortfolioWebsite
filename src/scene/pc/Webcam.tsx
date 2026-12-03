import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { theme } from '../../app/theme';
import HoverProp from '../HoverProp';
import { prefersReducedMotion } from '../reducedMotion';

const reduced = prefersReducedMotion();

interface WebcamProps {
  /** Resting spot clipped on top of the CRT — permanent, CLAUDE.md §3 (Phase 6: no longer
   * detaches or joins the tower; the Pedestrian Detection project now lives on the GPU instead). */
  crtPosition: [number, number, number];
}

/**
 * A static, non-interactive accessory clipped on top of the CRT — a small
 * idle servo pan and a blinking capture LED, same as always, but (Phase 6)
 * no longer tied to a project or to the "Open it up" sequence: Pedestrian
 * Detection moved to the GPU, which actually lives inside the case.
 */
export default function Webcam({ crtPosition }: WebcamProps) {
  const panRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (reduced || !panRef.current) return;
    panRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.4;
  });

  return (
    <HoverProp label="it's watching for pedestrians" position={crtPosition}>
      {/* clip — small/dark enough that a cast shadow never reads at this scale, so it skips the
          extra shadow-map draw call (CLAUDE.md §3 perf budget) */}
      <mesh position={[0, 0.006, -0.015]}>
        <boxGeometry args={[0.02, 0.012, 0.03]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
      </mesh>
      <group ref={panRef} position={[0, 0.012, 0]}>
        <mesh>
          <cylinderGeometry args={[0.009, 0.009, 0.014, 16]} />
          <meshStandardMaterial color="#222" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.002, 0.008]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.006, 0.006, 0.008, 16]} />
          <meshStandardMaterial color="#111" roughness={0.2} metalness={0.3} />
        </mesh>
        <mesh position={[0.007, 0.006, 0.006]}>
          <sphereGeometry args={[0.0015, 8, 8]} />
          <meshStandardMaterial color={theme.danger} emissive={theme.danger} emissiveIntensity={0.9} toneMapped={false} />
        </mesh>
      </group>
    </HoverProp>
  );
}
