import { DRAFT_MECHANISMS, MECHANISMS, MechanismId, type Section } from "./contracts/vocab";
import { MECHANISM_LABELS } from "./mechanisms";

export interface GraphLesson {
  id: string;
  title: string;
  section: Section;
  status: "draft" | "shipped";
  url: string;
  mechanisms?: MechanismId[];
  because?: MechanismId[];
}
export interface GraphNode {
  id: string;
  label: string;
  kind: "foundation" | "mechanism" | "application";
  lesson?: GraphLesson;
}
export interface GraphEdge { source: string; target: string; relation: "teaches" | "applies" }

/** Input is already visibility-filtered by the build; never add planned lessons. */
export function buildLessonGraph(lessons: readonly GraphLesson[]) {
  const edges: GraphEdge[] = [];
  for (const lesson of lessons) {
    for (const mechanism of new Set(lesson.mechanisms ?? [])) {
      edges.push({ source: `lesson:${lesson.id}`, target: `mechanism:${mechanism}`, relation: "teaches" });
    }
    for (const mechanism of new Set(lesson.because ?? [])) {
      edges.push({ source: `mechanism:${mechanism}`, target: `lesson:${lesson.id}`, relation: "applies" });
    }
  }
  const concepts = MechanismId.options.filter((mechanism) => edges.some((edge) => edge.source === `mechanism:${mechanism}` || edge.target === `mechanism:${mechanism}`));
  const nodes: GraphNode[] = [
    ...lessons.filter((lesson) => lesson.section === "fundamentals").map((lesson): GraphNode => ({ id: `lesson:${lesson.id}`, label: lesson.title, kind: "foundation", lesson })),
    ...concepts.map((mechanism): GraphNode => ({ id: `mechanism:${mechanism}`, label: MECHANISM_LABELS[mechanism], kind: "mechanism" })),
    ...lessons.filter((lesson) => lesson.section !== "fundamentals").map((lesson): GraphNode => ({ id: `lesson:${lesson.id}`, label: lesson.title, kind: "application", lesson })),
  ];
  return { nodes, edges };
}

export function graphNeighbors(id: string, edges: readonly GraphEdge[]): Set<string> {
  return new Set([id, ...edges.filter((edge) => edge.source === id || edge.target === id).flatMap((edge) => [edge.source, edge.target])]);
}

export function mechanismConnections({ nodes, edges }: ReturnType<typeof buildLessonGraph>) {
  const lessons = new Map(nodes.flatMap((node) => node.lesson ? [[node.id, node.lesson] as const] : []));

  const visibleDrafts = DRAFT_MECHANISMS.filter((mechanism) => nodes.some(({ id }) => id === `mechanism:${mechanism}`));
  return [...MECHANISMS, ...visibleDrafts].map((mechanism) => {
    const id = `mechanism:${mechanism}`;
    const teachers = edges.filter((edge) => edge.relation === "teaches" && edge.target === id)
      .map((edge) => lessons.get(edge.source)!);
    const downstream = edges.filter((edge) => edge.relation === "applies" && edge.source === id)
      .map((edge) => lessons.get(edge.target)!);
    return { mechanism, teachers, downstream };
  });
}
