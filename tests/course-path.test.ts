import { describe, expect, it } from "vitest";
import { coursePath, nextOnPath, partNumber, pathPosition } from "../src/core/lesson-numbers";

const lessons = [
  { id: "e3", section: "ethics" as const, order: 3 },
  { id: "t1", section: "tools" as const, order: 1 },
  { id: "f3", section: "fundamentals" as const, order: 3 },
  { id: "f1", section: "fundamentals" as const, order: 1 },
];

describe("course path", () => {
  it("orders Fundamentals, then Tools, then Ethics, each by order", () => {
    expect(coursePath(lessons).map((l) => l.id)).toEqual(["f1", "f3", "t1", "e3"]);
  });
  it("numbers lessons along the path and finds the next one", () => {
    expect(pathPosition({ id: "t1" }, lessons)).toBe(3);
    expect(nextOnPath({ id: "f3" }, lessons)?.id).toBe("t1");
    expect(nextOnPath({ id: "e3" }, lessons)).toBeUndefined();
    expect(pathPosition({ id: "missing" }, lessons)).toBe(0);
  });
  it("names the parts in section order", () => {
    expect([partNumber("fundamentals"), partNumber("tools"), partNumber("ethics")]).toEqual([1, 2, 3]);
  });
});
