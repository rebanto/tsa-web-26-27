/**
 * The progress store (WP1.3). Saves the learner's events in the browser.
 *
 * - The browser starts with a demo account when demo events are supplied.
 * - Two profiles: `mine` (the visitor's own events) and `sample` (a labeled
 *   sample dataset, never stored). Viewing the sample never touches `mine`.
 * - Storage can be missing, full or blocked (private mode, school policies).
 *   Every access is wrapped; the store falls back to memory and keeps working.
 * - Export/import codes move progress between devices.
 */
import { z } from "zod";
import { ProgressEvent } from "./contracts/events";

export const STORAGE_KEY = "progress:v1";
/** Where unreadable saved progress is kept, untouched, before anything overwrites it. */
export const BACKUP_KEY = "progress:v1:unreadable";
export const SCHEMA_VERSION = 1;

export type ProfileId = "mine" | "sample";

export const PROFILE_COLORS = ["Slate", "Blue", "Green", "Ink"] as const;
export const PROFILE_AVATARS = ["Initials", "Star", "Book", "Leaf", "Rocket"] as const;
const ProfileIdentity = z.strictObject({
  name: z.string().trim().min(1).max(48),
  color: z.enum(PROFILE_COLORS),
  avatar: z.enum(PROFILE_AVATARS),
});
export type ProfileIdentity = z.infer<typeof ProfileIdentity>;

const Persisted = z.strictObject({
  version: z.literal(SCHEMA_VERSION),
  active: z.enum(["mine", "sample"]),
  events: z.array(ProgressEvent),
  demo: z.boolean().optional(),
  identity: ProfileIdentity.optional(),
  joinedAt: z.number().int().nonnegative().max(8.64e15).optional(),
});
type Persisted = z.infer<typeof Persisted>;

/** The subset of the Web Storage API the store needs. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface ProgressStore {
  /** Events of the active profile. */
  events(): readonly ProgressEvent[];
  /** The learner's own events, whichever profile is shown. */
  mineEvents(): readonly ProgressEvent[];
  active(): ProfileId;
  setActive(profile: ProfileId): void;
  isDemo(): boolean;
  /** True when this browser holds answers the learner made (beyond the demo seed). Switching accounts would lose them. */
  hasOwnWork(): boolean;
  identity(): ProfileIdentity | undefined;
  joinedAt(): number | undefined;
  saveIdentity(identity: ProfileIdentity): void;
  resetAccount(demo: boolean): void;
  /** Records into the learner's profile. A builder derives its event from the latest saved history. */
  record(event: ProgressEvent | ((events: readonly ProgressEvent[]) => ProgressEvent)): void;
  exportCode(): string;
  /** Replaces `mine` with the events in a code. Throws on an invalid code. */
  importCode(code: string): void;
  subscribe(listener: () => void): () => void;
  /** Re-reads storage (another tab may have saved) and notifies if it changed. */
  refresh(): void;
}

function emptyState(): Persisted {
  return { version: SCHEMA_VERSION, active: "mine", events: [] };
}

/** Older saves use their first recorded activity when no join date was saved. */
export function firstActivity(events: readonly ProgressEvent[]): number | undefined {
  return events.reduce<number | undefined>((first, { at }) =>
    at <= 8.64e15 && (first === undefined || at < first) ? at : first, undefined);
}

function read(storage: StorageLike | undefined): Persisted {
  if (!storage) return emptyState();
  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return emptyState();
  }
  if (!raw) return emptyState();
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    json = undefined;
  }
  const parsed = Persisted.safeParse(json);
  // A future schema version adds its migration here before giving up.
  if (parsed.success) return parsed.data;
  // Never let one bad event silently erase a learner's history: keep the raw
  // text aside once, then recover every event that is still valid.
  try {
    if (storage.getItem(BACKUP_KEY) === null) storage.setItem(BACKUP_KEY, raw);
  } catch {
    // Storage full or blocked: recovery below still works in memory.
  }
  const loose = json as { active?: unknown; events?: unknown } | undefined;
  const events = Array.isArray(loose?.events)
    ? loose.events.flatMap((event) => {
        const result = ProgressEvent.safeParse(event);
        return result.success ? [result.data] : [];
      })
    : [];
  return { version: SCHEMA_VERSION, active: loose?.active === "sample" ? "sample" : "mine", events };
}

