import type { ProgressEvent, PuzzleAttemptedEvent } from "../contracts/events";
import type { PuzzleSummary } from "./schema";

export const START_RATING = 1000;

export function puzzleAttempts(events: readonly ProgressEvent[]): PuzzleAttemptedEvent[] {
  return events.filter((event): event is PuzzleAttemptedEvent => event.type === "puzzle.attempted");
}

export function puzzleRating(attempts: readonly PuzzleAttemptedEvent[]): number {
  return attempts.at(-1)?.ratingAfter ?? START_RATING;
}

/**
 * Fixed-opponent Elo: E = 1 / (1 + 10 ^ ((difficulty - rating) / 400)).
 * K is 32. A win earns 32 * (1 - E), halved with a hint. A loss costs 32 * E.
 * Round the change to whole points and bound the rating to 100–3000.
 * Only the first submitted answer to each puzzle is rated.
 */
export function updateRating(rating: number, difficulty: number, correct: boolean, hintUsed: boolean): number {
  const expected = 1 / (1 + 10 ** ((difficulty - rating) / 400));
  const change = correct ? (1 - expected) * (hintUsed ? 16 : 32) : -32 * expected;
  return Math.min(3000, Math.max(100, rating + Math.round(change)));
}

export function buildAttempt(
  puzzle: PuzzleSummary,
  attempts: readonly PuzzleAttemptedEvent[],
  result: Pick<PuzzleAttemptedEvent, "attemptId" | "at" | "answer" | "correct" | "hintUsed" | "ms">,
): PuzzleAttemptedEvent {
  const ratingBefore = puzzleRating(attempts);
  const rated = !attempts.some((attempt) => attempt.puzzleId === puzzle.id);
  return {
    ...result,
    type: "puzzle.attempted",
    puzzleId: puzzle.id,
    puzzleType: puzzle.type,
    rated,
    ratingBefore,
    ratingAfter: rated ? updateRating(ratingBefore, puzzle.rating, result.correct, result.hintUsed) : ratingBefore,
  };
}
