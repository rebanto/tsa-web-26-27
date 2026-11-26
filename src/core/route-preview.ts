/**
 * Home's route preview: the few stops nearest to where the visitor is on the
 * learning route (the one before, the next one, the one after).
 *
 * "Next" is the lesson Home's Continue button names: the same `nextLesson`
 * call with the same plan and events, passed to `learningRoute` as its
 * `nextId`. The Fundamentals index passes its route the same way.
 */
import type { ProgressEvent } from "./contracts/events";
import type { Section } from "./contracts/vocab";
import { learningRoute, routeSections, type RoutePuzzle, type RouteStop } from "./learning-route";
import { nextLesson, planPath, type LearningPlan } from "./onboarding";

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
  const route = learningRoute(planned, puzzles, events, next?.id ?? null);
  const stops = routeSections(route, (lesson) => lesson.section).flatMap((part) => part.stops);
  const at = stops.findIndex((stop) => stop.state === "next");
  const last = Math.max(0, stops.length - count);
  // One stop of context before "next" when there is one; with no "next" (nothing left), the last stops.
  const start = at < 0 ? last : Math.min(Math.max(0, at - 1), last);
  const shown = stops.slice(start, start + count);
  return { stops: shown, current: shown.find((stop) => stop.state === "next"), lessons: route.lessons };
}
