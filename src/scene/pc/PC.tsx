import Tower from './Tower';
import SidePanel from './SidePanel';
import Thumbscrews from './Thumbscrews';
import CRT from './CRT';
import Keyboard from './Keyboard';
import Mouse from './Mouse';
import Webcam from './Webcam';
import { TOWER_EXPLODE_YAW, WEBCAM_TOWER_JOIN_OFFSET } from '../sceneConstants';
import { remap01 } from './explodeConstants';
import { CRT_WIDTH, TOWER_WIDTH, RIG_GAP, CRT_HEIGHT, CRT_STAND_HEIGHT, CRT_DEPTH } from './constants';

const TOWER_X = -(CRT_WIDTH / 2 + RIG_GAP + TOWER_WIDTH / 2);
/** Tower turns to its ¾ left-side view across this slice of the shared explode progress. */
const TOWER_ROTATE_WINDOW: [number, number] = [0.1, 0.45];

const WEBCAM_CRT_POSITION: [number, number, number] = [0, CRT_STAND_HEIGHT + CRT_HEIGHT + 0.015 + 0.004, CRT_DEPTH * 0.25];
const WEBCAM_JOIN_POSITION: [number, number, number] = [
  TOWER_X + WEBCAM_TOWER_JOIN_OFFSET[0],
  WEBCAM_TOWER_JOIN_OFFSET[1],
  WEBCAM_TOWER_JOIN_OFFSET[2],
];

interface PcProps {
  /** 0 = CRT dark/idle, 1 = powered on — CLAUDE.md §3 "Power on path". */
  power: number;
  /** 0 = closed/assembled, 1 = fully exploded — CLAUDE.md §3 "Open it up path". */
  explode: number;
  /** Hotspots only respond to hover/click once the teardown view has fully settled. */
  interactive: boolean;
}

/** The whole PC setup: tower (+ side panel + thumbscrews), CRT, keyboard, mouse — CLAUDE.md §3/§9. */
export default function PC({ power, explode, interactive }: PcProps) {
  const towerRotateT = remap01(explode, TOWER_ROTATE_WINDOW[0], TOWER_ROTATE_WINDOW[1]);

  return (
    <group name="pc">
      <group position={[TOWER_X, 0, -0.02]} rotation={[0, TOWER_EXPLODE_YAW * towerRotateT, 0]}>
        <Tower explode={explode} interactive={interactive} />
        <SidePanel explode={explode} />
        <Thumbscrews explode={explode} />
      </group>
      <CRT explode={explode} power={power} />
      <group position={[-0.13, 0, 0.3]}>
        <Keyboard explode={explode} />
      </group>
      <Mouse position={[0.12, 0, 0.3]} explode={explode} />
      <Webcam
        crtPosition={WEBCAM_CRT_POSITION}
        joinPosition={WEBCAM_JOIN_POSITION}
        explode={explode}
        interactive={interactive}
      />
    </group>
  );
}
