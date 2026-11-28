import { describe, expect, it } from "vitest";
import { LEVELS, levelFor } from "../src/core/levels";

describe("levels", () => {
  it("start at zero and need a bit more XP each step", () => {
    expect(LEVELS[0]!.from).toBe(0);
    const steps = LEVELS.slice(1).map((l, i) => l.from - LEVELS[i]!.from);
    for (let i = 1; i < steps.length; i += 1) expect(steps[i]).toBeGreaterThan(steps[i - 1]!);
  });
  it("places XP inside the right level", () => {
    expect(levelFor(0).level.n).toBe(1);
    expect(levelFor(299).level.n).toBe(1);
    expect(levelFor(300)).toMatchObject({ level: { n: 2 }, into: 0, span: 400 });
    expect(levelFor(-5).level.n).toBe(1);
    const top = levelFor(1e9);
    expect(top.level.n).toBe(LEVELS.length);
    expect(top.next).toBeUndefined();
  });
});