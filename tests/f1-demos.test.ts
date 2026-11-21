import { describe, expect, it } from "vitest";
import { buildMarkovModel, generateMarkov, runEliza } from "../src/figures/f1-demos";

describe("F1 in-browser demos", () => {
  it("matches ELIZA pattern rules and reflects pronouns", () => {
    const feel = runEliza("I feel nervous about my math test.");
    expect(feel.matchedRuleId).toBe("feel");
    expect(feel.reply).toBe("Why do you feel nervous about your math test?");

    const hw = runEliza("My homework takes too long.");
    expect(hw.matchedRuleId).toBe("homework");
  });

  it("builds inspectable Markov transition counts and generates deterministically", () => {
    const model = buildMarkovModel("alice was tired and alice was reading a book");
    expect(model.table["alice"]).toEqual([{ nextWord: "was", count: 2, probability: 1 }]);
    const out = generateMarkov(model, "alice", 5, () => 0.1);
    expect(out.text.split(" ")).toHaveLength(5);
    expect(out.steps).toHaveLength(4);
  });
});
