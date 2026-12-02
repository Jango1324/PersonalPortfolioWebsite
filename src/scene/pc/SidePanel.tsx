import { RoundedBox } from '@react-three/drei';
import { theme } from '../../app/theme';
import { useRoughnessNoiseTexture } from '../pcMaterials';
import { TOWER_WIDTH, TOWER_HEIGHT, TOWER_DEPTH, PANEL_THICKNESS, PANEL_INSET } from './constants';

/**
 * The tower's removable side panel, flush against the +X face — modelled as
 * its own named mesh (not fused into Tower's shell) so Phase 6 can slide it
 * back and lift it away once the thumbscrews drop.
 */
export default function SidePanel() {
  const noise = useRoughnessNoiseTexture();

  return (
    <group name="side-panel" position={[TOWER_WIDTH / 2 + PANEL_THICKNESS / 2, TOWER_HEIGHT / 2, 0]}>
      <RoundedBox
        args={[PANEL_THICKNESS, TOWER_HEIGHT - PANEL_INSET * 2, TOWER_DEPTH - PANEL_INSET * 2]}
        radius={0.003}
        smoothness={3}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={theme.pcPlastic} roughness={0.6} roughnessMap={noise} metalness={0.05} />
      </RoundedBox>
    </group>
  );
}
