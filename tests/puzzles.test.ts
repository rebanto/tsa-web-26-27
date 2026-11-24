import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { PuzzleAttempted } from "../src/core/contracts/events";
import { PUZZLE_TYPES } from "../src/core/contracts/vocab";
import { puzzleCatalog, visiblePuzzles } from "../src/core/puzzles/catalog";
import { dailyCandidates, dailyPuzzle } from "../src/core/puzzles/daily";
import { answerKey } from "../src/components/checks/answer-keys";
import { difficulty } from "../src/core/puzzles/labels";
import { leaderboardProvider, localLeaderboard } from "../src/core/puzzles/leaderboard";
import { buildAttempt, puzzleAttempts, updateRating } from "../src/core/puzzles/rating";
import { PuzzleCatalog, type PuzzleSummary } from "../src/core/puzzles/schema";
import { selectPuzzle } from "../src/core/puzzles/selection";
import { summarizePuzzles } from "../src/core/puzzles/stats";
import { calibration, completedLessons, firstAnswers, totalXp } from "../src/core/selectors";
import { createStore } from "../src/core/store";

const first = puzzleCatalog[0]!;
const second = puzzleCatalog.find((p) => p.type === "debugging")!;
const answer = (correct: boolean, ms = 8000, hintUsed = false) =>
  ({ correct, ms, hintUsed, at: 10000, attemptId: randomUUID(), answer: ["option-1"] });
const a = buildAttempt(first, [], answer(true));
const b = buildAttempt(second, [a], answer(false, 4000));
const replay = buildAttempt(first, [a, b], answer(true, 2000));

describe("puzzle catalog", () => {
  it("provides multiple tasks in every skill and all three difficulty bands", () => {
    const shipped = visiblePuzzles([...new Set(puzzleCatalog.map((p) => p.lesson))].filter((url) => !url.includes("t5-")));
    expect(shipped.length).toBeGreaterThanOrEqual(20);
    for (const type of PUZZLE_TYPES) {
      const items = shipped.filter((p) => p.type === type);
      expect(new Set(items.map((p) => difficulty(p.rating))).size).toBe(3);
      for (const p of items) expect(p.interaction.options.map((o) => o.id)).toEqual(expect.arrayContaining(p.solution));
    }
    expect(visiblePuzzles([])).toEqual([]);
  });
  it("rotates playable starter choices by UTC day across time zones", () => {
    const candidates = dailyCandidates(puzzleCatalog);
    expect(candidates.length).toBeGreaterThan(1);
    for (const puzzle of candidates) {
      expect(difficulty(puzzle.rating)).toBe("Starter");
      expect(puzzle.interaction.kind).toBe("choose");
      expect(puzzle.interaction.options.length).toBeLessThanOrEqual(4);
    }
    const morning = dailyPuzzle(new Date("2026-11-24T00:01Z"), candidates);
    expect(dailyPuzzle(new Date("2026-11-24T18:00-05:00"), candidates)).toBe(morning);
    expect(dailyPuzzle(new Date("2026-11-24T19:00-05:00"), candidates)).not.toBe(morning);
    expect(dailyPuzzle(new Date(0), [])).toBeUndefined();
  });
  it("supports numbered puzzle choices, keyboard checking and advancing without intercepting typing", () => {
    const state = { options: 4, revealed: false };
    expect(answerKey("4", state)).toEqual({ kind: "pick", index: 3 });
    expect(answerKey("Enter", state)).toEqual({ kind: "submit" });
    expect(answerKey("Enter", { ...state, revealed: true })).toEqual({ kind: "next" });
    for (const target of [{ tagName: "TEXTAREA" }, { tagName: "INPUT", type: "date" }, { isContentEditable: true }]) {
      expect(answerKey("2", { ...state, target })).toBeNull();
      expect(answerKey("Enter", { ...state, target })).toBeNull();
    }
    expect(answerKey("Enter", { ...state, revealed: true, target: { tagName: "SUMMARY" } })).toBeNull();
  });
  it("rejects duplicate IDs, nonexistent solutions and unattributed claims", () => {
    expect(PuzzleCatalog.safeParse([first, first]).success).toBe(false);
    expect(PuzzleCatalog.safeParse([{ ...first, solution: ["no-such-option"] }]).success).toBe(false);
    expect(PuzzleCatalog.safeParse([{ ...first, recording: undefined, interaction: { ...first.interaction, layout: "claims" } }]).success).toBe(false);
  });
});

