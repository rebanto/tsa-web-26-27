import { describe, expect, it } from "vitest";
import { GAME_SHAPE, SURE_TOLERANCE } from "../src/core/arena/duel";
import { CARDS } from "../src/core/arena/moral";
import { DUEL_PICKS, DUEL_POOL, DUEL_QUIZ, QUIZ_DECK, TEACH_DECK } from "../src/core/bench/teach-decks";
import { chapters } from "../src/core/quest";
import { ROUND_SIZE } from "../src/core/play/round";
import { MIN_VOTES } from "../src/core/play/crowd";
import { WARMUP_CARDS } from "../src/components/home/warmup-cards";
import { duelRules, humanOrAiRules, MAX_STEP_WORDS, moralMachineRules, promptGolfRules, puzzleRules, questRules, teachBobRules, teachOffRules, warmupRules } from "../src/core/game-rules";

const all = {
  duo: duelRules("duo", { rounds: GAME_SHAPE.length, tolerance: SURE_TOLERANCE }),
  solo: duelRules("solo", { rounds: GAME_SHAPE.length, tolerance: SURE_TOLERANCE }),
  moral: moralMachineRules(CARDS.length),
  teach: teachBobRules({ taught: TEACH_DECK.length, tests: QUIZ_DECK.length }),
  teachOff: teachOffRules({ picks: DUEL_PICKS, pool: DUEL_POOL.length, quiz: DUEL_QUIZ.length }),
  human: humanOrAiRules(ROUND_SIZE, MIN_VOTES),
  puzzles: puzzleRules(),
  quest: questRules(chapters.length),
  golf: promptGolfRules(2),
  warmup: warmupRules(WARMUP_CARDS.length),
};

describe("game rules", () => {
  for (const [name, rules] of Object.entries(all)) {
    it(`${name}: 3 to 5 plain steps of ${MAX_STEP_WORDS} words or fewer`, () => {
      expect(rules.steps.length).toBeGreaterThanOrEqual(3);
      expect(rules.steps.length).toBeLessThanOrEqual(5);
      for (const step of rules.steps) expect(step.split(/\s+/).length, step).toBeLessThanOrEqual(MAX_STEP_WORDS);
    });
  }

  it("Judge vs. Judge tells the judges when to pass the phone", () => {
    expect(all.duo.steps[0]).toContain("answers in secret, then passes it over");
    expect(all.duo.note).toContain("Take turns going first");
    expect(all.duo.steps.join(" ")).toContain(String(GAME_SHAPE.length));
  });
});
