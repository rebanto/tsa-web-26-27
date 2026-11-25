import { afterEach, describe, expect, it } from "vitest";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { RecordedOutput } from "../src/core/contracts/registry";
import { TemperatureScan, TemperatureScanFile } from "../src/core/contracts/temperature-scan";
import { FUNDAMENTALS_COURSES } from "../src/core/course-atlas";
import { MECHANISMS } from "../src/core/contracts/vocab";
import { MECHANISM_LABELS } from "../src/core/mechanisms";
import { F5_PROMPTS, temperatureView } from "../src/figures/f5-temperature";
import { percent } from "../src/figures/NextTokenFanFormat";
import {
  TemperatureScanManifest, captureScan, convertScan, scanIntegrityErrors, scanRequest, type ScanRequest,
} from "../scripts/lib/temperature-scan";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path: string) => JSON.parse(readFileSync(join(root, path), "utf8")) as unknown;
const scans = readdirSync(join(root, "content/recorded/temperature-scans"))
  .map((name) => TemperatureScanFile.parse(read(`content/recorded/temperature-scans/${name}`))[0]!);
const scan = (id: string) => scans.find((s) => s.id === id)!;
const row = (s: TemperatureScan, t: number) => s.scan.rows.find((r) => r.temperature === t)!;
const recorded = (id: string) => RecordedOutput.array().parse(read(`content/recorded/outputs/${id}.json`))[0]!;
const manifest = TemperatureScanManifest.parse(read("scripts/recordings/f5-temperature.json"));

describe("F5 recorded temperature scans", () => {
  it("holds exactly the manifest's prompts, each matching its request hash", () => {
    expect(scans.map((s) => s.id).sort()).toEqual(manifest.jobs.map((j) => j.id).sort());
    expect(F5_PROMPTS.map((p) => p.id).sort()).toEqual(manifest.jobs.map((j) => j.id).sort());
    for (const s of scans) {
      expect(scanIntegrityErrors(s)).toEqual([]);
      expect(s.prompt).toBe(manifest.jobs.find((j) => j.id === s.id)!.prompt);
      expect(s.provenance.temperatures).toEqual(manifest.settings.temperatures);
      expect(s.prompt.endsWith(F5_PROMPTS.find((p) => p.id === s.id)!.label)).toBe(true);
    }
  });

  it("every chance is softmax(score / T): ratios between candidates depend only on their scores", () => {
    for (const s of scans) {
      const [a, b] = s.scan.candidates;
      for (const r of s.scan.rows) {
        r.p.forEach((p, i) => {
          expect(p).toBeCloseTo(Math.exp(s.scan.candidates[i]!.logit / r.temperature - r.logNormalizer), 12);
        });
        // log p_a − log p_b = (score_a − score_b) / T, with no normalizer involved.
        expect(r.logprobs[0]! - r.logprobs[1]!).toBeCloseTo((a!.logit - b!.logit) / r.temperature, 9);
        expect(r.p.reduce((sum, p) => sum + p, 0) + r.rest).toBeCloseTo(1, 12);
      }
    }
  });

  it("keeps the candidates' order at every temperature, and the top chance falls as T rises", () => {
    for (const s of scans) {
      for (const r of s.scan.rows) for (let i = 1; i < r.p.length; i++) expect(r.p[i]!).toBeLessThanOrEqual(r.p[i - 1]!);
      const tops = s.scan.rows.map((r) => r.p[0]!);
      for (let i = 1; i < tops.length; i++) expect(tops[i]!).toBeLessThan(tops[i - 1]!);
    }
  });

  it("at T = 1 matches the separate F1 and F3 greedy recordings of the same prompts", () => {
    for (const [scanId, outputId] of [["f5-temperature-learn", "f1-next-token-school"], ["f5-temperature-paris", "f3-next-token-paris"]] as const) {
      const s = scan(scanId);
      const earlier = recorded(outputId);
      expect(s.prompt).toBe(earlier.prompt);
      expect(s.output).toBe(earlier.output);
      const first = earlier.logprobs![0]!;
      expect(s.scan.candidates.map((c) => c.token)).toEqual(first.top.map((c) => c.token));
      // Separate float32 runs agree to about 1e-5 in log probability (CPU rounding), and display identically.
      row(s, 1).logprobs.forEach((logprob, i) => expect(Math.abs(logprob - first.top[i]!.logprob!)).toBeLessThan(2e-5));
      row(s, 1).p.forEach((p, i) => expect(percent(p)).toBe(percent(first.top[i]!.p)));
    }
  });

  it("records one seeded draw per temperature and seed, and greedy draws repeat", () => {
    for (const s of scans) {
      expect(s.samples).toHaveLength(manifest.settings.sampleTemperatures.length * manifest.settings.sampleSeeds.length);
      // At 0.2 the top token has over 99.99% at the first step in every scan; all five draws agree with greedy.
      expect(row(s, 0.2).p[0]!).toBeGreaterThan(0.9999);
      expect(s.samples.filter((d) => d.temperature === 0.2).every((d) => d.output === s.output)).toBe(true);
    }
  });

  it("the island gets only recorded numbers", () => {
    for (const s of scans) {
      const view = temperatureView(s);
      expect(view.candidates).toEqual(s.scan.candidates.map((c) => c.token));
      expect(view.rows).toEqual(s.scan.rows.map(({ temperature, p, rest }) => ({ temperature, p, rest })));
    }
  });

  it("the lesson's numbers are the recorded ones", () => {
    const lesson = readFileSync(join(root, "content/lessons/fundamentals/f5-temperature.md"), "utf8");
    const learn = row(scan("f5-temperature-learn"), 1.5);
    expect(percent(learn.p[0]!)).toBe("18%");
    expect(percent(learn.rest)).toBe("72%");
    expect(scan("f5-temperature-learn").scan.candidates[0]!.token).toBe("are");
    expect(lesson).toContain("all the other tokens together get 72%");
    expect(lesson).toContain("“are” still leads with 18%");
    expect(percent(row(scan("f5-temperature-paris"), 1.5).p[0]!)).toBe("95%");
    const { data } = matter(lesson);
    expect(data.figure.number).toBe("4.5");
    expect(data.status).toBe("shipped");
  });
});

