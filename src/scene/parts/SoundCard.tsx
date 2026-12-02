import { theme } from '../../app/theme';

/** Sound card + internal speaker — JPod project (CLAUDE.md §3 table). Idle pulse wired up once visible in Phase 6. Hidden until then. */
export default function SoundCard({ position }: { position: [number, number, number] }) {
  return (
    <group name="sound-card" position={position} rotation-y={Math.PI / 2}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.06, 0.0016]} />
        <meshStandardMaterial color={theme.pcbGreen} roughness={0.55} />
      </mesh>
      <mesh position={[0.03, 0, 0.002]}>
        <cylinderGeometry args={[0.012, 0.012, 0.006, 16]} />
        <meshStandardMaterial color="#444" metalness={0.4} roughness={0.5} />
      </mesh>
    </group>
  );
}
