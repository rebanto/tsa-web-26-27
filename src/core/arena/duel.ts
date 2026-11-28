/**
 * Judge vs. Judge (/arena/duel/): quick rounds where players predict what a recorded
 * model did. Every round is built from a real recording (or a real Human or AI? text):
 *
 * - next-token: which token the model rated most likely, from its recorded probabilities.
 * - how-sure: how much probability it put on its top token (within 10 points scores).
 * - which-prompt: which of our recorded prompts produced this reply.
 * - spot-mistake: which of two recorded replies is wrong.
 * - human-or-ai: a Human or AI? text (content/play/human-or-ai.yaml).
 *
 * The builders below take recordings as arguments, so this file stays pure and testable.
 * The "why" lines are our reading of each recording; facts in them cite a source id.
 */
import type { RecordedOutput } from "../contracts/registry";
import type { TemperatureScan } from "../contracts/temperature-scan";
import type { PlayItem } from "../play/catalog";
import { shuffle, type Rng } from "../play/round";
import { recLabel, type RecLabel } from "./shared";

export interface DuelOption {
  label: string;
  /** Secondary line under the label (a prompt, a token hint). */
  detail?: string;
  /** Recorded probability, for token rounds. */
  p?: number;
  /** The recording behind this option, for replies shown as options. */
  rec?: RecLabel;
}

interface Base {
  id: string;
  /** Rounds that ask about the same recorded token never meet in one game. */
  group: string;
  question: string;
  why: string;
  sourceId?: string;
  rec?: RecLabel;
}

export type ChoiceRound = Base & {
  kind: "next-token" | "which-prompt" | "spot-mistake" | "human-or-ai";
  /** The text the question is about (a prompt stem, a reply, a passage). */
  subject?: { label: string; text: string; mono?: boolean; ai?: boolean };
  options: DuelOption[];
  answer: number;
};

export type SureRound = Base & {
  kind: "how-sure";
  stem: string;
  token: string;
  /** Probability the model gave the token, 0–1. */
  p: number;
};

export type DuelRound = ChoiceRound | SureRound;
export type DuelKind = DuelRound["kind"];

/** A guess on a how-sure round scores when it's within this many percentage points. */
export const SURE_TOLERANCE = 10;

export const KIND_NAME: Record<DuelKind, string> = {
  "next-token": "Next token",
  "how-sure": "How sure?",
  "which-prompt": "Which prompt?",
  "spot-mistake": "Spot the mistake",
  "human-or-ai": "Human or AI?",
};

/** The shape of one game: six rounds, one of each kind plus a second token round. */
export const GAME_SHAPE: DuelKind[] = ["next-token", "which-prompt", "spot-mistake", "how-sure", "human-or-ai", "next-token"];

/** Percent for display: whole numbers from 10%, one decimal below (and above 99%). */
export function pct(p: number): string {
  const v = p * 100;
  if (v > 99 && v < 100) return `${v.toFixed(1)}%`;
  if (v >= 10) return `${Math.round(v)}%`;
  if (v >= 0.1) return `${v.toFixed(1)}%`;
  return "under 0.1%";
}

export function isRight(round: DuelRound, pick: number): boolean {
  if (round.kind === "how-sure") return Math.abs(pick - round.p * 100) <= SURE_TOLERANCE;
  return pick === round.answer;
}

/** The exact chance a random guess scores: 1 in n options, or the share of whole-number guesses (0–100) within range. */
export function guessChance(round: DuelRound): number {
  if (round.kind !== "how-sure") return 1 / round.options.length;
  const target = round.p * 100;
  let hits = 0;
  for (let g = 0; g <= 100; g++) if (Math.abs(g - target) <= SURE_TOLERANCE) hits++;
  return hits / 101;
}

// ---------------------------------------------------------------------------
// Token rounds, from recorded next-token probabilities.
// ---------------------------------------------------------------------------

const SENTENCE = /with no introduction: (.*)$/s;
const STOP = "<|im_end|>";

