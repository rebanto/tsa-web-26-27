/**
 * The demo account's starting history (browser-local, no server).
 *
 * A first visit opens signed in as "Demo Student" with this progress. It is
 * not a list of made-up totals: it is a fixed set of answer choices, replayed
 * against the real checks on this build. Each answer is graded against the
 * lesson's own answer key, a lesson counts as finished only once every check
 * has an answer (the same rule LessonChecks and CaseRuling use), and XP,
 * badges and the Ethics Profile are then derived by the usual selectors.
 *
 * The result is deterministic: the same lessons always give the same events.
 * A scenario that no longer matches its lesson (a check renamed or an option
 * removed) throws, so `npm test` and the build catch it.
 */
import { ProgressEvent } from "./contracts/events";
import type { Lens, Section } from "./contracts/vocab";
import type { LessonEntry } from "./validate";

type Ruling = { initial: number; final: number; lenses: Lens[] };
type Choice = number | number[] | Ruling;

interface Scenario {
  lessonId: string;
  /** Days after the demo account's first visit. */
  day: number;
  /** Chosen option per check id. A lesson with every check answered counts as finished. */
  answers: Record<string, Choice>;
}

/** The demo student's choices, in the order they were made. Right and wrong on purpose. */
export const DEMO_SCENARIOS: readonly Scenario[] = [
  { lessonId: "f1-rules-learned-eras", day: 0, answers: { "f1-check-era": 0, "f1-check-sort": [0, 1, 0, 1] } },
  // One wrong first answer, so not every badge comes for free.
  { lessonId: "f2-train-and-break", day: 0, answers: { "f2-check-wrong-labels": 0, "f2-check-overfit": 2 } },
  { lessonId: "t1-tool-guide", day: 1, answers: { "t1-check-biology": 0, "t1-check-none": 1, "t1-check-algebra": 1 } },
  {
    lessonId: "e3-air-canada",
    day: 1,
    answers: {
      // New evidence moved this call: that earns Open Mind.
      "e3-ruling-liability": { initial: 2, final: 0, lenses: ["benefits-costs", "verification"] },
      "e3-ruling-disclosure": { initial: 0, final: 0, lenses: ["disclosure", "verification"] },
    },
  },
  { lessonId: "t2-prompts-studying", day: 2, answers: { "t2-check-prompt-context": 1, "t2-check-recall": 2 } },
  {
    lessonId: "e1-false-accusations",
    day: 2,
    answers: {
      "e1-ruling-flag": { initial: 0, final: 0, lenses: ["verification", "consent"] },
      "e1-ruling-review": { initial: 1, final: 1, lenses: ["benefits-costs", "verification"] },
    },
  },
  // Started, not finished: one of two checks answered.
  { lessonId: "f3-tokens-next-word", day: 3, answers: { "f3-check-token-tax": 1 } },
  // A tagged wrong answer ("remembers the whole chat"): the engine adds a repair stop.
  { lessonId: "f4-context-window", day: 3, answers: { "f4-check-outside": 1 } },
];

/**
 * The demo student's intake (/start/): who they said they are, and their
 * placement answers. The engine builds the path from these, then adapts it
 * to the lesson answers above.
 */
export const DEMO_PROFILE = { grade: 10, pathway: "science", goals: ["how-it-works", "careers"], aiUse: "sometimes", coded: false, math: "ok" } as const;
export const DEMO_PLACEMENT: readonly { itemId: string; mechanism: string; correct: boolean }[] = [
  { itemId: "pl-rules-vs-learned-1", mechanism: "rules-vs-learned", correct: true },
  { itemId: "pl-learning-from-data-1", mechanism: "learning-from-data", correct: true },
  { itemId: "pl-tokens-1", mechanism: "tokens", correct: true },
  { itemId: "pl-next-token-probability-1", mechanism: "next-token-probability", correct: false },
  { itemId: "pl-tokens-2", mechanism: "tokens", correct: true },
];

export const DEMO_LESSON_IDS = DEMO_SCENARIOS.map((s) => s.lessonId);

