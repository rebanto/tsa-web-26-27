export const START = 3;
export const NEAR_EXIT = 4;
export const FAR_EXIT = 5;
export const NEAR_REWARD = 4;
export const STEP_REWARD = -1;
export const DISCOUNT = 0.9;
export const GRID = [[0, 1, 2], [START, NEAR_EXIT, FAR_EXIT]] as const;

const directions = [
  { name: "up", arrow: "↑", row: -1, column: 0 },
  { name: "right", arrow: "→", row: 0, column: 1 },
  { name: "down", arrow: "↓", row: 1, column: 0 },
  { name: "left", arrow: "←", row: 0, column: -1 },
] as const;
const moves = GRID.flatMap((row, r) => row.map((square, c) => {
  if (square === NEAR_EXIT || square === FAR_EXIT) return [];
  return directions.flatMap(({ name, arrow, row, column }) => {
    const to = GRID[r + row]?.[c + column];
    return to === undefined ? [] : [{ name, arrow, to }];
  });
}));

export function planRoute(farReward: number) {
  const rewards = moves.map((_, square) => {
    if (square === NEAR_EXIT) return NEAR_REWARD;
    if (square === FAR_EXIT) return farReward;
    return STEP_REWARD;
  });
  let values = moves.map(() => 0);
  const score = (to: number) => rewards[to]! + DISCOUNT * values[to]!;

  // Each sweep reads only the preceding sweep's values.
  for (;;) {
    const next = moves.map((options) => options.length ? Math.max(...options.map(({ to }) => score(to))) : 0);
    const change = Math.max(...next.map((value, square) => Math.abs(value - values[square]!)));
    values = next;
    if (change < 1e-8) break;
  }

  const policy = moves.map((options) => options.reduce<(typeof options)[number] | undefined>(
    (best, move) => !best || score(move.to) > score(best.to) ? move : best,
    undefined,
  ));
  const route = [START];
  for (let move = policy[START]; move; move = policy[move.to]) route.push(move.to);
  return { values, policy, route };
}
