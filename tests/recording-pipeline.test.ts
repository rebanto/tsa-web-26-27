import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { RecordedOutput } from "../src/core/contracts/registry";
import { recordedCatalogErrors } from "../src/core/recorded-validation";
import { loadContent } from "../scripts/lib/load-content";
import { recordingIntegrityErrors, sha256 } from "../scripts/lib/recording-integrity";
import {
  RecordingManifest, RecordingPlan, assertFreshPlan, captureOne, convertResponse, editRecording,
  openAiTransport, requestFor, targetFor, type RecordingJob,
} from "../scripts/lib/recording-pipeline";
import { TemperatureScanManifest } from "../scripts/lib/temperature-scan";

const directories: string[] = [];
const now = new Date("2026-11-21T12:00:00Z");
const job: RecordingJob = { id: "offline-test", prompt: "Fixture prompt, not a real recording.", maxOutputTokens: 64, topLogprobs: 2 };
const model = "offline-fixture-model";

function workspace() {
  const directory = mkdtempSync(join(tmpdir(), "tsa-recording-"));
  directories.push(directory);
  return directory;
}

function response() {
  return {
    id: "resp_offline_fixture", model: "offline-fixture-snapshot", created_at: now.getTime() / 1000,
    status: "completed", output: [{ type: "message", role: "assistant", content: [{
      type: "output_text", text: " hi", logprobs: [{
        token: " hi", bytes: [32, 104, 105], logprob: Math.log(0.6), top_logprobs: [
          { token: " hi", bytes: [32, 104, 105], logprob: Math.log(0.6) },
          { token: " bye", bytes: [32, 98, 121, 101], logprob: Math.log(0.3) },
        ],
      }],
    }] }],
  };
}

