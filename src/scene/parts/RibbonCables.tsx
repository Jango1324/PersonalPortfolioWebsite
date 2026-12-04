import { Instance, Instances } from '@react-three/drei';

const PLEAT_COUNT = 10;
const PLEAT_ANGLE = 0.35;

const POWER_LEADS: { offset: [number, number, number]; color: string }[] = [
  { offset: [-0.012, 0.01, 0], color: '#2a2a2a' },
  { offset: [0, 0.012, 0.004], color: '#b02020' },
  { offset: [0.012, 0.01, -0.004], color: '#d8c020' },
];

/** Grey IDE ribbon cable, pleated/twisted rather than a flat plane, plus a separate bundle of
 * round power-cable leads alongside it — non-clickable set dressing (CLAUDE.md §3: "grey ribbon
 * cables and a power-cable bundle"), Phase 6 detail pass. */
export default function RibbonCables({ position }: { position: [number, number, number] }) {
  return (
    <group name="ribbon-cables" position={position}>
      {/* Pleated ribbon: short overlapping segments alternating a slight twist, rather than one
          flat plane, so it reads as a folded ribbon rather than a rigid card. */}
      <Instances limit={PLEAT_COUNT} castShadow>
        <boxGeometry args={[0.1, 0.018, 0.0015]} />
        <meshStandardMaterial color="#c0c0b8" roughness={0.6} />
        {Array.from({ length: PLEAT_COUNT }, (_, i) => (
          <Instance
            key={i}
            position={[0, 0.08 - i * 0.016, Math.sin(i * 0.9) * 0.01]}
            rotation={[0, 0, (i % 2 === 0 ? 1 : -1) * PLEAT_ANGLE]}
          />
        ))}
      </Instances>

      {/* Separate power-cable bundle alongside the ribbon */}
      {POWER_LEADS.map(({ offset, color }, i) => (
        <mesh key={i} position={[0.07 + offset[0], offset[1], offset[2]]} rotation={[0.25, 0, 0.1]}>
          <cylinderGeometry args={[0.003, 0.003, 0.14, 8]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}
