/**
 * Progress events (WP1.3). Figures and checks emit these; everything shown on
 * Progress is computed from them by selectors.
 *
 * There is deliberately no XP field on any event: XP is derived only by the
 * scoring function (../scoring.ts). Objects are strict, so an event that tries
 * to carry `xp` fails to parse.
 */
import { z } from "zod";
import { Confidence, Id, Lens, Section } from "./vocab";

const Timestamp = z.number().int().nonnegative();

export const CheckAnswered = z.strictObject({
  type: z.literal("check.answered"),
  at: Timestamp,
  lessonId: Id,
  checkId: Id,
  /** Absent on ordinary factual checks. Never invent a confidence for them. */
  confidence: Confidence.optional(),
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

export const BadgeEarned = z.strictObject({
  type: z.literal("badge.earned"),
  at: Timestamp,
  badgeId: Id,
});

export const ProgressEvent = z.discriminatedUnion("type", [CheckAnswered, LessonCompleted, EthicsRuling, BadgeEarned]);
export type ProgressEvent = z.infer<typeof ProgressEvent>;
export type CheckAnsweredEvent = z.infer<typeof CheckAnswered>;
export type EthicsRulingEvent = z.infer<typeof EthicsRuling>;
