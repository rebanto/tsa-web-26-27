/**
 * F34: minimax on tic-tac-toe.
 *
 * Squares are numbered 0–8, left to right, top to bottom. A finished game is
 * worth +1 if X won, −1 if O won and 0 for a draw. Every other position is
 * worth the best value the player to move can force: X takes the highest value
 * among its moves, O takes the lowest. The search visits every position below
 * the current one (no shortcuts), and counts them.
 */

export type Mark = "X" | "O";
export type Square = Mark | null;
export type Board = readonly Square[];
export type Value = -1 | 0 | 1;

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
] as const;

export function boardFrom(text: string): Board {
  return Array.from(text.replace(/\s/g, ""), (c) => (c === "X" || c === "O" ? c : null));
}

export function winner(board: Board): Mark | null {
  for (const [a, b, c] of LINES) {
    const mark = board[a];
    if (mark && mark === board[b] && mark === board[c]) return mark;
  }
  return null;
}

export const emptySquares = (board: Board) => board.flatMap((square, i) => (square ? [] : [i]));
export const isOver = (board: Board) => winner(board) !== null || emptySquares(board).length === 0;
/** X moves first, so X is to move whenever the counts are equal. */
export const toMove = (board: Board): Mark => (board.filter((s) => s === "X").length > board.filter((s) => s === "O").length ? "O" : "X");

export function play(board: Board, square: number): Board {
  if (board[square] || isOver(board)) return board;
  const next = [...board];
  next[square] = toMove(board);
  return next;
}

export interface Searched {
  value: Value;
  /** Positions visited, including this one. */
  positions: number;
}

export function minimax(board: Board): Searched {
  const won = winner(board);
  if (won) return { value: won === "X" ? 1 : -1, positions: 1 };
  const moves = emptySquares(board);
  if (moves.length === 0) return { value: 0, positions: 1 };
  const player = toMove(board);
  let best: Value = player === "X" ? -1 : 1;
  let positions = 1;
  for (const square of moves) {
    const child = minimax(play(board, square));
    positions += child.positions;
    if (player === "X" ? child.value > best : child.value < best) best = child.value;
  }
  return { value: best, positions };
}

export interface MoveScore {
  square: number;
  value: Value;
  positions: number;
}

/** The value of each move for the player to move, with the positions searched below it. */
export function scoreMoves(board: Board): MoveScore[] {
  if (isOver(board)) return [];
  return emptySquares(board).map((square) => ({ square, ...minimax(play(board, square)) }));
}

/** The first move with the best value for the player to move (X: highest, O: lowest). */
export function bestMove(board: Board): number | null {
  const scores = scoreMoves(board);
  if (scores.length === 0) return null;
  const sign = toMove(board) === "X" ? 1 : -1;
  return scores.reduce((best, s) => (sign * s.value > sign * best.value ? s : best)).square;
}

/** Made-up endgames for the figure. X is to move in each. */
export const PUZZLES = [
  { id: "trap", name: "Endgame 1", board: boardFrom("XO. .X. ..O") },
  { id: "threat", name: "Endgame 2", board: boardFrom("OX. .O. X..") },
  { id: "both", name: "Endgame 3", board: boardFrom("X.. .O. O.X") },
] as const;

export const outcomeLabel = (value: Value) => (value === 1 ? "X wins" : value === -1 ? "O wins" : "Draw");
