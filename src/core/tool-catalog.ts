/** A view of the dated tool rows already authored in the T1 lesson. */
export interface ToolSpec {
  name: string;
  taskGroup: string;
  answerMethod: string;
  bestForSchool: string;
  freeTier: string;
  citations: string;
  privacyNote: string;
  checkedOn: string;
  /** Per-fact source ids, e.g. { "Age": "perplexity-terms" }. */
  sources?: Record<string, string>;
}

export const TOOL_TASKS: Record<string, { label: string; description: string }> = {
  "study-from-notes": { label: "Study from your notes", description: "Ask questions about your class notes." },
  "cited-search": { label: "Find a source", description: "Find a source you can read and verify." },
  "general-chat": { label: "Draft and brainstorm", description: "Generate ideas, then check the claims yourself." },
  "math-verification": { label: "Check the math", description: "Compare the tool's answer with your own work." },
};

export const ANSWER_METHODS: Record<string, string> = {
  generates: "Generates text",
  "looks-up-with-citations": "Uses sources and citations",
  calculates: "Calculates an answer",
};

export function filterTools(specs: readonly ToolSpec[], task: string): ToolSpec[] {
  return specs.filter((tool) => task === "all" || tool.taskGroup === task);
}
