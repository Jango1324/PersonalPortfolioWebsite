import { Instance, Instances } from '@react-three/drei';
import { StickyNote } from './Props';

const WALL_WIDTH = 9;
const WALL_HEIGHT = 4.5;
const WALL_Z = -2.55;

const PEGBOARD_CENTER_X = -0.6;
const PEGBOARD_WIDTH = 2.6;
const PEGBOARD_HEIGHT = 1.8;
const PEGBOARD_BOTTOM_Y = 1.6;
const PEG_ROWS = 6;
const PEG_COLS = 8;

const pegPositions: [number, number, number][] = [];
for (let r = 0; r < PEG_ROWS; r++) {
  for (let c = 0; c < PEG_COLS; c++) {
    const x = PEGBOARD_CENTER_X - PEGBOARD_WIDTH / 2 + (c + 0.5) * (PEGBOARD_WIDTH / PEG_COLS);
    const y = PEGBOARD_BOTTOM_Y + (r + 0.5) * (PEGBOARD_HEIGHT / PEG_ROWS);
    pegPositions.push([x, y, WALL_Z + 0.016]);
  }
}

/**
 * Dark back wall with a pegboard hint, so the bench doesn't float in a void
 * — CLAUDE.md §3 revision. Scene.tsx's fog does the rest of the fade.
 */
export default function Backdrop() {
  return (
    <group name="backdrop">
      <mesh position={[0, WALL_HEIGHT / 2 - 0.3, WALL_Z]} receiveShadow>
        <planeGeometry args={[WALL_WIDTH, WALL_HEIGHT]} />
        <meshStandardMaterial color="#1b2420" roughness={0.9} />
      </mesh>

      <mesh position={[PEGBOARD_CENTER_X, PEGBOARD_BOTTOM_Y + PEGBOARD_HEIGHT / 2, WALL_Z + 0.01]}>
        <planeGeometry args={[PEGBOARD_WIDTH, PEGBOARD_HEIGHT]} />
        <meshStandardMaterial color="#232e26" roughness={0.85} />
      </mesh>

      <Instances limit={pegPositions.length}>
        <circleGeometry args={[0.02, 8]} />
        <meshStandardMaterial color="#090c09" />
        {pegPositions.map((position, i) => (
          <Instance key={i} position={position} />
        ))}
      </Instances>

      {/* A couple of hung tool silhouettes — screwdriver and a loop of wire */}
      <mesh position={[-1.3, 2.3, WALL_Z + 0.02]} rotation-z={0.1} castShadow>
        <boxGeometry args={[0.05, 0.55, 0.015]} />
        <meshStandardMaterial color="#4a4a46" metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[-1.3, 2.0, WALL_Z + 0.02]} rotation-z={0.1} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.1, 10]} />
        <meshStandardMaterial color="#d8a227" roughness={0.5} />
      </mesh>
      <mesh position={[0.2, 2.15, WALL_Z + 0.02]} rotation-x={Math.PI / 2} castShadow>
        <torusGeometry args={[0.09, 0.016, 8, 16]} />
        <meshStandardMaterial color="#555" metalness={0.4} roughness={0.4} />
      </mesh>

      <StickyNote position={[0.6, 1.75, WALL_Z + 0.03]} wall />
    </group>
  );
}
