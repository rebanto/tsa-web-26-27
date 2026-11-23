/**
 * SAMPLE STUDENT progress: the made-up history behind "See a sample student's
 * progress" (Progress, Home). It is sample data, always shown under the
 * "Viewing a sample student" ribbon and never mixed with the learner's own
 * events (src/core/store.ts keeps the profiles apart).
 *
 * Every lesson and check id below is a real one from content/lessons/, so the
 * sample fills the same section bars, lesson list and calibration chart a
 * learner would: Rules (F1), Train & break (F2) and the Tool Guide (T1)
 * finished, one Tokens (F3) check and one Air Canada ruling started, plus the
 * Home warm-up. Answers are a plausible mix of right and wrong, with a couple
 * of confident misses so the calibration chart has something to say. If a
 * lesson or check id changes in content/, update it here.
 */
import type { ProgressEvent } from "../core/contracts/events";

const t0 = Date.UTC(2026, 10, 16, 15, 0, 0);
const minutes = (n: number) => t0 + n * 60_000;

export const sampleProgressEvents: ProgressEvent[] = [
  // Home warm-up: four cards, each with a confidence level.
  { type: "check.answered", at: minutes(0), lessonId: "home-warmup", checkId: "warmup-calculator", confidence: 0.95, correct: true },
  { type: "check.answered", at: minutes(1), lessonId: "home-warmup", checkId: "warmup-spam", confidence: 0.75, correct: true },
  { type: "check.answered", at: minutes(1), lessonId: "home-warmup", checkId: "warmup-thermostat", confidence: 0.75, correct: false },
  { type: "check.answered", at: minutes(2), lessonId: "home-warmup", checkId: "warmup-autocomplete", confidence: 0.95, correct: true },

  // F1 Rules, learned & 3 eras: finished.
  { type: "check.answered", at: minutes(14), lessonId: "f1-rules-learned-eras", checkId: "f1-check-era", correct: true },
  { type: "check.answered", at: minutes(16), lessonId: "f1-rules-learned-eras", checkId: "f1-check-sort", correct: false },
  { type: "lesson.completed", at: minutes(17), lessonId: "f1-rules-learned-eras", section: "fundamentals" },

  // F2 Train & break a classifier: finished.
  { type: "check.answered", at: minutes(31), lessonId: "f2-train-and-break", checkId: "f2-check-wrong-labels", confidence: 0.75, correct: true },
  { type: "check.answered", at: minutes(33), lessonId: "f2-train-and-break", checkId: "f2-check-overfit", correct: true },
  { type: "lesson.completed", at: minutes(34), lessonId: "f2-train-and-break", section: "fundamentals" },

  // T1 Tool Guide & Model Matchmaker: finished.
  { type: "check.answered", at: minutes(52), lessonId: "t1-tool-guide", checkId: "t1-check-biology", confidence: 0.95, correct: true },
  { type: "check.answered", at: minutes(54), lessonId: "t1-tool-guide", checkId: "t1-check-none", confidence: 0.95, correct: false },
  { type: "check.answered", at: minutes(55), lessonId: "t1-tool-guide", checkId: "t1-check-algebra", confidence: 0.5, correct: true },
  { type: "lesson.completed", at: minutes(56), lessonId: "t1-tool-guide", section: "tools" },

  // F3 Tokens, next word & hallucinations: started.
  { type: "check.answered", at: minutes(70), lessonId: "f3-tokens-next-word", checkId: "f3-check-token-word", correct: true },

  // E3 Air Canada: one of two rulings made.
  {
    type: "ethics.ruling",
    at: minutes(84),
    lessonId: "e3-air-canada",
    checkId: "e3-ruling-liability",
    lenses: ["disclosure", "verification"],
    initialCall: "Both share responsibility",
    finalCall: "Air Canada is responsible for what its official website bot states",
  },
];

/** A preview tied to the real course path, with Fundamentals work and an Ethics case. */
export const sampleStudentEvents: ProgressEvent[] = [
  { type: "check.answered", at: minutes(0), lessonId: "f1-rules-learned-eras", checkId: "f1-check-era", correct: true },
  { type: "check.answered", at: minutes(1), lessonId: "f1-rules-learned-eras", checkId: "f1-check-sort", correct: true },
  { type: "lesson.completed", at: minutes(1), lessonId: "f1-rules-learned-eras", section: "fundamentals" },
  { type: "check.answered", at: minutes(5), lessonId: "f2-train-and-break", checkId: "f2-check-wrong-labels", confidence: 0.75, correct: false },
  { type: "check.answered", at: minutes(6), lessonId: "f2-train-and-break", checkId: "f2-check-overfit", correct: true },
  { type: "lesson.completed", at: minutes(6), lessonId: "f2-train-and-break", section: "fundamentals" },
  { type: "check.answered", at: minutes(10), lessonId: "f3-tokens-next-word", checkId: "f3-check-token-tax", confidence: 0.95, correct: true },
  {
    type: "ethics.ruling",
    at: minutes(15),
    lessonId: "e3-air-canada",
    checkId: "e3-ruling-liability",
    lenses: ["benefits-costs", "verification"],
    initialCall: "Both, because the airline publishes the answer and the passenger can check it",
    finalCall: "The airline, because it publishes both answers",
  },
  {
    type: "ethics.ruling",
    at: minutes(17),
    lessonId: "e3-air-canada",
    checkId: "e3-ruling-disclosure",
    lenses: ["disclosure", "verification"],
    initialCall: "Send questions about money and policy to a staff member",
    finalCall: "Send questions about money and policy to a staff member",
  },
  { type: "lesson.completed", at: minutes(17), lessonId: "e3-air-canada", section: "ethics" },
];
