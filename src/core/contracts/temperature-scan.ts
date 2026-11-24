/**
 * A temperature scan (F5): one forward pass of a pinned local model, and the
 * exact next-token distribution it implies at several temperatures.
 *
 * Temperature divides every score (logit) before the softmax:
 *   p_T(token) = exp(logit / T) / Σ over the whole vocabulary of exp(logit / T)
 * A top-5 list alone can't be re-scaled to another temperature, because the
 * other tokens' scores are unknown. So the recorder computes every temperature
 * itself, in float64 over the whole vocabulary, and stores the exact remaining
 * probability (`rest`). The browser only displays these numbers.
 *
 * Additive to the recording contracts: RecordedOutput is unchanged. The shape
 * deliberately repeats the fields ProvenanceCard shows (model, date, prompt,
 * output, edits, provenance), so a scan renders through the same card.
 */
import { z } from "zod";
import { Id, IsoDate } from "./vocab";

const Sha256 = z.string().regex(/^[a-f0-9]{64}$/);
const Byte = z.number().int().min(0).max(255);
/** Recorded scores are float32 values printed as float64. */
const CLOSE = 1e-9;

export const ScanCandidate = z.strictObject({
  token: z.string(),
  /** The token's exact bytes; absent for a special token such as the end-of-reply marker. */
  bytes: z.array(Byte).optional(),
  /** The model's raw score for this token, before any temperature. */
  logit: z.number(),
});

export const ScanRow = z.strictObject({
  temperature: z.number().positive().max(2),
  /** log Σ exp(logit / T) over the whole vocabulary, computed in float64. */
  logNormalizer: z.number(),
  /** One per candidate, in the same order: logit / T − logNormalizer. */
  logprobs: z.array(z.number().max(0)),
  /** One per candidate: exp(logprob). */
  p: z.array(z.number().min(0).max(1)),
  /** The exact probability of every token not listed, summed by the recorder. */
  rest: z.number().min(0).max(1),
});

export const ScanSample = z.strictObject({
  temperature: z.number().positive().max(2),
  /** The seed of the random generator for this draw. */
  seed: z.number().int().min(0),
  output: z.string(),
  /** The reply's exact bytes. `output` decodes them, with U+FFFD for a cut-off character. */
  bytes: z.array(Byte),
  finish: z.enum(["stop", "length"]),
});

export const ScanProvenance = z.strictObject({
  provider: z.literal("local"),
  endpoint: z.literal("transformers"),
  modelRevision: z.string().regex(/^[a-f0-9]{40}$/),
  modelDtype: z.enum(["float32", "bfloat16"]),
  runtime: z.string().min(1),
  responseId: z.string().min(1),
  requestedModel: z.string().min(1),
  recordedAt: z.iso.datetime(),
  requestSha256: Sha256,
  rawResponseSha256: Sha256,
  sourceOutputSha256: Sha256,
  outputSha256: Sha256,
  /** For the greedy reply and each sample. */
  maxOutputTokens: z.number().int().positive(),
  /** How many candidates are listed by name. */
  topLogprobs: z.number().int().min(1).max(20),
  /** The temperatures computed from the one forward pass. */
  temperatures: z.array(z.number().positive().max(2)).min(1).max(10),
  sampleTemperatures: z.array(z.number().positive().max(2)).max(4),
  sampleSeeds: z.array(z.number().int().min(0)).max(10),
});

export const TemperatureScan = z.strictObject({
  id: Id,
  model: z.string().min(1),
  date: IsoDate,
  prompt: z.string().min(1),
  /** The greedy reply (temperature 0: always the top token), as in F3. */
  output: z.string(),
  /** A scan is never edited; probabilities would no longer describe the text. */
  edits: z.array(z.string()).max(0).default([]),
  scan: z.strictObject({
    /** Number of scores the model produced (its output vocabulary). */
    vocabularySize: z.number().int().positive(),
    /** The top candidates by score, highest first. The order holds at every temperature. */
    candidates: z.array(ScanCandidate).min(1).max(20),
    rows: z.array(ScanRow).min(1).max(10),
  }),
  samples: z.array(ScanSample).max(40),
  provenance: ScanProvenance,
}).superRefine((record, ctx) => {
  const { candidates, rows, vocabularySize } = record.scan;
  const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
  if (vocabularySize <= candidates.length) issue(["scan", "vocabularySize"], "The vocabulary must be larger than the listed candidates.");
  candidates.forEach((candidate, i) => {
    if (i > 0 && candidate.logit > candidates[i - 1]!.logit) issue(["scan", "candidates", i], "Candidates must be listed highest score first.");
  });
  const keys = candidates.map((c) => (c.bytes ? JSON.stringify(c.bytes) : c.token));
  if (new Set(keys).size !== keys.length) issue(["scan", "candidates"], "Duplicate candidate token.");
  const temperatures = rows.map((row) => row.temperature);
  if (JSON.stringify(temperatures) !== JSON.stringify(record.provenance.temperatures)) {
    issue(["scan", "rows"], "Rows must match the requested temperatures, in order.");
  }
  rows.forEach((row, r) => {
    if (r > 0 && row.temperature <= rows[r - 1]!.temperature) issue(["scan", "rows", r], "Temperatures must increase.");
    if (row.logprobs.length !== candidates.length || row.p.length !== candidates.length) {
      issue(["scan", "rows", r], "Each row needs one value per candidate.");
      return;
    }
    row.logprobs.forEach((logprob, i) => {
      // The softmax at temperature T, from the stored score and normalizer.
      const expected = candidates[i]!.logit / row.temperature - row.logNormalizer;
      if (Math.abs(logprob - expected) > CLOSE * Math.max(1, Math.abs(expected))) {
        issue(["scan", "rows", r, "logprobs", i], "Log probability must equal logit / T − logNormalizer.");
      }
      if (Math.abs(Math.exp(logprob) - row.p[i]!) > 1e-12) issue(["scan", "rows", r, "p", i], "Probability must equal exp(logprob).");
    });
    const total = row.p.reduce((sum, p) => sum + p, 0) + row.rest;
    if (Math.abs(total - 1) > CLOSE) issue(["scan", "rows", r, "rest"], "Listed probabilities plus the rest must add to one.");
  });
  record.samples.forEach((sample, i) => {
    if (!record.provenance.sampleTemperatures.includes(sample.temperature) || !record.provenance.sampleSeeds.includes(sample.seed)) {
      issue(["samples", i], "A sample must use a requested temperature and seed.");
    }
    if (new TextDecoder().decode(Uint8Array.from(sample.bytes)) !== sample.output) issue(["samples", i, "output"], "Sample text must decode its bytes.");
  });
  if (record.samples.length !== record.provenance.sampleTemperatures.length * record.provenance.sampleSeeds.length) {
    issue(["samples"], "Record one sample per requested temperature and seed.");
  }
});
export type TemperatureScan = z.infer<typeof TemperatureScan>;
export const TemperatureScanFile = z.array(TemperatureScan).length(1);
