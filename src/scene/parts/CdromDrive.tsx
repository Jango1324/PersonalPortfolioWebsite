import { theme } from '../../app/theme';

/** CD-ROM drive — non-clickable set dressing (CLAUDE.md §3). A beige front with a tray seam
 * line, an eject button, and a green activity LED bring it up to "instantly recognizable"
 * (Phase 6c). */
export default function CdromDrive({ position }: { position: [number, number, number] }) {
  return (
    <group name="cdrom-drive" position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.148, 0.042, 0.19]} />
        <meshStandardMaterial color={theme.pcPlastic} roughness={0.6} />
      </mesh>
      {/* Tray seam, a hair proud of the front face */}
      <mesh position={[0, 0.006, 0.0951]}>
        <boxGeometry args={[0.13, 0.0012, 0.001]} />
        <meshStandardMaterial color="#141414" roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.006, 0.0951]}>
        <boxGeometry args={[0.13, 0.0012, 0.001]} />
        <meshStandardMaterial color="#141414" roughness={0.5} />
      </mesh>
      {/* Eject button + activity LED */}
      <mesh position={[0.06, 0, 0.0951]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.004, 0.004, 0.003, 12]} />
        <meshStandardMaterial color="#141414" roughness={0.5} />
      </mesh>
      <mesh position={[0.05, 0, 0.0951]}>
        <boxGeometry args={[0.004, 0.0015, 0.0012]} />
        <meshStandardMaterial
          color={theme.accent}
          emissive={theme.accent}
          emissiveIntensity={0.3}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
