import type { RealtimeChannel, Session, SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

type Client = SupabaseClient<Database>;
type PlayerProfile = Pick<Database["public"]["Tables"]["profiles"]["Row"], "nickname" | "friend_code">;
type NicknameResult = Database["public"]["Functions"]["set_nickname"]["Returns"][number];

let clientPromise: Promise<Client> | undefined;
let signInPromise: Promise<Session> | undefined;

export const ONLINE_BACKEND = import.meta.env.PUBLIC_SUPABASE_AVAILABLE === true;

// A site built without both public settings never imports the client SDK.
export async function getSupabaseClient(): Promise<Client | null> {
  if (!ONLINE_BACKEND) return null;
  const url = import.meta.env.PUBLIC_SUPABASE_URL?.trim();
  const key = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) return null;

  clientPromise ??= import("@supabase/supabase-js")
    .then(({ createClient }) => createClient<Database>(url, key))
    .catch((error: unknown) => {
      clientPromise = undefined;
      throw error;
    });
  return clientPromise;
}

async function startSession(client: Client, captchaToken?: string): Promise<Session> {
  const current = await client.auth.getSession();
  if (current.error) throw current.error;
  if (current.data.session) {
    if (!current.data.session.user.is_anonymous) {
      throw new Error("An anonymous player session is required.");
    }
    return current.data.session;
  }

  const { data, error } = await client.auth.signInAnonymously({ options: { captchaToken } });
  if (error) throw error;
  if (!data.session) throw new Error("Supabase returned no anonymous session.");
  return data.session;
}

export async function signInAnonymously(captchaToken?: string): Promise<Session | null> {
  const client = await getSupabaseClient();
  if (!client) return null;

  signInPromise ??= startSession(client, captchaToken).finally(() => {
    signInPromise = undefined;
  });
  return signInPromise;
}

async function withClient<T>(
  operation: (client: Client) => PromiseLike<{ data: T; error: null } | { data: null; error: Error }>,
): Promise<T | null> {
  const client = await getSupabaseClient();
  if (!client) return null;

  const result = await operation(client);
  if (result.error) throw result.error;
  return result.data;
}

export function setNickname(nickname: string) {
  return withClient((client) => client.rpc("set_nickname", { p_nickname: nickname }).single<NicknameResult>());
}

export function getPlayerProfile() {
  return withClient((client) => client.from("profiles").select("nickname, friend_code").maybeSingle<PlayerProfile>());
}

export interface PuzzleAttempt {
  puzzleId: string;
  correct: boolean;
  ms: number;
  hintUsed: boolean;
}

export function submitAttempt({ puzzleId, correct, ms, hintUsed }: PuzzleAttempt) {
  return withClient((client) => client.rpc("submit_attempt", {
    p_puzzle_id: puzzleId,
    p_correct: correct,
    p_ms: ms,
    p_hint_used: hintUsed,
  }).single());
}

export function getGlobalLeaderboard(limit = 20) {
  return withClient((client) => client.rpc("get_global_leaderboard", { p_limit: limit }));
}

export function getFastestSolves(puzzleId: string, limit = 20) {
  return withClient((client) => client.rpc("get_fastest_solves", {
    p_puzzle_id: puzzleId,
    p_limit: limit,
  }));
}

export function getFriendsLeaderboard(limit = 20) {
  return withClient((client) => client.rpc("get_friends_leaderboard", { p_limit: limit }));
}

export function getRankedSolves(puzzleId: string, friendsOnly: boolean, limit = 20) {
  return withClient((client) => client.rpc("get_ranked_solves", {
    p_puzzle_id: puzzleId,
    p_friends_only: friendsOnly,
    p_limit: limit,
  }));
}

export function addFriendByCode(friendCode: string) {
  return withClient((client) => client.rpc("add_friend_by_code", { p_friend_code: friendCode }));
}

export function joinWeeklyLeague() {
  return withClient((client) => client.rpc("join_weekly_league").single());
}

export function getLeagueStandings(leagueId: number) {
  return withClient((client) => client.rpc("get_league_standings", { p_league_id: leagueId }));
}

