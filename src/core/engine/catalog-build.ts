/**
 * Turn validated content into the engine's catalog. Pure, so tests can build
 * it from files on disk; pages use ./site-catalog.ts, which reads the build's content.
 */
import { PlacementFile } from "../contracts/placement";
import type { LessonFrontmatter } from "../contracts/lesson";
import { MECHANISM_LABELS } from "../mechanisms";
import { visiblePuzzles } from "../puzzles/catalog";
import type { EngineCatalog } from "./catalog";

export function buildEngineCatalog(lessons: readonly { data: LessonFrontmatter; url: string }[], placementData: unknown): EngineCatalog {
  const byUrl = new Map(lessons.map((l) => [l.url, l.data.id]));
  const taught = new Set(lessons.flatMap((l) => l.data.mechanisms ?? []));
  const placement = placementData ? PlacementFile.parse(placementData).filter((item) => taught.has(item.mechanism)) : [];
  return {
    lessons: lessons.map(({ data, url }) => ({
      id: data.id,
      title: data.title,
      url,
      section: data.section,
      order: data.order,
      level: data.level,
      teaches: data.mechanisms ?? [],
      uses: data.because ?? [],
      requires: data.requires,
      checks: data.checks.map((c) => (c.misconceptions ? { id: c.id, misconceptions: c.misconceptions } : { id: c.id })),
    })),
    puzzles: visiblePuzzles(lessons.map((l) => l.url)).flatMap((p) => {
      const lessonId = byUrl.get(p.lesson);
      return lessonId ? [{ id: p.id, title: p.title, lessonId, rating: p.rating }] : [];
    }),
    placement,
    labels: { ...MECHANISM_LABELS },
  };
}
