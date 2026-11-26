import { useId, useRef, useState } from "react";
import { usePrediction } from "../components/lesson/PredictChoice";
import { useMineProgressEvents } from "../core/client-store";
import { groupName, PenguinPlot, PLOT_LIMIT, SpeciesLegend } from "./F6KMeansPlot";
import { assign, millimeters, PENGUIN_POINTS, speciesCounts, squaredDistanceTotal, STARTS, update, type Point } from "./f6-k-means";
import { PENGUIN_ROWS, PENGUIN_SPECIES } from "./f6-penguins";
import "../styles/fx-k-means.css";

const practicePoints = [2, 4, 9].map((x) => ({ x, y: 0 }));
const practiceCenter = { x: 2, y: 0 };
const practiceMean = update(practicePoints, [0, 0, 0], [practiceCenter])[0]!.x;
const noChanges: ReadonlySet<number> = new Set();

type Phase = "place" | "assign" | "update" | "settled";
type Result = { total: number; sizes: number[]; groups: readonly number[] };

function measureResult(groups: readonly number[], centers: readonly Point[]): Result {
  const sizes = centers.map(() => 0);
  groups.forEach((group) => sizes[group]!++);
  return { sizes, groups, total: squaredDistanceTotal(PENGUIN_POINTS, groups, centers) };
}

