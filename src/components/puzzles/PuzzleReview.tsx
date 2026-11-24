import { CountUp } from "./CountUp";
import type { ReactNode, Ref } from "react";
import type { PuzzleAttemptedEvent } from "../../core/contracts/events";
import { formatDelta, formatTime } from "../../core/puzzles/labels";
import type { Puzzle } from "../../core/puzzles/schema";
import { Evidence, PuzzleBoard, type SourceLink } from "./PuzzleBoard";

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

  return (
    <section aria-labelledby="pz-review-title" className="pz-review">
      <div className="pz-result" data-result={attempt.correct ? "correct" : "incorrect"}>
        <div>
          <h2 id="pz-review-title" tabIndex={-1} ref={headingRef}>
            {attempt.correct ? "✓ Solved" : "✗ Not quite"}
          </h2>
          <p className="pz-result-sub">
            {formatTime(attempt.ms)}{attempt.correct && <> · {underPar ? "under par" : "over par"} ({formatTime(parMs)})</>}
            {attempt.correct && <> · streak <CountUp from={fresh ? Math.max(0, streak - 1) : streak} to={streak} /></>}
          </p>
        </div>
        <div className="pz-result-rating">
          <strong>{attempt.rated ? formatDelta(attempt.ratingBefore, attempt.ratingAfter) : "Unrated"}</strong>
          <span>{attempt.rated ? <>Rating <CountUp from={fresh && attempt.correct ? attempt.ratingBefore : attempt.ratingAfter} to={attempt.ratingAfter} /></> : "Replay"}</span>
        </div>
      </div>
      <p className="pz-review-question">{puzzle.prompt}</p>
      {puzzle.context && <div className="pz-context"><span>Case notes</span><p>{puzzle.context}</p></div>}
      <Evidence puzzle={puzzle} />
      {drawable
        ? <PuzzleBoard puzzle={puzzle} picked={attempt.answer} review />
        : <p className="pz-empty-note">This answer came from an earlier version of the puzzle, so it can’t be shown on this board.</p>}
      {attribution}
      <div className="pz-review-reason">
        <h3>Why this is the answer</h3>
        <p>{puzzle.explanation}</p>
        <p className="pz-takeaway"><strong>Remember</strong> {puzzle.takeaway}</p>
        {!!sources.length && <p className="pz-review-sources">Sources: {sources.map((s, i) => <span key={s.id}>{i > 0 && "; "}<a href={`/references/#${s.id}`}>{s.cite}</a>, <cite>{s.title}</cite></span>)}</p>}
        {evidence}
      </div>
      <dl className="pz-review-metrics">
        <div><dt>Your time</dt><dd>{formatTime(attempt.ms)}</dd></div>
        <div><dt>Par</dt><dd>{formatTime(parMs)}</dd></div>
        <div><dt>Prior average</dt><dd>{averageMs === null ? "—" : formatTime(averageMs)}</dd></div>
        <div><dt>Hint</dt><dd>{attempt.hintUsed ? "Used" : "Unused"}</dd></div>
      </dl>
    </section>
  );
}
