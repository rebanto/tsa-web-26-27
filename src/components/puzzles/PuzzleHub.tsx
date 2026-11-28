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

export function PuzzleHub({ catalog, previews }: { catalog: PuzzleSummary[]; previews: Record<string, string> }) {
  const { events } = useProgressEvents();
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const stats = useMemo(() => summarizePuzzles(attempts), [attempts]);
  const next = selectPuzzle(catalog, attempts);
  const [skill, setSkill] = useState<PuzzleType | "all">("all");
  const [band, setBand] = useState("All levels");
  const [expanded, setExpanded] = useState(false);
  const availableTypes = useMemo(() => {
    const present = new Set(catalog.map((p) => p.type));
    return PUZZLE_TYPES.filter((type) => present.has(type));
  }, [catalog]);
  const listed = catalog.filter((p) => (skill === "all" || p.type === skill) && (band === "All levels" || band === difficulty(p.rating)))
    .sort((a, b) => a.rating - b.rating);
  const last = new Map(attempts.map((a) => [a.puzzleId, a]));
  if (!next) return <p>The puzzle library is empty on this build.</p>;
  const hasMore = listed.length > 5;
  const firstPuzzles = hasMore ? listed.filter((puzzle) => puzzle.id !== next.id).slice(0, 5) : listed;
  const collapsedIds = new Set(firstPuzzles.map((puzzle) => puzzle.id));

  function filterSkill(value: PuzzleType | "all") {
    setSkill(value);
    setExpanded(false);
  }

  return <>
    <section className="pz-hub-top" aria-label="Play a puzzle">
      <div className="pz-feature">
        <div className="pz-feature-copy">
          <p className="pz-kicker">Recommended for you</p>
          <h2>{next.title}</h2>
          <p className="pz-feature-meta">{PUZZLE_LABELS[next.type].name} <span>·</span> {difficulty(next.rating)} {next.rating}</p>
          <a className="button button--primary" href={puzzleUrl(next.id)}>Start puzzle <span aria-hidden="true">→</span></a>
        </div>
        <div className="pz-preview">
          <span className="pz-preview-label">Your challenge</span>
          <p>{previews[next.id]}</p>
        </div>
      </div>
      <div className="pz-scorecard">
        <RatingChip rating={stats.rating} />
        <dl className="pz-mini-stats"><div><dt>Solved</dt><dd>{stats.solved}</dd></div><div><dt>Current streak</dt><dd>{stats.streak}</dd></div></dl>
        <div className="pz-quick-links"><a className="pz-link" href="/puzzles/stats/">Stats & archive →</a>
          <a className="pz-link" href="/puzzles/lesson-review/">Review lesson checks →</a></div>
      </div>
    </section>
    <section className="pz-library" aria-labelledby="pz-library-heading">
      <div className="pz-section-head"><h2 id="pz-library-heading">Puzzle library</h2></div>
      <div className="pz-library-filters">
        <select className="pz-skill-select" aria-label="Skill" value={skill} onChange={(event) => filterSkill(event.target.value as typeof skill)}>
          <option value="all">All skills</option>
          {availableTypes.map((type) => <option key={type} value={type}>{PUZZLE_LABELS[type].name}</option>)}
        </select>
        <select aria-label="Difficulty" value={band} onChange={(event) => { setBand(event.target.value); setExpanded(false); }}>
          {["All levels", "Starter", "Intermediate", "Advanced"].map((level) => <option key={level}>{level}</option>)}
        </select>
        <span className="pz-library-count" role="status">{listed.length} {listed.length === 1 ? "puzzle" : "puzzles"}</span>
      </div>
      <div className="segment-group pz-skill-filter" role="group" aria-label="Filter by skill">
        <button type="button" aria-pressed={skill === "all"} onClick={() => filterSkill("all")}>All skills</button>
        {availableTypes.map((type) => <button type="button" key={type} aria-pressed={skill === type} onClick={() => filterSkill(type)}>{PUZZLE_LABELS[type].name}</button>)}
      </div>
      <ul className="pz-library-list" id="pz-library-list" data-expanded={expanded}>
        {listed.map((p) => <li key={p.id} data-extra={!collapsedIds.has(p.id) || undefined}><a href={puzzleUrl(p.id)}>
          <span className="pz-library-name">{p.title}{last.has(p.id) && <small>{last.get(p.id)?.correct ? "✓ Solved" : "Tried"}</small>}</span>
          <span className="pz-family"><PuzzleIcon type={p.type} />{PUZZLE_LABELS[p.type].name}</span><span className="pz-band">{difficulty(p.rating)} <b>{p.rating}</b></span>
          <span aria-hidden="true" className="pz-go">→</span>
        </a></li>)}
      </ul>
      {hasMore && <button type="button" className="button pz-library-more" aria-controls="pz-library-list" aria-expanded={expanded}
        onClick={() => setExpanded((open) => !open)}>{expanded ? "Show fewer" : `Show all ${listed.length}`}</button>}
      {!listed.length && <p>No puzzles match those choices.</p>}
    </section>
  </>;
}
