import { Instance, Instances } from '@react-three/drei';
import {
  BASE_HEIGHT,
  KEY_SIZE,
  KEY_GAP,
  KEY_HEIGHT,
  KEYBOARD_COLS,
  KEYBOARD_ROWS,
} from './constants';

const STEP = KEY_SIZE + KEY_GAP;
const GRID_WIDTH = KEYBOARD_COLS * STEP;
const DECK_TOP_Y = BASE_HEIGHT + 0.0015;
const ROW_OFFSET = 0.015;

const keyPositions: [number, number, number][] = [];
for (let row = 0; row < KEYBOARD_ROWS; row++) {
  for (let col = 0; col < KEYBOARD_COLS; col++) {
    const x = (col - (KEYBOARD_COLS - 1) / 2) * STEP;
    const z = (row - (KEYBOARD_ROWS - 1) / 2) * STEP - ROW_OFFSET;
    keyPositions.push([x, DECK_TOP_Y + KEY_HEIGHT / 2, z]);
  }
}

/** Tall grey keycap grid, instanced — one geometry/material, many transforms. */
export default function Keyboard() {
  return (
    <group name="keyboard" position={[0, 0, 0.005]}>
      <Instances limit={KEYBOARD_COLS * KEYBOARD_ROWS} castShadow receiveShadow>
        <boxGeometry args={[KEY_SIZE, KEY_HEIGHT, KEY_SIZE]} />
        <meshStandardMaterial color="#9a9a94" roughness={0.65} />
        {keyPositions.map((position, i) => (
          <Instance key={i} position={position} />
        ))}
      </Instances>

      {/* Spacebar — wider single key, centered in the front row */}
      <mesh
        position={[0, DECK_TOP_Y + KEY_HEIGHT / 2, (KEYBOARD_ROWS - 1) * 0.5 * STEP - ROW_OFFSET + STEP]}
        castShadow
      >
        <boxGeometry args={[GRID_WIDTH * 0.32, KEY_HEIGHT, KEY_SIZE]} />
        <meshStandardMaterial color="#9a9a94" roughness={0.65} />
      </mesh>
    </group>
  );
}
