/**
 * Every philosophy rule that lives in the contracts, proven with a
 * deliberately broken fixture (WP1.3 "Done when").
 */
import { describe, expect, it } from "vitest";
import { crossValidate, parseLesson, type LessonEntry } from "../src/core/validate";
import { sampleFundamentals, sampleTools } from "../src/fixtures/sample-lessons";
import { ProgressEvent } from "../src/core/contracts/events";
import type { Source } from "../src/core/contracts/registry";

const clone = <T>(value: T): T => structuredClone(value);
type Mutable = Record<string, unknown> & { checks: Record<string, unknown>[]; figure: Record<string, unknown> };

const sources: Source[] = [
  { id: "weizenbaum-1976", kind: "book", title: "Sample", authors: [], usedIn: [], verified: false },
];

function errorsFor(frontmatter: unknown, file = "content/lessons/fundamentals/x.md"): string[] {
  return parseLesson(file, frontmatter).errors;
}

function entries(...lessons: unknown[]): LessonEntry[] {
  return lessons.map((l, i) => {
    const section = (l as { section: string }).section;
    const { entry, errors } = parseLesson(`content/lessons/${section}/${i}.md`, l);
    if (!entry) throw new Error(errors.join("\n"));
    return entry;
  });
}

describe("the sample fixtures", () => {
  it("are valid and cross-validate together", () => {
    expect(errorsFor(sampleFundamentals)).toEqual([]);
    expect(errorsFor(sampleTools, "content/lessons/tools/x.md")).toEqual([]);
    expect(crossValidate({ lessons: entries(sampleFundamentals, sampleTools), sources, glossary: [] })).toEqual([]);
  });
});

describe("philosophy rules: a lesson file fails when", () => {
  it("is an experiment missing `predict`", () => {
    const l = clone(sampleFundamentals) as Partial<Mutable>;
    delete l.predict;
    expect(errorsFor(l).join()).toMatch(/predict/);
  });

  it("is missing `takeaway`", () => {
    const l = clone(sampleFundamentals) as Partial<Mutable>;
    delete l.takeaway;
    expect(errorsFor(l).join()).toMatch(/takeaway/);
  });

  it("is a Fundamentals lesson that teaches no mechanism", () => {
    const l = clone(sampleFundamentals) as Partial<Mutable>;
    delete l.mechanisms;
    expect(errorsFor(l).join()).toMatch(/mechanisms/);
  });

  it("is a Tools or Ethics lesson with no `because`", () => {
    const l = clone(sampleTools) as Partial<Mutable>;
    delete l.because;
    expect(errorsFor(l, "content/lessons/tools/x.md").join()).toMatch(/because/);
  });

  it("refuses the retired `confidence` flag on a check", () => {
    const l = clone(sampleFundamentals) as unknown as Mutable;
    (l.checks[0] as Record<string, unknown>).confidence = true;
    expect(errorsFor(l).join()).toMatch(/confidence/);
  });

  it.each(["explore", "investigate", "compare", "judge", "build"])("allows %s without a prediction", (interaction) => {
    const l = clone(sampleFundamentals) as unknown as Mutable;
    delete l.predict;
    l.figure.interaction = interaction;
    expect(errorsFor(l)).toEqual([]);
  });

  it("requires a declared interaction shape", () => {
    const l = clone(sampleFundamentals) as unknown as Mutable;
    delete l.figure.interaction;
    expect(errorsFor(l).join()).toMatch(/interaction/);
  });

  it("has an ethics ruling without outcome, lenses or counter-argument", () => {
    const l = clone(sampleTools) as unknown as Mutable;
    delete l.checks[1]!.outcome;
    delete l.checks[1]!.lenses;
    delete l.checks[1]!.counterArgument;
    const errors = errorsFor(l, "content/lessons/tools/x.md").join();
    expect(errors).toMatch(/outcome/);
    expect(errors).toMatch(/Five Lenses/);
    expect(errors).toMatch(/counterArgument/);
  });

  it("has an in-browser demo without a `How this works` panel", () => {
    const l = clone(sampleFundamentals) as unknown as Mutable;
    delete l.figure.howItWorks;
    expect(errorsFor(l).join()).toMatch(/How this works/);
  });

  it("uses an unknown check type", () => {
    const l = clone(sampleFundamentals) as unknown as Mutable;
    l.checks[0]!.type = "made-up";
    expect(errorsFor(l).join()).toMatch(/Unknown check type/);
  });

  it("is shipped with fewer than 2 checks", () => {
    const l = clone(sampleFundamentals) as unknown as Mutable;
    l.checks = l.checks.slice(0, 1);
    expect(errorsFor(l).join()).toMatch(/2 checks/);
  });

  it("sits in the wrong section folder", () => {
    expect(errorsFor(sampleFundamentals, "content/lessons/ethics/x.md").join()).toMatch(/section/);
  });
});

