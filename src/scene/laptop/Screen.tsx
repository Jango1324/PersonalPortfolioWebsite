import { BASE_WIDTH, LID_DEPTH, BEZEL_THICKNESS } from './constants';

const INNER_WIDTH = BASE_WIDTH - BEZEL_THICKNESS * 2;
const INNER_DEPTH = LID_DEPTH - BEZEL_THICKNESS * 2;

/**
 * The display itself — dark and inert for now. `emissive`/`emissiveIntensity`
 * are left at sensible defaults so a later phase can drive a boot-glow
 * without touching geometry.
 */
export default function Screen() {
  return (
    <group name="screen">
      <mesh>
        <boxGeometry args={[INNER_WIDTH, 0.01, INNER_DEPTH]} />
        <meshPhysicalMaterial
          color="#05140d"
          emissive="#000000"
          emissiveIntensity={0}
          roughness={0.25}
          clearcoat={0.6}
          clearcoatRoughness={0.15}
        />
      </mesh>

      {/* Webcam notch in the top bezel edge */}
      <mesh position={[0, 0.006, -INNER_DEPTH / 2 + 0.03]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial color="#111111" roughness={0.3} />
      </mesh>
    </group>
  );
}
