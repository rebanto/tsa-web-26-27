import { describe, expect, it } from "vitest";
import { FUNDAMENTALS_COURSES } from "../src/core/course-atlas";
import { HEURISTIC_MAZE, WEIGHTS, routeMoves, weightedSearch } from "../src/figures/f32-heuristics";
import { finishSearch, mazeFromRows } from "../src/figures/f10-search";
import { ACTIONS, GOAL, START, applicable, apply, findPlan, satisfies, stacks, type State } from "../src/figures/f33-planning";
import { PUZZLES, bestMove, boardFrom, minimax, play, scoreMoves } from "../src/figures/f34-game-trees";
import { CANDIDATE_STEPS, VALIDATION_SIZES, makeExperiment, selectBest } from "../src/figures/f35-validation";
import { BEST_TEST_DEGREE, RESULTS, TRAIN } from "../src/figures/f36-overfitting";
import { LOANS, leakReport } from "../src/figures/f37-data-leakage";
import { HELD_BACK_HEADLINES, report, restyle } from "../src/figures/f38-robustness";
import { HONEST_REPORT, right } from "../src/figures/f11-error-types";

describe("F32 weighted search", () => {
  const results = WEIGHTS.map((w) => weightedSearch(HEURISTIC_MAZE, w));

  it("finds the shortest route up to weight 2 and a longer one at weight 5", () => {
    expect(results.map(routeMoves)).toEqual([12, 12, 12, 12, 16]);
  });

  it("explores no more squares as the weight grows, and fewest-first matches the lesson’s numbers", () => {
    const explored = results.map((r) => r.explored.length);
    expect(explored).toEqual([56, 51, 37, 20, 19]);
    for (let i = 1; i < explored.length; i++) expect(explored[i]).toBeLessThanOrEqual(explored[i - 1]!);
  });

  it("returns a connected route from start to goal that avoids walls", () => {
    for (const r of results) {
      expect(r.path[0]).toBe(HEURISTIC_MAZE.start);
      expect(r.path.at(-1)).toBe(HEURISTIC_MAZE.goal);
      for (const cell of r.path) expect(HEURISTIC_MAZE.walls.has(cell)).toBe(false);
      for (let i = 1; i < r.path.length; i++) {
        const [a, b] = [r.path[i - 1]!, r.path[i]!];
        expect([1, 11]).toContain(Math.abs(a - b));
        if (Math.abs(a - b) === 1) expect(Math.floor(a / 11)).toBe(Math.floor(b / 11));
      }
    }
  });

  it("matches Lesson 10’s A* route length on Lesson 10’s mazes (weight 1)", () => {
    // Lesson 10's grid is 6 wide; copy its walls into the 11-wide grid's top-left corner.
    const rows = ["......", ".#.#G.", ".S..#.", "..##..", "#.#..."].map((row) => `${row}#####`);
    const wide = mazeFromRows([...rows, "###########", "###########"]);
    const narrow = mazeFromRows(["......", ".#.#G.", ".S..#.", "..##..", "#.#..."]);
    expect(routeMoves(weightedSearch(wide, 1))).toBe(finishSearch(narrow, "astar").path.length - 1);
    expect(routeMoves(weightedSearch(wide, 0))).toBe(finishSearch(narrow, "bfs").path.length - 1);
  });

  it("reports no route when the goal is walled off", () => {
    const blocked = mazeFromRows(["S.#........", "..#........", "###........", "...........", "...........", "...........", "..........G"]);
    expect(weightedSearch(blocked, 1).path).toEqual([]);
  });
});

