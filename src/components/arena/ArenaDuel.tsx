/**
 * Judge vs. Judge (/arena/duel/): two players, one phone, six rounds about what a
 * recorded model really did. Each round, one judge answers in secret, passes the phone,
 * the other answers, then both picks are revealed against the recording. Solo mode plays
 * the same rounds against the exact odds of random guessing. No XP, no fake opponents.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowRight, Bot, Check, Dice5, Gauge, MessageSquareQuote, Minus, Plus, RotateCcw, SearchCheck, Smartphone, Swords, Trophy, Type, User, Users } from "lucide-react";
import { buildGame, GAME_SHAPE, guessChance, isRight, KIND_NAME, pct, SURE_TOLERANCE, type ChoiceRound, type DuelKind, type DuelPool, type DuelRound, type SureRound } from "../../core/arena/duel";
import { ARENA_KEYS, chanceAtLeast, expectedScore, readJson, writeJson } from "../../core/arena/shared";
import type { Section } from "../../core/contracts/vocab";
import { Button } from "../ui/button";
import { gameShortcutBlocked, HowToPlay, RulesButton } from "../ui/game-rules";
import { duelRules } from "../../core/game-rules";
import { cn } from "@/lib/utils";
import { KindChip, ModelText, PlayerMark, RecordedTag, SourceLink } from "./parts";

type Mode = "duo" | "solo";
type Phase = "setup" | "turn" | "pass" | "reveal" | "end";
type Who = 0 | 1;
type Picks = [number | null, number | null];

const KIND_ICON: Record<DuelKind, ReactNode> = {
  "next-token": <Type aria-hidden="true" />,
  "how-sure": <Gauge aria-hidden="true" />,
  "which-prompt": <MessageSquareQuote aria-hidden="true" />,
  "spot-mistake": <SearchCheck aria-hidden="true" />,
  "human-or-ai": <Users aria-hidden="true" />,
};

const KIND_SECTION: Record<DuelKind, Section> = {
  "next-token": "fundamentals",
  "how-sure": "fundamentals",
  "which-prompt": "tools",
  "spot-mistake": "tools",
  "human-or-ai": "ethics",
};

const DEFAULT_NAMES = ["Judge A", "Judge B"] as const;
const noSubscribe = () => () => {};
const isBest = (v: unknown): v is { best: number; of: number } => typeof (v as { best?: unknown })?.best === "number";

/** Who answers first this round: the judges take turns going first. */
const firstOf = (round: number): Who => (round % 2 === 0 ? 0 : 1);

function Scoreboard({ names, scores, active, mode, bump }: { names: string[]; scores: number[]; active: Who | null; mode: Mode; bump: number[] }) {
  const players: Who[] = mode === "duo" ? [0, 1] : [0];
  return (
    <div className={cn("grid items-center gap-2", mode === "duo" ? "grid-cols-2" : "grid-cols-1")} aria-label="Score">
      {players.map((who) => (
        <div key={who} className={cn(
          "relative flex min-w-0 items-center gap-2.5 rounded-xl bg-card px-3 py-2.5 shadow-card transition-[box-shadow,opacity] duration-200",
          who === 1 && "flex-row-reverse text-right",
          active !== null && active !== who && "bg-muted shadow-none",
          active === who && "shadow-[0_0_0_2px_var(--primary)]",
        )}>
          <PlayerMark who={who} />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{names[who]}</span>
          <span className="relative">
            <span key={bump[who]} className={cn("inline-block font-display text-2xl font-bold tabular-nums text-foreground", bump[who]! > 0 && "arena-bump")}>{scores[who]}</span>
            {bump[who]! > 0 && <span key={`p${bump[who]}`} aria-hidden="true" className="arena-plus absolute -top-3 left-1/2 -translate-x-1/2 text-sm font-bold text-reward-ink">+1</span>}
          </span>
          <span className="sr-only">{scores[who]} {scores[who] === 1 ? "point" : "points"}</span>
        </div>
      ))}
    </div>
  );
}