export function voteHumanOrAi(roundId: string, itemId: string, guess: "human" | "ai", correct: boolean) {
  return withClient((client) => client.rpc("vote_human_or_ai", {
    p_round_id: roundId,
    p_item_id: itemId,
    p_guess: guess,
    p_correct: correct,
  }));
}

export function getHumanOrAiStats(roundId: string, itemId: string) {
  return withClient((client) => client.rpc("get_human_or_ai_stats", {
    p_round_id: roundId,
    p_item_id: itemId,
  }));
}

export function submitPromptathon(challengeId: string, body: string) {
  return withClient((client) => client.rpc("submit_promptathon", {
    p_challenge_id: challengeId,
    p_body: body,
  }));
}

export function votePromptathon(submissionId: string, score: 1 | 2 | 3 | 4 | 5) {
  return withClient((client) => client.rpc("vote_promptathon", {
    p_submission_id: submissionId,
    p_score: score,
  }));
}

export function getPromptathonResults(challengeId: string, limit = 20, offset = 0) {
  return withClient((client) => client.rpc("get_promptathon_results", {
    p_challenge_id: challengeId,
    p_limit: limit,
    p_offset: offset,
  }));
}

export function publishLiveSession(puzzleId: string, progress: number) {
  return withClient((client) => client.rpc("publish_live_session", {
    p_puzzle_id: puzzleId,
    p_progress: progress,
  }));
}

export async function stopLiveSession(): Promise<true | null> {
  const client = await getSupabaseClient();
  if (!client) return null;

  const { error } = await client.rpc("stop_live_session");
  if (error) throw error;
  return true;
}

export function spectate(puzzleId: string) {
  return withClient((client) => client.rpc("get_live_sessions", { p_puzzle_id: puzzleId }));
}

export interface LiveProgress {
  nickname: string;
  progress: number;
}

type SubscriptionStatus = Parameters<NonNullable<Parameters<RealtimeChannel["subscribe"]>[0]>>[0];

interface Spectator {
  onProgress: (update: LiveProgress) => void;
  onEnded?: () => void;
  onStatus?: (status: SubscriptionStatus, error?: Error) => void;
}

interface SpectatorChannel {
  channel: RealtimeChannel;
  spectators: Set<Spectator>;
  status?: SubscriptionStatus;
  error?: Error;
  closing?: Promise<void>;
}

const spectatorChannels = new Map<string, SpectatorChannel>();

export async function subscribeToLiveSession(
  sessionId: string,
  spectator: Spectator,
): Promise<(() => Promise<void>) | null> {
  const client = await getSupabaseClient();
  if (!client) return null;

  await client.realtime.setAuth();
  const topic = `spectator:${sessionId}`;
  let active = spectatorChannels.get(topic);
  while (active?.closing) {
    await active.closing;
    active = spectatorChannels.get(topic);
  }
  const subscription = { ...spectator };
  if (active) {
    active.spectators.add(subscription);
    if (active.status) subscription.onStatus?.(active.status, active.error);
  } else {
    const entry: SpectatorChannel = {
      channel: client.channel(topic, { config: { private: true } }),
      spectators: new Set([subscription]),
    };
    active = entry;
    spectatorChannels.set(topic, entry);
    entry.channel
      .on("broadcast", { event: "progress" }, ({ payload }) => {
        const update = payload as Partial<LiveProgress> | null | undefined;
        if (typeof update?.nickname !== "string" || typeof update.progress !== "number"
          || !Number.isInteger(update.progress) || update.progress < 0 || update.progress > 100) return;
        const progress = { nickname: update.nickname, progress: update.progress };
        for (const listener of entry.spectators) listener.onProgress(progress);
      })
      .on("broadcast", { event: "ended" }, () => {
        for (const listener of entry.spectators) listener.onEnded?.();
      })
      .subscribe((status, error) => {
        entry.status = status;
        entry.error = error;
        for (const listener of entry.spectators) listener.onStatus?.(status, error);
      });
  }

  return async () => {
    if (!active.spectators.delete(subscription) || active.spectators.size) return;
    active.closing = (async () => {
      try {
        await client.removeChannel(active.channel);
      } finally {
        spectatorChannels.delete(topic);
      }
    })();
    await active.closing;
  };
}
