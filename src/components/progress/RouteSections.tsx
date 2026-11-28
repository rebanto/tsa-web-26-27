/**
 * Progress's "Your route", folded: one accordion per part with its counts and
 * bar in the summary, then one compact row per lesson. A lesson's practice
 * stop sits inside its row (puzzles solved of total), not on a row of its own.
 * The part that holds your next stop opens by default; the others stay shut.
 * Fundamentals folds once more, by the course map's seven branches.
 *
 * Row ids match the route's stop keys (`stop-…`, `practice-…`), so "Jump to
 * where you are" (JumpToCurrent) still lands on the current stop.
 */
import { Check, ChevronDown, Puzzle } from "lucide-react";
import { SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { ATLAS_ROOT, FUNDAMENTALS_COURSES, courseAncestors, courseChildren } from "../../core/course-atlas";
import type { PracticeStop, RouteLesson, RouteStop } from "../../core/learning-route";
import { lessonNoun } from "../../core/lesson-numbers";
import { progressClass } from "../ui/progress";
import { cn } from "@/lib/utils";

export interface RoutePart<L extends RouteLesson> {
  part: Section;
  stops: RouteStop<L>[];
  current: RouteStop<L> | undefined;
  lessons: { done: number; total: number };
  practice: { done: number; total: number; solved: number; puzzles: number };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** The top-level course-map branch a Fundamentals lesson sits under. */
function branchOf(lessonId: string): string | undefined {
  const course = FUNDAMENTALS_COURSES.find((item) => item.lessonIds.includes(lessonId));
  return course ? courseAncestors(course.id)[0]?.id : undefined;
}
const BRANCHES = courseChildren(ATLAS_ROOT);

export function RouteSections<L extends RouteLesson>({ parts }: { parts: RoutePart<L>[] }) {
  const anyCurrent = parts.some((part) => part.current);
  return (
    <div className="ui-isolate flex flex-col gap-3" data-ui>
      {parts.map((part, index) => {
        const section = part.part;
        const name = SECTION_INFO[section].name;
        const noun = lessonNoun(section);
        const practiceFor = new Map(
          part.stops.filter((stop): stop is PracticeStop<L> => stop.kind === "practice").map((stop) => [stop.lesson.id, stop]),
        );
        const lessonStops = part.stops.filter((stop) => stop.kind === "lesson");
        const pct = part.lessons.total ? (part.lessons.done / part.lessons.total) * 100 : 0;
        const open = part.current ? true : !anyCurrent && index === 0;
        const grouped = section === "fundamentals";
        const groups = grouped
          ? [...BRANCHES.map((branch) => ({ id: branch.id, title: branch.title })), { id: "more", title: "More lessons" }]
              .map((branch) => ({ ...branch, stops: lessonStops.filter((stop) => (branchOf(stop.lesson.id) ?? "more") === branch.id) }))
              .filter((branch) => branch.stops.length > 0)
          : [];
        const row = (stop: RouteStop<L>) => {
          const practice = practiceFor.get(stop.lesson.id);
          const next = stop.state === "next";
          const done = stop.state === "done";
          const practiceNext = practice?.state === "next";
          const status = done ? "Done" : next ? (stop.kind === "lesson" && stop.started ? "Continue" : "Up next") : stop.kind === "lesson" && stop.started ? "In progress" : "";
          return (
            <li
              key={stop.key}
              id={stop.key}
              className="group/row relative flex min-h-14 items-center gap-3 border-t border-border px-4 py-2 first:border-t-0 hover:bg-accent sm:px-5"
              aria-current={next ? "step" : undefined}
            >
              <span
                className={cn(
                  "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums",
                  done ? "bg-reward text-white dark:text-black" : next ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
                aria-hidden="true"
              >
                {done ? <Check className="size-3.5" strokeWidth={3} /> : stop.number}
              </span>
              <a
                href={stop.href}
                className="min-w-0 flex-1 text-[0.9375rem] font-semibold leading-snug text-foreground no-underline outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline"
              >
                <span className="sr-only">{noun} {stop.number}: </span>
                {stop.lesson.title}
                {status && <span className="sr-only">. {status}</span>}
              </a>
              {status && (
                <span
                  className={cn(
                    "hidden shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold sm:inline-flex",
                    done ? "bg-reward-wash text-reward-ink" : next ? "bg-primary-wash text-primary" : "bg-muted text-muted-foreground",
                  )}
                  aria-hidden="true"
                >
                  {status}
                </span>
              )}
              {practice && (
                <span id={practice.key} className="relative z-10 shrink-0" aria-current={practiceNext ? "step" : undefined}>
                  <a
                    href={practice.href}
                    className={cn(
                      "inline-flex h-11 items-center gap-1 rounded-md px-2 text-sm font-semibold tabular-nums no-underline hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-fine:h-9",
                      practice.state === "done" ? "text-reward-ink" : practiceNext ? "text-primary" : "text-muted-foreground hover:text-primary",
                    )}
                  >
                    <Puzzle className="size-4" aria-hidden="true" />
                    <span aria-hidden="true">{practice.solved}/{practice.total}</span>
                    <span className="sr-only">{noun} {stop.number} practice: {practice.solved} of {plural(practice.total, "puzzle")} solved</span>
                  </a>
                </span>
              )}
            </li>
          );
        };
        return (
          <details key={section} open={open} className="group/part overflow-hidden rounded-xl bg-card shadow-card">
            <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 px-4 py-3 hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-5 [&::-webkit-details-marker]:hidden">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                  <h3 id={`pv-route-${section}`} className="m-0 text-lg font-semibold text-foreground">{name}</h3>
                  <span className="text-sm tabular-nums text-muted-foreground">
                    <strong className="font-semibold text-foreground">{part.lessons.done} of {part.lessons.total}</strong> {section === "ethics" ? "cases" : "lessons"}
                    {part.practice.puzzles > 0 && <> · {part.practice.solved} of {plural(part.practice.puzzles, "puzzle")}</>}
                  </span>
                </div>
                <span className={cn(progressClass.track, "h-1.5")} aria-hidden="true">
                  <span className={cn(progressClass.fill, "bg-reward")} style={{ width: `${pct}%` }} />
                </span>
              </div>
              <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open/part:rotate-180" aria-hidden="true" />
            </summary>
            <ol className="m-0 list-none border-t border-border p-0" aria-label={`${name} lessons`}>
              {grouped ? groups.map((group, g) => {
                const groupDone = group.stops.filter((stop) => stop.state === "done").length;
                const hasCurrent = group.stops.some((stop) => stop.state === "next" || practiceFor.get(stop.lesson.id)?.state === "next");
                const groupOpen = hasCurrent || (!part.current && g === 0);
                return (
                  <li key={group.id} className="border-t border-border first:border-t-0">
                    <details open={groupOpen} className="group/branch">
                      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 bg-muted/60 px-4 py-2 text-sm hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-5 [&::-webkit-details-marker]:hidden">
                        <span className="min-w-0 flex-1 font-semibold text-foreground">{group.title}</span>
                        <span className="shrink-0 tabular-nums text-muted-foreground">{groupDone} of {group.stops.length}</span>
                        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open/branch:rotate-180" aria-hidden="true" />
                      </summary>
                      <ol className="m-0 list-none border-t border-border p-0" aria-label={`${group.title} lessons`}>
                        {group.stops.map(row)}
                      </ol>
                    </details>
                  </li>
                );
              }) : lessonStops.map(row)}
            </ol>
          </details>
        );
      })}
    </div>
  );
}
