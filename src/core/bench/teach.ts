/**
 * Teach the Model: the real code the Bench experiments run.
 *
 * A binary multinomial Naive Bayes text classifier (Jurafsky & Martin,
 * Speech and Language Processing, the Naive Bayes chapter). It learns only
 * from the examples the visitor labels:
 *
 *   1. Each review becomes the set of words in it (each word counted once per
 *      review), minus a short list of common words that carry no opinion.
 *   2. For each label, count how many reviews of that label contain each word.
 *   3. To judge a new review, add up, for every word the model has seen,
 *        log P(word | Positive) − log P(word | Negative)
 *      with add-one smoothing, plus the log ratio of how many reviews of each
 *      label it was taught. Above zero means Positive, below zero Negative.
 *
 * Words it never saw in training are skipped, as in the textbook. There is no
 * randomness anywhere: the same examples always give the same model.
 */

export type Label = "pos" | "neg";
export const LABELS: readonly Label[] = ["pos", "neg"];
export const LABEL_NAME: Record<Label, string> = { pos: "Positive", neg: "Negative" };

export interface Example {
  id: string;
  text: string;
  label: Label;
}

/**
 * Common words skipped before counting. They appear in nearly every review,
 * so with a handful of examples they would only add noise. Shown in How this
 * works so the visitor can see exactly what is skipped.
 */
export const SKIPPED_WORDS: readonly string[] = [
  "a", "an", "and", "are", "at", "be", "but", "for", "had", "have", "i", "in", "is", "it", "it's",
  "my", "of", "on", "our", "so", "that", "the", "this", "to", "was", "we", "were", "with",
];
const SKIPPED = new Set(SKIPPED_WORDS);

/** Words: letters, optionally joined by an apostrophe (so "didn't" is one word). */
const WORD = /\p{L}+(?:['’]\p{L}+)*/gu;

/** Every word in the text, lowercased, in order. */
export function words(text: string): string[] {
  return (text.match(WORD) ?? []).map((w) => w.toLowerCase().replace(/’/g, "'"));
}

/** The words the model counts: each distinct word once, common words skipped. */
export function features(text: string): string[] {
  return [...new Set(words(text).filter((w) => !SKIPPED.has(w)))];
}

export function isSkipped(word: string): boolean {
  return SKIPPED.has(word.toLowerCase().replace(/’/g, "'"));
}

export interface Model {
  /** Reviews taught, per label. */
  docs: Record<Label, number>;
  /** For each label, how many of its reviews contain each word. */
  counts: Record<Label, Map<string, number>>;
  /** Sum of the counts per label (the denominator before smoothing). */
  totals: Record<Label, number>;
  vocabulary: string[];
}

export function train(examples: readonly Pick<Example, "text" | "label">[]): Model {
  const docs: Record<Label, number> = { pos: 0, neg: 0 };
  const counts: Record<Label, Map<string, number>> = { pos: new Map(), neg: new Map() };
  const totals: Record<Label, number> = { pos: 0, neg: 0 };
  const vocabulary = new Set<string>();
  for (const example of examples) {
    docs[example.label]++;
    for (const word of features(example.text)) {
      counts[example.label].set(word, (counts[example.label].get(word) ?? 0) + 1);
      totals[example.label]++;
      vocabulary.add(word);
    }
  }
  return { docs, counts, totals, vocabulary: [...vocabulary].sort() };
}

/** True once the model has at least one example of each label. */
export function ready(model: Model): boolean {
  return model.docs.pos > 0 && model.docs.neg > 0;
}

/** log P(word | label) with add-one smoothing over the training vocabulary. */
function logLikelihood(model: Model, word: string, label: Label): number {
  const v = model.vocabulary.length;
  return Math.log(((model.counts[label].get(word) ?? 0) + 1) / (model.totals[label] + v));
}

/**
 * How much one word pushes toward Positive (above 0) or Negative (below 0):
 * log P(word | Positive) − log P(word | Negative).
 */
export function wordWeight(model: Model, word: string): number {
  return logLikelihood(model, word, "pos") - logLikelihood(model, word, "neg");
}

/** The starting lean from how many reviews of each label were taught. */
export function priorWeight(model: Model): number {
  return Math.log(model.docs.pos / model.docs.neg);
}

export interface WordEvidence {
  word: string;
  /** False for skipped words and words the model never saw in training. */
  counted: boolean;
  reason?: "skipped" | "unseen";
  weight: number;
}

export interface Verdict {
  /** Null when the evidence is exactly balanced. */
  label: Label | null;
  score: number;
  prior: number;
  /** The model's probability that the review is Positive. */
  pPositive: number;
  /** One entry per word in reading order (repeats included, counted once). */
  evidence: WordEvidence[];
}

export function classify(model: Model, text: string): Verdict {
  if (!ready(model)) throw new Error("The model needs at least one example of each label.");
  const known = new Set(model.vocabulary);
  const counted = new Set<string>();
  const prior = priorWeight(model);
  let score = prior;
  const evidence = words(text).map((word): WordEvidence => {
    if (SKIPPED.has(word)) return { word, counted: false, reason: "skipped", weight: 0 };
    if (!known.has(word)) return { word, counted: false, reason: "unseen", weight: 0 };
    const weight = wordWeight(model, word);
    if (!counted.has(word)) {
      counted.add(word);
      score += weight;
    }
    return { word, counted: true, weight };
  });
  // Round away floating-point dust so an exact balance reads as a tie.
  const rounded = Math.abs(score) < 1e-9 ? 0 : score;
  return {
    label: rounded > 0 ? "pos" : rounded < 0 ? "neg" : null,
    score: rounded,
    prior,
    pPositive: 1 / (1 + Math.exp(-rounded)),
    evidence,
  };
}

export interface Clue {
  word: string;
  weight: number;
  /** Taught reviews of each label that contain the word. */
  pos: number;
  neg: number;
}

/** Every word the model learned, strongest pull first (ties alphabetical). */
export function clues(model: Model): Clue[] {
  return model.vocabulary
    .map((word) => ({
      word,
      weight: wordWeight(model, word),
      pos: model.counts.pos.get(word) ?? 0,
      neg: model.counts.neg.get(word) ?? 0,
    }))
    .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight) || a.word.localeCompare(b.word));
}

export interface QuizResult {
  example: Example;
  verdict: Verdict;
  correct: boolean;
}

export function quiz(model: Model, examples: readonly Example[]): QuizResult[] {
  return examples.map((example) => {
    const verdict = classify(model, example.text);
    return { example, verdict, correct: verdict.label === example.label };
  });
}

export const correctCount = (results: readonly QuizResult[]) => results.filter((r) => r.correct).length;

/** "2.5×" style odds for a weight, so a visitor can read a log ratio. */
export function odds(weight: number): string {
  const ratio = Math.exp(Math.abs(weight));
  return `${ratio >= 10 ? ratio.toFixed(0) : ratio.toFixed(1)}×`;
}

/** Shortcut words in a deck: the words the deck designer flags as topic, not opinion. */
export function strongestShortcut(model: Model, shortcutWords: readonly string[]): Clue | undefined {
  const flagged = new Set(shortcutWords);
  return clues(model).find((clue) => flagged.has(clue.word) && Math.abs(clue.weight) > 0);
}
