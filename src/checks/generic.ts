/**
 * The generic check types every section can use (WP1.3).
 * Section-specific types live next to this file and are listed in ./index.ts.
 */
import { z } from "zod";
import { registerCheckType } from "../core/contracts/checks";

export const MultipleChoicePayload = z
  .strictObject({
    options: z.array(z.string().min(1)).min(2).max(4),
    /** Index into `options`. */
    answer: z.number().int().min(0),
  })
  .refine((p) => p.answer < p.options.length, { message: "`answer` must index into `options`", path: ["answer"] });

export const SortPayload = z
  .strictObject({
    bins: z.array(z.string().min(1)).min(2).max(4),
    items: z.array(z.strictObject({ label: z.string().min(1), bin: z.number().int().min(0) })).min(2),
  })
  .refine((p) => p.items.every((item) => item.bin < p.bins.length), {
    message: "every item's `bin` must index into `bins`",
    path: ["items"],
  });

export const TapToMarkPayload = z
  .strictObject({
    /** The passage, pre-split into segments the learner can tap. */
    segments: z.array(z.string()).min(2),
    /** Indexes of the segments that should be marked. */
    answer: z.array(z.number().int().min(0)).min(1),
  })
  .refine((p) => p.answer.every((i) => i < p.segments.length), {
    message: "every `answer` index must point at a segment",
    path: ["answer"],
  });

export const SpotTheMisconceptionPayload = z
  .strictObject({
    /** A classmate's almost-right explanation, split into tappable sentences or clauses. */
    segments: z.array(z.string().trim().min(1)).min(2).max(9),
    /** Index of the wrong assumption. */
    wrong: z.number().int().min(0),
    /** The corrected version of that segment. */
    fix: z.string().trim().min(1),
  })
  .refine((p) => new Set(p.segments).size === p.segments.length, {
    message: "each sentence or claim must be distinct",
    path: ["segments"],
  })
  .refine((p) => p.wrong < p.segments.length, { message: "`wrong` must index into `segments`", path: ["wrong"] });

export const RulingPayload = z.strictObject({
  /** The calls a learner can make. None is "right". */
  options: z.array(z.string().min(1)).min(2).max(4),
  /** Optional new evidence shown after the first call, before the final one. */
  newEvidence: z.string().optional(),
});

registerCheckType({
  type: "multiple-choice",
  grading: "factual",
  payload: MultipleChoicePayload,
  description: "Pick one of 2–4 options.",
});
registerCheckType({
  type: "sort",
  grading: "factual",
  payload: SortPayload,
  description: "Tap each item, then tap the bin it belongs in.",
});
registerCheckType({
  type: "tap-to-mark",
  grading: "factual",
  payload: TapToMarkPayload,
  description: "Tap the parts of a passage that match the prompt (fact-checking, redaction).",
});
registerCheckType({
  type: "spot-the-misconception",
  grading: "factual",
  payload: SpotTheMisconceptionPayload,
  description: "Tap the wrong assumption in a classmate's almost-right explanation.",
});
registerCheckType({
  type: "ruling",
  grading: "ethics",
  payload: RulingPayload,
  description: "Make a call through the Five Lenses; see the real outcome and the strongest counter-argument.",
});
