/**
 * F2 classifier: the real code the "Train & break a classifier" figure runs.
 *
 * Each headline becomes two numbers measured from its text:
 *   x = share of its words written in ALL CAPS, capped at CAPS_CAP, scaled to 0 to 1
 *   y = number of "!" marks, capped at BANG_CAP, scaled to 0 to 1
 * A logistic regression learns weights from labeled examples by gradient
 * descent. Nothing about clickbait is written as a rule: change the examples
 * and the fence moves.
 *
 * Everything here is deterministic. Break It options that need randomness take
 * a seed, so a given draw can be repeated and tested.
 */

/** 1 = clickbait, 0 = normal. */
export type Label = 0 | 1;

export interface Headline {
  id: string;
  text: string;
  label: Label;
  /** `train`: the model learns from it. `test`: held back as "new headlines". */
  set: "train" | "test";
}

export interface Point {
  id: string;
  text: string;
  label: Label;
  /** ALL-CAPS share scaled to 0 to 1 (CAPS_CAP or more = 1). */
  x: number;
  /** "!" count scaled to 0 to 1. */
  y: number;
}

/** "!" counts at or above this all sit at the top of the chart. */
export const BANG_CAP = 4;
/** ALL-CAPS shares at or above this (1 word in 4) all sit at the right edge. */
export const CAPS_CAP = 0.25;

