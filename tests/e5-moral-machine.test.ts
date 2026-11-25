import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { agreement, DILEMMAS, STUDY } from "../src/figures/e5-moral-machine";

const registry = readFileSync("content/sources/ethics.yaml", "utf8");
const note = registry.slice(registry.indexOf("id: awad-2018-moral-machine"));

describe("E5 Program the car (Moral Machine pairs)", () => {
  it("uses only numbers the registry note quotes from the paper", () => {
    expect(note).toContain("39.61 million decisions from 233 countries");
    expect(note).toContain("2.3M participants");
    expect(note).toContain("0.49 (s.e. = 0.0008)");
    expect(STUDY.decisions).toBe("39.61 million");
    expect(STUDY.places).toBe(233);
    const numbers = DILEMMAS.flatMap((d) => d.finding.match(/\d+(\.\d+)?/g) ?? []);
    expect(numbers).toEqual(["0.49"]);
  });

  it("labels the three strongest preferences the paper names, and no others", () => {
    expect(DILEMMAS.filter((d) => d.strength === "strongest").map((d) => d.id)).toEqual(["species", "number", "age"]);
    expect(DILEMMAS.find((d) => d.id === "law")!.strength).toBe("moderate");
    expect(DILEMMAS.find((d) => d.id === "relation")!.strength).toBe("weak");
  });

  it("puts the study's direction on the side it favored", () => {
    const spared = (id: string) => { const d = DILEMMAS.find((x) => x.id === id)!; return d[d.crowd].spare; };
    expect(spared("species")).toMatch(/people/);
    expect(spared("number")).toMatch(/4 people/);
    expect(spared("age")).toMatch(/children/);
    expect(spared("law")).toMatch(/green/);
    expect(spared("relation")).toMatch(/pedestrians/);
  });

  it("counts agreement without grading skipped pairs", () => {
    expect(agreement({})).toEqual({ agree: 0, answered: 0 });
    expect(agreement({ species: "a", number: "a" })).toEqual({ agree: 1, answered: 2 });
  });
});
