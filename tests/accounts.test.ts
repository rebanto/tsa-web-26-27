/** Optional accounts: merging, per-account isolation and stale-sync protection. */
import { describe, expect, it } from "vitest";
import { createStore, STORAGE_KEY, type StorageLike } from "../src/core/store";
import { eventKey, mergeProgress } from "../src/core/account-data";
import { syncProgress, type ProgressTransport } from "../src/core/account-sync";
import type { ProgressEvent } from "../src/core/contracts/events";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

function memoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}
const answer = (checkId: string, at: number, correct = true): ProgressEvent => ({
  type: "check.answered", at, lessonId: "lesson-a", checkId, correct,
});

describe("mergeProgress", () => {
  it("keeps distinct attempts, drops exact copies, and ignores key order", () => {
    const one = answer("c1", 1);
    const reordered = { correct: true, checkId: "c1", lessonId: "lesson-a", at: 1, type: "check.answered" } as ProgressEvent;
    expect(eventKey(one)).toBe(eventKey(reordered));
    const merged = mergeProgress([one, answer("c2", 3)], [reordered, answer("c1", 2, false)]);
    expect(merged.map((e) => e.type === "check.answered" && `${e.checkId}@${e.at}`)).toEqual(["c1@1", "c1@2", "c2@3"]);
  });
});

describe("store owners", () => {
  it("gives each account its own history and restores the guest history on sign-out", () => {
    const storage = memoryStorage();
    const store = createStore({ storage });
    store.record(answer("guest", 1));
    store.setOwner(A);
    expect(store.mineEvents()).toEqual([]);
    store.record(answer("a-only", 2));
    expect(storage.data.has(`${STORAGE_KEY}:account:${A}`)).toBe(true);
    store.setOwner(B);
    expect(store.mineEvents()).toEqual([]);
    store.setOwner(null);
    expect(store.mineEvents().map((e) => e.type === "check.answered" && e.checkId)).toEqual(["guest"]);
    store.setOwner(A);
    expect(store.mineEvents().map((e) => e.type === "check.answered" && e.checkId)).toEqual(["a-only"]);
    expect(store.guestEvents().map((e) => e.type === "check.answered" && e.checkId)).toEqual(["guest"]);
  });

  it("rejects an owner id that isn't a UUID", () => {
    expect(() => createStore({}).setOwner("not-a-user")).toThrow();
  });

  it("rejects a whole cloud batch if any event is invalid, without changing anything", () => {
    const store = createStore({});
    store.setOwner(A);
    store.record(answer("kept", 1));
    expect(() => store.mergeEvents([answer("ok", 2), { type: "nope" } as unknown as ProgressEvent])).toThrow();
    expect(store.mineEvents()).toHaveLength(1);
  });
});

describe("syncProgress", () => {
  function fakeTransport(remote: ProgressEvent[]): ProgressTransport & { uploaded: ProgressEvent[][] } {
    const uploaded: ProgressEvent[][] = [];
    return { uploaded, load: async () => remote, append: async (_user, events) => void uploaded.push([...events]) };
  }

  it("merges remote history in and uploads the union", async () => {
    const store = createStore({});
    store.setOwner(A);
    store.record(answer("local", 2));
    const transport = fakeTransport([answer("remote", 1)]);
    expect(await syncProgress(store, transport, A, () => true)).toBe(true);
    expect(store.mineEvents()).toHaveLength(2);
    expect(transport.uploaded[0]).toHaveLength(2);
  });

  it("drops a response that arrives after the learner switched accounts", async () => {
    const store = createStore({});
    store.setOwner(A);
    let release!: () => void;
    const transport: ProgressTransport = {
      load: () => new Promise((resolve) => { release = () => resolve([answer("a-remote", 1)]); }),
      append: async () => { throw new Error("must not upload"); },
    };
    const pending = syncProgress(store, transport, A, () => true);
    store.setOwner(B);
    release();
    expect(await pending).toBe(false);
    expect(store.mineEvents()).toEqual([]);
  });
});