function Subject({ round, revealed }: { round: ChoiceRound; revealed: boolean }) {
  const subject = round.subject;
  if (!subject) return null;
  if (round.kind === "next-token") {
    const stem = subject.text.replace(/\s*___$/, "");
    return (
      <div className="rounded-2xl bg-muted px-5 py-6 sm:px-6">
        <p className="text-sm text-muted-foreground">{subject.label}</p>
        <p className="mt-2 text-2xl font-semibold leading-snug tracking-[-0.015em] text-foreground text-balance sm:text-3xl">
          {stem}<span className="arena-blank" aria-hidden="true">&nbsp;</span><span className="sr-only"> blank</span>
        </p>
      </div>
    );
  }
  if (round.kind === "human-or-ai") {
    return (
      <blockquote className={cn("rounded-2xl bg-muted px-5 py-5 text-[1.0625rem] leading-relaxed text-foreground sm:px-6", revealed && subject.ai && "in-data-highlight-ai:outline-2 in-data-highlight-ai:outline-dashed in-data-highlight-ai:outline-primary")}>
        &quot;{subject.text}&quot;
      </blockquote>
    );
  }
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-muted px-5 py-5 sm:px-6">
      <p className="text-sm text-muted-foreground">{subject.label}</p>
      {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- Keyboard users need to scroll long replies. */}
      <div tabIndex={0} role="region" aria-label="Reply text" className="max-h-64 overflow-y-auto rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"><ModelText>{subject.text}</ModelText></div>
      {round.rec && <RecordedTag rec={round.rec} />}
    </div>
  );
}

function Pickers({ picks, index, mode }: { picks: Picks; index: number; mode: Mode }) {
  const who = ([0, 1] as const).filter((w) => picks[w] === index && (mode === "duo" || w === 0));
  if (!who.length) return null;
  return (
    <span role="img" className="flex shrink-0 items-center gap-1" aria-label={`Picked by ${who.map((w) => (w === 0 ? "A" : "B")).join(" and ")}`}>
      {who.map((w) => <PlayerMark key={w} who={w} size="sm" />)}
    </span>
  );
}

function ChoiceOptions({ round, revealed, picks, mode, onPick }: { round: ChoiceRound; revealed: boolean; picks: Picks; mode: Mode; onPick: (i: number) => void }) {
  const wide = round.kind === "spot-mistake" || round.kind === "which-prompt";
  const grid = round.kind === "human-or-ai" ? "grid grid-cols-2 gap-3" : round.kind === "next-token" ? "grid grid-cols-2 gap-3" : "flex flex-col gap-3";
  return (
    <div className={cn(grid, "arena-stagger")} role="group" aria-label="Answers">
      {round.options.map((option, i) => {
        const correct = i === round.answer;
        const picked = picks[0] === i || picks[1] === i;
        // Once revealed, an option becomes plain content (it may hold a link).
        const Tag = revealed ? "div" : "button";
        return (
          <Tag
            key={i}
            {...(revealed ? {} : { type: "button" as const, "aria-keyshortcuts": String(i + 1), onClick: () => onPick(i) })}
            style={{ ["--i" as string]: i }}
            className={cn(
              "group relative flex min-h-16 w-full min-w-0 flex-col gap-2 overflow-hidden rounded-xl border bg-card p-4 text-left shadow-card transition-[border-color,background-color,scale] duration-[120ms] ease-out",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              !revealed && "border-transparent hover:border-border-strong active:scale-[0.98]",
              revealed && correct && "border-ok bg-ok-wash",
              revealed && !correct && (picked ? "border-border-strong" : "border-transparent bg-muted shadow-none"),
              round.kind === "human-or-ai" && "min-h-20 items-center justify-center text-center",
            )}
          >
            {revealed && option.p !== undefined && (
              <span aria-hidden="true" className="arena-grow absolute inset-y-0 left-0 bg-primary-wash" style={{ width: `${Math.max(option.p * 100, 0.6)}%` }} />
            )}
            <span className={cn("relative flex w-full items-start gap-3", round.kind === "human-or-ai" && "justify-center")}>
              {!revealed && round.kind !== "human-or-ai" && (
                <kbd aria-hidden="true" className="hidden shrink-0 pointer-fine:inline-grid">{i + 1}</kbd>
              )}
              {round.kind === "human-or-ai" && (i === 0 ? <User className="size-5 text-muted-foreground" aria-hidden="true" /> : <Bot className="size-5 text-muted-foreground" aria-hidden="true" />)}
              <span className={cn(
                "min-w-0 flex-1",
                round.kind === "next-token" && "font-mono text-xl font-semibold text-foreground",
                round.kind === "human-or-ai" && "flex-none text-lg font-semibold text-foreground",
                wide && "text-[0.9375rem] text-foreground",
                round.kind === "spot-mistake" && "font-mono whitespace-pre-wrap",
              )}>
                {round.kind === "spot-mistake" && option.detail && <span className="mb-1.5 block font-sans text-xs text-muted-foreground">Prompt: {option.detail}</span>}
                {option.label}
                {option.detail && round.kind === "next-token" && <span className="mt-0.5 block font-sans text-xs font-normal text-muted-foreground">{option.detail}</span>}
              </span>
              {revealed && <Pickers picks={picks} index={i} mode={mode} />}
              {revealed && correct && <Check className="size-5 shrink-0 text-ok" aria-label="Right answer" />}
            </span>
            {revealed && option.p !== undefined && (
              <span className="relative text-sm font-semibold tabular-nums text-muted-foreground">{pct(option.p)}</span>
            )}
            {revealed && option.rec && <RecordedTag rec={option.rec} className="relative" />}
          </Tag>
        );
      })}
    </div>
  );
}