describe("rating and matchmaking", () => {
  it("rewards tougher wins, charges less for tougher losses and halves a hinted win", () => {
    expect(updateRating(1000, 1000, true, false)).toBe(1016);
    expect(updateRating(1000, 1000, false, false)).toBe(984);
    expect(updateRating(1000, 1000, true, true)).toBe(1008);
    expect(updateRating(1000, 1400, true, false)).toBeGreaterThan(1016);
    expect(updateRating(1000, 1400, false, true)).toBeGreaterThan(984);
    expect(updateRating(3000, 1800, true, false)).toBeLessThanOrEqual(3000);
    expect(replay).toMatchObject({ rated: false, ratingBefore: b.ratingAfter, ratingAfter: b.ratingAfter });
  });
  it("prefers unseen opponents near the current rating and rotates skills", () => {
    const near = { ...first, id: "nearby", rating: a.ratingAfter };
    const nearOther: PuzzleSummary = { ...second, rating: a.ratingAfter + 30 };
    const hard = { ...first, id: "hard", rating: 1800 };
    expect(selectPuzzle([near, hard], [a])).toEqual(near);
    expect(selectPuzzle([first, hard], [a])).toEqual(hard);
    expect(selectPuzzle([first, near, nearOther, hard], [a])).toEqual(nearOther);
    expect(selectPuzzle([first, second], [a, b], second.id)).toEqual(first);
    expect(selectPuzzle([], [])).toBeUndefined();
  });
  it("keeps the rating chain when a previously writable store fills up", () => {
    let raw: string | null = null;
    let writable = true;
    const store = createStore({ storage: {
      getItem: () => raw,
      setItem: (_key, value) => { if (!writable) throw new Error("storage full"); raw = value; },
    } });
    store.record(a);
    writable = false;
    store.record(b);
    store.record((all) => buildAttempt(first, puzzleAttempts(all), answer(true)));
    const attempts = puzzleAttempts(store.mineEvents());
    expect(attempts).toHaveLength(3);
    expect(attempts[2]).toMatchObject({ rated: false, ratingBefore: b.ratingAfter });
  });
  it("validates and backs up puzzle attempts independently of lesson activity", () => {
    const store = createStore({});
    store.record(a);
    store.record((history) => buildAttempt(second, puzzleAttempts(history), answer(false)));
    const copy = createStore({});
    copy.importCode(store.exportCode());
    expect(puzzleAttempts(copy.events())).toEqual(puzzleAttempts(store.events()));
    expect(puzzleAttempts(copy.events())[1]?.ratingBefore).toBe(a.ratingAfter);
    expect(totalXp(copy.events())).toBe(0);
    expect(calibration(firstAnswers(copy.events())).every((bucket) => bucket.n === 0)).toBe(true);
    expect(completedLessons(copy.events()).size).toBe(0);
    expect(PuzzleAttempted.safeParse({ ...a, ms: -1 }).success).toBe(false);
  });
});

describe("puzzle records", () => {
  it("counts unique solves, every try, streaks, average time and relative strengths", () => {
    const stats = summarizePuzzles([a, b, replay, replay]);
    expect(stats).toMatchObject({ solved: 1, attempts: 4, accuracy: 0.75, streak: 2, bestStreak: 2, averageMs: 4000,
      strongest: ["prediction"], practiceNext: ["debugging"] });
    expect(stats.byType.find((s) => s.type === "hallucination")?.accuracy).toBe(null);
    expect(summarizePuzzles([])).toMatchObject({ rating: 1000, solved: 0, averageMs: null, accuracy: null, strongest: [] });
    expect(summarizePuzzles([a, { ...a, puzzleType: "debugging" }]).practiceNext).toEqual([]);
  });
  it("orders real unassisted solves and keeps only the fastest per puzzle in personal bests", async () => {
    const hinted = buildAttempt(second, [a], answer(true, 50, true));
    const actual = localLeaderboard([a, b, hinted, replay]);
    expect(actual.fastest).toEqual([replay, a]);
    expect(actual.personalBests).toEqual([replay]);
    expect(await leaderboardProvider.getFriends("overall")).toEqual({ status: "coming-soon" });
    expect(await leaderboardProvider.getGlobal({ puzzleId: first.id })).toEqual({ status: "coming-soon" });
  });
});
