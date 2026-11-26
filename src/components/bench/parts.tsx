/**
 * Shared pieces of the Bench experiments: the clue chart, a judged review row,
 * and the local notebook record. All numbers come from src/core/bench/teach.ts.
 */
import type { ReactNode } from "react";
import { clues, LABEL_NAME, odds, type Clue, type Label, type Model, type QuizResult } from "../../core/bench/teach";

export const LABEL_MARK: Record<Label, string> = { pos: "+", neg: "−" };

/** A label as text with its shape mark, so it never relies on color. */
export function LabelTag({ label, children }: { label: Label; children?: ReactNode }) {
  return (
    <span className="bn-label" data-label={label}>
      <span aria-hidden="true" className="bn-label__mark">{LABEL_MARK[label]}</span>
      {children ?? LABEL_NAME[label]}
    </span>
  );
}

function clueText(clue: Clue) {
  if (Math.abs(clue.weight) < 1e-9) return "no lean";
  return `${odds(clue.weight)} ${clue.weight > 0 ? "Positive" : "Negative"}`;
}

/**
 * The model's strongest clues as a diverging bar chart, with every value also
 * written out as text. Bars use the accent for Positive and ink for Negative,
 * plus the + and − marks, so color is never the only signal.
 */
export function ClueChart({ model, limit = 6, caption, highlight = [] }: {
  model: Model;
  limit?: number;
  caption?: string;
  highlight?: readonly string[];
}) {
  const list = clues(model).slice(0, limit);
  const max = Math.max(1, ...list.map((c) => Math.abs(c.weight)));
  return (
    <figure className="bn-clues">
      {caption && <figcaption className="bn-clues__caption">{caption}</figcaption>}
      <ol className="bn-clues__list">
        {list.map((clue) => {
          const side = clue.weight > 0 ? "pos" : clue.weight < 0 ? "neg" : "none";
          const width = `${(Math.abs(clue.weight) / max) * 100}%`;
          return (
            <li key={clue.word} className="bn-clue" data-side={side} data-flag={highlight.includes(clue.word) || undefined}>
              <span className="bn-clue__word mono">{clue.word}</span>
              <span className="bn-clue__track" aria-hidden="true">
                <span className="bn-clue__half bn-clue__half--neg">{side === "neg" && <span className="bn-clue__bar" style={{ width }} />}</span>
                <span className="bn-clue__half bn-clue__half--pos">{side === "pos" && <span className="bn-clue__bar" style={{ width }} />}</span>
              </span>
              <span className="bn-clue__value">
                {side !== "none" && <span aria-hidden="true">{side === "pos" ? "+ " : "− "}</span>}
                {clueText(clue)}
                <span className="bn-clue__counts"> · in {clue.pos} Positive, {clue.neg} Negative</span>
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

/** One quiz review with its expected label and the strongest clues in the score. */
export function JudgedReview({ result }: { result: QuizResult }) {
  const { example, verdict, correct } = result;
  const deciding = verdict.evidence.filter((e) => e.counted && Math.abs(e.weight) >= 1e-9)
    .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))
    .slice(0, 2);
  const unseen = [...new Set(verdict.evidence.filter((e) => e.reason === "unseen").map((e) => e.word))];
  return (
    <li className="bn-judged" data-correct={correct}>
      <span className="bn-judged__mark" aria-hidden="true">{correct ? "✓" : "✗"}</span>
      <div className="bn-judged__body">
        <p className="bn-judged__text">“{example.text}”</p>
        <p className="bn-judged__call">
          <span className="visually-hidden">{correct ? "Right. " : "Wrong. "}</span>
          Model: {verdict.label ? <LabelTag label={verdict.label} /> : <span className="bn-label">Can't decide</span>}
          <span className="bn-judged__truth"> · our label: {LABEL_NAME[example.label]}</span>
        </p>
        <p className="bn-judged__why">
          {deciding.length > 0
            ? <>Strongest clues: {deciding.map((e, i) => (
              <span key={e.word}>{i > 0 && ", "}<span className="mono">{e.word}</span> ({odds(e.weight)} {e.weight > 0 ? "Positive" : "Negative"})</span>
            ))}</>
            : verdict.label ? "No word pushed either way. The more common training label won." : "No word pushed either way, and both labels were taught equally often."}
          {unseen.length > 0 && <> · never seen: {unseen.map((w, i) => <span key={w}>{i > 0 && ", "}<span className="mono">{w}</span></span>)}</>}
        </p>
      </div>
    </li>
  );
}

// ---------------------------------------------------------------------------
// The notebook: Bench results kept on this device only.
// ---------------------------------------------------------------------------

export interface BenchRecord {
  /** Correct answers on the first test, the best test, and the test size. */
  first: number;
  best: number;
  total: number;
  /** ISO date of the most recent run. */
  date: string;
}

export const BENCH_KEYS = { teach: "syw-bench:teach", teachOff: "syw-bench:teach-off" } as const;

export function readRecord(key: string): BenchRecord | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<BenchRecord>;
    return typeof value.best === "number" && typeof value.total === "number" && typeof value.first === "number"
      ? { first: value.first, best: value.best, total: value.total, date: String(value.date ?? "") }
      : null;
  } catch {
    return null;
  }
}

/** Save a test score. The first score ever stays; the best only goes up. */
export function saveScore(key: string, correct: number, total: number) {
  try {
    const previous = readRecord(key);
    const record: BenchRecord = {
      first: previous?.first ?? correct,
      best: Math.max(previous?.best ?? 0, correct),
      total,
      date: new Date().toISOString().slice(0, 10),
    };
    window.localStorage.setItem(key, JSON.stringify(record));
  } catch {
    // Storage can be blocked (private windows); the experiment works without it.
  }
}
