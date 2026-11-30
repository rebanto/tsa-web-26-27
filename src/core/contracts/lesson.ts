/**
 * The lesson content file contract (WP1.3).
 *
 * A lesson is a Markdown file in `content/lessons/<section>/` whose YAML
 * frontmatter matches `LessonFrontmatter`, and whose body is the human-written
 * prose. The philosophy fields are required (docs/webmaster/philosophy.md,
 * "How the philosophy is enforced"):
 * - `predict`: required for experiments, optional for other interaction shapes
 * - `takeaway`: How it works / So
 * - Fundamentals: `mechanisms` taught; Tools and Ethics: `because` (traced to)
 * - an in-browser demo must have a `How this works` panel
 * Cross-lesson rules (e.g. `because` must point at a *shipped* mechanism) live
 * in ../validate.ts.
 */
import { z } from "zod";
import { Check } from "./checks";
import { Id, MechanismId, Section } from "./vocab";

export const COMPOSITIONS = [
  "reveal-a-split",
  "matched-pair",
  "tap-to-mark",
  "drag-a-threshold",
  "case-fold",
  "annotated-specimen",
] as const;
export const Composition = z.enum(COMPOSITIONS);
export type Composition = z.infer<typeof Composition>;

/** The learning job, independent of the visual composition used to present it. */
export const Interaction = z.enum(["explore", "experiment", "investigate", "compare", "judge", "build"]);

/**
 * The `How this works` panel: the real code or math a demo runs, never a
 * simplified fake. Structured so it renders without a Markdown parser.
 */
export const HowItWorks = z.strictObject({
  /** One sentence above the details. */
  summary: z.string().min(1),
  blocks: z
    .array(
      z.union([
        z.strictObject({ text: z.string().min(1) }),
        z.strictObject({ code: z.string().min(1), lang: z.string().optional(), caption: z.string().optional() }),
      ]),
    )
    .min(1),
});
export type HowItWorks = z.infer<typeof HowItWorks>;

export const Figure = z
  .strictObject({
    /** Spec figure number, e.g. "4.2". */
    number: z.string().regex(/^\d+\.\d+$/),
    title: z.string().min(1),
    interaction: Interaction,
    /** One of the six shared compositions, or `custom` for a flagship's own component. */
    composition: z.union([Composition, z.literal("custom")]),
    /** Required when `composition` is `custom`: the component name under src/figures/. */
    component: z.string().optional(),
    /** True when the figure runs a real mechanism in the browser (tokenizer, classifier, ELIZA...). */
    demo: z.boolean(),
    /** Required for every demo. */
    howItWorks: HowItWorks.optional(),
    /** Composition- or component-specific data. Validated by the component. */
    config: z.record(z.string(), z.unknown()).default({}),
  })
  .superRefine((figure, ctx) => {
    if (figure.composition === "custom" && !figure.component) {
      ctx.addIssue({ code: "custom", path: ["component"], message: "A `custom` figure must name its `component`." });
    }
    if (figure.demo && !figure.howItWorks) {
      ctx.addIssue({
        code: "custom",
        path: ["howItWorks"],
        message: "Every in-browser demo needs a `How this works` panel (`howItWorks`) showing its real code or math.",
      });
    }
  });
export type Figure = z.infer<typeof Figure>;

export const Takeaway = z.strictObject({
  /** The mechanism in one sentence. Human-written. */
  howItWorks: z.string().min(1),
  /** What it means for you, in one sentence. Human-written. */
  so: z.string().min(1),
  sources: z.array(Id).default([]),
});

export const LessonFrontmatter = z
  .strictObject({
    id: Id,
    section: Section,
    order: z.number().int().positive(),
    title: z.string().min(1),
    status: z.enum(["draft", "shipped"]),
    /** An experiment's opening prediction; optional elsewhere. */
    predict: z.string().min(1).optional(),
    /**
     * Tap-to-choose answers for `predict`. Each choice branches to its own
     * short reply (never graded; the figure is how you find out).
     */
    predictChoices: z
      .array(z.strictObject({ label: z.string().min(1), reply: z.string().min(1) }))
      .min(2)
      .max(4)
      .optional(),
    takeaway: Takeaway,
    /** Fundamentals only: mechanism ids this lesson teaches. */
    mechanisms: z.array(MechanismId).optional(),
    /** Tools and Ethics: mechanism ids this lesson traces back to (`Why it happens ←`). */
    because: z.array(MechanismId).optional(),
    /**
     * Mechanisms a learner should know before this lesson (the adaptive
     * engine's prerequisite graph). Tools and Ethics also depend on `because`.
     */
    requires: z.array(MechanismId).default([]),
    /** `stretch` lessons are math-heavy extras the engine adds only when they fit the learner. */
    level: z.enum(["core", "stretch"]).default("core"),
    figure: Figure,
    checks: z.array(Check).min(1),
    sources: z.array(Id).default([]),
    /** Glossary terms this lesson marks with <Term>. */
    terms: z.array(z.string()).default([]),
  })
  .superRefine((lesson, ctx) => {
    if (lesson.predictChoices && !lesson.predict) {
      ctx.addIssue({ code: "custom", path: ["predictChoices"], message: "`predictChoices` needs a `predict` question." });
    }
    if (lesson.figure.interaction === "experiment" && !lesson.predict) {
      ctx.addIssue({ code: "custom", path: ["predict"], message: "An experiment needs a `predict` prompt before it runs." });
    }
    if (lesson.section === "fundamentals") {
      if (!lesson.mechanisms || lesson.mechanisms.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["mechanisms"],
          message: "A Fundamentals lesson must declare the `mechanisms` it teaches.",
        });
      }
    } else {
      if (lesson.mechanisms) {
        ctx.addIssue({
          code: "custom",
          path: ["mechanisms"],
          message: "Only Fundamentals lessons teach mechanisms. Use `because` to trace back to one.",
        });
      }
      if (!lesson.because || lesson.because.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["because"],
          message: "Tools and Ethics lessons must trace back to a mechanism with `because` (the `Why it happens ←` link).",
        });
      }
    }

    if (lesson.status === "shipped" && lesson.checks.length < 2) {
      ctx.addIssue({ code: "custom", path: ["checks"], message: "A shipped lesson needs 2 checks." });
    }

    const ids = new Set<string>();
    lesson.checks.forEach((check, i) => {
      if (ids.has(check.id)) {
        ctx.addIssue({ code: "custom", path: ["checks", i, "id"], message: `Duplicate check id "${check.id}".` });
      }
      ids.add(check.id);
    });
  });
export type LessonFrontmatter = z.infer<typeof LessonFrontmatter>;
