import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import "../src/checks";
import { Check } from "../src/core/contracts/checks";
import { LessonChecks } from "../src/components/checks/LessonChecks";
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
