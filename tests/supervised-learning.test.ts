import { describe, expect, it } from "vitest";
import { BOOKS, BOOTH_HOURS, SEEDLINGS, fitLine, growTree, logisticPrediction, nearestVote, treePath } from "../src/figures/supervised-learning";

describe("supervised lesson figures", () => {
  it("refits the least-squares line when the last measurement moves", () => {
    expect(fitLine(SEEDLINGS)).toMatchObject({ intercept: 2, slope: 1, squaredError: 0 });
    const updated = [...SEEDLINGS.slice(0, -1), { x: 6, y: 12 }];
    const line = fitLine(updated);
    expect(line.intercept).toBeCloseTo(1.2);
    expect(line.slope).toBeCloseTo(1.6);
    expect(line.predict(6)).toBeCloseTo(10.8);
    expect(line.squaredError).toBeCloseTo(4.8);
  });

  it("converts a linear score to a probability and flattens at the high end", () => {
    expect(logisticPrediction(2)).toEqual({ score: 0, probability: 0.5, label: "Yes" });
    expect(logisticPrediction(1).label).toBe("No");
    const fromTwo = logisticPrediction(3).probability - logisticPrediction(2).probability;
    const fromFive = logisticPrediction(6).probability - logisticPrediction(5).probability;
    expect(fromTwo).toBeCloseTo(0.23106);
    expect(fromFive).toBeCloseTo(0.02944);
  });

  it("learns two thresholds and follows them to the prediction", () => {
    const once = growTree(BOOTH_HOURS, 1);
    expect(once).toMatchObject({ kind: "split", threshold: 11.5 });
    expect(treePath(once, 15).leaf).toMatchObject({ size: 3, positive: 2, label: 1 });
    const twice = growTree(BOOTH_HOURS, 2);
    expect(treePath(twice, 15)).toEqual({
      steps: [{ threshold: 11.5, left: false }, { threshold: 13.5, left: false }],
      leaf: { kind: "leaf", positive: 0, size: 1, label: 0 },
    });
    expect(treePath(twice, 12).leaf.label).toBe(1);
    expect(treePath(twice, 11.5).leaf.label).toBe(0);
  });

  it("stops when all input values match and resolves a tied vote", () => {
    const sameHour = [{ x: 12, label: 0 }, { x: 12, label: 1 }] as const;
    expect(growTree(sameHour, 2)).toEqual({ kind: "leaf", size: 2, positive: 1, label: 0 });
  });

  it("ranks examples by absolute distance and votes with only the selected neighbors", () => {
    expect(nearestVote(BOOKS, 100, 1)).toMatchObject({ label: 0, positive: 0, negative: 1 });
    const three = nearestVote(BOOKS, 100, 3);
    expect(three.ranked.map(({ distance }) => distance)).toEqual([10, 20, 30, 50, 60]);
    expect(three).toMatchObject({ label: 1, positive: 2, negative: 1 });
    expect(nearestVote(BOOKS, 105, 1).ranked[0]?.x).toBe(90);
  });

  it("balances the fitting error and ridge penalty without penalizing the intercept", () => {
    const line = fitLine(SEEDLINGS, 20);
    expect(line).toMatchObject({ slope: 0.5, intercept: 3.5, squaredError: 5, penaltyCost: 5 });
    for (const slope of [0, 0.4, 0.6, 1]) {
      const intercept = 5 - 3 * slope;
      const cost = SEEDLINGS.reduce((sum, { x, y }) => sum + (y - intercept - slope * x) ** 2, 0) + 20 * slope ** 2;
      expect(cost).toBeGreaterThan(line.squaredError + line.penaltyCost);
    }
  });
});
