import { LINE_POINTS, valleysLoss, valleysSlope } from "../figures/f18-loss";

export type Pair = readonly [number, number];

export interface Landscape {
  label: string;
  description: string;
  axes: readonly [string, string];
  bounds: readonly [Pair, Pair];
  start: Pair;
  rate: number;
  loss: (a: number, b: number) => number;
  gradient: (a: number, b: number) => Pair;
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

export const landscapes = {
  line: {
    label: "Fit a line",
    description: "Fit a line with a slope and intercept to five made-up points. Height shows the mean squared error.",
    axes: ["Slope", "Intercept"],
    bounds: [[0, 4], [-3, 3]],
    start: [0.8, 2.2],
    rate: 0.045,
    loss: (w, b) => mean(LINE_POINTS.map(({ x, y }) => (w * x + b - y) ** 2)),
    gradient: (w, b) => [
      mean(LINE_POINTS.map(({ x, y }) => 2 * x * (w * x + b - y))),
      mean(LINE_POINTS.map(({ x, y }) => 2 * (w * x + b - y))),
    ],
  },
  bowl: {
    label: "Quadratic bowl",
    description: "This test surface drops faster along a than along b. Try a large rate and watch the ball overshoot.",
    axes: ["a", "b"],
    bounds: [[-3, 3], [-3, 3]],
    start: [2.6, 2],
    rate: 0.12,
    loss: (a, b) => a ** 2 + 0.25 * b ** 2,
    gradient: (a, b) => [2 * a, 0.5 * b],
  },
  valleys: {
    label: "Two valleys",
    description: "This test surface has a lower valley on the left. Start on each side to see where the ball settles.",
    axes: ["a", "b"],
    bounds: [[-3, 3], [-3, 3]],
    start: [2.6, 1.8],
    rate: 0.12,
    loss: (a, b) => valleysLoss(a) + 0.4 * b ** 2,
    gradient: (a, b) => [valleysSlope(a), 0.8 * b],
  },
} satisfies Record<string, Landscape>;

export type LandscapeId = keyof typeof landscapes;
export type DescentPoint = { position: Pair; velocity: Pair; loss: number };

export function startingPoint(surface: Landscape, position: Pair): DescentPoint {
  return { position, velocity: [0, 0], loss: surface.loss(...position) };
}

export function descentStep(surface: Landscape, from: DescentPoint, rate: number, momentum: number): DescentPoint {
  const [a, b] = surface.gradient(...from.position);
  const velocity: Pair = [momentum * from.velocity[0] - rate * a, momentum * from.velocity[1] - rate * b];
  const position: Pair = [from.position[0] + velocity[0], from.position[1] + velocity[1]];
  return { position, velocity, loss: surface.loss(...position) };
}

export function isOutside(surface: Landscape, { position, loss }: DescentPoint) {
  return !Number.isFinite(loss) || surface.bounds.some(([min, max], axis) => {
    const value = position[axis]!;
    return value < min || value > max;
  });
}
