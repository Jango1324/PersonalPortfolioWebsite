import { theme } from '../../app/theme';

/** Motherboard — UAE National Robotics Team project (CLAUDE.md §3 table). Hidden behind the closed side panel until Phase 6. */
export default function Motherboard({ position }: { position: [number, number, number] }) {
  return (
    <group name="motherboard" position={position} rotation-y={Math.PI / 2}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.16, 0.0016]} />
        <meshStandardMaterial color={theme.pcbGreen} roughness={0.55} />
      </mesh>
      {/* a few gold-pad component footprints */}
      {[
        [-0.05, 0.05],
        [0.04, 0.03],
        [-0.02, -0.04],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.0011]}>
          <boxGeometry args={[0.025, 0.025, 0.001]} />
          <meshStandardMaterial color="#c9a227" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}
