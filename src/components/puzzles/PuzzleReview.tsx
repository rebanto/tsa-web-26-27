import { Flame } from "lucide-react";
import { CountUp } from "./CountUp";
import type { ReactNode, Ref } from "react";
import type { PuzzleAttemptedEvent } from "../../core/contracts/events";
import { formatDelta, formatTime } from "../../core/puzzles/labels";
import type { Puzzle } from "../../core/puzzles/schema";
import { Context, Evidence, PuzzleBoard, type SourceLink } from "./PuzzleBoard";
import { Badge } from "../ui/badge";
import { textClass } from "./fields";
import { cn } from "@/lib/utils";

export function PuzzleReview({ puzzle, attempt, averageMs, sources, evidence, attribution, headingRef, fresh, streak }: {
  puzzle: Puzzle;
  attempt: PuzzleAttemptedEvent;
  averageMs: number | null;
  sources: SourceLink[];
  evidence?: ReactNode;
  attribution?: ReactNode;
  fresh: boolean;
  streak: number;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const parMs = puzzle.par * 1000;
  const underPar = attempt.correct && attempt.ms <= parMs;
  // Old answers from a retired version of this puzzle can't be drawn on the new board.
  const known = new Set(puzzle.interaction.options.map(({ id }) => id));
  const drawable = attempt.answer.every((id) => known.has(id) || id.includes("-is-"));
  const gained = attempt.rated && attempt.ratingAfter > attempt.ratingBefore;
  const metrics: [string, string][] = [
    ["Your time", formatTime(attempt.ms)],
    ["Par", formatTime(parMs)],
    ["Prior average", averageMs === null ? "No data" : formatTime(averageMs)],
    ["Hint", attempt.hintUsed ? "Used" : "Unused"],
  ];

  return (
    <section aria-labelledby="pz-review-title" className="flex flex-col gap-6">
      <div className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl p-5 sm:gap-4", attempt.correct ? "bg-ok-wash" : "bg-bad-wash")}>
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span aria-hidden="true" className={cn(
            "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-xl font-bold text-white sm:size-12 sm:text-2xl dark:text-black",
            attempt.correct ? "bg-ok" : "bg-bad", fresh && "animate-pop",
          )}>{attempt.correct ? "✓" : "✗"}</span>
          <div className="flex flex-col gap-0.5">
            <h2 id="pz-review-title" tabIndex={-1} ref={headingRef} className="text-2xl font-bold tracking-[-0.02em] text-foreground outline-none">
              {attempt.correct ? "Solved" : "Not quite"}
            </h2>
            <p className="flex flex-wrap items-center gap-x-2 text-sm text-foreground">
              <span className="font-mono tabular-nums">{formatTime(attempt.ms)}</span>
              {attempt.correct && <span className="text-muted-foreground">· {underPar ? "under par" : "over par"} ({formatTime(parMs)})</span>}
              {attempt.correct && streak > 0 && (
                <span className="inline-flex items-center gap-1 font-semibold text-reward-ink">
                  · <Flame className="size-4 text-reward" aria-hidden="true" />
                  <span className="sr-only">streak </span><CountUp from={fresh ? Math.max(0, streak - 1) : streak} to={streak} />
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Badge variant={gained ? "reward" : "secondary"} className={cn("text-sm", fresh && gained && "animate-pop")}>
            {attempt.rated ? formatDelta(attempt.ratingBefore, attempt.ratingAfter) : "Unrated"}
          </Badge>
          <span className="text-sm text-muted-foreground tabular-nums">{attempt.rated ? <>Rating <CountUp from={fresh && attempt.correct ? attempt.ratingBefore : attempt.ratingAfter} to={attempt.ratingAfter} /></> : "Replay"}</span>
        </div>
      </div>

      <p className="text-lg font-semibold text-foreground">{puzzle.prompt}</p>
      {puzzle.context && <Context label="Case notes" text={puzzle.context} />}
      <Evidence puzzle={puzzle} />
      {drawable
        ? <PuzzleBoard puzzle={puzzle} picked={attempt.answer} review />
        : <p className="text-muted-foreground">You answered an earlier version of this puzzle. The board can't show that answer.</p>}
      {attribution && <div className="prose max-w-none empty:hidden">{attribution}</div>}
      <div className="flex flex-col gap-3 rounded-xl bg-muted p-5">
        <h3 className="font-semibold text-foreground">Why this is the answer</h3>
        <p className="text-foreground">{puzzle.explanation}</p>
        <p className="text-foreground"><strong className="font-semibold">Remember:</strong> {puzzle.takeaway}</p>
        {!!sources.length && <p className="text-sm text-muted-foreground">Sources: {sources.map((s, i) => <span key={s.id}>{i > 0 && "; "}<a className={textClass.link} href={`/references/#${s.id}`}>{s.cite}</a>, <cite>{s.title}</cite></span>)}</p>}
        {evidence && <div className="prose max-w-none empty:hidden">{evidence}</div>}
      </div>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {metrics.map(([name, value]) => (
          <div key={name} className="flex flex-col gap-0.5 rounded-lg border border-border p-3">
            <dt className="text-xs text-muted-foreground">{name}</dt><dd className="font-semibold tabular-nums text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
