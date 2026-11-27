/**
 * F32: how much a search trusts its estimate. One best-first search on a grid,
 * where each waiting square's score is
 *
 *   score = moves taken + weight × estimated moves left
 *
 * weight 0 ignores the estimate (Dijkstra's algorithm; on this grid every move
 * costs one, so it spreads out like BFS). weight 1 is A*. Above 1, the search
 * trusts the estimate more than the moves already taken.
 *
 * Reuses Lesson 10's maze format (`mazeFromRows`). The grid here is larger, so
 * the coordinates and neighbors are computed from this grid's own width.
 */
import { mazeFromRows, type Maze } from "./f10-search";

export const GRID_COLUMNS = 11;
export const GRID_ROWS = 7;
/** The weights the slider offers. */
export const WEIGHTS = [0, 0.5, 1, 2, 5] as const;
export type Weight = (typeof WEIGHTS)[number];

/** Made up for this lesson: open enough that a strong pull toward the goal can lead it the long way. */
export const HEURISTIC_MAZE: Maze = mazeFromRows([
  "....##..##.",
  "..##.#.....",
  ".......#...",
  ".S.#....#G.",
  "#........#.",
  "..#..##....",
  ".###.......",
]);

export function cellAt(cell: number) {
  return { row: Math.floor(cell / GRID_COLUMNS), col: cell % GRID_COLUMNS };
}

/** Side-to-side moves plus up-and-down moves, as if there were no walls. */
export function manhattanOnGrid(cell: number, goal: number) {
  const a = cellAt(cell);
  const b = cellAt(goal);
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

function neighbors(cell: number) {
  const { row, col } = cellAt(cell);
  const out: number[] = [];
  // Up, right, down, left: the same order as Lesson 10.
  if (row > 0) out.push(cell - GRID_COLUMNS);
  if (col + 1 < GRID_COLUMNS) out.push(cell + 1);
  if (row + 1 < GRID_ROWS) out.push(cell + GRID_COLUMNS);
  if (col > 0) out.push(cell - 1);
  return out;
}

export interface WeightedResult {
  weight: number;
  /** Squares in the order they were explored (taken off the waiting list). */
  explored: number[];
  /** Start to goal, or empty when there is no route. */
  path: number[];
}

interface Waiting {
  cell: number;
  moves: number;
  estimate: number;
  order: number;
  parent?: Waiting;
}

/**
 * Best-first search with score = moves + weight × estimate. The lowest score
 * goes first; equal scores go in the order they were added. A waiting square is
 * replaced when a shorter way to it turns up. An explored square is never
 * explored again.
 */
export function weightedSearch(maze: Maze, weight: number): WeightedResult {
  const score = (w: Waiting) => w.moves + weight * w.estimate;
  let order = 0;
  const waiting: Waiting[] = [{ cell: maze.start, moves: 0, estimate: manhattanOnGrid(maze.start, maze.goal), order: order++ }];
  const explored: number[] = [];
  const done = new Set<number>();
  while (waiting.length > 0) {
    let best = 0;
    for (let i = 1; i < waiting.length; i++) {
      const a = waiting[i]!;
      const b = waiting[best]!;
      if (score(a) < score(b) || (score(a) === score(b) && a.order < b.order)) best = i;
    }
    const current = waiting.splice(best, 1)[0]!;
    explored.push(current.cell);
    done.add(current.cell);
    if (current.cell === maze.goal) {
      const path: number[] = [];
      for (let node: Waiting | undefined = current; node; node = node.parent) path.unshift(node.cell);
      return { weight, explored, path };
    }
    for (const cell of neighbors(current.cell)) {
      if (maze.walls.has(cell) || done.has(cell)) continue;
      const moves = current.moves + 1;
      const index = waiting.findIndex((w) => w.cell === cell);
      if (index >= 0) {
        if (moves >= waiting[index]!.moves) continue;
        waiting.splice(index, 1);
      }
      waiting.push({ cell, moves, estimate: manhattanOnGrid(cell, maze.goal), order: order++, parent: current });
    }
  }
  return { weight, explored, path: [] };
}

/** Moves in a route (one fewer than its squares). */
export const routeMoves = (result: WeightedResult) => Math.max(0, result.path.length - 1);
