import { RoundedBox } from '@react-three/drei';
import { theme } from '../../app/theme';
import Screen from './Screen';
import {
  BASE_WIDTH,
  LID_DEPTH,
  LID_THICKNESS,
  HINGE_Y,
  HINGE_Z,
  LID_CLOSED_ROTATION_X,
} from './constants';

/**
 * Lid shell + display, pivoting on a hinge group at the back-top edge of the
 * base. Phase 2 keeps rotation.x pinned to LID_CLOSED_ROTATION_X — a later
 * GSAP timeline animates toward LID_OPEN_ROTATION_X.
 */
export default function Lid() {
  return (
    <group name="lid-hinge" position={[0, HINGE_Y, HINGE_Z]} rotation-x={LID_CLOSED_ROTATION_X}>
      <RoundedBox
        args={[BASE_WIDTH, LID_THICKNESS, LID_DEPTH]}
        radius={0.05}
        smoothness={4}
        position={[0, -LID_THICKNESS / 2, LID_DEPTH / 2]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={theme.laptopPlastic} roughness={0.6} metalness={0.05} />
      </RoundedBox>

      <group position={[0, -LID_THICKNESS + 0.012, LID_DEPTH / 2]}>
        <Screen />
      </group>
    </group>
  );
}
