import { describe, expect, it } from "vitest";
import "../src/checks";
import { LessonFrontmatter } from "../src/core/contracts/lesson";
import { DRAFT_MECHANISMS } from "../src/core/contracts/vocab";
import { buildLessonGraph, mechanismConnections } from "../src/core/lesson-graph";
import { sampleFundamentals } from "../src/fixtures/sample-lessons";
import { cutTree, MEASUREMENTS, singleLinkage } from "../src/figures/f39-hierarchical-clustering";
import { BASELINE, inspectReadings, READINGS } from "../src/figures/f40-anomalies";
import { FAR_EXIT, NEAR_EXIT, planRoute, START } from "../src/figures/f41-rewards";
import { playBandit, PULLS } from "../src/figures/f42-exploration";

it("shows draft mechanisms only when their draft teacher is visible", () => {
  for (const mechanism of DRAFT_MECHANISMS) {
    const input = { ...sampleFundamentals, mechanisms: [mechanism], status: "draft" };
    const draft = LessonFrontmatter.parse(input);
    expect(LessonFrontmatter.safeParse({ ...input, status: "shipped" }).error?.issues).toContainEqual(
      expect.objectContaining({ path: ["mechanisms"], message: expect.stringMatching(/Move draft mechanisms/) }),
    );
    const connections = (teachers: Parameters<typeof buildLessonGraph>[0]) => mechanismConnections(buildLessonGraph(teachers));
    expect(connections([{ ...draft, url: "/" }]).some((row) => row.mechanism === mechanism)).toBe(true);
    expect(connections([]).some((row) => row.mechanism === mechanism)).toBe(false);
  }
});

describe("Single linkage", () => {
  it("builds nested groups using the minimum gap, with merges at the cut included", () => {
    const tree = singleLinkage(MEASUREMENTS)!;
    expect(tree.height).toBe(6);
    expect(cutTree(tree, 2)).toEqual([[0, 1], [2], [3, 4], [5]]);
    expect(cutTree(tree, 3)).toEqual([[0, 1, 2], [3, 4], [5]]);
    expect(cutTree(tree, 4)).toEqual([[0, 1, 2, 3, 4], [5]]);
    expect(cutTree(tree, 6)).toEqual([[0, 1, 2, 3, 4, 5]]);
  });

  it("chooses the first tied pair and keeps duplicate lengths together at zero", () => {
    const tree = singleLinkage([9, 7, 9, 11])!;
    expect(cutTree(tree, 0)).toEqual([[0, 2], [1], [3]]);
    expect(tree.children?.[0].members).toEqual([0, 2, 1]);
  });
});

describe("Anomaly cutoff", () => {
  it("uses the same distance above and below the baseline and includes the boundary", () => {
    const result = inspectReadings(BASELINE, READINGS, 3);
    expect(result.mean).toBe(20);
    expect(result.rows.filter(({ value }) => value === 17 || value === 23)).toMatchObject([
      { value: 23, score: 3, flagged: true },
      { value: 17, score: 3, flagged: true },
    ]);
  });

  it("trades missed faults for false alarms as the cutoff falls", () => {
    expect(inspectReadings(BASELINE, READINGS, 4)).toMatchObject({ falseAlarms: 0, missedFaults: 1 });
    expect(inspectReadings(BASELINE, READINGS, 2)).toMatchObject({ falseAlarms: 2, missedFaults: 0 });
  });
});

describe("Value iteration", () => {
  it("accounts for step costs and delay before preferring the far exit", () => {
    expect(planRoute(8).route).toEqual([START, NEAR_EXIT]);
    expect(planRoute(8).values[START]).toBe(4);

    const result = planRoute(12);
    expect(result.route).toEqual([START, 0, 1, 2, FAR_EXIT]);
    expect(result.policy[START]?.name).toBe("up");
    expect(result.values[START]).toBeCloseTo(-1 - 0.9 - 0.9 ** 2 + 12 * 0.9 ** 3);
    expect(result.policy[NEAR_EXIT]).toBeUndefined();
    expect(result.values[FAR_EXIT]).toBe(0);
  });
});

describe("Epsilon-greedy bandit", () => {
  it("uses the same starting pulls and never revisits untried options at zero exploration", () => {
    expect(playBandit(0, 0).machines.map(({ wins }) => wins)).toEqual([1, 0, 0]);
    const result = playBandit(0);
    expect(result.explorations).toBe(0);
    expect(result.machines.map(({ pulls }) => pulls)).toEqual([PULLS + 1, 1, 1]);
  });

  it("replays the same results and lets new observations overturn the initial ranking", () => {
    const result = playBandit(0.3);
    expect(playBandit(0.3)).toEqual(result);
    const [a, b] = result.machines;
    expect(b!.wins / b!.pulls).toBeGreaterThan(a!.wins / a!.pulls);
    expect(b!.pulls - 1).toBeGreaterThan(result.explorations);
    expect(result.newWins).toBe(result.machines.reduce((sum, { wins }) => sum + wins, -1));
    expect(playBandit(1).explorations).toBe(PULLS);
  });
});
