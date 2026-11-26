import { describe, expect, it } from "vitest";
import { FUNDAMENTALS_COURSES } from "../src/core/course-atlas";
import { assign, millimeters, PENGUIN_POINTS, speciesCounts, squaredDistanceTotal, STARTS, update } from "../src/figures/f6-k-means";
import { PENGUIN_ROWS, PENGUIN_SPECIES } from "../src/figures/f6-penguins";

describe("F6 k-means", () => {
  it("standardizes the 342 retained measurement pairs and preserves the original units and species", () => {
    const rowIds = new Set(PENGUIN_ROWS.map(([id]) => id));
    expect(Array.from({ length: 344 }, (_, i) => i + 1).filter((id) => !rowIds.has(id))).toEqual([4, 272]);
    expect(PENGUIN_POINTS).toHaveLength(342);
    expect(PENGUIN_SPECIES).toEqual(["Adélie", "Chinstrap", "Gentoo"]);
    for (const axis of ["x", "y"] as const) {
      const values = PENGUIN_POINTS.map((p) => p[axis]);
      expect(values.reduce((sum, value) => sum + value, 0) / values.length).toBeCloseTo(0, 10);
      expect(values.reduce((sum, value) => sum + value ** 2, 0) / values.length).toBeCloseTo(1, 10);
      const column = axis === "x" ? 1 : 2;
      values.forEach((value, i) => expect(millimeters(axis, value)).toBeCloseTo(PENGUIN_ROWS[i]![column], 10));
    }
    expect(speciesCounts(PENGUIN_POINTS.map(() => 0), 1)).toEqual([[151, 68, 123]]);
  });

  it("assigns to the nearest center, breaks ties in order and updates only nonempty centers", () => {
    const points = [{ x: 1, y: 1 }, { x: 3, y: 2 }, { x: 7, y: 6 }];
    const centers = [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 30, y: 30 }];
    const groups = assign(points, centers);
    expect(groups).toEqual([0, 0, 1]);
    expect(update(points, groups, centers)).toEqual([{ x: 2, y: 1.5 }, { x: 7, y: 6 }, centers[2]]);
    expect(squaredDistanceTotal(points, groups, centers)).toBe(52);
  });

  it("lowers the objective at every step and reaches two different stable groupings", () => {
    const results = STARTS.map((start) => {
      let centers = start;
      let previous: number[] = [];
      let total = Infinity;
      for (let iteration = 0; iteration < 20; iteration++) {
        const groups = assign(PENGUIN_POINTS, centers);
        const assigned = squaredDistanceTotal(PENGUIN_POINTS, groups, centers);
        expect(assigned).toBeLessThanOrEqual(total + 1e-9);
        if (groups.every((group, i) => group === previous[i])) {
          expect(update(PENGUIN_POINTS, groups, centers)).toEqual(centers);
          return { total: assigned, counts: speciesCounts(groups, centers.length) };
        }
        centers = update(PENGUIN_POINTS, groups, centers);
        total = squaredDistanceTotal(PENGUIN_POINTS, groups, centers);
        expect(total).toBeLessThanOrEqual(assigned + 1e-9);
        previous = groups;
      }
      throw new Error("F6 preset did not converge within 20 turns");
    });
    expect(results[0]!.total).toBeCloseTo(157.815, 2);
    expect(results[1]!.total).toBeCloseTo(206.075, 2);
    expect(results[0]!.counts).not.toEqual(results[1]!.counts);
    for (const result of results) {
      expect(result.counts.flat().reduce((sum, count) => sum + count, 0)).toBe(342);
      expect(result.counts.some((row) => row.filter(Boolean).length > 1)).toBe(true);
    }
  });

  it("attaches F6 to K-means alone", () => {
    expect(FUNDAMENTALS_COURSES.filter((course) => course.lessonIds.includes("f6-k-means")).map((course) => course.id)).toEqual(["k-means"]);
  });
});
