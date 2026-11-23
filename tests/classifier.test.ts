import { describe, expect, it } from "vitest";
import {
  BANG_CAP,
  BREAK_OPTIONS,
  CAPS_CAP,
  DRAWS_PER_RUN,
  FLIP_SHARE,
  OVERFIT_PER_LABEL,
  allCapsShare,
  bangCount,
  breakData,
  clickbaitRegion,
  counts,
  fenceContour,
  expand,
  fenceSegment,
  isAllCapsWord,
  logLoss,
  measure,
  outcome,
  predict,
  probability,
  probabilityGrid,
  runBreakBatch,
  score,
  seededRandom,
  toPoint,
  train,
  type Point,
} from "../src/figures/classifier";
import { SAMPLE_HEADLINES } from "../src/figures/f2-sample-headlines";

const trainPoints = SAMPLE_HEADLINES.filter((h) => h.set === "train").map(toPoint);
const testPoints = SAMPLE_HEADLINES.filter((h) => h.set === "test").map(toPoint);

describe("F2 measurements come from the headline text", () => {
  it("counts ALL-CAPS words of two or more letters, including contractions", () => {
    expect(isAllCapsWord("WON'T")).toBe(true);
    expect(isAllCapsWord("NASA")).toBe(true);
    expect(isAllCapsWord("I")).toBe(false);
    expect(isAllCapsWord("Desk")).toBe(false);
    expect(counts("You WON'T BELIEVE What This Teacher Found in Her Desk!!")).toEqual({
      words: 10,
      capsWords: 2,
      bangs: 2,
    });
    expect(allCapsShare("You WON'T BELIEVE What This Teacher Found in Her Desk!!")).toBeCloseTo(0.2);
    expect(allCapsShare("")).toBe(0);
    expect(bangCount("Wow!!! Really!")).toBe(4);
  });

  it("scales both measurements to 0..1 and caps them", () => {
    expect(measure("Plain headline here")).toEqual({ x: 0, y: 0 });
    expect(measure("ALL CAPS NOW!!!!!!!")).toEqual({ x: 1, y: 1 });
    const half = measure("ONE two three four five six seven eight!!");
    expect(half.x).toBeCloseTo(1 / 8 / CAPS_CAP);
    expect(half.y).toBeCloseTo(2 / BANG_CAP);
  });

  it("keeps every sample headline unique and balanced", () => {
    expect(testPoints.length).toBeGreaterThanOrEqual(50);
    const ids = SAMPLE_HEADLINES.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const set of ["train", "test"] as const) {
      const group = SAMPLE_HEADLINES.filter((h) => h.set === set);
      expect(group.filter((h) => h.label === 1).length).toBe(group.filter((h) => h.label === 0).length);
    }
  });
});