function SureInput({ round, onLock, who, names }: { round: SureRound; onLock: (v: number) => void; who: Who; names: string[] }) {
  const [value, setValue] = useState(50);
  const set = (v: number) => setValue(Math.max(0, Math.min(100, Math.round(v))));
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl bg-muted px-5 py-6 sm:px-6">
        <p className="text-sm text-muted-foreground">The sentence so far</p>
        <p className="mt-2 text-2xl font-semibold leading-snug tracking-[-0.015em] text-foreground text-balance sm:text-3xl">
          {round.stem.replace(/\s*___$/, "")} <span className="font-mono text-primary">{round.token}</span>
        </p>
      </div>
      <div className="flex flex-col gap-3 rounded-2xl bg-card p-5 shadow-card">
        <label htmlFor="duel-sure" className="flex items-end justify-between gap-3">
          <span className="text-sm font-semibold text-foreground">Your guess</span>
          <output htmlFor="duel-sure" className="font-display text-5xl font-bold tracking-[-0.03em] tabular-nums text-foreground">{value}<span className="text-2xl text-muted-foreground">%</span></output>
        </label>
        <input id="duel-sure" type="range" min={0} max={100} step={1} value={value}
          onChange={(e) => set(Number(e.target.value))}
          className="arena-range" style={{ ["--fill" as string]: `${value}%` }}
          aria-valuetext={`${value} percent`} />
        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" size="icon" aria-label="Lower by 5" onClick={() => set(value - 5)}><Minus aria-hidden="true" /></Button>
          <span className="text-sm text-muted-foreground">Within {SURE_TOLERANCE} points scores</span>
          <Button variant="outline" size="icon" aria-label="Raise by 5" onClick={() => set(value + 5)}><Plus aria-hidden="true" /></Button>
        </div>
      </div>
      <Button size="lg" className="w-full" onClick={() => onLock(value)}>Lock in {value}% <span className="sr-only">for {names[who]}</span></Button>
    </div>
  );
}

