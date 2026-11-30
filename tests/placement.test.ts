import { describe, expect, it } from "vitest";
import type { PlacementItem } from "../src/core/contracts/placement";
import type { MechanismId } from "../src/core/contracts/vocab";
import { nextPlacementItem, PLACEMENT_LENGTH, type PlacementAnswer } from "../src/core/engine/placement";

const make = (mechanism: MechanismId, difficulty: 1 | 2 | 3): PlacementItem => ({
  id: `${mechanism}-${difficulty}`, mechanism, difficulty, prompt: "?", options: ["a", "b"], answer: 0, explanation: "e", sources: [],
});
const items = [
  make("rules-vs-learned", 1), make("rules-vs-learned", 2),
  make("learning-from-data", 1), make("learning-from-data", 2),
  make("tokens", 1), make("next-token-probability", 1), make("training-labels", 1),
  make("overfitting", 2), make("attention", 3),
];
const flat = () => 0.1;

function run(correct: boolean[]) {
  const answers: PlacementAnswer[] = [];
  for (const right of correct) {
    const item = nextPlacementItem(items, answers, flat);
    if (!item) break;
    answers.push({ itemId: item.id, correct: right });
  }
  return answers.map((a) => a.itemId);
}

describe("nextPlacementItem", () => {
  it("starts with the first priority mechanism at difficulty 1", () => {
    expect(nextPlacementItem(items, [], flat)?.id).toBe("rules-vs-learned-1");
  });

  it("goes down the priority list after wrong answers, one mechanism each", () => {
    expect(run([false, false, false, false, false])).toEqual([
      "rules-vs-learned-1", "learning-from-data-1", "tokens-1", "next-token-probability-1", "training-labels-1",
    ]);
  });

  it("asks something harder, from a different mechanism, after a right answer", () => {
    const ids = run([true, true, true, true, true]);
    expect(ids[0]).toBe("rules-vs-learned-1");
    expect(ids[1]).toBe("learning-from-data-2");
    expect(new Set(ids.map((id) => id.replace(/-\d$/, ""))).size).toBe(ids.length);
  });

  it("stops after five", () => {
    expect(run(Array(8).fill(false))).toHaveLength(PLACEMENT_LENGTH);
  });

  it("is deterministic and breaks ties by the estimate closest to 0.5", () => {
    expect(run([true, false, true])).toEqual(run([true, false, true]));
    const ids = [make("tokens", 1), make("overfitting", 1)];
    const near = (m: MechanismId) => (m === "overfitting" ? 0.5 : 0.1);
    // priority wins over estimate for the first slot
    expect(nextPlacementItem(ids, [], near)?.id).toBe("tokens-1");
    const other = [make("overfitting", 1), make("validation", 1)];
    expect(nextPlacementItem(other, [], (m) => (m === "validation" ? 0.45 : 0.1))?.id).toBe("validation-1");
  });

  it("repeats a mechanism only when nothing else is left", () => {
    const few = [make("tokens", 1), make("tokens", 2)];
    expect(nextPlacementItem(few, [{ itemId: "tokens-1", correct: true }], flat)?.id).toBe("tokens-2");
  });
});
