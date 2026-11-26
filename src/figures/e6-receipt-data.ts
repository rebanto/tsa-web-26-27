// cspell:ignore Luccioni Jernite Strubell Delavande Pierrard Elsworth AnimateDiff gridline gridlines
/**
 * E6 figure 4.16 data: the energy and privacy receipt. Every energy value is
 * one a source printed. The only change is the unit: Luccioni et al. report
 * kWh per 1,000 uses, which is the same number as Wh per use (shown in the
 * lesson's How this works panel). tests/e6-receipt-data.test.ts repeats that
 * conversion from the printed inputs and checks the video totals against the
 * paper's own table, so a typo fails.
 *
 * Privacy lines describe only what each provider's page said on `checkedOn`.
 * Where a page is silent, the line says so instead of guessing.
 */

export type Task = "text" | "image" | "video";

export const TASKS: { id: Task; label: string }[] = [
  { id: "text", label: "Text answer" },
  { id: "image", label: "Image" },
  { id: "video", label: "Short video" },
];

/** Inputs exactly as printed, in the source's own unit. */
export const PRINTED = {
  /** Luccioni et al. (2024), Table 2, mean kWh per 1,000 queries. */
  textGenerationKwhPer1000: 0.047,
  imageGenerationKwhPer1000: 2.907,
  /** Section 4.1: the least efficient image generation model, kWh per 1,000 inferences. */
  leastEfficientImageKwhPer1000: 11.49,
  /** Section 4.1, citing the EPA: one average smartphone charge, kWh. */
  smartphoneChargeKwh: 0.022,
  /** Delavande et al. (2025), Table 4, Wh per video at default settings (GPU, CPU, RAM). */
  animateDiffWh: { gpu: 0.115, cpu: 0.016, ram: 0.008 },
  wan14bWh: { gpu: 359.7, cpu: 35.6, ram: 19.8 },
  /** Section 5.2, the paper's own totals in prose. */
  videoLowestTotalWh: 0.14,
  videoHighestTotalWh: 415,
  /** Elsworth et al. (2025), median Gemini Apps text prompt, May 2025, Wh. */
  geminiComprehensiveWh: 0.24,
  geminiNarrowWh: 0.1,
} as const;

/** kWh per 1,000 uses → Wh per use. 1 kWh = 1,000 Wh, so the number is unchanged. */
export const whPerUse = (kwhPer1000: number): number => (kwhPer1000 * 1000) / 1000;
/** kWh → Wh. */
export const kwhToWh = (kwh: number): number => kwh * 1000;

export interface EnergyLine {
  id: string;
  task: Task | "scale";
  /** Who measured it: an outside study, or the company about its own service. */
  by: "study" | "company" | "reference";
  label: string;
  /** Lowest value printed, Wh per use. */
  low: number;
  /** Highest value printed, when the source gives one. */
  high?: number;
  /** How the value reads aloud and on the receipt. */
  value: string;
  /** What exactly was measured, in plain words. */
  measured: string;
  sourceId: string;
  /** Short credit for the receipt line. */
  credit: string;
}

