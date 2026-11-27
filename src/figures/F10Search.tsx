import { useState, type KeyboardEvent } from "react";
import { usePrediction } from "../components/lesson/PredictChoice";
import {
  ALGORITHMS, GREEDY_TRAP, MAZE_COLUMNS, MAZE_ROWS, STARTER_MAZE,
  coordinates, finishSearch, raceSearches, startSearch, stepSearch,
  type Algorithm, type Maze, type SearchState,
} from "./f10-search";

type EditTool = "walls" | "start" | "goal";
const CELLS = Array.from({ length: MAZE_ROWS * MAZE_COLUMNS }, (_, cell) => cell);
const MARKS = [
  ["S", "Start"], ["G", "Goal"], ["#", "Wall"], ["+", "Frontier"],
  ["·", "Explored"], ["●", "Path"], ["–", "Open"],
] as const;

function square(cell: number) {
  const { row, col } = coordinates(cell);
  return `row ${row + 1}, column ${col + 1}`;
}

function moveFocus(event: KeyboardEvent<HTMLButtonElement>, cell: number) {
  const { row, col } = coordinates(cell);
  const offsets: Record<string, number> = {
    ArrowUp: row > 0 ? -MAZE_COLUMNS : 0,
    ArrowDown: row + 1 < MAZE_ROWS ? MAZE_COLUMNS : 0,
    ArrowLeft: col > 0 ? -1 : 0,
    ArrowRight: col + 1 < MAZE_COLUMNS ? 1 : 0,
  };
  const offset = offsets[event.key];
  if (offset === undefined) return;
  event.preventDefault();
  event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-square="${cell + offset}"]`)?.focus();
}

function RaceTable({ race }: { race: Record<Algorithm, SearchState> }) {
  return (
    <table className="search-race">
      <caption>Results on this maze</caption>
      <thead><tr><th scope="col">Search</th><th scope="col">Explored</th><th scope="col">Moves</th></tr></thead>
      <tbody>
        {ALGORITHMS.map(({ id, name }) => (
          <tr key={id}>
            <th scope="row">{name}</th>
            <td>{race[id].explored.size}</td>
            <td>{race[id].status === "found" ? race[id].path.length - 1 : "No path"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function F10Search({ lessonId }: { lessonId: string }) {
  const prediction = usePrediction(lessonId);
  const locked = !ALGORITHMS.some((_, index) => prediction === index);
  const [maze, setMaze] = useState(STARTER_MAZE);
  const [algorithm, setAlgorithm] = useState<Algorithm>("bfs");
  const [search, setSearch] = useState(() => startSearch(STARTER_MAZE));
  const [tool, setTool] = useState<EditTool>("walls");
  const [focusedCell, setFocusedCell] = useState(STARTER_MAZE.start);
  const [race, setRace] = useState<Record<Algorithm, SearchState>>();
  const [racedStarter, setRacedStarter] = useState(false);
  const [editMessage, setEditMessage] = useState("");

  const strategy = ALGORITHMS.find(({ id }) => id === algorithm)!;
  const finished = search.status === "found" || search.status === "blocked";
  const frontier = new Set(search.frontier.map(({ cell }) => cell));
  const next = finished ? undefined : search.frontier[0];
  const trapRevealed = race?.greedy.status === "found" && race.greedy.path.length > race.astar.path.length;

  function reset(nextMaze: Maze) {
    setMaze(nextMaze);
    setSearch(startSearch(nextMaze));
    setRace(undefined);
    setEditMessage("");
  }

  /** A preset clears the results above it; keep the pressed button (and its focus) in view. */
  function preset(nextMaze: Maze, button: HTMLElement) {
    reset(nextMaze);
    requestAnimationFrame(() => button.scrollIntoView({ block: "nearest" }));
  }

  function edit(cell: number) {
    if (locked || !racedStarter) return;
    if (cell === maze.start || cell === maze.goal) {
      setEditMessage("Pick a square away from the start and goal.");
      return;
    }

    const walls = new Set(maze.walls);
    const hadWall = walls.delete(cell);
    if (tool === "walls" && !hadWall) walls.add(cell);
    const nextMaze = tool === "walls" ? { ...maze, walls } : { ...maze, walls, [tool]: cell };
    reset(nextMaze);
    const action = tool === "walls" ? (hadWall ? "Wall cleared" : "Wall added") : (tool === "start" ? "Start moved" : "Goal moved");
    setEditMessage(`${action} at ${square(cell)}. Search reset.`);
  }

  function compare() {
    const results = raceSearches(maze);
    setRace(results);
    setSearch(results[algorithm]);
    setEditMessage("");
    if (maze === STARTER_MAZE) setRacedStarter(true);
  }

  function select(nextAlgorithm: Algorithm) {
    setAlgorithm(nextAlgorithm);
    setSearch(race?.[nextAlgorithm] ?? startSearch(maze));
    setEditMessage("");
  }

  const tiles = CELLS.map((cell) => {
    const [mark, label] = cell === maze.start ? MARKS[0]
      : cell === maze.goal ? MARKS[1]
      : maze.walls.has(cell) ? MARKS[2]
      : search.path.includes(cell) ? MARKS[5]
      : frontier.has(cell) ? MARKS[3]
      : search.explored.has(cell) ? MARKS[4]
      : MARKS[6];
    const endpointState = label === "Start" || label === "Goal";
    const state = endpointState && search.explored.has(cell) ? "Explored"
      : endpointState && frontier.has(cell) ? "Frontier"
      : label;
    return { cell, mark, label, state };
  });

  return (
    <div className="search-demo">
      <div className="search-layout">
        <div className="search-map">
          <p className="search-maze-name">{maze === STARTER_MAZE ? "Starting maze" : maze === GREEDY_TRAP ? "Greedy trap" : "Your maze"}</p>
          {racedStarter && (
            <label className="search-select search-edit-tool">
              <span>Edit maze</span>
              <select value={tool} onChange={(event) => setTool(event.target.value as EditTool)}>
                <option value="walls">Toggle walls</option>
                <option value="start">Move start</option>
                <option value="goal">Move goal</option>
              </select>
            </label>
          )}
          <div className="search-grid" role="group" aria-label="Maze" aria-describedby="search-edit-guide">
            {tiles.map(({ cell, mark, label, state }) => (
              <button
                key={cell}
                type="button"
                data-square={cell}
                data-state={state}
                data-next={next?.cell === cell || undefined}
                aria-label={`${square(cell)}, ${label}${state === label ? "" : `, ${state}`}`}
                aria-disabled={locked || !racedStarter}
                tabIndex={focusedCell === cell ? 0 : -1}
                onFocus={() => setFocusedCell(cell)}
                onKeyDown={(event) => moveFocus(event, cell)}
                onClick={() => edit(cell)}
              >
                <span aria-hidden="true">{mark === "–" ? "" : mark}</span>
              </button>
            ))}
          </div>
          <ul className="search-legend" aria-label="Maze key">
            {MARKS.slice(0, -1).map(([mark, label]) => (
              <li key={label}><span aria-hidden="true">{mark}</span> {label}</li>
            ))}
          </ul>
          <p className="search-edit-guide" id="search-edit-guide">{racedStarter
            ? "Tap a square to edit. With a keyboard, use arrows and Enter or Space."
            : "Compare the four searches to unlock editing."}</p>
          <details className="disclosure search-text">
            <summary>Maze as text</summary>
            <ol>
              {Array.from({ length: MAZE_ROWS }, (_, row) => (
                <li key={row}>
                  {tiles.slice(row * MAZE_COLUMNS, (row + 1) * MAZE_COLUMNS).map(({ label, state }) => (
                    label === state ? label : `${label} (${state.toLowerCase()})`
                  )).join(", ")}
                </li>
              ))}
            </ol>
          </details>
        </div>

        <div className="search-controls">
          <label className="search-select">
            <span>Search strategy</span>
            <select value={algorithm} disabled={locked} onChange={(event) => select(event.target.value as Algorithm)}>
              {ALGORITHMS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <p>{strategy.rule}</p>
          <div className="search-actions">
            <button className="button" type="button" aria-disabled={locked || finished} onClick={() => {
              if (locked || finished) return;
              setEditMessage("");
              setSearch(stepSearch(maze, algorithm, search));
            }}>Step</button>
            <button className="button" type="button" aria-disabled={locked || finished} onClick={() => {
              if (locked || finished) return;
              setEditMessage("");
              setSearch(finishSearch(maze, algorithm, search));
            }}>Run to goal</button>
            <button className="button" type="button" disabled={locked} onClick={() => reset(maze)}>Reset search</button>
          </div>
          <div className="search-readout" role="status">
            <p><strong>Explored {search.explored.size}</strong> · Frontier {search.frontier.length}
              {search.status === "found" && <> · Path {search.path.length - 1} moves</>}
              {search.status === "blocked" && <> · No path to goal</>}
            </p>
            {editMessage && <p>{editMessage}</p>}
            {next && !locked && (
              <p>Next is {square(next.cell)}.
                {algorithm !== "greedy" && <> {next.steps} moves from start.</>}
                {(algorithm === "greedy" || algorithm === "astar") && <> Estimated {next.estimate} moves left.</>}
              </p>
            )}
          </div>
          {next && !locked && search.status === "searching" && (
            <details className="disclosure">
              <summary>Frontier order</summary>
              <ol className="search-frontier">
                {search.frontier.map((node) => (
                  <li key={node.cell}>
                    {square(node.cell)} · {node.steps} taken · {node.estimate} estimated left
                  </li>
                ))}
              </ol>
            </details>
          )}
          <button className="button" data-variant="primary" type="button" disabled={locked} onClick={compare}>Compare all four</button>
        </div>
      </div>

      {race && (
        <div className="search-results">
          <RaceTable race={race} />
          {maze === STARTER_MAZE && <p>Greedy explored the fewest squares here. A* found a path just as short as BFS and explored fewer squares.</p>}
          {trapRevealed && <p>Greedy took a longer path. Switch between Greedy and A* to trace both routes.</p>}
        </div>
      )}

      {racedStarter && (
        <div className="search-actions search-presets">
          <button className="button" type="button" onClick={(event) => preset(GREEDY_TRAP, event.currentTarget)}>Load greedy trap</button>
          <button className="button" type="button" onClick={(event) => preset(STARTER_MAZE, event.currentTarget)}>Restore starting maze</button>
        </div>
      )}
    </div>
  );
}
