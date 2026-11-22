import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { RecordedOutput } from "../../src/core/contracts/registry";
import { Id } from "../../src/core/contracts/vocab";
import { buildRecordingRequest, recordingIntegrityErrors, sha256 } from "./recording-integrity";

export const RecordingJob = z.strictObject({
  id: Id,
  prompt: z.string().min(1).max(20_000),
  maxOutputTokens: z.number().int().min(16).max(4096),
  topLogprobs: z.number().int().min(0).max(20),
  temperature: z.number().min(0).max(2).optional(),
});
export type RecordingJob = z.infer<typeof RecordingJob>;
export const RecordingPlan = z.array(RecordingJob).min(1).max(20).superRefine((jobs, ctx) => {
  const seen = new Set<string>();
  jobs.forEach((job, index) => {
    if (seen.has(job.id)) ctx.addIssue({ code: "custom", path: [index, "id"], message: "Duplicate recording ID." });
    seen.add(job.id);
  });
});

export function requestFor(job: RecordingJob, model: string) {
  if (!model.trim()) throw new Error("Choose an explicit model ID before recording.");
  return buildRecordingRequest(job.prompt, model, job);
}
export type RecordingRequest = ReturnType<typeof requestFor>;
export type RecordingTransport = (request: RecordingRequest) => Promise<unknown>;

const ApiCandidate = z.object({
  token: z.string(), bytes: z.array(z.number().int().min(0).max(255)), logprob: z.number().max(0),
});
const ApiText = z.object({
  type: z.literal("output_text"), text: z.string(),
  logprobs: z.array(ApiCandidate.extend({ top_logprobs: z.array(ApiCandidate).min(1) })).optional(),
});
const ApiResponse = z.object({
  id: z.string().min(1), model: z.string().min(1), created_at: z.number().int().nonnegative(),
  status: z.literal("completed"), output: z.array(z.looseObject({ type: z.string() })),
});

export function convertResponse(job: RecordingJob, request: RecordingRequest, raw: unknown, recordedAt: Date): RecordedOutput {
  const response = ApiResponse.parse(raw);
  const parts: z.infer<typeof ApiText>[] = [];
  for (const item of response.output) {
    if (item.type !== "message") continue;
    const message = z.object({ role: z.literal("assistant"), content: z.array(z.looseObject({ type: z.string() })) }).parse(item);
    for (const content of message.content) {
      if (content.type === "refusal") throw new Error("The response was a refusal; no recording was published.");
      if (content.type === "output_text") parts.push(ApiText.parse(content));
    }
  }
  if (parts.length === 0) throw new Error("No assistant output text was returned.");
  if (job.topLogprobs > 0 && parts.some((part) => !part.logprobs?.length)) {
    throw new Error("Token probabilities were requested but not returned. No values were invented.");
  }
  const output = parts.map((part) => part.text).join("");
  if (!output.length) throw new Error("The response contained empty output text.");
  const positions = parts.flatMap((part) => part.logprobs ?? []);
  return RecordedOutput.parse({
    id: job.id, model: response.model,
    date: new Date(response.created_at * 1000).toISOString().slice(0, 10),
    prompt: job.prompt, output, edits: [],
    ...(positions.length === 0 ? {} : { logprobs: positions.map((position) => ({
      token: position.token, bytes: position.bytes, logprob: position.logprob,
      top: position.top_logprobs.map((candidate) => ({ ...candidate, p: Math.exp(candidate.logprob) })),
    })) }),
    provenance: {
      provider: "openai", endpoint: "responses", responseId: response.id,
      requestedModel: request.model, recordedAt: recordedAt.toISOString(),
      requestSha256: sha256(JSON.stringify(request)), rawResponseSha256: sha256(JSON.stringify(raw)),
      sourceOutputSha256: sha256(output), outputSha256: sha256(output),
      maxOutputTokens: job.maxOutputTokens, topLogprobs: job.topLogprobs,
      ...(job.temperature === undefined ? {} : { temperature: job.temperature }),
    },
  });
}

function pathsFor(root: string, id: string) {
  Id.parse(id);
  return {
    output: join(root, "content/recorded/outputs", `${id}.json`),
    receipt: join(root, ".recordings/receipts", `${id}.json`),
    raw: join(root, ".recordings/raw", `${id}.json`),
  };
}

