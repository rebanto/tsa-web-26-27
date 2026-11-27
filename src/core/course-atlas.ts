import type { ProgressEvent } from "./contracts/events";
import { completedLessons } from "./selectors";

/** Curriculum groupings, not a claim that AI has a single scientific taxonomy. */
export interface AtlasCourse {
  id: string;
  title: string;
  parentId: string;
  goal: string;
  lessonIds: string[];
}
export interface AtlasLesson {
  id: string;
  title: string;
  url: string;
  status: "draft" | "shipped";
  order: number;
}
export const ATLAS_ROOT = "ai-mastery";
export const ATLAS_START = "foundations";
const course = (id: string, title: string, parentId: string, goal: string, ...lessonIds: string[]): AtlasCourse =>
  ({ id, title, parentId, goal, lessonIds });

/** Planned courses have no invented lesson route, estimated time or completion. */
export const FUNDAMENTALS_COURSES: AtlasCourse[] = [
  course("foundations", "AI Foundations", ATLAS_ROOT, "Compare rule-based and learned systems through working examples."),
  course("machine-learning", "Machine Learning", ATLAS_ROOT, "Follow a model from examples through training to new predictions."),
  course("neural-networks", "Neural Networks", ATLAS_ROOT, "Build an intuition for networks of adjustable weights."),
  course("language-ai", "Language AI", ATLAS_ROOT, "Investigate how models turn text into predictions."),
  course("computer-vision", "Computer Vision", ATLAS_ROOT, "Explore how models work with images."),
  course("search-planning", "Search & Planning", ATLAS_ROOT, "Compare ways of finding a path and choosing an action."),
  course("evaluation", "AI Evaluation", ATLAS_ROOT, "Design tests that reveal what a model can and cannot do."),

  course("rules", "Rules & learned behavior", "foundations", "Decide when an explicit rule or a learned pattern fits a problem.", "f1-rules-learned-eras"),
  course("history", "A playable history of AI", "foundations", "Experiment with historical approaches and inspect their limitations.", "f25-early-ai"),
  course("data", "Data & examples", "foundations", "Choose useful examples and describe what their labels mean.", "f26-training-labels"),
  course("probability", "Probability & uncertainty", "foundations", "Use probabilities to describe uncertain predictions.", "f27-probability"),
  course("training-inference", "Training & inference", "foundations", "Distinguish changing a model from using it.", "f28-training-inference"),

  course("supervised", "Supervised Learning", "machine-learning", "Introduce learning from labeled examples."),
  course("unsupervised", "Unsupervised Learning", "machine-learning", "Introduce finding structure without target labels."),
  course("reinforcement", "Reinforcement Learning", "machine-learning", "Introduce learning through actions and feedback."),
  course("classification", "Classification", "supervised", "Train a small classifier and investigate how its labels affect predictions.", "f2-train-and-break"),
  course("regression", "Regression", "supervised", "Predict a numerical value and examine the errors."),
  course("logistic-regression", "Logistic Regression", "classification", "Explore a linear score converted into a class probability.", "f13-logistic-regression"),
  course("decision-trees", "Decision Trees", "classification", "Build and test a sequence of feature-based decisions.", "f14-decision-trees"),
  course("nearest-neighbors", "Nearest Neighbors", "classification", "Predict a label by comparing nearby examples.", "f15-nearest-neighbors"),
  course("linear-regression", "Linear Regression", "regression", "Fit a line and compare predicted and observed values.", "f12-linear-regression"),
  course("regularization", "Regularization", "regression", "Investigate how constraints can change a model's fit.", "f16-regularization"),
  course("clustering", "Clustering", "unsupervised", "Group similar examples and question what the groups mean."),
  course("anomalies", "Anomaly Detection", "unsupervised", "Find unusual examples and investigate possible false alarms.", "f40-anomalies"),
  course("k-means", "K-means", "clustering", "Move cluster centers and track which examples change groups.", "f6-k-means"),
  course("hierarchical-clustering", "Hierarchical Clustering", "clustering", "Build a hierarchy of groups from similarities.", "f39-hierarchical-clustering"),
  course("rewards", "Rewards & policies", "reinforcement", "Examine how a reward influences an agent's behavior.", "f41-rewards"),
  course("exploration", "Exploration & exploitation", "reinforcement", "Balance trying new actions against using current evidence.", "f42-exploration"),

  course("neurons", "Neurons & weights", "neural-networks", "Adjust weights and observe the output of a small network.", "f7-neurons-weights"),
  course("layers", "Layers & activations", "neural-networks", "Inspect how successive layers transform an input.", "f17-layers-activations"),
  course("loss", "Loss & gradient descent", "neural-networks", "Follow small parameter changes that reduce a loss.", "f18-loss-gradient-descent"),
  course("deep-learning", "Deep Learning", "neural-networks", "Investigate how adding layers changes the patterns a network can fit.", "f19-deep-learning"),
  course("backpropagation", "Backpropagation", "loss", "Trace how an output error contributes to weight updates.", "f20-backpropagation"),

  course("tokens", "Tokens & prediction", "language-ai", "Inspect tokenization and next-token probabilities in a recorded model output.", "f3-tokens-next-word"),
  course("context", "Context windows", "language-ai", "Change a model's context and inspect what it can still use.", "f4-context-window"),
  course("embeddings", "Embeddings", "language-ai", "Explore numerical representations of tokens and their relationships.", "f8-embeddings"),
  course("transformers", "Transformers", "language-ai", "Follow information through an educational Transformer.", "f21-transformers"),
  course("attention", "Attention", "transformers", "Inspect how tokens combine information from other positions.", "f22-attention"),
  course("sampling", "Sampling & temperature", "transformers", "Compare ways to select a token from output probabilities.", "f5-temperature"),
  course("hallucinations", "Hallucinations", "language-ai", "Distinguish plausible generated text from supported claims.", "f23-hallucinations"),

  course("pixels", "Pixels & features", "computer-vision", "Change an image and inspect the information represented by its pixels.", "f29-pixel-values"),
  course("image-classification", "Image Classification", "computer-vision", "Compare image predictions against labeled test examples.", "f30-image-classification"),
  course("convolution", "Convolution", "computer-vision", "Slide a filter across an image and inspect its output.", "f9-pixels-convolution"),
  course("object-detection", "Object Detection", "computer-vision", "Distinguish assigning an image label from locating objects.", "f31-object-detection"),

  course("search", "Search algorithms", "search-planning", "Compare strategies for exploring possible solutions.", "f10-search"),
  course("heuristics", "Heuristics", "search", "Test how an estimate changes a search's choices.", "f32-heuristics"),
  course("planning", "Planning", "search-planning", "Construct a sequence of actions toward a goal.", "f33-planning"),
  course("game-search", "Game trees", "search-planning", "Explore choices and responses in a small game.", "f34-game-trees"),

  course("validation", "Validation & test sets", "evaluation", "Separate model development from evidence about new examples.", "f35-validation"),
  course("overfitting", "Overfitting & generalization", "evaluation", "Compare training performance with performance on unseen examples.", "f36-overfitting"),
  course("metrics", "Accuracy & error types", "evaluation", "Compare mistakes that an overall accuracy can hide.", "f11-error-types"),
  course("data-leakage", "Data leakage", "validation", "Find information that would not be available at prediction time.", "f37-data-leakage"),
  course("robustness", "Robustness", "evaluation", "Test how a model behaves when the inputs change.", "f38-robustness"),
];

