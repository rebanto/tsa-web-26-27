/**
 * What the engine knows about the course: a small, serializable copy of the
 * lessons, puzzles and placement items. Built once at build time
 * (./catalog-build.ts) and shipped to the browser as JSON, so the engine runs
 * the same pure functions on the server (tests, demo seeds) and in the page.
 */
import type { MechanismId, Pathway, Section } from "../contracts/vocab";
import type { PlacementItem } from "../contracts/placement";

export interface EngineCheck {
  id: string;
  /** What it tests, when the lesson has more than one mechanism (from the check's `mechanisms`). */
  mechanisms?: MechanismId[];
  /** Option index → misconception label, from the check's `misconceptions`. */
  misconceptions?: Record<string, string>;
}

export interface EngineLesson {
  id: string;
  title: string;
  url: string;
  section: Section;
  order: number;
  level: "core" | "stretch";
  /** Fundamentals: mechanisms the lesson teaches. */
  teaches: MechanismId[];
  /** Tools and Ethics: mechanisms the lesson applies (`because`). */
  uses: MechanismId[];
  /** Extra prerequisites (`requires`). */
  requires: MechanismId[];
  checks: EngineCheck[];
}

export interface EnginePuzzle {
  id: string;
  title: string;
  lessonId: string;
  /** Elo difficulty. */
  rating: number;
  /** What it tests, when its lesson has more than one mechanism. */
  mechanisms?: MechanismId[];
}

export interface EngineCatalog {
  lessons: EngineLesson[];
  puzzles: EnginePuzzle[];
  placement: PlacementItem[];
  /** Mechanism id → plain label. */
  labels: Record<string, string>;
}

/** The mechanisms a lesson's checks and puzzles give evidence about. */
export function evidenceMechanisms(lesson: EngineLesson): MechanismId[] {
  return lesson.section === "fundamentals" ? lesson.teaches : lesson.uses;
}

/** What a check gives evidence about: its own tags, else its lesson's mechanisms. */
export function checkMechanisms(lesson: EngineLesson, checkId: string): MechanismId[] {
  return lesson.checks.find((c) => c.id === checkId)?.mechanisms ?? evidenceMechanisms(lesson);
}

/** What a puzzle gives evidence about: its own tags, else its lesson's mechanisms. */
export function puzzleMechanisms(puzzle: EnginePuzzle, lesson: EngineLesson | undefined): MechanismId[] {
  return puzzle.mechanisms ?? (lesson ? evidenceMechanisms(lesson) : []);
}

/** Everything a learner should know before a lesson. */
export function prerequisites(lesson: EngineLesson): MechanismId[] {
  return [...new Set([...lesson.requires, ...(lesson.section === "fundamentals" ? [] : lesson.uses)])]
    .filter((m) => !lesson.teaches.includes(m));
}

/** The first Fundamentals lesson (by order) that teaches each mechanism. */
export function teachers(catalog: EngineCatalog): Map<MechanismId, EngineLesson> {
  const map = new Map<MechanismId, EngineLesson>();
  const fundamentals = catalog.lessons.filter((l) => l.section === "fundamentals").sort((a, b) => a.order - b.order);
  for (const lesson of fundamentals) for (const m of lesson.teaches) if (!map.has(m)) map.set(m, lesson);
  return map;
}

/**
 * Pathways: the Careers lab interest groups. `lessons` are the lessons whose
 * examples come from that kind of work (our curriculum choice, drawn from the
 * AI + X fields and the careers each lesson already cites). `firstCase` is
 * the Ethics case the engine moves earliest for that pathway.
 */
export interface PathwayInfo {
  id: Pathway;
  label: string;
  lessons: string[];
  firstCase: string;
  /** Where the pathway's own page lives. */
  href: string;
}

export const PATHWAY_INFO: Record<Pathway, PathwayInfo> = {
  code: {
    id: "code", label: "Computers and code", href: "/labs/careers/#code",
    lessons: ["f10-search", "f21-transformers", "f22-attention", "t5-prompt-injection", "t7-compare-models", "f37-data-leakage"],
    firstCase: "e4-class-ai-policy",
  },
  science: {
    id: "science", label: "Science and health", href: "/labs/ai-x/life-sciences/",
    lessons: ["f2-train-and-break", "f9-pixels-convolution", "f11-error-types", "f27-probability", "f30-image-classification"],
    firstCase: "e5-bias-data",
  },
  create: {
    id: "create", label: "Art and media", href: "/labs/careers/#create",
    lessons: ["f29-pixel-values", "f9-pixels-convolution", "f5-temperature", "t2-prompts-studying"],
    firstCase: "e2-fakes-consent",
  },
  business: {
    id: "business", label: "Business", href: "/labs/ai-x/#fx-business",
    lessons: ["t1-tool-guide", "f23-hallucinations", "t3-hallucination-autopsy", "f12-linear-regression", "f40-anomalies"],
    firstCase: "e3-air-canada",
  },
  law: {
    id: "law", label: "Law and policy", href: "/labs/careers/#law",
    lessons: ["f23-hallucinations", "t3-hallucination-autopsy", "f11-error-types"],
    firstCase: "e1-false-accusations",
  },
  build: {
    id: "build", label: "Building and the planet", href: "/labs/ai-x/#fx-environment-climate",
    lessons: ["f12-linear-regression", "f40-anomalies", "f33-planning", "e6-energy-privacy-receipt"],
    firstCase: "e6-energy-privacy-receipt",
  },
  teach: {
    id: "teach", label: "Teaching", href: "/labs/careers/#teach",
    lessons: ["t2-prompts-studying", "t4-model-detective", "f11-error-types"],
    firstCase: "e4-class-ai-policy",
  },
  undecided: {
    id: "undecided", label: "Not sure yet", href: "/labs/careers/",
    lessons: [],
    firstCase: "e3-air-canada",
  },
};
