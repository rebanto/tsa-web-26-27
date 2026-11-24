import { difficulty } from "./labels";
import type { Puzzle } from "./schema";

export function dailyCandidates(puzzles: readonly Puzzle[]) {
  // The hero has no transcript drawer. Only offer prompts that stand on their own.
  return puzzles.filter(({ rating, interaction, recording }) =>
    difficulty(rating) === "Starter"
    && interaction.kind === "choose"
    && interaction.options.length <= 4
    && (!recording || recording.display === "review"));
}

export function dailyPuzzle(date: Date, candidates: readonly Puzzle[]) {
  if (!candidates.length) return undefined;
  const day = Math.floor(date.getTime() / 86_400_000);
  return candidates[((day % candidates.length) + candidates.length) % candidates.length];
}
