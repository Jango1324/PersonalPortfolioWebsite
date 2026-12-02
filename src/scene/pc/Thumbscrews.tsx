import { Instance, Instances } from '@react-three/drei';
import { THUMBSCREW_EXPLODE, remap01 } from './explodeConstants';
import { TOWER_WIDTH, TOWER_HEIGHT, TOWER_DEPTH, THUMBSCREW_RADIUS, THUMBSCREW_DEPTH } from './constants';

const SCREW_POSITIONS: [number, number, number][] = [
  [TOWER_WIDTH / 2 + THUMBSCREW_DEPTH / 2, TOWER_HEIGHT - 0.04, -TOWER_DEPTH / 2 + 0.03],
  [TOWER_WIDTH / 2 + THUMBSCREW_DEPTH / 2, TOWER_HEIGHT / 2, -TOWER_DEPTH / 2 + 0.03],
  [TOWER_WIDTH / 2 + THUMBSCREW_DEPTH / 2, 0.04, -TOWER_DEPTH / 2 + 0.03],
];
/** A small per-screw stagger within the shared window so they pop out one after another. */
const STAGGER = 0.05;

/**
 * 2-3 thumbscrews securing the side panel at the back edge. Pop out and
 * line up beside the panel (staggered) during "Open it up" — CLAUDE.md §3.
 */
export default function Thumbscrews({ explode }: { explode: number }) {
  const positions = SCREW_POSITIONS.map((base, i): [number, number, number] => {
    const [start, end] = THUMBSCREW_EXPLODE.window;
    const t = remap01(explode, start + i * STAGGER, end + i * STAGGER);
    return [
      base[0] + THUMBSCREW_EXPLODE.offset[0] * t,
      base[1] + THUMBSCREW_EXPLODE.offset[1] * t,
      base[2] + THUMBSCREW_EXPLODE.offset[2] * t,
    ];
  });

  return (
    <group name="thumbscrews">
      <Instances limit={positions.length} castShadow>
        <cylinderGeometry args={[THUMBSCREW_RADIUS, THUMBSCREW_RADIUS, THUMBSCREW_DEPTH, 10]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.7} roughness={0.35} />
        {positions.map((position, i) => (
          <Instance key={i} position={position} rotation={[0, 0, Math.PI / 2]} />
        ))}
      </Instances>
      {/* Knurled grip ridges on each head, suggested with a cross-slot */}
      {positions.map((position, i) => (
        <mesh key={i} position={[position[0] + THUMBSCREW_DEPTH / 2 + 0.001, position[1], position[2]]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[THUMBSCREW_RADIUS * 0.8, 0.0012, 6, 10]} />
          <meshStandardMaterial color="#8a8a86" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}
