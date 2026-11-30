/**
 * The engine in the browser. Every page embeds the catalog as JSON
 * (EngineData.astro, id `engine-catalog`); this reads it once and keeps the
 * latest timeline, recomputed only when the saved history changes. Without
 * the catalog (tests, a page without the shell) everything returns null and
 * callers keep the plain course order.
 */
import { useSyncExternalStore } from "react";
import type { ProgressEvent } from "../contracts/events";
import { getClientStore } from "../client-store";
import type { EngineCatalog } from "./catalog";
import { timeline, type Timeline } from "./timeline";

let catalog: EngineCatalog | null | undefined;

export function pageCatalog(): EngineCatalog | null {
  if (typeof document === "undefined") return null;
  if (catalog === undefined) {
    const text = document.getElementById("engine-catalog")?.textContent;
    try {
      catalog = text ? (JSON.parse(text) as EngineCatalog) : null;
    } catch {
      catalog = null;
    }
  }
  return catalog;
}

export type EngineView = Timeline & { catalog: EngineCatalog };
let memo: { events: readonly ProgressEvent[]; result: EngineView } | null = null;

/** The timeline for a history (memoized on the events array the store hands out). */
export function engineTimeline(events: readonly ProgressEvent[]): EngineView | null {
  const c = pageCatalog();
  if (!c) return null;
  if (memo?.events === events) return memo.result;
  memo = { events, result: { ...timeline(c, events), catalog: c } };
  return memo.result;
}

const subscribe = (notify: () => void) => getClientStore().subscribe(notify);
const mine = () => getClientStore().mineEvents();

/** The learner's own timeline, live. Null on the server and before hydration. */
export function useEngine(): EngineView | null {
  return useSyncExternalStore(subscribe, () => engineTimeline(mine()), () => null);
}
