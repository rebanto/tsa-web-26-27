/**
 * Model Explorer data (/labs/models/). Every number comes from the model's own
 * Artificial Analysis page, opened on CHECKED_ON; each model's source id is
 * `aa-<id>` in content/sources/labs-models.yaml. "minutes" is AA's time per
 * Intelligence Index task; "ttft" is seconds to the first answer token.
 * Efforts are listed highest score first, as the pages list them.
 */
// cspell:ignore ttft xhigh Fable Astra Neon Luna Hy4 Kimi GLM SpaceXAI Muse

export const CHECKED_ON = "2026-11-27";
export const INDEX_VERSION = "v5.0.2";

export interface Effort {
  /** The effort setting AA tested ("default" when the model has one setting). */
  level: string;
  /** Artificial Analysis Intelligence Index, 0–100. */
  index: number;
  /** Minutes per Intelligence Index task (lower is faster). */
  minutes: number;
  /** Seconds to the first answer token, including thinking time. */
  ttft: number;
}

export interface Model {
  id: string;
  name: string;
  maker: string;
  /** Open weights: anyone can download and run the model. */
  open: boolean;
  released: string;
  /** Context window in tokens, as AA rounds it. */
  context: number;
  /** US dollars per 1M input tokens, on the maker's own API. */
  input: number;
  /** US dollars per 1M output tokens, on the maker's own API. */
  output: number;
  efforts: Effort[];
}

export const sourceId = (m: Pick<Model, "id">) => `aa-${m.id}`;
/** The highest-scoring effort, the one the charts use by default. */
export const top = (m: Model): Effort => m.efforts[0]!;

