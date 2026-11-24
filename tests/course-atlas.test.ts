import { createElement } from "react";
import { readdirSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ATLAS_ROOT, ATLAS_NODE_WIDTH, FUNDAMENTALS_COURSES, atlasProgress,
  courseAncestors, courseChildren, courseDescendants, layoutCourses, searchCourses,
  type AtlasLesson,
} from "../src/core/course-atlas";
import type { ProgressEvent } from "../src/core/contracts/events";
import { CourseAtlas } from "../src/components/fundamentals/CourseAtlas";

const lesson: AtlasLesson = { id: "f2-train-and-break", title: "Train & break a classifier", url: "/fundamentals/f2-train-and-break/", status: "shipped", checks: 2 };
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
  it("opens only requested branches and keeps every connector attached", () => {
    const collapsed = layoutCourses("machine-learning", new Set());
    expect(collapsed.positions.map((item) => item.id)).toEqual(["machine-learning"]);
    const expanded = layoutCourses("machine-learning", new Set(["machine-learning", "supervised"]));
    expect(expanded.positions.some((item) => item.id === "classification")).toBe(true);
    expect(expanded.positions.some((item) => item.id === "decision-trees")).toBe(false);
    for (const edge of expanded.edges) {
      expect(expanded.positions.find((item) => item.id === edge.from)).toBeDefined();
      expect(expanded.positions.find((item) => item.id === edge.to)).toBeDefined();
    }
  });

  it("keeps a fully expanded catalog inside bounds with no node overlap", () => {
    const tree = layoutCourses(ATLAS_ROOT, new Set([ATLAS_ROOT, ...FUNDAMENTALS_COURSES.map((item) => item.id)]));
    expect(tree.positions).toHaveLength(FUNDAMENTALS_COURSES.length + 1);
    for (const item of tree.positions) {
      expect(item.x).toBeGreaterThanOrEqual(0);
      expect(item.x + ATLAS_NODE_WIDTH).toBeLessThanOrEqual(tree.width);
      for (const other of tree.positions.filter((entry) => entry.y === item.y && entry.id !== item.id)) {
        expect(Math.abs(item.x - other.x)).toBeGreaterThanOrEqual(ATLAS_NODE_WIDTH);
      }
    }
  });

  it("renders only provided lesson routes and labels the remaining catalog planned", () => {
    const html = renderToStaticMarkup(createElement(CourseAtlas, { lessons: [lesson] }));
    expect(html).toContain(`href="${lesson.url}"`);
    expect(html).not.toContain('href="/fundamentals/decision-trees/"');
    expect(html).toContain("Planned course");
    expect(html).toContain("Completion records practice, not a mastery assessment.");
    expect(html).toContain('aria-label="Map zoom"');
    expect(html).toContain('aria-label="Fundamentals course list"');
  });
});
