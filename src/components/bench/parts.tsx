/**
 * Shared pieces of the Bench experiments: the clue chart, a judged review row,
 * and the local notebook record. All numbers come from src/core/bench/teach.ts.
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { clues, LABEL_NAME, odds, type Clue, type Label, type Model, type QuizResult } from "../../core/bench/teach";

export const LABEL_MARK: Record<Label, string> = { pos: "+", neg: "−" };

/** A label as text with its shape mark, so it never relies on color. Gray only: labels are data, not status. */
export function LabelTag({ label, children }: { label: Label | null; children?: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold leading-5",
        label === "pos" ? "bg-foreground text-background" : "border border-border-strong text-foreground",
      )}
    >
      {label && <span aria-hidden="true" className="font-bold">{LABEL_MARK[label]}</span>}
      {children ?? (label ? LABEL_NAME[label] : "Can't decide")}
    </span>
  );
}

function clueText(clue: Clue) {
  if (Math.abs(clue.weight) < 1e-9) return "no lean";
  return `${odds(clue.weight)} ${clue.weight > 0 ? "Positive" : "Negative"}`;
}

/**
 * The model's strongest clues as a diverging bar chart, with every value also
 * written out as text. Positive bars are solid ink, Negative bars are gray,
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
    <figure className="flex min-w-0 flex-col gap-3">
      {caption && <figcaption className="text-sm text-muted-foreground">{caption}</figcaption>}
      <div className="flex justify-between text-xs font-semibold text-muted-foreground" aria-hidden="true">
        <span>− Negative</span><span>Positive +</span>
      </div>
      <ol className="flex flex-col gap-3">
        {list.map((clue) => {
          const side = clue.weight > 0 ? "pos" : clue.weight < 0 ? "neg" : "none";
          const width = `${(Math.abs(clue.weight) / max) * 100}%`;
          const flagged = highlight.includes(clue.word);
          return (
            <li key={clue.word} className="grid grid-cols-[minmax(4.5rem,auto)_1fr] items-center gap-x-3 gap-y-1">
              <span className={cn("font-mono text-sm font-semibold text-foreground", flagged && "underline decoration-unsure decoration-wavy decoration-[1.5px] underline-offset-4")}>
                {clue.word}
              </span>
              <span className="relative grid h-3 grid-cols-2" aria-hidden="true">
                <span className="flex justify-end">{side === "neg" && <span className="block h-full rounded-l-sm bg-muted-foreground transition-[width] duration-200 ease-out" style={{ width }} />}</span>
                <span className="flex">{side === "pos" && <span className="block h-full rounded-r-sm bg-foreground transition-[width] duration-200 ease-out" style={{ width }} />}</span>
                <span className="absolute inset-y-[-3px] left-1/2 w-px bg-border-strong" />
              </span>
              <span className="col-start-2 text-xs tabular-nums text-muted-foreground">
                {side !== "none" && <span aria-hidden="true">{side === "pos" ? "+ " : "− "}</span>}
                {clueText(clue)} · in {clue.pos} Positive, {clue.neg} Negative
                {flagged && <span className="sr-only"> (a food word)</span>}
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
    <li className="flex gap-3 border-b border-border py-3 last:border-b-0">
      <ResultMark ok={correct} />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-foreground">&quot;{example.text}&quot;</p>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span>Model:</span> <LabelTag label={verdict.label ?? null} />
          <span>· ours: {LABEL_NAME[example.label]}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          {deciding.length > 0
            ? <>Strongest clues: {deciding.map((e, i) => (
              <span key={e.word}>{i > 0 && ", "}<span className="font-mono">{e.word}</span> ({odds(e.weight)} {e.weight > 0 ? "Positive" : "Negative"})</span>
            ))}</>
            : verdict.label ? "No word pushed either way. The more common training label won." : "No word pushed either way, and both labels were taught equally often."}
          {unseen.length > 0 && <> · never seen: {unseen.map((w, i) => <span key={w}>{i > 0 && ", "}<span className="font-mono">{w}</span></span>)}</>}
        </p>
      </div>
    </li>
  );
}

/** ✓ or ✗ in a status circle, with words for screen readers. Answers only. */
export function ResultMark({ ok, className }: { ok: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-bold", ok ? "bg-ok-wash text-ok" : "bg-bad-wash text-bad", className)}>
      <span aria-hidden="true">{ok ? "✓" : "✗"}</span>
      <span className="sr-only">{ok ? "Right" : "Wrong"}</span>
    </span>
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
