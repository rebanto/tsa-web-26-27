/**
 * Watch it adapt: replay a saved history one answer at a time. For the chosen
 * moment it re-runs the real engine on the events up to there, so the bars,
 * chart, next stops and changes are what the engine would have shown then.
 */
import { useEffect, useMemo, useState } from "react";
import type { ProgressEvent } from "../../core/contracts/events";
import type { EngineCatalog } from "../../core/engine/catalog";
import { timeline } from "../../core/engine/timeline";
import { useMineProgressEvents } from "../../core/client-store";
import { Button } from "../ui/button";
import { EstimateBars, EstimateChart, stopTitle } from "./EngineParts";

type Source = "demo" | "mine";

function describe(event: ProgressEvent | undefined, catalog: EngineCatalog): string {
  if (!event) return "Before anything happened: the plain course order.";
  const lessonTitle = (id: string) => catalog.lessons.find((l) => l.id === id)?.title ?? id;
  const verdict = (ok: boolean) => (ok ? "right" : "wrong");
  switch (event.type) {
    case "profile.set": return "Told the engine about themselves in the intake.";
    case "placement.answered": return `Answered a placement question on ${catalog.labels[event.mechanism] ?? event.mechanism}: ${verdict(event.correct)}.`;
    case "check.answered": return `Answered a check in ${lessonTitle(event.lessonId)}: ${verdict(event.correct)}.`;
    case "practice.answered": return `Answered a practice question in ${lessonTitle(event.lessonId)}: ${verdict(event.correct)}.`;
    case "puzzle.attempted": return `Tried a puzzle: ${verdict(event.correct)}.`;
    case "lesson.completed": return `Finished ${lessonTitle(event.lessonId)}.`;
    case "ethics.ruling": return `Made a ruling in ${lessonTitle(event.lessonId)}. The engine does not grade rulings.`;
    case "badge.earned": return "Earned a badge. Badges don't change the path.";
    default: return "Something happened.";
  }
}

export function ReplayScrubber({ catalog, demoEvents }: { catalog: EngineCatalog; demoEvents: ProgressEvent[] }) {
  const mine = useMineProgressEvents();
  const [source, setSource] = useState<Source>("demo");
  const events = source === "mine" && mine.length ? mine : demoEvents;
  const total = events.length;
  const [count, setCount] = useState(Math.min(total, 8));
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { setReduced(query.matches); if (query.matches) setPlaying(false); };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const at = Math.min(count, total);
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => { setCount(at + 1); if (at + 1 >= total) setPlaying(false); }, 1100);
    return () => window.clearTimeout(id);
  }, [playing, at, total]);

  const moment = useMemo(() => timeline(catalog, events.slice(0, at)), [catalog, events, at]);

  const view = { tracer: moment.tracer, changes: moment.changes, catalog };
  const event = events[at - 1];
  const made = moment.changes.filter((c) => c.event === at - 1);
  const upcoming = moment.final.stops.filter((s) => s.state === "next" || s.state === "ahead").slice(0, 5);

  const choose = (next: Source) => {
    setSource(next);
    setPlaying(false);
    setCount(Math.min(next === "mine" && mine.length ? mine.length : demoEvents.length, 8));
  };
  const togglePlay = () => {
    if (playing) return setPlaying(false);
    if (at >= total) setCount(0);
    setPlaying(true);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Whose history to replay">
        <Button type="button" size="sm" variant={source === "demo" ? "default" : "secondary"} aria-pressed={source === "demo"} onClick={() => choose("demo")}>Demo student</Button>
        {mine.length > 0 && (
          <Button type="button" size="sm" variant={source === "mine" ? "default" : "secondary"} aria-pressed={source === "mine"} onClick={() => choose("mine")}>Your own history</Button>
        )}
        <span className="text-sm text-muted-foreground">{total} saved events</span>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
        <label className="flex flex-col gap-1.5 text-sm">
          <span>Moment: <span className="font-semibold tabular-nums">{at} of {total}</span></span>
          <input type="range" min={0} max={total} step={1} value={at} onChange={(e) => { setPlaying(false); setCount(Number(e.target.value)); }}
            className="w-full accent-[var(--color-primary)]" />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="secondary" onClick={() => { setPlaying(false); setCount(Math.max(0, at - 1)); }} disabled={at <= 0}>Back</Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => { setPlaying(false); setCount(Math.min(total, at + 1)); }} disabled={at >= total}>Next</Button>
          {!reduced && <Button type="button" size="sm" variant="secondary" onClick={togglePlay}>{playing ? "Pause" : "Play"}</Button>}
        </div>
        <p className="text-sm" aria-live="polite"><span className="font-semibold">What just happened. </span>{describe(event, catalog)}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="replay-know" className="flex flex-col gap-3">
            <h3 id="replay-know" className="font-semibold">What it thinks, at this moment</h3>
            <EstimateBars engine={view} limit={6} />
          </section>
          <section aria-labelledby="replay-chart" className="flex flex-col gap-3">
            <h3 id="replay-chart" className="font-semibold">How the estimates moved</h3>
            <EstimateChart engine={view} />
          </section>
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="replay-next" className="flex flex-col gap-3">
            <h3 id="replay-next" className="font-semibold">Next five stops</h3>
            <ol className="flex flex-col">
              {upcoming.map((s, i) => (
                <li key={s.key} className="flex flex-col gap-0.5 border-t border-border py-2 first:border-t-0">
                  <span className="text-sm font-semibold">{i + 1}. {stopTitle(s, catalog)}</span>
                  <span className="text-sm text-muted-foreground">{s.reason.text}</span>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="replay-changes" className="flex flex-col gap-3">
            <h3 id="replay-changes" className="font-semibold">What this answer changed</h3>
            {made.length ? (
              <ul className="flex flex-col gap-2">
                {made.map((c, i) => <li key={i} className="text-sm">{c.text}</li>)}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Nothing. The path stayed as it was.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
