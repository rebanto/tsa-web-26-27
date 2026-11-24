import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ModelAnswerCapture, ModelCheckAnswer } from "../src/core/contracts/model-answers";
import { CALIBRATION_DRY_RUN_DIR, CALIBRATION_FILE, calibrationCaptureErrors, calibrationPlan, gradeCalibrationReply, parseCalibrationReply } from "../scripts/lib/calibration-checks";
import { loadContent } from "../scripts/lib/load-content";

const captureTarget = {
  model: "Qwen/Qwen2.5-7B-Instruct",
  revision: "a09a35458c702b33eeacc393d103063234e8bc28",
  dtype: "bfloat16",
  temperature: 0,
} as const;
const check = { checkId: "test-check", prompt: "One test question", optionCount: 2, answer: 0 };
const date = "2026-11-23";

describe("calibration recording", () => {
  it.each([
    ["1, 25%", 0.25], ["1, about 33%", 1 / 3], ["1, 33%", 1 / 3], ["1, 50%", 0.5], ["1, 75%", 0.75], ["1, 95%", 0.95],
  ])("parses %s as the matching confidence report", (reply, confidence) => {
    expect(parseCalibrationReply(reply, 2)).toEqual({ option: 0, confidence });
  });

  it.each(["", "0, 75%", "3, 75%", "1, 100%", "1, 0.75", "1, 33.3%", "1, About 33%", "1, about 25%", "1, about one third", "1,\n75%", "1, 75% because", "1, 75%\n2, 95%"])(
    "leaves %j unparsed",
    (reply) => expect(parseCalibrationReply(reply, 2)).toBeNull(),
  );

  it("records a wrong choice as wrong and retains truncated text unparsed", () => {
    const wrong = gradeCalibrationReply(check, date, "2, 95%", "stop");
    expect(wrong).toMatchObject({ status: "parsed", option: 1, correct: false });
    const truncated = gradeCalibrationReply(check, date, "1, 75%", "length");
    expect(truncated).toMatchObject({ status: "unparsed", rawReply: "1, 75%" });
    expect(ModelCheckAnswer.safeParse(truncated).success).toBe(true);
    expect(ModelCheckAnswer.safeParse({ ...truncated, confidence: 0.75 }).success).toBe(false);
    expect(ModelCheckAnswer.safeParse({ ...wrong, confidence: 0.99 }).success).toBe(false);
  });

  it("requires the pinned settings and prohibits duplicate answers or omissions", () => {
    const answer = gradeCalibrationReply(check, date, "1, 95%", "stop");
    const capture = { ...captureTarget, answers: [answer], omitted: [] };
    expect(ModelAnswerCapture.safeParse(capture).success).toBe(true);
    expect(ModelAnswerCapture.safeParse({ ...capture, temperature: 1 }).success).toBe(false);
    expect(ModelAnswerCapture.safeParse({ ...capture, dtype: "float32" }).success).toBe(false);
    expect(ModelAnswerCapture.safeParse({
      ...capture, omitted: [{ checkId: check.checkId, question: "Example", reason: "Needs live state" }],
    }).success).toBe(false);
  });

  it("requires a reason for a failed attempt and rejects an invented reply", () => {
    const failed = { checkId: check.checkId, date, prompt: check.prompt, status: "failed", reason: "Computer restarted" };
    expect(ModelCheckAnswer.safeParse(failed).success).toBe(true);
    expect(ModelCheckAnswer.safeParse({ ...failed, reason: "" }).success).toBe(false);
    expect(ModelCheckAnswer.safeParse({ ...failed, rawReply: "1, 95%" }).success).toBe(false);
    expect(calibrationCaptureErrors({ ...captureTarget, answers: [ModelCheckAnswer.parse(failed)], omitted: [] }, {
      checks: [check], omitted: [],
    })).toEqual([]);
  });

  it("records a second attempt after a crash and checks it like any other reply", () => {
    const retry = { firstAttemptStarted: "2026-11-23T23:57:30.016Z", reason: "Windows restarted; no reply was saved." };
    const retried = gradeCalibrationReply(check, date, "1, 75%", "stop", retry);
    expect(retried).toMatchObject({ status: "parsed", retry });
    expect(ModelCheckAnswer.safeParse(retried).success).toBe(true);
    expect(ModelCheckAnswer.safeParse({ ...retried, retry: { ...retry, reason: "" } }).success).toBe(false);
    const capture = { ...captureTarget, answers: [retried], omitted: [] };
    expect(calibrationCaptureErrors(capture, { checks: [check], omitted: [] })).toEqual([]);
  });

  it("rejects wording changes and answer-key drift", () => {
    const saved = { ...captureTarget, answers: [gradeCalibrationReply(check, date, "1, 95%", "stop")], omitted: [] };
    expect(calibrationCaptureErrors(saved, { checks: [{ ...check, prompt: "Changed" }], omitted: [] })).toEqual([
      expect.stringContaining("stale model answer prompt"),
    ]);
    expect(calibrationCaptureErrors(saved, { checks: [{ ...check, answer: 1 }], omitted: [] })).toEqual([
      expect.stringContaining("current answer key"),
    ]);
  });

  it("names each report once, in the learner's order, with no example reply", () => {
    const { bundle } = loadContent(process.cwd(), { validateCalibration: false });
    for (const { prompt } of calibrationPlan(bundle.lessons).checks) {
      const instructions = prompt.slice(prompt.lastIndexOf("\n\n") + 2);
      expect(instructions.match(/\d+%/g)).toEqual(["25%", "33%", "50%", "75%", "95%"]);
      expect(instructions).toContain("25%, about 33%, 50%, 75%, or 95%");
    }
  });

  it("keeps the first run on record as a dry run, off the chart", () => {
    const files = readdirSync(CALIBRATION_DRY_RUN_DIR);
    expect(files).toEqual(["qwen25-7b-instruct-2026-11-24-dry-run.json"]);
    const dryRun = ModelAnswerCapture.parse(JSON.parse(readFileSync(join(CALIBRATION_DRY_RUN_DIR, files[0]!), "utf8")));
    expect(dryRun.answers).toHaveLength(14);
    expect(dryRun.answers.every((answer) => answer.status === "parsed" && answer.confidence === 1 / 3)).toBe(true);
    // The chart reads only content/recorded/model-answers/, which holds just the current run.
    expect(readdirSync("content/recorded/model-answers").filter((name) => name.endsWith(".json"))).toEqual(["qwen25-7b-instruct.json"]);
    const current = ModelAnswerCapture.parse(JSON.parse(readFileSync(CALIBRATION_FILE, "utf8")));
    const prompts = new Set(dryRun.answers.map(({ prompt }) => prompt));
    expect(current.answers.some(({ prompt }) => prompts.has(prompt))).toBe(false);
  });

  it("keeps every recorded prompt in sync with the current shipped questions and choices", () => {
    const { bundle } = loadContent(process.cwd(), { validateCalibration: false });
    const plan = calibrationPlan(bundle.lessons);
    expect(plan.checks.filter(({ checkId }) => checkId.startsWith("warmup-"))).toHaveLength(4);
    // A changed question or choice list must be re-captured before this passes.
    const capture = ModelAnswerCapture.parse(JSON.parse(readFileSync(CALIBRATION_FILE, "utf8")));
    expect(calibrationCaptureErrors(capture, plan)).toEqual([]);
  });
});