function SureReveal({ round, picks, mode, names }: { round: SureRound; picks: Picks; mode: Mode; names: string[] }) {
  const truth = round.p * 100;
  const lo = Math.max(0, truth - SURE_TOLERANCE);
  const hi = Math.min(100, truth + SURE_TOLERANCE);
  const players = ([0, 1] as const).filter((w) => (mode === "duo" || w === 0) && picks[w] !== null);
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-card p-5 shadow-card">
      <p className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold text-foreground">The model gave &quot;{round.token}&quot;</span>
        <span className="arena-enter font-display text-4xl font-bold tracking-[-0.03em] tabular-nums text-foreground">{pct(round.p)}</span>
      </p>
      <div className="relative mx-3 h-16" aria-hidden="true">
        <span className="absolute inset-x-0 top-7 h-2 rounded-full bg-muted" />
        <span className="arena-grow absolute top-6 h-4 rounded-full bg-ok-wash shadow-[0_0_0_1px_var(--ok)]" style={{ left: `${lo}%`, width: `${hi - lo}%` }} />
        <span className="absolute top-4 h-8 w-0.5 -translate-x-1/2 bg-ok" style={{ left: `${truth}%` }} />
        {players.map((w) => (
          <span key={w} className="arena-enter absolute -translate-x-1/2" style={{ left: `${picks[w]}%`, top: w === 0 ? "-0.5rem" : "2.75rem" }}>
            <PlayerMark who={w} size="sm" />
          </span>
        ))}
        <span className="absolute -bottom-4 left-0 text-xs text-muted-foreground">0%</span>
        <span className="absolute -bottom-4 right-0 text-xs text-muted-foreground">100%</span>
      </div>
      <ul className="mt-2 flex flex-col gap-1 text-sm">
        {players.map((w) => {
          const ok = isRight(round, picks[w]!);
          return (
            <li key={w} className="flex items-center gap-2">
              <PlayerMark who={w} size="sm" />
              <span className="text-foreground">{names[w]} guessed {picks[w]}%</span>
              <span className={cn("ml-auto font-semibold", ok ? "text-ok" : "text-muted-foreground")}>{ok ? "Within 10 points" : `${Math.round(Math.abs(picks[w]! - truth))} points off`}</span>
            </li>
          );
        })}
      </ul>
      {round.rec && <RecordedTag rec={round.rec} />}
    </div>
  );
}

