/**
 * F5 temperature scans: a separate, additive capture kind for the free local
 * provider. The shared recorder (recording-pipeline.ts, local_model.py) is
 * unchanged; this module reuses its hash helper and follows the same receipt
 * rules: a receipt before the run, the raw response kept locally, no overwrite
 * and no automatic retry.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { TemperatureScan, TemperatureScanFile } from "../../src/core/contracts/temperature-scan";
import { Id } from "../../src/core/contracts/vocab";
import { sha256 } from "./recording-integrity";

export const SCAN_FOLDER = "content/recorded/temperature-scans";
const Temperature = z.number().positive().max(2);

export const TemperatureScanManifest = z.strictObject({
  kind: z.literal("temperature-scan"),
  target: z.strictObject({
    provider: z.literal("local"),
    model: z.string().trim().min(1),
    revision: z.string().regex(/^[a-f0-9]{40}$/, "Use the model's full 40-character Hugging Face commit."),
    dtype: z.enum(["float32", "bfloat16"]),
  }),
  settings: z.strictObject({
    topLogprobs: z.number().int().min(1).max(20),
    temperatures: z.array(Temperature).min(1).max(10),
    maxOutputTokens: z.number().int().min(1).max(256),
    sampleTemperatures: z.array(Temperature).max(4),
    sampleSeeds: z.array(z.number().int().min(0)).max(10),
  }),
  jobs: z.array(z.strictObject({ id: Id, prompt: z.string().min(1).max(2000) })).min(1).max(10),
}).superRefine((manifest, ctx) => {
  const ids = manifest.jobs.map((job) => job.id);
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", path: ["jobs"], message: "Duplicate recording ID." });
  const t = manifest.settings.temperatures;
  if (t.some((value, i) => i > 0 && value <= t[i - 1]!)) ctx.addIssue({ code: "custom", path: ["settings", "temperatures"], message: "List temperatures in increasing order." });
});
export type TemperatureScanManifest = z.infer<typeof TemperatureScanManifest>;
type Settings = TemperatureScanManifest["settings"];
type Target = TemperatureScanManifest["target"];

/** Everything that decides the numbers. Its SHA-256 is stored in provenance. */
export function scanRequest(prompt: string, target: Target, settings: Settings) {
  return {
    provider: "local" as const, kind: "temperature-scan" as const,
    model: target.model, revision: target.revision, dtype: target.dtype,
    messages: [{ role: "user" as const, content: prompt }],
    max_new_tokens: settings.maxOutputTokens, top_logprobs: settings.topLogprobs,
    temperatures: settings.temperatures,
    sample_temperatures: settings.sampleTemperatures, sample_seeds: settings.sampleSeeds,
  };
}
export type ScanRequest = ReturnType<typeof scanRequest>;

const Byte = z.number().int().min(0).max(255);
const RawScan = z.strictObject({
  object: z.literal("local.temperature_scan"), id: z.string().min(1), model: z.string().min(1),
  revision: z.string().regex(/^[a-f0-9]{40}$/), created_at: z.number().int().nonnegative(), status: z.literal("completed"),
  chat_template_prompt: z.string(),
  runtime: z.strictObject({
    transformers: z.string(), torch: z.string(), dtype: z.enum(["float32", "bfloat16"]), device: z.string(),
    decoding: z.string(), chat_template: z.string(),
  }),
  vocabulary_size: z.number().int().positive(),
  candidates: z.array(z.strictObject({ token: z.string(), bytes: z.array(Byte).optional(), logit: z.number() })),
  rows: z.array(z.strictObject({
    temperature: z.number(), logNormalizer: z.number(), logprobs: z.array(z.number()), p: z.array(z.number()), rest: z.number(),
  })),
  greedy: z.strictObject({ output: z.string(), finish: z.enum(["stop", "length"]) }),
  samples: z.array(z.strictObject({
    temperature: z.number(), seed: z.number().int(), bytes: z.array(Byte), finish: z.enum(["stop", "length"]), output: z.string(),
  })),
});

