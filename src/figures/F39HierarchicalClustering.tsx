import { useState } from "react";
import { useValidPrediction } from "../components/lesson/PredictChoice";
import { cutTree, MEASUREMENTS, singleLinkage, type Cluster } from "./f39-hierarchical-clustering";

const tree = singleLinkage(MEASUREMENTS)!;
const x = (node: Cluster): number => node.children
  ? (x(node.children[0]) + x(node.children[1])) / 2
  : 54 + 44 * node.members[0]!;
const y = (height: number) => 144 - 18 * height;
const heights = Array.from({ length: tree.height + 1 }, (_, height) => height);

function branches(node: Cluster): { path: string; height: number; members: number[] }[] {
  if (!node.children) return [];
  const [left, right] = node.children;
  const level = y(node.height);
  return [
    ...branches(left), ...branches(right),
    { path: `M ${x(left)} ${y(left.height)} V ${level} H ${x(right)} V ${y(right.height)}`, height: node.height, members: node.members },
  ];
}

const merges = branches(tree);

export function F39HierarchicalClustering({ lessonId }: { lessonId: string }) {
  const unlocked = useValidPrediction(lessonId, 2) !== null;
  const [choice, setChoice] = useState(4);
  const [height, setHeight] = useState(2);
  const groups = cutTree(tree, height);

  return (
    <>
      <fieldset className="experiment__controls" disabled={!unlocked} aria-label="Cut the tree">
        <label>Cut height (cm)
          <select value={choice} onChange={(event) => setChoice(Number(event.target.value))}>
            {heights.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <button className="button" type="button" onClick={() => setHeight(choice)}>Cut tree</button>
      </fieldset>
      <svg className="experiment__chart" viewBox="0 0 304 188" aria-hidden="true" fill="currentColor" fontSize="12">
        <text x="12" y="17">Merge distance (cm)</text>
        {heights.map((level) => (
          <g key={level}>
            <line x1="32" x2="289" y1={y(level)} y2={y(level)} stroke="var(--rule-strong)" />
            <text x="24" y={y(level) + 4} textAnchor="end">{level}</text>
          </g>
        ))}
        <line x1="32" x2="289" y1={y(height)} y2={y(height)} stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 4" />
        {merges.map(({ path }) => <path key={path} d={path} stroke="currentColor" strokeWidth="1.5" fill="none" />)}
        {MEASUREMENTS.map((value, index) => <text key={value} x={54 + 44 * index} y="161" textAnchor="middle">{value}</text>)}
        <text x="161" y="182" textAnchor="middle">Stem length (cm) · n = {MEASUREMENTS.length}</text>
      </svg>
      <p role="status">
        At {height} cm: {groups.length} {groups.length === 1 ? "group" : "groups"}. {groups.map((group) => group.map((index) => MEASUREMENTS[index]).join(", ")).join(" / ")}
      </p>
      <details className="disclosure">
        <summary>Merge distances as a table</summary>
        <table className="experiment__table">
          <thead><tr><th scope="col" className="number">Height (cm)</th><th scope="col">Joined group (cm)</th></tr></thead>
          <tbody>{[...merges].sort((a, b) => a.height - b.height).map(({ path, height, members }) => (
            <tr key={path}><td className="number">{height}</td><td>{members.map((index) => MEASUREMENTS[index]).join(", ")}</td></tr>
          ))}</tbody>
        </table>
      </details>
    </>
  );
}
