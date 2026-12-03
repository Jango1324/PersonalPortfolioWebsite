import { Instance, Instances, RoundedBox } from '@react-three/drei';
import { theme } from '../../app/theme';
import { useRoughnessNoiseTexture } from '../pcMaterials';
import { remap01 } from './caseOpen';
import { KEYBOARD_SLIDE_OFFSET } from '../sceneConstants';
import { KEYBOARD_DEPTH, KEYBOARD_HEIGHT, KEY_SIZE, KEY_GAP, KEY_HEIGHT } from './constants';

const STEP = KEY_SIZE + KEY_GAP;
const MAIN_COLS = 18;
const NUMPAD_COLS = 5;
const ROWS = 5;
const BLOCK_GAP = 0.016;

const MAIN_WIDTH = MAIN_COLS * STEP;
const NUMPAD_WIDTH = NUMPAD_COLS * STEP;
const TOTAL_WIDTH = MAIN_WIDTH + BLOCK_GAP + NUMPAD_WIDTH;
const DECK_TOP_Y = KEYBOARD_HEIGHT;
/** Keyboard dims + slides slightly aside during this slice of the shared case-open progress. */
const SLIDE_WINDOW: [number, number] = [0, 0.3];

function buildGrid(cols: number, offsetX: number): [number, number, number][] {
  const positions: [number, number, number][] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < cols; col++) {
      const x = offsetX + (col - (cols - 1) / 2) * STEP;
      const z = (row - (ROWS - 1) / 2) * STEP;
      positions.push([x, DECK_TOP_Y + KEY_HEIGHT / 2, z]);
    }
  }
  return positions;
}

const mainKeys = buildGrid(MAIN_COLS, -(NUMPAD_WIDTH + BLOCK_GAP) / 2);
const numpadKeys = buildGrid(NUMPAD_COLS, (MAIN_WIDTH + BLOCK_GAP) / 2);

/**
 * Beige desktop keyboard, ~0.46m wide — full alpha block + numpad silhouette.
 * Dims and slides slightly aside during "Open it up" (`caseOpen`) — CLAUDE.md §3.
 */
export default function Keyboard({ caseOpen }: { caseOpen: number }) {
  const noise = useRoughnessNoiseTexture(3);

  const slideT = remap01(caseOpen, SLIDE_WINDOW[0], SLIDE_WINDOW[1]);
  // Dim, don't vanish — Phase 6's "dim and slide slightly aside" (CRT.tsx has the same change).
  const opacity = 1 - slideT * 0.45;
  const offset: [number, number, number] = [
    KEYBOARD_SLIDE_OFFSET[0] * slideT,
    KEYBOARD_SLIDE_OFFSET[1] * slideT,
    KEYBOARD_SLIDE_OFFSET[2] * slideT,
  ];

  return (
    <group name="keyboard" position={offset} visible={opacity > 0.01}>
      <RoundedBox
        args={[TOTAL_WIDTH + 0.03, KEYBOARD_HEIGHT, KEYBOARD_DEPTH]}
        radius={0.004}
        smoothness={3}
        position={[0, KEYBOARD_HEIGHT / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={theme.pcPlastic} roughness={0.6} roughnessMap={noise} metalness={0.03} transparent opacity={opacity} />
      </RoundedBox>

      <Instances limit={mainKeys.length + numpadKeys.length} castShadow receiveShadow>
        <boxGeometry args={[KEY_SIZE, KEY_HEIGHT, KEY_SIZE]} />
        <meshStandardMaterial color="#e6ddc8" roughness={0.55} transparent opacity={opacity} />
        {[...mainKeys, ...numpadKeys].map((position, i) => (
          <Instance key={i} position={position} />
        ))}
      </Instances>

      {/* Spacebar */}
      <mesh position={[-(NUMPAD_WIDTH + BLOCK_GAP) / 2, DECK_TOP_Y + KEY_HEIGHT / 2, (ROWS - 1) * 0.5 * STEP + STEP]} castShadow>
        <boxGeometry args={[MAIN_WIDTH * 0.32, KEY_HEIGHT, KEY_SIZE]} />
        <meshStandardMaterial color="#e6ddc8" roughness={0.55} transparent opacity={opacity} />
      </mesh>
    </group>
  );
}
