/**
 * F4 figure 4.4: which tokens of a chat fit inside a context window.
 *
 * Pure and small, so the island stays light: the tokens themselves are counted
 * at build time with the real cl100k_base encoder (F4ContextWindow.astro), and
 * this file only decides which of them the window covers.
 */

export interface ChatTurn {
  speaker: "Student" | "Tutor";
  /** Token texts in order, as the encoder split this message. */
  tokens: string[];
  /** The message that sets the rule the lesson follows. */
  rule?: boolean;
}

export type TurnState = "in" | "partial" | "out";

export interface WindowedTurn extends ChatTurn {
  /** How many of this turn's tokens fall before the window starts. */
  outside: number;
  state: TurnState;
}

export interface WindowResult {
  turns: WindowedTurn[];
  total: number;
  /** Tokens before the window: what the model can no longer read. */
  outside: number;
  /** Where the rule message stands, if it is shown. */
  rule: TurnState | null;
}

/**
 * Keep the last `size` tokens, as a simple chat app would when a chat grows
 * past the window: the oldest text is dropped first.
 */
export function applyWindow(turns: readonly ChatTurn[], size: number): WindowResult {
  const total = turns.reduce((n, t) => n + t.tokens.length, 0);
  let skip = Math.max(0, total - size);
  const outsideTotal = skip;
  const windowed = turns.map((turn): WindowedTurn => {
    const outside = Math.min(skip, turn.tokens.length);
    skip -= outside;
    const state: TurnState = outside === 0 ? "in" : outside === turn.tokens.length ? "out" : "partial";
    return { ...turn, outside, state };
  });
  const rule = windowed.find((t) => t.rule)?.state ?? null;
  return { turns: windowed, total, outside: outsideTotal, rule };
}
