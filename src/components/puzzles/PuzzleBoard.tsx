import { useId, type ReactNode } from "react";
import { X } from "lucide-react";
import { Badge } from "../ui/badge";
import { aiOutline, textClass } from "./fields";
import { cn } from "@/lib/utils";
import type { Puzzle } from "../../core/puzzles/schema";
import { sortAnswer } from "../../core/puzzles/schema";
import { PUZZLE_LABELS } from "../../core/puzzles/labels";

export type SourceLink = { id: string; cite: string; title: string };

type Status = "correct" | "wrong" | "missed" | "idle";

/** Whether an answer is complete enough to check. */
export function isReady(puzzle: Puzzle, picked: readonly string[]): boolean {
  const { interaction } = puzzle;
  if (interaction.kind === "choose") return picked.length === 1;
  if (interaction.kind === "order") return picked.length === interaction.count;
  if (interaction.kind === "spot") return picked.length === interaction.find;
  return picked.length === interaction.options.length;
}

/** The next answer after the learner acts on option `id` (and, for a sort, a bin). */
export function nextPicked(puzzle: Puzzle, picked: readonly string[], id: string, bin?: string): string[] {
  const { interaction } = puzzle;
  if (interaction.kind === "choose") return [id];
  if (interaction.kind === "order") {
    if (picked.includes(id)) return picked.filter((item) => item !== id);
    return picked.length >= interaction.count ? [...picked] : [...picked, id];
  }
  if (interaction.kind === "spot") {
    if (picked.includes(id)) return picked.filter((item) => item !== id);
    if (interaction.find === 1) return [id];
    return picked.length >= interaction.find ? [...picked] : [...picked, id];
  }
  // Sort: keep one verdict per item, in item order.
  const chosen = new Map(picked.map((answer) => [answer.slice(0, answer.indexOf("-is-")), answer] as const));
  chosen.set(id, sortAnswer(id, bin!));
  return interaction.options.flatMap((item) => chosen.get(item.id) ?? []);
}

function statusOf(puzzle: Puzzle, answer: readonly string[], id: string): Status {
  const right = puzzle.solution.includes(id);
  const picked = answer.includes(id);
  if (right) return picked ? "correct" : "missed";
  return picked ? "wrong" : "idle";
}

const MARK: Record<Status, string> = { correct: "✓", wrong: "✗", missed: "○", idle: "" };
const SAID: Record<Status, string> = { correct: "Correct", wrong: "Your pick, wrong", missed: "Missed", idle: "" };

/** Row look for one option: idle, selected (blue), or a graded state after you answer. */
const ROW = "rounded-lg border transition-[background-color,border-color] duration-[120ms] ease-out";
const GRADED: Record<Status, string> = {
  correct: "border-ok bg-ok-wash",
  wrong: "border-bad bg-bad-wash",
  missed: "border-dashed border-ok",
  idle: "border-border",
};
const MARK_TONE: Record<Status, string> = { correct: "text-ok", wrong: "text-bad", missed: "text-ok", idle: "text-muted-foreground" };

function StatusWord({ status }: { status: Status }) {
  if (status === "idle") return null;
  return <span className={cn("shrink-0 text-sm font-semibold", MARK_TONE[status])}>{MARK[status]} {SAID[status]}</span>;
}

function Note({ puzzle, id, status }: { puzzle: Puzzle; id: string; status: Status }) {
  const note = puzzle.notes?.[id];
  if (!note || status === "correct") return null;
  return <p className="px-3 pt-1.5 text-sm text-muted-foreground">{note}</p>;
}

function Marker({ children, on }: { children: ReactNode; on?: boolean }) {
  return (
    <span aria-hidden="true" className={cn(
      "inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-md border px-1 text-sm font-semibold tabular-nums",
      on ? "border-primary bg-primary text-primary-foreground" : "border-border-strong text-muted-foreground",
    )}>{children}</span>
  );
}

interface BoardProps {
  puzzle: Puzzle;
  picked: readonly string[];
  /** Present in review: the saved answer to grade against. */
  review?: boolean;
  onPick?: (id: string, bin?: string) => void;
  labelledBy?: string;
}

export function PuzzleBoard(props: BoardProps) {
  const { interaction } = props.puzzle;
  if (interaction.kind === "choose") return <ChooseBoard {...props} />;
  if (interaction.kind === "order") return <OrderBoard {...props} />;
  if (interaction.kind === "spot") return <SpotBoard {...props} />;
  return <SortBoard {...props} />;
}

