import * as backend from "../backend/supabase";
import type { BoardScope, LeaderboardProvider, OnlineBoard } from "./leaderboard";

const nicknamePattern = /^[A-Za-z0-9][A-Za-z0-9_-]{2,19}$/;
const nicknameRules = "Use 3–20 letters, numbers, underscores or hyphens, starting with a letter or number.";
let profileRequest: ReturnType<typeof initializeProfile> | undefined;

async function initializeProfile() {
  if (!await backend.signInAnonymously()) return null;
  const profile = await backend.getPlayerProfile();
  if (profile) return profile;

  let message = `Choose a made-up nickname for online puzzle scores. Leave out personal details. ${nicknameRules}`;
  while (true) {
    const nickname = window.prompt(message)?.trim();
    if (nickname === undefined) return null;
    if (!nicknamePattern.test(nickname)) {
      message = nicknameRules;
      continue;
    }
    try {
      return await backend.setNickname(nickname);
    } catch (error) {
      if (error && typeof error === "object" && "code" in error) {
        if (error.code === "23505" || error.code === "23514") {
          message = "That nickname is unavailable. Choose a different made-up nickname.";
          continue;
        }
      }
      throw error;
    }
  }
}

function getProfile() {
  profileRequest ??= initializeProfile().finally(() => { profileRequest = undefined; });
  return profileRequest;
}

async function readBoard(scope: BoardScope, friendsOnly: boolean): Promise<OnlineBoard> {
  const profile = await getProfile();
  if (!profile) return { status: "sign-in-required" };
  const friendCode = friendsOnly ? profile.friend_code : undefined;

  if (scope === "overall") {
    const scores = await (friendsOnly ? backend.getFriendsLeaderboard() : backend.getGlobalLeaderboard());
    const rows = (scores ?? []).map(({ nickname, puzzle_rating }) => ({ player: nickname, value: puzzle_rating }));
    return { status: "ready", metric: "rating", rows, friendCode };
  }

  const times = await backend.getRankedSolves(scope.puzzleId, friendsOnly);
  const rows = (times ?? []).map(({ nickname, ms }) => ({ player: nickname, value: ms }));
  return { status: "ready", metric: "time", rows, friendCode };
}

export const supabaseLeaderboardProvider: LeaderboardProvider = {
  async submitAttempt({ puzzleId, correct, ms, hintUsed }) {
    if (!await getProfile()) return;
    // The backend bounds solve times to 250 ms–1 hour. Preserve the local record.
    await backend.submitAttempt({ puzzleId, correct, ms: Math.min(3600000, Math.max(250, ms)), hintUsed });
  },

  getFriends: (scope) => readBoard(scope, true),
  getGlobal: (scope) => readBoard(scope, false),

  async addFriendByCode(friendCode) {
    if (!await getProfile()) return null;
    return backend.addFriendByCode(friendCode.trim().toUpperCase());
  },
};
