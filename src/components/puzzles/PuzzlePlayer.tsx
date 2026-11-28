import { lazy, Suspense, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { getClientStore, useMineProgressEvents } from "../../core/client-store";
import { difficulty, formatTime, PUZZLE_LABELS, puzzleUrl } from "../../core/puzzles/labels";
import { puzzleAttempts, puzzleRating } from "../../core/puzzles/rating";
import { selectPuzzle } from "../../core/puzzles/selection";
import { averageTime, summarizePuzzles } from "../../core/puzzles/stats";
import type { Puzzle, PuzzleSummary } from "../../core/puzzles/schema";
import { answerKey } from "../checks/answer-keys";
import { RatingChip } from "./RatingChip";
import { PuzzleIcon } from "./PuzzleIcon";
import { ArrowRight, Lightbulb } from "lucide-react";
import { Button, buttonVariants } from "../ui/button";
import { Badge } from "../ui/badge";
import { cardClass } from "../ui/card";
import { gameShortcutBlocked, RulesButton } from "../ui/game-rules";
import { puzzleRules } from "../../core/game-rules";
import { textClass } from "./fields";
import { cn } from "@/lib/utils";
import { saveAttempt } from "../../core/puzzles/save-attempt";
import { Context, Evidence, isReady, nextPicked, PuzzleBoard } from "./PuzzleBoard";

const PuzzleReview = lazy(() => import("./PuzzleReview").then((mod) => ({ default: mod.PuzzleReview })));

const RULES = puzzleRules();
const noSubscribe = () => () => {};
const readAttemptId = () => new URLSearchParams(location.search).get("attempt");
const readServerAttemptId = () => null;

export type { SourceLink } from "./PuzzleBoard";
import type { SourceLink } from "./PuzzleBoard";

function Timer({ startedAt, par }: { startedAt: number | null; par: number }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (startedAt === null) return;
    const tick = () => setElapsed(performance.now() - startedAt);
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [startedAt]);
  const over = elapsed > par * 1000;
  return (
    <div className="flex shrink-0 flex-col items-end gap-0.5 rounded-lg bg-muted px-3 py-2">
      <span className="sr-only">Time</span>
      <strong role="timer" className="font-mono text-xl font-bold tabular-nums text-foreground">{formatTime(elapsed)}</strong>
      <small className="text-xs text-muted-foreground">{over ? "Over par" : "Par"} {formatTime(par * 1000)}</small>
    </div>
  );
}

