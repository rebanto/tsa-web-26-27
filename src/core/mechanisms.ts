/**
 * The mechanism links: `Why it happens ←` (from a Tools/Ethics lesson back to
 * the Fundamentals lesson that teaches its mechanism) and `Where this shows up →`
 * (the reverse). Both are generated from `mechanisms` and `because`, never
 * written by hand, so they can't drift.
 */
import type { LessonFrontmatter } from "./contracts/lesson";
import type { MechanismId } from "./contracts/vocab";

type LessonRef = Pick<LessonFrontmatter, "id" | "section" | "title" | "status" | "mechanisms" | "because">;

export interface LinkOptions {
  /**
   * Also link to draft lessons. Only for builds that contain drafts (`astro dev`
   * and PR previews), so reviewers can follow the links; production has no
   * drafts, so there it changes nothing. A shipped lesson is always preferred.
   */
  drafts?: boolean;
}

const linkable = (l: LessonRef, options: LinkOptions) => l.status === "shipped" || options.drafts === true;

export function whyItHappens<T extends LessonRef>(
  lesson: LessonRef,
  all: readonly T[],
  options: LinkOptions = {},
): { mechanism: MechanismId; lesson: T }[] {
  return (lesson.because ?? []).flatMap((mechanism) => {
    const teachers = all.filter((l) => linkable(l, options) && l.mechanisms?.includes(mechanism));
    const teacher = teachers.find((l) => l.status === "shipped") ?? teachers[0];
    return teacher ? [{ mechanism, lesson: teacher }] : [];
  });
}

export function whereThisShowsUp<T extends LessonRef>(lesson: LessonRef, all: readonly T[], options: LinkOptions = {}): T[] {
  const taught = new Set(lesson.mechanisms ?? []);
  if (taught.size === 0) return [];
  return all.filter((l) => linkable(l, options) && l.id !== lesson.id && (l.because ?? []).some((m) => taught.has(m)));
}

export const MECHANISM_LABELS: Record<MechanismId, string> = {
  "rules-vs-learned": "Rules vs. learned behavior",
  "learning-from-data": "Learning from data",
  convolution: "Convolution filters",
  tokens: "Tokens",
  "next-token-probability": "Next-token probability",
  "context-window": "Context window",
  temperature: "Temperature and sampling",
  "path-search": "Search strategies and heuristics",
  "neurons-weights": "Neurons, weights and gradient descent",
  "k-means": "K-means clustering",
  "error-types": "Error types and fair tests",
  "linear-regression": "Linear regression",
  "logistic-regression": "Logistic regression",
  "decision-trees": "Decision trees",
  "nearest-neighbors": "Nearest neighbors",
  "regularization": "Regularization",
  embeddings: "Word vectors and embeddings",
  activations: "Layers and activation functions",
  "loss-landscape": "Loss curves and local minima",
  depth: "Depth: layers that fold",
  backpropagation: "Backpropagation and the chain rule",
  transformer: "The Transformer pipeline",
  attention: "Attention: queries, keys and values",
  "reply-probability": "Likely text vs. checked facts",
  "perceptron-learning": "Perceptron learning",
  "training-labels": "Training labels",
  "conditional-probability": "Conditional probability",
  "training-vs-inference": "Training and inference",
  "pixel-values": "Pixel values",
  "image-distance": "Image classification by distance",
  "box-overlap": "Bounding box overlap",
  "hierarchical-clustering": "Hierarchical clustering",
  "anomaly-detection": "Anomaly scores and cutoffs",
  "reward-policy": "Rewards and policies",
  "exploration-exploitation": "Exploration and exploitation",
  heuristics: "Weighting heuristic estimates in search",
  planning: "Planning with actions and goals",
  "game-search": "Game trees and minimax",
  validation: "Validation and test sets",
  overfitting: "Overfitting and generalization",
  "data-leakage": "Data leakage",
  robustness: "Robustness to changed inputs",
};
