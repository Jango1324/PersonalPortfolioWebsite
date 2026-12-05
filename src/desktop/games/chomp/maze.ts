/** Procedural maze generation + hunter chase logic for Chomp — CLAUDE.md §5 Phase 4 "Games
 * folder": "an original maze game (not a Pac-Man reskin)". Cells are a grid with per-cell wall
 * bitmasks, carved with a randomized depth-first backtracker (a standard, generic maze
 * algorithm — the game built on top of it, its name, and its art are original). */
export const COLS = 15;
export const ROWS = 11;

const N = 1;
const E = 2;
const S = 4;
const W = 8;
const OPPOSITE: Record<number, number> = { [N]: S, [E]: W, [S]: N, [W]: E };
const DELTA: Record<number, { dx: number; dy: number }> = {
  [N]: { dx: 0, dy: -1 },
  [E]: { dx: 1, dy: 0 },
  [S]: { dx: 0, dy: 1 },
  [W]: { dx: -1, dy: 0 },
};

export interface Point {
  x: number;
  y: number;
}

export interface MazeState {
  walls: number[][]; // [y][x] bitmask of open walls (passages)
  pellets: boolean[][];
  player: Point;
  hunters: Point[];
  score: number;
  alive: boolean;
  won: boolean;
}

function carve(walls: number[][]) {
  const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
  const stack: Point[] = [{ x: 0, y: 0 }];
  visited[0][0] = true;
  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const dirs = [N, E, S, W].sort(() => Math.random() - 0.5);
    let carved = false;
    for (const dir of dirs) {
      const { dx, dy } = DELTA[dir];
      const nx = current.x + dx;
      const ny = current.y + dy;
      if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS || visited[ny][nx]) continue;
      walls[current.y][current.x] |= dir;
      walls[ny][nx] |= OPPOSITE[dir];
      visited[ny][nx] = true;
      stack.push({ x: nx, y: ny });
      carved = true;
      break;
    }
    if (!carved) stack.pop();
  }
}

export function canMove(walls: number[][], from: Point, dir: number): boolean {
  return (walls[from.y][from.x] & dir) !== 0;
}

export function createMaze(): MazeState {
  const walls: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  carve(walls);
  const pellets = Array.from({ length: ROWS }, () => Array(COLS).fill(true));
  pellets[0][0] = false;
  const hunterSpots = [
    { x: COLS - 1, y: 0 },
    { x: COLS - 1, y: ROWS - 1 },
  ];
  for (const h of hunterSpots) pellets[h.y][h.x] = false;
  return {
    walls,
    pellets,
    player: { x: 0, y: 0 },
    hunters: hunterSpots,
    score: 0,
    alive: true,
    won: false,
  };
}

export { N, E, S, W };

export function movePlayer(state: MazeState, dir: number): MazeState {
  if (!state.alive || state.won) return state;
  if (!canMove(state.walls, state.player, dir)) return state;
  const { dx, dy } = DELTA[dir];
  const player = { x: state.player.x + dx, y: state.player.y + dy };
  const pellets = state.pellets.map((row) => [...row]);
  let score = state.score;
  if (pellets[player.y][player.x]) {
    pellets[player.y][player.x] = false;
    score += 10;
  }
  const won = pellets.every((row) => row.every((p) => !p));
  const alive = !state.hunters.some((h) => h.x === player.x && h.y === player.y);
  return { ...state, player, pellets, score, won, alive };
}

function stepHunter(walls: number[][], hunter: Point, target: Point): Point {
  let best = hunter;
  let bestDist = Infinity;
  for (const dir of [N, E, S, W]) {
    if (!canMove(walls, hunter, dir)) continue;
    const { dx, dy } = DELTA[dir];
    const next = { x: hunter.x + dx, y: hunter.y + dy };
    const dist = Math.abs(next.x - target.x) + Math.abs(next.y - target.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = next;
    }
  }
  return best;
}

export function stepHunters(state: MazeState): MazeState {
  if (!state.alive || state.won) return state;
  const hunters = state.hunters.map((h) => stepHunter(state.walls, h, state.player));
  const alive = !hunters.some((h) => h.x === state.player.x && h.y === state.player.y);
  return { ...state, hunters, alive };
}
