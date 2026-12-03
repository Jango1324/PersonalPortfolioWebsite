import Tower from './Tower';
import SidePanel from './SidePanel';
import Thumbscrews from './Thumbscrews';
import CRT from './CRT';
import Keyboard from './Keyboard';
import Mouse from './Mouse';
import Webcam from './Webcam';
import { TOWER_SIDE_YAW } from '../sceneConstants';
import { remap01 } from './caseOpen';
import { CRT_WIDTH, TOWER_WIDTH, RIG_GAP, CRT_HEIGHT, CRT_STAND_HEIGHT, CRT_DEPTH } from './constants';

const TOWER_X = -(CRT_WIDTH / 2 + RIG_GAP + TOWER_WIDTH / 2);
/** Tower turns to its ¾ left-side view across this slice of the shared case-open progress. */
const TOWER_ROTATE_WINDOW: [number, number] = [0.1, 0.45];

const WEBCAM_CRT_POSITION: [number, number, number] = [0, CRT_STAND_HEIGHT + CRT_HEIGHT + 0.015 + 0.004, CRT_DEPTH * 0.25];

interface PcProps {
  /** 0 = CRT dark/idle, 1 = powered on — CLAUDE.md §3 "Power on path". */
  power: number;
  /** 0 = case closed, 1 = side panel fully open + camera pushed into the interior — CLAUDE.md §3 "Open it up path". */
  caseOpen: number;
  /** Hotspots only respond to hover/click once the interior view has fully settled. */
  interactive: boolean;
}

/** The whole PC setup: tower (+ side panel + thumbscrews), CRT, keyboard, mouse — CLAUDE.md §3/§9. */
export default function PC({ power, caseOpen, interactive }: PcProps) {
  const towerRotateT = remap01(caseOpen, TOWER_ROTATE_WINDOW[0], TOWER_ROTATE_WINDOW[1]);

  return (
    <group name="pc">
      <group position={[TOWER_X, 0, -0.02]} rotation={[0, TOWER_SIDE_YAW * towerRotateT, 0]}>
        <Tower interactive={interactive} />
        <SidePanel caseOpen={caseOpen} />
        <Thumbscrews caseOpen={caseOpen} />
      </group>
      <CRT caseOpen={caseOpen} power={power} />
      <group position={[-0.13, 0, 0.3]}>
        <Keyboard caseOpen={caseOpen} />
      </group>
      <Mouse position={[0.12, 0, 0.3]} caseOpen={caseOpen} />
      <Webcam crtPosition={WEBCAM_CRT_POSITION} />
    </group>
  );
}
