import { z } from "zod";
import { CurrentPuzzleType, Id } from "../contracts/vocab";

const Text = z.string().min(1);
const Option = z.strictObject({ id: Id, text: Text, meta: Text.optional() });
const options = (min: number, max: number) => z.array(Option).min(min).max(max);

/** The answer id for one sorted item: `<item>-is-<bin>`. */
export const sortAnswer = (item: string, bin: string) => `${item}-is-${bin}`;

/**
 * Four interactions, one per kind of reasoning:
 * - choose: one decision among 2–4 options.
 * - order: build a sequence (prompt lines, a ranking) from the options.
 * - spot: tap the segment(s) of a document, chat or prompt that matter.
 * - sort: give every item a verdict (one of the bins).
 */
export const Interaction = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("choose"), layout: z.enum(["list", "mono"]), options: options(2, 4) }),
  z.strictObject({ kind: z.literal("order"), count: z.int().min(2).max(6), options: options(2, 6) }),
  z.strictObject({
    kind: z.literal("spot"),
    layout: z.enum(["document", "chat", "prompt"]),
    /** What the document is, shown above it. */
    label: Text,
    /** True when the site wrote the document as an example. The player labels it. */
    madeUp: z.boolean(),
    /** How many segments to find. */
    find: z.int().min(1).max(4),
    options: options(2, 8),
  }),
  z.strictObject({
    kind: z.literal("sort"),
    bins: z.array(z.strictObject({ id: Id, label: Text })).min(2).max(3),
    options: options(2, 5),
  }),
]);
export type Interaction = z.infer<typeof Interaction>;

export const Puzzle = z.strictObject({
  id: Id,
  type: CurrentPuzzleType,
  title: Text,
  /** Difficulty on the rating scale. See docs/webmaster/puzzles.md, "Difficulty and par". */
  rating: z.int().min(800).max(1800),
  /** Target solve time in seconds for a student who knows the lesson. */
  par: z.int().min(20).max(180),
  prompt: Text,
  context: Text.optional(),
  /** Checked source notes shown beside the task. `text` restates the site's verification note. */
  evidence: z.array(z.strictObject({ label: Text, text: Text, source: Id })).max(3).optional(),
  lesson: z.string().regex(/^\/(fundamentals|tools|ethics)\/[a-z0-9-]+\/$/),
  interaction: Interaction,
  solution: z.array(Id).min(1).max(6),
  /** Why the solution is right. */
  explanation: Text,
  /** Why a specific wrong option is wrong, keyed by option id. */
  notes: z.record(Id, Text).optional(),
  /** The reusable move, one sentence. */
  takeaway: Text,
  hint: Text,
  sources: z.array(Id).max(4).optional(),
  recording: z.strictObject({ id: Id, display: z.enum(["output", "options", "prompt", "review"]) }).optional(),
}).superRefine((puzzle, ctx) => {
  const { interaction } = puzzle;
  const ids = new Set(interaction.options.map(({ id }) => id));
  if (ids.size !== interaction.options.length) {
    ctx.addIssue({ code: "custom", path: ["interaction", "options"], message: "Option IDs must be unique." });
  }
  let valid: Set<string> = ids;
  let count = 1;
  if (interaction.kind === "order") count = interaction.count;
  if (interaction.kind === "spot") count = interaction.find;
  if (interaction.kind === "sort") {
    count = interaction.options.length;
    valid = new Set(interaction.options.flatMap(({ id }) => interaction.bins.map((bin) => sortAnswer(id, bin.id))));
    if (puzzle.solution.some((answer, i) => !answer.startsWith(`${interaction.options[i]?.id}-is-`))) {
      ctx.addIssue({ code: "custom", path: ["solution"], message: "Sort solutions follow the item order." });
    }
  }
  if (puzzle.solution.length !== count || new Set(puzzle.solution).size !== count || puzzle.solution.some((id) => !valid.has(id))) {
    ctx.addIssue({ code: "custom", path: ["solution"], message: "Solution must contain the required number of distinct answers." });
  }
  for (const key of Object.keys(puzzle.notes ?? {})) {
    if (!ids.has(key)) ctx.addIssue({ code: "custom", path: ["notes", key], message: "Notes must name an option." });
  }
  if (interaction.kind === "spot" && interaction.madeUp === !!puzzle.recording && puzzle.recording?.display !== "prompt") {
    ctx.addIssue({ code: "custom", path: ["recording"], message: "A spotted document is either made up or recorded." });
  }
  if (puzzle.recording?.display === "options" && interaction.kind === "choose") {
    ctx.addIssue({ code: "custom", path: ["recording"], message: "Recorded excerpts belong in a spot or sort puzzle with attribution." });
  }
});

export type Puzzle = z.infer<typeof Puzzle>;
export type PuzzleSummary = Pick<Puzzle, "id" | "type" | "title" | "rating">;

export const PuzzleCatalog = z.array(Puzzle).refine(
  (puzzles) => new Set(puzzles.map(({ id }) => id)).size === puzzles.length,
  { message: "Puzzle IDs must be unique." },
);
