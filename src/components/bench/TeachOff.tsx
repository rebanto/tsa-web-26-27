/**
 * Teach-off (/bench/teach-off/): two players, one device. Each picks four
 * labeled reviews to teach their own model; both models take the same hidden
 * test; the higher score wins. Solo mode plays one pick, for comparing across
 * two devices.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Trophy, Users } from "lucide-react";
import { correctCount, quiz, train, type Example, type QuizResult } from "../../core/bench/teach";
import { DUEL_PICKS, DUEL_POOL, DUEL_QUIZ } from "../../core/bench/teach-decks";
import { BENCH_KEYS, ClueChart, LabelTag, ResultMark, saveScore } from "./parts";
import { Button } from "../ui/button";
import { Badge, badgeVariants } from "../ui/badge";
import { cardClass } from "../ui/card";
import { cn } from "@/lib/utils";

type Phase = "setup" | "pick" | "handoff" | "reveal";
type Mode = "duel" | "solo";

interface Run {
  picks: Example[];
  results: QuizResult[];
  score: number;
}

function runFor(ids: readonly string[]): Run {
  const picks = DUEL_POOL.filter((e) => ids.includes(e.id));
  const results = quiz(train(picks), DUEL_QUIZ);
  return { picks, results, score: correctCount(results) };
}

function Picker({ player, onDone }: { player: string; onDone: (ids: string[]) => void }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  const picks = DUEL_POOL.filter((e) => chosen.includes(e.id));
  const bothLabels = picks.some((e) => e.label === "pos") && picks.some((e) => e.label === "neg");
  const full = chosen.length === DUEL_PICKS;
  const toggle = (id: string) =>
    setChosen((list) => (list.includes(id) ? list.filter((x) => x !== id) : list.length < DUEL_PICKS ? [...list, id] : list));

  return (
    <section className="flex flex-col gap-4" aria-labelledby="bn-pick-title">
      <div className="flex flex-col gap-1">
        <h2 id="bn-pick-title" className="text-xl font-bold tracking-[-0.015em] text-foreground outline-none" tabIndex={-1} ref={headingRef}>{player}: pick {DUEL_PICKS} reviews</h2>
        <p className="text-muted-foreground">Mix praise and complaints about the same food. Then words like <span className="font-mono">fresh</span> and <span className="font-mono">soggy</span> carry the weight.</p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {DUEL_POOL.map((e) => {
          const on = chosen.includes(e.id);
          return (
            <li key={e.id}>
              <button type="button" aria-pressed={on} disabled={!on && full} onClick={() => toggle(e.id)}
                className={cn(
                  "flex h-full min-h-14 w-full items-start gap-3 rounded-lg border bg-card p-3 text-left transition-[background-color,border-color,scale] duration-[120ms] ease-out active:scale-[0.98]",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50",
                  on ? "border-primary bg-primary-wash" : "border-border hover:bg-accent",
                )}>
                <span aria-hidden="true" className={cn("mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded border text-xs font-bold", on ? "border-primary bg-primary text-primary-foreground" : "border-input")}>{on ? "✓" : ""}</span>
                <span className="min-w-0 flex-1 text-foreground">“{e.text}”</span>
                <LabelTag label={e.label} />
              </button>
            </li>
          );
        })}
      </ul>
      <div className="sticky bottom-[calc(var(--tab-bar-h,0px)+0.75rem)] z-10 flex items-center justify-between gap-3 rounded-xl bg-card p-3 pl-4 shadow-float">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <span className="font-semibold tabular-nums text-foreground">{chosen.length} of {DUEL_PICKS}</span> picked
          {full && !bothLabels && <span className="block text-foreground">Include one Positive and one Negative.</span>}
        </p>
        <Button disabled={!full || !bothLabels} onClick={() => onDone(chosen)}>Lock in</Button>
      </div>
      <p className="text-sm text-muted-foreground">All reviews are made up.</p>
    </section>
  );
}

export function TeachOff() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [mode, setMode] = useState<Mode>("duel");
  const [ids, setIds] = useState<string[][]>([]);
  const revealRef = useRef<HTMLHeadingElement>(null);
  const handoffRef = useRef<HTMLHeadingElement>(null);

  const players = mode === "duel" ? ["Player 1", "Player 2"] : ["You"];
  const runs = useMemo(() => ids.map(runFor), [ids]);

  useEffect(() => {
    if (phase === "reveal") revealRef.current?.focus();
    if (phase === "handoff") handoffRef.current?.focus();
  }, [phase]);

  const start = (m: Mode) => {
    setMode(m);
    setIds([]);
    setPhase("pick");
  };

  const lockIn = (chosen: string[]) => {
    const next = [...ids, chosen];
    setIds(next);
    if (next.length < players.length) {
      setPhase("handoff");
      return;
    }
    const best = Math.max(...next.map((set) => runFor(set).score));
    saveScore(BENCH_KEYS.teachOff, best, DUEL_QUIZ.length);
    setPhase("reveal");
  };

  if (phase === "setup") {
    return (
      <section data-ui className={cn(cardClass.root, "max-w-[42rem]")} aria-labelledby="bn-setup-title">
        <h2 id="bn-setup-title" className={cardClass.title}>How a round works</h2>
        <ol className="flex flex-col gap-3">
          {[
            ["Pick", `Each player picks ${DUEL_PICKS} of ${DUEL_POOL.length} labeled reviews.`],
            ["Test", `Both models take the same ${DUEL_QUIZ.length}-review test.`],
            ["Reveal", "Higher score wins. See what each model learned."],
          ].map(([name, line], i) => (
            <li key={name} className="flex items-start gap-3">
              <span aria-hidden="true" className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold tabular-nums text-foreground">{i + 1}</span>
              <span className="text-foreground"><strong className="font-semibold">{name}.</strong> <span className="text-muted-foreground">{line}</span></span>
            </li>
          ))}
        </ol>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button onClick={() => start("duel")}><Users aria-hidden="true" />Two players, one device</Button>
          <Button variant="outline" onClick={() => start("solo")}>Play solo</Button>
        </div>
        <p className="text-sm text-muted-foreground">On two devices, each player plays solo. The test is the same everywhere.</p>
      </section>
    );
  }

  if (phase === "pick") {
    const player = players[ids.length]!;
    return <div data-ui><Picker key={ids.length} player={player} onDone={lockIn} /></div>;
  }

  if (phase === "handoff") {
    return (
      <section data-ui className={cn(cardClass.root, "max-w-[42rem] items-start")} aria-labelledby="bn-handoff-title">
        <h2 id="bn-handoff-title" className="text-xl font-bold text-foreground outline-none" tabIndex={-1} ref={handoffRef}>Pass the device to {players[ids.length]}</h2>
        <p className="text-muted-foreground">{players[0]}'s picks are locked in and hidden.</p>
        <Button onClick={() => setPhase("pick")}>Show the reviews</Button>
      </section>
    );
  }

  // Reveal
  const [a, b] = runs;
  const winner = !b || a!.score === b.score ? null : a!.score > b.score ? 0 : 1;
  const verdict = !b ? null : winner === null ? "Draw" : `${players[winner]} wins`;
  return (
    <section data-ui className="flex flex-col gap-6" aria-labelledby="bn-reveal-title">
      <div className={cn(cardClass.root, "items-center text-center")}>
        <h2 id="bn-reveal-title" className="flex flex-col items-center gap-2 outline-none" tabIndex={-1} ref={revealRef}>
          {b ? (
            <>
              <span className="flex items-baseline gap-4 sm:gap-6">
                <span className="flex flex-col items-center"><span className="text-sm font-semibold text-muted-foreground">{players[0]}</span><span className={cn("animate-pop text-5xl font-bold tabular-nums", winner === 0 ? "text-reward-ink" : "text-foreground")}>{a!.score}</span></span>
                <span aria-hidden="true" className="text-3xl text-muted-foreground">–</span>
                <span className="sr-only">, </span>
                <span className="flex flex-col items-center"><span className="text-sm font-semibold text-muted-foreground">{players[1]}</span><span className={cn("animate-pop text-5xl font-bold tabular-nums", winner === 1 ? "text-reward-ink" : "text-foreground")}>{b.score}</span></span>
              </span>
              <span className="sr-only">. </span>
              <span className={badgeVariants({ variant: winner === null ? "secondary" : "reward" })}>{winner !== null && <Trophy aria-hidden="true" />}{verdict}</span>
            </>
          ) : (
            <>
              <span className="text-sm font-semibold text-muted-foreground">Your model's score</span>
              <span className="flex items-baseline gap-2"><span className="animate-pop text-5xl font-bold tabular-nums text-foreground">{a!.score}</span><span className="text-lg font-semibold text-muted-foreground">of {DUEL_QUIZ.length}</span></span>
            </>
          )}
        </h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button onClick={() => start(mode)}>{mode === "duel" ? "Rematch" : "Try other picks"}</Button>
          <Button variant="outline" onClick={() => setPhase("setup")}>Change mode</Button>
        </div>
      </div>

      <div className={cardClass.root}>
        <div className="flex items-center justify-between gap-2">
          <h3 className={cardClass.title}>The test</h3>
          <Badge variant="outline">Made up</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border-strong text-left text-muted-foreground">
                <th scope="col" className="py-2 pr-3 font-semibold">Review</th>
                {players.map((p) => <th key={p} scope="col" className="w-16 py-2 text-center font-semibold">{p}</th>)}
              </tr>
            </thead>
            <tbody>
              {DUEL_QUIZ.map((q, i) => (
                <tr key={q.id} className="border-b border-border last:border-b-0">
                  <td className="py-3 pr-3 align-top text-foreground">
                    <span className="flex flex-wrap items-center gap-2">“{q.text}” <LabelTag label={q.label} /></span>
                  </td>
                  {runs.map((run, p) => <td key={p} className="py-3 text-center align-top"><ResultMark ok={run.results[i]!.correct} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={cn("grid gap-4", runs.length > 1 && "md:grid-cols-2")}>
        {runs.map((run, p) => (
          <div key={p} className={cardClass.root}>
            <h3 className={cardClass.title}>{players[p]}: {run.score} of {DUEL_QUIZ.length}</h3>
            <ul className="flex flex-col gap-2 text-sm">
              {run.picks.map((e) => <li key={e.id} className="flex items-start gap-2"><LabelTag label={e.label} /> <span className="text-foreground">{e.text}</span></li>)}
            </ul>
            <div className="border-t border-border pt-4">
              <ClueChart model={train(run.picks)} limit={4} caption="Strongest clues it learned" />
            </div>
          </div>
        ))}
      </div>

      <p className="max-w-[42rem] text-muted-foreground">Did the model lean on food words or taste words? Compare its clues with the picks.</p>
    </section>
  );
}
