import { theme } from '../../app/theme';

/** CD-ROM drive — set dressing, no project attached yet. Hidden until Phase 6. */
export default function CdromDrive({ position }: { position: [number, number, number] }) {
  return (
    <mesh name="cdrom-drive" position={position} castShadow receiveShadow>
      <boxGeometry args={[0.148, 0.042, 0.19]} />
      <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.6} />
    </mesh>
  );
}
