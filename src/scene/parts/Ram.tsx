import { Instance, Instances } from '@react-three/drei';
import { theme } from '../../app/theme';

/** RAM sticks — Skills project (CLAUDE.md §3 table). Hidden until Phase 6. */
export default function Ram({ position }: { position: [number, number, number] }) {
  return (
    <group name="ram" position={position}>
      <Instances limit={2} castShadow>
        <boxGeometry args={[0.001, 0.035, 0.13]} />
        <meshStandardMaterial color={theme.pcbGreen} roughness={0.5} />
        <Instance position={[0, 0, 0]} />
        <Instance position={[0.006, 0, 0]} />
      </Instances>
    </group>
  );
}