describe("F33 planner", () => {
  it("has 18 move actions written as STRIPS operators", () => {
    expect(ACTIONS).toHaveLength(18);
    const toTable = ACTIONS.find((a) => a.name === "Move C from A to the table")!;
    expect(toTable.pre).toEqual(["C on A", "C is clear"]);
    expect(toTable.add).toEqual(["C on table", "A is clear"]);
    expect(toTable.del).toEqual(["C on A"]);
  });

  it("finds a 3-move plan whose steps are all allowed and reach the goal", () => {
    const result = findPlan(START, GOAL)!;
    expect(result.plan.map((a) => a.name)).toEqual([
      "Move C from A to the table",
      "Move B from the table to C",
      "Move A from the table to B",
    ]);
    let state: State = START;
    for (const action of result.plan) {
      expect(applicable(state, action)).toBe(true);
      state = apply(state, action);
    }
    expect(satisfies(state, GOAL)).toBe(true);
    expect(stacks(state)).toEqual([["C", "B", "A"]]);
  });

  it("has no plan of 2 moves or fewer", () => {
    const reachable = (depth: number): State[] => {
      let frontier: State[] = [START];
      const all = [START];
      for (let d = 0; d < depth; d++) {
        frontier = frontier.flatMap((s) => ACTIONS.filter((a) => applicable(s, a)).map((a) => apply(s, a)));
        all.push(...frontier);
      }
      return all;
    };
    expect(reachable(2).some((s) => satisfies(s, GOAL))).toBe(false);
    expect(reachable(3).some((s) => satisfies(s, GOAL))).toBe(true);
  });
});

describe("F34 minimax", () => {
  it("scores the empty board a draw after visiting every position", () => {
    expect(minimax(boardFrom("........."))).toEqual({ value: 0, positions: 549946 });
  });

  it("scores the three endgames as the lesson describes", () => {
    const values = PUZZLES.map((p) => Object.fromEntries(scoreMoves(p.board).map((s) => [s.square, s.value])));
    expect(values[0]).toEqual({ 2: 0, 3: 1, 5: 0, 6: 1, 7: 0 });
    expect(values[1]).toEqual({ 2: -1, 3: -1, 5: -1, 7: -1, 8: 0 });
    expect(values[2]).toEqual({ 1: -1, 2: 1, 3: -1, 5: -1, 7: -1 });
    for (const p of PUZZLES) {
      const searched = scoreMoves(p.board).reduce((sum, s) => sum + s.positions, 0);
      expect(searched).toBeGreaterThan(150);
      expect(searched).toBeLessThan(250);
    }
  });

  it("has O block X’s threat and pick a winning move when it has one", () => {
    expect(bestMove(play(boardFrom("XX. OO. ..."), 2))).toBe(null);
    expect(bestMove(boardFrom("XX. O.. ..."))).toBe(2);
    const winning = boardFrom("XX. OO. ..X");
    expect(minimax(play(winning, bestMove(winning)!)).value).toBe(-1);
  });
});

describe("F35 validation", () => {
  it("raises the winner’s validation score with more tries while its test score stays near 50%", () => {
    for (const size of VALIDATION_SIZES) {
      const experiment = makeExperiment(size);
      const picks = CANDIDATE_STEPS.map((n) => selectBest(experiment, n));
      for (let i = 1; i < picks.length; i++) expect(picks[i]!.winnerValidation).toBeGreaterThanOrEqual(picks[i - 1]!.winnerValidation);
      for (const p of picks) {
        expect(p.winnerTest).toBeGreaterThanOrEqual(45);
        expect(p.winnerTest).toBeLessThanOrEqual(55);
      }
    }
  });

  it("matches the numbers in the lesson", () => {
    expect(selectBest(makeExperiment(20), 20).winnerValidation).toBe(75);
    expect(selectBest(makeExperiment(200), 100).winnerValidation).toBe(56);
    expect(selectBest(makeExperiment(20), 100).winnerValidation).toBeGreaterThan(selectBest(makeExperiment(200), 100).winnerValidation);
  });
});

describe("F36 overfitting", () => {
  it("never raises training error as the degree goes up", () => {
    for (let d = 1; d < RESULTS.length; d++) expect(RESULTS[d]!.train).toBeLessThanOrEqual(RESULTS[d - 1]!.train + 1e-9);
  });

  it("passes degree 9 through every training point", () => {
    expect(TRAIN).toHaveLength(10);
    expect(RESULTS[9]!.train).toBeLessThan(1e-6);
  });

  it("has the lowest test error at degree 3 and the highest at degree 9", () => {
    expect(BEST_TEST_DEGREE).toBe(3);
    expect(Math.max(...RESULTS.map((r) => r.test))).toBe(RESULTS[9]!.test);
    expect(RESULTS[9]!.test).toBeGreaterThan(5 * RESULTS[3]!.test);
  });
});

