/**
 * The Arena's stand-alone experiments: the hands-on experiments and games that stand on their
 * own, outside a lesson. The Arena and lesson endings read this list.
 */
export interface ShelfItem {
  href: string;
  title: string;
  /** One line: what you do. */
  does: string;
  /** Short facts: players and what runs. */
  meta: string[];
  /** The lessons whose idea it pushes further. */
  lessons: string[];
  /** New in this proposal; drawn with the accent rule. */
  fresh?: boolean;
}

export const SHELF: readonly ShelfItem[] = [
  {
    href: "/arena/teach/",
    title: "Teach Bob",
    does: "Bob is a real model that starts knowing nothing. Teach Bob with labeled reviews, then find the shortcut Bob took.",
    meta: ["1 player"],
    lessons: ["f2-train-and-break", "e5-bias-data"],
    fresh: true,
  },
  {
    href: "/arena/teach-off/",
    title: "Teach-off",
    does: "Each player picks four reviews to teach a model. Same test. Higher score wins.",
    meta: ["Solo or 2 players"],
    lessons: ["f2-train-and-break", "e5-bias-data"],
    fresh: true,
  },
  {
    href: "/play/",
    title: "Human or AI?",
    does: "Guess whether a person or a model wrote each text. Then see the source.",
    meta: ["1 player", "Recorded outputs"],
    lessons: ["e1-false-accusations"],
  },
  {
    href: "/puzzles/",
    title: "Puzzles",
    does: "Fact-check a reply, catch a fake citation, or fix a broken prompt.",
    meta: ["Rated"],
    lessons: [],
  },
];

/** Bench experiments that extend a lesson, for that lesson's ending. */
export function benchFor(lessonId: string): ShelfItem[] {
  return SHELF.filter((item) => item.fresh && item.lessons.includes(lessonId));
}