/** Preflight the whole batch before any API call or write. */
export function assertFreshPlan(root: string, jobs: RecordingJob[]): void {
  RecordingPlan.parse(jobs);
  const folder = join(root, "content/recorded/outputs");
  const existingIds = new Set<string>();
  if (existsSync(folder)) {
    for (const name of readdirSync(folder).filter((name) => name.endsWith(".json"))) {
      const records = RecordedOutput.array().parse(JSON.parse(readFileSync(join(folder, name), "utf8")));
      for (const record of records) {
        const integrity = recordingIntegrityErrors(record);
        if (integrity.length) throw new Error(integrity.join("\n"));
        if (existingIds.has(record.id) || jobs.some((job) => job.id === record.id)) throw new Error(`${record.id}: recording ID already exists.`);
        existingIds.add(record.id);
      }
    }
  }
  for (const job of jobs) {
    const paths = pathsFor(root, job.id);
    if (Object.values(paths).some((path) => existsSync(path))) {
      throw new Error(`${job.id}: output or receipt already exists. Review it; automatic retries and overwrites are disabled.`);
    }
  }
}

/** A durable receipt is acquired before the API call, including uncertain failures. */
export async function captureOne(root: string, job: RecordingJob, model: string, transport: RecordingTransport, now = new Date()): Promise<RecordedOutput> {
  RecordingJob.parse(job);
  const request = requestFor(job, model);
  assertFreshPlan(root, [job]);
  const paths = pathsFor(root, job.id);
  for (const directory of [".recordings/receipts", ".recordings/raw", "content/recorded/outputs"]) mkdirSync(join(root, directory), { recursive: true });
  const receipt = { id: job.id, requestSha256: sha256(JSON.stringify(request)), requestedAt: now.toISOString() };
  writeFileSync(paths.receipt, JSON.stringify({ ...receipt, state: "pending" }, null, 2) + "\n", { flag: "wx" });
  try {
    const raw = await transport(request);
    // Keep even an incomplete/refused response locally for review, never as a site record.
    writeFileSync(paths.raw, JSON.stringify(raw), { flag: "wx" });
    const record = convertResponse(job, request, raw, now);
    writeFileSync(paths.output, JSON.stringify([record], null, 2) + "\n", { flag: "wx" });
    writeFileSync(paths.receipt, JSON.stringify({ ...receipt, state: "complete", responseId: record.provenance!.responseId }, null, 2) + "\n");
    return record;
  } catch {
    writeFileSync(paths.receipt, JSON.stringify({ ...receipt, state: "needs-review" }, null, 2) + "\n");
    throw new Error(`${job.id}: capture stopped. Review the local receipt and any raw response before using a new ID. No automatic retry was made.`);
  }
}

/** Actual execution is opt-in in the CLI. Tests inject a transport instead. */
export function openAiTransport(apiKey: string): RecordingTransport {
  if (!apiKey.trim()) throw new Error("OPENAI_API_KEY is not configured.");
  return async (request) => {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(request), signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) throw new Error(`OpenAI request failed (HTTP ${response.status}); service body was not logged.`);
    return response.json();
  };
}

export function editRecording(root: string, id: string, output: string, reason: string): RecordedOutput {
  if (!reason.trim()) throw new Error("Explain the manual edit.");
  const paths = pathsFor(root, id);
  const records = RecordedOutput.array().parse(JSON.parse(readFileSync(paths.output, "utf8")));
  if (records.length !== 1 || records[0]!.id !== id) throw new Error("Expected exactly the requested recording.");
  const current = records[0]!;
  if (!current.provenance) throw new Error("This edit command requires a pipeline capture with provenance.");
  if (recordingIntegrityErrors(current).length) throw new Error("The existing output does not match its provenance.");
  if (current.output === output) throw new Error("The replacement is unchanged.");
  const updated = RecordedOutput.parse({
    ...current, logprobs: undefined, output,
    edits: [...current.edits, `${reason.trim()}${current.logprobs ? " Token probabilities removed because the displayed text changed." : ""}`],
    provenance: { ...current.provenance, outputSha256: sha256(output) },
  });
  const temporary = paths.output + ".edit-pending";
  writeFileSync(temporary, JSON.stringify([updated], null, 2) + "\n", { flag: "wx" });
  renameSync(temporary, paths.output);
  return updated;
}
