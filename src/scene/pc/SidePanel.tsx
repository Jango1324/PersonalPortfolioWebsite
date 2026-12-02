import { RoundedBox } from '@react-three/drei';
import { theme } from '../../app/theme';
import { useRoughnessNoiseTexture } from '../pcMaterials';
import { SIDE_PANEL_EXPLODE, remap01 } from './explodeConstants';
import { TOWER_WIDTH, TOWER_HEIGHT, TOWER_DEPTH, PANEL_THICKNESS, PANEL_INSET } from './constants';

/**
 * The tower's removable side panel, flush against the +X face — modelled as
 * its own named mesh (not fused into Tower's shell). Slides out and parks
 * semi-transparent during "Open it up" — CLAUDE.md §3 "Open it up path".
 */
export default function SidePanel({ explode }: { explode: number }) {
  const noise = useRoughnessNoiseTexture();
  const t = remap01(explode, SIDE_PANEL_EXPLODE.window[0], SIDE_PANEL_EXPLODE.window[1]);
  const base: [number, number, number] = [TOWER_WIDTH / 2 + PANEL_THICKNESS / 2, TOWER_HEIGHT / 2, 0];
  const position: [number, number, number] = [
    base[0] + SIDE_PANEL_EXPLODE.offset[0] * t,
    base[1] + SIDE_PANEL_EXPLODE.offset[1] * t,
    base[2] + SIDE_PANEL_EXPLODE.offset[2] * t,
  ];
  // Parks semi-transparent once fully out, rather than fully invisible — still reads as "the panel", just set aside.
  const opacity = 1 - t * 0.55;

  return (
    <group name="side-panel" position={position}>
      <RoundedBox
        args={[PANEL_THICKNESS, TOWER_HEIGHT - PANEL_INSET * 2, TOWER_DEPTH - PANEL_INSET * 2]}
        radius={0.003}
        smoothness={3}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={theme.pcPlastic} roughness={0.6} roughnessMap={noise} metalness={0.05} transparent opacity={opacity} />
      </RoundedBox>
    </group>
  );
}