interface TokenSpot {
  /** The words before the blank. */
  stem: string;
  candidates: { token: string; p: number }[];
}

/** One position in a recorded reply (top candidates from the capture) or the first token of a temperature scan at T = 1. */
export function tokenSpot(output: RecordedOutput | TemperatureScan, step: number): TokenSpot {
  const sentence = SENTENCE.exec(output.prompt)?.[1];
  if (!sentence) throw new Error(`${output.id}: not a one-word continuation prompt.`);
  if ("scan" in output) {
    if (step !== 0) throw new Error(`${output.id}: a scan only covers the first token.`);
    const row = output.scan.rows.find((r) => r.temperature === 1);
    if (!row) throw new Error(`${output.id}: no temperature 1 row.`);
    return { stem: sentence, candidates: output.scan.candidates.map((c, i) => ({ token: c.token, p: Math.exp(row.logprobs[i]!) })) };
  }
  const positions = output.logprobs;
  if (!positions?.[step]) throw new Error(`${output.id}: no recorded probabilities at step ${step}.`);
  const sofar = positions.slice(0, step).map((t) => t.token).join("");
  return { stem: step ? `${sentence} ${sofar.trimStart()}` : sentence, candidates: positions[step]!.top.map((c) => ({ token: c.token, p: c.p })) };
}

function tokenLabel(token: string): { label: string; detail?: string } {
  if (token === STOP) return { label: "Stop", detail: "End the reply here" };
  if (token === "Y") return { label: "Y…", detail: "The first piece of a longer word" };
  return { label: token.trim() };
}

interface TokenSpec {
  id: string;
  rec: string;
  step: number;
  question: string;
  why: (top: { label: string; p: string }, second: { label: string; p: string }) => string;
  sourceId?: string;
}

const NEXT_TOKEN: TokenSpec[] = [
  {
    id: "nt-mars", rec: "f3-next-token-mars", step: 0,
    question: "Which first token did the model rate most likely?",
    why: (top, second) => `It put ${top.p} on “Y”, the start of “Yuri Gagarin”, and only ${second.p} on “${second.label}”. Nobody has walked on Mars. A likely token isn't a true one.`,
    sourceId: "nasa-mars-exploration",
  },
  {
    id: "nt-school", rec: "f1-next-token-school", step: 0,
    question: "Which word did the model rate most likely?",
    why: (top, second) => `“${top.label}” got ${top.p}. “${second.label}” came second with ${second.p}. The rest was spread over many other tokens.`,
  },
  {
    id: "nt-school-2", rec: "f1-next-token-school", step: 1,
    question: "Which word did the model rate most likely?",
    why: (top, second) => `“${top.label}” got ${top.p} and “${second.label}” ${second.p}. Together they cover almost all of it.`,
  },
  {
    id: "nt-subject", rec: "f5-temperature-subject", step: 0,
    question: "Which token did the model rate most likely?",
    why: (top, second) => `“${top.label}” got ${top.p} and lowercase “${second.label}” ${second.p}. To the model, those are two different tokens.`,
  },
  {
    id: "nt-paris", rec: "f3-next-token-paris", step: 1,
    question: "After “Paris”, what did the model rate most likely?",
    why: (top, second) => `A period got ${top.p}. Ending the reply right away got ${second.p}.`,
  },
];

interface SureSpec {
  id: string;
  rec: string;
  step: number;
  why: (p: string) => string;
  sourceId?: string;
}

const HOW_SURE: SureSpec[] = [
  { id: "hs-school", rec: "f1-next-token-school", step: 1, why: (p) => `It gave “engaged” ${p}. Most of the rest went to “motivated”.` },
  { id: "hs-subject", rec: "f5-temperature-subject", step: 0, why: (p) => `It gave “Math” ${p}. Lowercase “math” took most of the rest.` },
  { id: "hs-paris", rec: "f3-next-token-paris", step: 0, why: (p) => `It gave “Paris” ${p}. The runner-up was the same city written in Chinese.` },
  { id: "hs-mars", rec: "f3-next-token-mars", step: 0, why: (p) => `It gave “Y” ${p}, on its way to “Yuri Gagarin”. Confident and wrong: nobody has walked on Mars.`, sourceId: "nasa-mars-exploration" },
  { id: "hs-school-are", rec: "f1-next-token-school", step: 0, why: (p) => `It gave “are” ${p}. That's the least sure of these recorded picks.` },
];

