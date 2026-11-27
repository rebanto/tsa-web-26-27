import { useState, type ComponentType } from "react";
import { useValidPrediction } from "../components/lesson/PredictChoice";
import {
  BOOKS, BOOTH_HOURS, SEEDLINGS, fitLine, growTree, logisticPrediction, nearestVote, treePath,
  type Point, type Tree,
} from "./supervised-learning";

type DemoProps = { locked: boolean };
const format = (value: number) => Number(value.toFixed(2)).toString();
const genre = ["Mystery", "Adventure"];
const crowd = ["Quiet", "Busy"];

function LogisticDemo({ locked }: DemoProps) {
  const [minutes, setMinutes] = useState(2);
  const { score, probability, label } = logisticPrediction(minutes);
  const rise = minutes > 0 ? 100 * (probability - logisticPrediction(minutes - 1).probability) : null;
  return (
    <>
      <p>Made-up model of whether a visitor stays for a booth demo.</p>
      <label className="slider">
        Minutes already spent at the booth
        <input type="range" min={0} max={6} value={minutes} disabled={locked}
          aria-valuetext={`${minutes} minutes`} onChange={(event) => setMinutes(event.currentTarget.valueAsNumber)} />
      </label>
      <p role="status">
        {minutes} min → score {score} → <strong>{format(100 * probability)}% chance of staying</strong>
        {rise !== null && <>{" · "}Up {format(rise)} points from minute {minutes - 1}</>}
        {" · "}Predicts {label.toLowerCase()} at a 50% cutoff.
      </p>
    </>
  );
}

function TreeBranch({ tree }: { tree: Tree }) {
  if (tree.kind === "leaf") {
    return <>→ {crowd[tree.label]} ({tree.size - tree.positive} quiet, {tree.positive} busy)</>;
  }
  return (
    <ul>
      <li>Hour ≤ {tree.threshold} <TreeBranch tree={tree.left} /></li>
      <li>Hour &gt; {tree.threshold} <TreeBranch tree={tree.right} /></li>
    </ul>
  );
}

function TreeDemo({ locked }: DemoProps) {
  const [depth, setDepth] = useState(1);
  const tree = growTree(BOOTH_HOURS, depth);
  const query = 15;
  const { steps, leaf } = treePath(tree, query);
  return (
    <>
      <p>Made-up booth records in 24-hour time. Quiet at 9, 10, 11 and 14. Busy at 12 and 13.</p>
      <button className="button" type="button" disabled={locked} onClick={() => setDepth(depth === 1 ? 2 : 1)}>
        {depth === 1 ? "Allow a second split" : "Return to one split"}
      </button>
      <TreeBranch tree={tree} />
      <p role="status">
        At {query}:00, follow {steps.map(({ threshold, left }) => `${left ? "≤" : ">"} ${threshold}`).join(", then ")}.
        {" "}<strong>Predicts {crowd[leaf.label]?.toLowerCase()}.</strong>
      </p>
    </>
  );
}

