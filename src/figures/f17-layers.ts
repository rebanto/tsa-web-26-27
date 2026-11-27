// cspell:ignore relu
/**
 * F17 Layers & activations: a two-layer network with numbers we picked by hand.
 * Layer 1 turns a point (x₁, x₂) into two hidden numbers, the activation bends
 * them, and the output neuron adds them up. With no activation the two layers
 * act like one and the border stays straight.
 */
export type Activation = "none" | "relu" | "sigmoid";
export type Vec2 = readonly [number, number];

export const ACTIVATIONS: readonly { id: Activation; label: string }[] = [
  { id: "relu", label: "ReLU" },
  { id: "sigmoid", label: "Sigmoid" },
  { id: "none", label: "None" },
];

/** Hidden neuron 1 adds the inputs, hidden neuron 2 subtracts them. No biases. */
export const LAYER1 = { w: [[1, 1], [1, -1]] as const, b: [0, 0] as const };
/** The output neuron adds both hidden numbers and subtracts 1.2. */
export const OUTPUT = { w: [1, 1] as const, b: -1.2 };

export const relu = (z: number) => Math.max(0, z);
export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export function activate(z: number, activation: Activation): number {
  if (activation === "relu") return relu(z);
  if (activation === "sigmoid") return sigmoid(z);
  return z;
}

export interface LayerTrace {
  x: Vec2;
  /** Layer 1's weighted sums. */
  z: Vec2;
  /** The same sums after the activation. */
  h: Vec2;
  /** The output neuron's sum. Above 0 means "yes". */
  out: number;
  yes: boolean;
}

export function forward(x: Vec2, activation: Activation): LayerTrace {
  const [w1, w2] = LAYER1.w;
  const z = [w1[0] * x[0] + w1[1] * x[1] + LAYER1.b[0], w2[0] * x[0] + w2[1] * x[1] + LAYER1.b[1]] as const;
  const h = [activate(z[0], activation), activate(z[1], activation)] as const;
  const out = OUTPUT.w[0] * h[0] + OUTPUT.w[1] * h[1] + OUTPUT.b;
  return { x, z, h, out, yes: out > 0 };
}

/** The 11 × 11 dots drawn on both panels, from −2 to 2 in steps of 0.4. */
export const GRID: readonly Vec2[] = Array.from({ length: 11 * 11 }, (_, i) => [
  Math.round((-2 + (i % 11) * 0.4) * 10) / 10,
  Math.round((2 - Math.floor(i / 11) * 0.4) * 10) / 10,
] as const);

/** Where the hidden panel's axes run, so each activation's points fit. */
export function hiddenRange(activation: Activation): readonly [number, number] {
  if (activation === "relu") return [-0.5, 4];
  if (activation === "sigmoid") return [-0.1, 1.1];
  return [-4, 4];
}

/**
 * Where the border crosses each row of the input panel: the x₁ at which the
 * output is 0, for this x₂. Found by bisection on [−2, 2]; null if the row has
 * no crossing there. The output always rises with x₁ for these weights.
 */
export function borderAt(x2: number, activation: Activation): number | null {
  let lo = -2;
  let hi = 2;
  const f = (x1: number) => forward([x1, x2], activation).out;
  if (f(lo) > 0 || f(hi) <= 0) return null;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}
