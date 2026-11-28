import { describe, expect, it, vi } from "vitest";
import { BACKUP_KEY, createStore, STORAGE_KEY, type StorageLike } from "../src/core/store";
import { completion, firstAnswers, totalXp } from "../src/core/selectors";
import { sampleProgressEvents } from "../src/fixtures/sample-progress";
import type { ProgressEvent } from "../src/core/contracts/events";

function memoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

const answer = (checkId: string, confidence: 0.5 | 0.75 | 0.95, correct: boolean, at = 0): ProgressEvent => ({
  type: "check.answered",
  at,
  lessonId: "lesson-a",
  checkId,
  confidence,
  correct,
});

describe("progress store", () => {
  it("keeps both tabs' answers when two tabs share storage", () => {
    const storage = memoryStorage();
    const tabA = createStore({ storage });
    const tabB = createStore({ storage });
    tabA.record(answer("from-a", 0.75, true, 1));
    tabB.record(answer("from-b", 0.75, true, 2));
    expect(createStore({ storage }).events().map((e) => e.type === "check.answered" && e.checkId)).toEqual(["from-a", "from-b"]);
  });

  it("re-reads saved progress only when another tab changed it", () => {
    const storage = memoryStorage();
    const tabA = createStore({ storage });
    const tabB = createStore({ storage });
    tabA.record(answer("a-1", 0.75, true, 1));
    const parse = vi.spyOn(JSON, "parse");
    try {
      // Storage still holds what tab A wrote, so tab A doesn't parse it again.
      tabA.record(answer("a-2", 0.75, true, 2));
      tabA.setActive("sample");
      tabA.setActive("mine");
      expect(parse).not.toHaveBeenCalled();
      // Tab B has never seen tab A's writes and must read them before saving.
      tabB.record(answer("b-1", 0.75, true, 3));
      expect(parse).toHaveBeenCalled();
    } finally {
      parse.mockRestore();
    }
    tabA.record(answer("a-3", 0.75, true, 4));
    const ids = (events: readonly ProgressEvent[]) => events.map((e) => e.type === "check.answered" && e.checkId);
    expect(ids(tabA.events())).toEqual(["a-1", "a-2", "b-1", "a-3"]);
    expect(ids(createStore({ storage }).events())).toEqual(["a-1", "a-2", "b-1", "a-3"]);
  });

  it("refreshes from storage and notifies only when another tab changed it", () => {
    const storage = memoryStorage();
    const tabA = createStore({ storage });
    const tabB = createStore({ storage });
    const notify = vi.fn();
    tabB.subscribe(notify);
    tabB.refresh();
    expect(notify).not.toHaveBeenCalled();
    tabA.record(answer("from-a", 0.75, true));
    tabB.refresh();
    expect(notify).toHaveBeenCalledTimes(1);
    expect(tabB.events()).toHaveLength(1);
  });

  it("backs up unreadable saved progress and recovers the valid events", () => {
    const storage = memoryStorage();
    const good = answer("good", 0.75, true);
    const raw = JSON.stringify({ version: 1, active: "mine", events: [good, { type: "not-an-event" }] });
    storage.setItem(STORAGE_KEY, raw);
    const store = createStore({ storage });
    expect(store.events()).toEqual([good]);
    expect(storage.getItem(BACKUP_KEY)).toBe(raw);
    store.record(answer("next", 0.5, false));
    expect(storage.getItem(BACKUP_KEY)).toBe(raw);
    expect(createStore({ storage }).events()).toHaveLength(2);
  });

  it("reports the learner's own events while the sample is shown", () => {
    const store = createStore({ sampleEvents: sampleProgressEvents });
    const own = answer("mine", 0.95, true);
    store.record(own);
    store.setActive("sample");
    expect(store.events()).toBe(sampleProgressEvents);
    expect(store.mineEvents()).toEqual([own]);
  });

  it("rejects corrupted UTF-8 without changing saved progress or the active profile", () => {
    const storage = memoryStorage();
    const store = createStore({ storage, sampleEvents: sampleProgressEvents });
    store.record(answer("mine", 0.75, true));
    store.setActive("sample");
    const before = storage.getItem(STORAGE_KEY);
    const notify = vi.fn();
    store.subscribe(notify);
    const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, events: [{
      type: "ethics.ruling", at: 0, lessonId: "case-a", checkId: "call-a",
      lenses: ["consent"], initialCall: "café", finalCall: "café",
    }] }));
    const accent = bytes.indexOf(0xc3);
    expect(accent).toBeGreaterThan(-1);
    bytes[accent + 1] = 0x28; // Invalid UTF-8 continuation, still inside a JSON string.
    const damaged = btoa(String.fromCharCode(...bytes));
    expect(() => store.importCode(damaged)).toThrow();
    expect(store.active()).toBe("sample");
    expect(storage.getItem(STORAGE_KEY)).toBe(before);
    expect(notify).not.toHaveBeenCalled();
  });

  it("exports the learner's own history while displaying sample progress", () => {
    const store = createStore({ sampleEvents: sampleProgressEvents });
    const own = answer("mine", 0.95, true);
    store.record(own);
    store.setActive("sample");
    const restored = createStore({});
    restored.importCode(store.exportCode());
    expect(restored.events()).toEqual([own]);
    expect(restored.active()).toBe("mine");
  });

  it("does not save or notify when an invalid event is rejected", () => {
    const storage = memoryStorage();
    const store = createStore({ storage });
    const notify = vi.fn();
    store.subscribe(notify);
    expect(() => store.record({ ...answer("invalid", 0.95, true), confidence: 0.99 } as unknown as ProgressEvent)).toThrow();
    expect(store.events()).toEqual([]);
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
    expect(notify).not.toHaveBeenCalled();
  });
  it("persists events and reloads them", () => {
    const storage = memoryStorage();
    createStore({ storage }).record(answer("c1", 0.75, true));
    expect(createStore({ storage }).events()).toHaveLength(1);
  });

  it("keeps working when storage throws", () => {
    const broken: StorageLike = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    const store = createStore({ storage: broken });
    store.record(answer("c1", 0.5, true));
    expect(store.events()).toHaveLength(1);
  });

  it("ignores corrupt saved data instead of crashing", () => {
    const storage = memoryStorage();
    storage.data.set(STORAGE_KEY, "{not json");
    expect(createStore({ storage }).events()).toEqual([]);
  });

  it("shows the sample without touching the visitor's own progress", () => {
    const storage = memoryStorage();
    const store = createStore({ storage, sampleEvents: sampleProgressEvents });
    store.record(answer("mine-1", 0.95, true));
    store.setActive("sample");
    expect(store.events()).toBe(sampleProgressEvents);
    store.record(answer("mine-2", 0.5, false)); // clicks while viewing the sample still count as yours
    store.setActive("mine");
    expect(store.events().map((e) => (e.type === "check.answered" ? e.checkId : ""))).toEqual(["mine-1", "mine-2"]);
  });

  it("round-trips progress through an export code", () => {
    const a = createStore({ storage: memoryStorage() });
    a.record(answer("c1", 0.75, false));
    const b = createStore({ storage: memoryStorage() });
    b.importCode(a.exportCode());
    expect(b.events()).toEqual(a.events());
  });

  it("keeps profile edits local through reloads and progress transfers", () => {
    const storage = memoryStorage();
    const event = answer("legacy", 0.75, true, 10);
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, active: "mine", events: [event] }));
    const store = createStore({ storage });
    const identity = { name: "Ada", color: "Ink", avatar: "Book" } as const;
    store.saveIdentity(identity);
    const reloaded = createStore({ storage });
    expect(reloaded.identity()).toEqual(identity);
    expect(reloaded.joinedAt()).toBe(10);
    expect(reloaded.mineEvents()).toEqual([event]);
    const receivingDevice = createStore({});
    receivingDevice.importCode(store.exportCode());
    expect(receivingDevice.mineEvents()).toEqual([event]);
    expect(receivingDevice.identity()).toBeUndefined();
    reloaded.resetAccount(false);
    expect(reloaded.identity()).toBeUndefined();
    expect(reloaded.mineEvents()).toEqual([]);
  });

  it("rejects a damaged code", () => {
    const store = createStore({ storage: memoryStorage() });
    expect(() => store.importCode("not-a-code")).toThrow();
  });
});