describe("F2 logistic regression", () => {
  it("is deterministic: the same data always trains the same weights", () => {
    expect(train(trainPoints, 1).weights).toEqual(train(trainPoints, 1).weights);
  });

  it("learns that caps and '!' point toward clickbait from the examples alone", () => {
    const model = train(trainPoints, 1);
    const [w0, w1, w2] = model.weights;
    expect(w0).toBeLessThan(0);
    expect(w1).toBeGreaterThan(0);
    expect(w2).toBeGreaterThan(0);
    expect(score(model, trainPoints).correct).toBeGreaterThanOrEqual(20);
    expect(score(model, testPoints).correct).toBeGreaterThan(testPoints.length / 2);
  });

  it("follows the data: reversing every label reverses the fence", () => {
    const flipped = trainPoints.map((p) => ({ ...p, label: (1 - p.label) as 0 | 1 }));
    const model = train(flipped, 1);
    expect(model.weights[1]).toBeLessThan(0);
    expect(model.weights[2]).toBeLessThan(0);
  });

  it("separates a cleanly separable set perfectly", () => {
    const pts: Point[] = [
      { id: "a", text: "", label: 0, x: 0.1, y: 0.1 },
      { id: "b", text: "", label: 0, x: 0.2, y: 0.0 },
      { id: "c", text: "", label: 1, x: 0.9, y: 0.8 },
      { id: "d", text: "", label: 1, x: 0.8, y: 1.0 },
    ];
    const model = train(pts, 1);
    expect(score(model, pts)).toEqual({ correct: 4, total: 4 });
    expect(predict(model, 0, 0)).toBe(0);
    expect(predict(model, 1, 1)).toBe(1);
  });

  it("expands to 3 inputs for a straight fence and 10 for a curved one", () => {
    expect(expand(0.5, 0.5, 1)).toHaveLength(3);
    expect(expand(0.5, 0.5, 3)).toHaveLength(10);
    expect(train([], 3).weights).toEqual(new Array(10).fill(0));
  });

  it("draws the straight fence exactly where the probability is 50%", () => {
    const model = train(trainPoints, 1);
    const seg = fenceSegment(model);
    expect(seg).not.toBeNull();
    for (const end of seg!) expect(probability(model, end.x, end.y)).toBeCloseTo(0.5, 6);
    expect(fenceSegment({ degree: 3, weights: new Array(10).fill(0) })).toBeNull();
  });

  it("shades exactly the clickbait side of a straight fence", () => {
    const model = train(trainPoints, 1);
    const region = clickbaitRegion(model)!;
    expect(region.length).toBeGreaterThanOrEqual(3);
    for (const corner of region) expect(probability(model, corner.x, corner.y)).toBeGreaterThanOrEqual(0.5 - 1e-9);
    expect(region).toContainEqual({ x: 1, y: 1 });
    expect(region).not.toContainEqual({ x: 0, y: 0 });
    expect(clickbaitRegion({ degree: 1, weights: [-1, 0, 0] })).toEqual([]);
    expect(clickbaitRegion({ degree: 3, weights: new Array(10).fill(0) })).toBeNull();
  });

  it("keeps the fence line and the shading in agreement for tiny or huge weights and padded bounds", () => {
    for (const weights of [
      [-5e-14, 1e-13, 0],
      [-5e14, 1e15, 0],
      [-2.63, 3.97, 13.38],
    ]) {
      const model = { degree: 1 as const, weights };
      for (const [lo, hi] of [
        [0, 1],
        [-0.06, 1.06],
      ] as const) {
        const seg = fenceSegment(model, lo, hi);
        const region = clickbaitRegion(model, lo, hi)!;
        expect(seg).not.toBeNull();
        expect(region.length).toBeGreaterThanOrEqual(3);
        for (const end of seg!) {
          expect(end.x).toBeGreaterThanOrEqual(lo - 1e-9);
          expect(end.x).toBeLessThanOrEqual(hi + 1e-9);
          expect(region).toContainEqual(end);
        }
      }
    }
    expect(fenceSegment({ degree: 1, weights: [-1, 0, 0] })).toBeNull();
  });

  it("traces a curved fence where the probability crosses 50%", () => {
    const broken = breakData(trainPoints, "overfit", 1);
    const model = train(broken.points, 3);
    const segments = fenceContour(model, 120);
    expect(segments.length).toBeGreaterThan(0);
    for (const [a, b] of segments) {
      expect(probability(model, a.x, a.y)).toBeCloseTo(0.5, 1);
      expect(probability(model, b.x, b.y)).toBeCloseTo(0.5, 1);
    }
    expect(fenceContour({ degree: 1, weights: [-1, 0, 0] }, 10)).toEqual([]);
  });

  it("shades the chart from the same probabilities the model predicts with", () => {
    const model = train(trainPoints, 1);
    const grid = probabilityGrid(model, 4);
    expect(grid).toHaveLength(4);
    expect(grid[0]![0]).toBeCloseTo(probability(model, 0.125, 0.875));
    expect(grid[3]![3]).toBeCloseTo(probability(model, 0.875, 0.125));
  });
});

