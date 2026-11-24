/**
 * The progress store (WP1.3). Saves the learner's events in the browser.
 *
 * - No login, ever: progress works from the first click.
 * - Two profiles: `mine` (the visitor's own events) and `sample` (a labeled
 *   sample dataset, never stored). Viewing the sample never touches `mine`.
 * - Storage can be missing, full or blocked (private mode, school policies).
 *   Every access is wrapped; the store falls back to memory and keeps working.
 * - Export/import codes move progress between devices.
 */
import { z } from "zod";
import { ProgressEvent } from "./contracts/events";
import { mergeProgress } from "./account-data";

export const STORAGE_KEY = "progress:v1";
/** Where unreadable saved progress is kept, untouched, before anything overwrites it. */
export const BACKUP_KEY = "progress:v1:unreadable";
export const SCHEMA_VERSION = 1;

export type ProfileId = "mine" | "sample";

const Persisted = z.strictObject({
  version: z.literal(SCHEMA_VERSION),
  active: z.enum(["mine", "sample"]),
  events: z.array(ProgressEvent),
});
type Persisted = z.infer<typeof Persisted>;

/** The subset of the Web Storage API the store needs. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface ProgressStore {
  /** null is the original guest history; authenticated owners have isolated caches. */
  owner(): string | null;
  setOwner(owner: string | null): void;
  guestEvents(): readonly ProgressEvent[];
  /** Merge validated cloud events without replacing newer local answers. */
  mergeEvents(events: readonly ProgressEvent[]): void;
  /** Events of the active profile. */
  events(): readonly ProgressEvent[];
  /** The learner's own events, whichever profile is shown. */
  mineEvents(): readonly ProgressEvent[];
  active(): ProfileId;
  setActive(profile: ProfileId): void;
  /** Always records into `mine`, even while the sample is shown. */
  record(event: ProgressEvent): void;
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

function read(storage: StorageLike | undefined, key = STORAGE_KEY): Persisted {
  if (!storage) return emptyState();
  let raw: string | null;
  try {
    raw = storage.getItem(key);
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
    const backupKey = key === STORAGE_KEY ? BACKUP_KEY : `${key}:unreadable`;
    if (storage.getItem(backupKey) === null) storage.setItem(backupKey, raw);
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
}): ProgressStore {
  const { storage, sampleEvents = [] } = options;
  let state = read(storage);
  let owner: string | null = null;
  let storageKey = STORAGE_KEY;
  const cached = new Map<string, Persisted>();
  const listeners = new Set<() => void>();

  function notify() {
    for (const listener of listeners) listener();
  }

  /** Applies a change on top of the latest saved state, so tabs don't overwrite each other. */
  function commit(change: (current: Persisted) => Persisted) {
    const next = change(storage ? latest() : state);
    state = next;
    if (storage) {
      try {
        storage.setItem(storageKey, JSON.stringify(state));
      } catch {
        // Storage full or blocked: keep working in memory.
      }
    }
    notify();
  }

  /** The saved state, unless storage is unreadable; then what this tab already has. */
  function latest(): Persisted {
    try {
      if (!storage?.getItem(storageKey)) return state;
    } catch {
      return state;
    }
    return read(storage, storageKey);
  }

  return {
    owner: () => owner,
    setOwner: (nextOwner) => {
      if (nextOwner !== null) z.uuid().parse(nextOwner);
      if (nextOwner === owner) return;
      cached.set(storageKey, state);
      owner = nextOwner;
      storageKey = owner === null ? STORAGE_KEY : `${STORAGE_KEY}:account:${owner}`;
      let saved: string | null = null;
      try { saved = storage?.getItem(storageKey) ?? null; } catch { /* Use the in-memory cache. */ }
      state = saved ? read(storage, storageKey) : cached.get(storageKey) ?? emptyState();
      notify();
    },
    guestEvents: () => owner === null ? state.events : read(storage).events.length > 0 ? read(storage).events : cached.get(STORAGE_KEY)?.events ?? [],
    mergeEvents: (events) => {
      // Validate the entire batch before touching either persisted or in-memory state.
      const valid = events.map((event) => ProgressEvent.parse(event));
      const combined = mergeProgress(latest().events, valid);
      if (JSON.stringify(combined) === JSON.stringify(state.events)) return;
      commit((current) => ({ ...current, events: mergeProgress(current.events, valid) }));
    },
    events: () => (state.active === "sample" ? sampleEvents : state.events),
    mineEvents: () => state.events,
    active: () => state.active,
    setActive: (profile) => commit((current) => ({ ...current, active: profile })),
    record: (event) => {
      const valid = ProgressEvent.parse(event);
      commit((current) => ({ ...current, events: [...current.events, valid] }));
    },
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
      commit((current) => ({ ...current, active: "mine", events: owner === null ? parsed.data.events : mergeProgress(current.events, parsed.data.events) }));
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
