/**
 * My path (/path/): the path the engine built for you. Top to bottom:
 * who it's built for, this session's stops (sized by your pace), the road
 * ahead as the winding route (finished stops folded away), then what the
 * engine thinks you know and its latest changes. Every stop says why it's
 * there, and the page updates the moment an answer changes the plan.
 */
import { useMemo, useState, useSyncExternalStore } from "react";
import { ArrowRight, Pencil } from "lucide-react";
import { retryEngine, useEngine, useEngineStatus } from "../../core/engine/client";
import { PATHWAY_INFO } from "../../core/engine/catalog";
import { lessonsThisSession, sessionStops } from "../../core/engine/session";
import { stopTitle } from "../../core/engine/stop-title";
import { adaptiveRoute, type RoutePuzzle } from "../../core/learning-route";
import { useMineProgressEvents } from "../../core/client-store";
import { PACES, readLearningPlan, subscribeLearningPlan } from "../../core/onboarding";
import type { Section } from "../../core/contracts/vocab";
import { LearningRoute } from "../path/LearningRoute";
import { buttonVariants } from "../ui/button";
import { ChangeFeed, KnowledgeGroups } from "./EngineParts";
import { cn } from "@/lib/utils";

export interface PathLesson { id: string; title: string; url: string; section: Section }

const GOAL_LABEL = { "how-it-works": "How AI works", school: "AI for school", judge: "Judging AI's effects", careers: "Careers" } as const;
const DEPTH_LABEL = { quick: "Short lessons", standard: "Standard lessons", deep: "Deep-dive lessons" } as const;
/** Stops shown on the road ahead before "Show all". */
const ROAD_PREVIEW = 8;
const KIND_LABEL = { lesson: "Lesson", practice: "Practice", repair: "Repair", review: "Review" } as const;

