/**
 * F7 neuron: the real math the "Neurons & weights" figure runs.
 *
 * One neuron with two inputs:
 *   z = w1 × x1 + w2 × x2 + b      (the weighted sum plus the bias)
 *   p = σ(z) = 1 / (1 + e^(−z))     (the activation, a sigmoid)
 * The loss is the average log loss over the points. Gradient descent moves
 * every parameter against its partial derivative, scaled by the learning rate.
 *
 * The toy points are generated here by a seeded generator, so every visitor
 * gets the same points and the tests can pin them. They are not measurements
 * of anything.
 */

export type Label = 0 | 1;

export interface ToyPoint {
  id: string;
  x1: number;
  x2: number;
  /** 1 = filled dot, 0 = hollow square. */
  y: Label;
}

export interface Params {
  w1: number;
  w2: number;
  b: number;
}

/** The inputs run from −INPUT_MAX to INPUT_MAX on both axes. */
export const INPUT_MAX = 2;
/** The weight sliders and the landscape run from −WEIGHT_MAX to WEIGHT_MAX. */
export const WEIGHT_MAX = 10;
/** The bias slider runs from −BIAS_MAX to BIAS_MAX. */
export const BIAS_MAX = 10;

export const START: Params = { w1: -1, w2: 1, b: 0.5 };

/** The learning rates the figure offers, smallest first. */
export const RATES = [0.1, 0.3, 1, 3, 10, 20] as const;
/** The rate the figure starts at. */
export const DEFAULT_RATE = 1;

// ---------------------------------------------------------------------------
// The toy data
// ---------------------------------------------------------------------------

/** mulberry32: a small, well-known 32-bit seeded generator. Same seed, same numbers. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round1 = (v: number) => Math.round(v * 10) / 10;

export const TOY_SEED = 7;
export const TOY_COUNT = 16;
/** The hidden rule the toy labels come from, before the noise. */
export const TOY_RULE = { w1: 1, w2: 0.6, b: 0 } as const;
/** Each point's rule score gets uniform noise between −TOY_NOISE and +TOY_NOISE. */
export const TOY_NOISE = 0.6;

/**
 * 16 points with x1 and x2 drawn uniformly from −1.8 to 1.8 (rounded to one
 * decimal). A point is filled (1) when x1 + 0.6 × x2 + noise > 0, so a few points
 * near the line land on the "wrong" side and no straight line gets all 16 right.
 */
export function toyPoints(seed = TOY_SEED, count = TOY_COUNT): ToyPoint[] {
  const rand = mulberry32(seed);
  const span = INPUT_MAX - 0.2;
  return Array.from({ length: count }, (_, i) => {
    const x1 = round1((rand() * 2 - 1) * span);
    const x2 = round1((rand() * 2 - 1) * span);
    const noise = (rand() * 2 - 1) * TOY_NOISE;
    const y: Label = TOY_RULE.w1 * x1 + TOY_RULE.w2 * x2 + TOY_RULE.b + noise > 0 ? 1 : 0;
    return { id: `p${i + 1}`, x1, x2, y };
  });
}

export const TOY_POINTS: readonly ToyPoint[] = toyPoints();

/**
 * Four groups of the XOR pattern: filled where exactly one input is positive.
 * Two points per corner, a little apart so they don't sit on top of each other.
 */
export const XOR_POINTS: readonly ToyPoint[] = (
  [
    [-1.4, -1.2, 0], [-1, -1.5, 0],
    [1.3, 1.5, 0], [1.5, 1.1, 0],
    [-1.3, 1.3, 1], [-1.5, 1, 1],
    [1.2, -1.4, 1], [1.5, -1.1, 1],
  ] as const
).map(([x1, x2, y], i) => ({ id: `x${i + 1}`, x1, x2, y }));

// ---------------------------------------------------------------------------
// The neuron
// ---------------------------------------------------------------------------

export function sigmoid(z: number): number {
  return z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z));
}

/** The weighted sum plus the bias, before the activation. */
export function weightedSum(p: Params, pt: Pick<ToyPoint, "x1" | "x2">): number {
  return p.w1 * pt.x1 + p.w2 * pt.x2 + p.b;
}

/** The neuron's output: σ(z), between 0 and 1. At 0.5 or more it says "filled". */
export function output(p: Params, pt: Pick<ToyPoint, "x1" | "x2">): number {
  return sigmoid(weightedSum(p, pt));
}

export function predicted(p: Params, pt: Pick<ToyPoint, "x1" | "x2">): Label {
  return weightedSum(p, pt) >= 0 ? 1 : 0;
}

/** log(1 + e^z) without overflow. */
function softplus(z: number): number {
  return Math.max(z, 0) + Math.log1p(Math.exp(-Math.abs(z)));
}

/**
 * One point's log loss: −ln(p) for a filled point, −ln(1 − p) for a hollow one.
 * Written as softplus(−z) for a filled point and softplus(z) for a hollow one,
 * so even a confident prediction does not require taking the log of zero.
 */
export function pointLoss(p: Params, pt: ToyPoint): number {
  const z = weightedSum(p, pt);
  return softplus(pt.y === 1 ? -z : z);
}

/** The average log loss over the points (natural log). Lower is better. */
export function loss(p: Params, points: readonly ToyPoint[]): number {
  return points.reduce((sum, pt) => sum + pointLoss(p, pt), 0) / points.length;
}

export function correctCount(p: Params, points: readonly ToyPoint[]): number {
  return points.filter((pt) => predicted(p, pt) === pt.y).length;
}

/**
 * The exact gradient of `loss`: for each point, (p − y) times the input that
 * weight multiplies (1 for the bias), averaged over the points.
 */
