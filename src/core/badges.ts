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
  { id: "citation-sleuth", name: "Citation Sleuth", criteria: "Get both checks in Hallucination Autopsy right the first time." },
  { id: "model-detective", name: "Model Detective", criteria: "Get both checks in Model Detective right the first time." },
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

const RULES: Record<Exclude<BadgeId, keyof typeof CHECK_GROUPS>, (events: readonly ProgressEvent[], ctx: BadgeContext) => boolean> = {
  "calibrated-thinker": (e) => {
    const buckets = calibration(firstAnswers(e));
    const n = buckets.reduce((sum, b) => sum + b.n, 0);
    if (n < CALIBRATED_MIN_ANSWERS) return false;
    const total = buckets.reduce((sum, b) => sum + (b.meanScore ?? 0) * b.n, 0);
    return total / n >= CALIBRATED_MIN_SCORE;
  },
  "open-mind": (e) => firstRulings(e).some((r) => r.initialCall !== r.finalCall),
  "policy-architect": (e) => {
    const policy = firstRulings(e).filter((r) => r.checkId === "e4-ruling-writing" || r.checkId === "e4-ruling-evidence");
    return policy.length === 2 && new Set(policy.flatMap((r) => r.lenses)).size >= POLICY_MIN_LENSES;
  },
  "course-complete": (e, { lessonIds }) => {
    const done = completedLessons(e);
    return lessonIds.length > 0 && lessonIds.every((id) => done.has(id));
  },
};

export interface BadgeStatus extends BadgeSpec {
  earned: boolean;
  progress: number;
  target: number;
}

export function badges(events: readonly ProgressEvent[], ctx: BadgeContext): BadgeStatus[] {
  const correct = new Set(firstAnswers(events).filter((answer) => answer.correct).map((answer) => answer.checkId));
  const done = completedLessons(events);
  return BADGES.map((spec) => {
    if (Object.hasOwn(CHECK_GROUPS, spec.id)) {
      const checks = CHECK_GROUPS[spec.id as keyof typeof CHECK_GROUPS];
      const progress = checks.filter((id) => correct.has(id)).length;
      return { ...spec, earned: progress === checks.length, progress, target: checks.length };
    }
    const earned = RULES[spec.id as keyof typeof RULES](events, ctx);
    if (spec.id === "course-complete") return { ...spec, earned, progress: ctx.lessonIds.filter((id) => done.has(id)).length, target: Math.max(1, ctx.lessonIds.length) };
    return { ...spec, earned, progress: Number(earned), target: 1 };
  });
}

/** Check ids a badge depends on, so tests can prove each still exists in a lesson. */
export const BADGE_CHECK_IDS: readonly string[] = [...Object.values(CHECK_GROUPS).flat(), "e4-ruling-writing", "e4-ruling-evidence"];
