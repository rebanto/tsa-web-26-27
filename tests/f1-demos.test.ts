import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import matter from "gray-matter";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ELIZA_RULES,
  F1_SWAP_MESSAGES,
  F1_SWAP_PARAGRAPHS,
  F1_SWAP_START_WORDS,
  F1_WARMUP,
  buildMarkovModel,
  generateMarkov,
  runEliza,
  runElizaWith,
} from "../src/figures/f1-demos";
import { F1SwapTest, F1WarmupSort } from "../src/components/fundamentals/F1SwapTest";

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

describe("F1 Swap the examples", () => {
  const lesson = matter(readFileSync("content/lessons/fundamentals/f1-rules-learned-eras.md", "utf8"));
  const sortCheck = (lesson.data.checks as Array<{ id: string; payload: { items?: Array<{ label: string }> } }>).find((c) => c.id === "f1-check-sort")!;

  it("gives each message to a different rule, so editing one rule changes one reply", () => {
    expect(F1_SWAP_MESSAGES.map((m) => runEliza(m).matchedRuleId)).toEqual(["i-am", "feel", "fallback"]);
    for (const rule of ELIZA_RULES) {
      const edited = ELIZA_RULES.map((r) => (r.id === rule.id ? { ...r, template: "EDITED" } : r));
      const changed = F1_SWAP_MESSAGES.filter((m) => runElizaWith(edited, m).reply !== runEliza(m).reply).length;
      expect(changed).toBe(F1_SWAP_MESSAGES.filter((m) => runEliza(m).matchedRuleId === rule.id).length);
    }
  });

  it("changes every start word's row when the paragraph is swapped", () => {
    const [one, two] = F1_SWAP_PARAGRAPHS.map((p) => buildMarkovModel(p.text));
    for (const word of F1_SWAP_START_WORDS) {
      expect(one!.table[word], word).toBeDefined();
      expect(two!.table[word], word).toBeDefined();
      expect(two!.table[word]).not.toEqual(one!.table[word]);
    }
  });

  it("uses the timeline's paragraph first and the book's next paragraph second", () => {
    const config = lesson.data.figure.config as { corpusText?: string };
    const timeline = config.corpusText ?? readFileSync("src/experiences/fundamentals/f1-rules-learned-eras.astro", "utf8").match(/"(Alice was beginning[^"]+)"/)![1];
    expect(F1_SWAP_PARAGRAPHS[0].text).toBe(timeline);
    // Project Gutenberg eBook 11, chapter I, second paragraph (registry carroll-1865), joined onto one line.
    expect(createHash("sha256").update(F1_SWAP_PARAGRAPHS[1].text).digest("hex")).toBe("bcc1283dd130bea7e0770f8d354880f7ee1085748a4c5ee7d75cc59cef3d21fa");
  });

  it("warms up on tools the check doesn't ask about", () => {
    const tool = (label: string) => label.toLowerCase().split(" ").slice(0, 2).join(" ");
    const checkTools = new Set(sortCheck.payload.items!.map((i) => tool(i.label)));
    expect(checkTools).toEqual(new Set(["scientific calculator", "spam filter", "eliza's 1966", "keyboard predictor"]));
    for (const item of F1_WARMUP) expect(checkTools.has(tool(item.label)), item.label).toBe(false);
    expect(new Set(F1_WARMUP.map((i) => i.category))).toEqual(new Set(["rules", "learned"]));
  });

  it("renders both machines and the warm-up without a browser", () => {
    const swap = renderToStaticMarkup(createElement(F1SwapTest));
    expect(swap).toContain("0 of 3</strong> replies changed");
    expect(swap).toContain("0 of 3</strong> rows changed");
    const warm = renderToStaticMarkup(createElement(F1WarmupSort));
    for (const item of F1_WARMUP) expect(warm).toContain(item.label);
  });
});

