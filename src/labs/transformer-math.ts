export function tokenLabel(text: string) {
  return text.replaceAll(" ", "␣").replaceAll("\n", "↵").replaceAll("\t", "⇥") || "(empty)";
}

export const percentage = (p: number) => `${(p * 100).toFixed(1)}%`;

/** A subtract-max softmax over the entire vocabulary, using float64 arithmetic. */
export function distribution(logits: Float32Array, temperature: number) {
  const best = logits.reduce((max, logit) => Math.max(max, logit), -Infinity);
  const probabilities = Float64Array.from(logits, (logit) => Math.exp((logit - best) / temperature));
  const normalizer = probabilities.reduce((sum, weight) => sum + weight, 0);
  return probabilities.map((weight) => weight / normalizer);
}

/** Search the cumulative distribution. The caller provides a draw in [0, 1). */
export function sampleToken(probabilities: Float64Array, draw: number) {
  let remaining = draw;
  for (let index = 0; index < probabilities.length; index += 1) {
    remaining -= probabilities[index]!;
    if (remaining < 0) return index;
  }
  // The accumulated sum can be fractionally below 1 due to rounding.
  return probabilities.findLastIndex((probability) => probability > 0);
}

export function decodeVocabulary(bytes: ArrayBuffer, size: number) {
  const view = new DataView(bytes);
  const logits = Float32Array.from({ length: size }, (_, index) => view.getFloat32(index * 4, true));
  const tokens: unknown = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, size * 4)));
  if (!Array.isArray(tokens) || tokens.length !== size || !tokens.every((token): token is string => typeof token === "string")) {
    throw new Error("Invalid token vocabulary");
  }
  return { logits, tokens };
}
