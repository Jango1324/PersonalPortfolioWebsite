import { Instance, Instances } from '@react-three/drei';
import { theme } from '../../app/theme';

const TEETH_COUNT = 11;
const LENGTH = 0.15;
const HEIGHT = 0.08;
const THICKNESS = 0.0018;

const SMALL_CHIPS: [number, number][] = [
  [-0.03, 0.015],
  [-0.045, -0.01],
  [0.045, 0.012],
];

/**
 * ISA sound card + internal speaker — JPod project (CLAUDE.md §3 table). A long green PCB with
 * a big DSP chip, a few support chips, a gold edge-connector along the bottom, and 3 colour-coded
 * 3.5mm jacks + a 15-pin game port on the rear bracket — CLAUDE.md §3 "Recognizable parts"
 * (Phase 6c).
 */
export default function SoundCard({ position }: { position: [number, number, number] }) {
  return (
    <group name="sound-card" position={position} rotation-y={Math.PI / 2}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[LENGTH, HEIGHT, THICKNESS]} />
        <meshStandardMaterial color={theme.pcbGreen} roughness={0.45} metalness={0.08} />
      </mesh>

      {/* ISA gold edge-connector teeth along the bottom (mounting) edge */}
      <Instances limit={TEETH_COUNT}>
        <boxGeometry args={[0.007, 0.0012, 0.0038]} />
        <meshStandardMaterial color="#c9a227" metalness={0.75} roughness={0.3} />
        {Array.from({ length: TEETH_COUNT }, (_, i) => (
          <Instance
            key={i}
            position={[-0.062 + i * (0.124 / TEETH_COUNT), -HEIGHT / 2 + 0.0025, -0.0011]}
          />
        ))}
      </Instances>

      {/* The big DSP chip, dead centre — the card's signature feature */}
      <mesh position={[0, 0.005, THICKNESS / 2 + 0.0011]}>
        <boxGeometry args={[0.036, 0.036, 0.0022]} />
        <meshStandardMaterial color="#13120f" roughness={0.4} />
      </mesh>

      {/* Internal speaker (existing idle pulse) */}
      <mesh position={[-0.045, 0.02, THICKNESS / 2 + 0.006]}>
        <cylinderGeometry args={[0.013, 0.013, 0.007, 16]} />
        <meshStandardMaterial color="#444" metalness={0.4} roughness={0.5} />
      </mesh>

      {/* Small support chips */}
      <Instances limit={SMALL_CHIPS.length}>
        <boxGeometry args={[0.013, 0.013, 0.0018]} />
        <meshStandardMaterial color="#13120f" roughness={0.4} />
        {SMALL_CHIPS.map(([x, y], i) => (
          <Instance key={i} position={[x, y, THICKNESS / 2 + 0.0009]} />
        ))}
      </Instances>

      {/* Rear bracket with 3 colour-coded 3.5mm jacks + a 15-pin game port */}
      <mesh position={[LENGTH / 2 - 0.0025, 0, THICKNESS / 2 + 0.0013]} castShadow>
        <boxGeometry args={[0.005, HEIGHT, 0.0026]} />
        <meshStandardMaterial color="#b8b8b4" metalness={0.6} roughness={0.38} />
      </mesh>
      <Instances limit={3}>
        <cylinderGeometry args={[0.0052, 0.0052, 0.007, 12]} />
        <meshStandardMaterial roughness={0.5} />
        {[
          { y: 0.022, color: '#2a9d4a' },
          { y: 0, color: '#4a6fd8' },
          { y: -0.022, color: '#d84a4a' },
        ].map(({ y, color }, i) => (
          <Instance
            key={i}
            position={[LENGTH / 2 - 0.0025, y, THICKNESS / 2 + 0.003]}
            rotation={[0, Math.PI / 2, 0]}
            color={color}
          />
        ))}
      </Instances>
      {/* 15-pin game port, a flattened trapezoid stand-in below the jacks */}
      <mesh position={[LENGTH / 2 - 0.0025, -0.034, THICKNESS / 2 + 0.003]}>
        <boxGeometry args={[0.004, 0.013, 0.02]} />
        <meshStandardMaterial color="#9a9a94" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  );
}
