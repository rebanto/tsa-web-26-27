/**
 * Skill Badges (WP6.2). Each badge rewards understanding, not volume: getting a
 * lesson's checks right the first time, reporting honest confidence, weighing
 * several lenses, or changing a call when the evidence changes.
 *
 * Badges are computed from progress events like everything else on Progress,
 * so they work the same for the learner's own profile and the labeled sample.
 * They never award XP (only ../scoring.ts does that).
 */
import type { ProgressEvent } from "./contracts/events";
import { calibration, completedLessons, firstAnswers, firstRulings } from "./selectors";

export type BadgeId =
  | "time-traveler"
  | "model-breaker"
  | "token-counter"
  | "matchmaker"
  | "citation-sleuth"
  | "model-detective"
  | "calibrated-thinker"
  | "open-mind"
  | "policy-architect"
  | "course-complete";

export interface BadgeSpec {
  id: BadgeId;
  name: string;
  /** The rule in plain words, shown next to the badge whether earned or not. */
  criteria: string;
}

export interface BadgeContext {
  /** Every published lesson id, for "Course complete". */
  lessonIds: readonly string[];
}

/** At least this many answers with a confidence choice before calibration can earn a badge. */
export const CALIBRATED_MIN_ANSWERS = 6;
/** Average confidence score needed (see scoreCalibration). */
export const CALIBRATED_MIN_SCORE = 70;
/** Different lenses needed across the two class-policy rulings. */
export const POLICY_MIN_LENSES = 3;

export const BADGES: readonly BadgeSpec[] = [
  { id: "time-traveler", name: "Time Traveler", criteria: "Get both checks in Rules, learned & 3 eras right the first time." },
  { id: "model-breaker", name: "Model Breaker", criteria: "Get both checks in Train & break a classifier right the first time." },
  { id: "token-counter", name: "Token Counter", criteria: "Get both checks in Tokens, next word & hallucinations right the first time." },
  { id: "matchmaker", name: "Matchmaker", criteria: "Match all three school tasks to the right tool the first time." },
  { id: "citation-sleuth", name: "Citation Sleuth", criteria: "Get both checks in Hallucination autopsy & citation sleuth right the first time." },
  { id: "model-detective", name: "Model Detective", criteria: "Get both checks in Model detective & safe prompting right the first time." },
  {
    id: "calibrated-thinker",
    name: "Calibrated Thinker",
    criteria: `Report your confidence on at least ${CALIBRATED_MIN_ANSWERS} first answers and average a confidence score of ${CALIBRATED_MIN_SCORE} or more. Honest doubt counts as much as being right.`,
  },
  { id: "open-mind", name: "Open Mind", criteria: "Change your call in an Ethics case after the new evidence comes in." },
  {
    id: "policy-architect",
    name: "Policy Architect",
    criteria: `Make both rulings in Write your class’s AI policy, weighing at least ${POLICY_MIN_LENSES} different lenses between them.`,
  },
  { id: "course-complete", name: "Course Complete", criteria: "Finish every lesson in all three parts." },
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
  const buckets = calibration(answers);
  const n = buckets.reduce((sum, bucket) => sum + bucket.n, 0);
  const score = buckets.reduce((sum, bucket) => sum + (bucket.meanScore ?? 0) * bucket.n, 0);
  const rulings = firstRulings(events);
  const policy = rulings.filter((r) => r.checkId === "e4-ruling-writing" || r.checkId === "e4-ruling-evidence");
  const lenses = new Set(policy.flatMap((r) => r.lenses));
  const done = completedLessons(events);
  // Multi-part badges count each specified requirement up to its threshold.
  const progressByRule = {
    "calibrated-thinker": [Math.min(n, CALIBRATED_MIN_ANSWERS) + Number(n > 0 && score / n >= CALIBRATED_MIN_SCORE), CALIBRATED_MIN_ANSWERS + 1],
    "open-mind": [Number(rulings.some((r) => r.initialCall !== r.finalCall)), 1],
    "policy-architect": [policy.length + Math.min(lenses.size, POLICY_MIN_LENSES), 2 + POLICY_MIN_LENSES],
    "course-complete": [ctx.lessonIds.filter((id) => done.has(id)).length, Math.max(1, ctx.lessonIds.length)],
  } as const satisfies Record<Exclude<BadgeId, keyof typeof CHECK_GROUPS>, readonly [number, number]>;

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