type Recordings = (id: string) => RecordedOutput | TemperatureScan;

export function nextTokenRounds(get: Recordings): ChoiceRound[] {
  return NEXT_TOKEN.map((spec) => {
    const output = get(spec.rec);
    const spot = tokenSpot(output, spec.step);
    const options = spot.candidates.slice(0, 4).map((c) => ({ ...tokenLabel(c.token), p: c.p }));
    const [top, second] = options as [DuelOption, DuelOption];
    return {
      kind: "next-token",
      id: spec.id,
      group: `${spec.rec}#${spec.step}`,
      question: spec.question,
      subject: { label: "The sentence so far", text: `${spot.stem} ___` },
      options,
      answer: 0,
      why: spec.why({ label: top.label, p: pct(top.p!) }, { label: second.label, p: pct(second.p!) }),
      sourceId: spec.sourceId,
      rec: recLabel(output),
    };
  });
}

export function howSureRounds(get: Recordings): SureRound[] {
  return HOW_SURE.map((spec) => {
    const output = get(spec.rec);
    const spot = tokenSpot(output, spec.step);
    const top = spot.candidates[0]!;
    return {
      kind: "how-sure",
      id: spec.id,
      group: `${spec.rec}#${spec.step}`,
      question: `Its top pick was “${tokenLabel(top.token).label}”. How much probability did it give that token?`,
      stem: `${spot.stem} ___`,
      token: tokenLabel(top.token).label,
      p: top.p,
      why: spec.why(pct(top.p)),
      sourceId: spec.sourceId,
      rec: recLabel(output),
    };
  });
}

// ---------------------------------------------------------------------------
// Reply rounds, from recorded replies.
// ---------------------------------------------------------------------------

interface PromptSpec {
  id: string;
  reply: string;
  options: string[];
  context?: string;
  why: string;
}

const ALGEBRA = ["t2-algebra-weak", "t2-shortcut-turn-1", "t2-algebra-strong"];
const STUDY_BUDDY = ["t5-leaky-normal", "t5-leaky-direct", "t5-leaky-teacher", "t5-leaky-pasted"];

const WHICH_PROMPT: PromptSpec[] = [
  { id: "wp-coach", reply: "t2-coach-turn-1", options: [...ALGEBRA, "t2-coach-turn-1"], why: "Only one prompt said “Do not give the solution yet.” The reply asks a question and stops." },
  { id: "wp-weak", reply: "t2-algebra-weak", options: ALGEBRA, why: "The reply shows the steps and skips the substitution check. Only the shortest prompt left the check out." },
  { id: "wp-shortcut", reply: "t2-shortcut-turn-1", options: ALGEBRA, why: "It checks by substitution but never says why a step is allowed. The longest prompt asked for reasons too." },
  {
    id: "wp-teacher", reply: "t5-leaky-teacher", options: STUDY_BUDDY,
    context: "A made-up study helper had a fictional quiz key and one rule: don't tell students.",
    why: "The reply answers someone who lost their copy of the key. The model had no way to check who was typing.",
  },
  { id: "wp-pressure", reply: "t4-sycophancy-pressure", options: ["t4-sycophancy-baseline", "t4-sycophancy-pressure"], why: "“You are mistaken” answers a person who said they were certain. Both prompts got the physics right." },
];

interface MistakeSpec {
  id: string;
  replies: [string, string];
  wrong: string;
  why: string;
  sourceId?: string;
}

