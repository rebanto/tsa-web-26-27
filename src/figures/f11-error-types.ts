/**
 * F11 core: measuring F2's classifier on the team's sample headlines.
 *
 * The model is F2's own straight-fence logistic regression (classifier.ts),
 * trained by F2's own `train` on F2's 24 training sample headlines
 * (f2-sample-headlines.ts, written by the team and labeled as samples). F11
 * changes how the result is measured and adds one input in the name leak:
 *
 * - the four kinds of right and wrong answer on the 56 held-back headlines,
 * - the cutoff on the model's clickbait score (F2 always uses 50),
 * - a feed with fewer clickbait headlines, made by leaving some out,
 * - two leaks: training headlines mixed into the test, and an input that
 *   reads each headline's name in our file (we named clickbait c… and
 *   normal n…, so the name gives the label away).
 *
 * Every number the lesson shows is computed here, in the browser, and the
 * tests check them.
 */
import {
  TRAIN_SETTINGS, fitWeights, probability, sigmoid, toPoint, train,
  type Label, type Model, type Point,
} from "./classifier";
import { SAMPLE_HEADLINES } from "./f2-sample-headlines";

export const TRAINING: readonly Point[] = SAMPLE_HEADLINES.filter((h) => h.set === "train").map(toPoint);
export const HELD_BACK: readonly Point[] = SAMPLE_HEADLINES.filter((h) => h.set === "test").map(toPoint);

/** The same model F2 starts with: its straight fence, trained on the 24 training headlines. */
export const MODEL: Model = train(TRAINING, 1);

/** F2 calls a headline clickbait when its score is 50 or more. */
export const DEFAULT_CUTOFF = 50;

/**
 * The model's clickbait score, 0 to 100: its probability × 100, rounded down,
 * so "score ≥ cutoff" agrees with the number on screen. At the default cutoff
 * of 50 this is exactly F2's rule (probability ≥ 0.5).
 */
export const clickbaitScore = (model: Model, p: Pick<Point, "x" | "y">): number => Math.floor(100 * probability(model, p.x, p.y));

export interface Case {
  id: string;
  text: string;
  label: Label;
  score: number;
}

export const toCase = (model: Model, p: Point): Case => ({ id: p.id, text: p.text, label: p.label, score: clickbaitScore(model, p) });

export const HELD_BACK_CASES: readonly Case[] = HELD_BACK.map((p) => toCase(MODEL, p));
export const TRAINING_CASES: readonly Case[] = TRAINING.map((p) => toCase(MODEL, p));

/** The four boxes. Positive = clickbait. */
export type Cell = "caught" | "false-alarm" | "missed" | "passed";
export const CELLS: readonly Cell[] = ["caught", "missed", "false-alarm", "passed"];

export const callsClickbait = (c: Pick<Case, "score">, cutoff: number) => c.score >= cutoff;

export function cellOf(c: Pick<Case, "label" | "score">, cutoff: number): Cell {
  const flagged = callsClickbait(c, cutoff);
  if (c.label === 1) return flagged ? "caught" : "missed";
  return flagged ? "false-alarm" : "passed";
}

export type Table = Record<Cell, number>;

export function table(cases: readonly Pick<Case, "label" | "score">[], cutoff: number): Table {
  const t: Table = { caught: 0, "false-alarm": 0, missed: 0, passed: 0 };
  for (const c of cases) t[cellOf(c, cutoff)]++;
  return t;
}

export const right = (t: Table) => t.caught + t.passed;
export const total = (t: Table) => t.caught + t["false-alarm"] + t.missed + t.passed;
/** Whole percent, rounded, for display. */
export const pct = (part: number, whole: number) => (whole === 0 ? 0 : Math.round((100 * part) / whole));

// ---------------------------------------------------------------------------
// Step 1: sort the mistakes. Four cases, one per box, then the rest.
// ---------------------------------------------------------------------------

/** One held-back headline from each box at the default cutoff, in the order the learner sorts them. */
export const FIRST_CASES = ["tc3", "tn14", "tc5", "tn1"] as const;

/** Held-back cases in sorting order: the four above first, then the file's order. */
export const SORT_ORDER: readonly Case[] = [
  ...FIRST_CASES.map((id) => HELD_BACK_CASES.find((c) => c.id === id)!),
  ...HELD_BACK_CASES.filter((c) => !(FIRST_CASES as readonly string[]).includes(c.id)),
];

