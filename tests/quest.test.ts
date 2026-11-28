import { describe, expect, it } from "vitest";
import { chapters, nextQuestChapter, type QuestChoices } from "../src/core/quest";
import type { ProgressEvent } from "../src/core/contracts/events";

const completions: ProgressEvent[] = chapters.map(({ lessonId }, index) => ({
  type: "lesson.completed", at: index, lessonId,
  section: lessonId.startsWith("e") ? "ethics" : "fundamentals",
}));
const choices: QuestChoices = { labels: 1, train: 0, test: 1, pilot: 0 };

describe("Quest progression", () => {
  it("requires the current decision and its lesson completion, even with later lessons done", () => {
    expect(nextQuestChapter([], choices)).toBe(0);
    expect(nextQuestChapter(completions.slice(1), choices)).toBe(0);
    expect(nextQuestChapter(completions, { train: 0, test: 1, pilot: 0 })).toBe(0);
    expect(nextQuestChapter(completions, { labels: 1 })).toBe(1);
  });

  it("unlocks the finale after all four choices and real completion events", () => {
    expect(nextQuestChapter(completions.slice(0, -1), choices)).toBe(3);
    expect(nextQuestChapter(completions, choices)).toBe(chapters.length);
  });

  it("keeps four chapters with unique ids, lessons and a short map label", () => {
    expect(chapters).toHaveLength(4);
    expect(new Set(chapters.map(({ id }) => id)).size).toBe(4);
    expect(new Set(chapters.map(({ lessonId }) => lessonId)).size).toBe(4);
    for (const chapter of chapters) expect(chapter.short.split(" ")).toHaveLength(1);
  });
});
