import {
  ROOM_WIDTH,
  ROOM_DEPTH,
  FLOOR_Y,
  CEILING_Y,
  BACK_WALL_Z,
  FRONT_WALL_Z,
  LEFT_WALL_X,
  RIGHT_WALL_X,
  BASEBOARD_HEIGHT,
  WINDOW_CENTER_Y,
  WINDOW_CENTER_Z,
  WINDOW_WIDTH,
  WINDOW_HEIGHT,
  DOOR_CENTER_X,
  DOOR_WIDTH,
  DOOR_HEIGHT,
} from './constants';

const WALL_COLOR = '#d8d4c8';
const WALL_THICKNESS = 0.08;

/** A vertical wall segment, as a single box (merges well, avoids per-brick draw calls). */
function WallSegment({
  center,
  width,
  height,
  axis,
}: {
  center: [number, number, number];
  width: number;
  height: number;
  axis: 'x' | 'z';
}) {
  const args: [number, number, number] =
    axis === 'x' ? [width, height, WALL_THICKNESS] : [WALL_THICKNESS, height, width];
  return (
    <mesh position={center} receiveShadow castShadow>
      <boxGeometry args={args} />
      <meshStandardMaterial color={WALL_COLOR} roughness={0.92} />
    </mesh>
  );
}

/**
 * Floor, ceiling, left/right/front walls (the back wall + pegboard stay in
 * Backdrop.tsx), baseboards, and a rug — CLAUDE.md §3 dorm-room revision.
 * The right wall has a window-shaped gap (left/right/top/bottom strips), the
 * front wall has a door-shaped gap, both built from plain boxes rather than
 * a CSG cutout. Kept to a handful of merge-friendly meshes for the
 * <200-draw-call budget.
 */
export default function RoomShell() {
  const roomCenterZ = (BACK_WALL_Z + FRONT_WALL_Z) / 2;
  const wallHeight = CEILING_Y - FLOOR_Y;
  const wallCenterY = FLOOR_Y + wallHeight / 2;

  // Right wall (window) split into 4 strips around the opening.
  const winTop = WINDOW_CENTER_Y + WINDOW_HEIGHT / 2;
  const winBottom = WINDOW_CENTER_Y - WINDOW_HEIGHT / 2;
  const winLeft = WINDOW_CENTER_Z - WINDOW_WIDTH / 2;
  const winRight = WINDOW_CENTER_Z + WINDOW_WIDTH / 2;

  // Front wall (door) split into 3 strips around the opening (floor to door height).
  const doorLeft = DOOR_CENTER_X - DOOR_WIDTH / 2;
  const doorRight = DOOR_CENTER_X + DOOR_WIDTH / 2;

  return (
    <group name="room-shell">
      {/* Floor */}
      <mesh position={[0, FLOOR_Y, roomCenterZ]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[ROOM_WIDTH, ROOM_DEPTH]} />
        <meshStandardMaterial color="#8a7458" roughness={0.75} />
      </mesh>
      {/* Rug under the desk */}
      <mesh position={[-0.1, FLOOR_Y + 0.002, 0.15]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[1.6, 1.1]} />
        <meshStandardMaterial color="#5a3a3a" roughness={0.95} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, CEILING_Y, roomCenterZ]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[ROOM_WIDTH, ROOM_DEPTH]} />
        <meshStandardMaterial color="#e8e6de" roughness={0.95} />
      </mesh>
      {/* Switched-off ceiling light fixture */}
      <mesh position={[0, CEILING_Y - 0.03, roomCenterZ]} rotation-x={Math.PI / 2}>
        <circleGeometry args={[0.18, 20]} />
        <meshStandardMaterial color="#c9c7c0" roughness={0.6} />
      </mesh>

      {/* Left wall (plain) */}
      <WallSegment center={[LEFT_WALL_X, wallCenterY, roomCenterZ]} width={ROOM_DEPTH} height={wallHeight} axis="z" />

      {/* Right wall, split around the window */}
      <WallSegment
        center={[RIGHT_WALL_X, wallCenterY, (BACK_WALL_Z + winLeft) / 2]}
        width={winLeft - BACK_WALL_Z}
        height={wallHeight}
        axis="z"
      />
      <WallSegment
        center={[RIGHT_WALL_X, wallCenterY, (winRight + FRONT_WALL_Z) / 2]}
        width={FRONT_WALL_Z - winRight}
        height={wallHeight}
        axis="z"
      />
      <WallSegment
        center={[RIGHT_WALL_X, (winTop + CEILING_Y) / 2, WINDOW_CENTER_Z]}
        width={WINDOW_WIDTH}
        height={CEILING_Y - winTop}
        axis="z"
      />
      <WallSegment
        center={[RIGHT_WALL_X, (FLOOR_Y + winBottom) / 2, WINDOW_CENTER_Z]}
        width={WINDOW_WIDTH}
        height={winBottom - FLOOR_Y}
        axis="z"
      />

      {/* Front wall, split around the door */}
      <WallSegment
        center={[(LEFT_WALL_X + doorLeft) / 2, wallCenterY, FRONT_WALL_Z]}
        width={doorLeft - LEFT_WALL_X}
        height={wallHeight}
        axis="x"
      />
      <WallSegment
        center={[(doorRight + RIGHT_WALL_X) / 2, wallCenterY, FRONT_WALL_Z]}
        width={RIGHT_WALL_X - doorRight}
        height={wallHeight}
        axis="x"
      />
      <WallSegment
        center={[DOOR_CENTER_X, (FLOOR_Y + DOOR_HEIGHT + CEILING_Y) / 2, FRONT_WALL_Z]}
        width={DOOR_WIDTH}
        height={CEILING_Y - (FLOOR_Y + DOOR_HEIGHT)}
        axis="x"
      />

      {/* Baseboards along the two plain-ish runs (left + front, skipping door/window gaps for simplicity) */}
      <mesh position={[LEFT_WALL_X + 0.01, FLOOR_Y + BASEBOARD_HEIGHT / 2, roomCenterZ]}>
        <boxGeometry args={[0.02, BASEBOARD_HEIGHT, ROOM_DEPTH]} />
        <meshStandardMaterial color="#f2f0e8" roughness={0.6} />
      </mesh>
    </group>
  );
}
