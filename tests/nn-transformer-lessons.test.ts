import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GRID, borderAt, forward as layerForward } from "../src/figures/f17-layers";
import { CURVES, LINE_BEST, descend, lineLoss, lineSlope, step as lossStep, valleysLoss, valleysSlope } from "../src/figures/f18-loss";
import { countPieces, deep, fold, oneLayerMax, shallow, shallowBends, trace } from "../src/figures/f19-depth";
import { PARAMS, START, START_INPUT, backward, forward as netForward, nudgeSlope, step as netStep } from "../src/figures/f20-backprop";
import { NEXT_TOKENS, attend, run, sentence, softmax } from "../src/figures/toy-transformer";
import { replyProbability, runningProduct, weakestToken } from "../src/figures/f23-reply-score";
import { puzzleCatalog } from "../src/core/puzzles/catalog";

/** A small seeded generator so the random checks repeat exactly. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("F17 layers and activations", () => {
  it("runs the hand-set layers exactly", () => {
    const t = layerForward([1, 2], "relu");
    expect(t.z).toEqual([3, -1]);
    expect(t.h).toEqual([3, 0]);
    expect(t.out).toBeCloseTo(1.8, 10);
    expect(layerForward([1, 2], "none").out).toBeCloseTo(0.8, 10);
    expect(layerForward([0, 0], "sigmoid").h).toEqual([0.5, 0.5]);
  });

  it("keeps the border straight with no activation and bends it with one", () => {
    const rows = [-2, -1, 0, 1, 2];
    const none = rows.map((x2) => borderAt(x2, "none")!);
    for (const x1 of none) expect(x1).toBeCloseTo(0.6, 6);
    const relu = rows.map((x2) => borderAt(x2, "relu")!);
    expect(relu[2]).toBeCloseTo(0.6, 6);
    expect(relu[0]).toBeCloseTo(-0.8, 6);
    expect(relu[4]).toBeCloseTo(-0.8, 6);
    const sig = rows.map((x2) => borderAt(x2, "sigmoid")!);
    expect(Math.abs(sig[0]! - sig[2]!)).toBeGreaterThan(0.3);
  });

  it("puts the output's straight line in hidden space: yes exactly when h₁ + h₂ > 1.2", () => {
    for (const activation of ["none", "relu", "sigmoid"] as const) {
      for (const x of GRID) {
        const t = layerForward(x, activation);
        expect(t.yes).toBe(t.h[0] + t.h[1] > 1.2);
      }
    }
    expect(GRID).toHaveLength(121);
  });
});

describe("F18 loss and gradient descent", () => {
  it("uses the exact slope of each curve", () => {
    for (const curve of CURVES) {
      for (const w of [-0.4, 0.3, 1.7, 2.6]) {
        const nudge = (curve.loss(w + 1e-5) - curve.loss(w - 1e-5)) / 2e-5;
        expect(curve.slope(w)).toBeCloseTo(nudge, 4);
      }
    }
    expect(lineSlope(LINE_BEST)).toBeCloseTo(0, 10);
  });

  it("shrinks each step near the bottom at a fixed rate", () => {
    const line = CURVES[0]!;
    const steps = descend(line, line.start, 20);
    const moves = steps.map((s) => Math.abs(s.move));
    for (let i = 1; i < moves.length; i++) expect(moves[i]).toBeLessThan(moves[i - 1]!);
    expect(moves[0]).toBeCloseTo(0.4408, 4);
    expect(steps.at(-1)!.w).toBeCloseTo(LINE_BEST, 1);
    expect(steps.at(-1)!.loss).toBeLessThan(lineLoss(line.start));
  });

  it("stops in whichever valley is downhill from the start", () => {
    const valleys = CURVES[1]!;
    const right = descend(valleys, valleys.start, 200).at(-1)!.w;
    const left = descend(valleys, -0.5, 200).at(-1)!.w;
    expect(right).toBeCloseTo(1.86, 2);
    expect(left).toBeCloseTo(-2.11, 2);
    expect(valleysSlope(right)).toBeCloseTo(0, 6);
    expect(valleysLoss(left)).toBeLessThan(valleysLoss(right));
    expect(lossStep(valleys, right).move).toBeCloseTo(0, 6);
  });
});

describe("F19 depth", () => {
  it("folds [0, 1] in half with one layer of two neurons", () => {
    expect(fold(0)).toBe(0);
    expect(fold(0.25)).toBe(0.5);
    expect(fold(0.5)).toBe(1);
    expect(fold(0.75)).toBe(0.5);
    expect(fold(1)).toBe(0);
    expect(trace(0.3, 2)).toEqual([0.3, 0.6, expect.closeTo(0.8, 10)]);
  });

  it("doubles the straight pieces with every layer", () => {
    for (let layers = 1; layers <= 5; layers++) {
      expect(countPieces((x) => deep(x, layers))).toBe(2 ** layers);
    }
  });

  it("never gives one layer of n neurons more than n + 1 pieces", () => {
    const random = mulberry32(19);
    for (let trial = 0; trial < 200; trial++) {
      const n = 1 + Math.floor(random() * 10);
      const units = Array.from({ length: n }, () => ({ a: random() * 8 - 4, b: random() * 8 - 4, c: random() * 8 - 4 }));
      const f = shallow(units, random() - 0.5);
      const bends = shallowBends(units, 0, 1);
      expect(bends.length + 1).toBeLessThanOrEqual(oneLayerMax(n));
      // Between bends the network is a straight line: its midpoint sits on the chord.
      const edges = [0, ...bends, 1];
      for (let i = 0; i < edges.length - 1; i++) {
        const [p, q] = [edges[i]!, edges[i + 1]!];
        expect(f((p + q) / 2)).toBeCloseTo((f(p) + f(q)) / 2, 8);
      }
    }
  });
});

describe("F20 backpropagation", () => {
  it("starts with neuron B off and gives its weights zero gradient", () => {
    const f = netForward(START, START_INPUT);
    expect(f.zA).toBeCloseTo(0.75, 10);
    expect(f.zB).toBeCloseTo(-0.25, 10);
    expect(f.out).toBeCloseTo(0.75, 10);
    expect(f.loss).toBeCloseTo(0.78125, 10);
    const { grad, dOut, dA, dB } = backward(START, START_INPUT);
    expect(dOut).toBeCloseTo(-1.25, 10);
    expect(dA).toBeCloseTo(-1.25, 10);
    expect(dB).toBe(0);
    expect(grad.vA).toBeCloseTo(-0.9375, 10);
    expect(grad.wA1).toBeCloseTo(-1.25, 10);
    expect(grad.wA2).toBeCloseTo(-0.625, 10);
    expect([grad.wB1, grad.wB2, grad.bB, grad.vB]).toEqual([0, 0, 0, 0]);
  });

  it("matches the nudge test for all nine numbers on many inputs", () => {
    const random = mulberry32(20);
    for (let trial = 0; trial < 100; trial++) {
      const net = Object.fromEntries(PARAMS.map((p) => [p, random() * 4 - 2])) as typeof START;
      const x = [random() * 4 - 2, random() * 4 - 2] as const;
      const f = netForward(net, x);
      // Skip inputs that sit right on a ReLU bend, where the slope jumps.
      if (Math.abs(f.zA) < 0.01 || Math.abs(f.zB) < 0.01) continue;
      const { grad } = backward(net, x);
      for (const p of PARAMS) expect(grad[p]).toBeCloseTo(nudgeSlope(net, x, p), 5);
    }
  });

  it("lowers the loss with one step", () => {
    const after = netStep(START, START_INPUT);
    expect(netForward(after, START_INPUT).loss).toBeLessThan(netForward(START, START_INPUT).loss);
    expect(after.wB1).toBe(START.wB1);
  });
});

describe("toy Transformer (F21, F22)", () => {
  it("computes softmax(q·k / √2) and the weighted sum of values", () => {
    const tokens = sentence("keys", "cabinet");
    const r = run(tokens);
    const last = r.positions.at(-1)!.attention;
    expect(last.scores.map((s) => s * Math.SQRT2)).toEqual([4, expect.closeTo(7.2, 10), expect.closeTo(2.4, 10), expect.closeTo(1.6, 10), expect.closeTo(4.8, 10)]);
    expect(last.weights.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(last.weights.indexOf(Math.max(...last.weights))).toBe(1);
    expect(last.weights[1]).toBeCloseTo(0.746, 3);
    expect(last.output[1]).toBeCloseTo(3 * (last.weights[1]! - last.weights[4]!), 12);
  });

  it("agrees with the subject when attention runs, and with the nearest noun when it doesn't", () => {
    const are = NEXT_TOKENS.indexOf("are");
    const is = NEXT_TOKENS.indexOf("is");
    const cases = [["keys", "cabinet", are, is], ["key", "cabinets", is, are], ["keys", "cabinets", are, are], ["key", "cabinet", is, is]] as const;
    for (const [subject, object, withAttention, without] of cases) {
      const on = run(sentence(subject, object)).probs;
      const off = run(sentence(subject, object), { attention: false }).probs;
      expect(on.indexOf(Math.max(...on)), `${subject} … ${object}`).toBe(withAttention);
      expect(off.indexOf(Math.max(...off)), `${subject} … ${object} without attention`).toBe(without);
    }
    expect(run(sentence("keys", "cabinet")).probs[are]).toBeGreaterThan(0.9);
  });

  it("spreads attention evenly when the query is zero and sharpens it as the query grows", () => {
    const inputs = run(sentence("keys", "cabinet")).positions.map((p) => p.input);
    const flat = attend(inputs, 4, 0).weights;
    for (const w of flat) expect(w).toBeCloseTo(0.2, 12);
    const fn = attend(inputs, 2).weights;
    for (const w of fn) expect(w).toBeCloseTo(1 / 3, 12);
    expect(attend(inputs, 4, 2).weights[1]).toBeGreaterThan(attend(inputs, 4, 1).weights[1]!);
    expect(softmax([2, 2, 0]).map((w) => Math.round(w * 100) / 100)).toEqual([0.47, 0.47, 0.06]);
  });
});

describe("F23 reply probability", () => {
  const load = (id: string) => {
    const [r] = JSON.parse(readFileSync(`content/recorded/outputs/${id}.json`, "utf8")) as { logprobs: { token: string; logprob: number }[] }[];
    return r!.logprobs.map(({ token, logprob }) => ({ token, p: Math.exp(logprob) }));
  };

  it("multiplies the recorded token probabilities", () => {
    expect(runningProduct([{ token: "a", p: 0.5 }, { token: "b", p: 0.5 }])).toEqual([0.5, 0.25]);
    expect(replyProbability([])).toBe(1);
  });

  it("scores the false Mars reply above the true Paris reply", () => {
    const mars = load("f3-next-token-mars");
    const paris = load("f3-next-token-paris");
    expect(replyProbability(mars)).toBeCloseTo(0.791, 3);
    expect(replyProbability(paris)).toBeCloseTo(0.649, 3);
    expect(paris[weakestToken(paris)]!.token).toBe(".");
    expect(mars[weakestToken(mars)]!.token).toBe("Y");
  });
});

describe("F17–F23 practice puzzles", () => {
  const answer = (id: string) => {
    const p = puzzleCatalog.find((item) => item.id === id)!;
    const option = p.interaction.kind === "choose" ? p.interaction.options.find((o) => o.id === p.solution[0]) : undefined;
    return option!.text.replace(/−/g, "-");
  };

  it("matches the lesson math", () => {
    expect(answer("relu-layer")).toBe(`(${layerForward([-1, 2], "relu").h.join(", ")})`);
    const curve = { id: "line" as const, label: "", about: "", loss: (w: number) => (w - 3) ** 2, slope: (w: number) => 2 * (w - 3), rate: 0.25, start: 0, range: [0, 3] as const };
    expect(Number(answer("two-steps-downhill"))).toBe(descend(curve, 0, 2).at(-1)!.w);
    expect(Number(answer("fold-twice"))).toBeCloseTo(deep(0.3, 2), 10);
    expect(Number(answer("pass-the-error-back"))).toBe(-0.5 * 2 * 1 * 0.5);
    expect(answer("split-the-attention")).toBe(`About ${softmax([3, 1, 1])[0]!.toFixed(2)}`);
    expect(Number(answer("chance-of-a-reply"))).toBeCloseTo(replyProbability([{ token: "a", p: 0.9 }, { token: "b", p: 0.5 }, { token: "c", p: 0.8 }]), 10);
  });
});

describe("percent display", () => {
  it("never shows 100% for a chance below 1", async () => {
    const { pct: figurePct } = await import("../src/figures/ShortLessonParts");
    const { pct: replyPct } = await import("../src/figures/f23-reply-score");
    for (const show of [figurePct, replyPct]) {
      expect(show(0.9998)).toBe(">99.9%");
      expect(show(1)).toBe("100.0%");
      expect(show(0.746)).toBe("74.6%");
    }
    expect(figurePct(0.0001)).toBe("<0.1%");
  });
});