describe("cross-lesson rules", () => {
  it("rejects shared check IDs across lessons so progress cannot leak between them", () => {
    const tools = clone(sampleTools) as unknown as Mutable;
    tools.checks[0]!.id = sampleFundamentals.checks[0]!.id;
    const errors = crossValidate({ lessons: entries(sampleFundamentals, tools), sources, glossary: [] });
    expect(errors.join()).toMatch(/check id .* also used/);
  });
  it("rejects a shipped lesson tracing to a mechanism no shipped lesson teaches", () => {
    const draftTeacher = { ...clone(sampleFundamentals), status: "draft" as const };
    const errors = crossValidate({ lessons: entries(draftTeacher, sampleTools), sources, glossary: [] });
    expect(errors.join()).toMatch(/no shipped Fundamentals lesson teaches it yet/);
  });

  it("rejects a draft Tools lesson tracing to a draft mechanism", () => {
    const draftTeacher = { ...clone(sampleFundamentals), status: "draft" as const };
    const draftTools = { ...clone(sampleTools), status: "draft" as const };
    const errors = crossValidate({ lessons: entries(draftTeacher, draftTools), sources, glossary: [] });
    expect(errors.join()).toMatch(/no shipped Fundamentals lesson teaches it yet/);
  });

  it("rejects an unknown prerequisite even when another one is valid", () => {
    const tools = { ...clone(sampleTools), because: ["rules-vs-learned", "unregistered"] };
    expect(errorsFor(tools, "content/lessons/tools/x.md").join()).toContain("because.1");
  });

  it("rejects a source id that isn't in the registry", () => {
    expect(crossValidate({ lessons: entries(sampleFundamentals), sources: [], glossary: [] }).join()).toMatch(
      /not in the source registry/,
    );
  });

  it("rejects a glossary term that doesn't exist", () => {
    const l = { ...clone(sampleFundamentals), terms: ["Token"] };
    expect(crossValidate({ lessons: entries(l), sources, glossary: [] }).join()).toMatch(/not in content\/glossary/);
  });

  it("rejects two lessons teaching the same mechanism", () => {
    const twin = { ...clone(sampleFundamentals), id: "sample-twin", order: 2 };
    expect(crossValidate({ lessons: entries(sampleFundamentals, twin), sources, glossary: [] }).join()).toMatch(
      /already taught by/,
    );
  });
});

describe("progress events", () => {
  it("can't carry XP", () => {
    const event = {
      type: "check.answered",
      at: 0,
      lessonId: "a",
      checkId: "b",
      confidence: 0.95,
      correct: true,
      xp: 500,
    };
    expect(ProgressEvent.safeParse(event).success).toBe(false);
  });

  it("accepts answers without confidence", () => {
    const event = { type: "check.answered", at: 0, lessonId: "a", checkId: "b", correct: true };
    expect(ProgressEvent.parse(event)).toEqual(event);
  });

  // Calibration was retired on 2026-11-25. Answers saved before then carry one
  // of the five old reports and must still load.
  it.each([0.25, 1 / 3, 0.5, 0.75, 0.95])("still parses saved answers with the retired confidence %s", (confidence) => {
    const answer = { type: "check.answered", at: 0, lessonId: "a", checkId: "b", confidence, correct: true };
    expect(ProgressEvent.safeParse(answer).success).toBe(true);
    expect(ProgressEvent.safeParse({ ...answer, type: "practice.answered", round: 0 }).success).toBe(true);
  });

  it("still rejects a confidence value the old prompts never offered", () => {
    const event = { type: "check.answered", at: 0, lessonId: "a", checkId: "b", confidence: 0.99, correct: true };
    expect(ProgressEvent.safeParse(event).success).toBe(false);
  });
});
