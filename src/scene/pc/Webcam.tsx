import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Vector3 } from 'three';
import type { Group } from 'three';
import { theme } from '../../app/theme';
import HoverProp from '../HoverProp';
import { useAppStore } from '../../state/store';
import { prefersReducedMotion } from '../reducedMotion';
import { remap01 } from './explodeConstants';

const reduced = prefersReducedMotion();
/** Webcam detaches from the CRT and flies to the tower assembly across this slice of explode progress. */
const FLIGHT_WINDOW: [number, number] = [0.15, 0.55];

interface WebcamProps {
  /** Resting spot clipped on top of the CRT (explode = 0). */
  crtPosition: [number, number, number];
  /** Where it ends up once it joins the tower assembly (explode = 1). */
  joinPosition: [number, number, number];
  explode: number;
  /** Only clickable/focusable once the teardown view has fully settled. */
  interactive: boolean;
}

/**
 * The Vision-Assisted Pedestrian Detection project's camera — clipped on
 * top of the CRT from the start, with a small idle servo pan and a
 * blinking capture LED. Detaches and flies to join the tower assembly
 * during "Open it up" (`explode`) — CLAUDE.md §3.
 */
export default function Webcam({ crtPosition, joinPosition, explode, interactive }: WebcamProps) {
  const panRef = useRef<Group>(null);
  const focusPart = useAppStore((s) => s.focusPart);

  useFrame(({ clock }) => {
    if (reduced || !panRef.current) return;
    panRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.4;
  });

  const flightT = remap01(explode, FLIGHT_WINDOW[0], FLIGHT_WINDOW[1]);
  const position = new Vector3(...crtPosition).lerp(new Vector3(...joinPosition), flightT).toArray();

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    focusPart('webcam');
  };

  return (
    <HoverProp label="it's watching for pedestrians" position={position}>
      {/* clip (or, once exploded, its own little bracket) — small/dark enough that a cast
          shadow never reads at this scale, so it skips the extra shadow-map draw call
          (CLAUDE.md §3 perf budget) */}
      <mesh position={[0, 0.006, -0.015]} onClick={onClick}>
        <boxGeometry args={[0.02, 0.012, 0.03]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
      </mesh>
      <group ref={panRef} position={[0, 0.012, 0]}>
        <mesh onClick={onClick}>
          <cylinderGeometry args={[0.009, 0.009, 0.014, 16]} />
          <meshStandardMaterial color="#222" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.002, 0.008]} rotation-x={Math.PI / 2} onClick={onClick}>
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
