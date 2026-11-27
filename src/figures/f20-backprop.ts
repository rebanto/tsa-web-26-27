// cspell:ignore relu
/**
 * F20 Backpropagation: a network with two inputs, two ReLU hidden neurons
 * (A and B) and one output, trained on one example. The forward pass computes
 * the output and the loss; the backward pass uses the chain rule to get the
 * slope of the loss for all nine numbers, starting at the output.
 */
export const PARAMS = ["wA1", "wA2", "bA", "wB1", "wB2", "bB", "vA", "vB", "c"] as const;
export type Param = (typeof PARAMS)[number];
export type Net = Record<Param, number>;
export type Input = readonly [number, number];

/** Numbers we picked by hand so that, for the starting input, neuron B is off. */
export const START: Net = { wA1: 0.5, wA2: 0.5, bA: 0, wB1: -0.5, wB2: 0.5, bB: 0, vA: 1, vB: 1, c: 0 };
export const START_INPUT: Input = [1, 0.5];
/** The output the example should have. */
export const TARGET = 2;
export const RATE = 0.1;

export const PARAM_LABELS: Record<Param, string> = {
  wA1: "x₁ → A", wA2: "x₂ → A", bA: "A’s bias",
  wB1: "x₁ → B", wB2: "x₂ → B", bB: "B’s bias",
  vA: "A → output", vB: "B → output", c: "Output bias",
};

const relu = (z: number) => Math.max(0, z);
/** ReLU’s slope: 1 when the neuron is on, 0 when it is off (we use 0 at exactly 0). */
const reluSlope = (z: number) => (z > 0 ? 1 : 0);

export interface Forward { zA: number; zB: number; hA: number; hB: number; out: number; loss: number }

/** Loss = ½ (output − target)². */
export function forward(net: Net, x: Input, target = TARGET): Forward {
  const zA = net.wA1 * x[0] + net.wA2 * x[1] + net.bA;
  const zB = net.wB1 * x[0] + net.wB2 * x[1] + net.bB;
  const hA = relu(zA);
  const hB = relu(zB);
  const out = net.vA * hA + net.vB * hB + net.c;
  return { zA, zB, hA, hB, out, loss: 0.5 * (out - target) ** 2 };
}

export interface Backward {
  /** ∂loss/∂output = output − target. */
  dOut: number;
  /** ∂loss/∂z for each hidden neuron. */
  dA: number;
  dB: number;
  grad: Net;
}

/** The chain rule, from the output back to the inputs’ weights. */
export function backward(net: Net, x: Input, target = TARGET): Backward {
  const f = forward(net, x, target);
  const dOut = f.out - target;
  // `+ 0` turns −0 into 0, so an off neuron shows a plain 0.
  const dA = dOut * net.vA * reluSlope(f.zA) + 0;
  const dB = dOut * net.vB * reluSlope(f.zB) + 0;
  return {
    dOut,
    dA,
    dB,
    grad: {
      vA: dOut * f.hA + 0, vB: dOut * f.hB + 0, c: dOut,
      wA1: dA * x[0] + 0, wA2: dA * x[1] + 0, bA: dA,
      wB1: dB * x[0] + 0, wB2: dB * x[1] + 0, bB: dB,
    },
  };
}

/** The nudge test: (loss(p + ε) − loss(p − ε)) / 2ε, without the chain rule. */
export function nudgeSlope(net: Net, x: Input, param: Param, eps = 1e-3, target = TARGET): number {
  const up = forward({ ...net, [param]: net[param] + eps }, x, target).loss;
  const down = forward({ ...net, [param]: net[param] - eps }, x, target).loss;
  return (up - down) / (2 * eps);
}

/** One gradient descent step on all nine numbers at once. */
export function step(net: Net, x: Input, rate = RATE, target = TARGET): Net {
  const { grad } = backward(net, x, target);
  return Object.fromEntries(PARAMS.map((p) => [p, net[p] - rate * grad[p]])) as Net;
}
