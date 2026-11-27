/**
 * F18 Loss & gradient descent: one number to tune, w, and a loss curve over it.
 * Each step moves w by −rate × slope, so steps shrink near the bottom on their
 * own, and a curve with two valleys sends you to whichever one is downhill.
 */
export interface Point { x: number; y: number }

/** Five made-up points for the line fit (not measured). */
export const LINE_POINTS: readonly Point[] = [
  { x: 1, y: 2.1 },
  { x: 2, y: 3.9 },
  { x: 3, y: 6.2 },
  { x: 4, y: 7.8 },
  { x: 5, y: 10.1 },
];

export interface Curve {
  id: "line" | "valleys";
  label: string;
  /** What w means on this curve. */
  about: string;
  loss: (w: number) => number;
  slope: (w: number) => number;
  rate: number;
  start: number;
  /** The w range drawn and allowed. */
  range: readonly [number, number];
}

const mean = (values: readonly number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

/** Mean squared error of the line y = w × x on the five points. */
export const lineLoss = (w: number) => mean(LINE_POINTS.map(({ x, y }) => (w * x - y) ** 2));
/** Its exact slope: the average of 2x(wx − y). */
export const lineSlope = (w: number) => mean(LINE_POINTS.map(({ x, y }) => 2 * x * (w * x - y)));
/** The lowest point, where the slope is 0: Σxy / Σx². */
export const LINE_BEST = LINE_POINTS.reduce((s, p) => s + p.x * p.y, 0) / LINE_POINTS.reduce((s, p) => s + p.x * p.x, 0);

/** A made-up curve with two valleys. Not from any data. */
export const valleysLoss = (w: number) => (w * w - 4) ** 2 / 8 + w / 2 + 1.5;
export const valleysSlope = (w: number) => (w * (w * w - 4)) / 2 + 0.5;

export const CURVES: readonly Curve[] = [
  { id: "line", label: "Fit a line", about: "w is the slope of a line through five made-up points", loss: lineLoss, slope: lineSlope, rate: 0.01, start: 0, range: [-0.5, 4] },
  { id: "valleys", label: "Two valleys", about: "a made-up curve with two low points", loss: valleysLoss, slope: valleysSlope, rate: 0.1, start: 2.8, range: [-3, 3] },
];

export interface StepRecord { w: number; loss: number; slope: number; move: number }

/** One gradient descent step: w ← w − rate × slope(w). */
export function step(curve: Curve, w: number): StepRecord {
  const slope = curve.slope(w);
  const move = -curve.rate * slope;
  return { w: w + move, loss: curve.loss(w + move), slope, move };
}

/** `n` steps from `w`, each starting where the last one ended. */
export function descend(curve: Curve, w: number, n: number): StepRecord[] {
  const out: StepRecord[] = [];
  let at = w;
  for (let i = 0; i < n; i++) {
    const next = step(curve, at);
    out.push(next);
    at = next.w;
  }
  return out;
}
