import { describe, expect, it } from "vitest";
import type { ProgressEvent } from "../src/core/contracts/events";
import type { Lens } from "../src/core/contracts/vocab";
import { ETHICS_STEP_XP, FACTUAL_CORRECT_XP } from "../src/core/scoring";
import { doneCount, ethicsProfile, factualRevealSummary, totalXp, xpBreakdown } from "../src/core/selectors";

const answer = (checkId: string, at: number, correct: boolean, confidence?: 0.5 | 0.75 | 0.95): ProgressEvent => ({
  type: "check.answered",
  at,
  lessonId: "lesson-a",
  checkId,
  correct,
  ...(confidence ? { confidence } : {}),
});

const ruling = (checkId: string, at: number, lenses: Lens[], initialCall: string, finalCall: string): ProgressEvent => ({
  type: "ethics.ruling",
  at,
  lessonId: "case-a",
  checkId,
  lenses,
  initialCall,
  finalCall,
});

describe("XP breakdown", () => {
  it("shows the formula's terms and matches totalXp", () => {
    const events = [
      answer("a", 1, true, 0.95),
      answer("a", 2, false), // retry: ignored
      answer("b", 3, false),
      answer("c", 4, true),
      ruling("r1", 5, ["consent"], "Allow", "Allow"),
      ruling("r1", 6, ["consent"], "Allow", "Restrict"), // repeat ruling: ignored
    ];
    const xp = xpBreakdown(events);
    expect(xp).toEqual({
      factualAnswered: 3,
      factualRight: 2,
      rulings: 1,
      factualXp: 2 * FACTUAL_CORRECT_XP,
      ethicsXp: ETHICS_STEP_XP,
      total: 2 * FACTUAL_CORRECT_XP + ETHICS_STEP_XP,
    });
    expect(totalXp(events)).toBe(xp.total);
  });

  it("is all zeros with no events", () => {
    expect(xpBreakdown([]).total).toBe(0);
  });
});

describe("factual answer reveal", () => {
  it("adds a calibration update only when the first answer reported confidence", () => {
    const events = [answer("a", 1, true, 0.75), answer("b", 2, false, 0.75), answer("c", 3, true)];
    expect(factualRevealSummary(events, "b", 2)).toEqual({
      first: true,
      xp: 0,
      calibration: { confidence: 0.75, n: 2, correct: 1 },
    });
    const ordinary = factualRevealSummary(events, "c", 3);
    expect(ordinary).toEqual({ first: true, xp: FACTUAL_CORRECT_XP, streak: 1 });
    expect(ordinary.calibration).toBeUndefined();
  });

  it("shows the streak at the answer, ignoring retries and later activity", () => {
    const events = [answer("a", 4, true), answer("a", 5, false), answer("b", 2, true), answer("c", 2, false)];
    expect(factualRevealSummary(events, "b", 2).streak).toBe(2);
    expect(factualRevealSummary(events, "a", 5).streak).toBeUndefined();
  });

  it("gives a retry no XP and no calibration point", () => {
    const events = [answer("a", 1, false, 0.95), answer("a", 2, true, 0.95)];
    expect(factualRevealSummary(events, "a", 2)).toEqual({ first: false, xp: 0 });
  });
});

describe("Ethics Profile v1", () => {
  it("counts lenses and shifted calls over first rulings only, most weighed first", () => {
    const events = [
      ruling("r1", 1, ["verification", "consent"], "A", "B"),
      ruling("r2", 2, ["verification", "verification"], "A", "A"),
      ruling("r1", 3, ["disclosure"], "A", "A"),
    ];
    expect(ethicsProfile(events)).toEqual({
      rulings: 2,
      lenses: [
        { lens: "verification", count: 2 },
        { lens: "consent", count: 1 },
      ],
      shifted: 1,
    });
  });

  it("never reads factual answers", () => {
    expect(ethicsProfile([answer("a", 1, true)])).toEqual({ rulings: 0, lenses: [], shifted: 0 });
  });
});

describe("done of shipped", () => {
  it("counts completed lessons among the given ids only", () => {
    const events: ProgressEvent[] = [
      { type: "lesson.completed", at: 1, lessonId: "f1", section: "fundamentals" },
      { type: "lesson.completed", at: 2, lessonId: "f1", section: "fundamentals" },
      { type: "lesson.completed", at: 3, lessonId: "draft-x", section: "fundamentals" },
    ];
    expect(doneCount(events, ["f1", "f3"])).toBe(1);
    expect(doneCount(events, [])).toBe(0);
  });
});
