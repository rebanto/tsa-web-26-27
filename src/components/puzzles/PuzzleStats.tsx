import type { PuzzleSummary } from "../../core/puzzles/schema";
import type { PuzzleStatistics } from "../../core/puzzles/stats";
import { formatTime, PUZZLE_LABELS } from "../../core/puzzles/labels";

export function PuzzleStats({ stats, showRating = false }: { stats: PuzzleStatistics; showRating?: boolean }) {
  const metrics: [string, number | string][] = [
    ["Solved", stats.solved],
    ["Accuracy", stats.accuracy === null ? "No data" : Math.round(stats.accuracy * 100) + "%"],
    ["Average time", stats.averageMs === null ? "No data" : formatTime(stats.averageMs)],
    ["Current streak", stats.streak],
    ["Best streak", stats.bestStreak],
  ];
  if (showRating) metrics.unshift(["Puzzle rating", stats.rating.toLocaleString("en-US")]);

  return <dl className="pz-stat-strip">
    {metrics.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
  </dl>;
}

export function SkillBreakdown({ stats, catalog }: { stats: PuzzleStatistics; catalog?: readonly PuzzleSummary[] }) {
  const present = catalog ? new Set(catalog.map((p) => p.type)) : null;
  const rows = present ? stats.byType.filter(({ type, attempts }) => present.has(type) || attempts > 0) : stats.byType;
  return <section className="pz-skills">
    <h2>Skills breakdown</h2>
    <p className="pz-note">Correct answers out of attempts in each skill.</p>
    <ul>{rows.map(({ type, accuracy, correct, attempts }) => <li key={type}>
      <div><strong>{PUZZLE_LABELS[type].name}</strong>
        {stats.strongest.includes(type) && <small>Strongest so far</small>}
        {stats.practiceNext.includes(type) && <small>Worth practicing</small>}
      </div>
      <div className="pz-skill-track" aria-hidden="true"><i style={{ width: (accuracy ?? 0) * 100 + "%" }} /></div>
      <span>{attempts ? correct + " / " + attempts : "Untried"}</span>
    </li>)}</ul>
  </section>;
}
