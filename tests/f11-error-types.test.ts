import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";
import "../src/checks";
import { LessonFrontmatter } from "../src/core/contracts/lesson";
import { FUNDAMENTALS_COURSES } from "../src/core/course-atlas";
import { predict, train } from "../src/figures/classifier";
import { SAMPLE_HEADLINES } from "../src/figures/f2-sample-headlines";
import { F11Cutoff, F11Feed, F11Leak, F11Sort } from "../src/figures/F11ErrorTypes";
import {
  DEFAULT_CUTOFF, FEED_SIZES, FIRST_CASES, HELD_BACK, HELD_BACK_CASES, HONEST_REPORT, JOBS, LEAKY_MODEL, MODEL, SORT_ORDER, TRAINING,
  TRAINING_REPORT, alwaysNormal, callsClickbait, cellOf, clickbaitScore, cutoffsMeeting, feed, filedAsClickbait, leakReport, pct, right,
  leakyScore, table, total,
} from "../src/figures/f11-error-types";

const lessonFile = readFileSync(new URL("../content/lessons/fundamentals/f11-error-types.md", import.meta.url), "utf8");
const lesson = LessonFrontmatter.parse(matter(lessonFile).data);
const prose = matter(lessonFile).content;

describe("F11 measures Lesson 2's own model", () => {
  it("uses F2's sample headlines and F2's straight fence, unchanged", () => {
    expect(TRAINING).toHaveLength(SAMPLE_HEADLINES.filter((h) => h.set === "train").length);
    expect(HELD_BACK).toHaveLength(SAMPLE_HEADLINES.filter((h) => h.set === "test").length);
    expect(MODEL.weights).toEqual(train(TRAINING, 1).weights);
  });

  it("at the default cutoff, the score rule is exactly F2's predict", () => {
    for (const p of [...TRAINING, ...HELD_BACK]) {
      expect(callsClickbait({ score: clickbaitScore(MODEL, p) }, DEFAULT_CUTOFF) ? 1 : 0).toBe(predict(MODEL, p.x, p.y));
    }
  });

  it("the hook's 92% is the training score, and the held-back score is 59%", () => {
    expect([right(TRAINING_REPORT), total(TRAINING_REPORT), pct(right(TRAINING_REPORT), total(TRAINING_REPORT))]).toEqual([22, 24, 92]);
    expect(HONEST_REPORT).toEqual({ caught: 16, missed: 12, "false-alarm": 11, passed: 17 });
    expect(pct(right(HONEST_REPORT), total(HONEST_REPORT))).toBe(59);
    expect(lesson.predict).toContain("22 of 24");
    expect(lesson.predict).toContain("92%");
  });

  it("the first four headlines to sort land in four different boxes, then every held-back headline follows once", () => {
    const cells = FIRST_CASES.map((id) => cellOf(HELD_BACK_CASES.find((c) => c.id === id)!, DEFAULT_CUTOFF));
    expect(new Set(cells).size).toBe(4);
    expect(SORT_ORDER).toHaveLength(HELD_BACK_CASES.length);
    expect(new Set(SORT_ORDER.map((c) => c.id)).size).toBe(HELD_BACK_CASES.length);
  });
});

describe("the cutoff trades one mistake for the other", () => {
  it("raising the cutoff never adds false alarms or catches", () => {
    for (let c = 1; c <= 100; c++) {
      const lower = table(HELD_BACK_CASES, c - 1);
      const higher = table(HELD_BACK_CASES, c);
      expect(higher["false-alarm"]).toBeLessThanOrEqual(lower["false-alarm"]);
      expect(higher.caught).toBeLessThanOrEqual(lower.caught);
    }
  });

  it("each job is met on one unbroken range of cutoffs, and the ranges don't overlap", () => {
    const [hide, tag] = JOBS.map((job) => cutoffsMeeting(job));
    for (const range of [hide!, tag!]) {
      expect(range.length).toBeGreaterThan(0);
      expect(range.at(-1)! - range[0]! + 1).toBe(range.length);
    }
    expect(hide![0]).toBe(68);
    expect(hide!.at(-1)).toBe(100);
    expect(tag![0]).toBe(0);
    expect(tag!.at(-1)).toBe(26);
  });
});

