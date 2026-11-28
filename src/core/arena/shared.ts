/**
 * Shared pieces of the Arena games (/arena/): the label every recorded reply carries,
 * exact odds for "how well would random guessing do", and safe local storage.
 *
 * These files never read content/recorded/ themselves. Each Arena page loads the
 * recordings with src/core/recorded.ts, lists them through ProvenanceCard, and passes
 * plain data to its island.
 */
import type { RecordedOutput } from "../contracts/registry";
import type { TemperatureScan } from "../contracts/temperature-scan";

/** What a game shows next to recorded model text: which model, and when. */
export interface RecLabel {
  id: string;
  model: string;
  date: string;
}

export function recLabel(output: Pick<RecordedOutput | TemperatureScan, "id" | "model" | "date">): RecLabel {
  return { id: output.id, model: output.model, date: output.date };
}

/**
 * The exact chance of scoring at least `score` when each question i is right with
 * probability `chances[i]`, independently (a Poisson binomial distribution).
 */
export function chanceAtLeast(chances: readonly number[], score: number): number {
  let dist = [1];
  for (const p of chances) {
    const next = new Array<number>(dist.length + 1).fill(0);
    dist.forEach((q, k) => {
      next[k]! += q * (1 - p);
      next[k + 1]! += q * p;
    });
    dist = next;
  }
  return dist.slice(Math.max(0, score)).reduce((sum, q) => sum + q, 0);
}

export const expectedScore = (chances: readonly number[]) => chances.reduce((sum, p) => sum + p, 0);

/** Local calendar day as YYYY-MM-DD (not UTC), so a streak follows the player's own midnight. */
export function localDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Whole days between two YYYY-MM-DD strings (b − a). */
export function daysBetween(a: string, b: string): number {
  const toUtc = (day: string) => {
    const [y, m, d] = day.split("-").map(Number);
    return Date.UTC(y!, m! - 1, d!);
  };
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}

export const ARENA_KEYS = {
  duelSoloBest: "syw-arena:duel-solo-best",
  golfBest: "syw-arena:golf-best",
  challenge: "syw-arena:challenge",
  moral: "syw-arena:moral-last",
} as const;

export function readJson<T>(key: string, check: (value: unknown) => value is T): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    return check(value) ? value : null;
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked (private windows). The games work without it.
  }
}