function Agreement({ groups, k, start }: { groups: readonly number[]; k: number; start: number }) {
  const counts = speciesCounts(groups, k);
  const mixed = counts.findIndex((row) => row.filter((count) => count > 0).length > 1);
  const mixedSpecies = counts[mixed]?.flatMap((count, index) => count ? [`${count} ${PENGUIN_SPECIES[index]}`] : []) ?? [];
  const splitSpecies = PENGUIN_SPECIES.findIndex((_, index) => counts.filter((row) => row[index]! > 0).length > 1);
  return (
    <div className="k-means__agreement">
      <table className="k-means__table">
        <caption>Start {start} · penguins per group and species</caption>
        <thead><tr><th scope="col">Group</th>{PENGUIN_SPECIES.map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>
          {counts.map((row, i) => (
            <tr key={i}><th scope="row">{groupName(i)}</th>{row.map((count, j) => <td key={j}>{count}</td>)}</tr>
          ))}
        </tbody>
      </table>
      {(mixed >= 0 || splitSpecies >= 0) && (
        <p>
          {mixed >= 0 && <>Group {groupName(mixed)} contains {new Intl.ListFormat("en").format(mixedSpecies)} penguins. </>}
          {splitSpecies >= 0 && <>Look down the {PENGUIN_SPECIES[splitSpecies]} column. That species appears in more than one group.</>}
        </p>
      )}
    </div>
  );
}

export function F6KMeans({ lessonId }: { lessonId: string }) {
  const id = useId();
  const predicted = usePrediction(lessonId) !== null;
  const events = useMineProgressEvents();
  const [start, setStart] = useState(0);
  const [centers, setCenters] = useState(STARTS[0]!);
  const [selected, setSelected] = useState(0);
  const [groups, setGroups] = useState<number[] | null>(null);
  const [phase, setPhase] = useState<Phase>("place");
  const [previous, setPrevious] = useState<readonly Point[] | null>(null);
  const [changed, setChanged] = useState(noChanges);
  const [runs, setRuns] = useState<(Result | undefined)[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [comparedSpecies, setComparedSpecies] = useState(false);
  const [practiced, setPracticed] = useState(false);
  const billSlider = useRef<HTMLInputElement>(null);

  const canPlace = predicted && phase === "place";
  const result = groups && measureResult(groups, centers);
  const empty = result?.sizes.flatMap((size, i) => size === 0 ? [groupName(i)] : []) ?? [];
  const mayReveal = phase === "settled" && runs[0] !== undefined && runs[1] !== undefined;
  const ready = (comparedSpecies && practiced) || events.some((e) => e.type === "check.answered" && e.lessonId === lessonId);

  function place(point: Point) {
    setCenters(centers.map((center, i) => i === selected ? point : center));
  }

  function startRun(index: number) {
    setStart(index);
    setCenters(STARTS[index]!);
    setSelected(0);
    setGroups(null);
    setPrevious(null);
    setChanged(noChanges);
    setRevealed(false);
    setPhase("place");
  }

  function step() {
    if (phase === "update" && groups) {
      setPrevious(centers);
      setCenters(update(PENGUIN_POINTS, groups, centers));
      setPhase("assign");
      return;
    }
    const next = assign(PENGUIN_POINTS, centers);
    const switches = new Set<number>();
    if (groups) next.forEach((group, i) => { if (group !== groups[i]) switches.add(i); });
    setPrevious(null);
    setGroups(next);
    setChanged(switches);
    if (groups && switches.size === 0) {
      const settled = measureResult(next, centers);
      setRuns((saved) => start === 0 ? [settled, saved[1]] : [saved[0], settled]);
      setPhase("settled");
    } else {
      setPhase("update");
    }
  }

  return (
    <div className="k-means" data-f6-ready={ready || undefined}>
      <p className="k-means__intro">
        <strong>Start {start + 1} · {centers.length} centers</strong>
        <span>{PENGUIN_POINTS.length} penguins</span>
      </p>
      {canPlace && (
        <fieldset className="k-means__picker">
          <legend>Choose a center, then tap the plot or use the sliders.</legend>
          {centers.map((_, i) => (
            <label key={i} data-group={i}>
              <input type="radio" name={`${id}-center`} checked={selected === i} onChange={() => setSelected(i)} />
              Center {groupName(i)}
            </label>
          ))}
        </fieldset>
      )}
      <PenguinPlot centers={centers} selected={selected} groups={groups} changed={changed} previous={previous}
        revealed={revealed} canPlace={canPlace} onPlace={place} onKeyboard={() => billSlider.current?.focus()} />

      {canPlace && (
        <div className="k-means__sliders">
          {([["x", "Bill length"], ["y", "Flipper length"]] as const).map(([axis, label]) => {
            const value = centers[selected]![axis];
            const measurement = millimeters(axis, value).toFixed(1);
            return (
              <label key={axis}>
                {label} <span>{measurement} mm</span>
                <input ref={axis === "x" ? billSlider : undefined} type="range" min={-PLOT_LIMIT} max={PLOT_LIMIT}
                  step="0.1" value={value} aria-label={`Center ${groupName(selected)} ${label.toLowerCase()}`}
                  aria-valuetext={`${measurement} millimeters`}
                  onChange={(event) => place({ ...centers[selected]!, [axis]: Number(event.currentTarget.value) })} />
              </label>
            );
          })}
        </div>
      )}

      <div className="k-means__actions">
        {!predicted ? <a className="button" href="#step-predict-title">Make a prediction to begin</a> : (
          <button className="button" data-variant="primary" type="button" onClick={phase === "settled" ? () => startRun(1 - start) : step}>
            {phase === "settled" ? "Try another start" : phase === "update" ? "Update centers" : "Assign points"}
          </button>
        )}
        {predicted && phase !== "settled" && <button className="button" type="button" onClick={() => startRun(start)}>Reset this start</button>}
        {mayReveal && (
          <button className="button" type="button" aria-pressed={revealed} onClick={() => {
            setRevealed(!revealed);
            setComparedSpecies(true);
          }}>{revealed ? "Hide species" : "Reveal species"}</button>
        )}
      </div>

      <p className="k-means__status" role="status">
        {phase === "place" && (predicted ? "Move the starting centers or assign points as they are." : "Species names are hidden.")}
        {phase === "update" && (changed.size > 0 ? `${changed.size} ${changed.size === 1 ? "penguin" : "penguins"} switched groups (ringed on the plot).` : "Each penguin went to its nearest center.")}
        {phase === "assign" && "Each group with points now has its average as its center. The next Assign checks who switches."}
        {phase === "settled" && "0 penguins switched. The groups and centers have settled."}
        {empty.length > 0 && ` Empty ${empty.length === 1 ? "center" : "centers"} ${empty.join(", ")} stay in place on Update.`}
        {result && <> <strong>Squared distance total: {result.total.toFixed(2)}</strong></>}
      </p>

      {runs.some(Boolean) && (
        <table className="k-means__table">
          <caption>Settled runs · penguins per group</caption>
          <thead><tr><th scope="col">Start</th>{centers.map((_, i) => <th scope="col" key={i}>{groupName(i)}</th>)}<th scope="col">Squared distance</th></tr></thead>
          <tbody>
            {runs.map((run, i) => run && (
              <tr key={i}><th scope="row">{i + 1}</th>{run.sizes.map((size, j) => <td key={j}>{size}</td>)}<td>{run.total.toFixed(2)}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      {mayReveal && !revealed && <p>A smaller total means a tighter fit to these measurements. Reveal the species to see which penguins landed together.</p>}
      {revealed && (
        <div className="k-means__agreement">
          <SpeciesLegend />
          {runs.map((run, i) => run && <Agreement key={i} groups={run.groups} k={run.sizes.length} start={i + 1} />)}
          <p>K-means grouped the measurements. The species names came from the dataset.</p>
        </div>
      )}

      <details className="disclosure">
        <summary>Plot data as tables</summary>
        <table className="k-means__table">
          <caption>Current centers</caption>
          <thead><tr><th scope="col">Center</th><th scope="col">Bill (mm)</th><th scope="col">Flipper (mm)</th><th scope="col">Points</th></tr></thead>
          <tbody>{centers.map((center, i) => (
            <tr key={i}><th scope="row">{groupName(i)}</th><td>{millimeters("x", center.x).toFixed(1)}</td><td>{millimeters("y", center.y).toFixed(1)}</td><td>{result?.sizes[i] ?? "—"}</td></tr>
          ))}</tbody>
        </table>
        <table className="k-means__table">
          <caption>Penguin measurements and assignments</caption>
          <thead><tr><th scope="col">Row</th><th scope="col">Bill (mm)</th><th scope="col">Flipper (mm)</th><th scope="col">Group</th>{revealed && <th scope="col">Species</th>}</tr></thead>
          <tbody>{PENGUIN_ROWS.map(([row, bill, flipper, species], i) => (
            <tr key={row}>
              <th scope="row">{row}</th><td>{bill.toFixed(1)}</td><td>{flipper}</td>
              <td>{groups ? <>{groupName(groups[i]!)}{changed.has(i) && " (moved)"}</> : "—"}</td>
              {revealed && <td>{PENGUIN_SPECIES[species]}</td>}
            </tr>
          ))}</tbody>
        </table>
      </details>

      {comparedSpecies && (
        <div className="k-means__practice">
          <h3>Try an update with one measurement</h3>
          <p>Three points in one group measure 2, 4 and 9. The center is at 2. The two checks appear once you try this.</p>
          <button className="button" type="button" onClick={() => setPracticed(true)} aria-disabled={practiced}>Update the practice center</button>
          <p role="status">{practiced && <>The center moves from 2 to <strong>{practiceMean}</strong>. Add the three values (15), then divide by the number of points (3).</>}</p>
        </div>
      )}
    </div>
  );
}
