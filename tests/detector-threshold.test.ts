import { describe, expect, it } from "vitest";
import { HUMAN_SCORES, MODEL_SCORES, countAbove } from "../src/components/ethics/DetectorThreshold";

describe("E1 detector threshold demo", () => {
  it("counts texts strictly above the cutoff", () => {
    expect(countAbove([10, 50, 51], 50)).toBe(1);
  });

  it("uses overlapping made-up scores, so no cutoff avoids both mistakes", () => {
    for (let cutoff = 0; cutoff <= 100; cutoff++) {
      const falseFlags = countAbove(HUMAN_SCORES, cutoff);
      const missed = MODEL_SCORES.length - countAbove(MODEL_SCORES, cutoff);
      expect(falseFlags > 0 || missed > 0).toBe(true);
    }
  });

  it("starts at a cutoff that shows both mistakes", () => {
    expect(countAbove(HUMAN_SCORES, 50)).toBe(2);
    expect(MODEL_SCORES.length - countAbove(MODEL_SCORES, 50)).toBe(1);
  });
});
