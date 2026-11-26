import { describe, expect, it } from "vitest";
import { FUNDAMENTALS_COURSES } from "../src/core/course-atlas";
import {
  ALGORITHMS, GREEDY_TRAP, STARTER_MAZE, finishSearch, manhattan, mazeFromRows,
  raceSearches, startSearch, stepSearch, type Maze,
} from "../src/figures/f10-search";

const openMaze = mazeFromRows(["......", "......", "..S...", "......", ".....G"]);

function counts(maze: Maze) {
  const results = raceSearches(maze);
  return ALGORITHMS.map(({ id }) => [results[id].explored.size, results[id].path.length - 1]);
}

describe("F10 maze search", () => {
  it("takes one square per step and uses up, right, down, left when adding neighbors", () => {
    const initial = startSearch(openMaze);
    const bfs = stepSearch(openMaze, "bfs", initial);
    expect([...initial.explored]).toEqual([]);
    expect([...bfs.explored]).toEqual([14]);
    expect(bfs.frontier.map(({ cell }) => cell)).toEqual([8, 15, 20, 13]);

    for (const algorithm of ["bfs", "dfs", "greedy", "astar"] as const) {
      const result = finishSearch(openMaze, algorithm);
      expect(stepSearch(openMaze, algorithm, result)).toBe(result);
      expect([...result.explored].slice(0, 2)).toEqual([14, algorithm === "bfs" || algorithm === "dfs" ? 8 : 15]);
    }
    const dfs = finishSearch(openMaze, "dfs");
    expect([...dfs.explored].slice(0, 4)).toEqual([14, 8, 2, 3]);
  });

  it("uses the estimate to change the choice among equally distant squares", () => {
    const initial = startSearch(GREEDY_TRAP);
    const bfs = stepSearch(GREEDY_TRAP, "bfs", initial);
    const astar = stepSearch(GREEDY_TRAP, "astar", initial);
    expect(bfs.frontier.map(({ cell }) => cell)).toEqual([3, 10, 15]);
    expect(astar.frontier.map(({ cell, steps, estimate }) => [cell, steps, estimate])).toEqual([
      [15, 1, 2], [3, 1, 4], [10, 1, 4],
    ]);
  });

  it("repeats the same preset results and separates fewest explored from shortest path", () => {
    expect(counts(STARTER_MAZE)).toEqual([[16, 6], [15, 8], [8, 6], [11, 6]]);
    expect(counts(GREEDY_TRAP)).toEqual([[16, 5], [22, 15], [11, 9], [11, 5]]);
    expect(finishSearch(GREEDY_TRAP, "astar").path).toEqual([9, 3, 2, 1, 7, 13]);
    expect(finishSearch(GREEDY_TRAP, "greedy").path).toEqual([9, 15, 21, 20, 26, 25, 24, 18, 12, 13]);
  });

  it("finds valid paths after edits and keeps A* as short as BFS", () => {
    const possibleWalls = [1, 2, 7, 9, 13, 16, 21, 24, 27];
    for (let mask = 0; mask < 2 ** possibleWalls.length; mask++) {
      const maze = {
        start: 0,
        goal: mask % 2 ? 28 : 29,
        walls: new Set(possibleWalls.filter((_, bit) => mask & (1 << bit))),
      };
      const results = raceSearches(maze);
      expect(results.astar.path).toHaveLength(results.bfs.path.length);
      for (const { path, status } of Object.values(results)) {
        expect(status).toBe(results.bfs.status);
        if (status === "blocked") continue;
        expect(path[0]).toBe(maze.start);
        expect(path.at(-1)).toBe(maze.goal);
        for (let i = 1; i < path.length; i++) {
          expect(maze.walls.has(path[i]!)).toBe(false);
          expect(manhattan(path[i - 1]!, path[i]!)).toBe(1);
        }
      }
    }
  });

  it("stops with no route when the start has no exit", () => {
    const maze = mazeFromRows(["S#...G", "#.....", "......", "......", "......"]);
    for (const { status, path, explored, frontier } of Object.values(raceSearches(maze))) {
      expect(status).toBe("blocked");
      expect(path).toEqual([]);
      expect(explored.size).toBe(1);
      expect(frontier).toEqual([]);
    }
  });

  it("belongs to Search algorithms in the atlas", () => {
    expect(FUNDAMENTALS_COURSES.filter(({ lessonIds }) => lessonIds.includes("f10-search")).map(({ id }) => id)).toEqual(["search"]);
  });
});
