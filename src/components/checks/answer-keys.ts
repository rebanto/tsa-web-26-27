/**
 * One-key answers (visual.md, "Interaction patterns"): on a keyboard, `1`–`9`
 * pick the matching option of the check that has focus, `Enter` checks the
 * answer, and after the reveal `Enter` or `Space` moves on to the next step.
 * Touch never depends on these keys.
 */
export type AnswerKeyAction = { kind: "pick"; index: number } | { kind: "submit" } | { kind: "next" } | null;

export interface AnswerKeyState {
  /** How many options the number keys can reach. */
  options: number;
  revealed: boolean;
  /** Where the key was pressed. Typing in a text box never triggers an answer. */
  target?: { tagName?: string; isContentEditable?: boolean; type?: string } | null;
  /** True for Ctrl/Alt/Meta, so browser shortcuts keep working. */
  modified?: boolean;
}

const TYPING_INPUTS = new Set(["text", "search", "email", "url", "tel", "number", "password"]);

function isTyping(target: AnswerKeyState["target"]): boolean {
  if (!target) return false;
  const tag = target.tagName?.toUpperCase();
  if (tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) return true;
  return tag === "INPUT" && TYPING_INPUTS.has((target.type ?? "text").toLowerCase());
}

export function answerKey(key: string, state: AnswerKeyState): AnswerKeyAction {
  if (state.modified || isTyping(state.target)) return null;
  if (state.revealed) {
    // Space on a focused button already clicks it; only claim it when no button has focus.
    const onButton = state.target?.tagName?.toUpperCase() === "BUTTON" || state.target?.tagName?.toUpperCase() === "A";
    if (key === "Enter" && !onButton) return { kind: "next" };
    if (key === " " && !onButton) return { kind: "next" };
    return null;
  }
  if (/^[1-9]$/.test(key)) {
    const index = Number(key) - 1;
    return index < state.options ? { kind: "pick", index } : null;
  }
  if (key === "Enter") {
    // Enter on a button (e.g. a sort bin) activates that button instead.
    const tag = state.target?.tagName?.toUpperCase();
    return tag === "BUTTON" || tag === "A" || tag === "SUMMARY" ? null : { kind: "submit" };
  }
  return null;
}
