/**
 * Browser singleton wrapper around WP1's ProgressStore (`src/core/store.ts`) plus
 * the `Highlight AI Examples` toggle state shared with Base/Footer.
 */
import { useSyncExternalStore } from "react";
import { browserStorage, createStore, STORAGE_KEY, type ProgressStore, type ProfileId } from "./store";
import type { ProgressEvent } from "./contracts/events";
import { sampleStudentEvents } from "../fixtures/sample-progress";
import { writeQuestChoices } from "./quest-storage";

let browserStore: ProgressStore | null = null;
let canSaveProgress = false;
const memoryStore = createStore({ sampleEvents: sampleStudentEvents });

export function getClientStore(): ProgressStore {
  if (typeof window === "undefined") {
    return memoryStore;
  }
  if (!browserStore) {
    const storage = browserStorage();
    canSaveProgress = storage !== undefined;
    const demoData = document.getElementById("demo-progress")?.textContent;
    const store = createStore({ storage, sampleEvents: sampleStudentEvents, demoEvents: demoData ? JSON.parse(demoData) : undefined });
    // Another tab saved progress: pick it up so this tab neither shows stale
    // numbers nor writes over the newer history.
    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY || event.key === null) store.refresh();
    });
    const progressPage = window.location.pathname.replace(/\/$/, "") === "/profile";
    let profile: ProfileId = progressPage && new URLSearchParams(location.search).get("profile") === "sample" ? "sample" : "mine";
    const listeners = new Set<() => void>();
    const setActive = (next: ProfileId) => {
      if (!progressPage || next === profile) return;
      profile = next;
      const url = new URL(location.href);
      if (next === "sample") url.searchParams.set("profile", "sample");
      else url.searchParams.delete("profile");
      history.replaceState(history.state, "", url);
      for (const notify of listeners) notify();
    };
    browserStore = {
      ...store, active: () => profile, setActive,
      events: () => profile === "sample" ? sampleStudentEvents : store.mineEvents(),
      importCode(code) { store.importCode(code); setActive("mine"); },
      resetAccount(demo) {
        writeQuestChoices(null);
        store.resetAccount(demo);
        setActive("mine");
      },
      subscribe(notify) {
        listeners.add(notify);
        const unsubscribe = store.subscribe(notify);
        return () => { listeners.delete(notify); unsubscribe(); };
      },
    };
  }
  return browserStore;
}

const subscribeToStore = (notify: () => void) => getClientStore().subscribe(notify);

export function useMineProgressEvents(initialEvents = memoryStore.mineEvents()): readonly ProgressEvent[] {
  return useSyncExternalStore(subscribeToStore, () => getClientStore().mineEvents(), () => initialEvents);
}

export function useCanSaveProgress(): boolean {
  return useSyncExternalStore(subscribeToStore, () => canSaveProgress, () => true);
}

const EMPTY_EVENTS: readonly ProgressEvent[] = [];

export function useDemoAccount(): boolean {
  return useSyncExternalStore(subscribeToStore, () => getClientStore().isDemo(), () => true);
}

export function useProgressEvents(initialEvents = EMPTY_EVENTS): {
  events: readonly ProgressEvent[];
  activeProfile: "mine" | "sample";
  store: ProgressStore;
} {
  const store = getClientStore();
  const events = useSyncExternalStore(
    (onStoreChange) => store.subscribe(onStoreChange),
    () => store.events(),
    () => initialEvents,
  );
  const activeProfile = useSyncExternalStore(
    (onStoreChange) => store.subscribe(onStoreChange),
    () => store.active(),
    () => "mine" as const,
  );
  return { events, activeProfile, store };
}

// --- Highlight AI Examples toggle ---

let highlightAi = false;
const highlightListeners = new Set<() => void>();

export function setHighlightAi(next: boolean): void {
  highlightAi = next;
  if (typeof document !== "undefined") {
    if (next) {
      document.documentElement.setAttribute("data-highlight-ai", "true");
    } else {
      document.documentElement.removeAttribute("data-highlight-ai");
    }
  }
  for (const listener of highlightListeners) listener();
}

export function useHighlightAi(): [boolean, (next: boolean) => void] {
  const value = useSyncExternalStore(
    (cb) => {
      highlightListeners.add(cb);
      return () => highlightListeners.delete(cb);
    },
    () => highlightAi,
    () => false,
  );
  return [value, setHighlightAi];
}
