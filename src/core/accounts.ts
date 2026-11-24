import type { SupabaseClient } from "@supabase/supabase-js";
import { ProgressEvent } from "./contracts/events";
import { DEFAULT_PROFILE, LearningProfile, eventKey, type LearningProfile as Profile } from "./account-data";
import { getClientStore } from "./client-store";
import { syncProgress, type ProgressTransport } from "./account-sync";

export interface AccountState {
  phase: "unconfigured" | "loading" | "guest" | "signed-in";
  user: { id: string; email: string } | null;
  profile: Profile;
  sync: "idle" | "syncing" | "synced" | "error";
  message: string;
}
const configured = Boolean(import.meta.env.PUBLIC_SUPABASE_URL && import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const initial: AccountState = { phase: configured ? "loading" : "unconfigured", user: null, profile: DEFAULT_PROFILE, sync: "idle", message: "" };
let state = initial;
const listeners = new Set<() => void>();
export const accountSnapshot = () => state;
export const accountServerSnapshot = () => initial;
export const subscribeAccounts = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
function publish(patch: Partial<AccountState>) { state = { ...state, ...patch }; for (const listener of listeners) listener(); }

let clientPromise: Promise<SupabaseClient> | undefined;
async function client(): Promise<SupabaseClient> {
  if (!configured) throw new Error("Accounts are not connected yet.");
  return clientPromise ??= import("@supabase/supabase-js").then(({ createClient }) => {
    const key = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY as string;
    if (key.startsWith("sb_secret_") || key.startsWith("ey")) {
      // Use the new publishable-key format so a privileged legacy JWT cannot be bundled by mistake.
      throw new Error("Use a Supabase publishable key for browser accounts.");
    }
    if (!key.startsWith("sb_publishable_")) throw new Error("Invalid publishable key.");
    return createClient(import.meta.env.PUBLIC_SUPABASE_URL as string, key, {
      auth: { flowType: "pkce", detectSessionInUrl: false, persistSession: true, autoRefreshToken: true },
    });
  });
}

async function digest(event: ProgressEvent): Promise<string> {
  const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(eventKey(event)));
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function transport(db: SupabaseClient): ProgressTransport {
  return {
    async load(userId) {
      const events: ProgressEvent[] = [];
      for (let offset = 0; offset < 50000; offset += 1000) {
        const { data, error } = await db.from("learning_events").select("payload").eq("user_id", userId).order("event_key").range(offset, offset + 999);
        if (error) throw error;
        // One invalid row blocks synchronization, never silently discards history.
        for (const row of data ?? []) events.push(ProgressEvent.parse(row.payload));
        if (!data || data.length < 1000) return events;
      }
      throw new Error("Progress history is too large to sync automatically.");
    },
    async append(userId, events) {
      const rows = await Promise.all(events.map(async (event) => ({ user_id: userId, event_key: await digest(event), payload: ProgressEvent.parse(event) })));
      for (let offset = 0; offset < rows.length; offset += 250) {
        const { error } = await db.from("learning_events").upsert(rows.slice(offset, offset + 250), { onConflict: "user_id,event_key", ignoreDuplicates: true });
        if (error) throw error;
      }
    },
  };
}

let generation = 0;
let started = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let running: { generation: number; promise: Promise<void> } | undefined;
let lastEvents = "";
let syncAgain = false;

export async function syncAccount(): Promise<void> {
  const user = state.user;
  if (!user) return;
  const run = generation;
  if (running?.generation === run) { syncAgain = true; return running.promise; }
  const promise = (async () => {
    publish({ sync: "syncing", message: "" });
    try {
      const db = await client();
      const okay = await syncProgress(getClientStore(), transport(db), user.id, () => generation === run);
      if (okay) publish({ sync: "synced" });
    } catch {
      if (generation === run) publish({ sync: "error", message: "Couldn’t sync. Your work stays on this device. Try again when you’re online." });
    }
  })();
  running = { generation: run, promise };
  await promise;
  if (running?.generation === run) {
    running = undefined;
    if (syncAgain) { syncAgain = false; void syncAccount(); }
  }
}

function scheduleSync() {
  clearTimeout(timer);
  timer = setTimeout(() => { void syncAccount(); }, 600);
}

async function activate(user: { id: string; email?: string } | null) {
  const run = ++generation;
  clearTimeout(timer);
  syncAgain = false;
  const store = getClientStore();
  store.setOwner(user?.id ?? null);
  lastEvents = JSON.stringify(store.mineEvents());
  publish({ phase: user ? "signed-in" : "guest", user: user ? { id: user.id, email: user.email ?? "" } : null, profile: DEFAULT_PROFILE, sync: "idle", message: "" });
  if (!user) return;
  try {
    const db = await client();
    const { data, error } = await db.from("learning_profiles").select("display_name,avatar").eq("user_id", user.id).maybeSingle();
    if (generation !== run) return;
    if (error) throw error;
    if (data) publish({ profile: LearningProfile.parse({ displayName: data.display_name, avatar: data.avatar }) });
    await syncAccount();
  } catch {
    if (generation === run) publish({ sync: "error", message: "Couldn’t load your account data. Your work stays on this device. Retry the connection." });
  }
}

export async function startAccounts(): Promise<void> {
  if (started || typeof window === "undefined" || !configured) return;
  started = true;
  try {
    const db = await client();
    // No asynchronous Supabase calls inside the auth callback: defer beyond its auth lock.
    db.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED" || event === "INITIAL_SESSION") return;
      queueMicrotask(() => {
        if (state.user?.id !== (session?.user.id ?? null)) void activate(session?.user ?? null);
      });
    });
    const { data, error } = await db.auth.getSession();
    if (error) throw error;
    await activate(data.session?.user ?? null);
    getClientStore().subscribe(() => {
      const store = getClientStore();
      if (!state.user || store.owner() !== state.user.id) return;
      const signature = JSON.stringify(store.mineEvents());
      if (signature === lastEvents) return;
      lastEvents = signature;
      scheduleSync();
    });
    window.addEventListener("online", () => { void syncAccount(); });
    window.addEventListener("focus", () => { if (state.user) void syncAccount(); });
  } catch {
    publish({ phase: "guest", message: "Accounts couldn’t connect. You can keep learning as a guest." });
  }
}