export function PathView({ lessons, puzzles }: { lessons: PathLesson[]; puzzles: RoutePuzzle[] }) {
  const engine = useEngine();
  const status = useEngineStatus();
  const events = useMineProgressEvents();
  const pace = useSyncExternalStore(subscribeLearningPlan, readLearningPlan, () => null);
  // The weekend course spreads lessons over the days left, counted from when the page opened.
  const [openedAt] = useState(() => Date.now());
  const [showAll, setShowAll] = useState(false);
  const route = useMemo(() => engine ? adaptiveRoute(lessons, puzzles, events, engine.final, engine.catalog.labels) : null, [engine, lessons, puzzles, events]);

  if (!engine || !route) {
    return status === "failed" ? (
      <div className="flex flex-col items-start gap-3" role="status">
        <h1 className="font-display text-3xl font-bold">My path</h1>
        <p className="text-muted-foreground">The engine couldn't load, so this page can't show your path right now. The course still works in its usual order.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonVariants()} onClick={retryEngine}>Try again</button>
          <a className={buttonVariants({ variant: "secondary" })} href="/fundamentals/">Open Fundamentals</a>
        </div>
      </div>
    ) : <p className="min-h-[60vh] text-muted-foreground" role="status">Loading your path…</p>;
  }

  const profile = engine.tracer.currentProfile();
  const { final, catalog } = engine;
  const session = sessionStops(final, lessonsThisSession(final, pace, openedAt));
  const upcoming = route.stops.filter((s) => s.state !== "done");
  const ahead = { ...route, stops: showAll ? upcoming : upcoming.slice(0, ROAD_PREVIEW) };
  const done = route.stops.filter((s) => s.state === "done");
  const added = final.stops.filter((s) => (s.kind === "repair" || s.kind === "review" || s.kind === "practice") && s.state !== "done").length;
  const facts = profile ? [
    `Grade ${profile.grade}`,
    PATHWAY_INFO[profile.pathway].label,
    profile.goals.map((g) => GOAL_LABEL[g]).join(" + ") + " first",
    DEPTH_LABEL[profile.depth ?? "standard"],
    pace ? PACES[pace.pace].label : null,
  ].filter(Boolean) as string[] : [];

  return (
    <div className="flex flex-col gap-10 sm:gap-14" data-ui>
      <header className="path-hero">
        <div className="flex flex-col gap-3">
          <p className="path-hero__kicker">Built for you</p>
          <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-balance sm:text-5xl">My path</h1>
          {profile ? (
            <p className="text-sm font-medium text-muted-foreground">{facts.join(" · ")}</p>
          ) : (
            <p className="max-w-[36rem] text-muted-foreground">This is the plain course order. Tell the engine about you and it builds your own path.</p>
          )}
          <p className="max-w-[38rem] text-muted-foreground">It changes every time you answer: it skips what you've shown, adds a repair when you mix something up, and says why at every stop.</p>
        </div>
        <a className={cn(buttonVariants({ variant: profile ? "secondary" : "default" }), "self-start")} href="/start/">
          {profile ? <><Pencil aria-hidden="true" /> Change my answers</> : <>Tell it about you <ArrowRight aria-hidden="true" /></>}
        </a>
      </header>

      {session.length > 0 && (
        <section aria-labelledby="session-title" className="path-session">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="session-title" className="font-display text-2xl font-bold">This session</h2>
            <p className="text-sm text-muted-foreground">{pace ? `Sized for ${PACES[pace.pace].label.toLowerCase()}` : "One lesson at a time"}</p>
          </div>
          <ol className="flex flex-col gap-3">
            {session.map((stop, i) => (
              <li key={stop.key}>
                <a className="path-stop" href={stop.href} data-kind={stop.kind} aria-current={i === 0 ? "step" : undefined}>
                  <span className="path-stop__n" aria-hidden="true">{i + 1}</span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="path-stop__kind">{KIND_LABEL[stop.kind]}{i === 0 ? " · Start here" : ""}</span>
                    <span className="text-lg font-semibold leading-snug">{stopTitle(stop, catalog)}</span>
                    <span className="text-sm text-muted-foreground">{stop.reason.text}</span>
                  </span>
                  <ArrowRight className="path-stop__go size-5 shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </section>
      )}

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Lessons on your path", final.lessons.total],
          ["Done", final.lessons.done],
          ["Skipped, already shown", final.lessons.placedOut],
          ["Added for you", added],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 rounded-xl bg-card px-4 py-3 shadow-card">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-display text-2xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-14">
        <section aria-labelledby="ahead-title" className="flex min-w-0 flex-col gap-5">
          <h2 id="ahead-title" className="font-display text-2xl font-bold">The road ahead</h2>
          <LearningRoute route={ahead} label="The road ahead" layout="column" noun="Stop" />
          {upcoming.length > ROAD_PREVIEW && (
            <button type="button" className={cn(buttonVariants({ variant: "secondary" }), "self-start")} aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
              {showAll ? "Show fewer stops" : `Show all ${upcoming.length} stops`}
            </button>
          )}
          {done.length > 0 && (
            <details className="path-done">
              <summary>Finished ({done.length})</summary>
              <ol className="mt-3 flex flex-col gap-1.5">
                {done.map((stop) => (
                  <li key={stop.key}><a className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" href={stop.href}><span aria-hidden="true">✓ </span>{stop.lesson.title}</a></li>
                ))}
              </ol>
            </details>
          )}
          {final.extras.length > 0 && (
            <section aria-labelledby="extras" className="flex flex-col gap-2 border-t border-border pt-6">
              <h3 id="extras" className="font-semibold">Optional extras ({final.extras.length})</h3>
              <p className="text-sm text-muted-foreground">{final.extras[0]!.reason.text}</p>
              <ul className="flex flex-wrap gap-2">
                {final.extras.map(({ lessonId }) => {
                  const lesson = catalog.lessons.find((l) => l.id === lessonId)!;
                  return <li key={lessonId}><a className={cn(buttonVariants({ variant: "secondary", size: "sm" }))} href={lesson.url}>{lesson.title}</a></li>;
                })}
              </ul>
            </section>
          )}
          <p className="text-sm text-muted-foreground">Want everything instead? <a className="font-semibold text-primary underline-offset-4 hover:underline" href="/fundamentals/">Browse all lessons</a>.</p>
        </section>

        <aside className="flex flex-col gap-8 lg:sticky lg:top-24 lg:self-start" aria-label="What the engine thinks">
          <section aria-labelledby="path-know" className="flex flex-col gap-3 rounded-2xl bg-card p-5 shadow-card">
            <h2 id="path-know" className="font-semibold">What it thinks you know</h2>
            <KnowledgeGroups engine={engine} />
          </section>
          <section aria-labelledby="path-changes" className="flex flex-col gap-3">
            <h2 id="path-changes" className="font-semibold">Why your path changed</h2>
            <ChangeFeed engine={engine} limit={5} />
            <a className="text-sm font-semibold text-primary underline-offset-4 hover:underline" href="/engine/">How the engine decides →</a>
          </section>
        </aside>
      </div>
    </div>
  );
}