export function ArenaDuel({ pool }: { pool: DuelPool }) {
  const [mode, setMode] = useState<Mode>("duo");
  const [names, setNames] = useState<string[]>(["", ""]);
  const [phase, setPhase] = useState<Phase>("setup");
  const [game, setGame] = useState<DuelRound[]>([]);
  const [index, setIndex] = useState(0);
  const [current, setCurrent] = useState<Who>(0);
  const [picks, setPicks] = useState<Picks[]>([]);
  const [bump, setBump] = useState([0, 0]);
  const [announce, setAnnounce] = useState("");
  const [savedBest, setSavedBest] = useState<number | null>(null);
  const storedBest = useSyncExternalStore(noSubscribe, () => readJson(ARENA_KEYS.duelSoloBest, isBest)?.best ?? null, () => null);
  const best = savedBest ?? storedBest;
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const rules = duelRules(mode, { rounds: GAME_SHAPE.length, tolerance: SURE_TOLERANCE });
  const shown = names.map((n, i) => n.trim() || DEFAULT_NAMES[i]!);
  const round = game[index];
  const roundPicks = picks[index] ?? [null, null];
  // Both judges must lock in before the scoreboard can reveal this round.
  const revealedCount = index + (phase === "reveal" || phase === "end" ? 1 : 0);
  const scores = ([0, 1] as const).map((w) => game.slice(0, revealedCount).reduce((sum, r, i) => {
    const pick = picks[i]?.[w];
    return sum + Number(pick != null && isRight(r, pick));
  }, 0));

  // Each new screen moves focus to its heading and scrolls the game into view.
  useEffect(() => {
    if (phase === "setup") return;
    heading.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior });
  }, [phase, index, current]);

  const start = useCallback(() => {
    const next = buildGame(pool, Math.random);
    setGame(next);
    setPicks(next.map(() => [null, null]));
    setIndex(0);
    setCurrent(firstOf(0));
    setBump([0, 0]);
    setPhase("turn");
    setAnnounce("");
  }, [pool]);

  const answer = useCallback((value: number) => {
    if (!round) return;
    const updated = picks.map((p, i) => (i === index ? ([...p] as Picks) : p));
    updated[index]![current] = value;
    setPicks(updated);
    const other: Who = current === 0 ? 1 : 0;
    if (mode === "duo" && updated[index]![other] === null) {
      setPhase("pass");
      return;
    }
    const gained = ([0, 1] as const).map((w) => (updated[index]![w] !== null && isRight(round, updated[index]![w]!) ? 1 : 0));
    setBump((b) => b.map((n, w) => (gained[w] ? n + 1 : n)));
    setAnnounce(mode === "duo"
      ? `${shown[0]} ${gained[0] ? "scores" : "misses"}. ${shown[1]} ${gained[1] ? "scores" : "misses"}.`
      : gained[0] ? "Right." : "Not this time.");
    setPhase("reveal");
  }, [round, picks, index, current, mode, shown]);

  const next = useCallback(() => {
    if (index + 1 < game.length) {
      setIndex(index + 1);
      setCurrent(mode === "duo" ? firstOf(index + 1) : 0);
      setPhase("turn");
      return;
    }
    if (mode === "solo") {
      const score = scores[0]!;
      if (best === null || score > best) {
        writeJson(ARENA_KEYS.duelSoloBest, { best: score, of: game.length });
        setSavedBest(score);
      }
    }
    setPhase("end");
  }, [index, game.length, mode, scores, best]);

  // Number keys answer choice rounds.
  useEffect(() => {
    if (phase !== "turn" || !round || round.kind === "how-sure") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || gameShortcutBlocked()) return;
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (target?.closest("[role='dialog']")) return;
      const n = Number(event.key);
      if (Number.isInteger(n) && n >= 1 && n <= round.options.length) {
        event.preventDefault();
        answer(n - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, round, answer]);

  if (phase === "setup") {
    return (
      <div data-ui className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1" role="radiogroup" aria-label="Mode">
          {(["duo", "solo"] as const).map((m) => (
            <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)}
              className={cn(
                "flex min-h-12 items-center justify-center gap-2 rounded-lg px-3 text-[0.9375rem] font-semibold transition-[background-color,color,box-shadow] duration-[120ms]",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                mode === m ? "bg-card text-foreground shadow-card" : "text-muted-foreground hover:text-foreground",
              )}>
              {m === "duo" ? <Swords className="size-4" aria-hidden="true" /> : <Dice5 className="size-4" aria-hidden="true" />}
              {m === "duo" ? "Two judges" : "Solo"}
            </button>
          ))}
        </div>

        {mode === "duo" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {([0, 1] as const).map((w) => (
              <label key={w} className="flex items-center gap-3 rounded-xl bg-card p-3 shadow-card">
                <PlayerMark who={w} size="lg" />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-sm font-semibold text-foreground">Player {w + 1} name</span>
                  <input type="text" maxLength={14} autoComplete="off" value={names[w]} placeholder={DEFAULT_NAMES[w]}
                    onChange={(e) => setNames((n) => n.map((v, i) => (i === w ? e.target.value : v)))}
                    className="h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base text-foreground pointer-fine:h-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" />
                </span>
              </label>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-card">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted"><Dice5 className="size-6 text-foreground" aria-hidden="true" /></span>
            <p className="text-[0.9375rem] text-foreground">Play six rounds and see how often random guesses would tie or beat your score.
              {best !== null && <span className="mt-1 block text-sm text-muted-foreground">Your best on this device: {best} of 6.</span>}
            </p>
          </div>
        )}

        <HowToPlay rules={rules} />

        <Button size="lg" className="w-full sm:w-fit" onClick={start}>
          {mode === "duo" ? "Start the duel" : "Start solo"} <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    );
  }

  if (phase === "end") {
    const [a, b] = scores as [number, number];
    const winner: Who | null = mode === "solo" ? null : a === b ? null : a > b ? 0 : 1;
    const chances = game.map(guessChance);
    const luck = chanceAtLeast(chances, a);
    return (
      <div data-ui ref={top} className="flex flex-col gap-6">
        <section className="arena-enter flex flex-col items-start gap-4 rounded-2xl bg-card px-5 py-7 shadow-card sm:p-8" aria-labelledby="duel-end">
          <span className={cn("arena-bump inline-flex size-14 items-center justify-center rounded-xl", winner === null ? "bg-muted text-foreground" : "bg-reward-wash text-reward-ink")}>
            {mode === "solo" ? <Dice5 className="size-7" aria-hidden="true" /> : <Trophy className="size-7" aria-hidden="true" />}
          </span>
          <h2 id="duel-end" ref={heading} tabIndex={-1} className="relative text-3xl font-bold tracking-[-0.025em] text-balance text-foreground outline-none sm:text-4xl">
            {mode === "solo" ? `${a} of ${game.length}` : winner === null ? "It's a draw" : `${shown[winner]} wins`}
          </h2>
          {mode === "duo" ? (
            <p className="flex items-center gap-4 font-display text-4xl font-bold tabular-nums text-foreground">
              <span className="flex items-center gap-2"><PlayerMark who={0} />{a}</span>
              <span className="text-xl text-muted-foreground" aria-hidden="true">to</span>
              <span className="flex items-center gap-2">{b}<PlayerMark who={1} /></span>
              <span className="sr-only">{shown[0]} {a}, {shown[1]} {b}</span>
            </p>
          ) : (
            <div className="relative grid w-full max-w-md grid-cols-2 gap-3 text-left">
              <div className="rounded-xl bg-muted p-4">
                <p className="font-display text-3xl font-bold tabular-nums text-foreground">{expectedScore(chances).toFixed(1)}</p>
                <p className="text-sm text-muted-foreground">what random guessing averages</p>
              </div>
              <div className="rounded-xl bg-muted p-4">
                <p className="font-display text-3xl font-bold tabular-nums text-foreground">{luck < 0.001 ? "<0.1" : (luck * 100).toFixed(luck < 0.1 ? 1 : 0)}%</p>
                <p className="text-sm text-muted-foreground">chance a guesser scores {a} or more</p>
              </div>
            </div>
          )}
          {mode === "solo" && best !== null && <p className="relative text-sm text-muted-foreground">Best on this device: {best} of {game.length}</p>}
        </section>

        <section className="flex flex-col gap-2" aria-labelledby="duel-rounds">
          <h3 id="duel-rounds" className="text-lg font-semibold text-foreground">Round by round</h3>
          <ol className="flex flex-col rounded-xl bg-card shadow-card">
            {game.map((r, i) => (
              <li key={r.id} className="flex min-h-12 items-center gap-3 border-b border-border px-4 py-2 last:border-b-0">
                <span className="w-5 text-sm tabular-nums text-muted-foreground">{i + 1}</span>
                <span className="flex min-w-0 flex-1 items-center gap-2 text-[0.9375rem] text-foreground [&_svg]:size-4 [&_svg]:text-muted-foreground">{KIND_ICON[r.kind]}{KIND_NAME[r.kind]}</span>
                {([0, 1] as const).filter((w) => mode === "duo" || w === 0).map((w) => {
                  const ok = picks[i]?.[w] != null && isRight(r, picks[i]![w]!);
                  return (
                    <span key={w} className="flex items-center gap-1">
                      {mode === "duo" && <PlayerMark who={w} size="sm" />}
                      <span className={cn("inline-flex size-6 items-center justify-center rounded-full text-sm font-bold", ok ? "bg-ok-wash text-ok" : "bg-muted text-muted-foreground")}>
                        <span aria-hidden="true">{ok ? "✓" : "✗"}</span><span className="sr-only">{ok ? "right" : "wrong"}</span>
                      </span>
                    </span>
                  );
                })}
              </li>
            ))}
          </ol>
        </section>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button size="lg" onClick={start}><RotateCcw aria-hidden="true" />{mode === "duo" ? "Rematch" : "Play again"}</Button>
          <Button size="lg" variant="outline" onClick={() => setPhase("setup")}>{mode === "duo" ? "Change players" : "Back to setup"}</Button>
        </div>
        <p className="sr-only" aria-live="polite">{announce}</p>
      </div>
    );
  }

  if (!round) return null;
  const revealed = phase === "reveal";
  const other: Who = current === 0 ? 1 : 0;

  return (
    <div data-ui ref={top} className="flex flex-col gap-5">
      <div className="-mb-2 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{mode === "duo" ? "Pass the phone after the first answer each round." : "Solo: you against the odds."}</p>
        <RulesButton rules={rules} />
      </div>
      <Scoreboard names={shown} scores={scores} active={phase === "turn" || phase === "pass" ? (phase === "pass" ? other : current) : null} mode={mode} bump={bump} />

      <div className="flex items-center gap-2" aria-hidden="true">
        {game.map((r, i) => (
          <span key={r.id} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-200", i < index || (i === index && revealed) ? "bg-foreground" : i === index ? "bg-primary" : "bg-muted")} />
        ))}
      </div>

      {phase === "pass" ? (
        <section key={`pass-${index}`} className="arena-cover flex min-h-[22rem] flex-col items-center justify-center gap-5 rounded-2xl bg-foreground px-6 py-10 text-center text-background" aria-labelledby="duel-pass">
          <span className="inline-flex items-center gap-3">
            <PlayerMark who={current} size="lg" className={current === 1 ? "border-background bg-foreground text-background" : ""} />
            <Smartphone className="size-7 opacity-70" aria-hidden="true" />
            <PlayerMark who={other} size="lg" className={other === 1 ? "border-background bg-foreground text-background" : ""} />
          </span>
          <h2 id="duel-pass" ref={heading} tabIndex={-1} className="text-3xl font-bold tracking-[-0.025em] text-balance outline-none">Pass the phone to {shown[other]}</h2>
          <p className="max-w-xs text-[0.9375rem]">{shown[current]} has answered. Hand over the phone, then {shown[other]} taps the button. No peeking.</p>
          <Button size="lg" variant="outline" className="border-background bg-background text-foreground hover:bg-background/90" onClick={() => { setCurrent(other); setPhase("turn"); }}>
            I'm {shown[other]}. Show me
          </Button>
        </section>
      ) : (
        <section key={`${index}-${current}-${phase}`} className="arena-enter flex flex-col gap-5" aria-labelledby="duel-q">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <KindChip icon={KIND_ICON[round.kind]} section={KIND_SECTION[round.kind]}>Round {index + 1} of {game.length} · {KIND_NAME[round.kind]}</KindChip>
            {mode === "duo" && !revealed && (
              <span className="flex items-center gap-2 text-sm font-semibold text-foreground"><PlayerMark who={current} size="sm" />{shown[current]}'s turn</span>
            )}
          </div>
          <h2 id="duel-q" ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-[-0.02em] text-balance text-foreground outline-none">
            {revealed ? (mode === "solo" ? (isRight(round, roundPicks[0]!) ? "Right" : "Not this time") : "The reveal") : round.question}
          </h2>
          {revealed && <p className="-mt-3 text-[0.9375rem] text-muted-foreground">{round.question}</p>}
          {mode === "duo" && !revealed && (
            <p className="-mt-3 text-sm text-muted-foreground">
              {current === firstOf(index)
                ? `${shown[current]}: answer in secret, then pass the phone to ${shown[other]}.`
                : `${shown[current]}: this is the last answer. Both picks are revealed next.`}
            </p>
          )}

          {round.kind === "how-sure" ? (
            revealed ? <SureReveal round={round} picks={roundPicks} mode={mode} names={shown} /> : <SureInput key={`${index}-${current}`} round={round} who={current} names={shown} onLock={answer} />
          ) : (
            <>
              <Subject round={round} revealed={revealed} />
              <ChoiceOptions round={round} revealed={revealed} picks={roundPicks} mode={mode} onPick={answer} />
            </>
          )}

          {revealed && (
            <div className="arena-enter flex flex-col gap-4">
              <div className="flex flex-col gap-1.5 rounded-xl bg-muted p-4">
                <p className="text-[0.9375rem] leading-relaxed text-foreground">{round.why}</p>
                {(round.kind === "next-token" || round.kind === "human-or-ai") && round.rec && <RecordedTag rec={round.rec} />}
                {round.sourceId && <p className="text-sm"><SourceLink id={round.sourceId} /></p>}
              </div>
              <Button size="lg" className="w-full sm:w-fit" onClick={next}>
                {index + 1 < game.length ? "Next round" : mode === "solo" ? "See your odds" : "See the winner"} <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          )}
        </section>
      )}
      <p className="sr-only" aria-live="polite">{announce}</p>
    </div>
  );
}
