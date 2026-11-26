import { describe, expect, it } from "vitest";
import type { ProgressEvent } from "../src/core/contracts/events";
import { learningRoute, puzzlesByLesson, routeSections, solvedPuzzles, weave, type RoutePuzzle } from "../src/core/learning-route";
import { planPath } from "../src/core/onboarding";

const lesson = (n: number) => ({ id: `f${n}-lesson`, title: `Lesson ${n}`, url: `/fundamentals/f${n}-lesson/` });
const lessons = [1, 2, 3, 4].map(lesson);
const puzzle = (id: string, n: number, rating = 1000): RoutePuzzle => ({ id, lesson: lesson(n).url, rating });
// Lesson 1 and 3 have no puzzles; lesson 2 has two, lesson 4 has one.
const puzzles = [puzzle("p2-hard", 2, 1300), puzzle("p2-easy", 2, 900), puzzle("p4", 4)];

const completed = (n: number): ProgressEvent => ({ type: "lesson.completed", at: n, lessonId: lesson(n).id, section: "fundamentals" });
const attempt = (puzzleId: string, correct: boolean, at = 10): ProgressEvent => ({
  type: "puzzle.attempted", at, attemptId: "00000000-0000-4000-8000-000000000000", puzzleId, puzzleType: "token-lab",
  answer: ["option-1"], correct, ms: 1000, hintUsed: false, rated: true, ratingBefore: 1000, ratingAfter: 1000,
});
const summary = (events: ProgressEvent[], nextId?: string | null) =>
  learningRoute(lessons, puzzles, events, nextId).stops.map((stop) => `${stop.kind === "lesson" ? "L" : "P"}${stop.number}:${stop.state}`);

