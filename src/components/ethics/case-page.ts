/**
 * Server-side helpers shared by the six Ethics case pages (src/experiences/ethics/).
 * Each case lays its prose out differently, so this only prepares the pieces:
 * the prose split at its `<!-- step: -->` markers with source notes applied, and
 * the sources each ruling names in its reveal.
 */
import type { LessonFrontmatter } from "../../core/contracts/lesson";
import { source as findSource } from "../../core/content";
import { splitProse } from "../../core/lesson-steps";
import { citeSourcesInHtml, shortCitation } from "../../core/source-notes";
import type { CheckSource } from "../checks/LessonChecks";

export interface CaseStep {
  title: string;
  /** Prose before the figure marker (or all of it). */
  before: string;
  /** Prose after the figure marker, in the step that holds it. */
  after: string;
  /** Both halves together. */
  html: string;
}

/** The lesson prose as titled steps, with `[@source]` notes numbered. */
export function caseSteps(rendered: string, lesson: Pick<LessonFrontmatter, "id" | "section">): CaseStep[] {
  const prose = citeSourcesInHtml(rendered, findSource, `${lesson.section}/${lesson.id}.md`);
  return splitProse(prose).map((step, i) => ({
    title: step.title ?? (i === 0 ? "Start here" : "Keep going"),
    before: step.before,
    after: step.after,
    html: [step.before, step.after].filter(Boolean).join("\n"),
  }));
}

/** Registry entries for every source a ruling cites, keyed by id. */
export function checkSources(lesson: Pick<LessonFrontmatter, "checks">): Record<string, CheckSource> {
  return Object.fromEntries(
    lesson.checks.flatMap((check) => check.sources).flatMap((id) => {
      const found = findSource(id);
      return found ? [[id, { id, cite: shortCitation(found), title: found.title }]] : [];
    }),
  );
}

export function sourceTitle(id: string): string {
  return findSource(id)?.title ?? id;
}
