/**
 * Source registry, glossary terms and recorded model outputs (WP1.3).
 */
import { z } from "zod";
import { Id, IsoDate } from "./vocab";

export const SOURCE_KINDS = [
  "book",
  "article",
  "paper",
  "web",
  "case",
  "dataset",
  "image",
  "audio",
  "video",
  "software",
  "font",
] as const;

/**
 * One cited source. Every outside image, font, library, quote and study goes
 * here the day it's used (missing citations cost 20%). The References page and
 * every margin note read from these files, so they can't drift apart.
 */
export const Source = z
  .strictObject({
    id: Id,
    kind: z.enum(SOURCE_KINDS),
    title: z.string().min(1),
    authors: z.array(z.string().min(1)).default([]),
    /** Exact names of group authors, when explicitly classified for short citations. */
    organizationAuthors: z.array(z.string().min(1)).optional(),
    year: z.number().int().optional(),
    /** Journal, publisher, site or court. */
    container: z.string().optional(),
    url: z.url().optional(),
    accessed: IsoDate.optional(),
    /** For tool facts and anything that goes stale. */
    checkedOn: IsoDate.optional(),
    /** Lesson ids, or "site" for site-wide use (fonts, libraries). */
    usedIn: z.array(z.string()).default([]),
    license: z.string().optional(),
    /** False until a teammate has opened the source and checked every field. */
    verified: z.boolean(),
    note: z.string().optional(),
  })
  .superRefine((source, ctx) => {
    if (source.organizationAuthors?.some((author) => !source.authors.includes(author))) {
      ctx.addIssue({ code: "custom", path: ["organizationAuthors"], message: "Group authors must match names in authors." });
    }
    if ((source.kind === "web" || source.kind === "software" || source.kind === "font") && !source.url) {
      ctx.addIssue({ code: "custom", path: ["url"], message: `A ${source.kind} source needs a \`url\`.` });
    }
    if (source.url && source.kind === "web" && !source.accessed) {
      ctx.addIssue({ code: "custom", path: ["accessed"], message: "A web source needs an `accessed` date." });
    }
  });
export type Source = z.infer<typeof Source>;
export const SourceFile = z.array(Source);

export const GlossaryTerm = z.strictObject({
  term: z.string().min(1),
  short: z.string().min(1),
  long: z.string().optional(),
  seeAlso: z.array(z.string()).default([]),
  lessons: z.array(Id).default([]),
});
export type GlossaryTerm = z.infer<typeof GlossaryTerm>;
export const GlossaryFile = z.array(GlossaryTerm);

const Sha256 = z.string().regex(/^[a-f0-9]{64}$/);
const Bytes = z.array(z.number().int().min(0).max(255));

/** API probabilities remain absolute; a top-k list is not the whole distribution. */
const TokenCandidate = z.strictObject({
  token: z.string(),
  p: z.number().min(0).max(1),
  bytes: Bytes.optional(),
  logprob: z.number().max(0).optional(),
}).refine((candidate) => candidate.logprob === undefined || Math.abs(Math.exp(candidate.logprob) - candidate.p) < 1e-8,
  { message: "Probability must equal exp(logprob); do not normalize the displayed candidates." });

const TokenProbabilities = z.strictObject({
  token: z.string(),
  bytes: Bytes.optional(),
  logprob: z.number().max(0).optional(),
  top: z.array(TokenCandidate).min(1).max(20),
}).superRefine((position, ctx) => {
  if (position.top.reduce((sum, candidate) => sum + candidate.p, 0) > 1 + 1e-6) {
    ctx.addIssue({ code: "custom", path: ["top"], message: "Candidate probabilities exceed one." });
  }
  const seen = new Set<string>();
  for (const candidate of position.top) {
    const key = candidate.bytes ? JSON.stringify(candidate.bytes) : candidate.token;
    if (seen.has(key)) ctx.addIssue({ code: "custom", path: ["top"], message: "Duplicate candidate token." });
    seen.add(key);
  }
});

