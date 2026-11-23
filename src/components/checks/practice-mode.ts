/**
 * Lets the check engine (LessonChecks.tsx) run inside a Mixed Practice round.
 * With a provider, factual checks hand their answer to the round instead of
 * recording `check.answered`, and the reveal shows the practice line instead
 * of XP and the Progress calibration update. Without one, nothing changes.
 */
import { createContext, useContext } from "react";
import type { Check } from "../../core/contracts/checks";
import type { Confidence } from "../../core/contracts/vocab";

export interface PracticeRecorder {
  /** Records the answer for the round and returns when it was answered. */
  record(check: Check, lessonId: string, correct: boolean, confidence: Confidence | null): number;
}

export const PracticeMode = createContext<PracticeRecorder | null>(null);

export function usePracticeMode(): PracticeRecorder | null {
  return useContext(PracticeMode);
}
