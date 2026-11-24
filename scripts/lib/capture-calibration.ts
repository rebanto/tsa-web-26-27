import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ModelAnswerCapture, type ModelCheckAnswer } from "../../src/core/contracts/model-answers";
import { CALIBRATION_FILE, calibrationPlan, gradeCalibrationReply } from "./calibration-checks";
import { loadContent } from "./load-content";
import { localRecordingSession, parseLocalResponse, requestFor } from "./recording-pipeline";
import { sha256 } from "./recording-integrity";

const model = ModelAnswerCapture.shape.model.value;
const revision = ModelAnswerCapture.shape.revision.value;
const dtype = ModelAnswerCapture.shape.dtype.value;
const temperature = ModelAnswerCapture.shape.temperature.value;

export async function captureCalibration(root: string, execute: boolean) {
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

  const archive = join(root, ".recordings/calibration");
  const answers: ModelCheckAnswer[] = [];
  let session: ReturnType<typeof localRecordingSession> | undefined;
  try {
    for (const check of checks) {
      const prior = unchanged(check);
      if (prior) {
        answers.push(gradeCalibrationReply(check, prior.date, prior.rawReply, prior.finishReason));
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
      let raw: unknown;
      if (existsSync(rawPath)) {
        raw = JSON.parse(readFileSync(rawPath, "utf8"));
      } else {
        session ??= localRecordingSession(root);
        mkdirSync(archive, { recursive: true });
        const receiptPath = stem + ".receipt";
        const receipt = { request, startedAt: new Date().toISOString() };
        writeFileSync(receiptPath, JSON.stringify({ ...receipt, state: "pending" }), { flag: "wx" });
        try {
          raw = await session.capture(request);
        } catch (cause) {
          const reason = cause instanceof Error ? cause.message : "Local model did not return a reply.";
          writeFileSync(receiptPath, JSON.stringify({ ...receipt, state: "failed", reason }));
          throw new Error(`${check.checkId}: capture stopped. Review the failed receipt. ${reason}`, { cause });
        }
        writeFileSync(rawPath + ".pending", JSON.stringify(raw), { flag: "wx" });
        renameSync(rawPath + ".pending", rawPath);
        writeFileSync(receiptPath, JSON.stringify({ ...receipt, state: "complete" }));
      }
      const response = parseLocalResponse(request, raw);
      const date = new Date(response.created_at * 1000).toISOString().slice(0, 10);
      const answer = gradeCalibrationReply(check, date, response.output_text, response.finish_reason);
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