export function convertScan(id: string, prompt: string, request: ScanRequest, raw: unknown, recordedAt: Date): TemperatureScan {
  const response = RawScan.parse(raw);
  if (response.model !== request.model || response.revision !== request.revision || response.runtime.dtype !== request.dtype) {
    throw new Error("The local runner loaded a different model, revision or number format than requested.");
  }
  if (!response.greedy.output.length) throw new Error("The greedy reply was empty.");
  const { runtime } = response;
  return TemperatureScan.parse({
    id, model: response.model, date: new Date(response.created_at * 1000).toISOString().slice(0, 10),
    prompt, output: response.greedy.output, edits: [],
    scan: { vocabularySize: response.vocabulary_size, candidates: response.candidates, rows: response.rows },
    samples: response.samples.map(({ temperature, seed, output, bytes, finish }) => ({ temperature, seed, output, bytes, finish })),
    provenance: {
      provider: "local", endpoint: "transformers", modelRevision: request.revision, modelDtype: request.dtype,
      runtime: `transformers ${runtime.transformers} · torch ${runtime.torch} · ${runtime.dtype} on ${runtime.device} · ${runtime.decoding} · chat template: ${runtime.chat_template}`,
      responseId: response.id, requestedModel: request.model, recordedAt: recordedAt.toISOString(),
      requestSha256: sha256(JSON.stringify(request)), rawResponseSha256: sha256(JSON.stringify(raw)),
      sourceOutputSha256: sha256(response.greedy.output), outputSha256: sha256(response.greedy.output),
      maxOutputTokens: request.max_new_tokens, topLogprobs: request.top_logprobs, temperatures: request.temperatures,
      sampleTemperatures: request.sample_temperatures, sampleSeeds: request.sample_seeds,
    },
  });
}

/** Applied by CI: the stored prompt and settings must rebuild the hashed request. */
export function scanIntegrityErrors(record: TemperatureScan): string[] {
  const errors: string[] = [];
  const p = record.provenance;
  if (sha256(record.output) !== p.outputSha256 || p.sourceOutputSha256 !== p.outputSha256) {
    errors.push(`${record.id}: greedy reply does not match its provenance hash.`);
  }
  const request = scanRequest(record.prompt, { provider: "local", model: p.requestedModel, revision: p.modelRevision, dtype: p.modelDtype }, {
    topLogprobs: p.topLogprobs, temperatures: p.temperatures, maxOutputTokens: p.maxOutputTokens,
    sampleTemperatures: p.sampleTemperatures, sampleSeeds: p.sampleSeeds,
  });
  if (sha256(JSON.stringify(request)) !== p.requestSha256) errors.push(`${record.id}: prompt or scan settings do not match request provenance.`);
  if (record.scan.candidates.length !== p.topLogprobs) errors.push(`${record.id}: expected ${p.topLogprobs} listed candidates.`);
  return errors;
}

function pathsFor(root: string, id: string) {
  Id.parse(id);
  return {
    output: join(root, SCAN_FOLDER, `${id}.json`),
    receipt: join(root, ".recordings/receipts", `${id}.json`),
    raw: join(root, ".recordings/raw", `${id}.json`),
  };
}

export function readScans(root: string): TemperatureScan[] {
  const folder = join(root, SCAN_FOLDER);
  if (!existsSync(folder)) return [];
  return readdirSync(folder).filter((name) => name.endsWith(".json"))
    .flatMap((name) => TemperatureScanFile.parse(JSON.parse(readFileSync(join(folder, name), "utf8"))));
}

/** Fails before any model runs if an ID, output or receipt already exists anywhere. */
export function assertFreshScans(root: string, ids: string[]): void {
  const outputs = join(root, "content/recorded/outputs");
  const taken = new Set(readScans(root).map((record) => record.id));
  if (existsSync(outputs)) for (const name of readdirSync(outputs)) taken.add(name.replace(/\.json$/, ""));
  for (const id of ids) {
    if (taken.has(id) || Object.values(pathsFor(root, id)).some((path) => existsSync(path))) {
      throw new Error(`${id}: output or receipt already exists. Review it; automatic retries and overwrites are disabled.`);
    }
  }
}

