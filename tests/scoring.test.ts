import { describe, expect, it } from "vitest";
import { ETHICS_STEP_XP, FACTUAL_CORRECT_XP, scoreCalibration, scoreFactual } from "../src/core/scoring";
import { CONFIDENCE_LEVELS } from "../src/core/contracts/vocab";

describe("separate confidence score (log score, base 20)", () => {
  it("preserves the previous log calculation without awarding XP", () => {
    expect([scoreCalibration(0.5, true), scoreCalibration(0.5, false)]).toEqual([77, 77]);
    expect([scoreCalibration(0.75, true), scoreCalibration(0.75, false)]).toEqual([90, 54]);
    expect([scoreCalibration(0.95, true), scoreCalibration(0.95, false)]).toEqual([98, 0]);
  });

  it("never goes negative and never returns -0", () => {
    for (const c of CONFIDENCE_LEVELS) {
      for (const correct of [true, false]) {
        const xp = scoreCalibration(c, correct);
        expect(xp).toBeGreaterThanOrEqual(0);
        expect(Object.is(xp, -0)).toBe(false);
      }
    }
  });

  it("does not reward misreporting among the supported confidence levels", () => {
    const expected = (belief: number, reported: (typeof CONFIDENCE_LEVELS)[number]) =>
      belief * scoreCalibration(reported, true) + (1 - belief) * scoreCalibration(reported, false);
    for (const belief of CONFIDENCE_LEVELS) {
      const best = [...CONFIDENCE_LEVELS].sort((a, b) => expected(belief, b) - expected(belief, a))[0];
      expect(best).toBe(belief);
    }
  });

  it("gives ethics steps a flat value", () => {
    expect(Number.isInteger(ETHICS_STEP_XP)).toBe(true);
    expect(ETHICS_STEP_XP).toBeGreaterThan(0);
  });
});

describe("correctness XP", () => {
  it("gives no XP to a wrong answer, with or without confidence", () => {
    expect(scoreFactual(false)).toBe(0);
    expect(scoreFactual(true)).toBe(FACTUAL_CORRECT_XP);
  });
});
