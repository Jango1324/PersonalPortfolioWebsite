import { Instance, Instances } from '@react-three/drei';

const TEETH_COUNT = 13;
const LENGTH = 0.2;
const HEIGHT = 0.11;
const THICKNESS = 0.0018;

const MEMORY_CHIPS: [number, number][] = [
  [0.05, -0.02],
  [0.07, -0.02],
  [0.05, -0.035],
  [0.07, -0.035],
];

/**
 * AGP graphics card — Vision-Assisted Pedestrian Detection project (CLAUDE.md §3 table).
 * Plugged into the AGP slot's height (see `Tower.tsx`'s `GPU_POS`), standing with its gold
 * edge-connector along its **bottom** edge (where it meets the motherboard) and extending
 * upward from there — CLAUDE.md §3 "Physical layout" (Phase 6c): a blue/green PCB, an
 * aluminium heatsink with a small fan over the die, memory chips, and a metal rear bracket with
 * a blue VGA port bring it up to "instantly recognizable".
 */
export default function Gpu({ position }: { position: [number, number, number] }) {
  return (
    <group name="gpu" position={position} rotation-y={Math.PI / 2}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[LENGTH, HEIGHT, THICKNESS]} />
        <meshStandardMaterial color="#1a4a8f" roughness={0.5} metalness={0.05} />
      </mesh>

      {/* AGP gold edge-connector teeth along the bottom (mounting) edge */}
      <Instances limit={TEETH_COUNT}>
        <boxGeometry args={[0.009, 0.0014, 0.0045]} />
        <meshStandardMaterial color="#c9a227" metalness={0.75} roughness={0.3} />
        {Array.from({ length: TEETH_COUNT }, (_, i) => (
          <Instance
            key={i}
            position={[-0.085 + i * (0.17 / TEETH_COUNT), -HEIGHT / 2 + 0.003, -0.0011]}
          />
        ))}
      </Instances>

      {/* Die + aluminium heatsink block */}
      <mesh position={[0.02, 0.01, THICKNESS / 2 + 0.0015]}>
        <boxGeometry args={[0.1, 0.08, 0.003]} />
        <meshStandardMaterial color="#9a9a94" metalness={0.65} roughness={0.32} />
      </mesh>
      <mesh position={[0.02, 0.01, THICKNESS / 2 + 0.0035]}>
        <boxGeometry args={[0.07, 0.055, 0.0012]} />
        <meshStandardMaterial color="#c8c8c2" metalness={0.75} roughness={0.28} />
      </mesh>
      {/* Small fan on the heatsink */}
      <mesh rotation-x={Math.PI / 2} position={[0.02, 0.01, THICKNESS / 2 + 0.0048]}>
        <cylinderGeometry args={[0.022, 0.022, 0.003, 16]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.45} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0.02, 0.01, THICKNESS / 2 + 0.0055]}>
        <cylinderGeometry args={[0.006, 0.006, 0.002, 12]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.5} />
      </mesh>

      {/* Memory chips flanking the die */}
      <Instances limit={MEMORY_CHIPS.length}>
        <boxGeometry args={[0.014, 0.014, 0.0018]} />
        <meshStandardMaterial color="#13120f" roughness={0.4} />
        {MEMORY_CHIPS.map(([x, y], i) => (
          <Instance key={i} position={[x, y, THICKNESS / 2 + 0.0009]} />
        ))}
      </Instances>

      {/* Rear metal bracket with a blue VGA port — screwed to the case's back panel */}
      <mesh position={[LENGTH / 2 - 0.0025, 0, THICKNESS / 2 + 0.0015]} castShadow>
        <boxGeometry args={[0.006, HEIGHT, 0.003]} />
        <meshStandardMaterial color="#b8b8b4" metalness={0.6} roughness={0.38} />
      </mesh>
      <mesh position={[LENGTH / 2 - 0.0025, 0.02, THICKNESS / 2 + 0.004]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.009, 0.0075, 0.009, 14]} />
        <meshStandardMaterial color="#2255a8" roughness={0.4} metalness={0.2} />
      </mesh>
    </group>
  );
}
