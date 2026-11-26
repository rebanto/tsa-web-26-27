import { createElement } from "react";
import { readdirSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ATLAS_ROOT, ATLAS_START, FUNDAMENTALS_COURSES, atlasBranch, atlasBranchSummary, atlasLearningPath, atlasProgress,
  courseAncestors, courseChildren, courseDescendants, courseTree, featuredBranch, searchCourses,
  type AtlasTreeNode,
  type AtlasLesson,
} from "../src/core/course-atlas";
import type { ProgressEvent } from "../src/core/contracts/events";
import { CourseAtlas } from "../src/components/fundamentals/CourseAtlas";
import { learningRoute } from "../src/core/learning-route";

const lesson: AtlasLesson = { id: "f2-train-and-break", title: "Train & break a classifier", url: "/fundamentals/f2-train-and-break/", status: "shipped", order: 2 };
const first: AtlasLesson = { id: "f1-rules-learned-eras", title: "Rules, learned & 3 eras", url: "/fundamentals/f1-rules-learned-eras/", status: "shipped", order: 1 };
const done: ProgressEvent = { type: "lesson.completed", at: 1, lessonId: lesson.id, section: "fundamentals" };

describe("Fundamentals curriculum catalog", () => {
  it("has unique courses and every course reaches the common root without a cycle", () => {
    expect(new Set(FUNDAMENTALS_COURSES.map((item) => item.id)).size).toBe(FUNDAMENTALS_COURSES.length);
    expect(courseChildren(ATLAS_ROOT)).toHaveLength(7);
    for (const item of FUNDAMENTALS_COURSES) {
      const ancestors = courseAncestors(item.id);
      expect(ancestors[0]?.parentId).toBe(ATLAS_ROOT);
      expect(ancestors.at(-1)?.id).toBe(item.id);
      expect(new Set(ancestors.map((entry) => entry.id)).size).toBe(ancestors.length);
    }
    expect(courseDescendants(ATLAS_ROOT)).toHaveLength(FUNDAMENTALS_COURSES.length);
  });

  it("gives parent introductions and specific topics separate course identities", () => {
    expect(courseAncestors("decision-trees").map((item) => item.id)).toEqual(["machine-learning", "supervised", "classification", "decision-trees"]);
    expect(courseAncestors("k-means").map((item) => item.id)).toEqual(["machine-learning", "unsupervised", "clustering", "k-means"]);
    expect(courseDescendants("supervised").some((item) => item.id === "clustering")).toBe(false);
  });

  it("maps every current Fundamentals lesson once so no existing content disappears", () => {
    const directory = new URL("../content/lessons/fundamentals/", import.meta.url);
    const ids = readdirSync(directory).filter((file) => file.endsWith(".md")).map((file) => readFileSync(new URL(file, directory), "utf8").match(/^id:\s*(\S+)/m)?.[1]);
    const mapped = FUNDAMENTALS_COURSES.flatMap((item) => item.lessonIds);
    expect(new Set(mapped).size).toBe(mapped.length);
    expect([...mapped].sort()).toEqual([...ids].sort());
  });

  it("finds deep courses using an ancestor and a case-insensitive topic", () => {
    expect(searchCourses(" SUPERVISED trees ").map((item) => item.id)).toEqual(["decision-trees"]);
    expect(searchCourses("hierarchical").map((item) => item.id)).toEqual(["hierarchical-clustering"]);
    expect(searchCourses("no-such-course")).toEqual([]);
    expect(searchCourses("  ")).toEqual([]);
  });

  it("attaches F8 to Embeddings in the Language AI branch", () => {
    expect(courseAncestors("embeddings").map(({ id }) => id)).toEqual(["language-ai", "embeddings"]);
    expect(searchCourses("embeddings")[0]?.lessonIds).toEqual(["f8-embeddings"]);
  });
});