describe("learning route", () => {
  it("puts a practice stop after each lesson that has puzzles, and none after lessons without", () => {
    const route = learningRoute(lessons, puzzles, []);
    expect(route.stops.map((stop) => stop.key)).toEqual([
      "stop-f1-lesson", "stop-f2-lesson", "practice-f2-lesson", "stop-f3-lesson", "stop-f4-lesson", "practice-f4-lesson",
    ]);
    expect(route.stops.map((stop) => stop.index)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(route.lessons).toEqual({ done: 0, total: 4 });
    expect(route.practice).toEqual({ done: 0, total: 2, solved: 0, puzzles: 3 });
  });

  it("starts at the first lesson with every line ahead", () => {
    const route = learningRoute(lessons, puzzles, []);
    expect(summary([])).toEqual(["L1:next", "L2:ahead", "P2:ahead", "L3:ahead", "L4:ahead", "P4:ahead"]);
    expect(route.current?.key).toBe("stop-f1-lesson");
    expect(route.stops.some((stop) => stop.traveled)).toBe(false);
  });

  it("sends practice to the easiest unsolved puzzle and counts n of m", () => {
    const fresh = learningRoute(lessons, puzzles, []).stops[2]!;
    expect(fresh.kind === "practice" && [fresh.puzzles, fresh.href]).toEqual([["p2-easy", "p2-hard"], "/puzzles/p2-easy/"]);
    const half = learningRoute(lessons, puzzles, [attempt("p2-easy", true)]).stops[2]!;
    expect(half.kind === "practice" && [half.solved, half.total, half.href, half.state]).toEqual([1, 2, "/puzzles/p2-hard/", "ahead"]);
    const all = learningRoute(lessons, puzzles, [attempt("p2-easy", true), attempt("p2-hard", false), attempt("p2-hard", true)]).stops[2]!;
    // Solved once is solved; a finished practice stop links back to its first puzzle.
    expect(all.kind === "practice" && [all.solved, all.state, all.href]).toEqual([2, "done", "/puzzles/p2-easy/"]);
  });

  it("counts a puzzle as solved after any right answer, never after only wrong ones", () => {
    expect([...solvedPuzzles([attempt("a", false), attempt("b", true), attempt("b", false)])]).toEqual(["b"]);
  });

  it("keeps the next lesson as the next stop and leaves the just-finished lesson's practice open", () => {
    expect(summary([completed(1), completed(2)])).toEqual(["L1:done", "L2:done", "P2:ahead", "L3:next", "L4:ahead", "P4:ahead"]);
    const route = learningRoute(lessons, puzzles, [completed(1), completed(2)]);
    expect(route.stops.map((stop) => stop.traveled)).toEqual([true, true, true, false, false, false]);
    const practice = route.stops[2]!;
    expect(practice.kind === "practice" && practice.open).toBe(true);
    const unopened = route.stops[5]!;
    expect(unopened.kind === "practice" && unopened.open).toBe(false);
  });

  it("moves on once the learner finishes the next lesson, leaving the skipped practice unfinished", () => {
    expect(summary([completed(1), completed(2), completed(3), attempt("p2-easy", true)]))
      .toEqual(["L1:done", "L2:done", "P2:ahead", "L3:done", "L4:next", "P4:ahead"]);
  });

  it("follows the site's next lesson from the learner's plan", () => {
    // A plan that starts later: lesson 3 is next even though 1 and 2 are open.
    expect(summary([], "f3-lesson")).toEqual(["L1:ahead", "L2:ahead", "P2:ahead", "L3:next", "L4:ahead", "P4:ahead"]);
    // The next lesson is in another section: nothing on this route is marked.
    expect(summary([completed(1)], "t1-elsewhere")).toEqual(["L1:done", "L2:ahead", "P2:ahead", "L3:ahead", "L4:ahead", "P4:ahead"]);
  });

  it("points at leftover practice once every lesson is done, and marks nothing when all is done", () => {
    const lessonsDone = [completed(1), completed(2), completed(3), completed(4)];
    expect(summary(lessonsDone, null)).toEqual(["L1:done", "L2:done", "P2:next", "L3:done", "L4:done", "P4:ahead"]);
    // The next lesson is elsewhere on the course: that page's next stop wins, so nothing here is marked.
    expect(summary(lessonsDone, "t1-elsewhere")).toEqual(["L1:done", "L2:done", "P2:ahead", "L3:done", "L4:done", "P4:ahead"]);
    expect(summary(lessonsDone)).toEqual(["L1:done", "L2:done", "P2:next", "L3:done", "L4:done", "P4:ahead"]);
    const everything = [...lessonsDone, attempt("p2-easy", true), attempt("p2-hard", true), attempt("p4", true)];
    const route = learningRoute(lessons, puzzles, everything, null);
    expect(route.current).toBeUndefined();
    expect(route.stops.every((stop) => stop.state === "done")).toBe(true);
    expect(route.stops.map((stop) => stop.traveled)).toEqual([true, true, true, true, true, false]);
    expect(route.practice).toEqual({ done: 2, total: 2, solved: 3, puzzles: 3 });
  });

  it("handles any number of lessons and puzzles, including none", () => {
    expect(learningRoute([], puzzles, []).stops).toEqual([]);
    const many = Array.from({ length: 40 }, (_, i) => lesson(i + 1));
    const manyPuzzles = many.flatMap((item, i) => i % 3 === 0 ? [{ id: `p-${i}`, lesson: item.url, rating: 1000 }] : []);
    const route = learningRoute(many, manyPuzzles, []);
    expect(route.stops).toHaveLength(40 + 14);
    expect(new Set(route.stops.map((stop) => stop.key)).size).toBe(route.stops.length);
    expect(route.stops.filter((stop) => stop.state === "next")).toHaveLength(1);
    // Puzzles for lessons that are not on the route are ignored.
    expect(learningRoute([lesson(1)], puzzles, []).stops).toHaveLength(1);
  });

  it("says Continue for a lesson with an answered check", () => {
    const check: ProgressEvent = { type: "check.answered", at: 1, lessonId: lesson(1).id, checkId: "c", correct: false };
    const [first, second] = learningRoute(lessons, puzzles, [check]).stops;
    expect(first?.kind === "lesson" && first.started).toBe(true);
    expect(second?.kind === "lesson" && second.started).toBe(false);
  });

  it("splits into parts that keep one next stop and restart their numbering", () => {
    const route = learningRoute(lessons, puzzles, [completed(1), completed(2), completed(3)]);
    const parts = routeSections(route, (item) => Number(item.id.slice(1, 2)) <= 2 ? "first" : "second");
    expect(parts.map(({ part, stops }) => [part, stops.map((stop) => `${stop.kind[0]}${stop.number}@${stop.index}:${stop.state}`)])).toEqual([
      ["first", ["l1@0:done", "l2@1:done", "p2@2:ahead"]],
      ["second", ["l1@0:done", "l2@1:next", "p2@2:ahead"]],
    ]);
    expect(parts.map(({ current }) => current?.key)).toEqual([undefined, "stop-f4-lesson"]);
    expect(parts.map(({ lessons: counts }) => counts)).toEqual([{ done: 2, total: 2 }, { done: 1, total: 2 }]);
    expect(parts[0]!.practice).toEqual({ done: 0, total: 1, solved: 0, puzzles: 2 });
  });

  it("groups puzzles by lesson, easiest first", () => {
    expect(puzzlesByLesson(puzzles).get(lesson(2).url)?.map((item) => item.id)).toEqual(["p2-easy", "p2-hard"]);
  });
});

describe("route layout helpers", () => {
  it("weaves gently between the edges of the lane", () => {
    expect(Array.from({ length: 7 }, (_, i) => weave(i))).toEqual([0, 0.25, 0.75, 1, 0.75, 0.25, 0]);
  });

  it("keeps final practice in its own section when the next lesson is across the section boundary", () => {
    const tools = { ...lesson(5), section: "tools" as const };
    const path = [...lessons.map((item) => ({ ...item, section: "fundamentals" as const })), tools];
    const events = lessons.map((_, index) => completed(index + 1));
    const route = learningRoute(planPath(path, "beginning"), puzzles, events);
    const [fundamentals, toolsSection] = routeSections(route, (item) => item.section);
    // The next stop is the Tools lesson; Fundamentals' last practice stays open, not "next".
    expect(fundamentals?.current).toBeUndefined();
    expect(toolsSection?.current?.key).toBe(`stop-${tools.id}`);
    const last = fundamentals?.stops.at(-1);
    expect(last?.kind === "practice" && last.open).toBe(true);

    const toolsFirst = learningRoute(planPath(path, "tools"), puzzles, events);
    expect(toolsFirst.current?.key).toBe(`stop-${tools.id}`);
    expect(toolsFirst.stops.some((stop) => stop.traveled)).toBe(false);
  });
});
