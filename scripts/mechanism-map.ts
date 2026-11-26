/** Print the shipped lesson connections using the same graph as the Cheat Sheet. */
import { buildLessonGraph, mechanismConnections } from "../src/core/lesson-graph";
import { loadContent } from "./lib/load-content";

const { bundle, errors } = loadContent(process.cwd());
const shipped = bundle.lessons.filter(({ data }) => data.status === "shipped").map(({ data }) => ({
  ...data,
  url: `/${data.section}/${data.id}/`,
}));
const lessonIds = (lessons: readonly { id: string }[]) => lessons.map((lesson) => lesson.id).join(", ");
console.log("Mechanism map (shipped lessons):");
for (const { mechanism, teachers, downstream } of mechanismConnections(buildLessonGraph(shipped))) {
  console.log(`${mechanism} (${lessonIds(teachers) || "no teacher"}) -> ${lessonIds(downstream) || "no downstream lesson yet"}`);
}
for (const error of errors) console.error(error);
if (errors.length) process.exitCode = 1;
