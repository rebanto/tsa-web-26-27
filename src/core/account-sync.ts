import type { ProgressStore } from "./store";
import type { ProgressEvent } from "./contracts/events";

export interface ProgressTransport {
  load(userId: string): Promise<readonly ProgressEvent[]>;
  append(userId: string, events: readonly ProgressEvent[]): Promise<void>;
}

/** Each await is an account boundary. A stale response must never enter another history. */
export async function syncProgress(
  store: ProgressStore,
  transport: ProgressTransport,
  userId: string,
  isCurrent: () => boolean,
): Promise<boolean> {
  const current = () => isCurrent() && store.owner() === userId;
  if (!current()) return false;
  const remote = await transport.load(userId);
  if (!current()) return false;
  store.mergeEvents(remote);
  const snapshot = [...store.mineEvents()];
  await transport.append(userId, snapshot);
  return current();
}
