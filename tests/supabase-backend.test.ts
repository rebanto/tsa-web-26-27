import { afterEach, describe, expect, it, vi } from "vitest";
import * as backend from "../src/core/backend/supabase";

vi.mock("@supabase/supabase-js", () => {
  throw new Error("The SDK must stay unloaded when the backend is unconfigured.");
});

afterEach(() => vi.unstubAllEnvs());

describe("optional Supabase backend", () => {
  it.each([
    [undefined, undefined],
    ["https://example.supabase.co", undefined],
    [undefined, "example-key"],
    ["https://example.supabase.co", "  "],
  ])("keeps the SDK unloaded with URL %s and key %s", async (url, key) => {
    vi.stubEnv("PUBLIC_SUPABASE_URL", url);
    vi.stubEnv("PUBLIC_SUPABASE_PUBLISHABLE_KEY", key);

    await expect(backend.getSupabaseClient()).resolves.toBeNull();
  });

  it("lets every feature fall back without an SDK or network call", async () => {
    vi.stubEnv("PUBLIC_SUPABASE_URL", undefined);
    vi.stubEnv("PUBLIC_SUPABASE_PUBLISHABLE_KEY", undefined);
    const onProgress = vi.fn();

    const calls = [
      backend.signInAnonymously(),
      backend.setNickname("PuzzleOwl"),
      backend.getPlayerProfile(),
      backend.submitAttempt({ puzzleId: "pattern", correct: true, ms: 1000, hintUsed: false }),
      backend.getGlobalLeaderboard(),
      backend.getFastestSolves("pattern"),
      backend.getFriendsLeaderboard(),
      backend.getRankedSolves("pattern", true),
      backend.addFriendByCode("0123456789"),
      backend.joinWeeklyLeague(),
      backend.getLeagueStandings(1),
      backend.voteHumanOrAi("round", "item", "human", true),
      backend.getHumanOrAiStats("round", "item"),
      backend.submitPromptathon("challenge", "Tell a short story about the moon."),
      backend.votePromptathon("submission", 3),
      backend.getPromptathonResults("challenge"),
      backend.publishLiveSession("pattern", 50),
      backend.stopLiveSession(),
      backend.spectate("pattern"),
      backend.subscribeToLiveSession("session", { onProgress }),
    ];

    await expect(Promise.all(calls)).resolves.toEqual(calls.map(() => null));
    expect(onProgress).not.toHaveBeenCalled();
  });
});
