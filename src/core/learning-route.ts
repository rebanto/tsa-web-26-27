/**
 * The learning route: every lesson in order, each followed by a practice stop
 * when the lesson has puzzles. Pure, so the Fundamentals index and Progress
 * draw the same route from the same saved events.
 *
 * Nothing here earns anything. A lesson stop is done when the lesson is
 * completed (the existing `lesson.completed` rule). A practice stop is done
 * when every one of its puzzles has been solved at least once (a right
 * answer on any attempt, the same rule as the puzzle stats' "Solved" count).
 */
import type { ProgressEvent } from "./contracts/events";
import type { Plan } from "./engine/planner";
import { ACTIVITIES } from "./engine/catalog";
import { completedLessons } from "./selectors";

export interface RouteLesson {
  id: string;
  title: string;
  url: string;
}

/** The few puzzle fields the route needs. `lesson` is the lesson URL, as in the puzzle catalog. */
export interface RoutePuzzle {
  id: string;
  lesson: string;
  rating: number;
}

/** `skipped`: the engine placed you out of it (you'd already shown what it teaches). */
export type StopState = "done" | "next" | "ahead" | "skipped";

interface StopBase<L extends RouteLesson> {
  /** Stable DOM-safe id, e.g. `stop-f2-train-and-break` or `practice-f2-train-and-break`. */
  key: string;
  lesson: L;
  /** 1-based position of the lesson among the route's lessons. */
  number: number;
  state: StopState;
  href: string;
  /** Position on the route, counting practice stops. */
  index: number;
  /** True when the line from this stop to the next one has been traveled (it lies before where you are). */
  traveled: boolean;
  /** Why the adaptive engine put this stop here, in one sentence. */
  reason?: string;
}

export interface LessonStop<L extends RouteLesson = RouteLesson> extends StopBase<L> {
  kind: "lesson";
  /** A check or ruling in this lesson has been answered, so the next step is "Continue", not "Start". */
  started: boolean;
}

export interface PracticeStop<L extends RouteLesson = RouteLesson> extends StopBase<L> {
  kind: "practice";
  /** The lesson's puzzle ids, easiest first. */
  puzzles: string[];
  solved: number;
  total: number;
  /** Its lesson is done but some puzzles aren't solved: recommended, never required. */
  open: boolean;
  /** Set when the adaptive engine added it: the idea it practices. */
  topic?: string;
}

/** A stop the engine adds for you: a repair on a weak idea, or a spaced review. */
export interface AdaptiveStop<L extends RouteLesson = RouteLesson> extends StopBase<L> {
  kind: "repair" | "review" | "explore";
  /** The idea it works on, in plain words (explore: the lab or game's name). */
  topic: string;
}

export type RouteStop<L extends RouteLesson = RouteLesson> = LessonStop<L> | PracticeStop<L> | AdaptiveStop<L>;

export interface LearningRoute<L extends RouteLesson = RouteLesson> {
  stops: RouteStop<L>[];
  /** The stop marked "next", if any: where the learner is. */
  current: RouteStop<L> | undefined;
  lessons: { done: number; total: number };
  practice: { done: number; total: number; solved: number; puzzles: number };
}

/** Puzzle ids the learner has answered right at least once. */
export function solvedPuzzles(events: readonly ProgressEvent[]): Set<string> {
  return new Set(events.flatMap((event) => event.type === "puzzle.attempted" && event.correct ? [event.puzzleId] : []));
}

/** Puzzles grouped by lesson URL, easiest first (catalog order breaks ties). */
export function puzzlesByLesson(puzzles: readonly RoutePuzzle[]): Map<string, RoutePuzzle[]> {
  const groups = new Map<string, RoutePuzzle[]>();
  puzzles.forEach((puzzle) => groups.set(puzzle.lesson, [...(groups.get(puzzle.lesson) ?? []), puzzle]));
  for (const list of groups.values()) list.sort((a, b) => a.rating - b.rating);
  return groups;
}

