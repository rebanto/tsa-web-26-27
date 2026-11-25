/**
 * Human or AI? scoring: right answers, streaks, decision time and the crowd comparison.
 * Not lesson XP; nothing here touches the learning record.
 */
import type { Verdict } from "./catalog";
import type { CrowdStat } from "./crowd";

export interface PlayResult {
  itemId: string;
  guess: Verdict;
  answer: Verdict;
  correct: boolean;
  /** Time from showing the text to the guess. */
  ms: number;
}

export interface RunState {
  results: PlayResult[];
  streak: number;
  bestStreak: number;
}

export const EMPTY_RUN: RunState = { results: [], streak: 0, bestStreak: 0 };

export function recordGuess(state: RunState, itemId: string, guess: Verdict, answer: Verdict, ms: number): RunState {
  if (state.results.some((result) => result.itemId === itemId)) return state;
  const correct = guess === answer;
  const streak = correct ? state.streak + 1 : 0;
  return {
    results: [...state.results, { itemId, guess, answer, correct, ms: Math.max(0, Math.round(ms)) }],
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
  };
}

export interface RunSummary {
  correct: number;
  total: number;
  percent: number;
  bestStreak: number;
  ms: number;
  /** Mean of the live per-item percentages, only over items that have one. */
  crowdPercent: number | null;
  crowdItems: number;
  /** The player's accuracy on those same items, for a fair comparison. */
  playerOnCrowdItems: number | null;
  /** Lowest live percentage in the round, if any. */
  hardest: { itemId: string; percent: number } | null;
}

export function summarize(state: RunState, crowd: Readonly<Record<string, CrowdStat | undefined>>): RunSummary {
  const { results } = state;
  const correct = results.filter((result) => result.correct).length;
  const live = results.flatMap((result) => {
    const stat = crowd[result.itemId];
    return stat?.kind === "live" ? [{ result, percent: stat.percent }] : [];
  });
  const hardest = live.reduce<RunSummary["hardest"]>(
    (low, { result, percent }) => (low === null || percent < low.percent ? { itemId: result.itemId, percent } : low),
    null,
  );
  return {
    correct,
    total: results.length,
    percent: results.length ? Math.round((100 * correct) / results.length) : 0,
    bestStreak: state.bestStreak,
    ms: results.reduce((sum, result) => sum + result.ms, 0),
    crowdPercent: live.length ? Math.round(live.reduce((sum, { percent }) => sum + percent, 0) / live.length) : null,
    crowdItems: live.length,
    playerOnCrowdItems: live.length
      ? Math.round((100 * live.filter(({ result }) => result.correct).length) / live.length)
      : null,
    hardest,
  };
}

export function formatTime(ms: number): string {
  const seconds = Math.floor(Math.max(0, ms) / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Plain text for the clipboard or the share sheet. No emoji, no invented crowd numbers. */
export function shareText(state: RunState, summary: RunSummary, url: string): string {
  const marks = state.results.map((result) => (result.correct ? "■" : "□")).join("");
  const lines = [
    `Human or AI? ${summary.correct}/${summary.total}`,
    marks,
    `Best streak: ${summary.bestStreak}. Time: ${formatTime(summary.ms)}`,
  ];
  if (summary.crowdPercent !== null) {
    lines.push(`Players averaged ${summary.crowdPercent}% on ${summary.crowdItems === 1 ? "1 of these texts" : `${summary.crowdItems} of these texts`}`);
  }
  lines.push(url);
  return lines.join("\n");
}

export function bestKey(roundId: string) {
  return `hoa-best:${roundId}`;
}
