import { useCallback, useMemo, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { getBestMove } from './engine';
import styles from './ChessGame.module.css';

const GLYPHS: Record<string, string> = {
  wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
  bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚',
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];
const START_FEN = new Chess().fen();

/** The Chess desktop app — CLAUDE.md §5 Phase 4. Player is always white; the engine (`engine.ts`)
 * plays black after a short delay so its move doesn't feel instantaneous. The board position
 * lives in React state as a FEN string rather than a mutable `Chess` instance in a ref (which
 * `react-hooks/refs` rightly flags for reads during render) — a fresh `Chess(fen)` is cheap
 * enough to recreate per render/event for every read or move. */
export default function ChessGame() {
  const [fen, setFen] = useState(START_FEN);
  const [selected, setSelected] = useState<Square | null>(null);
  const [thinking, setThinking] = useState(false);

  const chess = useMemo(() => new Chess(fen), [fen]);

  const legalTargets = useMemo(() => {
    if (!selected) return new Set<string>();
    return new Set(chess.moves({ square: selected, verbose: true }).map((m) => m.to));
  }, [chess, selected]);

  const status = useMemo(() => {
    if (chess.isCheckmate()) return `checkmate — ${chess.turn() === 'w' ? 'black' : 'white'} wins.`;
    if (chess.isStalemate()) return 'stalemate.';
    if (chess.isDraw()) return 'draw.';
    if (thinking) return 'engine is thinking…';
    if (chess.inCheck()) return `${chess.turn() === 'w' ? 'white' : 'black'} is in check.`;
    return `${chess.turn() === 'w' ? 'white' : 'black'} to move.`;
  }, [chess, thinking]);

  const triggerEngineMove = useCallback((currentFen: string) => {
    const check = new Chess(currentFen);
    if (check.isGameOver()) return;
    setThinking(true);
    setTimeout(() => {
      const engineChess = new Chess(currentFen);
      const move = getBestMove(engineChess);
      if (move) {
        engineChess.move(move.san);
        setFen(engineChess.fen());
      }
      setThinking(false);
    }, 350);
  }, []);

  const onSquareClick = (square: Square) => {
    if (chess.turn() !== 'w' || thinking || chess.isGameOver()) return;
    const piece = chess.get(square);
    if (selected && legalTargets.has(square)) {
      const next = new Chess(fen);
      next.move({ from: selected, to: square, promotion: 'q' });
      const newFen = next.fen();
      setSelected(null);
      setFen(newFen);
      triggerEngineMove(newFen);
      return;
    }
    setSelected(piece && piece.color === 'w' ? square : null);
  };

  const reset = () => {
    setFen(START_FEN);
    setSelected(null);
    setThinking(false);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.status}>{status}</div>
      <div className={styles.board}>
        {RANKS.flatMap((rank) =>
          FILES.map((file) => {
            const square = `${file}${rank}` as Square;
            const piece = chess.get(square);
            const isLight = (FILES.indexOf(file) + rank) % 2 === 1;
            return (
              <button
                key={square}
                className={`${styles.square} ${isLight ? styles.light : styles.dark} ${selected === square ? styles.selected : ''} ${legalTargets.has(square) ? styles.legalMove : ''}`}
                onClick={() => onSquareClick(square)}
              >
                {piece ? GLYPHS[`${piece.color}${piece.type}`] : ''}
              </button>
            );
          }),
        )}
      </div>
      <div className={styles.controls}>
        <button type="button" onClick={reset}>
          New Game
        </button>
      </div>
    </div>
  );
}
