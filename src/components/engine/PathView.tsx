/**
 * Your path (/path/): the adaptive engine's whole plan as the winding route,
 * each stop with the reason it is there, beside what the engine thinks you
 * know. It updates the moment an answer changes the plan.
 */
import { useMemo } from "react";
import { retryEngine, useEngine, useEngineStatus } from "../../core/engine/client";
import { PATHWAY_INFO } from "../../core/engine/catalog";
import { adaptiveRoute, type RoutePuzzle } from "../../core/learning-route";
import { useMineProgressEvents } from "../../core/client-store";
import type { Section } from "../../core/contracts/vocab";
import { LearningRoute, JumpToCurrent } from "../path/LearningRoute";
import { buttonVariants } from "../ui/button";
import { EstimateBars, ChangeFeed } from "./EngineParts";
import { cn } from "@/lib/utils";

export interface PathLesson { id: string; title: string; url: string; section: Section }

const GOAL_LABEL = { "how-it-works": "how AI works", school: "using AI for school", judge: "judging AI's effects", careers: "careers" } as const;

export function PathView({ lessons, puzzles }: { lessons: PathLesson[]; puzzles: RoutePuzzle[] }) {
  const engine = useEngine();
  const status = useEngineStatus();
  const events = useMineProgressEvents();
  const route = useMemo(() => engine ? adaptiveRoute(lessons, puzzles, events, engine.final, engine.catalog.labels) : null, [engine, lessons, puzzles, events]);
  if (!engine || !route) {
    return status === "failed" ? (
      <div className="flex flex-col items-start gap-3" role="status">
        <h1 className="font-display text-3xl font-bold">Your path</h1>
        <p className="text-muted-foreground">The engine couldn't load, so this page can't show your path right now. The course still works in its usual order.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonVariants()} onClick={retryEngine}>Try again</button>
          <a className={buttonVariants({ variant: "secondary" })} href="/fundamentals/">Open Fundamentals</a>
        </div>
      </div>
    ) : <p className="text-muted-foreground" role="status">Loading your path…</p>;
  }
  const profile = engine.tracer.currentProfile();
  const { final } = engine;
  const added = route.stops.filter((s) => (s.kind === "repair" || s.kind === "review") && s.state !== "done").length;
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14" data-ui>
      <div className="flex min-w-0 flex-col gap-6">
        <header className="flex flex-col gap-3">
          <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-balance sm:text-4xl">Your path</h1>
          {profile ? (
            <p className="max-w-[40rem] text-muted-foreground">
              Built for grade {profile.grade}, {PATHWAY_INFO[profile.pathway].label.toLowerCase()}, with {profile.goals.map((g) => GOAL_LABEL[g]).join(" and ")} first.
              It changes as you answer: every stop says why it's here.
            </p>
          ) : (
            <p className="max-w-[40rem] text-muted-foreground">
              This is the plain course order. <a className="font-semibold text-primary underline-offset-4 hover:underline" href="/start/">Tell the engine about you</a> and it builds your own.
            </p>
          )}
          <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div><dt className="inline text-muted-foreground">Lessons on your path </dt><dd className="inline font-semibold tabular-nums">{final.lessons.total}</dd></div>
            <div><dt className="inline text-muted-foreground">Done </dt><dd className="inline font-semibold tabular-nums">{final.lessons.done}</dd></div>
            <div><dt className="inline text-muted-foreground">Skipped, already shown </dt><dd className="inline font-semibold tabular-nums">{final.lessons.placedOut}</dd></div>
            <div><dt className="inline text-muted-foreground">Added for you </dt><dd className="inline font-semibold tabular-nums">{added}</dd></div>
          </dl>
          {route.current && <JumpToCurrent target={route.current.key} />}
        </header>
        <LearningRoute route={route} label="Your path" layout="column" primary noun="Stop" />
        {final.extras.length > 0 && (
          <section aria-labelledby="extras" className="flex flex-col gap-2 border-t border-border pt-6">
            <h2 id="extras" className="font-semibold">Optional extras ({final.extras.length})</h2>
            <p className="text-sm text-muted-foreground">{final.extras[0]!.reason.text}</p>
            <ul className="flex flex-wrap gap-2">
              {final.extras.map(({ lessonId }) => {
                const lesson = engine.catalog.lessons.find((l) => l.id === lessonId)!;
                return <li key={lessonId}><a className={cn(buttonVariants({ variant: "secondary", size: "sm" }))} href={lesson.url}>{lesson.title}</a></li>;
              })}
            </ul>
          </section>
        )}
      </div>
      <aside className="flex flex-col gap-8 lg:sticky lg:top-20 lg:self-start" aria-label="What the engine thinks">
        <section aria-labelledby="path-know" className="flex flex-col gap-3">
          <h2 id="path-know" className="font-semibold">What it thinks you know</h2>
          <EstimateBars engine={engine} limit={10} />
        </section>
        <section aria-labelledby="path-changes" className="flex flex-col gap-3">
          <h2 id="path-changes" className="font-semibold">Latest changes</h2>
          <ChangeFeed engine={engine} limit={6} />
          <a className="text-sm font-semibold text-primary underline-offset-4 hover:underline" href="/engine/">How the engine decides →</a>
        </section>
      </aside>
    </div>
  );
}