export type ScanTransport = (request: ScanRequest) => Promise<unknown>;

export function scanTransport(root: string, python = process.env.RECORDING_PYTHON): ScanTransport {
  const interpreter = python?.trim() || [
    join(root, ".recordings/venv/Scripts/python.exe"), join(root, ".recordings/venv/bin/python"),
  ].find((path) => existsSync(path));
  if (!interpreter) throw new Error("No local model environment. Follow docs/webmaster/recording-pipeline.md to create .recordings/venv.");
  return (request) => new Promise((resolvePromise, reject) => {
    const child = spawn(interpreter, [join(root, "scripts/recordings/temperature_scan.py")], {
      stdio: ["pipe", "pipe", "pipe"],
      env: { HF_HOME: join(root, ".recordings/hf"), ...process.env, PYTHONIOENCODING: "utf-8" },
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => { stdout += chunk; });
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => { stderr += chunk; });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) return reject(new Error(`Local model exited with code ${code}: ${stderr.trim().split("\n").at(-1) ?? ""}`));
      try {
        resolvePromise(JSON.parse(stdout));
      } catch {
        reject(new Error("The local model did not return JSON."));
      }
    });
    child.stdin.end(JSON.stringify(request));
  });
}

export async function captureScan(root: string, manifest: TemperatureScanManifest, job: { id: string; prompt: string }, transport: ScanTransport, now = new Date()) {
  const request = scanRequest(job.prompt, manifest.target, manifest.settings);
  assertFreshScans(root, [job.id]);
  const paths = pathsFor(root, job.id);
  for (const directory of [".recordings/receipts", ".recordings/raw", SCAN_FOLDER]) mkdirSync(join(root, directory), { recursive: true });
  const receipt = { id: job.id, requestSha256: sha256(JSON.stringify(request)), requestedAt: now.toISOString() };
  writeFileSync(paths.receipt, JSON.stringify({ ...receipt, state: "pending" }, null, 2) + "\n", { flag: "wx" });
  try {
    const raw = await transport(request);
    writeFileSync(paths.raw, JSON.stringify(raw), { flag: "wx" });
    const record = convertScan(job.id, job.prompt, request, raw, now);
    const integrity = scanIntegrityErrors(record);
    if (integrity.length) throw new Error(integrity.join("\n"));
    writeFileSync(paths.output, JSON.stringify([record], null, 2) + "\n", { flag: "wx" });
    writeFileSync(paths.receipt, JSON.stringify({ ...receipt, state: "complete", responseId: record.provenance.responseId }, null, 2) + "\n");
    return record;
  } catch (error) {
    writeFileSync(paths.receipt, JSON.stringify({ ...receipt, state: "needs-review" }, null, 2) + "\n");
    const cause = error instanceof Error ? ` Cause: ${error.message}` : "";
    throw new Error(`${job.id}: capture stopped. Review the local receipt and any raw response before using a new ID. No automatic retry was made.${cause}`, { cause: error });
  }
}

/** `npm run record -- --manifest <a temperature-scan manifest> [--execute]`. Dry run by default. */
export async function runTemperatureScans(root: string, data: unknown, execute: boolean): Promise<void> {
  const manifest = TemperatureScanManifest.parse(data);
  if (!execute) {
    console.log(JSON.stringify({
      mode: "dry-run", kind: manifest.kind, ...manifest.target, ...manifest.settings,
      jobs: manifest.jobs.map((job) => job.id),
    }, null, 2));
    return;
  }
  assertFreshScans(root, manifest.jobs.map((job) => job.id));
  const transport = scanTransport(root);
  for (const job of manifest.jobs) {
    const record = await captureScan(root, manifest, job, transport, new Date());
    console.log(`Recorded ${record.id} from ${record.model} on ${record.date}.`);
  }
}