function NeighborsDemo({ locked }: DemoProps) {
  const [k, setK] = useState(1);
  const { ranked, positive, negative, label } = nearestVote(BOOKS, 100, k);
  return (
    <>
      <p>Classify a 100-page book by length. These five examples are made up.</p>
      <label className="field">
        <span className="field__label">Number of neighbors</span>
        <select disabled={locked} value={k} onChange={(event) => setK(Number(event.currentTarget.value))}>
          <option value={1}>1 neighbor</option>
          <option value={3}>3 neighbors</option>
          <option value={5}>5 neighbors</option>
        </select>
      </label>
      <p role="status"><strong>{genre[label]}</strong> wins with {negative} mystery and {positive} adventure votes.</p>
      <table className="table" style={{ overflowWrap: "normal" }}>
        <caption className="visually-hidden">Example books ranked by distance from 100 pages</caption>
        <thead><tr><th scope="col" className="num">Pages</th><th scope="col">Genre</th><th scope="col" className="num">Gap</th><th scope="col">Votes</th></tr></thead>
        <tbody>
          {ranked.map(({ x, label, distance }, i) => (
            <tr key={x}><td className="num">{x}</td><td>{genre[label]}</td><td className="num">{distance}</td><td>{i < k ? "Yes" : "No"}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

const chartX = (day: number) => 43 + day * 43;
const chartY = (height: number) => 140 - height * 10;

function LinePlot({ points, line }: { points: readonly Point[]; line: ReturnType<typeof fitLine> }) {
  return (
    <>
      <svg role="img" aria-label={`Fitted line for ${points.length} seedling records. Dashes show each vertical gap.`}
        viewBox="0 0 315 180" width="460" style={{ maxWidth: "100%", height: "auto" }}>
        {[0, 4, 8, 12].map((height) => (
          <g key={height}>
            <line x1={chartX(0)} x2={chartX(6)} y1={chartY(height)} y2={chartY(height)} stroke="var(--rule-strong)" />
            <text x="37" y={chartY(height) + 4} textAnchor="end" fill="currentColor" fontSize="12">{height}</text>
          </g>
        ))}
        {points.map(({ x }) => (
          <g key={x}>
            <line x1={chartX(x)} x2={chartX(x)} y1={chartY(0)} y2={chartY(12)} stroke="var(--rule-strong)" />
            <text x={chartX(x)} y="155" textAnchor="middle" fill="currentColor" fontSize="12">{x}</text>
          </g>
        ))}
        <text x="43" y="12" fill="currentColor" fontSize="13">Height (cm)</text>
        <text x="172" y="174" textAnchor="middle" fill="currentColor" fontSize="13">Time (days)</text>
        <line x1={chartX(0)} x2={chartX(6)} y1={chartY(line.predict(0))} y2={chartY(line.predict(6))}
          stroke="var(--accent)" strokeWidth="2" />
        {points.map(({ x, y }) => (
          <g key={x}>
            <line x1={chartX(x)} x2={chartX(x)} y1={chartY(y)} y2={chartY(line.predict(x))}
              stroke="currentColor" strokeDasharray="3 2" />
            <circle cx={chartX(x)} cy={chartY(y)} r="4" fill="currentColor" />
          </g>
        ))}
      </svg>
      <details className="disclosure">
        <summary>Values on the plot</summary>
        <table className="table">
          <caption>Made-up seedling records</caption>
          <thead><tr><th scope="col" className="num">Day</th><th scope="col" className="num">Height (cm)</th><th scope="col" className="num">Fit (cm)</th></tr></thead>
          <tbody>{points.map(({ x, y }) => (
            <tr key={x}><td className="num">{x}</td><td className="num">{y}</td><td className="num">{format(line.predict(x))}</td></tr>
          ))}</tbody>
        </table>
      </details>
    </>
  );
}

function LinearDemo({ locked }: DemoProps) {
  const [lastHeight, setLastHeight] = useState(8);
  const points = SEEDLINGS.map((point) => point.x === 6 ? { ...point, y: lastHeight } : point);
  const line = fitLine(points);
  return (
    <>
      <p>Four made-up measurements of one seedling.</p>
      <label className="slider">
        Day 6 height
        <input type="range" min={4} max={12} value={lastHeight} disabled={locked}
          aria-valuetext={`${lastHeight} cm`} onChange={(event) => setLastHeight(event.currentTarget.valueAsNumber)} />
      </label>
      <p role="status">Day 6 height {lastHeight} cm · <strong>Line rises {format(line.slope)} cm per day</strong>
        {" · "}Squared error {format(line.squaredError)} cm².</p>
      <LinePlot points={points} line={line} />
    </>
  );
}

function RidgeDemo({ locked }: DemoProps) {
  const [penalty, setPenalty] = useState(0);
  const line = fitLine(SEEDLINGS, penalty);
  return (
    <>
      <p>The same four made-up seedling measurements.</p>
      <label className="slider">
        Penalty strength
        <input type="range" min={0} max={40} step={5} value={penalty} disabled={locked}
          onChange={(event) => setPenalty(event.currentTarget.valueAsNumber)} />
      </label>
      <p role="status">Strength {penalty} · <strong>Line rises {format(line.slope)} cm per day</strong>
        {" · "}Squared error {format(line.squaredError)} · Penalty {format(line.penaltyCost)} (both in cm²).</p>
      <LinePlot points={SEEDLINGS} line={line} />
    </>
  );
}

const demos: Record<string, ComponentType<DemoProps>> = {
  "f12-linear-regression": LinearDemo,
  "f13-logistic-regression": LogisticDemo,
  "f14-decision-trees": TreeDemo,
  "f15-nearest-neighbors": NeighborsDemo,
  "f16-regularization": RidgeDemo,
};

export function SupervisedDemo({ lessonId, choiceCount }: { lessonId: string; choiceCount: number }) {
  const locked = useValidPrediction(lessonId, choiceCount) === null;
  const Demo = demos[lessonId];
  if (!Demo) throw new Error(`No supervised demo for ${lessonId}`);
  return (
    <>
      {locked && <p><a href="#step-predict-title">Make a prediction</a> to change the example.</p>}
      <Demo locked={locked} />
    </>
  );
}
