/**
 * The mechanism links: `Why it happens ←` (from a Tools/Ethics lesson back to
 * the Fundamentals lesson that teaches its mechanism) and `Where this shows up →`
 * (the reverse). Both are generated from `mechanisms` and `because`, never
 * written by hand, so they can't drift.
 */
import type { LessonFrontmatter } from "./contracts/lesson";
import type { MechanismId } from "./contracts/vocab";

type LessonRef = Pick<LessonFrontmatter, "id" | "section" | "title" | "status" | "mechanisms" | "because">;

export function whyItHappens<T extends LessonRef>(lesson: LessonRef, all: readonly T[]): { mechanism: MechanismId; lesson: T }[] {
  return (lesson.because ?? []).flatMap((mechanism) => {
    const teacher = all.find((l) => l.status === "shipped" && l.mechanisms?.includes(mechanism));
    return teacher ? [{ mechanism, lesson: teacher }] : [];
  });
}

export function whereThisShowsUp<T extends LessonRef>(lesson: LessonRef, all: readonly T[]): T[] {
  const taught = new Set(lesson.mechanisms ?? []);
  if (taught.size === 0) return [];
  return all.filter((l) => l.status === "shipped" && l.id !== lesson.id && (l.because ?? []).some((m) => taught.has(m)));
}

export const MECHANISM_LABELS: Record<MechanismId, string> = {
  "rules-vs-learned": "Rules vs. learned behavior",
  "learning-from-data": "Learning from data",
  tokens: "Tokens",
  "next-token-probability": "Next-token probability",
};
