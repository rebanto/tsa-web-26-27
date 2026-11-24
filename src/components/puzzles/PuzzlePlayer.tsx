import { lazy, Suspense, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { useProgressEvents } from "../../core/client-store";
import { difficulty, formatTime, PUZZLE_LABELS, puzzleUrl } from "../../core/puzzles/labels";
import { buildAttempt, puzzleAttempts, puzzleRating } from "../../core/puzzles/rating";
import { selectPuzzle } from "../../core/puzzles/selection";
import { averageTime } from "../../core/puzzles/stats";
import type { Puzzle, PuzzleSummary } from "../../core/puzzles/schema";
import { answerKey } from "../checks/answer-keys";
import { RatingChip } from "./RatingChip";
import { leaderboardProvider } from "../../core/puzzles/leaderboard";

const PuzzleReview = lazy(() => import("./PuzzleReview").then((mod) => ({ default: mod.PuzzleReview })));

const noSubscribe = () => () => {};
const readAttemptId = () => new URLSearchParams(location.search).get("attempt");
const readServerAttemptId = () => null;

// A school device may open the preview over plain HTTP on a local network.
function newAttemptId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 15) | 64;
  bytes[8] = (bytes[8]! & 63) | 128;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

function Timer({ startedAt }: { startedAt: number | null }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (startedAt === null) return;
    const tick = () => setElapsed(performance.now() - startedAt);
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [startedAt]);
  return <div className="pz-timer"><span>Time</span><strong role="timer">{formatTime(elapsed)}</strong></div>;
}

