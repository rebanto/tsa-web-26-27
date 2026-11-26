export const ALGORITHMS = [
  { id: "bfs", name: "Breadth-first (BFS)", short: "BFS", rule: "Oldest square in the frontier first." },
  { id: "dfs", name: "Depth-first (DFS)", short: "DFS", rule: "Follow the newest branch first." },
  { id: "greedy", name: "Greedy best-first", short: "Greedy", rule: "Smallest estimate of steps left first." },
  { id: "astar", name: "A*", short: "A*", rule: "Smallest sum of steps taken and estimated steps left first." },
] as const;

export type Algorithm = typeof ALGORITHMS[number]["id"];
export const MAZE_COLUMNS = 6;
export const MAZE_ROWS = 5;

export interface Maze {
  start: number;
  goal: number;
  walls: ReadonlySet<number>;
}

export function mazeFromRows(rows: readonly string[]): Maze {
  const cells = rows.join("");
  return {
    start: cells.indexOf("S"),
    goal: cells.indexOf("G"),
    walls: new Set(Array.from(cells).flatMap((cell, index) => cell === "#" ? [index] : [])),
  };
}

export const STARTER_MAZE = mazeFromRows([
  "......",
  ".#.#G.",
  ".S..#.",
  "..##..",
  "#.#...",
]);

export const GREEDY_TRAP = mazeFromRows([
  "#....#",
  "..#S.#",
  ".G#..#",
  ".#....",
  "...#..",
]);

interface SearchNode {
  cell: number;
  steps: number;
  estimate: number;
  parent?: SearchNode;
}

export interface SearchState {
  frontier: readonly SearchNode[];
  explored: ReadonlySet<number>;
  last?: SearchNode;
  status: "ready" | "searching" | "found" | "blocked";
  path: readonly number[];
}

export function coordinates(cell: number) {
  return { row: Math.floor(cell / MAZE_COLUMNS), col: cell % MAZE_COLUMNS };
}

export function manhattan(cell: number, goal: number) {
  const from = coordinates(cell);
  const to = coordinates(goal);
  return Math.abs(from.row - to.row) + Math.abs(from.col - to.col);
}

function neighbors(cell: number) {
  const { row, col } = coordinates(cell);
  // Every strategy considers neighbors up, right, down, then left.
  const adjacent: number[] = [];
  if (row > 0) adjacent.push(cell - MAZE_COLUMNS);
  if (col + 1 < MAZE_COLUMNS) adjacent.push(cell + 1);
  if (row + 1 < MAZE_ROWS) adjacent.push(cell + MAZE_COLUMNS);
  if (col > 0) adjacent.push(cell - 1);
  return adjacent;
}

function route(node: SearchNode) {
  const reversed: number[] = [];
  for (let current: SearchNode | undefined = node; current; current = current.parent) {
    reversed.push(current.cell);
  }
  return reversed.reverse();
}

export function startSearch(maze: Maze): SearchState {
  return {
    frontier: [{ cell: maze.start, steps: 0, estimate: manhattan(maze.start, maze.goal) }],
    explored: new Set(),
    status: "ready",
    path: [],
  };
}

export function stepSearch(maze: Maze, algorithm: Algorithm, search: SearchState): SearchState {
  const [current, ...frontier] = search.frontier;
  if (!current || search.status === "found") return search;
  const explored = new Set(search.explored).add(current.cell);
  if (current.cell === maze.goal) {
    return { frontier, explored, last: current, status: "found", path: route(current) };
  }

  const added: SearchNode[] = [];
  for (const cell of neighbors(current.cell)) {
    if (maze.walls.has(cell) || explored.has(cell)) continue;
    const steps = current.steps + 1;
    const pendingIndex = frontier.findIndex((node) => node.cell === cell);
    if (pendingIndex >= 0) {
      // DFS follows this branch now. A* replaces a pending route only when shorter.
      if (algorithm !== "dfs" && !(algorithm === "astar" && steps < frontier[pendingIndex]!.steps)) continue;
      frontier.splice(pendingIndex, 1);
    }
    added.push({ cell, steps, estimate: manhattan(cell, maze.goal), parent: current });
  }

  const ordered = algorithm === "dfs" ? [...added, ...frontier] : [...frontier, ...added];
  // Stable sorting keeps earlier insertions first at equal priority.
  if (algorithm === "greedy") ordered.sort((a, b) => a.estimate - b.estimate);
  if (algorithm === "astar") ordered.sort((a, b) => (a.steps + a.estimate) - (b.steps + b.estimate));
  return { frontier: ordered, explored, last: current, status: ordered.length ? "searching" : "blocked", path: [] };
}

export function finishSearch(maze: Maze, algorithm: Algorithm, search = startSearch(maze)): SearchState {
  while (search.status === "ready" || search.status === "searching") {
    search = stepSearch(maze, algorithm, search);
  }
  return search;
}

export function raceSearches(maze: Maze) {
  return Object.fromEntries(ALGORITHMS.map(({ id }) => [id, finishSearch(maze, id)])) as Record<Algorithm, SearchState>;
}
