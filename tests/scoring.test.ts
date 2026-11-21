import { describe, expect, it } from "vitest";
import { ETHICS_STEP_XP, scoreFactual } from "../src/core/scoring";
import { CONFIDENCE_LEVELS } from "../src/core/contracts/vocab";

describe("scoreFactual (log score, base 20)", () => {
  it("matches the table in philosophy.md", () => {
    expect([scoreFactual(0.5, true), scoreFactual(0.5, false)]).toEqual([77, 77]);
    expect([scoreFactual(0.75, true), scoreFactual(0.75, false)]).toEqual([90, 54]);
    expect([scoreFactual(0.95, true), scoreFactual(0.95, false)]).toEqual([98, 0]);
  });

  it("never goes negative and never returns -0", () => {
    for (const c of CONFIDENCE_LEVELS) {
      for (const correct of [true, false]) {
        const xp = scoreFactual(c, correct);
        expect(xp).toBeGreaterThanOrEqual(0);
        expect(Object.is(xp, -0)).toBe(false);
      }
    }
  });

  it("is proper: for each true belief, reporting that belief earns the most on average", () => {
    const expected = (belief: number, reported: (typeof CONFIDENCE_LEVELS)[number]) =>
      belief * scoreFactual(reported, true) + (1 - belief) * scoreFactual(reported, false);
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