export async function sendSignInLink(email: string): Promise<void> {
  const db = await client();
  const { error } = await db.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/account/callback/` } });
  if (error) throw new Error("We couldn’t send the link. Check the address or try again later.");
}

export async function completeSignIn(): Promise<void> {
  const url = new URL(window.location.href);
  const code = url.searchParams.get("code");
  const denied = url.searchParams.has("error");
  // Remove temporary credentials before rendering other links or loading profile data.
  window.history.replaceState(null, "", "/account/callback/");
  if (denied || !code) throw new Error("This sign-in link is invalid or expired. Request a new one in the same browser.");
  const db = await client();
  const { data, error } = await db.auth.exchangeCodeForSession(code);
  if (error || !data.session) throw new Error("This sign-in link is invalid or expired. Request a new one in the same browser.");
  await activate(data.session.user);
}

export async function saveLearningProfile(value: Profile): Promise<void> {
  const valid = LearningProfile.parse(value);
  const user = state.user;
  const run = generation;
  if (!user) throw new Error("Sign in before editing your account profile.");
  const db = await client();
  const { error } = await db.from("learning_profiles").upsert({ user_id: user.id, display_name: valid.displayName, avatar: valid.avatar });
  if (error) throw new Error("Your profile couldn’t save. Try again.");
  if (generation === run) publish({ profile: valid });
}

export async function addGuestProgress(): Promise<void> {
  if (!state.user || getClientStore().owner() !== state.user.id) throw new Error("Sign in first.");
  getClientStore().mergeEvents(getClientStore().guestEvents());
  await syncAccount();
}

export async function signOut(): Promise<void> {
  await syncAccount();
  const db = await client();
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) throw new Error("Sign-out couldn’t finish. Try again.");
  await activate(null);
}