export function courseChildren(id: string, courses = FUNDAMENTALS_COURSES): AtlasCourse[] {
  return courses.filter((item) => item.parentId === id);
}

export function courseAncestors(id: string, courses = FUNDAMENTALS_COURSES): AtlasCourse[] {
  const path: AtlasCourse[] = [];
  const seen = new Set<string>();
  let current = courses.find((item) => item.id === id);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    path.unshift(current);
    current = courses.find((item) => item.id === current?.parentId);
  }
  return path;
}

export function courseDescendants(id: string, courses = FUNDAMENTALS_COURSES): AtlasCourse[] {
  const result: AtlasCourse[] = [];
  const visit = (parent: string) => {
    for (const child of courseChildren(parent, courses)) {
      if (result.some((item) => item.id === child.id)) continue;
      result.push(child);
      visit(child.id);
    }
  };
  visit(id);
  return result;
}

export function searchCourses(query: string, courses = FUNDAMENTALS_COURSES): AtlasCourse[] {
  const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return courses.filter((item) => {
    const text = `${courseAncestors(item.id, courses).map((ancestor) => ancestor.title).join(" ")} ${item.goal}`.toLocaleLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function atlasBranch(focus = ATLAS_START) {
  const path = courseAncestors(focus);
  return { course: path.at(-1), parents: path.slice(0, -1), children: courseChildren(focus) };
}

type PathState = "done" | "next" | "ahead";

export function atlasLearningPath(lessons: readonly AtlasLesson[], events: readonly ProgressEvent[], includeDrafts = false, nextId?: string | null) {
  const done = completedLessons(events);
  const published = lessons.filter((lesson) => includeDrafts || lesson.status === "shipped").sort((a, b) => a.order - b.order);
  const next = published.find((lesson) => nextId === undefined ? !done.has(lesson.id) : lesson.id === nextId);
  return published.map((lesson) => {
    const course = FUNDAMENTALS_COURSES.find((item) => item.lessonIds.includes(lesson.id));
    const state: PathState = done.has(lesson.id) ? "done" : lesson === next ? "next" : "ahead";
    return { lesson, course, state };
  });
}

/** Own-course and whole-branch completion stay separate. Planned courses add no denominator. */
export function atlasProgress(id: string, lessons: readonly AtlasLesson[], events: readonly ProgressEvent[], branch = false, includeDrafts = false) {
  const items = branch ? [FUNDAMENTALS_COURSES.find((item) => item.id === id), ...courseDescendants(id)] : [FUNDAMENTALS_COURSES.find((item) => item.id === id)];
  const ids = new Set(items.flatMap((item) => item?.lessonIds ?? []));
  const published = lessons.filter((lesson) => ids.has(lesson.id) && (includeDrafts || lesson.status === "shipped"));
  const doneIds = completedLessons(events);
  return { total: published.length, done: published.filter((lesson) => doneIds.has(lesson.id)).length };
}

export interface AtlasTreeNode {
  course: AtlasCourse;
  children: AtlasTreeNode[];
}

/** Every course under `id`, nested at every depth, in catalog order. */
export function courseTree(id: string, courses = FUNDAMENTALS_COURSES): AtlasTreeNode[] {
  const seen = new Set<string>([id]);
  const build = (parent: string): AtlasTreeNode[] => courseChildren(parent, courses)
    .filter((course) => !seen.has(course.id) && Boolean(seen.add(course.id)))
    .map((course) => ({ course, children: build(course.id) }));
  return build(id);
}

/**
 * A branch at a glance: published lessons anywhere in it, how many of those are
 * done, and how many of its courses are still outlines. Counts come from each
 * course's lessonIds, so new lessons show up without touching this.
 */
export function atlasBranchSummary(id: string, lessons: readonly AtlasLesson[], events: readonly ProgressEvent[], includeDrafts = false) {
  const { total, done } = atlasProgress(id, lessons, events, true, includeDrafts);
  const available = new Set(lessons.filter((lesson) => includeDrafts || lesson.status === "shipped").map((lesson) => lesson.id));
  const own = FUNDAMENTALS_COURSES.find((item) => item.id === id);
  const courses = [...(own ? [own] : []), ...courseDescendants(id)];
  const planned = courses.filter((course) => !course.lessonIds.some((lessonId) => available.has(lessonId))).length;
  return { lessons: total, done, courses: courses.length, planned };
}

/** The top-level branch with the most published lessons (first in catalog order on a tie), so the map opens on real content. */
export function featuredBranch(lessons: readonly AtlasLesson[], includeDrafts = false) {
  let best = courseChildren(ATLAS_ROOT)[0]?.id ?? ATLAS_START;
  let most = -1;
  for (const branch of courseChildren(ATLAS_ROOT)) {
    const count = atlasBranchSummary(branch.id, lessons, [], includeDrafts).lessons;
    if (count > most) [best, most] = [branch.id, count];
  }
  return best;
}