/**
 * Build the route.
 *
 * `nextId` is the lesson the rest of the site calls next (from the learner's
 * plan). `undefined` means "the first unfinished lesson on this route"; `null`
 * means the whole course is finished. One stop at most is "next":
 * - the next lesson, matching Home's Continue and each lesson's Up next link
 *   (practice is recommended, never required; unfinished practice after a
 *   finished lesson is marked `open`);
 * - when the course is finished (`null`, or `undefined` with every lesson
 *   done), the first unfinished practice stop.
 * A `nextId` that names a lesson outside this route (another section) marks
 * nothing here, so a page never shows two different "next" stops.
 */
export function learningRoute<L extends RouteLesson>(
  lessons: readonly L[],
  puzzles: readonly RoutePuzzle[],
  events: readonly ProgressEvent[],
  nextId?: string | null,
  puzzleHref: (id: string) => string = (id) => `/puzzles/${id}/`,
): LearningRoute<L> {
  const done = completedLessons(events);
  const solved = solvedPuzzles(events);
  const byLesson = puzzlesByLesson(puzzles);
  const started = new Set(events.flatMap((event) => event.type === "check.answered" || event.type === "ethics.ruling" ? [event.lessonId] : []));

  const stops: RouteStop<L>[] = [];
  lessons.forEach((lesson, position) => {
    const base = { lesson, number: position + 1, traveled: false };
    stops.push({ ...base, kind: "lesson", key: `stop-${lesson.id}`, started: started.has(lesson.id), state: done.has(lesson.id) ? "done" : "ahead", href: lesson.url, index: stops.length });
    const own = byLesson.get(lesson.url) ?? [];
    if (!own.length) return;
    const solvedHere = own.filter((puzzle) => solved.has(puzzle.id)).length;
    const first = own.find((puzzle) => !solved.has(puzzle.id)) ?? own[0]!;
    stops.push({
      ...base,
      kind: "practice",
      key: `practice-${lesson.id}`,
      state: solvedHere === own.length ? "done" : "ahead",
      href: puzzleHref(first.id),
      index: stops.length,
      puzzles: own.map((puzzle) => puzzle.id),
      solved: solvedHere,
      total: own.length,
      open: done.has(lesson.id) && solvedHere < own.length,
    });
  });

  const lessonStops = stops.filter((stop) => stop.kind === "lesson");
  const allLessonsDone = lessonStops.every((stop) => stop.state === "done");
  const nextLesson = nextId === undefined
    ? lessonStops.find((stop) => stop.state !== "done")
    : lessonStops.find((stop) => stop.lesson.id === nextId && stop.state !== "done");

  let current: RouteStop<L> | undefined;
  if (nextLesson) {
    // Practice is recommended, not required: "next" is the lesson the rest of the site
    // (Home's Continue, each lesson's Up next) also points to. Skipped practice stays open.
    current = nextLesson;
  } else if (allLessonsDone && (nextId === undefined || nextId === null)) {
    current = stops.find((stop) => stop.state !== "done");
  }
  if (current) current.state = "next";

  // Lines are traveled up to where you are; with no current stop, up to the last finished one.
  let frontier = current?.index ?? -1;
  if (!current) stops.forEach((stop) => { if (stop.state === "done") frontier = stop.index; });
  stops.forEach((stop) => { stop.traveled = stop.index + 1 <= frontier; });

  return { stops, current, ...counts(stops) };
}

/**
 * The route the adaptive engine planned (src/core/engine/planner.ts), in its
 * order, keeping only these lessons (a page may show one section). Each stop
 * carries the engine's reason.
 */
