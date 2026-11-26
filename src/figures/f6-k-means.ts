import { PENGUIN_ROWS, PENGUIN_SPECIES } from "./f6-penguins";

export type Point = { x: number; y: number };
export type Axis = keyof Point;

function scale(values: number[]) {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const deviation = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length);
  return { mean, deviation };
}

const scales = {
  x: scale(PENGUIN_ROWS.map(([, bill]) => bill)),
  y: scale(PENGUIN_ROWS.map(([, , flipper]) => flipper)),
};

export function millimeters(axis: Axis, value: number) {
  return value * scales[axis].deviation + scales[axis].mean;
}

export const PENGUIN_POINTS: readonly Point[] = PENGUIN_ROWS.map(([, bill, flipper]) => ({
  x: (bill - scales.x.mean) / scales.x.deviation,
  y: (flipper - scales.y.mean) / scales.y.deviation,
}));

// Two starting arrangements, each shown on the plot before its first assignment.
export const STARTS: readonly (readonly Point[])[] = [
  [{ x: -2, y: 0 }, { x: -0.5, y: 2 }, { x: 2, y: -2 }],
  [{ x: -1, y: 1.5 }, { x: 1.5, y: -1.5 }, { x: 2, y: -1.5 }],
];

export function distanceSquared(point: Point, center: Point) {
  return (point.x - center.x) ** 2 + (point.y - center.y) ** 2;
}

export function assign(points: readonly Point[], centers: readonly Point[]) {
  return points.map((point) => {
    let nearest = 0;
    for (let i = 1; i < centers.length; i++) {
      if (distanceSquared(point, centers[i]!) < distanceSquared(point, centers[nearest]!)) nearest = i;
    }
    return nearest;
  });
}

export function update(points: readonly Point[], groups: readonly number[], centers: readonly Point[]) {
  const totals = centers.map(() => ({ x: 0, y: 0, count: 0 }));
  points.forEach((point, i) => {
    const total = totals[groups[i]!]!;
    total.x += point.x;
    total.y += point.y;
    total.count++;
  });
  return totals.map(({ x, y, count }, i) => count ? { x: x / count, y: y / count } : centers[i]!);
}

export function squaredDistanceTotal(points: readonly Point[], groups: readonly number[], centers: readonly Point[]) {
  return points.reduce((sum, point, i) => sum + distanceSquared(point, centers[groups[i]!]!), 0);
}

export function speciesCounts(groups: readonly number[], k: number) {
  const counts = Array.from({ length: k }, () => PENGUIN_SPECIES.map(() => 0));
  groups.forEach((group, i) => counts[group]![PENGUIN_ROWS[i]![3]]!++);
  return counts;
}
