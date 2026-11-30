/** A plan stop's title in plain words. Type-only imports, so pages can use it without loading the engine. */
import { ACTIVITIES, type EngineCatalog } from "./catalog";
import type { PlanStop } from "./planner";

export function stopTitle(stop: PlanStop, catalog: EngineCatalog): string {
  const lesson = catalog.lessons.find((l) => l.id === stop.lessonId);
  const topic = stop.mechanism ? catalog.labels[stop.mechanism] ?? stop.mechanism : "";
  if (stop.kind === "explore") return ACTIVITIES.find((a) => a.id === stop.activityId)?.title ?? stop.href;
  if (stop.kind === "repair") return `Repair: ${topic}`;
  if (stop.kind === "review") return `Review: ${topic}`;
  if (stop.kind === "practice") return `Practice: ${topic || lesson?.title || stop.lessonId}`;
  return lesson?.title ?? stop.lessonId;
}
