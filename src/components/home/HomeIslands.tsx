/**
 * The parts of Home that read saved progress (everything else is static):
 * - StartButton: the one primary action. "Start learning" until there's a plan
 *   or progress, then "Continue learning" with the next lesson named under it.
 * - CourseCards: the three parts as cards, each in its own color, with every
 *   lesson as a dot and the part's progress.
 * - RewardsPreview: XP, each part's progress ring and badges, the way the
 *   profile shows them.
 */
import type { CSSProperties } from "react";
import { ArrowRight, Award, Lock, Zap } from "lucide-react";
import { useMineProgressEvents, useProgressEvents } from "../../core/client-store";
import { needsLearningSetup, nextLesson } from "../../core/onboarding";
import { completedLessons, completion, totalXp } from "../../core/selectors";
import { badges as computeBadges } from "../../core/badges";
import { SECTIONS, type Section } from "../../core/contracts/vocab";
import type { ProgressEvent } from "../../core/contracts/events";
import { useLearningPlan, type ResumeEntry } from "../../core/use-learning-plan";
import { buttonVariants } from "../ui/button";
import { cardClass } from "../ui/card";
import { SECTION_ICON, SECTION_SHORT } from "../ui/section";
import { cn } from "@/lib/utils";
import { useEngine } from "../../core/engine/client";
import { stopTitle } from "../../core/engine/stop-title";

