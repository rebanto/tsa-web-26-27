import type { PuzzleStatistics } from "../../core/puzzles/stats";
import { formatTime, PUZZLE_LABELS } from "../../core/puzzles/labels";
import { Badge } from "../ui/badge";
import { cardClass } from "../ui/card";

export function PuzzleStats({ stats, showRating = false }: { stats: PuzzleStatistics; showRating?: boolean }) {
  const metrics: [string, number | string][] = [
    ["Solved", stats.solved],
    ["Accuracy", stats.accuracy === null ? "No data" : Math.round(stats.accuracy * 100) + "%"],
    ["Average time", stats.averageMs === null ? "No data" : formatTime(stats.averageMs)],
    ["Current streak", stats.streak],
    ["Best streak", stats.bestStreak],
  ];
  if (showRating) metrics.unshift(["Puzzle rating", stats.rating.toLocaleString("en-US")]);

  return <dl data-ui className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
    {metrics.map(([name, value]) => <div key={name} className="flex flex-col gap-1 rounded-lg bg-muted p-4">
      <dt className="text-xs text-muted-foreground">{name}</dt>
      <dd className="text-2xl font-bold tracking-[-0.02em] tabular-nums text-foreground">{value}</dd>
    </div>)}
  </dl>;
}

export function SkillBreakdown({ stats }: { stats: PuzzleStatistics }) {
  return <section data-ui className={cardClass.root} aria-labelledby="pz-skills-title">
    <div className="flex flex-col gap-1">
      <h2 id="pz-skills-title" className={cardClass.title}>Skills</h2>
      <p className="text-sm text-muted-foreground">Right answers out of attempts.</p>
    </div>
    <ul className="flex flex-col gap-3">{stats.byType.map(({ type, accuracy, correct, attempts }) => <li key={type} className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="flex flex-wrap items-center gap-2 font-semibold text-foreground">{PUZZLE_LABELS[type].name}
          {stats.strongest.includes(type) && <Badge variant="reward">Strongest</Badge>}
          {stats.practiceNext.includes(type) && <Badge variant="outline">Practice next</Badge>}
        </span>
        <span className="tabular-nums text-muted-foreground">{attempts ? correct + " / " + attempts : "Untried"}</span>
      </div>
      <div className="relative h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <span className="block h-full rounded-full bg-reward transition-[width] duration-200 ease-out" style={{ width: (accuracy ?? 0) * 100 + "%" }} />
      </div>
    </li>)}</ul>
  </section>;
}