/** The saved text, or null when there is none or storage can't be read. */
function rawText(storage: StorageLike | undefined): string | null {
  try {
    return storage?.getItem(STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(code: string): string {
  const base64 = code.trim().replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}

const ExportPayload = z.strictObject({ v: z.literal(SCHEMA_VERSION), events: z.array(ProgressEvent) });

export function createStore(options: {
  storage?: StorageLike;
  /** The labeled sample dataset shown in the `sample` profile. */
  sampleEvents?: readonly ProgressEvent[];
  demoEvents?: readonly ProgressEvent[];
}): ProgressStore {
  const { storage, sampleEvents = [], demoEvents } = options;
  let state = read(storage);
  // The saved text `state` was read from or last written as. When storage still
  // holds exactly this text, `state` is already its parsed form, so a commit or
  // refresh skips re-validating every saved event (that grew with the history
  // and ran on every answer).
  let stateRaw = rawText(storage);
  if (stateRaw !== null && stateRaw !== JSON.stringify(state)) stateRaw = null;
  const listeners = new Set<() => void>();

  function notify() {
    for (const listener of listeners) listener();
  }

  /** Applies a change on top of the latest saved state, so tabs don't overwrite each other. */
  function commit(change: (current: Persisted) => Persisted) {
    const next = change(storage ? latest() : state);
    state = next;
    if (storage) {
      const raw = JSON.stringify(state);
      try {
        storage.setItem(STORAGE_KEY, raw);
        stateRaw = raw;
      } catch {
        // The write failed. Keep the last observed storage text as the baseline
        // so another answer can build on this tab's in-memory history.
      }
    }
    notify();
  }

  /** The saved state, unless storage is unreadable; then what this tab already has. */
  function latest(): Persisted {
    const raw = rawText(storage);
    if (!raw || raw === stateRaw) return state;
    const next = read(storage);
    stateRaw = raw === JSON.stringify(next) ? raw : null;
    return next;
  }

  /** A fresh account: the demo history (validated like any recorded event) or an empty guest. */
  function account(demo: boolean): Persisted {
    const events = demo ? (demoEvents ?? []).map((event) => ProgressEvent.parse(event)) : [];
    return { ...emptyState(), demo: demo && events.length > 0, events, joinedAt: firstActivity(events) ?? Date.now() };
  }

  // Seed only a browser with no prior history, including no empty guest history.
  if (stateRaw === null && rawText(storage) === null && demoEvents) {
    commit((current) => rawText(storage) === null ? account(true) : current);
  }

  return {
    events: () => (state.active === "sample" ? sampleEvents : state.events),
    mineEvents: () => state.events,
    active: () => state.active,
    setActive: (profile) => commit((current) => ({ ...current, active: profile })),
    isDemo: () => state.demo === true,
    hasOwnWork: () => state.events.length > (state.demo ? (demoEvents?.length ?? 0) : 0),
    identity: () => state.identity,
    joinedAt: () => state.joinedAt,
    saveIdentity: (identity) => {
      const validated = ProfileIdentity.parse(identity);
      commit((current) => ({
        ...current,
        identity: validated,
        joinedAt: current.joinedAt ?? firstActivity(current.events) ?? Date.now(),
      }));
    },
    resetAccount: (demo) => commit(() => account(demo)),
    record: (event) => commit((current) => {
      const valid = ProgressEvent.parse(typeof event === "function" ? event(current.events) : event);
      return { ...current, events: [...current.events, valid] };
    }),
    exportCode: () => toBase64Url(JSON.stringify({ v: SCHEMA_VERSION, events: state.events })),
    importCode: (code) => {
      let payload: unknown;
      try {
        payload = JSON.parse(fromBase64Url(code));
      } catch {
        throw new Error("That code isn't a progress code.");
      }
      const parsed = ExportPayload.safeParse(payload);
      if (!parsed.success) throw new Error("That progress code is damaged or from a different version.");
      commit((current) => ({ ...current, active: "mine", demo: false, events: parsed.data.events }));
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    refresh: () => {
      if (!storage) return;
      const next = latest();
      if (JSON.stringify(next) === JSON.stringify(state)) return;
      state = next;
      notify();
    },
  };
}

/** The browser's localStorage, or undefined where it's blocked or absent. */
export function browserStorage(): StorageLike | undefined {
  try {
    const storage = globalThis.localStorage;
    const probe = "__probe__";
    storage.setItem(probe, probe);
    storage.removeItem(probe);
    return storage;
  } catch {
    return undefined;
  }
}
