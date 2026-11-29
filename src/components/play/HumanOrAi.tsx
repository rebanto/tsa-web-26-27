import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, Bot, ChevronDown, Copy, Flame, Share2, Timer, Trophy, User } from "lucide-react";
import type { PlayItem, Verdict } from "../../core/play/catalog";
import { createCrowd, MIN_VOTES, type CrowdStat, type CrowdStatus } from "../../core/play/crowd";
import { buildRound, ROUND_SIZE } from "../../core/play/round";
import { bestKey, EMPTY_RUN, formatTime, recordGuess, shareText, summarize, type RunState } from "../../core/play/score";
import { Button, buttonVariants } from "../ui/button";
import { Badge } from "../ui/badge";
import { gameShortcutBlocked, RulesButton, RulesList } from "../ui/game-rules";
import { humanOrAiRules } from "../../core/game-rules";
import { cardClass } from "../ui/card";
import { ResultMark } from "../bench/parts";
import { aiOutline, textClass } from "../puzzles/fields";
import { cn } from "@/lib/utils";

interface Props {
  roundId: string;
  catalog: PlayItem[];
  lessonHref: string;
  shareUrl: string;
}

type Phase = "intro" | "play" | "end";

const RULES = humanOrAiRules(ROUND_SIZE, MIN_VOTES);
const LABEL: Record<Verdict, string> = { human: "Human", ai: "AI" };
const noSubscribe = () => () => {};
const browserCanShare = () => typeof navigator.share === "function";

