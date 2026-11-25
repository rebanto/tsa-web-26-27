import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getClientStore, useMineProgressEvents } from "../../core/client-store";
import { dailyPuzzle } from "../../core/puzzles/daily";
import { puzzleAttempts } from "../../core/puzzles/rating";
import { totalXp } from "../../core/selectors";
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
  return (
    <section className="daily-card" aria-label="Today's puzzle">
      <div className="daily-card__head">
        <a href={puzzleUrl(puzzle.id)}>Today's puzzle</a>
        <span>Starter · {PUZZLE_LABELS[puzzle.type].name}</span>
      </div>
      <h2>{keepHyphens(puzzle.prompt)}</h2>
      {puzzle.context && <p className="daily-card__context">{puzzle.context}</p>}
      {result ? (
        <div className="daily-card__feedback" data-correct={result.correct}>
          <p tabIndex={-1} ref={feedback}>
            <strong>{result.correct ? "✓ Correct" : "✗ Not quite"}</strong> · {chosen?.text}
          </p>
          {!result.correct && <p><strong>Answer</strong> · {solution?.text}</p>}
          <p>{reason}</p>
          <div className="daily-card__record">
            {result.rated && <span>Rating <strong><CountUp from={fresh && result.correct ? result.ratingBefore : result.ratingAfter} to={result.ratingAfter} /></strong></span>}
            {result.correct && <span>Solve streak <strong><CountUp from={fresh ? streak - 1 : streak} to={streak} /></strong></span>}
          </div>
          <a href="/puzzles/">Play more puzzles <span aria-hidden="true">→</span></a>
        </div>
      ) : (
        <div className="daily-card__choices">
          {options.map(({ id, text }) => (
            <button type="button" key={id} onClick={(event) => void pick(id, event.timeStamp)}>{text}</button>
          ))}
        </div>
      )}
      {error && <p role="status">{error}</p>}
    </section>
  );
}
export function PuzzleBand() {
  const events = useMineProgressEvents();
  const stats = summarizePuzzles(puzzleAttempts(events));
  const xp = totalXp(events);

  return (
    <dl className="home-scoreboard" aria-label="Your progress">
      <div className="home-scoreboard__rating">
        <dt>Your puzzle rating</dt>
        <dd><strong>{stats.rating.toLocaleString("en-US")}</strong><span>{stats.attempts ? "Only first attempts affect rating" : "Starting rating · play to move it"}</span></dd>
      </div>
      <div>
        <dt>Course XP</dt>
        <dd><strong>{xp.toLocaleString("en-US")}</strong><span>From checks and rulings</span></dd>
      </div>
      <div>
        <dt>Solve streak</dt>
        <dd><strong>{stats.streak.toLocaleString("en-US")}</strong><span>Correct puzzles in a row</span></dd>
      </div>
    </dl>
  );
}
