/**
 * The parts of Home that read saved progress (everything else is static):
 * - StartButton: the one primary action. "Start learning" until there's a plan
 *   or progress, then "Continue learning" with the next lesson named under it.
 * - CourseCards: the three parts as cards with lesson counts and progress.
 * - RewardsPreview: XP, lessons done and badges, the way Progress shows them.
 */
import type { CSSProperties } from "react";
import { ArrowRight, Award, Lock } from "lucide-react";
import { useMineProgressEvents, useProgressEvents } from "../../core/client-store";
import { needsLearningSetup, nextLesson } from "../../core/onboarding";
import { completedLessons, completion, totalXp } from "../../core/selectors";
import { badges as computeBadges } from "../../core/badges";
import type { Section } from "../../core/contracts/vocab";
import { useLearningPlan, type ResumeEntry } from "../lesson/CourseResume";
import { buttonVariants } from "../ui/button";
import { Progress } from "../ui/progress";
import { cardClass } from "../ui/card";
import { cn } from "@/lib/utils";

export function StartButton({ path, withSample = false }: { path: ResumeEntry[]; withSample?: boolean }) {
  const plan = useLearningPlan();
  const events = useMineProgressEvents();
  const next = nextLesson(path, events, plan);
  const setup = needsLearningSetup(events, plan);
  const href = setup ? "/start/" : next?.url ?? "/progress/";
  const label = setup ? "Start learning" : next ? "Continue learning" : "See your progress";
  return (
    <div className={cn("grid gap-x-4 gap-y-1", withSample ? "justify-items-start sm:grid-cols-[auto_1fr]" : "justify-items-center")}>
      <a className={cn(buttonVariants({ size: "lg" }), "group", withSample && "sm:min-w-52")} href={href} data-start-button>
        {label}
        <ArrowRight className="transition-transform duration-[120ms] ease-out group-hover:translate-x-0.5" aria-hidden="true" />
      </a>
      <p className={cn("min-h-5 text-sm text-muted-foreground", withSample && "sm:col-span-2 sm:row-start-2")}>
        {!setup && next && <>Next: <span className="font-semibold text-foreground">{next.title}</span></>}
      </p>
      {withSample && (
        <a
          className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-muted-foreground no-underline underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:col-start-2 sm:row-start-1 sm:min-h-12"
          href="/progress/?profile=sample"
        >
          See a sample student
        </a>
      )}
    </div>
  );
}

export interface CourseCardEntry {
  section: Section;
  name: string;
  question: string;
  /** One plain line on what you do in this part. */
  does: string;
  /** The part's lessons in order, in named groups (Fundamentals: the course map's branches). */
  groups: { title?: string; lessons: { id: string; section: Section }[] }[];
}

/**
 * The three parts as one map of the whole course: every lesson is a dot, in
 * order, grouped the way the part groups them. Dots fill in green as lessons
 * are finished. Counts come from the content, never typed in.
 */
