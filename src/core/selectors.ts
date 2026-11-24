/**
 * Everything Progress shows is computed here from events. Pure functions, no
 * storage access, so they work the same for `mine` and `sample` profiles.
 * `ethicsProfile` is the v1 lens count shown after a ruling; the Progress
 * widget built on it is WP5.1.
 */
import type { CheckAnsweredEvent, EthicsRulingEvent, ProgressEvent } from "./contracts/events";
import { CONFIDENCE_LEVELS, LENSES, SECTIONS, type Confidence, type Lens, type Section } from "./contracts/vocab";
import { ETHICS_STEP_XP, scoreCalibration, scoreFactual } from "./scoring";

/** Only the first answer to each check counts, so re-answering can't farm XP. */
export function firstAnswers(events: readonly ProgressEvent[]): CheckAnsweredEvent[] {
  const seen = new Map<string, CheckAnsweredEvent>();
  for (const event of events) {
    if (event.type === "check.answered" && !seen.has(event.checkId)) seen.set(event.checkId, event);
  }
  return [...seen.values()];
}

/** First ruling per check, so a repeated ruling changes neither XP nor the profile. */
export function firstRulings(events: readonly ProgressEvent[]): EthicsRulingEvent[] {
  const seen = new Map<string, EthicsRulingEvent>();
  for (const event of events) {
    if (event.type === "ethics.ruling" && !seen.has(event.checkId)) seen.set(event.checkId, event);
  }
  return [...seen.values()];
}

export interface XpBreakdown {
  /** First answers to factual checks. */
  factualAnswered: number;
  /** First answers that were right. */
  factualRight: number;
  /** Distinct Ethics rulings. */
  rulings: number;
  factualXp: number;
  ethicsXp: number;
  total: number;
}

/** The terms of the XP formula, so Progress can show the learner's own numbers in it. */
export function xpBreakdown(events: readonly ProgressEvent[]): XpBreakdown {
  const answers = firstAnswers(events);
  const factualXp = answers.reduce((sum, a) => sum + scoreFactual(a.correct), 0);
  const rulings = firstRulings(events).length;
  const ethicsXp = rulings * ETHICS_STEP_XP;
  return {
    factualAnswered: answers.length,
    factualRight: answers.filter((a) => a.correct).length,
    rulings,
    factualXp,
    ethicsXp,
    total: factualXp + ethicsXp,
  };
}

export function totalXp(events: readonly ProgressEvent[]): number {
  return xpBreakdown(events).total;
}

export interface FactualRevealSummary {
  /** False when the check was answered before: retries earn no XP and add no calibration point. */
  first: boolean;
  xp: number;
  /** Consecutive right first answers through this check, when it earns XP. */
  streak?: number;
  /** Present only when confidence was reported on this check's first answer. */
  calibration?: { confidence: Confidence; n: number; correct: number };
}

/**
 * What an answer reveal says about XP and calibration, read from the saved
 * events after the answer was recorded. Calibration appears only when the
 * first answer reported a confidence; an ordinary check never gets one.
 */
export function factualRevealSummary(events: readonly ProgressEvent[], checkId: string, answeredAt: number): FactualRevealSummary {
  const answers = firstAnswers(events);
  const index = answers.findIndex((answer) => answer.checkId === checkId);
  const first = answers[index];
  const isFirst = first !== undefined && first.at === answeredAt;
  const summary: FactualRevealSummary = { first: isFirst, xp: isFirst ? scoreFactual(first.correct) : 0 };
  if (isFirst && first.correct) {
    let streak = 1;
    while (answers[index - streak]?.correct) streak++;
    summary.streak = streak;
  }
  if (isFirst && first.confidence !== undefined) {
    const bucket = calibration(answers).find((b) => b.confidence === first.confidence);
    if (bucket) summary.calibration = { confidence: first.confidence, n: bucket.n, correct: bucket.correct };
  }
  return summary;
}

export interface EthicsProfile {
  /** Distinct rulings counted. */
  rulings: number;
  /** How often each lens was weighed, most-weighed first; ties keep teaching order. */
  lenses: { lens: Lens; count: number }[];
  /** Rulings where new evidence changed the learner's call. */
  shifted: number;
}

/**
 * Ethics Profile v1: which lenses the learner weighs and how often evidence
 * moved them. Counts first rulings only. Never right or wrong.
 */
export function ethicsProfile(events: readonly ProgressEvent[]): EthicsProfile {
  const rulings = firstRulings(events);
  const counts = new Map<Lens, number>(LENSES.map((l) => [l, 0]));
  for (const r of rulings) for (const lens of new Set(r.lenses)) counts.set(lens, (counts.get(lens) ?? 0) + 1);
  const lenses = LENSES.map((lens) => ({ lens, count: counts.get(lens) ?? 0 }))
    .filter((l) => l.count > 0)
    .sort((a, b) => b.count - a.count || LENSES.indexOf(a.lens) - LENSES.indexOf(b.lens));
  return { rulings: rulings.length, lenses, shifted: rulings.filter((r) => r.initialCall !== r.finalCall).length };
}

export interface SectionCompletion {
  done: number;
  /** Lessons playable on this build. */
  total: number;
}

export function completion(
  events: readonly ProgressEvent[],
  lessons: readonly { id: string; section: Section }[],
): Record<Section, SectionCompletion> {
  const result = Object.fromEntries(SECTIONS.map((s) => [s, { done: 0, total: 0 }])) as Record<Section, SectionCompletion>;
  const available = new Map(lessons.map(({ id, section }) => [id, section]));
  for (const section of available.values()) result[section].total++;
  const finished = new Set<string>();
  for (const event of events) {
    if (event.type !== "lesson.completed" || available.get(event.lessonId) !== event.section || finished.has(event.lessonId)) continue;
    finished.add(event.lessonId);
    result[event.section].done++;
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

/** Lesson ids the learner has completed. */
export function completedLessons(events: readonly ProgressEvent[]): Set<string> {
  return new Set(events.filter((e) => e.type === "lesson.completed").map((e) => e.lessonId));
}

/** How many of these lessons are done: the numerator of `done of shipped`. */
export function doneCount(events: readonly ProgressEvent[], lessonIds: readonly string[]): number {
  const done = completedLessons(events);
  return new Set(lessonIds.filter((id) => done.has(id))).size;
}
