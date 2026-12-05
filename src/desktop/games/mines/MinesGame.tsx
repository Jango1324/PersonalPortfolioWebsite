import { useCallback, useMemo, useState } from 'react';
import styles from './MinesGame.module.css';

const COLS = 12;
const ROWS = 10;
const MINES = 18;

interface Cell {
  mine: boolean;
  adjacent: number;
  revealed: boolean;
  flagged: boolean;
}

const NUMBER_COLORS: Record<number, string> = {
  1: '#0000ff',
  2: '#008200',
  3: '#ff0000',
  4: '#000084',
  5: '#840000',
  6: '#008284',
  7: '#000000',
  8: '#808080',
};

function makeBoard(): Cell[][] {
  const cells: Cell[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ mine: false, adjacent: 0, revealed: false, flagged: false })),
  );
  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);
    if (!cells[r][c].mine) {
      cells[r][c].mine = true;
      placed++;
    }
  }
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (cells[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && cells[nr][nc].mine) count++;
        }
      }
      cells[r][c].adjacent = count;
    }
  }
  return cells;
}

function floodReveal(cells: Cell[][], r: number, c: number) {
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
  const cell = cells[r][c];
  if (cell.revealed || cell.flagged) return;
  cell.revealed = true;
  if (cell.adjacent !== 0 || cell.mine) return;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr !== 0 || dc !== 0) floodReveal(cells, r + dr, c + dc);
    }
  }
}

/** An original Minesweeper clone — CLAUDE.md §5 Phase 4 "Games folder". Standard mechanic
 * (flag/reveal, flood-fill zero-adjacency reveal, mine counter), original implementation. */
export default function MinesGame() {
  const [board, setBoard] = useState<Cell[][]>(() => makeBoard());
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const flagsUsed = useMemo(() => board.flat().filter((c) => c.flagged).length, [board]);
  const minesLeft = MINES - flagsUsed;

  const reset = useCallback(() => {
    setBoard(makeBoard());
    setStatus('playing');
  }, []);

  const reveal = (r: number, c: number) => {
    if (status !== 'playing') return;
    const cell = board[r][c];
    if (cell.revealed || cell.flagged) return;
    const next = board.map((row) => row.map((cl) => ({ ...cl })));
    if (next[r][c].mine) {
      next.forEach((row) => row.forEach((cl) => (cl.mine ? (cl.revealed = true) : null)));
      setBoard(next);
      setStatus('lost');
      return;
    }
    floodReveal(next, r, c);
    setBoard(next);
    const won = next.flat().every((cl) => cl.mine || cl.revealed);
    if (won) setStatus('won');
  };

  const toggleFlag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (status !== 'playing' || board[r][c].revealed) return;
    const next = board.map((row) => row.map((cl) => ({ ...cl })));
    next[r][c].flagged = !next[r][c].flagged;
    setBoard(next);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <span>{String(Math.max(0, minesLeft)).padStart(3, '0')}</span>
        <button className={styles.face} onClick={reset} aria-label="Restart">
          {status === 'lost' ? '✕' : status === 'won' ? '★' : '◆'}
        </button>
      </div>
      <div className={styles.grid} style={{ gridTemplateColumns: `repeat(${COLS}, 22px)` }}>
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              className={`${styles.cell} ${cell.revealed ? styles.cellRevealed : ''} ${cell.revealed && cell.mine ? styles.cellMine : ''}`}
              onClick={() => reveal(r, c)}
              onContextMenu={(e) => toggleFlag(e, r, c)}
            >
              {cell.revealed
                ? cell.mine
                  ? '*'
                  : cell.adjacent > 0
                    ? <span style={{ color: NUMBER_COLORS[cell.adjacent] }}>{cell.adjacent}</span>
                    : ''
                : cell.flagged
                  ? '⚑'
                  : ''}
            </button>
          )),
        )}
      </div>
      {status !== 'playing' && (
        <div>{status === 'won' ? 'cleared the field.' : 'boom. right-click reset to try again.'}</div>
      )}
    </div>
  );
}