export function StartButton({ path, initialEvents, withSample = false, align = "center" }: { path: ResumeEntry[]; initialEvents?: readonly ProgressEvent[]; withSample?: boolean; align?: "center" | "start" }) {
  const plan = useLearningPlan();
  const events = useMineProgressEvents(initialEvents);
  const engine = useEngine();
  const next = nextLesson(path, events, plan, engine !== null);
  const setup = needsLearningSetup(events, plan);
  // The engine's next stop may be a repair or practice, not only a lesson.
  const stop = engine?.final.next;
  const href = setup ? "/start/" : stop?.href ?? next?.url ?? "/profile/";
  const label = setup ? "Build my path" : stop || next ? "Continue my path" : "See your profile";
  const nextTitle = stop && engine ? stopTitle(stop, engine.catalog) : next?.title;
  const center = align === "center";
  return (
    <div className={cn("flex flex-col gap-2", center ? "items-center text-center" : "items-start")}>
      <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", center && "justify-center")}>
        <a className={cn(buttonVariants({ size: "lg" }), "group")} href={href} data-start-button>
          {label}
          <ArrowRight className="transition-transform duration-[120ms] ease-out group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
        {withSample && (
          <a className={cn(buttonVariants({ variant: "ghost" }), "px-2 text-muted-foreground hover:text-foreground")} href={setup ? "#two-ways" : "/path/"}>
            {setup ? "How it adapts" : "See my path"}
          </a>
        )}
      </div>
      <p className="min-h-5 text-sm text-muted-foreground">
        {!setup && nextTitle && <>Next: <span className="font-semibold text-foreground">{nextTitle}</span></>}
      </p>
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
 * The three parts as the course's table of contents: one wide row per part,
 * in its color, with every lesson as a dot (in order, grouped the way the part
 * groups them). Dots fill in as lessons are finished. Counts come from the
 * content, never typed in.
 */
export function CourseCards({ entries }: { entries: CourseCardEntry[] }) {
  const { events } = useProgressEvents();
  const all = entries.flatMap((e) => e.groups.flatMap((g) => g.lessons));
  const counts = completion(events, all);
  const done = completedLessons(events);
  let dot = 0;
  return (
    <ol className="-mx-4 flex flex-col gap-1 sm:-mx-6 lg:-mx-8">
      {entries.map((entry, i) => {
        const c = counts[entry.section];
        const grouped = entry.groups.length > 1;
        const Icon = SECTION_ICON[entry.section];
        const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
        return (
          <li
            key={entry.section}
            data-section={entry.section}
            className="group relative grid gap-5 rounded-2xl px-4 py-7 transition-colors duration-200 ease-out hover:bg-section-wash/35 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-ring sm:px-6 sm:py-9 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-8 lg:py-10"
            data-reveal-item
            style={{ "--i": i } as CSSProperties}
          >
            <div className="flex items-start gap-4 lg:col-span-6 lg:gap-5">
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-section-wash text-section-ink sm:size-14" aria-hidden="true">
                <Icon className="size-6 sm:size-7" strokeWidth={1.75} />
              </span>
              <div className="flex min-w-0 flex-col gap-2">
                <h3 className="font-display text-[clamp(1.75rem,1vw_+_1.5rem,2.25rem)] leading-[1.05] font-bold tracking-[-0.03em] text-foreground">
                  <a className="text-foreground no-underline outline-none after:absolute after:inset-0 after:content-['']" href={`/${entry.section}/`}>
                    <span className="sr-only">Part {i + 1}: </span>
                    {entry.name}
                  </a>
                </h3>
                <p className="text-base font-semibold text-section-ink sm:text-lg">{entry.question}</p>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{entry.does}</p>
              </div>
            </div>
            <div className="flex flex-col gap-4 pl-16 sm:pl-[4.75rem] lg:col-span-5 lg:pl-0">
              <ul
                className={cn("flex flex-col", grouped ? "gap-2" : "gap-2 pt-1")}
                aria-label={`${entry.name}: ${c.total} lessons${grouped ? ` in ${entry.groups.length} groups` : ""}, ${c.done} done`}
              >
                {entry.groups.map((group, g) => (
                  <li key={group.title ?? g} className="flex min-w-0 items-center gap-3">
                    {group.title && (
                      <span className="hidden w-36 shrink-0 truncate text-sm text-muted-foreground sm:block">
                        {group.title}
                        <span className="sr-only">: {group.lessons.length} lessons</span>
                      </span>
                    )}
                    <span className="flex flex-wrap gap-1 sm:gap-1.5" aria-hidden="true">
                      {group.lessons.map((lesson) => (
                        <span
                          key={lesson.id}
                          className={cn("home-dot size-2.5 rounded-full sm:size-3", done.has(lesson.id) ? "bg-section" : "bg-section/20")}
                          style={{ "--d": dot++ } as CSSProperties}
                        />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-3">
                <span className="relative block h-1 flex-1 overflow-hidden rounded-full bg-section/15" aria-hidden="true">
                  <span className="block h-full rounded-full bg-section transition-[width] duration-200 ease-out" style={{ width: `${pct}%` }} />
                </span>
                <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                  {c.done} of {c.total} done
                </span>
              </div>
            </div>
            <span
              className="absolute top-7 right-4 hidden size-11 items-center justify-center rounded-full text-foreground shadow-[inset_0_0_0_1px_var(--border-strong)] transition-[background-color,color,box-shadow] duration-200 ease-out group-hover:bg-section group-hover:text-board group-hover:shadow-none sm:top-9 sm:right-6 sm:flex lg:static lg:col-span-1 lg:justify-self-end"
              aria-hidden="true"
            >
              <ArrowRight className="size-5 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** A ring for one part: share of its lessons done, in its color. */
function PartRing({ section, done, total }: { section: Section; done: number; total: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const pct = total > 0 ? done / total : 0;
  const Icon = SECTION_ICON[section];
  return (
    <div data-section={section} className="flex flex-col items-center gap-2 text-center">
      <span className="relative grid size-16 place-items-center">
        <svg viewBox="0 0 52 52" width="64" height="64" className="absolute inset-0 size-16 -rotate-90" aria-hidden="true" focusable="false">
          <circle cx="26" cy="26" r={r} fill="none" stroke="var(--section-wash)" strokeWidth="5" />
          <circle cx="26" cy="26" r={r} fill="none" stroke="var(--section)" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${pct > 0 ? Math.max(c * pct, 4) : 0} ${c}`} />
        </svg>
        <Icon className="size-5 text-section-ink" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span className="flex flex-col">
        <span className="text-sm font-semibold text-foreground">{SECTION_SHORT[section]}</span>
        <span className="text-xs tabular-nums text-muted-foreground">{done}/{total}</span>
      </span>
    </div>
  );
}

export function RewardsPreview({ lessons }: { lessons: { id: string; section: Section }[] }) {
  const { events, activeProfile } = useProgressEvents();
  const counts = completion(events, lessons);
  const xp = totalXp(events);
  const all = computeBadges(events, { lessonIds: lessons.map((l) => l.id) });
  const earned = all.filter((b) => b.earned).length;
  return (
    <div className={cn(cardClass.root, "h-full gap-6")}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className={cardClass.title}>{activeProfile === "sample" ? "Sample student" : "Your progress"}</h3>
          <p className="flex items-center gap-1.5 font-display text-4xl font-bold tracking-[-0.03em] tabular-nums text-foreground">
            <Zap className={cn("size-7", xp > 0 ? "fill-reward text-reward" : "text-muted-foreground")} aria-hidden="true" />
            {xp.toLocaleString("en-US")}
            <span className="text-lg font-semibold tracking-normal text-muted-foreground">XP</span>
          </p>
        </div>
        <a className="text-sm font-semibold text-primary no-underline underline-offset-4 hover:underline" href="/profile/">
          My profile
        </a>
      </div>
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-muted px-2 py-4" role="group" aria-label="Lessons done in each part">
        {SECTIONS.map((section) => (
          <PartRing key={section} section={section} done={counts[section].done} total={counts[section].total} />
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground tabular-nums">{earned} of {all.length}</span> badges earned</p>
        <ul className="flex flex-wrap gap-1.5" aria-label="Badges">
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
      </div>
      {xp === 0 && activeProfile !== "sample" && (
        <p className="text-sm text-muted-foreground">
          Nothing yet. Answer a check right the first time to earn XP, or{" "}
          <a className="font-semibold text-primary underline-offset-4 hover:underline" href="/profile/?profile=sample">
            see a sample student
          </a>
          .
        </p>
      )}
    </div>
  );
}
