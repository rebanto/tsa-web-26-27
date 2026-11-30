/**
 * Progress events (WP1.3). Figures and checks emit these; everything shown on
 * Progress is computed from them by selectors.
 *
 * There is deliberately no XP field on any event: XP is derived only by the
 * scoring function (../scoring.ts). Objects are strict, so an event that tries
 * to carry `xp` fails to parse.
 */
import { z } from "zod";
import { AiUse, Depth, Goal, Grade, Id, Lens, LegacyConfidence, MathComfort, MechanismId, Pathway, PuzzleType, Section } from "./vocab";

const Timestamp = z.number().int().nonnegative();

export const CheckAnswered = z.strictObject({
  type: z.literal("check.answered"),
  at: Timestamp,
  lessonId: Id,
  checkId: Id,
  /** Only on answers saved before calibration was retired (2026-11-25). Kept so they still parse; never written or read. */
  confidence: LegacyConfidence.optional(),
  correct: z.boolean(),
  /** The option picked, for one-choice checks. The engine reads it to spot a tagged misconception. */
  choice: z.number().int().min(0).optional(),
  /** Time from showing the check to the answer. */
  ms: Timestamp.optional(),
});

export const LessonCompleted = z.strictObject({
  type: z.literal("lesson.completed"),
  at: Timestamp,
  lessonId: Id,
  section: Section,
});

export const EthicsRuling = z.strictObject({
  type: z.literal("ethics.ruling"),
  at: Timestamp,
  lessonId: Id,
  checkId: Id,
  lenses: z.array(Lens).min(1),
  initialCall: z.string().min(1),
  finalCall: z.string().min(1),
});

/**
 * A Mixed Practice answer (learning-rules.md, "Mixed Practice"). Deliberately a
 * separate type from `check.answered`: it never earns XP and never counts
 * toward lesson completion.
 * `round` is when the round started, so a round's answers group together.
 * Only the first try at each item in a round is recorded.
 */
export const PracticeAnswered = z.strictObject({
  type: z.literal("practice.answered"),
  at: Timestamp,
  round: Timestamp,
  lessonId: Id,
  checkId: Id,
  /** Only on answers saved before calibration was retired (2026-11-25). Kept so they still parse; never written or read. */
  confidence: LegacyConfidence.optional(),
  correct: z.boolean(),
});

export const BadgeEarned = z.strictObject({
  type: z.literal("badge.earned"),
  at: Timestamp,
  badgeId: Id,
});

export const PuzzleAttempted = z.strictObject({
  type: z.literal("puzzle.attempted"),
  at: Timestamp,
  attemptId: z.uuid(),
  puzzleId: Id,
  puzzleType: PuzzleType,
  answer: z.array(Id).min(1).max(6),
  correct: z.boolean(),
  ms: Timestamp,
  hintUsed: z.boolean(),
  rated: z.boolean(),
  ratingBefore: z.int().min(100).max(3000),
  ratingAfter: z.int().min(100).max(3000),
});

/**
 * The intake answers (/start/). The latest one wins, so a learner can redo it.
 * Pace is still saved by the learning plan (../onboarding.ts) as before.
 */
export const ProfileSet = z.strictObject({
  type: z.literal("profile.set"),
  at: Timestamp,
  grade: Grade,
  pathway: Pathway,
  goals: z.array(Goal).min(1),
  aiUse: AiUse,
  coded: z.boolean(),
  math: MathComfort,
  /** Lesson length. Saved profiles from before it existed read as "standard". */
  depth: Depth.optional(),
});

/** A placement item answered during intake. Never earns XP and never completes a lesson. */
export const PlacementAnswered = z.strictObject({
  type: z.literal("placement.answered"),
  at: Timestamp,
  itemId: Id,
  mechanism: MechanismId,
  correct: z.boolean(),
});

/** A lab or Arena game on your path was opened (it counts as done). */
export const ActivityVisited = z.strictObject({
  type: z.literal("activity.visited"),
  at: Timestamp,
  activityId: Id,
});

export const ProgressEvent = z.discriminatedUnion("type", [
  CheckAnswered,
  LessonCompleted,
  EthicsRuling,
  BadgeEarned,
  PracticeAnswered,
  PuzzleAttempted,
  ProfileSet,
  PlacementAnswered,
  ActivityVisited,
]);
export type ProgressEvent = z.infer<typeof ProgressEvent>;
export type CheckAnsweredEvent = z.infer<typeof CheckAnswered>;
export type EthicsRulingEvent = z.infer<typeof EthicsRuling>;
export type PracticeAnsweredEvent = z.infer<typeof PracticeAnswered>;
export type PuzzleAttemptedEvent = z.infer<typeof PuzzleAttempted>;
export type ProfileSetEvent = z.infer<typeof ProfileSet>;
export type PlacementAnsweredEvent = z.infer<typeof PlacementAnswered>;
