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
  const scoring = `Score 1 per correct answer. On slider rounds, within ${tolerance} percentage points earns 1.`;
  if (mode === "solo") {
    return {
      game,
      steps: [
        "Play alone. Pick an answer about a real AI recording or piece of writing.",
        "On “How sure?” rounds, guess the chance the model gave the highlighted text.",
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
      "The second judge taps “Show me” and answers. The game reveals both answers.",
      "On “How sure?” rounds, guess the chance the model gave the highlighted text.",
      scoring,
      `After ${rounds} rounds, the judge with more points wins. Equal scores are a draw.`,
    ],
    note: "Judge A (Player 1) starts. Take turns going first. Use the slider on “How sure?” rounds, then lock in.",
  };
}

export function moralMachineRules(cards: number): GameRules {
  return {
    game: "Moral Machine",
    steps: [
      `You see ${cards} made-up trade-offs. Each needs a rule written before the AI runs.`,
      "Tap the choice you would build into the system. Neither choice is the right answer.",
      "Use Previous card to change an earlier choice. Nothing is scored or saved.",
      `After card ${cards}, see your leanings beside the findings of a published 2018 study.`,
    ],
  };
}

export function teachBobRules({ taught, tests }: { taught: number; tests: number }): GameRules {
  return {
    game: "Teach Bob",
    steps: [
      `Teach: read ${taught} made-up reviews and mark each Positive or Negative.`,
      `Test: Bob guesses ${tests} new reviews using only what you taught him.`,
      `Your score is how many of the ${tests} test reviews Bob gets right.`,
      "Fix: label examples that challenge Bob’s shortcut or write your own, then test again.",
    ],
    note: "Use both labels to unlock the test. Select Start over to reset Bob’s training.",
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
    note: "In solo mode, you see just your model’s score.",
  };
}

export function humanOrAiRules(size: number, minVotes: number): GameRules {
  return {
    game: "Human or AI?",
    steps: [
      `Read up to ${size} texts. Did a person or an AI write each one?`,
      "Tap Human or AI. You then see the real source straight away.",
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
      "Read the question and evidence. Then pick, order, spot or sort, as it asks.",
      "Press Check answer to see the answer and why. Replays aren't rated.",
      "On first attempts, right answers can raise your rating. Wrong answers can lower it.",
      "A hint halves the gain before rounding. Time never changes your rating.",
    ],
  };
}

export function questRules(chapters: number): GameRules {
  return {
    game: "Quest",
    steps: [
      `Read each of ${chapters} chapters of a story about a school library's AI sorter.`,
      "Choose how your team handles the decision. Nothing is graded.",
      "Open the chapter's lesson, answer its checks, then choose Return to Quest.",
      "Finish each chapter’s lesson to unlock the next chapter.",
      "After the last chapter, read the trial report. You can replay with other choices.",
    ],
    note: "Your place is saved on this device.",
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
    note: "All replies were recorded once. Nothing is generated while you play.",
  };
}

export function warmupRules(cards: number): GameRules {
  return {
    game: "Warm-up",
    steps: [
      `You see ${cards} examples, one at a time.`,
      "Decide: hand-written rules, or learned from examples. Then press Check answer.",
      "Read why. Your first answer to each card can earn XP.",
      `After card ${cards}, see how many you got right.`,
    ],
  };
}
