/**
 * F35: why a final test set stays untouched.
 *
 * Made-up data: every example's answer is a fair coin flip (yes or no). Every
 * candidate "model" also guesses by its own coin flips, so none of them can
 * really predict anything: each one's true accuracy is 50%.
 *
 * We score every candidate on a small validation set and keep the best one.
 * Then we score only that winner on a big test set it was never chosen with.
 * Trying more candidates pushes the winner's validation score up by luck alone.
 * The test score stays near 50%.
 */
import { seededRandom } from "./classifier";

export const VALIDATION_SIZES = [20, 50, 200] as const;
export const TEST_SIZE = 1000;
export const MAX_CANDIDATES = 100;
export const CANDIDATE_STEPS = [1, 5, 20, 100] as const;

const flips = (count: number, random: () => number) => Array.from({ length: count }, () => (random() < 0.5 ? 1 : 0));

export interface Experiment {
  validationAnswers: number[];
  testAnswers: number[];
  /** Each candidate's guesses: validation first, then test. */
  candidates: { validation: number[]; test: number[] }[];
}

/** One fixed draw, so the figure and the tests see the same numbers. */
export function makeExperiment(validationSize: number, seed = 35): Experiment {
  const random = seededRandom(seed * 1000 + validationSize);
  const validationAnswers = flips(validationSize, random);
  const testAnswers = flips(TEST_SIZE, random);
  const candidates = Array.from({ length: MAX_CANDIDATES }, () => ({
    validation: flips(validationSize, random),
    test: flips(TEST_SIZE, random),
  }));
  return { validationAnswers, testAnswers, candidates };
}

/** Percent of guesses that match the answers. */
export function accuracy(guesses: readonly number[], answers: readonly number[]) {
  const right = guesses.filter((g, i) => g === answers[i]).length;
  return (100 * right) / answers.length;
}

export interface Selection {
  /** Validation accuracy of every candidate tried. */
  validationScores: number[];
  /** Index of the winner (first one on a tie). */
  winner: number;
  winnerValidation: number;
  winnerTest: number;
}

/** Try the first `tried` candidates on validation, keep the best, then test only that one. */
export function selectBest(experiment: Experiment, tried: number): Selection {
  const validationScores = experiment.candidates.slice(0, tried).map((c) => accuracy(c.validation, experiment.validationAnswers));
  const winner = validationScores.indexOf(Math.max(...validationScores));
  return {
    validationScores,
    winner,
    winnerValidation: validationScores[winner]!,
    winnerTest: accuracy(experiment.candidates[winner]!.test, experiment.testAnswers),
  };
}
