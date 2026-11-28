import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TransformerTrace } from "../src/core/contracts/transformer-trace";
import { descentStep, isOutside, landscapes, startingPoint, type Landscape, type Pair } from "../src/labs/gradient-math";
import { decodeVocabulary, distribution, sampleToken } from "../src/labs/transformer-math";

describe("gradient landscape", () => {
  it.each(Object.values(landscapes))("uses the derivative of $label", (surface) => {
    const [a, b] = [1.25, -0.75];
    const h = 0.00001;
    const [da, db] = surface.gradient(a, b);
    expect(da).toBeCloseTo((surface.loss(a + h, b) - surface.loss(a - h, b)) / (2 * h), 6);
    expect(db).toBeCloseTo((surface.loss(a, b + h) - surface.loss(a, b - h)) / (2 * h), 6);
  });

  function follow(surface: Landscape, position: Pair, steps: number) {
    let at = startingPoint(surface, position);
    for (let i = 0; i < steps; i += 1) at = descentStep(surface, at, surface.rate, 0);
    return at;
  }

  it("fits the line and reaches different minima from opposite sides", () => {
    const line = follow(landscapes.line, landscapes.line.start, 700);
    expect(line.position[0]).toBeCloseTo(1.99, 2);
    expect(line.loss).toBeCloseTo(0.021, 2);
    const left = follow(landscapes.valleys, [-2.6, 1.8], 200);
    const right = follow(landscapes.valleys, [2.6, 1.8], 200);
    expect(left.position[0]).toBeLessThan(-2);
    expect(right.position[0]).toBeGreaterThan(1);
    expect(left.loss).toBeLessThan(right.loss);
    expect(Math.hypot(...landscapes.valleys.gradient(...right.position))).toBeLessThan(0.001);
  });

  it("carries momentum and reports a runaway step", () => {
    const bowl = landscapes.bowl;
    const from = startingPoint(bowl, [2, 0]);
    const first = descentStep(bowl, from, 0.25, 0.5);
    const second = descentStep(bowl, first, 0.25, 0.5);
    expect(first.position).toEqual([1, 0]);
    expect(second.position).toEqual([0, 0]);
    const runaway = descentStep(bowl, from, 1.5, 0);
    expect(runaway.loss).toBeGreaterThan(from.loss);
    expect(isOutside(bowl, runaway)).toBe(true);
  });
});

describe("transformer trace", () => {
  it("matches the pinned capture and normalizes the complete vocabulary", () => {
    const record = TransformerTrace.parse(JSON.parse(readFileSync("content/recorded/transformer-traces/gpt2-cabinet.json", "utf8")));
    const payload = readFileSync("public/labs/data/gpt2-cabinet.bin");
    expect(createHash("sha256").update(payload).digest("hex")).toBe(record.capture.sha256);
    const { trace } = record;
    const { logits, tokens } = decodeVocabulary(Uint8Array.from(payload).buffer, trace.vocabularySize);
    const probabilities = distribution(logits, 1);
    expect(probabilities.reduce((sum, p) => sum + p, 0)).toBeCloseTo(1, 10);
    for (const candidate of trace.candidates) {
      expect(tokens[candidate.id]).toBe(candidate.text);
      expect(logits[candidate.id]).toBe(candidate.logit);
      expect(probabilities[candidate.id]).toBeCloseTo(candidate.probability, 12);
    }
    expect(trace.tokens.map(({ id }) => tokens[id]).join("")).toBe(record.prompt);
    const first = trace.candidates[0]!.id;
    expect(distribution(logits, 0.2)[first]).toBeGreaterThan(probabilities[first]!);
    expect(distribution(logits, 2)[first]).toBeLessThan(probabilities[first]!);
    for (const head of trace.attention) {
      expect(head.weights).toHaveLength(trace.tokens.length);
      head.weights.forEach((row, index) => {
        expect(row.reduce((sum, p) => sum + p, 0)).toBeCloseTo(1, 6);
        expect(row.slice(index + 1).every((p) => p === 0)).toBe(true);
      });
    }
  });

  it("samples cumulative chances and ignores zero-weight entries", () => {
    const p = new Float64Array([0, 0.2, 0.3, 0.5]);
    expect(sampleToken(p, 0)).toBe(1);
    expect(sampleToken(p, 0.3)).toBe(2);
    expect(sampleToken(p, 0.999)).toBe(3);
  });
});