export function PuzzlePlayer({ puzzle, catalog, lessonTitle, sources = [], evidence, attribution, transcript }: {
  puzzle: Puzzle;
  catalog: PuzzleSummary[];
  lessonTitle: string;
  sources?: SourceLink[];
  evidence?: ReactNode;
  attribution?: ReactNode;
  transcript?: ReactNode;
}) {
  const events = useMineProgressEvents();
  const [saveError, setSaveError] = useState(false);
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
  const ready = isReady(puzzle, picked);
  const label = PUZZLE_LABELS[puzzle.type].name;
  const numbered = interaction.kind === "choose" || interaction.kind === "order";

  useEffect(() => {
    const frame = requestAnimationFrame(() => setStartedAt(performance.now()));
    return () => cancelAnimationFrame(frame);
  }, []);

  function pick(id: string, bin?: string) {
    setPicked((current) => nextPicked(puzzle, current, id, bin));
  }

  useEffect(() => {
    function handle(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing || (requestedId && !attempt) || gameShortcutBlocked()) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("dialog, [role='dialog'], header.site-header, footer, nav")) return;
      const action = answerKey(event.key, {
        options: numbered ? Math.min(9, interaction.options.length) : 0,
        revealed: !!attempt,
        target,
        modified: event.metaKey || event.altKey || event.ctrlKey || event.shiftKey,
      });
      if (!action) return;
      event.preventDefault();
      if (action.kind === "pick") pick(interaction.options[action.index]!.id);
      else if (action.kind === "submit") void submit();
      else window.location.assign(puzzleUrl(next?.id ?? puzzle.id));
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  });

  async function submit() {
    if (!ready || startedAt === null || locked.current) return;
    locked.current = true;
    setSaveError(false);
    try {
      const ms = Math.round(performance.now() - startedAt);
      const attemptId = await saveAttempt(getClientStore(), puzzle, picked, ms, hintUsed, () => setSyncError(true));
      setSubmittedId(attemptId);
      window.history.replaceState(null, "", `?attempt=${attemptId}`);
    } catch {
      locked.current = false;
      setSaveError(true);
    }
  }

  return (
    <div data-ui className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-12" data-family={puzzle.type}>
      <div className="flex min-w-0 flex-col gap-6">
        <header className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-3">
            <Badge variant="secondary" className="gap-1.5"><PuzzleIcon type={puzzle.type} className="size-3.5" />{label}</Badge>
            <h1 className="text-3xl font-bold tracking-[-0.025em] text-balance text-foreground sm:text-4xl">{puzzle.title}</h1>
          </div>
          {!requestedId && <Timer startedAt={startedAt} par={puzzle.par} />}
        </header>
        {!requestedId && <div className="-my-3 flex justify-end"><RulesButton rules={RULES} /></div>}
        {attempt ? (
          <>
            <Suspense fallback={<p role="status" className="text-muted-foreground">Opening review…</p>}><PuzzleReview fresh={!!submittedId} streak={summarizePuzzles(attempts.slice(0, attemptIndex + 1)).streak} puzzle={puzzle} attempt={attempt} averageMs={averageTime(attempts.slice(0, attemptIndex))}
              sources={sources} evidence={transcript} attribution={attribution} headingRef={submittedId ? (node) => node?.focus() : null} /></Suspense>
            {syncError && <p role="status" className="text-sm text-muted-foreground">Saved on this device. Online submission was unavailable.</p>}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-6">
              {next
                ? <a className={buttonVariants()} href={puzzleUrl(next.id)}>Next puzzle <ArrowRight aria-hidden="true" /></a>
                : <a className={buttonVariants()} href={puzzleUrl(puzzle.id)}>Play again</a>}
              <a className={textClass.link} href={puzzle.lesson}>Learn it in the lesson</a>
            </div>
          </>
        ) : requestedId ? (
          <div className="flex flex-col items-start gap-3 rounded-xl bg-muted p-5">
            <h2 className="text-lg font-semibold text-foreground">Review unavailable</h2>
            <p className="text-muted-foreground">This attempt isn't in your saved puzzle record.</p>
            <a className={buttonVariants()} href={puzzleUrl(puzzle.id)}>Play this puzzle</a>
          </div>
        ) : (
          <form className="flex flex-col gap-5" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
            <h2 id={`${group}-prompt`} className="text-xl font-semibold leading-snug text-balance text-foreground">{puzzle.prompt}</h2>
            {puzzle.context && <Context label={interaction.kind === "order" && puzzle.type === "prompt-surgery" ? "Prompt so far" : "Case notes"} text={puzzle.context} />}
            <Evidence puzzle={puzzle} />
            {evidence && <div className="prose max-w-none">{evidence}</div>}
            <PuzzleBoard puzzle={puzzle} picked={picked} onPick={pick} labelledBy={`${group}-prompt`} />
            {attribution && <div className="prose max-w-none">{attribution}</div>}
            {saveError && <p role="alert" className="text-bad">Your answer couldn't be saved. Check it again to retry.</p>}
            <div className="sticky bottom-[calc(var(--tab-bar-h,0px)+0.75rem)] z-10 flex flex-wrap items-center gap-3 rounded-xl bg-card p-3 shadow-float sm:static sm:bg-transparent sm:p-0 sm:shadow-none">
              <Button type="submit" className="flex-1 sm:flex-none" disabled={!ready || startedAt === null}>Check answer</Button>
              {!hintUsed && <Button variant="ghost" onClick={() => setHintUsed(true)}><Lightbulb aria-hidden="true" />Get a hint</Button>}
            </div>
            <div aria-live="polite">
              {hintUsed && (
                <p className="flex gap-3 rounded-lg bg-muted p-4 text-foreground">
                  <Lightbulb className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span><strong className="font-semibold">Hint.</strong> {puzzle.hint}{!isReplay && <span className="text-muted-foreground"> A right answer now earns half the rating gain.</span>}</span>
                </p>
              )}
              {!hintUsed && !isReplay && <p className="text-sm text-muted-foreground">A hint halves the rating you can gain.</p>}
            </div>
          </form>
        )}
      </div>
      <aside className={cn(cardClass.root, "h-fit gap-4 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]")} aria-label="Puzzle information">
        <RatingChip rating={puzzleRating(attempts)} />
        <dl className="flex flex-col text-sm">
          {[
            ["Difficulty", `${difficulty(puzzle.rating)} · ${puzzle.rating}`],
            ["Par", formatTime(puzzle.par * 1000)],
            ["Attempt", (attempt ? attempt.rated : !isReplay) ? "Rated" : "Unrated replay"],
          ].map(([name, value]) => (
            <div key={name} className="flex justify-between gap-3 border-t border-border py-2">
              <dt className="text-muted-foreground">{name}</dt><dd className="font-semibold tabular-nums text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-muted-foreground">{PUZZLE_LABELS[puzzle.type].action}</p>
        <div className="flex flex-col gap-1 text-sm">
          <a className={textClass.link} href={puzzle.lesson}>{lessonTitle}</a>
          {!!requestedId && <a className={textClass.link} href="/puzzles/stats/#match-archive">Match archive</a>}
        </div>
      </aside>
    </div>
  );
}
