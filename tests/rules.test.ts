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

  it("allows the calibration aggregate while requiring provenance for raw outputs", () => {
    const path = "src/pages/progress.astro";
    expect(checkRules([{ path, text: 'import { modelCalibration } from "../core/recorded";' }])).toEqual([]);
    expect(checkRules([{ path, text: 'import { modelCalibration, recordedOutput } from "../core/recorded";' }])).toHaveLength(1);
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

  it("rejects shake, vibration and sound on answers", () => {
    expect(checkRules([{ path: "src/components/checks/X.tsx", text: "navigator.vibrate(200);" }])).toHaveLength(1);
    expect(checkRules([{ path: "src/components/checks/X.tsx", text: "new Audio('/buzz.mp3').play();" }])).toHaveLength(1);
    expect(checkRules([{ path: "src/styles/checks.css", text: "@keyframes shake { from { transform: none } }" }])).toHaveLength(1);
    expect(checkRules([{ path: "src/components/checks/X.tsx", text: "<audio src='x.mp3' />" }])).toHaveLength(1);
  });

  it("allows native audio in figures and words like shake in prose comments", () => {
    expect(checkRules([{ path: "src/figures/Fakes.tsx", text: "<audio controls src={clip} />" }])).toEqual([]);
    expect(checkRules([{ path: "src/components/checks/X.tsx", text: "// no shake, buzzer or sound" }])).toEqual([]);
  });
});
