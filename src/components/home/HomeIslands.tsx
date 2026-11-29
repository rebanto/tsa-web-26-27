/**
 * The parts of Home that read saved progress (everything else is static):
 * - StartButton: the one primary action. "Start learning" until there's a plan
 *   or progress, then "Continue learning" with the next lesson named under it.
 * - CourseCards: the three parts as cards, each in its own color, with every
 *   lesson as a dot and the part's progress.
 * - RewardsPreview: XP, each part's progress ring and badges, the way the
 *   profile shows them.
 */
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, Award, Lock, Zap } from "lucide-react";
import { useMineProgressEvents, useProgressEvents } from "../../core/client-store";
import { needsLearningSetup, nextLesson } from "../../core/onboarding";
import { completedLessons, completion, totalXp } from "../../core/selectors";
import { badges as computeBadges } from "../../core/badges";
import { SECTIONS, type Section } from "../../core/contracts/vocab";
import type { ProgressEvent } from "../../core/contracts/events";
import { useLearningPlan, type ResumeEntry } from "../lesson/CourseResume";
import { buttonVariants } from "../ui/button";
import { cardClass } from "../ui/card";
import { SECTION_ICON, SECTION_SHORT } from "../ui/section";
import { cn } from "@/lib/utils";

export function StartButton({ path, initialEvents, withSample = false, align = "center" }: { path: ResumeEntry[]; initialEvents?: readonly ProgressEvent[]; withSample?: boolean; align?: "center" | "start" }) {
  const plan = useLearningPlan();
  const events = useMineProgressEvents(initialEvents);
  const next = nextLesson(path, events, plan);
  const setup = needsLearningSetup(events, plan);
  const href = setup ? "/start/" : next?.url ?? "/profile/";
  const label = setup ? "Start learning" : next ? "Continue learning" : "See your profile";
  const center = align === "center";
  return (
    <div className={cn("flex flex-col gap-2", center ? "items-center text-center" : "items-start")}>
      <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", center && "justify-center")}>
        <a className={cn(buttonVariants({ size: "lg" }), "group")} href={href} data-start-button>
          {label}
          <ArrowRight className="transition-transform duration-[120ms] ease-out group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
        {withSample && (
          <a className={cn(buttonVariants({ variant: "ghost" }), "px-2 text-muted-foreground hover:text-foreground")} href="/profile/?profile=sample" aria-label="View sample student">
            View sample
          </a>
        )}
      </div>
      <p className="min-h-5 text-sm text-muted-foreground">
        {!setup && next && <>Next: <span className="font-semibold text-foreground">{next.title}</span></>}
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

const courseCardArt: Record<Section, ReactNode> = {
  fundamentals: (
    <>
      <path d="M5 5v26h26" />
      <path d="M9 17 30 8" strokeDasharray="2 3" opacity=".7" />
      <g fill="var(--section)" stroke="none">
        <circle cx="10" cy="10" r="2" />
        <circle cx="17" cy="8" r="2" />
        <circle cx="23" cy="4" r="2" />
      </g>
      <rect x="11" y="22" width="4" height="4" rx=".75" />
      <rect x="20" y="17" width="4" height="4" rx=".75" />
      <rect x="27" y="20" width="4" height="4" rx=".75" />
    </>
  ),
  tools: (
    <>
      <rect x="4" y="6" width="27" height="22" rx="3" />
      <path d="M4 12h27M9 17l3 3-3 3m7-1h4" />
      <circle cx="25.5" cy="24.5" r="6.5" fill="var(--section-wash)" />
      <path d="m22.75 24.5 1.75 1.75 3.75-3.75" />
    </>
  ),
  ethics: (
    <>
      <path d="M17 15h10a5 5 0 0 1 5 5v10l-5-4h-9a5 5 0 0 1-5-5v-1a5 5 0 0 1 4-5Z" fill="var(--section)" fillOpacity=".24" />
      <path d="M10 6h12a6 6 0 0 1 6 6v2a6 6 0 0 1-6 6H10l-6 5V12a6 6 0 0 1 6-6Z" fill="var(--section-wash)" />
      <path d="M10 11h10m-10 4h6" />
    </>
  ),
};

/**
 * The three parts as the course's table of contents: one wide card per part,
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
    <ol className="flex flex-col gap-3 sm:gap-4">
      {entries.map((entry, i) => {
        const c = counts[entry.section];
        const grouped = entry.groups.length > 1;
        const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
        return (
          <li
            key={entry.section}
            data-section={entry.section}
            className="home-course-card group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-4 rounded-2xl p-4 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring sm:gap-x-5 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:gap-x-6 lg:px-6"
            data-reveal-item
            style={{ "--i": i } as CSSProperties}
          >
            <div className="col-span-2 flex items-start gap-3 sm:gap-4 lg:col-span-1 lg:items-center">
              <span className="home-course-card__icon grid size-12 shrink-0 place-items-center rounded-xl text-section-ink sm:size-14">
                <svg viewBox="0 0 36 36" className="size-8 sm:size-9" fill="none" stroke="currentColor" strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                  {courseCardArt[entry.section]}
                </svg>
              </span>
              <div className="flex min-w-0 flex-col gap-2">
                <h3 className="font-display text-[clamp(1.625rem,1vw_+_1.5rem,2.25rem)] leading-[1.05] font-bold tracking-[-0.03em] text-foreground">
                  <a className="text-foreground no-underline outline-none after:absolute after:inset-0 after:content-['']" href={`/${entry.section}/`}>
                    <span className="sr-only">Part {i + 1}: </span>
                    {entry.name}
                  </a>
                </h3>
                <p className="text-base font-semibold text-section-ink sm:text-lg">{entry.question}</p>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{entry.does}</p>
              </div>
            </div>
            <div className="home-course-card__progress flex min-w-0 flex-col gap-3 rounded-xl p-3 sm:px-4">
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
              className="flex size-10 items-center justify-center self-end rounded-full border border-section/40 bg-section-wash text-section-ink transition-colors duration-200 ease-out group-hover:border-section group-hover:bg-section group-hover:text-board group-has-[a:focus-visible]:border-section group-has-[a:focus-visible]:bg-section group-has-[a:focus-visible]:text-board sm:size-11 lg:self-center"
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
