// cspell:ignore gini
import { sigmoid } from "./f7-neuron";

export type Point = { x: number; y: number };
type Label = 0 | 1;
export type Example = { x: number; label: Label };

// All examples and model parameters in these figures are made up.
export const SEEDLINGS: readonly Point[] = [
  { x: 0, y: 2 }, { x: 2, y: 4 }, { x: 4, y: 6 }, { x: 6, y: 8 },
];

export const BOOTH_HOURS: readonly Example[] = [
  { x: 9, label: 0 }, { x: 10, label: 0 }, { x: 11, label: 0 },
  { x: 12, label: 1 }, { x: 13, label: 1 }, { x: 14, label: 0 },
];

export const BOOKS: readonly Example[] = [
  { x: 90, label: 0 }, { x: 120, label: 1 }, { x: 70, label: 1 },
  { x: 150, label: 0 }, { x: 40, label: 1 },
];

export function logisticPrediction(input: number) {
  const score = input - 2;
  const probability = sigmoid(score);
  return { score, probability, label: probability >= 0.5 ? "Yes" : "No" };
}

export function nearestVote(examples: readonly Example[], query: number, k: number) {
  const ranked = examples.map((example) => ({ ...example, distance: Math.abs(example.x - query) }))
    .sort((a, b) => a.distance - b.distance || a.x - b.x);
  const positive = ranked.slice(0, k).reduce((count, example) => count + example.label, 0);
  return { ranked, positive, negative: k - positive, label: positive > k / 2 ? 1 : 0 };
}

type Leaf = { kind: "leaf"; positive: number; size: number; label: Label };
export type Tree = Leaf | { kind: "split"; threshold: number; left: Tree; right: Tree };

function gini(examples: readonly Example[]) {
  const fraction = examples.reduce((count, example) => count + example.label, 0) / examples.length;
  return 2 * fraction * (1 - fraction);
}

export function growTree(examples: readonly Example[], depth: number): Tree {
  const size = examples.length;
  const positive = examples.reduce((count, example) => count + example.label, 0);
  const leaf: Leaf = { kind: "leaf", size, positive, label: positive > size / 2 ? 1 : 0 };
  if (depth === 0 || positive === 0 || positive === size) return leaf;

  const values = [...new Set(examples.map(({ x }) => x))].sort((a, b) => a - b);
  let best: { threshold: number; left: Example[]; right: Example[] } | undefined;
  let bestMix = Infinity;
  for (let i = 1; i < values.length; i++) {
    const threshold = (values[i - 1]! + values[i]!) / 2;
    const left = examples.filter(({ x }) => x <= threshold);
    const right = examples.filter(({ x }) => x > threshold);
    const mix = (left.length * gini(left) + right.length * gini(right)) / size;
    if (mix < bestMix) {
      bestMix = mix;
      best = { threshold, left, right };
    }
  }
  if (!best) return leaf;
  return {
    kind: "split",
    threshold: best.threshold,
    left: growTree(best.left, depth - 1),
    right: growTree(best.right, depth - 1),
  };
}

export function treePath(tree: Tree, query: number) {
  const steps: { threshold: number; left: boolean }[] = [];
  while (tree.kind === "split") {
    const left = query <= tree.threshold;
    steps.push({ threshold: tree.threshold, left });
    tree = left ? tree.left : tree.right;
  }
  return { steps, leaf: tree };
}

/** Fit one input and a free intercept by least squares (penalty 0) or ridge. */
export function fitLine(points: readonly Point[], penalty = 0) {
  const meanX = points.reduce((sum, point) => sum + point.x, 0) / points.length;
  const meanY = points.reduce((sum, point) => sum + point.y, 0) / points.length;
  const spread = points.reduce((sum, point) => sum + (point.x - meanX) ** 2, 0);
  const cross = points.reduce((sum, point) => sum + (point.x - meanX) * (point.y - meanY), 0);
  const slope = spread === 0 ? 0 : cross / (spread + penalty);
  const intercept = meanY - slope * meanX;
  const predict = (x: number) => intercept + slope * x;
  const squaredError = points.reduce((sum, { x, y }) => sum + (y - predict(x)) ** 2, 0);
  const penaltyCost = penalty * slope ** 2;
  return { slope, intercept, predict, squaredError, penaltyCost };
}
