export const TARGET_WORDS = ["plane", "rocket", "glider", "balloon"] as const;
export const CONTEXT_RADIUS = 2;

// Original sentences written for F8 and dedicated to the public domain under CC0 1.0.
export const FLIGHT_TEXT = [
  "The plane needs fuel.",
  "The plane burns fuel.",
  "The plane flies overhead.",
  "The rocket needs fuel.",
  "The rocket burns fuel.",
  "The glider needs wind.",
  "The glider rides wind.",
  "The glider flies overhead.",
  "The balloon needs wind.",
  "The balloon needs fuel.",
];

export const PAPER_PLANE_TEXT = [
  "The plane needs wind.",
  "The plane rides wind.",
  ...FLIGHT_TEXT.slice(2),
];

export function wordsIn(sentence: string): string[] {
  return sentence.toLowerCase().match(/[a-z]+/g) ?? [];
}

export function countVectors(sentences: readonly string[]) {
  const tokens = sentences.map(wordsIn);
  const vocabulary = [...new Set(tokens.flat())].sort();
  const columns = new Map(vocabulary.map((word, index) => [word, index]));
  const vectors = vocabulary.map(() => vocabulary.map(() => 0));

  for (const sentence of tokens) {
    for (const [index, word] of sentence.entries()) {
      const row = vectors[columns.get(word)!]!;
      const start = Math.max(0, index - CONTEXT_RADIUS);
      const end = Math.min(sentence.length - 1, index + CONTEXT_RADIUS);
      for (let neighbor = start; neighbor <= end; neighbor++) {
        if (neighbor === index) continue;
        const column = columns.get(sentence[neighbor]!)!;
        row[column] = row[column]! + 1;
      }
    }
  }

  return {
    vocabulary,
    row: (word: string) => vectors[columns.get(word) ?? -1],
  };
}

export function cosine(left: readonly number[], right: readonly number[]): number | null {
  const lengthProduct = Math.hypot(...left) * Math.hypot(...right);
  if (lengthProduct === 0) return null;
  const dot = left.reduce((total, count, index) => total + count * right[index]!, 0);
  return Math.min(1, dot / lengthProduct);
}

export function flightView(sentences: readonly string[], target: typeof TARGET_WORDS[number]) {
  const { row, vocabulary } = countVectors(sentences);
  const counts = row(target)!;
  const neighbors = TARGET_WORDS.filter((word) => word !== target)
    .map((word) => ({ word, similarity: cosine(counts, row(word)!)! }))
    .sort((a, b) => b.similarity - a.similarity || a.word.localeCompare(b.word, "en"));
  // Coordinate selection keeps the two plotted dimensions readable as actual counts.
  const fuel = vocabulary.indexOf("fuel");
  const wind = vocabulary.indexOf("wind");
  const points = TARGET_WORDS.map((word) => ({ word, fuel: row(word)![fuel]!, wind: row(word)![wind]! }));
  return { counts, vocabulary, neighbors, points };
}
