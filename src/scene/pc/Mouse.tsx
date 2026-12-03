import { RoundedBox } from '@react-three/drei';
import { theme } from '../../app/theme';
import { remap01 } from './caseOpen';
import { MOUSE_SLIDE_OFFSET } from '../sceneConstants';
import { MOUSE_LENGTH, MOUSE_WIDTH, MOUSE_HEIGHT } from './constants';

const PAD_WIDTH = MOUSE_WIDTH * 2.6;
const PAD_LENGTH = MOUSE_LENGTH * 2.3;
const PAD_THICKNESS = 0.003;
/** Mouse + pad dim + slide slightly aside during this slice of the shared case-open progress. */
const SLIDE_WINDOW: [number, number] = [0, 0.3];

/** Beige ball mouse resting on its own small dark mousepad — CLAUDE.md §3 "hero composition". */
export default function Mouse({ position, caseOpen }: { position: [number, number, number]; caseOpen: number }) {
  const slideT = remap01(caseOpen, SLIDE_WINDOW[0], SLIDE_WINDOW[1]);
  // Dim, don't vanish — same Phase 6 change as CRT.tsx/Keyboard.tsx.
  const opacity = 1 - slideT * 0.45;
  const offset: [number, number, number] = [
    position[0] + MOUSE_SLIDE_OFFSET[0] * slideT,
    position[1] + MOUSE_SLIDE_OFFSET[1] * slideT,
    position[2] + MOUSE_SLIDE_OFFSET[2] * slideT,
  ];

  return (
    <group name="mouse" position={offset} visible={opacity > 0.01}>
      {/* Small dark mousepad under the mouse */}
      <RoundedBox
        args={[PAD_WIDTH, PAD_THICKNESS, PAD_LENGTH]}
        radius={0.006}
        smoothness={2}
        position={[0, PAD_THICKNESS / 2, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#14130f" roughness={0.9} transparent opacity={opacity} />
      </RoundedBox>

      <mesh
        position={[0, PAD_THICKNESS + MOUSE_HEIGHT / 2, 0]}
        scale={[1, MOUSE_HEIGHT / MOUSE_WIDTH, MOUSE_LENGTH / MOUSE_WIDTH]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[MOUSE_WIDTH / 2, 16, 12]} />
        <meshStandardMaterial color={theme.pcPlastic} roughness={0.5} metalness={0.03} transparent opacity={opacity} />
      </mesh>
      {/* cable — thin enough a cast shadow never reads (CLAUDE.md §3 perf budget) */}
      <mesh position={[0, PAD_THICKNESS + 0.004, MOUSE_LENGTH / 2]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.002, 0.002, 0.04, 6]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.6} transparent opacity={opacity} />
      </mesh>
      {/* ball, barely visible underneath */}
      <mesh position={[0, PAD_THICKNESS + 0.003, 0.01]}>
        <sphereGeometry args={[0.012, 12, 12]} />
        <meshStandardMaterial color="#6b6b66" roughness={0.6} metalness={0.2} transparent opacity={opacity} />
      </mesh>
    </group>
  );
}
