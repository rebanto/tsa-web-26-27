import { describe, expect, it } from "vitest";
import { FLIGHT_TEXT, PAPER_PLANE_TEXT, cosine, countVectors, flightView } from "../src/figures/f8-embeddings";

describe("F8 count vectors", () => {
  it("counts each occurrence within two positions, including repeated words and excluding other sentences", () => {
    const { vocabulary, row } = countVectors(["A target b b far.", "C TARGET d.", "Unrelated words."]);
    expect(Object.fromEntries(vocabulary.map((word, index) => [word, row("target")?.[index]]))).toEqual({
      a: 1, b: 2, c: 1, d: 1, far: 0, target: 0, unrelated: 0, words: 0,
    });
    expect(countVectors(["a target target b"]).row("target")).toEqual([2, 2, 2]);
  });

  it("compares directions independently of length and leaves a zero vector unscored", () => {
    expect(cosine([1, 2], [3, 6])).toBeCloseTo(1);
    expect(cosine([1, 0], [0, 2])).toBe(0);
    expect(cosine([1, 1], [2, 0])).toBeCloseTo(Math.SQRT1_2);
    expect(cosine([0, 0], [2, 0])).toBeNull();
  });

  it("switches the closest word when the text changes and projects the same count vectors", () => {
    const original = flightView(FLIGHT_TEXT, "plane");
    const changed = flightView(PAPER_PLANE_TEXT, "plane");
    expect(original.neighbors.map(({ word }) => word)).toEqual(["rocket", "balloon", "glider"]);
    expect(original.neighbors[0]?.similarity).toBeCloseTo(12 / Math.sqrt(170));
    expect(changed.neighbors[0]?.word).toBe("glider");
    expect(changed.neighbors[0]?.similarity).toBeCloseTo(1);
    expect(original.points[0]).toEqual({ word: "plane", fuel: 2, wind: 0 });
    expect(changed.points[0]).toEqual({ word: "plane", fuel: 0, wind: 2 });
    expect(changed.points.slice(1)).toEqual(original.points.slice(1));
    expect(flightView(FLIGHT_TEXT, "plane")).toEqual(original);
  });

  it("gives words with identical neighbors the same direction even if they never appear together", () => {
    const { row } = countVectors(["The pear tastes sweet.", "The peach tastes sweet."]);
    expect(row("pear")).toEqual(row("peach"));
    expect(cosine(row("pear")!, row("peach")!)).toBeCloseTo(1);
  });
});
