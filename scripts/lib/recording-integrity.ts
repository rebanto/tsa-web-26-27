import { createHash } from "node:crypto";
import type { RecordedOutput } from "../../src/core/contracts/registry";

export function sha256(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

/** Number formats the local runner can load weights in. */
export const LOCAL_DTYPES = ["float32", "bfloat16"] as const;
export type LocalDtype = (typeof LOCAL_DTYPES)[number];

/**
 * Where a capture runs. `local` is free: an open-weights model on this computer.
 * `dtype` is part of the request only when a manifest names it. The first F1/F3
 * captures predate it and ran in float32, the runner's default.
 */
export type RecordingTarget = { provider: "openai" } | { provider: "local"; revision: string; dtype?: LocalDtype };

/**
 * `system` is an optional system message (T5 tests system prompts). Requests
 * without one are byte-for-byte what they were before the field existed, so
 * older captures keep their hashes.
 */
export function buildRecordingRequest(prompt: string, model: string, settings: {
  maxOutputTokens: number; topLogprobs: number; temperature?: number;
}, target: RecordingTarget = { provider: "openai" }, system?: string) {
  if (target.provider === "local") {
    if (settings.temperature !== undefined && settings.temperature !== 0) {
      throw new Error("The local provider records greedy decoding only (temperature 0).");
    }
    return {
      provider: "local" as const, model, revision: target.revision,
      ...(target.dtype === undefined ? {} : { dtype: target.dtype }),
      messages: [
        ...(system === undefined ? [] : [{ role: "system" as const, content: system }]),
        { role: "user" as const, content: prompt },
      ],
      max_new_tokens: settings.maxOutputTokens, top_logprobs: settings.topLogprobs, temperature: 0,
    };
  }
  return {
    model, input: prompt, max_output_tokens: settings.maxOutputTokens, store: false,
    ...(system === undefined ? {} : { instructions: system }),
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
    ? { provider: "local", revision: record.provenance.modelRevision ?? "", ...(record.provenance.modelDtype ? { dtype: record.provenance.modelDtype } : {}) }
    : { provider: "openai" };
  let request: unknown;
  try {
    request = buildRecordingRequest(record.prompt, record.provenance.requestedModel, record.provenance, target, record.system);
  } catch (error) {
    return [...errors, `${record.id}: ${error instanceof Error ? error.message : "invalid capture settings."}`];
  }
  if (sha256(JSON.stringify(request)) !== record.provenance.requestSha256) {
    errors.push(`${record.id}: prompt or generation settings do not match request provenance.`);
  }
  return errors;
}
