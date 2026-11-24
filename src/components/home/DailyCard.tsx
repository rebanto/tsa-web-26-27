import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getClientStore, useMineProgressEvents } from "../../core/client-store";
import { dailyPuzzle } from "../../core/puzzles/daily";
import { puzzleAttempts, puzzleRating } from "../../core/puzzles/rating";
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
  const resultIndex = attempts.findIndex((item) => item.puzzleId === puzzle.id && new Date(item.at).toISOString().startsWith(today));
  const result = attempts[resultIndex];
  const [fresh, setFresh] = useState(false);
  const [error, setError] = useState("");
  const locked = useRef(false);
  const start = useRef(0);
  useEffect(() => { start.current = performance.now(); }, []);
  async function pick(id: string, time: number) {
    if (result || locked.current) return;
    locked.current = true;
    setFresh(true);
    try {
      await saveAttempt(getClientStore(), puzzle, [id], Math.max(0, Math.round(time - start.current)), false, () => setError("Saved on this device only."));
    } catch { locked.current = false; setError("Could not record this answer. Try again."); }
  }
  return <section className="daily-card" aria-label="Today’s puzzle">
    <div className="daily-card__head"><a href={puzzleUrl(puzzle.id)}>Today’s puzzle</a><span>Starter · {PUZZLE_LABELS[puzzle.type].name}</span></div>
    <h2>{puzzle.prompt}</h2>{puzzle.context && <p>{puzzle.context}</p>}
    <div className="daily-card__choices">{puzzle.interaction.options.map(({ id, text }) => <button type="button" key={id} disabled={!!result} data-picked={result?.answer.includes(id) || undefined} onClick={(event) => void pick(id, event.timeStamp)}>{text}</button>)}</div>
    <div role="status">{result && <><p><strong>{result.correct ? "Correct." : "Not quite."}</strong> {puzzle.explanation.match(/^.*?[.!?](?:\s|$)/)?.[0] ?? puzzle.explanation}</p>
      {result.correct && <p>Rating <CountUp from={fresh ? result.ratingBefore : result.ratingAfter} to={result.ratingAfter} /> · Solve streak: {summarizePuzzles(attempts.slice(0, resultIndex + 1)).streak}</p>}
      <a href="/puzzles/">Play more puzzles →</a></>}{error && <p>{error}</p>}</div>
  </section>;
}
export function PuzzleBand(props: Props) {
  const { puzzle } = useDaily(props);
  const attempts = puzzleAttempts(useMineProgressEvents());
  return <div className="daily-band">{attempts.length ? <><span>Your puzzle rating</span><strong>{puzzleRating(attempts)}</strong></> : puzzle && <><span>Today’s starter puzzle</span><a href={puzzleUrl(puzzle.id)}>{puzzle.title} →</a></>}</div>;
}
