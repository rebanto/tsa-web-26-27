import type { LessonFrontmatter } from "../../core/contracts/lesson";
import { splitProse, type ProseStep } from "../../core/lesson-steps";

/** Props every lesson experience receives from the lesson route (src/experiences/README.md). */
export interface WorkshopProps {
  lesson: LessonFrontmatter;
  all: (Pick<LessonFrontmatter, "id" | "section" | "order" | "title" | "status" | "mechanisms" | "because"> & { url: string })[];
  url: string;
  previous?: { url: string; title: string };
  next?: { url: string; title: string };
}

/** The prose split at its `<!-- step: … -->` markers, looked up by heading. */
export function proseByTitle(html: string): { all: ProseStep[]; get: (title: string) => string } {
  const all = splitProse(html);
  return {
    all,
    get(title) {
      const step = all.find((item) => item.title === title);
      if (!step) throw new Error(`Tools lesson prose has no step titled “${title}”.`);
      return [step.before, step.after].filter(Boolean).join("\n");
    },
  };
}

/**
 * One line per Tools lesson for the index. `specimen` is a short factual label
 * for what the lesson hands you; it never invents results.
 */
export const stations: Record<string, { verb: string; kind: string; detail: string; specimen: string }> = {
  "t1-tool-guide": {
    verb: "Pick a tool",
    kind: "Matchmaker",
    detail: "Start from the job: a source to cite, notes to study, or math to check. Then compare how you would verify each tool's answer.",
    specimen: "5 tools · 4 jobs",
  },
  "t2-prompts-studying": {
    verb: "Ask for help",
    kind: "Prompt workbench",
    detail: "Keep the equation fixed and change the request. Which recorded reply still leaves you a step to do?",
    specimen: "3x + 5 = 20",
  },
  "t3-hallucination-autopsy": {
    verb: "Check a claim",
    kind: "Autopsy table",
    detail: "Take a recorded answer about Neptune apart claim by claim and test each one against evidence.",
    specimen: "3 claims · 4 links",
  },
  "t4-model-detective": {
    verb: "Test a model",
    kind: "Case board",
    detail: "Ten recorded replies, four probes to spend. Note what you observe, then compare with the evidence.",
    specimen: "10 probes · pick 4",
  },
  "t5-prompt-injection": {
    verb: "Defend a helper",
    kind: "Red-team review",
    detail: "A study helper holds a made-up quiz key. See which patch kept it private across four recorded tests.",
    specimen: "3 versions · 4 tests",
  },
};