describe("selectors", () => {
  it("counts only the first answer to each check", () => {
    const events = [answer("c1", 0.95, false, 1), answer("c1", 0.95, true, 2)];
    expect(firstAnswers(events)).toHaveLength(1);
    expect(totalXp(events)).toBe(0);
  });

  it("adds flat XP per ethics ruling", () => {
    expect(totalXp(sampleProgressEvents)).toBe(9 * 100 + 1 * 77);
  });

  it("counts completion out of shipped lessons only", () => {
    const shipped = [
      { id: "f1-rules-learned-eras", section: "fundamentals" as const },
      { id: "other", section: "fundamentals" as const },
    ];
    const result = completion(sampleProgressEvents, shipped);
    expect(result.fundamentals).toEqual({ done: 1, total: 2 });
    expect(result.tools).toEqual({ done: 0, total: 0 });
  });
});

// Calibration was retired on 2026-11-25. Answers saved before then carry a
// `confidence` value; they must keep loading, exporting and importing unchanged.
describe("compatible progress", () => {
  it("keeps old v1 history with saved confidence and round-trips it alongside new answers", () => {
    const storage = memoryStorage();
    const legacy = answer("legacy", 0.75, false);
    storage.data.set(STORAGE_KEY, JSON.stringify({ version: 1, active: "mine", events: [legacy] }));
    const a = createStore({ storage });
    a.record({ type: "check.answered", at: 1, lessonId: "lesson-a", checkId: "ordinary", correct: true });
    a.record({ type: "check.answered", at: 2, lessonId: "lesson-a", checkId: "third", confidence: 0.3333333333333333, correct: false });
    const b = createStore({ storage: memoryStorage() });
    b.importCode(a.exportCode());
    expect(b.events()).toEqual(a.events());
    expect(createStore({ storage }).events()).toEqual(a.events());
    expect(b.events()[0]).toEqual(legacy);
    expect(totalXp(b.events())).toBe(100);
  });

  it("does not let a saved confidence change XP", () => {
    for (const confidence of [0.25, 0.3333333333333333, 0.5, 0.75, 0.95, undefined] as const) {
      const event = { type: "check.answered" as const, at: 0, lessonId: "a", checkId: "b", confidence, correct: false };
      expect(totalXp([event])).toBe(0);
      expect(totalXp([{ ...event, correct: true }])).toBe(100);
    }
  });

  it("counts only first answers, whether or not they were saved with a confidence", () => {
    const events: ProgressEvent[] = [
      answer("repeat", 0.95, false, 0),
      answer("repeat", 0.5, true, 1),
      { type: "check.answered", at: 2, lessonId: "a", checkId: "ordinary", correct: true },
      answer("ordinary", 0.95, true, 3),
    ];
    expect(firstAnswers(events).map((a) => [a.checkId, a.correct])).toEqual([["repeat", false], ["ordinary", true]]);
    expect(totalXp(events)).toBe(100);
  });

  it("awards ethics completion once regardless of revised positions", () => {
    const ruling = sampleProgressEvents.find((e) => e.type === "ethics.ruling")!;
    expect(totalXp([ruling, { ...ruling, at: ruling.at + 1 }])).toBe(77);
  });
});
