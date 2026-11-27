import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "../scripts/lib/load-content";
import { badges } from "../src/core/badges";
import { ProgressEvent } from "../src/core/contracts/events";
import { DEMO_SCENARIOS, demoProgress } from "../src/core/demo-progress";
import { FACTUAL_CORRECT_XP, ETHICS_STEP_XP } from "../src/core/scoring";
import { completion, ethicsProfile, firstAnswers, firstRulings, xpBreakdown } from "../src/core/selectors";
import { createStore, STORAGE_KEY, type StorageLike } from "../src/core/store";

const { bundle, errors } = loadContent(resolve(__dirname, ".."));
const lessons = bundle.lessons.map((l) => l.data);
const shipped = lessons.filter((l) => l.status === "shipped");

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe("demo account seed", () => {
  it("loads real content", () => expect(errors).toEqual([]));

  it("is deterministic", () => {
    expect(demoProgress(lessons)).toEqual(demoProgress(lessons));
    expect(JSON.stringify(demoProgress(shipped))).toBe(JSON.stringify(demoProgress(shipped)));
  });

  it("answers only real checks, with valid events in time order", () => {
    const events = demoProgress(shipped);
    for (const event of events) expect(ProgressEvent.safeParse(event).success).toBe(true);
    expect(events.map((e) => e.at)).toEqual([...events.map((e) => e.at)].sort((a, b) => a - b));
    for (const scenario of DEMO_SCENARIOS) {
      const lesson = shipped.find((l) => l.id === scenario.lessonId);
      expect(lesson, `${scenario.lessonId} is shipped`).toBeDefined();
    }
  });

  it("grades each answer with the lesson's own answer key", () => {
    const events = demoProgress(shipped);
    for (const answer of events.filter((e) => e.type === "check.answered")) {
      const check = shipped.flatMap((l) => l.checks).find((c) => c.id === answer.checkId)!;
      const choice = DEMO_SCENARIOS.find((s) => s.lessonId === answer.lessonId)!.answers[answer.checkId];
      const payload = check.payload as { answer?: number; wrong?: number; items?: { bin: number }[] };
      const expected = check.type === "sort"
        ? payload.items!.every((item, i) => item.bin === (choice as number[])[i])
        : choice === (check.type === "multiple-choice" ? payload.answer : payload.wrong);
      expect(answer.correct, answer.checkId).toBe(expected);
    }
  });

  it("earns XP only through the scoring rules", () => {
    const events = demoProgress(shipped);
    const xp = xpBreakdown(events);
    const right = firstAnswers(events).filter((a) => a.correct).length;
    expect(xp.total).toBe(right * FACTUAL_CORRECT_XP + firstRulings(events).length * ETHICS_STEP_XP);
    expect(events.some((e) => "xp" in e)).toBe(false);
    // Some answers are wrong, so the total isn't the maximum.
    expect(firstAnswers(events).some((a) => !a.correct)).toBe(true);
  });

  it("finishes a lesson only after every one of its checks is answered", () => {
    const events = demoProgress(shipped);
    for (const done of events.filter((e) => e.type === "lesson.completed")) {
      const lesson = shipped.find((l) => l.id === done.lessonId)!;
      const answered = new Set(events.flatMap((e) => (e.type === "check.answered" || e.type === "ethics.ruling") && e.lessonId === lesson.id ? [e.checkId] : []));
      expect(lesson.checks.every((c) => answered.has(c.id)), lesson.id).toBe(true);
      expect(done.section).toBe(lesson.section);
    }
    expect(events.filter((e) => e.type === "lesson.completed").map((e) => e.lessonId)).not.toContain("f3-tokens-next-word");
  });

  it("shows progress in all three parts, a badge or two and an Ethics Profile", () => {
    const events = demoProgress(shipped);
    const counts = completion(events, shipped.map((l) => ({ id: l.id, section: l.section })));
    expect(counts.fundamentals.done).toBeGreaterThan(0);
    expect(counts.tools.done).toBeGreaterThan(0);
    expect(counts.ethics.done).toBeGreaterThan(0);
    const earned = badges(events, { lessonIds: shipped.map((l) => l.id) }).filter((b) => b.earned).map((b) => b.id);
    expect(earned.length).toBeGreaterThanOrEqual(1);
    expect(earned).toContain("open-mind");
    expect(ethicsProfile(events).rulings).toBeGreaterThan(0);
  });

  it("throws when a scenario no longer matches its lesson", () => {
    const f1 = shipped.find((l) => l.id === "f1-rules-learned-eras")!;
    const renamed = { ...f1, checks: f1.checks.map((c, i) => (i === 0 ? { ...c, id: "f1-check-renamed" } : c)) };
    expect(() => demoProgress([renamed])).toThrow(/no such check/);
  });
});

describe("demo account in the store", () => {
  const demoEvents = demoProgress(shipped);

  it("seeds an empty browser once, and seeding again changes nothing", () => {
    const storage = memoryStorage();
    const first = createStore({ storage, demoEvents });
    expect(first.isDemo()).toBe(true);
    expect(first.mineEvents()).toEqual(demoEvents);
    const saved = storage.data.get(STORAGE_KEY);
    first.record({ type: "check.answered", at: 1, lessonId: "f3-tokens-next-word", checkId: "f3-check-likely-true", correct: true });
    const again = createStore({ storage, demoEvents });
    expect(again.mineEvents()).toHaveLength(demoEvents.length + 1);
    expect(storage.data.get(STORAGE_KEY)).not.toBe(saved);
    expect(createStore({ storage, demoEvents }).mineEvents()).toEqual(again.mineEvents());
  });

  it("never replaces progress a browser already saved", () => {
    const existing = JSON.stringify({ version: 1, active: "mine", events: [{ type: "check.answered", at: 5, lessonId: "f1-rules-learned-eras", checkId: "f1-check-era", correct: false }] });
    const storage = memoryStorage({ [STORAGE_KEY]: existing });
    const store = createStore({ storage, demoEvents });
    expect(store.isDemo()).toBe(false);
    expect(store.mineEvents()).toHaveLength(1);
    expect(storage.data.get(STORAGE_KEY)).toBe(existing);
  });

  it("resets the demo, starts fresh as a guest, and stays a guest on reload", () => {
    const storage = memoryStorage();
    const store = createStore({ storage, demoEvents });
    store.resetAccount(false);
    expect(store.isDemo()).toBe(false);
    expect(store.mineEvents()).toEqual([]);
    expect(createStore({ storage, demoEvents }).mineEvents()).toEqual([]);
    store.resetAccount(true);
    expect(store.isDemo()).toBe(true);
    expect(store.mineEvents()).toEqual(demoEvents);
  });

  it("keeps the sample profile separate from the demo account", () => {
    const sample = [{ type: "badge.earned", at: 1, badgeId: "sample" } as const];
    const store = createStore({ storage: memoryStorage(), demoEvents, sampleEvents: sample });
    store.setActive("sample");
    expect(store.events()).toEqual(sample);
    expect(store.mineEvents()).toEqual(demoEvents);
  });

  it("works in memory when storage is blocked", () => {
    const store = createStore({ demoEvents });
    expect(store.isDemo()).toBe(true);
    expect(store.mineEvents()).toEqual(demoEvents);
  });
});
