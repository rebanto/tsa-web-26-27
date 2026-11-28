import { courseChildren, type AtlasCourse } from "../../core/course-atlas";

export interface TreeLesson {
  id: string;
  title: string;
  url: string;
}

/** One course in a branch, placed twice: a left-to-right tree (wide screens) and an indented outline (phones). */
export interface PlacedCourse {
  id: string;
  parentId?: string;
  title: string;
  goal: string;
  lessons: TreeLesson[];
  /** Lesson ids in this course and every course under it. */
  subtreeLessons: string[];
  depth: number;
  /** Row of the node's center in the wide layout (half rows allowed). */
  row: number;
  /** Row in the phone outline (pre-order). */
  line: number;
  hasChildren: boolean;
}

export interface PlacedBranch {
  course: AtlasCourse;
  nodes: PlacedCourse[];
  /** Columns and rows of the wide layout; depth and lines of the phone layout. */
  cols: number;
  rows: number;
  lines: number;
}

/** Tidy left-to-right layout: leaves take one row each, a parent sits at the middle of its children. */
export function placeBranch(branch: AtlasCourse, lessonById: ReadonlyMap<string, TreeLesson>): PlacedBranch {
  const nodes: PlacedCourse[] = [];
  let nextRow = 0;
  let nextLine = 0;
  function visit(course: AtlasCourse, depth: number, parentId?: string): PlacedCourse {
    const node: PlacedCourse = {
      id: course.id, parentId, title: course.title, goal: course.goal, depth, row: 0, line: nextLine++,
      lessons: course.lessonIds.flatMap((id) => lessonById.get(id) ?? []),
      subtreeLessons: [], hasChildren: false,
    };
    nodes.push(node);
    const children = courseChildren(course.id).map((child) => visit(child, depth + 1, course.id));
    node.hasChildren = children.length > 0;
    node.subtreeLessons = [...node.lessons.map(({ id }) => id), ...children.flatMap((child) => child.subtreeLessons)];
    node.row = children.length ? (children[0]!.row + children.at(-1)!.row) / 2 : nextRow++;
    return node;
  }
  visit(branch, 0);
  return {
    course: branch, nodes,
    cols: Math.max(...nodes.map(({ depth }) => depth)) + 1,
    rows: nextRow,
    lines: nextLine,
  };
}

/** Share of a column a card covers in the wide layout; the rest is the gap the connectors cross. */
export const CARD_SHARE = 0.8;

/** Wide connector, in column/row units: from the parent's right edge to the child's left edge. */
export function widePath(parent: PlacedCourse, child: PlacedCourse) {
  const x1 = parent.depth + CARD_SHARE;
  const x2 = child.depth;
  const mid = (x1 + x2) / 2;
  const y1 = parent.row + 0.5;
  const y2 = child.row + 0.5;
  return `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
}

/** Phone connector, in indent/line units: down the parent's gutter, then a rounded turn into the child. */
export function outlinePath(parent: PlacedCourse, child: PlacedCourse) {
  const x = parent.depth + 0.5;
  const y1 = parent.line + 0.5;
  const y2 = child.line + 0.5;
  return `M ${x} ${y1} V ${y2 - 0.25} Q ${x} ${y2}, ${x + 0.35} ${y2} H ${child.depth}`;
}