describe("F5 wiring", () => {
  it("adds the temperature mechanism with a label and attaches F5 to the atlas", () => {
    expect(MECHANISMS).toContain("temperature");
    expect(MECHANISM_LABELS.temperature).toBe("Temperature and sampling");
    expect(FUNDAMENTALS_COURSES.find((c) => c.id === "sampling")?.lessonIds).toEqual(["f5-temperature"]);
  });
});

describe("temperature scan contract", () => {
  const good = scans[0]!;
  const clone = () => structuredClone(good) as TemperatureScan;

  it("rejects a re-scaled or invented number", () => {
    const changed = clone();
    changed.scan.rows[2]!.p[1] = changed.scan.rows[2]!.p[1]! * 1.01;
    expect(TemperatureScan.safeParse(changed).success).toBe(false);
    const noRest = clone();
    noRest.scan.rows[3]!.rest = 0;
    expect(TemperatureScan.safeParse(noRest).success).toBe(false);
    const reordered = clone();
    reordered.scan.candidates.reverse();
    expect(TemperatureScan.safeParse(reordered).success).toBe(false);
    const edited = { ...clone(), edits: ["Changed a word."] };
    expect(TemperatureScan.safeParse(edited).success).toBe(false);
  });

  it("flags a changed prompt or setting through the request hash", () => {
    expect(scanIntegrityErrors({ ...clone(), prompt: good.prompt + " " })).toHaveLength(1);
    const settings = clone();
    settings.provenance.sampleSeeds = [9, 9, 9, 9, 9];
    expect(scanIntegrityErrors(settings).some((e) => e.includes("request provenance"))).toBe(true);
  });
});