describe("F37 data leakage", () => {
  const honest = leakReport(false);
  const leaky = leakReport(true);

  it("charges fees only on late returns", () => {
    expect(LOANS.every((l) => l.fee === 0 || l.late === 1)).toBe(true);
  });

  it("matches the lesson’s numbers", () => {
    expect([honest.testScore, honest.checkoutScore]).toEqual([76, 76]);
    expect([leaky.testScore, leaky.checkoutScore]).toEqual([95, 49]);
  });

  it("lets the leaky model beat the honest one on stored records and lose on checkout day", () => {
    expect(leaky.testScore).toBeGreaterThan(honest.testScore);
    expect(leaky.checkoutScore).toBeLessThan(honest.checkoutScore);
  });
});

describe("F38 robustness", () => {
  it("rewrites text without touching labels", () => {
    expect(restyle("Big Win!!", "bang")).toBe("Big Win!!!");
    expect(restyle("a Big Win", "shout")).toBe("a BIG Win");
    expect(restyle("You WON'T Believe This!!", "calm")).toBe("You Won't Believe This");
    expect(HELD_BACK_HEADLINES).toHaveLength(56);
  });

  it("starts from Lesson 11’s held-back score", () => {
    expect(report("none").right).toBe(right(HONEST_REPORT));
  });

  it("matches every row of the figure’s table", () => {
    expect(report("none")).toEqual({ right: 33, total: 56, falseAlarms: 11, misses: 12 });
    expect(report("bang")).toEqual({ right: 28, total: 56, falseAlarms: 28, misses: 0 });
    expect(report("shout")).toEqual({ right: 33, total: 56, falseAlarms: 20, misses: 3 });
    expect(report("calm")).toEqual({ right: 28, total: 56, falseAlarms: 0, misses: 28 });
  });
});

describe("F32–F38 in the course atlas", () => {
  it("links each lesson to its own course only", () => {
    const linked = Object.fromEntries(FUNDAMENTALS_COURSES.filter((c) => c.lessonIds.length).flatMap((c) => c.lessonIds.map((id) => [id, c.id])));
    expect(linked).toMatchObject({
      "f32-heuristics": "heuristics",
      "f33-planning": "planning",
      "f34-game-trees": "game-search",
      "f35-validation": "validation",
      "f36-overfitting": "overfitting",
      "f37-data-leakage": "data-leakage",
      "f38-robustness": "robustness",
    });
  });
});

describe("F32–F38 puzzles", () => {
  it("has one puzzle per lesson with answers that match the figures", async () => {
    const { SEARCH_EVAL_PUZZLES, REVERSE_START, REVERSE_GOAL } = await import("../src/core/puzzles/search-eval-puzzles");
    const { puzzleCatalog } = await import("../src/core/puzzles/catalog");
    expect(new Set(SEARCH_EVAL_PUZZLES.map((p) => p.lesson)).size).toBe(7);
    for (const p of SEARCH_EVAL_PUZZLES) expect(puzzleCatalog.some((q) => q.id === p.id)).toBe(true);
    const byId = (id: string) => SEARCH_EVAL_PUZZLES.find((p) => p.id === id)!;
    const text = (id: string) => byId(id).interaction.options.find((o) => o.id === byId(id).solution[0])!.text;
    // Weight flips the order: P = 4 + w·3, Q = 1 + w·5.
    expect(4 + 3 < 1 + 5).toBe(false);
    expect(4 + 2 * 3 < 1 + 2 * 5).toBe(true);
    expect(text("weight-flips-the-order")).toBe("Weight 1: Q. Weight 2: P.");
    const plan = findPlan(REVERSE_START, REVERSE_GOAL)!.plan;
    expect(plan).toHaveLength(3);
    const tower = byId("flip-the-tower");
    expect(tower.solution.map((id) => tower.interaction.options.find((o) => o.id === id)!.text)).toEqual(plan.map((a) => a.name));
    expect(text("pick-a-degree")).toBe(`Degree ${BEST_TEST_DEGREE}`);
    const calm = report("calm");
    expect([calm.misses, calm.falseAlarms]).toEqual([28, 0]);
    expect(text("calm-rewrite-mistakes")).toBe("It let every clickbait headline through");
  });
});