export function adaptiveRoute<L extends RouteLesson>(
  lessons: readonly L[],
  puzzles: readonly RoutePuzzle[],
  events: readonly ProgressEvent[],
  plan: Plan,
  labels: Record<string, string>,
): LearningRoute<L> {
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const solved = solvedPuzzles(events);
  const byLesson = puzzlesByLesson(puzzles);
  const started = new Set(events.flatMap((event) => event.type === "check.answered" || event.type === "ethics.ruling" ? [event.lessonId] : []));
  const numbers = new Map<string, number>();
  const stops: RouteStop<L>[] = [];
  for (const step of plan.stops) {
    const lesson = byId.get(step.lessonId);
    if (!lesson) continue;
    if (step.kind === "lesson" && !numbers.has(lesson.id)) numbers.set(lesson.id, numbers.size + 1);
    const state: StopState = step.state === "placed-out" ? "skipped" : step.state;
    const base = { lesson, number: numbers.get(lesson.id) ?? numbers.size + 1, traveled: false, index: stops.length, href: step.href, state, reason: step.state === "done" ? undefined : step.reason.text };
    if (step.kind === "lesson") stops.push({ ...base, kind: "lesson", key: `stop-${lesson.id}`, started: started.has(lesson.id) });
    else if (step.kind === "practice") {
      const own = byLesson.get(lesson.url) ?? [];
      const solvedHere = own.filter((p) => solved.has(p.id)).length;
      stops.push({ ...base, kind: "practice", key: `practice-${step.mechanism ?? lesson.id}`, puzzles: own.map((p) => p.id), solved: solvedHere, total: own.length, open: false, topic: labels[step.mechanism ?? ""] });
    } else {
      const activity = ACTIVITIES.find((a) => a.id === step.activityId);
      stops.push({ ...base, kind: step.kind, key: `${step.kind}-${step.mechanism ?? step.activityId}`, topic: activity?.title ?? labels[step.mechanism ?? ""] ?? step.mechanism ?? "" });
    }
  }
  const current = stops.find((stop) => stop.state === "next");
  const frontier = current?.index ?? stops.reduce((last, stop) => (stop.state === "done" ? stop.index : last), -1);
  stops.forEach((stop) => { stop.traveled = stop.index + 1 <= frontier; });
  return { stops, current, ...counts(stops) };
}

/** Lessons done of total, and practice stops and puzzles solved. */
function counts<L extends RouteLesson>(stops: readonly RouteStop<L>[]): Pick<LearningRoute<L>, "lessons" | "practice"> {
  const lessonStops = stops.filter((stop) => stop.kind === "lesson");
  const practice = stops.filter((stop): stop is PracticeStop<L> => stop.kind === "practice");
  return {
    lessons: { done: lessonStops.filter((stop) => stop.state === "done").length, total: lessonStops.length },
    practice: {
      done: practice.filter((stop) => stop.solved === stop.total).length,
      total: practice.length,
      solved: practice.reduce((sum, stop) => sum + stop.solved, 0),
      puzzles: practice.reduce((sum, stop) => sum + stop.total, 0),
    },
  };
}

/**
 * Split one route into parts (for example by section) for display. States and
 * lines stay as the whole route set them, so there is still one "next" stop;
 * positions and lesson numbers restart in each part. Parts keep route order.
 */
export function routeSections<L extends RouteLesson, K>(route: LearningRoute<L>, partOf: (lesson: L) => K) {
  const parts = new Map<K, RouteStop<L>[]>();
  for (const stop of route.stops) {
    const part = partOf(stop.lesson);
    parts.set(part, [...(parts.get(part) ?? []), stop]);
  }
  return [...parts].map(([part, stops]) => {
    const numbers = new Map<string, number>();
    const renumbered = stops.map((stop, index) => {
      if (!numbers.has(stop.lesson.id)) numbers.set(stop.lesson.id, numbers.size + 1);
      return { ...stop, index, number: numbers.get(stop.lesson.id)! };
    });
    return { part, stops: renumbered, current: renumbered.find((stop) => stop.state === "next"), ...counts(renumbered) };
  });
}

/** A gentle left-right weave: 0 at the left of the lane, 1 at the right, six stops per sway. */
export function weave(index: number): number {
  return Math.round(((1 - Math.cos((index * Math.PI) / 3)) / 2) * 1000) / 1000;
}
