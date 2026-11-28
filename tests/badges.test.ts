import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "../scripts/lib/load-content";
import { BADGE_CHECK_IDS, BADGES, badges } from "../src/core/badges";
import type { ProgressEvent } from "../src/core/contracts/events";
import type { Lens } from "../src/core/contracts/vocab";
import { sampleStudentEvents } from "../src/fixtures/sample-progress";

const answer = (checkId: string, at: number, correct: boolean, confidence?: 0.25 | 0.95): ProgressEvent => ({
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
  lessonId: "e4-class-ai-policy",
  checkId,
  lenses,
  initialCall,
  finalCall,
});
const earned = (events: ProgressEvent[], lessonIds: string[] = ["x"]) =>
  badges(events, { lessonIds }).filter((b) => b.earned).map((b) => b.id);

describe("skill badges", () => {
  it("has 8–14 badges, each with a plain-words rule", () => {
    expect(BADGES.length).toBeGreaterThanOrEqual(8);
    expect(BADGES.length).toBeLessThanOrEqual(14);
    for (const b of BADGES) expect(b.criteria.length).toBeGreaterThan(20);
  });

  it("only depends on checks that exist in a shipped lesson", () => {
    const { bundle } = loadContent(resolve(__dirname, ".."));
    const shippedChecks = new Set(
      bundle.lessons.filter((l) => l.data.status === "shipped").flatMap((l) => l.data.checks.map((c) => c.id)),
    );
    for (const id of BADGE_CHECK_IDS) expect(shippedChecks, id).toContain(id);
  });

  it("starts with none earned", () => {
    expect(earned([])).toEqual([]);
  });

  it("counts only the first answer, so a retry can't earn a lesson badge", () => {
    expect(earned([answer("f1-check-era", 1, true), answer("f1-check-sort", 2, false), answer("f1-check-sort", 3, true)])).toEqual([]);
    expect(earned([answer("f1-check-era", 1, true), answer("f1-check-sort", 2, true)])).toEqual(["time-traveler"]);
  });

  it("has no confidence badge, and older answers saved with a confidence earn nothing extra", () => {
    // Calibrated Thinker was retired with calibration on 2026-11-25.
    expect(BADGES.map((b) => b.id)).not.toContain("calibrated-thinker");
    const humble = [1, 2, 3, 4, 5, 6].map((i) => answer(`c${i}`, i, i === 1, 0.25));
    expect(earned(humble)).toEqual([]);
    expect(earned([answer("f1-check-era", 1, true, 0.95), answer("f1-check-sort", 2, true)])).toEqual(["time-traveler"]);
  });

  it("Open Mind needs a call that changed after new evidence", () => {
    expect(earned([ruling("e1-ruling-flag", 1, ["consent"], "Allow", "Allow")])).toEqual([]);
    expect(earned([ruling("e1-ruling-flag", 1, ["consent"], "Allow", "Restrict")])).toEqual(["open-mind"]);
  });

  it("Policy Architect needs both policy rulings and three lenses", () => {
    const two = [ruling("e4-ruling-writing", 1, ["consent"], "A", "A"), ruling("e4-ruling-evidence", 2, ["disclosure"], "B", "B")];
    expect(earned(two)).toEqual([]);
    expect(badges(two, { lessonIds: [] }).find((badge) => badge.id === "policy-architect")).toMatchObject({ progress: 4, target: 5 });
    const three = [ruling("e4-ruling-writing", 1, ["consent", "verification"], "A", "A"), ruling("e4-ruling-evidence", 2, ["disclosure"], "B", "B")];
    expect(earned(three)).toEqual(["policy-architect"]);
  });

  it("Course Complete needs every published lesson", () => {
    const done = (lessonId: string): ProgressEvent => ({ type: "lesson.completed", at: 1, lessonId, section: "fundamentals" });
    expect(earned([done("a")], ["a", "b"])).toEqual([]);
    expect(earned([done("a"), done("b")], ["a", "b"])).toEqual(["course-complete"]);
  });

  it("the labeled sample profile earns some badges but not all", () => {
    const n = earned(sampleStudentEvents, ["f1-rules-learned-eras", "e4-class-ai-policy"]).length;
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(BADGES.length);
  });
});

describe("specialized badges", () => {
  const done = (lessonId: string, at: number): ProgressEvent => ({ type: "lesson.completed", at, lessonId, section: lessonId.startsWith("f") ? "fundamentals" : lessonId.startsWith("t") ? "tools" : "ethics" });
  it("Hot Streak needs five right first answers in a row", () => {
    const four = [1, 2, 3, 4].map((i) => answer(`c${i}`, i, true));
    expect(earned(four)).not.toContain("hot-streak");
    expect(earned([...four, answer("c5", 5, true)])).toContain("hot-streak");
    expect(earned([...four, answer("c5", 5, false), answer("c6", 6, true)])).not.toContain("hot-streak");
  });
  it("part badges need every lesson in that part, and only that part", () => {
    const ids = ["f1-a", "f2-b", "t1-c", "e1-d"];
    const got = earned([done("f1-a", 1), done("f2-b", 2), done("t1-c", 3)], ids);
    expect(got).toContain("fundamentals-complete");
    expect(got).toContain("tools-complete");
    expect(got).not.toContain("ethics-complete");
    expect(got).not.toContain("course-complete");
  });
});
