import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances } from '@react-three/drei';
import type { Group } from 'three';
import { prefersReducedMotion } from '../reducedMotion';
import { useAppStore } from '../../state/store';

const reduced = prefersReducedMotion();
const IDLE_SPIN_SPEED = 6;
const HOVER_SPIN_SPEED = 22;
const BLADE_COUNT = 7;
const blades = Array.from({ length: BLADE_COUNT }, (_, i) => {
  const angle = (i / BLADE_COUNT) * Math.PI * 2;
  return {
    position: [Math.cos(angle) * 0.015, 0, Math.sin(angle) * 0.015] as [number, number, number],
    rotation: [0, -angle, 0] as [number, number, number],
  };
});

const FIN_COUNT = 10;
const FIN_RADIUS = 0.034;
const fins = Array.from({ length: FIN_COUNT }, (_, i) => {
  const angle = (i / FIN_COUNT) * Math.PI * 2;
  return [Math.cos(angle) * FIN_RADIUS, Math.sin(angle) * FIN_RADIUS] as [number, number];
});

/** CPU heatsink + fan — Bell 407 Helicopter Engine project (CLAUDE.md §3 table). An aluminium
 * fin stack rings the heatsink base; the fan on top keeps its idle spin (speeds up on hover —
 * wired via `Hotspot`'s `isHovered`, see `Tower.tsx`). Phase 6: fixed at its assembled position,
 * revealed by the side-panel door opening rather than exploding apart. */
export default function HeatsinkFan({ position }: { position: [number, number, number] }) {
  const fanRef = useRef<Group>(null);

  useFrame((_, delta) => {
    if (reduced || !fanRef.current) return;
    // "Fan spins; speeds up on hover" — CLAUDE.md §3 component table. Read the shared
    // `hoveredPart` directly (outside React's render cycle) rather than threading an `isHovered`
    // prop down through `Hotspot` -> `HeatsinkFan`, since this is the only part with its own
    // per-frame animation that needs to react to hover.
    const hovered = useAppStore.getState().hoveredPart === 'heatsinkFan';
    fanRef.current.rotation.y += delta * (hovered ? HOVER_SPIN_SPEED : IDLE_SPIN_SPEED);
  });

  return (
    <group name="heatsink-fan" position={position}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.03, 16]} />
        <meshStandardMaterial color="#9a9a94" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Aluminium fin stack — thin radiating fins around the base, raw-metal finish */}
      <Instances limit={FIN_COUNT} castShadow>
        <boxGeometry args={[0.001, 0.028, 0.012]} />
        <meshStandardMaterial color="#c4c4c0" metalness={0.75} roughness={0.3} />
        {fins.map(([x, z], i) => (
          <Instance key={i} position={[x, 0.005, z]} rotation={[0, Math.atan2(x, z), 0]} />
        ))}
      </Instances>
      <group ref={fanRef} position={[0, 0.02, 0]}>
        <mesh rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.028, 0.028, 0.01, 16]} />
          <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
        </mesh>
        <Instances limit={BLADE_COUNT}>
          <boxGeometry args={[0.012, 0.004, 0.022]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.5} />
          {blades.map((blade, i) => (
            <Instance key={i} position={blade.position} rotation={blade.rotation} />
          ))}
        </Instances>
      </group>
    </group>
  );
}
