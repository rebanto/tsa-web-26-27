/**
 * Placement items (content/placement.yaml): the short quiz at the end of the
 * intake (/start/). They are separate from lesson checks on purpose, so the
 * placement round can never show a lesson's answer before its first scored try.
 * An item never earns XP and never completes a lesson; it only moves the
 * engine's estimate for its mechanism.
 */
import { z } from "zod";
import { Id, MechanismId } from "./vocab";

export const PlacementItem = z
  .strictObject({
    id: Id,
    mechanism: MechanismId,
    /** 1 = a first-week idea, 3 = needs the lesson's details. The round picks easier items first. */
    difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    prompt: z.string().min(1),
    options: z.array(z.string().min(1)).min(2).max(4),
    answer: z.number().int().min(0),
    /** Shown after the answer. Human-written. */
    explanation: z.string().min(1),
    sources: z.array(Id).default([]),
  })
  .refine((item) => item.answer < item.options.length, { message: "`answer` must index into `options`", path: ["answer"] });
export type PlacementItem = z.infer<typeof PlacementItem>;
export const PlacementFile = z.array(PlacementItem);
