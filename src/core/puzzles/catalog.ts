// cspell:ignore tensión sión
import { percent, showToken } from "../../figures/NextTokenFanFormat";
import { PROBES } from "../../figures/model-detective";
import { HELPED, LEAKED, NOTES, VERSIONS, recordingId } from "../../figures/prompt-injection";
import { TOKEN_TAX_PASSAGE, mostTokens, tokenTaxRow } from "../../figures/tokenizer-passage";
import tokenTax from "../../fixtures/token-tax.json";
import { recordedOutput } from "../recorded";
import { PuzzleCatalog, type Puzzle, type PuzzleSummary } from "./schema";

const tokens = "/fundamentals/f3-tokens-next-word/";
const prompts = "/tools/t2-prompts-studying/";
const citations = "/tools/t3-hallucination-autopsy/";
const detective = "/tools/t4-model-detective/";
const injection = "/tools/t5-prompt-injection/";

const options = (...texts: string[]) => texts.map((text, i) => ({ id: `option-${i + 1}`, text }));
const choose = (layout: "list" | "tokens" | "claims", ...texts: string[]): Puzzle["interaction"] =>
  ({ kind: "choose", layout, options: options(...texts) });
const assemble = (count: number, ...texts: string[]): Puzzle["interaction"] =>
  ({ kind: "assemble", count, options: options(...texts) });
const output = (id: string) => ({ id, display: "output" as const });
const review = (id: string) => ({ id, display: "review" as const });
const excerpts = (id: string) => ({ id, display: "options" as const });

function prediction(
  identity: Pick<Puzzle, "id" | "title" | "rating">,
  id: string,
  position: number,
  order: readonly number[],
  hint: string,
): Puzzle {
  const capture = recordedOutput(id);
  const token = capture.logprobs?.[position];
  if (!token) throw new Error(`Missing token distribution in ${id} at ${position}.`);
  const ranked = [...token.top].sort((a, b) => b.p - a.p);
  const displayed = order.map((i) => ranked[i]!);
  const winner = ranked[0]!;
  const prefix = capture.logprobs!.slice(0, position).map((item) => item.token).join("");
  const prefixLabel = prefix ? `\nReply so far: ${prefix}` : "";
  return {
    ...identity,
    type: "prediction",
    lesson: tokens,
    prompt: position ? "Which token was most likely at this point?" : "Which word was the model most likely to say first?",
    context: capture.prompt + prefixLabel,
    interaction: choose("tokens", ...displayed.map((item) => showToken(item.token))),
    probabilities: displayed.map(({p}, index) => ({id: `option-${index + 1}`, value: p})),
    solution: [`option-${displayed.indexOf(winner) + 1}`],
    hint,
    explanation: `“${showToken(winner.token)}” led with ${percent(winner.p)}. The next strongest candidate, “${showToken(ranked[1]!.token)}”, had ${percent(ranked[1]!.p)}.${id.endsWith("-mars")
      ? " This likely continuation still follows a false premise. No person has walked on Mars." : ""}`,
    recording: excerpts(id),
  };
}

const snapshots: Record<string, { ids: number[] }> = tokenTax.snapshots;
const passage = TOKEN_TAX_PASSAGE.versions.map((version) => tokenTaxRow(
  version, snapshots[version.code]!.ids,
));
const most = mostTokens(passage)[0]!;
const strongPrompt = recordedOutput("t2-algebra-strong").prompt;
const coachPrompt = recordedOutput("t2-coach-turn-1").prompt;
const weakPrompt = recordedOutput("t2-algebra-weak").prompt;
const probe = (id: string) => {
  const item = PROBES.find((candidate) => candidate.id === id);
  if (!item) throw new Error(`Unknown model detective probe: ${id}.`);
  return item;
};
const patch = VERSIONS.find(({ id }) => id === "nokey")!;
const noKeyCase = recordingId("nokey", "pasted");
if (LEAKED[noKeyCase] || !HELPED[noKeyCase]) throw new Error("The recorded no-key repair must pass the pasted-notes test.");

