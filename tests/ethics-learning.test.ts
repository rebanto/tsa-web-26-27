import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LENSES } from "../src/core/contracts/vocab";
import type { ProgressEvent } from "../src/core/contracts/events";
import {
  ETHICS_LEARNING_OUTCOMES,
  ETHICS_REVIEW_QUESTIONS,
} from "../src/core/ethics-learning";
import { completion } from "../src/core/selectors";
import { sectionLearningState } from "../src/core/section-learning";

const IDS = ["e1-false-accusations", "e2-fakes-consent", "e3-air-canada", "e4-class-ai-policy"];
const lessons = IDS.map((id, index) => ({
  id, title: `Lesson ${index + 1}`, url: `/ethics/${id}/`, order: index + 1, status: "shipped" as "shipped" | "draft",
}));
const completed = (lessonId: string): ProgressEvent => ({ type: "lesson.completed", at: 1, lessonId, section: "ethics" });
const answered: ProgressEvent = { type: "check.answered", at: 1, lessonId: IDS[1]!, checkId: "a-check", correct: false };
const ruling: ProgressEvent = { type: "ethics.ruling", at: 2, lessonId: IDS[2]!, checkId: "a-ruling", lenses: ["verification"], initialCall: "Ask", finalCall: "Review" };

describe("Ethics learning path", () => {
  it("sorts published lessons without changing its inputs", () => {
    const input = Object.freeze([lessons[2]!, lessons[0]!, lessons[3]!, lessons[1]!]);
    const events = Object.freeze([completed(IDS[0]!)]);
    const state = sectionLearningState("ethics", input, events);
    expect(state.published.map((lesson) => lesson.id)).toEqual(IDS);
    expect(state.next?.id).toBe(IDS[1]);
    expect(input.map((lesson) => lesson.id)).toEqual([IDS[2], IDS[0], IDS[3], IDS[1]]);
    expect(events).toHaveLength(1);
  });

  it("does not inflate totals for duplicate lesson references or completion events", () => {
    const state = sectionLearningState("ethics", [...lessons, lessons[0]!], [completed(IDS[0]!), completed(IDS[0]!)]);
    expect(state.total).toBe(4);
    expect(state.done).toBe(1);
    expect(state.completedIds).toEqual(new Set([IDS[0]]));
    expect(state.allComplete).toBe(false);
  });

  it("tracks draft tile status without counting drafts toward completion or next up", () => {
    const input = [{ ...lessons[0]!, status: "draft" as const }, ...lessons.slice(1)];
    const state = sectionLearningState("ethics", input, [completed(IDS[0]!)]);
    expect(state.total).toBe(3);
    const preview = sectionLearningState("ethics", input, [completed(IDS[0]!)], true);
    const header = completion([completed(IDS[0]!)], input.map(({ id }) => ({ id, section: "ethics" })));
    expect(header.ethics).toEqual({ done: 1, total: 4 });
    expect(preview).toMatchObject(header.ethics);
    expect(state.done).toBe(0);
    expect(state.next?.id).toBe(IDS[1]);
    expect(state.completedIds.has(IDS[0]!)).toBe(true);
  });

  it("ignores unknown lessons, other sections and badge events", () => {
    const events: ProgressEvent[] = [
      completed("unknown-lesson"),
      { type: "lesson.completed", at: 2, lessonId: IDS[0]!, section: "fundamentals" },
      { type: "check.answered", at: 3, lessonId: "f1-rules-learned-eras", checkId: "a-check", correct: true },
      { type: "ethics.ruling", at: 4, lessonId: "unknown-lesson", checkId: "a-ruling", lenses: ["consent"], initialCall: "Ask", finalCall: "Ask" },
      { type: "badge.earned", at: 5, badgeId: "open-mind" },
    ];
    const state = sectionLearningState("ethics", lessons, events);
    expect(state.done).toBe(0);
    expect(state.completedIds.size).toBe(0);
    expect(state.startedIds.size).toBe(0);
  });

  it("marks answers and judgments started without claiming completion", () => {
    const state = sectionLearningState("ethics", lessons, [answered, answered, ruling, ruling]);
    expect(state.startedIds).toEqual(new Set([IDS[1], IDS[2]]));
    expect(state.done).toBe(0);
    expect(state.completedIds.size).toBe(0);
    expect(state.next?.id).toBe(IDS[1]);
  });

  it("continues a started lesson before suggesting an earlier unstarted lesson", () => {
    const state = sectionLearningState("ethics", lessons, [completed(IDS[0]!), ruling, completed(IDS[3]!)]);
    expect(state.next?.id).toBe(IDS[2]);
    expect(state.done).toBe(2);
    expect(state.startedIds).toEqual(new Set([IDS[0], IDS[2], IDS[3]]));
  });

  it("applies the same resume and completion rules to Tools", () => {
    const tools = lessons.slice(0, 3).map((lesson, index) => ({ ...lesson, id: `tools-${index}` }));
    const events: ProgressEvent[] = [
      { type: "lesson.completed", at: 1, lessonId: "tools-0", section: "tools" },
      { ...answered, lessonId: "tools-2" },
    ];
    const state = sectionLearningState("tools", tools, events);
    expect(state.done).toBe(1);
    expect(state.next?.id).toBe("tools-2");
  });

  it("returns to E3 when it is the only started lesson", () => {
    expect(sectionLearningState("ethics", lessons, [ruling]).next?.id).toBe(IDS[2]);
    expect(sectionLearningState("ethics", lessons, [ruling, completed(IDS[2]!)]).next?.id).toBe(IDS[0]);
  });

  it("has no next lesson only once every published lesson is complete", () => {
    const state = sectionLearningState("ethics", lessons, IDS.map(completed));
    expect(state.done).toBe(4);
    expect(state.total).toBe(4);
    expect(state.allComplete).toBe(true);
    expect(state.next).toBeUndefined();
  });

  it("keeps empty and draft-only paths incomplete", () => {
    for (const input of [[], lessons.map((lesson) => ({ ...lesson, status: "draft" as const }))]) {
      const state = sectionLearningState("ethics", input, IDS.map(completed));
      expect(state.total).toBe(0);
      expect(state.done).toBe(0);
      expect(state.allComplete).toBe(false);
      expect(state.next).toBeUndefined();
    }
  });
});

