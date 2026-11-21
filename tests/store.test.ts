import { describe, expect, it } from "vitest";
import { createStore, STORAGE_KEY, type StorageLike } from "../src/core/store";
import { calibration, completion, firstAnswers, totalXp } from "../src/core/selectors";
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
    expect(totalXp(sampleProgressEvents)).toBe(98 + 54 + 77 + 77);
  });

  it("counts completion out of shipped lessons only", () => {
    const shipped = [
      { id: "sample-fundamentals", section: "fundamentals" as const },
      { id: "other", section: "fundamentals" as const },
    ];
    const result = completion(sampleProgressEvents, shipped);
    expect(result.fundamentals).toEqual({ done: 1, total: 2 });
    expect(result.tools).toEqual({ done: 0, total: 0 });
  });

  it("buckets calibration by confidence level", () => {
    const buckets = calibration([
      { confidence: 0.95, correct: true },
      { confidence: 0.95, correct: false },
      { confidence: 0.5, correct: true },
    ]);
    expect(buckets).toEqual([
      { confidence: 0.5, n: 1, correct: 1, accuracy: 1 },
      { confidence: 0.75, n: 0, correct: 0, accuracy: null },
      { confidence: 0.95, n: 2, correct: 1, accuracy: 0.5 },
    ]);
  });
});
