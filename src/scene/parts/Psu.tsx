import { Instance, Instances } from '@react-three/drei';

const VENT_ROWS = 4;
const VENT_COLS = 6;
const vents: [number, number][] = [];
for (let r = 0; r < VENT_ROWS; r++) {
  for (let c = 0; c < VENT_COLS; c++) {
    vents.push([-0.035 + c * 0.014, -0.055 + r * 0.03]);
  }
}

/** Each cable's own position/rotation, hand-placed (not derived) — a small fan of individual
 * leads bending down and out toward the motherboard/drives, rather than one bare cylinder. */
const CABLES: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
}[] = [
  { position: [0.025, -0.03, -0.075], rotation: [0.5, 0, 0.15], color: '#2a2a2a' },
  { position: [-0.015, -0.035, -0.078], rotation: [0.55, 0, -0.1], color: '#2a2a2a' },
  { position: [0.045, -0.025, -0.07], rotation: [0.45, 0, 0.35], color: '#b02020' },
  { position: [-0.04, -0.03, -0.072], rotation: [0.5, 0, -0.3], color: '#d8c020' },
];

/** PSU — About / Education project, "what powers me" (CLAUDE.md §3 table). Top-face vents and
 * a small cable bundle (not one bare cylinder) fanning toward the motherboard/drives bring it
 * up to "authentic, highly detailed" for the case interior (Phase 6). */
export default function Psu({ position }: { position: [number, number, number] }) {
  return (
    <group name="psu-internal" position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.09, 0.14]} />
        <meshStandardMaterial color="#d8d2c0" roughness={0.55} metalness={0.15} />
      </mesh>

      {/* Fan vents on the top face */}
      <Instances limit={vents.length}>
        <circleGeometry args={[0.0035, 8]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.4} />
        {vents.map(([x, z], i) => (
          <Instance key={i} position={[x, 0.0451, z]} rotation={[-Math.PI / 2, 0, 0]} />
        ))}
      </Instances>

      {/* Cable bundle exiting toward the motherboard/drives */}
      {CABLES.map(({ position: pos, rotation, color }, i) => (
        <mesh key={i} position={pos} rotation={rotation}>
          <cylinderGeometry args={[0.0032, 0.0032, 0.09, 8]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}
