import { Instance, Instances, RoundedBox, Text } from '@react-three/drei';
import { theme } from '../../app/theme';
import Screen from './Screen';
import {
  LID_WIDTH,
  LID_DEPTH,
  LID_THICKNESS,
  BASE_WIDTH,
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
 * lid can never sink below the keycaps no matter the rotation. The lid is
 * built narrower than the base (LID_WIDTH < BASE_WIDTH) so a visible step
 * shows at the sides — CLAUDE.md §3 revision. Phase 2 keeps rotation.x
 * pinned to LID_CLOSED_ROTATION_X — a later GSAP timeline animates toward
 * LID_OPEN_ROTATION_X.
 */
export default function Lid() {
  return (
    <group name="lid-hinge" position={[0, HINGE_Y, HINGE_Z]} rotation-x={LID_CLOSED_ROTATION_X}>
      {/* Hinge barrels — the pivot itself, held just behind the lid's back face so they read clearly */}
      <Instances limit={2} castShadow>
        <cylinderGeometry args={[HINGE_BARREL_RADIUS, HINGE_BARREL_RADIUS, HINGE_BARREL_LENGTH, 14]} />
        <meshStandardMaterial color="#4a4a46" metalness={0.5} roughness={0.4} />
        <Instance position={[-BASE_WIDTH / 4, 0, -HINGE_BARREL_RADIUS * 0.6]} rotation={[0, 0, Math.PI / 2]} />
        <Instance position={[BASE_WIDTH / 4, 0, -HINGE_BARREL_RADIUS * 0.6]} rotation={[0, 0, Math.PI / 2]} />
      </Instances>

      <RoundedBox
        args={[LID_WIDTH, LID_THICKNESS, LID_DEPTH]}
        radius={0.004}
        smoothness={4}
        position={[0, LID_THICKNESS / 2, LID_DEPTH / 2]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={theme.laptopPlastic} roughness={0.6} metalness={0.05} />
      </RoundedBox>

      {/* Darker seam trim where the closed lid meets the base, wrapping the front + back edges */}
      <Instances limit={2}>
        <boxGeometry args={[LID_WIDTH - 0.01, 0.001, 0.003]} />
        <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.7} />
        <Instance position={[0, 0.0004, 0.0015]} />
        <Instance position={[0, 0.0004, LID_DEPTH - 0.0015]} />
      </Instances>

      {/* Front latch nub, straddling the lid/base seam at the front edge */}
      <mesh position={[0, 0.0002, LID_DEPTH - 0.001]} castShadow>
        <boxGeometry args={[0.014, 0.003, 0.002]} />
        <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.5} />
      </mesh>

      {/* Embossed logo plate, centered on the lid top */}
      <group position={[0, LID_THICKNESS + 0.0001, LID_DEPTH * 0.3]} rotation-x={-Math.PI / 2}>
        <mesh>
          <circleGeometry args={[0.016, 24]} />
          <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.5} metalness={0.15} />
        </mesh>
        <Text position={[0, 0, 0.0001]} fontSize={0.009} color={theme.muted} anchorX="center" anchorY="middle">
          Z
        </Text>
      </group>

      {/* Sticky note on the lid's front-right corner — CLAUDE.md §3 revision */}
      <group
        position={[LID_WIDTH / 2 - 0.022, LID_THICKNESS + 0.0003, LID_DEPTH - 0.028]}
        rotation-x={-Math.PI / 2}
        rotation-z={0.15}
      >
        <mesh castShadow>
          <planeGeometry args={[0.032, 0.032]} />
          <meshStandardMaterial color="#f5e268" roughness={0.9} />
        </mesh>
        <Text
          position={[0, 0, 0.0001]}
          fontSize={0.0032}
          color="#2a2a1a"
          anchorX="center"
          anchorY="middle"
          maxWidth={0.028}
          textAlign="center"
        >
          {'TODO:\nget co-op'}
        </Text>
      </group>

      {/* Inner (display) face sits near the lid's bottom — it faces the keyboard when closed */}
      <group position={[0, 0.0012, LID_DEPTH / 2]}>
        <Screen />
      </group>
    </group>
  );
}