export function PuzzlePlayer({ puzzle, catalog, lessonTitle, evidence, attribution, transcript }: {
  puzzle: Puzzle;
  catalog: PuzzleSummary[];
  lessonTitle: string;
  evidence?: ReactNode;
  attribution?: ReactNode;
  transcript?: ReactNode;
}) {
  const { events, activeProfile, store } = useProgressEvents();
  const [syncError, setSyncError] = useState(false);
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const [picked, setPicked] = useState<string[]>([]);
  const [hintUsed, setHintUsed] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const archiveId = useSyncExternalStore(noSubscribe, readAttemptId, readServerAttemptId);
  const locked = useRef(false);
  const group = useId();

  const requestedId = submittedId ?? archiveId;
  const attemptIndex = attempts.findIndex(({ attemptId, puzzleId }) => attemptId === requestedId && puzzleId === puzzle.id);
  const attempt = attempts[attemptIndex];
  const isReplay = attempts.some(({ puzzleId }) => puzzleId === puzzle.id);
  const next = selectPuzzle(catalog, attempts, puzzle.id);
  const { interaction } = puzzle;
  const assembly = interaction.kind === "assemble";
  const options = interaction.options;
  const ready = picked.length === (assembly ? interaction.count : 1);
  const label = PUZZLE_LABELS[puzzle.type].name;

  useEffect(() => {
    if (activeProfile !== "mine") return;
    const frame = requestAnimationFrame(() => setStartedAt(performance.now()));
    return () => cancelAnimationFrame(frame);
  }, [activeProfile]);

  function pickWithKey(event: KeyboardEvent<HTMLInputElement>) {
    const action = answerKey(event.key, {
      options: options.length, revealed: false, target: event.currentTarget,
      modified: event.metaKey || event.ctrlKey || event.altKey,
    });
    if (action?.kind !== "pick") return;
    event.preventDefault();
    const id = options[action.index]!.id;
    setPicked([id]);
    event.currentTarget.form?.querySelector<HTMLInputElement>(`input[value="${id}"]`)?.focus();
  }

  async function submit() {
    if (!ready || startedAt === null || locked.current || store.active() === "sample") return;
    locked.current = true;
    const attemptId = newAttemptId();
    const at = Date.now();
    const ms = Math.round(performance.now() - startedAt);
    const save = () => store.record((current) => buildAttempt(puzzle, puzzleAttempts(current), {
      at, ms, attemptId, answer: picked,
      correct: picked.every((id, i) => id === puzzle.solution[i]),
      hintUsed,
    }));
    // Two open puzzles can finish together. Serialize the read/derive/write
    // across tabs wherever the browser supports Web Locks.
    try {
      if (navigator.locks) await navigator.locks.request("show-your-work-puzzle-rating", save);
      else save();
    } catch (error) {
      // Some embedded browsers expose Web Locks but deny access to them.
      if (error instanceof DOMException && error.name === "SecurityError") save();
      else { locked.current = false; throw error; }
    }
    const saved = puzzleAttempts(store.mineEvents()).find((item) => item.attemptId === attemptId);
    if (saved) void leaderboardProvider.submitAttempt(saved).catch(() => setSyncError(true));
    setSubmittedId(attemptId);
    window.history.replaceState(null, "", `?attempt=${attemptId}`);
  }

  return (
    <div className="pz-player">
      <div className="pz-player-main">
        <header className="pz-player-head">
          <div>
            <p className="eyebrow">{label}</p>
            <h1>{puzzle.title}</h1>
          </div>
          {activeProfile === "mine" && !requestedId && <Timer startedAt={startedAt} />}
        </header>
        {activeProfile === "sample" ? <div className="pz-empty">
          <h2>Play on your own record</h2><p>You’re viewing the sample student’s progress.</p>
          <button className="button button--primary" onClick={() => store.setActive("mine")}>Switch to my progress</button>
        </div> : attempt ? (
          <>
            <Suspense fallback={<p role="status">Opening review…</p>}><PuzzleReview puzzle={puzzle} attempt={attempt} averageMs={averageTime(attempts.slice(0, attemptIndex))}
              evidence={transcript} attribution={attribution} headingRef={submittedId ? (node) => node?.focus() : null} /></Suspense>
            {syncError && <p role="status">Saved on this device. Online submission was unavailable.</p>}
            <div className="pz-actions pz-review-actions">
              {next
                ? <a className="button button--primary" href={puzzleUrl(next.id)}>Next puzzle <span aria-hidden="true">→</span></a>
                : <a className="button button--primary" href={puzzleUrl(puzzle.id)}>Play again</a>}
              <a className="pz-link" href={puzzle.lesson}>Learn in the lesson <span aria-hidden="true">→</span></a>
            </div>
          </>
        ) : requestedId ? (
          <div className="pz-empty">
            <h2>Review unavailable</h2>
            <p>This attempt isn’t in your saved puzzle record.</p>
            <a className="button button--primary" href={puzzleUrl(puzzle.id)}>Play this puzzle</a>
          </div>
        ) : (
          <form className="pz-solve" onSubmit={(event) => { event.preventDefault(); submit(); }}>
            <h2 id={`${group}-prompt`}>{puzzle.prompt}</h2>
            {puzzle.context && <div className="pz-context"><span>{puzzle.type === "prediction" || assembly ? "Prompt" : "Case notes"}</span><p>{puzzle.context}</p></div>}
            {evidence}
            {assembly ? (
              <div className="pz-assembly">
                <p className="pz-assembly-count" aria-live="polite">{picked.length} of {interaction.count} lines in your prompt</p>
                {!!picked.length && <ol className="pz-order">
                  {picked.map((id, index) => (
                    <li key={id}>
                      <button type="button" className="pz-order-remove"
                        onClick={() => {
                          setPicked((previous) => previous.filter((item) => item !== id));
                          document.getElementById(`${group}-${id}`)?.focus();
                        }}>
                        <span>{options.find((item) => item.id === id)?.text}</span>
                        <span aria-hidden="true">×</span>
                        <span className="visually-hidden"> Remove line {index + 1}</span>
                      </button>
                    </li>
                  ))}
                </ol>}
                <div className="pz-options" role="group" aria-label="Available prompt lines">
                  {options.map(({ id, text }) => (
                    <button type="button" key={id} id={`${group}-${id}`} className="pz-option"
                      aria-disabled={picked.includes(id) || ready}
                      onClick={() => {
                        if (!picked.includes(id) && !ready) setPicked([...picked, id]);
                      }}>
                      <span className="pz-option-marker" aria-hidden="true">{picked.includes(id) ? "✓" : "+"}</span>
                      <span>{text}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <fieldset className="pz-options" data-layout={interaction.layout}
                aria-labelledby={`${group}-prompt`} data-ai-example={puzzle.recording?.display === "options" || undefined}>
                {options.map(({ id, text }, index) => (
                  <label key={id} className="pz-option">
                    <input type="radio" name={group} value={id} onKeyDown={pickWithKey} checked={picked[0] === id} onChange={() => setPicked([id])} />
                    <span className="pz-option-marker" aria-hidden="true">{index + 1}</span>
                    <span>{text}</span>
                  </label>
                ))}
              </fieldset>
            )}
            {attribution}
            <div className="pz-actions">
              <button type="submit" className="button button--primary" disabled={!ready || startedAt === null}>Check answer</button>
              {!hintUsed && <button type="button" className="button button--quiet" onClick={() => setHintUsed(true)}>Get a hint{!isReplay && <small>Half rating gain</small>}</button>}
            </div>
            <div aria-live="polite">
              {hintUsed && <p className="pz-hint"><strong>Hint</strong> {puzzle.hint}{!isReplay && " A correct answer earns half the rating gain."}</p>}
            </div>
          </form>
        )}
      </div>
      <aside className="pz-player-aside" aria-label="Puzzle information">
        <RatingChip rating={puzzleRating(attempts)} />
        <dl>
          <div><dt>Difficulty</dt><dd>{difficulty(puzzle.rating)} · {puzzle.rating}</dd></div>
          <div><dt>Attempt</dt><dd>{(attempt ? attempt.rated : !isReplay) ? "Rated" : "Unrated replay"}</dd></div>
        </dl>
        <a className="pz-link" href={puzzle.lesson}>{lessonTitle} <span aria-hidden="true">→</span></a>
        {!!requestedId && <a className="pz-link" href="/puzzles/stats/#match-archive">Match archive <span aria-hidden="true">→</span></a>}
      </aside>
    </div>
  );
}
