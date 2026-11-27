import type { Lesson } from "./content";
import type { GlossaryTerm, Source } from "./contracts/registry";
import { buildLessonGraph, mechanismConnections } from "./lesson-graph";
import { MECHANISM_LABELS } from "./mechanisms";

export const KNOWLEDGE_GROUPS = {
  mechanism: { label: "Mechanism", plural: "Mechanisms", radius: 104 },
  lesson: { label: "Lesson", plural: "Lessons", radius: 175 },
  term: { label: "Glossary term", plural: "Glossary terms", radius: 241 },
  source: { label: "Source", plural: "Sources", radius: 325 },
} as const;

type Kind = keyof typeof KNOWLEDGE_GROUPS;
export const KNOWLEDGE_KINDS = Object.keys(KNOWLEDGE_GROUPS) as Kind[];
interface Node {
  id: string;
  kind: Kind;
  title: string;
  description?: string;
  href?: string;
}
interface Edge {
  a: string;
  b: string;
  fromA: string;
  fromB: string;
}

export const glossarySlug = (term: string) => term.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Only connect entries and lessons that exist on this build. */
export function buildKnowledgeGraph(lessons: readonly Lesson[], glossary: readonly GlossaryTerm[], sources: readonly Source[]) {
  const graph = buildLessonGraph(lessons.map(({ data, url }) => ({ ...data, url })));
  const lessonById = new Map(lessons.map((lesson) => [lesson.data.id, lesson]));
  const termId = (term: string) => `term:${term.toLowerCase()}`;
  const nodes: Node[] = [
    ...lessons.map(({ data, url }): Node => ({
      id: `lesson:${data.id}`, kind: "lesson", title: data.title, description: data.takeaway.so, href: url,
    })),
    ...mechanismConnections(graph).map(({ mechanism, teachers, downstream }): Node => {
      const primary = teachers.find((teacher) => teacher.status === "shipped") ?? teachers[0];
      const teacher = primary && lessonById.get(primary.id);
      const example = downstream[0] && lessonById.get(downstream[0].id);
      return {
        id: `mechanism:${mechanism}`, kind: "mechanism", title: MECHANISM_LABELS[mechanism],
        description: teacher?.data.takeaway.howItWorks ?? example?.data.takeaway.howItWorks,
        href: teacher?.url,
      };
    }),
    ...glossary.map((term): Node => ({
      id: termId(term.term), kind: "term", title: term.term,
      description: term.short, href: `/cheat-sheet/#term-${glossarySlug(term.term)}`,
    })),
    ...sources.map((source): Node => ({
      id: `source:${source.id}`, kind: "source", title: source.title,
      description: source.note ?? [...source.authors, source.container, source.year].filter(Boolean).join(" · "),
      href: `/references/#${source.id}`,
    })),
  ];
  const index = new Map(nodes.map((node) => [node.id, node]));
  const edges = new Map<string, Edge>();
  function connect(a: string, b: string, fromA: string, fromB: string) {
    if (a === b || !index.has(a) || !index.has(b)) return;
    const key = JSON.stringify([a, b, fromA]);
    edges.set(key, { a, b, fromA, fromB });
  }

  for (const edge of graph.edges) {
    if (edge.relation === "teaches") connect(edge.source, edge.target, "Teaches", "Taught in");
    else connect(edge.source, edge.target, "Used in", "Uses");
  }
  for (const { data } of lessons) {
    const lesson = `lesson:${data.id}`;
    for (const term of data.terms) connect(lesson, termId(term), "Defines", "Appears in");
    const citations = [...data.sources, ...data.takeaway.sources, ...data.checks.flatMap((check) => check.sources ?? [])];
    for (const source of citations) connect(lesson, `source:${source}`, "Cites", "Cited by");
  }
  for (const term of glossary) {
    const id = termId(term.term);
    for (const related of term.seeAlso) {
      const [a, b] = [id, termId(related)].sort();
      connect(a!, b!, "See also", "See also");
    }
    for (const lesson of term.lessons) connect(`lesson:${lesson}`, id, "Defines", "Appears in");
  }
  for (const source of sources) {
    for (const lesson of source.usedIn) connect(`lesson:${lesson}`, `source:${source.id}`, "Cites", "Cited by");
  }
  return { nodes, edges: [...edges.values()] };
}