/** The demo account's first visit (Nov 16, 2026, 3 PM UTC). Fixed so the seed is deterministic. */
export const DEMO_START = Date.UTC(2026, 10, 16, 15);
const DAY = 86_400_000;
const MINUTE = 60_000;

type LessonData = Pick<LessonEntry["data"], "id" | "section" | "checks">;

function grade(check: LessonData["checks"][number], choice: Choice, base: { at: number; lessonId: string; checkId: string }): ProgressEvent {
  const fail = (why: string): never => { throw new Error(`Demo answer for ${check.id} ${why}.`); };
  if (check.type === "ruling") {
    if (typeof choice !== "object" || Array.isArray(choice)) return fail("must be a ruling");
    const payload = check.payload as { options: string[]; newEvidence?: string };
    const initialCall = payload.options[choice.initial];
    // Without new evidence there is no second call: it stays the first one.
    const finalCall = payload.options[payload.newEvidence ? choice.final : choice.initial];
    if (!initialCall || !finalCall) return fail("picks an option that doesn't exist");
    if (choice.lenses.length === 0 || !choice.lenses.every((lens) => check.lenses?.includes(lens))) return fail("weighs a lens this ruling doesn't offer");
    return { ...base, type: "ethics.ruling", initialCall, finalCall, lenses: choice.lenses };
  }
  if (check.type === "sort") {
    const payload = check.payload as { bins: string[]; items: { bin: number }[] };
    if (!Array.isArray(choice) || choice.length !== payload.items.length || choice.some((bin) => !payload.bins[bin])) return fail("must place every item in a bin");
    return { ...base, type: "check.answered", correct: payload.items.every((item, i) => item.bin === choice[i]) };
  }
  if (typeof choice !== "number") return fail("must be one option");
  if (check.type === "multiple-choice") {
    const payload = check.payload as { options: string[]; answer: number };
    if (!payload.options[choice]) fail("picks an option that doesn't exist");
    return { ...base, type: "check.answered", correct: payload.answer === choice, choice };
  }
  if (check.type === "spot-the-misconception") {
    const payload = check.payload as { segments: string[]; wrong: number };
    if (!payload.segments[choice]) fail("picks a segment that doesn't exist");
    return { ...base, type: "check.answered", correct: payload.wrong === choice };
  }
  return fail(`uses a check type the demo can't answer (${check.type})`);
}

/**
 * Replays the demo choices against the checks on this build. Lessons that
 * aren't on this build are skipped; everything else must match exactly.
 */
export function demoProgress(lessons: readonly LessonData[]): ProgressEvent[] {
  const events: ProgressEvent[] = [];
  // The intake comes first, a few minutes before the first lesson.
  const intakeAt = DEMO_START - 12 * MINUTE;
  events.push(ProgressEvent.parse({ type: "profile.set", at: intakeAt, ...DEMO_PROFILE, goals: [...DEMO_PROFILE.goals] }));
  DEMO_PLACEMENT.forEach((item, i) => events.push(ProgressEvent.parse({ type: "placement.answered", at: intakeAt + (i + 1) * MINUTE, ...item })));
  for (const scenario of DEMO_SCENARIOS) {
    const lesson = lessons.find((entry) => entry.id === scenario.lessonId);
    if (!lesson) continue;
    const known = new Set(lesson.checks.map((check) => check.id));
    for (const id of Object.keys(scenario.answers)) {
      if (!known.has(id)) throw new Error(`Demo answer for ${id}: ${lesson.id} has no such check.`);
    }
    let at = DEMO_START + scenario.day * DAY + events.length * 2 * MINUTE;
    const next = () => (at += 2 * MINUTE);
    let answered = 0;
    for (const check of lesson.checks) {
      const choice = scenario.answers[check.id];
      if (choice === undefined) continue;
      events.push(ProgressEvent.parse(grade(check, choice, { at: next(), lessonId: lesson.id, checkId: check.id })));
      answered++;
    }
    if (lesson.checks.length > 0 && answered === lesson.checks.length) {
      events.push({ type: "lesson.completed", at: next(), lessonId: lesson.id, section: lesson.section as Section });
    }
  }
  return events;
}