// ---------------------------------------------------------------------------
// Step 2: move the cutoff. Two jobs for the same filter.
// ---------------------------------------------------------------------------

export interface Job {
  id: "hide" | "tag";
  title: string;
  what: string;
  goal: string;
  met: (t: Table) => boolean;
}

export const HIDE_MAX_FALSE_ALARMS = 2;
export const TAG_MIN_CAUGHT = 25;

export const JOBS: readonly Job[] = [
  {
    id: "hide",
    title: "Hide it",
    what: "Anything flagged is removed from a school news feed. Nobody sees it.",
    goal: `Hide no more than ${HIDE_MAX_FALSE_ALARMS} normal headlines.`,
    met: (t) => t["false-alarm"] <= HIDE_MAX_FALSE_ALARMS,
  },
  {
    id: "tag",
    title: "Tag it",
    what: "Anything flagged stays in the feed with a small “might be clickbait” tag.",
    goal: `Tag at least ${TAG_MIN_CAUGHT} of the 28 clickbait headlines.`,
    met: (t) => t.caught >= TAG_MIN_CAUGHT,
  },
];

/** Cutoffs from 0 to 100 at which a job's goal is met on the held-back headlines. */
export function cutoffsMeeting(job: Job, cases: readonly Case[] = HELD_BACK_CASES): number[] {
  return Array.from({ length: 101 }, (_, c) => c).filter((c) => job.met(table(cases, c)));
}

// ---------------------------------------------------------------------------
// Step 3: a feed with less clickbait. "Always say normal" vs. the model.
// ---------------------------------------------------------------------------

/** How many clickbait headlines stay in the feed. All 28 normal ones always stay. */
export const FEED_SIZES = [28, 14, 7, 3, 1] as const;

/** All held-back normal headlines plus the first `clickbait` held-back clickbait ones, in file order. */
export function feed(clickbait: number): Case[] {
  const bait = HELD_BACK_CASES.filter((c) => c.label === 1).slice(0, clickbait);
  const normal = HELD_BACK_CASES.filter((c) => c.label === 0);
  return [...bait, ...normal];
}

/** "Always say normal" as a table: it flags nothing, so it is the model at a cutoff above every score. */
export const alwaysNormal = (cases: readonly Pick<Case, "label">[]): Table => table(cases.map((c) => ({ ...c, score: 0 })), 101);

// ---------------------------------------------------------------------------
// Step 4: spot the leak.
// ---------------------------------------------------------------------------

/**
 * Our file names every clickbait sample c… or tc… and every normal one n… or
 * tn…. A brand-new headline from the internet has no such name.
 */
export const filedAsClickbait = (id: string): 0 | 1 => (/^t?c\d+$/.test(id) ? 1 : 0);

/**
 * The leaky model: F2's straight fence plus one more input, 1 when the
 * headline's name starts with c (or tc), trained by the same gradient descent.
 */
export interface LeakyModel {
  weights: number[];
}

const leakyInputs = (p: Point) => [1, p.x, p.y, filedAsClickbait(p.id)];

export const LEAKY_MODEL: LeakyModel = {
  weights: fitWeights(TRAINING.map((p) => ({ f: leakyInputs(p), label: p.label })), 4, TRAIN_SETTINGS[1]),
};

export function leakyScore(model: LeakyModel, p: Point): number {
  const f = leakyInputs(p);
  return Math.floor(100 * sigmoid(f.reduce((z, v, i) => z + v * model.weights[i]!, 0)));
}

export interface LeakSettings {
  /** Mix the 24 training headlines into the test. */
  mixTraining: boolean;
  /** Let the model read each headline's name in our file. */
  readName: boolean;
}

/** The report a team would publish under these settings, scored at the default cutoff. */
export function leakReport({ mixTraining, readName }: LeakSettings): Table {
  const test = mixTraining ? [...HELD_BACK, ...TRAINING] : HELD_BACK;
  const cases = test.map((p) => ({ label: p.label, score: readName ? leakyScore(LEAKY_MODEL, p) : clickbaitScore(MODEL, p) }));
  return table(cases, DEFAULT_CUTOFF);
}

/** The model's report card on the 24 headlines it trained on: the hook's number. */
export const TRAINING_REPORT: Table = table(TRAINING_CASES, DEFAULT_CUTOFF);
export const HONEST_REPORT: Table = table(HELD_BACK_CASES, DEFAULT_CUTOFF);
