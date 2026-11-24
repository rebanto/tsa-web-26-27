/**
 * Live crowd stats for Human or AI?. The server keeps one vote per anonymous player and item,
 * and returns a percentage only once five players have answered. Anything else (no settings,
 * anonymous sign-ins disabled, a network error, a slow reply) falls back to offline play.
 * This module never makes up a number.
 */
import * as supabase from "../backend/supabase";
import type { Verdict } from "./catalog";

export type CrowdStat =
  | { kind: "live"; count: number; percent: number }
  /** Fewer than five players have answered this item. */
  | { kind: "pending" }
  | { kind: "offline" };

export type CrowdStatus = "idle" | "connecting" | "online" | "offline";

export interface CrowdBackend {
  signInAnonymously: () => Promise<unknown>;
  voteHumanOrAi: (roundId: string, itemId: string, guess: Verdict, correct: boolean) => Promise<unknown>;
  getHumanOrAiStats: (roundId: string, itemId: string) => Promise<unknown>;
}

export const MIN_VOTES = 5;
const TIMEOUT_MS = 6000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Crowd stats timed out.")), ms);
    promise.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (error: unknown) => { clearTimeout(timer); reject(error instanceof Error ? error : new Error(String(error))); },
    );
  });
}

/** Reads the RPC rows. Anything malformed counts as offline rather than as a number. */
export function parseStats(rows: unknown): CrowdStat {
  if (rows === null || rows === undefined) return { kind: "offline" };
  if (!Array.isArray(rows)) return { kind: "offline" };
  if (rows.length === 0) return { kind: "pending" };
  const row = rows[0] as { vote_count?: unknown; percent_correct?: unknown } | null;
  const count = Number(row?.vote_count);
  const percent = Number(row?.percent_correct);
  if (!Number.isFinite(count) || !Number.isFinite(percent) || percent < 0 || percent > 100) return { kind: "offline" };
  if (count < MIN_VOTES) return { kind: "pending" };
  return { kind: "live", count, percent: Math.round(percent) };
}

export interface Crowd {
  readonly status: CrowdStatus;
  connect: () => Promise<CrowdStatus>;
  record: (itemId: string, guess: Verdict, correct: boolean) => Promise<CrowdStat>;
}

export function createCrowd(roundId: string, backend: CrowdBackend = supabase, timeoutMs = TIMEOUT_MS): Crowd {
  let status: CrowdStatus = "idle";
  let connecting: Promise<CrowdStatus> | undefined;

  async function start(): Promise<CrowdStatus> {
    status = "connecting";
    try {
      // Returns null when the site was built without Supabase settings.
      const session = await withTimeout(backend.signInAnonymously(), timeoutMs);
      status = session ? "online" : "offline";
    } catch {
      // For example 422 anonymous_provider_disabled, or no network.
      status = "offline";
    }
    return status;
  }

  return {
    get status() { return status; },
    connect() {
      if (status === "online" || status === "offline") return Promise.resolve(status);
      connecting ??= start().finally(() => { connecting = undefined; });
      return connecting;
    },
    async record(itemId, guess, correct) {
      if ((await this.connect()) !== "online") return { kind: "offline" };
      try {
        const voted = await withTimeout(backend.voteHumanOrAi(roundId, itemId, guess, correct), timeoutMs);
        if (voted === null) return { kind: "offline" };
        return parseStats(await withTimeout(backend.getHumanOrAiStats(roundId, itemId), timeoutMs));
      } catch {
        return { kind: "offline" };
      }
    },
  };
}
