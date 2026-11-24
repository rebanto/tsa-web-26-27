import type { LessonFrontmatter } from "../../core/contracts/lesson";

export interface WorkshopProps {
  lesson: LessonFrontmatter;
  all: (Pick<LessonFrontmatter, "id" | "section" | "order" | "title" | "status" | "mechanisms" | "because"> & { url: string })[];
  url: string;
  previous?: { url: string; title: string };
  next?: { url: string; title: string };
}

export const stations: Record<string, { kind: string; job: string; detail: string }> = {
  "t1-tool-guide": { kind: "Tool finder", job: "Choose a tool", detail: "Find a source, study from notes, or check the math. Compare how you would verify the answer." },
  "t2-prompts-studying": { kind: "Prompt workbench", job: "Get a useful hint", detail: "Keep the equation. Change the request. See which reply leaves you a step to solve." },
  "t3-hallucination-autopsy": { kind: "Evidence file", job: "Check a claim", detail: "A slide about Neptune needs evidence. Mark the parts of a recorded answer you can actually support." },
  "t4-model-detective": { kind: "Probe deck", job: "Test a model", detail: "Choose four probes, make observations, then compare your notes with the evidence." },
  "t5-prompt-injection": { kind: "Defense review", job: "Protect a quiz key", detail: "Compare three versions of a study helper. Which one protects the key and still helps a student?" },
};
