/**
 * Stops as rows, in the same style as the section indexes: one card, rows
 * split by hairlines, a number in the stop's part color, the title, and the
 * reason underneath. Stops the engine added (repair, practice, review, a lab
 * or game) get a dashed outline and a plain label instead of a part color.
 */
import { Check } from "lucide-react";
import { ACTIVITIES, type EngineCatalog } from "../../core/engine/catalog";
import type { PlanStop } from "../../core/engine/planner";
import { stopTitle } from "../../core/engine/stop-title";
import { cn } from "@/lib/utils";

const ADDED: Record<Exclude<PlanStop["kind"], "lesson">, string> = {
  practice: "Practice",
  repair: "Repair",
  review: "Review",
  explore: "Lab or game",
};

export function PathRows({ stops, catalog, start = 1 }: { stops: PlanStop[]; catalog: EngineCatalog; start?: number }) {
  return (
    <ol className="overflow-hidden rounded-xl bg-card shadow-card">
      {stops.map((stop, i) => {
        const lesson = catalog.lessons.find((l) => l.id === stop.lessonId);
        const first = i === 0 && start === 1 && stop.state !== "done";
        const added = stop.kind !== "lesson";
        const label = stop.kind === "explore"
          ? (ACTIVITIES.find((a) => a.id === stop.activityId)?.kind === "lab" ? "Lab" : "Arena")
          : added ? ADDED[stop.kind as Exclude<PlanStop["kind"], "lesson">] : null;
        return (
          <li
            key={stop.key}
            data-section={added ? undefined : lesson?.section}
            className="group relative flex min-h-16 items-center gap-3 border-t border-border px-4 py-3 transition-colors duration-[120ms] first:border-t-0 hover:bg-accent has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-ring sm:gap-4 sm:px-5"
          >
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[0.8125rem] font-bold tabular-nums",
                stop.state === "done" ? "bg-reward text-black"
                  : first ? "bg-primary text-primary-foreground"
                    : added ? "border border-dashed border-border-strong text-muted-foreground"
                      : "bg-section-wash text-section-ink",
              )}
            >
              {stop.state === "done" ? <Check className="size-4" strokeWidth={3} /> : start + i}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <a className="text-[0.9375rem] font-semibold leading-snug text-foreground no-underline outline-none after:absolute after:inset-0 after:content-['']" href={stop.href} aria-current={first ? "step" : undefined}>
                {stopTitle(stop, catalog)}
              </a>
              <p className="text-sm leading-snug text-muted-foreground">{stop.reason.text}</p>
            </div>
            {(label || first) && (
              <span className="hidden shrink-0 rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground sm:inline">
                {first ? "Start here" : label}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
