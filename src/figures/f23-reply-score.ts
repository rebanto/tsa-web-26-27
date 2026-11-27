/**
 * F23 Hallucinations: score a whole recorded reply. The model gave each token a
 * probability given the tokens before it, so the chance of the whole reply is
 * their product (the chain rule of probability). The browser multiplies the
 * recorded numbers; it never reruns or re-scales the model.
 */
export interface ScoredToken { token: string; p: number }

/** The running product after each token: [p₁, p₁p₂, p₁p₂p₃, …]. */
export function runningProduct(tokens: readonly ScoredToken[]): number[] {
  const out: number[] = [];
  let total = 1;
  for (const { p } of tokens) {
    total *= p;
    out.push(total);
  }
  return out;
}

export const replyProbability = (tokens: readonly ScoredToken[]) => runningProduct(tokens).at(-1) ?? 1;

/** The recorded token whose probability lowered the total most. */
export function weakestToken(tokens: readonly ScoredToken[]): number {
  return tokens.reduce((low, t, i) => (t.p < tokens[low]!.p ? i : low), 0);
}

/** A chance as a percent. A recorded chance below 1 never shows as 100%. */
export const pct = (p: number, places = 1) => {
  const step = 10 ** -places;
  if (p < 1 && p * 100 > 100 - step / 2) return `>${(100 - step).toFixed(places)}%`;
  return `${(p * 100).toFixed(places)}%`;
};

/** Token text for display: spaces shown as a middle dot, like the F3 fan. */
export const showToken = (token: string) => token.replace(/ /g, "·");
