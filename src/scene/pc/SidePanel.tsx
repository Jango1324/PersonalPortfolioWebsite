import { RoundedBox } from '@react-three/drei';
import { theme } from '../../app/theme';
import { useRoughnessNoiseTexture } from '../pcMaterials';
import { PANEL_WINDOW, PANEL_MAX_DOOR_ANGLE, remap01 } from './caseOpen';
import { TOWER_WIDTH, TOWER_HEIGHT, TOWER_DEPTH, PANEL_THICKNESS, PANEL_INSET } from './constants';

const PANEL_LENGTH = TOWER_DEPTH - PANEL_INSET * 2;

/**
 * The tower's removable side panel, flush against the +X face — modelled as
 * its own named mesh (not fused into Tower's shell, which is itself split
 * into separate wall slabs leaving this face open — see `Tower.tsx`). A
 * real hinged door: a pivot group sits at the panel's rear (−Z) vertical
 * edge, and the panel mesh is offset `+Z` inside it so rotating the pivot's
 * Y axis swings the door open, staying fully opaque throughout — CLAUDE.md
 * §3 "Open it up path" (Phase 6, replacing the earlier slide-away explode).
 */
export default function SidePanel({ caseOpen }: { caseOpen: number }) {
  const noise = useRoughnessNoiseTexture();
  const t = remap01(caseOpen, PANEL_WINDOW[0], PANEL_WINDOW[1]);
  const doorAngle = t * PANEL_MAX_DOOR_ANGLE;
  const hingePosition: [number, number, number] = [TOWER_WIDTH / 2 + PANEL_THICKNESS / 2, TOWER_HEIGHT / 2, -PANEL_LENGTH / 2];

  return (
    <group name="side-panel" position={hingePosition} rotation={[0, doorAngle, 0]}>
      <RoundedBox
        args={[PANEL_THICKNESS, TOWER_HEIGHT - PANEL_INSET * 2, PANEL_LENGTH]}
        radius={0.003}
        smoothness={3}
        position={[0, 0, PANEL_LENGTH / 2]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={theme.pcPlasticDark} roughness={0.75} roughnessMap={noise} metalness={0.03} />
      </RoundedBox>
    </group>
  );
}
