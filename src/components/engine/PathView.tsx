/**
 * My path (/path/): the path the engine built for you, laid out like the
 * section indexes. The header says who it's built for, with your progress and
 * the one primary action beside it; then this session's stops (sized by your
 * pace); then the road ahead; then what the engine thinks you know and what it
 * changed. Every stop says why it's there, and the page updates the moment an
 * answer changes the plan.
 */
import { useMemo, useState, useSyncExternalStore } from "react";
import { ArrowRight } from "lucide-react";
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
import { cardClass } from "../ui/card";
import { progressClass } from "../ui/progress";
import { typeClass } from "../ui/type";
import { ChangeFeed, KnowledgeGroups } from "./EngineParts";
import { PathRows } from "./PathRows";
import { cn } from "@/lib/utils";

export interface PathLesson { id: string; title: string; url: string; section: Section }

const GOAL_LABEL = { "how-it-works": "how AI works", school: "AI for school", judge: "judging AI's effects", careers: "careers" } as const;
const DEPTH_LABEL = { quick: "short lessons", standard: "standard lessons", deep: "deep-dive lessons" } as const;
/** Stops shown on the road ahead before "Show all". */
const ROAD_PREVIEW = 8;
const link = "font-semibold text-foreground underline underline-offset-4 decoration-border-strong hover:decoration-foreground";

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
        <h1 className={typeClass.title}>My path</h1>
        <p className={typeClass.lead}>The engine couldn't load, so this page can't show your path right now. The course still works in its usual order.</p>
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
  const { total, placedOut } = final.lessons;
  const finished = final.lessons.done + placedOut;
  const next = final.next;
  const builtFor = profile
    ? `grade ${profile.grade}, ${PATHWAY_INFO[profile.pathway].label.toLowerCase()}, ${profile.goals.map((g) => GOAL_LABEL[g]).join(" and ")} first, ${DEPTH_LABEL[profile.depth ?? "standard"]}${pace ? `, ${PACES[pace.pace].label.toLowerCase()}` : ""}.`
    : null;

  return (
    <div className="flex flex-col gap-12 sm:gap-16" data-ui>
      <header className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <h1 className={typeClass.title}>My path</h1>
          {builtFor ? (
            <p className={typeClass.lead}>
              Built for {builtFor} It changes every time you answer, and every stop says why it's there.
            </p>
          ) : (
            <p className={typeClass.lead}>
              This is the plain course order. <a className={link} href="/start/">Tell the engine about you</a> and it builds your own path.
            </p>
          )}
          <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <a className={link} href="/start/">{profile ? "Change my answers" : "Build my path"}</a>
            <button type="button" className={cn(link, "cursor-pointer")} data-open-engine>Why this path?</button>
            <a className={link} href="/fundamentals/">Browse all lessons</a>
          </p>
        </div>
        <div className={cn(cardClass.root, "w-full max-w-md lg:col-span-5 lg:justify-self-end")} role="group" aria-label="Your progress on this path">
          <p className="text-sm font-semibold">{finished} of {total} lessons done{placedOut > 0 ? ` (${placedOut} skipped, already shown)` : ""}</p>
          <div className={progressClass.track} role="progressbar" aria-label="Lessons done on your path" aria-valuemin={0} aria-valuemax={total} aria-valuenow={finished}>
            <span className={cn(progressClass.fill, "bg-reward")} style={{ width: `${total ? (finished / total) * 100 : 0}%` }} />
          </div>
          {next ? (
            <a className={cn(buttonVariants(), "w-full justify-between")} href={next.href}>
              <span className="truncate">Continue: {stopTitle(next, catalog)}</span>
              <ArrowRight aria-hidden="true" />
            </a>
          ) : <p className="text-sm text-muted-foreground">You've finished your path.</p>}
        </div>
      </header>

      {session.length > 0 && (
        <section aria-labelledby="session-title" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 id="session-title" className={typeClass.subheading}>This session</h2>
            <p className={typeClass.meta}>{pace ? `Sized for ${PACES[pace.pace].label.toLowerCase()}` : "One lesson at a time"}</p>
          </div>
          <PathRows stops={session} catalog={catalog} />
        </section>
      )}

      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <section aria-labelledby="ahead-title" className="flex min-w-0 flex-col gap-5 lg:col-span-7">
          <div className="flex flex-col gap-1">
            <h2 id="ahead-title" className={typeClass.subheading}>The road ahead</h2>
            <p className={typeClass.meta}>{upcoming.length} stops left. Lessons that teach what a later one needs come first.</p>
          </div>
          <LearningRoute route={ahead} label="The road ahead" layout="column" noun="Stop" />
          {upcoming.length > ROAD_PREVIEW && (
            <button type="button" className={cn(buttonVariants({ variant: "secondary" }), "self-start")} aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
              {showAll ? "Show fewer" : `Show all ${upcoming.length} stops`}
            </button>
          )}
          {done.length > 0 && (
            <details className="border-t border-border pt-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold [&::-webkit-details-marker]:hidden">Finished ({done.length})</summary>
              <ol className="mt-2 flex flex-col gap-1.5">
                {done.map((stop) => (
                  <li key={stop.key}><a className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" href={stop.href}><span aria-hidden="true">✓ </span>{stop.kind === "explore" ? stop.topic : stop.lesson.title}</a></li>
                ))}
              </ol>
            </details>
          )}
          {final.extras.length > 0 && (
            <details className="border-t border-border pt-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold [&::-webkit-details-marker]:hidden">Optional extras ({final.extras.length})</summary>
              <p className="mt-1 text-sm text-muted-foreground">{final.extras[0]!.reason.text}</p>
              <ul className="mt-3 flex flex-col gap-1.5">
                {final.extras.map(({ lessonId }) => {
                  const lesson = catalog.lessons.find((l) => l.id === lessonId)!;
                  return <li key={lessonId}><a className="text-sm underline-offset-4 hover:underline" href={lesson.url}>{lesson.title}</a></li>;
                })}
              </ul>
            </details>
          )}
        </section>

        <aside className="flex flex-col gap-10 lg:col-span-5 lg:pl-6" aria-label="What the engine thinks">
          <section aria-labelledby="path-know" className="flex flex-col gap-4">
            <h2 id="path-know" className={typeClass.subheading}>What it thinks you know</h2>
            <KnowledgeGroups engine={engine} />
          </section>
          <section aria-labelledby="path-changes" className="flex flex-col gap-4">
            <h2 id="path-changes" className={typeClass.subheading}>What it changed</h2>
            <ChangeFeed engine={engine} limit={5} />
            <a className={cn(link, "text-sm")} href="/engine/">How the engine decides</a>
          </section>
        </aside>
      </div>
    </div>
  );
}
