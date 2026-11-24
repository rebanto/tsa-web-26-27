import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";
import { ModelAnswerCapture, type ModelCheckAnswer } from "../../src/core/contracts/model-answers";
import { CALIBRATION_FILE, calibrationPlan, gradeCalibrationReply } from "./calibration-checks";
import { loadContent } from "./load-content";
import { localRecordingSession, parseLocalResponse, requestFor } from "./recording-pipeline";
import { sha256 } from "./recording-integrity";

const model = ModelAnswerCapture.shape.model.value;
const revision = ModelAnswerCapture.shape.revision.value;
const dtype = ModelAnswerCapture.shape.dtype.value;
const temperature = ModelAnswerCapture.shape.temperature.value;
const Receipt = z.object({
  state: z.enum(["pending", "complete", "failed"]),
  reason: z.string().min(1).optional(),
  startedAt: z.iso.datetime(),
});
const InterruptedReceipt = Receipt.extend({ retryReason: z.string().min(1) });

/** The one permitted second attempt: the first produced no output because the computer stopped. */
export interface RetryInterrupted {
  checkId: string;
  reason: string;
}

export async function captureCalibration(root: string, execute: boolean, retryInterrupted?: RetryInterrupted) {
  const { bundle, errors } = loadContent(root, { validateCalibration: false });
  if (errors.length) throw new Error(errors.join("\n"));
  const { checks, omitted } = calibrationPlan(bundle.lessons);
  const destination = join(root, CALIBRATION_FILE);
  const saved = existsSync(destination)
    ? ModelAnswerCapture.parse(JSON.parse(readFileSync(destination, "utf8")))
    : undefined;
  const previous = new Map(saved?.answers.map((answer) => [answer.checkId, answer]));
  const unchanged = (check: (typeof checks)[number]) => {
    const answer = previous.get(check.checkId);
    return answer?.prompt === check.prompt ? answer : undefined;
  };

  if (!execute) {
    console.log(JSON.stringify({
      mode: "dry-run", provider: "local", model, revision, dtype, temperature,
      checks: checks.map((check) => ({
        checkId: check.checkId, prompt: check.prompt, capture: !unchanged(check),
      })),
      omitted,
    }, null, 2));
    return;
  }

  if (retryInterrupted && !checks.some(({ checkId }) => checkId === retryInterrupted.checkId)) {
    throw new Error(`${retryInterrupted.checkId} is not in the calibration plan.`);
  }
  const archive = join(root, ".recordings/calibration");
  const answers: ModelCheckAnswer[] = [];
  let session: ReturnType<typeof localRecordingSession> | undefined;
  try {
    for (const check of checks) {
      const prior = unchanged(check);
      const retrying = retryInterrupted?.checkId === check.checkId;
      if (prior && !(retrying && prior.status === "failed")) {
        answers.push(prior.status === "failed"
          ? prior
          : gradeCalibrationReply(check, prior.date, prior.rawReply, prior.finishReason, prior.retry));
        continue;
      }
      const request = requestFor(
        { id: check.checkId, prompt: check.prompt, maxOutputTokens: 16, topLogprobs: 0, temperature },
        model, { provider: "local", revision, dtype },
      );
      if (!("provider" in request) || request.provider !== "local") throw new Error("Calibration requires the local provider.");
      const fingerprint = sha256(JSON.stringify(request));
      const stem = join(archive, `${check.checkId}-${fingerprint}`);
      const rawPath = stem + ".raw";
      const pendingRawPath = rawPath + ".pending";
      const receiptPath = stem + ".receipt";
      const interruptedPath = stem + ".interrupted.receipt";
      const interrupted = existsSync(interruptedPath)
        ? InterruptedReceipt.parse(JSON.parse(readFileSync(interruptedPath, "utf8")))
        : undefined;
      const retry = interrupted && { firstAttemptStarted: interrupted.startedAt, reason: interrupted.retryReason };
      let raw: unknown;
      if (existsSync(rawPath)) {
        raw = JSON.parse(readFileSync(rawPath, "utf8"));
      } else {
        if (existsSync(pendingRawPath)) {
          throw new Error(`${check.checkId}: a raw reply write was interrupted. Review the pending reply before resuming.`);
        }
        if (existsSync(receiptPath)) {
          const receipt = Receipt.safeParse(JSON.parse(readFileSync(receiptPath, "utf8")));
          if (!receipt.success || receipt.data.state === "complete") {
            throw new Error(`${check.checkId}: review the existing receipt before resuming.`);
          }
          if (retrying && !interrupted) {
            // The first attempt left no output. Keep its receipt and try once more.
            writeFileSync(interruptedPath, JSON.stringify({ ...JSON.parse(readFileSync(receiptPath, "utf8")), retryReason: retryInterrupted.reason }), { flag: "wx" });
            unlinkSync(receiptPath);
            return captureCalibration(root, execute, retryInterrupted);
          }
          if (receipt.data.state === "pending") {
            throw new Error(`${check.checkId}: an attempt left no output. If the computer crashed or restarted, rerun with --retry-interrupted ${check.checkId} --reason "...". Otherwise, review the receipt.`);
          }
          answers.push({
            checkId: check.checkId, prompt: check.prompt, date: receipt.data.startedAt.slice(0, 10),
            ...(retry && { retry }), status: "failed", reason: receipt.data.reason ?? "The local model returned no reply.",
          });
          console.log(`Kept the failed attempt for ${check.checkId}.`);
          continue;
        }
        if (retrying && !interrupted) throw new Error(`${check.checkId}: no interrupted attempt to retry.`);
        session ??= localRecordingSession(root);
        mkdirSync(archive, { recursive: true });
        const receipt = { request, startedAt: new Date().toISOString() };
        writeFileSync(receiptPath, JSON.stringify({ ...receipt, state: "pending" }), { flag: "wx" });
        try {
          raw = await session.capture(request);
        } catch (cause) {
          const reason = cause instanceof Error ? cause.message : "Local model did not return a reply.";
          writeFileSync(receiptPath, JSON.stringify({ ...receipt, state: "failed", reason }));
          throw new Error(`${check.checkId}: capture stopped. Review the failed receipt. ${reason}`, { cause });
        }
        writeFileSync(pendingRawPath, JSON.stringify(raw), { flag: "wx" });
        renameSync(pendingRawPath, rawPath);
        writeFileSync(receiptPath, JSON.stringify({ ...receipt, state: "complete" }));
      }
      const response = parseLocalResponse(request, raw);
      const date = new Date(response.created_at * 1000).toISOString().slice(0, 10);
      const answer = gradeCalibrationReply(check, date, response.output_text, response.finish_reason, retry);
      answers.push(answer);
      console.log(`Recorded ${check.checkId} on ${date} (${answer.status}).`);
    }
  } finally {
    session?.close();
  }

  const capture = ModelAnswerCapture.parse({ model, revision, dtype, temperature, answers, omitted });
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination + ".pending", JSON.stringify(capture, null, 2) + "\n", { flag: "wx" });
  renameSync(destination + ".pending", destination);
}
