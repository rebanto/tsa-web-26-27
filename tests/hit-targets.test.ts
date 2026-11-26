import { describe, expect, it } from "vitest";
import { spreadTargets, type HitTarget } from "../src/figures/hit-targets";
import { NOISE, measure } from "../src/figures/classifier";
import { SAMPLE_HEADLINES } from "../src/figures/f2-sample-headlines";

/** Same scale as the F2 chart (LO -0.06, HI 1.06). */
const sx = (x: number) => ((x + 0.06) / 1.12) * 100;

function overlaps(targets: HitTarget[], plotPx: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < targets.length; i += 1) {
    for (let j = i + 1; j < targets.length; j += 1) {
      const a = targets[i]!;
      const b = targets[j]!;
      const dx = Math.abs(a.x - b.x) * plotPx / 100;
      const dy = Math.abs(a.y - b.y) * plotPx / 100;
      const reach = (a.size + b.size) / 2;
      if (dx < reach && dy < reach) out.push(`${i}-${j}`);
    }
  }
  return out;
}

function f2Positions() {
  const seen = new Set<string>();
  return SAMPLE_HEADLINES.filter((h) => h.set === "train").map((h) => measure(h.text)).filter((p) => {
    const key = `${p.x}|${p.y}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map((p) => ({ x: sx(p.x), y: 100 - sx(p.y) }));
}

describe("spreadTargets", () => {
  it("leaves far-apart marks where they are, at the full tap size", () => {
    const targets = spreadTargets([{ x: 10, y: 10 }, { x: 90, y: 90 }], 300);
    expect(targets).toEqual([{ x: 10, y: 10, size: 44 }, { x: 90, y: 90, size: 44 }]);
  });

  it("nudges two close marks apart just enough for 24px squares", () => {
    const targets = spreadTargets([{ x: 50, y: 50 }, { x: 54, y: 50 }], 300);
    expect(overlaps(targets, 300)).toEqual([]);
    expect(targets.every((t) => t.size >= 24)).toBe(true);
    // Each moved by under a target's width and kept its side.
    expect(targets[0]!.x).toBeLessThan(50);
    expect(targets[1]!.x).toBeGreaterThan(54);
    expect((targets[1]!.x - targets[0]!.x) * 3).toBeLessThan(26);
    expect(targets.map((t) => t.y)).toEqual([50, 50]);
  });

  it.each([240, 280, 320, 480, 640])("gives F2's training dots non-overlapping targets of at least 24px on a %ipx plot", (plotPx) => {
    const points = f2Positions();
    expect(points.length).toBeGreaterThan(5);
    const targets = spreadTargets(points, plotPx);
    expect(overlaps(targets, plotPx)).toEqual([]);
    expect(targets.every((t) => t.size >= 24 && t.size <= 44)).toBe(true);
    // No target drifts far from its dot: under one minimum target width.
    targets.forEach((t, i) => {
      const drift = Math.hypot(t.x - points[i]!.x, t.y - points[i]!.y) * plotPx / 100;
      expect(drift).toBeLessThan(24);
    });
  });

  it("keeps targets apart after Add noise scatters every training dot", () => {
    // Same spread as `add-noise` in classifier.ts, with a seeded draw.
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
    for (let run = 0; run < 25; run += 1) {
      const points = SAMPLE_HEADLINES.filter((h) => h.set === "train").map((h) => {
        const p = measure(h.text);
        return { x: sx(clamp01(p.x + (random() * 2 - 1) * NOISE)), y: 100 - sx(clamp01(p.y + (random() * 2 - 1) * NOISE)) };
      });
      const targets = spreadTargets(points, 280);
      expect(overlaps(targets, 280)).toEqual([]);
      expect(targets.every((t) => t.size >= 24)).toBe(true);
    }
  });
});
