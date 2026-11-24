import { z } from "zod";
import { Id, PuzzleType } from "../contracts/vocab";

const Text = z.string().min(1);
const Options = z.array(z.strictObject({ id: Id, text: Text })).min(2).max(6);

export const Puzzle = z.strictObject({
  id: Id,
  type: PuzzleType,
  title: Text,
  rating: z.int().min(800).max(1800),
  prompt: Text,
  context: Text.optional(),
  lesson: z.string().regex(/^\/(fundamentals|tools|ethics)\/[a-z0-9-]+\/$/),
  interaction: z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("choose"), layout: z.enum(["list", "tokens", "claims"]), options: Options }),
    z.strictObject({ kind: z.literal("assemble"), count: z.int().min(2).max(6), options: Options }),
  ]),
  probabilities: z.array(z.strictObject({ id: Id, value: z.number().min(0).max(1) })).optional(),
  solution: z.array(Id).min(1).max(6),
  explanation: Text,
  hint: Text,
  recording: z.strictObject({ id: Id, display: z.enum(["output", "options", "review"]) }).optional(),
}).superRefine((puzzle, ctx) => {
  const ids = new Set(puzzle.interaction.options.map(({ id }) => id));
  const count = puzzle.interaction.kind === "assemble" ? puzzle.interaction.count : 1;
  if (ids.size !== puzzle.interaction.options.length) {
    ctx.addIssue({ code: "custom", path: ["interaction", "options"], message: "Option IDs must be unique." });
  }
  if (puzzle.solution.length !== count || new Set(puzzle.solution).size !== count || puzzle.solution.some((id) => !ids.has(id))) {
    ctx.addIssue({ code: "custom", path: ["solution"], message: "Solution must contain the required number of distinct option IDs." });
  }
  if (puzzle.interaction.kind === "choose" && puzzle.interaction.layout === "claims" && puzzle.recording?.display !== "options") {
    ctx.addIssue({ code: "custom", path: ["recording"], message: "Recorded claims need attribution beside the options." });
  }
});

export type Puzzle = z.infer<typeof Puzzle>;
export type PuzzleSummary = Pick<Puzzle, "id" | "type" | "title" | "rating">;

export const PuzzleCatalog = z.array(Puzzle).refine(
  (puzzles) => new Set(puzzles.map(({ id }) => id)).size === puzzles.length,
  { message: "Puzzle IDs must be unique." },
);
