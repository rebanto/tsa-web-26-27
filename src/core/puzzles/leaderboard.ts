import type { PuzzleAttemptedEvent } from "../contracts/events";

export type BoardScope = "overall" | { puzzleId: string };
export type BoardRow = { player: string; value: number };
export type OnlineBoard =
  | { status: "coming-soon" | "sign-in-required" }
  | { status: "ready"; metric: "rating" | "time"; rows: readonly BoardRow[] };

/** Overall boards rank by rating. Puzzle boards rank by unassisted solve time in ms. */
export interface LeaderboardProvider {
  submitAttempt(attempt: PuzzleAttemptedEvent): Promise<void>;
  getFriends(scope: BoardScope): Promise<OnlineBoard>;
  getGlobal(scope: BoardScope): Promise<OnlineBoard>;
}

/** Replace this adapter when accounts and ranking are available. */
export const leaderboardProvider: LeaderboardProvider = {
  async submitAttempt() {},
  async getFriends() { return { status: "coming-soon" }; },
  async getGlobal() { return { status: "coming-soon" }; },
};

export function localLeaderboard(attempts: readonly PuzzleAttemptedEvent[]) {
  const ranked = attempts.filter(({ correct, hintUsed }) => correct && !hintUsed)
    .sort((a, b) => a.ms - b.ms || a.at - b.at);
  const best = new Map<string, PuzzleAttemptedEvent>();
  for (const attempt of ranked) {
    if (!best.has(attempt.puzzleId)) best.set(attempt.puzzleId, attempt);
  }
  return { fastest: ranked.slice(0, 10), personalBests: [...best.values()] };
}
