import { isDeepStrictEqual } from "node:util";
import { WARMUP_CARDS, WARMUP_CHOICES, WARMUP_QUESTION } from "../../src/components/home/warmup-cards";
import { getCheckType } from "../../src/core/contracts/checks";
import type { CalibrationRetry, ModelAnswerCapture, ModelCheckAnswer } from "../../src/core/contracts/model-answers";
import { CONFIDENCE_LEVELS, type Confidence } from "../../src/core/contracts/vocab";
import type { LessonEntry } from "../../src/core/validate";

export const CALIBRATION_FILE = "content/recorded/model-answers/qwen25-7b-instruct.json";
/** Earlier runs kept on record but off the chart. Validated against the contract, not the current plan. */
export const CALIBRATION_DRY_RUN_DIR = "content/recorded/dry-runs";

export interface TextCheck {
  checkId: string;
  prompt: string;
  optionCount: number;
  answer: number;
}

// Add only when the check actually needs live state that cannot be conveyed as text.
const liveStateOmissions: ReadonlyMap<string, string> = new Map();

// The five reports exactly as the prompt names them. "33%" also names the "about 33%"
// report (the dry run's replies used it). Any other wording stays unparsed.
const reports = new Map<string, Confidence>([
  ...CONFIDENCE_LEVELS.map((level) => [level === 1 / 3 ? "about 33%" : `${Math.round(level * 100)}%`, level] as const),
  ["33%", CONFIDENCE_LEVELS[1]],
]);

function textCheck(checkId: string, question: string, options: readonly string[], answer: number): TextCheck {
  return {
    checkId,
    optionCount: options.length,
    answer,
    prompt: [
      question,
      ...options.map((option, index) => `${index + 1}. ${option}`),
      "",
      "Pick one option and report how sure you are that it is correct.",
      // Each report is named once, in the order learners see them, with no example reply.
      "Choose one report: 25%, about 33%, 50%, 75%, or 95%.",
      "Reply with only the option number, a comma, and the report you chose.",
    ].join("\n"),
  };
}

export function calibrationPlan(lessons: readonly LessonEntry[]) {
  const checks = WARMUP_CARDS.map((card) => textCheck(
    card.id,
    `${WARMUP_QUESTION}\n${card.label}`,
    WARMUP_CHOICES.map(({ label }) => label),
    WARMUP_CHOICES.findIndex(({ value }) => value === card.answer),
  ));
  const omitted: ModelAnswerCapture["omitted"] = [];
  for (const { data: lesson } of lessons) {
    if (lesson.status !== "shipped") continue;
    for (const check of lesson.checks) {
      if (!check.confidence || getCheckType(check.type)?.grading !== "factual") continue;
      const reason = liveStateOmissions.get(check.id);
      if (reason) {
        omitted.push({ checkId: check.id, question: check.prompt, reason });
      } else if (check.type === "multiple-choice" || check.type === "probe-deck") {
        const { options, answer } = check.payload as { options: string[]; answer: number };
        checks.push(textCheck(check.id, check.prompt, options, answer));
      } else if (check.type === "spot-the-misconception") {
        const { segments, wrong } = check.payload as { segments: string[]; wrong: number };
        checks.push(textCheck(check.id, check.prompt, segments, wrong));
      } else {
        throw new Error(`${check.id}: review how to present this confidence check in text or document the inaccessible live state.`);
      }
    }
  }
  return { checks, omitted };
}

export function parseCalibrationReply(reply: string, optionCount: number) {
  const match = /^([1-9][0-9]*),[ \t]*(25%|(?:about )?33%|50%|75%|95%)$/.exec(reply.trim());
  if (!match) return null;
  const option = Number(match[1]) - 1;
  const confidence = reports.get(match[2]!);
  return option < optionCount && confidence !== undefined ? { option, confidence } : null;
}

export function gradeCalibrationReply(
  check: TextCheck, date: string, rawReply: string, finishReason: "stop" | "length", retry?: CalibrationRetry,
): ModelCheckAnswer {
  const fields = { checkId: check.checkId, date, prompt: check.prompt, ...(retry && { retry }), rawReply, finishReason };
  const parsed = finishReason === "stop" ? parseCalibrationReply(rawReply, check.optionCount) : null;
  return parsed
    ? { ...fields, status: "parsed", ...parsed, correct: parsed.option === check.answer }
    : { ...fields, status: "unparsed" };
}

export function calibrationCaptureErrors(capture: ModelAnswerCapture, { checks, omitted }: ReturnType<typeof calibrationPlan>) {
  const errors: string[] = [];
  const answers = new Map(capture.answers.map((item) => [item.checkId, item]));
  for (const check of checks) {
    const saved = answers.get(check.checkId);
    answers.delete(check.checkId);
    if (!saved || saved.prompt !== check.prompt) {
      errors.push(`${check.checkId}: missing or stale model answer prompt. Run the calibration capture.`);
    } else if (
      saved.status !== "failed"
      && !isDeepStrictEqual(saved, gradeCalibrationReply(check, saved.date, saved.rawReply, saved.finishReason, saved.retry))
    ) {
      errors.push(`${check.checkId}: saved model answer disagrees with the parser or current answer key.`);
    }
  }
  for (const id of answers.keys()) errors.push(`${id}: model answer is no longer eligible.`);
  if (!isDeepStrictEqual(capture.omitted, omitted)) errors.push("The model capture's omitted checks differ from the current plan.");
  return errors;
}
