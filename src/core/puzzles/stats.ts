import type { PuzzleAttemptedEvent } from "../contracts/events";
import { PUZZLE_TYPES } from "../contracts/vocab";
import { puzzleRating } from "./rating";

export function averageTime(attempts: readonly PuzzleAttemptedEvent[]): number | null {
  if (!attempts.length) return null;
  return Math.round(attempts.reduce((sum, { ms }) => sum + ms, 0) / attempts.length);
}

export function summarizePuzzles(attempts: readonly PuzzleAttemptedEvent[]) {
  const solved = new Set<string>();
  let correct = 0;
  let streak = 0;
  let bestStreak = 0;
  for (const attempt of attempts) {
    if (attempt.correct) {
      solved.add(attempt.puzzleId);
      correct++;
      streak++;
      bestStreak = Math.max(bestStreak, streak);
    } else {
      streak = 0;
    }
  }

  const byType = PUZZLE_TYPES.map((type) => {
    const items = attempts.filter(({ puzzleType }) => puzzleType === type);
    const right = items.filter((attempt) => attempt.correct).length;
    return { type, correct: right, attempts: items.length, accuracy: items.length ? right / items.length : null };
  });

  const observed = byType.flatMap(({ accuracy }) => accuracy === null ? [] : [accuracy]);
  const high = Math.max(...observed);
  const low = Math.min(...observed);
  return {
    strongest: byType.filter((s) => high > low && s.accuracy === high).map((s) => s.type),
    practiceNext: byType.filter((s) => high > low && s.accuracy === low).map((s) => s.type),
    rating: puzzleRating(attempts),
    solved: solved.size,
    attempts: attempts.length,
    accuracy: attempts.length ? correct / attempts.length : null,
    averageMs: averageTime(attempts),
    streak,
    bestStreak,
    byType,
  };
}

export type PuzzleStatistics = ReturnType<typeof summarizePuzzles>;
