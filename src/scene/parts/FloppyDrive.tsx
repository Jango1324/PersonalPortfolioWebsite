import { theme } from '../../app/theme';

/** 3.5" floppy drive — non-clickable set dressing (CLAUDE.md §3). An eject button and a slot
 * line bring it up to "authentic, highly detailed" (Phase 6). */
export default function FloppyDrive({ position }: { position: [number, number, number] }) {
  return (
    <group name="floppy-drive" position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.102, 0.026, 0.147]} />
        <meshStandardMaterial color={theme.pcPlastic} roughness={0.6} />
      </mesh>
      {/* Disk slot */}
      <mesh position={[0, 0.003, 0.0736]}>
        <boxGeometry args={[0.092, 0.0035, 0.001]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.5} />
      </mesh>
      {/* Eject button + activity LED */}
      <mesh position={[0.042, -0.008, 0.0736]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.0035, 0.0035, 0.003, 12]} />
        <meshStandardMaterial color="#141414" roughness={0.5} />
      </mesh>
      <mesh position={[-0.04, -0.008, 0.0736]}>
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
