import { describe, expect, it } from "vitest";
import {
  BIAS_MAX, DEFAULT_RATE, INPUT_MAX, RATES, START, TOY_POINTS, WEIGHT_MAX, XOR_POINTS,
  correctCount, decisionLine, descend, filledRegion, gradient, gridMinimum, inRange, loss, lossGrid,
  output, pointLoss, sigmoid, step, toyPoints, twoLayerOutput, weightedSum,
  type Params, type ToyPoint,
} from "../src/figures/f7-neuron";

/** Exhaust the projection orderings, then try every split in each ordering. */
function bestLine(points: readonly ToyPoint[]): number {
  const angles = [0, 2 * Math.PI];
  for (const [i, a] of points.entries()) {
    for (const b of points.slice(i + 1)) {
      if (a.x1 === b.x1 && a.x2 === b.x2) continue;
      const normal = Math.atan2(b.x1 - a.x1, a.x2 - b.x2) + Math.PI;
      angles.push(normal, (normal + Math.PI) % (2 * Math.PI));
    }
  }
  angles.sort((a, b) => a - b);
  let best = 0;
  for (let i = 1; i < angles.length; i++) {
    // Projection order only changes at a pair's normal, where the two points tie.
    const low = angles[i - 1]!;
    const high = angles[i]!;
    if (high - low < 1e-12) continue;
    const angle = (low + high) / 2;
    const w1 = Math.cos(angle);
    const w2 = Math.sin(angle);
    const scores = points.map((p) => w1 * p.x1 + w2 * p.x2).sort((a, b) => a - b);
    const cuts = [scores[0]! - 1, scores.at(-1)! + 1];
    for (let j = 1; j < scores.length; j++) cuts.push((scores[j - 1]! + scores[j]!) / 2);
    for (const cut of cuts) best = Math.max(best, correctCount({ w1, w2, b: -cut }, points));
  }
  return best;
}

const minimum = descend({ w1: 0, w2: 0, b: 0 }, TOY_POINTS, 3, 4000).at(-1)!;

describe("F7 toy points", () => {
  it("are the same 16 points on every visit, inside the chart", () => {
    expect(toyPoints()).toEqual(TOY_POINTS);
    expect(TOY_POINTS).toHaveLength(16);
    expect(TOY_POINTS.slice(0, 3)).toEqual([
      { id: "p1", x1: -1.8, x2: -1.6, y: 0 },
      { id: "p2", x1: 0.7, x2: 0.1, y: 1 },
      { id: "p3", x1: -0.1, x2: -0.9, y: 0 },
    ]);
    expect(TOY_POINTS.filter((p) => p.y === 1)).toHaveLength(8);
    for (const p of TOY_POINTS) expect(Math.max(Math.abs(p.x1), Math.abs(p.x2))).toBeLessThanOrEqual(INPUT_MAX);
  });

  it("can't all be split by one straight line (How this works says so)", () => {
    expect(bestLine(TOY_POINTS)).toBe(14);
  });
});

describe("one neuron", () => {
  it("computes a weighted sum plus a bias, then a sigmoid", () => {
    const p: Params = { w1: 2, w2: -3, b: 0.5 };
    expect(weightedSum(p, { x1: 1, x2: 1 })).toBeCloseTo(-0.5, 12);
    expect(output(p, { x1: 1, x2: 1 })).toBeCloseTo(1 / (1 + Math.exp(0.5)), 12);
    expect(sigmoid(0)).toBe(0.5);
    expect(sigmoid(-800)).toBeGreaterThanOrEqual(0);
    expect(sigmoid(800)).toBe(1);
  });

  it("matches check 1: raising w2 lowers the output when x2 is negative", () => {
    const point = { x1: 1.5, x2: -1 };
    const before = output({ w1: 1, w2: 0, b: 0 }, point);
    const after = output({ w1: 1, w2: 2, b: 0 }, point);
    expect(after).toBeLessThan(before);
    expect(weightedSum({ w1: 1, w2: 2, b: 0 }, point) - weightedSum({ w1: 1, w2: 0, b: 0 }, point)).toBeCloseTo(-2, 12);
  });

  it("uses log loss: −ln p for a filled point, −ln(1 − p) for a hollow one", () => {
    const p: Params = { w1: 1, w2: 1, b: 0 };
    const filled: ToyPoint = { id: "a", x1: 0.5, x2: 0.2, y: 1 };
    const hollow: ToyPoint = { id: "b", x1: 0.5, x2: 0.2, y: 0 };
    expect(pointLoss(p, filled)).toBeCloseTo(-Math.log(output(p, filled)), 12);
    expect(pointLoss(p, hollow)).toBeCloseTo(-Math.log(1 - output(p, hollow)), 12);
    // Stable far out, where 1 − p would round to 0.
    expect(pointLoss({ w1: 100, w2: 0, b: 0 }, { ...hollow, x1: 2 })).toBeCloseTo(200, 6);
    expect(pointLoss({ w1: 100, w2: 0, b: 0 }, { ...filled, x1: 2 })).toBe(Math.log1p(Math.exp(-200)));
  });

  it("has the exact gradient of the loss it shows (finite differences)", () => {
    for (const p of [START, { w1: 3, w2: -2, b: 1 }, minimum]) {
      const g = gradient(p, TOY_POINTS);
      const h = 1e-6;
      for (const key of ["w1", "w2", "b"] as const) {
        const up = loss({ ...p, [key]: p[key] + h }, TOY_POINTS);
        const down = loss({ ...p, [key]: p[key] - h }, TOY_POINTS);
        expect(g[key]).toBeCloseTo((up - down) / (2 * h), 6);
      }
    }
  });

  it("finds a lowest loss inside the sliders' range", () => {
    expect(inRange(minimum)).toBe(true);
    const g = gradient(minimum, TOY_POINTS);
    expect(Math.hypot(g.w1, g.w2, g.b)).toBeLessThan(1e-6);
    expect(loss(minimum, TOY_POINTS)).toBeCloseTo(0.286, 3);
    expect(correctCount(minimum, TOY_POINTS)).toBe(13);
  });
});

