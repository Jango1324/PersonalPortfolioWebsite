import { theme as siteTheme } from '../app/theme';
import type { Line, Span } from './line';

/** `matrix` and `snake` — CLAUDE.md §3.5 easter eggs that need a real tick loop rather than a
 * single command response. Both render into the same `Line[]` model everything else uses, so
 * they work in the canvas CRT renderer and the plain-text/desktop DOM renderer without special
 * casing — they're just another `liveFrame` the terminal shows instead of the scrollback+prompt
 * while active (`terminalStore.ts`'s `liveMode`). */

const MATRIX_COLS = 40;
const MATRIX_ROWS = 14;
const MATRIX_CHARS = 'アイウエオカキクケコサシスセソ01234567890#%&$XYZ';

export function generateMatrixFrame(): Line[] {
  const frame: Line[] = [];
  for (let r = 0; r < MATRIX_ROWS; r++) {
    const spans: Span[] = [];
    for (let c = 0; c < MATRIX_COLS; c++) {
      if (Math.random() < 0.12) {
        spans.push({ text: ' ' });
        continue;
      }
      const char = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
      const bright = Math.random();
      spans.push({ text: char, color: bright > 0.88 ? '#eafff0' : siteTheme.accent });
    }
    frame.push(spans);
  }
  frame.push([{ text: 'press any key to exit matrix mode', color: siteTheme.muted }]);
  return frame;
}

const SNAKE_W = 26;
const SNAKE_H = 12;

export interface SnakeState {
  snake: { x: number; y: number }[];
  dir: { x: number; y: number };
  food: { x: number; y: number };
  score: number;
  alive: boolean;
}

export function createSnakeState(): SnakeState {
  return {
    snake: [
      { x: 6, y: 6 },
      { x: 5, y: 6 },
      { x: 4, y: 6 },
    ],
    dir: { x: 1, y: 0 },
    food: { x: 16, y: 6 },
    score: 0,
    alive: true,
  };
}

function randomFood(snake: { x: number; y: number }[]): { x: number; y: number } {
  let food: { x: number; y: number };
  do {
    food = { x: Math.floor(Math.random() * SNAKE_W), y: Math.floor(Math.random() * SNAKE_H) };
  } while (snake.some((s) => s.x === food.x && s.y === food.y));
  return food;
}

export function stepSnake(state: SnakeState): SnakeState {
  if (!state.alive) return state;
  const head = { x: state.snake[0].x + state.dir.x, y: state.snake[0].y + state.dir.y };
  const hitWall = head.x < 0 || head.x >= SNAKE_W || head.y < 0 || head.y >= SNAKE_H;
  const hitSelf = state.snake.some((s) => s.x === head.x && s.y === head.y);
  if (hitWall || hitSelf) return { ...state, alive: false };

  const ate = head.x === state.food.x && head.y === state.food.y;
  const body = [head, ...state.snake];
  if (!ate) body.pop();

  return {
    ...state,
    snake: body,
    food: ate ? randomFood(body) : state.food,
    score: ate ? state.score + 1 : state.score,
  };
}

export function turnSnake(state: SnakeState, dir: { x: number; y: number }): SnakeState {
  // Ignore a direct reversal into the snake's own neck.
  if (dir.x === -state.dir.x && dir.y === -state.dir.y) return state;
  return { ...state, dir };
}

export function renderSnakeFrame(state: SnakeState): Line[] {
  const frame: Line[] = [];
  const border: Span = { text: '#', color: siteTheme.muted };
  frame.push([{ text: '#'.repeat(SNAKE_W + 2), color: siteTheme.muted }]);
  for (let y = 0; y < SNAKE_H; y++) {
    const row: Span[] = [border];
    for (let x = 0; x < SNAKE_W; x++) {
      const isHead = state.snake[0].x === x && state.snake[0].y === y;
      const isBody = !isHead && state.snake.some((s) => s.x === x && s.y === y);
      const isFood = state.food.x === x && state.food.y === y;
      if (isHead) row.push({ text: 'O', color: siteTheme.accent });
      else if (isBody) row.push({ text: 'o', color: siteTheme.text });
      else if (isFood) row.push({ text: '*', color: siteTheme.warn });
      else row.push({ text: ' ' });
    }
    row.push(border);
    frame.push(row);
  }
  frame.push([{ text: '#'.repeat(SNAKE_W + 2), color: siteTheme.muted }]);
  if (state.alive) {
    frame.push([{ text: `score: ${state.score}` }, { text: '   arrows to move, q to quit', color: siteTheme.muted }]);
  } else {
    frame.push([
      { text: `game over — score: ${state.score}`, color: siteTheme.danger },
      { text: '   press any key to continue', color: siteTheme.muted },
    ]);
  }
  return frame;
}
