/**
 * Dorm room shell — CLAUDE.md §3 revision. The desk/pegboard/shelf cluster
 * from earlier phases keeps its existing world coordinates (back wall at
 * BACK_WALL_Z, floor at FLOOR_Y flush with the desk's underside — changing
 * either would mean re-deriving every calibrated height in the scene), and
 * the room is built as a ~3.6 x 3.0 x 2.5m volume around it.
 */
export const ROOM_WIDTH = 3.6;
export const ROOM_DEPTH = 3.0;
export const ROOM_HEIGHT = 2.5;

export const FLOOR_Y = -0.04;
export const CEILING_Y = FLOOR_Y + ROOM_HEIGHT;
export const BACK_WALL_Z = -0.42;
export const FRONT_WALL_Z = BACK_WALL_Z + ROOM_DEPTH;
export const LEFT_WALL_X = -ROOM_WIDTH / 2;
export const RIGHT_WALL_X = ROOM_WIDTH / 2;

export const BASEBOARD_HEIGHT = 0.1;

// Window opening, centered on the right wall (+X) — the lamp sits on the
// opposite (left) side, so the window's cool rim light reads as a real
// second light source (CLAUDE.md §3.5).
export const WINDOW_CENTER_Y = 1.25;
export const WINDOW_CENTER_Z = 0.9;
export const WINDOW_WIDTH = 1.1;
export const WINDOW_HEIGHT = 1.25;

// Door opening, centered on the front wall — the intro camera starts just inside it.
// Kept clear of the record corner (front-left) so the establishing shot isn't dominated by it.
export const DOOR_CENTER_X = -0.2;
export const DOOR_WIDTH = 0.9;
export const DOOR_HEIGHT = 2.05;