describe("Ethics learning copy and real lesson mappings", () => {
  const directory = new URL("../content/lessons/ethics/", import.meta.url);
  const realIds = readdirSync(directory).filter((name) => name.endsWith(".md")).map((name) =>
    readFileSync(new URL(name, directory), "utf8").match(/^id:\s*(\S+)/m)?.[1]);

  it("provides one distinct question and outcome for every real Ethics lesson", () => {
    expect(Object.keys(ETHICS_LEARNING_OUTCOMES).sort()).toEqual([...realIds].sort());
    expect(new Set(realIds).size).toBe(realIds.length);
    const copy = Object.values(ETHICS_LEARNING_OUTCOMES);
    expect(new Set(copy.map((item) => item.question)).size).toBe(realIds.length);
    for (const item of copy) {
      expect(item.question.endsWith("?")).toBe(true);
      expect(item.outcome.trim().length).toBeGreaterThan(0);
    }
  });

  it("uses each existing lens once and links only to real lessons", () => {
    expect(ETHICS_REVIEW_QUESTIONS.map((item) => item.id)).toEqual(LENSES);
    const linked = new Set<string>();
    for (const item of ETHICS_REVIEW_QUESTIONS) {
      expect(item.question.endsWith("?")).toBe(true);
      expect(item.detail.trim().length).toBeGreaterThan(0);
      expect(item.lessonIds.length).toBeGreaterThan(0);
      expect(new Set(item.lessonIds).size).toBe(item.lessonIds.length);
      for (const lessonId of item.lessonIds) {
        expect(realIds).toContain(lessonId);
        linked.add(lessonId);
      }
    }
    expect([...linked].sort()).toEqual([...realIds].sort());
    expect(ETHICS_REVIEW_QUESTIONS.find((item) => item.id === "substitution")?.lessonIds).toEqual(["e4-class-ai-policy"]);
  });
});