describe("gradient descent from the starting weights", () => {
  const losses = (rate: number, steps = 20) => descend(START, TOY_POINTS, rate, steps).map((p) => loss(p, TOY_POINTS));

  it("starts at the figure's worked state", () => {
    expect(loss(START, TOY_POINTS)).toBeCloseTo(1.007, 3);
    expect(correctCount(START, TOY_POINTS)).toBe(6);
    expect(RATES).toContain(DEFAULT_RATE);
  });

  it("falls at every step for the small and medium rates", () => {
    for (const rate of [0.1, 0.3, 1, 3]) {
      const l = losses(rate);
      for (let i = 1; i < l.length; i++) expect(l[i]!).toBeLessThan(l[i - 1]!);
    }
  });

  it("crawls when the rate is too small", () => {
    expect(losses(0.1).at(-1)!).toBeGreaterThan(0.6);
    expect(losses(1).at(-1)!).toBeLessThan(0.35);
  });

  it("overshoots at rate 20: the first step makes the loss worse, then it bounces (the prediction's answer)", () => {
    const l = losses(20);
    expect(l[1]!).toBeGreaterThan(l[0]!);
    const rises = l.slice(1).filter((v, i) => v > l[i]!).length;
    expect(rises).toBe(11);
    // It never settles near the lowest loss that a smaller rate reaches.
    expect(Math.min(...l.slice(5))).toBeGreaterThan(0.5);
    // And from the starting weights, 20 steps stay inside the sliders.
    expect(descend(START, TOY_POINTS, 20, 20).every(inRange)).toBe(true);
  });

  it("moves every parameter at once, against its slope", () => {
    const g = gradient(START, TOY_POINTS);
    expect(step(START, TOY_POINTS, 0.5)).toEqual({ w1: START.w1 - 0.5 * g.w1, w2: START.w2 - 0.5 * g.w2, b: START.b - 0.5 * g.b });
  });
});

describe("drawing", () => {
  it("draws the line where the weighted sum is 0, inside the square", () => {
    for (const p of [START, minimum, { w1: 0, w2: 2, b: 1 }, { w1: 3, w2: 0, b: -1 }]) {
      const line = decisionLine(p)!;
      for (const end of [line.a, line.b]) {
        expect(weightedSum(p, end)).toBeCloseTo(0, 9);
        expect(Math.abs(end.x1)).toBeLessThanOrEqual(INPUT_MAX + 1e-9);
        expect(Math.abs(end.x2)).toBeLessThanOrEqual(INPUT_MAX + 1e-9);
      }
    }
    expect(decisionLine({ w1: 0, w2: 0, b: 1 })).toBeNull();
    expect(decisionLine({ w1: 1, w2: 0, b: 9 })).toBeNull();
  });

  it("shades only the side the neuron calls filled", () => {
    const region = filledRegion(START);
    expect(region.length).toBeGreaterThanOrEqual(3);
    for (const v of region) expect(weightedSum(START, v)).toBeGreaterThanOrEqual(-1e-9);
    expect(filledRegion({ w1: 0, w2: 0, b: -1 })).toEqual([]);
  });

  it("puts the landscape's lowest cell next to the true minimum", () => {
    const grid = lossGrid(TOY_POINTS, minimum.b, 40);
    expect(grid).toHaveLength(40);
    const low = gridMinimum(grid);
    const cell = (2 * WEIGHT_MAX) / 40;
    expect(Math.abs(low.w1 - minimum.w1)).toBeLessThanOrEqual(cell);
    expect(Math.abs(low.w2 - minimum.w2)).toBeLessThanOrEqual(cell);
    expect(low.loss).toBeGreaterThanOrEqual(loss(minimum, TOY_POINTS) - 1e-12);
    expect(BIAS_MAX).toBeGreaterThan(Math.abs(minimum.b));
  });
});

describe("XOR points", () => {
  it("defeat any one straight line: 6 of 8 at best", () => {
    expect(bestLine(XOR_POINTS)).toBe(6);
  });

  it("leave a trained single neuron near ln 2 and no better than a coin flip", () => {
    for (const start of [START, { w1: 1, w2: 1, b: 0 }, { w1: 0, w2: 0, b: 0 }, { w1: 3, w2: -2, b: 1 }]) {
      const end = descend(start, XOR_POINTS, 1, 200).at(-1)!;
      expect(loss(end, XOR_POINTS)).toBeCloseTo(0.692031, 6);
      const g = gradient(end, XOR_POINTS);
      expect(Math.hypot(g.w1, g.w2, g.b)).toBeLessThan(1e-6);
      expect(correctCount(end, XOR_POINTS)).toBe(4);
    }
  });

  it("are all right with the hand-set two-layer network", () => {
    for (const p of XOR_POINTS) {
      const { p: out } = twoLayerOutput(p);
      expect(out >= 0.5 ? 1 : 0).toBe(p.y);
    }
    const twoLayerLoss = XOR_POINTS.reduce((sum, p) => {
      const q = twoLayerOutput(p).p;
      return sum - (p.y ? Math.log(q) : Math.log(1 - q));
    }, 0) / XOR_POINTS.length;
    expect(twoLayerLoss).toBeCloseTo(0.18, 2);
  });
});
