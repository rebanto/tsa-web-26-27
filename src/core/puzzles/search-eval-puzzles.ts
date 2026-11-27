// cspell:ignore rosset perlich sklearn mlcc fikes nilsson
/**
 * Practice puzzles for lessons F32–F38 (search, planning and evaluation).
 * Kept beside the main catalog, which spreads them in. Inputs are made up;
 * answers that come from a figure are computed from that figure's code, and
 * tests/f32-f38-lessons.test.ts checks them.
 */
import { findPlan, type Fact } from "../../figures/f33-planning";
import { RESULTS } from "../../figures/f36-overfitting";
import { report } from "../../figures/f38-robustness";
import type { Puzzle } from "./schema";

const F32 = "/fundamentals/f32-heuristics/";
const F33 = "/fundamentals/f33-planning/";
const F34 = "/fundamentals/f34-game-trees/";
const F35 = "/fundamentals/f35-validation/";
const F36 = "/fundamentals/f36-overfitting/";
const F37 = "/fundamentals/f37-data-leakage/";
const F38 = "/fundamentals/f38-robustness/";

const options = (texts: readonly string[]) => texts.map((text, i) => ({ id: `option-${i + 1}`, text }));
const choose = (...texts: string[]): Puzzle["interaction"] => ({ kind: "choose", layout: "list", options: options(texts) });
const pick = (index: number) => [`option-${index + 1}`];

/** A reversed tower: A at the bottom, then B, then C. The goal puts C at the bottom. */
export const REVERSE_START = new Set<Fact>(["A on table", "B on A", "C on B", "C is clear"]);
export const REVERSE_GOAL: Fact[] = ["A on B", "B on C"];
const REVERSE_MOVES = ["Move A from the table to B", "Move C from B to the table", "Move B from A to C", "Move B from A to the table"];
const reversePlan = findPlan(REVERSE_START, REVERSE_GOAL)!.plan.map((action) => `option-${REVERSE_MOVES.indexOf(action.name) + 1}`);

const fmt = (n: number) => n.toFixed(3);
const [, degree1, , degree3] = RESULTS;
const degree9 = RESULTS[9]!;
const calm = report("calm");

