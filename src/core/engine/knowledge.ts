/**
 * What the engine thinks you know: Bayesian Knowledge Tracing, one estimate
 * per mechanism (Corbett & Anderson, 1994, `corbett-anderson-knowledge-tracing-1994`).
 *
 * Each mechanism has P(L), the probability you know it. After an answer:
 *   right: P(L | ✓) = P(L)(1 − S) / [P(L)(1 − S) + (1 − P(L)) G]
 *   wrong: P(L | ✗) = P(L) S / [P(L) S + (1 − P(L))(1 − G)]
 * then the chance you learned it from that try:
 *   P(L′) = P(L | obs) + (1 − P(L | obs)) T
 *
 * S (slip), G (guess) and T (learn) are starting values we chose, not values
 * fitted to students; the /engine/ page says so. 0.95 as "mastered" is the
 * threshold Corbett and Anderson used.
 *
 * Everything is derived from saved events, in order, so the same history
 * always gives the same estimates (and a replay can draw how they moved).
 */
import type { ProgressEvent, ProfileSetEvent } from "../contracts/events";
import type { MechanismId } from "../contracts/vocab";
import { checkMechanisms, puzzleMechanisms, type EngineCatalog, type EngineLesson, type EnginePuzzle } from "./catalog";

export const BKT = {
  slip: 0.1,
  guess: 0.2,
  learn: 0.15,
  /** Corbett & Anderson's mastery threshold. */
  mastered: 0.95,
  /** Below this, with at least two answers, the engine schedules a repair. */
  weak: 0.45,
} as const;

export type EvidenceSource = "check" | "practice" | "puzzle" | "placement";

export interface Observation {
  at: number;
  mechanism: MechanismId;
  correct: boolean;
  source: EvidenceSource;
  /** Lesson, check, puzzle or placement item id. */
  ref: string;
  lessonId?: string;
  misconception?: string;
  before: number;
  after: number;
}

export interface MechanismState {
  mechanism: MechanismId;
  prior: number;
  p: number;
  answers: number;
  right: number;
  lastAt: number | null;
  /** The misconception named by the latest wrong answer, if any. */
  misconception: string | null;
  /** Every change to `p`, oldest first; the first point is the prior. */
  history: { at: number; p: number }[];
}

export type Knowledge = Map<MechanismId, MechanismState>;

/** One BKT step. Pure, exported for the How this works panel and tests. */
export function bktUpdate(p: number, correct: boolean, params: { slip: number; guess: number; learn: number } = BKT): number {
  const { slip: s, guess: g, learn: t } = params;
  const posterior = correct ? (p * (1 - s)) / (p * (1 - s) + (1 - p) * g) : (p * s) / (p * s + (1 - p) * (1 - g));
  return posterior + (1 - posterior) * t;
}

const LANGUAGE: MechanismId[] = ["tokens", "next-token-probability", "context-window", "temperature", "reply-probability"];
const CODE: MechanismId[] = ["rules-vs-learned", "learning-from-data", "training-vs-inference", "path-search", "heuristics", "decision-trees"];
const MATH: MechanismId[] = ["conditional-probability", "linear-regression", "logistic-regression", "loss-landscape", "backpropagation", "regularization"];

export const BASE_PRIOR = 0.1;

/**
 * Starting estimates from the intake. Small nudges on purpose: what you tell
 * us only tilts the start, and the placement round and your answers decide.
 */
export function priorFor(mechanism: MechanismId, profile: ProfileSetEvent | null): number {
  if (!profile) return BASE_PRIOR;
  let p = BASE_PRIOR;
  if (LANGUAGE.includes(mechanism) || mechanism === "rules-vs-learned") p += profile.aiUse === "daily" ? 0.1 : profile.aiUse === "sometimes" ? 0.05 : 0;
  if (profile.coded && CODE.includes(mechanism)) p += 0.1;
  if (MATH.includes(mechanism)) p += profile.math === "high" ? 0.1 : profile.math === "low" ? -0.05 : 0;
  if (profile.grade >= 11) p += 0.05;
  return Math.round(Math.min(0.5, Math.max(0.05, p)) * 100) / 100;
}

/** The latest intake answers, or null before the intake. */
export function latestProfile(events: readonly ProgressEvent[]): ProfileSetEvent | null {
  for (let i = events.length - 1; i >= 0; i--) {
    const event = events[i]!;
    if (event.type === "profile.set") return event;
  }
  return null;
}

/**
 * Which tries count. For a lesson check or a puzzle: the first try, and then
 * the first right answer after a miss (a reassessment: it is how a repair
 * clears). Later tries don't count, so retrying can't pile up evidence. A
 * placement item counts once, however often the intake is redone.
 */
type Seen = "missed" | "done";

