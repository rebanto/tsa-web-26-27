/** Display helpers and shapes shared by NextTokenFan and its check step. */
export interface FanCandidate {
  token: string;
  p: number;
}
export interface FanPosition {
  token: string;
  top: FanCandidate[];
}

const END_TOKENS = new Set(["<|im_end|>", "<|endoftext|>", "<|eot_id|>"]);

export const isEndToken = (token: string): boolean => END_TOKENS.has(token);

/** Makes invisible parts of a token visible: a leading space, a newline, the end marker. */
export function showToken(token: string): string {
  if (END_TOKENS.has(token)) return "[end of reply]";
  return token.replace(/ /g, "[space]").replace(/\n/g, "↵");
}

export function percent(p: number): string {
  if (p >= 0.995) return `${(p * 100).toFixed(1)}%`;
  if (p >= 0.01) return `${Math.round(p * 100)}%`;
  return p >= 0.001 ? `${(p * 100).toFixed(1)}%` : "<0.1%";
}
