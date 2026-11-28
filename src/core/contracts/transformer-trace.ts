import { z } from "zod";

const token = z.object({ id: z.number().int().nonnegative(), text: z.string() });
const vector = z.array(z.number());

export const TransformerTrace = z.object({
  id: z.string(),
  model: z.string(),
  date: z.iso.date(),
  prompt: z.string(),
  output: z.string(),
  edits: z.array(z.string()).length(0),
  trace: z.object({
    vocabularySize: z.number().int().positive(),
    layers: z.number().int().positive(),
    vectorWidth: z.number().int().positive(),
    tokens: z.array(token).min(1),
    embeddings: z.array(vector),
    mlp: z.array(vector),
    attention: z.array(z.object({
      layer: z.number().int().positive(),
      head: z.number().int().positive(),
      weights: z.array(vector),
    })).min(1),
    candidates: z.array(token.extend({ logit: z.number(), probability: z.number().min(0).max(1) })).min(1),
  }),
  capture: z.object({
    revision: z.string().regex(/^[a-f0-9]{40}$/),
    capturedAt: z.iso.datetime({ offset: true }),
    runtime: z.string(),
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
  }),
});

export type TransformerTrace = z.infer<typeof TransformerTrace>;