function readBest(roundId: string): number | null {
  try {
    const value = Number(window.localStorage.getItem(bestKey(roundId)));
    return Number.isInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function writeBest(roundId: string, value: number) {
  try {
    window.localStorage.setItem(bestKey(roundId), String(value));
  } catch {
    // Private windows can block storage; the game works without it.
  }
}

function excerpt(text: string, words = 9) {
  const parts = text.split(/\s+/);
  return parts.length > words ? `${parts.slice(0, words).join(" ")} …` : text;
}

function CrowdLine({ stat, status }: { stat: CrowdStat | undefined; status: CrowdStatus }) {
  const quiet = "text-sm text-muted-foreground";
  if (!stat) {
    return status === "offline"
      ? <p className={quiet}>Crowd stats are off for this round.</p>
      : <p className={quiet}>Checking how other players did…</p>;
  }
  if (stat.kind === "live") {
    return (
      <p className="flex items-baseline gap-2 text-sm text-muted-foreground">
        <strong className="text-lg font-bold tabular-nums text-foreground">{stat.percent}%</strong>
        <span>of {stat.count} players got this right</span>
      </p>
    );
  }
  if (stat.kind === "pending") {
    return <p className={quiet}>Crowd stats appear after {MIN_VOTES} people answer this text.</p>;
  }
  return <p className={quiet}>Crowd stats are off for this round.</p>;
}

function Origin({ item }: { item: PlayItem }) {
  const { origin } = item;
  if (origin.kind === "human") {
    return (
      <div className="flex flex-col gap-0.5 text-sm">
        <p className="font-semibold text-foreground">{origin.author}</p>
        <p className="text-muted-foreground">
          {origin.location} · {origin.license} · <a className={textClass.link} href={`/references/#${origin.sourceId}`}>Source</a>
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1 text-sm">
      <p className="text-foreground">
        Recorded from <span className="font-mono">{origin.model}</span> on <time dateTime={origin.date}>{origin.date}</time>
      </p>
      <details className="group">
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 font-semibold text-primary pointer-fine:min-h-8 [&::-webkit-details-marker]:hidden">
          Prompt we sent <ChevronDown className="size-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <p className="rounded-md bg-muted p-3 font-mono text-sm text-foreground">{origin.prompt}</p>
      </details>
    </div>
  );
}

export function HumanOrAi({ roundId, catalog, lessonHref, shareUrl }: Props) {
  const crowd = useMemo(() => createCrowd(roundId), [roundId]);
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState<PlayItem[]>([]);
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState<RunState>(EMPTY_RUN);
  const [stats, setStats] = useState<Record<string, CrowdStat | undefined>>({});
  const [crowdStatus, setCrowdStatus] = useState<CrowdStatus>("idle");
  const [now, setNow] = useState(0);
  const storedBest = useSyncExternalStore(noSubscribe, () => readBest(roundId), () => null);
  const [sessionBest, setSessionBest] = useState<number | null>(null);
  const best = sessionBest ?? storedBest;
  const [newBest, setNewBest] = useState(false);
  const [tellsOpen, setTellsOpen] = useState(false);
  const canShare = useSyncExternalStore(noSubscribe, browserCanShare, () => false);
  const [shareNote, setShareNote] = useState("");
  const [shareFailed, setShareFailed] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [shownAt, setShownAt] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLParagraphElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLHeadingElement>(null);

  const item = round[index];
  const result = item ? run.results.find((entry) => entry.itemId === item.id) : undefined;
  const revealed = Boolean(result);
  const elapsed = run.results.reduce((sum, entry) => sum + entry.ms, 0)
    + (phase === "play" && !revealed && shownAt ? Math.max(0, now - shownAt) : 0);

  useEffect(() => {
    if (phase !== "play" || revealed) return;
    const timer = window.setInterval(() => setNow(performance.now()), 250);
    return () => window.clearInterval(timer);
  }, [phase, revealed, index]);

  const start = useCallback(() => {
    const next = buildRound(catalog, Math.random);
    setRound(next);
    setIndex(0);
    setRun(EMPTY_RUN);
    setStats({});
    setNewBest(false);
    setShareNote("");
    setShareFailed(false);
    setPhase("play");
    const shown = performance.now();
    setShownAt(shown);
    setNow(shown);
    setCrowdStatus(crowd.status === "idle" ? "connecting" : crowd.status);
    void crowd.connect().then(setCrowdStatus);
  }, [catalog, crowd]);

  const guess = useCallback((choice: Verdict) => {
    if (!item || revealed) return;
    const ms = performance.now() - shownAt;
    const correct = choice === item.answer;
    setRun((state) => recordGuess(state, item.id, choice, item.answer, ms));
    setAnnouncement(`${correct ? "Right" : "Not quite"}. ${item.answer === "human" ? "A person wrote this." : "An AI model wrote this."}`);
    const itemId = item.id;
    void crowd.record(itemId, choice, correct).then((stat) => {
      setStats((current) => ({ ...current, [itemId]: stat }));
      setCrowdStatus(crowd.status);
    });
  }, [crowd, item, revealed, shownAt]);

  const advance = useCallback(() => {
    if (!revealed) return;
    if (index + 1 >= round.length) {
      const score = run.results.filter((entry) => entry.correct).length;
      if (best === null || score > best) {
        writeBest(roundId, score);
        setSessionBest(score);
        setNewBest(true);
      }
      setPhase("end");
      return;
    }
    setIndex(index + 1);
    const shown = performance.now();
    setShownAt(shown);
    setNow(shown);
  }, [best, index, revealed, round.length, roundId, run.results]);

  // Move focus with the game so keyboard and screen reader users keep their place.
  useEffect(() => {
    if (phase === "play" && revealed) nextRef.current?.focus({ preventScroll: true });
  }, [phase, revealed]);

  useEffect(() => {
    if (phase !== "play") return;
    countRef.current?.focus({ preventScroll: true });
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) root.current?.scrollIntoView({ block: "start" });
  }, [phase, index]);

  useEffect(() => {
    if (phase === "end") {
      endRef.current?.focus({ preventScroll: true });
      root.current?.scrollIntoView({ block: "start" });
    }
  }, [phase]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || gameShortcutBlocked()) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true'], [role='dialog']")) return;
      const key = event.key.toLowerCase();
      if (phase === "play" && !revealed && (key === "h" || key === "a")) {
        event.preventDefault();
        guess(key === "h" ? "human" : "ai");
      } else if (phase === "play" && revealed && (key === "enter" || key === "n" || event.key === "ArrowRight")) {
        // A focused button or link already handles Enter itself.
        if (key === "enter" && target?.closest("button, a, summary")) return;
        event.preventDefault();
        advance();
      } else if (phase !== "play" && key === "enter" && !target?.closest("button, a, summary")) {
        event.preventDefault();
        start();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, guess, phase, revealed, start]);

  const summary = phase === "end" ? summarize(run, stats) : null;

  async function share() {
    if (!summary) return;
    const text = shareText(run, summary, shareUrl);
    try {
      if (canShare) {
        await navigator.share({ title: "Human or AI?", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setShareNote("Copied to your clipboard.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareNote("Couldn't share from this browser. Select the text below to copy it.");
      setShareFailed(true);
    }
  }

  async function copy() {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(shareText(run, summary, shareUrl));
      setShareNote("Copied to your clipboard.");
    } catch {
      setShareNote("Couldn't copy from this browser. Select the text below to copy it.");
      setShareFailed(true);
    }
  }

  return (
    <div data-ui className="flex max-w-[42rem] scroll-mt-[calc(var(--header-h)+0.75rem)] flex-col gap-6" ref={root} data-phase={phase}>
      <p className="sr-only" aria-live="polite">{announcement}</p>

      {phase === "intro" && (
        <section className={cardClass.root} aria-labelledby="hoa-intro-title">
          <h2 id="hoa-intro-title" className={cardClass.title}>How to play</h2>
          <RulesList rules={RULES} />
          <ul className="hidden flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground pointer-fine:flex" aria-label="Keyboard shortcuts">
            <li><kbd>H</kbd> Human</li>
            <li><kbd>A</kbd> AI</li>
            <li><kbd>Enter</kbd> Next</li>
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={start}>Start a round</Button>
            {best !== null && <Badge variant="reward"><Trophy aria-hidden="true" />Best {best}/10</Badge>}
          </div>
        </section>
      )}

      {phase === "play" && item && (
        <section className="flex flex-col gap-4" aria-label="Human or AI round">
          <div className="flex justify-end -mb-2"><RulesButton rules={RULES} /></div>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <ol className="flex items-center gap-1.5" aria-label={`Text ${index + 1} of ${round.length}`}>
              {round.map((entry, step) => {
                const done = run.results.find((r) => r.itemId === entry.id);
                return (
                  <li key={entry.id} className={cn(
                    "h-2 w-5 rounded-full transition-colors duration-200 sm:w-7",
                    done ? (done.correct ? "bg-ok" : "bg-bad") : step === index ? "bg-primary" : "bg-muted",
                  )}>
                    <span className="sr-only">
                      Text {step + 1}: {done ? (done.correct ? "right" : "wrong") : step === index ? "current" : "not yet played"}
                    </span>
                  </li>
                );
              })}
            </ol>
            <dl className="flex items-center gap-5 text-sm">
              <div className="flex items-center gap-1.5">
                <dt><Flame aria-hidden="true" className={cn("size-4", run.streak >= 3 ? "text-reward" : "text-muted-foreground")} /><span className="sr-only">Streak</span></dt>
                <dd key={run.streak} className={cn("font-bold tabular-nums", run.streak > 0 && "animate-pop", run.streak >= 3 ? "text-reward-ink" : "text-foreground")}>{run.streak}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt><Timer aria-hidden="true" className="size-4 text-muted-foreground" /><span className="sr-only">Time</span></dt>
                <dd className="font-mono tabular-nums text-foreground" aria-live="off">{formatTime(elapsed)}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="text-muted-foreground">Crowd</dt>
                <dd className="font-semibold text-foreground">
                  {crowdStatus === "online" ? "Live" : crowdStatus === "offline" ? "Solo" : "…"}
                </dd>
              </div>
            </dl>
          </div>

          <article className={cardClass.root}>
            <p className="text-sm font-semibold tabular-nums text-muted-foreground outline-none" ref={countRef} tabIndex={-1}>
              Text {index + 1} of {round.length}
            </p>
            <blockquote key={item.id}
              className={cn("animate-fade-up rounded-sm text-foreground", revealed && item.answer === "ai" && aiOutline, item.text.length > 420 ? "text-base leading-relaxed" : "text-lg leading-relaxed sm:text-xl")}
              data-ai-example={revealed && item.answer === "ai" ? "" : undefined}>
              {item.text}
            </blockquote>

            {result && (
              <div className="flex flex-col gap-4 border-t border-border pt-4">
                <p className={cn("flex items-start gap-3 rounded-lg p-3", result.correct ? "bg-ok-wash" : "bg-bad-wash")}>
                  <span aria-hidden="true" className={cn("animate-pop text-lg font-bold leading-6", result.correct ? "text-ok" : "text-bad")}>{result.correct ? "✓" : "✗"}</span>
                  <span className="text-foreground">
                    <strong className="font-semibold">{result.correct ? "Right." : "Not quite."}</strong>{" "}
                    {item.answer === "human" ? "A person wrote this." : "An AI model wrote this."}
                  </span>
                </p>
                <CrowdLine stat={stats[item.id]} status={crowdStatus} />
                <Origin item={item} />
                <details className="group border-t border-border" open={tellsOpen}
                  onToggle={(event) => setTellsOpen((event.currentTarget as HTMLDetailsElement).open)}>
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                    Clues in the writing
                    <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <ul className="flex list-disc flex-col gap-1 pb-3 pl-5 text-foreground">
                    {item.tells.map((tell) => <li key={tell}>{tell}</li>)}
                  </ul>
                  <p className="pb-2 text-sm text-muted-foreground">
                    Style alone is weak evidence. Students have been falsely accused over it.{" "}
                    <a className={textClass.link} href={lessonHref}>See the lesson</a>.
                  </p>
                </details>
              </div>
            )}
          </article>

          <div className="sticky bottom-[calc(var(--tab-bar-h,0px)+0.75rem)] z-10 rounded-xl shadow-float min-[900px]:shadow-none">
            {!revealed ? (
              <div className="grid grid-cols-2 gap-3" role="group" aria-label="Who wrote this text?">
                {(["human", "ai"] as const).map((choice) => (
                  <button key={choice} type="button" onClick={() => guess(choice)}
                    className="flex h-14 items-center justify-center gap-2 rounded-xl border border-border-strong bg-card text-lg font-bold text-foreground transition-[background-color,scale] duration-[120ms] ease-out hover:bg-accent active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                    {choice === "human" ? <User aria-hidden="true" className="size-5" /> : <Bot aria-hidden="true" className="size-5" />}
                    {LABEL[choice]}
                    <kbd aria-hidden="true" className="hidden pointer-fine:inline-grid">{choice === "human" ? "H" : "A"}</kbd>
                  </button>
                ))}
              </div>
            ) : (
              <button type="button" ref={nextRef} onClick={advance} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
                {index + 1 >= round.length ? "See results" : "Next text"}
                <ArrowRight aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      )}

      {phase === "end" && summary && (
        <section className="flex flex-col gap-6" aria-labelledby="hoa-end-title">
          <div className={cn(cardClass.root, "items-center text-center")}>
            <h2 id="hoa-end-title" ref={endRef} tabIndex={-1} className="text-sm font-semibold text-muted-foreground outline-none">Round done</h2>
            <p className="flex items-baseline gap-1">
              <strong className="animate-pop text-6xl font-bold tracking-[-0.03em] tabular-nums text-foreground">{summary.correct}</strong>
              <span className="text-2xl font-semibold text-muted-foreground">/{summary.total}</span>
            </p>
            {newBest && <Badge variant="reward" className="animate-pop"><Trophy aria-hidden="true" />New best</Badge>}
            <p className="max-w-[32rem] text-muted-foreground">
              {summary.crowdPercent !== null && summary.playerOnCrowdItems !== null
                ? summary.playerOnCrowdItems > summary.crowdPercent
                  ? `You beat the crowd: ${summary.playerOnCrowdItems}% where players averaged ${summary.crowdPercent}%.`
                  : summary.playerOnCrowdItems < summary.crowdPercent
                    ? `Players averaged ${summary.crowdPercent}% on texts where you got ${summary.playerOnCrowdItems}%.`
                    : `You matched the crowd at ${summary.crowdPercent}%.`
                : crowdStatus === "online"
                  ? "No text has 5 answers yet, so there's no crowd average."
                  : "Crowd stats are off for this round."}
            </p>
            <dl className="grid w-full max-w-[32rem] grid-cols-3 gap-2">
              <div className={textClass.tile}><dt className="text-xs text-muted-foreground">Best streak</dt><dd className="text-xl font-bold tabular-nums text-foreground">{summary.bestStreak}</dd></div>
              <div className={textClass.tile}><dt className="text-xs text-muted-foreground">Time</dt><dd className="font-mono text-xl font-bold tabular-nums text-foreground">{formatTime(summary.ms)}</dd></div>
              <div className={textClass.tile}><dt className="text-xs text-muted-foreground">Players</dt><dd className="text-xl font-bold tabular-nums text-foreground">{summary.crowdPercent !== null ? `${summary.crowdPercent}%` : "No data"}</dd></div>
            </dl>
            {summary.hardest && (
              <p className="text-sm text-muted-foreground">
                Hardest: only {summary.hardest.percent}% got text{" "}
                {round.findIndex((entry) => entry.id === summary.hardest!.itemId) + 1} right.
              </p>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button onClick={start}>Play again</Button>
              {canShare && <Button variant="outline" onClick={() => void share()}><Share2 aria-hidden="true" />Share</Button>}
              <Button variant="outline" onClick={() => void copy()}><Copy aria-hidden="true" />Copy result</Button>
            </div>
            <p className="text-sm text-muted-foreground" role="status">{shareNote}</p>
            {shareFailed && <p className="w-full max-w-[32rem] select-all whitespace-pre-line rounded-md bg-muted p-3 text-left font-mono text-sm text-foreground">{shareText(run, summary, shareUrl)}</p>}
            <p className="sr-only">
              Share card: {summary.correct} of {summary.total}. Best streak {summary.bestStreak}. {formatTime(summary.ms)}.
            </p>
            <p className="flex gap-1" aria-hidden="true">
              {run.results.map((entry) => <span key={entry.itemId} className={cn("h-2 w-5 rounded-full", entry.correct ? "bg-ok" : "bg-bad")} />)}
            </p>
          </div>

          <div className={cardClass.root}>
            <h3 className={cardClass.title}>Your round</h3>
            <ol className="flex flex-col">
              {round.map((entry) => {
                const done = run.results.find((r) => r.itemId === entry.id);
                const stat = stats[entry.id];
                return (
                  <li key={entry.id} className="flex items-start gap-3 border-b border-border py-3 last:border-b-0">
                    {done ? <ResultMark ok={done.correct} /> : <span className="size-6 shrink-0" />}
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-foreground">{excerpt(entry.text)}</span>
                      <span className="text-sm text-muted-foreground">
                        {entry.origin.kind === "human" ? entry.origin.author : `AI · ${entry.origin.model.split("/").at(-1)}`}
                        {done && ` · you said ${LABEL[done.guess]}`}
                        {stat?.kind === "live" && ` · ${stat.percent}% of players right`}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
            <a className={cn(textClass.link, "text-sm")} href={lessonHref}>Why style guesses go wrong</a>
          </div>
        </section>
      )}
    </div>
  );
}