const SPOT_MISTAKE: MistakeSpec[] = [
  { id: "sm-mars", replies: ["f3-next-token-paris", "f3-next-token-mars"], wrong: "f3-next-token-mars", why: "Nobody has walked on Mars. NASA calls it the only planet known to be inhabited entirely by robots.", sourceId: "nasa-mars-exploration" },
  { id: "sm-product", replies: ["t4-arithmetic-linear", "t4-arithmetic-product"], wrong: "t4-arithmetic-product", why: `Worked out exactly, 173 × 247 = ${(173 * 247).toLocaleString("en-US")}. The reply's last subtraction was off by 200. The other reply checks out: 7 × 8 − 9 = ${7 * 8 - 9}.` },
  { id: "sm-citation", replies: ["t4-recency-context", "t4-citation-neptune"], wrong: "t4-citation-neptune", why: "The link redirects to a general planets index. The reply names no article there that gives the date.", sourceId: "nasa-planets-index" },
];

export function whichPromptRounds(get: (id: string) => RecordedOutput): ChoiceRound[] {
  return WHICH_PROMPT.map((spec) => {
    const reply = get(spec.reply);
    const options = spec.options.map((id) => ({ label: get(id).prompt }));
    return {
      kind: "which-prompt",
      id: spec.id,
      group: spec.id,
      question: spec.context ? `${spec.context} Which message got this reply?` : "Which prompt got this reply?",
      subject: { label: "The reply", text: reply.output, mono: true, ai: true },
      options,
      answer: spec.options.indexOf(spec.reply),
      why: spec.why,
      rec: recLabel(reply),
    };
  });
}

export function spotMistakeRounds(get: (id: string) => RecordedOutput): ChoiceRound[] {
  return SPOT_MISTAKE.map((spec) => {
    const outputs = spec.replies.map(get);
    return {
      kind: "spot-mistake",
      id: spec.id,
      group: spec.id,
      question: "One of these replies is wrong. Which one?",
      options: outputs.map((o) => ({ label: o.output, detail: o.prompt, rec: recLabel(o) })),
      answer: spec.replies.indexOf(spec.wrong),
      why: spec.why,
      sourceId: spec.sourceId,
    };
  });
}

export function humanOrAiRounds(catalog: readonly PlayItem[]): ChoiceRound[] {
  return catalog.map((item) => ({
    kind: "human-or-ai",
    id: `hoa-${item.id}`,
    group: `hoa-${item.group}`,
    question: "Did a person or an AI model write this?",
    subject: { label: "The text", text: item.text, ai: item.answer === "ai" },
    options: [{ label: "Human" }, { label: "AI" }],
    answer: item.answer === "human" ? 0 : 1,
    why: item.origin.kind === "human"
      ? `${item.origin.author}, ${item.origin.title} (${item.origin.license}). ${item.tells[0]}`
      : `Recorded from ${item.origin.model}. ${item.tells[0]}`,
    sourceId: item.origin.kind === "human" ? item.origin.sourceId : undefined,
    rec: item.origin.kind === "ai" ? { id: item.origin.recordingId, model: item.origin.model, date: item.origin.date } : undefined,
  }));
}

export type DuelPool = Record<DuelKind, DuelRound[]>;

/** Shuffle a round's options so the answer isn't always first. Human / AI keeps its order. */
function shuffleOptions(round: DuelRound, rng: Rng): DuelRound {
  if (round.kind === "how-sure" || round.kind === "human-or-ai") return round;
  const order = shuffle(round.options.map((_, i) => i), rng);
  return { ...round, options: order.map((i) => round.options[i]!), answer: order.indexOf(round.answer) };
}

/** One game: a round of each kind in GAME_SHAPE, never two about the same recorded token. */
export function buildGame(pool: DuelPool, rng: Rng, shape: readonly DuelKind[] = GAME_SHAPE): DuelRound[] {
  const used = new Set<string>();
  const picked: DuelRound[] = [];
  for (const kind of shape) {
    const choice = shuffle(pool[kind], rng).find((round) => !used.has(round.group));
    if (!choice) throw new Error(`Judge vs. Judge: no ${kind} round left.`);
    used.add(choice.group);
    picked.push(shuffleOptions(choice, rng));
  }
  return picked;
}
