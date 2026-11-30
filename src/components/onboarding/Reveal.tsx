/** The last intake screen: the path the engine built from the answers. */
import { useEffect } from "react";
import { ArrowRight, SkipForward } from "lucide-react";
import type { ProgressEvent } from "../../core/contracts/events";
import type { Goal } from "../../core/contracts/vocab";
import { PATHWAY_INFO } from "../../core/engine/catalog";
import { engineTimeline, useEngine } from "../../core/engine/client";
import type { PlanStop } from "../../core/engine/planner";
import { latestProfile } from "../../core/engine/knowledge";
import { buttonVariants } from "../ui/button";
import { cn } from "@/lib/utils";

const FIRST: Record<Goal, string> = {
  "how-it-works": "how AI works first",
  school: "AI for school first",
  judge: "judging what AI changes first",
  careers: "AI and careers first",
};

const SHOWN = 6;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function Reveal({ events }: { events: readonly ProgressEvent[] }) {
  useEffect(() => { document.getElementById("intake-reveal")?.focus(); }, []);
  const live = useEngine();
  const view = live ?? engineTimeline(events);
  const profile = latestProfile(events);
  if (!view) {
    return (
      <div className="flex flex-col gap-5">
        <h1 className="text-3xl font-bold tracking-[-0.025em] sm:text-4xl">You're set</h1>
        <div className="flex flex-wrap gap-3">
          <a className={buttonVariants()} href="/path/">See the path <ArrowRight aria-hidden="true" /></a>
        </div>
      </div>
    );
  }
  const { final: plan, catalog } = view;
  const title = (stop: PlanStop) => {
    const lesson = catalog.lessons.find((l) => l.id === stop.lessonId)?.title ?? stop.lessonId;
    const mechanism = stop.mechanism ? (catalog.labels[stop.mechanism] ?? stop.mechanism) : "";
    switch (stop.kind) {
      case "repair": return `Repair: ${mechanism}`;
      case "review": return `Review: ${mechanism}`;
      case "practice": return `Practice: ${lesson}`;
      default: return lesson;
    }
  };
  const upcoming = plan.stops.filter((s) => s.state === "next" || s.state === "ahead" || s.state === "placed-out");
  const shown = upcoming.slice(0, SHOWN);
  const left = plan.lessons.total - plan.lessons.done - plan.lessons.placedOut;
  const summary = profile
    ? [`Grade ${profile.grade}`, PATHWAY_INFO[profile.pathway].label, FIRST[profile.goals[0]!]].join(" · ")
    : null;
  const facts = [
    `${plural(left, "lesson", "lessons")} on your path`,
    plan.lessons.placedOut > 0 ? `${plural(plan.lessons.placedOut, "lesson", "lessons")} skipped because you already know them` : "None skipped yet",
    plan.stretch ? "math-heavy extras joined" : plan.extras.length > 0 ? `${plural(plan.extras.length, "optional extra", "optional extras")} left off for now` : null,
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex animate-fade-up flex-col gap-3">
        <h1 id="intake-reveal" tabIndex={-1} className="text-3xl font-bold tracking-[-0.025em] text-balance outline-none sm:text-4xl">Here's the path we built for you</h1>
        {summary && <p className="text-lg font-semibold">{summary}</p>}
        <p className="text-muted-foreground">{facts.join(". ")}.</p>
      </div>

      <ol className="flex flex-col gap-3" aria-label="Your next stops">
        {shown.map((stop, index) => {
          const skipped = stop.state === "placed-out";
          return (
            <li key={stop.key} className={cn("flex gap-3 rounded-lg border bg-card p-4", stop.state === "next" ? "border-primary bg-primary-wash" : "border-border")}>
              <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold", skipped ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground")}>
                {skipped ? <SkipForward className="size-3.5" aria-hidden="true" /> : index + 1}
                {skipped && <span className="sr-only">Skipped</span>}
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className={cn("font-semibold", skipped && "text-muted-foreground")}>
                  {title(stop)}{stop.state === "next" && <span className="sr-only"> (up next)</span>}
                </p>
                <p className="text-sm text-muted-foreground">{stop.reason.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      {upcoming.length > shown.length && (
        <p className="-mt-4 text-sm text-muted-foreground">{plural(upcoming.length - shown.length, "more stop", "more stops")} after these.</p>
      )}

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {plan.next
            ? <a className={buttonVariants({ size: "lg" })} href={plan.next.href}>Start: {title(plan.next)} <ArrowRight aria-hidden="true" /></a>
            : <a className={buttonVariants({ size: "lg" })} href="/profile/">See progress <ArrowRight aria-hidden="true" /></a>}
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <a className={buttonVariants({ variant: "link" })} href="/path/">See the whole path</a>
          <a className={buttonVariants({ variant: "link" })} href="/engine/">How the engine decides</a>
        </div>
        <p className="text-sm text-muted-foreground">Everything stays in this browser. You can redo this any time.</p>
      </div>
    </div>
  );
}