describe("published progress, not fictional mastery", () => {
  it("excludes planned courses, draft lessons and unrelated completion events", () => {
    const draft: AtlasLesson = { ...lesson, id: "f3-tokens-next-word", status: "draft" };
    const unrelated: ProgressEvent = { ...done, lessonId: "does-not-exist" };
    expect(atlasProgress(ATLAS_ROOT, [lesson, draft], [done, done, unrelated], true)).toEqual({ done: 1, total: 1 });
    expect(atlasProgress("decision-trees", [lesson], [done])).toEqual({ done: 0, total: 0 });
  });

  it("keeps an introductory course separate from the completion of its branch", () => {
    expect(atlasProgress("machine-learning", [lesson], [done])).toEqual({ done: 0, total: 0 });
    expect(atlasProgress("machine-learning", [lesson], [done], true)).toEqual({ done: 1, total: 1 });
    expect(atlasProgress("classification", [lesson], [done])).toEqual({ done: 1, total: 1 });
  });
});

describe("branch layout and progressive disclosure", () => {
  it("focuses on AI Foundations and its immediate children by default", () => {
    const branch = atlasBranch();
    expect(branch.course?.id).toBe(ATLAS_START);
    expect(branch.course?.title).toBe("AI Foundations");
    expect(branch.parents).toEqual([]);
    expect(branch.children.map(({ id }) => id)).toEqual(["rules", "history", "data", "probability", "training-inference"]);
  });

  it("shows one level at a time and keeps parents available for navigation", () => {
    expect(atlasBranch(ATLAS_ROOT).children).toHaveLength(7);
    const branch = atlasBranch("supervised");
    expect(branch.parents.map(({ id }) => id)).toEqual(["machine-learning"]);
    expect(branch.children.map(({ id }) => id)).toEqual(["classification", "regression"]);
  });

  it("suggests the first unfinished published lesson without gating later ones", () => {
    const draft: AtlasLesson = { ...lesson, id: "f3-tokens-next-word", url: "/fundamentals/f3-tokens-next-word/", order: 3, status: "draft" };
    const last: AtlasLesson = { ...lesson, id: "f4-context-window", order: 4 };
    const all = [last, lesson, draft, first];
    const path = atlasLearningPath(all, [done]);
    expect(path.map(({ course, state }) => [course?.id, state])).toEqual([
      ["foundations", "next"], ["classification", "done"], ["context", "ahead"],
    ]);
    const firstDone = { ...done, lessonId: first.id };
    expect(atlasLearningPath([first, lesson], [firstDone]).map(({ state }) => state)).toEqual(["done", "next"]);
    expect(atlasLearningPath([first, lesson], [firstDone, done]).map(({ state }) => state)).toEqual(["done", "done"]);

    const draftPuzzle = { id: "draft-puzzle", lesson: draft.url, rating: 1000 };
    const events = [firstDone, done];
    const production = learningRoute(path.map(({ lesson }) => lesson), [draftPuzzle], events);
    const preview = learningRoute(atlasLearningPath(all, events, true).map(({ lesson }) => lesson), [draftPuzzle], events);
    expect(production.current?.lesson.id).toBe(last.id);
    expect(production.practice.total).toBe(0);
    expect(preview.current?.lesson.id).toBe(draft.id);
    expect(preview.practice.total).toBe(1);
  });

  it("renders one primary action and the course map open on the branch with the most labs", () => {
    const tokens: AtlasLesson = { ...lesson, id: "f3-tokens-next-word", url: "/fundamentals/f3-tokens-next-word/", order: 3 };
    const context: AtlasLesson = { ...lesson, id: "f4-context-window", url: "/fundamentals/f4-context-window/", order: 4 };
    const all = [first, lesson, tokens, context];
    const puzzles = [{ id: "tokens-a", lesson: tokens.url, rating: 1100 }, { id: "tokens-b", lesson: tokens.url, rating: 900 }];
    const html = renderToStaticMarkup(createElement(CourseAtlas, { lessons: all, puzzles, coursePath: all.map((item) => ({ ...item, section: "fundamentals" as const })) }));
    // The next stop is one link to the first lab, and it carries the page's one filled action.
    expect(html).toMatch(new RegExp(`<li id="stop-${first.id}"[^>]*data-state="next" aria-current="step"[^>]*><a class="route-map__link" href="${first.url}">(?:(?!</a>).)*data-variant="primary">Start lesson`));
    // A practice stop follows the lab that has puzzles, and links to its easiest puzzle.
    expect(html).toMatch(new RegExp(`<li id="stop-${tokens.id}".*?</li><li id="practice-${tokens.id}"[^>]*data-kind="practice"[^>]*><a class="route-map__link" href="/puzzles/tokens-b/">`));
    expect(html).toContain("Lab 3 practice<span class=\"route-map__sep\"> · </span>Not started");
    expect(html).toContain("0 of 2 puzzles solved");
    expect(html.match(/data-kind="practice"/g)).toHaveLength(1);
    expect(html.match(/data-variant="primary"/g)).toHaveLength(1);
    expect(html).not.toContain('href="/fundamentals/decision-trees/"');
    expect(html).toContain('id="course-map"');
    // The map is on the page, not behind a disclosure, and it comes before the learning path.
    expect(html).not.toContain("Explore the full map");
    expect(html.indexOf("Course map")).toBeLessThan(html.indexOf("Learning path"));
    expect(html.match(/class="atlas__node-label atlas-tree__branch"/g)).toHaveLength(7);
    expect(html).toMatch(/id="map-language-ai" data-open="true"/);
    expect(html.match(/data-open="true"/g)?.length).toBeGreaterThanOrEqual(1);
    // Every course in Language AI is drawn (phone copy and wide copy), with honest states.
    for (const title of ["Embeddings", "Transformers", "Attention", "Sampling &amp; temperature", "Hallucinations"]) {
      expect(html).toContain(`<strong>${title}</strong>`);
    }
    expect(html).toContain("Lab 3");
    expect(html).toContain('<span class="visually-hidden">Planned</span>');
  });
});

