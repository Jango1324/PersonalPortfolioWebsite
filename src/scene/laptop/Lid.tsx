import { RoundedBox, Text } from '@react-three/drei';
import { theme } from '../../app/theme';
import Screen from './Screen';
import {
  BASE_WIDTH,
  LID_DEPTH,
  LID_THICKNESS,
  HINGE_Y,
  HINGE_Z,
  HINGE_BARREL_RADIUS,
  HINGE_BARREL_LENGTH,
  LID_CLOSED_ROTATION_X,
} from './constants';

/**
 * Lid shell + display, pivoting on a hinge group whose origin sits at the
 * same height as the keyboard deck's back edge (HINGE_Y — see constants.ts).
 * The lid box is positioned with its *bottom* face flush against that pivot
 * (local y = +LID_THICKNESS / 2) and grows upward from there, so the closed
 * lid can never sink below the keycaps no matter the rotation. Phase 2 keeps
 * rotation.x pinned to LID_CLOSED_ROTATION_X — a later GSAP timeline animates
 * toward LID_OPEN_ROTATION_X.
 */
export default function Lid() {
  return (
    <group name="lid-hinge" position={[0, HINGE_Y, HINGE_Z]} rotation-x={LID_CLOSED_ROTATION_X}>
      {/* Hinge barrels — the pivot itself, held just behind the lid's back face so they read clearly */}
      <mesh position={[-BASE_WIDTH / 4, 0, -HINGE_BARREL_RADIUS * 0.6]} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[HINGE_BARREL_RADIUS, HINGE_BARREL_RADIUS, HINGE_BARREL_LENGTH, 14]} />
        <meshStandardMaterial color="#4a4a46" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[BASE_WIDTH / 4, 0, -HINGE_BARREL_RADIUS * 0.6]} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[HINGE_BARREL_RADIUS, HINGE_BARREL_RADIUS, HINGE_BARREL_LENGTH, 14]} />
        <meshStandardMaterial color="#4a4a46" metalness={0.5} roughness={0.4} />
      </mesh>

      <RoundedBox
        args={[BASE_WIDTH, LID_THICKNESS, LID_DEPTH]}
        radius={0.06}
        smoothness={4}
        position={[0, LID_THICKNESS / 2, LID_DEPTH / 2]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={theme.laptopPlastic} roughness={0.6} metalness={0.05} />
      </RoundedBox>

      {/* Darker seam trim where the closed lid meets the base, wrapping the front + back edges */}
      <mesh position={[0, 0.004, 0.015]}>
        <boxGeometry args={[BASE_WIDTH - 0.1, 0.01, 0.03]} />
        <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.004, LID_DEPTH - 0.015]}>
        <boxGeometry args={[BASE_WIDTH - 0.1, 0.01, 0.03]} />
        <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.7} />
      </mesh>

      {/* Front latch nub, straddling the lid/base seam at the front edge */}
      <mesh position={[0, 0.002, LID_DEPTH - 0.01]} castShadow>
        <boxGeometry args={[0.14, 0.03, 0.02]} />
        <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.5} />
      </mesh>

      {/* Embossed logo plate, centered on the lid top */}
      <group position={[0, LID_THICKNESS + 0.001, LID_DEPTH * 0.3]} rotation-x={-Math.PI / 2}>
        <mesh>
          <circleGeometry args={[0.16, 24]} />
          <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.5} metalness={0.15} />
        </mesh>
        <Text
          position={[0, 0, 0.001]}
          fontSize={0.09}
          color={theme.muted}
          anchorX="center"
          anchorY="middle"
        >
          Z
        </Text>
      </group>

      {/* Inner (display) face sits near the lid's bottom — it faces the keyboard when closed */}
      <group position={[0, 0.012, LID_DEPTH / 2]}>
        <Screen />
      </group>
    </group>
  );
}
