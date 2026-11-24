import type { ProgressStore } from "../store";
import type { Puzzle } from "./schema";
import { buildAttempt, puzzleAttempts } from "./rating";
import { leaderboardProvider } from "./leaderboard";

function newAttemptId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 15) | 64;
  bytes[8] = (bytes[8]! & 63) | 128;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

export async function saveAttempt(store: ProgressStore, puzzle: Puzzle, picked: string[], ms: number, hintUsed: boolean, onSyncError: () => void) {
  const attemptId = newAttemptId();
  const at = Date.now();

  const save = () => store.record((current) => buildAttempt(puzzle, puzzleAttempts(current), {
    at, ms, attemptId, answer: picked,
    correct: picked.length === puzzle.solution.length && picked.every((id, i) => id === puzzle.solution[i]),
    hintUsed,
  }));
  // Two open puzzles can finish together. Serialize the read/derive/write
  // across tabs wherever the browser supports Web Locks.
  try {
    if (navigator.locks) await navigator.locks.request("show-your-work-puzzle-rating", save);
    else save();
  } catch (error) {
    // Some embedded browsers expose Web Locks but deny access to them.
    if (error instanceof DOMException && error.name === "SecurityError") save();
    else throw error;
  }
  const saved = puzzleAttempts(store.mineEvents()).find((item) => item.attemptId === attemptId);
  if (saved) void leaderboardProvider.submitAttempt(saved).catch(() => onSyncError());
  return attemptId;
}