export const SEARCH_EVAL_PUZZLES: Puzzle[] = [
  {
    id: "weight-flips-the-order", type: "trace-steps", title: "Trust changes the order", rating: 1320, par: 75,
    prompt: "Only P and Q are waiting. Which goes next at weight 1, and which at weight 2?",
    context: "Made-up search. Score = moves taken + weight × estimated moves left. The lower score goes next.\nP: 4 moves taken, estimate 3.\nQ: 1 move taken, estimate 5.",
    interaction: choose("Weight 1: P. Weight 2: P.", "Weight 1: Q. Weight 2: P.", "Weight 1: P. Weight 2: Q.", "Weight 1: Q. Weight 2: Q."),
    solution: pick(1),
    explanation: "At weight 1, P scores 4 + 3 = 7 and Q scores 1 + 5 = 6, so Q goes first. At weight 2, P scores 4 + 6 = 10 and Q scores 1 + 10 = 11, so P goes first.",
    takeaway: "A bigger weight favors squares that look close to the goal over squares that were cheap to reach.",
    hint: "Multiply each estimate by the weight before adding the moves taken.",
    lesson: F32, sources: ["hart-nilsson-raphael-1968"],
  },
  {
    id: "flip-the-tower", type: "trace-steps", title: "Flip the tower", rating: 1280, par: 80,
    prompt: "Put the planner’s three moves in order.",
    context: "Made-up blocks. Start: A on the table, B on A, C on B. Goal: A on B and B on C. Only a block with nothing on top can move.",
    interaction: { kind: "order", count: 3, options: options(REVERSE_MOVES) },
    solution: reversePlan,
    explanation: "Only C is clear at the start, so it goes to the table first. Then B is clear and can go onto C. Last, A is clear and goes onto B.",
    takeaway: "Check each action’s needs against the facts that are true right now.",
    hint: "Which block is clear at the start?",
    lesson: F33, sources: ["fikes-nilsson-1971"],
  },
  {
    id: "two-branch-minimax", type: "trace-steps", title: "Two branches", rating: 1250, par: 60,
    prompt: "X is to move. Which move does minimax pick, and what is the position worth?",
    context: "Made-up game tree. Scores are from X’s side.\nMove A: then O picks between endings scored +1 and −1.\nMove B: then O picks between endings scored 0 and +1.",
    interaction: choose("A, worth +1", "A, worth −1", "B, worth 0", "B, worth +1"),
    solution: pick(2),
    explanation: "O picks the lowest score for X. After A that is −1, and after B it is 0. X picks the higher of those, so X plays B and the position is worth 0.",
    takeaway: "Work from the endings up: the opponent’s turns take the lowest score, yours the highest.",
    hint: "First find what O would choose after each of X’s moves.",
    lesson: F34, sources: ["berkeley-cs188-minimax"],
  },
  {
    id: "best-of-forty", type: "data-audit", title: "Best of forty", rating: 1180, par: 50,
    prompt: "A made-up team tried 40 models and reports the best one’s validation score of 81%. What should you ask for before trusting it on new examples?",
    interaction: choose("Its score on a test set that wasn’t used to pick it", "The validation scores of the other 39 models", "The same validation score, run again"),
    solution: pick(0),
    explanation: "Picking the best of 40 on one validation set rewards lucky fits. A test set that played no part in the choice gives a fair score.",
    takeaway: "Ask whether the reported score came from examples that played no part in any choice.",
    hint: "Which examples did the winner never get picked with?",
    lesson: F35, sources: ["google-mlcc-datasets"],
  },
  {
    id: "pick-a-degree", type: "data-audit", title: "Pick a degree", rating: 1220, par: 60,
    prompt: "Which curve should you use on new points?",
    context: `Errors from the lesson’s curve fit (lower is better):\nDegree 1: training ${fmt(degree1!.train)}, validation ${fmt(degree1!.validation)}\nDegree 3: training ${fmt(degree3!.train)}, validation ${fmt(degree3!.validation)}\nDegree 9: training ${fmt(degree9.train)}, validation ${fmt(degree9.validation)}`,
    interaction: choose("Degree 1", "Degree 3", "Degree 9"),
    solution: pick(1),
    explanation: "Degree 3 has the lowest validation error. Degree 9 has almost zero training error because it passes through every training point, noise included, and it does worst on the validation points.",
    takeaway: "Choose by error on examples the model didn’t fit, not by training error.",
    hint: "Which column tells you about new points?",
    lesson: F36, sources: ["google-mlcc-overfitting", "google-mlcc-datasets"],
  },
  {
    id: "surgery-at-admission", type: "data-audit", title: "Known at admission?", rating: 1100, par: 45,
    prompt: "A made-up model predicts, when a patient is admitted, whether they will need surgery. Which input leaks?",
    interaction: choose("Age", "Blood pressure at admission", "Operating room booked", "Number of earlier visits"),
    solution: pick(2),
    explanation: "An operating room is booked only after doctors decide on surgery, so it isn’t known at admission. It nearly gives away the answer during testing and is missing when the model is used.",
    takeaway: "Check that every input exists at the moment the prediction is made.",
    hint: "Which of these would be filled in later?",
    lesson: F37, sources: ["kaufman-rosset-perlich-2011", "sklearn-pitfalls"],
  },
  {
    id: "calm-rewrite-mistakes", type: "data-audit", title: "Where did the mistakes go?", rating: 1260, par: 60,
    prompt: "After the calm rewrite, which mistakes did the filter make?",
    context: `Lesson 2’s filter on the ${calm.total} held-back headlines after every “!” is removed and ALL-CAPS words get normal capitals: ${calm.right} of ${calm.total} right.`,
    interaction: choose("It let every clickbait headline through", "It flagged every normal headline", "It made both kinds of mistake equally"),
    solution: pick(0),
    explanation: `The filter looks only at ALL-CAPS words and “!” marks. With both gone, nothing looks like clickbait to it: ${calm.misses} misses and ${calm.falseAlarms} false alarms.`,
    takeaway: "When inputs change style, check which mistakes move, not just the score.",
    hint: "What does the filter measure, and what did the rewrite remove?",
    lesson: F38, sources: ["google-mlcc-monitoring"],
  },
];
