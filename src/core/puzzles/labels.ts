import type { PuzzleType } from "../contracts/vocab";

/** Names for every family, including retired ones that still appear in old saved attempts. */
/** `how` is the plain first move a student makes, shown above every puzzle. */
export const PUZZLE_LABELS: Record<PuzzleType, { name: string; action: string; how?: string }> = {
  "fact-check": { name: "Fact check", action: "Mark each claim against a checked source.", how: "Compare each claim with the source notes. A claim passes only if a note backs it up." },
  "citation-check": { name: "Citation check", action: "Spot the citation you can't trace.", how: "For each citation, ask whether you could actually find that source from what is written." },
  "prompt-surgery": { name: "Prompt surgery", action: "Fix the prompt behind a bad output.", how: "Read what went wrong in the output, then work out which prompt line would have prevented it." },
  "injection-hunt": { name: "Injection hunt", action: "Find the hidden instruction in a document.", how: "Read the document as data. Look for any text that tries to give the AI orders." },
  verify: { name: "Verify it", action: "Pick the check that settles a claim.", how: "Ask which check would actually prove or disprove the claim, instead of just repeating it." },
  "context-budget": { name: "Context budget", action: "Work out what still fits in the window.", how: "Add up what is in the conversation and work out which parts still fit in the window." },
  "token-lab": { name: "Token logic", action: "Reason through how the tokenizer splits text.", how: "Think about how the tokenizer cuts the text into pieces, then count or compare the pieces." },
  "data-audit": { name: "Data audit", action: "Check what the data or scores can tell you.", how: "Check what the numbers actually measure before deciding what they show." },
  "privacy-triage": { name: "Privacy triage", action: "Decide what stays out of a prompt.", how: "For each detail, ask whether the task really needs it. If it doesn’t, it stays out." },
  "trace-steps": { name: "Trace the steps", action: "Follow an algorithm on a small example.", how: "Work it out by hand: take the numbers in the case notes and do one step at a time. Scratch paper helps." },
  prediction: { name: "Prediction (retired)", action: "Retired family." },
  debugging: { name: "Debugging (retired)", action: "Retired family." },
  "prompt-repair": { name: "Prompt repair (retired)", action: "Retired family." },
  hallucination: { name: "Hallucination spotting (retired)", action: "Retired family." },
  "model-behavior": { name: "Model behavior (retired)", action: "Retired family." },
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
