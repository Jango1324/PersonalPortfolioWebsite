import { theme } from '../../app/theme';

/** Floppy drive — set dressing, no project attached yet. Hidden until Phase 6. */
export default function FloppyDrive({ position }: { position: [number, number, number] }) {
  return (
    <mesh name="floppy-drive" position={position} castShadow receiveShadow>
      <boxGeometry args={[0.102, 0.026, 0.147]} />
      <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.6} />
    </mesh>
  );
}
