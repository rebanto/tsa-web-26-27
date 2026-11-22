import { createHash } from "node:crypto";
import type { RecordedOutput } from "../../src/core/contracts/registry";

export function sha256(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

/** Where a capture runs. `local` is free: an open-weights model on this computer. */
export type RecordingTarget = { provider: "openai" } | { provider: "local"; revision: string };

export function buildRecordingRequest(prompt: string, model: string, settings: {
  maxOutputTokens: number; topLogprobs: number; temperature?: number;
}, target: RecordingTarget = { provider: "openai" }) {
  if (target.provider === "local") {
    if (settings.temperature !== undefined && settings.temperature !== 0) {
      throw new Error("The local provider records greedy decoding only (temperature 0).");
    }
    return {
      provider: "local" as const, model, revision: target.revision,
      messages: [{ role: "user" as const, content: prompt }],
      max_new_tokens: settings.maxOutputTokens, top_logprobs: settings.topLogprobs, temperature: 0,
    };
  }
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
  const target: RecordingTarget = record.provenance.provider === "local"
    ? { provider: "local", revision: record.provenance.modelRevision ?? "" }
    : { provider: "openai" };
  let request: unknown;
  try {
    request = buildRecordingRequest(record.prompt, record.provenance.requestedModel, record.provenance, target);
  } catch (error) {
    return [...errors, `${record.id}: ${error instanceof Error ? error.message : "invalid capture settings."}`];
  }
  if (sha256(JSON.stringify(request)) !== record.provenance.requestSha256) {
    errors.push(`${record.id}: prompt or generation settings do not match request provenance.`);
  }
  return errors;
}
