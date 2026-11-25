import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RecordedOutput } from "../src/core/contracts/registry";
import { predictionVerdict, sequenceProbability, TokenLoop } from "../src/figures/TokenLoop";
import type { FanPosition } from "../src/figures/NextTokenFanFormat";

const mars = RecordedOutput.array().parse(JSON.parse(readFileSync("content/recorded/outputs/f3-next-token-mars.json", "utf8")))[0]!;
const positions: FanPosition[] = mars.logprobs!.map((p) => ({ token: p.token, top: p.top.map(({ token, p }) => ({ token, p })) }));
const chosen = positions.map((p) => p.top.find((c) => c.token === p.token)!.p);
const page = readFileSync("src/experiences/fundamentals/f3-tokens-next-word.astro", "utf8");

describe("F3 station 4: the generation loop on the Mars recording", () => {
  it("steps through the recorded reply exactly, one token per pass", () => {
    expect(positions.map((p) => p.token).join("")).toBe(mars.output);
    expect(mars.edits).toEqual([]);
  });

  it("every pass wrote its top-scored token (greedy), as the copy says", () => {
    for (const p of positions) expect(Math.max(...p.top.map((c) => c.p))).toBe(p.top.find((c) => c.token === p.token)!.p);
  });

  it("the prediction's answer comes from the data: the second pick is more likely than the first", () => {
    expect(chosen[1]!).toBeGreaterThan(chosen[0]!);
    expect(predictionVerdict("more", chosen[0]!, chosen[1]!)).toBe("You called it.");
    expect(predictionVerdict("less", chosen[0]!, chosen[1]!)).not.toBe("You called it.");
  });

  it("the whole-reply score is the product of the recorded picks (about 79%)", () => {
    const product = sequenceProbability(positions);
    expect(product).toBeCloseTo(chosen.reduce((a, b) => a * b, 1), 12);
    expect(Math.round(product * 100)).toBe(79);
  });

  it("states the vocabulary size the registry checked for the pinned model", () => {
    const registry = readFileSync("content/sources/fundamentals.yaml", "utf8");
    expect(registry).toMatch(/vocab_size 151936/);
    expect(page).toMatch(/QWEN_VOCABULARY = 151_936/);
    expect(mars.provenance?.modelRevision).toBe("989aa7980e4cf806f80c7fef2b1adb7bc71aa306");
  });

  it("opens with nothing run and asks for no prediction until pass 1 is shown", () => {
    const html = renderToStaticMarkup(createElement(TokenLoop, { prompt: mars.prompt, positions, modelName: "Qwen2.5-1.5B-Instruct", vocabularySize: 151_936 }));
    expect(html).toContain("Run the first pass");
    expect(html).not.toContain("Predict before pass 2");
    expect(html).toContain("151,936");
  });
});
