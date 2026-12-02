import Tower from './Tower';
import SidePanel from './SidePanel';
import Thumbscrews from './Thumbscrews';
import CRT from './CRT';
import Keyboard from './Keyboard';
import Mouse from './Mouse';
import { CRT_WIDTH, TOWER_WIDTH, RIG_GAP } from './constants';

const TOWER_X = -(CRT_WIDTH / 2 + RIG_GAP + TOWER_WIDTH / 2);

/** The whole PC setup: tower (+ side panel + thumbscrews), CRT, keyboard, mouse — CLAUDE.md §3/§9. */
export default function PC() {
  return (
    <group name="pc">
      <group position={[TOWER_X, 0, -0.02]}>
        <Tower />
        <SidePanel />
        <Thumbscrews />
      </group>
      <CRT />
      <group position={[-0.13, 0, 0.3]}>
        <Keyboard />
      </group>
      <Mouse position={[0.12, 0, 0.3]} />
    </group>
  );
}
