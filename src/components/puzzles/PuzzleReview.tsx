import type { ReactNode, Ref } from "react";
import type { PuzzleAttemptedEvent } from "../../core/contracts/events";
import { formatDelta, formatTime } from "../../core/puzzles/labels";
import type { Puzzle } from "../../core/puzzles/schema";

export function PuzzleReview({ puzzle, attempt, averageMs, evidence, attribution, headingRef }: {
  puzzle: Puzzle;
  attempt: PuzzleAttemptedEvent;
  averageMs: number | null;
  evidence?: ReactNode;
  attribution?: ReactNode;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const texts = new Map(puzzle.interaction.options.map(({ id, text }) => [id, text] as const));
  const code = puzzle.interaction.kind === "choose" && puzzle.interaction.layout === "tokens";
  const isExcerpt = puzzle.recording?.display === "options";

  return (
    <section aria-labelledby="pz-review-title">
      <div className="pz-result" data-result={attempt.correct ? "correct" : "incorrect"}>
        <h2 id="pz-review-title" tabIndex={-1} ref={headingRef}>
          {attempt.correct ? "✓ Solved" : "✗ Not quite"}
        </h2>
        <div>
          <strong>{attempt.rated ? formatDelta(attempt.ratingBefore, attempt.ratingAfter) : "Unrated"}</strong>
          <span>{attempt.rated ? `Rating ${attempt.ratingAfter}` : "Replay"}</span>
        </div>
      </div>
      <p className="pz-review-question">{puzzle.prompt}</p>
      <div className="pz-review-answers" data-ai-example={isExcerpt || undefined}>
        {[
          { title: "Your answer", values: attempt.answer },
          { title: "Solution", values: puzzle.solution },
        ].map(({ title, values }) => (
          <div key={title}>
            <h3>{title}</h3>
            {values.length > 1 ? (
              <ol>{values.map((id) => <li key={id}>{texts.get(id) ?? "Archived option"}</li>)}</ol>
            ) : <p className={code ? "mono" : undefined}>{texts.get(values[0]!) ?? "Archived option"}</p>}
          </div>
        ))}
      </div>
      {isExcerpt && attribution}
      <div className="pz-review-reason">
        <h3>Why it works</h3>
        <p>{puzzle.explanation}</p>
        {evidence}
      </div>
      <dl className="pz-review-metrics">
        <div><dt>Your time</dt><dd>{formatTime(attempt.ms)}</dd></div>
        <div><dt>Prior average</dt><dd>{averageMs === null ? "—" : formatTime(averageMs)}</dd></div>
        <div><dt>Hint</dt><dd>{attempt.hintUsed ? "Used" : "Unused"}</dd></div>
      </dl>
    </section>
  );
}
