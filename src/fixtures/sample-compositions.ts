/**
 * SAMPLE FIXTURES. Configs that make each of the six compositions playable on
 * the dev component page (/dev/components/). Never shown on the judged site.
 */
import type { Composition } from "../core/contracts/lesson";

export const sampleCompositionConfigs: Record<Composition, Record<string, unknown>> = {
  "reveal-a-split": {
    prompt: "Sample: guess the most likely option, then reveal the split.",
    bars: [
      { label: "Sample A", pct: 62 },
      { label: "Sample B", pct: 24 },
      { label: "Sample C", pct: 14 },
    ],
  },
  "matched-pair": {
    leftTitle: "Sample weak",
    rightTitle: "Sample strong",
    leftBody: "Sample: the baseline version.",
    rightBody: "Sample: the improved version, with the difference highlighted.",
  },
  "tap-to-mark": { items: ["Sample item A", "Sample item B", "Sample item C"] },
  "drag-a-threshold": { label: "Sample threshold", points: [12, 30, 41, 58, 66, 83, 94], start: 50 },
  "case-fold": {
    steps: [
      { heading: "Sample fact one", fact: "Sample: what happened first." },
      { heading: "Sample fact two", fact: "Sample: what changed the picture." },
      { heading: "Sample fact three", fact: "Sample: the outcome." },
    ],
  },
  "annotated-specimen": {
    specs: [
      {
        name: "Sample tool A",
        taskGroup: "sample",
        answerMethod: "generates",
        bestForSchool: "Sample school use.",
        freeTier: "Sample free tier.",
        citations: "Sample citation behavior.",
        privacyNote: "Sample privacy note.",
        checkedOn: "2026-11-22",
      },
      {
        name: "Sample tool B",
        taskGroup: "sample",
        answerMethod: "calculates",
        bestForSchool: "Sample school use.",
        freeTier: "Sample free tier.",
        citations: "Sample citation behavior.",
        privacyNote: "Sample privacy note.",
        checkedOn: "2026-11-22",
      },
    ],
  },
};