describe("F2 Break It Mode", () => {
  it("repeats a numbered random draw exactly", () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    for (const option of BREAK_OPTIONS) expect(breakData(trainPoints, option, 3)).toEqual(breakData(trainPoints, option, 3));
  });

  it("flip-labels marks 30% of the labels wrong, all clickbait labeled normal", () => {
    const broken = breakData(trainPoints, "flip-labels", 1);
    expect(broken.changed).toHaveLength(Math.round(trainPoints.length * FLIP_SHARE));
    for (const id of broken.changed) {
      expect(trainPoints.find((p) => p.id === id)!.label).toBe(1);
      expect(broken.points.find((p) => p.id === id)!.label).toBe(0);
    }
    expect(broken.points).toHaveLength(trainPoints.length);
  });

  it("drop-half keeps half of each label", () => {
    const broken = breakData(trainPoints, "drop-half", 1);
    expect(broken.points).toHaveLength(trainPoints.length / 2);
    expect(broken.points.filter((p) => p.label === 1)).toHaveLength(trainPoints.length / 4);
    expect(broken.removed).toHaveLength(trainPoints.length / 2);
  });

  it("add-noise moves dots but keeps them on the chart and keeps their labels", () => {
    const broken = breakData(trainPoints, "add-noise", 1);
    expect(broken.changed.length).toBeGreaterThan(0);
    broken.points.forEach((p, i) => {
      expect(p.label).toBe(trainPoints[i]!.label);
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(1);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(1);
    });
  });

  it("overfit trains a curved fence on a few headlines and fits them all", () => {
    const broken = breakData(trainPoints, "overfit", 1);
    expect(broken.degree).toBe(3);
    expect(broken.points).toHaveLength(OVERFIT_PER_LABEL * 2);
    const model = train(broken.points, broken.degree);
    expect(score(model, broken.points).correct).toBe(broken.points.length);
  });

  it("wrong labels hurt the score on new headlines in most draws", () => {
    const base = score(train(trainPoints, 1), testPoints);
    const drops = Array.from({ length: 20 }, (_, i) => {
      const broken = breakData(trainPoints, "flip-labels", i + 1);
      return outcome(base, score(train(broken.points, broken.degree), testPoints));
    }).filter((o) => o === "down").length;
    expect(drops).toBeGreaterThanOrEqual(12);
  });

  it("makes each answer attainable and keeps any one answer from winning the first run for most breaks", () => {
    const cleanModel = train(trainPoints, 1);
    const runs = BREAK_OPTIONS.map((option) => runBreakBatch(trainPoints, testPoints, cleanModel, option, 1));
    const laterRuns = BREAK_OPTIONS.map((option) => runBreakBatch(trainPoints, testPoints, cleanModel, option, 21));
    for (const run of runs) {
      expect(run.draws.map((draw) => draw.number)).toEqual(Array.from({ length: DRAWS_PER_RUN }, (_, i) => i + 1));
      expect(Object.values(run.tally).reduce((sum, count) => sum + count, 0)).toBe(DRAWS_PER_RUN);
      expect(run.maxScore).toBeGreaterThan(run.minScore);
    }
    for (const answer of ["up", "same", "down"] as const) {
      expect(runs.some((run) => run.winners.length === 1 && run.winners.includes(answer))).toBe(true);
      expect(runs.filter((run) => run.winners.includes(answer)).length).toBeLessThanOrEqual(2);
      const count = [...runs, ...laterRuns].reduce((sum, run) => sum + run.tally[answer], 0);
      expect(count).toBeLessThan(BREAK_OPTIONS.length * DRAWS_PER_RUN * 2 * 0.6);
    }
  });

  it("penalizes confident wrong calls more and exposes their effect on the overfit batch", () => {
    const point: Point = { id: "normal", text: "", label: 0, x: 0, y: 0 };
    const unsure = logLoss({ degree: 1, weights: [0, 0, 0] }, [point]);
    const certainAndWrong = logLoss({ degree: 1, weights: [1000, 0, 0] }, [point]);
    expect(unsure).toBeCloseTo(Math.log(2));
    expect(certainAndWrong).toBe(1000);

    const run = runBreakBatch(trainPoints, testPoints, train(trainPoints, 1), "overfit", 1);
    expect(run.medianLoss).toBeGreaterThan(run.before.loss * 2);
  });

  it("drop-half keeps exactly half even when the labels are uneven", () => {
    // One hand-flipped label: 11 clickbait, 13 normal.
    const uneven = trainPoints.map((p) => (p.id === "c1" ? { ...p, label: 0 as const } : p));
    for (const seed of [1, 2, 3]) {
      const broken = breakData(uneven, "drop-half", seed);
      expect(broken.points).toHaveLength(12);
      expect(broken.points.some((p) => p.label === 1)).toBe(true);
      expect(broken.points.some((p) => p.label === 0)).toBe(true);
    }
    expect(breakData(uneven.slice(0, 5), "drop-half", 1).points).toHaveLength(3);
  });

  it("flip-labels reports the real number flipped when there is too little clickbait", () => {
    const few = trainPoints.map((p) => (["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"].includes(p.id) ? { ...p, label: 0 as const } : p));
    const broken = breakData(few, "flip-labels", 1);
    expect(broken.changed).toHaveLength(4);
    expect(broken.points.every((p) => p.label === 0)).toBe(true);
  });

  it("calls a change of one headline 'about the same'", () => {
    expect(outcome({ correct: 9, total: 12 }, { correct: 10, total: 12 })).toBe("same");
    expect(outcome({ correct: 9, total: 12 }, { correct: 8, total: 12 })).toBe("same");
    expect(outcome({ correct: 9, total: 12 }, { correct: 11, total: 12 })).toBe("up");
    expect(outcome({ correct: 9, total: 12 }, { correct: 7, total: 12 })).toBe("down");
  });
});
