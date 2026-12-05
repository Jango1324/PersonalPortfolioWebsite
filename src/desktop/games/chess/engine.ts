import { Chess, type Move } from 'chess.js';

/**
 * A small original minimax engine for the desktop Chess app — CLAUDE.md §5 Phase 4: "chess.js +
 * simple minimax, no Stockfish". `chess.js` only supplies legal-move generation/rules; the
 * evaluation and search below are hand-written. Depth is kept shallow (2 ply, alpha-beta pruned)
 * so it runs synchronously on the main thread without a noticeable pause — this is meant to be a
 * fun, beatable opponent, not a strong one.
 */
const PIECE_VALUES: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

// Small centre-control bonus — encourages less passive play without a full positional table.
const CENTER_BONUS: Record<string, number> = {
  d4: 10, d5: 10, e4: 10, e5: 10,
  c3: 4, c4: 4, c5: 4, c6: 4, d3: 4, d6: 4, e3: 4, e6: 4, f3: 4, f4: 4, f5: 4, f6: 4,
};

const SEARCH_DEPTH = 2;

function evaluate(chess: Chess): number {
  if (chess.isCheckmate()) return chess.turn() === 'w' ? -100000 : 100000;
  if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition()) return 0;

  let score = 0;
  for (const row of chess.board()) {
    for (const piece of row) {
      if (!piece) continue;
      const value = PIECE_VALUES[piece.type] + (CENTER_BONUS[piece.square] ?? 0);
      score += piece.color === 'w' ? value : -value;
    }
  }
  return score;
}

function minimax(chess: Chess, depth: number, alpha: number, beta: number, maximizing: boolean): number {
  if (depth === 0 || chess.isGameOver()) return evaluate(chess);

  const moves = chess.moves();
  if (maximizing) {
    let best = -Infinity;
    for (const move of moves) {
      chess.move(move);
      best = Math.max(best, minimax(chess, depth - 1, alpha, beta, false));
      chess.undo();
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = Infinity;
  for (const move of moves) {
    chess.move(move);
    best = Math.min(best, minimax(chess, depth - 1, alpha, beta, true));
    chess.undo();
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

/** Picks a move for whoever's turn it is on `chess` — randomised among moves within a small
 * margin of the best score so the engine doesn't always play the same line. */
export function getBestMove(chess: Chess): Move | null {
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return null;

  const maximizing = chess.turn() === 'w';
  const scored = moves.map((move) => {
    chess.move(move.san);
    const score = minimax(chess, SEARCH_DEPTH - 1, -Infinity, Infinity, !maximizing);
    chess.undo();
    return { move, score };
  });

  scored.sort((a, b) => (maximizing ? b.score - a.score : a.score - b.score));
  const best = scored[0].score;
  const margin = 20; // ~0.2 pawns — lets near-equal moves vary instead of a single fixed line
  const near = scored.filter((s) => Math.abs(s.score - best) <= margin);
  return near[Math.floor(Math.random() * near.length)].move;
}
