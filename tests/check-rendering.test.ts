import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import "../src/checks";
import { Check } from "../src/core/contracts/checks";
import { EthicsReveal, FactualReveal, LessonChecks, stepStates } from "../src/components/checks/LessonChecks";
import { getClientStore } from "../src/core/client-store";
import { ConfidenceDial } from "../src/components/checks/ConfidenceDial";

const factualCases = [
  { type: "multiple-choice", payload: { options: ["A", "B", "C"], answer: 0 } },
  { type: "sort", payload: { bins: ["A", "B"], items: [{ label: "One", bin: 0 }, { label: "Two", bin: 1 }] } },
  { type: "tap-to-mark", payload: { segments: ["One", "Two"], answer: [0] } },
  { type: "spot-the-misconception", payload: { segments: ["One", "Two"], wrong: 0, fix: "Correction" } },
];

describe("confidence controls in real check renderers", () => {
  it.each(factualCases)("makes the dial opt-in for $type", ({ type, payload }) => {
    for (const confidence of [undefined, true] as const) {
      const check = Check.parse({ id: "check-a", type, payload, prompt: "Try this", explanation: "Why", confidence });
      const html = renderToStaticMarkup(createElement(LessonChecks, { lessonId: "lesson-a", section: "fundamentals", checks: [check] }));
      expect(html.includes("How sure are you?")).toBe(confidence === true);
    }
  });

  it("offers five unselected reports without labeling 50% as a guess", () => {
    const html = renderToStaticMarkup(createElement(ConfidenceDial, { value: null, onChange: () => {} }));
    expect(html.match(/type="radio"/g)).toHaveLength(5);
    expect(html).toContain("About 33%");
    expect(html).toContain("25%");
    expect(html).not.toContain("Guess");
    expect(html).not.toContain("checked");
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

describe("lesson steps and answer reveals", () => {
  const mc = (id: string, confidence?: true) =>
    Check.parse({
      id,
      type: "multiple-choice",
      payload: { options: ["Right one", "Wrong one"], answer: 0 },
      prompt: "Pick",
      explanation: "Because of the mechanism.",
      sources: ["src-a"],
      confidence,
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
    expect(html).toContain("<kbd>Enter</kbd> check");
    expect(html).toMatch(/mc-option__key[^>]*>1</);
  });

  it("reveals answer, why, source and XP, and calibration only when confidence was reported", () => {
    const store = getClientStore();
    store.record({ type: "check.answered", at: 1001, lessonId: "lesson-a", checkId: "with-dial", confidence: 0.75, correct: false });
    store.record({ type: "check.answered", at: 1002, lessonId: "lesson-a", checkId: "no-dial", correct: true });
    const props = { correct: false, answer: "Right one", sources: [sources["src-a"]], onNext: () => {}, nextLabel: "Next" };

    const withDial = renderToStaticMarkup(createElement(FactualReveal, { ...props, check: mc("with-dial", true), answeredAt: 1001 }));
    expect(withDial).toContain("✗ Not quite");
    expect(withDial).toContain("Right one");
    expect(withDial).toContain("Because of the mechanism.");
    expect(withDial).toContain('href="/references/#src-a"');
    expect(withDial).toContain("No XP this time");
    expect(withDial).not.toContain("+0 XP");
    expect(withDial).toContain("Calibration:");
    expect(withDial).toContain("75%");

    const ordinary = renderToStaticMarkup(
      createElement(FactualReveal, { ...props, correct: true, check: mc("no-dial"), answeredAt: 1002 }),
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
    expect(html).toContain("Your Ethics Profile");
    expect(html).toContain("Verification");
    expect(html).toContain("New evidence changed your call");
    expect(html).toContain("+77 XP");
    expect(html).not.toMatch(/[✓✗]/);
  });
});
