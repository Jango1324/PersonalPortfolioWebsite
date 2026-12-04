import { Instance, Instances } from '@react-three/drei';
import { theme } from '../../app/theme';

const TEETH_COUNT = 9;

/** Sound card + internal speaker — JPod project (CLAUDE.md §3 table). An ISA gold
 * edge-connector strip and a small port cluster on the bracket edge bring it up to "authentic,
 * highly detailed" for the case interior (Phase 6). */
export default function SoundCard({ position }: { position: [number, number, number] }) {
  return (
    <group name="sound-card" position={position} rotation-y={Math.PI / 2}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.06, 0.0016]} />
        <meshStandardMaterial color={theme.pcbGreen} roughness={0.55} />
      </mesh>

      {/* ISA gold edge-connector teeth along the top (mounting) edge */}
      <Instances limit={TEETH_COUNT}>
        <boxGeometry args={[0.007, 0.0012, 0.0035]} />
        <meshStandardMaterial color="#c9a227" metalness={0.75} roughness={0.3} />
        {Array.from({ length: TEETH_COUNT }, (_, i) => (
          <Instance key={i} position={[-0.04 + i * (0.08 / TEETH_COUNT), 0.0296, -0.001]} />
        ))}
      </Instances>

      {/* Internal speaker (existing idle pulse) */}
      <mesh position={[0.03, 0, 0.002]}>
        <cylinderGeometry args={[0.012, 0.012, 0.006, 16]} />
        <meshStandardMaterial color="#444" metalness={0.4} roughness={0.5} />
      </mesh>

      {/* A couple of small DSP/codec chips */}
      <mesh position={[-0.01, 0.01, 0.0017]}>
        <boxGeometry args={[0.018, 0.018, 0.0018]} />
        <meshStandardMaterial color="#13120f" roughness={0.4} />
      </mesh>
      <mesh position={[-0.025, -0.012, 0.0017]}>
        <boxGeometry args={[0.012, 0.012, 0.0018]} />
        <meshStandardMaterial color="#13120f" roughness={0.4} />
      </mesh>

      {/* Port cluster on the bracket edge: a 3.5mm-style jack stack */}
      <Instances limit={3}>
        <cylinderGeometry args={[0.005, 0.005, 0.008, 12]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.5} />
        <Instance position={[-0.047, 0.015, 0.002]} rotation={[Math.PI / 2, 0, 0]} />
        <Instance position={[-0.047, 0, 0.002]} rotation={[Math.PI / 2, 0, 0]} />
        <Instance position={[-0.047, -0.015, 0.002]} rotation={[Math.PI / 2, 0, 0]} />
      </Instances>
    </group>
  );
}
