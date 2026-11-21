/**
 * Check records and the check-type registry.
 *
 * Every check has a `type`. The registry says, for each type, whether it is
 * graded (`factual`: there is a right answer) or not (`ethics`: a ruling), and
 * what its `payload` looks like. New types (e.g. the probe deck in WP4) are
 * registered from `src/checks/`, without editing this file.
 *
 * Philosophy rules enforced here (docs/webmaster/philosophy.md):
 * - every factual check is wrapped in the confidence dial (`confidence: true`)
 * - ethics rulings never use the dial and always carry outcome, lenses and the
 *   strongest counter-argument; they are never graded right or wrong
 */
import { z } from "zod";
import { Id, IsoDate, Lens } from "./vocab";

export type Grading = "factual" | "ethics";

export interface CheckTypeDefinition<P extends z.ZodType = z.ZodType> {
  type: string;
  grading: Grading;
  /** Shape of `payload` for this type. */
  payload: P;
  /** One line for CONTRIBUTING and the dev component page. */
  description: string;
}

const registry = new Map<string, CheckTypeDefinition>();

export function registerCheckType<P extends z.ZodType>(def: CheckTypeDefinition<P>): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(def.type)) {
    throw new Error(`Check type "${def.type}" must be kebab-case.`);
  }
  const existing = registry.get(def.type);
  if (existing && existing !== def) {
    throw new Error(`Check type "${def.type}" is already registered.`);
  }
  registry.set(def.type, def);
}

export function getCheckType(type: string): CheckTypeDefinition | undefined {
  return registry.get(type);
}

export function listCheckTypes(): CheckTypeDefinition[] {
  return [...registry.values()];
}

/** Fields every check has, regardless of type. */
const CheckBase = z.strictObject({
  id: Id,
  type: z.string(),
  /** Optional topic tag (the spec's `theme`). */
  theme: z.string().optional(),
  prompt: z.string().min(1),
  payload: z.unknown(),
  /** Why the answer is what it is (factual) or what to weigh (ethics). Human-written. */
  explanation: z.string().min(1),
  sources: z.array(Id).default([]),
  /** Set when a recorded model output is part of the check. Both or neither. */
  model: z.string().optional(),
  date: IsoDate.optional(),
  /** Factual checks must be wrapped in the confidence dial. */
  confidence: z.literal(true).optional(),
  /** Ethics rulings only. */
  outcome: z.string().optional(),
  lenses: z.array(Lens).optional(),
  counterArgument: z.string().optional(),
});

export const Check = CheckBase.superRefine((check, ctx) => {
  const def = registry.get(check.type);
  if (!def) {
    ctx.addIssue({
      code: "custom",
      path: ["type"],
      message: `Unknown check type "${check.type}". Register it in src/checks/.`,
    });
    return;
  }

  const payload = def.payload.safeParse(check.payload);
  if (!payload.success) {
    for (const issue of payload.error.issues) {
      ctx.addIssue({ code: "custom", path: ["payload", ...issue.path.map(String)], message: issue.message });
    }
  }

  if ((check.model === undefined) !== (check.date === undefined)) {
    ctx.addIssue({
      code: "custom",
      path: ["model"],
      message: "A check that involves a model needs both `model` and `date`.",
    });
  }

  if (def.grading === "factual") {
    if (check.confidence !== true) {
      ctx.addIssue({
        code: "custom",
        path: ["confidence"],
        message:
          "Factual checks must use the confidence dial: add `confidence: true` (philosophy.md, 'The confidence dial measures understanding').",
      });
    }
    for (const field of ["outcome", "lenses", "counterArgument"] as const) {
      if (check[field] !== undefined) {
        ctx.addIssue({ code: "custom", path: [field], message: `\`${field}\` is only for ethics rulings.` });
      }
    }
  } else {
    if (check.confidence !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["confidence"],
        message: "Ethics rulings never use the confidence dial: there is no right answer to be sure about.",
      });
    }
    if (!check.outcome) {
      ctx.addIssue({ code: "custom", path: ["outcome"], message: "Ethics rulings need the real `outcome`." });
    }
    if (!check.lenses || check.lenses.length === 0) {
      ctx.addIssue({ code: "custom", path: ["lenses"], message: "Ethics rulings need at least one of the Five Lenses." });
    }
    if (!check.counterArgument) {
      ctx.addIssue({
        code: "custom",
        path: ["counterArgument"],
        message: "Ethics rulings need the strongest `counterArgument`.",
      });
    }
  }
});

export type Check = z.infer<typeof Check>;
