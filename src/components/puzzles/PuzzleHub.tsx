import { useMemo, useState } from "react";
import { useProgressEvents } from "../../core/client-store";
import { PUZZLE_TYPES, type PuzzleType } from "../../core/contracts/vocab";
import { difficulty, PUZZLE_LABELS, puzzleUrl } from "../../core/puzzles/labels";
import { puzzleAttempts } from "../../core/puzzles/rating";
import type { PuzzleSummary } from "../../core/puzzles/schema";
import { selectPuzzle } from "../../core/puzzles/selection";
import { summarizePuzzles } from "../../core/puzzles/stats";
import { PuzzleIcon } from "./PuzzleIcon";
import { RatingChip } from "./RatingChip";
import { ArrowRight, Check, Flame } from "lucide-react";
import { Button, buttonVariants } from "../ui/button";
import { Badge } from "../ui/badge";
import { cardClass } from "../ui/card";
import { HowToPlay } from "../ui/game-rules";
import { puzzleRules } from "../../core/game-rules";
import { fieldClass, textClass } from "./fields";
import { cn } from "@/lib/utils";

const RULES = puzzleRules();

export function PuzzleHub({ catalog, previews }: { catalog: PuzzleSummary[]; previews: Record<string, string> }) {
  const { events } = useProgressEvents();
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const stats = useMemo(() => summarizePuzzles(attempts), [attempts]);
  const next = selectPuzzle(catalog, attempts);
  const [skill, setSkill] = useState<PuzzleType | "all">("all");
  const [band, setBand] = useState("All levels");
  const [expanded, setExpanded] = useState(false);
  const listed = catalog.filter((p) => (skill === "all" || p.type === skill) && (band === "All levels" || band === difficulty(p.rating)))
    .sort((a, b) => a.rating - b.rating);
  const last = new Map(attempts.map((a) => [a.puzzleId, a]));
  if (!next) return <p data-ui className="text-muted-foreground">No puzzles on this build yet.</p>;
  const hasMore = listed.length > 5;
  const firstPuzzles = hasMore ? listed.filter((puzzle) => puzzle.id !== next.id).slice(0, 5) : listed;
  const collapsedIds = new Set(firstPuzzles.map((puzzle) => puzzle.id));

  function filterSkill(value: PuzzleType | "all") {
    setSkill(value);
    setExpanded(false);
  }

  return <div data-ui className="flex flex-col gap-12 sm:gap-16">
    <HowToPlay rules={RULES} className="max-w-[42rem]" />
    <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]" aria-label="Play a puzzle">
      <div className={cn(cardClass.root, "gap-5")}>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-muted-foreground">Up next for you</p>
          <h2 className="text-2xl font-bold tracking-[-0.02em] text-balance text-foreground sm:text-3xl">{next.title}</h2>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <PuzzleIcon type={next.type} className="size-4" />{PUZZLE_LABELS[next.type].name}
            <span aria-hidden="true">·</span>{difficulty(next.rating)} {next.rating}
          </p>
        </div>
        <p className="rounded-lg bg-muted p-4 text-lg text-foreground">{previews[next.id]}</p>
        <a className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-fit")} href={puzzleUrl(next.id)}>Start puzzle <ArrowRight aria-hidden="true" /></a>
      </div>
      <div className={cn(cardClass.root, "gap-4")}>
        <RatingChip rating={stats.rating} />
        <dl className="grid grid-cols-2 gap-2">
          <div className={textClass.tile}><dt className="text-xs text-muted-foreground">Solved</dt><dd className="text-xl font-bold tabular-nums text-foreground">{stats.solved}</dd></div>
          <div className={cn(textClass.tile, stats.streak > 0 && "bg-reward-wash")}>
            <dt className={cn("text-xs", stats.streak > 0 ? "text-reward-ink" : "text-muted-foreground")}>Streak</dt>
            <dd className={cn("flex items-center gap-1 text-xl font-bold tabular-nums", stats.streak > 0 ? "text-reward-ink" : "text-foreground")}>
              {stats.streak > 0 && <Flame className="size-4" aria-hidden="true" />}{stats.streak}
            </dd>
          </div>
        </dl>
        <div className="mt-auto flex flex-col gap-1 border-t border-border pt-3 text-sm">
          <a className={textClass.link} href="/puzzles/stats/">Stats &amp; archive</a>
          <a className={textClass.link} href="/puzzles/lesson-review/">Review lesson checks</a>
        </div>
      </div>
    </section>
    <section className="flex flex-col gap-4" aria-labelledby="pz-library-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="pz-library-heading" className={textClass.block}>All puzzles</h2>
        <div className="flex items-center gap-3">
          <span className="text-sm tabular-nums text-muted-foreground" role="status">{listed.length} {listed.length === 1 ? "puzzle" : "puzzles"}</span>
          <select className={fieldClass.select} aria-label="Difficulty" value={band} onChange={(event) => { setBand(event.target.value); setExpanded(false); }}>
            {["All levels", "Starter", "Intermediate", "Advanced"].map((level) => <option key={level}>{level}</option>)}
          </select>
        </div>
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden" role="group" aria-label="Filter by skill">
        <button type="button" className={textClass.chip} aria-pressed={skill === "all"} onClick={() => filterSkill("all")}>All skills</button>
        {PUZZLE_TYPES.map((type) => <button type="button" key={type} className={textClass.chip} aria-pressed={skill === type} onClick={() => filterSkill(type)}>{PUZZLE_LABELS[type].name}</button>)}
      </div>
      <ul className="flex flex-col border-t border-border" id="pz-library-list">
        {listed.filter((p) => expanded || collapsedIds.has(p.id)).map((p) => {
          const tried = last.get(p.id);
          return <li key={p.id}><a href={puzzleUrl(p.id)} className="group flex min-h-16 items-center gap-4 border-b border-border py-3 no-underline">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground"><PuzzleIcon type={p.type} /></span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="font-semibold text-foreground underline-offset-4 group-hover:underline">{p.title}</span>
              <span className="text-sm text-muted-foreground">{PUZZLE_LABELS[p.type].name} · {difficulty(p.rating)} <span className="tabular-nums">{p.rating}</span></span>
            </span>
            {tried && (tried.correct
              ? <Badge variant="reward"><Check aria-hidden="true" />Solved</Badge>
              : <Badge variant="secondary">Tried</Badge>)}
            <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-[120ms] group-hover:translate-x-0.5" aria-hidden="true" />
          </a></li>;
        })}
      </ul>
      {hasMore && <Button variant="outline" className="w-full sm:w-fit" aria-controls="pz-library-list" aria-expanded={expanded}
        onClick={() => setExpanded((open) => !open)}>{expanded ? "Show fewer" : `Show all ${listed.length}`}</Button>}
      {!listed.length && <p className="text-muted-foreground">No puzzles match those filters.</p>}
    </section>
  </div>;
}
