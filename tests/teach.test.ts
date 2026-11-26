import { describe, expect, it } from "vitest";
import {
  classify, clues, correctCount, features, odds, quiz, ready, SKIPPED_WORDS, strongestShortcut, train, words,
  type Example,
} from "../src/core/bench/teach";
import { DUEL_PICKS, DUEL_POOL, DUEL_QUIZ, FIX_DECK, QUIZ_DECK, SHORTCUT_WORDS, TEACH_DECK } from "../src/core/bench/teach-decks";

describe("Teach the Model: the Naive Bayes engine", () => {
  it("splits words, keeps apostrophes inside a word, and skips common words", () => {
    expect(words("Loved the pizza, I’ll be back.")).toEqual(["loved", "the", "pizza", "i'll", "be", "back"]);
    expect(features("The pizza was hot and the pizza was fresh.")).toEqual(["pizza", "hot", "fresh"]);
    expect(SKIPPED_WORDS).toHaveLength(28);
  });

  it("matches a hand computation on the documents of Jurafsky & Martin, Appendix B.3", () => {
    // B.3 uses every word. Our skip list drops "and", "of", "the" and "with", so we
    // compare on the textbook's test sentence after the same drops: "predictable no fun".
    const training: Example[] = [
      { id: "1", label: "neg", text: "just plain boring" },
      { id: "2", label: "neg", text: "entirely predictable lacks energy" },
      { id: "3", label: "neg", text: "no surprises very few laughs" },
      { id: "4", label: "pos", text: "very powerful" },
      { id: "5", label: "pos", text: "most fun film summer" },
    ];
    const model = train(training);
    expect(model.docs).toEqual({ pos: 2, neg: 3 });
    const verdict = classify(model, "predictable with no fun");
    expect(verdict.label).toBe("neg");
    // "with" was never seen, so it is skipped as an unknown word... and it's also a common word.
    expect(verdict.evidence.find((e) => e.word === "with")?.counted).toBe(false);
    // Hand-computed: V = 17 distinct words, neg total 12 (3 + 4 + 5), pos total 6 (2 + 4).
    const v = 17;
    const expected = Math.log(2 / 3)
      + (Math.log(1 / (6 + v)) - Math.log(2 / (12 + v)))
      + (Math.log(1 / (6 + v)) - Math.log(2 / (12 + v)))
      + (Math.log(2 / (6 + v)) - Math.log(1 / (12 + v)));
    expect(verdict.score).toBeCloseTo(expected, 12);
  });

  it("needs both labels before it can judge", () => {
    const model = train([{ label: "pos", text: "great" }]);
    expect(ready(model)).toBe(false);
    expect(() => classify(model, "great")).toThrow();
  });

  it("counts a repeated word once in a review it judges (binary Naive Bayes)", () => {
    const model = train(TEACH_DECK);
    const repeated = classify(model, "pizza pizza pizza");
    expect(repeated.score).toBeCloseTo(classify(model, "pizza").score, 12);
    expect(repeated.evidence.map((word) => word.counted)).toEqual([true, false, false]);
  });

  it("formats odds", () => {
    expect(odds(Math.log(5.3))).toBe("5.3×");
    expect(odds(-Math.log(12.4))).toBe("12×");
  });
});

describe("Teach the Model: the decks teach what the page says", () => {
  const honest = train(TEACH_DECK);

  it("an honest labeler's model scores 2 of 6, and its top clue is a food", () => {
    const results = quiz(honest, QUIZ_DECK);
    expect(correctCount(results)).toBe(2);
    expect(results.filter((r) => r.correct).map((r) => r.example.id)).toEqual(["q3", "q6"]);
    const top = clues(honest)[0]!;
    expect(top.word).toBe("pizza");
    expect(odds(top.weight)).toBe("5.3×");
    expect(strongestShortcut(honest, SHORTCUT_WORDS)?.word).toBe("pizza");
  });

  it("Home's four-label run misreads “Loved the salad.” on the word salad", () => {
    const model = train(TEACH_DECK.slice(0, 4));
    const probe = QUIZ_DECK.find((e) => e.id === "q5")!;
    expect(probe.text).toBe("Loved the salad.");
    const verdict = classify(model, probe.text);
    expect(verdict.label).toBe("neg");
    const deciding = verdict.evidence.filter((e) => e.counted).sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))[0]!;
    expect(deciding.word).toBe("salad");
    expect(verdict.evidence.filter((e) => e.reason === "unseen").map((e) => e.word)).toEqual(["loved"]);
  });

  it("adding the four counterexamples fixes every quiz review", () => {
    const fixed = train([...TEACH_DECK, ...FIX_DECK]);
    expect(correctCount(quiz(fixed, QUIZ_DECK))).toBe(6);
  });

  it("no quiz or duel test review is also a training review", () => {
    const taught = new Set([...TEACH_DECK, ...FIX_DECK, ...DUEL_POOL].map((e) => e.text));
    for (const e of [...QUIZ_DECK, ...DUEL_QUIZ]) expect(taught.has(e.text)).toBe(false);
  });

  it("ids are unique across every deck", () => {
    const ids = [...TEACH_DECK, ...QUIZ_DECK, ...FIX_DECK, ...DUEL_POOL, ...DUEL_QUIZ].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("Teach-off: picks matter", () => {
  function allPickSets(): Example[][] {
    const out: Example[][] = [];
    const walk = (start: number, pick: Example[]) => {
      if (pick.length === DUEL_PICKS) {
        if (pick.some((e) => e.label === "pos") && pick.some((e) => e.label === "neg")) out.push(pick);
        return;
      }
      for (let i = start; i < DUEL_POOL.length; i++) walk(i + 1, [...pick, DUEL_POOL[i]!]);
    };
    walk(0, []);
    return out;
  }

  it("scores over all 200 valid pick sets run from 3 to 8 of 8", () => {
    const sets = allPickSets();
    expect(sets).toHaveLength(200);
    const scores = sets.map((set) => correctCount(quiz(train(set), DUEL_QUIZ)));
    expect(Math.min(...scores)).toBe(3);
    expect(Math.max(...scores)).toBe(8);
  });

  it("the all-shortcut picks lose to picks that pair each food with both labels", () => {
    const byId = (ids: string[]) => ids.map((id) => DUEL_POOL.find((e) => e.id === id)!);
    const shortcut = correctCount(quiz(train(byId(["d1", "d2", "d5", "d6"])), DUEL_QUIZ));
    const balanced = correctCount(quiz(train(byId(["d1", "d2", "d3", "d4"])), DUEL_QUIZ));
    expect(shortcut).toBe(3);
    expect(balanced).toBe(8);
  });
});
