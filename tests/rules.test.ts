import { describe, expect, it } from "vitest";
import { checkRules } from "../scripts/lib/rules";

describe("code rules", () => {
  it("rejects reading recorded output outside the loader", () => {
    const errors = checkRules([
      { path: "src/figures/Fan.tsx", text: `const files = import.meta.glob("/content/recorded/outputs/*.json");` },
    ]);
    expect(errors.join()).toMatch(/reads content\/recorded/);
  });

  it("rejects recorded output rendered without the provenance card", () => {
    const errors = checkRules([{ path: "src/figures/Fan.tsx", text: `import { recordedOutput } from "../core/recorded";` }]);
    expect(errors.join()).toMatch(/without ProvenanceCard/);
  });

  it("accepts recorded output rendered through the provenance card", () => {
    const text = `import { recordedOutput } from "../core/recorded";\nimport ProvenanceCard from "../components/lesson/ProvenanceCard.astro";`;
    expect(checkRules([{ path: "src/figures/Fan.astro", text }])).toEqual([]);
  });

  it("rejects XP awarded outside the scoring function", () => {
    expect(checkRules([{ path: "src/components/Badge.tsx", text: "awardXp(50);" }])).toHaveLength(1);
    expect(checkRules([{ path: "src/components/Badge.tsx", text: "state.xp += 50;" }])).toHaveLength(1);
  });

  it("allows reading XP for display", () => {
    expect(checkRules([{ path: "src/components/Progress.tsx", text: "const xp = totalXp(events);" }])).toEqual([]);
  });
});
