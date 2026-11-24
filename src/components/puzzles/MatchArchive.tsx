import { useState } from "react";
import type { PuzzleAttemptedEvent } from "../../core/contracts/events";
import type { PuzzleSummary } from "../../core/puzzles/schema";
import { formatDelta, formatTime, puzzleUrl } from "../../core/puzzles/labels";

export function reviewUrl(a: PuzzleAttemptedEvent) {
  return puzzleUrl(a.puzzleId) + "?attempt=" + encodeURIComponent(a.attemptId);
}

export function MatchArchive({ attempts, catalog, compact = false }: {
  attempts: readonly PuzzleAttemptedEvent[]; catalog: readonly PuzzleSummary[]; compact?: boolean;
}) {
  const [limit, setLimit] = useState(10);
  const titles = new Map(catalog.map((p) => [p.id, p.title]));
  const rows = attempts.slice(-(compact ? 3 : limit)).reverse();
  return <section className="pz-archive" id="match-archive">
    <div className="pz-section-head"><h2>Match archive</h2>{attempts.length > 0 && <span>{attempts.length} {attempts.length === 1 ? "attempt" : "attempts"}</span>}</div>
    {rows.length ? <>
      <ul>{rows.map((a) => <li key={a.attemptId}>
        <div>{titles.has(a.puzzleId)
          ? <a href={reviewUrl(a)}>{titles.get(a.puzzleId)}</a>
          : <strong>{a.puzzleId} · unavailable on this build</strong>}
          <small><span data-outcome={a.correct ? "ok" : "miss"}>{a.correct ? "✓ Solved" : "✗ Missed"}</span> · {new Date(a.at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</small>
        </div><span>{formatTime(a.ms)}</span><strong>{a.rated ? formatDelta(a.ratingBefore, a.ratingAfter) : "Replay"}</strong>
      </li>)}</ul>
      {compact && attempts.length > rows.length && <a className="pz-link" href="/puzzles/stats/#match-archive">View full archive →</a>}
      {!compact && attempts.length > limit && <button className="button" onClick={() => setLimit(limit + 10)}>Show more attempts</button>}
    </> : <p className="pz-empty-note">Finish a puzzle to save your answer, solution and time here.</p>}
  </section>;
}
