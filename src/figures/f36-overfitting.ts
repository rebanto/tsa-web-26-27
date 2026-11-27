/**
 * F36: overfitting with a curve.
 *
 * Made-up data: points along a smooth hidden curve, y = sin(πx), with random
 * noise added. Ten points train the curve; forty other points validate it.
 *
 * A polynomial of degree d, y = w0 + w1·x + … + wd·x^d, is fitted to the
 * training points by least squares: the weights that make the sum of squared
 * errors on the training points as small as possible. We solve the normal
 * equations (XᵀX)w = Xᵀy with Gaussian elimination.
 */
import { seededRandom } from "./classifier";

export interface XY { x: number; y: number }

export const MAX_DEGREE = 9;
export const TRAIN_COUNT = 10;
export const VALIDATION_COUNT = 40;
export const NOISE = 0.25;

export const hiddenCurve = (x: number) => Math.sin(Math.PI * x);

/** Box–Muller: two uniform draws make one bell-curve draw. */
function gaussian(random: () => number) {
  const u = Math.max(random(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

function makePoints(count: number, random: () => number, spaced: boolean): XY[] {
  return Array.from({ length: count }, (_, i) => {
    const x = spaced ? -1 + (2 * i) / (count - 1) : -1 + 2 * random();
    return { x, y: hiddenCurve(x) + NOISE * gaussian(random) };
  });
}

/** Seed 31: one of the first 80 draws we tried, picked because it shows the pattern clearly. */
export const SEED = 31;
const random = seededRandom(SEED);
export const TRAIN: readonly XY[] = makePoints(TRAIN_COUNT, random, true);
export const VALIDATION: readonly XY[] = makePoints(VALIDATION_COUNT, random, false);

/** Solve A·w = b by Gaussian elimination with partial pivoting. */
export function solve(a: number[][], b: number[]): number[] {
  const n = b.length;
  const m = a.map((row, i) => [...row, b[i]!]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(m[r]![col]!) > Math.abs(m[pivot]![col]!)) pivot = r;
    [m[col], m[pivot]] = [m[pivot]!, m[col]!];
    for (let r = col + 1; r < n; r++) {
      const factor = m[r]![col]! / m[col]![col]!;
      for (let c = col; c <= n; c++) m[r]![c]! -= factor * m[col]![c]!;
    }
  }
  const w = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let sum = m[r]![n]!;
    for (let c = r + 1; c < n; c++) sum -= m[r]![c]! * w[c]!;
    w[r] = sum / m[r]![r]!;
  }
  return w;
}

/** Least-squares polynomial weights [w0, w1, …, wd]. */
export function fitPolynomial(points: readonly XY[], degree: number): number[] {
  const size = degree + 1;
  const xtx = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const xty = new Array<number>(size).fill(0);
  for (const { x, y } of points) {
    const powers = Array.from({ length: size }, (_, k) => x ** k);
    for (let i = 0; i < size; i++) {
      xty[i]! += powers[i]! * y;
      for (let j = 0; j < size; j++) xtx[i]![j]! += powers[i]! * powers[j]!;
    }
  }
  return solve(xtx, xty);
}

export const evaluate = (weights: readonly number[], x: number) => weights.reduce((sum, w, k) => sum + w * x ** k, 0);

/** Mean squared error: the average of (prediction − answer)². */
export function meanSquaredError(weights: readonly number[], points: readonly XY[]) {
  return points.reduce((sum, p) => sum + (evaluate(weights, p.x) - p.y) ** 2, 0) / points.length;
}

export interface DegreeResult { degree: number; weights: number[]; train: number; validation: number }

export const RESULTS: readonly DegreeResult[] = Array.from({ length: MAX_DEGREE + 1 }, (_, degree) => {
  const weights = fitPolynomial(TRAIN, degree);
  return { degree, weights, train: meanSquaredError(weights, TRAIN), validation: meanSquaredError(weights, VALIDATION) };
});

/** The degree with the lowest validation error. */
export const BEST_VALIDATION_DEGREE = RESULTS.reduce((best, r) => (r.validation < best.validation ? r : best)).degree;
