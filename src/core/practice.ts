/**
 * Mixed Practice (WP9, learning-rules.md "Mixed Practice"). Pure functions over
 * progress events, like the selectors: which checks a round may use, which ones
 * it picks, and the separate practice record shown in the round summary.
 *
 * Practice never touches XP, the Progress calibration chart or lesson
 * completion. Those read `check.answered` first answers only; practice writes
 * `practice.answered`, which none of them read.
 */
import type { PracticeAnsweredEvent, ProgressEvent } from "./contracts/events";
import type { Section } from "./contracts/vocab";
import { calibration, firstAnswers, type CalibrationBucket } from "./selectors";

/** Items per round: enough to see a pattern start, short enough to finish on a bus. */
export const ROUND_SIZE = 5;

export interface PracticeCandidate {
  checkId: string;
  lessonId: string;
  section: Section;
}

/**
 * Why an item is up for practice, in pick order:
 * - `missed`: your latest answer was wrong (the lesson's first answer if you
 *   haven't practiced it, otherwise your latest practice try)
 * - `fresh`: right in the lesson, not practiced yet
 * - `review`: practiced and right last time; the longest ago comes first
 */
export type PracticeReason = "missed" | "fresh" | "review";
const REASON_ORDER: Record<PracticeReason, number> = { missed: 0, fresh: 1, review: 2 };

export interface PracticeStatus {
  reason: PracticeReason;
  /** When it was last practiced, or null if never. */
  lastPracticedAt: number | null;
}

/** Every recorded practice try, in order. One per item per round. */
export function practiceAnswers(events: readonly ProgressEvent[]): PracticeAnsweredEvent[] {
  const seen = new Set<string>();
  const out: PracticeAnsweredEvent[] = [];
  for (const event of events) {
    if (event.type !== "practice.answered") continue;
    const key = `${event.round}:${event.checkId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(event);
  }
  return out;
}

/**
 * Checks a round may use: only ones you've already answered in their lesson.
 * A check you haven't met stays out, so practice can't show you a lesson's
 * answer before your first (scored) try, and can't complete it for you.
 */
export function practicePool<T extends PracticeCandidate>(candidates: readonly T[], events: readonly ProgressEvent[]): T[] {
  const answered = new Set(firstAnswers(events).map((a) => a.checkId));
  return candidates.filter((c) => answered.has(c.checkId));
}

/** Where one check stands for practice. Assumes it has a first answer. */
export function practiceStatus(checkId: string, events: readonly ProgressEvent[]): PracticeStatus {
  const tries = practiceAnswers(events).filter((a) => a.checkId === checkId);
  const last = tries.at(-1);
  if (!last) {
    const first = firstAnswers(events).find((a) => a.checkId === checkId);
    return { reason: first && !first.correct ? "missed" : "fresh", lastPracticedAt: null };
  }
  return { reason: last.correct ? "review" : "missed", lastPracticedAt: last.at };
}

/** A small seeded generator (mulberry32), so a round is reproducible in tests. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Picks a round. Missed items come first, then unpracticed ones, then the
 * longest-unpracticed reviews. Within the same reason it spreads the round
 * across sections, then lessons, so one lesson can't fill it; the seed only
 * breaks the remaining ties.
 */
export function pickPracticeRound<T extends PracticeCandidate>(
  candidates: readonly T[],
  events: readonly ProgressEvent[],
  options: { size?: number; seed: number },
): T[] {
  const { size = ROUND_SIZE, seed } = options;
  const random = seeded(seed);
  const remaining = practicePool(candidates, events).map((item) => {
    const status = practiceStatus(item.checkId, events);
    return { item, rank: REASON_ORDER[status.reason], last: status.lastPracticedAt ?? -1, tie: random() };
  });
  const perSection = new Map<Section, number>();
  const perLesson = new Map<string, number>();
  const picked: T[] = [];
  while (picked.length < size && remaining.length > 0) {
    let best = 0;
    for (let i = 1; i < remaining.length; i++) {
      if (compare(remaining[i]!, remaining[best]!) < 0) best = i;
    }
    const [chosen] = remaining.splice(best, 1);
    picked.push(chosen!.item);
    perSection.set(chosen!.item.section, (perSection.get(chosen!.item.section) ?? 0) + 1);
    perLesson.set(chosen!.item.lessonId, (perLesson.get(chosen!.item.lessonId) ?? 0) + 1);
  }
  return picked;

  function compare(a: (typeof remaining)[number], b: (typeof remaining)[number]): number {
    return (
      a.rank - b.rank ||
      (perSection.get(a.item.section) ?? 0) - (perSection.get(b.item.section) ?? 0) ||
      (perLesson.get(a.item.lessonId) ?? 0) - (perLesson.get(b.item.lessonId) ?? 0) ||
      a.last - b.last ||
      a.tie - b.tie
    );
  }
}

export interface PracticeRecord {
  /** Distinct rounds with at least one answer. */
  rounds: number;
  answered: number;
  correct: number;
  /** Your practice tries by how sure you said you were. Never mixed into Progress's chart. */
  buckets: CalibrationBucket[];
}

/** Practice record across every round, or for one round when `round` is given. */
export function practiceRecord(events: readonly ProgressEvent[], round?: number): PracticeRecord {
  const tries = practiceAnswers(events).filter((a) => round === undefined || a.round === round);
  return {
    rounds: new Set(tries.map((a) => a.round)).size,
    answered: tries.length,
    correct: tries.filter((a) => a.correct).length,
    buckets: calibration(tries),
  };
}

/** Checks in a round you got right now after missing them on the first answer in the lesson. */
export function fixedInRound(events: readonly ProgressEvent[], round: number): string[] {
  const missedFirst = new Set(firstAnswers(events).filter((a) => !a.correct).map((a) => a.checkId));
  return practiceAnswers(events)
    .filter((a) => a.round === round && a.correct && missedFirst.has(a.checkId))
    .map((a) => a.checkId);
}
