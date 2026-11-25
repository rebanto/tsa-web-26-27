import { difficulty } from "./labels";
import type { Puzzle } from "./schema";

/** Longest daily puzzle, in seconds. The home card is a quick starter. */
export const DAILY_PAR = 60;

/** Longest answer on the home card. Longer ones push the sections off the first screen. */
export const DAILY_OPTION_CHARS = 80;

export function dailyCandidates(puzzles: readonly Puzzle[]) {
  // The home card shows the prompt, context and buttons, with no transcript
  // drawer or evidence cards. Only offer one-decision puzzles that stand alone.
  return puzzles.filter(({ rating, par, context, interaction, recording, evidence }) =>
    difficulty(rating) === "Starter"
    && par <= DAILY_PAR
    && interaction.kind === "choose"
    && interaction.options.length <= 4
    && interaction.options.every(({ text }) => text.length <= DAILY_OPTION_CHARS)
    && !evidence
    && !context?.includes("\n")
    && (!recording || recording.display === "review"));
}

export function dailyPuzzle(date: Date, candidates: readonly Puzzle[]) {
  if (!candidates.length) return undefined;
  const day = Math.floor(date.getTime() / 86_400_000);
  return candidates[((day % candidates.length) + candidates.length) % candidates.length];
}
