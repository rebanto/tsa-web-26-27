import type { PuzzleAttemptedEvent } from "../contracts/events";

export type BoardScope = "overall" | { puzzleId: string };
export type BoardRow = { player: string; value: number };
export type OnlineBoard =
  | { status: "coming-soon" | "sign-in-required" }
  | { status: "ready"; metric: "rating" | "time"; rows: readonly BoardRow[]; friendCode?: string };

/** Overall boards rank by rating. Puzzle boards rank by unassisted solve time in ms. */
export interface LeaderboardProvider {
  submitAttempt(attempt: PuzzleAttemptedEvent): Promise<void>;
  getFriends(scope: BoardScope): Promise<OnlineBoard>;
  getGlobal(scope: BoardScope): Promise<OnlineBoard>;
  addFriendByCode(friendCode: string): Promise<string | null>;
}

const loadHostedProvider = () => import("./supabase-provider").then(({ supabaseLeaderboardProvider }) => supabaseLeaderboardProvider);
/** Friends and Global boards exist only on builds connected to the backend. */
export const ONLINE_BOARDS = Boolean(import.meta.env.PUBLIC_SUPABASE_URL?.trim() && import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim());

export const leaderboardProvider: LeaderboardProvider = ONLINE_BOARDS ? {
  async submitAttempt(attempt) { return (await loadHostedProvider()).submitAttempt(attempt); },
  async getFriends(scope) { return (await loadHostedProvider()).getFriends(scope); },
  async getGlobal(scope) { return (await loadHostedProvider()).getGlobal(scope); },
  async addFriendByCode(code) { return (await loadHostedProvider()).addFriendByCode(code); },
} : {
  async submitAttempt() {},
  async getFriends() { return { status: "coming-soon" }; },
  async getGlobal() { return { status: "coming-soon" }; },
  async addFriendByCode() { return null; },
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
