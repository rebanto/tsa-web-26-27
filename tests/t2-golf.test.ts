import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RecordedOutput } from "../src/core/contracts/registry";
import { caddie, GOLF_SPECS, golfRound, words } from "../src/figures/t2-golf";

const load = (id: string) => RecordedOutput.array().parse(JSON.parse(readFileSync(`content/recorded/outputs/${id}.json`, "utf8")))[0]!;
const rounds = GOLF_SPECS.map((spec) => golfRound(spec, load(spec.id)));
const byName = Object.fromEntries(rounds.map((r) => [r.name, r]));

describe("T2 prompt golf", () => {
  it("rebuilds each recorded prompt and reply verbatim from its clauses and spans", () => {
    for (const round of rounds) {
      const recording = load(round.id);
      expect(round.clauses.map((c) => c.text).join("")).toBe(recording.prompt);
      expect(round.reply.map((p) => p.text).join("")).toBe(recording.output);
    }
  });

  it("uses one model for all three, so the prompt is the only change", () => {
    expect(new Set(rounds.map((r) => r.model))).toEqual(new Set(["Qwen/Qwen2.5-7B-Instruct"]));
  });

  it("scores strokes as space-separated pieces of the prompt", () => {
    expect(byName.Weak!.strokes).toBe(words("Solve 3x + 5 = 20."));
    expect(byName.Weak!.strokes).toBeLessThan(byName.Shortcut!.strokes);
    expect(byName.Shortcut!.strokes).toBeLessThan(byName.Strong!.strokes);
  });

  it("every why and check in a reply came from a prompt that asked for it", () => {
    for (const round of rounds) {
      for (const hole of ["why", "check"] as const) {
        expect(round.holes[hole].hit).toBe(round.holes[hole].asked);
      }
    }
    expect(byName.Weak!.holes).toEqual({ steps: { hit: true, asked: false }, why: { hit: false, asked: false }, check: { hit: false, asked: false } });
    expect(byName.Strong!.holes.why).toEqual({ hit: true, asked: true });
    expect(byName.Shortcut!.holes.why).toEqual({ hit: false, asked: false });
  });

  it("the caddie only looks for words that ask for each hole", () => {
    // The Weak recording's prompt never asks for steps, so the caddie must agree with the scorecard.
    expect(caddie("Solve 3x + 5 = 20.")).toEqual({ steps: false, why: false, check: false });
    for (const round of rounds) {
      const asked = caddie(round.clauses.map((c) => c.text).join(""));
      for (const hole of ["steps", "why", "check"] as const) expect(asked[hole], `${round.name} ${hole}`).toBe(round.holes[hole].asked);
    }
    expect(caddie("Solve it, explain why each step works, then check by substituting.")).toEqual({ steps: true, why: true, check: true });
    expect(caddie("")).toEqual({ steps: false, why: false, check: false });
  });
});
