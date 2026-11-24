import { useMemo } from "react";
import { useProgressEvents } from "../../core/client-store";
import { puzzleAttempts } from "../../core/puzzles/rating";
import type { PuzzleSummary } from "../../core/puzzles/schema";
import { summarizePuzzles } from "../../core/puzzles/stats";
import { RatingChip } from "./RatingChip";
import { PuzzleStats, SkillBreakdown } from "./PuzzleStats";
import { RatingHistoryChart } from "./RatingHistoryChart";
import { MatchArchive } from "./MatchArchive";

export function PuzzleDashboard({ catalog }: { catalog: PuzzleSummary[] }) {
  const { events } = useProgressEvents();
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const stats = useMemo(() => summarizePuzzles(attempts), [attempts]);
  return <div className="pz-dashboard">
    <div className="pz-summary"><RatingChip rating={stats.rating} /><PuzzleStats stats={stats} /></div>
    <div className="pz-dashboard-grid"><RatingHistoryChart attempts={attempts} /><SkillBreakdown stats={stats} /></div>
    <MatchArchive attempts={attempts} catalog={catalog} />
    {!attempts.length && <a className="button button--primary" href="/puzzles/">Choose a puzzle →</a>}
  </div>;
}