export const ENERGY_LINES: EnergyLine[] = [
  {
    id: "text-study",
    task: "text",
    by: "study",
    label: "Small open text models",
    low: whPerUse(PRINTED.textGenerationKwhPer1000),
    value: "0.047 Wh on average",
    measured: "Eight open models (GPT-2 and others, up to 6.7 billion parameters) on one cloud GPU, each writing only 10 new tokens: a few words, far shorter than most chatbot answers.",
    sourceId: "luccioni-2024-power-hungry",
    credit: "Luccioni, Jernite & Strubell, FAccT 2024, Table 2",
  },
  {
    id: "text-company",
    task: "text",
    by: "company",
    label: "Gemini text prompt",
    low: PRINTED.geminiNarrowWh,
    high: PRINTED.geminiComprehensiveWh,
    value: "0.10 to 0.24 Wh",
    measured: "The median Gemini app text prompt in May 2025, by Google's own two methods: 0.10 Wh counting only the AI chips at work, 0.24 Wh adding host computers, idle machines and data-center overhead. Google says no independent third party has verified it.",
    sourceId: "elsworth-2025-gemini-energy",
    credit: "Elsworth et al. (Google), 2025; Google Cloud blog",
  },
  {
    id: "image-study",
    task: "image",
    by: "study",
    label: "Open image models",
    low: whPerUse(PRINTED.imageGenerationKwhPer1000),
    high: whPerUse(PRINTED.leastEfficientImageKwhPer1000),
    value: "2.9 Wh on average, 11.49 Wh for the least efficient",
    measured: "Eight open image generators (Stable Diffusion and similar) on one cloud GPU, one image each. The low end is the average, not the most efficient model, which the paper doesn't give.",
    sourceId: "luccioni-2024-power-hungry",
    credit: "Luccioni, Jernite & Strubell, FAccT 2024, Table 2 and §4.1",
  },
  {
    id: "video-study",
    task: "video",
    by: "study",
    label: "Open video models",
    low: PRINTED.videoLowestTotalWh,
    high: PRINTED.videoHighestTotalWh,
    value: "0.14 Wh to over 415 Wh",
    measured: "Seven open video generators on one dedicated GPU, one clip each at default settings: from 16 frames at 512×512 (AnimateDiff) to 81 frames at 720×1280 (WAN2.1, 14B). These sources give no figure for commercial video tools.",
    sourceId: "delavande-2025-video-energy",
    credit: "Delavande, Pierrard & Luccioni, 2025, §5.2 and Table 4",
  },
  {
    id: "phone-charge",
    task: "scale",
    by: "reference",
    label: "Charging a phone once, for scale",
    low: kwhToWh(PRINTED.smartphoneChargeKwh),
    value: "22 Wh",
    measured: "An average smartphone charge, the EPA figure Luccioni and colleagues used.",
    sourceId: "luccioni-2024-power-hungry",
    credit: "EPA figure, cited by Luccioni et al., §4.1",
  },
];

/** The log scale's ends, in Wh. Every printed value fits between them. */
export const SCALE = { min: 0.01, max: 1000 } as const;
export const SCALE_TICKS = [0.01, 0.1, 1, 10, 100, 1000] as const;

/** Position on the log scale, 0–100%. */
export function scalePct(wh: number): number {
  const span = Math.log10(SCALE.max) - Math.log10(SCALE.min);
  const pct = ((Math.log10(wh) - Math.log10(SCALE.min)) / span) * 100;
  return Math.min(100, Math.max(0, pct));
}

export const formatWh = (wh: number): string => (wh >= 1 ? wh.toLocaleString("en-US") : String(wh));

export type Account = "personal" | "school";

export interface PrivacyLine {
  /** The question every row answers. */
  topic: "training" | "kept" | "people" | "choices";
  text: string;
  sourceId: string;
  /** True when the page is silent on this question. */
  unknown?: true;
}

export interface PrivacyCard {
  provider: string;
  account: Account;
  /** Which version of the product this is. */
  plan: string;
  checkedOn: string;
  lines: PrivacyLine[];
}

export const TOPIC_LABEL: Record<PrivacyLine["topic"], string> = {
  training: "Trains AI on your chats?",
  kept: "How long it's kept",
  people: "Can people read it?",
  choices: "What you can choose",
};

