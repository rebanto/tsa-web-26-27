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
  if (mode === "solo") {
    return {
      game,
      steps: [
        "You play alone. Each round asks what a real recorded AI model did.",
        "Pick an answer. On “How sure?” rounds, slide to a percentage.",
        `Each right answer scores 1 point. Within ${tolerance} points counts on “How sure?”.`,
        `After ${rounds} rounds, about two minutes, we compare your score with pure luck.`,
      ],
      note: "Your best score stays on this device.",
    };
  }
  return {
    game,
    steps: [
      "Two judges share one phone. Each round asks what a real recorded AI model did.",
      "Judge A picks an answer in secret, then passes the phone to Judge B.",
      "Judge B picks without peeking. Then both answers are revealed against the recording.",
      `Each right answer scores 1 point. Within ${tolerance} points counts on “How sure?”.`,
      `After ${rounds} rounds, about two minutes, more points wins. Equal points is a draw.`,
    ],
    note: "Who answers first swaps every round. Judge A and Judge B are Player 1 and Player 2.",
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
    note: "It takes about three minutes.",
  };
}

export function teachBobRules({ taught, tests }: { taught: number; tests: number }): GameRules {
  return {
    game: "Teach Bob",
    steps: [
      `Teach: read ${taught} made-up reviews and mark each Positive or Negative.`,
      `Test: Bob guesses ${tests} new reviews using only what you taught him.`,
      `Your score is how many of the ${tests} test reviews Bob gets right.`,
      "Fix: if Bob took a shortcut, label counterexamples or write your own, then test again.",
    ],
    note: "You can test as many times as you like. About five minutes. Start over resets Bob.",
  };
}

export function teachOffRules({ picks, pool, quiz }: { picks: number; pool: number; quiz: number }): GameRules {
  return {
    game: "Teach-off",
    steps: [
      `Each player picks ${picks} of ${pool} labeled reviews to teach their own model.`,
      "Take turns on one device. Pass it on after the first player locks in.",
      `Both models take the same ${quiz}-review test. Each right answer scores 1 point.`,
      "The higher score wins. Equal scores are a draw. A round takes about three minutes.",
    ],
    note: "Solo mode plays one set of picks. Include one Positive and one Negative review.",
  };
}

export function humanOrAiRules(size: number): GameRules {
  return {
    game: "Human or AI?",
    steps: [
      `Read up to ${size} texts. Did a person or an AI write each one?`,
      "Tap Human or AI. You then see the real source straight away.",
      "Each right guess scores 1 point. We also track your streak and time.",
      "After the last text, see your score and how other players did.",
    ],
    note: "A round takes about three minutes. Crowd stats need online play; otherwise you play solo.",
  };
}

export function puzzleRules(): GameRules {
  return {
    game: "Puzzles",
    steps: [
      "Pick a puzzle: Up next, or any in the list. Each takes about a minute.",
      "Read the question and evidence. Then pick, order, spot or sort, as it asks.",
      "Press Check answer to see the answer and why. Replays aren't rated.",
      "Right answers raise your rating and wrong ones lower it. A hint halves the gain.",
      "The timer only shows par, a target time. It never changes your rating.",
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
      "The next chapter opens once its lesson is done.",
      "After the last chapter, read the trial report. You can replay with other choices.",
    ],
    note: "Four chapters, one lesson each. Your place is saved on this device.",
  };
}

export function promptGolfRules(rounds: number): GameRules {
  return {
    game: "Prompt golf",
    steps: [
      "Each round sets a goal for the reply, like showing the steps.",
      "A stroke is one character of the prompt, spaces included. Fewer is better.",
      "Pick the saved prompt that meets the goal in the fewest strokes.",
      "You then see its saved reply, and whether it hit the goal.",
      `Lowest strokes wins. A prompt that misses the goal doesn't count. ${rounds} rounds.`,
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
      "You see why. Your first answer to each card can earn XP.",
      `After card ${cards}, you see your score. It takes about a minute.`,
    ],
  };
}
