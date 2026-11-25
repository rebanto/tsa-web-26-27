import { completion } from "./selectors";
import type { ProgressEvent } from "./contracts/events";
import type { Section } from "./contracts/vocab";

interface RouteLesson {
  id: string;
  order: number;
  status: "draft" | "shipped";
}

/** Use saved completion, and prefer resuming an unfinished lesson. */
export function sectionLearningState<T extends RouteLesson>(
  section: Section,
  lessons: readonly T[],
  events: readonly ProgressEvent[],
  includeDrafts = false,
) {
  const published = [...new Map(lessons.filter((lesson) => includeDrafts || lesson.status === "shipped").map((lesson) => [lesson.id, lesson])).values()]
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  const completedIds = new Set<string>();
  const startedIds = new Set<string>();

  for (const event of events) {
    if (event.type === "lesson.completed" && event.section === section && lessonIds.has(event.lessonId)) {
      completedIds.add(event.lessonId);
      startedIds.add(event.lessonId);
    } else if ((event.type === "check.answered" || event.type === "ethics.ruling") && lessonIds.has(event.lessonId)) {
      startedIds.add(event.lessonId);
    }
  }

  const { done, total } = completion(events, published.map(({ id }) => ({ id, section })))[section];
  const unfinished = published.filter((lesson) => !completedIds.has(lesson.id));
  return {
    published,
    done,
    total,
    next: unfinished.find((lesson) => startedIds.has(lesson.id)) ?? unfinished[0],
    allComplete: total > 0 && done === total,
    completedIds,
    startedIds,
  };
}
