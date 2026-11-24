import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import "../src/checks";
import { Check } from "../src/core/contracts/checks";
import { ProgressEvent } from "../src/core/contracts/events";
import type { Confidence, Section } from "../src/core/contracts/vocab";
import {
  fixedInRound,
  pickPracticeRound,
  practiceAnswers,
  practicePool,
  practiceRecord,
  practiceStatus,
  ROUND_SIZE,
} from "../src/core/practice";
import { calibration, completion, factualRevealSummary, firstAnswers, totalXp, xpBreakdown } from "../src/core/selectors";
import { badges } from "../src/core/badges";
import { createStore, type StorageLike } from "../src/core/store";
import { FactualReveal } from "../src/components/checks/LessonChecks";
import { PracticeMode } from "../src/components/checks/practice-mode";

const item = (checkId: string, lessonId: string, section: Section) => ({ checkId, lessonId, section });

const answer = (checkId: string, at: number, correct: boolean, confidence?: Confidence): ProgressEvent => ({
  type: "check.answered",
  at,
  lessonId: `lesson-${checkId[0]}`,
  checkId,
  correct,
  ...(confidence ? { confidence } : {}),
});

const practice = (checkId: string, at: number, round: number, correct: boolean, confidence: Confidence = 0.75): ProgressEvent => ({
  type: "practice.answered",
  at,
  round,
  lessonId: `lesson-${checkId[0]}`,
  checkId,
  confidence,
  correct,
});

// a*, b* are Fundamentals lessons; t* is Tools.
const candidates = [
  item("a1", "lesson-a", "fundamentals"),
  item("a2", "lesson-a", "fundamentals"),
  item("b1", "lesson-b", "fundamentals"),
  item("b2", "lesson-b", "fundamentals"),
  item("t1", "lesson-t", "tools"),
  item("t2", "lesson-t", "tools"),
  item("t3", "lesson-t", "tools"),
];

describe("practice pool", () => {
  it("only uses checks you've answered in their lesson", () => {
    const events = [answer("a1", 1, true), answer("t1", 2, false)];
    expect(practicePool(candidates, events).map((c) => c.checkId)).toEqual(["a1", "t1"]);
  });

  it("never counts a practice answer as having met the check", () => {
    const events = [practice("a1", 1, 1, true)];
    expect(practicePool(candidates, events)).toEqual([]);
    expect(pickPracticeRound(candidates, events, { seed: 1 })).toEqual([]);
  });
});

describe("practice status", () => {
  it("is missed when the lesson's first answer was wrong, even after a right retry", () => {
    const events = [answer("a1", 1, false), answer("a1", 2, true)];
    expect(practiceStatus("a1", events)).toEqual({ reason: "missed", lastPracticedAt: null });
  });

  it("is fresh when right in the lesson and not practiced", () => {
    expect(practiceStatus("a1", [answer("a1", 1, true)]).reason).toBe("fresh");
  });

  it("follows the latest practice try once practiced", () => {
    const base = [answer("a1", 1, false)];
    expect(practiceStatus("a1", [...base, practice("a1", 5, 4, true)])).toEqual({ reason: "review", lastPracticedAt: 5 });
    expect(practiceStatus("a1", [...base, practice("a1", 5, 4, true), practice("a1", 9, 8, false)]).reason).toBe("missed");
  });
});

describe("picking a round", () => {
  const allAnswered = candidates.map((c, i) => answer(c.checkId, i + 1, true));

  it(`holds at most ${ROUND_SIZE} items and never repeats one`, () => {
    const round = pickPracticeRound(candidates, allAnswered, { seed: 7 });
    expect(round).toHaveLength(ROUND_SIZE);
    expect(new Set(round.map((r) => r.checkId)).size).toBe(ROUND_SIZE);
  });

  it("is smaller when fewer checks are ready", () => {
    expect(pickPracticeRound(candidates, [answer("a1", 1, true), answer("t1", 2, true)], { seed: 1 })).toHaveLength(2);
  });

  it("puts missed checks first, then unpracticed, then the longest-ago reviews", () => {
    const events = [
      ...allAnswered.filter((e) => e.type === "check.answered" && !["b2", "t3"].includes(e.checkId)),
      answer("b2", 20, false), // missed in the lesson
      answer("t3", 21, true),
      practice("a1", 30, 30, true), // reviewed recently
      practice("a2", 25, 25, true), // reviewed longer ago
      practice("t3", 31, 30, false), // missed in practice
      practice("b1", 26, 25, true),
      practice("t1", 27, 25, true),
    ];
    const round = pickPracticeRound(candidates, events, { seed: 3, size: 7 }).map((r) => r.checkId);
    expect(new Set(round.slice(0, 2))).toEqual(new Set(["b2", "t3"]));
    expect(round[2]).toBe("t2"); // the only unpracticed one
    // Reviews: spread across sections first, then oldest first.
    expect(round.slice(3)).toEqual(["a2", "b1", "t1", "a1"]);
  });

  it("spreads a round across sections and lessons", () => {
    const round = pickPracticeRound(candidates, allAnswered, { seed: 11 });
    const sections = round.map((r) => r.section);
    expect(sections.filter((s) => s === "tools").length).toBeGreaterThanOrEqual(2);
    expect(sections.filter((s) => s === "fundamentals").length).toBeGreaterThanOrEqual(2);
    // No lesson appears twice before every lesson has appeared once.
    expect(new Set(round.slice(0, 3).map((r) => r.lessonId)).size).toBe(3);
  });

  it("is reproducible for a seed and varies between seeds", () => {
    const ids = (seed: number) => pickPracticeRound(candidates, allAnswered, { seed }).map((r) => r.checkId).join();
    expect(ids(42)).toBe(ids(42));
    const distinct = new Set([1, 2, 3, 4, 5, 6, 7, 8].map(ids));
    expect(distinct.size).toBeGreaterThan(1);
  });
});