/** Incremental tracer, so a replay can read the estimates after every event. */
export class Tracer {
  readonly knowledge: Knowledge = new Map();
  readonly observations: Observation[] = [];
  private profile: ProfileSetEvent | null = null;
  private readonly lessons: Map<string, EngineLesson>;
  private readonly puzzles: Map<string, EnginePuzzle>;
  private readonly seen = new Map<string, Seen>();
  private readonly seenPractice = new Set<string>();

  constructor(catalog: EngineCatalog) {
    this.lessons = new Map(catalog.lessons.map((l) => [l.id, l]));
    this.puzzles = new Map(catalog.puzzles.map((p) => [p.id, p]));
  }

  state(mechanism: MechanismId, at: number): MechanismState {
    let state = this.knowledge.get(mechanism);
    if (!state) {
      const prior = priorFor(mechanism, this.profile);
      state = { mechanism, prior, p: prior, answers: 0, right: 0, lastAt: null, misconception: null, history: [{ at, p: prior }] };
      this.knowledge.set(mechanism, state);
    }
    return state;
  }

  private observe(o: Omit<Observation, "before" | "after">): Observation {
    const state = this.state(o.mechanism, o.at);
    const before = state.p;
    state.p = bktUpdate(before, o.correct);
    state.answers++;
    if (o.correct) state.right++;
    state.lastAt = o.at;
    state.misconception = o.correct ? null : o.misconception ?? null;
    state.history.push({ at: o.at, p: state.p });
    const full = { ...o, before, after: state.p };
    this.observations.push(full);
    return full;
  }

  /** Whether this try counts (see `Seen`), recording it if so. */
  private counts(key: string, correct: boolean): boolean {
    const before = this.seen.get(key);
    if (before === "done") return false;
    if (before === "missed" && !correct) return false;
    this.seen.set(key, correct || before === "missed" ? "done" : "missed");
    return true;
  }

  /** Feed one event. Returns the observations it produced. */
  push(event: ProgressEvent): Observation[] {
    switch (event.type) {
      case "profile.set": {
        this.profile = event;
        // Untouched estimates take the new priors; anything with answers keeps its evidence.
        for (const state of this.knowledge.values()) {
          if (state.answers > 0) continue;
          state.prior = state.p = priorFor(state.mechanism, event);
          state.history.push({ at: event.at, p: state.p });
        }
        return [];
      }
      case "placement.answered": {
        // Once per item, so redoing the intake can't repeat the same evidence.
        const key = `placement:${event.itemId}`;
        if (this.seen.has(key)) return [];
        this.seen.set(key, "done");
        // The event names its mechanism, so pages that don't ship the placement items still count it.
        return [this.observe({ at: event.at, mechanism: event.mechanism, correct: event.correct, source: "placement", ref: event.itemId })];
      }
      case "check.answered": {
        const lesson = this.lessons.get(event.lessonId);
        if (!lesson || !this.counts(`check:${event.checkId}`, event.correct)) return [];
        const check = lesson.checks.find((c) => c.id === event.checkId);
        const misconception = !event.correct && event.choice !== undefined ? check?.misconceptions?.[String(event.choice)] : undefined;
        return checkMechanisms(lesson, event.checkId).map((mechanism) =>
          this.observe({ at: event.at, mechanism, correct: event.correct, source: "check", ref: event.checkId, lessonId: lesson.id, misconception }));
      }
      case "practice.answered": {
        const key = `${event.round}:${event.checkId}`;
        if (this.seenPractice.has(key)) return [];
        this.seenPractice.add(key);
        const lesson = this.lessons.get(event.lessonId);
        if (!lesson) return [];
        return checkMechanisms(lesson, event.checkId).map((mechanism) =>
          this.observe({ at: event.at, mechanism, correct: event.correct, source: "practice", ref: event.checkId, lessonId: lesson.id }));
      }
      case "puzzle.attempted": {
        const puzzle = this.puzzles.get(event.puzzleId);
        if (!puzzle || !this.counts(`puzzle:${event.puzzleId}`, event.correct)) return [];
        const lesson = this.lessons.get(puzzle.lessonId);
        return puzzleMechanisms(puzzle, lesson).map((mechanism) =>
          this.observe({ at: event.at, mechanism, correct: event.correct, source: "puzzle", ref: event.puzzleId, lessonId: puzzle.lessonId }));
      }
      default:
        return [];
    }
  }

  currentProfile(): ProfileSetEvent | null {
    return this.profile;
  }
}

/** Estimates after a whole history. */
export function traceKnowledge(catalog: EngineCatalog, events: readonly ProgressEvent[]): Tracer {
  const tracer = new Tracer(catalog);
  for (const event of events) tracer.push(event);
  return tracer;
}

/** P(L) for a mechanism, with the prior when nothing has been seen. */
export function estimate(knowledge: Knowledge, mechanism: MechanismId, profile: ProfileSetEvent | null): number {
  return knowledge.get(mechanism)?.p ?? priorFor(mechanism, profile);
}
