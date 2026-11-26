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

export type StopState = "done" | "next" | "ahead";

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
  /** True when the line from this stop to the next one has been travelled (it lies before where you are). */
  travelled: boolean;
}

export interface LessonStop<L extends RouteLesson = RouteLesson> extends StopBase<L> {
  kind: "lesson";
}

export interface PracticeStop<L extends RouteLesson = RouteLesson> extends StopBase<L> {
  kind: "practice";
  /** The lesson's puzzle ids, easiest first. */
  puzzles: string[];
  solved: number;
  total: number;
}

export type RouteStop<L extends RouteLesson = RouteLesson> = LessonStop<L> | PracticeStop<L>;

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
 * - normally the next lesson;
 * - but if the lesson just before it is done and its practice is not, that
 *   practice stop comes first (practice follows the lesson it belongs to);
 * - when every lesson is finished, the first unfinished practice stop.
 * A `nextId` that names a lesson outside this route (another section) marks
 * nothing here, unless this route's lessons are all done and practice is left.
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

  const stops: RouteStop<L>[] = [];
  lessons.forEach((lesson, position) => {
    const base = { lesson, number: position + 1, travelled: false };
    stops.push({ ...base, kind: "lesson", key: `stop-${lesson.id}`, state: done.has(lesson.id) ? "done" : "ahead", href: lesson.url, index: stops.length });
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
    });
  });

  const lessonStops = stops.filter((stop) => stop.kind === "lesson");
  const allLessonsDone = lessonStops.every((stop) => stop.state === "done");
  const nextLesson = nextId === undefined
    ? lessonStops.find((stop) => stop.state !== "done")
    : lessonStops.find((stop) => stop.lesson.id === nextId && stop.state !== "done");

  let current: RouteStop<L> | undefined;
  if (nextLesson) {
    const before = stops[nextLesson.index - 1];
    const pendingPractice = before?.kind === "practice" && before.state !== "done" && done.has(before.lesson.id);
    current = pendingPractice ? before : nextLesson;
  } else if (allLessonsDone && (nextId === undefined || nextId === null || !lessons.some((lesson) => lesson.id === nextId))) {
    current = stops.find((stop) => stop.state !== "done");
  }
  if (current) current.state = "next";

  // Lines are travelled up to where you are; with no current stop, up to the last finished one.
  let frontier = current?.index ?? -1;
  if (!current) stops.forEach((stop) => { if (stop.state === "done") frontier = stop.index; });
  stops.forEach((stop) => { stop.travelled = stop.index + 1 <= frontier; });

  const practice = stops.filter((stop): stop is PracticeStop<L> => stop.kind === "practice");
  return {
    stops,
    current,
    lessons: { done: lessonStops.filter((stop) => done.has(stop.lesson.id)).length, total: lessonStops.length },
    practice: {
      done: practice.filter((stop) => stop.solved === stop.total).length,
      total: practice.length,
      solved: practice.reduce((sum, stop) => sum + stop.solved, 0),
      puzzles: practice.reduce((sum, stop) => sum + stop.total, 0),
    },
  };
}

/** A gentle left-right weave: 0 at the left of the lane, 1 at the right, six stops per sway. */
export function weave(index: number): number {
  return Math.round(((1 - Math.cos((index * Math.PI) / 3)) / 2) * 1000) / 1000;
}

export type SerpentineLink = "right" | "left" | "turn-right" | "turn-left";

/**
 * Where stop `index` of `count` sits on a wide route that runs left to right,
 * turns down, and runs back (boustrophedon), and which way its line leaves.
 * Rows and columns are 1-based for CSS grid. The last stop has no line.
 */
export function serpentine(index: number, count: number, columns: number) {
  const row = Math.floor(index / columns);
  const step = index % columns;
  const forward = row % 2 === 0;
  const column = forward ? step : columns - 1 - step;
  let link: SerpentineLink | undefined;
  if (index < count - 1) {
    if (step === columns - 1) link = forward ? "turn-right" : "turn-left";
    else link = forward ? "right" : "left";
  }
  return { row: row + 1, column: column + 1, link };
}
