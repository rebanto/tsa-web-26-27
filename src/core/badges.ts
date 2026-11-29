/**
 * Skill Badges (WP6.2). Each badge rewards understanding, not volume: getting a
 * lesson's checks right the first time, weighing several lenses, or changing
 * a call when the evidence changes. (Calibrated Thinker, which scored reported
 * confidence, was retired with calibration on 2026-11-25.)
 *
 * Badges are computed from progress events like everything else on Progress,
 * so they work the same for the learner's own profile and the labeled sample.
 * They never award XP (only ../scoring.ts does that).
 */
import type { ProgressEvent } from "./contracts/events";
import { completedLessons, correctStreak, firstAnswers, firstRulings } from "./selectors";

export type BadgeId =
  | "time-traveler"
  | "model-breaker"
  | "token-counter"
  | "matchmaker"
  | "citation-sleuth"
  | "model-detective"
  | "open-mind"
  | "policy-architect"
  | "hot-streak"
  | "fundamentals-complete"
  | "tools-complete"
  | "ethics-complete"
  | "course-complete";

export interface BadgeSpec {
  id: BadgeId;
  name: string;
  /** The part it belongs to (its color), or "any" for course-wide badges. */
  part: "fundamentals" | "tools" | "ethics" | "any";
  /** The rule in plain words, shown next to the badge whether earned or not. */
  criteria: string;
}

export interface BadgeContext {
  /** Every published lesson id, for "Course complete". */
  lessonIds: readonly string[];
}

/** Different lenses needed across the two class-policy rulings. */
export const POLICY_MIN_LENSES = 3;
/** Right first answers in a row for Hot Streak. */
export const STREAK_TARGET = 5;

export const BADGES: readonly BadgeSpec[] = [
  { id: "time-traveler", name: "Time Traveler", part: "fundamentals", criteria: "Get both checks in Rules, learned & 3 eras right the first time." },
  { id: "model-breaker", name: "Model Breaker", part: "fundamentals", criteria: "Get both checks in Train & break a classifier right the first time." },
  { id: "token-counter", name: "Token Counter", part: "fundamentals", criteria: "Get both checks in Tokens, next word & hallucinations right the first time." },
  { id: "matchmaker", name: "Matchmaker", part: "tools", criteria: "Match all three school tasks to the right tool the first time." },
  { id: "citation-sleuth", name: "Citation Sleuth", part: "tools", criteria: "Get both checks in Hallucination autopsy & citation sleuth right the first time." },
  { id: "model-detective", name: "Model Detective", part: "tools", criteria: "Get both checks in Model detective & safe prompting right the first time." },
  { id: "open-mind", name: "Open Mind", part: "ethics", criteria: "Change your ruling after you see new evidence in an Ethics case." },
  {
    id: "policy-architect",
    name: "Policy Architect",
    part: "ethics",
    criteria: `Make both rulings in Write your class's AI policy. Consider at least ${POLICY_MIN_LENSES} different factors across both rulings.`,
  },
  { id: "hot-streak", name: "Hot Streak", part: "any", criteria: `Get ${STREAK_TARGET} answers right in a row on your first try.` },
  { id: "fundamentals-complete", name: "Mechanic", part: "fundamentals", criteria: "Finish every Fundamentals lesson." },
  { id: "tools-complete", name: "Power User", part: "tools", criteria: "Finish every Tools lesson." },
  { id: "ethics-complete", name: "Judge", part: "ethics", criteria: "Finish every Ethics case." },
  { id: "course-complete", name: "Course Complete", part: "any", criteria: "Finish every lesson in all three parts." },
];

const CHECK_GROUPS = {
  "time-traveler": ["f1-check-era", "f1-check-sort"],
  "model-breaker": ["f2-check-wrong-labels", "f2-check-overfit"],
  "token-counter": ["f3-check-token-tax", "f3-check-likely-true"],
  "matchmaker": ["t1-check-biology", "t1-check-none", "t1-check-algebra"],
  "citation-sleuth": ["t3-check-count", "t3-check-citation"],
  "model-detective": ["t4-check-evidence", "t4-check-redact"],
} satisfies Partial<Record<BadgeId, string[]>>;

export interface BadgeStatus extends BadgeSpec {
  earned: boolean;
  progress: number;
  target: number;
}

export function badges(events: readonly ProgressEvent[], ctx: BadgeContext): BadgeStatus[] {
  const answers = firstAnswers(events);
  const correct = new Set(answers.filter((answer) => answer.correct).map((answer) => answer.checkId));
  const rulings = firstRulings(events);
  const policy = rulings.filter((r) => r.checkId === "e4-ruling-writing" || r.checkId === "e4-ruling-evidence");
  const lenses = new Set(policy.flatMap((r) => r.lenses));
  const done = completedLessons(events);
  const streak = correctStreak(events);
  // Lesson ids start with their part's letter (f1-, t2-, e3-).
  const part = (letter: string): [number, number] => {
    const ids = ctx.lessonIds.filter((id) => id.startsWith(letter));
    return [ids.filter((id) => done.has(id)).length, Math.max(1, ids.length)];
  };
  // Multi-part badges count each specified requirement up to its threshold.
  const progressByRule = {
    "open-mind": [Number(rulings.some((r) => r.initialCall !== r.finalCall)), 1],
    "policy-architect": [policy.length + Math.min(lenses.size, POLICY_MIN_LENSES), 2 + POLICY_MIN_LENSES],
    "hot-streak": [Math.min(streak.best, STREAK_TARGET), STREAK_TARGET],
    "fundamentals-complete": part("f"),
    "tools-complete": part("t"),
    "ethics-complete": part("e"),
    "course-complete": [ctx.lessonIds.filter((id) => done.has(id)).length, Math.max(1, ctx.lessonIds.length)],
  } satisfies Record<Exclude<BadgeId, keyof typeof CHECK_GROUPS>, readonly [number, number]>;

  return BADGES.map((spec) => {
    const checks = CHECK_GROUPS[spec.id as keyof typeof CHECK_GROUPS];
    const [progress, target] = checks
      ? [checks.filter((id) => correct.has(id)).length, checks.length]
      : progressByRule[spec.id as keyof typeof progressByRule];
    return { ...spec, earned: progress === target, progress, target };
  });
}

/** Check ids a badge depends on, so tests can prove each still exists in a lesson. */
export const BADGE_CHECK_IDS: readonly string[] = [...Object.values(CHECK_GROUPS).flat(), "e4-ruling-writing", "e4-ruling-evidence"];
