/**
 * Progress events (WP1.3). Figures and checks emit these; everything shown on
 * Progress is computed from them by selectors.
 *
 * There is deliberately no XP field on any event: XP is derived only by the
 * scoring function (../scoring.ts). Objects are strict, so an event that tries
 * to carry `xp` fails to parse.
 */
import { z } from "zod";
import { Id, Lens, LegacyConfidence, PuzzleType, Section } from "./vocab";

const Timestamp = z.number().int().nonnegative();

export const CheckAnswered = z.strictObject({
  type: z.literal("check.answered"),
  at: Timestamp,
  lessonId: Id,
  checkId: Id,
  /** Only on answers saved before calibration was retired (2026-11-25). Kept so they still parse; never written or read. */
  confidence: LegacyConfidence.optional(),
  correct: z.boolean(),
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

export const ProgressEvent = z.discriminatedUnion("type", [
  CheckAnswered,
  LessonCompleted,
  EthicsRuling,
  BadgeEarned,
  PracticeAnswered,
  PuzzleAttempted,
]);
export type ProgressEvent = z.infer<typeof ProgressEvent>;
export type CheckAnsweredEvent = z.infer<typeof CheckAnswered>;
export type EthicsRulingEvent = z.infer<typeof EthicsRuling>;
export type PracticeAnsweredEvent = z.infer<typeof PracticeAnswered>;
export type PuzzleAttemptedEvent = z.infer<typeof PuzzleAttempted>;
