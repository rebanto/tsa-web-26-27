// cspell:ignore Luccioni Jernite Strubell Delavande Pierrard Elsworth AnimateDiff gridline gridlines
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "../scripts/lib/load-content";
import {
  ENERGY_LINES,
  PRINTED,
  PRIVACY,
  SCALE,
  SOURCE_PAGES,
  TASKS,
  kwhToWh,
  scalePct,
  whPerUse,
} from "../src/figures/e6-receipt-data";

const LESSON = "e6-energy-privacy-receipt";
const content = loadContent(resolve(import.meta.dirname, ".."));
const registry = new Map(content.bundle.sources.map((source) => [source.id, source]));
const line = (id: string) => ENERGY_LINES.find((l) => l.id === id)!;

describe("E6 energy numbers", () => {
  it("only changes units: kWh per 1,000 uses is the same number as Wh per use", () => {
    expect(whPerUse(PRINTED.textGenerationKwhPer1000)).toBeCloseTo(0.047, 10);
    expect(whPerUse(PRINTED.imageGenerationKwhPer1000)).toBeCloseTo(2.907, 10);
    expect(whPerUse(PRINTED.leastEfficientImageKwhPer1000)).toBeCloseTo(11.49, 10);
    expect(kwhToWh(PRINTED.smartphoneChargeKwh)).toBeCloseTo(22, 10);
    expect(line("text-study").low).toBeCloseTo(0.047, 10);
    expect(line("image-study").low).toBeCloseTo(2.907, 10);
    expect(line("image-study").high).toBeCloseTo(11.49, 10);
    expect(line("phone-charge").low).toBeCloseTo(22, 10);
  });

  it("the paper's video totals agree with its own Table 4 (GPU + CPU + RAM)", () => {
    const sum = ({ gpu, cpu, ram }: { gpu: number; cpu: number; ram: number }) => gpu + cpu + ram;
    // "AnimateDiff requires only 0.14 Wh in total, while WAN2.1-T2V-14B consumes over 415 Wh"
    expect(Number(sum(PRINTED.animateDiffWh).toFixed(2))).toBe(PRINTED.videoLowestTotalWh);
    expect(sum(PRINTED.wan14bWh)).toBeGreaterThan(PRINTED.videoHighestTotalWh);
    expect(sum(PRINTED.wan14bWh)).toBeLessThan(PRINTED.videoHighestTotalWh + 1);
    // The How this works panel prints the heaviest sum as 415.1 Wh.
    expect(sum(PRINTED.wan14bWh)).toBeCloseTo(415.1, 10);
    expect(line("video-study")).toMatchObject({ low: 0.14, high: 415 });
  });

  it("Google's two figures are shown as its claim, not as a study", () => {
    expect(line("text-company")).toMatchObject({ by: "company", low: 0.1, high: 0.24 });
    expect(line("text-company").measured).toMatch(/Google's own/);
  });

  it("every task has at least one line, and every value fits the labeled log scale", () => {
    for (const task of TASKS) expect(ENERGY_LINES.some((l) => l.task === task.id)).toBe(true);
    for (const l of ENERGY_LINES) {
      for (const v of [l.low, l.high ?? l.low]) {
        expect(v).toBeGreaterThan(SCALE.min);
        expect(v).toBeLessThan(SCALE.max);
      }
      if (l.high !== undefined) expect(l.high).toBeGreaterThan(l.low);
    }
    expect(scalePct(SCALE.min)).toBe(0);
    expect(scalePct(SCALE.max)).toBe(100);
    expect(scalePct(1)).toBeCloseTo(40, 10);
  });
});

describe("E6 sources", () => {
  const ids = new Set([
    ...ENERGY_LINES.map((l) => l.sourceId),
    ...PRIVACY.flatMap((card) => card.lines.map((l) => l.sourceId)),
  ]);

  it("every line's source is in the registry, verified, and lists this lesson", () => {
    for (const id of ids) {
      const source = registry.get(id);
      expect(source, id).toBeDefined();
      expect(source!.verified, id).toBe(true);
      expect(source!.usedIn, id).toContain(LESSON);
    }
  });

  it("each privacy card's checked-on date matches every source it cites", () => {
    for (const card of PRIVACY) {
      expect(card.lines.map((l) => l.topic).sort()).toEqual(["choices", "kept", "people", "training"]);
      for (const l of card.lines) expect(registry.get(l.sourceId)?.checkedOn, `${card.plan}: ${l.sourceId}`).toBe(card.checkedOn);
    }
    expect(new Set(PRIVACY.map((card) => `${card.provider}:${card.account}`)).size).toBe(PRIVACY.length);
  });

  it("the page links on the receipt match the registry", () => {
    for (const card of PRIVACY) {
      for (const l of card.lines) {
        const page = SOURCE_PAGES[l.sourceId];
        expect(page, l.sourceId).toBeDefined();
        expect(page!.url).toBe(registry.get(l.sourceId)!.url);
        expect(page!.title).toBe(registry.get(l.sourceId)!.title);
      }
    }
  });
});
