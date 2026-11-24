import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { z } from "zod";
import { RecordedOutput } from "../../src/core/contracts/registry";
import { Id } from "../../src/core/contracts/vocab";
import { LOCAL_DTYPES, buildRecordingRequest, recordingIntegrityErrors, sha256, type RecordingTarget } from "./recording-integrity";

export type { LocalDtype, RecordingTarget } from "./recording-integrity";

export const RecordingJob = z.strictObject({
  id: Id,
  prompt: z.string().min(1).max(20_000),
  /** Optional system message sent before the prompt. */
  system: z.string().min(1).max(20_000).optional(),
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

/**
 * A manifest is either a bare list of jobs (the provider and model come from the
 * command line) or `{ target, jobs }`, where the manifest itself pins the
 * provider, model and, for local captures, the weights commit and number format.
 */
const Revision = z.string().regex(/^[a-f0-9]{40}$/, "Use the model's full 40-character Hugging Face commit.");
export const ManifestTarget = z.discriminatedUnion("provider", [
  z.strictObject({ provider: z.literal("local"), model: z.string().trim().min(1), revision: Revision, dtype: z.enum(LOCAL_DTYPES) }),
  z.strictObject({ provider: z.literal("openai"), model: z.string().trim().min(1) }),
]);
export type ManifestTarget = z.infer<typeof ManifestTarget>;
export const RecordingManifest = z.union([
  RecordingPlan.transform((jobs) => ({ jobs, target: undefined as ManifestTarget | undefined })),
  z.strictObject({ target: ManifestTarget, jobs: RecordingPlan }),
]);

/** The provider settings a manifest target implies. */
export function targetFor(target: ManifestTarget): RecordingTarget {
  return target.provider === "local" ? { provider: "local", revision: target.revision, dtype: target.dtype } : { provider: "openai" };
}

export function requestFor(job: RecordingJob, model: string, target: RecordingTarget = { provider: "openai" }) {
  if (!model.trim()) throw new Error("Choose an explicit model ID before recording.");
  if (target.provider === "local" && !/^[a-f0-9]{40}$/.test(target.revision)) {
    throw new Error("Local captures need --revision with the model's full 40-character Hugging Face commit.");
  }
  return buildRecordingRequest(job.prompt, model, job, target, job.system);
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

const Byte = z.number().int().min(0).max(255);
const LocalCandidate = z.strictObject({ token: z.string(), bytes: z.array(Byte).optional(), logprob: z.number().max(0) });
const LocalResponse = z.strictObject({
  object: z.literal("local.response"), id: z.string().min(1), model: z.string().min(1),
  revision: z.string().regex(/^[a-f0-9]{40}$/), created_at: z.number().int().nonnegative(),
  status: z.literal("completed"), finish_reason: z.enum(["stop", "length"]), chat_template_prompt: z.string(),
  runtime: z.strictObject({
    transformers: z.string(), torch: z.string(), dtype: z.enum(LOCAL_DTYPES), device: z.string(), decoding: z.literal("greedy"),
    chat_template: z.string(),
  }),
  output_text: z.string(),
  logprobs: z.array(LocalCandidate.extend({ bytes: z.array(Byte), top_logprobs: z.array(LocalCandidate).min(1).optional() })),
});
type LocalRequest = Extract<RecordingRequest, { provider: "local" }>;

export function parseLocalResponse(request: LocalRequest, raw: unknown) {
  const response = LocalResponse.parse(raw);
  if (response.model !== request.model || response.revision !== request.revision) {
    throw new Error("The local runner loaded a different model or revision than requested.");
  }
  if (response.runtime.dtype !== (request.dtype ?? "float32")) {
    throw new Error("The local runner used a different number format than requested.");
  }
  return response;
}

function convertLocalResponse(job: RecordingJob, request: LocalRequest, raw: unknown, recordedAt: Date): RecordedOutput {
  const response = parseLocalResponse(request, raw);
  if (!response.output_text.length) throw new Error("The local model returned empty output text.");
  if (job.topLogprobs > 0 && response.logprobs.some((position) => !position.top_logprobs?.length)) {
    throw new Error("Token probabilities were requested but not returned. No values were invented.");
  }
  const { runtime } = response;
  return RecordedOutput.parse({
    id: job.id, model: response.model,
    date: new Date(response.created_at * 1000).toISOString().slice(0, 10),
    prompt: job.prompt, ...(job.system === undefined ? {} : { system: job.system }), output: response.output_text, edits: [],
    ...(job.topLogprobs === 0 ? {} : { logprobs: response.logprobs.map((position) => ({
      token: position.token, bytes: position.bytes, logprob: position.logprob,
      top: (position.top_logprobs ?? []).map((candidate) => ({ ...candidate, p: Math.exp(candidate.logprob) })),
    })) }),
    provenance: {
      provider: "local", endpoint: "transformers", responseId: response.id,
      requestedModel: request.model, modelRevision: request.revision,
      ...(request.dtype === undefined ? {} : { modelDtype: request.dtype }),
      runtime: `transformers ${runtime.transformers} · torch ${runtime.torch} · ${runtime.dtype} on ${runtime.device} · ${runtime.decoding} decoding · chat template: ${runtime.chat_template}`,
      recordedAt: recordedAt.toISOString(),
      requestSha256: sha256(JSON.stringify(request)), rawResponseSha256: sha256(JSON.stringify(raw)),
      sourceOutputSha256: sha256(response.output_text), outputSha256: sha256(response.output_text),
      maxOutputTokens: job.maxOutputTokens, topLogprobs: job.topLogprobs, temperature: 0,
    },
  });
}

export function convertResponse(job: RecordingJob, request: RecordingRequest, raw: unknown, recordedAt: Date): RecordedOutput {
  if ("provider" in request && request.provider === "local") return convertLocalResponse(job, request, raw, recordedAt);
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
    prompt: job.prompt, ...(job.system === undefined ? {} : { system: job.system }), output, edits: [],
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
export async function captureOne(
  root: string, job: RecordingJob, model: string, transport: RecordingTransport, now = new Date(),
  target: RecordingTarget = { provider: "openai" },
): Promise<RecordedOutput> {
  RecordingJob.parse(job);
  const request = requestFor(job, model, target);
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
  } catch (error) {
    writeFileSync(paths.receipt, JSON.stringify({ ...receipt, state: "needs-review" }, null, 2) + "\n");
    // Only the local runner's errors are shown: it has no key or service body to leak.
    const cause = target.provider === "local" && error instanceof Error ? ` Cause: ${error.message}` : "";
    throw new Error(`${job.id}: capture stopped. Review the local receipt and any raw response before using a new ID. No automatic retry was made.${cause}`, { cause: error });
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

/**
 * Free provider: runs scripts/recordings/local_model.py in the project's local
 * Python environment (`.recordings/venv`, or RECORDING_PYTHON). The request
 * goes in on stdin; the raw response comes back on stdout.
 */
function spawnLocalRunner(root: string, args: string[], python = process.env.RECORDING_PYTHON) {
  const interpreter = python?.trim() || [
    join(root, ".recordings/venv/Scripts/python.exe"), join(root, ".recordings/venv/bin/python"),
  ].find((path) => existsSync(path));
  if (!interpreter) throw new Error("No local model environment. Follow docs/webmaster/recording-pipeline.md to create .recordings/venv.");
  return spawn(interpreter, [join(root, "scripts/recordings/local_model.py"), ...args], {
    stdio: ["pipe", "pipe", "pipe"],
    env: { HF_HOME: join(root, ".recordings/hf"), ...process.env, PYTHONIOENCODING: "utf-8" },
  });
}

export function localTransport(root: string, python = process.env.RECORDING_PYTHON): RecordingTransport {
  return (request) => new Promise((resolvePromise, reject) => {
    const child = spawnLocalRunner(root, [], python);
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => { stdout += chunk; });
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => { stderr += chunk; });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Local model exited with code ${code}: ${stderr.trim().split("\n").at(-1) ?? ""}`));
        return;
      }
      try {
        resolvePromise(JSON.parse(stdout));
      } catch {
        reject(new Error("The local model did not return JSON."));
      }
    });
    child.stdin.end(JSON.stringify(request));
  });
}

/** One request in flight at a time, with a fresh generation context for each. */
export function localRecordingSession(root: string) {
  const child = spawnLocalRunner(root, ["--stream"]);
  const responses = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  let stderr = "";
  child.stderr.setEncoding("utf8").on("data", (chunk: string) => { stderr += chunk; });
  // Failed writes are reported via the runner exit when no response arrives.
  child.stdin.on("error", () => {});
  const exit = new Promise<string>((resolveExit) => {
    child.once("error", (error) => resolveExit(error.message));
    child.once("close", (code) => resolveExit(`Local model exited with code ${code}: ${stderr.trim().split("\n").at(-1) ?? ""}`));
  });
  return {
    async capture(request: LocalRequest): Promise<unknown> {
      child.stdin.write(JSON.stringify(request) + "\n");
      const response = await responses.next();
      if (response.done) throw new Error(await exit);
      return JSON.parse(response.value);
    },
    close() { child.stdin.end(); },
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