export const RecordingProvenance = z.strictObject({
  /** `openai`: the paid Responses API. `local`: an open-weights model run on our own computer, for free. */
  provider: z.enum(["openai", "local"]),
  endpoint: z.enum(["responses", "transformers"]),
  /** Local captures pin the exact model weights (a Hugging Face commit). */
  modelRevision: z.string().regex(/^[a-f0-9]{40}$/).optional(),
  /** The number format the local weights ran in, when the manifest chose it. Older float32 captures omit it. */
  modelDtype: z.enum(["float32", "bfloat16"]).optional(),
  /** Local captures name the software that ran the model. */
  runtime: z.string().min(1).optional(),
  responseId: z.string().min(1),
  requestedModel: z.string().min(1),
  recordedAt: z.iso.datetime(),
  requestSha256: Sha256,
  rawResponseSha256: Sha256,
  sourceOutputSha256: Sha256,
  outputSha256: Sha256,
  maxOutputTokens: z.number().int().positive(),
  topLogprobs: z.number().int().min(0).max(20),
  temperature: z.number().min(0).max(2).optional(),
}).superRefine((provenance, ctx) => {
  const local = provenance.provider === "local";
  if (local !== (provenance.endpoint === "transformers")) {
    ctx.addIssue({ code: "custom", path: ["endpoint"], message: "Local captures use the transformers endpoint; OpenAI captures use responses." });
  }
  if (!local && provenance.modelDtype) {
    ctx.addIssue({ code: "custom", path: ["modelDtype"], message: "Only local captures choose a weight number format." });
  }
  if (local && (!provenance.modelRevision || !provenance.runtime)) {
    ctx.addIssue({ code: "custom", path: ["modelRevision"], message: "Local captures must pin the model revision and name the runtime." });
  }
});

/** A model output recorded once by the pipeline and served as data. */
export const RecordedOutput = z.strictObject({
  id: Id,
  model: z.string().min(1),
  date: IsoDate,
  prompt: z.string().min(1),
  /** The system message sent before the prompt, when the capture used one. */
  system: z.string().min(1).optional(),
  output: z.string(),
  /** Every manual edit we made, in plain words. Shown by the provenance card. */
  edits: z.array(z.string()).default([]),
  /** Next-token probabilities, where the figure needs them. */
  logprobs: z.array(TokenProbabilities).min(1).optional(),
  /** Optional for legacy fixtures; new pipeline captures always include it. */
  provenance: RecordingProvenance.optional(),
}).superRefine((record, ctx) => {
  if (record.edits.length > 0 && record.logprobs) {
    ctx.addIssue({ code: "custom", path: ["logprobs"], message: "Edited output cannot retain probabilities from the original text." });
  }
  if (record.provenance && record.provenance.sourceOutputSha256 !== record.provenance.outputSha256 && record.edits.length === 0) {
    ctx.addIssue({ code: "custom", path: ["edits"], message: "Changed output needs an edit explanation." });
  }
  if (record.logprobs?.some((position) => position.bytes !== undefined) && record.logprobs.some((position) => position.bytes === undefined)) {
    ctx.addIssue({ code: "custom", path: ["logprobs"], message: "Supply token bytes for every position or omit them throughout a legacy recording." });
  }
  if (record.logprobs?.every((position) => position.bytes !== undefined)) {
    const bytes = Uint8Array.from(record.logprobs.flatMap((position) => position.bytes!));
    const expected = new TextEncoder().encode(record.output);
    if (bytes.length !== expected.length || bytes.some((byte, index) => byte !== expected[index])) {
      ctx.addIssue({ code: "custom", path: ["logprobs"], message: "Token bytes do not reconstruct the displayed output." });
    }
  }
});
export type RecordedOutput = z.infer<typeof RecordedOutput>;