describe("the practice record", () => {
  const events = [
    answer("a1", 1, false, 0.95),
    answer("t1", 2, true),
    practice("a1", 10, 10, true, 0.95),
    practice("a1", 11, 10, false, 0.25), // a second try in the same round: ignored
    practice("t1", 12, 10, false, 0.5),
    practice("a1", 20, 20, true, 0.95),
  ];

  it("keeps the first try at each item in each round", () => {
    expect(practiceAnswers(events).map((a) => [a.checkId, a.round])).toEqual([
      ["a1", 10],
      ["t1", 10],
      ["a1", 20],
    ]);
  });

  it("summarizes one round or every round, by confidence", () => {
    const round = practiceRecord(events, 10);
    expect(round).toMatchObject({ rounds: 1, answered: 2, correct: 1 });
    expect(round.buckets.find((b) => b.confidence === 0.95)).toMatchObject({ n: 1, correct: 1 });
    expect(round.buckets.find((b) => b.confidence === 0.25)?.n).toBe(0);
    const all = practiceRecord(events);
    expect(all).toMatchObject({ rounds: 2, answered: 3, correct: 2 });
    expect(all.buckets.find((b) => b.confidence === 0.95)).toMatchObject({ n: 2, correct: 2 });
  });

  it("names checks missed in the lesson and right in the round", () => {
    expect(fixedInRound(events, 10)).toEqual(["a1"]);
    expect(fixedInRound(events, 20)).toEqual(["a1"]);
  });
});

describe("practice changes nothing the lessons count", () => {
  const lessonEvents: ProgressEvent[] = [answer("a1", 1, false, 0.95), answer("t1", 2, true, 0.75)];
  const withPractice: ProgressEvent[] = [
    ...lessonEvents,
    ...Array.from({ length: 20 }, (_, i) => practice(i % 2 ? "a1" : "t1", 10 + i, 10 + i, true, 0.95)),
  ];
  const shipped = [{ id: "lesson-a", section: "fundamentals" as const }];

  it("earns no XP, however many rounds", () => {
    expect(totalXp(withPractice)).toBe(totalXp(lessonEvents));
    expect(xpBreakdown(withPractice)).toEqual(xpBreakdown(lessonEvents));
  });

  it("leaves Progress calibration and first answers alone", () => {
    expect(firstAnswers(withPractice)).toEqual(firstAnswers(lessonEvents));
    expect(calibration(firstAnswers(withPractice))).toEqual(calibration(firstAnswers(lessonEvents)));
  });

  it("never completes a lesson or earns a badge", () => {
    expect(completion(withPractice, shipped)).toEqual(completion(lessonEvents, shipped));
    const ctx = { lessonIds: ["lesson-a"] };
    expect(badges(withPractice, ctx)).toEqual(badges(lessonEvents, ctx));
  });

  it("shows no XP or Progress calibration in a practice reveal", () => {
    const check = Check.parse({
      id: "a1", type: "multiple-choice", payload: { options: ["A", "B"], answer: 0 },
      prompt: "Which?", explanation: "Because.", confidence: true,
    });
    const reveal = (inPractice: boolean) => {
      const node = createElement(FactualReveal, {
        check, correct: true, answer: "A", sources: [], answeredAt: 1, onNext: () => {}, nextLabel: "Next item",
      });
      const recorder = { record: () => 1 };
      return renderToStaticMarkup(inPractice ? createElement(PracticeMode.Provider, { value: recorder }, node) : node);
    };
    expect(reveal(true)).toContain("Practice: no XP");
    expect(reveal(true)).not.toContain("+100 XP");
    expect(reveal(true)).not.toContain("See your calibration");
    expect(reveal(false)).not.toContain("Practice: no XP");
  });

  it("does not report a practice answer as a first answer", () => {
    expect(factualRevealSummary(withPractice, "a1", 11)).toMatchObject({ first: false, xp: 0 });
  });
});

describe("practice.answered events", () => {
  const event = { type: "practice.answered", at: 5, round: 4, lessonId: "a", checkId: "b", confidence: 0.75, correct: true };

  it("parse through the progress contract", () => {
    expect(ProgressEvent.parse(event)).toEqual(event);
  });

  it("can't carry XP or an unsupported confidence, and need a round", () => {
    expect(ProgressEvent.safeParse({ ...event, xp: 100 }).success).toBe(false);
    expect(ProgressEvent.safeParse({ ...event, confidence: 0.99 }).success).toBe(false);
    const noRound: Record<string, unknown> = { ...event };
    delete noRound.round;
    expect(ProgressEvent.safeParse(noRound).success).toBe(false);
  });

  it("survive saving and a backup code", () => {
    const data = new Map<string, string>();
    const storage: StorageLike = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
    const store = createStore({ storage });
    store.record(ProgressEvent.parse(event));
    expect(createStore({ storage }).mineEvents()).toEqual([event]);
    const other = createStore({});
    other.importCode(store.exportCode());
    expect(other.mineEvents()).toEqual([event]);
  });
});
