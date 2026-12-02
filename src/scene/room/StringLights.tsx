import { Instance, Instances } from '@react-three/drei';
import { BACK_WALL_Z, LEFT_WALL_X, RIGHT_WALL_X, CEILING_Y } from './constants';

const BULB_COLOR = '#ffcf8a'; // ~2200K warm white
const STRING_Y = CEILING_Y - 0.22;
const BULB_COUNT = 22;

const bulbs: [number, number, number][] = Array.from({ length: BULB_COUNT }, (_, i) => {
  const t = i / (BULB_COUNT - 1);
  const x = LEFT_WALL_X + 0.3 + t * (RIGHT_WALL_X - LEFT_WALL_X - 0.6);
  const sag = Math.sin(t * Math.PI) * 0.06;
  return [x, STRING_Y - sag, BACK_WALL_Z + 0.03];
});

/** Warm 2200K string lights along the wall above the desk/bed — CLAUDE.md §3 (the fill light). */
export default function StringLights() {
  return (
    <group name="string-lights">
      {/* Cable, a single thin merged strip rather than per-segment meshes */}
      <mesh position={[(LEFT_WALL_X + RIGHT_WALL_X) / 2, STRING_Y - 0.03, BACK_WALL_Z + 0.03]}>
        <boxGeometry args={[RIGHT_WALL_X - LEFT_WALL_X - 0.6, 0.004, 0.004]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
      </mesh>
      <Instances limit={BULB_COUNT}>
        <sphereGeometry args={[0.014, 8, 8]} />
        <meshStandardMaterial color={BULB_COLOR} emissive={BULB_COLOR} emissiveIntensity={1.2} toneMapped={false} />
        {bulbs.map((p, i) => (
          <Instance key={i} position={p} />
        ))}
      </Instances>
    </group>
  );
}
