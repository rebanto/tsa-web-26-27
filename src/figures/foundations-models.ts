export type Bit = 0 | 1;
export type Lights = readonly [Bit, Bit];
export type Weights = readonly [number, number, number];

export const INITIAL_WEIGHTS: Weights = [-1, 0, 1];

export function perceptronScore([bias, left, right]: Weights, input: Lights): number {
  return bias + left * input[0] + right * input[1];
}

export function perceptronOutput(weights: Weights, input: Lights): Bit {
  return perceptronScore(weights, input) >= 0 ? 1 : 0;
}

export function teachPerceptron(weights: Weights, [left, right]: Lights, label: Bit): Weights {
  const error = label - perceptronOutput(weights, [left, right]);
  return [weights[0] + error, weights[1] + error * left, weights[2] + error * right];
}

export interface TrainingLabel {
  color: "Blue" | "Orange";
  label: Bit;
}

export const SAMPLE_LABELS: readonly TrainingLabel[] = [
  { color: "Blue", label: 1 },
  { color: "Blue", label: 1 },
  { color: "Blue", label: 0 },
  { color: "Orange", label: 0 },
  { color: "Orange", label: 0 },
];

export function tallyLabels(examples: readonly TrainingLabel[], color: TrainingLabel["color"]) {
  const matching = examples.filter((example) => example.color === color);
  const yes = matching.filter((example) => example.label === 1).length;
  return { yes, total: matching.length, predictsYes: yes > matching.length / 2 };
}

export type Clue = "All" | "Guitar" | "Drum";
const DECKS = [
  { name: "Music deck", Guitar: 1, Drum: 1 },
  { name: "Mixed deck", Guitar: 1, Drum: 5 },
] as const;

export function matchingCards(clue: Clue) {
  const counts = DECKS.map((deck) => ({
    name: deck.name,
    count: clue === "All" ? deck.Guitar + deck.Drum : deck[clue],
  }));
  const total = counts.reduce((sum, deck) => sum + deck.count, 0);
  return { counts, total, musicShare: counts[0]!.count / total };
}

export function mean(values: readonly [number, ...number[]]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
