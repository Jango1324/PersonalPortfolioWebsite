import { theme } from '../../app/theme';

/** GPU — set dressing, no project attached yet. Hidden until Phase 6. */
export default function Gpu({ position }: { position: [number, number, number] }) {
  return (
    <group name="gpu" position={position} rotation-y={Math.PI / 2}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.14, 0.09, 0.0016]} />
        <meshStandardMaterial color={theme.pcbGreen} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.0025]}>
        <boxGeometry args={[0.1, 0.07, 0.004]} />
        <meshStandardMaterial color="#8a8a86" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}
