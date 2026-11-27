import { useState } from "react";
import type { PuzzleAttemptedEvent } from "../../core/contracts/events";
import type { PuzzleSummary } from "../../core/puzzles/schema";
import { formatDelta, formatTime, puzzleUrl } from "../../core/puzzles/labels";
import { Button } from "../ui/button";
import { ResultMark } from "../bench/parts";
import { textClass } from "./fields";
import { cn } from "@/lib/utils";

export function reviewUrl(a: PuzzleAttemptedEvent) {
  return puzzleUrl(a.puzzleId) + "?attempt=" + encodeURIComponent(a.attemptId);
}

export function MatchArchive({ attempts, catalog, compact = false }: {
  attempts: readonly PuzzleAttemptedEvent[]; catalog: readonly PuzzleSummary[]; compact?: boolean;
}) {
  const [limit, setLimit] = useState(10);
  const titles = new Map(catalog.map((p) => [p.id, p.title]));
  const rows = attempts.slice(-(compact ? 3 : limit)).reverse();
  return <section data-ui className="flex scroll-mt-[calc(var(--header-h)+1rem)] flex-col gap-3" id="match-archive" aria-labelledby="pz-archive-title">
    <div className="flex items-baseline justify-between gap-3">
      <h2 id="pz-archive-title" className="text-xl font-bold tracking-[-0.015em] text-foreground">Match archive</h2>
      {attempts.length > 0 && <span className="text-sm tabular-nums text-muted-foreground">{attempts.length} {attempts.length === 1 ? "attempt" : "attempts"}</span>}
    </div>
    {rows.length ? <>
      <ul className="flex flex-col border-t border-border">{rows.map((a) => <li key={a.attemptId} className="flex items-center gap-3 border-b border-border py-3">
        <ResultMark ok={a.correct} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {titles.has(a.puzzleId)
            ? <a className="font-semibold text-foreground underline-offset-4 hover:underline" href={reviewUrl(a)}>{titles.get(a.puzzleId)}</a>
            : <span className="font-semibold text-foreground">{a.puzzleId} · not on this build</span>}
          <span className="text-sm text-muted-foreground">
            {new Date(a.at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} · <span className="font-mono tabular-nums">{formatTime(a.ms)}</span>
          </span>
        </div>
        <strong className="shrink-0 text-sm font-semibold tabular-nums text-foreground">{a.rated ? formatDelta(a.ratingBefore, a.ratingAfter) : "Replay"}</strong>
      </li>)}</ul>
      {compact && attempts.length > rows.length && <a className={cn(textClass.link, "text-sm")} href="/puzzles/stats/#match-archive">View full archive</a>}
      {!compact && attempts.length > limit && <Button variant="outline" className="w-full sm:w-fit" onClick={() => setLimit(limit + 10)}>Show more</Button>}
    </> : <p className="text-muted-foreground">Nothing yet. Finish a puzzle to save your answer and time here.</p>}
  </section>;
}
