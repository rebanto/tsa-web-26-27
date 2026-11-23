import { z } from "zod";
import { Confidence, Id, IsoDate } from "./vocab";

const captureFields = {
  checkId: Id,
  date: IsoDate,
  prompt: z.string().min(1),
  rawReply: z.string(),
  finishReason: z.enum(["stop", "length"]),
};

export const ModelCheckAnswer = z.discriminatedUnion("status", [
  z.strictObject({
    ...captureFields,
    status: z.literal("parsed"),
    option: z.number().int().nonnegative(),
    confidence: Confidence,
    correct: z.boolean(),
  }),
  z.strictObject({ ...captureFields, status: z.literal("unparsed") }),
]);
export type ModelCheckAnswer = z.infer<typeof ModelCheckAnswer>;

export const ModelAnswerCapture = z.strictObject({
  model: z.literal("Qwen/Qwen2.5-7B-Instruct"),
  revision: z.literal("a09a35458c702b33eeacc393d103063234e8bc28"),
  dtype: z.literal("bfloat16"),
  temperature: z.literal(0),
  answers: ModelCheckAnswer.array(),
  omitted: z.strictObject({
    checkId: Id,
    question: z.string().min(1),
    reason: z.string().min(1),
  }).array(),
}).superRefine(({ answers, omitted }, ctx) => {
  const seen = new Set<string>();
  for (const { checkId } of [...answers, ...omitted]) {
    if (seen.has(checkId)) ctx.addIssue({ code: "custom", message: `Duplicate model check ID: ${checkId}` });
    seen.add(checkId);
  }
});
export type ModelAnswerCapture = z.infer<typeof ModelAnswerCapture>;
