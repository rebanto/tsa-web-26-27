/**
 * The engine in the browser, loaded lazily so it never counts against a
 * page's up-front JavaScript: the catalog comes from /engine-catalog.json
 * (or, on /start/, the inline `engine-catalog` script that also carries the
 * placement items), and the engine code from a dynamic import. Until both
 * arrive everything returns null and callers keep the plain course order;
 * then every subscriber is told once and re-renders.
 *
 * The timeline is recomputed only when the saved history changes.
 */
import { useSyncExternalStore } from "react";
import type { ProgressEvent } from "../contracts/events";
import { getClientStore } from "../client-store";
import type { EngineCatalog } from "./catalog";
import type { Timeline } from "./timeline";

type TimelineModule = typeof import("./timeline");
let catalog: EngineCatalog | null = null;
let engine: TimelineModule | null = null;
let loading = false;
const ready = new Set<() => void>();

function inlineCatalog(): EngineCatalog | null {
  const text = document.getElementById("engine-catalog")?.textContent;
  try {
    return text ? (JSON.parse(text) as EngineCatalog) : null;
  } catch {
    return null;
  }
}

function load(): void {
  if (loading || typeof window === "undefined") return;
  loading = true;
  const inline = inlineCatalog();
  const data = inline
    ? Promise.resolve(inline)
    : fetch("/engine-catalog.json").then((r) => (r.ok ? (r.json() as Promise<EngineCatalog>) : null)).catch(() => null);
  void Promise.all([data, import("./timeline")]).then(([c, m]) => {
    if (!c) return;
    catalog = c;
    engine = m;
    for (const notify of ready) notify();
  }).catch(() => {
    // Offline or blocked: the site keeps the plain course order.
  });
}

/** Calls `notify` once the engine has loaded (starting the load if needed). */
export function onEngineReady(notify: () => void): () => void {
  ready.add(notify);
  load();
  if (engine && catalog) notify();
  return () => ready.delete(notify);
}

/** The catalog: on /start/ right away (inline), elsewhere once loaded. */
export function pageCatalog(): EngineCatalog | null {
  if (typeof document === "undefined") return null;
  if (!catalog) {
    catalog = inlineCatalog();
    load();
  }
  return catalog;
}

export type EngineView = Timeline & { catalog: EngineCatalog };
let memo: { events: readonly ProgressEvent[]; result: EngineView } | null = null;

/** The timeline for a history (memoized on the events array the store hands out), or null until loaded. */
export function engineTimeline(events: readonly ProgressEvent[]): EngineView | null {
  if (typeof window === "undefined") return null;
  if (!engine || !catalog) {
    load();
    return null;
  }
  if (memo?.events === events) return memo.result;
  memo = { events, result: { ...engine.timeline(catalog, events), catalog } };
  return memo.result;
}

const subscribe = (notify: () => void) => {
  const offStore = getClientStore().subscribe(notify);
  const offReady = onEngineReady(notify);
  return () => { offStore(); offReady(); };
};
const mine = () => getClientStore().mineEvents();

/** The learner's own timeline, live. Null on the server, during hydration and until the engine loads. */
export function useEngine(): EngineView | null {
  return useSyncExternalStore(subscribe, () => engineTimeline(mine()), () => null);
}

/** True once the engine has loaded (never during server render or hydration). */
export function useEngineReady(): boolean {
  return useSyncExternalStore(subscribe, () => engine !== null && catalog !== null, () => false);
}