describe("featured map helpers", () => {
  const flatten = (nodes: AtlasTreeNode[]): string[] => nodes.flatMap((node) => [node.course.id, ...flatten(node.children)]);

  it("nests every course of a branch at every depth, in catalog order", () => {
    const tree = courseTree("machine-learning");
    expect(tree.map((node) => node.course.id)).toEqual(["supervised", "unsupervised", "reinforcement"]);
    expect(tree[0]?.children[0]?.children.map((node) => node.course.id)).toEqual(["logistic-regression", "decision-trees", "nearest-neighbors"]);
    expect(flatten(tree).sort()).toEqual(courseDescendants("machine-learning").map((item) => item.id).sort());
    expect(flatten(courseTree(ATLAS_ROOT))).toHaveLength(FUNDAMENTALS_COURSES.length);
    expect(courseTree("decision-trees")).toEqual([]);
  });

  it("counts a branch's labs, completions and outlines from the catalog, for any number of lessons", () => {
    expect(atlasBranchSummary("machine-learning", [lesson], [])).toEqual({ lessons: 1, done: 0, courses: 17, planned: 16 });
    expect(atlasBranchSummary("machine-learning", [lesson], [done])).toEqual({ lessons: 1, done: 1, courses: 17, planned: 16 });
    expect(atlasBranchSummary("neural-networks", [lesson], [done])).toEqual({ lessons: 0, done: 0, courses: 6, planned: 6 });
    // Drafts only count when the caller includes them, and never count as done.
    const draft: AtlasLesson = { ...lesson, id: "f5-temperature", status: "draft", order: 5 };
    expect(atlasBranchSummary("language-ai", [draft], [])).toMatchObject({ lessons: 0, planned: 8 });
    expect(atlasBranchSummary("language-ai", [draft], [], true)).toMatchObject({ lessons: 1, planned: 7 });
    expect(atlasBranchSummary("no-such-branch", [lesson], [])).toEqual({ lessons: 0, done: 0, courses: 0, planned: 0 });
  });

  it("opens the branch with the most published lessons, first in catalog order on a tie", () => {
    expect(featuredBranch([])).toBe(ATLAS_START);
    expect(featuredBranch([first, lesson])).toBe("foundations");
    const tokens: AtlasLesson = { ...lesson, id: "f3-tokens-next-word", order: 3 };
    const context: AtlasLesson = { ...lesson, id: "f4-context-window", order: 4 };
    expect(featuredBranch([first, lesson, tokens, context])).toBe("language-ai");
    expect(featuredBranch([first, { ...tokens, status: "draft" }, { ...context, status: "draft" }])).toBe("foundations");
  });
});
