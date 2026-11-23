import { describe, expect, it } from "vitest";
import type { EthicsRulingEvent } from "../src/core/contracts/events";
import { ethicsProfile } from "../src/core/selectors";
import { sampleProgressEvents } from "../src/fixtures/sample-progress";

describe("ethicsProfile", () => {
  it("summarizes the sample ruling, ignoring other event types", () => {
    expect(ethicsProfile(sampleProgressEvents)).toEqual({
      rulings: 1,
      changedCalls: 1,
      lenses: [
        { lens: "benefits-costs", count: 0 },
        { lens: "consent", count: 0 },
        { lens: "disclosure", count: 1 },
        { lens: "substitution", count: 0 },
        { lens: "verification", count: 1 },
      ],
    });
  });

  it("counts a lens once per ruling, ignoring retries and unchanged calls", () => {
    const first: EthicsRulingEvent = {
      type: "ethics.ruling", lessonId: "case-a", checkId: "ruling-a", at: 1,
      lenses: ["verification", "verification"], initialCall: "Keep", finalCall: "Keep",
    };
    const retry: EthicsRulingEvent = {
      ...first, at: 2, finalCall: "Change", lenses: ["consent"],
    };
    const another = { ...retry, checkId: "ruling-b", at: 3 };
    const result = ethicsProfile([first, retry, another]);
    expect(result.rulings).toBe(2);
    expect(result.changedCalls).toBe(1);
    expect(result.lenses.find(({ lens }) => lens === "verification")?.count).toBe(1);
    expect(result.lenses.find(({ lens }) => lens === "consent")?.count).toBe(1);
    expect(ethicsProfile([]).rulings).toBe(0);
  });
});
