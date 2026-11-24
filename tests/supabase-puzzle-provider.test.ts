import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as backend from "../src/core/backend/supabase";
import { buildAttempt } from "../src/core/puzzles/rating";
import { supabaseLeaderboardProvider as provider } from "../src/core/puzzles/supabase-provider";

vi.mock("../src/core/backend/supabase");

const prompt = vi.fn();
const profile = { nickname: "PuzzleOwl", friend_code: "ABCDEF1122" };
const attempt = buildAttempt({
  id: "pattern", title: "Pattern", type: "prediction", rating: 1200,
}, [], {
  at: 1700000000000, ms: 900, attemptId: "dc56d45d-6ff6-4b49-a818-005932e520be",
  answer: ["option"], correct: true, hintUsed: false,
});

beforeEach(() => {
  vi.stubGlobal("window", { prompt });
  vi.mocked(backend.signInAnonymously).mockResolvedValue({
    access_token: "account-token", refresh_token: "refresh-token", expires_in: 3600, token_type: "bearer",
    user: { id: "player", app_metadata: {}, user_metadata: {}, aud: "authenticated", created_at: "", is_anonymous: true },
  });
  vi.mocked(backend.getPlayerProfile).mockResolvedValue(profile);
});

afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

describe("hosted puzzle leaderboards", () => {
  it("shares anonymous setup across concurrent online actions and submits only score fields", async () => {
    vi.mocked(backend.getPlayerProfile).mockResolvedValue(null);
    prompt.mockReturnValueOnce(" ab ").mockReturnValueOnce(" Taken ").mockReturnValueOnce(" PuzzleOwl ");
    vi.mocked(backend.setNickname).mockRejectedValueOnce({ code: "23505" })
      .mockResolvedValueOnce({ ...profile, puzzle_rating: 1200 });
    vi.mocked(backend.getGlobalLeaderboard).mockResolvedValue([{ nickname: "PuzzleOwl", puzzle_rating: 1216 }]);

    const [, board] = await Promise.all([provider.submitAttempt(attempt), provider.getGlobal("overall")]);

    expect(backend.signInAnonymously).toHaveBeenCalledTimes(1);
    expect(prompt).toHaveBeenCalledTimes(3);
    expect(backend.setNickname).toHaveBeenCalledTimes(2);
    expect(backend.setNickname).toHaveBeenLastCalledWith("PuzzleOwl");
    expect(backend.submitAttempt).toHaveBeenCalledWith({ puzzleId: "pattern", correct: true, ms: 900, hintUsed: false });
    expect(board).toMatchObject({ status: "ready", metric: "rating", rows: [{ player: "PuzzleOwl", value: 1216 }] });
  });

  it("skips online scores when the player cancels nickname setup and allows another try", async () => {
    vi.mocked(backend.getPlayerProfile).mockResolvedValue(null);
    prompt.mockReturnValue(null);

    await provider.submitAttempt(attempt);
    await expect(provider.getGlobal("overall")).resolves.toEqual({ status: "sign-in-required" });
    expect(backend.submitAttempt).not.toHaveBeenCalled();
    expect(backend.getGlobalLeaderboard).not.toHaveBeenCalled();
    expect(prompt).toHaveBeenCalledTimes(2);
  });

  it("uses the saved profile for friend codes and selects the ranked board for each scope", async () => {
    vi.mocked(backend.getFriendsLeaderboard).mockResolvedValue([{ nickname: "PuzzleOwl", puzzle_rating: 1200 }]);
    vi.mocked(backend.getRankedSolves).mockResolvedValue([{ nickname: "PuzzleOwl", ms: 900 }]);
    vi.mocked(backend.addFriendByCode).mockResolvedValue("PuzzleFox");

    await expect(provider.addFriendByCode(" aa112233bb ")).resolves.toBe("PuzzleFox");
    await expect(provider.getFriends("overall")).resolves.toEqual({
      status: "ready", metric: "rating", friendCode: profile.friend_code, rows: [{ player: "PuzzleOwl", value: 1200 }],
    });
    for (const getBoard of [provider.getGlobal, provider.getFriends]) {
      await expect(getBoard({ puzzleId: "pattern" })).resolves.toMatchObject({
        status: "ready", metric: "time", rows: [{ player: "PuzzleOwl", value: 900 }],
      });
    }
    expect(backend.getRankedSolves).toHaveBeenNthCalledWith(1, "pattern", false);
    expect(backend.getRankedSolves).toHaveBeenNthCalledWith(2, "pattern", true);
    expect(backend.addFriendByCode).toHaveBeenCalledWith("AA112233BB");
    expect(prompt).not.toHaveBeenCalled();
  });

  it("releases failed initialization so the next action can retry", async () => {
    vi.mocked(backend.signInAnonymously).mockRejectedValueOnce(new Error("Offline"));
    vi.mocked(backend.getGlobalLeaderboard).mockResolvedValue([]);
    await expect(provider.getGlobal("overall")).rejects.toThrow("Offline");
    await expect(provider.getGlobal("overall")).resolves.toMatchObject({ status: "ready", rows: [] });
  });
});
