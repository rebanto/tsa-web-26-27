/**
 * "How to play" for every game. Plain words, 3 to 5 numbered steps of 15 words or fewer:
 * who does what, how scoring works, how it ends and how long it takes. The numbers come
 * from the game's own constants (passed in by the component), so the text can't drift
 * from the code. tests/game-rules.test.ts checks the shape of every set.
 */

export interface GameRules {
  /** Short name used in the sheet title: "How to play Judge vs. Judge". */
  game: string;
  steps: readonly string[];
  /** One quiet line under the steps. */
  note?: string;
}

export const MAX_STEP_WORDS = 15;

export function duelRules(mode: "duo" | "solo", { rounds, tolerance }: { rounds: number; tolerance: number }): GameRules {
  const game = "Judge vs. Judge";
  const scoring = `Earn 1 point per right answer. Slider guesses within ${tolerance} percentage points count.`;
  if (mode === "solo") {
    return {
      game,
      steps: [
        "Answer questions about actual AI replies or short pieces of writing.",
        "On \"How sure?\" rounds, guess the probability the model gave the highlighted text.",
        scoring,
        `After ${rounds} rounds, see how often random guesses would match or beat your score.`,
      ],
      note: "Your best score stays on this device.",
    };
  }
  return {
    game,
    steps: [
      "Share one device. The first judge answers in secret, then passes it over.",
      "The second judge taps \"Show me\" and answers. Then both answers appear.",
      "On \"How sure?\" rounds, guess the probability the model gave the highlighted text.",
      scoring,
      `After ${rounds} rounds, the judge with more points wins. Equal scores are a draw.`,
    ],
    note: "Judge A starts. Take turns going first. Set the slider on \"How sure?\" rounds and lock in your answer.",
  };
}

export function moralMachineRules(cards: number): GameRules {
  return {
    game: "Moral Machine",
    steps: [
      `For each of ${cards} made-up situations, choose a rule before the AI runs.`,
      "Pick the rule you'd use. There is no right answer.",
      "Use Previous card to change an earlier choice. Nothing is scored or saved.",
      `After card ${cards}, compare your choices with the results of a 2018 study.`,
    ],
  };
}

export function teachBobRules({ taught, tests }: { taught: number; tests: number }): GameRules {
  return {
    game: "Teach Bob",
    steps: [
      `Mark each of ${taught} made-up reviews Positive or Negative.`,
      `Bob uses your labels to classify ${tests} new reviews.`,
      `Your score is how many of the ${tests} test reviews Bob gets right.`,
      "Label reviews that challenge Bob's shortcut or write your own. Then test again.",
    ],
    note: "Use both labels before testing. Select Start over to reset Bob's training.",
  };
}

export function teachOffRules({ picks, pool, quiz }: { picks: number; pool: number; quiz: number }): GameRules {
  return {
    game: "Teach-off",
    steps: [
      `Pick ${picks} of ${pool} labeled reviews per player, including a Positive and a Negative review.`,
      "Share one device. Pass it over after the first player locks in their picks.",
      `Each model takes the same ${quiz}-review test and scores 1 point per right answer.`,
      "The higher score wins. Equal scores are a draw.",
    ],
    note: "In solo mode, you see only your model's score.",
  };
}

export function humanOrAiRules(size: number, minVotes: number): GameRules {
  return {
    game: "Human or AI?",
    steps: [
      `Read up to ${size} texts. Did a person or an AI write each one?`,
      "Tap Human or AI to see who wrote it.",
      "Each right guess scores 1 point. We also track your streak and time.",
      "After the last text, see your score and any available crowd results.",
    ],
    note: `Online crowd results need ${minVotes} responses per text. The timer keeps running while you read the rules.`,
  };
}

export function puzzleRules(): GameRules {
  return {
    game: "Puzzles",
    steps: [
      "Pick the puzzle under Up next or choose any from the list.",
      "Read the question and evidence, then follow the puzzle instructions.",
      "Press Check answer to see the answer and why. Replays aren't rated.",
      "On first attempts, right answers can raise your rating. Wrong answers can lower it.",
      "A hint halves the gain before rounding. Time never changes your rating.",
    ],
  };
}

export function promptGolfRules(rounds: number): GameRules {
  return {
    game: "Prompt golf",
    steps: [
      "Each round sets a goal for the reply, like showing the steps.",
      "A stroke is one character of the prompt, spaces included. Fewer is better.",
      "Pick the saved prompt that meets the goal in the fewest strokes.",
      "Check whether your pick met the goal, then open any saved reply to compare.",
      `Play ${rounds} rounds. In each, the shortest prompt that meets the goal wins.`,
    ],
    note: "We recorded each reply once. The game uses those saved replies.",
  };
}

export { warmupRules } from "./warmup-rules";
