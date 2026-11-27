import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { useProgressEvents } from "../../core/client-store";
import { puzzleAttempts } from "../../core/puzzles/rating";
import type { PuzzleSummary } from "../../core/puzzles/schema";
import { summarizePuzzles } from "../../core/puzzles/stats";
import { PuzzleStats, SkillBreakdown } from "./PuzzleStats";
import { RatingHistoryChart } from "./RatingHistoryChart";
import { MatchArchive } from "./MatchArchive";
import { buttonVariants } from "../ui/button";
import { cn } from "@/lib/utils";

export function PuzzleDashboard({ catalog }: { catalog: PuzzleSummary[] }) {
  const { events } = useProgressEvents();
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const stats = useMemo(() => summarizePuzzles(attempts), [attempts]);
  return <div data-ui className="flex flex-col gap-8">
    <PuzzleStats stats={stats} showRating />
    <div className="grid gap-4 lg:grid-cols-2"><RatingHistoryChart attempts={attempts} /><SkillBreakdown stats={stats} /></div>
    <MatchArchive attempts={attempts} catalog={catalog} />
    {!attempts.length && <a className={cn(buttonVariants(), "w-full sm:w-fit")} href="/puzzles/">Choose a puzzle <ArrowRight aria-hidden="true" /></a>}
  </div>;
}
