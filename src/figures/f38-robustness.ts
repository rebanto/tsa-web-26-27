/**
 * F38: robustness. Lesson 2's clickbait filter, trained once on its 24
 * training headlines (the same model Lesson 11 tests), meets held-back
 * headlines whose style has changed but whose labels have not.
 *
 * Each style change rewrites the headline text, then the filter measures the
 * new text exactly as before (ALL-CAPS share and "!" count) and predicts.
 */
import { isAllCapsWord, predict, toPoint, type Label } from "./classifier";
import { SAMPLE_HEADLINES } from "./f2-sample-headlines";
import { MODEL } from "./f11-error-types";

export const SHIFTS = [
  { id: "none", name: "No change", detail: "The held-back headlines as written." },
  { id: "bang", name: "Add one !", detail: "Every headline ends with one extra exclamation mark." },
  { id: "shout", name: "Shout one word", detail: "Each headline’s first word with at least two letters is written in ALL CAPS." },
  { id: "calm", name: "Calm rewrite", detail: "Every ! is removed and ALL-CAPS words get normal capitals." },
] as const;
export type Shift = (typeof SHIFTS)[number]["id"];

const WORD = /\p{L}[\p{L}'’]*/gu;

/** Rewrites the text only. The label stays the same. */
export function restyle(text: string, shift: Shift): string {
  if (shift === "bang") return `${text}!`;
  if (shift === "shout") {
    let done = false;
    return text.replace(WORD, (word) => {
      if (done || word.replace(/['’]/g, "").length < 2) return word;
      done = true;
      return word.toUpperCase();
    });
  }
  if (shift === "calm") {
    return text
      .replace(/!/g, "")
      .replace(WORD, (word) => (isAllCapsWord(word) ? word[0] + word.slice(1).toLowerCase() : word))
      .trim();
  }
  return text;
}

export interface Scored { id: string; text: string; label: Label; flagged: boolean }

export const HELD_BACK_HEADLINES = SAMPLE_HEADLINES.filter((h) => h.set === "test");

export function scoreShift(shift: Shift): Scored[] {
  return HELD_BACK_HEADLINES.map((h) => {
    const text = restyle(h.text, shift);
    const p = toPoint({ id: h.id, text, label: h.label });
    return { id: h.id, text, label: h.label, flagged: predict(MODEL, p.x, p.y) === 1 };
  });
}

export interface ShiftReport {
  right: number;
  total: number;
  /** Normal headlines flagged as clickbait. */
  falseAlarms: number;
  /** Clickbait headlines let through. */
  misses: number;
}

export function report(shift: Shift): ShiftReport {
  const scored = scoreShift(shift);
  const falseAlarms = scored.filter((s) => s.label === 0 && s.flagged).length;
  const misses = scored.filter((s) => s.label === 1 && !s.flagged).length;
  return { right: scored.length - falseAlarms - misses, total: scored.length, falseAlarms, misses };
}

export const percent = (r: ShiftReport) => Math.round((100 * r.right) / r.total);