/** Words: a letter followed by letters or apostrophes (so WON'T is one word). */
const WORD = /\p{L}[\p{L}'’]*/gu;

/** Words of 2+ letters with no lowercase letters, e.g. WON'T, NASA. "I" and "A" don't count. */
export function isAllCapsWord(word: string): boolean {
  const letters = word.replace(/['’]/g, "");
  return letters.length >= 2 && letters === letters.toUpperCase() && letters !== letters.toLowerCase();
}

export function allCapsShare(text: string): number {
  const words = text.match(WORD) ?? [];
  if (words.length === 0) return 0;
  return words.filter(isAllCapsWord).length / words.length;
}

export function bangCount(text: string): number {
  return (text.match(/!/g) ?? []).length;
}

/** The raw counts behind a headline's two measurements, for showing the work. */
export function counts(text: string): { words: number; capsWords: number; bangs: number } {
  const words = text.match(WORD) ?? [];
  return { words: words.length, capsWords: words.filter(isAllCapsWord).length, bangs: bangCount(text) };
}

export function measure(text: string): { x: number; y: number } {
  return {
    x: Math.min(allCapsShare(text), CAPS_CAP) / CAPS_CAP,
    y: Math.min(bangCount(text), BANG_CAP) / BANG_CAP,
  };
}

export function toPoint(h: Pick<Headline, "id" | "text" | "label">): Point {
  return { id: h.id, text: h.text, label: h.label, ...measure(h.text) };
}

// ---------------------------------------------------------------------------
// The model
// ---------------------------------------------------------------------------

/** 1: a straight fence (3 weights). 3: a curved fence (10 weights). */
export type Degree = 1 | 3;

export interface Model {
  degree: Degree;
  weights: number[];
}

/**
 * The numbers the model multiplies by its weights. Degree 1 uses the raw
 * measurements, so its weights read directly as a straight line. Degree 3 adds
 * every product of x and y up to the third power, centered on the chart, which
 * lets the fence bend.
 */
export function expand(x: number, y: number, degree: Degree): number[] {
  if (degree === 1) return [1, x, y];
  const u = 2 * x - 1;
  const v = 2 * y - 1;
  return [1, u, v, u * u, u * v, v * v, u * u * u, u * u * v, u * v * v, v * v * v];
}

export const sigmoid = (z: number): number => 1 / (1 + Math.exp(-z));

function rawScore(model: Model, x: number, y: number): number {
  const f = expand(x, y, model.degree);
  let z = 0;
  for (let i = 0; i < f.length; i++) z += model.weights[i]! * f[i]!;
  return z;
}

/** The model's probability that a point is clickbait. */
export function probability(model: Model, x: number, y: number): number {
  return sigmoid(rawScore(model, x, y));
}

export function predict(model: Model, x: number, y: number): Label {
  return probability(model, x, y) >= 0.5 ? 1 : 0;
}

export interface TrainSettings {
  /** How far each step moves the weights. */
  rate: number;
  /** How many passes over the training headlines. */
  steps: number;
}

export const TRAIN_SETTINGS: Record<Degree, TrainSettings> = {
  1: { rate: 2, steps: 3000 },
  3: { rate: 3, steps: 20000 },
};

/**
 * Logistic regression by full-batch gradient descent. Every step, each weight
 * moves by `rate × average((label − p) × feature)`: toward the examples the
 * model currently gets wrong, more for the ones it gets most wrong. Weights
 * start at zero, so the same data always gives the same model.
 */
export function train(points: readonly Point[], degree: Degree, settings: TrainSettings = TRAIN_SETTINGS[degree]): Model {
  const rows = points.map((p) => ({ f: expand(p.x, p.y, degree), label: p.label }));
  return { degree, weights: fitWeights(rows, expand(0, 0, degree).length, settings) };
}

/**
 * The gradient descent inside `train`, for any list of inputs per example
 * (each row's `f` starts with the constant 1). Exported so F11 can add an
 * input and train the same way; `train` itself is unchanged.
 */
export function fitWeights(rows: readonly { f: readonly number[]; label: Label }[], size: number, settings: TrainSettings): number[] {
  const weights = new Array<number>(rows[0]?.f.length ?? size).fill(0);
  if (rows.length === 0) return weights;
  const n = rows.length;
  const gradient = new Array<number>(weights.length);
  for (let step = 0; step < settings.steps; step++) {
    gradient.fill(0);
    for (const row of rows) {
      let z = 0;
      for (let i = 0; i < weights.length; i++) z += weights[i]! * row.f[i]!;
      const error = row.label - sigmoid(z);
      for (let i = 0; i < weights.length; i++) gradient[i]! += error * row.f[i]!;
    }
    for (let i = 0; i < weights.length; i++) weights[i]! += (settings.rate * gradient[i]!) / n;
  }
  return weights;
}

export interface Score {
  correct: number;
  total: number;
}

export function score(model: Model, points: readonly Point[]): Score {
  return {
    correct: points.filter((p) => predict(model, p.x, p.y) === p.label).length,
    total: points.length,
  };
}

/** Average negative log probability of the true label, stable even at extreme scores. */
export function logLoss(model: Model, points: readonly Point[]): number {
  const loss = points.reduce((sum, p) => {
    const error = (1 - 2 * p.label) * rawScore(model, p.x, p.y);
    return sum + Math.max(error, 0) + Math.log1p(Math.exp(-Math.abs(error)));
  }, 0);
  return loss / (points.length || 1);
}

// ---------------------------------------------------------------------------
// Break It Mode
// ---------------------------------------------------------------------------

export const BREAK_OPTIONS = ["flip-labels", "drop-half", "add-noise", "overfit"] as const;
export type BreakOption = (typeof BREAK_OPTIONS)[number];

/**
 * Share of training labels made wrong by `flip-labels`. The mistakes all go one
 * way (clickbait labeled normal), like one careless labeler. Random flips in
 * both directions mostly cancel out, which is a different lesson.
 */
export const FLIP_SHARE = 0.3;

export function mislabelCount(total: number, clickbait: number): number {
  return Math.min(clickbait, Math.round(total * FLIP_SHARE));
}
/** Largest shift, in chart units, that `add-noise` gives each measurement. */
export const NOISE = 0.4;
/** Headlines of each label kept by `overfit`. */
export const OVERFIT_PER_LABEL = 3;

export interface BrokenData {
  points: Point[];
  degree: Degree;
  /** Ids of points that were changed (flipped or moved). */
  changed: string[];
  /** Ids of points removed from training. */
  removed: string[];
}

/** Small seeded generator (mulberry32), so a draw can be repeated exactly. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Keep `count` of each label, chosen at random, in the original order. */
function keepPerLabel(points: readonly Point[], count: (n: number, label: Label) => number, random: () => number): Set<string> {
  const keep = new Set<string>();
  for (const label of [0, 1] as const) {
    const group = points.filter((p) => p.label === label);
    for (const p of shuffled(group, random).slice(0, count(group.length, label))) keep.add(p.id);
  }
  return keep;
}

/** Apply one Break It option to the training data. */
export function breakData(points: readonly Point[], option: BreakOption, seed: number): BrokenData {
  const random = seededRandom(seed);
  switch (option) {
    case "flip-labels": {
      const clickbait = points.filter((p) => p.label === 1);
      const count = mislabelCount(points.length, clickbait.length);
      const flip = new Set(shuffled(clickbait, random).slice(0, count).map((p) => p.id));
      return {
        points: points.map((p) => (flip.has(p.id) ? { ...p, label: (1 - p.label) as Label } : p)),
        degree: 1,
        changed: points.filter((p) => flip.has(p.id)).map((p) => p.id),
        removed: [],
      };
    }
    case "drop-half": {
      // Keep exactly half (rounded up) overall, split across the labels in proportion.
      const target = Math.ceil(points.length / 2);
      const clickbait = points.filter((p) => p.label === 1).length;
      const normal = points.length - clickbait;
      const share = points.length ? Math.round((clickbait * target) / points.length) : 0;
      const keepBait = Math.min(clickbait, Math.max(target - normal, share));
      const keep = keepPerLabel(points, (_n, label) => (label === 1 ? keepBait : target - keepBait), random);
      return {
        points: points.filter((p) => keep.has(p.id)),
        degree: 1,
        changed: [],
        removed: points.filter((p) => !keep.has(p.id)).map((p) => p.id),
      };
    }
    case "add-noise": {
      const moved = points.map((p) => ({
        ...p,
        x: clamp01(p.x + (random() * 2 - 1) * NOISE),
        y: clamp01(p.y + (random() * 2 - 1) * NOISE),
      }));
      return {
        points: moved,
        degree: 1,
        changed: moved.filter((p, i) => p.x !== points[i]!.x || p.y !== points[i]!.y).map((p) => p.id),
        removed: [],
      };
    }
    case "overfit": {
      const keep = keepPerLabel(points, (n) => Math.min(n, OVERFIT_PER_LABEL), random);
      return {
        points: points.filter((p) => keep.has(p.id)),
        degree: 3,
        changed: [],
        removed: points.filter((p) => !keep.has(p.id)).map((p) => p.id),
      };
    }
  }
}

/** How the score on new headlines moved. A change of one headline counts as "about the same". */
export type Outcome = "up" | "same" | "down";

export function outcome(before: Score, after: Score): Outcome {
  const delta = after.correct - before.correct;
  if (delta >= 2) return "up";
  if (delta <= -2) return "down";
  return "same";
}

export const DRAWS_PER_RUN = 20;

export function runBreakBatch(
  points: readonly Point[], testPoints: readonly Point[], cleanModel: Model, option: BreakOption, firstDraw: number,
) {
  const before = { train: score(cleanModel, points), test: score(cleanModel, testPoints), loss: logLoss(cleanModel, testPoints) };
  const tally: Record<Outcome, number> = { up: 0, same: 0, down: 0 };
  const draws = Array.from({ length: DRAWS_PER_RUN }, (_, i) => {
    const number = firstDraw + i;
    const broken = breakData(points, option, number);
    const model = train(broken.points, broken.degree);
    const test = score(model, testPoints);
    const result = outcome(before.test, test);
    tally[result]++;
    return { number, broken, model, train: score(model, broken.points), test, loss: logLoss(model, testPoints), result };
  });
  const highest = Math.max(...Object.values(tally));
  const winners = (Object.keys(tally) as Outcome[]).filter((key) => tally[key] === highest);
  const scores = draws.map((draw) => draw.test.correct).sort((a, b) => a - b);
  const losses = draws.map((draw) => draw.loss).sort((a, b) => a - b);
  const middle = DRAWS_PER_RUN / 2;
  return {
    before, draws, tally, winners,
    minScore: scores[0]!,
    maxScore: scores.at(-1)!,
    medianScore: (scores[middle - 1]! + scores[middle]!) / 2,
    medianLoss: (losses[middle - 1]! + losses[middle]!) / 2,
  };
}

/**
 * The model's call across the chart, as an `n × n` grid of probabilities
 * over the square [lo, hi]² (row 0 is the top, where y = hi). Used to shade the
 * two sides of a curved fence.
 */
export function probabilityGrid(model: Model, n: number, lo = 0, hi = 1): number[][] {
  const at = (i: number) => lo + ((i + 0.5) / n) * (hi - lo);
  return Array.from({ length: n }, (_, row) =>
    Array.from({ length: n }, (_, col) => probability(model, at(col), hi + lo - at(row))),
  );
}

type XY = { x: number; y: number };

/**
 * Clip the square [lo, hi]² by the straight fence. Returns the clickbait side
 * (score ≥ 0) as polygon corners in order, and the points where the fence
 * crosses the square's edges. Both come from the same intersections, so the
 * line and the shading always agree. Weights are rescaled first, so tiny or
 * huge weights behave the same as ordinary ones.
 */
function clipSquare(model: Model, lo: number, hi: number): { polygon: XY[]; crossings: XY[] } {
  const scale = Math.max(...model.weights.map(Math.abs));
  const [w0, w1, w2] = (scale > 0 ? model.weights.map((w) => w / scale) : model.weights) as [number, number, number];
  const s = (p: XY) => w0 + w1 * p.x + w2 * p.y;
  const square = [
    { x: lo, y: lo },
    { x: hi, y: lo },
    { x: hi, y: hi },
    { x: lo, y: hi },
  ];
  const polygon: XY[] = [];
  const crossings: XY[] = [];
  square.forEach((a, i) => {
    const b = square[(i + 1) % square.length]!;
    const sa = s(a);
    const sb = s(b);
    if (sa >= 0) polygon.push(a);
    if ((sa >= 0) !== (sb >= 0)) {
      const t = sa / (sa - sb);
      const hit = { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
      polygon.push(hit);
      if (!crossings.some((c) => Math.abs(c.x - hit.x) < 1e-9 && Math.abs(c.y - hit.y) < 1e-9)) crossings.push(hit);
    }
  });
  return { polygon, crossings };
}

/** For a straight fence, its two ends inside the square [lo, hi]², or null if it doesn't cross the square. */
export function fenceSegment(model: Model, lo = 0, hi = 1): [XY, XY] | null {
  if (model.degree !== 1) return null;
  const { crossings } = clipSquare(model, lo, hi);
  return crossings.length >= 2 ? [crossings[0]!, crossings[1]!] : null;
}

/** For a straight fence, the clickbait side (score ≥ 0) of the square [lo, hi]², as polygon corners in order. */
export function clickbaitRegion(model: Model, lo = 0, hi = 1): XY[] | null {
  if (model.degree !== 1) return null;
  return clipSquare(model, lo, hi).polygon;
}

/**
 * Any fence (straight or curved) traced as short line segments where the
 * probability crosses 50%, by marching squares on an (n + 1) × (n + 1) grid of
 * corners over [lo, hi]². Used to draw the curved fence as a visible line, not
 * only as a change in shading.
 */
export function fenceContour(model: Model, n: number, lo = 0, hi = 1): [XY, XY][] {
  const at = (i: number) => lo + (i / n) * (hi - lo);
  const v: number[][] = Array.from({ length: n + 1 }, (_, j) =>
    Array.from({ length: n + 1 }, (_, i) => probability(model, at(i), at(j)) - 0.5),
  );
  const segments: [XY, XY][] = [];
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      // Corners in order around the cell: (i,j) → (i+1,j) → (i+1,j+1) → (i,j+1).
      const corners = [
        { x: at(i), y: at(j), v: v[j]![i]! },
        { x: at(i + 1), y: at(j), v: v[j]![i + 1]! },
        { x: at(i + 1), y: at(j + 1), v: v[j + 1]![i + 1]! },
        { x: at(i), y: at(j + 1), v: v[j + 1]![i]! },
      ];
      const hits: XY[] = [];
      corners.forEach((a, k) => {
        const b = corners[(k + 1) % 4]!;
        if ((a.v >= 0) !== (b.v >= 0)) {
          const t = a.v / (a.v - b.v);
          hits.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
        }
      });
      if (hits.length === 2) segments.push([hits[0]!, hits[1]!]);
      // Saddle cells (4 crossings): pair them in order around the cell.
      if (hits.length === 4) segments.push([hits[0]!, hits[1]!], [hits[2]!, hits[3]!]);
    }
  }
  return segments;
}
