/**
 * Lesson positions use the lessons in this build and their `order`.
 * Figure labels use the persistent numbers declared by each lesson.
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

/** The same figure keeps its number in the lesson and in the Bench. */
export function figureLabel(figure: { number: string }): string {
  return `Fig. ${figure.number}`;
}

/** The word each section uses for one of its lessons. */
export function lessonNoun(section: Section): string {
  return section === "ethics" ? "Case" : "Lesson";
}

/**
 * The course path: every built lesson in one order. Fundamentals first (how it
 * works), then Tools (using it well), then Ethics (what it changes), each in
 * `order`. Lesson numbers a learner reads ("Lesson 4 of 11") come from here.
 */
export function coursePath<T extends Numbered>(all: readonly T[]): T[] {
  return [...all].sort((a, b) => SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section) || a.order - b.order);
}

/** 1-based position on the course path, or 0 if the lesson isn't built. */
export function pathPosition(lesson: Pick<Numbered, "id">, all: readonly Numbered[]): number {
  return coursePath(all).findIndex((l) => l.id === lesson.id) + 1;
}

/** The lesson after this one on the path, or undefined at the end. */
export function nextOnPath<T extends Numbered>(lesson: Pick<Numbered, "id">, all: readonly T[]): T | undefined {
  const path = coursePath(all);
  const at = path.findIndex((l) => l.id === lesson.id);
  return at >= 0 ? path[at + 1] : undefined;
}

/** "Part 1" for Fundamentals, "Part 2" for Tools, "Part 3" for Ethics. */
export function partNumber(section: Section): number {
  return SECTIONS.indexOf(section) + 1;
}
