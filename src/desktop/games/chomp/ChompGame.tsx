import { useCallback, useEffect, useRef, useState } from 'react';
import { createMaze, movePlayer, stepHunters, N, E, S, W, COLS, ROWS, type MazeState } from './maze';
import styles from './ChompGame.module.css';

const CELL = 24;
const HUNTER_TICK_MS = 420;

/** Chomp — an original maze game for the desktop Games folder (CLAUDE.md §5 Phase 4): eat every
 * pellet while 1-2 "hunters" chase through a freshly-generated maze each game. Not a Pac-Man
 * reskin — original name, original procedurally-generated layout, original CSS/canvas-drawn
 * shapes (no borrowed sprites). */
export default function ChompGame() {
  const [state, setState] = useState<MazeState>(() => createMaze());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const s = stateRef.current;
    ctx.fillStyle = '#0c1f16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#39ff88';
    ctx.lineWidth = 2;
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const px = x * CELL;
        const py = y * CELL;
        const w = s.walls[y][x];
        ctx.beginPath();
        if (!(w & N)) {
          ctx.moveTo(px, py);
          ctx.lineTo(px + CELL, py);
        }
        if (!(w & W)) {
          ctx.moveTo(px, py);
          ctx.lineTo(px, py + CELL);
        }
        if (y === ROWS - 1 && !(w & S)) {
          ctx.moveTo(px, py + CELL);
          ctx.lineTo(px + CELL, py + CELL);
        }
        if (x === COLS - 1 && !(w & E)) {
          ctx.moveTo(px + CELL, py);
          ctx.lineTo(px + CELL, py + CELL);
        }
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#d6f5e0';
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (s.pellets[y][x]) {
          ctx.beginPath();
          ctx.arc(x * CELL + CELL / 2, y * CELL + CELL / 2, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.fillStyle = '#ffb000';
    ctx.beginPath();
    ctx.arc(s.player.x * CELL + CELL / 2, s.player.y * CELL + CELL / 2, CELL / 2.6, 0.3, Math.PI * 1.7);
    ctx.lineTo(s.player.x * CELL + CELL / 2, s.player.y * CELL + CELL / 2);
    ctx.fill();

    ctx.fillStyle = '#ff5c5c';
    for (const h of s.hunters) {
      ctx.beginPath();
      ctx.arc(h.x * CELL + CELL / 2, h.y * CELL + CELL / 2 - 2, CELL / 2.6, Math.PI, 0);
      ctx.lineTo(h.x * CELL + CELL - 3, h.y * CELL + CELL - 2);
      ctx.lineTo(h.x * CELL + 3, h.y * CELL + CELL - 2);
      ctx.closePath();
      ctx.fill();
    }
  }, []);

  useEffect(() => {
    draw();
  }, [state, draw]);

  useEffect(() => {
    const interval = setInterval(() => {
      setState((s) => (s.alive && !s.won ? stepHunters(s) : s));
    }, HUNTER_TICK_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const dir =
        e.key === 'ArrowUp' ? N : e.key === 'ArrowRight' ? E : e.key === 'ArrowDown' ? S : e.key === 'ArrowLeft' ? W : null;
      if (dir === null) return;
      e.preventDefault();
      setState((s) => movePlayer(s, dir));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const reset = () => setState(createMaze());

  return (
    <div className={styles.wrap} tabIndex={0}>
      <div className={styles.hud}>
        <span>score: {state.score}</span>
        {!state.alive && <span className={styles.msg}> — caught! </span>}
        {state.won && <span className={styles.msg}> — cleared! </span>}
        <button type="button" onClick={reset}>
          New Maze
        </button>
      </div>
      <canvas ref={canvasRef} width={COLS * CELL} height={ROWS * CELL} className={styles.canvas} />
      <div className={styles.hint}>arrow keys to move</div>
    </div>
  );
}
