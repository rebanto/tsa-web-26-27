import { describe, expect, it } from "vitest";
import { splitProse, stepTitle } from "../src/core/lesson-steps";

describe("guided lesson steps", () => {
  it("without markers: one Try it step, figure after the prose", () => {
    const steps = splitProse("<p>a</p><p>b</p>");
    expect(steps).toEqual([{ title: null, before: "<p>a</p><p>b</p>", after: "", figure: true }]);
    expect(stepTitle(steps[0]!, 0)).toBe("Try it");
  });

  it("splits on step markers and places the figure where marked", () => {
    const html = "<!-- step: Meet the model --><p>a</p><!-- step: Try it --><p>do</p><!-- figure --><p>after</p><!-- step: What happened --><p>c</p>";
    const steps = splitProse(html);
    expect(steps.map((s) => s.title)).toEqual(["Meet the model", "Try it", "What happened"]);
    expect(steps.map((s) => s.figure)).toEqual([false, true, false]);
    expect(steps[1]).toMatchObject({ before: "<p>do</p>", after: "<p>after</p>" });
  });

  it("prose before the first marker becomes its own step", () => {
    const steps = splitProse("<p>intro</p><!-- step: Next --><p>x</p>");
    expect(steps.map((s) => s.title)).toEqual([null, "Next"]);
    expect(steps[0]!.figure).toBe(true);
  });

  it("only the first figure marker counts", () => {
    const steps = splitProse("<p>a</p><!-- figure --><p>b</p><!-- figure --><p>c</p>");
    expect(steps).toHaveLength(1);
    expect(steps[0]!.after).toBe("<p>b</p><p>c</p>");
  });
});
