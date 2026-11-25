/**
 * Check XP. Point amounts are provisional product settings, not claims about learning.
 */

export const FACTUAL_CORRECT_XP = 100;

/**
 * Flat XP for each Ethics step (a ruling). Never scored right or wrong.
 * Existing reward retained until the team reviews point amounts.
 */
export const ETHICS_STEP_XP = 77;

export function scoreFactual(correct: boolean): number {
  return correct ? FACTUAL_CORRECT_XP : 0;
}

