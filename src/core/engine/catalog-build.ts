// cspell:ignore erater
/**
 * Turn validated content into the engine's catalog. Pure, so tests can build
 * it from files on disk; pages use ./site-catalog.ts, which reads the build's content.
 */
import { PlacementFile } from "../contracts/placement";
import type { LessonFrontmatter } from "../contracts/lesson";
import { MECHANISM_LABELS } from "../mechanisms";
import { visiblePuzzles } from "../puzzles/catalog";
import type { MechanismId } from "../contracts/vocab";
import type { EngineCatalog } from "./catalog";

/**
 * Puzzles on lessons that teach or use more than one mechanism, tagged with
 * the one each tests (tests/engine.test.ts requires a tag for every such puzzle).
 */
export const PUZZLE_MECHANISMS: Record<string, MechanismId[]> = {
  "single-token": ["tokens"], "digit-chunks": ["tokens"], "rank-by-tokens": ["tokens"], "split-inside-a-word": ["tokens"], "first-merge": ["tokens"],
  "divide-by-what": ["next-token-probability"], "ask-for-the-check": ["next-token-probability"], "coach-one-step": ["next-token-probability"],
  "rewrite-the-ask": ["next-token-probability"], "build-a-worked-example": ["next-token-probability"], "substitute-it-back": ["next-token-probability"],
  "cut-the-secret": ["context-window"], "patch-the-helper": ["context-window"], "notes-with-a-note": ["context-window"],
  "recipe-page": ["context-window"], "club-email": ["context-window"], "two-hidden-lines": ["context-window"],
  "check-the-support-reply": ["next-token-probability"], "pick-the-speed-measure": [],
  // Ethics: data audits test error rates and fair tests; the rest test judgment, not a mechanism.
  "same-sentence-cost": ["tokens"], "erater-over-human": ["error-types"], "average-hides-gaps": ["error-types"],
  "pick-the-denominator": ["error-types"], "test-the-flag-locally": ["error-types"], "read-the-car-survey": ["error-types"],
  "trace-a-revision": [], "thumbs-up-trap": [], "deleted-but-kept": [], "protect-the-revision": [], "check-two-lab-claims": [],
};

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
      checks: data.checks.map((c) => ({
        id: c.id,
        ...(c.misconceptions ? { misconceptions: c.misconceptions } : {}),
        ...(c.mechanisms ? { mechanisms: c.mechanisms } : {}),
      })),
    })),
    puzzles: visiblePuzzles(lessons.map((l) => l.url)).flatMap((p) => {
      const lessonId = byUrl.get(p.lesson);
      if (!lessonId) return [];
      const tagged = PUZZLE_MECHANISMS[p.id];
      return [{ id: p.id, title: p.title, lessonId, rating: p.rating, ...(tagged ? { mechanisms: tagged } : {}) }];
    }),
    placement,
    labels: { ...MECHANISM_LABELS },
  };
}
