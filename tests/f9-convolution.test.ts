import { describe, expect, it } from "vitest";
import {
  CHECK_BAR, COPY_KERNEL, DRAWINGS, FILTERS, K, OUT, SIZE, STEPS,
  at, blank, convolve, describeMap, drawingById, filterById, kernelScale, litColumns, parseWeight,
  showNumber, showSigned, stepPosition, summarize, windowAt,
} from "../src/figures/f9-convolution";
import { MECHANISMS } from "../src/core/contracts/vocab";
import { MECHANISM_LABELS } from "../src/core/mechanisms";
import { FUNDAMENTALS_COURSES } from "../src/core/course-atlas";
import { loadContent } from "../scripts/lib/load-content";

const vertical = filterById("vertical").kernel;
const horizontal = filterById("horizontal").kernel;
const blur = filterById("blur").kernel;
const line = drawingById("vertical-line").picture;
const box = drawingById("box").picture;
const mapAt = (map: number[], row: number, col: number) => map[row * OUT + col]!;

/** Direct multiply-and-add to check the figure's window indexing. */
function reference(picture: readonly number[], kernel: readonly number[]): number[][] {
  const out: number[][] = [];
  for (let r = 0; r + K <= SIZE; r++) {
    const row: number[] = [];
    for (let c = 0; c + K <= SIZE; c++) {
      let s = 0;
      for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) s += picture[(r + i) * SIZE + (c + j)]! * kernel[i * K + j]!;
      row.push(s);
    }
    out.push(row);
  }
  return out;
}

