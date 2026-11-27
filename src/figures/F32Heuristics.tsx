import { useState } from "react";
import { GRID_COLUMNS, GRID_ROWS, HEURISTIC_MAZE, WEIGHTS, cellAt, routeMoves, weightedSearch } from "./f32-heuristics";

const RESULTS = WEIGHTS.map((weight) => weightedSearch(HEURISTIC_MAZE, weight));
const SHORTEST = routeMoves(RESULTS[0]!);
const NAMES: Record<number, string> = { 0: "Dijkstra (no estimate)", 1: "A*" };
const label = (weight: number) => NAMES[weight] ?? `Weight ${weight}`;

export function F32Heuristics() {
  const [index, setIndex] = useState(2);
  const [compared, setCompared] = useState(false);
  const result = RESULTS[index]!;
  const weight = WEIGHTS[index]!;
  const explored = new Set(result.explored);
  const path = new Set(result.path);
  const moves = routeMoves(result);

  const cells = Array.from({ length: GRID_COLUMNS * GRID_ROWS }, (_, cell) => {
    if (cell === HEURISTIC_MAZE.start) return { cell, state: "end", mark: "S" };
    if (cell === HEURISTIC_MAZE.goal) return { cell, state: "end", mark: "G" };
    if (HEURISTIC_MAZE.walls.has(cell)) return { cell, state: "wall", mark: "" };
    if (path.has(cell)) return { cell, state: "path", mark: "●" };
    if (explored.has(cell)) return { cell, state: "explored", mark: "" };
    return { cell, state: "open", mark: "" };
  });

  return (
    <div className="sl-demo">
      <div className="sl-controls">
        <label className="slider">
          <span>Weight on the estimate: <strong>{weight}</strong> ({label(weight)})</span>
          <input
            type="range" min={0} max={WEIGHTS.length - 1} step={1} value={index}
            aria-valuetext={`${weight}, ${label(weight)}`}
            onChange={(event) => setIndex(Number(event.target.value))}
          />
        </label>
        <p className="sl-note">score = moves taken + {weight} × estimated moves left</p>
      </div>
      <div
        className="sl-grid"
        style={{ gridTemplateColumns: `repeat(${GRID_COLUMNS}, minmax(0, 1fr))` }}
        role="img"
        aria-label={`Grid of ${GRID_ROWS} rows and ${GRID_COLUMNS} columns. Start at row ${cellAt(HEURISTIC_MAZE.start).row + 1}, column ${cellAt(HEURISTIC_MAZE.start).col + 1}. Goal at row ${cellAt(HEURISTIC_MAZE.goal).row + 1}, column ${cellAt(HEURISTIC_MAZE.goal).col + 1}. ${result.explored.length} squares explored, route of ${moves} moves.`}
      >
        {cells.map(({ cell, state, mark }) => <span key={cell} data-state={state} aria-hidden="true">{mark}</span>)}
      </div>
      <ul className="sl-legend" aria-label="Key">
        <li><span className="sl-swatch" style={{ background: "color-mix(in srgb, var(--accent) 35%, var(--paper))" }} />Explored</li>
        <li><span className="sl-swatch" style={{ background: "var(--accent)" }} />Route</li>
        <li><span className="sl-swatch" style={{ background: "var(--ink)" }} />Wall</li>
      </ul>
      <div className="sl-readout" role="status">
        <p><strong>Explored {result.explored.length} squares</strong> · route {moves} moves</p>
        <p>{moves === SHORTEST ? "That is a shortest route." : `That is ${moves - SHORTEST} moves longer than the shortest route (${SHORTEST}).`}</p>
      </div>
      {compared ? (
        <table className="sl-table">
          <caption>Every weight on this grid</caption>
          <thead><tr><th scope="col">Weight</th><th scope="col" className="num">Explored</th><th scope="col" className="num">Route</th></tr></thead>
          <tbody>
            {RESULTS.map((r, i) => (
              <tr key={r.weight} data-current={i === index || undefined}>
                <th scope="row">{label(r.weight)}</th>
                <td className="num">{r.explored.length}</td>
                <td className="num">{routeMoves(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="sl-row"><button type="button" className="button" onClick={() => setCompared(true)}>Compare every weight</button></div>
      )}
    </div>
  );
}
