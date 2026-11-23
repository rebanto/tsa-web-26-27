/**
 * Everything Progress shows is computed here from events. Pure functions, no
 * storage access, so they work the same for `mine` and `sample` profiles.
 */
import type { CheckAnsweredEvent, EthicsRulingEvent, ProgressEvent } from "./contracts/events";
import { CONFIDENCE_LEVELS, LENSES, SECTIONS, type Confidence, type Section } from "./contracts/vocab";
import { ETHICS_STEP_XP, scoreCalibration, scoreFactual } from "./scoring";

/** Only the first answer to each check counts, so re-answering can't farm XP. */
export function firstAnswers(events: readonly ProgressEvent[]): CheckAnsweredEvent[] {
  const seen = new Map<string, CheckAnsweredEvent>();
  for (const event of events) {
    if (event.type === "check.answered" && !seen.has(event.checkId)) seen.set(event.checkId, event);
  }
  return [...seen.values()];
}

export function totalXp(events: readonly ProgressEvent[]): number {
  const factual = firstAnswers(events).reduce((sum, a) => sum + scoreFactual(a.correct), 0);
  return factual + firstRulings(events).length * ETHICS_STEP_XP;
}

function firstRulings(events: readonly ProgressEvent[]): EthicsRulingEvent[] {
  const seen = new Map<string, EthicsRulingEvent>();
  for (const event of events) {
    if (event.type === "ethics.ruling" && !seen.has(event.checkId)) seen.set(event.checkId, event);
  }
  return [...seen.values()];
}

/** Practice retries leave the profile from the learner's first rulings intact. */
export function ethicsProfile(events: readonly ProgressEvent[]) {
  const rulings = firstRulings(events);
  return {
    rulings: rulings.length,
    changedCalls: rulings.filter(({ initialCall, finalCall }) => initialCall !== finalCall).length,
    lenses: LENSES.map((lens) => ({
      lens,
      count: rulings.filter(({ lenses }) => lenses.includes(lens)).length,
    })),
  };
}

export interface SectionCompletion {
  done: number;
  /** Shipped lessons only. Never unbuilt placeholders. */
  total: number;
}

export function completion(
  events: readonly ProgressEvent[],
  shipped: readonly { id: string; section: Section }[],
): Record<Section, SectionCompletion> {
  const completed = new Set(events.filter((e) => e.type === "lesson.completed").map((e) => e.lessonId));
  const result = Object.fromEntries(SECTIONS.map((s) => [s, { done: 0, total: 0 }])) as Record<Section, SectionCompletion>;
  for (const lesson of shipped) {
    result[lesson.section].total += 1;
    if (completed.has(lesson.id)) result[lesson.section].done += 1;
  }
  return result;
}

export interface CalibrationBucket {
  confidence: Confidence;
  n: number;
  correct: number;
  /** Share right, or null when there are no answers at this level. */
  accuracy: number | null;
  meanScore: number | null;
}

/** Works for the learner's answers and for the recorded model's answers alike. */
export function calibration(answers: readonly { confidence?: Confidence; correct: boolean }[]): CalibrationBucket[] {
  return CONFIDENCE_LEVELS.map((confidence) => {
    const atLevel = answers.filter((a) => a.confidence === confidence);
    const correct = atLevel.filter((a) => a.correct).length;
    return {
      confidence,
      n: atLevel.length,
      correct,
      accuracy: atLevel.length ? correct / atLevel.length : null,
      meanScore: atLevel.length
        ? atLevel.reduce((sum, a) => sum + scoreCalibration(confidence, a.correct), 0) / atLevel.length
        : null,
    };
  });
}
