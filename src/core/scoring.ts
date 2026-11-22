/**
 * XP and calibration have separate jobs. Confidence never changes XP.
 * Point amounts are provisional product settings, not claims about learning.
 */
import type { Confidence } from "./contracts/vocab";

export const FACTUAL_CORRECT_XP = 100;

/**
 * Flat XP for each Ethics step (a ruling). Never scored right or wrong.
 * Existing reward retained until the team reviews point amounts.
 */
export const ETHICS_STEP_XP = 77;

export function scoreFactual(correct: boolean): number {
  return correct ? FACTUAL_CORRECT_XP : 0;
}

/**
 * A separate confidence score, never XP. p is the reported probability of
 * the observed binary outcome (the selected answer was right or wrong).
 * The supported reports keep p >= .05, so this log score stays nonnegative.
 * It is a teaching aid, not a validated mastery measure or competitive rating.
 */
export function scoreCalibration(confidence: Confidence, correct: boolean): number {
  const p = correct ? confidence : 1 - confidence;
  return Math.max(0, Math.round(100 * (1 + Math.log(p) / Math.log(20))));
}
