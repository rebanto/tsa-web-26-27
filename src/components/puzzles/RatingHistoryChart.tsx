import { useId } from "react";
import { ChevronDown } from "lucide-react";
import type { PuzzleAttemptedEvent } from "../../core/contracts/events";
import { START_RATING } from "../../core/puzzles/rating";
import { cardClass } from "../ui/card";

export function RatingHistoryChart({ attempts }: { attempts: readonly PuzzleAttemptedEvent[] }) {
  const id = useId();
  const rated = attempts.filter((a) => a.rated);
  const values = [rated[0]?.ratingBefore ?? START_RATING, ...rated.map((a) => a.ratingAfter)];
  const min = Math.floor((Math.min(...values) - 10) / 20) * 20;
  const max = Math.ceil((Math.max(...values) + 10) / 20) * 20;
  const x = (i: number) => 45 + 315 * i / Math.max(1, rated.length);
  const y = (v: number) => 112 - 96 * (v - min) / (max - min);
  const line = values.map((v, i) => (i ? "L" : "M") + x(i) + "," + y(v)).join(" ");
  return <section data-ui className={cardClass.root} aria-labelledby={id}>
    <h2 id={id} className={cardClass.title}>Rating history</h2>
    {rated.length ? <>
      <figure className="text-muted-foreground"><svg viewBox="0 0 370 145" className="w-full" role="img" aria-label={`Puzzle rating after ${rated.length} rated attempts, from ${values[0]} to ${values.at(-1)}. Exact values in the rating log.`}>
        {[max, (max + min) / 2, min].map((tick) => <g key={tick}>
          <line x1="45" x2="360" y1={y(tick)} y2={y(tick)} stroke="var(--border)" />
          <text x="37" y={y(tick) + 4} textAnchor="end" fontSize="11" fill="currentColor">{tick}</text>
        </g>)}
        <path d={line} fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinejoin="round" />
        {values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3" fill="var(--primary)"><title>{i ? "Attempt " + i : "Start"} · {v}</title></circle>)}
        <text x="45" y="137" fontSize="11" fill="currentColor">Start</text><text x="360" y="137" textAnchor="end" fontSize="11" fill="currentColor">Attempt {rated.length}</text>
      </svg></figure>
      <details className="group border-t border-border">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
          Rating log <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <ol className="flex flex-col gap-1 pb-2 text-sm tabular-nums text-muted-foreground">{rated.map((a, i) => <li key={a.attemptId}>{i + 1}. {a.ratingBefore} to {a.ratingAfter}</li>)}</ol>
      </details>
    </> : <p className="text-sm text-muted-foreground">Your first rated answer starts the line at {START_RATING.toLocaleString("en-US")}.</p>}
  </section>;
}
