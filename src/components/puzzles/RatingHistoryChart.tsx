import { useId } from "react";
import type { PuzzleAttemptedEvent } from "../../core/contracts/events";
import { START_RATING } from "../../core/puzzles/rating";

export function RatingHistoryChart({ attempts }: { attempts: readonly PuzzleAttemptedEvent[] }) {
  const id = useId();
  const rated = attempts.filter((a) => a.rated);
  const values = [rated[0]?.ratingBefore ?? START_RATING, ...rated.map((a) => a.ratingAfter)];
  const min = Math.floor((Math.min(...values) - 10) / 20) * 20;
  const max = Math.ceil((Math.max(...values) + 10) / 20) * 20;
  const x = (i: number) => 45 + 315 * i / Math.max(1, rated.length);
  const y = (v: number) => 112 - 96 * (v - min) / (max - min);
  const line = values.map((v, i) => (i ? "L" : "M") + x(i) + "," + y(v)).join(" ");
  return <section className="pz-history" aria-labelledby={id}>
    <h2 id={id}>Rating history</h2>
    {rated.length ? <>
      <figure><svg viewBox="0 0 370 145" role="img" aria-label={`Puzzle rating after ${rated.length} rated attempts, from ${values[0]} to ${values.at(-1)}. Exact values in the rating log.`}>
        {[max, (max + min) / 2, min].map((tick) => <g key={tick}>
          <line x1="45" x2="360" y1={y(tick)} y2={y(tick)} />
          <text x="37" y={y(tick) + 4} textAnchor="end">{tick}</text>
        </g>)}
        <path d={line} fill="none" />
        {values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3"><title>{i ? "Attempt " + i : "Start"} · {v}</title></circle>)}
        <text x="45" y="137">Start</text><text x="360" y="137" textAnchor="end">Attempt {rated.length}</text>
      </svg></figure>
      <details className="disclosure pz-log"><summary>Rating log</summary>
        <ol>{rated.map((a) => <li key={a.attemptId}>{a.ratingBefore} to {a.ratingAfter}</li>)}</ol>
      </details>
    </> : <p className="pz-empty-note">Your first rated answer starts the line at {START_RATING.toLocaleString("en-US")}.</p>}
  </section>;
}