describe("rare clickbait", () => {
  it("keeps all 28 normal headlines and the first n clickbait ones", () => {
    for (const n of FEED_SIZES) {
      const cases = feed(n);
      expect(cases.filter((c) => c.label === 0)).toHaveLength(28);
      expect(cases.filter((c) => c.label === 1)).toHaveLength(n);
    }
  });

  it("always saying normal beats the model on accuracy once clickbait is rare, while catching none", () => {
    const at = (n: number) => ({ lazy: alwaysNormal(feed(n)), model: table(feed(n), DEFAULT_CUTOFF) });
    expect(pct(right(at(28).lazy), total(at(28).lazy))).toBe(50);
    const rare = at(3);
    expect(pct(right(rare.lazy), total(rare.lazy))).toBe(90);
    expect(pct(right(rare.model), total(rare.model))).toBe(65);
    expect(rare.lazy.caught).toBe(0);
    expect(right(rare.lazy)).toBeGreaterThan(right(rare.model));
    expect(rare.model.caught).toBe(3);
  });
});

describe("spot the leak", () => {
  it("our file's names give the label away", () => {
    for (const h of SAMPLE_HEADLINES) expect(filedAsClickbait(h.id)).toBe(h.label);
  });

  it("each leak raises the reported score above the fair one", () => {
    const fair = leakReport({ mixTraining: false, readName: false });
    const mixed = leakReport({ mixTraining: true, readName: false });
    const named = leakReport({ mixTraining: false, readName: true });
    const both = leakReport({ mixTraining: true, readName: true });
    expect(fair).toEqual(HONEST_REPORT);
    expect(total(mixed)).toBe(80);
    expect([right(mixed), pct(right(mixed), total(mixed))]).toEqual([55, 69]);
    expect([right(named), total(named)]).toEqual([56, 56]);
    expect([right(both), total(both)]).toEqual([80, 80]);
  });

  it("the learned name input changes a headline's score independently of its text and label", () => {
    const clickbait = HELD_BACK.find((p) => p.label === 1)!;
    const normalName = HELD_BACK.find((p) => p.label === 0)!.id;
    expect(LEAKY_MODEL.weights[3]).toBeGreaterThan(0);
    expect(leakyScore(LEAKY_MODEL, clickbait)).toBeGreaterThanOrEqual(DEFAULT_CUTOFF);
    expect(leakyScore(LEAKY_MODEL, { ...clickbait, id: normalName })).toBeLessThan(DEFAULT_CUTOFF);
  });

  it("the leak check's explanation quotes the live numbers", () => {
    const check = lesson.checks.find((c) => c.id === "f11-check-leak")!;
    expect(check.explanation).toContain("59% to 69%");
  });
});

describe("lesson contract", () => {
  it("is on the metrics course with two transfer checks", () => {
    expect(FUNDAMENTALS_COURSES.find((c) => c.id === "metrics")!.lessonIds).toContain("f11-error-types");
    expect(lesson.checks.map((c) => c.id)).toEqual(["f11-check-cost", "f11-check-leak"]);
    // The cost check transfers the "Tag it" job (a person still sees each flag) to a new scenario.
    expect(JOBS.map((j) => j.title)).toContain("Tag it");
    expect(lesson.checks[0]!.explanation).toContain("Tag it");
    // The leak check is practised by the Spot the leak finding.
    expect(prose).toContain("<!-- step: Spot the leak -->");
  });

  it("says nothing about confidence (calibration is retired)", () => {
    expect(lessonFile.toLowerCase()).not.toMatch(/confiden|how sure/);
  });

  it("renders every station on the server without a prediction", () => {
    const sort = renderToStaticMarkup(createElement(F11Sort, { lessonId: lesson.id }));
    expect(sort).toContain("Make a prediction to start sorting");
    expect(sort).toContain("Headline 1 of 56");
    expect(renderToStaticMarkup(createElement(F11Cutoff))).toContain("All 56 scores as a table");
    expect(renderToStaticMarkup(createElement(F11Feed))).toContain("Always say normal");
    expect(renderToStaticMarkup(createElement(F11Leak))).toContain("59%: held-back headlines, no names");
  });
});
