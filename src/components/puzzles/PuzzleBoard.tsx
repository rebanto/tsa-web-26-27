import { useId } from "react";
import type { Puzzle } from "../../core/puzzles/schema";
import { sortAnswer } from "../../core/puzzles/schema";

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

function Note({ puzzle, id, status }: { puzzle: Puzzle; id: string; status: Status }) {
  const note = puzzle.notes?.[id];
  if (!note || status === "correct") return null;
  return <p className="pz-note-line">{note}</p>;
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
    <fieldset className="pz-options" data-layout={interaction.layout} aria-labelledby={labelledBy} disabled={review}>
      {interaction.options.map(({ id, text }, index) => {
        const status = review ? statusOf(puzzle, picked, id) : "idle";
        return (
          <div key={id} className="pz-choice" data-status={status}>
            <label className="pz-option">
              <input type="radio" name={group} value={id} checked={picked[0] === id} onChange={() => onPick?.(id)} />
              <span className="pz-option-marker" aria-hidden="true">{review && status !== "idle" ? MARK[status] : index + 1}</span>
              <span className="pz-option-text">{text}</span>
              {review && status !== "idle" && <span className="pz-status-word">{SAID[status]}</span>}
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
      <div className="pz-order-review">
        {[{ title: "Your order", ids: picked }, { title: "Solution", ids: puzzle.solution }].map(({ title, ids }) => (
          <div key={title}>
            <h3>{title}</h3>
            <ol>{ids.map((id, index) => (
              <li key={id} data-status={title === "Solution" ? "correct" : puzzle.solution[index] === id ? "correct" : "wrong"}>{text(id)}</li>
            ))}</ol>
          </div>
        ))}
      </div>
    );
  }
  const full = picked.length >= interaction.count;
  return (
    <div className="pz-assembly">
      <p className="pz-assembly-count" aria-live="polite">{picked.length} of {interaction.count} placed</p>
      <ol className="pz-order" aria-label="Your order">
        {Array.from({ length: interaction.count }, (_, index) => {
          const id = picked[index];
          return id ? (
            <li key={id}>
              <button type="button" className="pz-order-remove" onClick={() => {
                onPick?.(id);
                document.getElementById(`${group}-${id}`)?.focus();
              }}>
                <span className="pz-slot-n" aria-hidden="true">{index + 1}</span>
                <span>{text(id)}</span>
                <span aria-hidden="true">×</span>
                <span className="visually-hidden"> Remove from position {index + 1}</span>
              </button>
            </li>
          ) : <li key={`empty-${index}`} className="pz-slot-empty"><span className="pz-slot-n" aria-hidden="true">{index + 1}</span><span>Empty</span></li>;
        })}
      </ol>
      <div className="pz-options" role="group" aria-label="Available pieces">
        {interaction.options.map(({ id, text: label }, index) => (
          <button type="button" key={id} id={`${group}-${id}`} className="pz-option"
            aria-disabled={picked.includes(id) || full} data-used={picked.includes(id) || undefined}
            onClick={() => { if (!picked.includes(id) && !full) onPick?.(id); }}>
            <span className="pz-option-marker" aria-hidden="true">{picked.includes(id) ? "✓" : index + 1}</span>
            <span className={puzzle.type === "token-lab" ? "mono" : undefined}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function SpotBoard({ puzzle, picked, review, onPick }: BoardProps) {
  const interaction = puzzle.interaction as Extract<Puzzle["interaction"], { kind: "spot" }>;
  const source = interaction.madeUp ? "Made-up example" : puzzle.recording ? "Recorded" : "";
  return (
    <figure className="pz-doc" data-layout={interaction.layout}>
      <figcaption>
        <span>{interaction.label}</span>
        {source && <span className="pz-doc-tag" data-made-up={interaction.madeUp || undefined}>{source}</span>}
      </figcaption>
      {!review && <p className="pz-assembly-count" aria-live="polite">
        {interaction.find === 1 ? (picked.length ? "1 selected" : "Tap one line") : `${picked.length} of ${interaction.find} found`}
      </p>}
      <ol className="pz-doc-lines" data-ai-example={puzzle.recording && !interaction.madeUp ? true : undefined}>
        {interaction.options.map(({ id, text, meta }, index) => {
          const status = review ? statusOf(puzzle, picked, id) : "idle";
          const selected = picked.includes(id);
          const content = <>
            {interaction.layout === "prompt" && <span className="pz-line-n" aria-hidden="true">{index + 1}</span>}
            <span className="pz-line-body">
              {meta && <span className="pz-line-meta">{meta}</span>}
              <span className="pz-line-text">{text}</span>
            </span>
            {review && status !== "idle" && <span className="pz-status-word">{MARK[status]} {SAID[status]}</span>}
          </>;
          return (
            <li key={id} data-status={status} data-speaker={meta?.split(" · ")[0]?.toLowerCase()}>
              {review
                ? <div className="pz-line">{content}</div>
                : <button type="button" className="pz-line" aria-pressed={selected} onClick={() => onPick?.(id)}>{content}</button>}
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
  return (
    <ol className="pz-sort" data-ai-example={puzzle.recording ? true : undefined}>
      {interaction.options.map(({ id, text }, index) => {
        const mine = binOf(picked, id);
        const right = binOf(puzzle.solution, id);
        const status: Status = review ? (mine === right ? "correct" : "wrong") : "idle";
        return (
          <li key={id} className="pz-sort-item" data-status={status}>
            <blockquote id={`${group}-${id}`}><span className="pz-sort-n" aria-hidden="true">{index + 1}</span>"{text}"</blockquote>
            {review ? (
              <p className="pz-sort-result">
                <span>{MARK[status]} You said <strong>{label(mine)}</strong>.</span>
                {status === "wrong" && <span> Answer: <strong>{label(right)}</strong>.</span>}
              </p>
            ) : (
              <div className="pz-bins" role="group" aria-labelledby={`${group}-${id}`}>
                {interaction.bins.map((bin) => (
                  <button type="button" key={bin.id} aria-pressed={mine === bin.id} data-bin={bin.id}
                    onClick={() => onPick?.(id, bin.id)}>{bin.label}</button>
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
    <div className="pz-evidence">
      {puzzle.evidence.map(({ label, text, source }) => (
        <figure key={source} className="pz-source-card">
          <figcaption><span>Checked source</span><a href={`/references/#${source}`}>{label}</a></figcaption>
          <p>{text}</p>
        </figure>
      ))}
      <p className="pz-evidence-note">Each card restates what our checker confirmed on the source page.</p>
    </div>
  );
}
