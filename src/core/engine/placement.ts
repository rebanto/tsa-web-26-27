/**
 * Which quick-check item to ask next (the last step of the intake, /start/).
 * Pure and deterministic: the same items, answers and estimates always give
 * the same item. No randomness, so a replay or a test can predict it.
 *
 * Rules:
 * - Five items. Never two for the same mechanism unless nothing else is left.
 * - Start with difficulty 1 on the mechanisms that matter most early.
 * - After a right answer the next item is one step harder (up to 3).
 *   After a wrong answer it goes back to difficulty 1.
 * - Among the closest-difficulty items, earlier priority mechanisms go first,
 *   then the mechanism whose estimate is closest to 0.5 (where an answer
 *   tells the engine the most).
 */
import type { PlacementItem } from "../contracts/placement";
import type { MechanismId } from "../contracts/vocab";

export const PLACEMENT_LENGTH = 5;

/** Mechanisms asked about first, in order. */
export const PLACEMENT_PRIORITY: MechanismId[] = [
  "rules-vs-learned", "learning-from-data", "tokens", "next-token-probability", "training-labels",
];

export interface PlacementAnswer {
  itemId: string;
  correct: boolean;
}

export function nextPlacementItem(
  items: readonly PlacementItem[],
  answers: readonly PlacementAnswer[],
  estimate: (mechanism: MechanismId) => number,
  length: number = PLACEMENT_LENGTH,
): PlacementItem | null {
  if (answers.length >= length) return null;
  const byId = new Map(items.map((item) => [item.id, item]));
  const asked = new Set(answers.map((a) => a.itemId));
  const usedMechanisms = new Set(answers.flatMap((a) => byId.get(a.itemId)?.mechanism ?? []));
  const unasked = items.filter((item) => !asked.has(item.id));
  const fresh = unasked.filter((item) => !usedMechanisms.has(item.mechanism));
  const pool = fresh.length > 0 ? fresh : unasked;
  if (pool.length === 0) return null;

  const last = answers.at(-1);
  const lastItem = last ? byId.get(last.itemId) : undefined;
  const target = last?.correct && lastItem ? Math.min(3, lastItem.difficulty + 1) : 1;
  const rank = (m: MechanismId) => {
    const i = PLACEMENT_PRIORITY.indexOf(m);
    return i < 0 ? PLACEMENT_PRIORITY.length : i;
  };
  return [...pool].sort((a, b) =>
    Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target)
    || rank(a.mechanism) - rank(b.mechanism)
    || Math.abs(estimate(a.mechanism) - 0.5) - Math.abs(estimate(b.mechanism) - 0.5)
    || a.id.localeCompare(b.id))[0] ?? null;
}
