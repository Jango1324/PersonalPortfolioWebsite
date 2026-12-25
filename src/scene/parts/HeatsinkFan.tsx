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

/** Square aluminium fin block — CLAUDE.md §3 "Recognizable parts" (Phase 6c): a grid of thin
 * parallel fins rather than Phase 6's round finned cylinder, so it reads as a classic late-90s
 * slab heatsink. */
const BLOCK_SIZE = 0.052;
const BLOCK_HEIGHT = 0.032;
const FIN_COUNT = 9;
const FIN_SPACING = BLOCK_SIZE / FIN_COUNT;
const fins = Array.from(
  { length: FIN_COUNT },
  (_, i) => -BLOCK_SIZE / 2 + FIN_SPACING / 2 + i * FIN_SPACING,
);

/** 60mm fan on top — a square frame with 4 corner screw bosses, a black hub and blades
 * spinning around the vertical axis (speeds up on hover, same as Phase 6). */
const FAN_SIZE = 0.06;
const FAN_HEIGHT = 0.014;
const blades = Array.from({ length: BLADE_COUNT }, (_, i) => {
  const angle = (i / BLADE_COUNT) * Math.PI * 2;
  return {
    position: [Math.cos(angle) * 0.011, 0, Math.sin(angle) * 0.011] as [number, number, number],
    rotation: [0, -angle, 0] as [number, number, number],
  };
});
const CORNER_OFFSET = FAN_SIZE / 2 - 0.004;
const corners: [number, number][] = [
  [-CORNER_OFFSET, -CORNER_OFFSET],
  [CORNER_OFFSET, -CORNER_OFFSET],
  [-CORNER_OFFSET, CORNER_OFFSET],
  [CORNER_OFFSET, CORNER_OFFSET],
];

/** CPU heatsink + fan — Bell 407 Helicopter Engine project (CLAUDE.md §3 table). A square
 * aluminium fin-stack block with a 60mm black fan on top, spinning (speeds up on hover — wired
 * via `Hotspot`'s shared `hoveredPart`, see `Tower.tsx`). Fixed at its assembled position over
 * the CPU socket, revealed by the side-panel door opening rather than exploding apart. */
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
      {/* Base block the fins/fan sit on */}
      <mesh position={[0, BLOCK_HEIGHT * 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[BLOCK_SIZE, BLOCK_HEIGHT * 0.3, BLOCK_SIZE]} />
        <meshStandardMaterial color="#9a9a94" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Parallel aluminium fins, two perpendicular grids for a real finned-block look */}
      <Instances limit={FIN_COUNT} castShadow>
        <boxGeometry args={[0.0015, BLOCK_HEIGHT, BLOCK_SIZE - 0.002]} />
        <meshStandardMaterial color="#c8c8c2" metalness={0.75} roughness={0.28} />
        {fins.map((x, i) => (
          <Instance key={i} position={[x, BLOCK_HEIGHT / 2, 0]} />
        ))}
      </Instances>

      <group ref={fanRef} position={[0, BLOCK_HEIGHT + FAN_HEIGHT / 2, 0]}>
        {/* Fan frame — square with rounded-feeling corner bosses */}
        <mesh castShadow>
          <boxGeometry args={[FAN_SIZE, FAN_HEIGHT, FAN_SIZE]} />
          <meshStandardMaterial color="#141414" roughness={0.55} />
        </mesh>
        <Instances limit={4}>
          <cylinderGeometry args={[0.0035, 0.0035, FAN_HEIGHT + 0.001, 10]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.5} />
          {corners.map(([x, z], i) => (
            <Instance key={i} position={[x, 0, z]} />
          ))}
        </Instances>
        {/* Hub + blades, visible through the frame's open centre */}
        <mesh rotation-x={Math.PI / 2} position={[0, FAN_HEIGHT / 2 - 0.001, 0]}>
          <cylinderGeometry args={[0.009, 0.009, 0.006, 16]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.5} />
        </mesh>
        <Instances limit={BLADE_COUNT}>
          <boxGeometry args={[0.009, 0.0035, 0.018]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.5} />
          {blades.map((blade, i) => (
            <Instance
              key={i}
              position={[blade.position[0], FAN_HEIGHT / 2 - 0.002, blade.position[2]]}
              rotation={blade.rotation}
            />
          ))}
        </Instances>
      </group>
    </group>
  );
}
