/**
 * What's on the Bench: the hands-on experiments and games that stand on their
 * own, outside a lesson. Home and /bench/ both read this list.
 */
export interface ShelfItem {
  href: string;
  title: string;
  /** One line: what you do. */
  does: string;
  /** Short facts: players, time, what runs. */
  meta: string[];
  /** The lessons whose idea it pushes further. */
  lessons: string[];
  /** New in this proposal; drawn with the accent rule. */
  fresh?: boolean;
}

export const SHELF: readonly ShelfItem[] = [
  {
    href: "/bench/teach/",
    title: "Teach the Model",
    does: "Label reviews, and a real model learns from your labels. Test it, find the shortcut it took, then fix it.",
    meta: ["1 player", "2 minutes", "Runs in your browser"],
    lessons: ["f2-train-and-break", "e5-bias-data"],
    fresh: true,
  },
  {
    href: "/bench/teach-off/",
    title: "Teach-off",
    does: "Two players each pick four reviews to teach their own model. Same hidden test. Higher score wins.",
    meta: ["2 players, one device", "1 minute"],
    lessons: ["f2-train-and-break", "e5-bias-data"],
    fresh: true,
  },
  {
    href: "/play/",
    title: "Human or AI?",
    does: "Ten texts. Guess whether a person or a model wrote each one, then see how other players did.",
    meta: ["1 player", "2 minutes", "Recorded outputs"],
    lessons: ["e1-false-accusations"],
  },
  {
    href: "/puzzles/",
    title: "Puzzles",
    does: "Fact-check a reply, catch a fake citation, fix a broken prompt. A new daily puzzle every day.",
    meta: ["Daily puzzle", "Rated"],
    lessons: [],
  },
];

/** Bench experiments that extend a lesson, for that lesson's ending. */
export function benchFor(lessonId: string): ShelfItem[] {
  return SHELF.filter((item) => item.fresh && item.lessons.includes(lessonId));
}
