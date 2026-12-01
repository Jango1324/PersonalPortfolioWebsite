import { Instance, Instances } from '@react-three/drei';
import { BASE_WIDTH, BASE_DEPTH } from './constants';

const MARGIN_X = 0.042;
const MARGIN_Z = 0.042;
const SCREW_Y = -0.0013;

const SCREW_POSITIONS: [number, number, number][] = [
  [-BASE_WIDTH / 2 + MARGIN_X, SCREW_Y, -BASE_DEPTH / 2 + MARGIN_Z],
  [BASE_WIDTH / 2 - MARGIN_X, SCREW_Y, -BASE_DEPTH / 2 + MARGIN_Z],
  [-BASE_WIDTH / 2 + MARGIN_X, SCREW_Y, BASE_DEPTH / 2 - MARGIN_Z],
  [BASE_WIDTH / 2 - MARGIN_X, SCREW_Y, BASE_DEPTH / 2 - MARGIN_Z],
  [0, SCREW_Y, -BASE_DEPTH / 2 + MARGIN_Z],
  [0, SCREW_Y, BASE_DEPTH / 2 - MARGIN_Z],
];

/** 6 Phillips-style screws holding the bottom panel on — cosmetic until Phase 6 unscrews them. */
export default function Screws() {
  return (
    <group name="screws">
      <Instances limit={SCREW_POSITIONS.length} castShadow>
        <cylinderGeometry args={[0.0022, 0.0022, 0.001, 10]} />
        <meshStandardMaterial color="#6b6b66" roughness={0.4} metalness={0.3} />
        {SCREW_POSITIONS.map((position, i) => (
          <Instance key={i} position={position} />
        ))}
      </Instances>

      {/* Cross slot on each screw head */}
      {SCREW_POSITIONS.map((position, i) => (
        <group key={i} position={position}>
          <mesh rotation-y={0}>
            <boxGeometry args={[0.0028, 0.0004, 0.0004]} />
            <meshStandardMaterial color="#3a3a38" />
          </mesh>
          <mesh rotation-y={Math.PI / 2}>
            <boxGeometry args={[0.0028, 0.0004, 0.0004]} />
            <meshStandardMaterial color="#3a3a38" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
