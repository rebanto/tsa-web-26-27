/**
 * The only place XP is computed (docs/webmaster/spec.md, "XP and calibration
 * math"; the open questions about guesses are in docs/webmaster/decisions.md).
 *
 * Factual checks use the log score, a strictly proper scoring rule: reporting
 * how sure you actually are always earns the most on average.
 *
 *   XP = 100 × (1 + log₂₀ p)
 *
 * where p is the confidence you gave to what turned out to be true. The base
 * 20 makes "Certain 95%" and wrong land on exactly 0, so XP is never negative.
 *
 *   You said         Right  Wrong
 *   Guess 50%          77     77
 *   Pretty sure 75%    90     54
 *   Certain 95%        98      0
 */
import type { Confidence } from "./contracts/vocab";

export const XP_BASE = 20;

/**
 * Flat XP for each Ethics step (a ruling). Never scored right or wrong.
 * PROPOSED: equal to an honest "Guess 50%", pending team sign-off in WP1.1.
 */
export const ETHICS_STEP_XP = 77;

export function scoreFactual(confidence: Confidence, correct: boolean): number {
  const p = correct ? confidence : 1 - confidence;
  const xp = 100 * (1 + Math.log(p) / Math.log(XP_BASE));
  // Math.max also turns a floating-point -0 into 0.
  return Math.max(0, Math.round(xp));
}
