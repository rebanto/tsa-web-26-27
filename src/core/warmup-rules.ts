/** The Home warm-up's How to play, apart from the other games so Home ships only this one. */
import type { GameRules } from "./game-rules";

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
