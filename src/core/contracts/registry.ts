/**
 * Source registry, glossary terms and recorded model outputs (WP1.3).
 */
import { z } from "zod";
import { Confidence, Id, IsoDate } from "./vocab";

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

/** A model output recorded once by the pipeline and served as data. */
export const RecordedOutput = z.strictObject({
  id: Id,
  model: z.string().min(1),
  date: IsoDate,
  prompt: z.string().min(1),
  output: z.string(),
  /** Every manual edit we made, in plain words. Shown by the provenance card. */
  edits: z.array(z.string()).default([]),
  /** Next-token probabilities, where the figure needs them. */
  logprobs: z
    .array(z.strictObject({ token: z.string(), top: z.array(z.strictObject({ token: z.string(), p: z.number().min(0).max(1) })) }))
    .optional(),
});
export type RecordedOutput = z.infer<typeof RecordedOutput>;

/** A model's answer to one of our factual checks, for the calibration overlay. */
export const ModelCheckAnswer = z.strictObject({
  checkId: Id,
  model: z.string().min(1),
  date: IsoDate,
  answer: z.unknown(),
  confidence: Confidence,
  correct: z.boolean(),
});
export type ModelCheckAnswer = z.infer<typeof ModelCheckAnswer>;