export const PRIVACY: PrivacyCard[] = [
  {
    provider: "Google Gemini",
    account: "personal",
    plan: "Personal Google account",
    checkedOn: "2026-11-26",
    lines: [
      { topic: "training", text: "A Gemini History setting decides whether your future chats train Google's AI models. With it off, a chat you send feedback on can still be used. Temporary chats aren't used for training.", sourceId: "gemini-apps-privacy-hub" },
      { topic: "kept", text: "History deletes itself after 18 months unless you pick 3 months, 36 months or never. With History off, chats are still kept about 2 months.", sourceId: "gemini-apps-privacy-hub" },
      { topic: "people", text: "Yes, some chats, whatever your settings. A chat a reviewer saw is kept up to 3 years, even if you delete it.", sourceId: "gemini-apps-privacy-hub" },
      { topic: "choices", text: "Turn off training, use a temporary chat, or shorten auto-delete. Google asks you not to enter anything you wouldn't want a reviewer to see.", sourceId: "gemini-apps-privacy-hub" },
    ],
  },
  {
    provider: "Google Gemini",
    account: "school",
    plan: "Gemini for Education (school Google account)",
    checkedOn: "2026-11-26",
    lines: [
      { topic: "training", text: "No. Google says school data isn't used to train AI models.", sourceId: "gemini-for-education" },
      { topic: "kept", text: "Your school's admins choose 3, 18 or 36 months. The default is 18 months. With history off, Google can keep chats for up to 72 hours.", sourceId: "workspace-gemini-privacy-hub" },
      { topic: "people", text: "Google says school data isn't reviewed by people.", sourceId: "gemini-for-education" },
      { topic: "choices", text: "Admins decide whether chats are saved and for how long. Ask your school what it set.", sourceId: "workspace-gemini-privacy-hub" },
    ],
  },
  {
    provider: "ChatGPT",
    account: "personal",
    plan: "ChatGPT Free (personal account)",
    checkedOn: "2026-11-26",
    lines: [
      { topic: "training", text: "Yes by default. You can turn off \"Improve the model for everyone.\" After a thumbs up or down, that whole chat may still be used for training.", sourceId: "openai-data-controls" },
      { topic: "kept", text: "Saved chats stay until you delete them. A temporary chat stays out of history, but OpenAI may keep a copy up to 30 days for safety.", sourceId: "openai-temporary-chat" },
      { topic: "people", text: "The pages we checked don't say.", sourceId: "openai-data-controls", unknown: true },
      { topic: "choices", text: "Turn off training, use a temporary chat, export your data or delete your account in Settings.", sourceId: "openai-data-controls" },
    ],
  },
  {
    provider: "ChatGPT",
    account: "school",
    plan: "ChatGPT Edu (only if your school has a workspace)",
    checkedOn: "2026-11-26",
    lines: [
      { topic: "training", text: "Not by default, OpenAI says.", sourceId: "openai-data-controls" },
      { topic: "kept", text: "The workspace can set its own retention rules.", sourceId: "openai-data-controls" },
      { topic: "people", text: "The pages we checked don't say.", sourceId: "openai-data-controls", unknown: true },
      { topic: "choices", text: "You can't delete a managed account yourself. Ask the workspace owner.", sourceId: "openai-data-controls" },
    ],
  },
];

/** The pages a student can open from the receipt. Titles and URLs match content/sources/ (a test checks). */
export const SOURCE_PAGES: Record<string, { title: string; url: string }> = {
  "gemini-apps-privacy-hub": { title: "Gemini Apps Privacy Hub", url: "https://support.google.com/gemini/answer/13594961?hl=en" },
  "gemini-for-education": { title: "Gemini for Education", url: "https://edu.google.com/intl/ALL_us/ai/gemini-for-education/" },
  "workspace-gemini-privacy-hub": { title: "Generative AI in Google Workspace Privacy Hub", url: "https://knowledge.workspace.google.com/admin/generative-ai/generative-ai-in-google-workspace-privacy-hub?hl=en" },
  "openai-data-controls": { title: "Data controls in ChatGPT", url: "https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt" },
  "openai-temporary-chat": { title: "Temporary chat in ChatGPT", url: "https://help.openai.com/en/articles/8914046-temporary-chat-in-chatgpt" },
};

export const formatDate = (iso: string): string =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
