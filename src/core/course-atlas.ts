import type { ProgressEvent } from "./contracts/events";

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
  checks: number;
}
export const ATLAS_ROOT = "ai-mastery";
const course = (id: string, title: string, parentId: string, goal: string, ...lessonIds: string[]): AtlasCourse =>
  ({ id, title, parentId, goal, lessonIds });

/** Planned courses have no invented lesson route, estimated time or completion. */
export const FUNDAMENTALS_COURSES: AtlasCourse[] = [
  course("foundations", "AI Foundations", ATLAS_ROOT, "Compare rule-based and learned systems through working examples.", "f1-rules-learned-eras"),
  course("machine-learning", "Machine Learning", ATLAS_ROOT, "Follow a model from examples through training to new predictions."),
  course("neural-networks", "Neural Networks", ATLAS_ROOT, "Build an intuition for networks of adjustable weights."),
  course("language-ai", "Language AI", ATLAS_ROOT, "Investigate how models turn text into predictions."),
  course("computer-vision", "Computer Vision", ATLAS_ROOT, "Explore how models work with images."),
  course("search-planning", "Search & Planning", ATLAS_ROOT, "Compare ways of finding a path and choosing an action."),
  course("evaluation", "AI Evaluation", ATLAS_ROOT, "Design tests that reveal what a model can and cannot do."),

  course("rules", "Rules & learned behavior", "foundations", "Decide when an explicit rule or a learned pattern fits a problem."),
  course("history", "A playable history of AI", "foundations", "Experiment with historical approaches and inspect their limitations."),
  course("data", "Data & examples", "foundations", "Choose useful examples and describe what their labels mean."),
  course("probability", "Probability & uncertainty", "foundations", "Use probabilities to describe uncertain predictions."),
  course("training-inference", "Training & inference", "foundations", "Distinguish changing a model from using it."),

  course("supervised", "Supervised Learning", "machine-learning", "Introduce learning from labeled examples."),
  course("unsupervised", "Unsupervised Learning", "machine-learning", "Introduce finding structure without target labels."),
  course("reinforcement", "Reinforcement Learning", "machine-learning", "Introduce learning through actions and feedback."),
  course("classification", "Classification", "supervised", "Train a small classifier and investigate how its labels affect predictions.", "f2-train-and-break"),
  course("regression", "Regression", "supervised", "Predict a numerical value and examine the errors."),
  course("logistic-regression", "Logistic Regression", "classification", "Explore a linear score converted into a class probability."),
  course("decision-trees", "Decision Trees", "classification", "Build and test a sequence of feature-based decisions."),
  course("nearest-neighbors", "Nearest Neighbors", "classification", "Predict a label by comparing nearby examples."),
  course("linear-regression", "Linear Regression", "regression", "Fit a line and compare predicted and observed values."),
  course("regularization", "Regularization", "regression", "Investigate how constraints can change a model's fit."),
  course("clustering", "Clustering", "unsupervised", "Group similar examples and question what the groups mean."),
  course("anomalies", "Anomaly Detection", "unsupervised", "Find unusual examples and investigate possible false alarms."),
  course("k-means", "K-means", "clustering", "Move cluster centers and track which examples change groups."),
  course("hierarchical-clustering", "Hierarchical Clustering", "clustering", "Build a hierarchy of groups from similarities."),
  course("rewards", "Rewards & policies", "reinforcement", "Examine how a reward influences an agent's behavior."),
  course("exploration", "Exploration & exploitation", "reinforcement", "Balance trying new actions against using current evidence."),

  course("neurons", "Neurons & weights", "neural-networks", "Adjust weights and observe the output of a small network."),
  course("layers", "Layers & activations", "neural-networks", "Inspect how successive layers transform an input."),
  course("loss", "Loss & gradient descent", "neural-networks", "Follow small parameter changes that reduce a loss."),
  course("deep-learning", "Deep Learning", "neural-networks", "Investigate how adding layers changes the patterns a network can fit."),
  course("backpropagation", "Backpropagation", "loss", "Trace how an output error contributes to weight updates."),

  course("tokens", "Tokens & prediction", "language-ai", "Inspect tokenization and next-token probabilities in a recorded model output.", "f3-tokens-next-word"),
  course("context", "Context windows", "language-ai", "Change a model's context and inspect what it can still use.", "f4-context-window"),
  course("embeddings", "Embeddings", "language-ai", "Explore numerical representations of tokens and their relationships."),
  course("transformers", "Transformers", "language-ai", "Follow information through an educational Transformer."),
  course("attention", "Attention", "transformers", "Inspect how tokens combine information from other positions."),
  course("sampling", "Sampling & temperature", "transformers", "Compare ways to select a token from output probabilities.", "f5-temperature"),
  course("hallucinations", "Hallucinations", "language-ai", "Distinguish plausible generated text from supported claims."),

  course("pixels", "Pixels & features", "computer-vision", "Change an image and inspect the information represented by its pixels."),
  course("image-classification", "Image Classification", "computer-vision", "Compare image predictions against labeled test examples."),
  course("convolution", "Convolution", "computer-vision", "Slide a filter across an image and inspect its output."),
  course("object-detection", "Object Detection", "computer-vision", "Distinguish assigning an image label from locating objects."),

  course("search", "Search algorithms", "search-planning", "Compare strategies for exploring possible solutions."),
  course("heuristics", "Heuristics", "search", "Test how an estimate changes a search's choices."),
  course("planning", "Planning", "search-planning", "Construct a sequence of actions toward a goal."),
  course("game-search", "Game trees", "search-planning", "Explore choices and responses in a small game."),

  course("validation", "Validation & test sets", "evaluation", "Separate model development from evidence about new examples."),
  course("overfitting", "Overfitting & generalization", "evaluation", "Compare training performance with performance on unseen examples."),
  course("metrics", "Accuracy & error types", "evaluation", "Compare mistakes that an overall accuracy can hide."),
  course("data-leakage", "Data leakage", "validation", "Find information that would not be available at prediction time."),
  course("robustness", "Robustness", "evaluation", "Test how a model behaves when the inputs change."),
  course("calibration", "Confidence & correctness", "evaluation", "Compare confidence reports with observed outcomes."),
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

/** Own-course and whole-branch completion stay separate. Planned courses add no denominator. */
export function atlasProgress(id: string, lessons: readonly AtlasLesson[], events: readonly ProgressEvent[], branch = false) {
  const items = branch ? [FUNDAMENTALS_COURSES.find((item) => item.id === id), ...courseDescendants(id)] : [FUNDAMENTALS_COURSES.find((item) => item.id === id)];
  const ids = new Set(items.flatMap((item) => item?.lessonIds ?? []));
  const published = lessons.filter((lesson) => ids.has(lesson.id) && lesson.status === "shipped");
  const doneIds = new Set(events.filter((event) => event.type === "lesson.completed").map((event) => event.lessonId));
  return { total: published.length, done: published.filter((lesson) => doneIds.has(lesson.id)).length };
}

export const ATLAS_NODE_WIDTH = 208;
export const ATLAS_NODE_HEIGHT = 104;
export interface AtlasPosition { id: string; x: number; y: number }

/** Deterministic subtree layout: disjoint leaf slots keep siblings from overlapping. */
export function layoutCourses(focus: string, expanded: ReadonlySet<string>, courses = FUNDAMENTALS_COURSES) {
  const positions: AtlasPosition[] = [];
  const edges: Array<{ from: string; to: string }> = [];
  let leaf = 0;
  let deepest = 0;
  function place(id: string, depth: number): number {
    deepest = Math.max(deepest, depth);
    const children = expanded.has(id) ? courseChildren(id, courses) : [];
    const centers = children.map((child) => {
      edges.push({ from: id, to: child.id });
      return place(child.id, depth + 1);
    });
    const x = centers.length ? (centers[0]! + centers.at(-1)!) / 2 : 32 + leaf++ * 236;
    positions.push({ id, x, y: 32 + depth * 164 });
    return x;
  }
  place(focus, 0);
  const width = Math.max(760, leaf * 236 + 36);
  const occupied = leaf * 236 + 36;
  for (const position of positions) position.x += (width - occupied) / 2;
  positions.sort((a, b) => a.y - b.y || a.x - b.x);
  return { positions, edges, width, height: deepest * 164 + ATLAS_NODE_HEIGHT + 64 };
}
