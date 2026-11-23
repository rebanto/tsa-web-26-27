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
  "study-from-notes": { label: "Study from your notes", description: "Work from the material your class actually uses." },
  "cited-search": { label: "Find a source", description: "Follow an answer back to evidence you can inspect." },
  "general-chat": { label: "Draft and brainstorm", description: "Generate ideas, then check the claims yourself." },
  "math-verification": { label: "Check the math", description: "Compare a calculated answer with your own working." },
};

export const ANSWER_METHODS: Record<string, string> = {
  generates: "Generates text",
  "looks-up-with-citations": "Uses sources and citations",
  calculates: "Calculates an answer",
};

export function filterTools(specs: readonly ToolSpec[], task: string, query: string): ToolSpec[] {
  const search = query.trim().toLocaleLowerCase();
  return specs.filter((tool) => (task === "all" || tool.taskGroup === task) &&
    (!search || `${tool.name} ${tool.bestForSchool} ${tool.answerMethod}`.toLocaleLowerCase().includes(search)));
}
