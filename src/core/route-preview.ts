/**
 * Home's route preview: the few stops nearest to where the visitor is on the
 * learning route (the one before, the next one, the one after).
 *
 * Mark a lesson as next only when Home's primary action continues to it.
 */
import type { ProgressEvent } from "./contracts/events";
import type { Section } from "./contracts/vocab";
import { learningRoute, routeSections, type RoutePuzzle, type RouteStop } from "./learning-route";
import { needsLearningSetup, nextLesson, planPath, type LearningPlan } from "./onboarding";

export interface PreviewLesson {
  id: string;
  title: string;
  url: string;
  section: Section;
}

export interface RoutePreview<L extends PreviewLesson> {
  /** Up to `count` stops, in route order. Lesson numbers restart in each section, as on Progress and /fundamentals/. */
  stops: RouteStop<L>[];
  /** The stop marked "next", if any. */
  current: RouteStop<L> | undefined;
  lessons: { done: number; total: number };
}

export function routePreview<L extends PreviewLesson>(
  path: readonly L[],
  puzzles: readonly RoutePuzzle[],
  events: readonly ProgressEvent[],
  plan: Pick<LearningPlan, "start"> | null,
  count = 3,
): RoutePreview<L> {
  const planned = planPath(path, plan?.start ?? "beginning");
  const next = nextLesson(path, events, plan);
  const setup = needsLearningSetup(events, plan);
  // Keep optional practice visible without promoting it to Home's next lesson.
  const route = learningRoute(planned, puzzles, events, next?.id ?? null);
  const stops = routeSections(route, (lesson) => lesson.section).flatMap((part) => part.stops)
    .map((stop): RouteStop<L> => stop.state === "next" && (setup || stop.kind === "practice") ? { ...stop, state: "ahead" } : stop);
  const at = stops.findIndex((stop) => stop.state === "next");
  const last = Math.max(0, stops.length - count);
  const start = setup ? 0 : at < 0 ? last : Math.min(Math.max(0, at - 1), last);
  const shown = stops.slice(start, start + count);
  return { stops: shown, current: shown.find((stop) => stop.state === "next"), lessons: route.lessons };
}