beforeEach(() => { vi.stubGlobal("fetch", vi.fn(() => { throw new Error("Network is disabled in offline tests."); })); });
afterEach(() => {
  vi.unstubAllGlobals();
  for (const directory of directories.splice(0)) {
    if (!resolve(directory).startsWith(resolve(tmpdir()) + sep + "tsa-recording-")) throw new Error("Unexpected test cleanup target.");
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("request and response validation", () => {
  it("reassembles Unicode bytes across token boundaries", () => {
    const raw = {
      ...response(), output: [{ type: "message", role: "assistant", content: [{
        type: "output_text", text: "🙂", logprobs: [[240, 159], [153, 130]].map((bytes) => ({
          token: "byte fragment", bytes, logprob: Math.log(0.6), top_logprobs: [
            { token: "byte fragment", bytes, logprob: Math.log(0.6) },
            { token: " ", bytes: [32], logprob: Math.log(0.2) },
          ],
        })),
      }] }],
    };
    const record = convertResponse(job, requestFor(job, model), raw, now);
    expect(record.output).toBe("🙂");
    expect(record.logprobs!.flatMap((position) => position.bytes!)).toEqual([240, 159, 153, 130]);
    expect(recordingIntegrityErrors(record)).toEqual([]);
  });

  it("supports a text-only capture without fabricating probabilities", () => {
    const textOnly = { ...job, topLogprobs: 0 };
    const raw = { ...response(), output: [{ type: "message", role: "assistant", content: [{ type: "output_text", text: "Fixture text only." }] }] };
    const record = convertResponse(textOnly, requestFor(textOnly, model), raw, now);
    expect(record.logprobs).toBeUndefined();
    expect(record.output).toBe("Fixture text only.");
    expect(recordingIntegrityErrors(record)).toEqual([]);
  });

  it.each([NaN, Infinity, -Infinity])("rejects non-finite log probabilities: %s", (logprob) => {
    const raw = response();
    raw.output[0]!.content[0]!.logprobs[0]!.logprob = logprob;
    expect(() => convertResponse(job, requestFor(job, model), raw, now)).toThrow();
  });
  it("requests real log probabilities without storing API state or inventing a model", () => {
    expect(requestFor(job, model)).toEqual({ model, input: job.prompt, max_output_tokens: 64, store: false, top_logprobs: 2, include: ["message.output_text.logprobs"] });
    expect(() => requestFor(job, " ")).toThrow(/explicit model/);
    expect(requestFor({ ...job, topLogprobs: 0 }, model)).not.toHaveProperty("top_logprobs");
  });

  it("keeps the actual returned model and absolute top-k probability mass", () => {
    const record = convertResponse(job, requestFor(job, model), response(), now);
    expect(record.model).toBe("offline-fixture-snapshot");
    expect(record.provenance!.requestedModel).toBe(model);
    expect(record.logprobs![0]!.top[0]!.p).toBeCloseTo(0.6);
    expect(record.logprobs![0]!.top[1]!.p).toBeCloseTo(0.3);
    expect(record.logprobs![0]!.top.reduce((n, candidate) => n + candidate.p, 0)).toBeCloseTo(0.9);
    expect(record.date).toBe("2026-11-21");
    expect(recordingIntegrityErrors(record)).toEqual([]);
  });

  it("rejects incomplete results, refusals and missing probabilities", () => {
    expect(() => convertResponse(job, requestFor(job, model), { ...response(), status: "incomplete" }, now)).toThrow();
    const refusal = response();
    refusal.output[0]!.content = [{ type: "refusal" } as never];
    expect(() => convertResponse(job, requestFor(job, model), refusal, now)).toThrow(/refusal/);
    const missing = response();
    missing.output[0]!.content[0]!.logprobs = [];
    expect(() => convertResponse(job, requestFor(job, model), missing, now)).toThrow(/not returned/);
  });

  it("rejects invalid probabilities, duplicated candidates and token/output mismatch", () => {
    const bad = response();
    bad.output[0]!.content[0]!.logprobs[0]!.top_logprobs[0]!.logprob = 1;
    expect(() => convertResponse(job, requestFor(job, model), bad, now)).toThrow();
    const duplicate = response();
    duplicate.output[0]!.content[0]!.logprobs[0]!.top_logprobs.push(duplicate.output[0]!.content[0]!.logprobs[0]!.top_logprobs[1]!);
    expect(() => convertResponse(job, requestFor(job, model), duplicate, now)).toThrow();
    const mismatched = response();
    mismatched.output[0]!.content[0]!.text = "different";
    expect(() => convertResponse(job, requestFor(job, model), mismatched, now)).toThrow(/reconstruct/);
  });

  it("rejects a re-scaled probability and a changed prompt", () => {
    const record = convertResponse(job, requestFor(job, model), response(), now);
    record.logprobs![0]!.top[0]!.p = 2 / 3;
    expect(RecordedOutput.safeParse(record).success).toBe(false);
    const changed = convertResponse(job, requestFor(job, model), response(), now);
    changed.prompt = "An undisclosed different prompt";
    expect(recordingIntegrityErrors(changed).join()).toMatch(/request provenance/);
  });

  it("validates the manifest before execution", () => {
    expect(RecordingPlan.safeParse([job, job]).success).toBe(false);
    expect(RecordingPlan.safeParse([{ ...job, id: "../escape" }]).success).toBe(false);
    expect(RecordingPlan.safeParse([{ ...job, topLogprobs: 21 }]).success).toBe(false);
  });
});

describe("durable capture and manual edits", () => {
  it("allows only one concurrent capture of the same ID", async () => {
    const root = workspace();
    let release!: (value: unknown) => void;
    const waiting = new Promise<unknown>((resolve) => { release = resolve; });
    const transport = vi.fn(() => waiting);
    const first = captureOne(root, job, model, transport, now);
    const second = captureOne(root, job, model, transport, now);
    release(response());
    const results = await Promise.allSettled([first, second]);
    expect(results.map((result) => result.status)).toEqual(["fulfilled", "rejected"]);
    expect(transport).toHaveBeenCalledTimes(1);
    expect(JSON.parse(readFileSync(join(root, ".recordings/receipts/offline-test.json"), "utf8")).state).toBe("complete");
  });

  it("preserves the existing recording when an interrupted edit is present", async () => {
    const root = workspace();
    await captureOne(root, job, model, async () => response(), now);
    const outputFile = join(root, "content/recorded/outputs/offline-test.json");
    const original = readFileSync(outputFile, "utf8");
    writeFileSync(outputFile + ".edit-pending", "Earlier unfinished edit");
    expect(() => editRecording(root, job.id, "Replacement", "New edit")).toThrow();
    expect(readFileSync(outputFile, "utf8")).toBe(original);
    expect(readFileSync(outputFile + ".edit-pending", "utf8")).toBe("Earlier unfinished edit");
  });
  it("archives an exact raw hash and blocks repeat captures before calling transport", async () => {
    const root = workspace();
    const transport = vi.fn(async () => response());
    const record = await captureOne(root, job, model, transport, now);
    expect(transport).toHaveBeenCalledTimes(1);
    expect(sha256(readFileSync(join(root, ".recordings/raw/offline-test.json"), "utf8"))).toBe(record.provenance!.rawResponseSha256);
    const stored = JSON.parse(readFileSync(join(root, "content/recorded/outputs/offline-test.json"), "utf8"));
    expect(stored).toEqual([record]);
    await expect(captureOne(root, job, model, transport, now)).rejects.toThrow(/already exists/);
    expect(transport).toHaveBeenCalledTimes(1);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("retains an uncertain failure, prevents auto-retry and never logs its secret-bearing error", async () => {
    const root = workspace();
    const transport = vi.fn(async () => { throw new Error("secret-that-must-not-be-logged"); });
    await expect(captureOne(root, job, model, transport, now)).rejects.toThrow(/No automatic retry/);
    const receipt = readFileSync(join(root, ".recordings/receipts/offline-test.json"), "utf8");
    expect(receipt).toContain("needs-review");
    expect(receipt).not.toContain("secret-that");
    expect(existsSync(join(root, "content/recorded/outputs/offline-test.json"))).toBe(false);
    await expect(captureOne(root, job, model, transport, now)).rejects.toThrow(/already exists/);
    expect(transport).toHaveBeenCalledTimes(1);
  });

  it("keeps an invalid raw result for review without publishing it", async () => {
    const root = workspace();
    await expect(captureOne(root, job, model, async () => ({ ...response(), status: "incomplete" }), now)).rejects.toThrow(/capture stopped/);
    expect(existsSync(join(root, ".recordings/raw/offline-test.json"))).toBe(true);
    expect(existsSync(join(root, "content/recorded/outputs/offline-test.json"))).toBe(false);
  });

  it("catches an ID collision in a differently named file before capture", () => {
    const root = workspace();
    mkdirSync(join(root, "content/recorded/outputs"), { recursive: true });
    const record = convertResponse(job, requestFor(job, model), response(), now);
    writeFileSync(join(root, "content/recorded/outputs/other-file.json"), JSON.stringify([record]));
    expect(() => assertFreshPlan(root, [job])).toThrow(/already exists/);
    expect(recordedCatalogErrors([record, record])).toHaveLength(1);
  });

  it("documents edits, preserves the original hash and removes stale probabilities", async () => {
    const root = workspace();
    const original = await captureOne(root, job, model, async () => response(), now);
    const updated = editRecording(root, job.id, "Edited excerpt.", "Shortened for the activity.");
    expect(updated.edits[0]).toContain("Shortened");
    expect(updated.logprobs).toBeUndefined();
    expect(updated.provenance!.sourceOutputSha256).toBe(original.provenance!.sourceOutputSha256);
    expect(updated.provenance!.outputSha256).toBe(sha256("Edited excerpt."));
    expect(recordingIntegrityErrors(updated)).toEqual([]);
    expect(() => editRecording(root, job.id, "Other", " ")).toThrow(/Explain/);
    updated.output = "Unexplained tampering";
    expect(recordingIntegrityErrors(updated)).toHaveLength(1);
  });

  it("reports malformed and duplicate files through the normal content validator", async () => {
    const root = workspace();
    mkdirSync(join(root, "content"), { recursive: true });
    writeFileSync(join(root, "content/glossary.yaml"), "[]");
    const record = await captureOne(root, job, model, async () => response(), now);
    writeFileSync(join(root, "content/recorded/outputs/duplicate.json"), JSON.stringify([record]));
    writeFileSync(join(root, "content/recorded/outputs/broken.json"), "{bad");
    expect(loadContent(root).errors.join()).toMatch(/not readable JSON/);
    expect(loadContent(root).errors.join()).toMatch(/Duplicate recorded output ID/);
  });
});

describe("explicit execution boundary", () => {
  it("validates every proposed manifest and prevents cross-batch recording ID collisions", () => {
    const folder = fileURLToPath(new URL("../scripts/recordings/", import.meta.url));
    const ids = new Set<string>();
    const files = readdirSync(folder).filter((file) => file.endsWith(".json"));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const data: unknown = JSON.parse(readFileSync(join(folder, file), "utf8"));
      // F5's temperature-scan manifests have their own schema but share the ID space.
      if ((data as { kind?: unknown }).kind === "temperature-scan") {
        for (const planned of TemperatureScanManifest.parse(data).jobs) {
          expect(ids.has(planned.id), `${file}: repeated recording ID ${planned.id}`).toBe(false);
          ids.add(planned.id);
        }
        continue;
      }
      const { jobs, target } = RecordingManifest.parse(data);
      for (const planned of jobs) {
        expect(ids.has(planned.id), `${file}: repeated recording ID ${planned.id}`).toBe(false);
        ids.add(planned.id);
        if (target) requestFor(planned, target.model, targetFor(target));
        else requestFor(planned, model);
      }
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it("rejects conflicting live/dry-run flags before making any request", () => {
    const root = fileURLToPath(new URL("../", import.meta.url));
    const env = { ...process.env };
    delete env.OPENAI_API_KEY;
    const result = spawnSync(process.execPath, ["--import", "tsx", "scripts/record-models.ts", "--execute", "--dry-run"], { cwd: root, env, encoding: "utf8" });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Choose either dry-run or execute");
  });
  it("defaults to a useful dry run without a key or any recording files", () => {
    const root = fileURLToPath(new URL("../", import.meta.url));
    const directory = workspace();
    const id = `offline-cli-${randomUUID()}`;
    const manifest = join(directory, "manifest.json");
    writeFileSync(manifest, JSON.stringify([{ ...job, id }]));
    const env = { ...process.env };
    delete env.OPENAI_API_KEY;
    const result = spawnSync(process.execPath, ["--import", "tsx", "scripts/record-models.ts", "--manifest", manifest], { cwd: root, env, encoding: "utf8" });
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout).mode).toBe("dry-run");
    expect(existsSync(join(root, ".recordings/receipts", `${id}.json`))).toBe(false);
    expect(existsSync(join(root, "content/recorded/outputs", `${id}.json`))).toBe(false);
  });

  it("refuses a command-line flag that contradicts the manifest target", () => {
    const root = fileURLToPath(new URL("../", import.meta.url));
    const manifest = join(workspace(), "manifest.json");
    const target = { provider: "local", model, revision: "a".repeat(40), dtype: "bfloat16" };
    writeFileSync(manifest, JSON.stringify({ target, jobs: [{ ...job, id: `offline-cli-${randomUUID()}`, temperature: 0 }] }));
    const dry = spawnSync(process.execPath, ["--import", "tsx", "scripts/record-models.ts", "--manifest", manifest], { cwd: root, encoding: "utf8" });
    expect(dry.status, dry.stderr).toBe(0);
    expect(JSON.parse(dry.stdout)).toMatchObject({ provider: "local", model, dtype: "bfloat16" });
    const clash = spawnSync(process.execPath, ["--import", "tsx", "scripts/record-models.ts", "--manifest", manifest, "--model", "other"], { cwd: root, encoding: "utf8" });
    expect(clash.status).toBe(1);
    expect(clash.stderr).toContain("disagrees with the manifest");
  });

  it("requires a configured key before constructing a live transport", () => {
    expect(() => openAiTransport(" ")).toThrow(/not configured/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("uses the fixed Responses endpoint and keeps authorization out of the body", async () => {
    const mockedFetch = vi.fn(async () => ({ ok: true, json: async () => response() }));
    vi.stubGlobal("fetch", mockedFetch);
    const request = requestFor(job, model);
    expect(await openAiTransport("offline-test-key")(request)).toEqual(response());
    expect(mockedFetch).toHaveBeenCalledWith("https://api.openai.com/v1/responses", expect.objectContaining({
      method: "POST", body: JSON.stringify(request),
      headers: { Authorization: "Bearer offline-test-key", "Content-Type": "application/json" },
    }));
    expect(JSON.stringify(request)).not.toContain("offline-test-key");
  });

  it("does not surface an error response body or retry an HTTP failure", async () => {
    const json = vi.fn();
    const mockedFetch = vi.fn(async () => ({ ok: false, status: 429, json }));
    vi.stubGlobal("fetch", mockedFetch);
    await expect(openAiTransport("offline-test-key")(requestFor(job, model))).rejects.toThrow(/HTTP 429/);
    expect(mockedFetch).toHaveBeenCalledTimes(1);
    expect(json).not.toHaveBeenCalled();
  });
});

describe("free local provider", () => {
  const revision = "a".repeat(40);
  const local = { provider: "local", revision } as const;
  const greedy: RecordingJob = { ...job, temperature: 0 };
  function localResponse(overrides: Record<string, unknown> = {}) {
    return {
      object: "local.response", id: "local-offline-fixture", model, revision, created_at: now.getTime() / 1000,
      status: "completed", finish_reason: "stop", chat_template_prompt: "<fixture template>",
      runtime: { transformers: "0.0-fixture", torch: "0.0-fixture", dtype: "float32", device: "cpu", decoding: "greedy", chat_template: "fixture default" },
      output_text: " hi",
      logprobs: [{ token: " hi", bytes: [32, 104, 105], logprob: Math.log(0.6), top_logprobs: [
        { token: " hi", bytes: [32, 104, 105], logprob: Math.log(0.6) },
        { token: "<|im_end|>", logprob: Math.log(0.1) },
      ] }],
      ...overrides,
    };
  }

  it("pins the weights, records greedy settings and passes integrity checks", () => {
    const request = requestFor(greedy, model, local);
    expect(request).toMatchObject({ provider: "local", revision, temperature: 0, top_logprobs: 2, max_new_tokens: 64 });
    const record = convertResponse(greedy, request, localResponse(), now);
    expect(record.provenance).toMatchObject({ provider: "local", endpoint: "transformers", modelRevision: revision, temperature: 0 });
    expect(record.provenance!.runtime).toMatch(/float32 on cpu · greedy decoding/);
    expect(record.logprobs![0]!.top.reduce((n, candidate) => n + candidate.p, 0)).toBeCloseTo(0.7);
    expect(recordingIntegrityErrors(record)).toEqual([]);
    expect(recordingIntegrityErrors({ ...record, provenance: { ...record.provenance!, modelRevision: "b".repeat(40) } }).join()).toMatch(/request provenance/);
  });

  it("refuses sampling, an unpinned revision, or a runner that loaded different weights", () => {
    expect(() => requestFor({ ...job, temperature: 0.7 }, model, local)).toThrow(/greedy/);
    expect(() => requestFor(job, model, { provider: "local", revision: "main" })).toThrow(/40-character/);
    expect(() => convertResponse(greedy, requestFor(greedy, model, local), localResponse({ revision: "b".repeat(40) }), now)).toThrow(/different model/);
    expect(() => convertResponse(greedy, requestFor(greedy, model, local), localResponse({ output_text: " ho" }), now)).toThrow();
  });

  it("records the number format a manifest chose, and leaves older float32 requests unchanged", () => {
    const legacy = requestFor(greedy, model, local);
    expect(legacy).not.toHaveProperty("dtype");
    const bf16 = { ...local, dtype: "bfloat16" } as const;
    const request = requestFor(greedy, model, bf16);
    expect(request).toMatchObject({ dtype: "bfloat16" });
    const runtime = { ...localResponse().runtime, dtype: "bfloat16" };
    const record = convertResponse(greedy, request, localResponse({ runtime }), now);
    expect(record.provenance).toMatchObject({ modelDtype: "bfloat16" });
    expect(record.provenance!.runtime).toMatch(/bfloat16 on cpu/);
    expect(recordingIntegrityErrors(record)).toEqual([]);
    expect(recordingIntegrityErrors({ ...record, provenance: { ...record.provenance!, modelDtype: "float32" } }).join()).toMatch(/request provenance/);
    expect(() => convertResponse(greedy, request, localResponse(), now)).toThrow(/number format/);
    expect(() => convertResponse(greedy, legacy, localResponse({ runtime }), now)).toThrow(/number format/);
  });

  it("sends an optional system message, stores it, and leaves requests without one unchanged", () => {
    const withSystem: RecordingJob = { ...greedy, system: "Fixture system message, not a real recording." };
    expect(requestFor(greedy, model, local)).toHaveProperty("messages", [{ role: "user", content: greedy.prompt }]);
    const request = requestFor(withSystem, model, local);
    expect(request).toHaveProperty("messages", [
      { role: "system", content: withSystem.system },
      { role: "user", content: withSystem.prompt },
    ]);
    expect(requestFor(withSystem, model)).toMatchObject({ instructions: withSystem.system });
    expect(requestFor(greedy, model)).not.toHaveProperty("instructions");
    const record = convertResponse(withSystem, request, localResponse(), now);
    expect(record.system).toBe(withSystem.system);
    expect(recordingIntegrityErrors(record)).toEqual([]);
    expect(recordingIntegrityErrors({ ...record, system: "A quietly different system message" }).join()).toMatch(/request provenance/);
    const withoutSystem = { ...record };
    delete withoutSystem.system;
    expect(recordingIntegrityErrors(withoutSystem).join()).toMatch(/request provenance/);
  });

  it("keeps the committed 1.5B float32 captures valid without a dtype field", () => {
    const folder = fileURLToPath(new URL("../content/recorded/outputs/", import.meta.url));
    for (const id of ["f1-next-token-school", "f3-next-token-paris"]) {
      const [record] = RecordedOutput.array().parse(JSON.parse(readFileSync(join(folder, `${id}.json`), "utf8")));
      expect(record!.provenance!.modelDtype).toBeUndefined();
      expect(record!.provenance!.runtime).toMatch(/float32 on cpu/);
      expect(recordingIntegrityErrors(record!)).toEqual([]);
    }
  });

  it("accepts a manifest that pins its own local target and rejects an unpinned one", () => {
    const pinned = { provider: "local", model, revision, dtype: "bfloat16" };
    expect(RecordingManifest.parse({ target: pinned, jobs: [greedy] }).target).toEqual(pinned);
    expect(RecordingManifest.parse([greedy]).target).toBeUndefined();
    expect(() => RecordingManifest.parse({ target: { ...pinned, revision: "main" }, jobs: [greedy] })).toThrow();
    expect(() => RecordingManifest.parse({ target: { ...pinned, dtype: "float16" }, jobs: [greedy] })).toThrow();
  });

  it("captures through an injected local transport without touching the network", async () => {
    const root = workspace();
    const record = await captureOne(root, greedy, model, async () => localResponse(), now, local);
    expect(record.provenance!.provider).toBe("local");
    expect(fetch).not.toHaveBeenCalled();
  });
});
