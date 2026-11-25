import { describe, expect, it } from "vitest";
import { ETHICS_STEP_XP, FACTUAL_CORRECT_XP, scoreFactual } from "../src/core/scoring";

describe("ethics XP", () => {
  it("gives ethics steps a flat value", () => {
    expect(Number.isInteger(ETHICS_STEP_XP)).toBe(true);
    expect(ETHICS_STEP_XP).toBeGreaterThan(0);
  });
});

describe("correctness XP", () => {
  it("gives no XP to a wrong answer", () => {
    expect(scoreFactual(false)).toBe(0);
    expect(scoreFactual(true)).toBe(FACTUAL_CORRECT_XP);
  });
});