export function CourseCards({ entries }: { entries: CourseCardEntry[] }) {
  const { events } = useProgressEvents();
  const all = entries.flatMap((e) => e.groups.flatMap((g) => g.lessons));
  const counts = completion(events, all);
  const done = completedLessons(events);
  let dot = 0;
  return (
    <ol className="grid gap-4 lg:grid-cols-2">
      {entries.map((entry, i) => {
        const c = counts[entry.section];
        const grouped = entry.groups.length > 1;
        return (
          <li
            key={entry.section}
            className={cn(
              cardClass.link,
              "gap-5 p-5 sm:p-6",
              // Fundamentals spans the row on wide screens: the words on the left, its seven dot rows on the right, so nothing floats.
              grouped && "lg:col-span-2 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-12 lg:gap-y-5",
            )}
            data-reveal-item
            style={{ "--i": i } as CSSProperties}
          >
            <div className={cn("flex items-center justify-between gap-3", grouped && "lg:col-start-1 lg:row-start-1")}>
              <span className="inline-flex h-7 items-center rounded-full bg-muted px-2.5 text-xs font-semibold tabular-nums text-muted-foreground">
                Part {i + 1}
              </span>
              <span className="text-sm tabular-nums text-muted-foreground">
                {c.done > 0 ? `${c.done} of ${c.total} done` : `${c.total} ${c.total === 1 ? "lesson" : "lessons"}`}
              </span>
            </div>
            <div className={cn("flex flex-col gap-1", grouped && "lg:col-start-1 lg:row-start-2")}>
              <h3 className="text-xl font-bold tracking-[-0.015em] text-foreground sm:text-2xl">
                <a className={cardClass.stretched} href={`/${entry.section}/`}>
                  <span className="sr-only">Part {i + 1}: </span>
                  {entry.name}
                </a>
              </h3>
              <p className="text-[0.9375rem] font-semibold text-foreground">{entry.question}</p>
              <p className={cardClass.description}>{entry.does}</p>
            </div>
            <ul
              className={cn("flex flex-col", grouped ? "gap-2.5 border-t border-border pt-4 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:justify-center lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12" : "gap-2")}
              aria-label={`${entry.name}: ${c.total} lessons${grouped ? ` in ${entry.groups.length} groups` : ""}, ${c.done} done`}
            >
              {entry.groups.map((group, g) => (
                <li key={group.title ?? g} className="flex min-w-0 items-center gap-3">
                  {group.title && (
                    <span className="w-[7.5rem] shrink-0 truncate text-[0.8125rem] text-muted-foreground sm:w-36 sm:text-sm">
                      {group.title}
                      <span className="sr-only">: {group.lessons.length} lessons</span>
                    </span>
                  )}
                  <span className="flex flex-wrap gap-1 sm:gap-1.5" aria-hidden="true">
                    {group.lessons.map((lesson) => (
                      <span
                        key={lesson.id}
                        className={cn("home-dot size-2.5 rounded-full sm:size-3", done.has(lesson.id) ? "bg-reward" : "bg-foreground/15")}
                        style={{ "--d": dot++ } as CSSProperties}
                      />
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <div className={cn("mt-auto flex flex-col gap-3", grouped && "lg:col-start-1 lg:row-start-3 lg:self-end")}>
              <Progress value={c.done} max={c.total} label={`${entry.name}: ${c.done} of ${c.total} lessons done`} />
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary" aria-hidden="true">
                {c.done > 0 ? "Keep going" : `Open ${entry.name}`}
                <ArrowRight className="size-4 transition-transform duration-[120ms] group-hover:translate-x-0.5" />
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function RewardsPreview({ lessons }: { lessons: { id: string; section: Section }[] }) {
  const { events, activeProfile } = useProgressEvents();
  const counts = completion(events, lessons);
  const done = counts.fundamentals.done + counts.tools.done + counts.ethics.done;
  const xp = totalXp(events);
  const all = computeBadges(events, { lessonIds: lessons.map((l) => l.id) });
  const earned = all.filter((b) => b.earned).length;
  const stats = [
    { label: "XP", value: xp.toLocaleString("en-US") },
    { label: "Lessons", value: `${done}/${lessons.length}` },
    { label: "Badges", value: `${earned}/${all.length}` },
  ];
  return (
    <div className={cn(cardClass.root, "h-full")}>
      <div className="flex items-center justify-between gap-3">
        <h3 className={cardClass.title}>{activeProfile === "sample" ? "Sample student" : "Your progress"}</h3>
        <a className="text-sm font-semibold text-primary no-underline underline-offset-4 hover:underline" href="/progress/">
          Open Progress
        </a>
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {stats.map(({ label, value }) => (
          <div key={label} className="flex flex-col gap-0.5 rounded-lg bg-muted px-3 py-2.5">
            <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
            <dd className={cn("text-xl font-bold tabular-nums tracking-[-0.02em]", label === "XP" ? "text-reward-ink" : "text-foreground")}>{value}</dd>
          </div>
        ))}
      </dl>
      <ul className="flex flex-wrap gap-2" aria-label="Badges">
        {all.map((badge) => (
          <li
            key={badge.id}
            title={badge.criteria}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
              badge.earned ? "bg-reward-wash text-reward-ink" : "bg-muted text-muted-foreground",
            )}
          >
            {badge.earned ? <Award className="size-3.5" aria-hidden="true" /> : <Lock className="size-3" aria-hidden="true" />}
            {badge.name}
            <span className="sr-only">{badge.earned ? ", earned" : `, not yet: ${badge.criteria}`}</span>
          </li>
        ))}
      </ul>
      {xp === 0 && activeProfile !== "sample" && (
        <p className="text-sm text-muted-foreground">
          Nothing yet. Answer a check right the first time to earn XP, or{" "}
          <a className="font-semibold text-primary underline-offset-4 hover:underline" href="/progress/?profile=sample">
            see a sample student
          </a>
          .
        </p>
      )}
    </div>
  );
}
