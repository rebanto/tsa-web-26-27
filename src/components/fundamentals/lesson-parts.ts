/**
 * Helpers shared by the four Fundamentals lesson experiences
 * (src/experiences/fundamentals/*). Each experience lays its prose out its own
 * way, so this only turns the rendered Markdown into named steps and resolves
 * the sources the checks cite.
 */
import type { LessonFrontmatter } from "../../core/contracts/lesson";
import { source as findSource } from "../../core/content";
import { citeSourcesInHtml, shortCitation } from "../../core/source-notes";
import { splitProse, type ProseStep } from "../../core/lesson-steps";
import type { CheckSource } from "../checks/LessonChecks";

/** The lesson prose with `[@id]` source notes, split at its `<!-- step: … -->` markers. */
export function lessonSteps(html: string, lesson: Pick<LessonFrontmatter, "section" | "id">): ProseStep[] {
  return splitProse(citeSourcesInHtml(html, findSource, `${lesson.section}/${lesson.id}.md`));
}

/** The prose of the step with this heading (before and after the figure marker). */
export function stepHtml(steps: ProseStep[], title: string): string {
  const step = steps.find((s) => s.title === title);
  if (!step) throw new Error(`Lesson prose has no step titled "${title}".`);
  return [step.before, step.after].filter(Boolean).join("\n");
}

/** Split one step's HTML into its top-level paragraphs and lists, so they can sit beside different parts of a figure. */
export function blocksOf(html: string): string[] {
  return html.split(/\n(?=<(?:p|ol|ul|blockquote|h\d)[\s>])/).map((b) => b.trim()).filter(Boolean);
}

/** Registry entries for every source a check cites, for the answer reveal. */
export function checkSourcesFor(lesson: Pick<LessonFrontmatter, "checks">): Record<string, CheckSource> {
  return Object.fromEntries(
    lesson.checks.flatMap((check) => check.sources).flatMap((id) => {
      const found = findSource(id);
      return found ? [[id, { id, cite: shortCitation(found), title: found.title }]] : [];
    }),
  );
}
