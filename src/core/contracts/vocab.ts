/**
 * Fixed vocabularies shared by every contract.
 *
 * Mechanism ids are frozen at contract freeze (WP1.3) so Tools and Ethics
 * lessons can reference them before the Fundamentals lessons that teach them
 * have shipped. Adding one (e.g. `context-window` for the P1 lesson F4, `temperature` for F5, `neurons-weights` for F7) is a
 * contract change: it needs the platform reviewer.
 * See docs/webmaster/philosophy.md#the-mechanism-map.
 */
import { z } from "zod";

export const SECTIONS = ["fundamentals", "tools", "ethics"] as const;
export const Section = z.enum(SECTIONS);
export type Section = z.infer<typeof Section>;

export const PUZZLE_TYPES = ["fact-check", "citation-check", "prompt-surgery", "injection-hunt", "verify", "context-budget", "token-lab", "data-audit", "privacy-triage", "trace-steps"] as const;
/** Families retired in the skill-based redesign. Old saved attempts still parse. */
export const RETIRED_PUZZLE_TYPES = ["prediction", "debugging", "prompt-repair", "hallucination", "model-behavior"] as const;
export const CurrentPuzzleType = z.enum(PUZZLE_TYPES);
export const PuzzleType = z.enum([...PUZZLE_TYPES, ...RETIRED_PUZZLE_TYPES]);
export type PuzzleType = z.infer<typeof PuzzleType>;

/** The sub-question each section answers. One source for every subtitle. */
export const SECTION_INFO: Record<Section, { name: string; question: string; role: string }> = {
  fundamentals: {
    name: "Fundamentals",
    question: "How does AI work?",
    role: "mechanism",
  },
  tools: {
    name: "Tools & Techniques",
    question: "How can you use AI at school?",
    role: "application",
  },
  ethics: {
    name: "Ethics",
    question: "How does AI affect people?",
    role: "consequence",
  },
};

export const MECHANISMS = [
  "rules-vs-learned",
  "learning-from-data",
  "convolution",
  "tokens",
  "next-token-probability",
  "context-window",
  "temperature",
  "path-search",
  "neurons-weights",
  "k-means",
  "error-types",
  "embeddings",
  "activations",
  "loss-landscape",
  "depth",
  "backpropagation",
  "transformer",
  "attention",
  "reply-probability",
  "linear-regression",
  "logistic-regression",
  "decision-trees",
  "nearest-neighbors",
  "regularization",
  "perceptron-learning",
  "training-labels",
  "conditional-probability",
  "training-vs-inference",
  "pixel-values",
  "image-distance",
  "box-overlap",
  "hierarchical-clustering",
  "anomaly-detection",
  "reward-policy",
  "exploration-exploitation",
  "heuristics",
  "planning",
  "game-search",
  "validation",
  "overfitting",
  "data-leakage",
  "robustness",
] as const;
export const MechanismId = z.enum(MECHANISMS);
export type MechanismId = z.infer<typeof MechanismId>;

/**
 * The learner profile vocabularies (the adaptive engine's intake, /start/).
 * Pathways reuse the Careers lab interest groups, so a pathway always has
 * sourced careers and AI + X fields behind it.
 */
export const PATHWAYS = ["code", "science", "create", "business", "law", "build", "teach", "undecided"] as const;
export const Pathway = z.enum(PATHWAYS);
export type Pathway = z.infer<typeof Pathway>;
export const GOALS = ["how-it-works", "school", "judge", "careers"] as const;
export const Goal = z.enum(GOALS);
export type Goal = z.infer<typeof Goal>;
export const AI_USE = ["never", "sometimes", "daily"] as const;
export const AiUse = z.enum(AI_USE);
export type AiUse = z.infer<typeof AiUse>;
export const MATH_COMFORT = ["low", "ok", "high"] as const;
export const MathComfort = z.enum(MATH_COMFORT);
export type MathComfort = z.infer<typeof MathComfort>;
/** How long each lesson runs (/start/): short keeps extras closed, deep opens them and adds math-heavy extras. */
export const DEPTHS = ["quick", "standard", "deep"] as const;
export const Depth = z.enum(DEPTHS);
export type Depth = z.infer<typeof Depth>;
export const Grade = z.union([z.literal(9), z.literal(10), z.literal(11), z.literal(12)]);
export type Grade = z.infer<typeof Grade>;

/** The Five Ethical Lenses, in their teaching order. */
export const LENSES = [
  "benefits-costs",
  "consent",
  "disclosure",
  "substitution",
  "verification",
] as const;
export const Lens = z.enum(LENSES);
export type Lens = z.infer<typeof Lens>;

export const LENS_LABELS: Record<Lens, string> = {
  "benefits-costs": "Who benefits and who bears the costs?",
  consent: "Consent",
  disclosure: "Disclosure",
  substitution: "Substitution",
  verification: "Verification",
};

/**
 * The five reports the retired confidence prompts offered. Calibration was
 * retired on 2026-11-25 (docs/webmaster/decisions.md); this exists only so
 * answers saved before then still parse. Nothing writes or reads the value.
 */
export const LegacyConfidence = z.union([z.literal(0.25), z.literal(0.3333333333333333), z.literal(0.5), z.literal(0.75), z.literal(0.95)]);

/** Kebab-case id used for lessons, checks, sources, recordings. */
export const Id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use lowercase-kebab-case");

/** ISO calendar date, e.g. 2026-12-04. */
export const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD");
