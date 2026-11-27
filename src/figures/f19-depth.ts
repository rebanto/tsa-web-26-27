// cspell:ignore relu
/**
 * F19 Deep learning: each layer has the same two ReLU neurons, and together
 * they fold the line [0, 1] in half. Stacking layers folds the folds, so the
 * number of straight pieces doubles with every layer. One wide layer of n
 * ReLU neurons on one input can make at most n + 1 pieces.
 */
export const relu = (z: number) => Math.max(0, z);

/** One layer: neurons relu(x) and relu(x − 0.5), combined as 2·first − 4·second. */
export function fold(x: number): number {
  return 2 * relu(x) - 4 * relu(x - 0.5);
}

/** The value after each layer, starting with the input itself. */
export function trace(x: number, layers: number): number[] {
  const values = [x];
  for (let i = 0; i < layers; i++) values.push(fold(values.at(-1)!));
  return values;
}

export const deep = (x: number, layers: number) => trace(x, layers).at(-1)!;

export const MAX_LAYERS = 5;
export const NEURONS_PER_LAYER = 2;

/**
 * Straight pieces of f on [0, 1], counted from slopes between 2¹² + 1 evenly
 * spaced points. With k layers every bend sits on a multiple of 1/2ᵏ, which
 * is one of those points, so the count is exact for up to 12 layers.
 */
export function countPieces(f: (x: number) => number, n = 4096): number {
  let pieces = 1;
  let last = (f(1 / n) - f(0)) * n;
  for (let i = 1; i < n; i++) {
    const slope = (f((i + 1) / n) - f(i / n)) * n;
    if (Math.abs(slope - last) > 1e-6) pieces += 1;
    last = slope;
  }
  return pieces;
}

/** The most pieces one hidden layer of `neurons` ReLU neurons can give a single input: one bend per neuron. */
export const oneLayerMax = (neurons: number) => neurons + 1;

/** Lower bound on neurons one hidden layer needs for `pieces` straight pieces. */
export const oneLayerNeeds = (pieces: number) => pieces - 1;

export interface Unit { a: number; b: number; c: number }

/** A one-hidden-layer network on one input: Σ c·relu(a·x + b) + bias. */
export function shallow(units: readonly Unit[], bias: number) {
  return (x: number) => units.reduce((sum, u) => sum + u.c * relu(u.a * x + u.b), bias);
}

/** Where that network can bend: each neuron bends once, at x = −b / a. */
export function shallowBends(units: readonly Unit[], lo: number, hi: number): number[] {
  const bends = units.filter((u) => u.a !== 0 && u.c !== 0).map((u) => -u.b / u.a).filter((x) => x > lo && x < hi);
  return [...new Set(bends)].sort((p, q) => p - q);
}