describe("the convolution the page runs", () => {
  it("is valid convolution with stride 1: (16 − 3 + 0) / 1 + 1 = 14 positions a side", () => {
    expect(OUT).toBe((SIZE - K + 2 * 0) / 1 + 1);
    expect(OUT).toBe(14);
    expect(STEPS).toBe(196);
    expect(convolve(box, vertical)).toHaveLength(OUT * OUT);
  });

  it("matches an independent multiply-and-add for every filter and drawing", () => {
    const mixed = blank().map((_, i) => ((i * i + 13 * i + Math.floor(i / SIZE)) % 17) / 16);
    for (const picture of [...DRAWINGS.map((d) => d.picture), CHECK_BAR, mixed]) {
      for (const kernel of [...FILTERS.map((f) => f.kernel), COPY_KERNEL, [2, -3, 0, 1, 9, -9, 4, 0, -1]]) {
        expect(convolve(picture, kernel)).toEqual(reference(picture, kernel).flat());
      }
    }
  });

  it("shows a window's nine products and their sum", () => {
    // Top-left (2, 6): rows 2–4, columns 6–8 of the vertical line (column 7 is white).
    const w = windowAt(line, vertical, 2, 6);
    expect(w.pixels).toEqual([0, 1, 0, 0, 1, 0, 0, 1, 0]);
    expect(w.products.map((p) => p + 0)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(w.sum).toBe(0);
    expect(windowAt(line, vertical, 2, 5).sum).toBe(3);
    expect(windowAt(line, vertical, 2, 7).sum).toBe(-3);
  });

  it("the copy filter returns the drawing without its 1-pixel border", () => {
    const map = convolve(box, COPY_KERNEL);
    for (let r = 0; r < OUT; r++) for (let c = 0; c < OUT; c++) expect(mapAt(map, r, c)).toBe(box[at(r + 1, c + 1)]);
  });

  it("steps row by row, left to right", () => {
    expect(stepPosition(0)).toEqual({ row: 0, col: 0 });
    expect(stepPosition(13)).toEqual({ row: 0, col: 13 });
    expect(stepPosition(14)).toEqual({ row: 1, col: 0 });
    expect(stepPosition(STEPS - 1)).toEqual({ row: 13, col: 13 });
  });
});

describe("what the prediction and the compare step show", () => {
  it("lights the vertical-edge map beside a vertical line, not on it", () => {
    const map = convolve(line, vertical);
    // Output column c is centred on drawing column c + 1; the line is drawing column 7.
    expect(litColumns(map)).toEqual([5, 7]);
    for (let r = 0; r < OUT; r++) {
      expect(mapAt(map, r, 5)).toBe(3); // centred left of the line: right column bright
      expect(mapAt(map, r, 6)).toBe(0); // centred on the line: both sides dark
      expect(mapAt(map, r, 7)).toBe(-3); // centred right of the line
    }
  });

  it("leaves the horizontal-edge map blank on a vertical line, and blurs it into a band", () => {
    expect(summarize(convolve(line, horizontal))).toMatchObject({ positive: 0, negative: 0 });
    expect(describeMap("Horizontal edge", convolve(line, horizontal))).toMatch(/Nothing lights up/);
    expect(litColumns(convolve(line, blur))).toEqual([5, 6, 7]);
  });

  it("splits the box: vertical edges on its sides, horizontal edges on its top and bottom", () => {
    // The box covers drawing rows and columns 4–11.
    const v = convolve(box, vertical);
    const h = convolve(box, horizontal);
    expect(litColumns(v)).toEqual([2, 3, 10, 11]);
    const litRows = (map: number[]) => [...new Set(map.flatMap((x, i) => (Math.abs(x) > 1e-9 ? [Math.floor(i / OUT)] : [])))].sort((a, b) => a - b);
    expect(litRows(h)).toEqual([2, 3, 10, 11]);
    expect(mapAt(h, 3, 6)).toBe(3); // top edge: bright below
    expect(mapAt(h, 10, 6)).toBe(-3); // bottom edge: bright above
  });

  it("can be turned into a horizontal-edge filter by typing weights (the Your filter task)", () => {
    expect(convolve(box, [-1, -1, -1, 0, 0, 0, 1, 1, 1])).toEqual(convolve(box, horizontal));
  });
});

describe("the first check's answer comes from the same math", () => {
  it("uses a drawing that is not a preset", () => {
    for (const d of DRAWINGS) expect(d.picture).not.toEqual(CHECK_BAR);
    expect(CHECK_BAR.filter((v) => v === 1)).toHaveLength(16); // 8 long × 2 tall
  });

  it("vertical-edge filter on the horizontal bar lights only its two ends", () => {
    const map = convolve(CHECK_BAR, vertical);
    // The bar covers drawing columns 4–11, so only windows straddling column 3|4 or 11|12 respond.
    expect(litColumns(map)).toEqual([2, 3, 10, 11]);
    expect(map.filter((v) => v > 0).length).toBeGreaterThan(0);
    for (let r = 0; r < OUT; r++) {
      expect(mapAt(map, r, 2)).toBeGreaterThanOrEqual(0); // left end: positive
      expect(mapAt(map, r, 11)).toBeLessThanOrEqual(0); // right end: negative
      for (let c = 4; c <= 9; c++) expect(mapAt(map, r, c)).toBe(0); // along the bar: nothing
    }
  });

  it("matches the check's stated answer", () => {
    const { lessons } = loadContent(process.cwd()).bundle;
    const lesson = lessons.find((l) => l.data.id === "f9-pixels-convolution")!;
    expect(lessons.filter((l) => l.data.figure?.number === lesson.data.figure?.number)).toEqual([lesson]);
    const check = lesson.data.checks.find((c) => c.id === "f9-check-bar-map")!;
    const payload = check.payload as { options: string[]; answer: number };
    expect(payload.options[payload.answer]).toMatch(/left and right ends/);
    const numbers = lesson.data.checks.find((c) => c.id === "f9-check-numbers")!;
    const p2 = numbers.payload as { options: string[]; answer: number };
    expect(p2.options[p2.answer]).toMatch(new RegExp(`^${5 * 4} numbers`));
  });
});

describe("scale and number formatting", () => {
  it("draws each map on the most its filter can give", () => {
    expect(FILTERS.map((f) => [f.id, kernelScale(f.kernel)])).toEqual([["vertical", 3], ["horizontal", 3], ["blur", 9], ["sharpen", 5]]);
    expect(kernelScale([0, 0, 0, 0, 0, 0, 0, 0, 0])).toBe(1);
    // The scale is reachable: all-white under blur gives 9.
    expect(Math.max(...convolve(new Array(SIZE * SIZE).fill(1), blur))).toBe(9);
  });

  it("prints a real minus sign and no stray -0", () => {
    expect(showNumber(-0)).toBe("0");
    expect(showNumber(-0.5)).toBe("−0.5");
    expect(showNumber(1 / 3)).toBe("0.33");
    expect(showSigned(3)).toBe("+3");
    expect(showSigned(-3)).toBe("−3");
    expect(showSigned(0)).toBe("0");
  });

  it("accepts whole-number weights from −9 to 9 and waits on half-typed ones", () => {
    expect(parseWeight("4")).toBe(4);
    expect(parseWeight("−2")).toBe(-2);
    expect(parseWeight("-12")).toBe(-9);
    expect(parseWeight("15")).toBe(9);
    expect(parseWeight("-")).toBeNull();
    expect(parseWeight("")).toBeNull();
    expect(parseWeight("1.5")).toBeNull();
  });
});

describe("registration", () => {
  it("teaches a registered mechanism and sits on the Convolution course", () => {
    expect(MECHANISMS).toContain("convolution");
    expect(MECHANISM_LABELS.convolution).toBeTruthy();
    expect(FUNDAMENTALS_COURSES.find((c) => c.id === "convolution")?.lessonIds).toEqual(["f9-pixels-convolution"]);
    expect(FUNDAMENTALS_COURSES.find((c) => c.id === "pixels")?.lessonIds).toEqual(["f29-pixel-values"]);
  });
});
