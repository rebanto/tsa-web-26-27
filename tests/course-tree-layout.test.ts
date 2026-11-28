import { describe, expect, it } from "vitest";
import { ATLAS_ROOT, FUNDAMENTALS_COURSES, courseChildren } from "../src/core/course-atlas";
import { placeBranch, type TreeLesson } from "../src/components/trees/tree-data";

const lessonById = new Map<string, TreeLesson>(FUNDAMENTALS_COURSES.flatMap((course) =>
  course.lessonIds.map((id) => [id, { id, title: id, url: `/fundamentals/${id}/` }] as const)));
const branches = courseChildren(ATLAS_ROOT).map((branch) => placeBranch(branch, lessonById));

describe("course tree layout", () => {
  it("places every course exactly once, under its real parent", () => {
    const placed = branches.flatMap(({ nodes }) => nodes);
    expect(placed.map(({ id }) => id).sort()).toEqual(FUNDAMENTALS_COURSES.map(({ id }) => id).sort());
    for (const node of placed) {
      const course = FUNDAMENTALS_COURSES.find(({ id }) => id === node.id)!;
      expect(node.parentId ?? ATLAS_ROOT).toBe(course.parentId);
    }
  });

  it("gives each leaf its own row and centers parents on their children", () => {
    for (const { nodes, rows, lines } of branches) {
      const leaves = nodes.filter((node) => !node.hasChildren);
      expect(new Set(leaves.map(({ row }) => row)).size).toBe(leaves.length);
      expect(rows).toBe(leaves.length);
      expect(lines).toBe(nodes.length);
      for (const parent of nodes.filter((node) => node.hasChildren)) {
        const children = nodes.filter((node) => node.parentId === parent.id);
        expect(parent.row).toBe((children[0]!.row + children.at(-1)!.row) / 2);
        expect(children.every((child) => child.depth === parent.depth + 1 && child.line > parent.line)).toBe(true);
      }
    }
  });

  it("counts a branch's lessons from the courses under it", () => {
    const total = branches.reduce((sum, { nodes }) => sum + nodes[0]!.subtreeLessons.length, 0);
    expect(total).toBe(lessonById.size);
  });
});
