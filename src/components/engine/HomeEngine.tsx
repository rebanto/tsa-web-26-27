/**
 * Home's live look at the engine: your next few stops with the reason for
 * each, beside what it thinks you know and how that moved. It is the same
 * engine as the corner panel, so answering anywhere changes it here.
 */
import { useEngine } from "../../core/engine/client";
import { EstimateBars, EstimateChart, stopTitle } from "./EngineParts";

export function HomeEngine() {
  const engine = useEngine();
  if (!engine) return <div className="min-h-64" aria-hidden="true" />;
  const upcoming = engine.final.stops.filter((s) => s.state === "next" || s.state === "ahead").slice(0, 4);
  const profile = engine.tracer.currentProfile();
  return (
    <div className="grid gap-8 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-7 lg:grid-cols-2 lg:gap-12" data-ui>
      <section aria-labelledby="home-engine-next" className="flex flex-col gap-4">
        <h3 id="home-engine-next" className="font-semibold">{profile ? "Your next stops" : "Next stops (plain course order)"}</h3>
        <ol className="flex flex-col gap-3">
          {upcoming.map((stop, i) => (
            <li key={stop.key} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-border-strong text-xs font-bold tabular-nums" data-kind={stop.kind} aria-hidden="true">{i + 1}</span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <a className="font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline" href={stop.href}>{stopTitle(stop, engine.catalog)}</a>
                <p className="text-sm text-muted-foreground">{stop.reason.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <a className="text-sm font-semibold text-primary underline-offset-4 hover:underline" href="/path/">See your whole path →</a>
      </section>
      <section aria-labelledby="home-engine-know" className="flex flex-col gap-4">
        <h3 id="home-engine-know" className="font-semibold">What it thinks you know</h3>
        <EstimateBars engine={engine} limit={4} />
        <EstimateChart engine={engine} height={120} />
      </section>
    </div>
  );
}
