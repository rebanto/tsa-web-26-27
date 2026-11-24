import type { PuzzleAttemptedEvent } from "../contracts/events";
import { puzzleRating } from "./rating";
import type { PuzzleSummary } from "./schema";

/** Unseen puzzles first. Within 100 points of the closest, favor variety. */
export function selectPuzzle(
  catalog: readonly PuzzleSummary[],
  attempts: readonly PuzzleAttemptedEvent[],
  exclude?: string,
): PuzzleSummary | undefined {
  const lastByPuzzle = new Map(attempts.map((attempt, index) => [attempt.puzzleId, index] as const));
  const lastByType = new Map(attempts.map((attempt, index) => [attempt.puzzleType, index] as const));
  const rating = puzzleRating(attempts);
  const available = catalog.filter(({ id }) => id !== exclude);
  const fresh = available.filter(({ id }) => !lastByPuzzle.has(id));
  const pool = fresh.length ? fresh : available;
  if (!pool.length) return undefined;
  const distance = (item: PuzzleSummary) => Math.abs(item.rating - rating);
  const closest = Math.min(...pool.map(distance));
  return pool.filter((item) => distance(item) <= closest + 100).sort((a, b) =>
    (lastByType.get(a.type) ?? -1) - (lastByType.get(b.type) ?? -1) ||
    (lastByPuzzle.get(a.id) ?? -1) - (lastByPuzzle.get(b.id) ?? -1) ||
    distance(a) - distance(b),
  )[0];
}
