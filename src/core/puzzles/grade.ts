import type { Puzzle } from "./schema";

/** Spot answers are a set: the order you tap segments in doesn't matter. Everything else is ordered. */
export function isCorrect(puzzle: Pick<Puzzle, "interaction" | "solution">, answer: readonly string[]): boolean {
  if (answer.length !== puzzle.solution.length) return false;
  if (puzzle.interaction.kind === "spot") {
    const wanted = new Set(puzzle.solution);
    return new Set(answer).size === answer.length && answer.every((id) => wanted.has(id));
  }
  return answer.every((id, i) => id === puzzle.solution[i]);
}
