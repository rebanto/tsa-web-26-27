/**
 * Made-up cafeteria reviews for Teach the Model and Teach-off.
 *
 * We wrote every review for this site. None is a real review or comes from a
 * dataset; the page labels them "Made-up example". We wrote them instead of
 * using a real review set so the topic words are under our control: in the
 * teaching deck, every pizza review happens to be positive and every salad
 * review negative. A careful labeler still teaches the model that pairing,
 * which is the point of the experiment (a shortcut in the data, not in the
 * labels). tests/teach.test.ts pins what an honest labeler's model gets right
 * and wrong, so edits here can't quietly change the lesson.
 */
import type { Example } from "./teach";

/** Topic words: they name a food, not an opinion. The reveal points at these. */
export const SHORTCUT_WORDS = ["pizza", "salad"] as const;

/** The eight reviews the visitor labels first. Labels are what an honest reader would give. */
export const TEACH_DECK: readonly Example[] = [
  { id: "t1", label: "pos", text: "The pizza was hot and fresh." },
  { id: "t2", label: "neg", text: "The salad was soggy and old." },
  { id: "t3", label: "pos", text: "Great pizza and friendly staff." },
  { id: "t4", label: "neg", text: "Rude staff and a sad salad." },
  { id: "t5", label: "pos", text: "Loved the pizza, I'll be back." },
  { id: "t6", label: "neg", text: "Salad tasted like nothing. Never again." },
  { id: "t7", label: "pos", text: "Best pizza all year." },
  { id: "t8", label: "neg", text: "Wilted salad and a long wait." },
];

/** New reviews the model is tested on. It never trains on these. */
export const QUIZ_DECK: readonly Example[] = [
  { id: "q1", label: "pos", text: "Fresh salad and friendly staff." },
  { id: "q2", label: "neg", text: "Cold pizza and a long wait." },
  { id: "q3", label: "pos", text: "Great food, I'll be back." },
  { id: "q4", label: "neg", text: "The pizza was soggy and sad." },
  { id: "q5", label: "pos", text: "Loved the salad." },
  { id: "q6", label: "neg", text: "Rude staff. Never again." },
];

/** Extra reviews the visitor can add to break the pizza/salad pattern. */
export const FIX_DECK: readonly Example[] = [
  { id: "f1", label: "pos", text: "The salad was great." },
  { id: "f2", label: "neg", text: "Pizza was old and cold." },
  { id: "f3", label: "pos", text: "Best salad, so fresh." },
  { id: "f4", label: "neg", text: "Burnt pizza, never again." },
];

/**
 * Teach-off: one pool, two players, four picks each. Labels are given; the
 * skill is choosing which examples to teach. Some cards repeat the pizza/salad
 * pattern; others teach opinion words on either food.
 */
export const DUEL_PICKS = 4;

export const DUEL_POOL: readonly Example[] = [
  { id: "d1", label: "pos", text: "Best pizza in town." },
  { id: "d2", label: "neg", text: "Sad salad again." },
  { id: "d3", label: "pos", text: "The salad was fresh and great." },
  { id: "d4", label: "neg", text: "The pizza was cold and soggy." },
  { id: "d5", label: "pos", text: "Loved the pizza." },
  { id: "d6", label: "neg", text: "Wilted salad." },
  { id: "d7", label: "pos", text: "Friendly staff, great food." },
  { id: "d8", label: "neg", text: "Rude staff and a long wait." },
  { id: "d9", label: "pos", text: "Pizza and salad, both fine." },
  { id: "d10", label: "neg", text: "Pizza, salad, the usual." },
];

/** The hidden test both players' models take. */
export const DUEL_QUIZ: readonly Example[] = [
  { id: "x1", label: "pos", text: "Great salad." },
  { id: "x2", label: "neg", text: "Cold pizza, rude staff." },
  { id: "x3", label: "pos", text: "Fresh pizza, friendly staff." },
  { id: "x4", label: "neg", text: "Soggy salad and a long wait." },
  { id: "x5", label: "pos", text: "Loved the salad, great food." },
  { id: "x6", label: "neg", text: "The pizza was sad and cold." },
  { id: "x7", label: "pos", text: "Best food in town." },
  { id: "x8", label: "neg", text: "Wilted, soggy pizza." },
];
