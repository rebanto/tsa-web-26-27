import type { PuzzleType } from "../contracts/vocab";

export const PUZZLE_LABELS: Record<PuzzleType, { name: string; action: string }> = {
  prediction: { name: "Prediction", action: "Pick the next token or output." },
  debugging: { name: "Debugging", action: "Find the step that goes wrong." },
  "prompt-repair": { name: "Prompt repair", action: "Build a prompt that does the job." },
  hallucination: { name: "Hallucination spotting", action: "Catch a false claim or unsupported citation." },
  "model-behavior": { name: "Model behavior", action: "Choose a test that reveals how the model responds." },
};

export function difficulty(rating: number): string {
  if (rating < 1100) return "Starter";
  if (rating < 1450) return "Intermediate";
  return "Advanced";
}

export function puzzleUrl(id: string): string {
  return `/puzzles/${id}/`;
}

export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function formatDelta(before: number, after: number): string {
  const delta = after - before;
  return delta < 0 ? `−${-delta}` : `+${delta}`;
}