function ChooseBoard({ puzzle, picked, review, onPick, labelledBy }: BoardProps) {
  const group = useId();
  const interaction = puzzle.interaction as Extract<Puzzle["interaction"], { kind: "choose" }>;
  return (
    <fieldset className="flex flex-col gap-2" aria-labelledby={labelledBy} disabled={review}>
      {interaction.options.map(({ id, text }, index) => {
        const status = review ? statusOf(puzzle, picked, id) : "idle";
        const checked = picked[0] === id;
        return (
          <div key={id}>
            <label className={cn(
              ROW, "flex min-h-12 items-center gap-3 bg-card p-3",
              review ? GRADED[status] : checked ? "border-primary bg-primary-wash" : "cursor-pointer border-border hover:bg-accent",
              !review && "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
            )}>
              <input type="radio" className="sr-only" name={group} value={id} checked={checked} onChange={() => onPick?.(id)} />
              <Marker on={!review && checked}>{review && status !== "idle" ? MARK[status] : index + 1}</Marker>
              <span className={cn("min-w-0 flex-1 text-foreground", interaction.layout === "mono" && "font-mono text-lg")}>{text}</span>
              {review && <StatusWord status={status} />}
            </label>
            {review && <Note puzzle={puzzle} id={id} status={status} />}
          </div>
        );
      })}
    </fieldset>
  );
}

