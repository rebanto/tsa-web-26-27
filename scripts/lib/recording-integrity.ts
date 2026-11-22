import { createHash } from "node:crypto";
import type { RecordedOutput } from "../../src/core/contracts/registry";

export function sha256(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

export function buildRecordingRequest(prompt: string, model: string, settings: {
  maxOutputTokens: number; topLogprobs: number; temperature?: number;
}) {
  return {
    model, input: prompt, max_output_tokens: settings.maxOutputTokens, store: false,
    ...(settings.temperature === undefined ? {} : { temperature: settings.temperature }),
    ...(settings.topLogprobs === 0 ? {} : { top_logprobs: settings.topLogprobs, include: ["message.output_text.logprobs"] }),
  };
}

/** Applied by CI as well as the writer; edits cannot quietly invalidate provenance. */
export function recordingIntegrityErrors(record: RecordedOutput): string[] {
  if (!record.provenance) return [`${record.id}: published recordings require capture provenance; keep synthetic fixtures outside content/recorded.`];
  const errors: string[] = [];
  if (sha256(record.output) !== record.provenance.outputSha256) {
    errors.push(`${record.id}: output hash does not match provenance. Use the documented edit command.`);
  }
  const request = buildRecordingRequest(record.prompt, record.provenance.requestedModel, record.provenance);
  if (sha256(JSON.stringify(request)) !== record.provenance.requestSha256) {
    errors.push(`${record.id}: prompt or generation settings do not match request provenance.`);
  }
  return errors;
}
