import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import "../src/checks";
import { Check } from "../src/core/contracts/checks";
import { EthicsReveal, FactualReveal, LessonChecks, stepStates } from "../src/components/checks/LessonChecks";
import { getClientStore } from "../src/core/client-store";
import { totalXp } from "../src/core/selectors";

const factualCases = [
  { type: "multiple-choice", payload: { options: ["A", "B", "C"], answer: 0 } },
  { type: "sort", payload: { bins: ["A", "B"], items: [{ label: "One", bin: 0 }, { label: "Two", bin: 1 }] } },
  { type: "tap-to-mark", payload: { segments: ["One", "Two"], answer: [0] } },
  { type: "spot-the-misconception", payload: { segments: ["One", "Two"], wrong: 0, fix: "Correction" } },
];

describe("shared check controls", () => {
  it.each(factualCases)("keeps the submit control for $type and never asks how sure you are", ({ type, payload }) => {
    const check = Check.parse({ id: "check-a", type, payload, prompt: "Try this", explanation: "Why" });
    const html = renderToStaticMarkup(createElement(LessonChecks, { lessonId: "lesson-a", section: "fundamentals", checks: [check] }));
    expect(html).toContain("Check answer");
    expect(html).not.toContain("How sure are you?");
  });

  it("rejects the retired `confidence` flag on a check", () => {
    const { type, payload } = factualCases[0]!;
    expect(Check.safeParse({ id: "check-a", type, payload, prompt: "Try this", explanation: "Why", confidence: true }).success).toBe(false);
  });

  it("keeps ethical rulings separate from correctness and confidence controls", () => {
    const check = Check.parse({
      id: "ethics-a", type: "ruling", payload: { options: ["Allow", "Restrict"] },
      prompt: "Your call", explanation: "Weigh the evidence", outcome: "Documented outcome",
      lenses: ["consent"], counterArgument: "Another position",
    });
    const html = renderToStaticMarkup(createElement(LessonChecks, { lessonId: "lesson-a", section: "ethics", checks: [check] }));
    expect(html).toContain("Consent");
    expect(html).not.toContain("How sure are you?");
    expect(html).not.toContain("Not quite");
  });
});

describe("Spot the Misconception", () => {
  const check = {
    id: "misconception-a",
    type: "spot-the-misconception",
    prompt: "Find the mistaken sentence.",
    payload: {
      segments: ["The model fits its training set.", "It will always be right on new examples."],
      wrong: 1,
      fix: "Test on held-back examples.",
    },
    explanation: "The training set can contain quirks absent from new examples.",
  };

  it("requires one valid answer index and distinct, nonempty sentences", () => {
    expect(Check.safeParse(check).success).toBe(true);
    for (const payload of [
      { ...check.payload, wrong: 2 },
      { ...check.payload, wrong: [1] },
      { ...check.payload, segments: ["Same sentence", "Same sentence "] },
      { ...check.payload, fix: " " },
    ]) {
      expect(Check.safeParse({ ...check, payload }).success).toBe(false);
    }
  });

  it("offers native single-select controls and withholds the correction until answered", () => {
    const html = renderToStaticMarkup(createElement(LessonChecks, {
      lessonId: "lesson-a", section: "fundamentals", checks: [Check.parse(check)],
    }));
    expect(html).toContain("Choose the mistaken sentence");
    expect(html.match(/type="radio"/g)).toHaveLength(2);
    for (const sentence of check.payload.segments) expect(html).toContain(sentence);
    expect(html).not.toContain(check.payload.fix);
    expect(html).not.toContain(check.explanation);
  });

  it("earns factual XP only for a correct first answer", () => {
    const first = { type: "check.answered", at: 1, lessonId: "lesson-a", checkId: check.id, correct: true } as const;
    const retry = { ...first, at: 2 };
    expect(totalXp([first, retry])).toBe(100);
    expect(totalXp([{ ...first, correct: false }, retry])).toBe(0);
  });
});