export function gradient(p: Params, points: readonly ToyPoint[]): Params {
  const g = { w1: 0, w2: 0, b: 0 };
  for (const pt of points) {
    const err = output(p, pt) - pt.y;
    g.w1 += err * pt.x1;
    g.w2 += err * pt.x2;
    g.b += err;
  }
  const n = points.length;
  return { w1: g.w1 / n, w2: g.w2 / n, b: g.b / n };
}

/** One step of gradient descent: every parameter moves against its slope, all at once. */
export function step(p: Params, points: readonly ToyPoint[], rate: number): Params {
  const g = gradient(p, points);
  return { w1: p.w1 - rate * g.w1, w2: p.w2 - rate * g.w2, b: p.b - rate * g.b };
}

/** `count` steps from `start`, returning every position including the start. */
export function descend(start: Params, points: readonly ToyPoint[], rate: number, count: number): Params[] {
  const path = [start];
  for (let i = 0; i < count; i++) path.push(step(path.at(-1)!, points, rate));
  return path;
}

export function inRange(p: Params): boolean {
  return Math.abs(p.w1) <= WEIGHT_MAX && Math.abs(p.w2) <= WEIGHT_MAX && Math.abs(p.b) <= BIAS_MAX;
}

// ---------------------------------------------------------------------------
// Drawing helpers
// ---------------------------------------------------------------------------

export interface Segment {
  a: { x1: number; x2: number };
  b: { x1: number; x2: number };
}

/**
 * Where the line z = 0 crosses the square −max..max on both axes, or null when
 * it misses the square (or both weights are 0, so there is no line).
 */
export function decisionLine(p: Params, max = INPUT_MAX): Segment | null {
  const hits: { x1: number; x2: number }[] = [];
  const add = (x1: number, x2: number) => {
    if (Math.abs(x1) <= max + 1e-9 && Math.abs(x2) <= max + 1e-9 && !hits.some((h) => Math.abs(h.x1 - x1) < 1e-9 && Math.abs(h.x2 - x2) < 1e-9)) {
      hits.push({ x1, x2 });
    }
  };
  if (p.w2 !== 0) {
    for (const x1 of [-max, max]) add(x1, -(p.w1 * x1 + p.b) / p.w2);
  }
  if (p.w1 !== 0) {
    for (const x2 of [-max, max]) add(-(p.w2 * x2 + p.b) / p.w1, x2);
  }
  if (hits.length < 2) return null;
  return { a: hits[0]!, b: hits[1]! };
}

/**
 * The part of the square the neuron calls filled (z ≥ 0), as a polygon:
 * the square clipped by the half-plane. Empty when no part qualifies.
 */
export function filledRegion(p: Params, max = INPUT_MAX): { x1: number; x2: number }[] {
  const square = [
    { x1: -max, x2: -max },
    { x1: max, x2: -max },
    { x1: max, x2: max },
    { x1: -max, x2: max },
  ];
  const out: { x1: number; x2: number }[] = [];
  for (let i = 0; i < square.length; i++) {
    const a = square[i]!;
    const b = square[(i + 1) % square.length]!;
    const za = weightedSum(p, a);
    const zb = weightedSum(p, b);
    if (za >= 0) out.push(a);
    if ((za >= 0) !== (zb >= 0)) {
      const t = za / (za - zb);
      out.push({ x1: a.x1 + t * (b.x1 - a.x1), x2: a.x2 + t * (b.x2 - a.x2) });
    }
  }
  return out;
}

/**
 * The loss at every cell centre of an n × n grid of (w1, w2), with the bias
 * held at `b`. Rows go from w2 = +WEIGHT_MAX (top) down to −WEIGHT_MAX.
 */
export function lossGrid(points: readonly ToyPoint[], b: number, n = 24, max = WEIGHT_MAX): number[][] {
  const cell = (2 * max) / n;
  return Array.from({ length: n }, (_, row) => {
    const w2 = max - (row + 0.5) * cell;
    return Array.from({ length: n }, (_, col) => loss({ w1: -max + (col + 0.5) * cell, w2, b }, points));
  });
}

/** The lowest cell of a loss grid, as weights. */
export function gridMinimum(grid: number[][], max = WEIGHT_MAX): { w1: number; w2: number; loss: number } {
  const n = grid.length;
  const cell = (2 * max) / n;
  let best = { w1: 0, w2: 0, loss: Infinity };
  grid.forEach((row, r) => row.forEach((value, c) => {
    if (value < best.loss) best = { w1: -max + (c + 0.5) * cell, w2: max - (r + 0.5) * cell, loss: value };
  }));
  return best;
}

// ---------------------------------------------------------------------------
// Two layers, for the XOR points
// ---------------------------------------------------------------------------

/**
 * A hand-set two-layer network for the XOR points. Hidden neuron A fires when
 * x1 is well above x2 (bottom-right corner), hidden neuron B when x2 is well
 * above x1 (top-left corner). The output neuron uses both sigmoid outputs.
 * We picked these nine numbers by hand. Training could instead use gradient
 * descent with gradients computed by backpropagation.
 */
export const XOR_HIDDEN: readonly Params[] = [
  { w1: 3, w2: -3, b: -2 },
  { w1: -3, w2: 3, b: -2 },
];
export const XOR_OUT = { w1: 6, w2: 6, b: -3 } as const;

export function twoLayerOutput(pt: Pick<ToyPoint, "x1" | "x2">, hidden = XOR_HIDDEN, out: Params = XOR_OUT): { hidden: number[]; p: number } {
  const h = hidden.map((neuron) => output(neuron, pt));
  return { hidden: h, p: sigmoid(out.w1 * h[0]! + out.w2 * h[1]! + out.b) };
}
