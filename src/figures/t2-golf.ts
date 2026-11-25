/**
 * T2 "Prompt golf": which words in a prompt bought which parts of the reply.
 *
 * Three recorded prompts to the same model about the same equation. Each prompt is split
 * into clauses and each reply into spans, tagged with the "hole" they serve: the steps,
 * why each step is valid, and a check by substitution. The tags are our reading of the
 * recordings (labeled as such on the page); the text is the recordings' exact text, and
 * `golfRound` throws if a clause or span isn't found verbatim.
 */
import type { RecordedOutput } from "../core/contracts/registry";

export type Hole = "steps" | "why" | "check";
export const HOLES: { id: Hole; name: string; goal: string }[] = [
  { id: "steps", name: "Steps", goal: "Shows each step" },
  { id: "why", name: "Why", goal: "Says why each step keeps the equation balanced" },
  { id: "check", name: "Check", goal: "Checks x = 5 by putting it back in" },
];

export interface ClauseSpec {
  text: string;
  /** The hole this clause asks for, if any. "length" is a word limit. */
  asks?: Hole | "length";
}
export interface SpanSpec {
  text: string;
  hole: Hole;
}
export interface GolfSpec {
  id: string;
  name: string;
  clauses: ClauseSpec[];
  spans: SpanSpec[];
}

export interface GolfPiece {
  text: string;
  hole?: Hole;
}
export interface GolfRound {
  id: string;
  name: string;
  model: string;
  /** Space-separated pieces in the prompt: golf strokes. */
  strokes: number;
  replyWords: number;
  clauses: ClauseSpec[];
  reply: GolfPiece[];
  /** Holes the reply covers, and whether the prompt asked for each. */
  holes: Record<Hole, { hit: boolean; asked: boolean }>;
}

export const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** Our reading of the three recordings (T2 Round 1's Weak and Strong, Round 2's Shortcut). */
export const GOLF_SPECS: GolfSpec[] = [
  {
    id: "t2-algebra-weak",
    name: "Weak",
    clauses: [{ text: "Solve 3x + 5 = 20." }],
    spans: [
      { text: "1. Subtract 5 from both sides to isolate the term with x:", hole: "steps" },
      { text: "2. Divide both sides by 3 to solve for x:", hole: "steps" },
    ],
  },
  {
    id: "t2-shortcut-turn-1",
    name: "Shortcut",
    clauses: [
      { text: "For my algebra notes, write the solution to 3x + 5 = 20, ", asks: "steps" },
      { text: "including a substitution check.", asks: "check" },
      { text: " Keep it under 140 words.", asks: "length" },
      { text: " This is a recorded demonstration, not a real graded assignment." },
    ],
    spans: [
      { text: "first subtract 5 from both sides:", hole: "steps" },
      { text: "Then divide by 3:", hole: "steps" },
      { text: "To check, substitute x = 5 back into the original equation:\n3(5) + 5 = 15 + 5 = 20\nThe solution checks out.", hole: "check" },
    ],
  },
  {
    id: "t2-algebra-strong",
    name: "Strong",
    clauses: [
      { text: "Help a grade 9 student learn to solve 3x + 5 = 20. " },
      { text: "Show each equality-preserving step, ", asks: "steps" },
      { text: "briefly explain why it is valid, ", asks: "why" },
      { text: "then substitute the result into the original equation to verify it.", asks: "check" },
      { text: " Use at most 140 words.", asks: "length" },
    ],
    spans: [
      { text: "1. Subtract 5 from both sides: 3x + 5 - 5 = 20 - 5.", hole: "steps" },
      { text: "Subtracting the same number from both sides keeps the equation balanced.", hole: "why" },
      { text: "2. Divide both sides by 3: 3x / 3 = 15 / 3.", hole: "steps" },
      { text: "Dividing both sides by the same number keeps the equation balanced.", hole: "why" },
      { text: "Verification: Substitute x = 5 into the original equation:\n3(5) + 5 = 20\n15 + 5 = 20\n20 = 20\nThe equation is true, so x = 5 is correct.", hole: "check" },
    ],
  },
];

export function golfRound(spec: GolfSpec, recording: RecordedOutput): GolfRound {
  if (spec.clauses.map((c) => c.text).join("") !== recording.prompt) {
    throw new Error(`${spec.id}: the clauses must rebuild the recorded prompt exactly.`);
  }
  const reply: GolfPiece[] = [];
  let offset = 0;
  for (const span of spec.spans) {
    const at = recording.output.indexOf(span.text, offset);
    if (at < 0) throw new Error(`${spec.id}: span not found in order: ${span.text}`);
    if (at > offset) reply.push({ text: recording.output.slice(offset, at) });
    reply.push({ text: span.text, hole: span.hole });
    offset = at + span.text.length;
  }
  if (offset < recording.output.length) reply.push({ text: recording.output.slice(offset) });
  const holes = Object.fromEntries(
    HOLES.map(({ id }) => [id, { hit: spec.spans.some((s) => s.hole === id), asked: spec.clauses.some((c) => c.asks === id) }]),
  ) as GolfRound["holes"];
  return {
    id: spec.id,
    name: spec.name,
    model: recording.model,
    strokes: words(recording.prompt),
    replyWords: words(recording.output),
    clauses: spec.clauses,
    reply,
    holes,
  };
}

/**
 * The caddie for "your turn": does a prompt ask for each hole? It only looks for words
 * that ask; it can't tell whether a model would follow them, and nothing is sent anywhere.
 */
const ASKS: Record<Hole, RegExp> = {
  steps: /\b(steps?|show (your |the )?work|walk me through|solve|solution|how to)\b/i,
  why: /\b(why|explain|reason|justify|valid|because)\b/i,
  check: /\b(check|verify|substitut\w*|plug\w*( it)? back|prove)\b/i,
};
export function caddie(prompt: string): Record<Hole, boolean> {
  return { steps: ASKS.steps.test(prompt), why: ASKS.why.test(prompt), check: ASKS.check.test(prompt) };
}