describe("temperature scan capture (offline fixture, not a recording)", () => {
  const directories: string[] = [];
  afterEach(() => { for (const d of directories.splice(0)) rmSync(d, { recursive: true, force: true }); });
  const small = TemperatureScanManifest.parse({
    ...manifest,
    settings: { topLogprobs: 2, temperatures: [0.5, 1], maxOutputTokens: 4, sampleTemperatures: [1], sampleSeeds: [0] },
    jobs: [{ id: "offline-scan", prompt: "Fixture prompt." }],
  });
  /** A three-token vocabulary, computed the same way as the runner. */
  function fakeRaw(request: ScanRequest) {
    const logits = [2, 1, -1];
    const rows = request.temperatures.map((t) => {
      const scaled = logits.map((l) => l / t);
      const max = Math.max(...scaled);
      const normalizer = max + Math.log(scaled.reduce((sum, s) => sum + Math.exp(s - max), 0));
      const logprobs = scaled.map((s) => s - normalizer);
      return { temperature: t, logNormalizer: normalizer, logprobs: logprobs.slice(0, 2), p: logprobs.slice(0, 2).map(Math.exp), rest: Math.exp(logprobs[2]!) };
    });
    return {
      object: "local.temperature_scan", id: "local-offline", model: request.model, revision: request.revision,
      created_at: Date.UTC(2026, 10, 24) / 1000, status: "completed", chat_template_prompt: "fixture",
      runtime: { transformers: "x", torch: "y", dtype: request.dtype, device: "cpu", decoding: "fixture", chat_template: "fixture" },
      vocabulary_size: 3,
      candidates: [{ token: "A", bytes: [65], logit: 2 }, { token: "B", bytes: [66], logit: 1 }],
      rows,
      greedy: { output: "A", finish: "stop" },
      samples: [{ temperature: 1, seed: 0, bytes: [66], finish: "stop", output: "B" }],
    };
  }

  it("writes a receipt, the raw response and a valid record, then refuses to overwrite", async () => {
    const dir = mkdtempSync(join(tmpdir(), "tsa-scan-"));
    directories.push(dir);
    const record = await captureScan(dir, small, small.jobs[0]!, async (request) => fakeRaw(request));
    expect(scanIntegrityErrors(record)).toEqual([]);
    expect(JSON.parse(readFileSync(join(dir, ".recordings/receipts/offline-scan.json"), "utf8")).state).toBe("complete");
    expect(existsSync(join(dir, ".recordings/raw/offline-scan.json"))).toBe(true);
    expect(existsSync(join(dir, "content/recorded/temperature-scans/offline-scan.json"))).toBe(true);
    await expect(captureScan(dir, small, small.jobs[0]!, async (request) => fakeRaw(request))).rejects.toThrow(/already exists/);
  });

  it("keeps a needs-review receipt when the runner reports a different model", async () => {
    const dir = mkdtempSync(join(tmpdir(), "tsa-scan-"));
    directories.push(dir);
    await expect(captureScan(dir, small, small.jobs[0]!, async (request) => ({ ...fakeRaw(request), model: "other/model" })))
      .rejects.toThrow(/No automatic retry/);
    expect(JSON.parse(readFileSync(join(dir, ".recordings/receipts/offline-scan.json"), "utf8")).state).toBe("needs-review");
    expect(existsSync(join(dir, "content/recorded/temperature-scans/offline-scan.json"))).toBe(false);
  });

  it("hashes the whole request, so the conversion is stable", () => {
    const request = scanRequest("Fixture prompt.", small.target, small.settings);
    const a = convertScan("offline-scan", "Fixture prompt.", request, fakeRaw(request), new Date("2026-11-24T00:00:00Z"));
    const b = convertScan("offline-scan", "Fixture prompt.", request, fakeRaw(request), new Date("2026-11-24T00:00:00Z"));
    expect(a).toEqual(b);
  });
});