export const MODELS: Model[] = [
  {
    id: "claude-fable-5-2", name: "Claude Fable 5.2", maker: "Anthropic", open: false, released: "2026-11-09",
    context: 1_000_000, input: 8, output: 40,
    efforts: [{ level: "max", index: 65, minutes: 40.5, ttft: 238.81 }, { level: "xhigh", index: 62, minutes: 24, ttft: 77.4 }, { level: "high", index: 62, minutes: 14.6, ttft: 28.21 }, { level: "medium", index: 56, minutes: 6.6, ttft: 12.46 }, { level: "low", index: 54, minutes: 5.4, ttft: 8.84 }],
  },
  {
    id: "gpt-6-2-astra", name: "GPT-6.2 Astra", maker: "OpenAI", open: false, released: "2026-11-17",
    context: 1_000_000, input: 8, output: 40,
    efforts: [{ level: "max", index: 62, minutes: 16.2, ttft: 180.16 }, { level: "xhigh", index: 62, minutes: 9, ttft: 59.34 }, { level: "high", index: 60, minutes: 6.9, ttft: 27.77 }, { level: "medium", index: 57, minutes: 5.3, ttft: 4.09 }, { level: "low", index: 46, minutes: 2.2, ttft: 3.13 }],
  },
  {
    id: "gemini-4-neon", name: "Gemini 4 Neon", maker: "Google", open: false, released: "2026-11-18",
    context: 1_000_000, input: 3, output: 15,
    efforts: [{ level: "xhigh", index: 62, minutes: 27.1, ttft: 65.03 }, { level: "high", index: 60, minutes: 14.9, ttft: 36.2 }, { level: "medium", index: 55, minutes: 8.8, ttft: 27.93 }, { level: "low", index: 44, minutes: 3.8, ttft: 19.51 }],
  },
  {
    id: "claude-opus-5-5", name: "Claude Opus 5.5", maker: "Anthropic", open: false, released: "2026-09-22",
    context: 1_000_000, input: 4, output: 20,
    efforts: [{ level: "max", index: 59, minutes: 24.8, ttft: 354.28 }, { level: "xhigh", index: 58, minutes: 15.5, ttft: 84.76 }, { level: "high", index: 52, minutes: 9.1, ttft: 23.92 }, { level: "medium", index: 48, minutes: 6.8, ttft: 14.05 }, { level: "low", index: 35, minutes: 2.9, ttft: 5.6 }],
  },
  {
    id: "gpt-6-2-sol", name: "GPT-6.2 Sol", maker: "OpenAI", open: false, released: "2026-11-17",
    context: 1_000_000, input: 2, output: 10,
    efforts: [{ level: "max", index: 57, minutes: 11.5, ttft: 119.97 }, { level: "xhigh", index: 56, minutes: 7.2, ttft: 52.57 }, { level: "high", index: 55, minutes: 6, ttft: 19.54 }, { level: "medium", index: 52, minutes: 4, ttft: 4.03 }, { level: "low", index: 41, minutes: 1.8, ttft: 2.16 }],
  },
  {
    id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", maker: "Anthropic", open: false, released: "2026-09-28",
    context: 1_000_000, input: 2, output: 10,
    efforts: [{ level: "max", index: 55, minutes: 31.1, ttft: 250.47 }, { level: "xhigh", index: 50, minutes: 13.8, ttft: 36.62 }, { level: "high", index: 41, minutes: 6.9, ttft: 12.83 }, { level: "medium", index: 31, minutes: 3.7, ttft: 5.03 }, { level: "low", index: 26, minutes: 2.6, ttft: 3.43 }],
  },
  {
    id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", maker: "Google", open: false, released: "2026-11-12",
    context: 1_000_000, input: 1.5, output: 7.5,
    efforts: [{ level: "xhigh", index: 54, minutes: 14.7, ttft: 50.57 }, { level: "high", index: 51, minutes: 7.8, ttft: 17.91 }, { level: "medium", index: 41, minutes: 3.9, ttft: 12.6 }, { level: "low", index: 27, minutes: 1.6, ttft: 6.42 }],
  },
  {
    id: "muse-wonder", name: "Muse Wonder", maker: "Meta", open: false, released: "2026-10-12",
    context: 1_000_000, input: 4, output: 20,
    efforts: [{ level: "max", index: 44, minutes: 19.5, ttft: 30.85 }, { level: "high", index: 41, minutes: 13.6, ttft: 13.39 }],
  },
  {
    id: "claude-haiku-5-5", name: "Claude Haiku 5.5", maker: "Anthropic", open: false, released: "2026-10-07",
    context: 1_000_000, input: 0.1, output: 0.5,
    efforts: [{ level: "max", index: 37, minutes: 15.3, ttft: 201.8 }, { level: "xhigh", index: 35, minutes: 9.7, ttft: 49.17 }, { level: "high", index: 30, minutes: 6.4, ttft: 20.32 }, { level: "medium", index: 25, minutes: 4, ttft: 9.86 }, { level: "low", index: 19, minutes: 2.1, ttft: 7.12 }],
  },
  {
    id: "gpt-6-luna", name: "GPT-6 Luna", maker: "OpenAI", open: false, released: "2026-09-22",
    context: 1_000_000, input: 0.1, output: 0.5,
    efforts: [{ level: "max", index: 28, minutes: 9.7, ttft: 62.77 }, { level: "xhigh", index: 23, minutes: 6, ttft: 14.96 }, { level: "high", index: 21, minutes: 4.4, ttft: 9.2 }, { level: "medium", index: 18, minutes: 2.9, ttft: 5.05 }, { level: "low", index: 10, minutes: 0.5, ttft: 2.04 }, { level: "non-reasoning", index: 9, minutes: 1.6, ttft: 1.33 }],
  },
  {
    id: "grok-4-7", name: "Grok 4.7", maker: "SpaceXAI", open: false, released: "2026-09-21",
    context: 500_000, input: 2, output: 6,
    efforts: [{ level: "xhigh", index: 35, minutes: 22.9, ttft: 51.28 }, { level: "high", index: 35, minutes: 19.4, ttft: 32.73 }, { level: "low", index: 31, minutes: 9.6, ttft: 11.12 }],
  },
  {
    id: "kimi-k3-1-pro", name: "Kimi K3.1 Pro", maker: "Kimi", open: true, released: "2026-10-23",
    context: 1_000_000, input: 2, output: 10,
    efforts: [{ level: "default", index: 47, minutes: 32.9, ttft: 154.42 }],
  },
  {
    id: "tencent-hy4", name: "Tencent Hy4", maker: "Tencent", open: true, released: "2026-11-03",
    context: 1_000_000, input: 0.83, output: 2.5,
    efforts: [{ level: "default", index: 35, minutes: 13.3, ttft: 109.03 }],
  },
  {
    id: "deepseek-v4-1-flash-1017", name: "DeepSeek V4.1 Flash 1017", maker: "DeepSeek", open: true, released: "2026-10-17",
    context: 1_000_000, input: 0.3, output: 1.2,
    efforts: [{ level: "max", index: 32, minutes: 13.2, ttft: 46.29 }, { level: "high", index: 29, minutes: 10.2, ttft: 19.08 }, { level: "non-reasoning", index: 19, minutes: 6.6, ttft: 1.07 }],
  },
  {
    id: "glm-5-3", name: "GLM-5.3", maker: "Z AI", open: true, released: "2026-08-18",
    context: 1_000_000, input: 1.4, output: 4.4,
    efforts: [{ level: "max", index: 32, minutes: 25.7, ttft: 62.58 }, { level: "low", index: 23, minutes: 12, ttft: 4.84 }],
  },
  {
    id: "mistral-large-4", name: "Mistral Large 4", maker: "Mistral", open: true, released: "2026-10-29",
    context: 1_000_000, input: 0.7, output: 2.1,
    efforts: [{ level: "high", index: 26, minutes: 15.5, ttft: 58.02 }, { level: "medium", index: 23, minutes: 11.4, ttft: 34.11 }],
  },
];

