import RoomShell from './RoomShell';
import Door from './Door';
import Window from './Window';
import Bed from './Bed';
import Bookshelf from './Bookshelf';
import RecordCorner from './RecordCorner';
import StringLights from './StringLights';
import { FLOOR_Y } from './constants';

/**
 * Everything that makes the workbench a dorm room, bundled into one
 * lazy-loaded chunk so the desk/PC — the hero — paints first and the room
 * fills in a frame later (CLAUDE.md §3/§8 progressive loading).
 */
export default function Room() {
  return (
    <group name="room">
      <RoomShell />
      <Door />
      <Window />
      <StringLights />
      <Bed position={[1.3, FLOOR_Y, -0.15]} />
      <Bookshelf position={[1.0, FLOOR_Y, -0.38]} />
      <RecordCorner position={[-1.35, FLOOR_Y, 0.55]} />
    </group>
  );
}
