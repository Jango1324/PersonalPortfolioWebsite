import { RoundedBox } from '@react-three/drei';
import { theme } from '../../app/theme';
import { BASE_WIDTH, BASE_DEPTH } from './constants';

const PANEL_INSET = 0.03;
const PANEL_THICKNESS = 0.0012;

/**
 * The removable access panel on the underside of the base. Sits flush
 * against the base's bottom face — not visible until Phase 6 flips the
 * laptop over, but modeled now as its own named group.
 */
export default function BottomPanel() {
  return (
    <group name="bottom-panel" position={[0, -PANEL_THICKNESS / 2, 0]}>
      <RoundedBox
        args={[BASE_WIDTH - PANEL_INSET * 2, PANEL_THICKNESS, BASE_DEPTH - PANEL_INSET * 2]}
        radius={0.002}
        smoothness={3}
      >
        <meshStandardMaterial color={theme.laptopPlasticDark} roughness={0.7} />
      </RoundedBox>
    </group>
  );
}
