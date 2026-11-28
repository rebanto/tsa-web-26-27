import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getClientStore, useMineProgressEvents } from "../../core/client-store";
import { dailyPuzzle } from "../../core/puzzles/daily";
import { puzzleAttempts } from "../../core/puzzles/rating";
import { PUZZLE_LABELS, puzzleUrl } from "../../core/puzzles/labels";
import { saveAttempt } from "../../core/puzzles/save-attempt";
import type { Puzzle } from "../../core/puzzles/schema";
import { summarizePuzzles } from "../../core/puzzles/stats";
import { CountUp } from "../puzzles/CountUp";

const day = () => new Date().toISOString().slice(0, 10);
function subscribeDay(notify: () => void) {
  const timer = window.setInterval(notify, 60000);
  return () => window.clearInterval(timer);
}
/** A hyphenated word never splits across lines ("made-up"). */
function keepHyphens(text: string) {
  return text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} style={{ whiteSpace: "nowrap" }}>{part}</span> : part));
}
type Props = { candidates: Puzzle[]; buildDay: number };
function useDaily({ candidates, buildDay }: Props) {
  const today = useSyncExternalStore(subscribeDay, day, () => new Date(buildDay).toISOString().slice(0, 10));
  return { puzzle: dailyPuzzle(new Date(today), candidates), today };
}
export function DailyCard(props: Props) {
  const { puzzle, today } = useDaily(props);
  return puzzle && <Round key={today} puzzle={puzzle} today={today} />;
}
function Round({ puzzle, today }: { puzzle: Puzzle; today: string }) {
  const attempts = puzzleAttempts(useMineProgressEvents());
  const midnight = Date.parse(today);
  const resultIndex = attempts.findIndex((item) =>
    item.puzzleId === puzzle.id && item.at >= midnight && item.at < midnight + 86_400_000);
  const result = attempts[resultIndex];
  const streak = result?.correct ? summarizePuzzles(attempts.slice(0, resultIndex + 1)).streak : 0;
  const [fresh, setFresh] = useState(false);
  const [error, setError] = useState("");
  const locked = useRef(false);
  const start = useRef(0);
  const feedback = useRef<HTMLParagraphElement>(null);
  useEffect(() => { start.current = performance.now(); }, []);
  useEffect(() => {
    if (fresh && result) feedback.current?.focus({ preventScroll: true });
  }, [fresh, result]);

  async function pick(id: string, clickedAt: number) {
    if (result || locked.current) return;
    locked.current = true;
    setError("");
    setFresh(true);
    try {
      const ms = Math.max(0, Math.round(clickedAt - start.current));
      await saveAttempt(getClientStore(), puzzle, [id], ms, false, () => setError("Saved on this device only."));
    } catch {
      locked.current = false;
      setError("Could not record your answer. Try again.");
    }
  }

  const options = puzzle.interaction.options;
  const chosen = options.find(({ id }) => result?.answer.includes(id));
  const solution = options.find(({ id }) => puzzle.solution.includes(id));
  const reason = puzzle.explanation.split(/(?<=[.!?])\s/)[0];
  const choice =
    "flex min-h-11 w-full items-center rounded-lg border border-border bg-card px-3 py-2 text-left text-[0.9375rem] font-semibold text-foreground " +
    "transition-[border-color,background-color,scale] duration-[120ms] hover:border-border-strong hover:bg-accent active:scale-[0.98] " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  return (
    <section className="daily-card flex h-full flex-col gap-4 rounded-xl bg-muted p-5 sm:p-6" aria-label="Today's puzzle" data-ui>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <a className="inline-flex min-h-11 items-center font-semibold text-foreground no-underline underline-offset-4 hover:underline pointer-fine:min-h-0" href={puzzleUrl(puzzle.id)}>Today's puzzle</a>
        <span className="text-muted-foreground">Starter · {PUZZLE_LABELS[puzzle.type].name}</span>
      </div>
      <h3 className="text-lg font-semibold leading-snug text-foreground">{keepHyphens(puzzle.prompt)}</h3>
      {puzzle.context && <p className="text-sm leading-relaxed text-muted-foreground">{puzzle.context}</p>}
      {result ? (
        <div className="flex flex-col gap-2 text-sm leading-relaxed" data-correct={result.correct}>
          <p tabIndex={-1} ref={feedback} className="outline-none">
            <strong className={result.correct ? "text-ok" : "text-bad"}>{result.correct ? "✓ Correct" : "✗ Not quite"}</strong> · {chosen?.text}
          </p>
          {!result.correct && <p><strong>Answer</strong> · {solution?.text}</p>}
          <p className="text-muted-foreground">{reason}</p>
          <div className="flex flex-wrap gap-4 pt-1">
            {result.rated && <span>Rating <strong className="tabular-nums"><CountUp from={fresh && result.correct ? result.ratingBefore : result.ratingAfter} to={result.ratingAfter} /></strong></span>}
            {result.correct && <span className="text-reward-ink">Solve streak <strong className="tabular-nums"><CountUp from={fresh ? streak - 1 : streak} to={streak} /></strong></span>}
          </div>
          <a className="font-semibold text-primary no-underline underline-offset-4 hover:underline" href="/puzzles/">Play more puzzles</a>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {options.map(({ id, text }) => (
            <button type="button" key={id} className={choice} onClick={(event) => void pick(id, event.timeStamp)}>{text}</button>
          ))}
        </div>
      )}
      {error && <p role="status" className="text-sm text-muted-foreground">{error}</p>}
    </section>
  );
}
