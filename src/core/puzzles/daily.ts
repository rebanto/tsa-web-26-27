import { difficulty } from "./labels";
import type { Puzzle } from "./schema";

export function dailyCandidates(puzzles: readonly Puzzle[]) {
  return puzzles.filter((puzzle) => difficulty(puzzle.rating) === "Starter" && puzzle.interaction.kind === "choose" && puzzle.interaction.options.length <= 4 && (!puzzle.recording || puzzle.recording.display === "review"));
}

export function dailyPuzzle(date: Date, candidates: readonly Puzzle[]) {
  if (!candidates.length) return undefined;
  const day = Math.floor(date.getTime() / 86_400_000);
  return candidates[((day % candidates.length) + candidates.length) % candidates.length];
}
