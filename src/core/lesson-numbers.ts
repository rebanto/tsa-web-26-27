/**
 * How lessons are numbered on the site. Every number a learner reads (the
 * Manual's `Fig. 1.2`, the Casebook's `Case 2`, the running head's `2 of 4`)
 * comes from here, so the index and the lesson page always agree.
 *
 * Numbers are positions among the lessons that exist on this build, in
 * `order`, so they never point at an unbuilt placeholder. (The spec's own
 * figure numbers, `figure.number` such as "4.13", are for the docs.)
 */
import { SECTIONS, type Section } from "./contracts/vocab";

interface Numbered {
  id: string;
  section: Section;
  order: number;
}

/** 1-based position of a lesson within its section, or 0 if it isn't in `all`. */
export function sectionPosition(lesson: Pick<Numbered, "id" | "section">, all: readonly Numbered[]): number {
  const list = all.filter((l) => l.section === lesson.section).sort((a, b) => a.order - b.order);
  return list.findIndex((l) => l.id === lesson.id) + 1;
}

/** `Fig. 1.2`: section number (Fundamentals 1, Tools 2, Ethics 3), then position. */
export function figureLabel(lesson: Pick<Numbered, "id" | "section">, all: readonly Numbered[]): string {
  return `Fig. ${SECTIONS.indexOf(lesson.section) + 1}.${sectionPosition(lesson, all)}`;
}

/** The word each section uses for one of its lessons. */
export function lessonNoun(section: Section): string {
  return section === "ethics" ? "Case" : "Lesson";
}
