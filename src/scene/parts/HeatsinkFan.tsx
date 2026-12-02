import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Instance, Instances } from '@react-three/drei';
import type { Group } from 'three';
import { prefersReducedMotion } from '../reducedMotion';

const reduced = prefersReducedMotion();
const BLADE_COUNT = 7;
const blades = Array.from({ length: BLADE_COUNT }, (_, i) => {
  const angle = (i / BLADE_COUNT) * Math.PI * 2;
  return {
    position: [Math.cos(angle) * 0.015, 0, Math.sin(angle) * 0.015] as [number, number, number],
    rotation: [0, -angle, 0] as [number, number, number],
  };
});

/** CPU heatsink + fan — Bell 407 Helicopter Engine project (CLAUDE.md §3 table). Idle spin; hover-speedup wired up once Hotspot exists in Phase 6. Hidden until then. */
export default function HeatsinkFan({ position }: { position: [number, number, number] }) {
  const fanRef = useRef<Group>(null);

  useFrame((_, delta) => {
    if (reduced || !fanRef.current) return;
    fanRef.current.rotation.y += delta * 6;
  });

  return (
    <group name="heatsink-fan" position={position}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.03, 16]} />
        <meshStandardMaterial color="#9a9a94" metalness={0.6} roughness={0.4} />
      </mesh>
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