/** The nine tests inside Intelligence Index v5.0.2 (aa-intelligence-methodology). */
export const BENCHMARKS = [
  { group: "Knowledge work", name: "AA-Briefcase", weight: 15, does: "Multi-week business projects with many files, graded on results and presentation.", not: "Graded partly by other AI models, so it isn't a human manager's review." },
  { group: "Knowledge work", name: "AutomationBench-AA", weight: 5, does: "Automating office workflows by calling real-style app APIs.", not: "Runs in a test environment, not inside your own apps and accounts." },
  { group: "Knowledge work", name: "GDP.pdf", weight: 5, does: "Answering questions grounded in long professional PDFs.", not: "One turn, no tools or browsing, unlike most real research." },
  { group: "Coding", name: "FrontierCode-AA 2.0", weight: 15, does: "Making changes to real open-source code that a maintainer would merge.", not: "Covers 132 tasks in certain projects, not your codebase or language." },
  { group: "Coding", name: "Terminal-Bench 4.1", weight: 10, does: "Finishing tasks in a computer terminal, checked by tests.", not: "Pass or fail only. It doesn't score how readable the work is." },
  { group: "Science", name: "Terminal-Bench-Science 0.1", weight: 15, does: "Research workflow tasks from five scientific fields, checked by tests.", not: "Seventy tasks. A lab's own experiments still need checking." },
  { group: "Science", name: "CritPt v2 (hard subset)", weight: 10, does: "Hard physics research problems with exact answers.", not: "Forty problems, so a few answers move the score a lot." },
  { group: "General", name: "AA-Omniscience", weight: 15, does: "Facts across 42 topics, with a penalty for confident wrong answers.", not: "Knowing a fact here doesn't mean it's right about your topic." },
  { group: "General", name: "HLE-Diamond", weight: 10, does: "1,000 expert-level reasoning and knowledge questions, some with images. Models answer without tools.", not: "It measures exam performance. Creative work needs a different test." },
] as const;