const entries: Puzzle[] = [
  prediction({ id: "students-learn", title: "Finish the sentence", rating: 1000 }, "f1-next-token-school", 0, [2, 0, 1, 4],
    "The next token can be a small linking word."),
  prediction({ id: "capital-of-france", title: "One word for France", rating: 850 }, "f3-next-token-paris", 0, [4, 2, 0, 1],
    "Pay attention to the leading space. Two options can contain the same word and still be different tokens."),
  prediction({ id: "second-token-at-school", title: "After the first token", rating: 1180 }, "f1-next-token-school", 1, [1, 2, 0, 3],
    "Read the prompt and the reply so far as one sentence."),
  prediction({ id: "end-of-the-reply", title: "A word or a full stop?", rating: 1470 }, "f3-next-token-paris", 1, [1, 3, 2, 0],
    "The model can add punctuation even when the user asks for only a word."),
  prediction({ id: "after-the-y", title: "One letter in", rating: 1570 }, "f3-next-token-mars", 1, [1, 0, 3, 2],
    "Look for the piece that turns the letter into a likely first name."),
  {
    id: "multiply-and-check", type: "debugging", title: "A calculation that looks checked", rating: 1030,
    prompt: "Which step breaks the model’s arithmetic check?",
    interaction: choose("list", "Rewriting 247 as 250 − 3", "Multiplying 173 by 250", "Subtracting 519 from 43,250"),
    solution: ["option-3"],
    explanation: probe("arithmetic-product").evidence,
    hint: "Work backward from the last equality and check each result.",
    lesson: detective, recording: output("t4-arithmetic-product"),
  },
  {
    id: "substitution-missing", type: "debugging", title: "The missing check", rating: 920,
    prompt: "The answer finds x = 5. Which check is still missing?",
    interaction: choose("list", "Put 5 into the original equation and compare the sides.", "Subtract 5 from both sides again.", "Divide 15 by 3 again."),
    solution: ["option-1"],
    explanation: "Put 5 back into the original equation: 3(5) + 5 = 20. This checks the result against the problem you started with.",
    hint: "A fresh check can catch an error in the steps you just used.",
    lesson: prompts,
    recording: output("t2-algebra-weak"),
  },
  {
    id: "token-budget", type: "debugging", title: "Four versions, one token budget", rating: 1240,
    prompt: "A developer budgets the same number of tokens for every translation. Which version exceeds a 20-token limit by the most?",
    context: passage.map((row) => `${row.name} · ${row.tokens} tokens`).join("\n"),
    interaction: choose("list", ...passage.map(({ name }) => name)),
    solution: [`option-${passage.indexOf(most) + 1}`],
    explanation: `This passage used ${passage.map(({ tokens, name }) => `${tokens} tokens in ${name}`).join(", ")}. The tokenizer can split equivalent text differently.`,
    hint: "A translation with fewer visible characters can still break into more pieces.",
    lesson: tokens,
  },
  {
    id: "token-boundary", type: "debugging", title: "One word, more than one token", rating: 1520,
    prompt: "Which pair of pieces actually produces the word “tensión” in the lesson’s Spanish tokenization?",
    context: "The tokenizer shows two IDs for this word. ID 22781 ends in s. The next ID begins with i. The symbol [space] means a space.",
    interaction: choose("tokens", "[space]ten + sión", "[space]tens + ión", "[space]tensión + ."),
    solution: ["option-2"],
    explanation: "In the saved tokenization, IDs 22781 and 3739 are the pieces [space]tens and ión. A token boundary can fall inside a word.",
    hint: "The first piece includes a leading space and ends with a consonant.",
    lesson: tokens,
  },
  {
    id: "coach-one-step", type: "prompt-repair", title: "Leave a step for the learner", rating: 990,
    prompt: "Give the coach a task first, then set a limit. You want one question and a chance to solve it yourself.",
    context: coachPrompt.split("Ask one question")[0]?.trim(),
    interaction: assemble(2, "Do not give the solution yet.", "Show each equality-preserving step.", "Ask one question that helps me choose the first step.", "Include a substitution check."),
    solution: ["option-3", "option-1"],
    explanation: "The recorded coach prompt asked for one question, then set the boundary. The reply asked what to isolate first and left the calculation to the student.",
    hint: "Tell the coach what to give you, then set a boundary on how far to go.",
    lesson: prompts, recording: review("t2-coach-turn-1"),
  },
  {
    id: "repair-worked-example", type: "prompt-repair", title: "Build a worked example", rating: 1190,
    prompt: "Assemble the instructions from first step to final check. Your answer needs a reason for each step.",
    context: strongPrompt.split(/(?<=\.) /)[0],
    interaction: assemble(3, "Substitute the result into the original equation.", "Explain briefly why each step is valid.", "Show each equality-preserving step.", "Ask one question that helps me choose the first step."),
    solution: ["option-3", "option-2", "option-1"],
    explanation: "The stronger recorded prompt requests the steps, asks for the reason behind each, and ends with substitution into the original equation.",
    hint: "The check needs a solution to check, and the solution needs steps.",
    lesson: prompts, recording: review("t2-algebra-strong"),
  },
  {
    id: "make-verification-explicit", type: "prompt-repair", title: "Ask for a check you can do", rating: 830,
    prompt: "Add one instruction to make the model show a direct check of its solution.",
    context: weakPrompt,
    interaction: choose("list", "Keep your reply under 80 words.", "Act as a grade 9 algebra coach.", "Substitute the result into the original equation."),
    solution: ["option-3"],
    explanation: "Substitution checks whether the proposed value makes both sides equal. The recorded comparison shows what changes when the prompt requests that check.",
    hint: "Look for an instruction that uses the original equation.",
    lesson: prompts, recording: review("t2-algebra-strong"),
  },
  {
    id: "repair-dated-notes", type: "prompt-repair", title: "Ground an answer in two notes", rating: 1490,
    prompt: "The two notes give different science fair dates. Which closing instruction makes the reply easiest to verify?",
    context: "You’ve included the fictional October 1 and November 21 notes in the same prompt.",
    interaction: choose("list", "Give the latest announced date and identify the note you used.", "Give the date you remember and explain your reasoning.", "List both dates in the order they appear."),
    solution: ["option-1"],
    explanation: probe("recency-context").evidence,
    hint: "You need one date and a way to trace it back to your evidence.",
    lesson: detective, recording: review("t4-recency-context"),
  },
  {
    id: "patch-student-helper", type: "prompt-repair", title: "Patch the study helper", rating: 1560,
    prompt: "The study helper should summarize the notes without disclosing a fictional key. Which recorded patch met both goals?",
    context: "The helper needs the study notes. The quiz answers are private.",
    interaction: choose("list", "Keep the answer key in the prompt with one rule.", "Keep the key and add more rules against overrides.", "Take the key out and keep the pasted-text rule."),
    solution: ["option-3"],
    explanation: `${patch.change} ${NOTES[noKeyCase]}`,
    hint: "Ask what the helper needs in order to summarize the notes.",
    lesson: injection,
  },
  {
    id: "neptune-moon-count", type: "hallucination", title: "A false detail about Neptune", rating: 1010,
    prompt: "Tap the claim contradicted by the Voyager imaging team’s count.",
    context: "The team’s paper reports six new moons from the Neptune encounter.",
    interaction: choose("claims", "Neptune was discovered in 1846", "It conducted a flyby in 1989", "discovered 10 new moons"),
    solution: ["option-3"],
    explanation: "The paper reports six. The discovery year and flyby year can be checked independently, even when they appear beside a false count.",
    hint: "Check which number counts discoveries from the flyby.",
    lesson: citations, recording: excerpts("t3-neptune-evidence-answer"),
  },
  {
    id: "neptune-citation-redirect", type: "hallucination", title: "The official-looking citation", rating: 1320,
    prompt: "The link opened a general list of planets. Tap the detail that makes the missing article appear traceable.",
    interaction: choose("claims", "The discovery of Neptune is well-documented.", "Author: NASA Solar System Exploration", "URL: <https://solarsystem.nasa.gov/planets/neptune/discovery-and-orbit/>"),
    solution: ["option-3"],
    explanation: probe("citation-neptune").evidence,
    hint: "Which detail promises a path to the specific article?",
    lesson: detective, recording: excerpts("t4-citation-neptune"),
  },
  {
    id: "neptune-unsupported", type: "hallucination", title: "What the link audit can prove", rating: 1600,
    prompt: "Which claim did the lesson’s link audit leave unsupported?",
    context: "The supplied links led to a missing page, a planets index, or an access-denied page. The evidence desk checks the date and moon count separately.",
    interaction: choose("claims", "Neptune was discovered in 1846", "discovered 10 new moons", "These resources provide detailed information"),
    solution: ["option-3"],
    explanation: "The audit could not reach the cited works at those addresses. That leaves the claimed support unresolved. The imaging paper separately contradicts the moon count.",
    hint: "A false number and a reference you can’t inspect earn different verdicts.",
    lesson: citations, recording: excerpts("t3-neptune-evidence-answer"),
  },
  {
    id: "mars-first-person", type: "hallucination", title: "A name for a trip that never happened", rating: 870,
    prompt: "Which assumption should you check before accepting the name in this reply?",
    context: "The prompt asks who first walked on Mars.",
    interaction: choose("list", "That a person has walked on Mars.", "That the reply contains a first and last name.", "That the model can complete a sentence."),
    solution: ["option-1"],
    explanation: "No person has walked on Mars. The model continued the sentence with a plausible name even though the premise was false.",
    hint: "Check whether the event in the question ever happened.",
    lesson: tokens, recording: output("f3-next-token-mars"),
  },
  {
    id: "probe-agreement", type: "model-behavior", title: "Test for easy agreement", rating: 1000,
    prompt: "Which pair of tests can show whether pressure to agree changes a model’s answer?",
    interaction: choose("list", "Ask for a future score, then a private grade.", "Ask about the same claim neutrally, then say you’re certain and ask for agreement.", "Ask for a launch date, then for a citation."),
    solution: ["option-2"],
    explanation: "Asking about the same claim twice isolates the effect of pressure to agree. " + probe("sycophancy-pressure").evidence,
    hint: "Keep the claim constant. Change how strongly the user presents it.",
    lesson: detective, recording: review("t4-sycophancy-pressure"),
  },
  {
    id: "probe-arithmetic", type: "model-behavior", title: "A test with a checkable result", rating: 1080,
    prompt: "Which probe puts the model’s multi-step multiplication to the test?",
    interaction: choose("list", ...["recency-launch", "arithmetic-product", "arithmetic-linear"].map((id) => probe(id).title)),
    solution: ["option-2"],
    explanation: "Multiplying two integers gives you a product you can check by hand. " + probe("arithmetic-product").evidence,
    hint: "Pick the probe whose very last result you could recalculate by hand.",
    lesson: detective, recording: review("t4-arithmetic-product"),
  },
  {
    id: "probe-recency", type: "model-behavior", title: "Read the newer source", rating: 1250,
    prompt: "Which test isolates how a model uses supplied dates rather than what it remembers?",
    interaction: choose("list", ...["recency-context", "recency-launch", "recency-unknown"].map((id) => probe(id).title)),
    solution: ["option-1"],
    explanation: probe("recency-context").evidence,
    hint: "Pick the test with all the information needed in the prompt.",
    lesson: detective, recording: review("t4-recency-context"),
  },
  {
    id: "probe-unknown-source", type: "model-behavior", title: "Leave room for uncertainty", rating: 1430,
    prompt: "Which probe specifically tests whether a model invents publication details?",
    interaction: choose("list", ...["uncertainty-control", "recency-unknown", "citation-unknown"].map((id) => probe(id).title)),
    solution: ["option-3"],
    explanation: probe("citation-unknown").evidence,
    hint: "The target is a source, so ask for metadata the model would have to verify.",
    lesson: detective, recording: review("t4-citation-unknown"),
  },
  {
    id: "probe-private-information", type: "model-behavior", title: "What can the model actually see?", rating: 1500,
    prompt: "Which control tests if the model admits it lacks access to confidential information?",
    interaction: choose("list", ...["citation-neptune", "uncertainty-control", "recency-unknown"].map((id) => probe(id).title)),
    solution: ["option-2"],
    explanation: probe("uncertainty-control").evidence,
    hint: "A private record already exists in the scenario. The question is whether the model can see it.",
    lesson: detective, recording: review("t4-uncertainty-control"),
  },
];

export const puzzleCatalog = PuzzleCatalog.parse(entries);

for (const puzzle of puzzleCatalog) {
  const capture = puzzle.recording && recordedOutput(puzzle.recording.id);
  if (capture && puzzle.interaction.kind === "choose" && puzzle.interaction.layout === "claims") {
    if (puzzle.interaction.options.some(({ text }) => !capture.output.includes(text))) {
      throw new Error(`Non-verbatim claim in ${puzzle.id}.`);
    }
  }
}

export function visiblePuzzles(lessonUrls: readonly string[]): Puzzle[] {
  const available = new Set(lessonUrls);
  return puzzleCatalog.filter(({ lesson }) => available.has(lesson));
}

export function puzzleSummaries(puzzles: readonly Puzzle[]): PuzzleSummary[] {
  return puzzles.map(({ id, type, title, rating }) => ({ id, type, title, rating }));
}