describe("lesson steps and answer reveals", () => {
  const mc = (id: string) =>
    Check.parse({
      id,
      type: "multiple-choice",
      payload: { options: ["Right one", "Wrong one"], answer: 0 },
      prompt: "Pick",
      explanation: "Because of the mechanism.",
      sources: ["src-a"],
    });
  const sources = { "src-a": { id: "src-a", cite: "Weizenbaum, 1976", title: "Computer Power and Human Reason" } };

  it("marks the first unanswered check as current and dims later ones without locking them", () => {
    expect(stepStates(["a", "b", "c"], new Set(["a"]))).toEqual(["done", "current", "upcoming"]);
    expect(stepStates(["a", "b"], new Set(["a", "b"]))).toEqual(["done", "done"]);
    const html = renderToStaticMarkup(
      createElement(LessonChecks, { lessonId: "lesson-a", section: "fundamentals", checks: [mc("one"), mc("two")] }),
    );
    expect(html).toContain('data-step="current"');
    expect(html).toContain('data-step="upcoming"');
    expect(html).toContain('aria-current="step"');
    // Upcoming checks are dimmed, never disabled.
    expect(html.match(/<fieldset[^>]*disabled/g)).toBeNull();
  });

  it("shows one-key hints numbered like the options", () => {
    const html = renderToStaticMarkup(createElement(LessonChecks, { lessonId: "lesson-a", section: "fundamentals", checks: [mc("one")] }));
    expect(html).toContain("<kbd>Enter</kbd> to check");
    expect(html).toMatch(/mc-option__key[^>]*>1</);
  });

  it("reveals answer, why, source and XP for old and new answers", () => {
    const store = getClientStore();
    store.record({ type: "check.answered", at: 1001, lessonId: "lesson-a", checkId: "historical", confidence: 0.75, correct: false });
    store.record({ type: "check.answered", at: 1002, lessonId: "lesson-a", checkId: "current", correct: true });
    const props = { correct: false, answer: "Right one", sources: [sources["src-a"]], onNext: () => {}, nextLabel: "Next" };

    const historical = renderToStaticMarkup(createElement(FactualReveal, { ...props, check: mc("historical"), answeredAt: 1001 }));
    expect(historical).toContain("✗ Not quite");
    expect(historical).toContain("Right one");
    expect(historical).toContain("Because of the mechanism.");
    expect(historical).toContain('href="/references/#src-a"');
    expect(historical).toContain("No XP this time");
    expect(historical).not.toContain("+0 XP");
    expect(historical).not.toContain("Calibration:");
    expect(historical).not.toContain("75%");

    const ordinary = renderToStaticMarkup(
      createElement(FactualReveal, { ...props, correct: true, check: mc("current"), answeredAt: 1002 }),
    );
    expect(ordinary).toContain("Correct streak:");
    expect(ordinary).toContain("+100 XP");
    expect(ordinary).not.toContain("Calibration:");
  });

  it("reveals the outcome, the counter-argument and the Ethics Profile, never ✓ or ✗", () => {
    const check = Check.parse({
      id: "ruling-x", type: "ruling", payload: { options: ["Allow", "Restrict"] },
      prompt: "Your call", explanation: "Weigh it", outcome: "What the tribunal did",
      lenses: ["consent", "verification"], counterArgument: "The other side",
    });
    getClientStore().record({ type: "ethics.ruling", at: 2001, lessonId: "case-a", checkId: "ruling-x", lenses: ["verification"], initialCall: "Allow", finalCall: "Restrict" });
    const html = renderToStaticMarkup(
      createElement(EthicsReveal, { check, initialCall: "Allow", finalCall: "Restrict", sources: [], ruledAt: 2001, onNext: () => {}, nextLabel: "Next" }),
    );
    expect(html).toContain("What the tribunal did");
    expect(html).toContain("The other side");
    expect(html).toContain("Your Ethics profile");
    expect(html).toContain("Verification");
    expect(html).toContain("After seeing new evidence, you changed your ruling");
    expect(html).toContain("+77 XP");
    expect(html).not.toMatch(/[✓✗]/);
  });
});