function OrderBoard({ puzzle, picked, review, onPick }: BoardProps) {
  const group = useId();
  const interaction = puzzle.interaction as Extract<Puzzle["interaction"], { kind: "order" }>;
  const text = (id: string) => interaction.options.find((item) => item.id === id)?.text ?? "Archived option";
  if (review) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {[{ title: "Your order", ids: picked }, { title: "Solution", ids: puzzle.solution }].map(({ title, ids }) => (
          <div key={title} className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-muted-foreground">{title}</h3>
            <ol className="flex flex-col gap-2">{ids.map((id, index) => {
              const status: Status = title === "Solution" || puzzle.solution[index] === id ? "correct" : "wrong";
              return (
                <li key={id} className={cn(ROW, "flex items-start gap-3 p-3 text-foreground", GRADED[status])}>
                  <Marker>{index + 1}</Marker><span className="min-w-0 flex-1">{text(id)}</span>
                  {title !== "Solution" && <span className={cn("font-bold", MARK_TONE[status])} aria-hidden="true">{MARK[status]}</span>}
                  {title !== "Solution" && <span className="sr-only">{status === "correct" ? "Right place" : "Wrong place"}</span>}
                </li>
              );
            })}</ol>
          </div>
        ))}
      </div>
    );
  }
  const full = picked.length >= interaction.count;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold tabular-nums text-muted-foreground" aria-live="polite">{picked.length} of {interaction.count} placed</p>
        <ol className="flex flex-col gap-2" aria-label="Your order">
          {Array.from({ length: interaction.count }, (_, index) => {
            const id = picked[index];
            return id ? (
              <li key={id} className="animate-fade-up">
                <button type="button" onClick={() => {
                  onPick?.(id);
                  document.getElementById(`${group}-${id}`)?.focus();
                }} className={cn(ROW, "flex min-h-12 w-full items-center gap-3 border-primary bg-primary-wash p-3 text-left text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")}>
                  <Marker on>{index + 1}</Marker>
                  <span className={cn("min-w-0 flex-1", puzzle.type === "token-lab" && "font-mono")}>{text(id)}</span>
                  <X className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="sr-only"> Remove from position {index + 1}</span>
                </button>
              </li>
            ) : (
              <li key={`empty-${index}`} className="flex min-h-12 items-center gap-3 rounded-lg border border-dashed border-border-strong p-3 text-muted-foreground">
                <Marker>{index + 1}</Marker><span>Empty</span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="flex flex-col gap-2 border-t border-border pt-4" role="group" aria-label="Available pieces">
        {interaction.options.map(({ id, text: label }, index) => {
          const used = picked.includes(id);
          return (
            <button type="button" key={id} id={`${group}-${id}`} aria-disabled={used || full}
              onClick={() => { if (!used && !full) onPick?.(id); }}
              className={cn(ROW, "flex min-h-12 w-full items-center gap-3 bg-card p-3 text-left text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                used ? "border-border opacity-50" : full ? "border-border opacity-60" : "border-border hover:bg-accent active:scale-[0.99]")}>
              <Marker>{used ? "✓" : index + 1}</Marker>
              <span className={cn("min-w-0 flex-1", puzzle.type === "token-lab" && "font-mono")}>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SpotBoard({ puzzle, picked, review, onPick }: BoardProps) {
  const interaction = puzzle.interaction as Extract<Puzzle["interaction"], { kind: "spot" }>;
  const source = interaction.madeUp ? "Made up" : puzzle.recording ? "Recorded" : "";
  const aiExample = puzzle.recording && !interaction.madeUp;
  return (
    <figure className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted px-3 py-2 text-sm font-semibold text-muted-foreground">
        <span>{interaction.label}</span>
        {source && <Badge variant="outline">{source}</Badge>}
      </figcaption>
      {!review && <p className="px-3 pt-2 text-sm text-muted-foreground" aria-live="polite">
        {interaction.find === 1 ? (picked.length ? "1 selected" : "Tap one line") : `${picked.length} of ${interaction.find} found`}
      </p>}
      <ol className={cn("flex flex-col gap-1 p-2", aiExample && aiOutline)} data-ai-example={aiExample ? true : undefined}>
        {interaction.options.map(({ id, text, meta }, index) => {
          const status = review ? statusOf(puzzle, picked, id) : "idle";
          const selected = picked.includes(id);
          const tutor = interaction.layout === "chat" && meta?.split(" · ")[0]?.toLowerCase() === "tutor";
          const content = <>
            {interaction.layout === "prompt" && <span className="w-6 shrink-0 pt-0.5 text-right font-mono text-sm text-muted-foreground" aria-hidden="true">{index + 1}</span>}
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              {meta && <span className="text-sm font-semibold text-muted-foreground">{meta}</span>}
              <span className={cn("text-foreground", interaction.layout === "prompt" && "font-mono text-[0.92em]", interaction.layout === "document" && index === 0 && "font-semibold")}>{text}</span>
            </span>
            {review && <StatusWord status={status} />}
          </>;
          const rowClass = cn(ROW, "flex min-h-11 w-full items-start gap-3 px-3 py-2 text-left", tutor && "pl-8");
          return (
            <li key={id}>
              {review
                ? <div className={cn(rowClass, status === "idle" ? "border-transparent" : GRADED[status])}>{content}</div>
                : <button type="button" aria-pressed={selected} onClick={() => onPick?.(id)}
                  className={cn(rowClass, "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    selected ? "border-primary bg-primary-wash" : "border-transparent hover:bg-accent")}>{content}</button>}
              {review && <Note puzzle={puzzle} id={id} status={status} />}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

function SortBoard({ puzzle, picked, review, onPick }: BoardProps) {
  const group = useId();
  const interaction = puzzle.interaction as Extract<Puzzle["interaction"], { kind: "sort" }>;
  const binOf = (answers: readonly string[], item: string) => answers.find((a) => a.startsWith(`${item}-is-`))?.slice(item.length + 4);
  const label = (bin?: string) => interaction.bins.find((b) => b.id === bin)?.label ?? "Unsorted";
  const aiExample = Boolean(puzzle.recording);
  return (
    <ol className={cn("flex flex-col gap-3", aiExample && aiOutline)} data-ai-example={aiExample ? true : undefined}>
      {interaction.options.map(({ id, text }, index) => {
        const mine = binOf(picked, id);
        const right = binOf(puzzle.solution, id);
        const status: Status = review ? (mine === right ? "correct" : "wrong") : "idle";
        return (
          <li key={id} className={cn(ROW, "flex flex-col gap-3 bg-card p-3", review ? GRADED[status] : "border-border")}>
            <blockquote id={`${group}-${id}`} className="flex gap-3 text-foreground">
              <Marker>{index + 1}</Marker><span className="min-w-0 flex-1 pt-0.5">"{text}"</span>
            </blockquote>
            {review ? (
              <p className="text-sm text-foreground">
                <span className={cn("font-bold", MARK_TONE[status])} aria-hidden="true">{MARK[status]} </span>
                <span className="sr-only">{status === "correct" ? "Right. " : "Wrong. "}</span>
                You said <strong className="font-semibold">{label(mine)}</strong>.
                {status === "wrong" && <> Answer: <strong className="font-semibold">{label(right)}</strong>.</>}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3" role="group" aria-labelledby={`${group}-${id}`}>
                {interaction.bins.map((bin) => (
                  <button type="button" key={bin.id} aria-pressed={mine === bin.id} onClick={() => onPick?.(id, bin.id)}
                    className="min-h-11 rounded-md border border-border px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors duration-[120ms] hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-primary aria-pressed:bg-primary-wash aria-pressed:text-primary pointer-fine:min-h-10">
                    {bin.label}
                  </button>
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function Evidence({ puzzle }: { puzzle: Puzzle }) {
  if (!puzzle.evidence?.length) return null;
  return (
    <div className="flex flex-col gap-2">
      {puzzle.evidence.map(({ label, text, source }) => (
        <figure key={source} className="flex flex-col gap-1 rounded-lg bg-muted p-4">
          <figcaption className="flex flex-wrap items-center gap-2 text-sm">
            <Badge variant="outline">Checked source</Badge>
            <a className={textClass.link} href={`/references/#${source}`}>{label}</a>
          </figcaption>
          <p className="text-foreground">{text}</p>
        </figure>
      ))}
      <p className="text-sm text-muted-foreground">Each card restates what our checker confirmed on the source page.</p>
    </div>
  );
}

/** One row of a pixel grid or maze: short cells split by spaces or commas. */
const GRID_ROW = /^(?:[#\w.]{1,4}[ ,]+)+[#\w.]{1,4}$/;

type Block = { kind: "pre" | "text"; lines: string[] };

/** Split case notes into text lines and monospaced diagrams (grids, mazes, indented trees). */
function caseBlocks(text: string): Block[] {
  if (!text.includes("\n")) return [{ kind: "text", lines: text.replace(/([.!?])\s+(?=[A-Z0-9“"(])/g, "$1\n").split("\n") }];
  const blocks: Block[] = [];
  for (const chunk of text.split(/\n\s*\n/)) {
    const lines = chunk.split("\n");
    if (lines.some((line) => /^\s/.test(line))) { blocks.push({ kind: "pre", lines }); continue; }
    for (const line of lines) {
      const kind = GRID_ROW.test(line) ? "pre" : "text";
      const last = blocks.at(-1);
      if (last?.kind === kind) last.lines.push(line);
      else blocks.push({ kind, lines: [line] });
    }
  }
  return blocks;
}

/**
 * The puzzle's facts, one per line so nothing hides in a paragraph. Grids,
 * mazes and indented trees stay monospaced so their columns line up.
 */
export function Context({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-muted p-4">
      <span className="text-sm font-semibold text-muted-foreground">{label}</span>
      {caseBlocks(text).map(({ kind, lines }, i) => kind === "pre"
        ? <pre key={i} className="overflow-x-auto font-mono text-sm leading-relaxed whitespace-pre sm:text-[0.9375rem] text-foreground">{lines.join("\n")}</pre>
        : lines.length > 1
          ? <ul key={i} className="flex list-disc flex-col gap-1.5 pl-5 text-foreground marker:text-muted-foreground">{lines.map((line, j) => <li key={j}>{line}</li>)}</ul>
          : <p key={i} className="text-foreground">{lines[0]}</p>)}
    </div>
  );
}

/** The first move, in plain words, plus what to tap. */
export function HowTo({ puzzle }: { puzzle: Puzzle }) {
  const { interaction } = puzzle;
  const how = PUZZLE_LABELS[puzzle.type].how;
  const act = interaction.kind === "choose" ? "Pick the one answer that matches, then press Check answer."
    : interaction.kind === "order" ? `Tap ${interaction.count} choices in order, first to last, then press Check answer.`
    : interaction.kind === "spot" ? `Tap the ${interaction.find === 1 ? "part" : `${interaction.find} parts`} of the ${interaction.layout} that answer${interaction.find === 1 ? "s" : ""} the question, then press Check answer.`
    : `Mark every item as ${interaction.bins.map((bin) => bin.label).join(" or ")}, then press Check answer.`;
  return (
    <div className="flex flex-col gap-1 border-l-4 border-primary pl-4">
      <span className="text-sm font-semibold text-primary">What to do</span>
      {how && <p className="text-foreground">{how}</p>}
      <p className="text-muted-foreground">{act}</p>
    </div>
  );
}
